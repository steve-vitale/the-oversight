// analyze-gearvoice-b.js — judges the paired gearvoice corpus
// against prereg bars A–D (evidence/2026-12-05/
// sim-gearvoice-b-prereg.md); bar E is sense-read judgment in
// evidence. Usage: node scripts/analyze-gearvoice-b.js
// [beforeDir] [afterDir] [outJson]
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.join(__dirname, '..');
const beforeDir = process.argv[2] || 'evidence/2026-12-05/perseed-gearvoice-b-before';
const afterDir = process.argv[3] || 'evidence/2026-12-05/perseed-gearvoice-b-after';
const outJson = process.argv[4] || 'evidence/2026-12-05/gearvoice-b-analysis.json';

const items = JSON.parse(fs.readFileSync(path.join(REPO, 'src/data/items.json'), 'utf8'));
const list = Array.isArray(items) ? items : (items.items || []);
const tierNames = list.filter(d => d && d.weapon && ((d.tier || d.lootTier || 1)) > 1)
  .map(d => d.name || d.id);

function kindOf(line) {
  if (/off the armory pile/i.test(line)) return 'take';
  if (/handed me the/i.test(line)) return 'gift';
  if (/into the armory/i.test(line)) return 'deposit';
  if (/still sitting in the armory/i.test(line)) return 'spare';
  if (/lying with/i.test(line)) return 'corpse';
  return 'unknown';
}
const speakerOf = (line) => String(line).split(': "')[0];
const weaponOf = (line) => tierNames.find(n => line.includes(n)) || null;

function load(dir) {
  const abs = path.isAbsolute(dir) ? dir : path.join(REPO, dir);
  return fs.readdirSync(abs).filter(f => f.endsWith('-field.json')).sort()
    .map(f => JSON.parse(fs.readFileSync(path.join(abs, f), 'utf8')));
}
const before = load(beforeDir), after = load(afterDir);
const bySeed = (arr) => { const m = {}; for (const r of arr) m[r.seed] = r; return m; };
const B = bySeed(before), A = bySeed(after);
const seeds = Object.keys(A).map(Number).sort((x, y) => x - y);

const perSeed = [], notes = [], samples = [];
let barB = true, barC = true, barD = true;
let totalLines = 0, seedsWithLines = 0;
const kindCounts = {}, speakerCounts = {};

