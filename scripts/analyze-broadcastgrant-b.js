// analyze-broadcastgrant-b.js — judges the paired broadcastgrant
// corpus against prereg bars A-E (evidence/2026-12-05/
// sim-broadcastgrant-b-prereg.md); F is the sense-read judgment
// in evidence. Usage:
// node scripts/analyze-broadcastgrant-b.js [beforeDir] [afterDir] [outJson]
// node scripts/analyze-broadcastgrant-b.js --selftest
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.join(__dirname, '..');

const items = JSON.parse(fs.readFileSync(path.join(REPO, 'src/data/items.json'), 'utf8'));
const itemList = Array.isArray(items) ? items : (items.items || []);
const allNames = itemList.map(d => d.name || d.id).sort((a, b) => b.length - a.length);
const BA = ['broadcast', 'arena'];
const OPENERS = { broadcast: 'They sent me the', arena: 'They handed me the',
  contest: 'I won the', fan: 'The package held the', kill: 'off the body' };

function loadDir(dir) {
  const abs = path.isAbsolute(dir) ? dir : path.join(REPO, dir);
  return fs.readdirSync(abs).filter(x => x.endsWith('-field.json')).sort()
    .map(f => JSON.parse(fs.readFileSync(path.join(abs, f), 'utf8')));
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
  'villageLost', 'gameDays', 'won', 'endReason', 'pinDaily', 'gearLines', 'takeLines', 'grantLedger'];
const isBA = (l) => /: "(They sent me the|They handed me the)/.test(l.line);
const speakerOf = (l) => String(l.line).split(': "')[0];
const itemOf = (l) => allNames.find(nm => l.line.includes(nm)) || null;

