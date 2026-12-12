'use strict';
// sim-collapsetail-b analyzer: classify why 235103/235104 treatment
// villages were lost, per frozen prereg taxonomy
// (evidence/2026-12-12/sim-collapsetail-b-prereg.md). Existing
// corpora only; no game code touched. --selftest runs synthetic
// fixtures proving the classifier discriminates each class.
const fs = require('fs');
const path = require('path');

const MEDICAL_OCC_RE = /nurse|medic|doctor|midwife|veterinarian|paramedic|pharmacist|dentist|physical therapy/;
// Frozen cause families (prereg §3). Everything else = other, verbatim.
function causeFamily(cause) {
  const c = String(cause || '');
  if (c === 'starvation' || c === 'thirst') return 'subsistence';
  if (/sickness|disease|fever|wound_fever|wound-fever/.test(c)) return 'sickness';
  if (['monster', 'the wild', 'the arena', 'combat', 'Gavel', 'a stranger'].includes(c)) return 'combat';
  return 'other';
}
const median = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const quantile = (a, q) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y);
  return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };
const round = (x, n = 3) => x == null ? null : +x.toFixed(n);

function legFeatures(r) {
  const people = (r.deaths || []).filter(d => d.kind === 'villager' || d.kind === 'person');
  const fam = { subsistence: 0, sickness: 0, combat: 0, other: 0 };
  const causes = {};
  for (const d of people) { fam[causeFamily(d.cause)]++; causes[d.cause] = (causes[d.cause] || 0) + 1; }
  const days = people.map(d => d.day).sort((a, b) => a - b);
  let max14 = 0;
  for (const d of days) max14 = Math.max(max14, days.filter(x => x >= d && x < d + 14).length);
  const byDay = {};
  for (const d of days) byDay[d] = (byDay[d] || 0) + 1;
  const maxDay = Math.max(0, ...Object.values(byDay));
  const pantry = new Map(r.samples.pantry), pop = new Map(r.samples.pop);
  const pc = [...pantry.keys()].sort((a, b) => a - b)
    .map(d => ({ day: d, v: pantry.get(d) / Math.max(pop.get(d) || 1, 1) }));
  const win = (a, b) => pc.filter(x => x.day >= a && x.day <= b).map(x => x.v);
  const endDay = r.days;
  const rp = (r.secondlinkEvents || []).filter(e => e.channel === 'convoTurn' &&
    String(e.choiceId || '').indexOf('party_rolepick:') === 0);
  const roles = {};
  for (const e of rp) { const role = e.choiceId.split(':')[1]; roles[role] = (roles[role] || 0) + 1; }
  const rpFinal30 = rp.filter(e => e.day > endDay - 30);
  const healerFinal30 = rpFinal30.filter(e => e.choiceId === 'party_rolepick:healer').length;
  const healerDays = rp.filter(e => e.choiceId === 'party_rolepick:healer').map(e => e.day);
  const medical = {};
  for (const e of rp) { const f = e.fit || {};
    if (MEDICAL_OCC_RE.test(String(f.occ || '')) || ((f.comp || {}).tend || 1) >= 1.3)
      medical[e.vid] = f.occ || '?'; }
  const deathDay = {};
  for (const d of people) deathDay[d.who] = d.day;
  const slope = pts => { if (pts.length < 2) return null;
    const mx = pts.reduce((a, p) => a + p.day, 0) / pts.length;
    const my = pts.reduce((a, p) => a + p.v, 0) / pts.length;
    const den = pts.reduce((a, p) => a + (p.day - mx) ** 2, 0);
    return den ? pts.reduce((a, p) => a + (p.day - mx) * (p.v - my), 0) / den : null; };
  return {
    seed: r.seed, leg: r.leg, days: r.days, gameDays: r.gameDays,
    won: !!r.won, villageLost: !!r.villageLost, scaleRank: r.scaleRank,
    maxWave: r.maxWave, unlockedWave: r.unlockedWave, standing: r.standing,
    peopleDeaths: people.length, playerDeaths: people.filter(d => d.player).length,
    monsterDeaths: (r.deaths || []).filter(d => d.kind === 'monster').length,
    totalDeaths: (r.deaths || []).length,
    fam, causes,
    famShare: Object.fromEntries(Object.entries(fam).map(([k, v]) =>
      [k, people.length ? round(v / people.length) : 0])),
    deathDays: days, max14Share: people.length ? round(max14 / people.length) : 0,
    maxSingleDay: maxDay,
    firstPeopleDeathDay: days.length ? days[0] : null,
    peopleByD50: days.filter(d => d <= 50).length,
    popStart: pc.length ? pop.get(pc[0].day) : null,
    popPeak: Math.max(0, ...pop.values()),
    popFinal: pop.get(Math.max(...pop.keys())),
    pantryCapMedian20_50: round(median(win(20, 50)), 0),
    pantryCapMedianFinal21: round(median(win(endDay - 20, endDay)), 0),
    pantryCapMin: round(Math.min(...pc.map(x => x.v)), 0),
    pantryZeroDays: [...pantry.values()].filter(v => v === 0).length,
    pantryCapSlope20_end: round(slope(pc.filter(x => x.day >= 20)), 1),
    foragePerDay: round(((r.teleCounts || {}).forage || 0) / r.gameDays),
    eatPerDay: round(((r.teleCounts || {}).eat || 0) / r.gameDays),
    rolepicks: rp.length, roles,
    roleShare: Object.fromEntries(Object.entries(roles).map(([k, v]) =>
      [k, rp.length ? round(v / rp.length) : 0])),
    healerShareFinal30: rpFinal30.length ? round(healerFinal30 / rpFinal30.length) : null,
    lastHealerPickDay: healerDays.length ? Math.max(...healerDays) : null,
    medicalPersons: Object.keys(medical).length,
    medicalDeathDays: Object.keys(medical).map(v => deathDay[v] ?? null),
    fights: (r.allFights || []).length,
    fightOutcomes: (r.allFights || []).reduce((a, f) => (a[f.outcome] = (a[f.outcome] || 0) + 1, a), {}),
    spawns: (r.spawns || []).length,
    spawnsByWave: (r.spawns || []).reduce((a, s) => (a[s.wave] = (a[s.wave] || 0) + 1, a), {}),
    linkAccept: (r.secondlinkEvents || []).filter(e => e.choiceId === 'link:accept').length,
    maxActiveLinks: Math.max(0, ...(r.secondlinkDaily || []).map(x => x.activeLinks || 0)),
  };
}

