// sopobs.js <root> <policy> <seed> <days> <outdir>: read-only observer for the one-party panel:
// w5obs.js (the first-Producer panel's) plus deaths, deaths on a wave-5 trip (the dead
// villager held a wave-5 seek or was in a wave-5 seeker's party), and the most wave-5
// seekers at once.
// (w5obs header follows)
// (ssobs.js, the sit-seen observer, plus: the first day the lesser seat lacked only a Producer
// faced, the first day a Producer was faced, and the win-plan's w5seek counters at the end).
// Records per run: end, seat-open day, sit day and seat, door walked, its close,
// resident-days (roster summed over days), living veterans at the sit and at the end,
// lost Haven. Wraps only; draws nothing.
'use strict';
const path = require('path'), fs = require('fs');
const [ROOT, POL, SEED, DAYS, OUT] = process.argv.slice(2);
const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts/sim-harness.js'));
(async () => {
  const pmod = require(path.join(ROOT, 'scripts/policies/' + POL + '.js'));
  const policy = pmod[POL] || pmod;
  const { Game: G } = await loadGame({ seed: Number(SEED), landing: 'varied' });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const ctx = {}; const w = Object.assign({}, policy); if (policy.setup) { w.setup = policy.setup.bind(policy); w.setup(G, ctx); }
  const day = () => G.state.scholar.day;
  const vets = () => { try { const r = G.waveCombatReadiness(5); return r ? (r.veterans | 0) : 0; } catch (e) { return -1; } };
  const out = { seed: +SEED, policy: POL, deaths: 0, tripDeaths: 0, tripDeathDays: [], seekersPeak: 0, onlyW5: null, w5Day: null, w5Two: null, seatOpen: null, sit: null, doors: [], residentDays: 0, vetPeak: 0, daily: [] };
  { const o = G.tableTakeSeat; G.tableTakeSeat = function () { const r = o.apply(this, arguments); try { if (r && r.ok && !out.sit) { let sk = null; try { sk = G.tableState().seat; } catch (e) {} out.sit = { day: day(), seat: sk, vets: vets(), roster: ((G.state.village || {}).roster || []).length }; } } catch (e) {} return r; }; }
  { const o = G.chooseTableOption; G.chooseTableOption = function (id) { try { if (/^path:/.test(String(id))) out.doors.push([day(), String(id).slice(5)]); } catch (e) {} return o.apply(this, arguments); }; }
  { const o = G.endDay; G.endDay = function () { try { const s = G.tableSeat(); const v = G.state.village || {}; const n = (v.roster || []).length; if (out.seatOpen == null && s.seat && s.seat !== 'none') out.seatOpen = day(); out.residentDays += n; const vv = vets(); if (vv > out.vetPeak) out.vetPeak = vv; out.daily.push([day(), s.seat || null, n, vv]); const dd = s.detail || {}; if (s.seat === 'none' && out.onlyW5 == null) { const sh = shortOf(dd); if (sh.length === 1 && sh[0] === 'w5') out.onlyW5 = day(); } if (out.w5Day == null && (dd.w5 | 0) >= 1) out.w5Day = day(); if (out.w5Two == null && (dd.w5 | 0) >= 2) out.w5Two = day(); } catch (e) {} return o.apply(this, arguments); }; }
  // the lesser seat's terms short, by the observer's own copy of the rule (the same in both arms;
  // table.js lesserShort in NEW), from tableSeat's detail and lesserWaveGaps (both arms have it)
  function shortOf(d) { const o = []; const w = k => (d['w' + k]) | 0; const g = G.lesserWaveGaps(d); if (g.early) o.push('waves-early'); if (w(3) < 3) o.push('w3'); if (w(4) < 2) o.push('w4'); if (w(5) < 1) o.push('w5'); if (!((d.contestsN | 0) >= 3)) o.push('contests'); if (!((d.crisesN | 0) >= 2)) o.push('crises'); if (!(d.rank === 'regional' || d.rank === 'national' || d.rank === 'global')) o.push('scale'); if (!((d.stage | 0) >= 2)) o.push('stage'); if (!d.foodDeeds) o.push('food'); if (!((d.ladderPeakStage | 0) >= 1)) o.push('ladder'); return o; }
  { const o = G.winPlanOnVillagerDeath; if (typeof o === 'function') G.winPlanOnVillagerDeath = function (vid) { try { out.deaths++; const wp = ((G.state.village || {}).winPlan) || {}; const own = wp[vid]; let trip = !!(own && own.w5seek && (own.needWave | 0) === 5); for (const h of Object.keys(wp)) { const p = wp[h]; if (p && p.w5seek && (p.needWave | 0) === 5 && (p.party || []).includes(vid)) trip = true; } if (trip) { out.tripDeaths++; out.tripDeathDays.push(day()); } } catch (e) {} return o.apply(this, arguments); }; }
  { const o = G.endDay; G.endDay = function () { try { const wp = ((G.state.village || {}).winPlan) || {}; let n = 0; for (const h of Object.keys(wp)) { const p = wp[h]; if (p && p.w5seek && (p.needWave | 0) === 5) n++; } if (n > out.seekersPeak) out.seekersPeak = n; } catch (e) {} return o.apply(this, arguments); }; }
  const D = Number(DAYS); let last = -1, stalls = 0;
  while (day() < D && !G.over) {
    await quietLog(async () => { await runDays(G, w, { days: Math.min(10, D - day()), ctx }); });
    if (day() === last) { if (++stalls > 8) break; } else { stalls = 0; last = day(); }
  }
  let T = {}; try { T = G.tableState() || {}; } catch (e) {}
  out.closes = (T.closes || []).map(c => ({ path: c.path, open: c.open, have: c.have, bar: c.bar, ok: c.ok }));
  out.tablePhase = T.phase || null; out.tablePath = T.path || null;
  out.counts = {}; for (const k of Object.keys(ctx)) if (/^cap(WaitVetGuard|PriceWaits|FullSeatHolds|GreedyWaits|SeatTaken|BarChangedDoor)$/.test(k)) out.counts[k] = ctx[k];
  try { const st = ((G.state.village || {}).winPlanStats) || {}; out.w5 = {}; for (const k of Object.keys(st)) if (/^w5seek/.test(k)) out.w5[k] = st[k]; } catch (e) { out.w5 = null; }
  out.end = { day: day(), over: !!G.over, won: !!G.won, lost: !!G.villageLost, alive: !(G.state.scholar.dead), roster: ((G.state.village || {}).roster || []).length, vets: vets(), reason: (G.state.runEnd || {}).reason || null };
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, POL + '-' + SEED + '.json'), JSON.stringify(out));
  console.log(POL, SEED, JSON.stringify(out.end), JSON.stringify(out.sit));
})().catch(e => { console.error(e.stack || e); process.exit(1); });
