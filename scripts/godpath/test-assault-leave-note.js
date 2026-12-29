#!/usr/bin/env node
// Leaving a titan fight ends it for every blade that came, and the player is
// told so before the step, never after (w14 2026-12-24). Each claim in the
// line is checked against what the crossing then really does. The controls
// take the note, or the check of whether it follows, away.
'use strict';
const K = require('./lib.js');
(async () => {
  const G = await K.load({ seed: 11 });
  const { ok, done } = K.reporter('assault-leave-note');
  const blades = n => Array.from({ length: n }, (_, i) => ({ villageId: 'x' + i, vid: 'b' + i, name: 'Blade ' + i, hp: 100, wbonus: 3, varmor: 5 }));
  const fresh = () => {
    K.newRun(G); const s = G.state.scholar; s.abilities = []; s.health = 100; s.day = 120;
    G.state.systemArrived = true; G.state.worldMonsters = [];
    G.state.titans = { omens: {}, musters: {}, slain: {}, cast: { herald: 'herald', apocalypse: 'finale' }, campaigns: {} };
    return s;
  };
  const ready = (id) => {
    const f = G.tbfight, m = f.fighters.find(x => (x.mdef || {}).id === id), p = G.tbFighter('p');
    for (const e of f.fighters) if (e.kind === 'monster' && e !== m) { e.alive = false; e.hp = 0; }
    const turn = () => { p.acted = false; p.moveLeft = 3; p.mx = 0; f.turnIdx = f.order.indexOf('p'); };
    turn(); return { f, m, p, turn };
  };
  const march = (n) => {
    const s = fresh(); G.networkSummon(); const c = G.networkCampaign(), node = G.networkNodes()[0], t = c.tiles[node.id];
    G.state.titans.musters.the_network = { allies: blades(n), haven: [], declared: true, day: 119 };
    G.map.px = t.x; G.map.py = t.y; s.mx = 1; s.my = 4; G.startCombat(node.monster);
    return Object.assign(ready(node.monster), { node, c });
  };
  const titan = (id, n) => {
    const s = fresh(); const w = G.spawnWorldMonster(id, 6, 4, { titan: true });
    G.state.titans.omens[id] = { stage: 2, day: 110 };
    G.state.titans.musters[id] = { allies: blades(n), haven: [], declared: true, day: 119 };
    G.map.px = 6; G.map.py = 4; s.mx = 1; s.my = 4; G.startCombat(id);
    return Object.assign(ready(id), { w });
  };
  const runs = () => (G.fightChoices().choices || []).filter(c => c.group === 'escape');
  // An edge with open country behind it that isn't Haven; the bearer stands on it.
  const edge = () => {
    const p = G.tbFighter('p'), gm = G.tbGridMax();
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const x = G.map.px + dx, y = G.map.py + dy, t = x >= 0 && x <= 8 && y >= 0 && y <= 8 && G.tileAt(x, y);
      if (!t || t.type === 'haven' || t.isHaven || G.travelBlockage(x, y)) continue;
      p.mx = dx < 0 ? 0 : dx > 0 ? gm : 4; p.my = dy < 0 ? 0 : dy > 0 ? gm : 4;
      return [dx, dy];
    }
    throw new Error('no open edge');
  };

  let R = march(24);
  ok('a march meets its mast', !!R.m, R.m && R.m.name);
  ok('nothing hurt yet: no word of wounds', G.assaultLeaveNote() === 'The assault ends here. Your blades fall back with you.', G.assaultLeaveNote());
  R.m.hp = Math.round(R.m.maxHp * 0.6); const hp = R.m.hp;
  const NOTE = 'The assault ends here. It keeps its wounds; your blades fall back with you.';
  ok('wounded: it keeps its wounds', G.assaultLeaveNote() === NOTE, G.assaultLeaveNote());
  let d = edge();
  ok('it would follow over this edge, so nothing is said there yet', G.tbExitEnds(...d) === false);
  G.tbBarrierExit(...d);
  ok('and it does follow: the assault goes on over the edge', G.tbfight === R.f && !R.f.over && !R.m.fled);
  R.turn(); d = edge();
  ok('it has tired: the next edge ends the assault, and the check says so', G.tbExitEnds(...d) === true);
  G.tbBarrierExit(...d);
  const left = G.networkCampaign();
  ok('it does end: the blades are still on the muster, the march is not lost', !G.tbfight && !left.lost && G.campaignSurvivors('the_network') === 24, G.campaignSurvivors('the_network'));
  const wm = G.worldMonsters().find(m => m.networkNode === R.node.id);
  ok('and it does keep its wounds', !!wm && Math.abs(wm.hp - hp) <= 1, wm && wm.hp + ' of ' + R.m.maxHp + ', was ' + hp);

  R = march(24); R.m.hp -= 50; for (const a of R.f.fighters.filter(x => x.kind === 'ally').slice(4)) { a.alive = false; a.hp = 0; }
  // Changed on purpose 2026-12-28 (C28): too few to go on sends the march
  // home, not lost; what is down stays down.
  ok('too few left: it says the march goes home', /march goes home from here/.test(G.assaultLeaveNote()) && /What is down stays down/.test(G.assaultLeaveNote()), G.assaultLeaveNote());
  R.m._pursuit = 1; d = edge(); G.tbBarrierExit(...d);
  ok('and it does', !G.tbfight && !G.networkCampaign().lost && !G.networkCampaign().started);

  R = titan('herald', 12); R.m.hp = Math.round(R.m.maxHp / 2); const h2 = R.m.hp;
  ok('a mustered titan: the muster breaks up', G.assaultLeaveNote() === 'The assault ends here. It keeps its wounds; the muster breaks up.', G.assaultLeaveNote());
  R.m._pursuit = 1; d = edge(); ok('checked against the edge', G.tbExitEnds(...d)); G.tbBarrierExit(...d);
  const hw = G.worldMonsters().find(m => m.id === 'herald');
  ok('it does break up, and the wounds do stay', !G.tbfight && !G.state.titans.musters.herald && hw && Math.abs(hw.hp - h2) <= 1, JSON.stringify([G.state.titans.musters.herald, hw && hw.hp, h2]));

  R = titan('herald', 12); for (const a of R.f.fighters.filter(x => x.kind === 'ally')) { a.alive = false; a.hp = 0; }
  ok('no blades left to speak for: nothing is said', G.assaultLeaveNote() === '');

  // where you press it
  R = march(24); R.m.hp -= 50; R.m.stunned = 2; R.p.mx = 0; R.m.speed = 1;
  let c = runs();
  ok('the running choice says it when you would get clear', c.length > 0 && c.every(x => !x.check.clear || x.promise.includes(NOTE)) && c.some(x => x.check.clear), c.map(x => x.promise).join(' | '));
  // Prepared scene (2026-12-29, P1): the assault stands at row 6 with the
  // bearer two rows above it, as the old draw placed it; a draw that set it
  // at row 4 put the bearer two rows from the edge, clear of any pursuit.
  R.m.my = 6;
  R.m.speed = 12; R.m._pursuit = 3; R.m.stunned = 0; R.p.mx = R.m.mx; R.p.my = Math.max(0, R.m.my - 2); c = runs().filter(x => !x.check.clear);
  ok('and not when it would catch you: that ends nothing', c.length > 0 && !c.some(x => /assault/.test(x.promise)), c.map(x => x.promise).join(' | '));
  const real = G.assaultLeaveNote; G.assaultLeaveNote = undefined; R.m.speed = 1; c = runs();
  ok('control: without the note, getting clear is all you are told', c.length > 0 && !c.some(x => /assault/.test(x.promise)));
  G.assaultLeaveNote = real;
  K.newRun(G); K.fight(G, 'hushwolf', { px: 3, py: 4, mx: 5, my: 4 });
  ok('control: an ordinary fight says nothing of it', G.assaultLeaveNote() === '' && !runs().some(x => /assault/.test(x.promise)));
  done();
})();
