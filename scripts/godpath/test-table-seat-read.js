// test-table-seat-read: the seat row says in words whether the best door
// would carry if the seat were taken today, and whether waiting still adds
// to it (table.js tableSeatRead / tableDoorReach; the lead's call 2026-12-26).
//   1. The read's reach is the sitting's own resolution: for every door, the
//      best walk tableDoorReach finds equals the best of every line played
//      through the real seat, door, beats and close (each line from a copy
//      of the state), at the price where it just carries and one below.
//      "would hear you out" means some line carries; "would not be moved"
//      means every line fails.
//      Control: a band on the price alone (price at or past barAdd, the first
//      build) says "hear you out" for a door whose every real line fails.
//   2. No middle band. Nothing inside a sitting is drawn (the walk runs with
//      the dice put aside and matches the real lines), so once the seat is
//      taken the door is decided by the answers alone. What can still change
//      it is the days before the seat (kills, veterans, deeds, overtime),
//      and that is the second half of the read, not a third band.
//   3. growing: the best door's margin rose within the last overtime span;
//      it stops growing after a span with no rise, and grows on a rise.
//   4. The words carry no number and name no term of the price; reading
//      them changes no state and draws nothing.
//   5. The day's end records the mark, and the seat row's preview carries it.
// Run: node scripts/godpath/test-table-seat-read.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-table-seat-read');
(async () => {
  const store = new Map(); global.localStorage = { getItem: k => store.get(String(k)) ?? null, setItem: (k, v) => store.set(String(k), String(v)), removeItem: k => store.delete(String(k)), key: i => [...store.keys()][i] ?? null, get length() { return store.size; } };
  const G = await K.load({ seed: 7 }); let s, v, pg;
  // PREPARED (test-table-entry's rig): a lesser seat ready on day 100.
  function fresh(){G.tbfight=null;G.over=false;G.won=false;K.newRun(G);s=G.state.scholar;v=G.state.village;pg=G.progState();s.day=100;s.kcal=1800;s.health=100;s.integration=40;s.insideHaven=true;s.monster=null;G.playerTile().type='haven';G.state.systemArrived=true;G.state.networkLive=true;pg.arc=4;pg.tableWaiting=true;pg.tableDone=false;pg.table={};pg.sentimentTaught=true;pg.feastSurgeUsed=true;pg.crises={raid:true,illness:true};pg.deeds={wavesFaced:{},contestsSurvived:3};for(const[w,n]of [[1,4],[2,4],[3,3],[4,2],[5,1]])for(const m of G.data.monsters.filter(m=>m.wave===w).slice(0,n))pg.deeds.wavesFaced[m.id]=w;/* sense review 2026-12-17 #4: rig reads the simulated Village threshold */(function(){const half=Math.ceil(G.ladderCfg().thresholds[0]/2);G.state.waveLedger={3:{points:2*half,perType:{},perTypeX:{}}};G.playerTracks().field.xp=12*half+G._ladderLean(G.villagerId,'field','player');})();G.tablePreview();}
  const realEarned = G.tableEarnedPaths.bind(G), realPrice = G.tablePrice.bind(G);
  let open = 0;
  // PREPARED: every door earned, and each door's price held at a chosen value.
  const rig = () => {
    fresh();
    G.tableEarnedPaths = function () { return realEarned().map(p => Object.assign({}, p, { earned: true })); };
    G.tablePrice = (id) => Object.assign({}, realPrice(id), { open });
    G._seatReachCache = null;
  };
  const restore = (snap) => { G.state = JSON.parse(snap); G.over = false; G.won = false; G.tbfight = null; };
  // The real sitting, every line: the best close the door reaches.
  function realBest(pid) {
    rig();
    const r = G.tableTakeSeat();
    if (!r || !r.ok) return { err: 'seat ' + JSON.stringify(r) };
    const opt = ((G.state.scholar.tableChoices || {}).options || []).find(o => o.id === 'path:' + pid);
    if (!opt) return { err: 'no door' };
    G.chooseTableOption(opt.id);
    let lines = 0, best = -Infinity;
    const go = () => {
      const Tt = G.tableState();
      if (Tt.path !== pid || Tt.phase !== 'challenge') {
        lines++;
        const cl = (Tt.closes || []).filter(c => c.path === pid).pop();
        if (cl) best = Math.max(best, cl.have);
        return;
      }
      const opts = ((G.state.scholar.tableChoices || {}).options || []).filter(o => !/trial/i.test(o.id) && !/TRIAL BY COMBAT/i.test(o.label || ''));
      const snap = JSON.stringify(G.state);
      for (const o of opts) { restore(snap); G.chooseTableOption(o.id); go(); }
      restore(snap);
    };
    go();
    return { best, lines };
  }
  T.section('the read is the sitting\'s own resolution');
  const pids = ['feared', 'beloved', 'witness', 'indispensable', 'relay', 'assimilated', 'defiant', 'storm'];
  const rows = {};
  for (const pid of pids) {
    open = 0; rig();
    const r0 = G.tableDoorReach(pid);
    if (!r0) { rows[pid] = 'no reach'; continue; }
    const just = r0.bar - r0.have; // the price at which the best walk just carries
    const out = { bar: r0.bar };
    for (const [tag, p] of [['carry', just], ['short', just - 1]]) {
      open = p; rig();
      const reach = G.tableDoorReach(pid);
      const real = realBest(pid);
      out[tag] = { price: p, reach: reach && reach.have, real: real.best, lines: real.lines, carries: reach && reach.carries };
    }
    rows[pid] = out;
  }
  const same = pids.every(p => rows[p].carry && rows[p].carry.reach === rows[p].carry.real && rows[p].short.reach === rows[p].short.real);
  T.ok('every door: the read\'s best walk equals the best of every real line', same, JSON.stringify(rows));
  T.ok('"would hear you out" (the price where it carries): a real line carries the bar', pids.every(p => rows[p].carry.carries === true && rows[p].carry.real >= rows[p].bar), JSON.stringify(rows));
  T.ok('"would not be moved" (one below): every real line falls short', pids.every(p => rows[p].short.carries === false && rows[p].short.real < rows[p].bar), JSON.stringify(rows));
  // Control: the first build's band read the price against barAdd alone.
  const add = G.data.tableBeats.price.barAdd | 0;
  const priceOnly = pids.filter(p => { open = add; rig(); const rr = realBest(p); return rr.best < rows[p].bar; });
  T.ok('control: a band on the price alone says "hear you out" at price ' + add + ' where every real line fails', priceOnly.length > 0, JSON.stringify({ priceOnly }));

  T.section('one door, the row\'s words');
  const one = 'beloved';
  open = rows[one].carry.price; rig(); G.tableEarnedPaths = function () { return realEarned().map(p => Object.assign({}, p, { earned: p.id === one })); };
  T.ok('the carrying price reads "hear you out"', G.tableSeatRead().hold === 'over' && /would hear you out/.test(G.tableSeatRead().line));
  open = rows[one].short.price; G._seatReachCache = null;
  T.ok('one below reads "would not be moved"', G.tableSeatRead().hold === 'short' && /would not be moved/.test(G.tableSeatRead().line));

  T.section('are the days still adding to it');
  const span = G.overtimeInterval();
  pg = G.progState(); delete pg.tableReadMark;
  s.day = 100; open = 0; G._seatReachCache = null;
  T.ok('no record yet: still growing', G.tableSeatRead().growing === true);
  G.tableReadTick();
  const m0 = pg.tableReadMark && pg.tableReadMark.best;
  T.ok('the tick records the best margin and its day', pg.tableReadMark && pg.tableReadMark.day === 100 && m0 === G.tableSeatBest().margin, JSON.stringify(pg.tableReadMark));
  s.day = 100 + span - 1; G.tableReadTick();
  T.ok('within one overtime span (' + span + ' days) of the last rise: still growing', G.tableSeatRead().growing === true);
  s.day = 100 + span; G.tableReadTick();
  T.ok('a full span with no rise: stopped growing', G.tableSeatRead().growing === false, JSON.stringify(G.tableSeatRead()));
  open = 1; G._seatReachCache = null;
  T.ok('a rise reads as growing at once', G.tableSeatRead().growing === true);
  G.tableReadTick();
  T.ok('and the mark moves to it', pg.tableReadMark.best === m0 + 1 && pg.tableReadMark.day === 100 + span, JSON.stringify(pg.tableReadMark));

  T.section('the words, and what reading them does');
  const lines = new Set();
  for (const p of [rows[one].short.price, rows[one].carry.price]) for (const grow of [true, false]) { open = p; G._seatReachCache = null; s.day = 120; pg.tableReadMark = { best: G.tableSeatBest().margin, day: grow ? 120 : 120 - span }; lines.add(G.tableSeatRead().line); }
  const said = (G.data.tableBeats.price.terms || []).map(t => String(t.fact).toLowerCase());
  const bad = [...lines].filter(l => /\d/.test(l) || said.some(f => l.toLowerCase().indexOf(f) >= 0));
  T.ok('four different lines, none with a number or a term\'s name', lines.size === 4 && !bad.length, JSON.stringify({ lines: [...lines], bad }));
  open = 2; G._seatReachCache = null;
  const before = JSON.stringify(G.state); let draws = 0; const rnd = Math.random; Math.random = function () { draws++; return rnd(); };
  const msgs = (G.state.log || []).length;
  try { G.tableSeatRead(); } finally { Math.random = rnd; }
  T.ok('reading the row changes no state and draws nothing', JSON.stringify(G.state) === before && draws === 0 && (G.state.log || []).length === msgs, { draws });

  // The walk never writes the live run: it runs on a separate copy (serialized
  // and loaded back, as a save is). Every door earned, so the Defiant door's
  // answers that pay the pantry and take a villager are walked; on top,
  // PREPARED, every beat's choices write a stray key and a trust change.
  rig(); open = 2;
  const fnKept = function () { return 'kept'; };
  G.state.__probeFn = fnKept;
  const liveState = G.state, liveVillage = G.state.village;
  const realChoices = G.tableBeatChoices;
  G.tableBeatChoices = function (beat, Tx) { const v2 = G.state.village; G.state.__stray = 1; v2.trust = v2.trust || {}; v2.trust.__probe = (v2.trust.__probe | 0) - 2; return realChoices.call(this, beat, Tx); };
  const key = () => Object.keys(store).length >= 0 && [...store.keys()].find(k => store.get(k) && store.get(k).indexOf('"runKey"') >= 0 && store.get(k).indexOf('"scholar"') >= 0);
  delete G.state.__probeFn; G.save(); G.state.__probeFn = fnKept;
  const k0 = key(), bytes0 = k0 && store.get(k0), seq0 = G.state.saveSeq | 0;
  const errs = []; const cw = console.warn, ce = console.error;
  console.warn = (...a) => { errs.push(a.join(' ')); }; console.error = (...a) => { errs.push(a.join(' ')); };
  const reads = [];
  try { for (let i = 0; i < 3; i++) { G._seatReachCache = null; reads.push(G.tableSeatRead()); } }
  finally { console.warn = cw; console.error = ce; G.tableBeatChoices = realChoices; }
  delete G.state.__probeFn; G.save(); G.state.__probeFn = fnKept;
  const bytes1 = k0 && store.get(k0);
  // The second save only numbers itself one higher (saveSeq); every other byte must match.
  const strip = b => String(b).replace('"saveSeq":' + (seq0 + 1), '"saveSeq":' + seq0);
  T.ok('three reads of the row: the saved run is byte-identical before and after', !!bytes0 && reads.every(r => r && r.line) && strip(bytes1) === bytes0, { k0, len0: bytes0 && bytes0.length, len1: bytes1 && bytes1.length });
  T.ok('no console warning or error while reading', errs.length === 0, errs.slice(0, 3));
  T.ok('the live run object, and a function kept on it, are still there', G.state === liveState && G.state.village === liveVillage && G.state.__probeFn === fnKept && !('__stray' in G.state), { fn: typeof G.state.__probeFn, stray: '__stray' in G.state });
  delete G.state.__probeFn;

  T.section('wired');
  rig(); open = 5; pg = G.progState(); delete pg.tableReadMark;
  try { G.endDay(); } catch (e) { T.ok('endDay ran', false, e.message); }
  T.ok('the day\'s end records the mark (endDay hook)', !!G.progState().tableReadMark, JSON.stringify(G.progState().tableReadMark));
  rig(); open = 5;
  const pv = G.tablePreview();
  T.ok('the Haven seat row\'s preview carries the read', pv && pv.read === G.tableSeatRead().line, JSON.stringify(pv && pv.read));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
