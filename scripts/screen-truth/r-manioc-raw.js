'use strict';
// Bitter manioc raw, read from the real screen (w11 2026-12-26, the lead's
// manioc call): identified at L1 the pack shows no danger; eaten raw and the
// gut objects, the line names the cause; the next root then shows it.
// Prepared scene (labelled): bitter manioc identified at L1 in the codex, two
// roots built by the game's own forage item builder in the pack, the bearer
// hungry, and exposeBody fixed for the gut.
const { SCENES } = require('../screen-truth-check');
SCENES['r-manioc-raw'] = async (P, ok) => {
  const set = await P.prep((G) => { // PREPARED: two bitter manioc roots at L1, hungry; the gut's load fixed.
    const s = G.state.scholar, p = G.data.plants.find(x => x.id === 'bitter_cassava');
    if (!p) return { m: null };
    G.state.codex.plants = G.state.codex.plants || {}; G.state.codex.plants.bitter_cassava = { level: 1 };
    s.inventory = s.inventory.filter(i => !(i.kcalEach > 0));
    const m = G.foodForageItem(p, true, 2, p.caloriesPerUnit, s.day || 1); s.inventory.push(m); s.kcal = 300; s.health = 100;
    const ex0 = G.exposeBody; G.exposeBody = function (who, kind) { return kind === 'gut' ? true : ex0.apply(this, arguments); };
    return { m: G.itemDisplayName(m) };
  });
  ok('(bitter manioc is in the pack, identified)', !!set.m, JSON.stringify(set));
  if (!set.m) return;
  await P.sheets();
  await P.tap('[data-pl="menu"]'); await P.tap('[data-pl-menu="pack"]'); await P.page.waitForTimeout(300);
  if (await P.has('[data-pk-line]', 'Food')) await P.tap('[data-pk-line]', 'Food');
  let text = await P.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  await P.shot('r-manioc-raw-before');
  ok('at identification the pack shows no danger', text.includes(set.m) && !/Risky|cyanide|detox/i.test(text), text.slice(0, 700));
  await P.tap('[data-pk-item]', set.m); await P.page.waitForTimeout(300);
  await P.tap('[data-pk-v="eat"]'); await P.page.waitForTimeout(300);
  if (await P.has('[data-pk="confirm"]')) { await P.tap('[data-pk="confirm"]'); await P.page.waitForTimeout(500); } // Eat 1
  text = await P.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  await P.shot('r-manioc-raw-ill');
  ok('eaten raw, the line names the cause', /not detoxed \(cyanide\)\. \(-\d+ health\)/.test(text) && (text.match(/Fever by nightfall/g) || []).length === 1, text.slice(0, 700));
  text = await P.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  if (!/Risky: not detoxed/.test(text)) {
    if (await P.has('[data-pl="menu"]')) { await P.tap('[data-pl="menu"]'); await P.tap('[data-pl-menu="pack"]'); await P.page.waitForTimeout(300); }
    if (await P.has('[data-pk-line]', 'Food')) await P.tap('[data-pk-line]', 'Food');
    text = await P.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  }
  await P.shot('r-manioc-raw-after');
  ok('and the root left in the pack now shows the danger', /Risky: not detoxed \(cyanide\)/.test(text), text.slice(0, 700));
};