// Frozen taxonomy (prereg §3). ctx: {paired, survivorMedians} for
// relative signals. Returns {primary, secondary[], signals{}}.
function classify(f, ctx) {
  if (!f.villageLost) return { primary: 'survivor', secondary: [], signals: {} };
  const sig = {};
  const declineSpan = f.deathDays.length > 1
    ? f.deathDays[f.deathDays.length - 1] - f.deathDays[0] : 0;
  sig.starvation = f.famShare.subsistence >= 0.30 &&
    ctx.survivorPantryFinal21 != null &&
    f.pantryCapMedianFinal21 < ctx.survivorPantryFinal21 && declineSpan >= 14;
  sig.monsterWipe = f.famShare.combat >= 0.50 &&
    (f.max14Share >= 0.40 || f.maxSingleDay >= 3);
  const healerCeased = f.lastHealerPickDay == null ||
    (f.days - f.lastHealerPickDay) >= 14;
  const medicalAllDeadEarly = f.medicalPersons > 0 &&
    f.medicalDeathDays.every(d => d != null) &&
    Math.max(...f.medicalDeathDays) < f.days - 7;
  sig.healerAbsence = f.famShare.sickness >= 0.30 &&
    ((ctx.treatmentHealerMedian != null && f.healerShareFinal30 != null &&
      f.healerShareFinal30 < ctx.treatmentHealerMedian) ||
     medicalAllDeadEarly || healerCeased || f.medicalPersons === 0);
  sig.roleDisplacement = false;
  if (ctx.paired && f.leg === 'after') {
    const forageGap = ctx.paired.foragePerDay > 0 &&
      f.foragePerDay <= ctx.paired.foragePerDay * 0.75;
    const slopeGap = ctx.paired.pantryCapSlope20_end != null &&
      f.pantryCapSlope20_end != null &&
      f.pantryCapSlope20_end < ctx.paired.pantryCapSlope20_end - 50;
    const carrierLow = (f.roleShare.carrier || 0) <
      (ctx.treatmentCarrierMedian ?? 0);
    sig.roleDisplacement = forageGap && slopeGap && carrierLow;
    sig.displacementParts = { forageGap, slopeGap, carrierLow };
  }
  const order = [['starvation-cascade', sig.starvation],
    ['monster-wipe', sig.monsterWipe],
    ['healer-absence', sig.healerAbsence],
    ['role-displacement-food-labor', sig.roleDisplacement]];
  const hit = order.filter(([, v]) => v).map(([k]) => k);
  if (!hit.length) return { primary: 'perturbation-noise-or-mixed', secondary: [], signals: sig };
  // Primary = class with largest cause-family share among hits.
  const shareOf = { 'starvation-cascade': f.famShare.subsistence,
    'monster-wipe': f.famShare.combat, 'healer-absence': f.famShare.sickness,
    'role-displacement-food-labor': f.famShare.subsistence };
  hit.sort((a, b) => shareOf[b] - shareOf[a]);
  return { primary: hit[0], secondary: hit.slice(1), signals: sig };
}

