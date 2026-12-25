// Everyone on the board: the whole name inside its own square and, in a fight,
// what they really hold (w15 2026-12-24). PREPARED: open grass, two friends
// side by side, one with a spear and one with nothing, a spear on you.
'use strict';
const { SCENES } = require('../screen-truth-check.js');
const setUp = (G) => {
  const s = G.state.scholar, v = G.state.village, h = G.gardenHome ? G.gardenHome() : { x: 4, y: 4 };
  const at = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, y]) => ({ x: h.x + x, y: h.y + y })).find(t => G.tileAt(t.x, t.y) && !G.isSafeTile(t.x, t.y));
  s.day = 40; s.health = 100; s.insideHaven = false; G.state.systemArrived = true; G.state.systemAnimationShown = true;
  G.pendingEncounter = null; G.state.strangerNear = null; G.tbfight = null;
  G.map.px = at.x; G.map.py = at.y; s.mx = 4; s.my = 5;
  const real = G.genDetail;
  G.genDetail = function (x, y) { return x === at.x && y === at.y ? Array.from({ length: 9 }, () => Array(9).fill('grass')) : real.apply(this, arguments); };
  const spear = () => Object.assign(JSON.parse(JSON.stringify((G.data.items.items || G.data.items).find(x => x.id === 'hunting_spear'))), { itemId: 'hunting_spear', units: 1 });
  // The two longest first names here: the hardest case for a small square.
  const first = id => String(G.vpOf(id).name).split(' ')[0].length;
  const who = v.roster.filter(x => x !== G.villagerId).sort((a, b) => first(b) - first(a)).slice(0, 2);
  s.equipped = { melee: spear() }; G.vpOf(who[0]).equipped = { melee: spear() }; G.vpOf(who[1]).equipped = {};
  v.party = who; v.positions = Object.assign(v.positions || {}, { [who[0]]: { mx: 3, my: 6 }, [who[1]]: { mx: 4, my: 6 } });
  const k = G.data.monsters.find(m => m.id === 'speedbump_turtle');
  G.state.worldMonsters = [{ id: k.id, tx: at.x, ty: at.y, wave: k.wave, mx: 4, my: 1, size: k.size, hp: k.hp[0], maxHp: k.hp[0], stance: 'territorial', warned: true, noticed: true, fearTurns: 0, veteran: false, variant: null, lostSight: 0 }];
  G.syncMonsterAlias(); G.startCombat(k.id);
};
SCENES['names-and-gear'] = async (P, ok) => {
  await P.prep(setUp);
  await P.page.waitForFunction(() => Scattering.Game.tbfight && Scattering.Game.tbIsPlayerTurn(), null, { timeout: 60000 });
  await P.page.waitForTimeout(3500); await P.shot('names-and-gear');
  const w = await P.page.evaluate(() => {
    const G = Scattering.Game, us = G.tbfight.fighters.filter(x => x.kind !== 'monster' && x.alive);
    const boxes = [...document.querySelectorAll('.detail .vname')].filter(e => e.getClientRects().length);
    return us.map(x => {
      const el = x.kind === 'player' ? document.querySelector('.detail [data-ent="me"]') : [...document.querySelectorAll('.detail [data-ent^="ally:"], .detail [data-ent^="vil:"]')].find(e => decodeURIComponent(e.dataset.ent).endsWith(x.key) || e.dataset.ent.includes(x.villagerId));
      const n = el && el.querySelector('.vname'), c = el && el.closest('.cell'), hand = el && el.querySelector('.foe-hand'), it = G.fighterInHand(x);
      const a = n && n.getBoundingClientRect(), b = c && c.getBoundingClientRect(), top = a && document.elementFromPoint(a.x + a.width / 2, a.y + a.height / 2);
      return { name: n && n.textContent, whole: !!a && n.scrollWidth <= n.clientWidth + 1 && a.bottom <= b.bottom + 1 && a.top >= b.top, seen: !!top && c.contains(top), holds: it && it.name, drawn: hand ? (hand.querySelector('svg') ? 'item' : hand.textContent) : null, me: x.kind === 'player', at: [x.mx, x.my] };
    }).concat([{ boxes: boxes.length }]);
  });
  const us = w.filter(x => 'me' in x);
  ok('you and two friends are on the board', us.length === 3, w);
  ok('every name stands whole inside its own square, with nothing over it', us.every(x => x.name && x.whole && x.seen), us);
  ok('spears are drawn on you and the one who has one', us.filter(x => x.holds === 'Hunting spear' && x.drawn === 'item').length === 2 && us.find(x => x.me).drawn === 'item', us);
  ok('a fist on the one who has nothing', us.filter(x => !x.holds && x.drawn === '✊').length === 1, us);
};
