// test-charterready-b.js — proof for the charter-ready census
// analyzer (arm sim-charterready-b). Taxonomy order, actionable
// arithmetic, and the corpus gate on real files. No sims.
'use strict';
const assert = require('assert');
const path = require('path');
const A = require(path.join(__dirname, 'analyze-charterready-b'));
let n = 0;
const ok = (name, f) => { f(); n++; console.log('ok ' + n + ' - ' + name); };

const repo = path.join(__dirname, '..');
const corpora = A.CORPORA.map(spec => A.loadCorpus(repo, spec));
const primary = corpora[0];

ok('primary corpus complete, residual 0, flags exact', () => {
  for (const leg of ['control', 'treatment']) {
    const L = primary.legs[leg];
    assert.strictEqual(L.n, 16);
    assert.strictEqual(L.residual, 0);
    assert.strictEqual(L.flagsOk, true);
    assert.strictEqual(L.errors, 0);
    assert.strictEqual(L.fileMismatch, 0);
    const total = Object.values(L.classCounts)
      .reduce((s, x) => s + x, 0);
    assert.strictEqual(total, 16);
  }
});
ok('recount matches opinionwarm pooled totals (raw rows)', () => {
  assert.deepStrictEqual(
    [primary.legs.control.rawSeasonedDays,
     primary.legs.treatment.rawSeasonedDays], [58, 215]);
  assert.deepStrictEqual(
    [primary.legs.control.rawCharterReadyDays,
     primary.legs.treatment.rawCharterReadyDays], [0, 0]);
  assert.deepStrictEqual(
    [primary.legs.control.rawEligibleDays,
     primary.legs.treatment.rawEligibleDays], [7, 2]);
  assert.deepStrictEqual(
    [primary.legs.control.bondsFormed,
     primary.legs.treatment.bondsFormed], [6, 5]);
  // Deduped census days differ by the duplicate census rows.
  assert.deepStrictEqual(
    [primary.legs.control.duplicateTradeRows,
     primary.legs.treatment.duplicateTradeRows], [16, 16]);
});
ok('no recount mismatches inside daily rows', () => {
  for (const c of corpora) for (const leg of ['control', 'treatment']) {
    const L = c.legs[leg];
    assert.strictEqual(L.readyMismatch, 0, c.name + leg);
    assert.strictEqual(L.seasonedMismatch, 0, c.name + leg);
    assert.strictEqual(L.bondsMismatch, 0, c.name + leg);
    assert.strictEqual(L.residual, 0, c.name + leg);
  }
});
ok('actionable bar: candidate-opinion-short 13/16 treatment', () => {
  const act = A.actionable(primary.legs.treatment.rows);
  assert.strictEqual(act.counts['candidate-opinion-short'], 13);
  assert.strictEqual(act.denomSeasoned2, 0);
  assert.strictEqual(
    act.byClass['candidate-opinion-short'].actionable, true);
  assert.strictEqual(act.anyActionable, true);
});
ok('seasoning never binds an early treatment bond', () => {
  assert.deepStrictEqual(
    primary.legs.treatment.derived.bondSeasoningLags, [30, 30, 30, 30]);
  assert.strictEqual(primary.legs.treatment.seedsMaxSeasoned2, 0);
  assert.strictEqual(primary.legs.treatment.seedsMaxBonds3, 0);
});
ok('warm fires: 7 treatment, all pre-gate, 5 lead-absorbed', () => {
  const d = primary.legs.treatment.derived;
  assert.strictEqual(d.warmSeeds, 7);
  assert.strictEqual(d.warmBeforeGate, 7);
  assert.strictEqual(d.warmLeadAbsorbed, 5);
  assert.strictEqual(d.warmTradeBonded, 2);
});
ok('secondary corpora classified, chartercourt unobserved', () => {
  const cc = corpora[1], cw = corpora[2];
  for (const leg of ['control', 'treatment']) {
    assert.strictEqual(cc.legs[leg].n, 8);
    assert.strictEqual(
      cc.legs[leg].subcauses['no-candidate/candidate-unobserved'], 8);
    assert.strictEqual(cw.legs[leg].n, 8);
    assert.strictEqual(cw.legs[leg].flagsOk, true);
  }
});
ok('wall quoted from corpus (treatment)', () => {
  const w = primary.legs.treatment.wall;
  assert.strictEqual(w.national, 13);
  assert.strictEqual(w.sat, 16);
  assert.strictEqual(w.fullEver, 2);
  assert.strictEqual(w.wins, 16);
  assert.strictEqual(w.lost, 0);
  assert.strictEqual(w.personDeaths, 97);
});
console.log('test-charterready-b ' + n + '/' + n + ' PASS');
