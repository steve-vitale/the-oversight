'use strict';
// A water ask to someone who knows water only past a day's walk (a creek past
// the board, w12 2026-12-26) says on the card that runs take days. Whole on
// a phone.
const { SCENES } = require('../screen-truth-check');
SCENES['w-ask-water-far'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets(); await P.page.waitForSelector('.pl-evening', { timeout: 15000 }).catch(() => {});
  // PREPARED: trust to be asked, and a person whose memory holds no water
  // (the game's own reading of it is proven in test-water-assigned.js).
  const who = await P.prep((G) => {
    const v = G.state.village, id = v.roster.find(i => i !== G.villagerId && !(v.away || {})[i] && G.getPerson(i) && !G.getPerson(i).dead);
    (v.trust = v.trust || {})[id] = 60; (v.health = v.health || {})[id] = 100; delete (v.assignments || {})[id];
    v.vbrain = v.vbrain || {}; v.vbrain.places = v.vbrain.places || {}; v.vbrain.places[id] = {};
    const hx = v.px ?? 4, hy = v.py ?? 4; G.beyondTile(hx + 8, hy).type = 'creek'; G.vbrainNotePlace(id, hx + 8, hy);
    v.water = { clean: 0, dirty: 0 };
    return id;
  });
  if (!(await P.has(`[data-plh-person="${who}"]`))) await P.tap('button', "Haven's people");
  await P.tap(`[data-plh-person="${who}"]`); await P.tap('[data-plh-do="ask"]');
  await P.page.evaluate(() => { const e = document.querySelector('[data-plh-do="ask"][data-arg="water"]'); if (e) e.scrollIntoView({ block: 'center' }); });
  await P.shot('w2-ask-water-far');
  const fits = () => P.page.evaluate(() => {
    const cut = [...document.querySelectorAll('.pl-person *')].filter(e => e.children.length === 0 && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2) && getComputedStyle(e).overflow !== 'visible' && getComputedStyle(e).display !== 'inline').map(e => e.textContent);
    const wide = [...document.querySelectorAll('.pl-person small, .pl-person p')].filter(e => { const b = e.getBoundingClientRect(); return b.right > innerWidth + 1 || b.left < 0; }).map(e => e.textContent);
    const opt = t => { const e = document.querySelector(`[data-plh-do="ask"][data-arg="${t}"]`); return e ? e.innerText : ''; };
    return { cut, wide, water: opt('water'), wood: opt('wood'), page: document.documentElement.scrollHeight <= innerHeight + 1, body: (document.querySelector('.pl-person') || {}).innerText || '' };
  });
  const r = await fits();
  ok('the water choice says runs take days', /Water they know is past a day's walk: runs take days\./.test(r.water), r.water);
  ok('no words are cut', !r.cut.length && !r.wide.length, { cut: r.cut, wide: r.wide });
};
