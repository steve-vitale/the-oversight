#!/usr/bin/env node
// test-winseek-followers.js: the win-seeking bot does not strike its
// leader's followers forever (ship-regressions 2026-12-31).
//
// The Influencer calls up a fan every other turn while it stands (sigW4.js
// spawnFan). On seed 11, day 61, it stood walled in by trees out of
// everyone's reach, and winseek struck only the weakest foe, always the
// newest fan: 15,000 fan kills with the fight's clock stopped, and
// test-food-r8's 60-day run went from 20 s to more than 7 minutes. After
// eight turns on followers whose leader still stands, the bot goes for the
// leader. A board stub drives the actual fight handler turn by turn; the
// control is the old rule (the weakest foe, always).
'use strict';
const { winseek } = require('./policies/winseek');

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('ok - ' + m); } else { fail++; console.log('FAIL - ' + m); } };

// p at (7,8); the Influencer at (2,0), far; a fresh fan next to p each turn.
function board() {
  const p = { key: 'p', kind: 'player', hp: 290, maxHp: 300, mx: 7, my: 8, alive: true };
  const lead = { key: 'm_0', kind: 'monster', monsterId: 'influencer', hp: 850, maxHp: 850, mx: 2, my: 0, alive: true };
  const f = { fighters: [p, lead], over: false, round: 1 };
  let came = 0;
  const call = () => {
    for (const x of f.fighters) if (x.fanOf && x.alive) { x.alive = false; x.hp = -30; } // the last one was struck down
    came++;
    f.fighters.push({ key: 'fan_m_0_' + came, kind: 'monster', monsterId: 'fan_creature', fanOf: 'm_0', hp: 30, maxHp: 30, mx: 6, my: 8, alive: true });
  };
  const log = { struck: [], moved: [] };
  const Game = {
    tbfight: f, state: { scholar: {} }, data: { monsters: [] },
    tbIsPlayerTurn: () => true,
    tbFighter: k => f.fighters.find(x => x.key === k),
    equippedWeapon: () => ({ range: 1 }),
    tbPlayerStrike: k => log.struck.push(k),
    tbPlayerMove: (x, y) => log.moved.push([x, y]),
    tbAfterPlayerAction: () => { f.round++; },
    deedState: () => ({ wavesFaced: { influencer: 0 } }),
    deedGateReady: () => null,
    feastedActive: () => false,
  };
  return { Game, f, call, log };
}

const b = board(), ctx = {};
const went = [];
for (let t = 0; t < 12; t++) {
  b.call();
  const s0 = b.log.struck.length, m0 = b.log.moved.length;
  ok(winseek.fight(b.Game, ctx) === true, `turn ${t + 1}: the fight handler takes the turn`);
  went.push(b.log.moved.length > m0 ? 'toward' : b.log.struck.length > s0 ? b.log.struck[b.log.struck.length - 1] : 'none');
}
console.log('  turns: ' + went.join(' '));
ok(went.slice(0, 8).every(w => /^fan_/.test(w)), 'the first eight turns strike the follower next to you (kill them first)');
ok(went.slice(8).every(w => w === 'toward'), 'past eight turns on followers, the bot walks toward their leader');
ok(b.log.moved.every(([x, y]) => Math.max(Math.abs(x - 2), Math.abs(y - 0)) <= 1), 'every step it takes is to a square beside the leader');

// A new fight starts the count again.
const b2 = board(); b2.call();
const s0 = b2.log.struck.length;
winseek.fight(b2.Game, ctx);
ok(b2.log.struck.length === s0 + 1 && /^fan_/.test(b2.log.struck[s0]), 'a new fight begins on its followers again');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
