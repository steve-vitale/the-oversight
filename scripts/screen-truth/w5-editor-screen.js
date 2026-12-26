// A foe that stands on four squares, on the phone (w5 2026-12-26). PREPARED:
// open grass and the Editor (two squares by two) awake in front of you, on
// your turn.
'use strict';
const { SCENES } = require('../screen-truth-check.js');
const setUp = (G) => {
  const s = G.state.scholar, h = G.gardenHome ? G.gardenHome() : { x: 4, y: 4 };
  const at = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, y]) => ({ x: h.x + x, y: h.y + y })).find(t => G.tileAt(t.x, t.y) && !G.isSafeTile(t.x, t.y));
  s.day = 60; s.health = 100; s.kcal = 2500; s.insideHaven = false; G.state.systemArrived = true; G.state.systemAnimationShown = true;
  G.pendingEncounter = null; G.state.strangerNear = null; G.tbfight = null; G.state.worldMonsters = []; G.state.village.party = [];
  G.map.px = at.x; G.map.py = at.y; s.mx = 4; s.my = 7;
  const real = G.genDetail;
  G.genDetail = function (x, y) { return x === at.x && y === at.y ? Array.from({ length: 9 }, () => Array(9).fill('grass')) : real.apply(this, arguments); };
  G.startCombat('editor');
};
const place = (G) => {
  const f = G.tbfight, m = f.fighters.find(x => x.kind === 'monster'), p = G.tbFighter('p');
  p.mx = 4; p.my = 7; G.state.scholar.mx = 4; G.state.scholar.my = 7; p.hp = p.maxHp;
  m.mx = 4; m.my = 2; m.telegraph = null;
};
const mine = P => P.page.waitForFunction(() => { const G = Scattering.Game; return G.tbfight && !G.tbfight.over && G.tbIsPlayerTurn(); }, null, { timeout: 60000 });
const begin = async P => { await P.prep(setUp); await mine(P); await P.prep(place); await P.page.waitForTimeout(2500); };

// ONE BODY, WHOLE. What is painted on top at the middle of each square it
// stands on: the body lets taps through, so for the look it is made to catch.
SCENES['editor-body'] = async (P, ok) => {
  await begin(P);
  await P.shot('editor-body');
  const d = await P.page.evaluate(() => {
    const G = Scattering.Game, m = G.tbfight.fighters.find(x => x.kind === 'monster');
    const foe = document.querySelector(`[data-ent="creature:${m.key}"]`), body = foe && foe.querySelector('.multitile');
    if (!body) return { body: false };
    const top = (x, y) => { const c = document.querySelector(`[data-cx="${x}"][data-cy="${y}"]`), r = c.getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { c, r, e }; };
    const squares = G.fighterTiles(m), taps = squares.every(([x, y]) => { const t = top(x, y); return t.c.contains(t.e); });
    body.style.pointerEvents = 'auto';
    const seen = squares.map(([x, y]) => foe.contains(top(x, y).e));
    const a = top(...squares[0]).r, z = top(...squares[squares.length - 1]).r, b = body.getBoundingClientRect(), me = document.querySelector('[data-ent="me"]').closest('[data-cx]');
    body.style.pointerEvents = '';
    return { body: true, squares: squares.length, seen, taps, off: [b.left - a.left, b.top - a.top, b.right - z.right, b.bottom - z.bottom].map(Math.round), me: me.dataset.cx + ',' + me.dataset.cy };
  });
  ok('the Editor stands on four squares', d.body && d.squares === 4, d);
  ok('its body is what you see on every one of them', !!d.seen && d.seen.every(Boolean), d.seen);
  ok('and reaches from the first to the last, no further', !!d.off && d.off.every(n => Math.abs(n) <= 3), d.off);
  ok('a tap on any of them still lands on that square', d.taps === true, d);
};

// THE FOE LINE. Its picture stands beside its name, not on it, and neither
// is cut off by the line's own edge.
SCENES['editor-foe-line'] = async (P, ok) => {
  await begin(P);
  await P.shot('editor-foe-line');
  const d = await P.page.evaluate(() => {
    const line = document.querySelector('.combat-enemies'), svg = line && line.querySelector('svg'), name = line && line.querySelector('.combat-enemy-label');
    if (!svg || !name) return { line: !!line, svg: !!svg, name: !!name };
    const l = line.getBoundingClientRect(), s = svg.getBoundingClientRect(), n = name.getBoundingClientRect();
    return { text: name.textContent, gap: Math.round((n.left - s.right) * 10) / 10, w: s.width, inside: s.top >= l.top - 1 && s.bottom <= l.bottom + 1 };
  });
  ok('the line names the Editor and shows its picture', d.text === 'The Editor' && d.w >= 10, d);
  ok('the picture ends before the name begins', d.gap >= 0, d);
  ok('and is not cut off by the line', d.inside === true, d);
};

