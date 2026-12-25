// Your own neighbours come at you beside Haven, where the fight is played on
// the grid (w15 2026-12-24). PREPARED: open grass, two known by name and two not.
'use strict';
const { SCENES } = require('../screen-truth-check.js');
const setUp = (G) => {
  const s = G.state.scholar, v = G.state.village;
  const h = G.gardenHome ? G.gardenHome() : { x: 4, y: 4 };
  const at = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, y]) => ({ x: h.x + x, y: h.y + y })).find(t => G.tileAt(t.x, t.y) && !G.isSafeTile(t.x, t.y));
  s.day = 6; s.health = 80; s.insideHaven = false; G.state.systemArrived = false;
  G.pendingEncounter = null; G.state.strangerNear = null; G.tbfight = null; G.state.worldMonsters = []; v.party = [];
  G.map.px = at.x; G.map.py = at.y; s.mx = 4; s.my = 4;
  const real = G.genDetail;
  G.genDetail = function (x, y) { return x === at.x && y === at.y ? Array.from({ length: 9 }, () => Array(9).fill('grass')) : real.apply(this, arguments); };
  for (const id of v.roster) if (id !== G.villagerId) v.trust[id] = 15;
  G.startVillageUprising('the thefts');
  const hs = G.tbfight.fighters.filter(x => x.kind === 'hostile');
  v.knownNames = v.knownNames || {};
  hs.forEach((x, i) => { G.vpOf(x.villagerId).equipped = i % 2 ? {} : { melee: { itemId: i ? 'hunting_spear' : 'hatchet' } }; });
  hs.forEach((x, i) => { if (i < 2) v.knownNames[x.villagerId] = true; else delete v.knownNames[x.villagerId]; });
};
SCENES['foes-by-name'] = async (P, ok) => {
  await P.prep(setUp);
  await P.page.waitForFunction(() => Scattering.Game.tbfight && Scattering.Game.tbIsPlayerTurn(), null, { timeout: 60000 });
  await P.page.waitForTimeout(600);
  await P.shot('foes-by-name');
  const w = await P.page.evaluate(() => {
    const G = Scattering.Game, hs = G.tbfight.fighters.filter(x => x.kind === 'hostile' && x.alive && !x.fled), line = document.querySelector('.combat-enemy-label');
    return { grid: !G.fightInPlace(), line: line ? line.textContent : '', foes: hs.map(x => { const el = document.querySelector(`[data-ent="creature:${x.key}"]`); const w = G.fighterInHand(x), hand = el && el.querySelector('.foe-hand'); return { holds: w && w.name, drawn: hand ? (hand.querySelector('svg') ? 'item' : hand.textContent) : null, known: G.nameKnown(x.villagerId), first: G.npcName(x.villagerId).split(' ')[0], shown: G.displayName(x.villagerId), face: !!(el && el.querySelector('.vtoken svg')), under: el && el.querySelector('.vname') ? el.querySelector('.vname').textContent : '', said: el ? el.getAttribute('aria-label') : '', inside: (() => { const n = el && el.querySelector('.vname'), c = el && el.closest('.cell'); if (!n || !c) return null; const a = n.getBoundingClientRect(), b = c.getBoundingClientRect(); return a.bottom <= b.bottom + 1 && a.top >= b.top && n.scrollWidth <= n.clientWidth + 1; })() }; }) };
  });
  ok('beside Haven, on the grid, with four of them', w.grid && w.foes.length === 4, w);
  ok('nobody of yours is "something"', !!w.line && !/something/i.test(w.line), w.line);
  ok('each is drawn as a person', w.foes.every(x => x.face), w.foes);
  ok('each holds what they hold: two a weapon, two bare fists', w.foes.filter(x => x.holds && x.drawn === 'item' && x.said.includes(x.holds.toLowerCase())).length === 2 && w.foes.filter(x => !x.holds && x.drawn === '✊' && /bare-handed/.test(x.said)).length === 2, w.foes);
  ok('those you know are named, on the board and in the line', w.foes.filter(x => x.known).length === 2 && w.foes.filter(x => x.known).every(x => x.under === x.first && w.line.includes(x.first)), w);
  ok('their names stand whole inside their own squares', w.foes.filter(x => x.known).every(x => x.inside), w.foes);
  ok('those you do not are as they look, and unnamed', w.foes.filter(x => !x.known).every(x => !x.under && x.said.startsWith(x.shown) && !w.line.includes(x.first)), w);
};
