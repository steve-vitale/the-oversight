// analyze-defervoice-b.js — judges the paired defervoice corpus
// against prereg bars A–E (evidence/2026-12-05/
// sim-defervoice-b-prereg.md). Copy-extend of analyze-vetvoice-b.js.
// Snapshot window ±1 day frozen in prereg (briefing vs snapshot
// intra-day ordering, vetvoice metric review).
// Usage: node scripts/analyze-defervoice-b.js [beforeDir] [afterDir] [outJson]
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.join(__dirname, '..');
const beforeDir = process.argv[2] || 'evidence/2026-12-05/perseed-defervoice-b-before';
const afterDir = process.argv[3] || 'evidence/2026-12-05/perseed-defervoice-b-after';
const outJson = process.argv[4] || 'evidence/2026-12-05/defervoice-b-analysis.json';

function load(dir) {
  const abs = path.isAbsolute(dir) ? dir : path.join(REPO, dir);
  return fs.readdirSync(abs).filter(f => f.endsWith('-field.json')).sort()
    .map(f => JSON.parse(fs.readFileSync(path.join(abs, f), 'utf8')));
}
const before = load(beforeDir), after = load(afterDir);
const bySeed = (arr) => { const m = {}; for (const r of arr) m[r.seed] = r; return m; };
const B = bySeed(before), A = bySeed(after);
const seeds = Object.keys(A).map(Number).sort((x, y) => x - y);

const deferPin = (r) => (r.pinDaily || []).filter(x =>
  x.defer4 && x.rd4 && (x.rd4.short || []).includes('veterans'));
const snapsAdj = (r, day) => [-1, 0, 1].map(o => (r.pinDaily || []).find(x => x.day === day + o)).filter(Boolean);
const speakerOf = (line) => String(line).split(': "')[0];

const perSeed = [];
let barA = true, barB = true, barC = true, barD = true, barE = true;
const notes = [];
let totalPinAfter = 0, totalDeferLines = 0, totalVetAfter = 0, totalVetBefore = 0;
let seedsWith7 = 0;
const samples = [], vetSamples = [], ePins = [];

function judgeRotation(seed, voice, lines, boundOf) {
  if (lines.length < 3) return;
  const bounds = lines.map(l => boundOf(l.day));
  if (!bounds.every(b => b >= 3)) {
    notes.push(seed + ' ' + voice + ': E not qualifying (lines=' + lines.length +
      ' eligibleBounds=' + bounds.join(',') + ')');
    return;
  }
  const speakers = lines.map(l => speakerOf(l.line));
  const counts = {};
  for (const s of speakers) counts[s] = (counts[s] || 0) + 1;
  const maxCount = Math.max(...Object.values(counts));
  const cap = Math.ceil(lines.length / 2);
  let triple = false;
  for (let i = 2; i < speakers.length; i++) {
    if (speakers[i] === speakers[i - 1] && speakers[i] === speakers[i - 2]) triple = true;
  }
  const ok = maxCount <= cap && !triple;
  ePins.push({ seed: seed, voice: voice, lines: lines.length, speakers: speakers,
    counts: counts, maxCount: maxCount, cap: cap, triple: triple, ok: ok });
  if (!ok) { barE = false; notes.push(seed + ' ' + voice + ': E fail counts=' + JSON.stringify(counts)); }
}

