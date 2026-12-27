'use strict';
// Fever said once, read from the real screen (w11 2026-12-26, the lead's
// call): a raw must-cook root eaten from the pack, the gut objects, and the
// screen says "Fever by nightfall" once (the fever's own line), while the
// bite's line names the cause and the harm. Prepared scene (labelled): sweet
// manioc identified at L1 in the codex, one root built by the game's own
// forage item builder in the pack, the bearer hungry, exposeBody fixed for
// the gut.
const { SCENES } = require('../screen-truth-check');
SCENES['r-fever-once'] = async (P, ok) => {
  const set = await P.prep((G) => { // PREPARED: one sweet manioc root at L1, hungry; the gut's load fixed.
    const s = G.state.scholar, p = G.data.plants.find(x => x.id === 'sweet_cassava');
    if (!p) return { m: null };
    G.state.codex.plants = G.state.codex.plants || {}; G.state.codex.plants.sweet_cassava = { level: 1 };
    s.inventory = s.inventory.filter(i => !(i.kcalEach > 0));
    const m = G.foodForageItem(p, true, 1, p.caloriesPerUnit, s.day || 1); s.inventory.push(m); s.kcal = 300; s.health = 100;
    const ex0 = G.exposeBody; G.exposeBody = function (who, kind) { return kind === 'gut' ? true : ex0.apply(this, arguments); };
    return { m: G.itemDisplayName(m), risky: !!m.diseaseRisk };
  });
  ok('(a risky raw root is in the pack, identified)', !!set.m && set.risky, JSON.stringify(set));
  if (!set.m) return;
  await P.sheets();
  await P.tap('[data-pl="menu"]'); await P.tap('[data-pl-menu="pack"]'); await P.page.waitForTimeout(300);
  if (await P.has('[data-pk-line]', 'Food')) await P.tap('[data-pk-line]', 'Food');
  await P.tap('[data-pk-item]', set.m); await P.page.waitForTimeout(300);
  await P.tap('[data-pk-v="eat"]'); await P.page.waitForTimeout(300);
  if (await P.has('[data-pk="confirm"]')) { await P.tap('[data-pk="confirm"]'); await P.page.waitForTimeout(500); } // Eat 1
  const text = await P.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  await P.shot('r-fever-once');
  ok('the bite\'s line names the cause and the harm', /was raw \(it needed cooking\)\. \(-\d+ health\)/.test(text), text.slice(0, 800));
  const times = (text.match(/Fever by nightfall/g) || []).length;
  ok('"Fever by nightfall" is on the screen once', times === 1, `${times} | ${text.slice(0, 800)}`);
};
