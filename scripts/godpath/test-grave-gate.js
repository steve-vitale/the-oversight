#!/usr/bin/env node
// Grave gate (w10 2026-12-27, vile-need panel follow-up): Rob the Dead is not
// offered, and not charged for, on a body already stripped. The old gate
// (_graveRobberCorpse) took any unburied body in reach; lootCorpse then said
// "Nothing left worth taking" after the 20 minutes were paid. The vile-need
// panel (92601-92616) saw 97 such refusals. Same for a body whose first thing
// the pack can't take (takeAll stops at the first item that doesn't fit).
// PREPARED: a fresh run, grave_robber in a slot, an animal body placed by hand
// on the bearer's own cell. Controls: a body with things on it is offered and
// robbed (the gate is not just shut); a stripped body beside a full one leaves
// the full one offered.
'use strict';
const K = require('./lib'), T = K.reporter('grave-gate');
(async () => {
  const G = await K.load({ seed: 12 });
  let s, n = 0;
  function fresh() {
    K.newRun(G);
    s = G.state.scholar; s.day = 20; s.kcal = 2500; s.health = 100;
    G.state.corpses = [];
    K.giveAbility(G, 'grave_robber', { force: true });
  }
  function body(items) {
    const c = { id: 'test_body_' + (++n), kind: 'monster', name: 'Coyote', monsterName: 'Coyote', node: { x: G.map.px, y: G.map.py }, mx: s.mx ?? 4, my: s.my ?? 4, dayDied: s.day, items };
    G.corpses().push(c);
    return c;
  }
  const things = () => [{ name: 'Coyote hide', plantId: 'hide_coyote', kg: 0.8, units: 1 }, { name: 'Coyote meat', plantId: 'meat_coyote', kg: 0.5, units: 1, kcalEach: 300 }];
  const offer = () => (G.activatableAbilities() || []).find(a => a.id === 'grave_robber.rob_grave');
  // Time charged: the sum of the action clock ticks this press asked for.
  function press() {
    let ticks = 0; const o = G.tickAction;
    G.tickAction = function (k) { if (!this.tbfight && !this._ticking) ticks += Math.max(0, Math.round(k || 1)); return o.apply(this, arguments); };
    const said = K.captureSays(G);
    let r;
    try { r = G.useAbility('grave_robber', 'rob_grave'); } finally { G.tickAction = o; said.restore(); }
    return { r, ticks, said: said.join(' | ') };
  }

  T.section('control: a body with things on it is offered and robbed');
  fresh();
  const c1 = body(things());
  const a1 = offer();
  T.ok('offered', a1 && a1.available === true, JSON.stringify(a1));
  const p1 = press();
  T.ok('robbed: both things taken, time charged', p1.r === true && c1.looted === true && p1.ticks > 0, JSON.stringify(p1));

  T.section('a stripped body: not offered, not charged');
  const a2 = offer();
  T.ok('the button is off and says why', a2 && a2.available === false && a2.why === 'The body here is already stripped.', JSON.stringify(a2));
  const p2 = press();
  T.ok('a press is refused with that reason and no time charged', p2.r === false && p2.ticks === 0 && /already stripped/.test(p2.said), JSON.stringify(p2));
  T.ok('the after-the-fact refusal is never reached', !/Nothing left worth taking/.test(p2.said), JSON.stringify(p2));

  T.section('control: a stripped body beside a full one');
  body(things());
  const a3 = offer();
  T.ok('the full one is offered past the stripped one', a3 && a3.available === true, JSON.stringify(a3));
  const p3 = press();
  T.ok('and robbed', p3.r === true && p3.ticks > 0, JSON.stringify(p3));

  T.section('a body whose first thing the pack can\'t take');
  fresh();
  body([{ name: 'Elk quarter', plantId: 'meat_elk', kg: 400, units: 1 }]);
  const a4 = offer();
  T.ok('the button is off and says the pack can\'t take it', a4 && a4.available === false && /pack can't take/.test(a4.why || ''), JSON.stringify(a4));
  const p4 = press();
  T.ok('a press is refused, no time charged', p4.r === false && p4.ticks === 0, JSON.stringify(p4));

  T.section('no body at all');
  fresh();
  const a5 = offer();
  T.ok('the button is off: no body in reach', a5 && a5.available === false && a5.why === 'No body in reach to rob.', JSON.stringify(a5));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
