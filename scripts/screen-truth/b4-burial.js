'use strict';
// Burial (w9 2026-12-26, the lead's call): someone close to a person who died
// out on the land means to bury them where they lie. At the fire the evening
// row says so, with its three answers, on one screen, and a press answers it.
// At first light, having said you would go, they wait at the door: the line
// and its go are in the dawn list, and a press puts them beside you and sets
// out for the body.
const { SCENES } = require('../screen-truth-check');
// PREPARED (both scenes): D died a square from Haven with M, close to D,
// beside them; M is home, fit, and has told Haven. Nothing else is changed.
const death = (P, said) => P.prep((G, said) => {
  const v = G.state.village, h = G.havenNodeXY();
  const ids = (v.roster || []).filter(id => id !== G.villagerId);
  const M = ids.find(id => G.npcMaxDist(id) >= 1), D = ids.find(id => id !== M);
  v.groups = (v.groups || []).concat([{ id: 'g_st_a', members: [D, M] }, { id: 'g_st_b', members: [D, M] }]);
  G.npcSetNode(D, h.x + 1, h.y); G.npcSetNode(M, h.x + 1, h.y);
  G.registerDeath({ kind: 'villager', villagerId: D, name: G.displayName(D), cause: 'a fall', witnesses: [M] });
  G.removeVillager(D, 'killed');
  G.npcSetNode(M, h.x, h.y); v.health = v.health || {}; v.health[M] = 100; G.npcNeeds(M).hunger = 0;
  G.deathNewsTick();
  if (said) { const p = G.burialPlans()[D]; p.m[M].answer = 'with'; p.m[M].answerDay = G.state.scholar.day - 1; }
  G.havenAsks = ((orig) => () => (orig.call(G) || []).filter(a => a.kind === 'bury'))(G.havenAsks);
  const nm = G.callName(M), dn = G.callName(D);
  return { D, M, dead: /^(the |someone)/.test(dn) ? 'their dead' : dn, who: nm, label: /^the /.test(nm) ? 'them' : nm };
}, said);
const fits = (P, sel) => P.page.evaluate((sel) => {
  const c = document.querySelector(sel);
  const bs = c ? [...c.querySelectorAll('button')].filter(b => b.getClientRects().length && !b.disabled) : [];
  return { text: c ? c.textContent.replace(/\s+/g, ' ') : '', buttons: bs.map(b => b.textContent.trim()), inView: bs.map(b => { const q = b.getBoundingClientRect(); return q.top >= 0 && q.bottom <= innerHeight; }), page: document.documentElement.scrollHeight, inner: innerHeight };
}, sel);

SCENES['b4-bury-row'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  ok('the evening at Haven is up', await P.has('.pl-evening'));
  const s = await death(P, false);
  await P.page.waitForSelector('[data-pl-line="ask:bury"]', { timeout: 6000 }).catch(() => {});
  ok('the burial waits as a line at the fire', await P.has('[data-pl-line="ask:bury"]'), s);
  await P.tap('[data-pl-line="ask:bury"]');
  await P.page.waitForSelector('[data-ask="bury"]', { timeout: 6000 }).catch(() => {});
  const c = await fits(P, '[data-ask="bury"]');
  ok('the card says who wants to bury whom', /wants? to bury/.test(c.text) && c.text.indexOf(s.dead) >= 0 && new RegExp(s.who, 'i').test(c.text), [c.text, s]);
  ok('the three answers are there and pressable', ['Go with them', 'Ask them to wait', 'Say nothing'].every(b => c.buttons.some(x => x.indexOf(b) === 0)), c.buttons);
  ok('the card and its answers fit one screen', c.inView.length >= 3 && c.inView.every(Boolean) && c.page <= c.inner + 1, c);
  await P.shot('b4-bury-row');
  await P.tap('[data-ask="bury"] button', 'Go with them');
  await P.page.waitForTimeout(600);
  const after = await P.page.evaluate((s) => { const G = Scattering.Game; const p = G.burialPlans()[s.D]; return { answer: p && p.m[s.M].answer, card: !!document.querySelector('[data-ask="bury"]'), line: !!document.querySelector('[data-pl-line="ask:bury"]') }; }, s);
  ok('the press answers it: they will wait at the door, and the row is gone', after.answer === 'with' && !after.card && !after.line, after);
};

SCENES['b4-bury-dawn'] = async (P, ok) => {
  ok('first light is up', await P.has('[data-pl="setout"]'));
  const s = await death(P, true);
  await P.page.waitForSelector('[data-pl="dawn-cast"]', { timeout: 6000 }).catch(() => {});
  ok('the night strip is there', await P.has('[data-pl="dawn-cast"]'));
  await P.tap('[data-pl="dawn-cast"]');
  await P.page.waitForSelector('[data-pl-word="bury"]', { timeout: 6000 }).catch(() => {});
  const c = await fits(P, '.pl-dawn');
  ok('the dawn says they are at the door, with a go', /at the door with a spade/.test(c.text) && c.buttons.some(b => b === 'Go with ' + s.label), [c.text.slice(0, 400), c.buttons]);
  const go = await P.page.evaluate(() => { const b = document.querySelector('[data-pl-word="bury"]'); const q = b && b.getBoundingClientRect(); return !!q && q.top >= 0 && q.bottom <= innerHeight; });
  ok('the go is on the screen', go);
  await P.shot('b4-bury-dawn');
  await P.tap('[data-pl-word="bury"]');
  await P.page.waitForTimeout(1500);
  const out = await P.page.evaluate((s) => { const G = Scattering.Game; const p = G.burialPlans()[s.D]; return { beside: G.travelingWith().includes(s.M), state: p && p.m[s.M].state, journey: !!(G.state.journey && G.state.journey.target), target: G.state.journey && G.state.journey.target, body: p && [p.x, p.y] }; }, s);
  ok('pressed: they walk beside you, out to the body', out.beside && (out.state === 'with' || out.state === 'dug') && out.journey && out.target.x === out.body[0] && out.target.y === out.body[1], out);
};
