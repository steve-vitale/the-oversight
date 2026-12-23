// test-sim-feastverb-a: proof for FEASTVERB opt-in verb + analyzer
// judge (prereg evidence/2026-12-19/sim-feastverb-a-prereg.md).
// Staged stub implements the real API contract audited in prereg
// (feastPlan/feastBundleBuyOut/hostFeast/ladderStage/pantryKcalLive/
// starvingVillage/playerAtHaven); observable effects asserted
// (feastLog entry, pantry spent), not just return values.
'use strict';
const { feastVerb, feastVerbOn, FEASTVERB_BUYOUT_PANTRY_MIN } = require('./policies/competent');
const { judge } = require('./feastverb-analyze-a');
let pass = 0, fail = 0;
function eq(name, got, want) {
  if (got === want) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + ': got ' + got + ' want ' + want); }
}
function stub(over) {
  const g = {
    over: false, _pantry: 20000, _stage: 3, _starving: false, _atHaven: true,
    _plan: { ok: true, cost: 3000, have: 20000, bundle: { complete: false, count: 4 } },
    state: { scholar: { day: 40, exiled: false }, village: {}, feastLog: [] },
    playerAtHaven() { return this._atHaven; },
    feastPlan() { return this._plan; },
    ladderStage() { return this._stage; },
    pantryKcalLive() { return this._pantry; },
    starvingVillage() { return this._starving; },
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
// OFF exactness: absent, =0, other — zero Game reads, zero ctx writes
for (const v of [undefined, '0', 'yes']) {
  if (v === undefined) delete process.env.FEASTVERB; else process.env.FEASTVERB = v;
  let reads = 0;
  const g = new Proxy(stub(), { get(t, k) { reads++; return t[k]; } });
  const ctx = {};
  eq('off(' + v + ') returns null', feastVerb(g, ctx), null);
  eq('off(' + v + ') zero reads', reads, 0);
  eq('off(' + v + ') zero ctx writes', Object.keys(ctx).length, 0);
  eq('off(' + v + ') feastVerbOn false', feastVerbOn(), false);
}
process.env.FEASTVERB = '1';
eq('on feastVerbOn true', feastVerbOn(), true);
eq('pantry min is 2x cost', FEASTVERB_BUYOUT_PANTRY_MIN, 16000);
// BUY-OUT fires on staged affordable state: observable log + spend
{
  const g = stub(), ctx = {};
  eq('buyout returns buyout', feastVerb(g, ctx), 'buyout');
  eq('buyout feastLog bundle entry', g.state.feastLog.length === 1 && g.state.feastLog[0].bundle === true && g.state.feastLog[0].buyout === true, true);
  eq('buyout pantry spent 8000', g._pantry, 12000);
  eq('buyout ctx counted', ctx.feastverbBuyouts, 1);
  eq('second call no-op (already assembled)', feastVerb(g, ctx), null);
  eq('second call no extra spend', g._pantry, 12000);
}
// SERVED FIRST: draw-complete plan hosts, does not buy out
{
  const g = stub({ _plan: { ok: true, cost: 3000, have: 20000, bundle: { complete: true, count: 6 } } });
  const ctx = {};
  eq('served returns served', feastVerb(g, ctx), 'served');
  eq('served feastLog bundle, not buyout', g.state.feastLog[0].bundle === true && !g.state.feastLog[0].buyout, true);
  eq('served spent feast cost only', g._pantry, 17000);
  eq('served ctx counted', ctx.feastverbServedBundle, 1);
}
// GUARDS refuse without spending
for (const [name, over] of [
  ['stage<3', { _stage: 2 }],
  ['pantry<16k', { _pantry: 15999 }],
  ['starving', { _starving: true }],
  ['not at haven', { _atHaven: false }],
]) {
  const g = stub(over), ctx = {};
  eq('guard ' + name + ' null', feastVerb(g, ctx), null);
  eq('guard ' + name + ' no log', g.state.feastLog.length, 0);
  eq('guard ' + name + ' no attempts', ctx.feastverbBuyoutAttempts || 0, 0);
}
{
  const g = stub(); g.state.scholar.exiled = true;
  eq('guard exiled null', feastVerb(g, {}), null);
  const g2 = stub(); g2.state.feastLog.push({ day: 10, bundle: true, bundleStage: 3 });
  eq('guard already-flagged null', feastVerb(g2, {}), null);
  eq('guard already-flagged no spend', g2._pantry, 20000);
}
// served plan without buffer falls through to buy-out, not host
{
  const g = stub({ _plan: { ok: true, cost: 15000, have: 20000, bundle: { complete: true, count: 6 } } });
  eq('thin-buffer complete plan buys out instead', feastVerb(g, {}), 'buyout');
}
// ANALYZER judge selftest
const leg = (o) => Object.assign({ bundleSeeds: 0, wins: 6, nationalEver: 6, sat: 6,
  starvationDeaths: 0, peopleLiving: 50 }, o);
eq('judge GO pilot', judge(leg({}), leg({ bundleSeeds: 6 }), 8).verdict, 'GO');
eq('judge near-miss 3', judge(leg({}), leg({ bundleSeeds: 3 }), 8).verdict, 'NEAR-MISS');
eq('judge NO-GO 2', judge(leg({}), leg({ bundleSeeds: 2 }), 8).verdict, 'NO-GO');
eq('judge guardrail breach NO-GO', judge(leg({}), leg({ bundleSeeds: 8, wins: 4 }), 8).verdict, 'NO-GO');
eq('judge people -10% breach', judge(leg({}), leg({ bundleSeeds: 8, peopleLiving: 44 }), 8).guard.people, false);
eq('judge pooled GO', judge(leg({}), leg({ bundleSeeds: 10 }), 16).verdict, 'GO');
eq('judge pooled 9 NO-GO', judge(leg({}), leg({ bundleSeeds: 9 }), 16).verdict, 'NO-GO');
console.log(pass + '/' + (pass + fail) + ' passed');
process.exit(fail ? 1 : 0);
