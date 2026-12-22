// w5-r4 Table arms (scratch, measurement only; no game code changes).
//  oracle: the bot plays as usual; at the moment it takes the seat, a search over every
//          door and every beat answer (from a snapshot of the whole game state, restored
//          after) records whether any line wins that sitting, then the bot's own sit proceeds.
//  strong: a scripted strong player at the Table (TABLE.md: read the door list, its
//          price and reads, the bar printed on every beat). It never lets the bot sit; each
//          day the seat is ready it searches the walk and sits the first day a line wins,
//          playing that line. With no winning line it waits, and sits anyway (best margin)
//          at STRONG_LASTDAY or when the run weakens (roster < 5, two empty-pantry nights,
//          or the bearer under 30% HP).
// The trial by combat (a real fight) is never taken by the search.
module.exports = function (mode) { return function ({ policy, getG, TL }) {
  const LAST = Number(process.env.STRONG_LASTDAY || 185), EVERY = Number(process.env.STRONG_EVERY || 1);
  const NODE_CAP = Number(process.env.STRONG_NODES || 1500);
  const warn = (w, e) => console.warn('[arm-' + mode + '] ' + w + ': ' + (e && e.stack || e));
  const doorRec = {}, curSc = {}; let lastKey = null, armed = false, allow = false, searching = false, tts = null, lastSearchDay = -99;
  const day = G => ((G.state || {}).scholar || {}).day || 0;
  const GF = ['over', 'won', 'villageLost', 'tbfight', '_doorBeatVoiced', '_nightPatrol'];
  // Snapshot by deep copy (functions kept by reference); restore IN PLACE, so every
  // object keeps its identity (registries and caches outside the state that point into
  // it stay valid). Roots: the state and the map, plus a few Game fields.
  function dc(x, seen, pairs) {
    if (x === null || typeof x !== 'object') return x;
    if (seen.has(x)) return seen.get(x);
    let o;
    if (Array.isArray(x)) { o = new Array(x.length); seen.set(x, o); pairs.push([x, o]); for (let i = 0; i < x.length; i++) o[i] = dc(x[i], seen, pairs); return o; }
    if (x instanceof Map) { o = new Map(); seen.set(x, o); pairs.push([x, o]); for (const [k, v] of x) o.set(dc(k, seen, pairs), dc(v, seen, pairs)); return o; }
    if (x instanceof Set) { o = new Set(); seen.set(x, o); pairs.push([x, o]); for (const v of x) o.add(dc(v, seen, pairs)); return o; }
    if (x instanceof Date) { o = new Date(x.getTime()); seen.set(x, o); pairs.push([x, o]); return o; }
    if (ArrayBuffer.isView(x)) { o = x.slice(); seen.set(x, o); pairs.push([x, o]); return o; }
    o = {}; seen.set(x, o); pairs.push([x, o]);
    for (const k of Object.keys(x)) o[k] = dc(x[k], seen, pairs);
    return o;
  }
  function snapState(G) {
    const seen = new Map(), pairs = [];
    const roots = { state: G.state, map: G.map };
    const copy = dc(roots, seen, pairs);
    const inv = new Map(); for (const [o, c] of pairs) inv.set(c, o);
    const g = {}; for (const k of GF) g[k] = G[k] === undefined ? undefined : (G[k] !== null && typeof G[k] === 'object' ? JSON.parse(JSON.stringify(G[k])) : G[k]);
    return { roots, copy, pairs, inv, g };
  }
  function restore(G, sn) {
    const back = x => (x !== null && typeof x === 'object' && sn.inv.has(x)) ? sn.inv.get(x) : x;
    for (const [o, c] of sn.pairs) {
      if (Array.isArray(o)) { o.length = c.length; for (let i = 0; i < c.length; i++) o[i] = back(c[i]); }
      else if (o instanceof Map) { o.clear(); for (const [k, v] of c) o.set(back(k), back(v)); }
      else if (o instanceof Set) { o.clear(); for (const v of c) o.add(back(v)); }
      else if (o instanceof Date) o.setTime(c.getTime());
      else if (ArrayBuffer.isView(o)) o.set(c);
      else { for (const k of Object.keys(o)) if (!(k in c)) delete o[k]; for (const k of Object.keys(c)) o[k] = back(c[k]); }
    }
    G.state = sn.roots.state; G.map = sn.roots.map;
    for (const k of GF) { if (sn.g[k] === undefined) delete G[k]; else G[k] = (sn.g[k] !== null && typeof sn.g[k] === 'object') ? JSON.parse(JSON.stringify(sn.g[k])) : sn.g[k]; }
  }
  function marginNow(G) {
    const T = G.tableState();
    const c = (T.closes || [])[(T.closes || []).length - 1];
    if (c && c.path === T.path) return (c.have | 0) - (c.bar | 0);
    return -99; // failed before the close (a stake, a limit, a read played short)
  }
  // search(G): sits in the sandbox, walks every door and answer; returns the best line.
  function search(G, onlyDoors) {
    const t0 = Number(process.hrtime.bigint() / 1000000n); // the harness freezes Date
    const realTel = G.state.telemetry, realSave = G.save;
    G.state.telemetry = [];
    const S0 = snapState(G);
    G.save = function () {};
    searching = true; TL._searching = true;
    let nodes = 0, doorNodes = 0, best = null, capped = false, anyCapped = false;
    const better = (a, b) => !b || (a.win && !b.win) || (a.win === b.win && a.margin > b.margin);
    function dfs(line) {
      nodes++; if (doorNodes++ > NODE_CAP) { capped = true; anyCapped = true; return null; }
      const T = G.tableState();
      if (G.over || T.phase === 'done') return { win: !!G.won && !(T.failedDoors || []).length, margin: marginNow(G), line: line.slice(), result: T.result || null };
      if (T.phase === 'downgrade') return { win: false, margin: marginNow(G), line: line.slice(), fail: ((T.fails || []).slice(-1)[0] || {}).reason || null };
      const tc = (G.state.scholar || {}).tableChoices;
      if (!tc || !tc.options || !tc.options.length) return { win: false, margin: -98, line: line.slice(), stuck: T.phase || '?' };
      let opts = tc.options.filter(o => !(/trial/i.test(String(o.id)) || /TRIAL BY COMBAT/i.test(String(o.label))));
      if (T.phase === 'finals') opts = opts.filter(o => !/poddemand|hosts/.test(o.id)).slice(0, 1).concat(opts.length ? [] : []);
      if (T.phase === 'finals' && !opts.length) opts = tc.options.slice(0, 1);
      if (!opts.length) return { win: false, margin: -97, line: line.slice(), stuck: 'trial-only' };
      const node = snapState(G);
      let b = null;
      for (let i = 0; i < opts.length; i++) {
        if (i) restore(G, node);
        try { G.chooseTableOption(opts[i].id); } catch (e) { warn('choose ' + opts[i].id, e); continue; }
        const r = dfs(line.concat([opts[i].id]));
        if (r && better(r, b)) b = r;
        if (b && b.win) break; // any winning line will do
        if (capped) break;
      }
      return b;
    }
    let doorsTried = [];
    try {
      sceneOrig.call(G);
      const r = { ok: !!G.progState().tableDone };
      if (r.ok) {
        const tc = (G.state.scholar || {}).tableChoices;
        const doorOpts = ((tc && tc.options) || []).filter(o => /^path:/.test(o.id) && (!onlyDoors || onlyDoors.includes(o.id.slice(5))));
        const root = snapState(G);
        for (let i = 0; i < doorOpts.length; i++) {
          if (i) restore(G, root);
          doorNodes = 0; capped = false;
          G.chooseTableOption(doorOpts[i].id);
          const rr = dfs([doorOpts[i].id]);
          doorsTried.push({ door: doorOpts[i].id.slice(5), win: !!(rr && rr.win), margin: rr ? rr.margin : null, nodes: doorNodes, capped, line: rr ? rr.line : null });
          if (rr && better(rr, best)) best = rr;
          if (mode === 'strong' && best && best.win) break;
        }
      } else best = { win: false, margin: -96, line: [], noSeat: true };
    } catch (e) { warn('search', e); }
    allow = false; searching = false; TL._searching = false;
    restore(G, S0);
    G.state.telemetry = realTel; G.save = realSave;
    return { day: day(G), win: !!(best && best.win), margin: best ? best.margin : null, line: best ? best.line : [], nodes, capped: anyCapped, ms: Number(process.hrtime.bigint() / 1000000n) - t0, doors: doorsTried };
  }
  function playLine(G, line) {
    allow = true; const r = tts.call(G); allow = false;
    if (!r || !r.ok) return { ok: false, why: r && r.msg };
    let diverged = null;
    for (const id of line) {
      const tc = (G.state.scholar || {}).tableChoices;
      if (!tc || !(tc.options || []).some(o => o.id === id)) { diverged = id; break; }
      G.chooseTableOption(id);
      if (G.over) break;
    }
    // Finals or any prompt left: the first non-trial answer.
    for (let n = 0; n < 12 && !G.over; n++) {
      const tc = (G.state.scholar || {}).tableChoices;
      if (!tc || !(tc.options || []).length) break;
      const o = tc.options.find(x => !/trial/i.test(x.id) && !/poddemand|hosts/.test(x.id)) || tc.options[0];
      G.chooseTableOption(o.id);
    }
    return { ok: true, diverged };
  }
  function weak(G) {
    const v = G.state.village || {}, s = G.state.scholar || {};
    const roster = (v.roster || []).filter(id => { const p = G.getPerson && G.getPerson(id); return p && !p.dead; }).length;
    return roster < 5 || (v.hungryDays | 0) >= 2 || ((s.health || 0) / (s.maxHealth || 100)) < 0.3;
  }
  let sceneOrig = null, offerOrig = null;
  function armIt(G) {
    armed = true; tts = G.tableTakeSeat; sceneOrig = G.tableScene; offerOrig = G.tableOfferSeatTaker;
    if (mode === 'strong') {
      G.tableTakeSeat = function () { if (searching || allow) return tts.apply(this, arguments); return { ok: false, msg: 'the strong arm takes the seat itself' }; };
      if (offerOrig) G.tableOfferSeatTaker = function () { if (searching || allow) return offerOrig.apply(this, arguments); return { ok: false, msg: 'the strong arm takes the seat itself' }; };
    }
    // oracle: at the bot's own sitting (whatever route it took to the scene), before the
    // scene runs, record what the best line could have done from this state.
    G.tableScene = function () {
      if (!searching && mode === 'oracle' && !TL.oracle) {
        let go = false;
        try { const T = this.tableState(); go = !this.progState().tableDone && T.phase !== 'done' && !T.winDeferred && this.tableSeat().seat !== 'none'; } catch (e) { warn('oracle gate', e); }
        if (go) { try { TL.oracle = search(this); if (process.env.ARM_DBG) require('fs').appendFileSync(process.env.ARM_DBG, JSON.stringify(TL.oracle) + '\n'); } catch (e) { warn('oracle', e); } }
      }
      return sceneOrig.apply(this, arguments);
    };
  }
  const pd = policy.daily;
  policy.daily = function (Gm, ctx) {
    if (!armed) armIt(Gm);
    if (mode === 'strong') {
      try {
        const pg = Gm.progState();
        if (!Gm.over && !pg.tableDone) {
          const pv = Gm.tablePreview();
          if (pv && pv.ready && !Gm.tableEntryBlock()) {
            const d = day(Gm), late = d >= LAST || weak(Gm);
            // Re-search a door only when it could now close: a door's close moves one for one
            // with its opening price, and each read the run meets is worth +2 (TABLE.md), so a
            // door that closed m short is searched again once open + 2*reads has risen by -m
            // (or its branch changed). Forced sits (late/weak) search every door.
            const cand = [];
            try {
              for (const p of (Gm.tableEarnedPaths() || [])) {
                if (!p.earned) continue;
                const br = (Gm.tableBranch(p.id) || {}).branch || 'light';
                const sc = Gm.tablePrice(p.id).open + 2 * Gm.tableDoorReads(p.id, br).filter(r => r.met).length;
                const rec = doorRec[p.id];
                if (!rec || rec.br !== br || sc - rec.sc >= -rec.m || d - rec.d >= 20) cand.push(p.id);
                curSc[p.id] = { sc, br };
              }
            } catch (e) { warn('cand', e); }
            if (late || cand.length) {
              lastSearchDay = d;
              if (process.env.ARM_DBG) require('fs').appendFileSync(process.env.ARM_DBG, 'search d' + d + ' ' + (late ? 'all' : cand.join(',')) + '\n');
              const sr = search(Gm, late ? null : cand);
              for (const x of (sr.doors || [])) if (curSc[x.door]) doorRec[x.door] = { sc: curSc[x.door].sc, br: curSc[x.door].br, m: x.win ? 0 : Math.min(-1, x.margin == null ? -1 : x.margin), d };
              if (process.env.ARM_DBG) require('fs').appendFileSync(process.env.ARM_DBG, JSON.stringify({ d, win: sr.win, m: sr.margin, n: sr.nodes, ms: sr.ms, doors: sr.doors }) + '\n');
              (TL.strongSearches = TL.strongSearches || []).push({ day: d, win: sr.win, margin: sr.margin, nodes: sr.nodes, ms: sr.ms, capped: sr.capped, seat: pv.seat, late });
              if (sr.win || late) {
                const pr = playLine(Gm, sr.line);
                TL.strong = { day: d, predicted: sr, play: pr, late, seat: pv.seat, result: Gm.tableState().result || null, won: !!Gm.won };
              }
            }
          }
        }
      } catch (e) { warn('strong day', e); }
    }
    return pd.apply(this, arguments);
  };
}; };
