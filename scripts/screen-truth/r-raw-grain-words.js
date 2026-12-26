'use strict';
// A staple that needs cooking, eaten raw from the pack, read from the real
// screen (w11 2026-12-26, the lead's raw grain call): the gut objects, and the
// line says it was eaten raw, never that it was off. Prepared scene
// (labelled): one scoop of the landing pantry's own staple row copied into
// the pack, the bearer hungry, and exposeBody fixed for the gut.
const { SCENES } = require('../screen-truth-check');
SCENES['r-raw-grain-words'] = async (P, ok) => {
  const set = await P.prep((G) => { // PREPARED: one raw staple scoop, hungry; the gut's load fixed.
    const s = G.state.scholar, row = (G.state.village.pantry || []).find(i => i.needsCooking && i.safe === false && i.rawKcal);
    if (!row) return { m: null };
    s.inventory = s.inventory.filter(i => !(i.kcalEach > 0));
    const m = Object.assign({}, row, { units: 1 }); s.inventory.push(m); s.kcal = 300; s.health = 100;
    const ex0 = G.exposeBody; G.exposeBody = function (who, kind) { return kind === 'gut' ? true : ex0.apply(this, arguments); };
    return { m: G.itemDisplayName(m), name: m.name };
  });
  ok('(the landing pantry holds a staple that needs cooking)', !!set.m, JSON.stringify(set));
  if (!set.m) return;
  await P.sheets();
  await P.tap('[data-pl="menu"]'); await P.tap('[data-pl-menu="pack"]'); await P.page.waitForTimeout(300);
  if (await P.has('[data-pk-line]', 'Food')) await P.tap('[data-pk-line]', 'Food');
  await P.tap('[data-pk-item]', set.m); await P.page.waitForTimeout(300);
  await P.tap('[data-pk-v="eat"]'); await P.page.waitForTimeout(500);
  const text = await P.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  await P.shot('r-raw-grain-words');
  ok('the screen says it was eaten raw and needed cooking', /raw, and it needed cooking\. Your stomach knots/.test(text), text.slice(0, 700));
  ok('and never that it was off', !/was off/.test(text), text.slice(0, 700));
};
