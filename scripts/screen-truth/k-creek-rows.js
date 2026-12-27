'use strict';
// The cistern's creek water (w8 2026-12-24, the lead's call on w13's seed
// 75901): with no clean water at Haven, the stores offer two rows, Drink
// unboiled creek water and Fill a bottle with it, unboiled; each says it can
// make you sick and why it is not boiled. Pressed by trusted touch, they
// drink it at a resident's load for the same litres, and bottle it risky.
const { SCENES } = require('../screen-truth-check');
SCENES['k-creek-rows'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  ok('the evening at Haven is up', await P.has('.pl-evening'));
  // PREPARED: the cistern holds only unboiled creek water, Haven has no wood,
  // the bearer is thirsty and carries no bottles.
  const st = await P.prep((G) => {
    const v = G.state.village, s = G.state.scholar;
    v.water = { clean: 0, dirty: 150 }; v.wood = 0;
    try { const m = G.stashState().materials; m.wood = 0; m.branch = 0; } catch (e) { console.warn('prep stash', e); }
    s.hydration = 20; s.water = [];
    return { offer: G.cisternOffer(), fuel: G.havenFuelLogs() };
  });
  ok('prepared: the offer is open, with no wood', st.offer && st.offer.open && st.offer.canDrink && st.fuel === 0, st);
  await P.tap('[data-pl-line="stores"]');
  const rows = await P.page.evaluate(() => [...document.querySelectorAll('[data-plh-gather^="creek"]')].map(b => { const r = b.getBoundingClientRect(); return { id: b.dataset.plhGather, text: b.textContent.replace(/\s+/g, ' ').trim(), risky: b.classList.contains('risky') || /risky/.test(b.className), disabled: !!b.disabled, top: r.top, bottom: r.bottom }; }));
  const drink = rows.find(r => r.id === 'creekdrink'), fill = rows.find(r => r.id === 'creekfill');
  ok('both rows are offered', !!drink && !!fill, rows);
  ok('the drink row says unboiled, why, and that it can make you sick', !!drink && /Drink unboiled creek water/.test(drink.text) && /no wood to boil it/.test(drink.text) && /can make you sick/.test(drink.text), drink);
  ok('the fill row says it stays unboiled and can make you sick', !!fill && /Fill a bottle with it, unboiled/.test(fill.text) && /can make you sick/.test(fill.text), fill);
  ok('both rows are marked risky and can be pressed', !!drink && !!fill && drink.risky && fill.risky && !drink.disabled && !fill.disabled, rows);
  await P.page.evaluate(() => { const b = document.querySelector('[data-plh-gather="creekdrink"]'); if (b) b.scrollIntoView({ block: 'center' }); });
  await P.shot('k-creek-rows');
  // Drink, by touch.
  const before = await P.prep((G) => ({ h: G.state.scholar.hydration, dirty: G.state.village.water.dirty }));
  await P.tap('[data-plh-gather="creekdrink"]'); await P.sheets();
  const after = await P.prep((G) => ({ h: G.state.scholar.hydration, dirty: G.state.village.water.dirty, cup: G.state.scholar.creekCup, load: (G.bodyLoad('scholar', 'water') || {}).load }));
  ok('touched, the bearer drinks two litres of creek water', after.h === 100 && after.dirty === before.dirty - 2 && after.cup && after.cup.litres === 2, { before, after });
  ok('at a resident\'s load for the same litres (one cup, 0.10)', Math.abs(after.load - 0.6) < 1e-9, after);
  const said = await P.page.evaluate(() => document.body.innerText);
  ok('the screen says what was drunk', /unboiled creek water from the cistern/.test(said), said.slice(0, 300));
  await P.shot('k-creek-drunk');
  // Fill, by touch: the stores again if the panel closed.
  if (!(await P.has('[data-plh-gather="creekfill"]'))) await P.tap('[data-pl-line="stores"]');
  const b2 = await P.prep((G) => ({ n: (G.state.scholar.water || []).length, dirty: G.state.village.water.dirty }));
  await P.tap('[data-plh-gather="creekfill"]'); await P.sheets();
  const a2 = await P.prep((G) => ({ n: (G.state.scholar.water || []).length, dirty: G.state.village.water.dirty, last: (G.state.scholar.water || []).slice(-1)[0] }));
  ok('touched, one bottle is filled from the creek side', a2.n === b2.n + 1 && a2.dirty === b2.dirty - 1, { b2, a2 });
  ok('and it is marked unboiled (risky)', a2.last && a2.last.quality === 'risky' && /unboiled/.test(a2.last.source || ''), a2.last);
  const fit = await P.page.evaluate(() => ({ page: document.documentElement.scrollHeight, inner: innerHeight }));
  ok('the evening still fits one screen', fit.page <= fit.inner + 1, fit);
  await P.shot('k-creek-filled');
};
