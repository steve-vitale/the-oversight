// analyze-fragilefloor-b.js — arm sim-fragilefloor-b analyzer
// (prereg evidence/2026-12-12/sim-fragilefloor-b-prereg.md).
// Clone-adapted from analyze-organicpool2-b.js: classifyTable,
// wall, and filler definitions carried verbatim in substance;
// staffing bars replaced by the frozen fragile-floor bars.
// Fragile seeds are defined from the CONTROL leg only
// (pantry kcal/capita median d20-50 < 1000, collapsetail
// definition) and frozen before treatment comparison.
// Usage: node scripts/analyze-fragilefloor-b.js \
//   --before <dir>[:<dir2>] --after <dir>[:<dir2>] \
//   --seeds 241101,...,241108 [--pooled]
//   node scripts/analyze-fragilefloor-b.js --selftest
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
      const fp = path.join(REPO, d, 'fragilefloor-b-s' + seed + '-field.json');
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
    endPantryKcal: r.endPantryKcal,
  };
}
function validity(rows, leg, seeds) {
  const bad = [];
  rows.forEach((r, i) => {
    const chk = (cond, what) => { if (!cond) bad.push(leg + ' seed ' + seeds[i] + ' ' + what); };
    chk(r.arm === 'fragilefloor-b', 'arm');
    chk(r.policy === 'risk-aware', 'policy');
    chk((r.instrumentErrors || []).length === 0, 'instrumentErrors ' + JSON.stringify(r.instrumentErrors));
    chk(r.censusEnv === '1', 'censusEnv');
    chk(r.rolefitEnv == null && r.rolevacancyEnv == null, 'staffing defaults unset');
    if (leg === 'before') chk(r.fragilefloorEnv == null, 'fragilefloorEnv unset');
    if (leg === 'after') chk(r.fragilefloorEnv === '1', 'fragilefloorEnv=1');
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
  const bars = {};
  bars.substrate = fragileSeeds.length >= (pooled ? 2 : 1) && floorPicks >= (pooled ? 40 : 20);
  bars.primary = fragA.filter(f => f.lost).length <= fragB.filter(f => f.lost).length &&
    sum(fragA, 'subsistenceDeaths') <= sum(fragB, 'subsistenceDeaths') &&
    ((trajB != null && trajA != null && trajA >= trajB * 1.10) ||
     sum(fragA, 'peopleDeaths') < sum(fragB, 'peopleDeaths'));
  bars.mechanism = sum(fa, 'forageTrapDays') >= sum(fb, 'forageTrapDays');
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
    fragileSeeds, floorPicks,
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
  const mk = (seed, leg, opts) => Object.assign({
    seed, arm: 'fragilefloor-b', policy: 'risk-aware', mode: leg, leg,
    censusEnv: '1', rolefitEnv: null, rolevacancyEnv: null,
    fragilefloorEnv: leg === 'after' ? '1' : null, substrateEnv: {},
    instrumentErrors: [], days: 90, gameDays: 91, won: true, villageLost: false,
    endReason: 'over-other', scaleRank: 'national', maxWave: 4, standing: 300,
    endPantryKcal: 20000, deaths: [], allFights: [], secondlinkDaily: [],
    secondlinkEvents: [], sitSummary: { sitverbSat: 1, sitverbSeatKind: 'lesser' },
    samples: { pantry: [[20, 24000], [30, 24000], [50, 24000], [80, 24000]],
               pop: [[20, 12], [30, 12], [50, 12], [80, 12]] },
    objectiveDaily: [{ day: 20, kinds: { FORAGE: 2, TRAPS: 1 } }],
    fragileFloorStats: leg === 'after' ? { floorPicks: 30, foragePicks: 28, trapPicks: 2, desperatePicks: 5 } : null,
  }, opts || {});
  const seeds = [1, 2];
  // seed1 fragile in control (800/cap), treatment trajectory +50%
  const fragileSamples = { pantry: [[20, 9600], [30, 9600], [50, 9600], [80, 9600]],
    pop: [[20, 12], [30, 12], [50, 12], [80, 12]] };
  const betterSamples = { pantry: [[20, 9600], [30, 14400], [50, 14400], [80, 14400]],
    pop: [[20, 12], [30, 12], [50, 12], [80, 12]] };
  const b = [mk(1, 'before', { samples: fragileSamples }), mk(2, 'before')];
  const a = [mk(1, 'after', { samples: betterSamples }), mk(2, 'after')];
  const ok = analyze(b, a, seeds, false);
  t('fragile defined from control', ok.fragileSeeds.join() === '1');
  t('GO synthetic', ok.verdict === 'GO');
  // no fragile seed -> substrate insufficient
  const b2 = [mk(1, 'before'), mk(2, 'before')];
  t('substrate-insufficient class', analyze(b2, a, seeds, false).class === 'NO-GO SUBSTRATE-INSUFFICIENT');
  // floor picks too few -> substrate
  const aLow = [mk(1, 'after', { samples: betterSamples, fragileFloorStats: { floorPicks: 3 } }),
                mk(2, 'after', { fragileFloorStats: { floorPicks: 3 } })];
  t('floorPicks substrate bar', analyze(b, aLow, seeds, false).bars.substrate === false);
  // treatment fragile lost -> primary fail
  const aLost = [mk(1, 'after', { samples: betterSamples, villageLost: true, won: false, endReason: 'village-lost' }), mk(2, 'after')];
  t('primary lost fail', analyze(b, aLost, seeds, false).bars.primary === false);
  // subsistence worse -> primary fail even with trajectory
  const aStarve = [mk(1, 'after', { samples: betterSamples,
    deaths: [{ kind: 'villager', cause: 'starvation', day: 60 }] }), mk(2, 'after')];
  t('primary subsistence fail', analyze(b, aStarve, seeds, false).bars.primary === false);
  // people-deaths path rescues flat trajectory
  const bDeaths = [mk(1, 'before', { samples: fragileSamples,
      deaths: [{ kind: 'villager', cause: 'sickness', day: 40 }, { kind: 'villager', cause: 'sickness', day: 41 }] }),
    mk(2, 'before')];
  const aFlat = [mk(1, 'after', { samples: fragileSamples }), mk(2, 'after')];
  t('primary people path', analyze(bDeaths, aFlat, seeds, false).bars.primary === true);
  // mechanism: fewer forage days
  const aNoForage = [mk(1, 'after', { samples: betterSamples, objectiveDaily: [] }),
                     mk(2, 'after', { objectiveDaily: [] })];
  t('mechanism fail', analyze(b, aNoForage, seeds, false).bars.mechanism === false);
  // guardrail: people surge
  const aPeople = [mk(1, 'after', { samples: betterSamples,
      deaths: Array(20).fill({ kind: 'villager', cause: 'the wild', day: 50 }) }), mk(2, 'after')];
  t('guardrail people fail', analyze(b, aPeople, seeds, false).bars.guardrails === false);
  // validity: wrong env label
  const aBad = [mk(1, 'after', { samples: betterSamples, fragilefloorEnv: null }), mk(2, 'after')];
  t('validity env fail', analyze(b, aBad, seeds, false).bars.validity === false);
  // pooled substrate needs 2 fragile
  t('pooled substrate 2', analyze(b, a, seeds, true).bars.substrate === false);
  console.log('selftest ' + (n - fail) + '/' + n);
  return fail === 0;
}
if (require.main === module) {
  const argv = process.argv.slice(2);
  const val = (k, dflt) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : dflt; };
  if (argv.includes('--selftest')) process.exit(selftest() ? 0 : 1);
  const seeds = val('--seeds', '').split(',').map(x => parseInt(x, 10)).filter(Number.isFinite);
  if (!seeds.length) { console.error('STOP: --seeds required'); process.exit(2); }
  const before = loadLeg(val('--before', 'evidence/2026-12-12/perseed-fragilefloor-b-before').split(':'), seeds);
  const after = loadLeg(val('--after', 'evidence/2026-12-12/perseed-fragilefloor-b-after').split(':'), seeds);
  const res = analyze(before, after, seeds, argv.includes('--pooled'));
  const out = val('--out', null);
  if (out) fs.writeFileSync(path.join(REPO, out), JSON.stringify(res, null, 2) + '\n');
  console.log(JSON.stringify({ verdict: res.verdict, class: res.class, bars: res.bars,
    fragileSeeds: res.fragileSeeds, floorPicks: res.floorPicks, fragile: res.fragile,
    forageTrapDays: res.forageTrapDays, wall: res.wall, filler: res.filler,
    validityBad: res.validityBad }, null, 2));
}
module.exports = { analyze, classifyTable, wall, pantryCapMedian, seedFeat, selftest };
