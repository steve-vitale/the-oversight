// test-sim-sitflip-a.js — proof for SITVERB default flip ON
// (arm sim-sitflip-a, coordinator executive flip 2026-12-05).
// Default (unset) must behave exactly as armed SITVERB=1 did;
// SITVERB=0 must restore exact pre-flip off behavior: return
// null before any Game read, zero calls, ctx untouched (the
// sitverb proof's pre-flip off legs — unset and =0 — both
// asserted exactly that; =0 still asserts it here).
'use strict';
const path = require('path');
const assert = require('assert');
const DRV = require(path.join(__dirname, 'sitverb-driver-20261205'));
const POL = require(path.join(__dirname, 'policies', 'competent'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }

function fakeGame(mut) {
  const calls = [];
  const G = { over: false, villagerId: 'me', tbfight: null,
    state: { scholar: { day: 95, tableChoices: null } },
    progState: () => ({ tableDone: false }),
    tablePreview: () => { calls.push('preview'); return { seat: 'lesser', ready: true }; },
    tableTakeSeat: () => { calls.push('sit'); return { ok: true }; },
    deedGateReady: () => { calls.push('deed'); return { ok: false }; },
    ladderCapstoneDelivered: () => null,
    ladderCapstoneReady: k => { calls.push('ready:' + k); return { ready: false }; },
    ladderDeliverCapstone: k => { calls.push('deliver:' + k); return { ok: true, kind: k }; },
    chooseTableOption: id => { calls.push('choose:' + id);
      G.state.scholar.tableChoices = null; },
    _calls: calls };
  if (mut) mut(G, calls);
  return G;
}
function deliverFixture() {
  let delivered = false;
  return fakeGame((g, calls) => {
    g.tablePreview = () => { calls.push('preview'); return { seat: delivered ? 'full' : 'lesser', ready: true }; };
    g.deedGateReady = () => ({ ok: true });
    g.ladderCapstoneReady = k => ({ ready: k === 'military_tribute', payable: 2 });
    g.ladderDeliverCapstone = k => { calls.push('deliver:' + k); delivered = true; return { ok: true, kind: k }; };
  });
}

ok('sitVerbOn: unset/1/other ON, only =0 opts out (!== 0 precedent)', () => {
  delete process.env.SITVERB;
  assert.strictEqual(POL.sitVerbOn(), true);
  process.env.SITVERB = '1';
  assert.strictEqual(POL.sitVerbOn(), true);
  process.env.SITVERB = '0';
  assert.strictEqual(POL.sitVerbOn(), false);
  process.env.SITVERB = '';
  assert.strictEqual(POL.sitVerbOn(), true);
  delete process.env.SITVERB;
});
ok('default unset sits lesser: calls+ctx identical to armed =1', () => {
  delete process.env.SITVERB;
  const gDef = fakeGame(); const ctxDef = {};
  const rDef = POL.takeSeatVerb(gDef, ctxDef);
  process.env.SITVERB = '1';
  const gArm = fakeGame(); const ctxArm = {};
  const rArm = POL.takeSeatVerb(gArm, ctxArm);
  assert.strictEqual(rDef, 'lesser');
  assert.strictEqual(rDef, rArm);
  assert.deepStrictEqual(gDef._calls, ['preview', 'deed', 'sit']);
  assert.deepStrictEqual(gDef._calls, gArm._calls);
  assert.deepStrictEqual(ctxDef, ctxArm);
  delete process.env.SITVERB;
});
ok('default unset deliver-first: full seat, identical to armed =1', () => {
  delete process.env.SITVERB;
  const gDef = deliverFixture(); const ctxDef = {};
  const rDef = POL.takeSeatVerb(gDef, ctxDef);
  process.env.SITVERB = '1';
  const gArm = deliverFixture(); const ctxArm = {};
  const rArm = POL.takeSeatVerb(gArm, ctxArm);
  assert.strictEqual(rDef, 'full');
  assert.strictEqual(rDef, rArm);
  assert.deepStrictEqual(gDef._calls,
    ['preview', 'deliver:military_tribute', 'preview', 'sit']);
  assert.deepStrictEqual(gDef._calls, gArm._calls);
  assert.deepStrictEqual(ctxDef, ctxArm);
  assert.strictEqual(ctxDef.sitverbDelivered, 'military_tribute');
  delete process.env.SITVERB;
});
ok('opt-out =0: zero Game reads, ctx untouched (ready fixture)', () => {
  process.env.SITVERB = '0';
  const G = fakeGame(); const ctx = {};
  assert.strictEqual(POL.takeSeatVerb(G, ctx), null);
  assert.deepStrictEqual(G._calls, []);
  assert.deepStrictEqual(ctx, {});
  delete process.env.SITVERB;
});
ok('opt-out =0: pending table modal not drained, zero reads', () => {
  process.env.SITVERB = '0';
  const G = fakeGame(g => {
    g.state.scholar.tableChoices = { frame: 'paths', options: [{ id: 'path:feared' }] };
  });
  const ctx = {};
  assert.strictEqual(POL.takeSeatVerb(G, ctx), null);
  assert.deepStrictEqual(G._calls, []);
  assert.deepStrictEqual(ctx, {});
  assert.ok(G.state.scholar.tableChoices, 'modal left standing');
  delete process.env.SITVERB;
});
ok('default unset guards: not-ready / tableDone -> no sit', () => {
  delete process.env.SITVERB;
  let G = fakeGame(g => { g.tablePreview = () => ({ seat: 'lesser', ready: false, why: 'away' }); });
  assert.strictEqual(POL.takeSeatVerb(G, {}), null);
  assert.ok(!G._calls.includes('sit'));
  G = fakeGame(g => { g.progState = () => ({ tableDone: true }); });
  assert.strictEqual(POL.takeSeatVerb(G, {}), null);
  assert.ok(!G._calls.includes('sit'));
});
ok('default unset drain carve-outs unchanged: conscript refused', () => {
  delete process.env.SITVERB;
  const G = fakeGame(g => {
    g.state.scholar.tableChoices = { frame: 'conscript',
      options: [{ id: 'conscript:yes' }, { id: 'conscript:no' }] };
    g.tablePreview = () => null;
  });
  const ctx = {};
  POL.takeSeatVerb(G, ctx);
  assert.deepStrictEqual(G._calls, ['choose:conscript:no']);
  assert.strictEqual(ctx.sitverbAnswers, 1);
});
ok('sitverb driver still pins both legs explicitly (unaffected)', () => {
  delete process.env.SITVERB;
  DRV.setFlags('off');
  assert.strictEqual(process.env.SITVERB, '0');
  DRV.setFlags('armed');
  assert.strictEqual(process.env.SITVERB, '1');
  delete process.env.SITVERB;
});
console.log('test-sim-sitflip-a: ' + pass + '/' + pass + ' pass');
