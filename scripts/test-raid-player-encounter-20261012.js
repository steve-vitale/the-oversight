#!/usr/bin/env node
// test-raid-player-encounter-20261012.js — proof for crisis-leg r5 fixes in
// havenRaidTick (src/js/havenGrowth.js):
//   1. DEAD RAIDERS DON'T WALK: if the defenders drop raiders[0], the player
//      must NOT get a pendingEncounter vs the dead raider's id (the old code
//      spawned a fresh copy of a corpse by id — a phantom).
//   2. NO SILENT CLOBBER: a live pendingEncounter (feast draw, wanderer) is
//      never overwritten by the raid tick — the raiders linger instead.
//   3. NORMAL: with live raiders and no pending encounter, the player faces
//      a raider that is actually still standing.
// Run: node scripts/test-raid-player-encounter-20261012.js
// Exit 0 = all green.
'use strict';
const { loadGame, setupGame, runDays } = require('./sim-harness');
const { oracleV2 } = require('./policies/oracleV2');

let pass = 0, fail = 0;
function ok(cond, label) {
  if (cond) { pass++; console.log('  PASS ' + label); }
  else { fail++; console.log('  FAIL ' + label); }
}
function pantryKcal(Game) {
  const v = Game.state.village || {};
  return Math.round(((v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0)));
}

async function freshGame(seed) {
  const { Game } = await loadGame({ seed, mode: 'raid-proof', fullTelemetry: true });
  await setupGame(Game);
  await runDays(Game, oracleV2, { days: 10 });
  const v = Game.state.village || {};
  const hx = v.px ?? 4, hy = v.py ?? 4;
  // place the player AT the haven directly (travelTo can refuse on
  // blockages — test setup, not game behavior under test)
  try { Game.map.px = hx; Game.map.py = hy; } catch (e) {}
  try { if (!Game.playerAtHaven()) Game.travelTo(hx, hy); } catch (e) {}
  // A den of three whose raid can be made due, and 3k+ pantry (bait — the
  // gate isn't what's under test; the player-encounter logic is).
  // DESIGN CHANGE ON PURPOSE (Steve 2026-12-17, raid-sources): a raid comes
  // from a known den, never a roll and a draft of whatever is about.
  const defOf = (id) => (Game.data.monsters || []).find(d => d.id === id);
  const den = require('./godpath/lib').raidDen(Game, { x: Math.min(8, hx + 2), y: Math.min(8, hy + 1), mdef: defOf('hushwolf'), broodDef: defOf('choir_toad'), brood: 4, stage: 2 }); // five, as the curve's raids were: enough that one can get past the door
  Game.__testDenKey = den.key;
  try {
    const pk = Math.round(((v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0)));
    if (pk < 3000 && Game.stockPantry) Game.stockPantry(90000, 'Bait');
  } catch (e) {}
  return { Game, v, hx, hy };
}
// ARM THE COOLDOWN (2026-11-15): the raid cooldown is no longer a fixed 7
// days. 66a806eb7 (difficulty curve, Steve 2026-11-15: "Early survival should
// be easier") makes it day-keyed (difficulty-curve.json raidCooldown: 10 on
// day 1 easing to 7 by day 21; 9 on the day-10 tick these cases run), so the
// old "day - 8" no longer cleared the gate and the raid never fired. The
// cooldown is not under test: clear whatever the curve asks for today.
function armRaid(Game, v) {
  const ds = Game.raidState().dens[Game.__testDenKey];
  if (ds) ds.launch = true; // the den's raid is due (its warnings are not under test)
  const day = Game.state.scholar.day || 10;
  let cd = 7;
  try { const cv = Game.curveAt ? Game.curveAt(day) : null; if (cv) cd = cv.raidCooldown; } catch (e) { console.warn('curve', e); }
  v.lastRaidDay = day - cd - 1;
}
function fireRaid(Game, v) {
  armRaid(Game, v);
  Game.pendingEncounter = false; Game.pendingMonsterId = null;
  let fired = false, tries = 0;
  while (!fired && tries < 60 && !Game.over) { tries++; fired = Game.havenRaidTick(); }
  return { fired, tries };
}

