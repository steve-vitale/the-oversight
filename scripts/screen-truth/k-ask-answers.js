// A blow is on its way to one of the party (w14 2026-12-26): one of the two asks
// is an answer to it, and a carry says whether the blow still lands. PREPARED:
// where everybody stands, who the beast is after and whom the blow is meant for,
// with the longest names here; the asks and their words are the game's own.
'use strict';
const { SCENES } = require('../screen-truth-check.js');
const { setUp } = require('./k-ask-party.js');
const lay = (G, [who, kind]) => {
  const f = G.tbfight, by = id => f.fighters.find(x => x.villagerId === id), m = f.fighters.find(x => x.kind === 'monster'), [a, b, c] = who.map(by), p = G.tbFighter('p');
  G.roleOf = () => null; G.applyFighterState = () => null; // nobody's trade or nature does it unasked
  Object.assign(a, { mx: 6, my: 5, maxHp: 80, hp: 80, ai: 'brave', speed: 3, order: null, holding: false, told: null });
  Object.assign(b, { mx: 4, my: 3, maxHp: 80, hp: 24, ai: 'brave', order: null, holding: false, told: null });
  Object.assign(c, { mx: 3, my: 2, maxHp: 80, hp: 80, ai: 'brave', speed: 3, order: null, holding: false, told: null });
  Object.assign(m, { mx: 5, my: 4 }); Object.assign(p, { mx: 2, my: 5, moveLeft: 3, acted: false }); G.state.scholar.mx = 2; G.state.scholar.my = 5;
  f.order = ['p', a.key, b.key, c.key, m.key]; f.turnIdx = 0; m.threatQueue = [b.key];
  // 'other': at the first of them, with a carry and a draw-off open too. 'hurt': at the
  // hurt one, wherever they are. 'ground': marked ground, the hurt one on it.
  m.telegraph = kind === 'ground' ? { kind: 'line', cells: [{ cx: 4, cy: 3 }, { cx: 5, cy: 3 }], dmg: [8, 12], turnsLeft: 1, pattern: { type: 'line' }, attackName: 'Rush' }
    : { kind: 'direct', targetKey: (kind === 'hurt' ? b : a).key, dmg: [8, 12], turnsLeft: 1, pattern: { type: 'direct', range: 3 }, attackName: 'Bite' };
  return [a, b, c].map(v => String(G.displayName(v.villagerId)).split(' ')[0]);
};
const read = P => P.page.evaluate(() => ({
  asks: [...document.querySelectorAll('[data-pl-fc^="free:order:"]')].filter(e => e.getClientRects().length).map(e => {
    const b = e.getBoundingClientRect(), top = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
    return { id: e.dataset.plFc, text: e.innerText.replace(/\s+/g, ' '), whole: [e, ...e.children].every(x => x.scrollWidth <= x.clientWidth + 1 && x.scrollHeight <= x.clientHeight + 2), seen: b.top >= 0 && b.bottom <= innerHeight && !!top && (e === top || e.contains(top)) };
  }), over: document.documentElement.scrollHeight - innerHeight }));
SCENES['ask-answers'] = async (P, ok) => {
  const who = await P.prep(setUp);
  await P.page.waitForFunction(() => Scattering.Game.tbfight && Scattering.Game.tbIsPlayerTurn(), null, { timeout: 60000 });
  await P.page.waitForTimeout(2500); await P.sheets();
  for (const [kind, first, more, words] of [
    ['other', 'carry', 'hold', /further off, and \d+ health\.$/],
    ['hurt', 'carry', 'hold', /clear The blow still lands\. \d/],
    ['ground', 'carry', 'distract', /clear Out of the blow's way\. \d/]]) {
    await P.prep(lay, [who, kind]); await P.page.waitForTimeout(600);
    const card = await read(P); await P.shot(`ask-answers-${kind}-1-card`);
    ok(`${kind}: the carry is on the card, true about the blow`, card.asks.length === 1 && card.asks[0].id.includes(`:${first}:`) && words.test(card.asks[0].text), card);
    ok(`${kind}: whole, in view, on one screen`, card.asks.every(a => a.whole && a.seen) && card.over <= 1, card);
    await P.tap('[data-pl-fcmore]'); const r = await read(P), other = r.asks.find(x => x.id.includes(`:${more}:`));
    await P.shot(`ask-answers-${kind}-2-more`);
    ok(`${kind}: and ${more === 'hold' ? 'standing fast' : 'drawing it off'} under More choices, whole and in view`, r.asks.length === 1 && !!other && other.whole && other.seen, r);
    if (await P.has('[data-pl-fcmore]')) await P.tap('[data-pl-fcmore]');
  }
};
