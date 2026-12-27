'use strict';
// First light after a death, with a night word too (merge of B3 with the
// contests' night word, 2026-12-24): one strip and one list. The first line
// is who died or left, then the night word, the broadcast, then missed
// lines; nothing shown twice; still one phone screen.
const { SCENES } = require('../screen-truth-check');
SCENES['b3-gone-and-word'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  await P.tap('[data-pl="fire"]'); await P.sheets();
  ok('the night is up', await P.has('[data-pl="sleep"]'));
  // PREPARED: after the night has said its list, a villager dies of a beast
  // (hurtVillager, the real path) and a snare's catch is noted for first
  // light (nightNote, the traps' own listener).
  const seen = await P.prep((G) => {
    // someone at Haven that night: the death of a person out on an errand is
    // not said until word of it comes home (corpses.js deathNewsOpen).
    const id = G.state.village.roster.filter(x => x !== G.villagerId && !(G.state.village.away || {})[x])[0];
    const n = String(G.displayName(id));
    G.hurtVillager(id, 99999, 'monster', null, { monsterName: 'a beast' });
    G.nightNote('trap', 'your snare by the creek took a hare');
    return { n, known: G.bearerKnowsDeath(id) };
  });
  const who = seen.n;
  ok('PREPARED: the one who died was at Haven, so you know of it', seen.known === true, seen);
  await P.tap('[data-pl="sleep"]'); await P.sheets();
  await P.page.waitForSelector('.pl-dawn', { timeout: 10000 }).catch(() => {});
  if (await P.has('button', 'Speak for the dead')) { await P.tap('button', 'Speak for the dead'); await P.sheets(); }
  const strip = await P.page.evaluate(() => { const s = document.querySelector('.pl-cast-strip'); return s && { line: s.querySelector('.pl-cast-line').textContent, tag: (s.querySelector('small') || {}).textContent || '' }; });
  ok('the first line is who died, and of what', !!strip && strip.line === who + ' was killed by a beast.', { strip, who });
  const fit = await P.page.evaluate(() => ({ page: document.documentElement.scrollHeight, inner: innerHeight, go: (document.querySelector('[data-pl="setout"]') || { getBoundingClientRect: () => ({ bottom: 1e9 }) }).getBoundingClientRect().bottom }));
  ok('first light fits one screen with Set out on it', fit.page <= fit.inner + 1 && fit.go <= fit.inner, fit);
  await P.shot('b3-gone-and-word');
  await P.tap('[data-pl="dawn-cast"]');
  const list = await P.page.evaluate(() => [...document.querySelectorAll('.pl-sec')].map(s => ({ head: (s.querySelector('.pl-eyebrow') || {}).textContent, lines: [...s.querySelectorAll('.pl-cast-line')].map(p => p.textContent) })));
  const heads = list.map(s => s.head), all = list.flatMap(s => s.lines);
  ok('the list leads with Gone from Haven, then the night word', heads[0] === 'Gone from Haven' && heads[1] === 'First light', heads);
  ok('the snare\'s catch is in the night word', (list[1] || { lines: [] }).lines.some(t => /snare by the creek took a hare/.test(t)), list);
  ok('nothing is shown twice', new Set(all).size === all.length, all);
  ok('the death is not repeated as a missed line', all.filter(t => t.indexOf(who) === 0 && /killed/.test(t)).length === 1, all);
  await P.shot('b3-gone-and-word-list');
};
