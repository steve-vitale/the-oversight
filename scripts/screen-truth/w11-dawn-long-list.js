'use strict';
// A LONG DAWN LIST STILL LEAVES ONE PLAY SCREEN (w15's wording list, item 7,
// w11 2026-12-26; agent decision, not Steve's words). The opened first-light
// list is an explicitly opened list, so it may scroll; the play screen around
// it may not: the header, the strip and Set out / Stay stay on one phone
// screen however long the night's word is. Each section scrolled on its own
// up to 46% of the screen, so three long sections ran the foot off the page,
// and the lines inside a full section were squeezed to slivers.
// PREPARED: after the night has said its list, two residents die at Haven
// (hurtVillager, the real path) and the snares' listener leaves eighteen long
// lines for first light (nightNote).
const { SCENES } = require('../screen-truth-check');
SCENES['w11-dawn-long-list'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  await P.tap('[data-pl="fire"]'); await P.sheets();
  ok('the night is up', await P.has('[data-pl="sleep"]'));
  const seen = await P.prep((G) => {
    const ids = G.state.village.roster.filter(x => x !== G.villagerId && !(G.state.village.away || {})[x]).slice(0, 2);
    for (const id of ids) G.hurtVillager(id, 99999, 'monster', null, { monsterName: 'a beast' });
    for (let i = 0; i < 18; i++) G.nightNote('trap', `your snare number ${i + 1}, far down the creek past the fallen birch and the second bend, took a hare in the night and held it`);
    return { dead: ids.length };
  });
  ok('PREPARED: two died at Haven and eighteen lines wait for first light', seen.dead === 2, seen);
  await P.tap('[data-pl="sleep"]'); await P.sheets();
  await P.page.waitForSelector('.pl-dawn', { timeout: 10000 }).catch(() => {});
  for (let i = 0; i < 3 && await P.has('button', 'Speak for the dead'); i++) { await P.tap('button', 'Speak for the dead'); await P.sheets(); }
  ok('first light shows its strip', await P.has('[data-pl="dawn-cast"]'));
  await P.tap('[data-pl="dawn-cast"]');
  const fit = await P.page.evaluate(() => {
    const r = (q) => { const e = document.querySelector(q); return e ? e.getBoundingClientRect() : null; };
    const go = r('[data-pl="setout"]'), stay = r('[data-pl="stay"]'), strip = r('[data-pl="dawn-cast"]');
    const all = [...document.querySelectorAll('.pl-sec .pl-cast-line')], lines = all.length;
    const clipped = all.filter(e => e.scrollHeight > e.clientHeight + 1).length;
    const scrollers = [...document.querySelectorAll('.pl-dawn *')].filter(e => e.scrollHeight > e.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(e).overflowY)).length;
    return { page: document.documentElement.scrollHeight, inner: innerHeight, go: go && go.bottom, stay: stay && stay.bottom, strip: strip && strip.top, lines, clipped, scrollers };
  });
  ok('the list is open and long', fit.lines >= 18, fit);
  ok('the page itself does not scroll', fit.page <= fit.inner + 1, fit);
  ok('Set out and Stay are on the screen', fit.go != null && fit.go <= fit.inner && fit.stay != null && fit.stay <= fit.inner, fit);
  ok('the strip is on the screen', fit.strip != null && fit.strip >= 0, fit);
  ok('the list scrolls inside itself', fit.scrollers >= 1, fit);
  ok('every line is whole, none squeezed or cut', fit.clipped === 0, fit);
  await P.shot('w11-dawn-long-list');
};
