'use strict';
// B1 (blind study 1, all four players): a line cut short says "more", and
// words never read in full come back at night under "You may have missed".
const { SCENES } = require('../screen-truth-check');
// A line that matters (an ask, a loss): only those are offered as missed (2026-12-24).
const LONG = 'PREPARED LINE: Someone by the fire asks you to look at the snares by the river: one was torn open in the night and the catch lost, and they want to know if it was a beast or a person, and where the tracks go when the water turns cold.';
SCENES['b1-missed'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  ok('the evening at Haven is up', await P.has('.pl-evening'));
  // PREPARED: a long narration line said at Haven (Game.say).
  await P.prep((G, t) => { G.say(t); }, LONG);
  const cut = await P.page.evaluate(() => { const l = document.querySelector('[data-pl="line"]'); if (!l) return null; return { cut: l.classList.contains('cut'), more: getComputedStyle(l, '::after').content, text: l.textContent.slice(0, 40) }; });
  ok('the long line is cut and says "more"', cut && cut.cut && /more/.test(cut.more || ''), cut);
  await P.shot('b1-cut-line-more');
  await P.tap('[data-pl="line"]');
  const open = await P.page.evaluate(() => { const l = document.querySelector('[data-pl="line"]'); return l && l.classList.contains('open') && getComputedStyle(l, '::after').content; });
  ok('tapped, it opens and the mark goes', open === 'none' || open === 'normal', open);
  // PREPARED: a second long line, never opened.
  await P.prep((G, t) => { G.say(t.replace('PREPARED LINE', 'SECOND LINE')); }, LONG);
  await P.tap('[data-pl="fire"]'); await P.sheets();
  ok('the night is up', await P.has('[data-pl="sleep"]'));
  const row = await P.page.evaluate(() => { const b = document.querySelector('[data-pl="miss-more"]'); return b && b.textContent; });
  ok('the night offers what you may have missed', /You may have missed \(\d+\)/.test(row || ''), row);
  await P.shot('b1-night-missed-row');
  await P.tap('[data-pl="miss-more"]');
  const list = await P.page.evaluate(() => [...document.querySelectorAll('.pl-missed .pl-cast-line')].map(p => p.textContent));
  ok('the unread line is in the list', list.some(t => /SECOND LINE/.test(t)), list.slice(0, 4));
  ok('the line opened and read is not', !list.some(t => /^PREPARED LINE/.test(t)), list.slice(0, 4));
  const fit = await P.page.evaluate(() => ({ page: document.documentElement.scrollHeight, inner: innerHeight, sleep: document.querySelector('[data-pl="sleep"]').getBoundingClientRect().bottom }));
  ok('opened, the night still fits with Sleep on screen', fit.page <= fit.inner + 1 && fit.sleep <= fit.inner, fit);
  await P.shot('b1-night-missed-list');
};
