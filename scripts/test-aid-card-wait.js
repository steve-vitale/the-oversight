'use strict';
// AN AID CARD WAITS AS A BEGGAR DOES (w12 2026-12-26). The aid offer and the
// aid beg used to stay open forever: only an answer closed them. Now the one
// waiting rule (villageAgency.js fireWaitOver: two days at your fire, then
// they walk home) closes them too, through the real day tick:
//   - open one day: still waiting; two days: gone;
//   - the offered food was never in Haven's stores and goes home with them
//     (their pantry and Haven's both unchanged);
//   - being left standing costs what the unanswered beg costs (opinion -4);
//   - said once, and only if the player was at Haven to see them go;
//   - a card from an older save (no waitsAtFire) closes on the next dawn
//     with no penalty and no line;
//   - the begging speaker (pendingBeg) still walks on the same rule.
// A control turns the waiting rule off and shows the card would stay, so
// the cases can tell the rule apart from its absence.
// Usage: node scripts/test-aid-card-wait.js
const K = require('./godpath/lib'), T = K.reporter('aid-card-wait');

const pantryKcal = (G) => ((G.state.village || {}).pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0);

function neighbour(G) {
  G.state.otherVillages = G.state.otherVillages || [];
  let ov = G.state.otherVillages.find(x => x && x.id);
  if (!ov) { ov = { id: 'ov_test', name: 'Testford', pantryKcal: 30000, opinion: 0 }; G.state.otherVillages.push(ov); }
  ov.opinion = 0; ov.pantryKcal = 30000;
  return ov;
}
function setDay(G, d) { G.state.scholar.day = d; }
function home(G, yes) {
  const v = G.state.village || {}; const hx = v.px ?? 4, hy = v.py ?? 4;
  G.map.px = hx; G.map.py = hy;
  if (!yes) { G.map.px = Math.min(8, hx + 3); G.map.py = Math.min(8, hy + 2); if (Math.abs(G.map.px - hx) + Math.abs(G.map.py - hy) <= 1) G.map.px = Math.max(0, hx - 3); }
}
// the real path: the day tick (safetyNetsDayTick rides endDay); the offer and
// beg cooldowns are pushed out so no new card opens in the test window.
function tick(G, d) {
  setDay(G, d);
  G.state.aidOfferCdDay = d + 100; G.state.aidBegCdDay = d + 100;
  G.safetyNetsDayTick();
}

