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
const pinOn = (r, day) => vetBound(r).some(x => x.day === day || x.day === day - 1);
const snapOn = (r, day) => (r.pinDaily || []).find(x => x.day === day) ||
  (r.pinDaily || []).find(x => x.day === day - 1) || null;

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
  totalLines += a.vetLines.length;
  // Bar A
  const gaps = [];
  for (let i = 1; i < a.vetLines.length; i++) gaps.push(a.vetLines[i].day - a.vetLines[i - 1].day);
  const cap = Math.ceil(vb / 7) + 1;
  const aOk = (vb < 7 || a.vetLines.length >= 1) &&
    a.vetLines.every(l => pinOn(a, l.day)) &&
    gaps.every(g => g >= 7) && a.vetLines.length <= cap;
  if (!aOk) { barA = false; notes.push(seed + ': A fail vb=' + vb + ' lines=' + a.vetLines.length + ' gaps=' + gaps.join(',') + ' cap=' + cap); }
  // Bar B: truthful count per line vs snapshot that day/day before.
  const bLines = a.vetLines.map(l => {
    const snap = snapOn(a, l.day);
    const vets = snap && snap.rd5 ? snap.rd5.veterans : null;
    const vetNames = snap ? (snap.vetNames || []) : [];
    let ok = /\btwo\b/i.test(l.line) && !/Producers/i.test(l.line) && !/\b199\b/.test(l.line);
    if (vets === 0) ok = ok && /(Not one of us|Nobody here|not one of us|at none)/.test(l.line);
    else if (vets === 1) ok = ok && vetNames.length >= 1 &&
      vetNames.some(nm => nm && l.line.includes(String(nm).split(' ')[0]));
    else ok = false;
    if (!ok) { barB = false; notes.push(seed + ' d' + l.day + ': B fail vets=' + vets + ' names=' + vetNames.join('/') + ' line=' + l.line); }
    return { day: l.day, vets: vets, vetNames: vetNames, ok: ok, line: l.line };
  });
  for (const l of bLines) if (samples.length < 12) samples.push({ seed: seed, day: l.day, vets: l.vets, line: l.line });
  // Bar C: paired identity.
  const identFields = ['deaths', 'standing', 'peakWave', 'maxWave', 'scaleRank',
    'villageLost', 'gameDays', 'won', 'endReason', 'pinDaily'];
  const diffs = identFields.filter(f => JSON.stringify(b[f]) !== JSON.stringify(a[f]));
  const sayDiff = a.sayCount - b.sayCount;
  const cOk = diffs.length === 0 && sayDiff === a.vetLines.length;
  if (!cOk) { barC = false; notes.push(seed + ': C fail diffs=' + diffs.join(',') + ' sayDiff=' + sayDiff + ' lines=' + a.vetLines.length); }
  // Bar D: before leg silent.
  if (b.vetLines.length !== 0) { barD = false; notes.push(seed + ': D fail before lines=' + b.vetLines.length); }
  perSeed.push({
    seed: seed, vetBoundPinDays: vb, pinDays: a.pinDaily.filter(x => x.pinKind).length,
    lines: a.vetLines.length, gaps: gaps, cap: cap, barA: aOk, barC: cOk,
    sayDiff: sayDiff, deaths: a.deaths.length, standing: a.standing,
    maxWave: a.maxWave, scaleRank: a.scaleRank, villageLost: a.villageLost,
    gameDays: a.gameDays, won: a.won, lineDays: a.vetLines.map(l => l.day),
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
