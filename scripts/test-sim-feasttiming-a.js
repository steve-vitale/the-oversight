// test-sim-feasttiming-a: proof for FEASTTIMING deed-aware gate +
// analyzer judge/gateOpenDay (prereg
// evidence/2026-12-19/sim-feasttiming-a-prereg.md). Staged stub
// implements the real API contract (feastPlan/feastBundleBuyOut/
// hostFeast/ladderStage/pantryKcalLive/starvingVillage/
// playerAtHaven + deedGateReady/tableSeat at deed-bar values);
// observable effects asserted (feastLog entry, pantry spent,
// blocked counted), not just return values.
'use strict';
const { feastVerb, feastVerbOn, feastTimingOn, feastTimingGate, FEASTTIMING_W4_BAR } = require('./policies/competent');
const { judge, gateOpenDayOf } = require('./feasttiming-analyze-a');
let pass = 0, fail = 0;
function eq(name, got, want) {
  if (got === want) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + ': got ' + got + ' want ' + want); }
}
function stub(over) {
  const g = {
    over: false, _pantry: 20000, _stage: 3, _starving: false, _atHaven: true,
    _w4: 0, _seat: 'none',
    _plan: { ok: true, cost: 3000, have: 20000, bundle: { complete: false, count: 4 } },
    state: { scholar: { day: 40, exiled: false }, village: {}, feastLog: [] },
    playerAtHaven() { return this._atHaven; },
    feastPlan() { return this._plan; },
    ladderStage() { return this._stage; },
    pantryKcalLive() { return this._pantry; },
    starvingVillage() { return this._starving; },
    deedGateReady() { return { ok: false, w1: 5, w2: 5, w3: 4, w4: this._w4, w5: 0 }; },
    tableSeat() { return { seat: this._seat, detail: {} }; },
    feastBundleBuyOut() {
      if (this._pantry < 8000) return { ok: false, why: 'short' };
      this._pantry -= 8000;
      this.state.feastLog.push({ day: 40, quality: 0, bundle: true, bundleStage: this._stage, buyout: true });
      return { ok: true, spent: 8000, bundleStage: this._stage };
    },
    hostFeast() {
      this._pantry -= this._plan.cost;
      const complete = !!(this._plan.bundle && this._plan.bundle.complete);
      const e = { day: 40, quality: 1 };
      if (complete) { e.bundle = true; e.bundleStage = this._stage; }
      this.state.feastLog.push(e);
      return { ok: true, spent: this._plan.cost, bundle: { complete, count: complete ? 6 : 4 } };
    },
  };
  return Object.assign(g, over || {});
}
// FEASTVERB absent: zero reads even with FEASTTIMING=1
for (const v of [undefined, '0']) {
  if (v === undefined) delete process.env.FEASTVERB; else process.env.FEASTVERB = v;
  process.env.FEASTTIMING = '1';
  let reads = 0;
  const g = new Proxy(stub({ _w4: 3 }), { get(t, k) { reads++; return t[k]; } });
  const ctx = {};
  eq('verb-off(' + v + ') timing=1 returns null', feastVerb(g, ctx), null);
  eq('verb-off(' + v + ') zero reads', reads, 0);
  eq('verb-off(' + v + ') zero ctx writes', Object.keys(ctx).length, 0);
}
process.env.FEASTVERB = '1';
eq('w4 bar is full-seat bar 3', FEASTTIMING_W4_BAR, 3);
// EARLY path exact: FEASTTIMING absent/=0/other, deeds unbanked -> buyout fires (unchanged)
for (const v of [undefined, '0', 'yes']) {
  if (v === undefined) delete process.env.FEASTTIMING; else process.env.FEASTTIMING = v;
  eq('timing-off(' + v + ') feastTimingOn false', feastTimingOn(), false);
  const g = stub(), ctx = {};
  eq('early(' + v + ') buyout fires pre-deed', feastVerb(g, ctx), 'buyout');
  eq('early(' + v + ') pantry spent 8000', g._pantry, 12000);
  eq('early(' + v + ') no timing stamps', ctx.feasttimingVia, undefined);
  eq('early(' + v + ') no blocked count', ctx.feasttimingBlocked, undefined);
}
// LATE gate blocks buy-out before condition: no log, no spend, blocked counted
process.env.FEASTTIMING = '1';
eq('timing on', feastTimingOn(), true);
{
  const g = stub({ _w4: 2, _seat: 'none' }), ctx = {};
  eq('late blocked w4=2 seat none null', feastVerb(g, ctx), null);
  eq('late blocked no log', g.state.feastLog.length, 0);
  eq('late blocked no spend', g._pantry, 20000);
  eq('late blocked counted', ctx.feasttimingBlocked, 1);
  eq('late blocked no buyout attempt', ctx.feastverbBuyoutAttempts || 0, 0);
  feastVerb(g, ctx);
  eq('late blocked counts each upkeep', ctx.feasttimingBlocked, 2);
}
// LATE gate blocks SERVED assembly too (draw-complete table pre-deed)
{
  const g = stub({ _w4: 0, _plan: { ok: true, cost: 3000, have: 20000, bundle: { complete: true, count: 6 } } });
  const ctx = {};
  eq('late served blocked null', feastVerb(g, ctx), null);
  eq('late served blocked no log', g.state.feastLog.length, 0);
  eq('late served blocked no spend', g._pantry, 20000);
}
// LATE allows after w4 deed met: observable log+spend, via stamped
{
  const g = stub({ _w4: 3 }), ctx = {};
  eq('late w4=3 buyout fires', feastVerb(g, ctx), 'buyout');
  eq('late w4 log bundle buyout', g.state.feastLog[0].bundle === true && g.state.feastLog[0].buyout === true, true);
  eq('late w4 pantry spent', g._pantry, 12000);
  eq('late w4 via', ctx.feasttimingVia, 'w4');
  eq('late w4 stamped w4', ctx.feasttimingW4, 3);
  eq('late w4 gate day', ctx.feasttimingGateDay, 40);
}
// LATE allows after lesser priced (fallback), w4 still short
{
  const g = stub({ _w4: 1, _seat: 'lesser' }), ctx = {};
  eq('late lesser buyout fires', feastVerb(g, ctx), 'buyout');
  eq('late lesser via seat', ctx.feasttimingVia, 'seat');
  eq('late lesser seat stamped', ctx.feasttimingSeat, 'lesser');
}
// LATE served after gate: served-first still preferred, via both
{
  const g = stub({ _w4: 4, _seat: 'full', _plan: { ok: true, cost: 3000, have: 20000, bundle: { complete: true, count: 6 } } });
  const ctx = {};
  eq('late served fires post-gate', feastVerb(g, ctx), 'served');
  eq('late served via both', ctx.feasttimingVia, 'both');
  eq('late served spent feast cost only', g._pantry, 17000);
}
// Gate fn direct + unreadable reads fail closed
eq('gate closed shape', feastTimingGate(stub()).open, false);
eq('gate open w4', feastTimingGate(stub({ _w4: 3 })).via, 'w4');
eq('gate unreadable closed', feastTimingGate({}).open, false);
// Other guards still bind post-gate
{
  const g = stub({ _w4: 3, _pantry: 15999 });
  eq('late post-gate pantry guard', feastVerb(g, {}), null);
  const g2 = stub({ _w4: 3, _stage: 2 });
  eq('late post-gate stage guard', feastVerb(g2, {}), null);
}
// ANALYZER gateOpenDay + judge selftest
eq('gateOpenDay w4 row', gateOpenDayOf([{ day: 50, deed: { w4: 2 }, seat: 'none' }, { day: 55, deed: { w4: 3 }, seat: 'none' }]), 55);
eq('gateOpenDay seat row', gateOpenDayOf([{ day: 50, deed: { w4: 0 }, seat: 'none' }, { day: 60, deed: { w4: 1 }, seat: 'lesser' }]), 60);
eq('gateOpenDay never', gateOpenDayOf([{ day: 50, deed: { w4: 2 }, seat: 'none' }]), null);
eq('gateOpenDay skips err rows', gateOpenDayOf([{ day: 50, err: 'x' }, { day: 51, deed: { w4: 3 }, seat: 'none' }]), 51);
const leg = (o) => Object.assign({ bundleSeeds: 0, wins: 6, nationalEver: 6, sat: 6,
  starvationDeaths: 0, peopleLiving: 50, gateViolations: 0 }, o);
eq('judge GO pilot', judge(leg({}), leg({ bundleSeeds: 6 }), 8).verdict, 'GO');
eq('judge gate violation blocks GO', judge(leg({}), leg({ bundleSeeds: 8, gateViolations: 1 }), 8).verdict, 'NO-GO');
eq('judge near-miss 3', judge(leg({}), leg({ bundleSeeds: 3 }), 8).verdict, 'NEAR-MISS');
eq('judge guardrail breach NO-GO', judge(leg({}), leg({ bundleSeeds: 8, wins: 4 }), 8).verdict, 'NO-GO');
eq('judge pooled GO', judge(leg({}), leg({ bundleSeeds: 10 }), 16).verdict, 'GO');
console.log(pass + '/' + (pass + fail) + ' passed');
process.exit(fail ? 1 : 0);
