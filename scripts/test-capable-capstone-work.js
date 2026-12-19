#!/usr/bin/env node
// test-capable-capstone-work.js: when the full seat wants nothing but the
// capstone, capable works toward a non-combat one (w5's r4 Table oracle,
// 2026-12-18: 4 of 8 fight-averse sittings were lesser seats short only of
// the capstone). The closer of feast_embassy and trade_charter, read from
// the game's ladderCapstoneReady and Haven's trade links: the feast bundle
// is bought out at Haven when the pantry keeps CAPSTONE_KEEP_DAYS after the
// 8,000 kcal; the trade charter turns on competent's trade-peer courting;
// the lesser seat is held while the target is one step away.
// CAPABLE_CAPSTONE_WORK=0 is the old bot (the control). Stubs stand in for
// the game reads; the policy functions are the real ones.
// Usage: node scripts/test-capable-capstone-work.js
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const CAP = require(path.join(ROOT, 'scripts', 'policies', 'capable.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
function withEnv(k, v, fn) { const was = process.env[k]; if (v == null) delete process.env[k]; else process.env[k] = v; try { return fn(); } finally { if (was == null) delete process.env[k]; else process.env[k] = was; } }

const ONLY_CAP = ['no capstone deed delivered (military tribute, trade charter, or feast embassy)'];
// A Haven whose full seat wants only the capstone.
function haven(o) {
  o = o || {};
  const s = { bundle: !!o.bundle, stage: o.stage == null ? 3 : o.stage, bonds: o.bonds | 0, sealed: o.sealed | 0, pk: o.pk == null ? 40000 : o.pk, pd: o.pd == null ? 20 : o.pd, buys: 0 };
  const G = {
    s,
    state: { scholar: { day: o.day || 100, health: 90 }, village: { roster: new Array(o.roster || 9).fill(0).map((x, i) => 'v' + i) } },
    ladderCapstoneReady(kind) {
      if (kind === 'feast_embassy') return { kind, ready: s.bundle && s.stage >= 3, stage: s.stage, needStage: 3, bundle: s.bundle, reason: !s.bundle ? 'no-bundle-feast' : (s.stage < 3 ? 'stage-short' : 'ready') };
      if (kind === 'trade_charter') return { kind, ready: s.sealed > 0, charteredLinks: s.sealed, scale: 'national', reason: s.sealed > 0 ? 'ready' : 'no-sealed-charter' };
      return { kind, ready: false, veterans: 0, reason: 'veterans-short' };
    },
    _peerLinks: (k) => k === 'trade' ? new Array(s.bonds).fill({}) : [],
    pantryKcal: () => s.pk,
    pantryDaysEstimate: () => s.pd,
    feastBundleBuyOut() { s.buys++; s.pk -= 8000; s.pd = s.pd * (s.pk / (s.pk + 8000)); s.bundle = true; return { ok: true }; },
    waveCombatReadiness: () => ({ veterans: 0 }),
  };
  return G;
}
const pv = { ready: true, fullReady: false, key: false, overtime: 0, losses: 0 };

// 1. The bundle is the one step: bought out, and the feast embassy is then ready.
{
  const G = haven(), ctx = {};
  const tg = CAP.workCapstone(G, ctx, ONLY_CAP);
  ok('only the capstone short, no bundle yet: the feast embassy is the target', tg && tg.kind === 'feast_embassy' && ctx.capCapstoneWork === 'feast_embassy', JSON.stringify(tg && tg.kind));
  ok('the bundle is bought out (the pantry keeps its days)', G.s.buys === 1 && ctx.capCapstoneBuyout === 1 && G.ladderCapstoneReady('feast_embassy').ready, JSON.stringify(ctx));
  const G0 = haven(), c0 = {};
  withEnv('CAPABLE_CAPSTONE_WORK', '0', () => CAP.workCapstone(G0, c0, ONLY_CAP));
  ok('control CAPABLE_CAPSTONE_WORK=0: nothing bought, no target', G0.s.buys === 0 && !c0.capCapstoneWork, JSON.stringify(c0));
}
// 2. The pantry cannot carry 8,000 kcal and keep its days: not bought.
{
  const G = haven({ pk: 12000, pd: 6 }), ctx = {};
  CAP.workCapstone(G, ctx, ONLY_CAP);
  ok('a pantry that would fall under its days: not bought', G.s.buys === 0 && ctx.capCapstoneBuyoutShort === 1, JSON.stringify(ctx));
}
// 3. More than the capstone short: no capstone work.
{
  const G = haven(), ctx = {};
  CAP.workCapstone(G, ctx, ONLY_CAP.concat(['only 2 of 3 contests survived']));
  ok('other things short too: no capstone work', G.s.buys === 0 && !ctx.capCapstoneWork);
}
// 4. The charter is closer: three trade bonds, the feast two steps off.
{
  const G = haven({ stage: 2, bonds: 3 }), ctx = {};
  const tg = CAP.workCapstone(G, ctx, ONLY_CAP);
  ok('three trade bonds, the feast two steps off: the trade charter is the target', tg && tg.kind === 'trade_charter' && tg.steps === 1 && ctx.capCapstoneWork === 'trade_charter' && G.s.buys === 0, JSON.stringify(tg && { kind: tg.kind, steps: tg.steps }));
  const comp = require(path.join(ROOT, 'scripts', 'policies', 'competent.js'));
  const on = typeof comp._tradePeerOn === 'function' ? comp._tradePeerOn(ctx) : null;
  ok('competent courts trade peers for that run (and not for one without the target)', on === true && comp._tradePeerOn({}) === false, String(on));
  const G2 = haven({ stage: 2, bonds: 2 }), c2 = {};
  const t2 = CAP.workCapstone(G2, c2, ONLY_CAP);
  ok('two bonds, the feast two steps off: a tie of steps goes to the feast', t2 && t2.kind === 'feast_embassy' && t2.steps === 2, JSON.stringify(t2 && { kind: t2.kind, steps: t2.steps }));
}
// 5. Holding the lesser seat while the target is one step away.
{
  const G = haven({ pk: 12000, pd: 6 });
  ok('the feast one step away: the lesser seat is held', CAP.holdsForFullSeat(G, pv, ONLY_CAP) === true);
  const held0 = withEnv('CAPABLE_CAPSTONE_WORK', '0', () => CAP.holdsForFullSeat(G, pv, ONLY_CAP));
  ok('control CAPABLE_CAPSTONE_WORK=0: no veteran, no hold (the old bot sits)', held0 === false);
  const far = haven({ stage: 2, bonds: 0 });
  ok('both capstones two or more steps away: not held', CAP.holdsForFullSeat(far, pv, ONLY_CAP) === false);
  const late = haven({ day: 130 });
  ok('past the hold horizon: not held', CAP.holdsForFullSeat(late, pv, ONLY_CAP) === false);
}
// 6. Through the Table road itself (tableRoad): the invitation's own shortfall line.
{
  const road = (env) => withEnv('CAPABLE_CAPSTONE_WORK', env, () => {
    const G = haven(), ctx = {};
    let delivered = null, sat = 0;
    G.progState = () => ({});
    G.tablePreview = () => ({ ready: true, fullReady: G.s.delivered === true, seat: G.s.delivered ? 'full' : 'lesser', key: false, overtime: 0, losses: 0, fullShortfall: G.s.delivered ? '' : 'For a full seat, the ledger still wants: ' + ONLY_CAP[0] + '.' });
    G.ladderDeliverCapstone = (kind) => { delivered = kind; G.s.delivered = true; return { ok: true }; };
    G.tableTakeSeat = () => { sat++; return { ok: true }; };
    CAP.tableRoad(G, ctx);
    return { delivered, sat, buys: G.s.buys, ctx };
  });
  const r = road(null);
  ok('tableRoad: the bundle bought and the feast embassy delivered before the seat', r.buys === 1 && r.delivered === 'feast_embassy' && r.ctx.capCapstoneDelivered === 1, JSON.stringify({ buys: r.buys, delivered: r.delivered }));
  const r0 = road('0');
  ok('tableRoad control CAPABLE_CAPSTONE_WORK=0: no capstone delivered', r0.buys === 0 && r0.delivered == null, JSON.stringify({ buys: r0.buys, delivered: r0.delivered, sat: r0.sat }));
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
