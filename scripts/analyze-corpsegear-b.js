// analyze-corpsegear-b.js — judges the paired corpsegear corpus
// against prereg bars P1-P4 (pilot 8 seeds) / C1-C4 (pooled 16)
// (evidence/2026-12-05/sim-corpsegear-b-prereg.md); P5/C5 is the
// sense-read judgment in evidence. Usage:
// node scripts/analyze-corpsegear-b.js [beforeDirsCsv] [afterDirsCsv] [outJson]
// node scripts/analyze-corpsegear-b.js --selftest
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.join(__dirname, '..');

const items = JSON.parse(fs.readFileSync(path.join(REPO, 'src/data/items.json'), 'utf8'));
const itemList = Array.isArray(items) ? items : (items.items || []);
const tierNames = itemList.filter(d => d && d.weapon && ((d.tier || d.lootTier || 1)) > 1)
  .map(d => d.name || d.id);
const monsters = JSON.parse(fs.readFileSync(path.join(REPO, 'src/data/monsters.json'), 'utf8'));
const monList = Array.isArray(monsters) ? monsters : (monsters.monsters || []);
const waveOf = {};
for (const m of monList) if (m && m.id) waveOf[m.id] = m.wave | 0;

function loadDirs(csv) {
  const rows = [];
  for (const dir of csv.split(',')) {
    const abs = path.isAbsolute(dir) ? dir : path.join(REPO, dir);
    for (const f of fs.readdirSync(abs).filter(x => x.endsWith('-field.json')).sort())
      rows.push(JSON.parse(fs.readFileSync(path.join(abs, f), 'utf8')));
  }
  return rows;
}

function seedMetrics(r) {
  const gear = (r.pinDaily || []).map(x => x.gear || {});
  const deaths = r.deaths || [];
  return {
    seed: r.seed,
    takes: (r.teleTakes || []).length,
    takeLines: (r.takeLines || []).length,
    takeDays: (r.teleTakes || []).map(t => t.day),
    holderDays: gear.reduce((s, g) => s + (g.holders || 0), 0),
    corpseDays: gear.reduce((s, g) => s + (g.corpseTier || 0), 0),
    maxHolders: Math.max(0, ...gear.map(g => g.holders || 0)),
    maxCorpseTier: Math.max(0, ...gear.map(g => g.corpseTier || 0)),
    w4kills: deaths.filter(d => d.kind === 'monster' && (waveOf[d.who] || 0) >= 4).length,
    leadDeaths: deaths.filter(d => d.player).length,
    personDeaths: deaths.filter(d => d.kind === 'villager' || d.kind === 'person').length,
    villageLost: !!r.villageLost,
    communityLost: ['village-lost', 'village-dead', 'pop-zero'].includes(r.endReason) ? 1 : 0,
    gameDays: r.gameDays || 0, days: r.days || 0, won: !!r.won,
    maxWave: r.maxWave || 1, scaleRank: r.scaleRank, standing: r.standing,
    endReason: r.endReason,
  };
}

function wall(rows) {
  const n = rows.length;
  const days = rows.map(r => r.gameDays).sort((x, y) => x - y);
  return {
    national: rows.filter(r => r.scaleRank === 'national' || r.scaleRank === 'global').length + '/' + n,
    table: null,
    wins: rows.filter(r => r.won).length + '/' + n,
    wave4: rows.filter(r => r.maxWave >= 4).length + '/' + n,
    wave5: rows.filter(r => r.maxWave >= 5).length + '/' + n,
    medianSurvivalDays: days.length ? days[Math.floor(days.length / 2)] : null,
    villagesLost: rows.filter(r => r.villageLost).length + '/' + n,
  };
}

