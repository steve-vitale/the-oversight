// pantry.js <dir> : pantry run-down anatomy per group.
// For each run: intake/day (world+player) in early window vs the 10 days before
// the pantry first falls under 2 days of cover; outflow/day same windows; roster;
// ration days and relief answers before that day; and the day picks (food-day share).
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
const G = {};
for (const f of fs.readdirSync(dir)) {
  if (!/^run-.*\.json$/.test(f)) continue;
  let j; try { j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { console.error('skip', f, e.message); continue; }
  if (!j.depth || !j.depth.daily) continue;
  const g = f.replace(/^run-/, '').replace(/-\d+\.json$/, '');
  const D = j.depth.daily.filter((q, i, a) => i === 0 || q.d !== a[i - 1].d);
  const rows = [];
  for (let i = 1; i < D.length; i++) {
    const a = D[i - 1], b = D[i];
    const inW = (b.foodW || 0) - (a.foodW || 0), inP = (b.foodP || 0) - (a.foodP || 0);
    const dp = (b.pantry || 0) - (a.pantry || 0);
    rows.push({ d: b.d, inW, inP, out: inW + inP - dp, pantry: b.pantry, roster: b.roster, ration: b.ration });
  }
  // first day cover < 2 days (pantry / (roster*2000)) after day 10
  let low = rows.find(r => r.d > 10 && r.pantry < 2 * 2000 * Math.max(1, r.roster));
  const mean = (arr, k) => arr.length ? arr.reduce((s, r) => s + r[k], 0) / arr.length : null;
  const early = rows.filter(r => r.d >= 5 && r.d <= 30);
  const pre = low ? rows.filter(r => r.d > low.d - 10 && r.d <= low.d) : [];
  const picks = (j.decisions && j.decisions.day && j.decisions.day.picks) || {};
  const nPick = Object.values(picks).reduce((a, b) => a + b, 0) || 0;
  const foodPicks = (picks.forage || 0) + (picks.hunt || 0) + (picks.fish || 0);
  const relief = (j.depth.relief) || {};
  const out = j.outcome || {};
  const rec = {
    seed: j.seed, lowDay: low ? low.d : null, kept: !!out.havenKept, won: !!out.won, days: out.days,
    earlyIn: mean(early, 'inW') + mean(early, 'inP'), earlyOut: mean(early, 'out'), earlyRoster: mean(early, 'roster'),
    preIn: pre.length ? mean(pre, 'inW') + mean(pre, 'inP') : null, preOut: pre.length ? mean(pre, 'out') : null, preRoster: pre.length ? mean(pre, 'roster') : null,
    rationDaysBeforeLow: rows.filter(r => r.ration && (!low || r.d <= low.d)).length,
    rationDaysAll: rows.filter(r => r.ration).length,
    reliefRations: relief.rations || 0, reliefAll: Object.values(relief).reduce((a, b) => a + b, 0),
    foodPickShare: nPick ? foodPicks / nPick : null, playerShare: (() => { const p = rows.reduce((s, r) => s + r.inP, 0), w = rows.reduce((s, r) => s + r.inW, 0); return p + w ? p / (p + w) : 0; })(),
  };
  (G[g] = G[g] || []).push(rec);
}
const r0 = x => x == null ? null : Math.round(x);
const r2 = x => x == null ? null : Math.round(x * 100) / 100;
const med = a => { a = a.filter(x => x != null).sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : null; };
const S = {};
for (const [g, L] of Object.entries(G)) {
  const lows = L.filter(r => r.lowDay != null);
  const withRation = L.filter(r => r.rationDaysAll > 0), noRation = L.filter(r => r.rationDaysAll === 0);
  S[g] = {
    runs: L.length, runsPantryLow: lows.length, medianLowDay: med(lows.map(r => r.lowDay)),
    medEarlyIn: r0(med(L.map(r => r.earlyIn))), medEarlyOut: r0(med(L.map(r => r.earlyOut))), medEarlyRoster: r2(med(L.map(r => r.earlyRoster))),
    medPreLowIn: r0(med(lows.map(r => r.preIn))), medPreLowOut: r0(med(lows.map(r => r.preOut))), medPreLowRoster: r2(med(lows.map(r => r.preRoster))),
    runsRationedBeforeLow: lows.filter(r => r.rationDaysBeforeLow > 0).length,
    keptWithRation: withRation.filter(r => r.kept).length + '/' + withRation.length,
    keptNoRation: noRation.filter(r => r.kept).length + '/' + noRation.length,
    keptByLowFlag: { pantryWentLow: lows.filter(r => r.kept).length + '/' + lows.length, neverLow: L.filter(r => r.lowDay == null && r.kept).length + '/' + L.filter(r => r.lowDay == null).length },
    medFoodPickShare: r2(med(L.map(r => r.foodPickShare))), medPlayerShare: r2(med(L.map(r => r.playerShare))),
    perRun: L.sort((a, b) => a.seed - b.seed).map(r => [r.seed, r.lowDay, r.kept ? 'K' : '-', r0(r.earlyIn), r0(r.preIn), r0(r.earlyOut), r0(r.preOut), r.rationDaysAll, r.reliefRations]),
  };
}
const outF = process.argv[3];
const txt = JSON.stringify(S, null, 1);
if (outF) fs.writeFileSync(outF, txt);
console.log(txt);
