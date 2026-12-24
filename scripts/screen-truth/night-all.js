'use strict';
// The night screen with everything at once (lead's check, 2026-12-24): who is
// gone from Haven, words you may have missed, and the raw-meat warning under
// "Before you sleep", with Sleep still on the one phone screen.
const { SCENES } = require('../screen-truth-check');
const LONG = 'PREPARED LINE: Someone by the fire asks you to look at the snares by the river: one was torn open in the night and the catch lost, and they want to know if it was a beast or a person, and where the tracks go when the water turns cold.';
SCENES['night-all'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  ok('the evening at Haven is up', await P.has('.pl-evening'));
  // PREPARED: a villager dies of a beast (hurtVillager), a long line that
  // matters is said and never opened (Game.say), and you carry a raw
  // carcass, having learned what the smell brings (the meat lesson).
  const prep = await P.prep((G, t) => {
    const s = G.state.scholar;
    const id = G.state.village.roster.filter(x => x !== G.villagerId)[0];
    const died = String(G.displayName(id));
    G.hurtVillager(id, 99999, 'monster', null, { monsterName: 'a beast' });
    G.say(t);
    const deer = G.data.animals.find(a => a.id === 'white_tailed_deer') || G.data.animals.find(a => a.calories > 9000);
    s.inventory = (s.inventory || []).concat([G.foodCarcass(deer, deer.calories, s.day, 'hunted')]);
    s.meatLesson = 4;
    return { died };
  }, LONG);
  await P.tap('[data-pl="fire"]'); await P.sheets();
  ok('the night is up', await P.has('[data-pl="sleep"]'));
  // PREPARED: the night is spent past Haven's safe ground.
  const out = await P.prep((G) => {
    const W = G.map.w || G.map.width || 40, H = G.map.h || G.map.height || 40;
    let moved = false;
    for (let r = 2; r < 12 && !moved; r++) for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]]) {
      const x = G.map.px + dx, y = G.map.py + dy;
      if (x < 0 || y < 0 || x >= W || y >= H || G.isSafeTile(x, y)) continue;
      G.map.px = x; G.map.py = y; moved = true; break;
    }
    return { moved, warn: (G.sleepPreview() || {}).meatWarn || '' };
  });
  ok('prepared: you sleep off safe ground with raw meat', out.moved && !!out.warn, out);
  ok('the night is still up', await P.has('[data-pl="sleep"]'));
  const night = await P.page.evaluate(() => {
    const q = (s) => [...document.querySelectorAll(s)].map(e => e.textContent);
    const secs = [...document.querySelectorAll('.pl-night .pl-sec')].map(e => ({ cls: e.className, eyebrow: (e.querySelector('.pl-eyebrow') || {}).textContent || '' }));
    const sleep = document.querySelector('[data-pl="sleep"]').getBoundingClientRect();
    return { gone: q('.pl-gone .pl-feel'), secs, miss: (document.querySelector('[data-pl="miss-more"]') || {}).textContent || '', body: document.querySelector('.pl-night').textContent,
      page: document.documentElement.scrollHeight, inner: innerHeight, sleepTop: sleep.top, sleepBottom: sleep.bottom };
  });
  ok('the night names who died, and of what', night.gone.some(t => t === prep.died + ' was killed by a beast.'), night.gone);
  ok('the night offers what you may have missed', /You may have missed \(\d+\)/.test(night.miss), night.miss);
  ok('the raw-meat warning is on the night', /no fire to last the night/i.test(night.body), night.body.slice(0, 400));
  const before = night.secs.filter(s => s.eyebrow === 'Before you sleep');
  ok('one "Before you sleep" heading, after Gone from Haven', before.length === 1 && night.secs.findIndex(s => /pl-gone/.test(s.cls)) < night.secs.findIndex(s => s.eyebrow === 'Before you sleep'), night.secs);
  ok('everything fits one screen with Sleep on it', night.page <= night.inner + 1 && night.sleepBottom <= night.inner, { page: night.page, inner: night.inner, sleep: night.sleepBottom });
  await P.shot('night-all');
  // Opened, the missed list hides the warning; Fewer brings it back.
  await P.tap('[data-pl="miss-more"]');
  const open = await P.page.evaluate(() => ({ list: [...document.querySelectorAll('.pl-missed .pl-cast-line')].map(p => p.textContent), body: document.querySelector('.pl-night').textContent, sleep: document.querySelector('[data-pl="sleep"]').getBoundingClientRect().bottom, inner: innerHeight }));
  ok('opened, the unread line is in the list', open.list.some(t => /^PREPARED LINE/.test(t)), open.list.slice(0, 3));
  ok('opened, Sleep is still on screen', open.sleep <= open.inner, open);
  await P.shot('night-all-missed');
  await P.tap('[data-pl="miss-more"]');
  const back = await P.page.evaluate(() => document.querySelector('.pl-night').textContent);
  ok('closed again, the warning is back above Sleep', /no fire to last the night/i.test(back), back.slice(0, 300));
};