function judge(before, after) {
  const B = {}, A = {};
  for (const r of before) B[r.seed] = seedMetrics(r);
  for (const r of after) A[r.seed] = seedMetrics(r);
  const seeds = Object.keys(A).map(Number).sort((x, y) => x - y);
  const n = seeds.length;
  const pooled = n >= 16;
  const notes = [], perSeed = [];
  let takesA = 0, takesB = 0, linesA = 0, seedsWithTakes = 0, poolSeeds = 0;
  let holderDelta = 0, corpseDelta = 0, w4A = 0, w4B = 0, w4SeedsA = 0, w4PosSeeds = 0;
  let leadDelta = 0, lostDelta = 0, commDelta = 0;
  let personA = 0, personB = 0, daysA = 0, daysB = 0;
  let cadenceOk = true, truthOk = true;
  const samples = [];
  for (const seed of seeds) {
    const b = B[seed], a = A[seed];
    if (!b || !a) { notes.push(seed + ': missing leg'); continue; }
    takesA += a.takes; takesB += b.takes; linesA += a.takeLines;
    if (a.takes) seedsWithTakes++;
    if (b.maxCorpseTier >= 1) poolSeeds++;
    holderDelta += a.holderDays - b.holderDays;
    corpseDelta += a.corpseDays - b.corpseDays;
    w4A += a.w4kills; w4B += b.w4kills;
    if (a.w4kills) w4SeedsA++;
    if (a.w4kills > b.w4kills) w4PosSeeds++;
    leadDelta += a.leadDeaths - b.leadDeaths;
    lostDelta += (a.villageLost ? 1 : 0) - (b.villageLost ? 1 : 0);
    commDelta += a.communityLost - b.communityLost;
    personA += a.personDeaths; personB += b.personDeaths;
    daysA += a.gameDays; daysB += b.gameDays;
    const dayCount = {};
    for (const d of a.takeDays) { dayCount[d] = (dayCount[d] || 0) + 1; if (dayCount[d] > 1) cadenceOk = false; }
    const rawA = after.find(r => r.seed === seed);
    for (const l of (rawA.takeLines || [])) {
      const weapon = tierNames.find(nm => l.line.includes(nm)) || null;
      const speaker = String(l.line).split(': "')[0];
      if (!weapon || !speaker || /\btier\b/i.test(l.line)) { truthOk = false; notes.push(seed + ' d' + l.day + ': untruthful take line ' + l.line); }
      if (samples.length < 30) samples.push({ seed: seed, day: l.day, line: l.line });
    }
    perSeed.push({ seed: seed, takes: a.takes, takeLines: a.takeLines,
      holderDays: [b.holderDays, a.holderDays], corpseDays: [b.corpseDays, a.corpseDays],
      maxHolders: [b.maxHolders, a.maxHolders], maxCorpseTier: [b.maxCorpseTier, a.maxCorpseTier],
      w4kills: [b.w4kills, a.w4kills], leadDeaths: [b.leadDeaths, a.leadDeaths],
      personDeaths: [b.personDeaths, a.personDeaths],
      villageLost: [b.villageLost, a.villageLost], gameDays: [b.gameDays, a.gameDays],
      standing: [b.standing, a.standing], maxWave: [b.maxWave, a.maxWave],
      scaleRank: [b.scaleRank, a.scaleRank], won: [b.won, a.won] });
  }
  const rateA = daysA ? personA * 100 / daysA : 0;
  const rateB = daysB ? personB * 100 / daysB : 0;
  const rateRel = rateB ? (rateA - rateB) / rateB : (rateA ? Infinity : 0);
  const insufficient = !pooled && poolSeeds < 4;
  const bars = pooled ? {
    C1: takesA >= 16 && seedsWithTakes >= 8 && takesB === 0 && linesA === takesA && cadenceOk && truthOk,
    C2: holderDelta >= 40 && corpseDelta < 0,
    C3: (w4A - w4B) >= 2 && w4PosSeeds >= 2,
    C4: leadDelta <= 2 && lostDelta <= 2 && rateRel <= 0.10 && (commDelta / n) <= 0.125,
  } : {
    P1: takesA >= 8 && seedsWithTakes >= 4 && takesB === 0 && linesA === takesA && cadenceOk && truthOk,
    P2: holderDelta >= 20 && corpseDelta < 0,
    P3: (w4A - w4B) >= 0 && w4SeedsA >= 2,
    P4: leadDelta <= 1 && lostDelta <= 1 && rateRel <= 0.10 && (commDelta / n) <= 0.125,
  };
  const verdict = insufficient ? 'INSUFFICIENT-DATA'
    : Object.values(bars).every(Boolean) ? (pooled ? 'GO-pending-C5' : 'PILOT-GO-pending-P5')
    : 'NO-GO';
  return {
    arm: 'corpsegear-b', mode: pooled ? 'pooled-confirm' : 'pilot', seeds: seeds,
    verdict: verdict, bars: bars, insufficientPool: insufficient, poolSeeds: poolSeeds,
    takes: { before: takesB, after: takesA, linesAfter: linesA, seedsWithTakes: seedsWithTakes },
    holderDaysDelta: holderDelta, corpseDaysDelta: corpseDelta,
    holderDaysPerTake: takesA ? +(holderDelta / takesA).toFixed(2) : null,
    w4kills: { before: w4B, after: w4A, delta: w4A - w4B, seedsAfter: w4SeedsA, posDeltaSeeds: w4PosSeeds },
    guardrails: { leadDelta: leadDelta, villagesLostDelta: lostDelta,
      personRate100: { before: +rateB.toFixed(3), after: +rateA.toFixed(3), relDelta: +rateRel.toFixed(4) },
      panelCommunityLostDelta: +(commDelta / n).toFixed(4) },
    wallBefore: wall(before), wallAfter: wall(after),
    perSeed: perSeed, samples: samples, notes: notes,
    errors: before.concat(after).reduce((s, r) => s + (r.instrumentErrors || []).length, 0),
  };
}

