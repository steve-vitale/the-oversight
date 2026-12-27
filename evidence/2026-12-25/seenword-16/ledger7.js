// ledger7.js = ledger6 + word of beasts (w13 2026-12-25, the seen-word 16): resident sign finds followed each part (found, reached someone at Haven, told, day line, shown in the missed list); waiting days (day 30+, Table not known, a wave short) with a wanted kind told in the last 3 days; resident count per day (for shared-window resident-days); per wave the first day it was short and the day it was met; kills of a short wave's kind, and whether that kind had been told in the 3 days before. Read-only; on a root without seenWord the sign fields read zero. ledger6.js = ledger5 + seatLast: what the seat still lacked, every bar (waves w1-w5, contests, crises, rank, stage, food deeds, ladder) and the Table's own words for it (tableMissingBars), read each day until the Table is set and once more at the end, so a run that never sets it says why (w13 2026-12-25, after the ledger-bot read-out missed it). ledger5.js = screen4 + (with what the screen showed when each began: the standoff's label, awareness and distance, the place's learned risk, the party, night) the fights the bearer's side starts at a standoff (playloop kindBegan: struck first, struck for the ledger, or caught leaving), each with whether the bearer died in it (a different bearer or the run over when the fight is done), and which kind of start the bot's own counters show; plus the bot's ledger counters and the distinct kinds faced per wave at the end. screen4 = screen3 + the seat set recorded at the moment it happens (tableSetAt: day, part, which call set it), by wrapping checkArc, arcBeat and tableAnnounce; the old once-a-day tableSetDay stays beside it. Also tbl: each day the Table preview is up, [day, seat, ready, doors open, overtime tier, standing cost, best door price, its path] (tablePreview is what the seat row shows; the price is NOT shown to a player, logged here only to score sit rules after the fact). screen3 was: screen2 + hurt homecomings (every trip home under 70 HP, turned or not: days to 70, days to going out again, deaths) + screen.js + sign walks: every winPlanMeetAim call (all are w5seek deed walks to be seen), what it aimed at, signs judged past/off, the seat's faced count. <root> <seed> <policy> <days> -> one @@JSON line on stdout. Read-only observer, the
// same for every root. panel3's outcomes, plus:
//  - nights and food in on w12's definitions (D:/owtmp/w12/obs/fill-panel.js): a night is one
//    resident villager's villagerMealDay call (bearer excluded); need = kcalPerDay||2000, halved
//    under rationing; fed >=0.95, short 0.6-0.95, hungry <0.6, fasting; the same against the
//    full need; food in = positive pantryKcalLive change through stockPantry and
//    depositPantryPieces(village), by source.
//  - every expedition: planned parts, legs walked, turned home hurt (leg, HP, distance), what it
//    brought home (haul, meat), new ground walked, died out there (and whether homeward).
//  - everyone who fell below 70 HP while out (first leg it was seen): HP, distance from Haven,
//    whether they then died before getting home, legs to home, fights met on the way.
//  - every field fight: day, beast, outcome, rounds, hopeless flag, beast HP left share,
//    fighters, deaths, expedition or not, the lead's HP at entry.
const path = require('path');
const root = process.argv[2], seed = +process.argv[3], pol = process.argv[4], days = +(process.argv[5] || 120);
const { loadGame, setupGame, runDays, quietLog } = require(path.join(root, 'scripts/sim-harness'));
const policy = require(path.join(root, 'scripts/policies', /^(maker|merchant|caregiver)$/.test(pol) ? 'livelihood' : pol))[pol];
(async () => {
  const { Game: G } = await loadGame({ seed, mode: 'screen', landing: 'varied' });
  const started = []; let pend = null, ctxRef = null; const C = (c, k) => (c && c[k]) | 0;
  const deaths = []; const walks = []; const heal = []; const ff = []; const trips = []; const hurt = [];
  const N = { full: 0, short: 0, hungry: 0, fasting: 0, eaten: 0 }, NF = { full: 0, short: 0, hungry: 0, fasting: 0, rationed: 0, nights: 0 };
  const NB = {}; const foodIn = {}; let foodInTotal = 0;
  let seatLast = null;
  const seatRead = (GG) => { try { const st = GG.tableSeat ? GG.tableSeat() : null; if (!st) return null; const d = st.detail || {}; const pick = {}; for (const k of ['w1', 'w2', 'w3', 'w4', 'w5', 'contestsN', 'crisesN', 'rank', 'stage', 'foodDeeds', 'ladderPeakStage', 'ladderCounted']) if (d[k] !== undefined) pick[k] = d[k]; return { d: day(), seat: st.seat || st.tier || null, detail: pick, missing: GG.tableMissingBars ? GG.tableMissingBars(st) : null }; } catch (e) { console.error('[ledger6] seat', e.message); return null; } };
  let residentDays = 0, res, tableOpenDay = null, tableSetDay = null, tableSetAt = null; const tbl = [];
  const day = () => G.state.scholar.day | 0;
  const v = () => G.state.village || {};
  const hp = id => { const h = (v().health || {})[id]; return (h === undefined || h === null) ? 100 : Number(h); };
  const home = () => ({ x: v().px != null ? v().px : 4, y: v().py != null ? v().py : 4 });
  const node = id => { try { return G.npcNode(id); } catch (e) { return null; } };
  const dHome = id => { const n = node(id), h = home(); return n ? Math.max(Math.abs(n.nx - h.x), Math.abs(n.ny - h.y)) : -1; };
  const exOf = id => { try { const st = G.agencyState(); return st && st.exped && st.exped[id]; } catch (e) { return null; } };
  const nodesOf = id => { try { return Object.keys(G.agencyOf(id).stats[id].nodes || {}).length; } catch (e) { return 0; } };
  const wrap = (name, fn) => { const o = G[name]; if (typeof o !== 'function') return false; G[name] = function () { return fn.call(this, o, arguments); }; return true; };
  const open = {}; // vid -> trip record in progress
  const hurtOpen = {}; // vid -> hurt record in progress
  const close = (vid, how) => {
    const t = open[vid]; if (t) { t.end = how; t.endDay = day(); delete open[vid]; }
    const h = hurtOpen[vid]; if (h) { h.end = how; h.endDay = day(); delete hurtOpen[vid]; }
  };
  await quietLog(async () => {
    await setupGame(G);
    const people = () => (G.data.villagers || []).concat(G.data.background_survivors || []);
    const dead0 = new Set(people().filter(p => p && p.dead).map(p => p.id));
    const oTele = G.tele;
    G.tele = function (type, data) {
      try {
      } catch (e) { console.error('[screen] tele', e.message); }
      return oTele.apply(this, arguments);
    };
    const pdeaths = [];
    const oRD = G.registerDeath;
    G.registerDeath = function (o) {
      try {
        if (o && (o.kind === 'person' || o.kind === 'villager') && o.villagerId && o.villagerId !== 'player') {
          const k = String(o.killerId || '');
          const ex = exOf(o.villagerId); if (ex && ex.meetSign && open[o.villagerId] && !open[o.villagerId].sign) open[o.villagerId].sign = ex.meetSign.mid;
          pdeaths.push([day(), o.cause || null, k ? k.split(':')[0] : null]);
          deaths.push({ d: day(), away: ex ? 1 : 0, homeward: ex && ex.homeward ? 1 : 0, hurtOut: hurtOpen[o.villagerId] ? 1 : 0, cause: o.cause || null });
          if (ex || hurtOpen[o.villagerId]) close(o.villagerId, ex && ex.homeward ? 'diedHomeward' : 'died');
        }
      } catch (e) { console.error('[screen] rd', e.message); }
      return oRD.apply(this, arguments);
    };
    wrap('startExpedition', function (orig, a) {
      const vid = a[0], had = !!exOf(vid);
      const r = orig.apply(this, a);
      try {
        const ex = exOf(vid);
        if (ex && !had) open[vid] = { vid, d: day(), dur: ex.duration, dist: ex.dist, directed: !!(a[4] && a[4].tx != null), legs: 0,
          n0: nodesOf(vid), hp0: hp(vid), turnLeg: null, turnHp: null, turnDist: null, haul: 0, meat: 0, newNodes: 0, fights: 0, fightsHome: 0, end: null };
        if (open[vid] && ex && !had) trips.push(open[vid]);
        if (ex && !had) for (const hr of heal) if (hr.vid === vid && hr.expDay == null) hr.expDay = day();
      } catch (e) { console.error('[screen] start', e.message); }
      return r;
    });
    wrap('expeditionLeg', function (orig, a) {
      const vid = a[0];
      try {
        const t = open[vid], h0 = hp(vid);
        if (t && h0 < 70 && !hurtOpen[vid]) { const rec = { vid, d: day(), hp: Math.round(h0), dist: dHome(vid), legsLeft: Math.max(0, (t.dur | 0) - (t.legs | 0)), fights: 0, fightsLost: 0, end: null, legsAfter: 0 }; hurtOpen[vid] = rec; hurt.push(rec); }
        if (hurtOpen[vid]) hurtOpen[vid].legsAfter++;
      } catch (e) { console.error('[screen] leg0', e.message); }
      const r = orig.apply(this, a);
      try {
        const t = open[vid], ex = exOf(vid);
        if (t && ex) { if (ex.meetSign && !t.sign) t.sign = ex.meetSign.mid; t.legs = ex.legs; if (ex.homeward && t.turnLeg == null) { t.turnLeg = ex.legs; t.turnHp = Math.round(hp(vid)); t.turnDist = dHome(vid); } }
      } catch (e) { console.error('[screen] leg1', e.message); }
      return r;
    });
    wrap('expeditionReturn', function (orig, a) {
      const vid = a[0];
      try {
        const t = open[vid], ex = exOf(vid);
        if (t && ex) {
          for (const f of ex.finds || []) t.haul += f.kcal || 0;
          for (const m of ex.meat || []) if (m) t.meat += m.kcal || 0;
          t.legs = ex.legs; if (ex.homeward && t.turnLeg == null) { t.turnLeg = ex.legs; t.turnHp = null; }
        }
      } catch (e) { console.error('[screen] ret0', e.message); }
      const r = orig.apply(this, a);
      try { const t = open[vid]; if (t) { t.newNodes = nodesOf(vid) - t.n0; const h = hp(vid); if (h < 70) heal.push({ vid, d: day(), hp: Math.round(h), turned: t.turnLeg != null ? 1 : 0, healDay: null, outDay: null, expDay: null, diedDay: null }); } close(vid, 'home'); } catch (e) { console.error('[screen] ret1', e.message); }
      return r;
    });
    wrap('villagerMealDay', function (orig, a) {
      const r = orig.apply(this, a);
      try {
        if (a[0] !== G.villagerId && r) {
          const p = a[1] || {}; const vv = a[2] || v(); const dd = day(); const ration = !!(vv.rationing && vv.rationing.until >= dd);
          const nb = (p.kcalPerDay || 2000) * (ration ? 0.5 : 1), nf = (p.kcalPerDay || 2000); N.eaten += r.ate || 0;
          const cls = r.fasting ? 'fasting' : ((r.ate || 0) >= nb * 0.95 ? 'full' : ((r.ate || 0) >= nb * 0.6 ? 'short' : 'hungry'));
          const c2 = r.fasting ? 'fasting' : ((r.ate || 0) >= nf * 0.95 ? 'full' : ((r.ate || 0) >= nf * 0.6 ? 'short' : 'hungry'));
          N[cls]++; NF[c2]++; NF.nights++; if (ration) NF.rationed++;
          const bk = dd <= 30 ? 'd1-30' : dd <= 60 ? 'd31-60' : dd <= 90 ? 'd61-90' : 'd91+';
          const o = (NB[bk] = NB[bk] || { full: 0, short: 0, hungry: 0, fasting: 0, fullNeedHungry: 0 }); o[cls]++; if (c2 === 'hungry') o.fullNeedHungry++;
        }
      } catch (e) { console.error('[screen] meal', e.message); }
      return r;
    });
    const noteIn = (k, d) => { foodIn[k] = (foodIn[k] || 0) + d; foodInTotal += d; };
    wrap('stockPantry', function (orig, a) {
      let b = 0; try { b = G.pantryKcalLive(v()); } catch (e) {}
      const r = orig.apply(this, a);
      try { const d = G.pantryKcalLive(v()) - b; if (d > 0) noteIn(String(a[1] || 'other').replace(/\(.*$/, '').replace(/ from .*$/, '').trim().slice(0, 30), d); } catch (e) { console.error('[screen] stock', e.message); }
      return r;
    });
    wrap('depositPantryPieces', function (orig, a) {
      let b = 0; try { if (a[0] === v()) b = G.pantryKcalLive(v()); } catch (e) {}
      const r = orig.apply(this, a);
      try { if (a[0] === v()) { const d = G.pantryKcalLive(v()) - b; const nm = String((a[1] && a[1].name) || 'other'); if (d > 0) noteIn(/forag/i.test(nm) || (a[1] && a[1].plantId) ? 'foraged' : nm.slice(0, 24), d); } } catch (e) { console.error('[screen] deposit', e.message); }
      return r;
    });
    const stat = k => { try { return ((v().winPlanStats || {})[k]) | 0; } catch (e) { return 0; } };
    wrap('winPlanMeetAim', function (orig, a) {
      const p0 = stat('meetSignJudgedPast'), o0 = stat('meetSignJudgedOff');
      const r = orig.apply(this, a);
      try {
        const members = a[3] || [a[0]];
        let purpose = null; for (const id of members) { const pl = (v().winPlan || {})[id]; if (pl && pl.w5seek && (pl.needWave | 0) === 5) { purpose = 'meet'; break; } }
        if (purpose) {
          let faced = null; try { const st = G.tableSeat(); faced = st && st.detail ? st.detail.w5 : null; } catch (e) {}
          const signs = (v().meetSigns || []).filter(sg => sg && day() - sg.day <= 14).map(sg => [sg.mid, sg.day, sg.seen ? [sg.seen.n, sg.seen.died, sg.seen.hardest, sg.seen.outcome] : null]);
          walks.push([day(), purpose, r && r.sign ? r.sign.mid : (r && r.stale ? 'stale' : null), stat('meetSignJudgedPast') - p0, stat('meetSignJudgedOff') - o0, faced, members.length, members.map(id => Math.round(hp(id))), signs, members]);
        }
      } catch (e) { console.error('[screen2] aim', e.message); }
      return r;
    });
    wrap('fieldFight', function (orig, a) {
      const vid = a[0], mdef = a[1], opts = a[3] || {};
      const hpIn = hp(vid), ex = exOf(vid);
      const r = orig.apply(this, a);
      try {
        if (r && mdef) {
          let left = null; try { left = r.mHpStart > 0 && r.mHpLeft != null ? r.mHpLeft / r.mHpStart : null; } catch (e) {}
          const j = 1 + (r.allyVid ? 1 : 0) + (r.ally2Vid ? 1 : 0) + (r.ally3Vid ? 1 : 0);
          const fd = (r.outcome === 'vDie' ? 1 : 0) + ['ally', 'ally2', 'ally3'].filter(k => r[k + 'EntryHp'] > 0 && r[k + 'HpLeft'] === 0).length;
          ff.push([day(), mdef.id, mdef.wave || 0, r.outcome, r.rounds | 0, r.fleeHopeless ? 1 : 0, left == null ? null : Math.round(left * 100) / 100, j, fd, ex ? 1 : 0, Math.round(hpIn), ex && ex.homeward ? 1 : 0]);
          if (open[vid]) { open[vid].fights++; if (ex && ex.homeward) open[vid].fightsHome++; }
          for (const id of [vid, r.allyVid, r.ally2Vid, r.ally3Vid]) if (id && hurtOpen[id]) { hurtOpen[id].fights++; if (r.outcome === 'vDie' || r.outcome === 'vFlee') hurtOpen[id].fightsLost++; }
        }
      } catch (e) { console.error('[screen] ff', e.message); }
      return r;
    });
    // A fight the bearer's side began ends at tbEnd: whether the bearer died is read there.
    wrap('tbEnd', function (orig, a) { const r = orig.apply(this, a); try { if (pend && ctxRef && ctxRef.__settle) { pend.r.via = 'tbEnd'; ctxRef.__settle(); } } catch (e) { console.error('[ledger5] tbEnd', e.message); } return r; });
    for (const nm of ['checkArc', 'arcBeat', 'tableAnnounce']) {
      const orig = G[nm]; if (typeof orig !== 'function') { console.error('[screen4] no ' + nm); continue; }
      G[nm] = function () { const r = orig.apply(this, arguments);
        try { if (tableSetAt == null) { const pg = G.progState(); if (pg && pg.tableAnnounced) tableSetAt = { d: day(), part: G.dayPart, via: nm }; } } catch (e) { console.error('[screen4] set', e.message); }
        return r; };
    }
    // ---- word of beasts (ledger7) ----
    const byIdW = {}; for (const m of G.data.monsters || []) byIdW[m.id] = m.wave | 0;
    const NEED7 = { w1: 4, w2: 4, w3: 3, w4: 2, w5: 1 };
    const track7 = new Map(); const toldW = {}; // day -> Set(mid)
    const follow7 = () => { try { const vv = G.state.village || {}, d = day();
      for (const f of vv.signFinds || []) { const k = [f.who, f.mid, f.x, f.y, f.day].join('|'); if (!track7.has(k)) track7.set(k, { f }); }
      for (const t of track7.values()) if (t.f.told === true && t.toldDay == null) { t.toldDay = t.f.toldDay != null ? t.f.toldDay : d; (toldW[t.toldDay] = toldW[t.toldDay] || new Set()).add(t.f.mid); }
    } catch (e) { console.error('[ledger7] follow', e.message); } };
    const _ap7 = G.advancePart; G.advancePart = function () { const r = _ap7.apply(this, arguments); follow7(); return r; };
    const resByDay = {}; let wait7 = 0, waitTold7 = 0; const waveShort = {}, waveMet = {}; const kills7 = []; let klSeen = 0;
    const daily7 = (GG) => { try {
      const d = day(); resByDay[d] = (v().roster || []).length;
      const t = GG.tableSeat ? GG.tableSeat() : null, dd = (t && t.detail) || {};
      const miss = []; for (const w of [1, 2, 3, 4, 5]) { const short = (dd['w' + w] | 0) < NEED7['w' + w]; if (short) { miss.push(w); if (waveShort[w] == null) waveShort[w] = d; } else if (waveShort[w] != null && waveMet[w] == null) waveMet[w] = d; }
      const kl = G.state.waveKillLog || [];
      for (; klSeen < kl.length; klSeen++) { const e = kl[klSeen]; if (!e) continue; const w = byIdW[e.mid] | 0; let toldRecent = false; for (let x = d - 3; x <= d; x++) if (toldW[x] && toldW[x].has(e.mid)) toldRecent = true; kills7.push([e.d != null ? e.d : d, e.mid, w, miss.includes(w) ? 1 : 0, toldRecent ? 1 : 0]); }
      let known = false; try { known = GG.tableKnown ? GG.tableKnown() : false; } catch (e) {}
      if (d >= 30 && !known && miss.length) { wait7++; let hit = false; for (let x = d - 3; x <= d; x++) if (toldW[x]) for (const mid of toldW[x]) if (miss.includes(byIdW[mid] | 0)) hit = true; if (hit) waitTold7++; }
    } catch (e) { console.error('[ledger7] daily', e.message); } };
    const pol2 = Object.assign({}, policy, {
      daily(GG, ctx) {
        if (ctx && ctxRef !== ctx) { ctxRef = ctx; let cur = ctx.plKindFight || null; const snap = { lf: C(ctx, 'plLedgerFace'), fs: C(ctx, 'plFirstStrikes'), cg: C(ctx, 'plCaught') };
          const settle = () => { if (!pend) return; try { const sc = G.state.scholar || {}; pend.r.died = (sc.villagerId !== pend.vid || G.over) ? 1 : 0; pend.r.endDay = day(); pend.r.hpEnd = Math.round(sc.health || 0); } catch (e) { console.error('[ledger5] settle', e.message); } pend = null; };
          ctxRef.__settle = settle;
          Object.defineProperty(ctx, 'plKindFight', { configurable: true, enumerable: true, get() { return cur; }, set(x) {
            try { if (x) { settle(); const how = C(ctx, 'plLedgerFace') > snap.lf ? 'ledger' : C(ctx, 'plFirstStrikes') > snap.fs ? 'first' : C(ctx, 'plCaught') > snap.cg ? 'caught' : 'other'; snap.lf = C(ctx, 'plLedgerFace'); snap.fs = C(ctx, 'plFirstStrikes'); snap.cg = C(ctx, 'plCaught');
              let shown = null; try { const sd = G.standoffRead && G.standoffRead(); const pr = G.placeRisk ? G.placeRisk(G.map.px, G.map.py) : null; shown = sd ? { label: sd.label || null, aware: sd.aware || null, dist: sd.dist == null ? null : sd.dist, refuse: sd.fight && sd.fight.ok === false ? (sd.fight.why || 'refused') : null, risk: pr ? pr.level : null, riskWhy: pr ? (pr.why || null) : null, party: ((G.state.village || {}).party || []).length, night: G.isNight ? !!G.isNight() : null } : null; } catch (e) { console.error('[ledger5] shown', e.message); }
              const r = { d: day(), mid: x.mid, how, hp0: Math.round(x.hp0 || 0), shown, died: null }; started.push(r); pend = { vid: x.vid, r }; } else settle(); } catch (e) { console.error('[ledger5] kf', e.message); }
            cur = x; } }); }
        try { residentDays += (v().roster || []).length; } catch (e) {}
        try { for (const hr of heal) { if (hr.diedDay != null) continue; const p = G.vpOf(hr.vid); if (p && p.dead) { hr.diedDay = day(); continue; } if (hr.healDay == null && hp(hr.vid) >= 70) hr.healDay = day(); if (hr.outDay == null && day() > hr.d && (v().away || {})[hr.vid]) hr.outDay = day(); } } catch (e) { console.error('[screen3] heal', e.message); }
        try { if (tableOpenDay == null && GG.tableActive && GG.tableActive()) tableOpenDay = day(); } catch (e) {}
        try { if (tableSetDay == null && GG.progState && GG.progState().tableAnnounced) tableSetDay = day(); } catch (e) {}
        if (tableSetDay == null) { const sr = seatRead(GG); if (sr) seatLast = sr; }
        try { const pv = GG.tablePreview ? GG.tablePreview() : null; if (pv) { let best = null; for (const p of (GG.tableEarnedPaths() || [])) { if (!p || !p.earned) continue; const pr = GG.tablePrice(p.id); if (!best || pr.open > best.open) best = { open: pr.open, path: p.id }; } tbl.push([day(), pv.seat, pv.ready ? 1 : 0, (pv.doors || []).length, pv.overtime | 0, pv.standingCost || 0, best ? best.open : null, best ? best.path : null]); } } catch (e) { console.error('[screen4] tbl', e.message); }
        daily7(GG);
        const rr = policy.daily ? policy.daily.apply(policy, arguments) : undefined;
        return rr;
      } });
    res = await runDays(G, pol2, { days });
    globalThis.__l7 = { track7, wait7, waitTold7, resByDay, waveShort, waveMet, kills7 }; globalThis.__pd = pdeaths; globalThis.__dead = people().filter(p => p && p.dead && !dead0.has(p.id)).length;
  });
  try { if (pend) { const sc = G.state.scholar || {}; pend.r.died = (sc.villagerId !== pend.vid || G.over) ? 1 : 0; pend.r.endDay = day(); pend.r.atEnd = 1; } } catch (e) { console.error('[ledger5] final', e.message); }
  for (const id of Object.keys(open)) close(id, 'open');
  if (tableSetDay == null && !G.over) { const sr = seatRead(G); if (sr) seatLast = sr; }
  const kl = G.state.waveKillLog || [];
  let won = 0; try { won = G.won ? 1 : 0; } catch (e) {}
  let ground = 0; try { const s = new Set(); const st = G.agencyState(); for (const id of Object.keys((st && st.stats) || {})) for (const k of Object.keys(st.stats[id].nodes || {})) s.add(k); ground = s.size; } catch (e) {}
  const out = {
    root: path.basename(root), seed, policy: pol, days: res.days, gameDays: day(), endReason: res.endReason, won,
    residentDays, tableSetDay, tableSetAt, seatLast, tbl, tableSitDay: tableOpenDay, homewardTurns: v().homewardTurns || 0,
    deaths, peopleDied: globalThis.__dead, personDeathList: globalThis.__pd,
    kills: kl.map(e => [e.d, e.mid, e.w | 0, (e.via === 'player' || e.by === 'player' || e.by === 'p') ? 'bearer' : (e.by ? 'villager' : 'unknown')]).filter(x => x[2] >= 4),
    killsAll: kl.length, nights: N, nightsFullNeed: NF, nightsBy: NB, foodIn, foodInTotal, ground,
    trips, hurt, ff, walks, heal, winPlanStats: v().winPlanStats || {},
    started, ledgerCtx: ctxRef ? { read: C(ctxRef, 'plLedgerRead'), face: C(ctxRef, 'plLedgerFace'), refused: C(ctxRef, 'plLedgerFaceRefused'), seek: C(ctxRef, 'plLedgerSeek'), waves: ctxRef.plLedgerWaves || null, firstStrikes: C(ctxRef, 'plFirstStrikes'), caught: C(ctxRef, 'plCaught') } : null,
    seen: (() => { const L7 = globalThis.__l7, T = [...L7.track7.values()]; return { found: T.length, reached: T.filter(t => Object.keys(t.f.knows || {}).length || t.f.told === true).length, told: T.filter(t => t.f.told === true).length, toldDay: T.filter(t => t.f.toldTo === 'bearer').length, shownFirst: T.filter(t => t.f.shownAs === 'first').length, shownDanger: T.filter(t => t.f.shownAs === 'dangerous').length, old: T.filter(t => t.f.told === 'old').length, waitDays: L7.wait7, waitTold: L7.waitTold7 }; })(),
    resByDay: globalThis.__l7.resByDay, waveShort: globalThis.__l7.waveShort, waveMet: globalThis.__l7.waveMet, kills7: globalThis.__l7.kills7,
    facedByWave: (() => { try { const f = (G.deedState() || {}).wavesFaced || {}; const o = {}; for (const k of Object.keys(f)) o['w' + f[k]] = (o['w' + f[k]] || 0) + 1; return o; } catch (e) { return null; } })(),
  };
  process.stdout.write('\n@@' + JSON.stringify(out) + '\n');
})().catch(e => { console.error(e.stack); process.exit(1); });
