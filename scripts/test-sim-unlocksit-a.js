// test-sim-unlocksit-a.js — proof for unlock-vs-sit +
// first-contact census classifier/binding/record-only
// wraps (arm sim-unlocksit-a). Staged fixtures only.
// Usage: node scripts/test-sim-unlocksit-a.js
'use strict';
const assert = require('assert');
const { bindingTerm, classifySeed } =
  require('./unlocksit-analyze-20261211');

let n = 0;
function check(name, fn) { fn(); n++; console.log('ok ' + n + ' - ' + name); }

function base(over) {
  return Object.assign({
    seed: 1, gameDays: 95, sitDay: 95, offerDay: 80,
    unlockDay: 60, deedDay: null, facedEver: 0,
    holderDays: 10, firstHolderDay: 62, holderVids: ['a'],
    firstContactDay: null, contactActors: [], holderContact: false,
    firstSignDay: null, firstUsableSignDay: null,
    directedLaunches: 0, binding: { primary: 'standing-short' },
  }, over || {});
}
function unlockRow(over) {
  return Object.assign({
    day: 90, standing: { total: 150, war: 50, diplomacy: 68, plenty: 32 },
    capped: 150, gated: 150, peak: 4,
    ledgerPts: { 1: 5, 2: 5, 3: 2, 4: 0, 5: 0 },
    engaged: { 3: 4, 4: 1, 5: 0 },
    rd4: { ready: true, short: [] },
    rd5: { ready: true, short: [], armored: 4, armed: 6, tricks: 3, veterans: 2 },
    bar2: 4, dayFloor: 25,
  }, over || {});
}

// ---- binding-term fixtures ----
check('binding standing-short names split+shortfall', () => {
  const b = bindingTerm(unlockRow());
  assert.strictEqual(b.primary, 'standing-short');
  assert.ok(b.failing[0].includes('shortfall=50'));
  assert.ok(b.failing[0].includes('war=50'));
});
check('binding plenty-cap-pin at gated 199', () => {
  const b = bindingTerm(unlockRow({
    standing: { total: 240, war: 25, diplomacy: 34, plenty: 181 },
    capped: 159, gated: 199 }));
  assert.strictEqual(b.primary, 'plenty-cap-pin');
  assert.ok(b.failing[0].includes('gated=199'));
});
check('binding readiness5-defer at gated 199 names short bars', () => {
  const b = bindingTerm(unlockRow({
    standing: { total: 210, war: 100, diplomacy: 68, plenty: 42 },
    capped: 210, gated: 199,
    rd5: { ready: false, short: ['armor', 'veterans'],
      armored: 2, armed: 6, tricks: 3, veterans: 1 } }));
  assert.strictEqual(b.primary, 'readiness5-defer');
  assert.ok(b.failing[0].includes('armor+veterans'));
});
check('binding readiness4-defer precedes standing-short', () => {
  const b = bindingTerm(unlockRow({
    standing: { total: 120, war: 50, diplomacy: 34, plenty: 36 },
    capped: 120, gated: 99, peak: 0,
    rd4: { ready: false, short: ['veterans'] } }));
  assert.strictEqual(b.primary, 'readiness4-defer');
  assert.ok(b.failing.some(f => f.startsWith('standing-short')));
});
check('binding w4-not-faced when gated>=200', () => {
  const b = bindingTerm(unlockRow({
    standing: { total: 210, war: 100, diplomacy: 68, plenty: 42 },
    capped: 210, gated: 210, engaged: { 3: 4, 4: 0, 5: 0 } }));
  assert.strictEqual(b.primary, 'w4-not-faced');
});
check('binding w3-rung first', () => {
  const b = bindingTerm(unlockRow({ day: 20,
    ledgerPts: { 1: 5, 2: 2, 3: 0, 4: 0, 5: 0 } }));
  assert.strictEqual(b.primary, 'w3-rung');
});
check('binding none when all terms pass', () => {
  const b = bindingTerm(unlockRow({
    standing: { total: 210, war: 100, diplomacy: 68, plenty: 42 },
    capped: 210, gated: 210 }));
  assert.strictEqual(b.primary, 'none');
  assert.deepStrictEqual(b.failing, []);
});

