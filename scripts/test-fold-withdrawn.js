'use strict';
// THE REFUGE OFFER ENDS WITH ITS REASON (w12 2026-12-26, agent decision).
// A neighbour's offer to take Haven in is made while Haven is failing
// (havenFailing) by a host that could carry it (foldHostCan). Before, it
// stayed open after both stopped being true, and accepting folded a healthy
// Haven on an old offer. Now, through the real day path (foldOfferTick):
//   - Haven recovered (as many fed days in a row as hungry days made it
//     fail; one meal among hungry days is not enough): withdrawn, no cost, said once
//     if the player is home, and no new offer for declineCooldown days;
//   - the host no longer able (here, its opinion of Haven fallen below the
//     offer's own line): withdrawn the same way;
//   - accepting checks both: a healthy Haven cannot fold on an old offer;
//   - while the reason holds, the offer stands and joining still works.
// A control turns the check off and shows the stale offer would stay.
// Usage: node scripts/test-fold-withdrawn.js
const K = require('./godpath/lib'), T = K.reporter('fold-withdrawn');

(async () => {
  const G = await K.load({ seed: 72611 });
  K.newRun(G);
  const st = G.state, v = st.village;
  const F = G._migRules().fold;
  let host = (st.otherVillages || [])[0];
  const d0 = Math.max(10, st.scholar.day || 0);
  const setDay = d => { st.scholar.day = d; };
  const home = yes => { const hx = v.px ?? 4, hy = v.py ?? 4; G.map.px = yes ? hx : (hx >= 4 ? 0 : 8); G.map.py = yes ? hy : (hy >= 4 ? 0 : 8); };
  const offer = () => { st.pendingFold = { villageId: host.id, villageName: host.name, speaker: 'Oren', day: d0 }; st.foldDeclinedUntil = 0; };
  const makeHostAble = () => { host.extinct = false; host.population = Math.max(F.hostMin + 4, host.population | 0); host.opinion = 40; };
  // failing: empty days past the line; recovered: as many fed days in a row
  const failing = yes => { if (yes) { v.hungryDays = F.hungryDays + 1; v.fedDays = 0; } else { v.hungryDays = 0; v.fedDays = F.hungryDays; } };
  // PREPARED: the host's character is its history, and none on this seed is
  // giving enough; the first neighbour is given a giving character (0.6)
  // and is not warlike, so the offer test turns on size and opinion here.
  { const realCh = G.vaCharacter, realWar = G.villageWarlike;
    G.vaCharacter = function (ov) { return ov === host ? { bold: 0.4, giving: 0.6, proud: 0.4, from: 'test' } : realCh.apply(this, arguments); };
    G.villageWarlike = function (ov) { return ov === host ? false : realWar.apply(this, arguments); }; }
  makeHostAble();
  const hostCan = G.foldHostCan(host);
  T.ok('setup: a neighbour passes the offer test', hostCan, JSON.stringify((st.otherVillages || []).map(o => ({ id: o.id, ch: G.vaCharacter && G.vaCharacter(o), warlike: G.villageWarlike(o) }))));
  if (!hostCan) { T.done(); return; }
  const people = (v.roster || []).length;
  T.ok('setup: Haven has more people than the failing line, so only hunger makes it fail', people - 1 > F.peopleAtMost, people);

  T.section('while the reason holds, the offer stands');
  makeHostAble(); failing(true); offer(); setDay(d0 + 1); home(true);
  G.foldOfferTick();
  T.ok('still failing, host still able: the offer stands', !!st.pendingFold);

  T.section('one meal among hungry days');
  makeHostAble(); failing(true); offer(); home(true);
  v.hungryDays = 0; v.fedDays = 1; // ate once, after empty days
  setDay(d0 + 1); G.foldOfferTick();
  T.ok('one fed day is not a recovery: the offer stands', !!st.pendingFold);
  T.ok('and accepting still works on it (checked, not withdrawn)', G.foldOfferStands(st.pendingFold));

  T.section('Haven recovers');
  makeHostAble(); failing(true); offer(); home(true);
  failing(false);
  let says = K.captureSays(G);
  setDay(d0 + 2); G.foldOfferTick();
  T.ok('two fed days in a row: the offer is withdrawn', !st.pendingFold);
  T.ok('said once, you were home, naming the reason', says.filter(l => /withdrawn/.test(l)).length === 1 && says.some(l => /finding its feet/.test(l)), says.slice(-2));
  T.ok('no new offer for the declined spacing', st.foldDeclinedUntil === d0 + 2 + F.declineCooldown, st.foldDeclinedUntil);
  says.restore();
  // failing again the next day: no flicker back
  failing(true); setDay(d0 + 3); st.foldWord = 5; G.foldOfferTick();
  T.ok('failing again the next day: no offer flickers back inside the spacing', !st.pendingFold);

  T.section('the host can no longer carry Haven');
  makeHostAble(); failing(true); offer(); home(false);
  host.opinion = (F.opinionAtLeast || 0) - 5;
  says = K.captureSays(G);
  setDay(d0 + 4); G.foldOfferTick();
  T.ok('host below the offer\'s own line: withdrawn', !st.pendingFold);
  T.ok('away from Haven: nothing said', !says.some(l => /withdrawn/.test(l)));
  says.restore();

  T.section('accepting checks the reason');
  makeHostAble(); failing(false); offer(); home(true);
  const joinedBefore = st.scholar.joinedVillage || null;
  const r = G.answerFoldOffer('join');
  T.ok('a healthy Haven cannot fold on an old offer', r === 'withdrawn' && (st.scholar.joinedVillage || null) === joinedBefore && !st.pendingFold, r);

  T.section('control: the check off');
  {
    makeHostAble(); failing(false); offer(); home(true);
    const real = G.foldOfferStands; G.foldOfferStands = () => true;
    try { setDay(d0 + 20); G.foldOfferTick(); } finally { G.foldOfferStands = real; }
    T.ok('control: without the check the stale offer would still be open', !!st.pendingFold);
    st.pendingFold = null;
  }

  T.section('the reason holding, joining still works');
  makeHostAble(); failing(true); offer(); home(true);
  const rj = G.answerFoldOffer('join');
  T.ok('still failing, host able: joining folds Haven in', rj === 'joined', rj);
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
