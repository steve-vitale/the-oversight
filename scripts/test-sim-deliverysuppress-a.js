// Proof for sim-deliverysuppress-a census classifier.
// Fixtures exercise classify()/fightSplit(); corpus invariants pin
// the committed-corpora read (16 treatment seeds, completeness).
'use strict';
const assert = require('assert');
const { fightSplit, classify, censusSeed, CORPORA } = require('./deliverysuppress-census-a.js');
let n = 0;
function check(name, fn) { fn(); n++; console.log('ok', name); }

check('fightSplit pre/post + wave split', () => {
  const f = [{ day: 5, wave: 1 }, { day: 9, wave: 4 }, { day: 20, wave: 4 }, { day: 30, wave: 2 }];
  const s = fightSplit(f, 10, 39);
  assert.strictEqual(s.preN, 2); assert.strictEqual(s.postN, 2);
  assert.strictEqual(s.preW4, 1); assert.strictEqual(s.postW4, 1);
  assert.strictEqual(s.prePer10, +(2 * 10 / 9).toFixed(2));
});

function seed(over) {
  return Object.assign({
    deliveryDay: 30, endDay: 90, nationalDay: null,
    deedAtDelivery: { w4: 0, crises: 1 }, deedEnd: { w4: 0, crises: 1 },
    wild: [{ day: 10, wave: 1 }, { day: 40, wave: 1 }],
    scholarFights: [],
  }, over || {});
}
const controlBusy = seed({
  wild: Array.from({ length: 30 }, (_, i) => ({ day: 31 + i, wave: 4 })),
  nationalDay: 60,
});

check('A1+A4: wild collapse + deed stall', () => {
  assert.strictEqual(classify(seed(), controlBusy).cls, 'A1+A4');
});
check('A1: wild collapse, deeds banked', () => {
  const t = seed({ deedAtDelivery: { w4: 4, crises: 3 }, deedEnd: { w4: 4, crises: 3 }, nationalDay: 50 });
  assert.strictEqual(classify(t, controlBusy).cls, 'A1');
});
check('no-suppression: pace kept', () => {
  const t = seed({
    wild: Array.from({ length: 30 }, (_, i) => ({ day: 31 + i, wave: 4 })),
    deedAtDelivery: { w4: 0, crises: 1 }, deedEnd: { w4: 3, crises: 3 }, nationalDay: 55,
  });
  assert.strictEqual(classify(t, controlBusy).cls, 'no-suppression-observed');
});
check('unclassified: no delivery', () => {
  assert.strictEqual(classify(seed({ deliveryDay: null }), controlBusy).cls, 'unclassified');
});
check('other: climb stall only', () => {
  const t = seed({
    wild: Array.from({ length: 30 }, (_, i) => ({ day: 31 + i, wave: 4 })),
    deedAtDelivery: { w4: 0, crises: 1 }, deedEnd: { w4: 3, crises: 3 }, nationalDay: null,
  });
  assert.strictEqual(classify(t, controlBusy).cls, 'other');
});

check('corpus: 16 treatment seeds all delivered feast_embassy, 0 unclassified', () => {
  let total = 0, aFamily = 0;
  for (const corpus of CORPORA) {
    for (const s of corpus.seeds) {
      const t = censusSeed(corpus, 'treatment', s);
      const c = censusSeed(corpus, 'control', s);
      assert.strictEqual(t.deliveryKind, 'feast_embassy', `${corpus.name} ${s} delivery kind`);
      assert.ok(t.deliveryDay != null && t.assemblyDay != null, `${corpus.name} ${s} days`);
      const cl = classify(t, c);
      assert.notStrictEqual(cl.cls, 'unclassified', `${corpus.name} ${s} classified`);
      // paired identity before delivery: same wild + scholar fight counts
      assert.strictEqual(cl.tw.preN, cl.cw.preN, `${corpus.name} ${s} pre wild identical`);
      assert.strictEqual(cl.ts.preN, cl.cs.preN, `${corpus.name} ${s} pre scholar identical`);
      // ambient wave-4+ wild fights never occur post-delivery in treatment
      assert.strictEqual(cl.tw.postW4, 0, `${corpus.name} ${s} post wild w4+ zero`);
      if (/^A/.test(cl.cls)) aFamily++;
      total++;
    }
  }
  assert.strictEqual(total, 16);
  assert.ok(aFamily >= 12, `A-family ${aFamily}/16 meets prereg GO bar >=12`);
  console.log('  A-family', aFamily + '/16');
});

check('corpus: +4 bundle never raises stage (stage 3 at assembly, 16/16)', () => {
  for (const corpus of CORPORA) for (const s of corpus.seeds) {
    const t = censusSeed(corpus, 'treatment', s);
    assert.strictEqual(t.stageAtAssembly, 3, `${corpus.name} ${s} stage at assembly`);
  }
});

console.log(`PASS ${n}/${n}`);
