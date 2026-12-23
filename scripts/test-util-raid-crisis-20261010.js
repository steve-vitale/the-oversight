#!/usr/bin/env node
// Utilization fix F1: raids raise an aid crisis reactively; unmet raiders
// linger and gorge nightly; the crisis resolves when the treeline is clear.
// (comms chain was 0/120 runs — raiseAidCrisis had no organic caller.)
// Run: node scripts/test-util-raid-crisis-20261010.js   (SEED env override)
'use strict';
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');

let pass = 0, fail = 0;
const failures = [];
function ok(cond, name, detail) {
  if (cond) { pass++; console.log('  ok   ' + name); }
  else { fail++; failures.push(name + (detail ? ' — ' + detail : '')); console.log('  FAIL ' + name + (detail ? ' — ' + detail : '')); }
}

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const SEED = parseInt(process.env.SEED || '20261010', 10);
Math.random = mulberry32(SEED);

global.fetch = (f) => Promise.resolve({ json: () => Promise.resolve(JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'))) });
const order = Buffer.from([...require('fs').readFileSync(require('path').join(ROOT, 'index.html'), 'utf8').matchAll(/src\/js\/[^"']*?\.js/g)].map(m => m[0]).join('\n') + '\n').toString().split('\n')
  .filter(s => s && !/app\.js|sprites\.js|tile-scenes\.js|move-anim\.js|drama\.js/.test(s));
global.window = global;
order.forEach(f => { eval(fs.readFileSync(path.join(ROOT, f), 'utf8')); });
delete global.window;
const Game = globalThis.Scattering.Game;

const said = [];
Game.say = (msg) => { said.push(String(msg)); };
function freshGame() {
  said.length = 0;
  Game.genRoster('Columbus, Ohio');
  Game.newGame('Columbus, Ohio', null, Game.generatedRoster[0].id);
  Game.depart();
  return Game.state.village;
}
// RAIDS HAVE A KNOWN SOURCE (5fa1f80259, Steve 2026-12-17: "raids arent
// random, they are a known onsequence of an enemy village getting more and
// more powerr without being cheked"): havenRaidTick no longer rolls a raid
// from whatever stands nearby; it launches only the den whose resolve has
// climbed its warnings to the top (raidSources.js denRaidLaunch). A ripe raid
// is now a hushwolf den by Haven (a head claiming its ground, four of its
// brood) whose warnings have run and whose raid is due.
function ripeRaid(v) {
  v.pantry = []; Game.stockPantry(90000, 'Bait');
  v.lastRaidDay = -99;
  const day = Game.state.scholar.day || 1;
  const wolves = [];
  for (let k = 0; k < 5; k++) wolves.push(Game.spawnWorldMonster({ id: 'hushwolf' }, 0, k, {}));
  const head = wolves[0];
  head.claimsGround = { key: 'test-den', x: 0, y: 0, day };
  for (const m of wolves.slice(1)) m.broodOf = 'claim:test-den';
  const R0 = Game.raidState();
  R0.dens['claim:test-den'] = { intent: 1.2, stage: 2, stageDay: day - 3, lastRaid: -999, since: day, launch: true };
  return wolves;
}

(async () => {
await Game.init();

console.log('== raid raises an aid crisis ==');
let v = freshGame();
const wolves = ripeRaid(v);
const kcalStocked = Game.pantryKcalLive(v);
// weaken defenders so at least one raider goes unmet: mark most villagers away
const me = Game.state.scholar.villagerId;
v.away = v.away || {};
(v.roster || []).forEach(id => { if (id !== me) v.away[id] = true; });
said.length = 0;
let fired = false;
for (let i = 0; i < 60 && !fired; i++) fired = Game.havenRaidTick();
ok(fired, 'raid fires under ripe conditions');
const crisis = Game.aidCrisis();
ok(!!crisis, 'raid raised an aid crisis');
ok(crisis && crisis.raiders === true, 'crisis flagged as raid-raised');
ok(said.some(s => /Four ways to call/i.test(s)), 'the four call options are said aloud');

// A DEN'S RAIDER GOES HOME (5fa1f80259): nobody met it, so it eats its fill
// of the stores that night and goes back to its den after the night. The
// den, not the treeline, is the standing threat (hunt it, or check it).
console.log('== unmet raiders eat their fill once, then go home to the den ==');
const kcalRaid = Game.pantryKcalLive(v);
ok(kcalRaid < kcalStocked, 'unmet raiders eat from the real pantry on the raid night', `${Math.round(kcalStocked)} → ${Math.round(kcalRaid)}`);
const standing = wolves.filter(m => m && (m.hp || 0) > 0 && Game.worldMonsters().includes(m));
ok(standing.length > 0 && standing.every(m => m.raidHome && m.tx === m.raidHome.x && m.ty === m.raidHome.y && !m.lingering),
  'every raider still standing is back on its den ground, not lingering at Haven',
  JSON.stringify(standing.map(m => ({ t: [m.tx, m.ty], home: m.raidHome, lingering: !!m.lingering }))));
ok(said.some(s => /go back to its den/i.test(s)), 'going home is narrated');
const lingerers = (Game.worldMonsters ? Game.worldMonsters() : []).filter(m => m.lingering);

console.log('== no nightly gorge once they are home ==');
const kcalBefore = Game.pantryKcalLive(v);
Game.havenGrowthDaily();
const kcalAfter = Game.pantryKcalLive(v);
ok(kcalAfter === kcalBefore, 'raiders gone home do not gorge the pantry again the next night', `${Math.round(kcalBefore)} → ${Math.round(kcalAfter)}`);

console.log('== crisis resolves when cleared ==');
// drive off the lingerers (kill them)
for (const m of lingerers) { try { Game.removeWorldMonster(m); } catch (e) {} }
// the crisis is answered over parts, not instantly: the 3-part delay lets the
// village answer (call, fight, let defenders' work stand) before the door is
// declared quiet — tick the crisis old enough for the clear treeline to count
for (let p = 0; p < 5 && Game.aidCrisis(); p++) Game.commsTick();
ok(!Game.aidCrisis(), "crisis resolves 'fought' when the treeline is clear");

console.log('== moved-on valve clears lingering ==');
v = freshGame();
ripeRaid(v);
(v.roster || []).forEach(id => { if (id !== me) v.away[id] = true; });
said.length = 0; fired = false;
for (let i = 0; i < 60 && !fired; i++) fired = Game.havenRaidTick();
ok(!!Game.aidCrisis(), 'second raid raises crisis');
const c2 = Game.aidCrisis();
// A den's raiders go home after the night, so none of this raid lingers.
// What still lingers at Haven is a monster left at the door when the bearer
// fled a Haven fight and nobody at home put it down (game.js havenLeftBehind:
// on Haven's tile, lingering, eating every night). Leave one such, as that
// path leaves it, so the valve has a lingerer to clear.
const hv = { x: v.px != null ? v.px : 4, y: v.py != null ? v.py : 4 };
const left = Game.spawnWorldMonster({ id: 'hushwolf' }, hv.x, hv.y, {});
left.tx = hv.x; left.ty = hv.y;
left.lingerSince = Game.state.scholar.day || 0; left.lingering = true;
try { if (Game.lingerKeyFor) Game.lingerKeyFor(left); } catch (e) { console.warn('linger key', e); }
ok(Game.worldMonsters().filter(m => m.lingering).length === 1, 'precondition: one lingerer at Haven before the valve');
Game.commsTick();
ok(!!Game.aidCrisis(), 'a lingerer keeps the crisis open before the valve (no "fought" while it stands)');
c2.sinceDay = (Game.state.scholar.day || 0) - 7; // age it past the valve
Game.commsTick();
ok(!Game.aidCrisis(), '6-day valve resolves the crisis');
const stillLingering = (Game.worldMonsters ? Game.worldMonsters() : []).filter(m => m.lingering);
ok(stillLingering.length === 0, 'valve clears lingering flags (raiders drift off)');
ok(!(left.tx === hv.x && left.ty === hv.y), "the lingerer drifts off Haven's tile", JSON.stringify([left.tx, left.ty]));

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) { console.log('FAILURES:\n - ' + failures.join('\n - ')); process.exit(1); }
})();