function judge(before, after) {
  const B = {}, A = {};
  for (const r of before) B[r.seed] = r;
  for (const r of after) A[r.seed] = r;
  const seeds = Object.keys(A).map(Number).sort((x, y) => x - y);
  const pooled = seeds.length > 8;
  const notes = [], perSeed = [], samples = [];
  let stagedBA = 0, stagedSeeds = 0, baBefore = 0, baAfter = 0, deltaSeeds = 0;
  let truthOk = true, identityOk = true, cadenceOk = true, unvoicedUnexplained = 0;
  const sourceCounts = {}, stagedBySource = {};
  for (const seed of seeds) {
    const b = B[seed], a = A[seed];
    if (!b || !a) { notes.push(seed + ': missing leg'); identityOk = false; continue; }
    const ledgerBA = (a.grantLedger || []).filter(e => BA.includes(e.source));
    stagedBA += ledgerBA.length;
    if (ledgerBA.length) stagedSeeds++;
    for (const e of (a.grantLedger || [])) stagedBySource[e.source] = (stagedBySource[e.source] || 0) + 1;
    const linesBAa = (a.grantLines || []).filter(isBA);
    const linesBAb = (b.grantLines || []).filter(isBA);
    baAfter += linesBAa.length; baBefore += linesBAb.length;
    if (linesBAa.length > linesBAb.length) deltaSeeds++;
    for (const l of linesBAa) {
      const src = l.line.includes('They sent me the') ? 'broadcast' : 'arena';
      sourceCounts[src] = (sourceCounts[src] || 0) + 1;
      if (samples.length < 60) samples.push({ seed: seed, day: l.day, line: l.line });
    }
    // Bar B: multiset join every grant line (all sources) to ledger.
    const pool = (a.grantLedger || []).map(e => e.day + '|' + e.speaker + '|' + e.itemName + '|' + e.source);
    for (const l of (a.grantLines || [])) {
      const src = Object.keys(OPENERS).find(k => l.line.includes(OPENERS[k])) || null;
      const key = l.day + '|' + speakerOf(l) + '|' + itemOf(l) + '|' + src;
      const i = pool.indexOf(key);
      if (!src || !itemOf(l) || i < 0 || /\btier\b/i.test(l.line)) {
        truthOk = false; notes.push(seed + ' d' + l.day + ': untruthful grant line ' + l.line);
      } else pool.splice(i, 1);
      if (isBA(l) && l.line.includes('They handed me the') && /\b(hums?|warm|alien|glows?|humming)\b/i.test(l.line)) {
        truthOk = false; notes.push(seed + ' d' + l.day + ': arena alien-property claim ' + l.line);
      }
    }
    // Bar A cap-explanation: staged BA grants left unvoiced in the
    // after leg must sit on a seed-day already carrying >=2 grant
    // lines (cadence cap). Pool leftovers are unvoiced ledger rows.
    const grantDayCount = {};
    for (const l of (a.grantLines || [])) grantDayCount[l.day] = (grantDayCount[l.day] || 0) + 1;
    for (const key of pool) {
      const parts = key.split('|');
      if (!BA.includes(parts[3])) continue;
      if ((grantDayCount[parts[0]] || 0) < 2) {
        unvoicedUnexplained++;
        notes.push(seed + ' d' + parts[0] + ': staged BA grant unvoiced, no cap explanation: ' + key);
      }
    }
    // Bar D cadence both legs.
    for (const rows of [b, a]) {
      const dc = {};
      for (const l of (rows.grantLines || [])) { dc[l.day] = (dc[l.day] || 0) + 1; if (dc[l.day] > 2) cadenceOk = false; }
    }
    // Bar C identity + sayDiff = grant-line delta.
    // Instrument correction (disclosed in evidence): the driver
    // GEAR_RE gift marker 'handed me the' also captures the arena
    // grant opener 'They handed me the', so raw gearLines differ
    // by exactly the widened arena lines. Identity compares
    // gearLines with BA-opener lines filtered both legs; every
    // other field byte-identical as frozen.
    const gearFiltered = (r) => (r.gearLines || []).filter(l => !isBA(l));
    const diffFields = IDENTITY_FIELDS.filter(f => f === 'gearLines'
      ? JSON.stringify(gearFiltered(b)) !== JSON.stringify(gearFiltered(a))
      : JSON.stringify(b[f]) !== JSON.stringify(a[f]));
    const sayDiff = (a.sayCount || 0) - (b.sayCount || 0);
    const grantDelta = (a.grantLines || []).length - (b.grantLines || []).length;
    if (diffFields.length || sayDiff !== grantDelta) {
      identityOk = false;
      notes.push(seed + ': identity diff fields=' + diffFields.join(',') + ' sayDiff=' + sayDiff + ' grantDelta=' + grantDelta);
    }
    perSeed.push({ seed: seed, stagedBA: ledgerBA.length,
      stagedBroadcast: ledgerBA.filter(e => e.source === 'broadcast').length,
      stagedArena: ledgerBA.filter(e => e.source === 'arena').length,
      baLinesBefore: linesBAb.length, baLinesAfter: linesBAa.length,
      grantLinesBefore: (b.grantLines || []).length, grantLinesAfter: (a.grantLines || []).length,
      sayDiff: sayDiff, identityDiff: diffFields,
      standing: [b.standing, a.standing], maxWave: [b.maxWave, a.maxWave],
      scaleRank: [b.scaleRank, a.scaleRank], won: [b.won, a.won],
      villageLost: [b.villageLost, a.villageLost], gameDays: [b.gameDays, a.gameDays],
      endReason: [b.endReason, a.endReason] });
  }
  const delta = baAfter - baBefore;
  const commDelta = after.reduce((s, r) => s + communityLost(r), 0)
    - before.reduce((s, r) => s + communityLost(r), 0);
  const bars = {
    A: pooled
      ? (stagedBA >= 8 && delta >= 8 && deltaSeeds >= 6 && unvoicedUnexplained === 0)
      : (stagedBA >= 4 && stagedSeeds >= 3 && delta >= 4 && deltaSeeds >= 3 && unvoicedUnexplained === 0),
    B: truthOk,
    C: identityOk,
    D: cadenceOk,
    E: commDelta === 0,
  };
  const confirmTriggered = !pooled && (stagedBA < 8 || (delta >= 1 && delta <= 3));
  const insufficient = stagedBA < 4;
  const verdict = insufficient ? 'INSUFFICIENT-DATA'
    : Object.values(bars).every(Boolean) ? 'GO-pending-F' : 'NO-GO';
  return {
    arm: 'broadcastgrant-b', seeds: seeds, pooled: pooled, verdict: verdict, bars: bars,
    confirmTriggered: confirmTriggered,
    stagedBA: stagedBA, stagedSeeds: stagedSeeds, stagedBySource: stagedBySource,
    baLines: { before: baBefore, after: baAfter, delta: delta, deltaSeeds: deltaSeeds, bySource: sourceCounts },
    unvoicedUnexplained: unvoicedUnexplained,
    communityLostDelta: commDelta,
    wallBefore: wall(before), wallAfter: wall(after),
    perSeed: perSeed, samples: samples, notes: notes,
    errors: before.concat(after).reduce((s, r) => s + (r.instrumentErrors || []).length, 0),
    suspects: after.reduce((s, r) => s + (r.grantSuspects || []).length, 0),
  };
}

