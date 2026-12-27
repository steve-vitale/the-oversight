'use strict';
// The village detox, read from the real screen (w11 2026-12-26, the lead's
// call (b)): a cassava root on the counter shows its detox step shut ("you
// do not know how it is prepared") until the bearer knows how (codex L2),
// then open; and the
// night's cook who knows it grates it and sets it to ferment (the day's log
// says so; the counter then shows the root fermenting, with its day).
// Prepared scene (labelled): the evening at Haven; one cassava stack (built
// by the game's own forage item builder) on the counter; nobody free for
// the counter's work; the codex level, and what the cook knows, set by the
// scene. The night's step is the game's own villageEats.
const { SCENES } = require('../screen-truth-check');
SCENES['r-village-detox'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  ok('the evening at Haven is up', await P.has('.pl-evening'));
  const set = await P.prep((G) => { // PREPARED: cassava at L1 on the counter, nobody free.
    const s = G.state.scholar, v = G.state.village, p = G.data.plants.find(x => x.id === 'cassava');
    if (!p) return { ok: false };
    for (const id of v.roster || []) if (id !== G.villagerId) Object.assign(G.objOf(id), { kind: 'REST', purpose: 'rest', state: 'indoor', indoor: true, partsLeft: 9 });
    G.state.codex.plants = G.state.codex.plants || {}; G.state.codex.plants.cassava = { level: 1 };
    s.prepStash = [G.foodForageItem(p, true, 3, p.caloriesPerUnit, s.day || 1)];
    return { ok: true };
  });
  ok('(cassava is on the counter)', set.ok);
  const btns = () => P.page.evaluate(() => [...document.querySelectorAll('button')].map(b => b.textContent.replace(/\s+/g, ' ').trim()));
  await P.tap('[data-pl-line="stores"]');
  let b = await btns();
  await P.shot('r-village-detox-L1');
  const shut = await P.page.evaluate(() => [...document.querySelectorAll('button[data-pl-stash="detox"]')].map(x => ({ t: x.textContent.replace(/\s+/g, ' ').trim(), off: x.disabled })));
  ok('at L1 the root shows, its step shut: you do not know how it is prepared', shut.length === 1 && shut[0].off && /do not know how it is prepared/i.test(shut[0].t), JSON.stringify(shut));
  await P.prep((G) => { G.state.codex.plants.cassava.level = 2; return {}; }); // PREPARED: the bearer now knows how it is prepared
  const reopen = async () => { await P.sheets(); b = await btns(); if (!b.some(t => /Grate|Press|Cook|Into the pantry|Leave/.test(t))) { await P.tap('[data-pl-line="stores"]'); await P.sheets(); b = await btns(); } };
  await reopen();
  if (!(await P.page.evaluate(() => [...document.querySelectorAll('button[data-pl-stash="detox"]')].some(x => !x.disabled)))) { await P.tap('[data-pl-line="stores"]'); await P.sheets(); b = await btns(); }
  await P.shot('r-village-detox-L2');
  const open2 = await P.page.evaluate(() => [...document.querySelectorAll('button[data-pl-stash="detox"]')].map(x => ({ t: x.textContent.replace(/\s+/g, ' ').trim(), off: x.disabled })));
  ok('at L2 it offers the first step, open', open2.some(x => !x.off && /^Grate and ferment it/.test(x.t)), JSON.stringify(open2));
  const night = await P.prep((G) => { // PREPARED: the night's cook knows cassava; the night's meal runs.
    const v = G.state.village, cook = G.villageCookId(v);
    if (!cook) return { cook: null };
    G.villagerLearnsPlant(cook, 'cassava', 'scene');
    const heard = []; const say0 = G.say; G.say = function (t) { heard.push(String(t)); return say0.apply(this, arguments); };
    try { G.villageEats(); } finally { G.say = say0; }
    return { cook: G.displayName(cook), said: heard.filter(t => /ferment/.test(t)), started: G.state.scholar.prepStash.some(i => i.detoxFrom != null) };
  });
  ok('the night\'s cook grates it and sets it to ferment', !!night.cook && night.started && night.said.some(t => t.includes(night.cook)), JSON.stringify(night));
  // The night's words go to the day's log; what the screen shows is the
  // counter after the cook's work: the root is fermenting, with its day.
  await P.prep((G) => { G.state.codex.plants.cassava.level = 2; return {}; });
  await reopen();
  if (!b.some(t => /Press and roast/.test(t))) { await P.tap('[data-pl-line="stores"]'); await P.sheets(); b = await btns(); }
  await P.shot('r-village-detox-night');
  ok('on the counter the root is fermenting, with the day it can be roasted', b.some(t => /^Press and roast it.*fermenting until day \d+/i.test(t)), b.filter(t => /Grate|Press/.test(t)));
};
