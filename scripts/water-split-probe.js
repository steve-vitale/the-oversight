#!/usr/bin/env node
// water-split-probe.js (w14, 2026-12-18): why water reads irrelevant to the
// exploit detector, split by landing and season. Two modes:
//   SEED=.. REGION=.. [DAYS=45] [POLICY=playloop] OUT=<file outside the repo>
//     node scripts/water-split-probe.js
//       one seeded run of a reference bot on a chosen landing region, with
//       the exploit detector, recording each day's season, the body's lowest
//       hydration (after the night's burn, before the dawn cup), the reading
//       the detector takes, the cistern, and where water came from.
//   node scripts/water-split-probe.js --analyze <dir of runs> [out.json]
//       the split: per landing, and per landing and season.
// One harness per process; run seeds in separate processes (3 at a time).
// Reads the game; changes no water number. Evidence:
// evidence/2026-12-18/water-split/README.md.
'use strict';
const fs = require('fs');
const path = require('path');
const TREE = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog, runDays } = require(TREE + '/scripts/sim-harness.js');
const XD = require(TREE + '/scripts/lib/exploit-detector');

async function runOne() {
  const seed = Number(process.env.SEED), days = Number(process.env.DAYS || 45);
  if ((seed >= 5001 && seed <= 5016) || (seed >= 50101 && seed <= 50164)) { console.error('reserved seed'); process.exit(2); }
  const region = process.env.REGION, polName = process.env.POLICY || 'playloop';
  const { Game: G, manifest } = await loadGame({ seed, landing: 'varied', fullTelemetry: false });
  const pool = G.playableRegions().filter(r => (r.landingVariants || []).length).map(r => r.id);
  if (!pool.includes(region)) throw Error('not a landing: ' + region);
  G.debugRegion = region;
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const S = () => G.state.scholar || {};
  const det = XD.attach(G);
  const src = {};
  const cur = { min: 100, gain: {} };
  const look = () => { const h = S().hydration; if (h != null && h < cur.min) cur.min = h; };
  // the night's burn (engine/calories.js resolveDay) lands in endDay; read
  // the body right after it, before the dawn meal's cup refills it
  const ed = G.endDay;
  G.endDay = function () { const r = ed.apply(this, arguments); look(); return r; };
  const wrapGain = (fn) => {
    const o = G[fn];
    if (typeof o !== 'function') return;
    G[fn] = function () {
      look();
      const b = S().hydration || 0; const r = o.apply(this, arguments); const d = (S().hydration || 0) - b;
      if (d > 0) { src[fn] = (src[fn] || 0) + d; cur.gain[fn] = (cur.gain[fn] || 0) + d; }
      return r;
    };
  };
  for (const fn of ['drinkWater', 'drinkFromCell', 'drinkWild', 'hallCup', 'folkRemedy']) wrapGain(fn);
  const tk = G.tickAction;
  G.tickAction = function () { const r = tk.apply(this, arguments); look(); return r; };
  const dayRows = [];
  const mod = require(TREE + '/scripts/policies/' + polName);
  const base = mod[polName] || mod;
  const policy = Object.assign({}, base, {
    upkeep(Gm, ctx) { look(); const r = base.upkeep ? base.upkeep.call(this, Gm, ctx) : undefined; look(); return r; },
    daily(Gm, ctx) {
      look();
      const r = base.daily ? base.daily.call(this, Gm, ctx) : undefined;
      look();
      det.onDaily();
      let season = null; try { season = G.season().id; } catch (e) { season = 'err:' + e.message; }
      const w = (G.state.village || {}).water || {}; const cistern = Math.round((w.clean || 0) + (w.dirty || 0));
      dayRows.push({ day: S().day, season, hyd: Math.round(S().hydration || 0), min: Math.round(cur.min), gain: cur.gain, cistern, atHaven: !!(G.playerAtHaven && G.playerAtHaven()) });
      cur.min = S().hydration == null ? 100 : S().hydration; cur.gain = {};
      return r;
    },
  });
  const res = await quietLog(() => runDays(G, policy, { days, manifest }));
  const rep = det.report();
  const out = {
    seed, days, region, policy: polName, landing: (require(TREE + '/scripts/sim-harness.js').landingOf(G, manifest)),
    endDay: S().day, over: !!G.over, dead: !!(G.over && (S().health || 0) <= 0),
    detector: { days: rep.days, thirstyDays: rep.thirstyDays, drinks: rep.drinks, waterFlag: (rep.flags || []).some(f => f.kind === 'irrelevant_water') },
    src, dayRows,
  };
  fs.writeFileSync(process.env.OUT, JSON.stringify(out));
}

