'use strict';
// A skill at its top opens its family's evolution on the same sheet, in felt
// words (w13 2026-12-26; Steve: "Feelings and intuition at key upgrade
// times"). PREPARED: Old World Caches taken to its top (learnSkill, as a day's
// practice does). The rest is real taps: the card chooses, the sheet closes.
const { SCENES } = require('../screen-truth-check');
const look = (P) => P.page.evaluate(() => {
  const sh = document.querySelector('.sheet-evolve'); const vis = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight; };
  const cards = sh ? [...sh.querySelectorAll('.lu-card')] : [];
  const s = Scattering.Game.state.scholar, E = Scattering.Game.data.evolutions.evolutions;
  const texts = (s.evolutionChoices || []).map(c => (E.find(e => e.id === c.id) || {}).choiceText);
  const intro = sh ? ((sh.querySelector('.lu-intro') || {}).textContent || '') : '';
  const title = sh ? ((sh.querySelector('.sheet-head b') || {}).textContent || '') : '';
  return { open: !!sh, cards: cards.length, firstSeen: vis(cards[0]), choices: (s.evolutionChoices || []).length, intro, title,
    felt: cards.length > 0 && cards.every((c, i) => c.textContent.includes(texts[i] || '\u0000')),
    turned: (s.skillEvolutions || []).filter(r => r.evolution).map(r => r.evolution.id) };
});
SCENES['skill-evolve-felt'] = async (P, ok) => {
  await P.prep((G) => { G.learnSkill('old_world_cache', 3, 'practice'); });
  let l = await look(P);
  ok('the top of a skill opens its two choices as a sheet', l.open && l.choices === 2 && l.cards === 2, l);
  ok('...told as a feeling: no "Evolve", no level, no number', !/Evolve|level|\d/i.test(l.intro + ' ' + l.title) && /settled into you/.test(l.intro) && /Old World Caches/.test(l.title), l);
  ok('...each card in its felt words', l.felt, l);
  ok('...the first card is on the phone screen', l.firstSeen, l);
  await P.shot('skill-evolve-felt');
  await P.tap('.sheet-evolve [data-sheetpick="1"]'); await P.page.waitForTimeout(400);
  l = await look(P);
  ok('a card turns the skill, and the sheet closes', !l.open && l.turned.length === 1 && /^exploration__/.test(l.turned[0]), l);
  await P.shot('skill-evolve-chosen');
};
