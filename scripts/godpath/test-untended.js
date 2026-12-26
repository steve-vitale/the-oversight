#!/usr/bin/env node
// test-untended.js: someone lying sick or hurt at Haven with nobody to tend
// them is a standing fact the Haven screen shows while it is true
// (havenLife.js havenUntended; playloop.js the Haven's people line).
// Coordinator 2026-12-25, after the busy-day trace: the medic's leaving line
// scrolled past with everyone else's on a bare-pantry day.
'use strict';
const K = require('./lib');
const T = K.reporter('test-untended');

(async () => {
  const G = await K.load({ seed: +(process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village;
  const H = { x: v.px ?? 4, y: v.py ?? 4 };
  const home = () => { G.map.px = H.x; G.map.py = H.y; };
  home();
  // none with hands that close wounds (the_touch): one of those tends at Haven
  // (campHealerId), so leaving them out keeps "nobody tending" true here.
  const touch = id => { try { return G.magicTarget(id, 'healing.amount', 100) > 100; } catch (e) { return false; } };
  const people = (v.roster || []).filter(id => id !== G.villagerId && !(G.vpOf(id) || {}).dead && !touch(id)).slice(0, 3);
  const gifted = (v.roster || []).filter(id => id !== G.villagerId && touch(id));
  v.nodePos = v.nodePos || {};
  for (const id of gifted) { v.away = v.away || {}; v.away[id] = { purpose: 'forage', sinceDay: G.state.scholar.day, sincePart: 0, duration: 99 }; }
  const [med, pat, other] = people;
  v.nodePos = v.nodePos || {};
  const atHaven = () => { for (const id of people) { v.nodePos[id] = { nx: H.x, ny: H.y }; if (v.away) delete v.away[id]; } };
  for (const id of (v.roster || [])) { const p = G.getPerson(id); if (p && id !== G.villagerId) p.formerOccupation = 'clerk'; }
  G.getPerson(med).formerOccupation = 'nurse'; v.medicDuty = med;
  v.sick = {}; v.health = v.health || {}; for (const id of (v.roster || [])) if (id !== G.villagerId) v.health[id] = 100;
  atHaven();
  const ids = () => (G.havenUntended() || []).map(u => u.vid + ':' + u.why);

  T.ok('nobody hurt: nothing to show', ids().length === 0, JSON.stringify(ids()));
  v.health[pat] = 60;
  T.ok('hurt, the medic at Haven: tended, nothing to show', G.medicDutyHolder() === med && ids().length === 0, JSON.stringify({ holder: G.medicDutyHolder(), u: ids() }));
  v.away = v.away || {}; v.away[med] = { purpose: 'forage', sinceDay: G.state.scholar.day, sincePart: 0, duration: 4 };
  // The bearer who can tend counts too (campHealerId returns them): tended.
  // Then this bearer is made one who cannot, for the rest.
  const ha = G.hasAbility;
  const medHands = id => /^(triage|field_medicine|herbal_remedy)$/.test(id);
  G.hasAbility = function (id) { return medHands(id) ? true : ha.call(this, id); };
  T.ok('the medic out, the player able to tend: tended, nothing to show', G.campHealerId('haven') === G.villagerId && ids().length === 0, JSON.stringify({ healer: G.campHealerId('haven'), u: ids() }));
  G.hasAbility = function (id) { return medHands(id) ? false : ha.call(this, id); };
  T.ok('the medic out: the hurt one is shown, by name', ids().join() === pat + ':hurt' && G.havenUntended()[0].name === G.firstRef(pat), JSON.stringify({ u: G.havenUntended(), healer: G.campHealerId('haven'), me: G.villagerId }));
  // someone else at Haven who can tend (trained, not on duty): not untended
  G.getPerson(other).formerOccupation = 'doctor';
  T.ok('the medic out but a doctor at Haven: tended, nothing to show', G.campHealerId('haven') === other && ids().length === 0, JSON.stringify({ healer: G.campHealerId('haven'), u: ids() }));
  G.getPerson(other).formerOccupation = 'clerk';
  v.sick[other] = { severity: 1 };
  T.ok('a fever too: both, sick said as sick', ids().includes(other + ':sick') && ids().length === 2, JSON.stringify(ids()));
  G.map.px = (H.x + 3) % 9;
  T.ok('the player away from Haven: not known, not shown', ids().length === 0, JSON.stringify(ids()));
  home();
  delete v.away[med]; v.sick = {};
  T.ok('the medic home again: it ends', ids().length === 0, JSON.stringify(ids()));

  // through the post rule (agent/w12-posts): a selfish medic on a bare day
  // leaves the one at 60. On a branch without the post rule the medic does
  // not go out for food, and the section is skipped (the medic-away case
  // above is the same fact, set by hand).
  if (typeof G.objPostRead === 'function') {
    const p = G.getPerson(med); p.personality = p.personality || {}; p.personality.sharing = 'selfish';
    v.pantry = [];
    atHaven();
    Object.assign(G.objOf(med), { kind: 'FORAGE', purpose: 'forage', state: 'ready', indoor: false, tx: H.x, ty: Math.max(0, H.y - 1), companion: null, targetVid: null, solo: true, tightened: false });
    const d0 = G.objDanger; G.objDanger = () => ({ verdict: 'go' });
    try { G.objMaybeDepart(med, G.npcNode(med), true, H.x, H.y); } finally { G.objDanger = d0; }
    T.ok('a selfish medic goes out on a bare day, leaving them', !!(v.away || {})[med], JSON.stringify(G.objOf(med)));
    T.ok('and the screen fact holds while they are out', ids().join() === pat + ':hurt', JSON.stringify(ids()));
  }
  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