function analyze() {
  const dir = process.argv[3];
  const ARID = { africa_sahel_savanna: 'arid (dry tropical)', south_asia: 'seasonal (monsoon)' };
  const cls = (r) => ARID[r] || 'wet (humid)';
  const runs = fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(dir + '/' + f, 'utf8')));
  const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : '-';
  const byRegion = {};
  for (const r of runs) {
    const k = r.region;
    const g = byRegion[k] = byRegion[k] || { cls: cls(k), runs: 0, flagged: 0, thirstyDays: 0, drinks: 0, days: 0, dryDays: 0, minHyd: 100, src: {}, starts: [], dead: 0 };
    g.runs++; if (r.detector.waterFlag) g.flagged++; if (r.dead) g.dead++;
    g.thirstyDays += r.detector.thirstyDays; g.drinks += r.detector.drinks;
    g.starts.push(r.landing.season + '@' + r.landing.startDate);
    for (const d of r.dayRows) { g.days++; if (d.min < 50) g.dryDays++; if (d.min < g.minHyd) g.minHyd = d.min; }
    for (const [s, v] of Object.entries(r.src)) g.src[s] = (g.src[s] || 0) + v;
  }
  const bySeason = {};
  for (const r of runs) for (const d of r.dayRows) {
    const k = r.region + ' / ' + d.season;
    const g = bySeason[k] = bySeason[k] || { cls: cls(r.region), days: 0, runs: new Set(), dry: 0, low70: 0, hand: 0, hall: 0, away: 0, min: 100, cisternSum: 0, minSum: 0, thirstyRead: 0, uncovered: 0, cupDays: 0 };
    g.days++; g.runs.add(r.seed);
    if (d.min < 50) g.dry++;
    if (d.min < 70) g.low70++;
    const hand = (d.gain.drinkWater || 0) + (d.gain.drinkFromCell || 0) + (d.gain.drinkWild || 0);
    if (hand > 0) g.hand++;
    g.hall += d.gain.hallCup || 0;
    if (!d.atHaven) g.away++;
    if (d.min < g.min) g.min = d.min;
    g.cisternSum += d.cistern || 0;
    g.minSum += d.min;
    if (d.hyd < 50) g.thirstyRead++;
    if (d.gain.hallCup) g.cupDays++;
    if (d.min < 50 && !d.gain.hallCup && !hand) g.uncovered++;
  }
  const out = { runs: runs.length, byRegion: {}, bySeason: {} };
  console.log('Per landing (45 days, playloop bot):');
  for (const [k, g] of Object.entries(byRegion)) {
    const tot = Object.values(g.src).reduce((a, b) => a + b, 0);
    const src = Object.fromEntries(Object.entries(g.src).map(([s, v]) => [s, pct(v, tot)]));
    out.byRegion[k] = { cls: g.cls, runs: g.runs, irrelevantWater: g.flagged, dead: g.dead, thirstyDaysPerRun: +(g.thirstyDays / g.runs).toFixed(1), handDrinksPerRun: +(g.drinks / g.runs).toFixed(1), daysBelow50: pct(g.dryDays, g.days), lowestHydration: g.minHyd, waterBySource: src, starts: g.starts };
    console.log(' ', k.padEnd(22), g.cls.padEnd(20), 'flagged', g.flagged + '/' + g.runs, ' thirsty/run', (g.thirstyDays / g.runs).toFixed(1), ' drinks/run', (g.drinks / g.runs).toFixed(1), ' days<50', pct(g.dryDays, g.days), ' min', g.minHyd, ' src', JSON.stringify(src), ' starts', g.starts.join(' '));
  }
  console.log('\nPer landing and season (days observed):');
  for (const [k, g] of Object.entries(bySeason).sort()) {
    out.bySeason[k] = { cls: g.cls, days: g.days, runs: g.runs.size, meanDawnLow: Math.round(g.minSum / g.days), thirstyAtDailyRead: pct(g.thirstyRead, g.days), daysRefilledByHallCup: pct(g.cupDays, g.days), lowDaysWithNoCupNoDrink: pct(g.uncovered, g.days), daysBelow50: pct(g.dry, g.days), daysBelow70: pct(g.low70, g.days), daysDrankByHand: pct(g.hand, g.days), hallCupPerDay: Math.round(g.hall / g.days), daysAway: pct(g.away, g.days), lowest: g.min, cisternMeanL: Math.round(g.cisternSum / g.days) };
    console.log(' ', k.padEnd(36), 'days', String(g.days).padStart(4), ' runs', g.runs.size, ' dawnLow', Math.round(g.minSum / g.days), ' cup', pct(g.cupDays, g.days), ' read<50', pct(g.thirstyRead, g.days), ' low&nothing', pct(g.uncovered, g.days), ' <50', pct(g.dry, g.days).padStart(4), ' <70', pct(g.low70, g.days).padStart(4), ' drank-by-hand', pct(g.hand, g.days).padStart(4), ' hall cup/day', Math.round(g.hall / g.days), ' away', pct(g.away, g.days), ' min', g.min, ' cistern', Math.round(g.cisternSum / g.days) + 'L');
  }
  if (process.argv[4]) fs.writeFileSync(process.argv[4], JSON.stringify(out, null, 1));
}

if (process.argv[2] === '--analyze') analyze();
else runOne().catch(e => { console.error(e && e.stack || e); process.exit(1); });
