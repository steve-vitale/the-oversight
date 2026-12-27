// ssobs.js <root> <policy> <seed> <days> <outdir>: read-only observer for the sit-seen panel.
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
  const out = { seed: +SEED, policy: POL, seatOpen: null, sit: null, doors: [], residentDays: 0, vetPeak: 0, daily: [] };
  { const o = G.tableTakeSeat; G.tableTakeSeat = function () { const r = o.apply(this, arguments); try { if (r && r.ok && !out.sit) { let sk = null; try { sk = G.tableState().seat; } catch (e) {} out.sit = { day: day(), seat: sk, vets: vets(), roster: ((G.state.village || {}).roster || []).length }; } } catch (e) {} return r; }; }
  { const o = G.chooseTableOption; G.chooseTableOption = function (id) { try { if (/^path:/.test(String(id))) out.doors.push([day(), String(id).slice(5)]); } catch (e) {} return o.apply(this, arguments); }; }
  { const o = G.endDay; G.endDay = function () { try { const s = G.tableSeat(); const v = G.state.village || {}; const n = (v.roster || []).length; if (out.seatOpen == null && s.seat && s.seat !== 'none') out.seatOpen = day(); out.residentDays += n; const vv = vets(); if (vv > out.vetPeak) out.vetPeak = vv; out.daily.push([day(), s.seat || null, n, vv]); } catch (e) {} return o.apply(this, arguments); }; }
  const D = Number(DAYS); let last = -1, stalls = 0;
  while (day() < D && !G.over) {
    await quietLog(async () => { await runDays(G, w, { days: Math.min(10, D - day()), ctx }); });
    if (day() === last) { if (++stalls > 8) break; } else { stalls = 0; last = day(); }
  }
  let T = {}; try { T = G.tableState() || {}; } catch (e) {}
  out.closes = (T.closes || []).map(c => ({ path: c.path, open: c.open, have: c.have, bar: c.bar, ok: c.ok }));
  out.tablePhase = T.phase || null; out.tablePath = T.path || null;
  out.counts = {}; for (const k of Object.keys(ctx)) if (/^cap(WaitVetGuard|PriceWaits|FullSeatHolds|GreedyWaits|SeatTaken|BarChangedDoor)$/.test(k)) out.counts[k] = ctx[k];
  out.end = { day: day(), over: !!G.over, won: !!G.won, lost: !!G.villageLost, alive: !(G.state.scholar.dead), roster: ((G.state.village || {}).roster || []).length, vets: vets(), reason: (G.state.runEnd || {}).reason || null };
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, POL + '-' + SEED + '.json'), JSON.stringify(out));
  console.log(POL, SEED, JSON.stringify(out.end), JSON.stringify(out.sit));
})().catch(e => { console.error(e.stack || e); process.exit(1); });
