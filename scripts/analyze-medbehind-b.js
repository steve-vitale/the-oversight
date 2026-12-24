// analyze-medbehind-b.js — arm sim-medbehind-b analyzer
// (prereg evidence/2026-12-19/sim-medbehind-b-prereg.md).
// Census-first: control leg (FRAGILEFLOOR=3 + HEALHANDS=1,
// MEDBEHIND absent) medicine-supply census + wall. Frozen
// SUBSTRATE-MISSING rule: pooled proper-medicine sick
// person-days = 0 OR medicine doses ever present on sick-days
// = 0 -> SUBSTRATE-MISSING, no build. If an after leg exists,
// paired bars from prereg are judged too.
// Usage: node scripts/analyze-medbehind-b.js --before <dir>
//   [--after <dir>] --seeds <csv> [--out <json>] | --selftest
'use strict';
const fs = require('fs');
const MG = require('./lib/maybe-gz'); // per-seed evidence may be gzipped in place
const path = require('path');
const REPO = path.join(__dirname, '..');
const LOST = ['village-lost', 'lost', 'over-lost'];
const SUBSISTENCE = ['starvation', 'thirst', 'dehydration'];
const SICKNESS = ['sickness', 'bad belly'];
function median(xs) {
  const a = xs.filter(x => typeof x === 'number' && isFinite(x)).sort((x, y) => x - y);
  if (!a.length) return null;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}
