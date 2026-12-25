'use strict';
// What a press on one person's card said stays theirs (w12 2026-12-25):
// after "Everyone here", the next person's card must not show the previous
// person's answer. Was: every click in the panel restamped the press, and
// the unchanged news was handed to whoever opened next (playloop.js
// fireLines saidHere, now keyed by ui.mark). PREPARED: the evening at Haven
// with the open asks cleared; the rest is touch.
const { SCENES } = require('../screen-truth-check');
SCENES['c-card-carry'] = async (P, ok) => {
  const ids = await P.prep(G => {
    const v = G.state.village;
    if (G.state.journey) G.journeyEnd();
    G.dayPart = 2;
    for (const k of ['pendingBeg', 'pendingFold', 'pendingRaidDefense', 'pendingPetition', 'pendingAidOffer']) G.state[k] = null;
    G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
    const here = (G.havenPeople() || []).map(p => p.vid);
    return { a: here[0], b: here[1] };
  });
  await P.page.waitForTimeout(500);
  for (let i = 0; i < 6 && await P.has('.pl-ask'); i++) await P.tap('button', 'Not now');
  await P.tap('[data-pl-line="people"]');
  await P.tap(`[data-plh-person="${ids.a}"]`);
  const body = () => P.page.evaluate(() => { const e = document.querySelector('.pl-person .pl-body p'); return e ? e.innerText.trim() : ''; });
  const before = await body();
  await P.tap('[data-plh-do="askabout"]');
  await P.tap('[data-plh-do="askabout"][data-arg]');
  const said = await body();
  await P.shot('c-card-carry-a');
  ok("A's answer shows on A's card", !!said && said !== before, { before, said });
  await P.tap('[data-plh="list"]');
  await P.tap(`[data-plh-person="${ids.b}"]`);
  const onB = await body();
  await P.shot('c-card-carry-b');
  ok("B's card does not carry A's answer", !!onB && !onB.includes(said.slice(0, 40)), { said: said.slice(0, 60), onB: onB.slice(0, 80) });
};
