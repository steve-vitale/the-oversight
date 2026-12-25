'use strict';
// Growth is felt, not named: a gift that learns from the work it changes
// shows no depth and no count on the bearer's own page, however deep it is.
const { SCENES } = require('../screen-truth-check');
SCENES['w-quiet-gift'] = async (P, ok) => {
  // PREPARED: two gifts held, one nobody presses and one that is only pressed, both at their second depth.
  await P.prep((G) => { G.state.systemArrived = true; const D = id => G.data.abilities.find(a => a.id === id);
    const at = id => [{ id, name: D(id).name, desc: D(id).description, level: 2, xp: 4 }];
    G.state.scholar.abilities = at('the_touch'); G.state.scholar.backgroundAbilities = at('stoke'); });
  await P.tap('[data-pl="menu"]'); await P.tap('[data-pl-menu="you"]');
  const got = await P.page.evaluate(() => {
    const top = [...document.querySelectorAll('summary')].find(s => /Abilities/.test(s.textContent)); if (!top) return null;
    top.parentElement.open = true; top.scrollIntoView({ block: 'start' });
    return [...top.parentElement.querySelectorAll('details')].map(d => ({ text: d.textContent.replace(/\s+/g, ' ').trim().slice(0, 200), head: d.querySelector('summary').textContent.replace(/\s+/g, ' ').trim(), bar: !!d.querySelector('summary div[style*="width"]') }));
  });
  await P.shot('w-quiet-gift');
  const quiet = got && got[0], pressed = got && got[got.length - 1];
  ok('the page is up with both gifts', !!got && got.length > 1, got);
  ok('no depth and no count on the one nobody presses', !!quiet && !/\bL\d|level/i.test(quiet.text) && !quiet.bar, quiet);
  ok('control: the pressed one still shows them', !!pressed && /\bL2\b/.test(pressed.head) && pressed.bar, pressed);
};
