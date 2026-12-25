// What cannot be fought does not hold you (w15 2026-12-24, seed 84711 day
// 115): a Network piece in the only way out of a hollow. PREPARED: the place
// is walled into a hollow with one mouth, and the monster stands in it.
'use strict';
const { SCENES } = require('../screen-truth-check.js');
const setUp = (G, id) => {
  const s = G.state.scholar;
  const h = G.gardenHome ? G.gardenHome() : { x: 4, y: 4 };
  const at = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, y]) => ({ x: h.x + x, y: h.y + y })).find(t => G.tileAt(t.x, t.y) && !G.isSafeTile(t.x, t.y) && !G.travelBlockage(h.x, h.y));
  s.day = 60; s.health = 100; s.insideHaven = false; G.state.systemArrived = true; G.state.systemAnimationShown = true;
  G.pendingEncounter = null; G.state.strangerNear = null; G.tbfight = null;
  G.map.px = at.x; G.map.py = at.y; s.mx = 4; s.my = 4;
  if (!G._hollow) {
    const real = G.genDetail;
    G.genDetail = function (x, y) {
      const d = real.apply(this, arguments);
      if (x !== G._hollow.x || y !== G._hollow.y) return d;
      return d.map((row, cy) => row.map((c, cx) => (Math.max(Math.abs(cx - 4), Math.abs(cy - 4)) === 1 && !(cx === 4 && cy === 5)) ? 'wall' : 'grass'));
    };
  }
  G._hollow = at;
  const k = G.data.monsters.find(m => m.id === id);
  G.state.worldMonsters = [{ id, tx: at.x, ty: at.y, wave: k.wave, mx: 4, my: 5, size: k.size, hp: k.hp[0], maxHp: k.hp[0], stance: 'territorial', warned: true, noticed: true, fearTurns: 0, veteran: false, variant: null, lostSight: 0 }];
  G.syncMonsterAlias();
  return { at, home: h };
};
const buttons = P => P.page.evaluate(() => [...document.querySelectorAll('[data-pl-sd]')].filter(e => e.getClientRects().length).map(e => ({ k: e.dataset.plSd, t: e.textContent.replace(/\s+/g, ' ').trim(), off: !!e.disabled })));
const where = P => P.page.evaluate(() => { const G = Scattering.Game; return { x: G.map.px, y: G.map.py, fight: !!(G.tbfight && !G.tbfight.over) }; });

SCENES['static-piece-wild'] = async (P, ok) => {
  await P.prep(setUp, 'network_limb');
  const b = await buttons(P);
  await P.shot('static-piece-wild');
  ok('a wild limb in the mouth of the hollow: the fight is offered', b.some(x => x.k === 'strike' && !x.off), b);
  ok('nothing on the screen says there is nothing to fight', !(await P.page.evaluate(() => /nothing to fight/i.test(document.body.innerText))));
  await P.tap('[data-pl-sd="strike"]');
  await P.page.waitForTimeout(800);
  await P.shot('static-piece-wild-fight');
  ok('touching it starts the fight', (await where(P)).fight, await where(P));
};
SCENES['static-piece-refused'] = async (P, ok) => {
  // The heart never walks the map; it stands here as any piece of a march
  // that is not ready would: it refuses its fight.
  const at = await P.prep(setUp, 'network_heart');
  const b = await buttons(P);
  await P.shot('static-piece-refused');
  ok('one that refuses its fight: no fight is offered', !b.some(x => x.k === 'strike' && !x.off), b);
  const out = b.find(x => (x.k === 'home' || x.k === 'go') && !x.off);
  ok('and a way out is drawn', !!out, b);
  if (!out) return;
  await P.tap('[data-pl-sd="' + out.k + '"]');
  await P.page.waitForTimeout(800);
  const w = await where(P);
  await P.shot('static-piece-refused-gone');
  ok('touching it takes you out of the hollow, with no fight', !w.fight && (w.x !== at.at.x || w.y !== at.at.y), Object.assign({ from: at.at }, w));
};