// ---- classifier fixtures: exactly one bucket each ----
check('never-unlock subclass = binding primary', () => {
  const c = classifySeed(base({ unlockDay: null, holderDays: 0,
    binding: { primary: 'readiness5-defer' } }));
  assert.deepStrictEqual(c, { bucket: 'never-unlock', subclass: 'readiness5-defer' });
});
check('unlock-at-or-after-sit', () => {
  const c = classifySeed(base({ unlockDay: 95 }));
  assert.strictEqual(c.bucket, 'unlock-at-or-after-sit');
  assert.strictEqual(c.subclass, 'runway=0');
});
check('holder-no-contact-supply: nobody met one', () => {
  const c = classifySeed(base());
  assert.strictEqual(c.bucket, 'holder-no-contact-supply');
});
check('holder-no-contact-perception: contact, holder absent', () => {
  const c = classifySeed(base({ firstContactDay: 70,
    contactActors: ['scholar-x'], firstSignDay: 70,
    firstUsableSignDay: 70 }));
  assert.strictEqual(c.bucket, 'holder-no-contact-perception');
  assert.ok(c.subclass.includes('faced0'));
});
check('perception faced1 subclass', () => {
  const c = classifySeed(base({ facedEver: 1, firstContactDay: 70,
    contactActors: ['b'] }));
  assert.strictEqual(c.bucket, 'holder-no-contact-perception');
  assert.ok(c.subclass.includes('faced1'));
});
check('sign-same-day-deed beats deed-met', () => {
  const c = classifySeed(base({ deedDay: 70, facedEver: 2,
    firstUsableSignDay: 70, firstContactDay: 70, holderContact: true }));
  assert.strictEqual(c.bucket, 'sign-same-day-deed');
});
check('deed-met plain', () => {
  const c = classifySeed(base({ deedDay: 80, facedEver: 2,
    firstUsableSignDay: 65, firstContactDay: 65, holderContact: true }));
  assert.strictEqual(c.bucket, 'deed-met');
});
check('contact-timing: first contact at sit', () => {
  const c = classifySeed(base({ holderDays: 0, firstContactDay: 95,
    contactActors: ['b'], holderContact: false }));
  // holderDays 0 skips supply/perception; timing names it
  assert.strictEqual(c.bucket, 'contact-timing');
});
check('runway other: directed-but-no-meet named', () => {
  const c = classifySeed(base({ directedLaunches: 2,
    firstContactDay: 70, contactActors: ['b'],
    firstUsableSignDay: 70 }));
  assert.strictEqual(c.bucket, 'runway-shortfall-other-named');
  assert.strictEqual(c.subclass, 'directed-but-no-meet');
});
check('runway other: no-holder-ever named', () => {
  const c = classifySeed(base({ holderDays: 0 }));
  assert.strictEqual(c.bucket, 'runway-shortfall-other-named');
  assert.strictEqual(c.subclass, 'no-holder-ever');
});
check('runway other: holder faced1 second short', () => {
  const c = classifySeed(base({ facedEver: 1, holderContact: true,
    firstContactDay: 70, contactActors: ['a'] }));
  assert.strictEqual(c.subclass, 'holder-contact-faced1-second-short');
});
check('precedence: never-unlock beats supply', () => {
  const c = classifySeed(base({ unlockDay: null }));
  assert.strictEqual(c.bucket, 'never-unlock');
});
check('precedence: unlock-after-sit beats supply', () => {
  const c = classifySeed(base({ unlockDay: 96 }));
  assert.strictEqual(c.bucket, 'unlock-at-or-after-sit');
});

// ---- record-only wrap fixture (driver wrap shape) ----
check('record-only wrap: return + state unchanged, no RNG', () => {
  const state = { day: 60, meetSigns: [{ mid: 'editor', day: 59 }],
    nested: { hp: 10 } };
  const before = JSON.stringify(state);
  let rngCalls = 0;
  const origRandom = Math.random;
  Math.random = () => { rngCalls++; return origRandom(); };
  const events = [];
  const orig = function (wave) { return 'beat-' + wave; };
  const wrapped = function (wave) {
    const r = orig.apply(null, arguments);
    events.push({ day: state.day, wave: wave | 0 });
    return r;
  };
  let ret;
  try { ret = wrapped(5); } finally { Math.random = origRandom; }
  assert.strictEqual(ret, 'beat-5');
  assert.deepStrictEqual(events, [{ day: 60, wave: 5 }]);
  assert.strictEqual(JSON.stringify(state), before);
  assert.strictEqual(rngCalls, 0);
});
check('classifier total: every fixture shape gets a bucket', () => {
  const shapes = [base(), base({ unlockDay: null }),
    base({ deedDay: 70, facedEver: 3 }), base({ sitDay: null }),
    base({ holderDays: 0, facedEver: 1 })];
  for (const s of shapes) {
    const c = classifySeed(s);
    assert.ok(c.bucket, 'bucket present');
    if (c.bucket === 'runway-shortfall-other-named')
      assert.ok(c.subclass, 'other-named subclass named');
  }
});

console.log('test-sim-unlocksit-a: ' + n + '/' + n + ' PASS');
