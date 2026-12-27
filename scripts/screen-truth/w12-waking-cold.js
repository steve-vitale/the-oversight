'use strict';
// The waking cold on open ground (w12 2026-12-27, lead: the day shiver and
// rest's shiver read the air, temperature.js airFreezes, as the night's cold
// reads nightFreezes, not the weather roll's word 'cold'). The bearer out at
// a place works through the end of midday by a real field press: at
// a clear winter midday below freezing the shiver takes its 20 kcal and says
// the freezing air did; at a summer midday the roll calls 'cold' nothing
// shivers. Either way no line calls it a cold snap, and the screen is whole.
// PREPARED: winter or summer by skipping to the season's middle (no event
// card at the skip); the bearer on wild ground with nothing about, fed and
// watered, midday a few minutes from its end; a say-spy records what
// the game said.
const { SCENES } = require('../screen-truth-check');

const read = (P) => P.page.evaluate(() => {
  const place = document.querySelector('.pl-place');
  const acts = [...document.querySelectorAll('.pl-place .pl-choice, .pl-place .pl-go, .pl-place .pl-foot-row button')].filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect().bottom);
  const lines = [...document.querySelectorAll('.pl-place .pl-line')].filter(e => e.getClientRects().length).map(e => ({ text: e.textContent.trim(), px: parseFloat(getComputedStyle(e).fontSize) }));
  return { part: Scattering.Game.dayPart, lines, acts: acts.length, low: Math.max(0, ...acts), inner: innerHeight, page: document.documentElement.scrollHeight, wide: document.documentElement.scrollWidth <= innerWidth, body: document.body.innerText };
});

