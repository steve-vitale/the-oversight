// The fight card tells the truth, once (w8 2026-12-27, the lead's order).
// k-lunge-tell: the belltoad's Lunge is re-aimed at whoever is nearest as it
//   lands. With one of Haven beside you and you the nearest, the line named
//   you as the nearest and never said it lands where you stand.
// k-card-once: a move you know works on it (the living wire's counter on
//   Back off) was put up front and then offered again in its own place.
// PREPARED: the open ground, who stands where, the toad's Lunge already wound
// up (marked on your companion's square, before you became the nearest), and
// the beasts' bodies known. Hold and the card are real taps.
'use strict';
const { SCENES } = require('../screen-truth-check.js');
const setUp = (G, a) => {
  const s = G.state.scholar, v = G.state.village, h = G.gardenHome ? G.gardenHome() : { x: 4, y: 4 };
  let at = null;
  for (let y = 1; y < 8; y++) for (let x = 1; x < 8; x++) if (!at && Math.max(Math.abs(x - h.x), Math.abs(y - h.y)) >= 3 && !G.isSafeTile(x, y) && G.isWildTile(x, y)) at = { x, y };
  s.day = 20; s.health = 100; s.kcal = 2400; s.insideHaven = false; G.state.systemArrived = true; G.state.systemAnimationShown = true;
  G.pendingEncounter = null; G.state.strangerNear = null; G.tbfight = null; G.state.worldMonsters = []; v.party = [];
  G.map.px = at.x; G.map.py = at.y;
  const d = G.genDetail(at.x, at.y);
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) d[y][x] = null;
  G.state.codex = G.state.codex || {}; G.state.codex.monsters = G.state.codex.monsters || {};
  G.ensureMonsterEntry(a.id).stage = 'slain';
  // One of Haven on this ground (the engine joins whoever stands here), the rest at home.
  const roster = (v.roster || []).filter(id => id !== G.villagerId && !(((v.health || {})[id] != null) && !(v.health[id] > 0)));
  const mate = a.mate ? roster[0] : null;
  v.positions = v.positions || {};
  for (const id of roster) { if (id === mate) { G.npcSetNode(id, at.x, at.y); v.positions[id] = { mx: a.mate[0], my: a.mate[1] }; } else { delete v.positions[id]; G.npcSetNode(id, v.px ?? 4, v.py ?? 4); } }
  s.mx = a.p[0]; s.my = a.p[1]; s.monster = { id: a.id, mx: a.m[0], my: a.m[1] };
  G.startCombat(a.id);
  const f = G.tbfight, m = f.fighters.find(q => q.kind === 'monster'), p = G.tbFighter('p');
  const ally = mate ? f.fighters.find(q => q.villagerId === mate) : null;
  f.fighters = f.fighters.filter(q => q === m || q === p || q === ally); f.order = [p, ally, m].filter(Boolean).map(q => q.key); f.turnIdx = 0; f.round = 1;
  Object.assign(m, { mx: a.m[0], my: a.m[1], telegraph: null, stunned: 0 }); Object.assign(p, { mx: a.p[0], my: a.p[1], hp: 100, acted: false, moveLeft: 3 });
  if (ally) Object.assign(ally, { mx: a.mate[0], my: a.mate[1], hp: 1e5, maxHp: 1e5 });
  return { ally: !!ally, fighters: f.fighters.length, mine: G.tbIsPlayerTurn(), order: f.order.slice() };
};
// After the entrance has played: everyone back where they were set, and the
// Lunge wound up on the companion's square (marked before you were the nearest).
const windUp = (G, a) => {
  const f = G.tbfight, m = f.fighters.find(q => q.kind === 'monster'), p = G.tbFighter('p');
  const ally = f.fighters.find(q => q.kind !== 'monster' && q !== p);
  if (!ally) return { noAlly: f.fighters.map(q => q.kind + ':' + q.key + ':' + q.alive + ':' + !!q.fled), log: G.log.slice(-3).map(String) };
  f.fighters = f.fighters.filter(q => q === m || q === p || q === ally); f.order = [p, ally, m].map(q => q.key); f.turnIdx = 0;
  Object.assign(m, { mx: a.m[0], my: a.m[1], stunned: 0, hp: 1e5, maxHp: 1e5 }); Object.assign(p, { mx: a.p[0], my: a.p[1], hp: 100, acted: false, moveLeft: 3 });
  Object.assign(ally, { mx: a.far[0], my: a.far[1], hp: 1e5, maxHp: 1e5 });
  const atk = (m.mdef.attacks || []).find(x => x.name === 'Lunge');
  m.telegraph = { kind: 'squares', cells: [{ cx: ally.mx, cy: ally.my }], dmg: atk.damage, attackName: atk.name, pattern: atk.pattern, turnsLeft: 1, aim: null, dir: null, aimKey: null, angle: null, firing: 0, cueText: null };
  return { mine: G.tbIsPlayerTurn(), dP: G.fighterDistTo(m, p.mx, p.my), dA: G.fighterDistTo(m, ally.mx, ally.my) };
};
const readTell = P => P.page.evaluate(() => {
  const G = Scattering.Game, f = G.tbfight, p = G.tbFighter('p'), m = f && f.fighters.find(q => q.kind === 'monster');
  const ally = f && f.fighters.find(q => q.kind !== 'monster' && q !== p);
  const text = document.body.innerText, hold = document.querySelector('[data-pl-fc="end:hold"]'), r = hold && hold.getBoundingClientRect();
  return { lunge: !!(m && m.telegraph && m.telegraph.attackName === 'Lunge'), nearest: !!(m && ally && G.fighterDistTo(m, p.mx, p.my) < G.fighterDistTo(m, ally.mx, ally.my)),
    says: (text.match(/[^\n]*winds up[^\n]*/) || [''])[0], hold: !!hold, holdInView: !!r && r.top >= 0 && r.bottom <= innerHeight,
    hp: p.hp, over: document.scrollingElement.scrollHeight - innerHeight, log: G.log.slice(-4).join(' | ') };
});
SCENES['k-lunge-tell'] = async (P, ok) => {
  const A = { id: 'belltoad', p: [2, 4], m: [3, 4], mate: [1, 3], far: [7, 4] };
  const set = await P.prep(setUp, A);
  await P.page.waitForFunction(() => Scattering.Game.tbfight && Scattering.Game.tbIsPlayerTurn(), null, { timeout: 60000 });
  await P.page.waitForTimeout(3500); await P.sheets();
  set.wound = await P.prep(windUp, A);
  await P.page.waitForTimeout(800);
  if (!(await readTell(P)).hold) { await P.tap('[data-pl-fcmore]'); await P.page.waitForTimeout(400); }
  let v = await readTell(P);
  await P.shot('k-lunge-tell-1-wound-up');
  ok('prepared: the toad has its Lunge wound up, one of Haven beside you, you the nearest', set.ally && v.lunge && v.nearest, { set, v });
  ok('the line says it lands where you stand', /where you stand/.test(v.says), v);
  ok('one screen, with the hold in view', v.over <= 1 && v.holdInView, v);
  await P.tap('[data-pl-fc="end:hold"]');
  await P.page.waitForFunction(() => { const G = Scattering.Game; return !G.tbfight || G.tbfight.over || G.tbIsPlayerTurn(); }, null, { timeout: 60000 });
  await P.page.waitForTimeout(1500);
  v = await readTell(P);
  await P.shot('k-lunge-tell-2-it-lands');
  ok('and it did land on you', v.hp < 100, v);
};
const readCard = P => P.page.evaluate(() => {
  const G = Scattering.Game, f = G.tbfight, p = G.tbFighter('p'), m = f && f.fighters.find(q => q.kind === 'monster');
  const ids = [...document.querySelectorAll('[data-pl-fc]')].filter(b => b.offsetParent).map(b => b.getAttribute('data-pl-fc'));
  const labels = [...document.querySelectorAll('[data-pl-fc]')].filter(b => b.offsetParent).map(b => b.innerText.split('\n')[0].trim());
  return { gap: m ? G.tbBlowGap(m, p) : null, ids, labels, backs: ids.filter(i => i === 'move:back').length, known: /You know this works/.test(document.body.innerText),
    over: document.scrollingElement.scrollHeight - innerHeight };
});
SCENES['k-card-once'] = async (P, ok) => {
  await P.prep(setUp, { id: 'living_wire', p: [2, 4], m: [4, 4] });
  await P.page.waitForFunction(() => Scattering.Game.tbfight && Scattering.Game.tbIsPlayerTurn(), null, { timeout: 60000 });
  await P.page.waitForTimeout(3500); await P.sheets();
  const v = await readCard(P);
  await P.shot('k-card-once-1-card');
  ok('prepared: the living wire two squares off, its counter known and named on Back off', v.gap === 2 && v.known && v.backs >= 1, v);
  ok('Back off is on the card once', v.backs === 1, v);
  ok('no choice is on the card twice', new Set(v.ids).size === v.ids.length, v);
  ok('one screen', v.over <= 1, v);
};
