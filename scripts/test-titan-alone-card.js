#!/usr/bin/env node
// test-titan-alone-card.js — a titan faced alone in the play loop, through
// the real gate (ledger C11). Steve 2026-12-16: "Yes, alone is allowed": when
// no neighbour has an adult left to send (roads.js titanAlone, counted from
// the region itself, not stubbed), the muster gate opens to Haven alone
// (titans.js titanMusterReady). The place screen's Fight is the standoff's
// (standoff.js fight read, standoffStrike), the fight is played on the card
// (fightInPlace), nobody marches with you, the titan is the same titan, and
// the line that says nobody is coming is said. With a neighbour still able
// to send someone, the gate refuses and no Fight is drawn.
//
//   node scripts/test-titan-alone-card.js
'use strict';
const K = require('./godpath/lib');

(async () => {
  const T = K.reporter('titan-alone-card');
  const Game = await K.load({ seed: 35007 });
  const set = (bled) => {
    K.newRun(Game);
    const s = Game.state.scholar;
    s.day = 60; Game.checkSystemArrival && Game.checkSystemArrival();
    let at = null;
    for (const [x, y] of [[4, 5], [5, 4], [3, 4], [4, 3], [5, 5], [3, 3]]) {
      if (!Game.tileAt(x, y) || (Game.isSafeTile && Game.isSafeTile(x, y))) continue;
      at = { x, y }; break;
    }
    Game.map.px = at.x; Game.map.py = at.y;
    Game.state.village.positions = {};
    for (const m of Game.worldMonsters().filter(q => q.tx === at.x && q.ty === at.y)) Game.removeWorldMonster(m);
    const ts = Game.state.titans = Game.state.titans || { omens: {}, musters: {}, slain: {}, cast: null };
    ts.musters = ts.musters || {}; ts.musters.herald = null;
    if (bled) for (const v of (Game.state.otherVillages || [])) { for (const r of (v.roster || [])) if (r) r.alive = false; v.population = 0; }
    const def = Game.data.monsters.find(d => d.id === 'herald');
    Game.worldMonsters().push({ id: 'herald', tx: Game.map.px, ty: Game.map.py, wave: 4, mx: 2, my: 2, size: 3, hp: 700, maxHp: 700, stance: null, fearTurns: 0, veteran: false, variant: null, lostSight: 0, titan: true });
    Game.syncMonsterAlias && Game.syncMonsterAlias();
    s.mx = 0; s.my = 2;
    return def;
  };

  // A neighbour can still send someone: the gate refuses, no Fight is drawn.
  set(false);
  T.ok('the region has neighbours who could send someone (titanAlone false)', Game.titanAlone() === false, JSON.stringify({ region: Game.titanRegionFighters(), cap: Game.titanHavenCap() }));
  const r0 = Game.standoffRead();
  T.ok('with a neighbour able to send, the Fight is not offered (the muster gate)', r0 && r0.fight && r0.fight.ok === false, JSON.stringify(r0 && r0.fight));

  // Bled out: alone is allowed.
  const def = set(true);
  T.ok('bled out, the region itself says alone (roads.js titanAlone, not stubbed)', Game.titanAlone() === true);
  T.ok('the titan gate reads open', Game.titanFightRefusal('herald') === null, JSON.stringify(Game.titanFightRefusal('herald')));
  const r1 = Game.standoffRead();
  T.ok('the place screen offers the Fight', r1 && r1.fight && r1.fight.ok === true, JSON.stringify(r1 && r1.fight));
  const cap = K.captureSays(Game);
  const sk = Game.standoffStrike();
  const lines = cap; cap.restore();
  T.ok('pressed, the fight starts', Game.inCombat() && !!Game.tbfight, JSON.stringify(sk));
  T.ok('it is played on the place screen\'s card', Game.fightInPlace());
  T.ok('nobody marches with you', Game.tbfight && !Game.tbfight.fighters.some(x => x.kind === 'ally'), JSON.stringify(Game.tbfight && Game.tbfight.fighters.map(x => x.kind)));
  const ti = Game.tbfight && Game.tbfight.fighters.find(x => x.kind === 'monster' && (x.mdef || {}).id === 'herald');
  T.ok('the titan is the same titan (not made weaker)', ti && ti.maxHp >= (Array.isArray(def.hp) ? def.hp[0] : (def.hp || 0)), JSON.stringify(ti && { hp: ti.maxHp, def: def.hp }));
  T.ok('the line that says nobody is coming is said', (lines || []).some(t => /Nobody is coming/.test(String(t))), JSON.stringify(lines));
  T.ok('alone, nothing tells you to talk to companions you do not have', !(lines || []).some(t => /Talk to your companions/.test(String(t))), JSON.stringify((lines || []).filter(t => /companion/i.test(t))));
  for (let g = 0; g < 20 && Game.tbfight && !Game.tbfight.over && !Game.tbIsPlayerTurn(); g++) Game.tbAdvance();
  const v = Game.fightChoices();
  T.ok('the card is yours to play: choices drawn', v && v.mine && v.choices.length > 0, JSON.stringify(v && { mine: v.mine, n: (v.choices || []).length }));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
