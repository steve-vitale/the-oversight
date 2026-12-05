// analyze-grantvoice-b.js — judges the paired grantvoice corpus
// against prereg bars A-E (evidence/2026-12-05/
// sim-grantvoice-b-prereg.md); F is the sense-read judgment in
// evidence. Usage:
// node scripts/analyze-grantvoice-b.js [beforeDir] [afterDir] [outJson]
// node scripts/analyze-grantvoice-b.js --selftest
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.join(__dirname, '..');

const items = JSON.parse(fs.readFileSync(path.join(REPO, 'src/data/items.json'), 'utf8'));
const itemList = Array.isArray(items) ? items : (items.items || []);
const tierNames = itemList.filter(d => d && d.weapon && ((d.tier || d.lootTier || 1)) > 1)
  .map(d => d.name || d.id).sort((a, b) => b.length - a.length);

function loadDir(dir) {
  const abs = path.isAbsolute(dir) ? dir : path.join(REPO, dir);
  return fs.readdirSync(abs).filter(x => x.endsWith('-field.json')).sort()
    .map(f => JSON.parse(fs.readFileSync(path.join(abs, f), 'utf8')));
}

// Corpse-take shape signature: strip speaker, weapon name, dead name.
function takeSignature(line) {
  let s = String(line).replace(/^[^:]*: "/, '').replace(/"$/, '');
  for (const nm of tierNames) s = s.split(nm).join('<W>');
  s = s.replace(/from beside [^.]+/g, 'from beside <D>')
    .replace(/^[^']+'s <W>/, "<D>'s <W>")
    .replace(/Off [^']+'s hands/, "Off <D>'s hands");
  return s;
}
function repeatShapeViolations(rows) {
  const out = [];
  for (const r of rows) {
    const bySpeaker = {};
    for (const l of (r.takeLines || [])) {
      const speaker = String(l.line).split(': "')[0];
      const sig = takeSignature(l.line);
      const prev = bySpeaker[speaker];
      if (prev && l.day === prev.day + 1 && sig === prev.sig)
        out.push({ seed: r.seed, speaker: speaker, days: [prev.day, l.day], line: l.line });
      bySpeaker[speaker] = { day: l.day, sig: sig };
    }
  }
  return out;
}

function wall(rows) {
  const n = rows.length;
  const days = rows.map(r => r.gameDays || 0).sort((x, y) => x - y);
  return {
    national: rows.filter(r => r.scaleRank === 'national' || r.scaleRank === 'global').length + '/' + n,
    table: null,
    wins: rows.filter(r => r.won).length + '/' + n,
    wave4: rows.filter(r => (r.maxWave || 1) >= 4).length + '/' + n,
    wave5: rows.filter(r => (r.maxWave || 1) >= 5).length + '/' + n,
    medianSurvivalDays: days.length ? days[Math.floor(days.length / 2)] : null,
    villagesLost: rows.filter(r => r.villageLost).length + '/' + n,
    maxStanding: Math.max(0, ...rows.map(r => r.standing || 0)),
  };
}
const communityLost = (r) => ['village-lost', 'village-dead', 'pop-zero'].includes(r.endReason) ? 1 : 0;
const IDENTITY_FIELDS = ['deaths', 'standing', 'peakWave', 'maxWave', 'scaleRank',
  'villageLost', 'gameDays', 'won', 'endReason', 'pinDaily', 'gearLines', 'takeLines'];

function judge(before, after) {
  const B = {}, A = {};
  for (const r of before) B[r.seed] = r;
  for (const r of after) A[r.seed] = r;
  const seeds = Object.keys(A).map(Number).sort((x, y) => x - y);
  const notes = [], perSeed = [], samples = [], takeSamples = [];
  let grantLinesA = 0, grantLinesB = 0, seedsWithLines = 0, poolSeeds = 0;
  let ledgerTier = 0, truthOk = true, identityOk = true, cadenceOk = true;
  const sourceCounts = {};
  for (const seed of seeds) {
    const b = B[seed], a = A[seed];
    if (!b || !a) { notes.push(seed + ': missing leg'); identityOk = false; continue; }
    const lines = a.grantLines || [];
    grantLinesA += lines.length;
    grantLinesB += (b.grantLines || []).length;
    if (lines.length) seedsWithLines++;
    const ledger = (a.grantLedger || []).filter(e => e.tierWeapon);
    ledgerTier += ledger.length;
    if (ledger.length) poolSeeds++;
    for (const e of ledger) sourceCounts[e.source] = (sourceCounts[e.source] || 0) + 1;
    // Bar B: multiset join line -> ledger (day, speaker, item name).
    const pool = ledger.map(e => e.day + '|' + e.speaker + '|' + e.itemName);
    for (const l of lines) {
      const speaker = String(l.line).split(': "')[0];
      const weapon = tierNames.find(nm => l.line.includes(nm)) || null;
      const key = l.day + '|' + speaker + '|' + weapon;
      const i = pool.indexOf(key);
      if (!weapon || i < 0 || /\btier\b/i.test(l.line)) {
        truthOk = false; notes.push(seed + ' d' + l.day + ': untruthful grant line ' + l.line);
      } else pool.splice(i, 1);
      if (samples.length < 40) samples.push({ seed: seed, day: l.day, line: l.line });
    }
    // Bar D cadence.
    const dayCount = {};
    for (const l of lines) { dayCount[l.day] = (dayCount[l.day] || 0) + 1; if (dayCount[l.day] > 2) cadenceOk = false; }
    // Bar C identity + sayDiff.
    const diffFields = IDENTITY_FIELDS.filter(f => JSON.stringify(b[f]) !== JSON.stringify(a[f]));
    const sayDiff = (a.sayCount || 0) - (b.sayCount || 0);
    if (diffFields.length || sayDiff !== lines.length) {
      identityOk = false;
      notes.push(seed + ': identity diff fields=' + diffFields.join(',') + ' sayDiff=' + sayDiff + ' grantLines=' + lines.length);
    }
    for (const l of (a.takeLines || [])) if (takeSamples.length < 40)
      takeSamples.push({ seed: seed, day: l.day, line: l.line });
    perSeed.push({ seed: seed, grantLines: lines.length, ledgerTier: ledger.length,
      ledgerAll: (a.grantLedger || []).length, takeLines: (a.takeLines || []).length,
      sayDiff: sayDiff, identityDiff: diffFields,
      standing: [b.standing, a.standing], maxWave: [b.maxWave, a.maxWave],
      scaleRank: [b.scaleRank, a.scaleRank], won: [b.won, a.won],
      villageLost: [b.villageLost, a.villageLost], gameDays: [b.gameDays, a.gameDays],
      endReason: [b.endReason, a.endReason] });
  }
  const repeats = repeatShapeViolations(before).concat(repeatShapeViolations(after));
  const commDelta = after.reduce((s, r) => s + communityLost(r), 0)
    - before.reduce((s, r) => s + communityLost(r), 0);
  const insufficient = poolSeeds < 4;
  const bars = {
    A: grantLinesA >= 8 && seedsWithLines >= 4 && grantLinesB === 0,
    B: truthOk,
    C: identityOk,
    D: cadenceOk && repeats.length === 0,
    E: commDelta === 0,
  };
  const verdict = insufficient ? 'INSUFFICIENT-DATA'
    : Object.values(bars).every(Boolean) ? 'GO-pending-F' : 'NO-GO';
  return {
    arm: 'grantvoice-b', seeds: seeds, verdict: verdict, bars: bars,
    insufficientPool: insufficient, poolSeeds: poolSeeds,
    grantLines: { before: grantLinesB, after: grantLinesA, seedsWithLines: seedsWithLines },
    ledgerTierWeaponGrants: ledgerTier, sourceCounts: sourceCounts,
    suppressedOrUnvoiced: ledgerTier - grantLinesA,
    repeatShapeViolations: repeats, communityLostDelta: commDelta,
    wallBefore: wall(before), wallAfter: wall(after),
    perSeed: perSeed, samples: samples, takeSamples: takeSamples, notes: notes,
    errors: before.concat(after).reduce((s, r) => s + (r.instrumentErrors || []).length, 0),
    suspects: after.reduce((s, r) => s + (r.grantSuspects || []).length, 0),
  };
}

function selftest() {
  const mk = (seed, voiced) => {
    const ledger = [{ day: 10, speaker: 'Ana', item: 'phase_blade', itemName: 'Phase blade', tierWeapon: true, source: 'contest' },
      { day: 11, speaker: 'Ana', item: 'phase_blade', itemName: 'Phase blade', tierWeapon: true, source: 'kill' }];
    const lines = voiced ? [{ day: 10, line: 'Ana: "I won the Phase blade. Look at it."' },
      { day: 11, line: 'Ana: "I took the Phase blade off the body. Thank you."' }] : [];
    return { seed: seed, grantLines: lines, grantLedger: ledger,
      takeLines: [{ day: 20, line: 'Ana: "I took the Phase blade from beside Bo. Forgive me."' },
        { day: 21, line: 'Ana: "Bo\'s Phase blade is in my hands now. It should have stayed."' }],
      gearLines: [], deaths: [], standing: 199, peakWave: 4, maxWave: 4, scaleRank: 'regional',
      villageLost: false, gameDays: 90, won: true, endReason: 'won', pinDaily: [],
      sayCount: 100 + lines.length, instrumentErrors: [], grantSuspects: [] };
  };
  const before = [], after = [];
  for (let i = 0; i < 8; i++) { before.push(mk(1 + i, false)); after.push(mk(1 + i, true)); }
  const out = judge(before, after);
  const ok = out.verdict === 'GO-pending-F' && out.grantLines.after === 16 && out.repeatShapeViolations.length === 0;
  const badAfter = after.map(r => JSON.parse(JSON.stringify(r)));
  badAfter[0].takeLines[1] = { day: 21, line: 'Ana: "I took the Phase blade from beside Cy. Forgive me."' };
  const bad = judge(before, badAfter);
  const ok2 = bad.bars.D === false && bad.repeatShapeViolations.length === 1;
  console.log(JSON.stringify({ selftest: ok && ok2 ? 'pass' : 'FAIL', verdict: out.verdict, bars: out.bars, badBars: bad.bars }));
  process.exit(ok && ok2 ? 0 : 1);
}

if (require.main === module) {
  if (process.argv[2] === '--selftest') selftest();
  const beforeDir = process.argv[2] || 'evidence/2026-12-05/perseed-grantvoice-b-before';
  const afterDir = process.argv[3] || 'evidence/2026-12-05/perseed-grantvoice-b-after';
  const outJson = process.argv[4] || 'evidence/2026-12-05/grantvoice-b-analysis.json';
  const out = judge(loadDir(beforeDir), loadDir(afterDir));
  fs.writeFileSync(path.isAbsolute(outJson) ? outJson : path.join(REPO, outJson),
    JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ verdict: out.verdict, bars: out.bars, grantLines: out.grantLines,
    poolSeeds: out.poolSeeds, ledgerTierWeaponGrants: out.ledgerTierWeaponGrants,
    sourceCounts: out.sourceCounts, suppressedOrUnvoiced: out.suppressedOrUnvoiced,
    repeatShapeViolations: out.repeatShapeViolations, communityLostDelta: out.communityLostDelta,
    wallBefore: out.wallBefore, wallAfter: out.wallAfter, errors: out.errors,
    suspects: out.suspects, notes: out.notes }, null, 2));
  for (const s of out.perSeed) console.log(JSON.stringify(s));
  for (const s of out.samples) console.log('GRANT ' + s.seed + ' d' + s.day + ' ' + s.line);
  for (const s of out.takeSamples) console.log('TAKE ' + s.seed + ' d' + s.day + ' ' + s.line);
}
module.exports = { judge: judge, takeSignature: takeSignature };
