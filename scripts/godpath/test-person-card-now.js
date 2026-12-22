'use strict';
// WHAT IS HAPPENING NOW COMES FIRST ON A PERSON'S CARD (havenLife.js
// havenPersonActs; Steve: "One mobile screen."). At 390x736 the person card's
// list showed Talk, Give food and Ask about, and "Stand up to ..." and
// Confront sat below the fold (w12 phone pass 2026-12-21). The card's verbs
// come back with standing up to the one they fear first, the story they carry
// about you next, and every other verb in its old order. The muster card says
// its neighbours at the door in words ("a party", "2 parties").
// Controls: a person with neither keeps the old order exactly; the order is
// the only change (the same verbs come back). The layout itself is proven in
// the browser (evidence/2026-12-21/w12-one-screen).
const K = require('./lib'), T = K.reporter('person-card-now');

(async () => {
  const G = await K.load({ seed: 20261221 });
  K.newRun(G);
  const v = G.state.village;
  const people = (v.roster || []).filter(id => id !== G.villagerId);
  T.ok('three people at Haven', people.length >= 3, String(people.length));
  const [a, b, c] = people;

  // control first: nobody is holding anyone, nobody carries a story
  const plain = G.havenPersonActs(b).map(x => x.id);
  T.ok('control: with nothing happening, Talk leads the card as before', plain[0] === 'talk' && !plain.includes('standup') && !plain.includes('confront'), plain.join(','));

  // a hold the lead knows of, and a story about the lead that b carries
  G.darkSummary();
  v.dark.tribute = {}; v.dark.tribute[b] = { by: a, since: G.state.scholar.day, paid: 400, days: 1, known: [G.villagerId] };
  G.addFear(b, a, 40);
  v.gossip = v.gossip || [];
  v.gossip.push({ id: 'now1', pk: { [b]: 1 }, heard: [b], dims: { who: G.villagerId, kind: -5 }, distortion: 2, day: G.state.scholar.day });
  const acts = G.havenPersonActs(b).map(x => x.id);
  T.ok('"Stand up to ..." comes first, the story they carry next', acts[0] === 'standup' && acts[1] === 'confront', acts.join(','));
  const rest = acts.filter(id => id !== 'standup' && id !== 'confront');
  T.ok('every other verb keeps its order, and none is lost', JSON.stringify(rest) === JSON.stringify(plain.filter(id => rest.includes(id))) && plain.every(id => acts.includes(id)), `${plain.join(',')} -> ${acts.join(',')}`);
  // control: someone else's card is untouched
  const other = G.havenPersonActs(c).map(x => x.id);
  T.ok('control: a person with neither keeps the old order', other[0] === 'talk' && !other.includes('standup'), other.join(','));

  // the muster card's neighbours at the door, in words
  const w4 = (G.data.monsters || []).find(m => (m.wave || 1) === 4);
  const hx = v.px ?? 4, hy = v.py ?? 4;
  G.state.worldMonsters = []; G.spawnWorldMonster(w4, hx + 2, hy, {}); G.shelterMusterCheck();
  const musterText = () => ((G.havenAsks() || []).find(x => x.eyebrow === 'Mustered') || {}).text || '';
  G.state.aidCrisis = { name: 'x', helpAtDoor: [{ id: 'n1' }] };
  T.ok('one party at the door reads "a party of neighbours"', /a party of neighbours at the door/.test(musterText()), musterText());
  G.state.aidCrisis = { name: 'x', helpAtDoor: [{ id: 'n1' }, { id: 'n2' }] };
  T.ok('two read "2 parties of neighbours"', /2 parties of neighbours at the door/.test(musterText()), musterText());
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
