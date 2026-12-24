// analyze-sickconfirm-b.js — arm sim-sickconfirm-b analyzer
// (prereg evidence/2026-12-12/sim-sickconfirm-b-prereg.md).
// Clone-adapted from analyze-sickfloor-b.js: classifyTable,
// wall, filler, pantryCapMedian definitions carried verbatim;
// bars are the frozen sickconfirm bars (fresh-screen selected
// n=16, paired =2 vs =3, competent policy; people-trade bar
// tightened; zero-exemption hole census). Screen mode selects
// fragile villages (pc20-50 < 1000, first 16 pool order).
// Usage: node scripts/analyze-sickconfirm-b.js --screen <dir>
//   --seeds <csv> [--out <json>]
//   node scripts/analyze-sickconfirm-b.js --before <dir>
//   --after <dir> --seeds <csv> [--out <json>]
//   node scripts/analyze-sickconfirm-b.js --selftest
'use strict';
const fs = require('fs');
const MG = require('./lib/maybe-gz'); // per-seed evidence may be gzipped in place
const path = require('path');
const REPO = path.join(__dirname, '..');
const LOST_REASONS = ['village-lost', 'lost', 'over-lost'];
function median(xs) {
  const a = xs.filter(x => typeof x === 'number' && isFinite(x)).sort((x, y) => x - y);
  if (!a.length) return null;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}