function selftest() {
  const mk = (seed, voiced) => {
    const ledger = [
      { day: 10, speaker: 'Ana', item: 'wrong_bandage', itemName: 'Wrong bandage', tierWeapon: false, source: 'broadcast' },
      { day: 11, speaker: 'Ana', item: 'hunting_spear', itemName: 'Hunting spear', tierWeapon: false, source: 'arena' },
      { day: 12, speaker: 'Ana', item: 'phase_blade', itemName: 'Phase blade', tierWeapon: true, source: 'contest' }];
    const lines = [{ day: 12, line: 'Ana: "I won the Phase blade. Look at it."' }];
    if (voiced) lines.unshift(
      { day: 10, line: 'Ana: "They sent me the Wrong bandage. Thank you."' },
      { day: 11, line: 'Ana: "They handed me the Hunting spear. Honest weight."' });
    return { seed: seed, grantLines: lines, grantLedger: ledger,
      takeLines: [], gearLines: [], deaths: [], standing: 199, peakWave: 4, maxWave: 4,
      scaleRank: 'regional', villageLost: false, gameDays: 90, won: true, endReason: 'won',
      pinDaily: [], sayCount: 100 + lines.length, instrumentErrors: [], grantSuspects: [] };
  };
  const before = [], after = [];
  for (let i = 0; i < 8; i++) { before.push(mk(1 + i, false)); after.push(mk(1 + i, true)); }
  const out = judge(before, after);
  const ok = out.verdict === 'GO-pending-F' && out.baLines.delta === 16 && out.stagedBA === 16;
  const badAfter = after.map(r => JSON.parse(JSON.stringify(r)));
  badAfter[0].grantLines[1] = { day: 11, line: 'Ana: "They handed me the Hunting spear. It hums."' };
  const bad = judge(before, badAfter);
  const ok2 = bad.bars.B === false;
  console.log(JSON.stringify({ selftest: ok && ok2 ? 'pass' : 'FAIL', verdict: out.verdict, bars: out.bars }));
  process.exit(ok && ok2 ? 0 : 1);
}

if (require.main === module) {
  if (process.argv[2] === '--selftest') selftest();
  const beforeDir = process.argv[2] || 'evidence/2026-12-05/perseed-broadcastgrant-b-before';
  const afterDir = process.argv[3] || 'evidence/2026-12-05/perseed-broadcastgrant-b-after';
  const outJson = process.argv[4] || 'evidence/2026-12-05/broadcastgrant-b-analysis.json';
  const out = judge(loadDir(beforeDir), loadDir(afterDir));
  fs.writeFileSync(path.isAbsolute(outJson) ? outJson : path.join(REPO, outJson),
    JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ verdict: out.verdict, bars: out.bars,
    confirmTriggered: out.confirmTriggered, stagedBA: out.stagedBA, stagedSeeds: out.stagedSeeds,
    stagedBySource: out.stagedBySource, baLines: out.baLines,
    unvoicedUnexplained: out.unvoicedUnexplained, communityLostDelta: out.communityLostDelta,
    wallBefore: out.wallBefore, wallAfter: out.wallAfter, errors: out.errors,
    suspects: out.suspects, notes: out.notes }, null, 2));
  for (const s of out.perSeed) console.log(JSON.stringify(s));
  for (const s of out.samples) console.log('BA ' + s.seed + ' d' + s.day + ' ' + s.line);
}
module.exports = { judge: judge };