const scene = (season, weather) => async (P, ok) => {
  await P.tap('[data-pl="setout"]'); await P.sheets();
  await P.page.waitForSelector('.pl-place', { timeout: 10000 }).catch(() => {});
  ok('out at a place', await P.has('.pl-place'));
  const set = await P.prep((G, a) => {
    const s = G.state.scholar;
    let prev = null, start = 1; const mid = {};
    for (let d = s.day; d <= s.day + 400; d++) { const id = (G.season(d) || {}).id; if (id !== prev) { if (prev && !mid[prev] && d - start > 10) mid[prev] = Math.floor((start + d - 1) / 2); prev = id; start = d; } }
    if ((G.season(s.day) || {}).id !== a.season) {
      if (!mid[a.season]) return null;
      s.day = mid[a.season]; G.triggerEvent = function () { return false; };
    }
    G.state.weather = a.weather;
    G.state.worldMonsters = []; G.state.wanderer = null; G.pendingEncounter = null; G.state.journey = null;
    s.health = 80; s.kcal = 3000; s.hydration = 80; s.energy = 80; s.insideTent = null;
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
    T[at.y][at.x].wildlife = {}; s.animal = null; s.monster = null;
    const per = (G.TIME && G.TIME.TICKS_PER_PART) || 128;
    G.dayPart = 1; s.dayTicks = 2 * per - 2;
    window.__said = [];
    const sy = G.say; G.say = function (m) { window.__said.push(String(m)); return sy.apply(this, arguments); };
    return { at, season: (G.season(s.day) || {}).id, airC: G.temperature.tempC(s.day, 1), freezes: G.temperature.tempC(s.day, 1) < 0, exposed: !G.shelteredFromSky() && !G.nearFire() && !G.playerAtHaven() };
  }, { season, weather });
  ok('prepared: ' + season + ' midday on wild ground, exposed', !!set && set.season === season && set.exposed, set);
  const r0 = await read(P);
  await P.shot('w12-waking-cold-before-' + season + '-' + r0.inner);
  const btns = await P.page.evaluate(() => [...document.querySelectorAll('.pl-place button')].filter(b => b.getClientRects().length).map(b => (b.getAttribute('data-pl-act') || b.getAttribute('data-pl') || '?') + ': ' + b.textContent.replace(/\s+/g, ' ').trim()));
  console.log('     presses ' + JSON.stringify(btns));
  const sel = (await P.has('.pl-place [data-pl-act^="Forage"]')) ? '.pl-place [data-pl-act^="Forage"]' : '.pl-place [data-pl-act]';
  ok('a field press is on the screen', await P.has(sel), sel);
  await P.tap(sel); await P.sheets();
  await P.page.waitForTimeout(600);
  const r = await read(P);
  const said = await P.page.evaluate(() => window.__said || []);
  console.log('     shot ' + await P.shot('w12-waking-cold-' + season + '-' + weather + '-' + r.inner));
  ok('the press worked through the end of midday', r.part >= 2, { part: r.part, said: said.slice(0, 6) });
  const shiver = said.filter(m => /steals your warmth/.test(m));
  const onScreen = r.lines.find(l => /freezing air steals your warmth/.test(l.text));
  if (set.freezes) {
    ok('a midday below freezing (' + set.airC + ' C, the roll "' + weather + '"): the shiver took its 20, once', shiver.length === 1 && /freezing air steals your warmth.*-20 kcal shivering/.test(shiver[0]), shiver);
    ok('the shiver is read on the screen, at reading size', !!onScreen && onScreen.px >= 14, r.lines);
    // A long line shows its first lines and opens with a touch ("more"):
    // opened, the cost reads whole on the screen.
    const cut = await P.page.evaluate(() => { const e = [...document.querySelectorAll('.pl-place [data-pl="line"]')].find(x => x.getClientRects().length); return !!e && e.scrollHeight > e.clientHeight + 1; });
    if (cut) { await P.tap('.pl-place [data-pl="line"]'); await P.page.waitForTimeout(400); }
    // Where the words "-20 kcal shivering." sit: inside the line's own box
    // and inside the phone's screen (a long line scrolls in its own box).
    const opened = await P.page.evaluate(() => {
      const e = [...document.querySelectorAll('.pl-place [data-pl="line"]')].find(x => x.getClientRects().length); if (!e) return null;
      const b = e.getBoundingClientRect();
      const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n, at = null;
      while ((n = w.nextNode())) { const i = n.textContent.indexOf('-20 kcal shivering.'); if (i >= 0) { const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 19); const rs = [...rg.getClientRects()]; at = { top: Math.min(...rs.map(q => q.top)), bottom: Math.max(...rs.map(q => q.bottom)) }; break; } }
      return { box: { top: b.top, bottom: b.bottom }, at, inner: innerHeight };
    });
    await P.shot('w12-waking-cold-opened-' + r.inner);
    ok('opened by touch, the 20 kcal reads in the line\'s box, on the screen', !!opened && !!opened.at && opened.at.top >= opened.box.top - 1 && opened.at.bottom <= opened.box.bottom + 1 && opened.at.bottom <= opened.inner, { cut, opened });
  } else {
    ok('a midday above freezing (' + set.airC + ' C, the roll "' + weather + '"): nothing shivers', shiver.length === 0 && !said.some(m => /kcal shivering|Shivering burns fuel/.test(m)), said.filter(m => /shiver/i.test(m)));
    ok('and the screen says nothing of a shiver', !/steals your warmth|kcal shivering/.test(r.body), r.lines);
  }
  ok('no line on the screen calls it a cold snap', !/cold snap/i.test(r.body) && !said.some(m => /cold snap steals|snap means nothing/.test(m)), said.filter(m => /snap/i.test(m)));
  ok('every action is on the one screen', r.acts > 0 && r.low <= r.inner && r.page <= r.inner + 1 && r.wide, { low: r.low, inner: r.inner, page: r.page, acts: r.acts });
};
SCENES['w12-freezing-morning'] = scene('winter', 'clear');
SCENES['w12-warm-cold-morning'] = scene('summer', 'cold');
