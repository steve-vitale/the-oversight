// Every beast closes to what its own blow reaches (w8 2026-12-27). A bearer
// with a bow holds four squares off on open ground; the Drum-Belly's
// Thunderclap reaches one. (The living wire was the beast here; its discharge
// now keeps to water (w15), so on dry ground it honestly never lands.) PREPARED: the open ground, the bow, the beast and
// where both stand; the hold is a real tap on the fight card. Before the fix
// it stopped at four and the bow was never answered.
'use strict';
const { SCENES } = require('../screen-truth-check.js');
const setUp = (G, id) => {
  const s = G.state.scholar, h = G.gardenHome ? G.gardenHome() : { x: 4, y: 4 };
  // Away from Haven, not the world's edge.
  let at = null;
  for (let y = 1; y < 8; y++) for (let x = 1; x < 8; x++) if (!at && Math.max(Math.abs(x - h.x), Math.abs(y - h.y)) >= 3 && !G.isSafeTile(x, y) && G.isWildTile(x, y)) at = { x, y };
  s.day = 20; s.health = 100; s.kcal = 2400; s.insideHaven = false; G.state.systemArrived = true; G.state.systemAnimationShown = true;
  G.pendingEncounter = null; G.state.strangerNear = null; G.tbfight = null; G.state.worldMonsters = []; G.state.village.party = [];
  G.map.px = at.x; G.map.py = at.y;
  const d = G.genDetail(at.x, at.y);
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) d[y][x] = null;
  // A bow in hand, arrows on the belt.
  const items = G.data.items || [], add = (iid, n) => { const def = items.find(x => x.id === iid); if (def) s.inventory.push({ itemId: def.id, name: def.name, units: n, kg: def.kg || 1 }); return s.inventory.length - 1; };
  const bi = add('bow', 1); add('arrow', 10);
  try { const slot = Scattering.equipment ? Scattering.equipment.slotForItem(items.find(x => x.id === 'bow')) : 'weapon'; G.equip(bi, slot || 'weapon'); } catch (e) { console.warn('[scene] bow', e && e.message); }
  s.mx = 2; s.my = 4; s.monster = { id, mx: 6, my: 4 };
  G.startCombat(id);
  const f = G.tbfight, m = f.fighters.find(q => q.kind === 'monster'), p = G.tbFighter('p');
  f.fighters = f.fighters.filter(q => q === m || q === p); f.order = ['p', m.key]; f.turnIdx = 0;
  Object.assign(m, { mx: 6, my: 4, telegraph: null, stunned: 0 }); Object.assign(p, { mx: 2, my: 4, hp: 100, acted: false, moveLeft: 3 });
};
const read = P => P.page.evaluate(() => {
  const G = Scattering.Game, f = G.tbfight, p = G.tbFighter('p'), m = f && f.fighters.find(q => q.kind === 'monster');
  const tg = m && m.telegraph, pat = tg && tg.pattern;
  const onMe = !!(tg && tg.cells && tg.cells.some(c => c.cx === p.mx && c.cy === p.my));
  const hold = document.querySelector('[data-pl-fc="end:hold"]'), r = hold && hold.getBoundingClientRect();
  return { gap: m ? G.tbBlowGap(m, p) : null, reach: pat ? (['line', 'beam', 'charge'].includes(pat.type) ? (pat.length || 5) : ['burst', 'ambush'].includes(pat.type) ? (pat.radius || 1) : (pat.range || pat.reach || 1)) : null, onMe, hp: p.hp, telegraph: !!tg,
    bow: JSON.stringify(G.state.scholar.equipped || {}).includes('bow'), hold: !!hold, holdInView: !!r && r.top >= 0 && r.bottom <= innerHeight,
    over: document.scrollingElement.scrollHeight - innerHeight, mine: G.tbIsPlayerTurn(), log: G.log.slice(-6).join(' | ') };
});
SCENES['k-close-reach'] = async (P, ok) => {
  await P.prep(setUp, 'drumbelly_tanuki');
  await P.page.waitForFunction(() => Scattering.Game.tbfight && Scattering.Game.tbIsPlayerTurn(), null, { timeout: 60000 });
  await P.page.waitForTimeout(3500); await P.sheets(); // the beast's entrance
  if (!(await read(P)).hold) { await P.tap('[data-pl-fcmore]'); await P.page.waitForTimeout(400); }
  let v = await read(P);
  await P.shot('k-close-reach-1-standoff');
  ok('the stand-off: a bow in hand, the beast four squares off, the hold on the card', v.bow && v.gap === 4 && v.hold && v.holdInView, v);
  ok('one screen: board, card and hold together', v.over <= 1, v);
  await P.tap('[data-pl-fc="end:hold"]');
  await P.page.waitForFunction(() => { const G = Scattering.Game; return !G.tbfight || G.tbfight.over || G.tbIsPlayerTurn(); }, null, { timeout: 60000 });
  await P.page.waitForTimeout(1500);
  v = await read(P);
  await P.shot('k-close-reach-2-it-comes');
  ok('it comes to what its blow reaches, not four squares off', v.gap != null && v.reach != null && v.gap <= v.reach && v.gap < 4, v);
  ok('and the blow it winds up lies on your square, or has already landed', v.onMe || v.hp < 100, v);
  ok('still one screen', v.over <= 1, v);
};
