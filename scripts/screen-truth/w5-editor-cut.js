// The Editor cuts where you stand: you land on open ground, never on the
// Editor (w5 2026-12-26). It is two squares wide, and only its corner used to
// be looked at. PREPARED: open grass, the Editor one turn from its position
// cut, and the squares its cut draws: the three under it that are not its
// corner, then an open one. The turn is ended by touch and the Editor takes its
// own. The engine side is scripts/godpath/test-put-down.js.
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
// Set once it is the bearer's turn: whatever the Editor did first is behind us.
const ready = (G) => {
  const f = G.tbfight, m = f.fighters.find(x => x.kind === 'monster'), p = G.tbFighter('p');
  p.mx = 4; p.my = 7; G.state.scholar.mx = 4; G.state.scholar.my = 7; p.hp = p.maxHp;
  m.mx = 4; m.my = 2; m.telegraph = null;
  Object.assign(m, { edInit: true, edCycle: 2, edCutIdx: 1, edPrevSnap: null, edJammed: false }); f.edFloor = { x: 1, y: 7 }; f.edFloorItems = [];
  const H = globalThis.MonsterBehaviorHooks, cut = H.edCut, inner = G.tbGridMax() - 1;
  const draws = [[5, 2], [4, 3], [5, 3], [2, 4]].flatMap(([x, y]) => [(x - 0.5) / inner, (y - 0.5) / inner]);
  window.__cut = { runs: 0, drawn: 0 };
  H.edCut = function (g, mon) {
    if (window.__cut.runs++) return cut.apply(this, arguments);
    const dice = Math.random;
    Math.random = () => window.__cut.drawn < draws.length ? draws[window.__cut.drawn++] : dice();
    try { return cut.apply(this, arguments); } finally { Math.random = dice; window.__cut.at = { p: [p.mx, p.my], m: [mon.mx, mon.my] }; }
  };
  return { at: [p.mx, p.my], size: G.fighterSize(m), max: G.tbGridMax() };
};
// The bearer's square as drawn, and the squares the Editor stands on: from the
// one its figure is drawn in, by the size the engine gives it.
const drawn = P => P.page.evaluate(() => {
  const G = Scattering.Game, m = G.tbfight && G.tbfight.fighters.find(x => x.kind === 'monster');
  const cells = [...document.querySelectorAll('[data-cx]')], me = document.querySelector('[data-ent="me"]'), foe = m && document.querySelector(`[data-ent="creature:${m.key}"]`);
  const name = c => c && c.dataset.cx + ',' + c.dataset.cy, home = foe && foe.closest('[data-cx]');
  const size = m ? G.fighterSize(m) : 0, under = home ? cells.filter(c => { const dx = c.dataset.cx - home.dataset.cx, dy = c.dataset.cy - home.dataset.cy; return dx >= 0 && dy >= 0 && dx < size && dy < size; }).map(name) : [];
  return { me: name(me && me.closest('[data-cx]')), under, cut: window.__cut, text: document.body.innerText.replace(/\s+/g, ' ') };
});
SCENES['editor-cut'] = async (P, ok) => {
  const mine = () => P.page.waitForFunction(() => { const G = Scattering.Game; return G.tbfight && !G.tbfight.over && G.tbIsPlayerTurn(); }, null, { timeout: 60000 });
  await P.prep(setUp); await mine();
  await P.prep(ready);
  await P.shot('editor-cut-before');
  let d = await drawn(P);
  ok('before: you stand clear of the Editor, which covers four squares', d.me === '4,7' && d.under.length === 4 && !d.under.includes(d.me), d);
  await P.tap('#c-wait');
  await P.page.waitForFunction(() => window.__cut.runs > 0, null, { timeout: 60000 }); await mine(); await P.page.waitForTimeout(600);
  d = await drawn(P);
  await P.shot('editor-cut-after');
  ok('the cut drew the squares under it, then the open one', d.cut.drawn === 8 && d.cut.runs === 1, d.cut);
  ok('you are cut to the open square', d.cut.at.p.join() === '2,4' && d.me === '2,4', { me: d.me, cut: d.cut });
  ok('and are drawn on none of the squares it stands on', d.under.length === 4 && !!d.me && !d.under.includes(d.me), { me: d.me, under: d.under });
  // The one line on the board is the next round's by now; what the cut did
  // is in the messages.
  await P.tap('[data-field-panel="messages"]'); await P.page.waitForTimeout(400);
  d = await drawn(P);
  await P.shot('editor-cut-messages');
  ok('the messages say you were cut elsewhere', /suddenly elsewhere/.test(d.text), d.text.slice(0, 600));
};
