'use strict';
// Before you ask someone for food work, the card says what such a day has been
// bringing home (w5 2026-12-24), and for a hunt that it can hurt them (w5
// 2026-12-25). The longest lines must be whole on a phone.
const { SCENES } = require('../screen-truth-check');
SCENES['w-ask-food'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets(); await P.page.waitForSelector('.pl-evening', { timeout: 15000 }).catch(() => {});
  // PREPARED: what the evenings have shown (the figures are set; the game's own
  // record is proven in scripts/test-ask-says-food.js), and trust to be asked.
  const who = await P.prep((G) => {
    const v = G.state.village, id = v.roster.find(i => i !== G.villagerId && !(v.away || {})[i] && G.getPerson(i) && !G.getPerson(i).dead);
    (v.trust = v.trust || {})[id] = 60; (v.health = v.health || {})[id] = 100; delete (v.assignments || {})[id];
    const d = (k, n, z) => ({ k, n: n || 30, z: z || 0 });
    v.foodDays = { _haven: { own: d(2900), forage: d(12480), hunt: d(2310, 30, 0.6), garden: d(900, 2) }, [id]: { own: d(3120), fish: d(20) } };
    // someone who can take a goose, which turns on the hunter, and is no match for it
    for (const p of [G.getPerson(id), G.vpOf(id)]) if (p) p.formerOccupation = 'Butcher';
    G.regionAnimalPool = () => new Set(['canada_goose', 'cottontail_rabbit']); G.villagerCompetence = () => 0.7;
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
  ok('fishing that brought them nothing says so', /Next to nothing/.test(r.fish) && !/others/.test(r.fish), r.fish);
  ok('foraging says it is from others here', /About 12,500 kcal a day, from others here/.test(r.forage), r.forage);
  ok('hunting says when most days bring nothing', /About 2,300 kcal a day, most days nothing, from others here/.test(r.hunt), r.hunt);
  ok('and, before you ask, that it can hurt them, and how badly', /Could come home hurt, up to \d+ health/.test(r.hunt), r.hunt);
  ok('work with too few days says so, with no figure', /Too few days of it here to say what it brings/.test(r.garden) && !/kcal/.test(r.garden), r.garden);
  ok('work that is not food says nothing of food', !/kcal|Nobody/.test(r.wood), r.wood);
  ok('no words are cut, and the card fits the phone', !r.cut.length && !r.wide.length && r.page, { cut: r.cut, wide: r.wide, page: r.page });
};
