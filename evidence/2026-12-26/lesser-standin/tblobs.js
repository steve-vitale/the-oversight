// tblobs.js <root> <policy> <seed> <days> <outdir>: the Table's lesser-seat bars each day,
// monster arrivals by wave, and each kind's first blow-by-blow face (read-only wraps, no draws).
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
  const waveOf = id => { const m = (G.data.monsters || []).find(x => x.id === id); return (m && m.wave) || 1; };
  const out = { seed: +SEED, policy: POL, daily: [], spawns: [], faced: [] };
  { const o = G.spawnWorldMonster; G.spawnWorldMonster = function (mdef) { const r = o.apply(this, arguments); try { const id = typeof mdef === 'string' ? mdef : mdef && mdef.id; if (id) out.spawns.push([day(), waveOf(id), id]); } catch (e) {} return r; }; }
  { const o = G.recordDeedFight; G.recordDeedFight = function (mid) { let had = true; try { had = !!((G.deedState().wavesFaced || {})[mid]); } catch (e) {} const r = o.apply(this, arguments); try { if (!had && mid) out.faced.push([day(), waveOf(mid), mid]); } catch (e) {} return r; }; }
  { const o = G.endDay; G.endDay = function () { try { const s = G.tableSeat(); const d = s.detail || {}; const v = G.state.village || {}; out.daily.push([day(), s.seat, d.w1, d.w2, d.w3, d.w4, d.w5, d.contestsN, d.crisesN, d.rank, d.stage, d.foodDeeds ? 1 : 0, d.ladderPeakStage, (v.roster || []).length, G.state.scholar.health, G.unlockedWave()]); } catch (e) {} return o.apply(this, arguments); }; }
  const D = Number(DAYS); let last = -1, stalls = 0;
  while (day() < D && !G.over) {
    await quietLog(async () => { await runDays(G, w, { days: Math.min(10, D - day()), ctx }); });
    if (day() === last) { if (++stalls > 8) break; } else { stalls = 0; last = day(); }
  }
  out.end = { day: day(), over: !!G.over, won: !!G.won, lost: !!G.villageLost, alive: !(G.state.scholar.dead), roster: ((G.state.village || {}).roster || []).length };
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, POL + '-' + SEED + '.json'), JSON.stringify(out));
  console.log(POL, SEED, JSON.stringify(out.end));
})().catch(e => { console.error(e.stack || e); process.exit(1); });
