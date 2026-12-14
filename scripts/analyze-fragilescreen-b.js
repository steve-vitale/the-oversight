// analyze-fragilescreen-b.js — arm sim-fragilescreen-b analyzer
// (prereg evidence/2026-12-12/sim-fragilescreen-b-prereg.md).
// Clone-adapted from analyze-fragilescreen-b.js: classifyTable,
// wall, filler, pantryCapMedian definitions carried verbatim;
// bars are the frozen fragilescreen bars (selected seeds only,
// mechanism = floorPicks + pick-day distribution, objective-days
// census only). Screen mode selects fragile seeds from the
// CONTROL leg only (pc20-50 median < 1000, unchanged definition).
// Usage: node scripts/analyze-fragilescreen-b.js --screen <dir>
//   --seeds 245101,...,245228 [--out <json>]
//   node scripts/analyze-fragilescreen-b.js --before <dir>
//   --after <dir> --seeds <selected csv> [--pooled] [--out <json>]
//   node scripts/analyze-fragilescreen-b.js --selftest
'use strict';
const fs = require('fs');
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
      const fp = path.join(REPO, d, 'fragilescreen-b-s' + seed + '-field.json');
      if (fs.existsSync(fp)) return JSON.parse(fs.readFileSync(fp, 'utf8'));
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
    causes, forageTrapDays,
    floorPicks: r.fragileFloorStats ? (r.fragileFloorStats.floorPicks || 0) : 0,
    floorForage: r.fragileFloorStats ? (r.fragileFloorStats.foragePicks || 0) : 0,
    floorTraps: r.fragileFloorStats ? (r.fragileFloorStats.trapPicks || 0) : 0,
    floorDesperate: r.fragileFloorStats ? (r.fragileFloorStats.desperatePicks || 0) : 0,
    floorSustained: r.fragileFloorStats ? (r.fragileFloorStats.sustainedPicks || 0) : 0,
    floorPickDays: r.fragileFloorStats && r.fragileFloorStats.pickDays
      ? Object.keys(r.fragileFloorStats.pickDays).map(Number).sort((x, y) => x - y) : [],
    endPantryKcal: r.endPantryKcal,
  };
}
function validity(rows, leg, seeds) {
  const bad = [];
  rows.forEach((r, i) => {
    const chk = (cond, what) => { if (!cond) bad.push(leg + ' seed ' + seeds[i] + ' ' + what); };
    chk(r.arm === 'fragilescreen-b', 'arm');
    chk(r.policy === 'risk-aware', 'policy');
    chk((r.instrumentErrors || []).length === 0, 'instrumentErrors ' + JSON.stringify(r.instrumentErrors));
    chk(r.censusEnv === '1', 'censusEnv');
    chk(r.rolefitEnv == null && r.rolevacancyEnv == null, 'staffing defaults unset');
    if (leg === 'before') chk(r.fragilefloorEnv == null, 'fragilefloorEnv unset');
    if (leg === 'after') chk(r.fragilefloorEnv === '2', 'fragilefloorEnv=2');
    const sub = r.substrateEnv || {};
    for (const k of Object.keys(sub)) chk(sub[k] == null, 'substrate ' + k);
  });
  return bad;
}
function analyze(before, after, seeds, pooled) {
  const fb = before.map(seedFeat), fa = after.map(seedFeat);
  const wb = wall(before), wa = wall(after);
  const fillB = fillerShare(before), fillA = fillerShare(after);
  const fragileSeeds = fb.filter(f => f.pantryCap20_50 != null && f.pantryCap20_50 < 1000).map(f => f.seed);
  const fset = new Set(fragileSeeds);
  const fragB = fb.filter(f => fset.has(f.seed)), fragA = fa.filter(f => fset.has(f.seed));
  const sum = (rows, k) => rows.reduce((a, r) => a + (r[k] || 0), 0);
  const trajB = median(fragB.map(f => f.pantryCap20_80));
  const trajA = median(fragA.map(f => f.pantryCap20_80));
  const floorPicks = sum(fa, 'floorPicks');
  const seedsWithFloor = fa.filter(f => f.floorPicks > 0).length;
  const allPickDays = fa.flatMap(f => f.floorPickDays);
  const distinctPickDays = new Set(allPickDays).size;
  const pickDayDist = {
    distinctDays: distinctPickDays, seedsWithFloor,
    min: allPickDays.length ? Math.min.apply(null, allPickDays) : null,
    median: median(allPickDays),
    max: allPickDays.length ? Math.max.apply(null, allPickDays) : null,
    shareLe80: null, // filled below from pickDays counts
  };
  let picksLe80 = 0;
  for (const r of after) {
    const pd = (r.fragileFloorStats && r.fragileFloorStats.pickDays) || {};
    for (const d of Object.keys(pd)) if (Number(d) <= 80) picksLe80 += pd[d];
  }
  pickDayDist.shareLe80 = floorPicks ? Math.round(1000 * picksLe80 / floorPicks) / 1000 : null;
  const bars = {};
  bars.substrate = fragileSeeds.length === seeds.length &&
    floorPicks >= (pooled ? 40 : 20) &&
    seedsWithFloor >= (pooled ? 8 : 4) &&
    distinctPickDays >= (pooled ? 8 : 5);
  bars.primary = fragA.filter(f => f.lost).length <= fragB.filter(f => f.lost).length &&
    sum(fragA, 'subsistenceDeaths') <= sum(fragB, 'subsistenceDeaths') &&
    ((trajB != null && trajA != null && trajA >= trajB * 1.10) ||
     sum(fragA, 'peopleDeaths') < sum(fragB, 'peopleDeaths'));
  // Mechanism = floorPicks + pick-day distribution (prereg);
  // forageTrapDays is census only, reported below, never a bar.
  bars.mechanism = floorPicks >= (pooled ? 40 : 20) &&
    seedsWithFloor >= (pooled ? 8 : 4) &&
    distinctPickDays >= (pooled ? 8 : 5);
  bars.guardrails =
    wa.peopleDeaths <= Math.max(wb.peopleDeaths * 1.10, wb.peopleDeaths + 5) &&
    wa.lost <= wb.lost + 1 &&
    wa.national >= wb.national - 1 && wa.wins >= wb.wins - 1 &&
    wa.tableSat >= wb.tableSat - 1 && wa.tableFull >= wb.tableFull - 1 &&
    wa.wave5Faced >= wb.wave5Faced - 1 &&
    wa.medianSurvival >= wb.medianSurvival - 5 &&
    (fillA.share == null || fillB.share == null || fillA.share <= fillB.share + 0.03);
  const badB = validity(before, 'before', seeds), badA = validity(after, 'after', seeds);
  bars.validity = badB.length === 0 && badA.length === 0;
  const go = bars.substrate && bars.primary && bars.mechanism && bars.guardrails && bars.validity;
  let cls = go ? 'GO' : !bars.substrate ? 'NO-GO SUBSTRATE-INSUFFICIENT'
    : !bars.mechanism ? 'NO-GO MECHANISM-WEAK'
    : !bars.primary ? 'NO-GO CONCEPT-DEAD'
    : !bars.guardrails ? 'NO-GO GUARDRAIL' : 'NO-GO VALIDITY';
  return {
    pooled: !!pooled, seeds, verdict: go ? 'GO' : 'NO-GO', class: cls, bars,
    fragileSeeds, floorPicks, pickDayDist,
    fragile: {
      control: { lost: fragB.filter(f => f.lost).length, people: sum(fragB, 'peopleDeaths'),
        subsistence: sum(fragB, 'subsistenceDeaths'), traj20_80: trajB },
      treatment: { lost: fragA.filter(f => f.lost).length, people: sum(fragA, 'peopleDeaths'),
        subsistence: sum(fragA, 'subsistenceDeaths'), traj20_80: trajA },
    },
    forageTrapDays: { control: sum(fb, 'forageTrapDays'), treatment: sum(fa, 'forageTrapDays') },
    wall: { control: wb, treatment: wa },
    filler: { control: fillB, treatment: fillA },
    validityBad: badB.concat(badA),
    perSeed: seeds.map((seed, i) => ({ seed, control: fb[i], treatment: fa[i] })),
  };
}
function selftest() {
  let n = 0, fail = 0;
  const t = (name, cond) => { n++; if (!cond) { fail++; console.log('FAIL ' + name); } };
  const fragileSamples = { pantry: [[20, 9600], [30, 9600], [50, 9600], [80, 9600]],
    pop: [[20, 12], [30, 12], [50, 12], [80, 12]] }; // 800/cap
  const betterSamples = { pantry: [[20, 9600], [30, 14400], [50, 14400], [80, 14400]],
    pop: [[20, 12], [30, 12], [50, 12], [80, 12]] }; // traj +50%
  const richSamples = { pantry: [[20, 24000], [30, 24000], [50, 24000], [80, 24000]],
    pop: [[20, 12], [30, 12], [50, 12], [80, 12]] };
  const mk = (seed, leg, opts) => Object.assign({
    seed, arm: 'fragilescreen-b', policy: 'risk-aware', mode: leg, leg,
    censusEnv: '1', rolefitEnv: null, rolevacancyEnv: null,
    fragilefloorEnv: leg === 'after' ? '2' : null, substrateEnv: {},
    instrumentErrors: [], days: 90, gameDays: 91, won: true, villageLost: false,
    endReason: 'over-other', scaleRank: 'national', maxWave: 4, standing: 300,
    endPantryKcal: 20000, deaths: [], allFights: [], secondlinkDaily: [],
    secondlinkEvents: [], sitSummary: { sitverbSat: 1, sitverbSeatKind: 'lesser' },
    samples: leg === 'after' ? betterSamples : fragileSamples,
    objectiveDaily: [{ day: 20, kinds: { FORAGE: 2, TRAPS: 1 } }],
    fragileFloorStats: leg === 'after'
      ? { floorPicks: 5, foragePicks: 5, trapPicks: 0, desperatePicks: 2,
          sustainedPicks: 5, pickDays: { [30 + seed]: 2, [40 + seed]: 2, [50 + seed]: 1 } } : null,
  }, opts || {});
  const seeds = [1, 2, 3, 4, 5, 6, 7, 8];
  const b = seeds.map(s => mk(s, 'before'));
  const a = seeds.map(s => mk(s, 'after'));
  const ok = analyze(b, a, seeds, false);
  t('all selected fragile from control', ok.fragileSeeds.length === 8);
  t('GO synthetic', ok.verdict === 'GO');
  t('pickDayDist distinct/seeds', ok.pickDayDist.distinctDays === 24 && ok.pickDayDist.seedsWithFloor === 8);
  // a non-fragile seed in the judged set -> substrate insufficient
  const bRich = seeds.map(s => mk(s, 'before', s === 8 ? { samples: richSamples } : {}));
  t('substrate-insufficient class', analyze(bRich, a, seeds, false).class === 'NO-GO SUBSTRATE-INSUFFICIENT');
  // floor picks too few -> substrate + mechanism fail
  const aLow = seeds.map(s => mk(s, 'after',
    { fragileFloorStats: { floorPicks: 1, sustainedPicks: 1, pickDays: { 30: 1 } } }));
  const low = analyze(b, aLow, seeds, false);
  t('floorPicks substrate bar', low.bars.substrate === false && low.bars.mechanism === false);
  // treatment fragile lost -> primary fail
  const aLost = seeds.map(s => mk(s, 'after',
    s === 1 ? { villageLost: true, won: false, endReason: 'village-lost' } : {}));
  t('primary lost fail', analyze(b, aLost, seeds, false).bars.primary === false);
  // subsistence worse -> primary fail even with trajectory
  const aStarve = seeds.map(s => mk(s, 'after',
    s === 1 ? { deaths: [{ kind: 'villager', cause: 'starvation', day: 60 }] } : {}));
  t('primary subsistence fail', analyze(b, aStarve, seeds, false).bars.primary === false);
  // people-deaths path rescues flat trajectory
  const bDeaths = seeds.map(s => mk(s, 'before',
    s === 1 ? { deaths: [{ kind: 'villager', cause: 'sickness', day: 40 },
                         { kind: 'villager', cause: 'sickness', day: 41 }] } : {}));
  const aFlat = seeds.map(s => mk(s, 'after', { samples: fragileSamples }));
  t('primary people path', analyze(bDeaths, aFlat, seeds, false).bars.primary === true);
  // objective-days down is census, NOT a mechanism fail (prereg)
  const aNoForage = seeds.map(s => mk(s, 'after', { objectiveDaily: [] }));
  t('objective-days census not bar', analyze(b, aNoForage, seeds, false).bars.mechanism === true);
  // guardrail: people surge
  const aPeople = seeds.map(s => mk(s, 'after',
    s === 1 ? { deaths: Array(20).fill({ kind: 'villager', cause: 'the wild', day: 50 }) } : {}));
  t('guardrail people fail', analyze(b, aPeople, seeds, false).bars.guardrails === false);
  // validity: wrong env label (=1 old mode refused as treatment)
  const aBad = seeds.map(s => mk(s, 'after', s === 1 ? { fragilefloorEnv: '1' } : {}));
  t('validity env fail', analyze(b, aBad, seeds, false).bars.validity === false);
  // pooled substrate: same 8-seed corpus passes pooled counts
  // (40 floorPicks, 8 seeds, 24 distinct days) — pooled bar is
  // about the 16-seed corpus, counts scale as frozen.
  t('pooled counts', analyze(b, a, seeds, true).bars.substrate === true);
  // screen selection: pc20-50 <1000 from control samples only
  const scr = screenRows([mk(1, 'before'), mk(2, 'before', { samples: richSamples })], [1, 2]);
  t('screen selects fragile only', scr.selected.join() === '1' && scr.rows[0].pantryCap20_50 === 800);
  console.log('selftest ' + (n - fail) + '/' + n);
  return fail === 0;
}
function screenRows(rows, seeds) {
  const feats = rows.map(seedFeat);
  const selected = feats.filter(f => f.pantryCap20_50 != null && f.pantryCap20_50 < 1000)
    .map(f => f.seed);
  return {
    screened: rows.length, seeds, selected,
    incidence: rows.length ? Math.round(1000 * selected.length / rows.length) / 1000 : null,
    wall: wall(rows), filler: fillerShare(rows),
    rows: feats,
  };
}
if (require.main === module) {
  const argv = process.argv.slice(2);
  const val = (k, dflt) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : dflt; };
  if (argv.includes('--selftest')) process.exit(selftest() ? 0 : 1);
  const seeds = val('--seeds', '').split(',').map(x => parseInt(x, 10)).filter(Number.isFinite);
  if (!seeds.length) { console.error('STOP: --seeds required'); process.exit(2); }
  if (argv.includes('--screen')) {
    const dir = val('--screen', 'evidence/2026-12-12/perseed-fragilescreen-b-screen');
    const present = [], missing = [];
    for (const s of seeds) {
      const fp = path.join(REPO, dir, 'fragilescreen-b-s' + s + '-field.json');
      if (fs.existsSync(fp)) present.push(JSON.parse(fs.readFileSync(fp, 'utf8')));
      else missing.push(s);
    }
    const res = screenRows(present, present.map(r => r.seed));
    res.missing = missing;
    res.validityBad = validity(present, 'before', present.map(r => r.seed));
    const outS = val('--out', null);
    if (outS) fs.writeFileSync(path.join(REPO, outS), JSON.stringify(res, null, 2) + '\n');
    console.log(JSON.stringify({ screened: res.screened, missing: missing.length,
      selected: res.selected, incidence: res.incidence, wall: res.wall,
      validityBad: res.validityBad,
      pc20_50: res.rows.map(r => [r.seed, r.pantryCap20_50]) }, null, 2));
    return;
  }
  const before = loadLeg(val('--before', 'evidence/2026-12-12/perseed-fragilescreen-b-screen').split(':'), seeds);
  const after = loadLeg(val('--after', 'evidence/2026-12-12/perseed-fragilescreen-b-after').split(':'), seeds);
  const res = analyze(before, after, seeds, argv.includes('--pooled'));
  const out = val('--out', null);
  if (out) fs.writeFileSync(path.join(REPO, out), JSON.stringify(res, null, 2) + '\n');
  console.log(JSON.stringify({ verdict: res.verdict, class: res.class, bars: res.bars,
    fragileSeeds: res.fragileSeeds, floorPicks: res.floorPicks, pickDayDist: res.pickDayDist, fragile: res.fragile,
    forageTrapDays: res.forageTrapDays, wall: res.wall, filler: res.filler,
    validityBad: res.validityBad }, null, 2));
}
module.exports = { analyze, classifyTable, wall, pantryCapMedian, seedFeat, screenRows, selftest };