function loadLeg(dir, seeds) {
  return seeds.map(seed => {
    const fp = path.join(REPO, dir, 'medbehind-b-s' + seed + '-field.json');
    if (!MG.exists(fp)) throw new Error('missing ' + fp);
    return JSON.parse(MG.readText(fp));
  });
}
function people(r) {
  return (r.deaths || []).filter(d => d && (d.kind === 'villager' || d.kind === 'person'));
}
function censusSeed(r) {
  const md = r.medDaily || [];
  const sickRows = md.filter(x => (x.sick || []).length);
  const personDays = md.reduce((a, x) => a + (x.sick || []).length, 0);
  const cnt = pred => md.reduce((a, x) => a + (x.sick || []).filter(s => pred(x, s)).length, 0);
  const everMax = loc => {
    const o = {};
    for (const x of md) for (const k of Object.keys(x[loc] || {}))
      o[k] = Math.max(o[k] || 0, x[loc][k]);
    return o;
  };
  const dosesOnSickDays = loc => sickRows.reduce((a, x) =>
    a + Object.values(x[loc] || {}).reduce((b, v) => b + v, 0), 0);
  const names = {};
  for (const x of md) for (const s of x.sick || []) names[s.name || '(null)'] = (names[s.name || '(null)'] || 0) + 1;
  const trueMedLines = (r.medLines || []).filter(l =>
    /antibiotic|antiparasitic|antimalarial|cold remedy|pharmacy stores|label says|\bORS\b/i.test(l.line) &&
    !/Contract Quill|BEANS/.test(l.line));
  return {
    seed: r.seed, sickSeedDays: sickRows.length, sickPersonDays: personDays, sickNames: names,
    stashCureMatchPD: cnt((x, s) => (s.stashMatch || []).some(m => m.endsWith(':cure'))),
    stashEaseMatchPD: cnt((x, s) => (s.stashMatch || []).some(m => m.endsWith(':ease'))),
    packMatchPD: cnt((x, s) => (s.packMatch || []).length > 0),
    pantryMatchPD: cnt((x, s) => (s.pantryMatch || []).length > 0),
    anyMatchPD: cnt((x, s) => (s.stashMatch || []).length + (s.packMatch || []).length + (s.pantryMatch || []).length > 0),
    everMaxStash: everMax('stash'), everMaxPack: everMax('pack'), everMaxPantry: everMax('pantry'),
    dosesOnSickDays: { stash: dosesOnSickDays('stash'), pack: dosesOnSickDays('pack'), pantry: dosesOnSickDays('pantry') },
    dutyOnSickDays: sickRows.filter(x => x.duty).length,
    eligHavenSickDays: sickRows.filter(x => x.eligHaven > 0).length,
    abilityHavenSickDays: sickRows.filter(x => x.abilityHaven > 0).length,
    occHavenSickDays: sickRows.filter(x => x.occHaven > 0).length,
    medicDutyCuresEnd: r.medicDutyCuresEnd || null,
    medWrap: r.medWrap || null,
    trueMedLines: trueMedLines.length,
    sitsWithLines: (r.medLines || []).filter(l => /sits with/.test(l.line)).length,
    administrations: r.medbehindStats ? (r.medbehindStats.administrations || 0) : 0,
  };
}
function wall(rows) {
  const faced = r => (r.allFights || []).some(f => (f.wave || 0) >= 5);
  const sum = f => rows.reduce((a, r) => a + f(r), 0);
  return {
    seeds: rows.length,
    national: rows.filter(r => r.scaleRank === 'national' || r.scaleRank === 'global').length,
    tableSat: sum(r => ((r.sitSummary || {}).sitverbSat || 0) > 0 ? 1 : 0),
    tableFull: rows.filter(r => (r.sitSummary || {}).sitverbSeatKind === 'full').length,
    tableLesser: rows.filter(r => (r.sitSummary || {}).sitverbSeatKind === 'lesser').length,
    wins: rows.filter(r => r.won).length,
    wave4Unlock: rows.filter(r => (r.maxWave || 1) >= 4).length,
    wave5Unlock: rows.filter(r => (r.maxWave || 1) >= 5).length,
    wave5Faced: rows.filter(faced).length,
    wave5FacedOrWonEarly: rows.filter(r => faced(r) || r.won).length,
    medianSurvival: median(rows.map(r => r.days || 0)),
    lost: rows.filter(r => r.villageLost || LOST.includes(r.endReason)).length,
    peopleDeaths: sum(r => people(r).length),
    sicknessDeaths: sum(r => people(r).filter(d => SICKNESS.includes(d.cause)).length),
    subsistenceDeaths: sum(r => people(r).filter(d => SUBSISTENCE.includes(d.cause)).length),
  };
}
function validity(rows, leg, seeds) {
  const bad = [];
  rows.forEach((r, i) => {
    const chk = (c, w) => { if (!c) bad.push(leg + ' seed ' + seeds[i] + ' ' + w); };
    chk(r.arm === 'medbehind-b', 'arm');
    chk(r.policy === 'competent', 'policy');
    chk((r.instrumentErrors || []).length === 0, 'instrumentErrors');
    chk(r.censusEnv === '1', 'censusEnv');
    chk(r.fragilefloorEnv === '3', 'fragilefloorEnv=3');
    chk(r.healhandsEnv === '1', 'healhandsEnv=1 both legs');
    if (leg === 'before') chk(r.medbehindEnv == null, 'medbehindEnv absent control');
    if (leg === 'after') chk(r.medbehindEnv === '1', 'medbehindEnv=1 treatment');
    const sub = r.substrateEnv || {};
    for (const k of Object.keys(sub)) chk(sub[k] == null, 'substrate ' + k);
  });
  return bad;
}
function analyze(before, after, seeds) {
  const cens = before.map(censusSeed);
  const sum = (rows, k) => rows.reduce((a, r) => a + (r[k] || 0), 0);
  const pooled = {
    sickSeedDays: sum(cens, 'sickSeedDays'), sickPersonDays: sum(cens, 'sickPersonDays'),
    stashCureMatchPD: sum(cens, 'stashCureMatchPD'), stashEaseMatchPD: sum(cens, 'stashEaseMatchPD'),
    packMatchPD: sum(cens, 'packMatchPD'), pantryMatchPD: sum(cens, 'pantryMatchPD'),
    anyMatchPD: sum(cens, 'anyMatchPD'),
    dosesOnSickDays: cens.reduce((a, c) => a + c.dosesOnSickDays.stash + c.dosesOnSickDays.pack + c.dosesOnSickDays.pantry, 0),
    dutyOnSickDays: sum(cens, 'dutyOnSickDays'),
    abilityCures: cens.reduce((a, c) => a + ((c.medicDutyCuresEnd || {}).ability || 0), 0),
    medicineCures: cens.reduce((a, c) => a + ((c.medicDutyCuresEnd || {}).medicine || 0), 0),
    dutyCureAttempts: cens.reduce((a, c) => a + ((c.medWrap || {}).dutyCureAttempts || 0), 0),
    trueMedLines: sum(cens, 'trueMedLines'), sitsWithLines: sum(cens, 'sitsWithLines'),
  };
  const substrateMissing = pooled.anyMatchPD === 0 || pooled.dosesOnSickDays === 0;
  const bad = validity(before, 'before', seeds)
    .concat(after ? validity(after, 'after', seeds) : []);
  const out = {
    seeds, census: cens, pooled, substrateMissing,
    wall: { control: wall(before), treatment: after ? wall(after) : null },
    validityBad: bad,
    verdict: substrateMissing && !after ? 'SUBSTRATE-MISSING' : null,
  };
  if (after) {
    const wc = out.wall.control, wt = out.wall.treatment;
    const admin = after.reduce((a, r) => a + (r.medbehindStats ? (r.medbehindStats.administrations || 0) : 0), 0);
    const adminSeeds = after.filter(r => r.medbehindStats && (r.medbehindStats.administrations || 0) > 0).length;
    const bars = {
      primarySickness: wt.sicknessDeaths <= wc.sicknessDeaths,
      primaryAdmin: admin >= 3 && adminSeeds >= 2,
      guardrails: wt.lost <= wc.lost + 1 && wt.national >= wc.national - 1 &&
        wt.wins >= wc.wins - 1 &&
        wt.peopleDeaths <= Math.max(wc.peopleDeaths * 1.10, wc.peopleDeaths + 6) &&
        wt.subsistenceDeaths <= wc.subsistenceDeaths + 3 &&
        wt.medianSurvival >= wc.medianSurvival - 7,
      validity: bad.length === 0,
    };
    bars.primary = bars.primarySickness && bars.primaryAdmin;
    out.bars = bars; out.administrations = admin; out.adminSeeds = adminSeeds;
    out.verdict = bars.primary && bars.guardrails && bars.validity ? 'GO'
      : !bars.primary ? 'NO-GO PRIMARY' : !bars.guardrails ? 'NO-GO GUARDRAIL' : 'NO-GO VALIDITY';
  }
  return out;
}
function selftest() {
  let n = 0, fail = 0;
  const t = (name, cond) => { n++; if (!cond) { fail++; console.log('FAIL ' + name); } };
  const mk = (seed, leg, med) => ({
    seed, arm: 'medbehind-b', policy: 'competent', censusEnv: '1',
    fragilefloorEnv: '3', healhandsEnv: '1',
    medbehindEnv: leg === 'after' ? '1' : null,
    substrateEnv: {}, instrumentErrors: [], days: 90, won: true,
    villageLost: false, endReason: 'over-other', scaleRank: 'national',
    maxWave: 4, deaths: [], allFights: [],
    sitSummary: { sitverbSat: 1, sitverbSeatKind: 'lesser' },
    medDaily: [{ day: 10, sick: [{ id: 'x', name: 'tick fever', did: 'disease', severity: 1, daysLeft: 3,
      stashMatch: med ? ['antimalarial:cure'] : [], packMatch: [], pantryMatch: [] }],
      stash: med ? { antimalarial: 2 } : {}, pack: {}, pantry: {},
      duty: 'y', eligHaven: 1, abilityHaven: 1, occHaven: 0 }],
    medicDutyCuresEnd: { ability: 1, medicine: 0 },
    medWrap: { careTickCalls: 9, dutyCureAttempts: 1, dutyCureTrue: 1 },
    medLines: [{ day: 10, line: 'Rocco sits with Dale — cool cloth.' }],
    medbehindStats: leg === 'after' ? { administrations: 1 } : null,
  });
  const seeds = [1, 2, 3, 4, 5, 6, 7, 8];
  const dry = analyze(seeds.map(s => mk(s, 'before', false)), null, seeds);
  t('zero supply -> SUBSTRATE-MISSING', dry.verdict === 'SUBSTRATE-MISSING' && dry.pooled.anyMatchPD === 0);
  const wet = analyze(seeds.map(s => mk(s, 'before', true)), null, seeds);
  t('supply present -> not substrate-missing', wet.substrateMissing === false && wet.pooled.anyMatchPD === 8);
  const paired = analyze(seeds.map(s => mk(s, 'before', true)), seeds.map(s => mk(s, 'after', true)), seeds);
  t('paired GO synthetic (admin 8/8 seeds, sickness 0<=0)', paired.verdict === 'GO');
  const sickAfter = seeds.map(s => mk(s, 'after', true));
  sickAfter[0].deaths = [{ kind: 'villager', cause: 'sickness', day: 40 }];
  t('sickness worse -> NO-GO PRIMARY',
    analyze(seeds.map(s => mk(s, 'before', true)), sickAfter, seeds).verdict === 'NO-GO PRIMARY');
  const badLabel = seeds.map(s => mk(s, 'before', false));
  badLabel[0].medbehindEnv = '1';
  t('validity label fail', analyze(badLabel, null, seeds).validityBad.length > 0);
  t('wall counts', dry.wall.control.wins === 8 && dry.wall.control.national === 8 &&
    dry.wall.control.medianSurvival === 90);
  console.log('selftest ' + (n - fail) + '/' + n);
  return fail === 0;
}
if (require.main === module) {
  const argv = process.argv.slice(2);
  const val = (k, dflt) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : dflt; };
  if (argv.includes('--selftest')) process.exit(selftest() ? 0 : 1);
  const seeds = val('--seeds', '').split(',').map(x => parseInt(x, 10)).filter(Number.isFinite);
  if (!seeds.length) { console.error('STOP: --seeds required'); process.exit(2); }
  const before = loadLeg(val('--before', 'evidence/2026-12-19/perseed-medbehind-b-before'), seeds);
  const afterDir = val('--after', null);
  const after = afterDir ? loadLeg(afterDir, seeds) : null;
  const res = analyze(before, after, seeds);
  const out = val('--out', null);
  if (out) fs.writeFileSync(path.join(REPO, out), JSON.stringify(res, null, 2) + '\n');
  console.log(JSON.stringify({ verdict: res.verdict, pooled: res.pooled, wall: res.wall,
    bars: res.bars || null, validityBad: res.validityBad }, null, 2));
}
module.exports = { analyze, censusSeed, wall, selftest };