function loadLeg(dirs, seeds) {
  return seeds.map(seed => {
    for (const d of dirs) {
      const fp = path.join(REPO, d, 'sickconfirm-b-s' + seed + '-field.json');
      if (MG.exists(fp)) return JSON.parse(MG.readText(fp));
    }
    throw new Error('missing seed ' + seed + ' in ' + dirs.join(':'));
  });
}
// classifyTable: organicpool2 definition verbatim.
function classifyTable(r) {
  const rows = Array.isArray(r && r.secondlinkDaily) ? r.secondlinkDaily : [];
  const sit = (r && r.sitSummary) || {};
  let offeredDay = null, doneDay = null, lastPreview = null, kindAtDone = null;
  for (const row of rows) {
    const t = row && row.table; if (!t) continue;
    if (offeredDay == null && (t.waiting || t.previewSeat)) offeredDay = row.day;
    if (t.previewSeat) lastPreview = t.previewSeat;
    if (doneDay == null && t.done) { doneDay = row.day; kindAtDone = lastPreview; }
  }
  const sat = doneDay != null || (sit.sitverbSat || 0) > 0;
  const kind = sit.sitverbSeatKind || kindAtDone || null;
  const cls = !sat ? (offeredDay != null ? 'offered-not-sat' : 'never-offered')
    : kind === 'full' ? 'sat-full' : kind === 'lesser' ? 'sat-lesser' : 'sat-unknown-kind';
  return { class: cls, offeredDay, satDay: sit.sitverbSeatDay || doneDay, kind,
    offered: offeredDay != null, sat };
}
function peopleDeaths(r) {
  return (r.deaths || []).filter(d => d && (d.kind === 'villager' || d.kind === 'person'));
}
function wall(rows) {
  return {
    seeds: rows.length,
    national: rows.filter(r => r.scaleRank === 'national' || r.scaleRank === 'global').length,
    tableOffered: rows.filter(r => classifyTable(r).offered).length,
    tableSat: rows.filter(r => classifyTable(r).sat).length,
    tableFull: rows.filter(r => classifyTable(r).class === 'sat-full').length,
    tableLesser: rows.filter(r => classifyTable(r).class === 'sat-lesser').length,
    wins: rows.filter(r => r.won).length,
    wave4Unlock: rows.filter(r => (r.maxWave || 1) >= 4).length,
    wave5Unlock: rows.filter(r => (r.maxWave || 1) >= 5).length,
    wave5Faced: rows.filter(r => (r.allFights || []).some(f => (f.wave || 0) >= 5)).length,
    medianSurvival: median(rows.map(r => r.days || 0)),
    lost: rows.filter(r => r.villageLost || LOST_REASONS.includes(r.endReason)).length,
    maxStanding: Math.max.apply(null, rows.map(r => r.standing || 0).concat([0])),
    deaths: rows.reduce((a, r) => a + (r.deaths || []).length, 0),
    playerDeaths: rows.reduce((a, r) => a + (r.deaths || []).filter(d => d && d.player).length, 0),
    peopleDeaths: rows.reduce((a, r) => a + peopleDeaths(r).length, 0),
    monsterDeaths: rows.reduce((a, r) => a + (r.deaths || []).filter(d => !(d && (d.kind === 'villager' || d.kind === 'person'))).length, 0),
    composite: rows.filter(r => r.scaleRank === 'national' || r.scaleRank === 'global').length +
      rows.filter(r => r.won).length +
      rows.filter(r => classifyTable(r).class === 'sat-full').length +
      rows.filter(r => (r.allFights || []).some(f => (f.wave || 0) >= 5)).length,
  };
}
function fillerShare(rows) {
  let total = 0, filler = 0;
  for (const r of rows) for (const ev of (r.secondlinkEvents || [])) {
    if (ev.channel !== 'convoTurn') continue;
    total++;
    if (['recap', 'silence', 'menu:more'].includes(ev.choiceId)) filler++;
  }
  return { total, filler, share: total ? filler / total : null };
}
// Per-seed pantry-per-capita medians from samples (collapsetail).
function pantryCapMedian(r, lo, hi) {
  const s = r.samples || {};
  const pantry = new Map(s.pantry || []), pop = new Map(s.pop || []);
  const vals = [];
  for (const [d, kcal] of pantry) {
    if (d < lo || d > hi) continue;
    vals.push(kcal / Math.max(pop.get(d) || 1, 1));
  }
  return vals.length ? Math.round(median(vals)) : null;
}
const SUBSISTENCE = ['starvation', 'thirst', 'dehydration'];
const SICKNESS = ['sickness', 'bad belly']; // frozen in prereg
function seedFeat(r) {
  const pd = peopleDeaths(r);
  const causes = {};
  for (const d of pd) causes[d.cause || '(null)'] = (causes[d.cause || '(null)'] || 0) + 1;
  let forageTrapDays = 0;
  for (const row of (r.objectiveDaily || [])) {
    forageTrapDays += ((row.kinds || {}).FORAGE || 0) + ((row.kinds || {}).TRAPS || 0);
  }
  return {
    seed: r.seed, won: !!r.won, lost: !!(r.villageLost || LOST_REASONS.includes(r.endReason)),
    days: r.days, endReason: r.endReason, scaleRank: r.scaleRank,
    table: classifyTable(r).class,
    pantryCap20_50: pantryCapMedian(r, 20, 50),
    pantryCap20_80: pantryCapMedian(r, 20, 80),
    peopleDeaths: pd.length,
    subsistenceDeaths: pd.filter(d => SUBSISTENCE.includes(d.cause)).length,
    sicknessDeaths: pd.filter(d => SICKNESS.includes(d.cause)).length,
    causes, forageTrapDays,
    floorPicks: r.fragileFloorStats ? (r.fragileFloorStats.floorPicks || 0) : 0,
    floorForage: r.fragileFloorStats ? (r.fragileFloorStats.foragePicks || 0) : 0,
    floorTraps: r.fragileFloorStats ? (r.fragileFloorStats.trapPicks || 0) : 0,
    floorDesperate: r.fragileFloorStats ? (r.fragileFloorStats.desperatePicks || 0) : 0,
    floorSustained: r.fragileFloorStats ? (r.fragileFloorStats.sustainedPicks || 0) : 0,
    floorPickDays: r.fragileFloorStats && r.fragileFloorStats.pickDays
      ? Object.keys(r.fragileFloorStats.pickDays).map(Number).sort((x, y) => x - y) : [],
    sickExemptions: r.fragileFloorStats ? (r.fragileFloorStats.sickExemptions || 0) : 0,
    sickSelfExemptions: r.fragileFloorStats ? (r.fragileFloorStats.sickSelfExemptions || 0) : 0,
    carePicks: r.fragileFloorStats ? (r.fragileFloorStats.carePicks || 0) : 0,
    sickFloorPicks: r.fragileFloorStats ? (r.fragileFloorStats.sickFloorPicks || 0) : 0,
    sickDays: r.fragileFloorStats && r.fragileFloorStats.sickDays
      ? Object.keys(r.fragileFloorStats.sickDays).map(Number).sort((x, y) => x - y) : [],
    endPantryKcal: r.endPantryKcal,
  };
}
function validity(rows, leg, seeds) {
  const bad = [];
  rows.forEach((r, i) => {
    const chk = (cond, what) => { if (!cond) bad.push(leg + ' seed ' + seeds[i] + ' ' + what); };
    chk(r.arm === 'sickconfirm-b', 'arm');
    chk(r.policy === 'competent', 'policy');
    chk((r.instrumentErrors || []).length === 0, 'instrumentErrors ' + JSON.stringify(r.instrumentErrors));
    chk(r.censusEnv === '1', 'censusEnv');
    chk(r.rolefitEnv == null && r.rolevacancyEnv == null, 'staffing defaults unset');
    if (leg === 'screen') chk(r.fragilefloorEnv == null, 'fragilefloorEnv unset (shipped defaults)');
    if (leg === 'before') chk(r.fragilefloorEnv === '2', 'fragilefloorEnv=2');
    if (leg === 'after') chk(r.fragilefloorEnv === '3', 'fragilefloorEnv=3');
    const sub = r.substrateEnv || {};
    for (const k of Object.keys(sub)) chk(sub[k] == null, 'substrate ' + k);
  });
  return bad;
}
function analyze(before, after, seeds) {
  const fb = before.map(seedFeat), fa = after.map(seedFeat);
  const wb = wall(before), wa = wall(after);
  const fillB = fillerShare(before), fillA = fillerShare(after);
  const sum = (rows, k) => rows.reduce((a, r) => a + (r[k] || 0), 0);
  const trajB = median(fb.map(f => f.pantryCap20_80));
  const trajA = median(fa.map(f => f.pantryCap20_80));
  const floorPicks = sum(fa, 'floorPicks');
  const seedsWithFloor = fa.filter(f => f.floorPicks > 0).length;
  const allPickDays = fa.flatMap(f => f.floorPickDays);
  const distinctPickDays = new Set(allPickDays).size;
  const pickDayDist = {
    distinctDays: distinctPickDays, seedsWithFloor,
    min: allPickDays.length ? Math.min.apply(null, allPickDays) : null,
    median: median(allPickDays),
    max: allPickDays.length ? Math.max.apply(null, allPickDays) : null,
    shareLe80: null,
  };
  let picksLe80 = 0;
  for (const r of after) {
    const pd = (r.fragileFloorStats && r.fragileFloorStats.pickDays) || {};
    for (const d of Object.keys(pd)) if (Number(d) <= 80) picksLe80 += pd[d];
  }
  pickDayDist.shareLe80 = floorPicks ? Math.round(1000 * picksLe80 / floorPicks) / 1000 : null;
  const exemptions = sum(fa, 'sickExemptions') + sum(fa, 'sickSelfExemptions');
  const carePicks = sum(fa, 'carePicks');
  const seedsWithExemption = fa.filter(f => (f.sickExemptions + f.sickSelfExemptions) > 0).length;
  const sickSeedDays = fa.reduce((a, f) => a + f.sickDays.length, 0);
  const mechanism = { floorPicks, seedsWithFloor, exemptions,
    healExemptions: sum(fa, 'sickExemptions'), selfExemptions: sum(fa, 'sickSelfExemptions'),
    carePicks, sickFloorPicks: sum(fa, 'sickFloorPicks'),
    seedsWithExemption, sickSeedDays,
    controlFloorPicks: sum(fb, 'floorPicks') };
  const bars = {};
  const n = seeds.length;
  const scaled = x => Math.ceil(x * n / 16); // prereg fallback scaling for 12<=n<16
  // Substrate/mechanism (prereg bar 1): floor staged AND guard engaged.
  bars.substrate = n >= 12 && n <= 16 && before.length === n && after.length === n &&
    floorPicks >= scaled(40) && seedsWithFloor >= scaled(8) &&
    exemptions >= scaled(20) && carePicks >= scaled(6) &&
    seedsWithExemption >= scaled(6) && sickSeedDays >= scaled(20);
  bars.mechanism = bars.substrate;
  // Primary (prereg bar 2): the fragilescreen failure mode.
  bars.primary = fa.filter(f => f.lost).length <= fb.filter(f => f.lost).length &&
    sum(fa, 'sicknessDeaths') < sum(fb, 'sicknessDeaths') &&
    wa.national >= wb.national;
  // People-deaths trade watch (prereg bar 3, tightened from pilot).
  bars.peopleTrade = wa.peopleDeaths <= Math.max(wb.peopleDeaths * 1.05, wb.peopleDeaths + 5);
  bars.guardrails =
    sum(fa, 'subsistenceDeaths') <= sum(fb, 'subsistenceDeaths') + 2 &&
    wa.wins >= wb.wins - 1 && wa.tableSat >= wb.tableSat - 1 &&
    wa.tableFull >= wb.tableFull - 1 && wa.wave5Faced >= wb.wave5Faced - 1 &&
    wa.medianSurvival >= wb.medianSurvival - 5 &&
    (trajB == null || trajA == null || trajA >= trajB * 0.90) &&
    (fillA.share == null || fillB.share == null || fillA.share <= fillB.share + 0.03);
  const badB = validity(before, 'before', seeds), badA = validity(after, 'after', seeds);
  bars.validity = badB.length === 0 && badA.length === 0;
  const go = bars.substrate && bars.primary && bars.peopleTrade && bars.guardrails && bars.validity;
  const cls = go ? 'GO' : !bars.substrate ? 'NO-GO SUBSTRATE-INSUFFICIENT'
    : !bars.primary ? 'NO-GO CONCEPT-DEAD'
    : (!bars.peopleTrade || !bars.guardrails) ? 'NO-GO GUARDRAIL' : 'NO-GO VALIDITY';
  // Zero-exemption hole census (prereg: census, not a bar).
  const hole = seeds.map((seed, i) => ({ seed,
    exemptions: fa[i].sickExemptions + fa[i].sickSelfExemptions,
    sickSeedDays: fa[i].sickDays.length,
    controlSickness: fb[i].sicknessDeaths, treatmentSickness: fa[i].sicknessDeaths,
    controlLost: fb[i].lost, treatmentLost: fa[i].lost,
    controlScale: fb[i].scaleRank, treatmentScale: fa[i].scaleRank }))
    .filter(h => h.exemptions === 0)
    .map(h => Object.assign(h, { kind: h.sickSeedDays > 0 ? 'hole-sick-present' : 'no-occasion' }));
  const agg = (feats, w, traj) => ({ lost: feats.filter(f => f.lost).length,
    national: w.national, wins: w.wins, sat: w.tableSat, full: w.tableFull,
    lesser: w.tableLesser, wave4Unlock: w.wave4Unlock, wave5Unlock: w.wave5Unlock,
    wave5Faced: w.wave5Faced, medianSurvival: w.medianSurvival,
    people: sum(feats, 'peopleDeaths'), sickness: sum(feats, 'sicknessDeaths'),
    subsistence: sum(feats, 'subsistenceDeaths'), traj20_80: traj,
    floorPicks: sum(feats, 'floorPicks') });
  return {
    seeds, verdict: go ? 'GO' : 'NO-GO', class: cls, bars,
    floorPicks, pickDayDist, mechanism,
    paired: { control: agg(fb, wb, trajB), treatment: agg(fa, wa, trajA) },
    forageTrapDays: { control: sum(fb, 'forageTrapDays'), treatment: sum(fa, 'forageTrapDays') },
    zeroExemptionHole: hole,
    zeroExemptionHoleSickPresent: hole.filter(h => h.kind === 'hole-sick-present').length,
    wall: { control: wb, treatment: wa },
    filler: { control: fillB, treatment: fillA },
    validityBad: badB.concat(badA),
    perSeed: seeds.map((seed, i) => ({ seed, control: fb[i], treatment: fa[i] })),
  };
}
function screenAnalyze(rows, seeds) {
  const perSeed = rows.map((r, i) => {
    const f = seedFeat(r);
    return { seed: seeds[i], pc20_50: f.pantryCap20_50,
      fragile: f.pantryCap20_50 != null && f.pantryCap20_50 < 1000,
      days: f.days, lost: f.lost, scaleRank: f.scaleRank, table: f.table,
      peopleDeaths: f.peopleDeaths, sicknessDeaths: f.sicknessDeaths,
      subsistenceDeaths: f.subsistenceDeaths, won: f.won,
      anchorCommit: r.anchorCommit || null, policySha: r.policySha || null };
  });
  const fragile = perSeed.filter(x => x.fragile).map(x => x.seed);
  return { screened: seeds.length, fragileCount: fragile.length,
    fragile, selected: fragile.slice(0, 16),
    validityBad: validity(rows, 'screen', seeds), perSeed };
}
function selftest() {
  let n = 0, fail = 0;
  const t = (name, cond) => { n++; if (!cond) { fail++; console.log('FAIL ' + name); } };
  const samples = { pantry: [[20, 9600], [30, 9600], [50, 9600], [80, 9600]],
    pop: [[20, 12], [30, 12], [50, 12], [80, 12]] }; // 800/cap
  const sickStats = seed => ({ floorPicks: 5, foragePicks: 5, trapPicks: 0,
    desperatePicks: 2, sustainedPicks: 5,
    pickDays: { [30 + seed]: 2, [40 + seed]: 2, [50 + seed]: 1 },
    sickExemptions: 2, sickSelfExemptions: 1, carePicks: 1, sickFloorPicks: 3,
    sickDays: { [30 + seed]: 2, [40 + seed]: 1 } });
  const mk = (seed, leg, opts) => Object.assign({
    seed, arm: 'sickconfirm-b', policy: 'competent', mode: leg, leg,
    censusEnv: '1', rolefitEnv: null, rolevacancyEnv: null,
    fragilefloorEnv: leg === 'after' ? '3' : '2', substrateEnv: {},
    instrumentErrors: [], days: 90, gameDays: 91, won: true, villageLost: false,
    endReason: 'over-other', scaleRank: 'national', maxWave: 4, standing: 300,
    endPantryKcal: 20000,
    deaths: leg === 'before'
      ? [{ kind: 'villager', cause: 'sickness', day: 40 }] : [],
    allFights: [], secondlinkDaily: [], secondlinkEvents: [],
    sitSummary: { sitverbSat: 1, sitverbSeatKind: 'lesser' },
    samples, objectiveDaily: [{ day: 20, kinds: { FORAGE: 2, TRAPS: 1 } }],
    fragileFloorStats: leg === 'after' ? sickStats(seed)
      : { floorPicks: 6, sustainedPicks: 6, pickDays: { 30: 6 } },
  }, opts || {});
  const seeds = Array.from({ length: 16 }, (_, i) => i + 1);
  const b = seeds.map(s => mk(s, 'before'));
  const a = seeds.map(s => mk(s, 'after'));
  const ok = analyze(b, a, seeds);
  t('GO synthetic n=16 (sickness 0<16, guard engaged)', ok.verdict === 'GO');
  t('mechanism counts', ok.mechanism.exemptions === 48 && ok.mechanism.carePicks === 16 &&
    ok.mechanism.sickSeedDays === 32 && ok.mechanism.seedsWithExemption === 16);
  t('hole census empty when guard engages everywhere', ok.zeroExemptionHole.length === 0);
  t('sickness causes incl bad belly', seedFeat(mk(1, 'before',
    { deaths: [{ kind: 'villager', cause: 'bad belly', day: 1 },
               { kind: 'villager', cause: 'sickness', day: 2 },
               { kind: 'villager', cause: 'starvation', day: 3 }] })).sicknessDeaths === 2);
  // guard never engaged -> substrate-insufficient
  const aNoGuard = seeds.map(s => mk(s, 'after',
    { fragileFloorStats: { floorPicks: 5, sustainedPicks: 5, pickDays: { 30: 5 } } }));
  t('substrate-insufficient class', analyze(b, aNoGuard, seeds).class === 'NO-GO SUBSTRATE-INSUFFICIENT');
  // sickness not strictly down -> primary fail (concept-dead)
  const aSick = seeds.map(s => mk(s, 'after',
    { deaths: [{ kind: 'villager', cause: 'sickness', day: 40 }] }));
  const sickRes = analyze(b, aSick, seeds);
  t('primary sickness strict fail', sickRes.bars.primary === false && sickRes.class === 'NO-GO CONCEPT-DEAD');
  // treatment lost more -> primary fail
  const aLost = seeds.map(s => mk(s, 'after',
    s === 1 ? { villageLost: true, won: false, endReason: 'village-lost' } : {}));
  t('primary lost fail', analyze(b, aLost, seeds).bars.primary === false);
  // national down -> primary fail
  const aNat = seeds.map(s => mk(s, 'after', s === 1 ? { scaleRank: 'regional' } : {}));
  t('primary national fail', analyze(b, aNat, seeds).bars.primary === false);
  // subsistence +3 -> guardrail fail; +2 passes that clause
  const aStarve3 = seeds.map(s => mk(s, 'after',
    s === 1 ? { deaths: Array(3).fill({ kind: 'villager', cause: 'starvation', day: 60 }) } : {}));
  t('guardrail subsistence +3 fail', analyze(b, aStarve3, seeds).bars.guardrails === false);
  const aStarve2 = seeds.map(s => mk(s, 'after',
    s === 1 ? { deaths: Array(2).fill({ kind: 'villager', cause: 'starvation', day: 60 }) } : {}));
  t('guardrail subsistence +2 ok', analyze(b, aStarve2, seeds).bars.guardrails === true);
  // people surge -> people-trade bar fail (tightened: max(x1.05,+5))
  const aPeople = seeds.map(s => mk(s, 'after',
    s === 1 ? { deaths: Array(30).fill({ kind: 'villager', cause: 'the wild', day: 50 }) } : {}));
  const peopleRes = analyze(b, aPeople, seeds);
  t('people-trade fail', peopleRes.bars.peopleTrade === false && peopleRes.class === 'NO-GO GUARDRAIL');
  // zero-exemption hole: one seed sick-present, no exemptions (245171 pattern)
  const aHole = seeds.map(s => mk(s, 'after', s === 1
    ? { fragileFloorStats: { floorPicks: 5, sustainedPicks: 5, pickDays: { 30: 5 },
        sickDays: { 30: 3, 31: 2 } } } : {}));
  const holeRes = analyze(b, aHole, seeds);
  t('hole census sick-present', holeRes.zeroExemptionHoleSickPresent === 1 &&
    holeRes.zeroExemptionHole[0].seed === 1 && holeRes.zeroExemptionHole[0].sickSeedDays === 2);
  // screen selection: pc20-50<1000 fragile, first 16 pool order
  const rich = { pantry: [[20, 36000], [50, 36000]], pop: [[20, 12], [50, 12]] }; // 3000/cap
  const screenRows = seeds.concat([17, 18]).map(sd => mk(sd, 'screen',
    { fragilefloorEnv: null, samples: sd % 2 ? samples : rich }));
  const scr = screenAnalyze(screenRows, screenRows.map(r => r.seed));
  t('screen fragile selection pool order', scr.fragileCount === 9 &&
    scr.selected.join(',') === '1,3,5,7,9,11,13,15,17');
  t('screen validity clean', scr.validityBad.length === 0);
  // validity: wrong env labels refused both legs
  const aBad = seeds.map(s => mk(s, 'after', s === 1 ? { fragilefloorEnv: '2' } : {}));
  t('validity treatment env fail', analyze(b, aBad, seeds).bars.validity === false);
  const bBad = seeds.map(s => mk(s, 'before', s === 1 ? { fragilefloorEnv: null } : {}));
  t('validity control env fail', analyze(bBad, a, seeds).bars.validity === false);
  // objective-days down is census, NOT a bar
  const aNoForage = seeds.map(s => mk(s, 'after', { objectiveDaily: [] }));
  t('objective-days census not bar', analyze(b, aNoForage, seeds).verdict === 'GO');
  console.log('selftest ' + (n - fail) + '/' + n);
  return fail === 0;
}
if (require.main === module) {
  const argv = process.argv.slice(2);
  const val = (k, dflt) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : dflt; };
  if (argv.includes('--selftest')) process.exit(selftest() ? 0 : 1);
  const seeds = val('--seeds', '').split(',').map(x => parseInt(x, 10)).filter(Number.isFinite);
  if (!seeds.length) { console.error('STOP: --seeds required'); process.exit(2); }
  if (argv.includes('--screen')) {
    const rows = loadLeg(val('--screen', 'evidence/2026-12-12/perseed-sickconfirm-b-screen').split(':'), seeds);
    const scr = screenAnalyze(rows, seeds);
    const outS = val('--out', null);
    if (outS) fs.writeFileSync(path.join(REPO, outS), JSON.stringify(scr, null, 2) + '\n');
    console.log(JSON.stringify({ screened: scr.screened, fragileCount: scr.fragileCount,
      fragile: scr.fragile, selected: scr.selected, validityBad: scr.validityBad }, null, 2));
    process.exit(scr.validityBad.length ? 1 : 0);
  }
  const before = loadLeg(val('--before', 'evidence/2026-12-12/perseed-sickconfirm-b-before').split(':'), seeds);
  const after = loadLeg(val('--after', 'evidence/2026-12-12/perseed-sickconfirm-b-after').split(':'), seeds);
  const res = analyze(before, after, seeds);
  const out = val('--out', null);
  if (out) fs.writeFileSync(path.join(REPO, out), JSON.stringify(res, null, 2) + '\n');
  console.log(JSON.stringify({ verdict: res.verdict, class: res.class, bars: res.bars,
    floorPicks: res.floorPicks, pickDayDist: res.pickDayDist, mechanism: res.mechanism,
    paired: res.paired, forageTrapDays: res.forageTrapDays,
    wall: res.wall, filler: res.filler, zeroExemptionHole: res.zeroExemptionHole,
    validityBad: res.validityBad }, null, 2));
}
module.exports = { analyze, screenAnalyze, classifyTable, wall, pantryCapMedian, seedFeat, selftest };
