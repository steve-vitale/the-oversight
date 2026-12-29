'use strict';
// Two masters (C26, 2026-12-28): while Haven serves one fire, a second's
// counter-offer and a rival's envoy say whom Haven serves, that it cannot pay
// both, and what each answer costs in nights of food; the answers are refuse,
// change masters, or send word to the first. PREPARED: Haven bowed to one
// neighbour; a second counters (or its envoy asks); the only ask tonight. It
// waits on the second fire's line.
// The card, its choices and what a tap says are the game's own.
const { SCENES } = require('../screen-truth-check');
const prepare = (G, kind) => {
  const ovs = (G.state.otherVillages || []).filter(o => o && o.id !== 'haven' && !o.extinct);
  const [A, B] = ovs;
  A.population = 40; A.pantryKcal = 40 * 2000 * 5; A.opinion = 30; A.famine = false; B.population = 10;
  for (const o of [A, B]) G.recordVillageLore(G.playerKnowerId(), o.id, { how: 'visit' });
  G.state.village.pantry = [{ id: 'grain', name: 'Grain', kcalEach: 60000, units: 1, foodState: 'preserved' }];
  const link = G._formLink(A.id, { asSubordinate: true, tributeKcalPerWeek: 3000 }, null); link.trust = 40; link.tributePaidWeek = 9999;
  if (kind === 'counter') G.state.pendingCounter = { targetId: B.id, opts: { asSubordinate: false }, asSubordinate: true, tributeKcalPerWeek: 5000, day: G.state.scholar.day, waitsForAnswer: true, terms: `They won't bow to Haven. But they'll TAKE Haven — 5,000 kcal/week, them primary. That's the offer.` };
  else G.rivalsState().demands[B.id] = { villageId: B.id, name: B.name, kcal: 4000, day: G.state.scholar.day, until: G.state.scholar.day + 3 };
  G.havenAsks = ((orig) => () => (orig.call(G) || []).filter(a => a.kind === kind))(G.havenAsks);
  return { first: A.name, second: B.name, bid: B.id };
};
const scene = (kind) => async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  const st = await P.prep(prepare, kind);
  // An ask about a village waits on that village's line (havenLife.js havenFireLines).
  const line = `[data-pl-line="v:${st.bid}"]`;
  await P.page.waitForSelector(line, { timeout: 6000 }).catch(() => {});
  if (!(await P.has(line)) && (await P.has('[data-pl-line="more-v"]'))) { await P.tap('[data-pl-line="more-v"]'); await P.sheets(); }
  ok('the demand waits on the second fire\'s line', await P.has(line));
  await P.tap(line);
  await P.page.waitForSelector(`[data-ask^="${kind}"]`, { timeout: 6000 }).catch(() => {});
  const read = () => P.page.evaluate((k) => {
    const c = document.querySelector(`[data-ask^="${k}"]`);
    if (!c) return null;
    const r = c.getBoundingClientRect();
    const bs = [...c.querySelectorAll('button')].filter(b => b.getClientRects().length);
    bs.forEach(b => { if (/Send word/.test(b.textContent)) b.setAttribute('data-tm', 'word'); });
    return { text: c.textContent.replace(/\s+/g, ' '), top: r.top, bottom: r.bottom, vh: innerHeight, buttons: bs.map(b => b.textContent.replace(/\s+/g, ' ').trim()), inView: bs.map(b => { const q = b.getBoundingClientRect(); return q.top >= 0 && q.bottom <= innerHeight; }) };
  }, kind);
  const card = await read();
  await P.shot('k-two-masters-' + kind);
  const t = (card && card.text) || '';
  ok('the card names the first master and says Haven cannot pay both', t.includes(`Haven already serves ${st.first}: it cannot pay both.`), t);
  ok('the answers are refuse, change masters and send word; no accept, no pay', !!card && card.buttons.some(b => /^Refuse/.test(b)) && card.buttons.some(b => /Change masters/.test(b)) && card.buttons.some(b => /Send word/.test(b)) && !card.buttons.some(b => /Accept|Pay it/.test(b)), card && card.buttons);
  ok('changing masters is priced in nights of food', /night/.test(t) && /costs Haven no food/i.test(t), t);
  const bow = await P.page.evaluate((nm) => { const b = [...document.querySelectorAll('button')].find(x => x.getClientRects().length && x.textContent.includes('Bow to ' + nm)); return b ? { text: b.textContent.replace(/\s+/g, ' '), disabled: b.disabled || b.getAttribute('aria-disabled') === 'true' || /shut|off/.test(b.className) } : null; }, st.second);
  ok('the bow to the second shows shut, saying whom Haven serves', !bow || /cannot serve two masters/.test(bow.text), bow);
  ok('the card and its choices fit the screen', !!card && card.top >= 0 && card.bottom <= card.vh && card.inView.every(Boolean), card && { top: card.top, bottom: card.bottom, vh: card.vh, inView: card.inView });
  await P.tap('[data-tm="word"]'); await P.sheets();
  const after = await P.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  await P.shot('k-two-masters-' + kind + '-word');
  ok('sending word: the first stands for Haven, said on screen', after.includes(`${st.first} sends word to ${st.second}: Haven is theirs.`), after.slice(0, 800));
};
SCENES['k-two-masters-counter'] = scene('counter');
SCENES['k-two-masters-envoy'] = scene('tribute');
