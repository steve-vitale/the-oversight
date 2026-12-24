'use strict';
// Waking away from Haven with a first gift (w6, 2026-12-24): the place card
// carries what the night did beside you (nightWord.js) first; when you have done
// something about the morning, what the gift tells you there (spawn-knack.js
// giftSense) has its own full-size line. Both are read whole, the gift is never
// small print, and what you can do stays on the one phone screen.
// Reverse cases: only the one, only the other, neither. Real Sleep each time.
const { SCENES } = require('../screen-truth-check');

const read = (P) => P.page.evaluate(() => {
    const G = Scattering.Game;
    const see = (s) => { const e = document.querySelector(s); if (!e || !e.getClientRects().length) return null; const b = e.getBoundingClientRect(), c = getComputedStyle(e);
      return { text: e.textContent.trim(), px: parseFloat(c.fontSize), faint: parseFloat(c.opacity), more: e.classList.contains('cut'), cut: e.scrollHeight > e.clientHeight + 1, top: b.top, bottom: b.bottom }; };
    const acts = [...document.querySelectorAll('.pl-place .pl-choice, .pl-place .pl-go, .pl-place .pl-foot-row button')].filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect().bottom);
    return { day: G.state.scholar.day, part: G.dayPart, line: see('.pl-line'), gift: see('.pl-sense'), sense: G.giftSense(), woke: G.nightWordHere().map(w => w.text),
      acts: acts.length, low: Math.max(0, ...acts), inner: innerHeight, page: document.documentElement.scrollHeight, body: document.querySelector('.pl-place') ? document.querySelector('.pl-place').innerText.slice(0, 500) : document.body.innerText.slice(0, 300) };
  });

const scene = (woke, gift) => async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  await P.tap('[data-pl="fire"]'); await P.sheets();
  ok('the night is up', await P.has('[data-pl="sleep"]'));
  // PREPARED: the night is spent on wild ground with water you have not found
  // near it, nothing hunting there; beside you a snare, or none; the first
  // gift is Bloodhound, or there is none.
  const set = await P.prep((G, a) => {
    const s = G.state.scholar;
    G.state.worldMonsters = [];
    s.knackChosen = true; s.knackChoices = null; s.knackDay = s.day;
    s.abilities = (s.abilities || []).filter(x => !x.latent).concat([{ id: 'bloodhound', name: 'Bloodhound', level: 1, xp: 0, latent: true }]);
    const T = G.map.tiles, home = { x: G.map.px, y: G.map.py };
    let at = null;
    for (let r = 2; r < 14 && !at; r++) for (let dy = -r; dy <= r && !at; dy++) for (let dx = -r; dx <= r && !at; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const x = home.x + dx, y = home.y + dy, t = T[y] && T[y][x];
      if (!t || !/forest_floor|grove|meadow/.test(t.type) || G.isSafeTile(x, y)) continue;
      G.map.px = x; G.map.py = y;
      if (/smell water/.test(G.giftSense())) at = { x, y };
    }
    if (!at) { G.map.px = home.x; G.map.py = home.y; return null; }
    if (!a.gift) s.abilities = s.abilities.filter(x => !x.latent);
    const t = T[at.y][at.x];
    t.wildlife = {};
    t.traps = a.woke ? [{ recipeId: 'snare', mx: 4, my: 4, setDay: s.day, uses: 10, quietTold: true }] : [];
    return at;
  }, { woke, gift });
  ok('prepared: you sleep on wild ground', !!set, set);
  await P.tap('[data-pl="sleep"]'); await P.page.waitForTimeout(1500); await P.sheets();
  await P.page.waitForSelector('.pl-place', { timeout: 10000 }).catch(() => {});
  const r = await read(P);
  ok('it is first light where you slept', r.day === 2 && r.part === 0 && r.acts > 0, r);
  if (woke) ok('what the night did beside you is read whole', r.woke.length > 0 && !!r.line && r.line.text.indexOf(r.woke[0]) >= 0 && !r.line.cut, r.line);
  else ok('no waking line', r.woke.length === 0 && !/took nothing in the night/.test(r.body), r.body);
  ok('every action is on the one screen', r.low <= r.inner && r.page <= r.inner + 1, { low: r.low, inner: r.inner, page: r.page });
  const tag = `${woke ? 'woke' : 'quiet'}-${gift ? 'gift' : 'none'}-${r.inner}`;
  console.log('     shot ' + await P.shot('first-gift-waking-' + tag));
  let g = r;
  if (woke) {
    ok('the gift is not squeezed in under it', !r.gift && !(r.sense && r.body.indexOf(r.sense) >= 0), r.gift);
    // Dealt with: you see to the snare. What you found may run on past the
    // card (the food warning follows it); then it says there is more.
    await P.tap('.pl-choice', 'Check your snare'); await P.sheets(); await P.page.waitForTimeout(600);
    g = await read(P);
    ok('once dealt with, the waking line gives way to what you did', !!g.line && /snare is empty/.test(g.line.text) && g.line.text.indexOf(r.woke[0]) < 0 && (!g.line.cut || g.line.more), g.line);
    ok('every action is still on the one screen', g.acts > 0 && g.low <= g.inner && g.page <= g.inner + 1, { acts: g.acts, low: g.low, inner: g.inner, page: g.page });
    console.log('     shot ' + await P.shot('first-gift-waking-' + tag + '-after'));
  }
  if (gift) {
    ok('what the gift tells you is read whole', !!g.gift && !!g.sense && g.gift.text === g.sense && !g.gift.cut, g.gift);
    ok('and is no small print', !!g.gift && g.gift.px >= 15 && g.gift.faint === 1, g.gift);
  } else ok('no gift line', !g.gift && !g.sense, g.gift);
};
SCENES['first-gift-waking'] = scene(true, true);
SCENES['first-gift-waking-word-only'] = scene(true, false);
SCENES['first-gift-waking-gift-only'] = scene(false, true);
SCENES['first-gift-waking-neither'] = scene(false, false);