async function main() {
  console.log('TEST 1: dead raiders don\'t walk (no phantom pendingEncounter)');
  {
    const { Game, v } = await freshGame(424242);
    const deadIds = [];
    const _enc = Game.resolveWildMonsterEncounter;
    let calls = 0;
    Game.resolveWildMonsterEncounter = function (vid, m) {
      calls++;
      if (calls === 1 && m) {
        // simulate the defender dropping raiders[0]
        deadIds.push(m.id);
        try { m.hp = 0; Game.removeWorldMonster(m); } catch (e) {}
        return;
      }
      return _enc.call(this, vid, m);
    };
    const { fired } = fireRaid(Game, v);
    ok(fired, 'raid fired');
    const mid = Game.pendingMonsterId;
    const wms = Game.worldMonsters();
    // A phantom is an encounter with a dead raider's id and NO live monster
    // of that id. Raids can carry two of a kind (godpath-buff 2026-10-14:
    // seed 424242 now raids with two nightcourts); facing the live twin is
    // the honest outcome, not a phantom.
    const phantom = Game.pendingEncounter && deadIds.includes(mid) && !wms.some(m => m.id === mid && (m.hp || 0) > 0);
    ok(!phantom, `no phantom: pendingEncounter=${!!Game.pendingEncounter} mid=${mid} (dead: ${deadIds.join(',')})`);
    if (Game.pendingEncounter) {
      const live = wms.some(m => m.id === mid && (m.hp || 0) > 0);
      ok(live, `player faces a LIVE raider (${mid})`);
    } else {
      ok(true, 'no pending encounter (all raiders dropped) — honest');
    }
    Game.resolveWildMonsterEncounter = _enc;
  }

  console.log('TEST 2: no silent clobber of a live pendingEncounter');
  {
    const { Game, v } = await freshGame(777);
    // defenders wound but don't kill, so live raiders reach the player block
    // (setup for the clobber branch — the defender outcomes aren't under test)
    const _enc2 = Game.resolveWildMonsterEncounter;
    Game.resolveWildMonsterEncounter = function (vid, m) {
      try { if (m && (m.hp || 0) > 0) m.hp = Math.min(m.hp, 10); } catch (e) {}
      return;
    };
    // a feast draw is pending
    Game.pendingEncounter = true;
    Game.pendingMonsterId = 'feast_beast_test';
    armRaid(Game, v);
    let fired = false, tries = 0;
    // (each try re-arms the den: a fired night spends its launch)
    while (!fired && tries < 60 && !Game.over) { tries++; fired = Game.havenRaidTick(); }
    Game.resolveWildMonsterEncounter = _enc2;
    ok(fired, 'raid fired');
    ok(Game.pendingMonsterId === 'feast_beast_test', `pending NOT overwritten (still '${Game.pendingMonsterId}')`);
    // (2026-12-17) A den's raiders still standing go home after the night
    // (no lingering siege), and the pending feast draw is still the one.
    const wms = Game.worldMonsters();
    const raidersBack = wms.filter(m => m.raidHome && (m.hp || 0) > 0);
    ok(raidersBack.length > 0 && raidersBack.every(m => !m.lingering && m.tx === m.raidHome.x && m.ty === m.raidHome.y), `${raidersBack.length} live raider(s) went back to their den instead of clobbering`);
  }

  console.log('TEST 3: normal case — player faces a live raider');
  {
    // DEFENSE HELD CONSTANT (2026-11-15): this case needs a raider to get
    // past the defenders. On seed 99 it used to, by luck of the 10-day
    // oracleV2 run; since ddb7f90da (gardenKeeper DUTY honor, villager-
    // brain.js, 2026-11-08) the same run reaches day 10 with a village whose
    // five defenders put all five raiders down, and the engine honestly says
    // "nothing reached your bedroll" (proved below as TEST 4). The player-
    // facing branch is what is under test, so, as TEST 2 does, defenders
    // wound but do not kill; the fights themselves are not under test here.
    const { Game, v } = await freshGame(99);
    // (2026-12-17) Five raiders against five defenders are all met at the
    // door now (raids come from dens; no draft makes the numbers). The
    // branch under test needs a raider past the door without a rout: all
    // but one of the people at home shelter behind the barricade, so one
    // defender meets one raider and Haven, mostly sheltered, stands.
    { const home = (v.roster || []).filter(id => id !== Game.villagerId && !((v.away || {})[id])); Game.isSheltered = (id) => home.indexOf(id) > 0; }
    const _enc3 = Game.resolveWildMonsterEncounter;
    Game.resolveWildMonsterEncounter = function (vid, m) {
      try { if (m && (m.hp || 0) > 0) m.hp = Math.min(m.hp, 10); } catch (e) {}
      return;
    };
    let fired;
    try { ({ fired } = fireRaid(Game, v)); }
    finally { Game.resolveWildMonsterEncounter = _enc3; }
    ok(fired, 'raid fired');
    ok(!!Game.pendingEncounter, 'pendingEncounter set for the player at haven');
    const wms = Game.worldMonsters();
    const mid = Game.pendingMonsterId;
    const live = wms.some(m => m.id === mid && (m.hp || 0) > 0);
    ok(live, `faced raider is alive in the world (${mid})`);
  }

  console.log('TEST 4: real defenders — the player line matches what got through');
  {
    const { Game, v } = await freshGame(99);
    const said = [];
    const _say = Game.say;
    Game.say = function (t) { said.push(String(t)); return _say.apply(this, arguments); };
    let fired;
    try { ({ fired } = fireRaid(Game, v)); }
    finally { Game.say = _say; }
    ok(fired, 'raid fired');
    const mid = Game.pendingMonsterId;
    const live = Game.worldMonsters().some(m => m.id === mid && (m.hp || 0) > 0);
    const comingForYou = said.some(t => /One of them is coming for YOU/.test(t));
    const nothingReached = said.some(t => /nothing reached your bedroll/.test(t));
    ok(Game.pendingEncounter ? (live && comingForYou && !nothingReached) : (nothingReached && !comingForYou),
      `honest outcome: pending=${!!Game.pendingEncounter} live=${live} comingForYou=${comingForYou} nothingReached=${nothingReached}`);
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

main().catch(e => { console.error('FATAL ' + (e && e.stack || e)); process.exit(1); });
