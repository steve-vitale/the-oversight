// analyze-vetvoice-b.js — judges the paired vetvoice corpus against
// prereg bars A–D (evidence/2026-12-05/sim-vetvoice-b-prereg.md).
// Usage: node scripts/analyze-vetvoice-b.js [beforeDir] [afterDir] [outJson]
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.join(__dirname, '..');
const beforeDir = process.argv[2] || 'evidence/2026-12-05/perseed-vetvoice-b-before';
const afterDir = process.argv[3] || 'evidence/2026-12-05/perseed-vetvoice-b-after';
const outJson = process.argv[4] || 'evidence/2026-12-05/vetvoice-b-analysis.json';

function load(dir) {
  const abs = path.isAbsolute(dir) ? dir : path.join(REPO, dir);
  return fs.readdirSync(abs).filter(f => f.endsWith('-field.json')).sort()
    .map(f => JSON.parse(fs.readFileSync(path.join(abs, f), 'utf8')));
}
const before = load(beforeDir), after = load(afterDir);
const bySeed = (arr) => { const m = {}; for (const r of arr) m[r.seed] = r; return m; };
const B = bySeed(before), A = bySeed(after);
const seeds = Object.keys(A).map(Number).sort((x, y) => x - y);

const vetBound = (r) => (r.pinDaily || []).filter(x =>
  x.pinKind === 'defer5' && x.rd5 && (x.rd5.short || []).includes('veterans'));
// INSTRUMENT FIX (post-corpus, disclosed in evidence; standing199-b
// precedent): the driver's vetLines marker missed the 1-veteran
// shape A ('one of the two blooded fighters the fifth draft waits
// for'), undercounting lines while pinSays captured every line.
// Lines are therefore reconstructed from pinSays with the corrected
// marker; corpus untouched. Snapshot window is day-1..day+1: the
// briefing fires inside endDay, the daily snapshot inside policy
// daily — intra-day kills/deaths make either neighbour the truthful
// frame (114506 d63: kill + standing jump that day, veteran dead
// the next; neither snapshot can see the briefing moment).
const VETVOICE_RE = /blooded fighters (alive at once|the fifth draft)/;
const vetLinesOf = (r) => (r.pinSays || []).filter(p => VETVOICE_RE.test(p.line));
const pinOn = (r, day) => vetBound(r).some(x => Math.abs(x.day - day) <= 1);
const snapsAdj = (r, day) => [-1, 0, 1].map(o => (r.pinDaily || []).find(x => x.day === day + o)).filter(Boolean);

const perSeed = [];
let barA = true, barB = true, barC = true, barD = true;
const notes = [];
let totalVetBoundAfter = 0, totalLines = 0;
const samples = [];

