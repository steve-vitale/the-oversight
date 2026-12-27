'use strict';
// Growth is felt, not named: no gift's card shows a depth or a count, however
// deep it is, and the burst when one grows carries no words. Every gift there is.
const { SCENES } = require('../screen-truth-check');
SCENES['w-quiet-gift'] = async (P, ok) => {
  // PREPARED: the System has come, and the bearer holds every gift at its second depth.
  const n = await P.prep((G) => { G.state.systemArrived = true;
    const all = G.data.abilities.filter(a => !G.isSkillLane(a.id)).map(a => ({ id: a.id, name: a.name, desc: a.description, level: 2, xp: 4 }));
    G.state.scholar.abilities = all.filter(a => a.id === 'the_touch'); G.state.scholar.backgroundAbilities = all.filter(a => a.id !== 'the_touch'); return all.length; });
  await P.tap('[data-pl="menu"]'); await P.tap('[data-pl-menu="you"]');
  const read = () => P.page.evaluate(() => {
    const top = [...document.querySelectorAll('summary')].find(s => /Abilities/.test(s.textContent)); if (!top) return [];
    top.parentElement.open = true; top.scrollIntoView({ block: 'start' });
    // the head and what is said of the passive number; a card's own prose is its own
    return [...top.parentElement.querySelectorAll('details')].map(d => { const h = d.querySelector('summary');
      const now = [...d.querySelectorAll('p')].filter(p => /^Passive:/.test(p.textContent)).map(p => p.textContent).join(' ');
      return { head: h.textContent.replace(/\s+/g, ' ').trim() + ' ' + now, bar: !!h.querySelector('div[style*="width"]') }; });
  });
  const bad = c => /\bL\d|\blevel\b|deepen/i.test(c.head) || c.bar;
  const cards = await read(); await P.shot('w-quiet-gift');
  ok('every gift is on the page', cards.length === n && n > 50, { cards: cards.length, n });
  ok('no card shows a depth or a count', cards.length > 0 && !cards.some(bad), cards.filter(bad).slice(0, 4));
  await P.page.evaluate(() => { const top = [...document.querySelectorAll('summary')].find(s => /Abilities/.test(s.textContent)); const h = top.parentElement.querySelector('details').querySelector('summary'); h.insertAdjacentHTML('beforeend', ' <span>L2</span><div style="width:40%"></div>'); });
  ok('control: a card with the old mark is caught', (await read()).filter(bad).length === 1);
  const burst = await P.page.evaluate(() => { const D = Scattering.drama || Scattering.Drama || window.Drama; if (!D || !D.abilityLevelUp) return null;
    const seen = [], sp = D.spawn; D.spawn = function (html) { seen.push(String(html).replace(/<[^>]*>/g, '').trim()); return sp.apply(this, arguments); };
    try { D.abilityLevelUp(4, 4, 0); } finally { D.spawn = sp; } return seen; });
  ok('the burst has no words', !!burst && burst.length > 0 && burst.every(t => !t), burst);
};
