// scripts/godpath/lib.js — shared test kit for god-path work (2026-10-14).
//
// Every god-path test/sim requires THIS instead of copying eval boilerplate.
// It wraps scripts/sim-harness.js (seeded RNG, frozen clock, index.html
// script order, sync combat) and adds small helpers for fights, abilities,
// phase gating, and pass/fail reporting.
//
//   const K = require('./lib');
//   const T = K.reporter('my-test');
//   const Game = await K.load({ seed: 7 });
//   K.newRun(Game);
//   K.giveAbility(Game, 'patient_aim');
//   const mf = K.fight(Game, 'hushwolf');
//   T.ok('fight started', !!Game.tbfight);
//   T.done();               // prints summary, sets exit code
'use strict';
const fs = require('fs');
const path = require('path');
const H = require('../sim-harness');

const ROOT = H.ROOT;

function readJSON(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
}
function readSrc(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

// Current build phase (docs/godpath/PLAN.md). Checks for phases above it are
// reported as TODO, not failures — so the ladder is always runnable.
function phase() {
  if (process.env.GODPATH_PHASE != null) return Number(process.env.GODPATH_PHASE);
  try { return readJSON('scripts/godpath/phase.json').phase; } catch (e) { return 0; }
}

// reporter(name): ok/todo/skip bookkeeping with a stable summary line that
// scripts/check.js parses ("N passed, M failed").
function reporter(name) {
  let pass = 0, fail = 0, todo = 0;
  const fails = [];
  const cur = phase();
  return {
    // ok(label, cond, extra?, atPhase?) — atPhase > current phase => TODO.
    ok(label, cond, extra, atPhase) {
      if (atPhase != null && atPhase > cur) {
        todo++;
        console.log(`  todo [P${atPhase}] ${label}${cond ? ' (already passing)' : ''}`);
        return;
      }
      if (cond) { pass++; console.log(`  ok   ${label}`); }
      else { fail++; fails.push(label); console.log(`  FAIL ${label}${extra ? ' — ' + extra : ''}`); }
    },
    section(t) { console.log(`\n${t}`); },
    done() {
      console.log(`\n${name}: ${pass} passed, ${fail} failed, ${todo} todo (phase ${cur})`);
      if (fail) console.log('failing: ' + fails.slice(0, 12).join(' | ') + (fails.length > 12 ? ` | …+${fails.length - 12} more` : ''));
      process.exitCode = fail ? 1 : 0;
      return { pass, fail, todo };
    },
  };
}

// load({seed, narration}) -> Game. Quiet by default (game logs are noise in tests).
// narration:true keeps Game.say/sysSay writing to Game.log.
async function load(opts) {
  opts = opts || {};
  const { Game } = await H.quietLog(() => H.loadGame({ seed: opts.seed != null ? opts.seed : 20261014, mode: 'godpath', narration: !!opts.narration }));
  return Game;
}

// newRun(Game): fresh character, departed, ready to play.
function newRun(Game, place) {
  if (Game.tbfight && !Game.tbfight.over) { try { Game.tbEnd('fled'); } catch (e) { Game.tbfight = null; } }
  place = place || 'Columbus, Ohio';
  Game.genRoster(place);
  Game.newGame(place, null, Game.generatedRoster[0].id);
  Game.depart();
  return Game.state.scholar;
}

// bodyPaid(Game) -> kcal the bearer's body has paid of today's drain so far
// (early stakes 2027-01-01: the day's food is billed at the turn of each day
// part, game.js bodyDrainTick). A test that prices one action across a
// part's turn adds back the drain that turn billed: the action's own cost is
// the belly's fall less the body's day.
function bodyPaid(Game) {
  const s = (Game.state && Game.state.scholar) || {}, d = s.dayDrain;
  return d && d.day === s.day && d.vid === Game.villagerId ? (d.kcal || 0) : 0;
}

// Abilities are stored as ids or {id,...} depending on path; normalise.
function abilityIds(Game) {
  return (Game.state.scholar.abilities || []).map(a => (typeof a === 'string' ? a : a && a.id));
}

// giveAbility: test-only grant that BYPASSES offers but RESPECTS slot count
// unless {force:true}. Returns true if granted.
// ABILITY LANES (2026-10-14): a skill-lane id (human competence) is taught
// as its codex skill at o.level (never slotted), the way the game owns it.
function giveAbility(Game, id, o) {
  o = o || {};
  const s = Game.state.scholar;
  s.abilities = s.abilities || [];
  if (Game.isSkillLane && Game.isSkillLane(id)) {
    const sid = Game.abilitySkillId(id);
    Game.state.codex.skills = Game.state.codex.skills || {};
    const cur = Game.state.codex.skills[sid];
    const lvl = Math.min(3, o.level || 1);
    if (!cur || (cur.level || 0) < lvl) Game.state.codex.skills[sid] = { level: lvl, learnedDay: s.day || 0, via: 'test' };
    try { Game.recomputeActiveSynergies(); } catch (e) { console.warn('giveAbility synergy recompute', e); }
    return true;
  }
  if (abilityIds(Game).includes(id)) return true;
  const cap = Game.abilitySlots ? Game.abilitySlots() : 6;
  if (!o.force && s.abilities.length >= cap) return false;
  // Same shape chooseAbility writes (game.js ~21707).
  const def = ((Game.data && Game.data.abilities) || []).find(a => a.id === id) || {};
  s.abilities.push({ id, name: def.name || id, desc: def.description || '', level: o.level || 1, xp: 0 });
  return true;
}

// openSlots(Game, n): raise integration so n slots are available
// (game.js abilitySlots: 1 → 6 at integration 20/35/50/65/80).
function openSlots(Game, n) {
  const need = [0, 0, 20, 35, 50, 65, 80][Math.max(1, Math.min(6, n))];
  const s = Game.state.scholar;
  s.integration = Math.max(s.integration || 0, need);
}

// fight(Game, monsterId, {px,py,mx,my,hp,party}) -> monster fighter.
// Pattern lifted from scripts/test-aggro-audio-hooks-20261008.js (known-good).
function fight(Game, monsterId, o) {
  o = o || {};
  if (Game.tbfight && !Game.tbfight.over) { try { Game.tbEnd('fled'); } catch (e) { Game.tbfight = null; } }
  const s = Game.state.scholar;
  const px = o.px != null ? o.px : 2, py = o.py != null ? o.py : 4;
  const mx = o.mx != null ? o.mx : 6, my = o.my != null ? o.my : 4;
  s.mx = px; s.my = py;
  if (Game.ensureVillagerPositions) Game.ensureVillagerPositions();
  if (!o.party) {
    Game.state.village.roster = [];
    const vpos = Game.state.village.positions || {};
    for (const k of Object.keys(vpos)) vpos[k] = { mx: 8, my: 8 };
  }
  s.monster = { id: monsterId, mx, my };
  Game.startCombat(monsterId);
  const mf = Game.tbfight && Game.tbfight.fighters.find(f => f.kind === 'monster');
  if (mf) { mf.mx = mx; mf.my = my; }
  const pf = Game.tbFighter && Game.tbFighter('p');
  if (pf) { pf.mx = px; pf.my = py; if (o.hp) { pf.hp = o.hp; pf.maxHp = o.hp; } }
  return mf;
}

// raidDen(Game, {x, y, mdef, wave, brood, broodDef, stage, intent, launch, key})
//   -> {key, head, brood}: a known raid source (src/js/raidSources.js, Steve
// 2026-12-17: raids come from a known den or village, never a roll). A
// monster claims the ground at (x, y) (default two east of Haven), with
// `brood` lesser monsters bound to it; its warning stage and launch are set
// as given. launch: true makes the next havenRaidTick that den's raid.
function raidDen(Game, o) {
  o = o || {};
  const v = Game.state.village || {};
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  const x = o.x != null ? o.x : Math.min(8, hx + 2), y = o.y != null ? o.y : hy;
  const mons = (Game.data && Game.data.monsters) || [];
  const def = o.mdef || mons.find(d => (d.wave | 0) === (o.wave || 3) && !d.titan) || mons.find(d => !d.titan);
  const small = o.broodDef || mons.find(d => (d.wave | 0) === 1 && !d.titan) || def;
  const day = ((Game.state && Game.state.scholar) || {}).day || 0;
  const id = o.key || ('den_' + x + '_' + y + '_' + day);
  const key = 'claim:' + id;
  const head = Game.spawnWorldMonster(def, x, y, {});
  head.tx = x; head.ty = y;
  head.claimsGround = { x, y, day, key: id };
  const brood = [];
  for (let i = 0; i < (o.brood != null ? o.brood : 2); i++) {
    const b = Game.spawnWorldMonster(small, x, y, {});
    if (b) { b.tx = x; b.ty = y; b.broodOf = key; brood.push(b); }
  }
  const R0 = Game.raidState();
  R0.dens[key] = { intent: o.intent || 0, stage: o.stage || 0, stageDay: day, lastRaid: -999, launch: !!o.launch, x, y };
  return { key, head, brood };
}

// captureSays(Game) -> array that fills with every Game.say() line.
function captureSays(Game) {
  const lines = [];
  const orig = Game.say;
  Game.say = function (m) { lines.push(String(m)); try { return orig.apply(this, arguments); } catch (e) {} };
  lines.restore = () => { Game.say = orig; };
  return lines;
}

// teleEvents(Game, type) -> telemetry events of a type (needs fullTelemetry
// for long sims; fine for short tests).
function teleEvents(Game, type) {
  const t = (Game.state && Game.state.telemetry) || [];
  const arr = Array.isArray(t) ? t : (t.events || []);
  return arr.filter(e => e && (e.type === type || e.t === type));
}

// Follow only offered page navigation. Finding a topic must never force its
// handler or mistake an overflow page for an unavailable/retired action.
function findConvoChoice(Game, vid, wanted) {
  const match=typeof wanted==='function'?wanted:ch=>ch.id===wanted,seen=new Set();
  for(let page=0;page<32;page++) {
    const choices=Game.convoChoices(vid)||[],found=choices.find(match);
    if(found)return found;
    const key=choices.map(ch=>ch.id).join(',');
    if(seen.has(key)||!choices.some(ch=>ch.id==='menu:more'))return null;
    seen.add(key);const result=Game.convoTurn(vid,'menu:more');
    if(!result?.navigation)throw Error('Offered conversation navigation did not navigate');
    if(result.ended)return null;
  }
  throw Error('Conversation navigation did not wrap within32 pages');
}

// deedGates(Game, on): restore the pre-2026-11-17 ascension gate (the
// authored deeds plus the wave-4/day-80 floor) (godpaths.json rules.capstone.deedGates; off since Steve 2026-11-17:
// "It's based on the build synergy, not any waves."). Tests of each god's
// deed recorder use it to keep proving the deed-gated mode; the build gate
// itself is proven by test-ascension-final-power.js. The godhood
// derivation is cached per synergy list, so a fresh list re-derives it.
function deedGates(Game, on = true) {
  const S = globalThis.Scattering || {};
  const gp = S.GODPATHS || (Game.data && Game.data.godpaths);
  if (!gp || !gp.rules || !gp.rules.capstone) throw Error('deedGates: no godpaths rules');
  gp.rules.capstone.deedGates = !!on;
  // the old gate came with its endgame floor (wave 4 or day 80, 3cf986c5d).
  // Its wave branch was the late war EARNED (kills, then Standing); since the
  // exam calendar (Steve 2026-12-18) wave 4 airs by date (day 60), so the
  // restored floor keeps the long days alone, as the deed tests mean it.
  gp.rules.capstone.minWave = 0;
  gp.rules.capstone.minDay = on ? 80 : 0;
  if (Game.data && Array.isArray(Game.data.synergies)) Game.data.synergies = Game.data.synergies.slice();
  const gh = S.Godhood && S.Godhood.byId && S.Godhood.byId('unkillable');
  if (gh && gh.requires && gh.requires.deedGates !== !!on) throw Error('deedGates: derivation did not refresh');
}

// withDeedGates(Game): deedGates(Game, true), returning Game (wraps K.load).
function withDeedGates(Game) { deedGates(Game, true); return Game; }

// standWild(Game, test?) -> the tile. Puts the player on the nearest wild
// tile to Haven (Game.isWildTile: not Haven, a village, a ruin, a building,
// a street or a plaza) that passes test(tile, x, y), if given. Snares are
// set in the wild only (Steve, docs/godpath/STEVE-ANSWERS.md: "Seems like
// snares should be wilderness only"; fieldStores.js wraps setTrap), so a
// trap test stands here first. Throws if the map has none.
function standWild(Game, test) {
  const tiles = (Game.map && Game.map.tiles) || [];
  const hv = Game.state.village || {};
  const hx = hv.px != null ? hv.px : 4, hy = hv.py != null ? hv.py : 4;
  let best = null, bd = Infinity;
  for (let y = 0; y < tiles.length; y++) for (let x = 0; x < tiles[y].length; x++) {
    if (!Game.isWildTile(x, y)) continue;
    const t = Game.tileAt(x, y);
    if (test && !test(t, x, y)) continue;
    const d = Math.abs(x - hx) + Math.abs(y - hy);
    if (d < bd) { bd = d; best = { x, y, t }; }
  }
  if (!best) throw new Error('standWild: no wild tile on this map');
  Game.map.px = best.x; Game.map.py = best.y;
  return best.t;
}

// noSnareTheft(Game) -> restore(). A catch on ground a hungry neighbour walks
// can be stolen (fieldStores.js lineThief, Steve: "Stealing is an event that
// can occur"). This turns theft off until restore() is called, for tests that
// measure the trap, not the theft.
function noSnareTheft(Game) {
  const ev = Game.data.earlyVariety = Game.data.earlyVariety || {};
  const had = Object.prototype.hasOwnProperty.call(ev, 'snares'), old = ev.snares;
  ev.snares = Object.assign({}, old || {}, { theft: 0 });
  return () => { if (had) ev.snares = old; else delete ev.snares; };
}

// ripeTraps(Game): every trap of the bearer's has stood its nights, so the
// next checkTraps closes it if its ground holds something it takes
// (fieldStores.js trapNight; nothing is drawn, so a pinned Math.random no
// longer makes a catch).
function ripeTraps(Game) {
  for (const row of Game.map.tiles) for (const t of row) for (const tr of (t.traps || [])) if (!tr.owner) tr.near = 1;
}

// Haven knows its water the way play teaches it (w12 2026-12-26): one
// resident at home stood on the nearest true water ground to Haven, and the
// night's hearth told everyone there (villager-brain.js vbrainHallWater).
// Returns {x, y, terrain, by} or null when the board holds no water.
function hallKnowsWater(G, by) {
  const v = G.state.village, hx = v.px ?? 4, hy = v.py ?? 4;
  let best = null;
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
    const t = G.tileAt(x, y);
    if (!t || !G.vbrainIsWaterGround(t.type) || (x === hx && y === hy)) continue;
    const d = Math.max(Math.abs(x - hx), Math.abs(y - hy));
    if (!best || d < best.d) best = { x, y, d, terrain: t.type };
  }
  if (!best) return null;
  const home = (v.roster || []).filter(id => id !== G.villagerId && !(v.away || {})[id] && G.getPerson(id) && !G.getPerson(id).dead);
  const who = by || home[0];
  G.vbrainNotePlace(who, best.x, best.y);
  G.vbrainHallWater();
  return { x: best.x, y: best.y, terrain: best.terrain, by: who };
}

// tapCtx(policy) -> {policy, ctx()}: the ctx the harness hands the policy
// (w10 2026-12-27). runDays makes its own ctx and does not use opts.ctx, so
// an observer that passes one in and reads counters from it afterwards
// (ctx.vileNeed, the play loop's plSkill_*) reads an empty object. Hand
// runDays the returned policy; ctx() is the harness's own ctx, the last one
// the policy was handed (one per runDays call). Wraps only; draws nothing.
function tapCtx(policy) {
  let last = null;
  const w = Object.assign({}, policy);
  for (const k of ['setup', 'upkeep', 'daily']) {
    if (typeof policy[k] !== 'function') continue;
    w[k] = function (G, ctx) { last = ctx; return policy[k].apply(policy, arguments); };
  }
  return { policy: w, ctx: () => last };
}

module.exports = {
  bodyPaid,
  ROOT, H, readJSON, readSrc, phase, reporter, load, newRun, abilityIds,
  giveAbility, openSlots, fight, captureSays, teleEvents, findConvoChoice,
  deedGates, withDeedGates, raidDen, standWild, noSnareTheft, ripeTraps, hallKnowsWater, tapCtx,
};
