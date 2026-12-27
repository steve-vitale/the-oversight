'use strict';
// Y (w9 2026-12-25, death news step 2): a death away from Haven is heard
// only when someone who knows it comes home. The phone shows nothing of it
// before (the headcount keeps them), then shows the word that came home and
// the telling, on one screen with the day's controls.
const { SCENES } = require('../screen-truth-check');
const where = (re) => (P) => P.page.evaluate((src) => {
  const rx = new RegExp(src);
  const all = [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 || [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
  const e = all.find(x => x.getClientRects().length && rx.test(x.textContent));
  if (!e) return null;
  const r = e.getBoundingClientRect();
  return { text: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 200), top: r.top, bottom: r.bottom, right: r.right, sw: e.scrollWidth, cw: e.clientWidth, inner: innerHeight, page: document.documentElement.scrollHeight };
}, re.source);
SCENES['y-death-word'] = async (P, ok) => {
  ok('first light is up', await P.has('[data-pl="setout"]'));
  // PREPARED: one of the residents is out on an expedition three tiles away
  // and dies there with nobody of Haven beside them.
  const s1 = await P.prep((G) => {
    const v = G.state.village, hv = { x: v.px != null ? v.px : 4, y: v.py != null ? v.py : 4 };
    const roster = (v.roster || []).filter(id => id !== G.villagerId);
    const A = roster[0], W = roster[1], far = { x: hv.x, y: Math.min(G.map.tiles.length - 1, hv.y + 3) };
    G.npcSetNode(A, far.x, far.y);
    v.away = v.away || {}; v.away[A] = { nx: far.x, ny: far.y, purpose: 'expedition', sinceDay: G.state.scholar.day, sincePart: G.dayPart || 0, duration: 8 };
    const head0 = (G._fullStatus || G.status).call(G).rosterCount;
    G.expedDeath(A, 'a Black Bear', String(G.displayName(A)), true, null);
    globalThis.__yDeath = { A, W };
    return { A, W, name: String(G.displayName(A)), wname: String(G.displayName(W)), head0, head1: (G._fullStatus || G.status).call(G).rosterCount, heard: G.havenKnowsDeath(A), bearer: G.bearerKnowsDeath(A) };
  });
  ok('before the word: Haven has not heard, the bearer does not know, the headcount keeps them', !s1.heard && !s1.bearer && s1.head1 === s1.head0, s1);
  const before = await where(new RegExp(s1.name.split(' ')[0] + '.* is dead'))(P);
  ok('before the word: nothing on the screen says they are dead', !before, before);
  await P.shot('y-death-before');
  // Out for the day and home again, by touch.
  await P.tap('[data-pl="setout"]'); await P.sheets();
  await P.page.waitForSelector('.pl-place', { timeout: 10000 }).catch(() => {});
  ok('out at a place', await P.has('.pl-place'));
  for (let i = 0; i < 6; i++) {
    const home = await P.prep((G) => G.map.px === (G.state.village.px ?? 4) && G.map.py === (G.state.village.py ?? 4));
    if (home) break;
    // Something met on the way: the same Head home row, as an encounter's
    // (data-pl-sd), is what a player taps then (posts3 2026-12-26: a world
    // drawn differently met a toad at the first place).
    await P.page.waitForSelector('[data-pl="home"], [data-pl-sd="home"]', { timeout: 6000 }).catch(() => {});
    const homeSel = (await P.has('[data-pl="home"]')) ? '[data-pl="home"]' : (await P.has('[data-pl-sd="home"]')) ? '[data-pl-sd="home"]' : null;
    if (!homeSel) break;
    await P.tap(homeSel); await P.sheets();
    await P.page.waitForTimeout(400);
  }
  const mid = await P.prep((G) => { const { A } = globalThis.__yDeath; return { heard: G.havenKnowsDeath(A), bearer: G.bearerKnowsDeath(A) }; });
  ok('home, and still nobody has heard', !mid.heard && !mid.bearer, mid);
  // PREPARED: the second resident saw it and walks in with the word while
  // the bearer is home (a carrier at Haven; the engine's own part tick,
  // deathNewsTick, which runs on every part change).
  await P.prep((G) => {
    const { A, W } = globalThis.__yDeath, v = G.state.village;
    G.npcSetNode(W, v.px ?? 4, v.py ?? 4);
    const rec = G.deathNewsOf(A); rec.carriers = (rec.carriers || []).concat([W]);
    G.deathNewsTick();
  });
  const s3 = await P.prep((G) => { const { A } = globalThis.__yDeath; return { heard: G.havenKnowsDeath(A), bearer: G.bearerKnowsDeath(A), head: (G._fullStatus || G.status).call(G).rosterCount, home: G.map.px === (G.state.village.px ?? 4) && G.map.py === (G.state.village.py ?? 4) }; });
  ok('home: Haven heard and the bearer was told, the headcount drops', s3.heard && s3.bearer && s3.home && s3.head === s1.head0 - 1, s3);
  const word = await where(/comes home with word: .* is dead|At the fire they tell you: .* is dead/)(P);
  ok('the phone shows the word that came home', !!word, word);
  ok('...on screen, nothing cut sideways', !!word && word.bottom <= word.inner && word.top >= 0 && word.sw <= word.cw + 1 && word.right <= 390, word);
  await P.shot('y-death-word');
};
