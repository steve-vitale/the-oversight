'use strict';
// sim-collapsetail-b proof: analyzer selftest (synthetic fixtures,
// every taxonomy class) + corpus reconciliation to pooled analysis
// (residual 0) + classification of the two losses. No src/js touched.
const path = require('path');
const A = require('./collapsetail-analyze-b.js');
let pass = 0, fail = 0;
const check = (name, cond) => { if (cond) pass++; else { fail++; console.log('FAIL', name); } };

check('analyzer selftest', A.selftest());
const root = path.join(__dirname, '..', 'evidence', '2026-12-12');
const out = A.analyze(root);
check('pooled residual 0', out.pooledResidual === 0);
for (const [leg, pooled] of [['before', out.pooledWall.before], ['after', out.pooledWall.after]]) {
  const w = out.wall[leg];
  check(leg + ' national reconciles', w.national === pooled.national);
  check(leg + ' wins reconciles', w.wins === pooled.wins);
  check(leg + ' lost reconciles', w.lost === pooled.lost);
  check(leg + ' median reconciles', w.medianDays === pooled.medianSurvival);
  check(leg + ' people reconciles', w.peopleDeaths === pooled.peopleDeaths);
  check(leg + ' total reconciles', w.totalDeaths === pooled.deaths);
  check(leg + ' monster reconciles', w.monsterDeaths === pooled.monsterDeaths);
  check(leg + ' player reconciles', w.playerDeaths === pooled.playerDeaths);
}
const all = [...out.feats.before, ...out.feats.after];
check('32 legs', all.length === 32);
check('30 survivors classified survivor',
  all.filter(f => f.classification.primary === 'survivor').length === 30);
const l103 = out.feats.after.find(f => f.seed === 235103);
const l104 = out.feats.after.find(f => f.seed === 235104);
check('235103 starvation-cascade primary',
  l103.classification.primary === 'starvation-cascade');
check('235103 healer-absence secondary',
  l103.classification.secondary.includes('healer-absence'));
check('235104 monster-wipe primary',
  l104.classification.primary === 'monster-wipe');
check('neither loss role-displacement',
  !l103.classification.signals.roleDisplacement &&
  !l104.classification.signals.roleDisplacement);
check('composite 29v33', out.pooledWall.after.composite === 29 &&
  out.pooledWall.before.composite === 33);
console.log(`test-collapsetail-b ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
