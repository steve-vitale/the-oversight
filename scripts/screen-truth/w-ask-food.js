'use strict';
// Before you ask someone for food work, the card says what such a day has been
// bringing home (w5 2026-12-24). The longest lines must be whole on a phone.
const { SCENES } = require('../screen-truth-check');
SCENES['w-ask-food'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets(); await P.page.waitForSelector('.pl-evening', { timeout: 15000 }).catch(() => {});
  // PREPARED: what the evenings have shown (the figures are set; the game's own
  // record is proven in scripts/test-ask-says-food.js), and trust to be asked.
  const who = await P.prep((G) => {
    const v = G.state.village, id = v.roster.find(i => i !== G.villagerId && !(v.away || {})[i] && G.getPerson(i) && !G.getPerson(i).dead);
    (v.trust = v.trust || {})[id] = 60; (v.health = v.health || {})[id] = 100; delete (v.assignments || {})[id];
    v.foodDays = { _haven: { own: 2900, forage: 12480, hunt: 20 }, [id]: { own: 3120, fish: 2410 } };
    return id;
  });
  if (!(await P.has(`[data-plh-person="${who}"]`))) await P.tap('button', "Haven's people");
  await P.tap(`[data-plh-person="${who}"]`); await P.tap('[data-plh-do="ask"]');
  await P.shot('w0-ask');
  const r = await P.page.evaluate(() => {
    const cut = [...document.querySelectorAll('.pl-person *')].filter(e => e.children.length === 0 && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2) && getComputedStyle(e).overflow !== 'visible' && getComputedStyle(e).display !== 'inline').map(e => e.textContent);
    const opt = t => { const e = document.querySelector(`[data-plh-do="ask"][data-arg="${t}"]`); return e ? e.innerText : ''; };
    const wide = [...document.querySelectorAll('.pl-person small, .pl-person p')].filter(e => { const b = e.getBoundingClientRect(); return b.right > innerWidth + 1 || b.left < 0; }).map(e => e.textContent);
    return { cut, wide, note: (document.querySelector('.pl-person .pl-body') || {}).innerText, fish: opt('fish'), forage: opt('forage'), hunt: opt('hunt'), garden: opt('garden'), wood: opt('wood'), page: document.documentElement.scrollHeight <= innerHeight + 1 };
  });
  ok('a day left to themselves is said above the choices', /Left to themselves, they bring home about 3,100 kcal a day, counting days they bring nothing\./.test(r.note || ''), r);
  ok('fishing says what their own days of it brought', /About 2,400 kcal a day/.test(r.fish) && !/others/.test(r.fish), r.fish);
  ok('foraging says it is from others here', /About 12,500 kcal a day, from others here/.test(r.forage), r.forage);
  ok('a hunt that brings nothing says so', /Next to nothing, from others here/.test(r.hunt), r.hunt);
  ok('work nobody has done says so, with no figure', /Nobody here has spent a day on it yet/.test(r.garden) && !/kcal/.test(r.garden), r.garden);
  ok('work that is not food says nothing of food', !/kcal|Nobody/.test(r.wood), r.wood);
  ok('no words are cut, and the card fits the phone', !r.cut.length && !r.wide.length && r.page, { cut: r.cut, wide: r.wide, page: r.page });
};