// WHAT THE CUT DID, on the board. The next round is called right after it, and
// the call used to take the whole message box; it stands at the end of the foe
// line now. PREPARED: the Editor's next turn
// is the one that cuts where you stand; the turn is ended by touch.
SCENES['editor-round-line'] = async (P, ok) => {
  await begin(P);
  await P.prep((G) => {
    const m = G.tbfight.fighters.find(x => x.kind === 'monster');
    Object.assign(m, { edInit: true, edCycle: 2, edCutIdx: 1, edPrevSnap: null, edJammed: false }); G.tbfight.edFloor = { x: 1, y: 7 }; G.tbfight.edFloorItems = [];
    window.__round = G.tbfight.round;
  });
  await P.tap('#c-wait');
  await P.page.waitForFunction(() => { const G = Scattering.Game; return G.tbfight && G.tbfight.round > window.__round && G.tbIsPlayerTurn(); }, null, { timeout: 60000 });
  await P.page.waitForTimeout(600);
  await P.shot('editor-round-line');
  const d = await P.page.evaluate(() => {
    const line = document.querySelector('.ord-narration .dlg-line'), box = line && line.closest('.ord-narration');
    if (!line) return null;
    const b = box.getBoundingClientRect(), t = document.createRange(); t.selectNodeContents(line);
    const words = t.getBoundingClientRect(), foes = document.querySelector('.combat-enemies'), call = foes && foes.querySelector('.fight-round');
    const f = foes && foes.getBoundingClientRect(), c = call && call.getBoundingClientRect(), bar = foes && foes.querySelector('.cc-hpbar').getBoundingClientRect();
    return { text: line.textContent.trim(), call: call && call.textContent, called: !!c && c.right <= f.right + 1 && c.right <= innerWidth && c.left >= bar.right && c.top >= f.top - 1 && c.bottom <= f.bottom + 1,
      fits: line.scrollHeight <= line.clientHeight + 1 && words.top >= b.top && words.bottom <= b.bottom, round: Scattering.Game.tbfight.round, px: parseFloat(getComputedStyle(line).fontSize) };
  });
  ok('the board says you were moved', !!d && /suddenly elsewhere/.test(d.text), d);
  ok('and still calls the round', !!d && d.call === `Round ${d.round}` && d.called, d);
  ok('all of what was said is inside the message box', !!d && d.fits, d);
  // Three kinds of foe with long names on the one line: PREPARED on the page.
  const crowd = await P.page.evaluate(() => {
    const line = document.querySelector('.combat-enemies'), call = line.querySelector('.fight-round'), one = [...line.childNodes].filter(n => n !== call);
    for (let i = 0; i < 2; i++) for (const n of one) line.insertBefore(n.cloneNode(true), call);
    for (const n of line.querySelectorAll('.combat-enemy-label')) n.textContent = 'The Second Unit Director';
    const f = line.getBoundingClientRect(), c = call.getBoundingClientRect(), bars = [...line.querySelectorAll('.cc-hpbar')].map(b => b.getBoundingClientRect().right);
    return { call: [Math.round(c.left), Math.round(c.right)], line: [Math.round(f.left), Math.round(f.right)], ok: c.width > 20 && c.right <= f.right + 1 && bars.every(r => r <= c.left + 1) };
  });
  ok('and with three kinds of foe the round is still there', crowd.ok, crowd);
};

// The same three with larger text on (w9's setting, l-large-text.js).
for (const base of ['editor-body', 'editor-foe-line', 'editor-round-line']) SCENES['lt-' + base] = async (P, ok) => {
  await P.prep((G) => { G.setLargeText(true); });
  const W = Object.create(P); W.shot = name => P.shot('lt-' + name);
  await SCENES[base](W, ok);
  ok('larger text was on', await P.page.evaluate(() => document.body.classList.contains('large-text')));
};
