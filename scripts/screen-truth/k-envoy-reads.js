'use strict';
// A rival's envoy reads Haven's hunger and its own leader's temper before it
// answers a refusal (C27, rivals.js _rivalRefused). PREPARED: Haven owes no
// master; a neighbour's envoy asks; Haven's shelves are bare (under
// tributeWeek.hungryNights); their leader is bold. The card, the tap and what
// the evening says after are the game's own.
const { SCENES } = require('../screen-truth-check');
const prepare = (G, temper) => {
  const B = (G.state.otherVillages || []).filter(o => o && o.id !== 'haven' && !o.extinct)[0];
  G.recordVillageLore(G.playerKnowerId(), B.id, { how: 'visit' });
  B.faces = Object.assign({}, B.faces, { leaderTemper: temper });
  G.state.village.pantry = [{ id: 'grain', name: 'Grain', kcalEach: 6000, units: 1, foodState: 'preserved' }];
  G.rivalsState().demands[B.id] = { villageId: B.id, name: B.name, kcal: 4000, day: G.state.scholar.day, until: G.state.scholar.day + 3 };
  G.havenAsks = ((orig) => () => (orig.call(G) || []).filter(a => a.kind === 'tribute'))(G.havenAsks);
  return { name: B.name, bid: B.id, hungry: G._envoyHavenHungry() };
};
const scene = (temper, want) => async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  const st = await P.prep(prepare, temper);
  ok('fixture: Haven is hungry as the envoy sees it', st.hungry, st);
  const line = `[data-pl-line="v:${st.bid}"]`;
  await P.page.waitForSelector(line, { timeout: 6000 }).catch(() => {});
  if (!(await P.has(line)) && (await P.has('[data-pl-line="more-v"]'))) { await P.tap('[data-pl-line="more-v"]'); await P.sheets(); }
  await P.tap(line);
  await P.page.waitForSelector('[data-ask^="tribute"]', { timeout: 6000 }).catch(() => {});
  await P.page.evaluate(() => { const b = [...document.querySelectorAll('[data-ask^="tribute"] button')].find(x => /Send them home/.test(x.textContent)); if (b) b.setAttribute('data-er', 'refuse'); });
  await P.shot('k-envoy-reads-' + temper + '-card');
  await P.tap('[data-er="refuse"]'); await P.sheets();
  const after = await P.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  await P.shot('k-envoy-reads-' + temper);
  ok(`a ${temper} leader's envoy reads a hungry Haven: ${want.source}`, want.test(after), after.slice(0, 700));
};
SCENES['k-envoy-reads-bold'] = scene('bold', /has seen Haven's shelves, and goes home with nothing to say/);
SCENES['k-envoy-reads-reckless'] = scene('reckless', /a weak Haven, not an insult/);
