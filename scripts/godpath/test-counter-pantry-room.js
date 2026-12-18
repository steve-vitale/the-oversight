'use strict';
// The counter offers "Into the pantry" only when it would put something
// there (decisions, not chores: Steve 2026-12-17, "We want the player making
// decisions, not just grinding out resources constantly"). The 2026-12-17
// audit found 9 of 10 presses of it moved nothing: the pantry was full and
// the button stayed. A full pantry is said on the counter instead.
// Prepared scene (labelled): a new run, the bearer at Haven, one cooked
// batch on the counter, the pantry filled with real pantry items.
const K = require('./lib'), T = K.reporter('counter pantry room');
(async () => {
  const G = await K.load({ seed: 20261217 });
  const fresh = () => {
    K.newRun(G);
    const s = G.state.scholar, v = G.state.village;
    s.inventory = []; s.prepStash = []; s.day = 10; s.health = 100; s.kcal = 2400;
    G.state.activeContest = null; G.pendingEncounter = false; G.pendingMonsterId = null;
    v.pantry = []; v.pantryKcal = 0;
    G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
    // The bearer's own Into the pantry: Haven's hands are told to leave the
    // counter alone (with hands free they shelve it themselves; that is
    // scripts/godpath/test-counter-hands.js).
    G.counterDo('hands', 'off');
    s.prepStash.push({ name: 'Stinging Nettle', plantId: 'stinging_nettle', foodKind: 'plant', foodState: 'cooked', edible: true, safe: true, units: 4, kcalEach: 17, kg: 0.05, spoilDay: s.day + 5 });
    return s;
  };
  const fill = (left) => {
    const v = G.state.village, cap = G.pantryCapKcal();
    const kcal = Math.max(0, cap - left);
    const units = Math.floor(kcal / 500);
    if (units > 0) G.pantryAdd({ name: 'Smoked venison', plantId: 'meat_deer', foodKind: 'meat', foodState: 'preserved', edible: true, safe: true, units, kcalEach: 500, kg: 0.3, spoilDay: 9999 });
    const rest = Math.round(kcal - units * 500);
    if (rest > 0) G.pantryAdd({ name: 'Smoked venison', plantId: 'meat_deer', foodKind: 'meat', foodState: 'preserved', edible: true, safe: true, units: 1, kcalEach: rest, kg: 0.1, spoilDay: 9999 });
    return G.pantryCapKcal() - G.pantryKcal();
  };

  let s = fresh();
  T.ok('the scene is at Haven with the counter in reach', G.atCamp() && !!G.counterOptions());
  let c = G.counterOptions();
  T.ok('room in the pantry: Into the pantry is offered, nothing said about a full pantry', !!c.putAway && c.putAway.verb === 'putaway' && !c.full, JSON.stringify(c && { putAway: c.putAway, full: c.full }));
  const before = G.pantryKcal();
  G.counterDo('putaway', -1);
  T.ok('pressing it puts the batch in the pantry and clears it from the counter', G.pantryKcal() === before + 68 && !G.prepStash().some(it => it.name === 'Stinging Nettle'));

  s = fresh();
  const left = fill(30);
  T.ok('prepared: the pantry holds real items to within 30 kcal of its cap', left >= 0 && left <= 30 && G.state.village.pantry.length >= 1, 'room ' + left);
  c = G.counterOptions();
  T.ok('a full pantry: no Into the pantry button', c && !c.putAway, JSON.stringify(c && c.putAway));
  T.ok('a full pantry is said on the counter', c && /pantry is full/.test(c.full || ''), c && c.full);
  T.ok('the batch still has its real choices on the counter (pack it for the road)', c && (c.batch || []).some(b => b.verb === 'packfood'));
  const pantry0 = G.pantryKcal(), stash0 = JSON.stringify(G.prepStash());
  G.counterDo('putaway', -1);
  T.ok('the engine still refuses honestly when pressed by another route: nothing moves', G.pantryKcal() === pantry0 && JSON.stringify(G.prepStash()) === stash0);

  s = fresh();
  fill(100);
  c = G.counterOptions();
  T.ok('room for this batch but not much more: it is offered again', !!(c && c.putAway) && !c.full);

  T.done();
})().catch(e => { console.error(e.stack || e); process.exitCode = 1; });
