'use strict';
// A water ask to someone who knows no water within reach says, on the card,
// that each run is a search (w12 2026-12-26, the lead: "Knowing none, the
// assignment card says so plainly"); asked, the standing row names it. The
// lines must be whole on a phone.
const { SCENES } = require('../screen-truth-check');
SCENES['w-ask-water'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets(); await P.page.waitForSelector('.pl-evening', { timeout: 15000 }).catch(() => {});
  // PREPARED: trust to be asked, and a person whose memory holds no water
  // (the game's own reading of it is proven in test-water-assigned.js).
  const who = await P.prep((G) => {
    const v = G.state.village, id = v.roster.find(i => i !== G.villagerId && !(v.away || {})[i] && G.getPerson(i) && !G.getPerson(i).dead);
    (v.trust = v.trust || {})[id] = 60; (v.health = v.health || {})[id] = 100; delete (v.assignments || {})[id];
    v.vbrain = v.vbrain || {}; v.vbrain.places = v.vbrain.places || {}; v.vbrain.places[id] = {};
    v.water = { clean: 0, dirty: 0 };
    return id;
  });
  if (!(await P.has(`[data-plh-person="${who}"]`))) await P.tap('button', "Haven's people");
  await P.tap(`[data-plh-person="${who}"]`); await P.tap('[data-plh-do="ask"]');
  await P.shot('w0-ask-water');
  const fits = () => P.page.evaluate(() => {
    const cut = [...document.querySelectorAll('.pl-person *')].filter(e => e.children.length === 0 && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2) && getComputedStyle(e).overflow !== 'visible' && getComputedStyle(e).display !== 'inline').map(e => e.textContent);
    const wide = [...document.querySelectorAll('.pl-person small, .pl-person p')].filter(e => { const b = e.getBoundingClientRect(); return b.right > innerWidth + 1 || b.left < 0; }).map(e => e.textContent);
    const opt = t => { const e = document.querySelector(`[data-plh-do="ask"][data-arg="${t}"]`); return e ? e.innerText : ''; };
    return { cut, wide, water: opt('water'), wood: opt('wood'), page: document.documentElement.scrollHeight <= innerHeight + 1, body: (document.querySelector('.pl-person') || {}).innerText || '' };
  });
  const r = await fits();
  ok('the water choice says each run is a search', /know no water in reach: each run is a search/.test(r.water), r.water);
  ok('other asks say nothing of water', !/water/.test(r.wood), r.wood);
  ok('no words are cut, and the card fits the phone', !r.cut.length && !r.wide.length && r.page, { cut: r.cut, wide: r.wide, page: r.page });
  await P.page.evaluate(() => { const e = document.querySelector('[data-plh-do="ask"][data-arg="water"]'); if (e) e.scrollIntoView({ block: 'center' }); });
  await P.shot('w0b-ask-water-choice');
  await P.tap('[data-plh-do="ask"][data-arg="water"]');
  await P.page.waitForTimeout(300);
  const said = await P.page.evaluate(() => document.body.innerText);
  if (!(await P.has('[data-plh-person]'))) await P.tap((await P.has('[data-plh="list"]')) ? '[data-plh="list"]' : 'button', (await P.has('[data-plh="list"]')) ? '' : "Haven's people");
  await P.tap(`[data-plh-person="${who}"]`);
  await P.shot('w1-asked-water');
  const r2 = await fits();
  ok('asked: the reply says it plainly', /know no water in reach/.test(said), said.slice(0, 600));
  ok('asked: the standing row says it is a search', /Each day: fetch water \(a search\)/.test(r2.body), r2.body.slice(0, 400));
  ok('asked: no words are cut, and the card fits the phone', !r2.cut.length && !r2.wide.length && r2.page, { cut: r2.cut, wide: r2.wide, page: r2.page });
};