for (const seed of seeds) {
  const b = B[seed], a = A[seed];
  if (!b || !a) { barC = false; notes.push(seed + ': missing leg'); continue; }
  const pinDays = deferPin(a).length;
  totalPinAfter += pinDays;
  if (pinDays >= 7) seedsWith7++;
  const aLines = a.deferLines || [], bLines = b.deferLines || [];
  const aVet = a.vetLines || [], bVet = b.vetLines || [];
  totalDeferLines += aLines.length;
  totalVetAfter += aVet.length; totalVetBefore += bVet.length;
  // Bar A
  const gaps = [];
  for (let i = 1; i < aLines.length; i++) gaps.push(aLines[i].day - aLines[i - 1].day);
  const cap = Math.ceil(pinDays / 7) + 1;
  const onPin = (l) => deferPin(a).some(x => Math.abs(x.day - l.day) <= 1);
  const aOk = (pinDays < 7 || aLines.length >= 1) &&
    aLines.every(onPin) && gaps.every(g => g >= 7) && aLines.length <= cap;
  if (!aOk) { barA = false; notes.push(seed + ': A fail pinDays=' + pinDays + ' lines=' + aLines.length + ' gaps=' + gaps.join(',') + ' cap=' + cap); }
  // Bar B: truthful nobody-count per line vs snapshot ±1d.
  for (const l of aLines) {
    const adj = snapsAdj(a, l.day);
    const anyV0 = adj.some(x => x.rd4 && x.rd4.veterans === 0);
    let ok = /third-draft beast/.test(l.line) && /(not one of us|nobody)/i.test(l.line) &&
      !/Mirror Draft|Final Draft|Producers/i.test(l.line) && !/\b99\b/.test(l.line);
    let intraDay = false;
    if (!anyV0) {
      const killThatDay = (a.deaths || []).some(d => d.day === l.day && d.kind === 'monster');
      const raws = adj.map(x => x.raw);
      intraDay = killThatDay && raws.length > 1 && Math.max(...raws) > Math.min(...raws);
      if (intraDay) notes.push(seed + ' d' + l.day + ': B intra-day corroborated');
    }
    ok = ok && (anyV0 || intraDay);
    if (!ok) { barB = false; notes.push(seed + ' d' + l.day + ': B fail line=' + l.line); }
    if (samples.length < 14) samples.push({ seed: seed, day: l.day, line: l.line });
  }
  for (const l of aVet) if (vetSamples.length < 14) vetSamples.push({ seed: seed, day: l.day, line: l.line });
  // Bar C: paired identity + sayDiff accounting.
  const identFields = ['deaths', 'standing', 'peakWave', 'maxWave', 'scaleRank',
    'villageLost', 'gameDays', 'won', 'endReason', 'pinDaily'];
  const diffs = identFields.filter(f => JSON.stringify(b[f]) !== JSON.stringify(a[f]));
  const sayDiff = a.sayCount - b.sayCount;
  const vetDelta = aVet.length - bVet.length;
  const cOk = diffs.length === 0 && sayDiff === aLines.length + vetDelta;
  if (!cOk) { barC = false; notes.push(seed + ': C fail diffs=' + diffs.join(',') + ' sayDiff=' + sayDiff + ' deferLines=' + aLines.length + ' vetDelta=' + vetDelta); }
  // Bar D: before leg silent.
  if (bLines.length !== 0) { barD = false; notes.push(seed + ': D fail before defer lines=' + bLines.length); }
  // Bar E: rotation per voice. Eligible bound conservative:
  // defer4 pool = non-scholar alive (rosterAlive-1); defer5 pool
  // >= rosterAlive-1-vetCount. Bound per line = min over ±1d
  // snapshots (definitely eligible through the window).
  const boundDefer = (day) => {
    const adj = snapsAdj(a, day);
    return adj.length ? Math.min(...adj.map(x => (x.rosterAlive | 0) - 1)) : 0;
  };
  const boundVet = (day) => {
    const adj = snapsAdj(a, day);
    return adj.length ? Math.min(...adj.map(x => (x.rosterAlive | 0) - 1 - ((x.vetNames || []).length))) : 0;
  };
  judgeRotation(seed, 'defer4', aLines, boundDefer);
  judgeRotation(seed, 'defer5', aVet, boundVet);
  perSeed.push({
    seed: seed, defer4PinDays: pinDays, deferLines: aLines.length, gaps: gaps, cap: cap,
    barA: aOk, barC: cOk, sayDiff: sayDiff, vetDelta: vetDelta,
    vetLinesAfter: aVet.length, vetLinesBefore: bVet.length,
    deaths: a.deaths.length, standing: a.standing, maxWave: a.maxWave,
    scaleRank: a.scaleRank, villageLost: a.villageLost, gameDays: a.gameDays,
    won: a.won, lineDays: aLines.map(l => l.day),
    deferSpeakers: aLines.map(l => speakerOf(l.line)),
    vetSpeakers: aVet.map(l => speakerOf(l.line)),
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
const insufficientA = seedsWith7 < 2;
const eStagedOnly = ePins.length === 0;
const verdict = !(barB && barC && barD && barE) ? 'NO-GO'
  : insufficientA ? 'INSUFFICIENT-DATA'
  : (barA ? 'GO' : 'NO-GO');
const out = {
  arm: 'defervoice-b', seeds: seeds, verdict: verdict,
  bars: { A: insufficientA ? 'INSUFFICIENT-DATA' : barA, B: barB, C: barC, D: barD,
    E: eStagedOnly ? 'staged-proof-only' : barE },
  seedsWith7PinDays: seedsWith7, totalDefer4PinDaysAfter: totalPinAfter,
  totalDeferLines: totalDeferLines, totalVetLinesAfter: totalVetAfter,
  totalVetLinesBefore: totalVetBefore,
  wallBefore: wall(before), wallAfter: wall(after),
  perSeed: perSeed, ePins: ePins, samples: samples, vetSamples: vetSamples, notes: notes,
  errors: before.concat(after).reduce((s, r) => s + (r.instrumentErrors || []).length, 0),
};
fs.writeFileSync(path.isAbsolute(outJson) ? outJson : path.join(REPO, outJson),
  JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify({ verdict: verdict, bars: out.bars,
  seedsWith7PinDays: seedsWith7, totalDefer4PinDaysAfter: totalPinAfter,
  totalDeferLines: totalDeferLines, totalVetLinesAfter: totalVetAfter,
  totalVetLinesBefore: totalVetBefore,
  wallBefore: out.wallBefore, wallAfter: out.wallAfter, errors: out.errors,
  ePins: ePins, notes: notes }, null, 2));
for (const s of perSeed) console.log(JSON.stringify(s));
