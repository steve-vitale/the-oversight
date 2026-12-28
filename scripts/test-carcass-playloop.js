#!/usr/bin/env node
// test-carcass-playloop.js (field lane, C14, 2026-12-28): a beast's carcass
// in the play loop. A monster the bearer kills leaves its meat, hide, glands
// and any System gift on its body (game.js tbKillRewards: "search the body
// if you want the meat"). The classic cell offered "A carcass": Look closely
// and Search the body (app.js CORPSE SYSTEM). The play loop offered nothing:
// the meat rotted where it lay. journeys carcassesHere gives the place screen
// the classic two, and the pack's body sheet (bodyItems / bodyDo) takes from
// it with the classic functions at the classic time.
//   - a kill leaves a carcass the place offers: search first, look later;
//   - search opens the body sheet; take runs corpseTakeItem, the first
//     handling takes its time, the meat comes into the pack as a carcass the
//     pack can clean or test;
//   - take all empties it and it leaves the place;
//   - look runs examineCorpse at no time;
//   - controls: a person's body is not a carcass; killCarry's own kill is
//     left to the field card; a carcass on other ground is not shown; a
//     buried one is not shown.
// Non-goal seed 777.
// Usage: node scripts/test-carcass-playloop.js
'use strict';
const path = require('path');
const K = require(path.join(__dirname, 'godpath', 'lib.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
const J = (o) => JSON.stringify(o);

(async () => {
  const Game = await K.load({ seed: 777 });
  K.newRun(Game);
  K.standWild(Game);
  const s = Game.state.scholar;
  const ticks = () => (s.day || 0) * 512 + (s.dayTicks || 0);
  const mf = K.fight(Game, 'hushwolf', { mx: 3, my: 4 });
  mf.hp = 1;
  for (let i = 0; i < 20 && Game.tbfight && !Game.tbfight.over; i++) {
    const ch = (Game.fightChoices().choices || []);
    const st = ch.find(c => /strike|hit|attack/i.test(c.id + c.label)) || ch[0];
    if (!st) break;
    Game.fightChoose(st.id);
  }
  const body = Game.corpses().find(c => c.kind === 'monster' && c.node && c.node.x === Game.map.px && c.node.y === Game.map.py);
  ok('scene: the kill leaves a carcass with its meat on it', !!body && body.items.some(i => i.foodState === 'carcass'), J(body && body.items.map(i => i.name)));
  if (!body) { process.stdout.write(`\n${pass} passed, ${fail} failed\n`); process.exit(1); }

  const here = Game.carcassesHere();
  const c = here.find(x => x.id === body.id);
  ok('the place offers the carcass', !!c, J(here));
  ok('its rows: search first, then look closely', c && c.rows.map(r => r.verb).join(',') === 'search,look', J(c && c.rows));
  ok('search says the first handling\'s time before the press', c && /first time you handle it/.test(c.rows[0].sub), J(c && c.rows[0]));
  const mdef = Game.data.monsters.find(m => m.id === 'hushwolf');
  ok('named as the bearer knows it, never its true name unlearned', c && c.who === (body.descriptor || Game.monsterDisplayName('hushwolf')) && c.who !== mdef.name, J([c && c.who, mdef.name]));
  ok('a carcass is not a person\'s body', !Game.bodiesHere().some(b => b.id === body.id));

  const s0 = Game.bodyDo(body.id, 'search');
  ok('Search the carcass: the pack sheet opens on it', s0.ok === false && s0.ui === 'search' && s0.cid === body.id, J(s0));
  const items = Game.bodyItems(body.id);
  const meatRow = items.find(r => r.item.foodState === 'carcass');
  ok('its things listed by the classic loot gates', !!meatRow && meatRow.verbs.indexOf('take') >= 0, J(items.map(r => [r.item.name, r.verbs])));

  const t0 = ticks(), n0 = s.inventory.length;
  const take = Game.bodyDo(body.id, 'take', meatRow.idx);
  const got = s.inventory[s.inventory.length - 1];
  ok('Take: corpseTakeItem; the first handling takes its time', take.ok && take.ran === 'corpseTakeItem' && ticks() - t0 === 8, J([take, ticks() - t0]));
  ok('the meat comes into the pack as a carcass', s.inventory.length === n0 + 1 && got && got.foodState === 'carcass' && got.hiddenKcal > 0, J(got));
  const t1 = ticks();
  const look = Game.bodyDo(body.id, 'look');
  ok('Look closely: examineCorpse, no time', look.ok && look.ran === 'examineCorpse' && ticks() === t1, J([look, ticks() - t1]));
  ok('after the first handling, search says no time', /No time/.test(Game.carcassesHere().find(x => x.id === body.id).rows[0].sub));
  const all = Game.bodyDo(body.id, 'takeall');
  ok('Take all: corpseLootAll', all.ok && all.ran === 'corpseLootAll', J(all));
  ok('emptied, it leaves the place', !Game.carcassesHere().some(x => x.id === body.id), J(Game.carcassesHere()));
  ok('the hide came with it', s.inventory.some(i => /hide/i.test(i.name)), J(s.inventory.map(i => i.name)));

  // Controls.
  const kill = Game.registerDeath({ kind: 'animal', name: 'deer', node: { x: Game.map.px, y: Game.map.py }, mx: 2, my: 2, items: [{ name: 'Deer (carcass)', foodState: 'carcass', foodKind: 'meat', units: 1, kg: 20, hiddenKcal: 9000, spoilDay: (s.day || 0) + 3 }] });
  kill.kill = true;
  ok('control: killCarry\'s own kill is left to the field card', !Game.carcassesHere().some(x => x.id === kill.id));
  const far = Game.registerDeath({ kind: 'monster', monsterId: 'hushwolf', name: 'x', descriptor: 'x', node: { x: Game.map.px + 1, y: Game.map.py }, mx: 2, my: 2, items: [{ name: 'Teeth', units: 2 }] });
  ok('control: a carcass on other ground is not shown', !Game.carcassesHere().some(x => x.id === far.id));
  const buried = Game.registerDeath({ kind: 'monster', monsterId: 'hushwolf', name: 'y', descriptor: 'y', node: { x: Game.map.px, y: Game.map.py }, mx: 2, my: 2, items: [{ name: 'Teeth', units: 2 }] });
  ok('control: an unburied carcass with things on it is shown', Game.carcassesHere().some(x => x.id === buried.id));
  buried.buried = true;
  ok('control: a buried one is not', !Game.carcassesHere().some(x => x.id === buried.id));
  const nb = Game.bodyDo(buried.id, 'take', 0);
  ok('control: bodyDo refuses what is not here', nb.ok === false, J(nb));

  process.stdout.write(`\n${pass} passed, ${fail} failed\n`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
