'use strict';
// The card of someone who lost a person close to them says so, by name, and
// the card of someone who was not close does not (w16 2026-12-26).
// PREPARED: the bond between them and the death, which the game's own
// registerDeath writes. The rest is touch.
const { SCENES } = require('../screen-truth-check');
SCENES['w16-grief-line'] = async (P, ok) => {
  const w = await P.prep(G => {
    const v = G.state.village;
    if (G.state.journey) G.journeyEnd();
    G.dayPart = 2;
    for (const k of ['pendingBeg', 'pendingFold', 'pendingRaidDefense', 'pendingPetition', 'pendingAidOffer']) G.state[k] = null;
    G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
    const [a, b, c] = (G.havenPeople() || []).map(p => p.vid);
    v.bonds = v.bonds || {}; v.bonds[G.bondKey(a, c)] = { v: 40, depth: 1 }; v.bonds[G.bondKey(b, c)] = { v: 5, depth: 0 };
    const name = G.displayName(c);
    G.registerDeath({ kind: 'villager', villagerId: c, name, cause: 'thirst', killerId: null }).deathKnown = true;
    v.roster = v.roster.filter(x => x !== c);
    return { a, b, name, known: !!(G.state.systemArrived || G.nameKnown(c)) };
  });
  await P.page.waitForTimeout(500);
  for (let i = 0; i < 6 && await P.has('.pl-ask'); i++) await P.tap('button', 'Not now');
  await P.tap('[data-pl-line="people"]');
  const card = () => P.page.evaluate(() => {
    const e = [...document.querySelectorAll('.pl-person')].find(x => x.getClientRects().length);
    if (!e) return null;
    const p = [...e.querySelectorAll('*')].reverse().find(x => /were close|close to is gone/.test(x.textContent)), r = p && p.getBoundingClientRect();
    return { text: e.innerText, top: r && Math.round(r.top), bottom: r && Math.round(r.bottom), cut: !!p && p.scrollHeight > p.clientHeight + 1, inner: innerHeight };
  });
  // The first card opened also carries the news of the prepared death.
  await P.tap(`[data-plh-person="${w.b}"]`);
  const far = await card();
  await P.shot('w16-grief-line-far');
  ok('the one who was not close is not said to grieve', !!far && far.text.length > 0 && !/were close|close to is gone/.test(far.text), far);
  await P.tap('[data-plh="list"]');
  await P.tap(`[data-plh-person="${w.a}"]`);
  const near = await card();
  await P.shot('w16-grief-line-near');
  ok('the one who was close is quiet, and the card says who is gone as far as the player knows', !!near && (w.known ? near.text.includes(`${w.name} is gone, and the two of them were close.`) : /Someone \S+ (was|were) close to is gone\./.test(near.text) && !near.text.includes(w.name)), near);
  ok('the line is whole and on the screen', !!near && near.top >= 0 && near.bottom <= near.inner && !near.cut, near);
};