function loadCorpus(root) {
  const legs = {};
  for (const [leg, dir] of [['before', 'perseed-organicpool2-b-before'],
                            ['after', 'perseed-organicpool2-b-after']]) {
    legs[leg] = fs.readdirSync(path.join(root, dir)).filter(x => x.endsWith('.json'))
      .sort().map(x => JSON.parse(fs.readFileSync(path.join(root, dir, x), 'utf8')));
  }
  return legs;
}

function analyze(root) {
  const legs = loadCorpus(root);
  const feats = { before: legs.before.map(legFeatures), after: legs.after.map(legFeatures) };
  const survivors = [...feats.before, ...feats.after].filter(f => !f.villageLost);
  const treatSurv = feats.after.filter(f => !f.villageLost);
  const ctxBase = {
    survivorPantryFinal21: median(survivors.map(f => f.pantryCapMedianFinal21)),
    treatmentHealerMedian: median(treatSurv.map(f => f.roleShare.healer || 0)),
    treatmentCarrierMedian: median(treatSurv.map(f => f.roleShare.carrier || 0)),
  };
  const pairedOf = f => (f.leg === 'after' ? feats.before : feats.after)
    .find(x => x.seed === f.seed);
  for (const leg of ['before', 'after'])
    for (const f of feats[leg])
      f.classification = classify(f, { ...ctxBase, paired: pairedOf(f) });
  // Wall reconciliation vs pooled analysis
  const pooled = JSON.parse(fs.readFileSync(
    path.join(root, 'organicpool2-b-pooled-analysis.json'), 'utf8'));
  const wall = leg => {
    const fs2 = feats[leg];
    return {
      national: fs2.filter(f => f.scaleRank === 'national' ||
        f.scaleRank === 'global').length,
      wins: fs2.filter(f => f.won).length,
      lost: fs2.filter(f => f.villageLost).length,
      medianDays: median(fs2.map(f => f.days)),
      peopleDeaths: fs2.reduce((a, f) => a + f.peopleDeaths, 0),
      exposureDays: fs2.reduce((a, f) => a + f.gameDays, 0),
      totalDeaths: fs2.reduce((a, f) => a + f.totalDeaths, 0),
      monsterDeaths: fs2.reduce((a, f) => a + f.monsterDeaths, 0),
      playerDeaths: fs2.reduce((a, f) => a + f.playerDeaths, 0),
    };
  };
  const dist = (arr, key) => { const v = arr.map(f => f[key]).filter(x => x != null);
    return { median: round(median(v)), q1: round(quantile(v, 0.25)),
      q3: round(quantile(v, 0.75)), min: round(Math.min(...v)), max: round(Math.max(...v)) }; };
  return {
    ctxBase, feats,
    wall: { before: wall('before'), after: wall('after') },
    pooledWall: { before: pooled.wallBefore, after: pooled.wallAfter },
    pooledResidual: pooled.residual,
    distributions: {
      treatmentSurvivors: {
        pantryCapMedian20_50: dist(treatSurv, 'pantryCapMedian20_50'),
        foragePerDay: dist(treatSurv, 'foragePerDay'),
        healerShare: dist(treatSurv.map(f => ({ v: f.roleShare.healer || 0 })), 'v'),
        carrierShare: dist(treatSurv.map(f => ({ v: f.roleShare.carrier || 0 })), 'v'),
        rolepicks: dist(treatSurv, 'rolepicks'),
        peopleDeaths: dist(treatSurv, 'peopleDeaths'),
      },
      controlAll: {
        pantryCapMedian20_50: dist(feats.before, 'pantryCapMedian20_50'),
        peopleDeaths: dist(feats.before, 'peopleDeaths'),
      },
    },
  };
}

