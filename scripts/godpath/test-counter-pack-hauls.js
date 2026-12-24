'use strict';
// The counter never says "Food, ready to eat." over an empty counter, and
// with nothing raw on it, unpacking your pack is a real choice it offers.
// Blind play 2026-12-23 met it on day 1: Forage at Haven (an evening
// choice) leaves the hauls in the pack (only a walk home unpacks them), and
// the counter card read "Food, ready to eat." with no buttons, its one real
// press ("Unpack hauls onto the counter") hidden under More.
// Real route: a new run, Haven's own Forage action (areaActions ->
// areaPrepare -> cellInteract, as the play loop presses it). The card's
// up-front choices are drawn in playloop.js (browser); this proves what the
// engine gives it.
const K = require('./lib'), T = K.reporter('counter pack hauls');
(async () => {
  const G = await K.load({ seed: 20261223 });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village;
  G.state.activeContest = null; G.pendingEncounter = false; G.pendingMonsterId = null;
  G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
  s.prepStash = [];
  if (G.exitBuilding && (G.areaActions() || []).some(a => a.label === 'Step outside')) G.exitBuilding();
  T.ok('the scene is at Haven', G.atCamp());
  const forage = (G.areaActions() || []).filter(a => a.label === 'Forage');
  T.ok('Haven offers Forage', forage.length > 0, (G.areaActions() || []).map(a => a.label));
  const packed = () => (s.inventory || []).filter(it => it && G.isUnprocessed(it)).length;
  for (const a of forage) { if (packed()) break; if (G.areaPrepare(a.cx, a.cy)) G.cellInteract(a.cx, a.cy); }
  T.ok('foraging at Haven leaves an unprocessed haul in the pack', packed() > 0, (s.inventory || []).map(it => it.name));
  T.ok('nothing raw is on the counter yet', !G.prepStash().some(it => it && G.isUnprocessed(it)));
  const ready = G.prepStash().some(it => it && G.isFinishedFood(it));
  const c = G.counterOptions();
  T.ok('the counter card has something to show', !!c, c);
  T.ok('no item: the card says what is there', c && c.item === null && typeof c.head === 'string' && c.head.length > 0, c && c.head);
  T.ok('it names the pack, not ready food, when no finished food is on the counter', c && !ready && /^In your pack: .+, not food yet\.$/.test(c.head) && !/ready to eat/i.test(c.head), c && c.head);
  const stage = c && (c.batch || []).find(o => o.verb === 'stage');
  T.ok('Unpack hauls onto the counter is a live choice (not blocked)', !!stage && !stage.blocked, c && c.batch);
  G.counterDo('stage', -1);
  T.ok('pressing it puts the haul on the counter and empties the pack of it', packed() === 0 && G.prepStash().some(it => it && G.isUnprocessed(it)));
  const c2 = G.counterOptions();
  T.ok('then the counter shows the haul itself with its choices', c2 && c2.item && c2.options.length > 0, c2 && c2.options);

  // Finished food alone still reads as food, ready.
  K.newRun(G);
  G.map.px = G.state.village.px ?? 4; G.map.py = G.state.village.py ?? 4;
  G.state.scholar.inventory = []; G.state.scholar.prepStash = [];
  G.counterDo('hands', 'off');
  G.state.scholar.prepStash.push({ name: 'Stinging Nettle', plantId: 'stinging_nettle', foodKind: 'plant', foodState: 'cooked', edible: true, safe: true, units: 4, kcalEach: 17, kg: 0.05, spoilDay: G.state.scholar.day + 5 });
  const c3 = G.counterOptions();
  T.ok('a cooked batch on the counter: the card says food, ready to eat', c3 && c3.item === null && c3.head === 'Food, ready to eat.', c3 && c3.head);
  T.done();
})().catch(e => { console.error(e.stack || e); process.exitCode = 1; });