for (const seed of seeds) {
  const b = B[seed], a = A[seed];
  if (!b || !a) { barC = false; notes.push(seed + ': missing leg'); continue; }
  const vb = vetBound(a).length;
  totalVetBoundAfter += vb;
  const aLines = vetLinesOf(a), bLinesAll = vetLinesOf(b);
  totalLines += aLines.length;
  // Bar A
  const gaps = [];
  for (let i = 1; i < aLines.length; i++) gaps.push(aLines[i].day - aLines[i - 1].day);
  const cap = Math.ceil(vb / 7) + 1;
  const aOk = (vb < 7 || aLines.length >= 1) &&
    aLines.every(l => pinOn(a, l.day)) &&
    gaps.every(g => g >= 7) && aLines.length <= cap;
  if (!aOk) { barA = false; notes.push(seed + ': A fail vb=' + vb + ' lines=' + aLines.length + ' gaps=' + gaps.join(',') + ' cap=' + cap); }
  // Bar B: truthful count per line vs snapshot that day/day before.
  const bLines = aLines.map(l => {
    const adj = snapsAdj(a, l.day);
    const vetNames = [...new Set(adj.flatMap(x => x.vetNames || []))];
    const anyV0 = adj.some(x => x.rd5 && x.rd5.veterans === 0);
    const isZeroShape = /(Not one of us|Nobody here|not one of us|at none)/.test(l.line);
    let ok = /\btwo\b/i.test(l.line) && !/Producers/i.test(l.line) && !/\b199\b/.test(l.line);
    let intraDay = false;
    if (isZeroShape) ok = ok && anyV0;
    else if (vetNames.some(nm => nm && l.line.includes(String(nm).split(' ')[0]))) ok = ok && true;
    else {
      // Intra-day corroboration: a monster died on the line's day and
      // raw standing jumped by the next snapshot — the named veteran
      // was blooded (and the pin entered) between snapshots.
      const killThatDay = (a.deaths || []).some(d => d.day === l.day && d.kind === 'monster');
      const raws = adj.map(x => x.raw);
      intraDay = killThatDay && Math.max(...raws) > Math.min(...raws);
      ok = ok && intraDay;
      if (intraDay) notes.push(seed + ' d' + l.day + ': B intra-day corroborated (kill + raw jump ' + raws.join('->') + ')');
    }
    if (!ok) { barB = false; notes.push(seed + ' d' + l.day + ': B fail names=' + vetNames.join('/') + ' line=' + l.line); }
    return { day: l.day, vets: isZeroShape ? 0 : 1, vetNames: vetNames, ok: ok, intraDay: intraDay, line: l.line };
  });
  for (const l of bLines) if (samples.length < 12) samples.push({ seed: seed, day: l.day, vets: l.vets, line: l.line });
  // Bar C: paired identity.
  const identFields = ['deaths', 'standing', 'peakWave', 'maxWave', 'scaleRank',
    'villageLost', 'gameDays', 'won', 'endReason', 'pinDaily'];
  const diffs = identFields.filter(f => JSON.stringify(b[f]) !== JSON.stringify(a[f]));
  const sayDiff = a.sayCount - b.sayCount;
  const cOk = diffs.length === 0 && sayDiff === aLines.length;
  if (!cOk) { barC = false; notes.push(seed + ': C fail diffs=' + diffs.join(',') + ' sayDiff=' + sayDiff + ' lines=' + aLines.length); }
  // Bar D: before leg silent.
  if (bLinesAll.length !== 0) { barD = false; notes.push(seed + ': D fail before lines=' + bLinesAll.length); }
  perSeed.push({
    seed: seed, vetBoundPinDays: vb, pinDays: a.pinDaily.filter(x => x.pinKind).length,
    lines: aLines.length, gaps: gaps, cap: cap, barA: aOk, barC: cOk,
    sayDiff: sayDiff, deaths: a.deaths.length, standing: a.standing,
    maxWave: a.maxWave, scaleRank: a.scaleRank, villageLost: a.villageLost,
    gameDays: a.gameDays, won: a.won, lineDays: aLines.map(l => l.day),
  });
}

function wall(arr) {
  const n = arr.length;
  const days = arr.map(r => r.gameDays).sort((x, y) => x - y);
  return {
    national: arr.filter(r => r.scaleRank === 'national' || r.scaleRank === 'global').length + '/' + n,
    table: null,
    wins: arr.filter(r => r.won).length + '/' + n,
    wave4: arr.filter(r => r.maxWave >= 4).length + '/' + n,
    wave5: arr.filter(r => r.maxWave >= 5).length + '/' + n,
    medianSurvivalDays: days.length ? days[Math.floor(days.length / 2)] : null,
    villagesLost: arr.filter(r => r.villageLost).length + '/' + n,
  };
}
const insufficient = totalVetBoundAfter < 20;
const verdict = insufficient ? 'INCONCLUSIVE-insufficient-pin-days'
  : (barA && barB && barC && barD ? 'GO' : 'NO-GO');
const out = {
  arm: 'vetvoice-b', seeds: seeds, verdict: verdict,
  bars: { A: barA, B: barB, C: barC, D: barD },
  totalVetBoundPinDaysAfter: totalVetBoundAfter, totalLines: totalLines,
  wallBefore: wall(before), wallAfter: wall(after),
  perSeed: perSeed, samples: samples, notes: notes,
  errors: before.concat(after).reduce((s, r) => s + (r.instrumentErrors || []).length, 0),
};
fs.writeFileSync(path.isAbsolute(outJson) ? outJson : path.join(REPO, outJson),
  JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify({ verdict: verdict, bars: out.bars,
  totalVetBoundPinDaysAfter: totalVetBoundAfter, totalLines: totalLines,
  wallBefore: out.wallBefore, wallAfter: out.wallAfter, errors: out.errors,
  notes: notes }, null, 2));
for (const s of perSeed) console.log(JSON.stringify(s));