function selftest() {
  let pass = 0, fail = 0;
  const check = (name, cond) => { if (cond) pass++; else { fail++; console.log('FAIL', name); } };
  const base = { villageLost: true, leg: 'after', days: 80,
    famShare: { subsistence: 0, sickness: 0, combat: 0, other: 0 },
    deathDays: [40, 60, 79], max14Share: 0.2, maxSingleDay: 1,
    pantryCapMedianFinal21: 100, healerShareFinal30: 0.3,
    lastHealerPickDay: 75, medicalPersons: 1, medicalDeathDays: [null],
    foragePerDay: 0.5, pantryCapSlope20_end: -10, roleShare: { carrier: 0.2 } };
  const ctx = { survivorPantryFinal21: 2000, treatmentHealerMedian: 0.25,
    treatmentCarrierMedian: 0.15,
    paired: { foragePerDay: 0.5, pantryCapSlope20_end: -10 } };
  check('survivor', classify({ ...base, villageLost: false }, ctx).primary === 'survivor');
  check('starvation', classify({ ...base,
    famShare: { ...base.famShare, subsistence: 0.54 } }, ctx).primary === 'starvation-cascade');
  check('monster-wipe', classify({ ...base, maxSingleDay: 4, max14Share: 0.5,
    famShare: { ...base.famShare, combat: 0.92 } }, ctx).primary === 'monster-wipe');
  check('healer-absence', classify({ ...base, healerShareFinal30: 0,
    lastHealerPickDay: 41, medicalPersons: 0, medicalDeathDays: [],
    famShare: { ...base.famShare, sickness: 0.4 } }, ctx).primary === 'healer-absence');
  check('role-displacement', classify({ ...base, foragePerDay: 0.3,
    pantryCapSlope20_end: -120, roleShare: { carrier: 0.02 },
    famShare: { ...base.famShare, subsistence: 0.2 } }, ctx)
    .primary === 'role-displacement-food-labor');
  check('noise/mixed when no signal', classify({ ...base,
    pantryCapMedianFinal21: 5000,
    famShare: { subsistence: 0.1, sickness: 0.1, combat: 0.1, other: 0.7 } }, ctx)
    .primary === 'perturbation-noise-or-mixed');
  check('starvation needs pantry signal', classify({ ...base,
    pantryCapMedianFinal21: 5000,
    famShare: { ...base.famShare, subsistence: 0.54 } }, ctx)
    .primary !== 'starvation-cascade');
  check('monster needs concentration', classify({ ...base,
    famShare: { ...base.famShare, combat: 0.6 } }, ctx).primary !== 'monster-wipe');
  check('cause families frozen', causeFamily('starvation') === 'subsistence' &&
    causeFamily('the wild') === 'combat' && causeFamily('sickness') === 'sickness' &&
    causeFamily('dehydration') === 'other' &&
    causeFamily("a wound that wouldn't close") === 'other');
  console.log(`selftest ${pass}/${pass + fail}`);
  return fail === 0;
}

if (require.main === module) {
  if (process.argv.includes('--selftest')) process.exit(selftest() ? 0 : 1);
  const root = path.join(__dirname, '..', 'evidence', '2026-12-12');
  const out = analyze(root);
  const slim = f => ({ ...f, deathDays: undefined });
  console.log(JSON.stringify({ ctxBase: out.ctxBase, wall: out.wall,
    pooledResidual: out.pooledResidual, distributions: out.distributions,
    losses: out.feats.after.filter(f => f.villageLost).map(slim),
    pairedControls: out.feats.before.filter(f => [235103, 235104].includes(f.seed)).map(slim),
    classifications: [...out.feats.before, ...out.feats.after]
      .map(f => `${f.leg} ${f.seed} ${f.classification.primary}`),
  }, null, 1));
}
module.exports = { legFeatures, classify, causeFamily, analyze, selftest };
