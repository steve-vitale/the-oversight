'use strict';
// The first raw bite of a hard food, read from the real screen (w11
// 2026-12-26, the lead's words call): a plant named by sight alone, one
// piece, eaten by its own Eat press, the gut's roll fixed. Never "edible";
// made ill, they know what it does to them raw; not made ill, only what a
// mouth feels. Prepared scene (labelled): the item is built by the game's
// own forage-item builder, the bearer hungry, and exposeBody fixed for the
// gut so each outcome can be shown.
const { SCENES } = require('../screen-truth-check');
const CASES = [['r-first-bite-nettle-ill', 'stinging_nettle', true, /you know what it does to you raw/],
  ['r-first-bite-nettle-well', 'stinging_nettle', false, /is hard going raw, and sits heavy/],
  ['r-first-bite-manioc', 'bitter_cassava', false, /is bitter, and leaves your mouth numb/]];
for (const [name, pid, sick, want] of CASES) SCENES[name] = async (P, ok) => {
  const set = await P.prep((G, a) => { // PREPARED: named by sight, one piece, hungry; the gut's roll fixed.
    const s = G.state.scholar, day = s.day, plant = G.data.plants.find(p => p.id === a.pid);
    delete G.state.codex.plants[a.pid]; G.identifyPlant(a.pid, 'observation');
    s.inventory = s.inventory.filter(i => !(i.kcalEach > 0));
    const m = G.foodForageItem(plant, true, 1, 100, day); s.inventory.push(m); s.kcal = 300; s.health = 100;
    const ex0 = G.exposeBody; G.exposeBody = function (who, kind) { return kind === 'gut' ? a.sick : ex0.apply(this, arguments); };
    return { m: G.itemDisplayName(m) };
  }, { pid, sick });
  await P.sheets();
  await P.tap('[data-pl="menu"]'); await P.tap('[data-pl-menu="pack"]'); await P.page.waitForTimeout(300);
  if (await P.has('[data-pk-line]', 'Food')) await P.tap('[data-pk-line]', 'Food');
  await P.tap('[data-pk-item]', set.m); await P.page.waitForTimeout(300);
  await P.tap('[data-pk-v="eat"]'); await P.page.waitForTimeout(500);
  const text = await P.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  await P.shot(name);
  ok('the screen never calls it edible', !/edible/i.test(text), text.slice(0, 700));
  ok('it says what the bite showed', want.test(text), text.slice(0, 700));
};
