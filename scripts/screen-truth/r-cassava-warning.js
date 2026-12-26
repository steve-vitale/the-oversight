'use strict';
// Cassava's raw warning, read from the real screen (w11 2026-12-26, the
// lead's call (c)): cassava stays on plain cooking for now, and its warning
// names its preparation from its own data. Prepared scene (labelled):
// cassava identified at L1 in the codex, one root built by the game's own
// forage item builder in the pack.
const { SCENES } = require('../screen-truth-check');
SCENES['r-cassava-warning'] = async (P, ok) => {
  const set = await P.prep((G) => { // PREPARED: one cassava root at L1 in the pack.
    const s = G.state.scholar, p = G.data.plants.find(x => x.id === 'cassava');
    if (!p) return { m: null };
    G.state.codex.plants = G.state.codex.plants || {}; G.state.codex.plants.cassava = { level: 1 };
    s.inventory = s.inventory.filter(i => !(i.kcalEach > 0));
    const m = G.foodForageItem(p, true, 1, p.caloriesPerUnit, s.day || 1); s.inventory.push(m);
    return { m: G.itemDisplayName(m) };
  });
  ok('(cassava is in the pack, identified)', !!set.m, JSON.stringify(set));
  if (!set.m) return;
  await P.sheets();
  await P.tap('[data-pl="menu"]'); await P.tap('[data-pl-menu="pack"]'); await P.page.waitForTimeout(300);
  if (await P.has('[data-pk-line]', 'Food')) await P.tap('[data-pk-line]', 'Food');
  await P.tap('[data-pk-item]', set.m); await P.page.waitForTimeout(300);
  const text = await P.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  await P.shot('r-cassava-warning');
  ok('the root shows its raw danger, naming its preparation', /Risky: raw \(it needed peeling, soaking and cooking through\)/.test(text), text.slice(0, 900));
  ok('and it offers Cook, not a detox it cannot do', await P.has('[data-pk-v="cook"]') || /\bCook\b/.test(text), text.slice(0, 900));
};
