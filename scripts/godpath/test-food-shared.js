// test-food-shared: food counts as shared when it reaches another village, not
// when you put your own finds in your own pantry (blind study 1 item O,
// 2026-12-23: "for the winter you fed us" came on day 1, earned by putting
// food away). The text itself is kept, and names a village you really fed.
//
// Run: node scripts/godpath/test-food-shared.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-food-shared');

(async () => {
  const G = await K.load({ seed: 84104, narration: true });
  let s, v, ov;
  const food = (units, kcal) => ({ name: 'Prepared meal', units, kcalEach: kcal || 500, foodKind: 'plant', foodState: 'ready', safe: true, edible: true, kg: 0.1, spoilDay: 100 });
  const fresh = () => {
    K.newRun(G); s = G.state.scholar; v = G.state.village; s.inventory = []; s.prepStash = []; s.insideHaven = true;
    ov = G.state.otherVillages[0]; G.catchUpSim(ov); v.pantry = [food(60)]; G.log = [];
    G.ledger().foodShared = 0; G.progState().fedVillages = {};
  };
  const shared = () => G.ledger().foodShared || 0;
  const heard = () => (G.log || []).some(l => /for the winter you fed us/.test(String(l.text || l)));

  T.section('your own pantry');
  fresh();
  for (let i = 0; i < 8; i++) { s.inventory = [food(4)]; G.donateToPantry(0); }
  T.ok('eight armfuls put by at home: nothing was shared outward', shared() === 0 && !heard(), shared());
  s.prepStash = [food(12)]; G.putAwayFinished();
  T.ok('nor by shelving what you cooked', shared() === 0, shared());
  T.ok('the pantry still thanks you for it (gives, trust)', v.gives[G.villagerId] >= 16000, v.gives[G.villagerId]);
  s.inventory = [food(4)];
  const mate = v.roster.find(id => id !== G.villagerId);
  G.giveFood(mate, 'meal');
  T.ok('feeding one of your own is living together, not sharing outward', shared() === 0, shared());

  fresh(); G.progState().ledgerBeatsFired = {}; G.progState().ledgerQueue = [];
  G.ledgerAdd('foodShared', 6); // six people taught: the food truth, but nobody fed
  G.flushLedgerBeats();
  T.ok('teaching alone never earns "the winter you fed us"', !heard());
  G.aidVillage(ov.id, 3000);
  T.ok('the first food that really arrives does', heard());

  T.section('another village');
  fresh();
  G.aidVillage(ov.id, 3000);
  T.ok('aid that arrives counts, by what arrived', shared() === 3 && G.progState().fedVillages[ov.id] === 3000, [shared(), G.progState().fedVillages]);
  G.aidVillage(ov.id, 12000);
  T.ok('one delivery counts five at most', shared() === 8, shared());
  T.ok('the text is heard once enough has gone out, from the village you fed', heard() && G.log.some(l => String(l.text || l).includes('A mother from ' + ov.name)), G.log.filter(l => /mother/.test(String(l.text || l))).map(l => l.text || l));
  fresh();
  v.pantry = [];
  G.aidVillage(ov.id, 3000);
  T.ok('control: aid from a bare pantry is not aid', shared() === 0);
  fresh();
  G.map.px = ov.x; G.map.py = ov.y; s.inventory = [food(4)];
  G.villageShareFood(ov.id, { giftKcal: 1500 });
  T.ok('a gift laid down at their fire counts', shared() >= 1 && G.progState().fedVillages[ov.id] >= 700, [shared(), G.progState().fedVillages]);
  fresh();
  G.state.pendingBeg = { villageId: ov.id, amount: 2000, speaker: 'Ana' };
  G.answerBeg('give');
  T.ok('a beggar answered counts once', shared() === 2, shared());

  T.section('what the Table says of it');
  {
    const why = () => { const p = G.tableEarnedPaths().find(x => x.id === 'indispensable'); return p && p.why; };
    fresh(); G.ledger().foodShared = 37; G.ledger().brokerage = 5;
    const seat = G.tableSeat; G.tableSeat = () => ({ seat: 'full', detail: {} });
    T.ok('the teacher line has no number in it', /You taught the trick — they need the teacher/.test(why() || '') && !/\d/.test(why()), why());
    G.fedVillage(ov.id, 2000);
    T.ok('and says you fed people once you have', /you fed people with it/.test(why() || ''), why());
    G.tableSeat = seat;
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
