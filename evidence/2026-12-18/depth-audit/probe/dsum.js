// dsum.js: read the depth audit's runs (dprobe.js rows) into one summary.
// node dsum.js <outdir> [seedLo-seedHi] > summary.json ; prints a text report on stderr
'use strict';
const fs = require('fs');
const path = require('path');
const FL = require('D:/owtmp/w7/depth/t-18abe05c3/scripts/lib/fun-laws.js');
const dir = process.argv[2] || 'D:/owtmp/w7/depth/out';
const [lo, hi] = (process.argv[3] || '0-99999999').split('-').map(Number);
const groups = {};
for (const f of fs.readdirSync(dir).filter(f => /^run-.*\.json$/.test(f))) {
  const m = f.match(/^run-(old|new)-(.+)-(\d+)\.json$/); if (!m) continue;
  const seed = +m[3]; if (seed < lo || seed > hi) continue;
  let j; try { j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { continue; }
  if (!j.depth) continue;
  const tag = m[1] + '-' + m[2]; j.policy = tag; j._seed = seed;
  (groups[tag] = groups[tag] || []).push(j);
}
const r1 = (x) => Math.round(x * 10) / 10, r2 = (x) => Math.round(x * 100) / 100;
const med = (xs) => { const a = xs.filter(x => x != null).sort((p, q) => p - q); return a.length ? a[Math.floor(a.length / 2)] : null; };
const mean = (xs) => { const a = xs.filter(x => x != null); return a.length ? a.reduce((p, q) => p + q, 0) / a.length : null; };
const DAYS = [25, 50, 75, 100, 120];
const out = {};
for (const [tag, rs] of Object.entries(groups).sort()) {
  const n = rs.length;
  const O = { runs: n, seeds: rs.map(r => r._seed).sort() };
  // outcome
  O.outcome = { won: rs.filter(r => r.outcome.won).length, havenKeptToEnd: rs.filter(r => r.outcome.havenKept && !r.outcome.over).length,
    villageLost: rs.filter(r => /village-lost/.test(r.outcome.endReason || '')).length, ends: {}, gameDayMedian: med(rs.map(r => r.outcome.gameDay)) };
  for (const r of rs) { const k = r.outcome.endReason || '?'; O.outcome.ends[k] = (O.outcome.ends[k] || 0) + 1; }
  // 1. fights (turn-based, the bearer in them)
  const W = {};
  for (const r of rs) for (const f of r.depth.fights) {
    const w = 'w' + (f.wave || '?'); const b = W[w] = W[w] || { n: 0, alone: 0, aloneLost: 0, party: 0, partyLost: 0, won: 0, died: 0 };
    b.n++; if (f.allies > 0) { b.party++; b.partyLost += f.lost || 0; } else { b.alone++; b.aloneLost += f.lost || 0; }
    if (f.result === 'won' || f.result === 'routed') b.won++; b.died += f.died || 0;
  }
  O.fights = Object.fromEntries(Object.entries(W).sort().map(([w, b]) => [w, { perRun: r2(b.n / n), hpAlone: b.alone ? r1(b.aloneLost / b.alone) : null, nAlone: b.alone, hpParty: b.party ? r1(b.partyLost / b.party) : null, nParty: b.party, winPct: Math.round(100 * b.won / b.n), deaths: b.died }]));
  const noHigh = rs.filter(r => !r.depth.fights.some(f => (f.wave || 0) >= 4));
  O.avoid45 = { runsNoW45Fight: noHigh.length, ofThoseWon: noHigh.filter(r => r.outcome.won).length, ofThoseHavenKept: noHigh.filter(r => r.outcome.havenKept && !r.outcome.over).length,
    runsWithW45: n - noHigh.length, withWon: rs.filter(r => !noHigh.includes(r) && r.outcome.won).length, withHavenKept: rs.filter(r => !noHigh.includes(r) && r.outcome.havenKept && !r.outcome.over).length };
  // 5 (coordinator add-on). wave by day, kills by killer
  const waveAt = (r, d) => { const x = r.depth.daily.filter(q => q.d <= d); if (!x.length) return null; const last = x[x.length - 1]; return (r.outcome.over && r.outcome.gameDay < d) ? 'ended' : last.wave; };
  O.waveByDay = Object.fromEntries(DAYS.map(d => { const c = {}; for (const r of rs) { const w = waveAt(r, d); c[w] = (c[w] || 0) + 1; } return [d, c]; }));
  const K = { bearer: 0, villager: 0, byWave: {} };
  for (const r of rs) for (const k of r.depth.kills) { K[k[2]]++; const w = 'w' + k[1]; (K.byWave[w] = K.byWave[w] || { bearer: 0, villager: 0 })[k[2]]++; }
  O.kills = { bearerPerRun: r1(K.bearer / n), villagerPerRun: r1(K.villager / n), byWave: K.byWave };
  O.stuckLow = { runsMaxWave12: rs.filter(r => Math.max(...r.depth.daily.map(q => q.wave || 0)) <= 2).length,
    ofThoseKept: rs.filter(r => Math.max(...r.depth.daily.map(q => q.wave || 0)) <= 2 && r.outcome.havenKept && !r.outcome.over).length,
    ofThoseWon: rs.filter(r => Math.max(...r.depth.daily.map(q => q.wave || 0)) <= 2 && r.outcome.won).length };
  // 2. food
  const P = rs.map(r => r.depth.food.player), Wd = rs.map(r => r.depth.food.world);
  const days = rs.map(r => Math.max(1, r.depth.daily.length));
  O.food = { playerKcalPerDay: Math.round(mean(rs.map((r, i) => P[i] / days[i]))), worldKcalPerDay: Math.round(mean(rs.map((r, i) => Wd[i] / days[i]))),
    playerShare: r2(P.reduce((a, b) => a + b, 0) / Math.max(1, P.reduce((a, b) => a + b, 0) + Wd.reduce((a, b) => a + b, 0))),
    topSources: (() => { const t = {}; for (const r of rs) for (const [k, v] of Object.entries(r.depth.food.bySrc)) t[k] = (t[k] || 0) + v; return Object.fromEntries(Object.entries(t).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => [k, Math.round(v / n)])); })() };
  const dl = (pred) => mean(rs.map(r => r.depth.daily.filter(pred).length));
  O.food.bearerHungryDaysPerRun = r1(dl(q => q.kcal < 500));
  O.food.villagersHungryDaysPerRun = r1(mean(rs.map(r => (r.trace || []).filter(t => (t.hungry || 0) > 0).length)));
  O.food.rationDaysPerRun = r1(dl(q => q.ration));
  O.food.reliefAnswers = (() => { const t = {}; for (const r of rs) for (const [k, v] of Object.entries(r.depth.relief || {})) t[k] = (t[k] || 0) + v; return t; })();
  const cover = (q) => q.roster ? q.pantry / (q.roster * 2000) : null;
  O.food.pantryCoverDaysMedian = Object.fromEntries(DAYS.map(d => [d, (() => { const v = rs.map(r => { const x = r.depth.daily.find(q => q.d >= d); return x ? cover(x) : null; }); return v.some(x => x != null) ? r1(med(v)) : null; })()]));
  O.food.runsPantryUnder2Days = rs.filter(r => r.depth.daily.some(q => q.d > 5 && cover(q) != null && cover(q) < 2)).length;
  // 3. water
  O.water = { bearerDaysHydUnder50PerRun: r1(dl(q => q.hyd < 50)), havenDryDaysPerRun: r1(dl(q => (q.wClean + q.wDirty) <= 0)), havenCleanDryDaysPerRun: r1(dl(q => q.wClean <= 0)), bearerDaysHyd0PerRun: r1(dl(q => q.hyd <= 0)), havenShortDaysPerRun: r1(dl(q => (q.wClean + q.wDirty) < q.roster)),
    thirstTripsCutPerRun: r1(mean(rs.map(r => ((r.counters || {}).thirstHomeDetours || 0) + ((r.counters || {}).capHeedHome || 0)))), heedDrankPerRun: r1(mean(rs.map(r => (r.counters || {}).capHeedDrank || 0))) };
  // 4. deaths
  const C = {};
  for (const r of rs) for (const d of r.deaths || []) { const k = (d.bearer ? 'bearer' : (d.kind || '?')) + ':' + d.cause; C[k] = (C[k] || 0) + 1; }
  O.deaths = Object.fromEntries(Object.entries(C).sort((a, b) => b[1] - a[1]));
  O.food.starvationDeaths = Object.entries(C).filter(([k]) => /starv|hunger/i.test(k)).reduce((a, [, v]) => a + v, 0);
  O.water.thirstDeaths = Object.entries(C).filter(([k]) => /thirst|dehydr/i.test(k)).reduce((a, [, v]) => a + v, 0);
  // 4. decisions against chores (fun-laws dayBudget)
  try { const b = FL.dayBudget(rs)[tag]; O.dayBudget = b ? { pressesPerDay: b.pressesPerDay, decisionsPerDay: b.decisionsPerDay, choresPerDay: b.choresPerDay, choreShare: b.choreShare, liveDayShare: b.liveDayShare, topChores: (b.topChores || []).slice(0, 6) } : null; } catch (e) { O.dayBudget = 'err ' + e.message; }
  O.warn = rs.reduce((a, r) => a + (r.depth.warn || 0), 0);
  out[tag] = O;
}
process.stdout.write(JSON.stringify(out, null, 1));
