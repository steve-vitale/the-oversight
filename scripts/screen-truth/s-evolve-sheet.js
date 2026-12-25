'use strict';
// An evolution in the play loop opens as a sheet over the screen (lead
// 2026-12-24: "Evolution opens the classic sheet ... Draw that choice in the
// play loop's look, with w10's sheet fix"). PREPARED: Green Thumb at mastery
// and its evolution staged (stageEvolution, as the third level does). The
// rest is real taps: the sheet, Not yet, the menu's You, a card.
const { SCENES } = require('../screen-truth-check');
const look = (P) => P.page.evaluate(() => {
  const sh = document.querySelector('.sheet-evolve'); const vis = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight; };
  const cards = sh ? [...sh.querySelectorAll('.lu-card')] : [];
  const notYet = sh ? [...sh.querySelectorAll('button')].find(b => /^Not yet$/.test(b.textContent.trim())) : null;
  const s = Scattering.Game.state.scholar;
  return { open: !!sh, cards: cards.length, firstSeen: vis(cards[0]), notYetSeen: vis(notYet), choices: (s.evolutionChoices || []).length, deferred: !!s.evolutionDeferred, evolved: (s.abilities || []).some(a => a.evolvedFrom === 'green_thumb'), classic: !!document.querySelector('.evolution-offer') };
});
const stage = (P) => P.prep((G) => { const s = G.state.scholar; s.abilities = [{ id: 'green_thumb', name: 'Green Thumb', level: 3, xp: 0 }]; s.evolutionDeferred = false; G.stageEvolution(s.abilities[0]); });
SCENES['evolve-sheet'] = async (P, ok) => {
  await stage(P);
  let l = await look(P);
  ok('the evolution opens as a sheet over the play loop, one card per choice', l.open && l.choices > 0 && l.cards === l.choices && !l.classic, l);
  ok('the first card and Not yet are on the phone screen', l.firstSeen && l.notYetSeen, l);
  await P.shot('evolve-sheet');
  await P.page.evaluate(() => { const b = [...document.querySelectorAll('.sheet-evolve button')].find(x => /^Not yet$/.test(x.textContent.trim())); b.dataset.w11 = 'notyet'; });
  await P.tap('[data-w11="notyet"]'); await P.page.waitForTimeout(400);
  l = await look(P);
  ok('Not yet: the sheet closes, the choice waits', !l.open && l.deferred && !l.evolved && l.choices > 0, l);
  await P.tap('[data-pl="menu"]'); await P.tap('[data-pl-menu="you"]'); await P.page.waitForTimeout(400);
  l = await look(P);
  ok('the menu\'s You opens the waiting evolution as its sheet again', l.open && l.cards === l.choices, l);
  await P.tap('.sheet-evolve [data-sheetpick="0"]'); await P.page.waitForTimeout(400);
  l = await look(P);
  ok('a card evolves the power, and the sheet closes', !l.open && l.evolved && !l.choices, l);
  await P.shot('evolve-chosen');
};
