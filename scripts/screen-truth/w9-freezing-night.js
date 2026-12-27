'use strict';
// A freezing night on open ground (w9 2026-12-27, lead: a night is cold when
// it freezes by dawn, temperature.js nightFreezes, not when the roll says
// 'cold'). What the bearer reads the morning after a clear winter night
// slept in the open: the cold took its cut, named as a freezing night, read
// whole on the one screen. Reverse: a warm summer night the roll calls
// 'cold' says nothing of the cold. Real Sleep each time.
// PREPARED: winter is the browser's own late December (the sky clear, or a
// cold snap if a clear night would not freeze); summer is reached by skipping
// the months with no event at dawn, the roll 'cold'; the bearer on wild ground with nothing hunting there, at 40
// HP, fed and watered.
const { SCENES } = require('../screen-truth-check');

const read = (P) => P.page.evaluate(() => {
  const G = Scattering.Game;
  const place = document.querySelector('.pl-place');
  const acts = [...document.querySelectorAll('.pl-place .pl-choice, .pl-place .pl-go, .pl-place .pl-foot-row button')].filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect().bottom);
  const lines = [...document.querySelectorAll('.pl-place .pl-line')].filter(e => e.getClientRects().length).map(e => ({ text: e.textContent.trim(), cut: e.scrollHeight > e.clientHeight + 1, px: parseFloat(getComputedStyle(e).fontSize) }));
  return { day: G.state.scholar.day, part: G.dayPart, hp: Math.round(G.state.scholar.health), lines, acts: acts.length, low: Math.max(0, ...acts), inner: innerHeight, page: document.documentElement.scrollHeight, body: place ? place.innerText.slice(0, 700) : document.body.innerText.slice(0, 300) };
});

const scene = (season, weather) => async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  await P.tap('[data-pl="fire"]'); await P.sheets();
  ok('the night is up', await P.has('[data-pl="sleep"]'));
  const set = await P.prep((G, a) => {
    const s = G.state.scholar;
    let prev = null, start = 1; const mid = {};
    for (let d = s.day; d <= s.day + 400; d++) { const id = (G.season(d) || {}).id; if (id !== prev) { if (prev && !mid[prev] && d - start > 10) mid[prev] = Math.floor((start + d - 1) / 2); prev = id; start = d; } }
    const here = (G.season(s.day) || {}).id;
    if (here !== a.season) {
      if (!mid[a.season]) return null;
      // PREPARED: the months are skipped to that season, so nothing that
      // the skip itself would set off at dawn (an event card) takes the
      // morning's line: no event fires tonight.
      s.day = mid[a.season]; G.triggerEvent = function () { return false; };
    }
    G.state.weather = a.weather;
    if (a.season === 'winter' && !G.nightFreezes(s.day)) G.state.weather = 'cold';
    G.state.worldMonsters = []; G.state.wanderer = null; G.pendingEncounter = null;
    s.health = 40; s.kcal = 3000; s.hydration = 80;
    const T = G.map.tiles, home = { x: G.map.px, y: G.map.py };
    let at = null;
    for (let r = 2; r < 14 && !at; r++) for (let dy = -r; dy <= r && !at; dy++) for (let dx = -r; dx <= r && !at; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const x = home.x + dx, y = home.y + dy, t = T[y] && T[y][x];
      if (!t || !/forest_floor|grove|meadow/.test(t.type) || G.isSafeTile(x, y)) continue;
      at = { x, y };
    }
    if (!at) return null;
    G.map.px = at.x; G.map.py = at.y;
    T[at.y][at.x].wildlife = {};
    return { at, day: s.day, season: (G.season(s.day) || {}).id, bed: G.sleepQuality(), freezes: G.nightFreezes(s.day), dawnC: G.temperature.tempC(s.day + 1, 0) };
  }, { season, weather });
  ok('prepared: ' + season + ' on wild ground, the cold ground for a bed', !!set && set.bed === 'ground' && set.season === season, set);
  await P.tap('[data-pl="sleep"]'); await P.page.waitForTimeout(1500); await P.sheets();
  await P.page.waitForSelector('.pl-place', { timeout: 10000 }).catch(() => {});
  const r = await read(P);
  const tag = `${season}-${weather}-${r.inner}`;
  console.log('     shot ' + await P.shot('w9-freezing-night-' + tag));
  ok('it is first light where you slept', r.day === set.day + 1 && r.part === 0 && r.acts > 0, r);
  const cold = r.lines.find(l => /freezing night|cold got in/.test(l.text));
  if (set.freezes) {
    ok('a night that froze by dawn (' + set.dawnC + ' C): the cold took its 15', r.hp === 25, r.hp);
    ok('the morning line says the cold got in, at reading size', !!cold && /-15 health/.test(cold.text) && /The cold got in/.test(cold.text) && cold.px >= 14, r.lines);
    // A long line shows its first lines and opens with a touch (the play
    // loop's "more"): opened, it reads whole, naming the freezing night.
    if (cold && cold.cut) { await P.tap('.pl-place [data-pl="line"]'); await P.page.waitForTimeout(400); }
    // Opened on a short phone the line keeps the screen whole and scrolls in
    // its own box: a touch swipe inside it reads it to its end.
    const box = () => P.page.evaluate(() => { const e = [...document.querySelectorAll('.pl-place [data-pl="line"]')].find(x => x.getClientRects().length); if (!e) return null; const b = e.getBoundingClientRect(); return { top: b.top, bottom: b.bottom, end: e.scrollHeight - e.scrollTop <= e.clientHeight + 1, open: e.classList.contains('open'), text: e.textContent }; });
    for (let i = 0; i < 6; i++) { const b = await box(); if (!b || b.end) break; await P.swipe(195, b.bottom - 8, 195, Math.max(b.top + 8, b.bottom - 120)); await P.page.waitForTimeout(200); }
    const opened = await read(P), b = await box();
    await P.shot('w9-freezing-night-opened-' + r.inner);
    ok('opened by touch, read to its end in its own box, it names the freezing night; the screen stays whole', !!b && b.end && /freezing night/.test(b.text) && opened.page <= opened.inner + 1, { b, page: opened.page, inner: opened.inner });
  } else {
    ok('a night above freezing (' + set.dawnC + ' C, the roll "' + weather + '"): no cut, the night healed', r.hp > 40, r.hp);
    ok('the morning says nothing of the cold', !cold && !/freezing|cold got in/.test(r.body), r.lines);
  }
  ok('every action is on the one screen', r.low <= r.inner && r.page <= r.inner + 1, { low: r.low, inner: r.inner, page: r.page });
};
SCENES['w9-freezing-night'] = scene('winter', 'clear');
SCENES['w9-warm-cold-roll'] = scene('summer', 'cold');
