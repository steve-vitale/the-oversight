// test-sim-feastgate-a: proof for FEASTGATE=w4|nat climb gates (seat
// fallback removed) + analyzer judge/gateOpenDay (prereg
// evidence/2026-12-19/sim-feastgate-a-prereg.md). Staged stub
// implements the real API contract; observable effects asserted
// (feastLog entry, pantry spent, blocked counted), not just returns.
'use strict';
const { feastVerb, feastGateMode, feastGateGate } = require('./policies/competent');
const { judge, gateOpenDayOf, w4GateDayOf, natGateDayOf } = require('./feastgate-analyze-a');
let pass = 0, fail = 0;
function eq(name, got, want) {
  if (got === want) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + ': got ' + got + ' want ' + want); }
}
function stub(over) {
  const g = {
    over: false, _pantry: 20000, _stage: 3, _starving: false, _atHaven: true,
    _w4: 0, _seat: 'none', _rank: 'regional',
    _plan: { ok: true, cost: 3000, have: 20000, bundle: { complete: false, count: 4 } },
    state: { scholar: { day: 70, exiled: false }, village: {}, feastLog: [] },
    playerAtHaven() { return this._atHaven; },
    feastPlan() { return this._plan; },
    ladderStage() { return this._stage; },
    pantryKcalLive() { return this._pantry; },
    starvingVillage() { return this._starving; },
    deedGateReady() { return { ok: false, w1: 5, w2: 5, w3: 4, w4: this._w4, w5: 0 }; },
    tableSeat() { return { seat: this._seat, detail: {} }; },
    scaleRank() { return this._rank; },
    feastBundleBuyOut() {
      if (this._pantry < 8000) return { ok: false, why: 'short' };
      this._pantry -= 8000;
      this.state.feastLog.push({ day: 70, quality: 0, bundle: true, bundleStage: this._stage, buyout: true });
      return { ok: true, spent: 8000, bundleStage: this._stage };
    },
    hostFeast() {
      this._pantry -= this._plan.cost;
      const complete = !!(this._plan.bundle && this._plan.bundle.complete);
      const e = { day: 70, quality: 1 };
      if (complete) { e.bundle = true; e.bundleStage = this._stage; }
      this.state.feastLog.push(e);
      return { ok: true, spent: this._plan.cost, bundle: { complete, count: complete ? 6 : 4 } };
    },
  };
  return Object.assign(g, over || {});
}
// FEASTVERB absent: zero reads even with FEASTGATE=w4
for (const v of [undefined, '0']) {
  if (v === undefined) delete process.env.FEASTVERB; else process.env.FEASTVERB = v;
  process.env.FEASTGATE = 'w4'; delete process.env.FEASTTIMING;
  let reads = 0;
  const g = new Proxy(stub({ _w4: 3 }), { get(t, k) { reads++; return t[k]; } });
  const ctx = {};
  eq('verb-off(' + v + ') gate=w4 returns null', feastVerb(g, ctx), null);
  eq('verb-off(' + v + ') zero reads', reads, 0);
  eq('verb-off(' + v + ') zero ctx writes', Object.keys(ctx).length, 0);
}
process.env.FEASTVERB = '1';
// FEASTGATE absent/=0/other: exact early FEASTVERB (no timing) behavior
for (const v of [undefined, '0', 'yes', '1']) {
  if (v === undefined) delete process.env.FEASTGATE; else process.env.FEASTGATE = v;
  delete process.env.FEASTTIMING;
  eq('gate-off(' + v + ') mode null', feastGateMode(), null);
  const g = stub(), ctx = {};
  eq('early(' + v + ') buyout fires pre-climb', feastVerb(g, ctx), 'buyout');
  eq('early(' + v + ') pantry spent 8000', g._pantry, 12000);
  eq('early(' + v + ') no gate stamps', ctx.feastgateVia, undefined);
  eq('early(' + v + ') no blocked count', ctx.feastgateBlocked, undefined);
}
// FEASTGATE absent + FEASTTIMING=1: exact feasttiming gate (seat opens)
delete process.env.FEASTGATE; process.env.FEASTTIMING = '1';
{
  const g = stub({ _w4: 0, _seat: 'lesser' }), ctx = {};
  eq('timing-only lesser opens (unchanged)', feastVerb(g, ctx), 'buyout');
  eq('timing-only via seat', ctx.feasttimingVia, 'seat');
}
// W4 variant: seat priced does NOT open (fallback removed)
process.env.FEASTGATE = 'w4'; delete process.env.FEASTTIMING;
eq('mode w4', feastGateMode(), 'w4');
{
  const g = stub({ _w4: 2, _seat: 'lesser', _rank: 'national' }), ctx = {};
  eq('w4 blocked w4=2 lesser+national null', feastVerb(g, ctx), null);
  eq('w4 blocked no log', g.state.feastLog.length, 0);
  eq('w4 blocked no spend', g._pantry, 20000);
  eq('w4 blocked counted', ctx.feastgateBlocked, 1);
  feastVerb(g, ctx);
  eq('w4 blocked counts each upkeep', ctx.feastgateBlocked, 2);
}
// W4 blocks SERVED assembly too
{
  const g = stub({ _w4: 0, _seat: 'full', _plan: { ok: true, cost: 3000, have: 20000, bundle: { complete: true, count: 6 } } });
  const ctx = {};
  eq('w4 served blocked null', feastVerb(g, ctx), null);
  eq('w4 served blocked no log', g.state.feastLog.length, 0);
  eq('w4 served blocked no spend', g._pantry, 20000);
}
// W4 allows at w4>=3 even seat none / regional: log+spend, stamps
{
  const g = stub({ _w4: 3, _seat: 'none', _rank: 'regional' }), ctx = {};
  eq('w4=3 buyout fires', feastVerb(g, ctx), 'buyout');
  eq('w4 log bundle buyout', g.state.feastLog[0].bundle === true && g.state.feastLog[0].buyout === true, true);
  eq('w4 pantry spent', g._pantry, 12000);
  eq('w4 via', ctx.feastgateVia, 'w4');
  eq('w4 mode stamped', ctx.feastgateMode, 'w4');
  eq('w4 stamped w4', ctx.feastgateW4, 3);
  eq('w4 gate day', ctx.feastgateGateDay, 70);
}
// W4 precedence over FEASTTIMING=1 (seat still does not open)
process.env.FEASTTIMING = '1';
{
  const g = stub({ _w4: 0, _seat: 'lesser' }), ctx = {};
  eq('w4 precedence over timing: blocked', feastVerb(g, ctx), null);
  eq('w4 precedence blocked counted as feastgate', ctx.feastgateBlocked, 1);
}
delete process.env.FEASTTIMING;
// NAT variant: regional + w4 banked + seat priced does NOT open
process.env.FEASTGATE = 'nat';
eq('mode nat', feastGateMode(), 'nat');
{
  const g = stub({ _w4: 5, _seat: 'full', _rank: 'regional' }), ctx = {};
  eq('nat blocked regional null', feastVerb(g, ctx), null);
  eq('nat blocked no log', g.state.feastLog.length, 0);
  eq('nat blocked no spend', g._pantry, 20000);
  eq('nat blocked counted', ctx.feastgateBlocked, 1);
}
// NAT blocks SERVED at regional, allows served at national
{
  const plan = { ok: true, cost: 3000, have: 20000, bundle: { complete: true, count: 6 } };
  const g = stub({ _rank: 'regional', _plan: plan }), ctx = {};
  eq('nat served blocked regional', feastVerb(g, ctx), null);
  const g2 = stub({ _rank: 'national', _plan: plan }), ctx2 = {};
  eq('nat served fires national', feastVerb(g2, ctx2), 'served');
  eq('nat served via', ctx2.feastgateVia, 'nat');
  eq('nat served spent feast cost only', g2._pantry, 17000);
}
// NAT allows buy-out at global, w4 short
{
  const g = stub({ _w4: 0, _rank: 'global' }), ctx = {};
  eq('nat global buyout fires', feastVerb(g, ctx), 'buyout');
  eq('nat rank stamped', ctx.feastgateRank, 'global');
  eq('nat pantry spent', g._pantry, 12000);
}
// Gate fn direct + unreadable reads fail closed
eq('w4 gate closed shape', feastGateGate(stub(), 'w4').open, false);
eq('w4 gate open via', feastGateGate(stub({ _w4: 3 }), 'w4').via, 'w4');
eq('nat gate open via', feastGateGate(stub({ _rank: 'national' }), 'nat').via, 'nat');
eq('w4 gate unreadable closed', feastGateGate({}, 'w4').open, false);
eq('nat gate unreadable closed', feastGateGate({}, 'nat').open, false);
// Other guards still bind post-gate
{
  eq('w4 post-gate pantry guard', feastVerb(stub({ _w4: 3, _pantry: 15999 }), {}), null);
  process.env.FEASTGATE = 'w4';
  eq('w4 post-gate stage guard', feastVerb(stub({ _w4: 3, _stage: 2 }), {}), null);
  process.env.FEASTGATE = 'nat';
  eq('nat post-gate starving guard', feastVerb(stub({ _rank: 'national', _starving: true }), {}), null);
}
delete process.env.FEASTGATE;
// ANALYZER gateOpenDay both modes + judge selftest
eq('w4GateDay row', w4GateDayOf([{ day: 50, deed: { w4: 2 }, seat: 'lesser' }, { day: 55, deed: { w4: 3 }, seat: 'lesser' }]), 55);
eq('w4GateDay seat alone never', w4GateDayOf([{ day: 50, deed: { w4: 0 }, seat: 'full' }]), null);
eq('natGateDay row', natGateDayOf([{ day: 50, rank: 'regional' }, { day: 63, rank: 'national' }]), 63);
eq('natGateDay global', natGateDayOf([{ day: 63, rank: 'global' }]), 63);
eq('natGateDay never', natGateDayOf([{ day: 50, rank: 'regional' }]), null);
eq('gateOpenDayOf w4 dispatch', gateOpenDayOf('w4', [{ day: 55, deed: { w4: 3 } }], [{ day: 40, rank: 'national' }]), 55);
eq('gateOpenDayOf nat dispatch', gateOpenDayOf('nat', [{ day: 55, deed: { w4: 3 } }], [{ day: 63, rank: 'national' }]), 63);
const leg = (o) => Object.assign({ bundleSeeds: 0, wins: 6, nationalEver: 6, sat: 6,
  starvationDeaths: 0, peopleLiving: 50, gateViolations: 0 }, o);
eq('judge GO pilot', judge(leg({}), leg({ bundleSeeds: 6 }), 8).verdict, 'GO');
eq('judge national breach NO-GO (feasttiming term)', judge(leg({ nationalEver: 7 }), leg({ bundleSeeds: 8, nationalEver: 5 }), 8).verdict, 'NO-GO');
eq('judge gate violation blocks GO', judge(leg({}), leg({ bundleSeeds: 8, gateViolations: 1 }), 8).verdict, 'NO-GO');
eq('judge near-miss 3', judge(leg({}), leg({ bundleSeeds: 3 }), 8).verdict, 'NEAR-MISS');
eq('judge near-miss requires guardrails', judge(leg({}), leg({ bundleSeeds: 3, wins: 4 }), 8).verdict, 'NO-GO');
eq('judge pooled GO', judge(leg({}), leg({ bundleSeeds: 10 }), 16).verdict, 'GO');
console.log(pass + '/' + (pass + fail) + ' passed');
process.exit(fail ? 1 : 0);