function selftest() {
  const mk = (seed, takes, holders, corpse, w4) => ({
    seed: seed, teleTakes: Array.from({ length: takes }, (_, i) => ({ day: 10 + i, item: 'phase_blade' })),
    takeLines: Array.from({ length: takes }, (_, i) => ({ day: 10 + i, line: 'Ana: "I took the Phase blade from beside Bo. Forgive me."' })),
    pinDaily: [{ gear: { holders: holders, corpseTier: corpse } }],
    deaths: Array.from({ length: w4 }, () => ({ kind: 'monster', who: monList.find(m => (m.wave | 0) >= 4).id, player: false })),
    villageLost: false, endReason: 'horizon', gameDays: 150, days: 150, won: false,
    maxWave: 5, scaleRank: 'regional', standing: 300, instrumentErrors: [],
  });
  const before = [], after = [];
  for (let i = 0; i < 8; i++) { before.push(mk(1 + i, 0, 10, 50, 1)); after.push(mk(1 + i, 2, 20, 10, 1)); }
  const out = judge(before, after);
  const ok = out.verdict === 'PILOT-GO-pending-P5' && out.takes.after === 16 && out.holderDaysDelta === 80;
  const bad = judge(before, before.map(r => Object.assign({}, r)));
  const ok2 = bad.verdict === 'NO-GO' || bad.verdict === 'INSUFFICIENT-DATA';
  console.log(JSON.stringify({ selftest: ok && ok2 ? 'pass' : 'FAIL', verdict: out.verdict, badVerdict: bad.verdict, bars: out.bars }));
  process.exit(ok && ok2 ? 0 : 1);
}

if (require.main === module) {
  if (process.argv[2] === '--selftest') selftest();
  const beforeDir = process.argv[2] || 'evidence/2026-12-05/perseed-corpsegear-b-before';
  const afterDir = process.argv[3] || 'evidence/2026-12-05/perseed-corpsegear-b-after';
  const outJson = process.argv[4] || 'evidence/2026-12-05/corpsegear-b-analysis.json';
  const out = judge(loadDirs(beforeDir), loadDirs(afterDir));
  fs.writeFileSync(path.isAbsolute(outJson) ? outJson : path.join(REPO, outJson),
    JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ verdict: out.verdict, bars: out.bars, takes: out.takes,
    holderDaysDelta: out.holderDaysDelta, corpseDaysDelta: out.corpseDaysDelta,
    w4kills: out.w4kills, guardrails: out.guardrails,
    wallBefore: out.wallBefore, wallAfter: out.wallAfter, errors: out.errors, notes: out.notes }, null, 2));
  for (const s of out.perSeed) console.log(JSON.stringify(s));
}
module.exports = { judge: judge, seedMetrics: seedMetrics };
