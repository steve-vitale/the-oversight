// test-cistern-water: water you carried home can go into Haven's cistern, and
// when it runs short someone can be asked to fetch it (blind study 1 item K,
// 2026-12-23: "I'm carrying water. How do I give it to them?"). Pressed through
// the evening's own rows (havenGatherings / havenGatherDo).
//
// Run: node scripts/godpath/test-cistern-water.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-cistern-water');

(async () => {
  const G = await K.load({ seed: 84103, narration: true });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village, h = G.favorHomePoint();
  G.map.px = h.x; G.map.py = h.y;
  const row = id => G.havenGatherings().find(x => x.id === id);
  const water = (clean, dirty) => { v.water = { clean, dirty }; };
  const bottles = (...q) => { s.water = q.map(x => ({ liters: 1, quality: x, source: 'creek' })); };
  const cap = G.waterCapL();

  T.section('pouring');
  water(5, 2); bottles();
  T.ok('nothing carried, no row', !row('pour'));
  bottles('clean', 'risky', 'risky');
  T.ok('the row says how much and what still needs boiling', !!row('pour') && /3L/.test(row('pour').label) && /2L of it needs boiling/.test(row('pour').sub), JSON.stringify(row('pour')));
  T.ok('it sits on the Stores line', G.havenFireLines().haven.stores.some(x => x.id === 'pour'));
  let r = G.havenGatherDo('pour');
  T.ok('clean goes in clean, risky goes in to be boiled, bottles empty', r.ok && v.water.clean === 6 && v.water.dirty === 4 && s.water.length === 0, JSON.stringify([v.water, s.water]));
  water(cap - 2, 0); bottles('risky', 'clean', 'clean', 'risky');
  G.havenGatherDo('pour');
  T.ok('only what fits: the clean first, the rest stays with you', v.water.clean === cap && v.water.dirty === 0 && s.water.length === 2 && s.water.every(b => b.quality === 'risky'), JSON.stringify([v.water, s.water]));
  T.ok('a full cistern offers nothing', !row('pour'));
  water(5, 0); bottles('risky'); s.water[0].favorId = 'joint';
  T.ok('water of an unfinished joint trip is that trip\'s', !row('pour'));
  bottles('risky'); G.map.px = h.x + 3;
  T.ok('away from Haven there is no cistern to pour into', !G.waterToPour().bottles.length);
  G.map.px = h.x; bottles();

  T.section('asking');
  const ids = v.roster.filter(id => id !== G.villagerId);
  v.assignments = {}; v.trust = v.trust || {}; v.health = v.health || {};
  for (const id of ids) { v.trust[id] = 5; v.health[id] = 100; }
  water(2 * v.roster.length * 4, 0);
  T.ok('with nights of water in, nobody is asked', !row('fetchwater'), JSON.stringify(G.havenStoresDays()));
  water(1, 0);
  let f = row('fetchwater');
  T.ok('short, and nobody trusts you: the row says so and is closed', f && f.ok === false && /on your word/.test(f.why), JSON.stringify(f));
  const best = ids.slice().sort((a, b) => G.villagerCompetence(b, 'water') - G.villagerCompetence(a, 'water') || (a < b ? -1 : 1))[0];
  for (const id of ids) v.trust[id] = 80;
  f = row('fetchwater');
  T.ok('short, with people who trust you: it names the one best at it', f && f.ok && f.label === `Ask ${G.callName(best)} to fetch water`, JSON.stringify([f, best]));
  r = G.havenGatherDo('fetchwater');
  T.ok('asked, they take it as their work', r.ok && (v.assignments[best] || {}).task === 'water', JSON.stringify(v.assignments));
  T.ok('one is enough: the row goes', !row('fetchwater'));
  // An asked run walks to water they know (w12 2026-12-26): Haven knows its
  // creek the way play teaches it, one who stood there told at the hearth.
  K.hallKnowsWater(G);
  const before = v.water.dirty;
  G.resolveOneAssignment(best, v.assignments[best]);
  T.ok('and their work brings creek water in', v.water.dirty > before, JSON.stringify(v.water));

  T.section('a no');
  v.assignments = {}; water(1, 0);
  const real = G.checkObedience; G.checkObedience = () => ({ ok: false, reason: 'Not today.' });
  r = G.havenGatherDo('fetchwater');
  G.checkObedience = real;
  f = row('fetchwater');
  T.ok('a no stands for the day: the next one is somebody else', !r.ok && f && !f.label.includes(G.callName(best) + ' '), JSON.stringify(f));
  s.day += 1;
  T.ok('tomorrow they can be asked again', row('fetchwater').label.includes(G.callName(best)), JSON.stringify(row('fetchwater')));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