for (const seed of seeds) {
  const b = B[seed], a = A[seed];
  if (!b || !a) { barC = false; notes.push(seed + ': missing leg'); continue; }
  const lines = (a.gearLines || []).map(l => ({
    day: l.day, line: l.line, kind: kindOf(l.line),
    speaker: speakerOf(l.line), weapon: weaponOf(l.line),
  }));
  totalLines += lines.length;
  if (lines.length) seedsWithLines++;
  for (const l of lines) {
    kindCounts[l.kind] = (kindCounts[l.kind] || 0) + 1;
    speakerCounts[l.speaker] = (speakerCounts[l.speaker] || 0) + 1;
    // Bar B: named real tier>1 weapon, speaker present, no tier
    // numbers/stats/wave titles.
    const okB = !!l.weapon && !!l.speaker && l.kind !== 'unknown' &&
      !/\btier\b/i.test(l.line) && !/Mirror Draft|Final Draft|Producers/i.test(l.line);
    if (!okB) { barB = false; notes.push(seed + ' d' + l.day + ': B fail ' + l.line); }
    if (samples.length < 24) samples.push({ seed: seed, day: l.day, kind: l.kind, line: l.line });
  }
  // Bar D cadence: events <=2/day, notices <=1/day, notice repeat
  // of same weapon >=7d apart.
  const byDay = {};
  for (const l of lines) {
    byDay[l.day] = byDay[l.day] || { events: 0, notices: 0 };
    if (l.kind === 'spare' || l.kind === 'corpse') byDay[l.day].notices++;
    else byDay[l.day].events++;
  }
  for (const d of Object.keys(byDay)) {
    if (byDay[d].events > 2 || byDay[d].notices > 1) {
      barD = false; notes.push(seed + ' d' + d + ': D cap fail ' + JSON.stringify(byDay[d]));
    }
  }
  const noticeSeen = {};
  for (const l of lines.filter(x => x.kind === 'spare' || x.kind === 'corpse')) {
    const key = l.kind + '|' + l.weapon;
    if (noticeSeen[key] != null && l.day - noticeSeen[key] < 7) {
      barD = false; notes.push(seed + ' d' + l.day + ': D notice repeat ' + key);
    }
    noticeSeen[key] = l.day;
  }
  if ((b.gearLines || []).length !== 0) { barD = false; notes.push(seed + ': D before lines=' + b.gearLines.length); }
  // Bar C identity + sayDiff.
  const identFields = ['deaths', 'standing', 'peakWave', 'maxWave', 'scaleRank',
    'villageLost', 'gameDays', 'won', 'endReason', 'pinDaily'];
  const diffs = identFields.filter(f => JSON.stringify(b[f]) !== JSON.stringify(a[f]));
  const sayDiff = a.sayCount - b.sayCount;
  const cOk = diffs.length === 0 && sayDiff === lines.length;
  if (!cOk) { barC = false; notes.push(seed + ': C fail diffs=' + diffs.join(',') + ' sayDiff=' + sayDiff + ' lines=' + lines.length); }
  perSeed.push({
    seed: seed, lines: lines.length,
    kinds: lines.reduce((m, l) => { m[l.kind] = (m[l.kind] || 0) + 1; return m; }, {}),
    speakers: lines.map(l => l.speaker), weapons: lines.map(l => l.weapon),
    lineDays: lines.map(l => l.day), barC: cOk, sayDiff: sayDiff,
    deaths: a.deaths.length, standing: a.standing, maxWave: a.maxWave,
    scaleRank: a.scaleRank, villageLost: a.villageLost, gameDays: a.gameDays, won: a.won,
    maxArmoryTier: Math.max(0, ...(a.pinDaily || []).map(x => (x.gear || {}).armoryTier || 0)),
    maxHolders: Math.max(0, ...(a.pinDaily || []).map(x => (x.gear || {}).holders || 0)),
    maxCorpseTier: Math.max(0, ...(a.pinDaily || []).map(x => (x.gear || {}).corpseTier || 0)),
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
const distinctKinds = Object.keys(kindCounts).filter(k => k !== 'unknown').length;
const insufficientA = totalLines < 8 || seedsWithLines < 4;
const barA = !insufficientA && distinctKinds >= 2;
const verdict = !(barB && barC && barD) ? 'NO-GO'
  : insufficientA ? 'INSUFFICIENT-DATA'
  : (barA ? 'GO-pending-E' : 'NO-GO');
const out = {
  arm: 'gearvoice-b', seeds: seeds, verdict: verdict,
  bars: { A: insufficientA ? 'INSUFFICIENT-DATA' : barA, B: barB, C: barC, D: barD, E: 'sense-read-in-evidence' },
  totalLines: totalLines, seedsWithLines: seedsWithLines,
  kindCounts: kindCounts, speakerCounts: speakerCounts,
  wallBefore: wall(before), wallAfter: wall(after),
  perSeed: perSeed, samples: samples, notes: notes,
  errors: before.concat(after).reduce((s, r) => s + (r.instrumentErrors || []).length, 0),
};
fs.writeFileSync(path.isAbsolute(outJson) ? outJson : path.join(REPO, outJson),
  JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify({ verdict: verdict, bars: out.bars, totalLines: totalLines,
  seedsWithLines: seedsWithLines, kindCounts: kindCounts,
  wallBefore: out.wallBefore, wallAfter: out.wallAfter, errors: out.errors, notes: notes }, null, 2));
for (const s of perSeed) console.log(JSON.stringify(s));
