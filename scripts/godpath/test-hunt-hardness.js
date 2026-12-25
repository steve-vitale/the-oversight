'use strict';
// What a villager can bring home on a hunt they choose (foodStore.js takeGameNear),
// for every animal in the data. An animal marked `deadly` was let through to anybody,
// because the check knew only `hard` and `medium` (w15 2026-12-25).
const K = require('./lib');
(async () => {
  const T = K.reporter('hunt-hardness'), G = await K.load({ seed: 7 });
  K.newRun(G);
  const ok = (c, label, x) => T.ok(label, c, x === undefined ? '' : JSON.stringify(x));
  const eq = (a, b, label) => ok(JSON.stringify(a) === JSON.stringify(b), label, { got: a, wanted: b });
  const said = [], warn = console.warn; G.say = () => {};
  const vid = G.state.village.roster.find(x => x !== G.villagerId), p = G.vpOf(vid), h = G.gardenHome();
  const spear = (G.data.items.items || G.data.items).find(x => x.id === 'hunting_spear');
  const X = Math.max(1, Math.min(7, h.x + (h.x > 4 ? -2 : 2))), Y = Math.max(1, Math.min(7, h.y));
  // One trip on ground that holds only this animal.
  const trip = (id, armed, tier) => {
    p.equipped = armed ? { melee: Object.assign(JSON.parse(JSON.stringify(spear)), { itemId: 'hunting_spear', units: 1 }) } : {};
    G.occHuntTier = () => tier;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const t = G.tileAt(X + a, Y + b); if (t) t.wildlife = { [id]: 3 }; }
    return G.takeGameNear(vid, X, Y, 'hunt', 6, 0.99, 1).takes > 0;
  };
  const fish = new Set(G.regionFish ? G.regionFish() : []);
  const land = G.data.animals.filter(a => a.calories > 0 && a.waterAffinity !== 'in' && !fish.has(a.id));
  const rank = { easy: 0, medium: 1, hard: 2, deadly: 2 };
  ok(land.length > 80, 'the whole roster is walked', land.length);
  eq(G.data.animals.filter(a => rank[a.difficulty] == null).map(a => a.id), [], 'every animal has a danger word the hunt knows');
  const got = (armed, tier) => land.filter(a => trip(a.id, armed, tier)).map(a => a.id);
  const wrong = (list, max) => list.filter(id => rank[land.find(a => a.id === id).difficulty] > max);
  const bare = got(false, 1), armed = got(true, 1), trade = got(true, 1.5), bareTrade = got(false, 1.5);
  eq(wrong(bare, 0), [], 'empty hands and no trade: only the easy ones');
  eq(wrong(armed, 1), [], 'a spear and no trade: nothing hard or deadly');
  eq(wrong(bareTrade, 1), [], 'a hunter by trade with empty hands: nothing hard or deadly');
  eq(land.map(a => a.id).filter(id => !trade.includes(id)), [], 'control: a hunter by trade with a spear can take every one, so nothing here is out of reach for another reason');
  for (const id of ['amur_tiger', 'lion', 'african_buffalo', 'gray_wolf']) {
    if (!G.data.animals.some(a => a.id === id)) continue;
    ok(!bare.includes(id) && !armed.includes(id) && trade.includes(id), `${id}: an armed hunter by trade, and nobody else`);
  }
  // A word nobody taught the hunt is the hardest there is, and is said once.
  const a = G.data.animals.find(x => x.id === 'cottontail_rabbit') || land.find(x => x.difficulty === 'easy'), was = a.difficulty;
  console.warn = (...x) => said.push(x.map(String).join(' '));
  a.difficulty = 'gruesome';
  const b0 = trip(a.id, false, 1), b1 = trip(a.id, true, 1), b2 = trip(a.id, true, 1.5);
  a.difficulty = was; const back = trip(a.id, false, 1);
  // The same for how it answers a hunter: unknown counts as one that turns on you.
  const fw = a.fleeDifficulty; a.fleeDifficulty = 'gruesome';
  const wound = G.huntDutyWound({ faced: a.id, kcal: 0, gear: 0 }, 0.3, 'steady'); a.fleeDifficulty = fw;
  const none = G.huntDutyWound({ faced: a.id, kcal: 0, gear: 0 }, 0.3, 'steady');
  console.warn = warn;
  ok(!b0 && !b1 && b2, 'a danger word nobody knows counts as the hardest');
  eq(said.filter(x => /gruesome/.test(x) && x.includes(a.id)).length, 2, 'and is reported, once for each field');
  ok(back, 'control: the same animal with its own word is easy again');
  ok(wound > 0 && none === 0, 'an answer nobody knows counts as one that turns on the hunter', { wound, none });
  const w = d => G.preyWariness({ id: 'x', difficulty: d });
  ok(w('deadly') === w('hard') && w('hard') > w('medium') && w('medium') > w('easy'), 'your own stalk: a deadly animal is as wary as a hard one', [w('easy'), w('medium'), w('hard'), w('deadly')]);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
