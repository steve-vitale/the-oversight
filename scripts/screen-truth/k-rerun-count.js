// The Rerun on a phone: the reset count from round one, and notes that say what
// they do (w14 2026-12-25). PREPARED: open grass, a Rerun two squares off.
'use strict';
const { SCENES } = require('../screen-truth-check.js');
const setUp = (G) => {
  const s = G.state.scholar, h = G.gardenHome ? G.gardenHome() : { x: 4, y: 4 };
  const at = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, y]) => ({ x: h.x + x, y: h.y + y })).find(t => G.tileAt(t.x, t.y) && !G.isSafeTile(t.x, t.y));
  s.day = 60; s.health = 100; s.kcal = 2500; s.insideHaven = false; G.state.systemArrived = true; G.state.systemAnimationShown = true;
  G.pendingEncounter = null; G.state.strangerNear = null; G.tbfight = null; G.state.worldMonsters = []; G.state.village.party = [];
  G.map.px = at.x; G.map.py = at.y; s.mx = 4; s.my = 4;
  const real = G.genDetail;
  G.genDetail = function (x, y) { return x === at.x && y === at.y ? Array.from({ length: 9 }, () => Array(9).fill('grass')) : real.apply(this, arguments); };
  G.startCombat('rerun');
};
SCENES['rerun-count'] = async (P, ok) => {
  await P.prep(setUp);
  await P.page.waitForFunction(() => Scattering.Game.tbfight && Scattering.Game.tbIsPlayerTurn(), null, { timeout: 60000 });
  await P.page.waitForTimeout(600);
  const read = () => P.page.evaluate(() => { const f = Scattering.Game.tbfight, m = f && f.fighters.find(x => x.kind === 'monster'); return { text: document.body.innerText.replace(/\s+/g, ' '), n: m && m.rrN || 0, takes: f && f.rrTakes, big: !!(f && f.rrMsgBig), over: document.scrollingElement.scrollHeight - innerHeight, rows: [...document.querySelectorAll('button')].filter(e => e.getClientRects().length).map(e => ({ id: 0, t: e.innerText.replace(/\s+/g, ' ') })) }; });
  let r = await read();
  await P.shot('rerun-count');
  ok('the count is on the screen in the first round', /TAKE 12 · resets in \d rounds/.test(r.text), r.text.slice(0, 700));
  await P.tap('button', 'Actions ('); await P.page.waitForTimeout(500);
  await P.shot('rerun-notes');
  r = await read();
  const notes = r.rows.filter(x => /Note: /.test(x.t));
  ok('the notes are named for what they are', notes.length >= 1 && notes.every(x => /(hit it after the reset|how it swings|save the big hit)/.test(x.t)), r.rows);
  ok('and say what they do and cost', notes.every(x => /(doubl|harder)/i.test(x.t) && /Costs your action/.test(x.t)), notes);
  ok('it fits', r.over <= 0, r.over);
  if (!notes.length) return;
  const n = r.n;
  // Scrolled inside the list itself: a swipe that starts under it presses Study.
  const place = () => P.page.evaluate(() => { const e = [...document.querySelectorAll('button')].find(x => /Note: hit it/.test(x.textContent)), b = e.getBoundingClientRect(); let q = e.parentElement; while (q && q.scrollHeight <= q.clientHeight + 1) q = q.parentElement; const l = (q || document.body).getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, top: l.top, bottom: l.bottom }; });
  let at = await place();
  for (let i = 0; i < 6 && at.y > at.bottom - 20; i++) { await P.swipe(195, at.bottom - 25, 195, at.top + 25); at = await place(); }
  await P.tapAt(at.x, at.y); await P.page.waitForTimeout(1500);
  r = await read();
  await P.shot('rerun-noted');
  ok('a note is written with one press', await P.page.evaluate(() => (Scattering.Game.tbfight.rrMessages || []).length === 1), r.text.slice(0, 500));
};
