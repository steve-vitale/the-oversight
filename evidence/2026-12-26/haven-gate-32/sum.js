// sum.js: the Haven gate 16, read once, in the terms' order.
'use strict';
const fs = require('fs'), path = require('path');
const OUT = 'D:/owtmp/w8/g32/out';
const P = ['playloop', 'capable-answers'], S = []; for (let s = 82601; s <= 82616; s++) S.push(s); for (let s = 81301; s <= 81316; s++) S.push(s);
const ld = (R, p, s) => { const f = `${OUT}/${R}-${p}-${s}.json`; return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };
let st = 12345; const rnd = () => (st = (st * 1103515245 + 12345) % 2147483648) / 2147483648;
const mean = a => a.reduce((t, x) => t + x, 0) / a.length;
function boot(d) { const bs = []; for (let b = 0; b < 4000; b++) { const s = []; for (let i = 0; i < d.length; i++) s.push(d[Math.floor(rnd() * d.length)]); bs.push(mean(s)); } bs.sort((a, b) => a - b); return { mean: +mean(d).toFixed(3), lo: +bs[100].toFixed(3), hi: +bs[3899].toFixed(3), n: d.length }; }
const med = a => { if (!a.length) return null; const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
function spells(days) { const out = []; let run = 0, prev = null; for (const d of days) { if (prev != null && d === prev + 1) run++; else { if (run) out.push(run); run = 1; } prev = d; } if (run) out.push(run); return out; }
const out = { missing: [], perBot: {} };
for (const p of P) {
  const row = { exposure: {}, harm: {}, over: {}, watched: {} };
  const pairs = S.filter(s => { const a = ld('base', p, s), b = ld('cand', p, s); if (!a) out.missing.push(`base-${p}-${s}`); if (!b) out.missing.push(`cand-${p}-${s}`); return a && b; });
  const g = {}; for (const s of pairs) g[s] = { base: ld('base', p, s), cand: ld('cand', p, s) };
  for (const R of ['base', 'cand']) {
    const rs = pairs.map(s => g[s][R]);
    const per = rs.map(j => ((j.gate || {}).restores || []).length);
    row.exposure[R] = { restores: per.reduce((t, x) => t + x, 0), runsWithAny: per.filter(x => x > 0).length, perRun: per, fledIntoHaven: rs.reduce((t, j) => t + ((j.gate || {}).fledIntoHaven || 0), 0) };
    row.harm[R] = { lost: rs.filter(j => j.communityLost).length, residentDays: rs.reduce((t, j) => t + j.residentDays, 0), humanDeaths: rs.reduce((t, j) => t + (j.humanDeaths || 0), 0), wins: rs.filter(j => j.won).length };
    const ov = { runsOver: 0, overDays: 0, overDaysHome: 0, longest: 0, longestHome: null, deferredThins: 0, inViewOnThin: 0, longestSeed: null };
    for (let i = 0; i < rs.length; i++) { const gt = rs[i].gate || {}; const od = gt.overDays || []; if (od.length) ov.runsOver++; ov.overDays += od.length; ov.overDaysHome += od.filter(r => r[2]).length;
      const sp = spells(od.map(r => r[0])); const L = Math.max(0, ...sp); if (L > ov.longest) { ov.longest = L; ov.longestSeed = pairs[i]; }
      for (const t of gt.thins || []) { if (t[4] > 0) { ov.deferredThins++; if (t[5] > 0) ov.inViewOnThin++; } } }
    row.over[R] = ov;
    const nearMed = [], nearMax = []; const ck = {}; let lf = 0, lfDeaths = 0, lfLost = 0, ring = 0, met = 0, thinFirst = 0, other = 0, kept = 0, stepOuts = 0, fights = 0, flees = 0;
    for (const j of rs) { const gt = j.gate || {}; const n = (gt.near || []).map(r => r[1]); nearMed.push(med(n) || 0); nearMax.push(Math.max(0, ...n));
      lf += (gt.leaveFights || []).length; lfDeaths += (gt.leaveFights || []).reduce((t, x) => t + (x[3] || 0), 0); lfLost += (gt.leaveFights || []).filter(x => x[4]).length;
      ring += gt.ringDays || 0; met += gt.metAgain || 0; thinFirst += gt.thinnedFirst || 0; other += gt.goneOther || 0; kept += gt.restoredLeft || 0; stepOuts += gt.stepOuts || 0;
      const c = j.combat || {}; fights += Object.values(c).reduce((t, x) => t + (+x || 0), 0); flees += c.fled || 0; for (const k of Object.keys(c)) ck[k] = (ck[k] || 0) + (+c[k] || 0); }
    row.watched[R] = { nearMedianOfRuns: med(nearMed), nearMaxOfRuns: Math.max(...nearMax), leaveFights: lf, leaveFightDeaths: lfDeaths, leaveFightGameOver: lfLost, ringDays: ring, metAgain: met, thinnedFirst: thinFirst, goneOther: other, restoredStillThere: kept, stepOuts, fights, flees, combatKinds: ck };
  }
  row.harm.pairs = pairs.length;
  row.harm.lostDiff = boot(pairs.map(s => (g[s].cand.communityLost ? 1 : 0) - (g[s].base.communityLost ? 1 : 0)));
  row.harm.residentDaysDiff = boot(pairs.map(s => g[s].cand.residentDays - g[s].base.residentDays));
  row.harm.deathsDiff = boot(pairs.map(s => (g[s].cand.humanDeaths || 0) - (g[s].base.humanDeaths || 0)));
  // EXTRA (labelled, the lead 2026-12-25): the same comparison over the
  // calendar days both runs of a pair reached. Resident-days from the day
  // lines (heads x days to the next line, cut at the pair's shared last
  // day); lost only if the scatter came by that day.
  const calRD = (j, W) => { const d = (j.ledger || {}).days || []; let t = 0; for (let i = 0; i < d.length; i++) { if (d[i].day > W) break; const nx = i + 1 < d.length ? Math.min(d[i + 1].day, W + 1) : Math.min((j.day || d[i].day) + 1, W + 1); t += (d[i].heads || 0) * Math.max(0, nx - d[i].day); } return t; };
  const calLost = (j, W) => j.communityLost && (j.day || 0) <= W ? 1 : 0;
  const Ws = pairs.map(s => Math.min(g[s].base.day || 0, g[s].cand.day || 0));
  row.extraCalendar = { label: 'extra: same calendar days per pair, not the rule', lostDiff: boot(pairs.map((s, i) => calLost(g[s].cand, Ws[i]) - calLost(g[s].base, Ws[i]))), residentDaysDiff: boot(pairs.map((s, i) => calRD(g[s].cand, Ws[i]) - calRD(g[s].base, Ws[i]))), lost: { base: pairs.filter((s, i) => calLost(g[s].base, Ws[i])).length, cand: pairs.filter((s, i) => calLost(g[s].cand, Ws[i])).length } };
  // Through the day (gprobe2): over-cap thin calls by where the bearer was,
  // and what held the monsters left over the cap.
  for (const R of ['base', 'cand']) { const h = { calls: 0, nearHaven: 0, atHaven: 0, away: 0, exempt: 0, onTile: 0, view: 0, trail: 0, free: 0, viewCallsAway: 0, days: 0, daysAllAway: 0, daysSomeNear: 0 };
    for (const s of pairs) { const gt = g[s][R].gate || {}; const byDay = {}; for (const r of gt.held || []) { h.calls++; if (r[6]) h.nearHaven++; else h.away++; if (r[7]) h.atHaven++; h.exempt += r[1]; h.onTile += r[2]; h.view += r[3]; h.trail += r[4]; h.free += r[5]; if (r[3] && !r[6]) h.viewCallsAway++; (byDay[r[0]] = byDay[r[0]] || []).push(r[6]); }
      for (const v of Object.values(byDay)) { h.days++; if (v.every(x => !x)) h.daysAllAway++; else h.daysSomeNear++; } }
    row.over[R].held = h; }
  out.perBot[p] = row;
}
console.log(JSON.stringify(out, null, 1));
