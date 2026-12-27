#!/usr/bin/env node
// test-status-tick-death.js (w9 2026-12-27, the lead's order): a status tick
// that takes the bearer to 0 HP ends them then, through the real death path
// (hurtVillager: the cheats asked first, bearerDies with the honest cause),
// instead of leaving them walking at 0 until the night names it (cold 16,
// capable 92415: gut rot's last cramp took the bearer 1 -> 0 at dawn and
// the night called it 'the night'). The tick's worn-avoidance roll is made
// once; the hurt route takes it sealed. PREPARED scenes on non-goal seed
// 64104: health set, statuses applied directly.
// Usage: node scripts/test-status-tick-death.js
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
  const G = await K.load({ seed: 64104 });
  K.newRun(G);
  const s = G.state.scholar;
  const deaths = [], cheats = [], hurts = [], worn = [];
  const bd0 = G.bearerDies, mc0 = G.maybeCheatDeath, hv0 = G.hurtVillager, wd0 = G.wornDamage;
  G.bearerDies = function (c) { deaths.push({ c, vid: this.villagerId, hp: s.health }); return bd0.apply(this, arguments); };
  G.maybeCheatDeath = function (kind) { cheats.push(kind); return false; };
  G.hurtVillager = function (vid, dmg, cause) { hurts.push({ vid, dmg, cause }); return hv0.apply(this, arguments); };
  G.wornDamage = function (vid, d, o) { worn.push(o && o.scene); return wd0.apply(this, arguments); };
  const clear = () => { (G.seList('scholar') || []).slice().forEach(st => G.seRemove('scholar', st)); s.diseases = {}; s.poisons = []; };
  const reset = () => { deaths.length = 0; cheats.length = 0; hurts.length = 0; worn.length = 0; };

  // 1. a tick that does not kill: the health falls, through the hurt route, rolled once
  clear(); s.health = 40; G.applyStatus('scholar', 'gutrot', { source: 'creek water' }); reset();
  G.tickStatuses('scholar', 'dayPart');
  ok('a cramp that does not kill takes its 2 HP', s.health === 38, J(s.health));
  ok('it goes through the hurt route, named sickness', hurts.length === 1 && hurts[0].cause === 'sickness' && hurts[0].vid === G.villagerId, J(hurts));
  ok('the worn-avoidance roll is made once', worn.filter(x => x === 'status').length === 1 && worn.length === 1, J(worn));
  ok('nobody dies', deaths.length === 0, J(deaths));
  ok('the last hit is marked for the night', s.lastHurt && s.lastHurt.cause === 'sickness', J(s.lastHurt));

  // 2. the last HP: the bearer dies there, of sickness, the cheats asked first
  const vid0 = G.villagerId;
  clear(); s.health = 1; G.applyStatus('scholar', 'gutrot', { source: 'creek water' });
  G.applyStatus('scholar', 'poison', { source: 'a bad root' });
  reset();
  G.tickStatuses('scholar', 'dayPart');
  ok('the cramp that takes the last HP ends the bearer then', deaths.length === 1 && deaths[0].vid === vid0, J(deaths));
  ok('the death is named by its cause, not the night', deaths[0] && deaths[0].c === 'sickness', J(deaths));
  ok('the cheats are asked first, as for any illness', cheats.length === 1 && cheats[0] === 'disease', J(cheats));
  ok('the ticking stops with the dead bearer (no second hit on anyone)', hurts.length === 1, J(hurts));
  ok('no bearer is left walking at 0 HP', !(G.villagerId === vid0 && !G.over && (s.health || 0) <= 0), J({ vid: G.villagerId, over: G.over, hp: s.health }));

  // 3. frostbite is the cold
  if (!G.over) {
    clear(); s.health = 1; G.applyStatus('scholar', 'frostbite', { source: 'the open ground' }); reset();
    const v1 = G.villagerId;
    G.tickStatuses('scholar', 'dayPart');
    ok('frostbite\'s last tick is a death by cold', deaths.length === 1 && deaths[0].c === 'cold' && deaths[0].vid === v1, J(deaths));
  } else ok('frostbite\'s last tick is a death by cold (run over, not reached)', false, 'the first death ended the run');

  G.bearerDies = bd0; G.maybeCheatDeath = mc0; G.hurtVillager = hv0; G.wornDamage = wd0;
  process.stdout.write(`\n${pass} passed, ${fail} failed\n`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
