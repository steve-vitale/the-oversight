// The Herald announces, in the words written for it (w14 2026-12-25).
// PREPARED: day 80, a mustered dozen beside you, the Herald met on its ground.
'use strict';
const { SCENES } = require('../screen-truth-check.js');
const meet = (G) => {
  const s = G.state.scholar, A = G.state.otherVillages.filter(o => o && o.id !== 'haven')[0];
  G.pendingEncounter = null; G.state.strangerNear = null; G.tbfight = null; G.state.journey = null; G.state.worldMonsters = [];
  G.map.px = 6; G.map.py = 4; s.day = 80; s.health = 100; s.insideHaven = false;
  G.state.titans = { omens: { herald: { stage: 3, day: 78, warned: {} } }, campaigns: {}, slain: {}, musters: { herald: { day: 79, outfitted: {}, haven: [], allies: Array.from({ length: 12 }, (_, i) => ({ villageId: A.id, vid: 'b' + i, name: 'Bo ' + i, hp: 80, provisioned: true, ate: true })) } } };
  G.startCombat('herald');
  G.tbFighter('p').hp = G.tbFighter('p').maxHp = 9000;
};
// The Naming comes once it is hurt; PREPARED: hurt, and its blows lived through.
const hurt = (G) => {
  const m = G.tbfight.fighters.find(x => x.kind === 'monster');
  G.state.codex.monsters.herald = Object.assign(G.state.codex.monsters.herald || {}, { patterns: Object.fromEntries(m.mdef.attacks.map(x => [x.name, 'x'])) });
  m.maxHp = 90000; m.hp = 40000;
};
// Stand, turn after turn, until it winds up (this move, when one is named).
const until = async (P, move) => {
  for (let i = 0; i < 120; i++) {
    const at = await P.page.evaluate((mv) => {
      const G = Scattering.Game, f = G.tbfight; if (!f || f.over) return 'over';
      if (!G.tbIsPlayerTurn()) return null;
      const t = f.fighters.find(x => x.kind === 'monster').telegraph;
      if (t && (!mv || (t.attackName === mv && t.turnsLeft === 3))) return t.attackName;
      G.tbPlayerEndTurn(); return null;
    }, move || null);
    if (at) { await P.prep(() => 0); return at; }
    await P.page.waitForTimeout(350);
  }
  return null;
};
const look = (P) => P.page.evaluate(() => {
  const el = document.querySelector('[data-pl="tell"]'), log = document.querySelector('.pl-fc-log');
  const last = [...document.querySelectorAll('.pl-fc .pl-choice')].filter(e => e.getClientRects().length).pop();
  return { place: Scattering.Game.fightInPlace(), tell: el ? el.innerText : '', whole: !!el && el.scrollHeight <= el.clientHeight + 1, log: log ? log.innerText : '', bottom: last ? last.getBoundingClientRect().bottom : 0, page: document.scrollingElement.scrollHeight, h: innerHeight };
});
SCENES['herald-omens'] = async (P, ok) => {
  await P.prep(meet);
  await P.page.waitForFunction(() => Scattering.Game.tbfight && Scattering.Game.tbIsPlayerTurn(), null, { timeout: 60000 });
  await P.page.waitForTimeout(600); await P.shot('herald-opens');
  let w = await look(P);
  ok('the fight is on the place screen', w.place, w);
  ok('the trumpet note is the first thing told', /low trumpet note, felt in the teeth/i.test(w.log), w.log);
  await until(P); await P.page.waitForTimeout(500); await P.shot('herald-first-omen'); w = await look(P);
  ok('the first omen is only something gathering', /gathers itself/.test(w.tell) && !/sky/i.test(w.tell), w.tell);
  await P.prep(hurt); const move = await until(P, 'The Naming'); await P.page.waitForTimeout(500); await P.shot('herald-naming'); w = await look(P);
  ok('the Naming is told in its own words', move === 'The Naming' && /It is about to SPEAK the apocalypse's name\. You have three rounds\. RUN or BURN IT DOWN\./.test(w.tell), w.tell);
  ok('and every word of it is on the screen', w.whole, w);
  ok('with the choices still on one screen', w.bottom > 0 && w.bottom <= w.h && w.page <= w.h + 1, w);
};
