'use strict';
// SIEGE WOOD, LAID IN ON SIGHT (w12 2026-12-27, from w6's find). On seeds
// 90815/90816 every fireless night came in a siege, with the beast within
// reach of the woodlot, and the pile held 0-4 logs against 3-4 burned a
// night. Before this, Haven laid in fire.musterKeepDays of wood only once a
// muster held (the beast within 2) and the yard was still open; a beast seen
// on the ground Haven watches (3 tiles, the muster's stand-down reach) was
// not laid in for, and the mending went ahead of the wood. Now a Haven that
// sees a wave-4+ beast there lays in the same siege stock while the woodlot is
// open, and while it lays in for a siege the wood goes ahead of the mending.
// No dice and no new numbers: the reach is the muster's own, the stock is
// musterKeepDays. PREPARED: a village at home, no muster, the hearth lit, the
// pile at the ordinary keep (fire.keepDays of the hearth's burn), a wave-4
// beast placed by hand; each case runs one real havenUpkeepDay.
//   a beast 3 tiles off: laid in for a siege (the pile is topped up to the
//     siege stock), and it is said why (out.siege 'seen')
//   control: no beast, the same pile: no cutting (the ordinary keep is met)
//   control: a beast 4 tiles off (beyond the watched ground): no cutting
//   control: a wave-3 beast 3 tiles off (Haven does not muster for it): none
//   mustered with the yard open: laid in as before (out.siege 'muster')
//   a beast within the yard's reach: the woodlot is shut, nothing is cut
//   laying in for a siege, the wood goes ahead of the mending; without a
//     beast the mending goes first (the old order)
//   no roll: the same day under any Math.random cuts the same
// Usage: node scripts/godpath/test-siege-wood.js
const K = require('./lib'), T = K.reporter('siege-wood');

(async () => {
  const G = await K.load({ seed: 93017 });
  K.newRun(G);
  const v = G.state.village, s = G.state.scholar;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  const people = G.npcIds().filter(id => id !== G.villagerId);
  T.ok('a village with people', people.length >= 6, `${people.length}`);
  v.health = v.health || {}; v.away = {}; v.sick = {}; v.party = [];
  for (const id of people) v.health[id] = 100;
  const mats = G.stashState().materials;
  G.havenColdNow = () => false;
  const f = G.data.havenWork.fire;
  const burn = G.havenHearthBurn(s.day).logs;
  const mon = (G.data.monsters || []).filter(m => !m.titan && !m.waterAffinity);
  const w4 = mon.find(m => (m.wave || 1) === 4), w3 = mon.find(m => (m.wave || 1) === 3);
  T.ok('a wave-4 and a wave-3 beast to place', !!w4 && !!w3, `${w4 && w4.id} ${w3 && w3.id}`);
  const place = (def, d) => {
    G.state.worldMonsters = [];
    if (!def) return;
    const tx = Math.min(8, hx + d) === hx + d ? hx + d : hx - d;
    G.spawnWorldMonster(def, tx, hy, {});
  };
  const day = (o) => {
    o = o || {};
    delete v.shelterMustered; v.sheltered = {};
    if (o.muster) v.shelterMustered = { since: s.day, threat: 'test', wave: 4 };
    v.hearth = { cold: false, owed: 0 }; v.water = Object.assign({}, v.water || {}, { dirty: 0 });
    v.havenWork = { wear: o.wear || 0 };
    v.wood = o.pile != null ? o.pile : Math.ceil(burn * (f.keepDays || 3)); mats.wood = 0; mats.branch = 0;
    place(o.def === undefined ? w4 : o.def, o.d);
    const w0 = v.wood;
    const out = G.havenUpkeepDay();
    return { cut: out.cut, siege: out.siege || null, w0, w1: v.wood, wood: out.workers.filter((id, i) => i < out.workers.length).length, mended: out.mended, out };
  };
  const stock = Math.ceil(burn * (f.musterKeepDays || 6));

  T.section('a beast seen on the ground Haven watches');
  const seen = day({ d: 3 });
  T.ok('a wave-4 beast 3 tiles off, no muster: wood is cut for a siege', seen.cut > 0 && seen.siege === 'seen' && seen.w1 >= stock - burn, JSON.stringify(seen) + ' stock ' + stock);
  const none = day({ def: null });
  T.ok('control: no beast, the same pile: nothing cut (the ordinary keep is met)', none.cut === 0 && !none.siege, JSON.stringify(none));
  const far = day({ d: 4 });
  T.ok('control: a wave-4 beast 4 tiles off (beyond the watched ground): nothing cut', far.cut === 0 && !far.siege, JSON.stringify(far));
  const small = day({ def: w3, d: 3 });
  T.ok('control: a wave-3 beast 3 tiles off (no muster for it): nothing cut', small.cut === 0 && !small.siege, JSON.stringify(small));

  T.section('the muster, as before');
  const must = day({ muster: true, d: 2 });
  T.ok('mustered with the yard open: laid in for the siege', must.cut > 0 && must.siege === 'muster', JSON.stringify(must));
  const shut = day({ muster: true, d: 1 });
  T.ok('control: the beast within the yard\'s reach: the woodlot is shut, nothing cut', shut.cut === 0 && !shut.siege, JSON.stringify(shut));

  T.section('wood ahead of the mending while laying in');
  // Few hands: the job order decides who works. Wear for mending, a pile
  // under the siege stock but over the ordinary keep.
  const hands0 = G.havenUpkeepHands;
  G.havenUpkeepHands = function (d) { return hands0.call(this, d).slice(0, 2); };
  const wear = (G.data.havenWork.mend.perWorkerDay || 14) * 3;
  const mSeen = day({ d: 3, wear });
  const mNone = day({ def: null, wear, pile: Math.ceil(burn * (f.keepDays || 3)) - 1 });
  G.havenUpkeepHands = hands0;
  T.ok('a beast seen: the one hand who works cuts wood, the mending waits', mSeen.cut > 0 && mSeen.mended === 0, JSON.stringify({ cut: mSeen.cut, mended: mSeen.mended }));
  T.ok('control: no beast, wood short of the keep: the mending goes first (the old order)', mNone.mended > 0 && mNone.cut === 0, JSON.stringify({ cut: mNone.cut, mended: mNone.mended }));

  T.section('no roll');
  const rnd = Math.random, cuts = [];
  for (const x of [0, 0.5, 0.999]) { Math.random = () => x; cuts.push(day({ d: 3 }).cut); }
  Math.random = rnd;
  T.ok('the same day under any Math.random cuts the same', cuts.every(c => c === cuts[0]) && cuts[0] > 0, JSON.stringify(cuts));
  T.done();
})().catch(e => { console.error(e); process.exit(2); });