(async () => {
  const G = await K.load({ seed: 72611 });
  K.newRun(G);
  const ov = neighbour(G);
  const d0 = Math.max(10, G.state.scholar.day || 0);

  for (const kind of ['offer', 'beg']) {
    for (const here of [true, false]) {
      T.section(`${kind}, player ${here ? 'at Haven' : 'away'}`);
      neighbour(G);
      const st = G.state;
      st.pendingAidOffer = null; st.pendingAidBeg = null;
      if (kind === 'offer') st.pendingAidOffer = { villageId: ov.id, kind: 'food', amount: 2000, face: 'Mara', offerDay: d0, waitsAtFire: true };
      else st.pendingAidBeg = { villageId: ov.id, kind: 'food', amount: 1500, face: 'Mara', begDay: d0, waitsAtFire: true };
      const key = kind === 'offer' ? 'pendingAidOffer' : 'pendingAidBeg';
      home(G, here);
      const pk0 = pantryKcal(G), ovk0 = ov.pantryKcal;
      const says = K.captureSays(G);
      tick(G, d0 + 1);
      T.ok(`${kind}: open one day, still waiting`, !!st[key]);
      T.ok(`${kind}: no word after one day`, !says.some(l => /waits two days/.test(l)));
      tick(G, d0 + 2);
      T.ok(`${kind}: two days unanswered, they walk home`, !st[key]);
      T.ok(`${kind}: their village remembers being left standing (opinion -4)`, ov.opinion === -4, 'opinion ' + ov.opinion);
      T.ok(`${kind}: their food went home with them`, ov.pantryKcal === ovk0, ovk0 + ' -> ' + ov.pantryKcal);
      T.ok(`${kind}: Haven's stores unchanged`, pantryKcal(G) === pk0, pk0 + ' -> ' + pantryKcal(G));
      const said = says.filter(l => /waits two days at your fire/.test(l));
      if (here) T.ok(`${kind}: said once, you were there`, said.length === 1, said.length + ' lines');
      else T.ok(`${kind}: nothing said, you were away`, said.length === 0, said.length + ' lines');
      tick(G, d0 + 3);
      T.ok(`${kind}: said no more the next day`, says.filter(l => /waits two days at your fire/.test(l)).length === said.length);
      says.restore();
    }
  }

  T.section('old save: a card open for weeks');
  for (const kind of ['offer', 'beg']) {
    neighbour(G); home(G, true);
    const st = G.state;
    if (kind === 'offer') st.pendingAidOffer = { villageId: ov.id, kind: 'food', amount: 2000, face: 'Mara', offerDay: d0 - 30 };
    else st.pendingAidBeg = { villageId: ov.id, kind: 'food', amount: 1500, face: 'Mara', begDay: d0 - 30 };
    const says = K.captureSays(G);
    tick(G, d0);
    T.ok(`${kind}: closes on the next dawn`, !(kind === 'offer' ? st.pendingAidOffer : st.pendingAidBeg));
    T.ok(`${kind}: no penalty`, ov.opinion === 0, 'opinion ' + ov.opinion);
    T.ok(`${kind}: no line`, !says.some(l => /waits two days/.test(l)));
    says.restore();
  }

  T.section('one waiting rule');
  T.ok('fireWaitOver: one day is not two', G.fireWaitOver(d0, d0 + 1) === false);
  T.ok('fireWaitOver: two days are', G.fireWaitOver(d0, d0 + 2) === true);
  {
    neighbour(G);
    G.state.pendingBeg = { villageId: ov.id, speaker: 'Oren', day: d0 };
    setDay(G, d0 + 2);
    const realOther = G._vaSimInner; G._vaSimInner = function () {};
    try { G.villageAgencyDaily(); } finally { G._vaSimInner = realOther; }
    T.ok('the begging speaker still walks on the same rule', !G.state.pendingBeg);
  }

  T.section('control: the waiting rule off');
  {
    neighbour(G); home(G, true);
    G.state.pendingAidOffer = { villageId: ov.id, kind: 'food', amount: 2000, face: 'Mara', offerDay: d0, waitsAtFire: true };
    const real = G.fireWaitOver; G.fireWaitOver = () => false;
    try { tick(G, d0 + 5); } finally { G.fireWaitOver = real; }
    T.ok('control: without the rule the offer would still be open', !!G.state.pendingAidOffer);
    G.state.pendingAidOffer = null;
  }

  T.section('the card says the wait, by the rule\'s own number');
  {
    neighbour(G); home(G, true);
    const st = G.state;
    const cardText = (kind) => { const c = (G.havenAsks() || []).find(x => x.kind === kind); return c ? c.text : ''; };
    st.pendingBeg = { villageId: ov.id, speaker: 'Oren', amount: 1500, day: d0 };
    st.pendingAidOffer = { villageId: ov.id, kind: 'food', amount: 2000, face: 'Mara', offerDay: d0, waitsAtFire: true };
    st.pendingAidBeg = { villageId: ov.id, kind: 'food', amount: 1500, face: 'Mara', begDay: d0, waitsAtFire: true };
    setDay(G, d0);
    for (const k of ['beg', 'aidoffer', 'aidbeg']) T.ok(`${k}: the day it opens, "They'll wait two days for an answer."`, /They'll wait two days for an answer\./.test(cardText(k)), cardText(k));
    setDay(G, d0 + 1);
    for (const k of ['beg', 'aidoffer', 'aidbeg']) T.ok(`${k}: the next day, "They'll wait a day for an answer."`, /They'll wait a day for an answer\./.test(cardText(k)), cardText(k));
    // the words and the rule are one number: three days said means three days kept
    const real = G.fireWaitDays; G.fireWaitDays = () => 3;
    try {
      setDay(G, d0);
      T.ok('with the wait made three days, the card says three days', /They'll wait three days/.test(cardText('aidoffer')), cardText('aidoffer'));
      tick(G, d0 + 2);
      T.ok('and the offer is still open after two', !!st.pendingAidOffer);
      tick(G, d0 + 3);
      T.ok('and gone after three', !st.pendingAidOffer);
    } finally { G.fireWaitDays = real; }
    st.pendingBeg = null; st.pendingAidOffer = null; st.pendingAidBeg = null;
  }

  T.section('new cards carry the rule');
  {
    const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'src', 'js', 'safetynets.js'), 'utf8');
    T.ok('a new aid offer waits at the fire', /pendingAidOffer = \{[^}]*waitsAtFire: true/.test(src));
    T.ok('a new aid beg waits at the fire', /pendingAidBeg = \{[^}]*waitsAtFire: true/.test(src));
  }
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
