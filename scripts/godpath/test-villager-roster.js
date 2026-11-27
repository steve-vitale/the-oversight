#!/usr/bin/env node
// test-villager-roster.js — Steve 2026-11-15: "after system wake-up each
// character should get access to the villager roster which gives you basic
// build and class stats for each other villager, updated each time they go
// to the haven/village building", and the succession wake card ("adaptability
// when their original character dies and they wake up in one of their
// villagers bodies"). Proves through the real runtime (enterBuilding,
// checkSystemArrival, playerDeath):
//   - no roster before the System; first snapshot when the System arrives in the hall
//   - a snapshot, not live: villager changes are invisible until the next hall entry
//   - the hall door (enterBuilding) refreshes it; a failing control without the hook does not
//   - the bearer is never listed; no secrets; no RNG draw; no villager record created
//   - succession stores a wake card naming the new body and what was lost; it saves
//     and survives load; the successor's roster is taken on waking and excludes them
'use strict';
const K = require('./lib');
const T = K.reporter('test-villager-roster');

(async () => {
  const memory = new Map();
  globalThis.localStorage = { getItem: k => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, String(v)), removeItem: k => memory.delete(k), key: i => [...memory.keys()][i] ?? null, get length() { return memory.size; } };
  const Game = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(Game);
  const s = Game.state.scholar, v = Game.state.village;
  if (!s.insideHaven) Game.enterBuilding();
  T.section('before the System');
  T.ok('fixture: bearer starts inside the hall', !!s.insideHaven);
  T.ok('no System yet', !Game.state.systemArrived);
  T.ok('no snapshot is taken before the System', Game.takeRosterSnapshot('test') === null && !Game.state.officeRoster);
  T.ok('no roster markup before the System', Game.officeRosterHTML() === '');
  Game.exitBuilding(); Game.enterBuilding();
  T.ok('entering the hall pre-System stores nothing', !Game.state.officeRoster);

  T.section('the System arrives while the bearer is in the hall');
  T.ok('fixture: inside the hall', !!s.insideHaven);
  s.day = Math.max(7, s.day || 0);
  Game.checkSystemArrival();
  T.ok('the System arrived (real checkSystemArrival)', !!Game.state.systemArrived);
  const snap0 = Game.state.officeRoster;
  T.ok('first roster snapshot taken on arrival', !!snap0 && snap0.reason === 'arrival' && snap0.day === s.day, JSON.stringify(snap0 && { r: snap0.reason, d: snap0.day }));
  const living = Game.npcIds();
  T.ok('every other living villager is listed', snap0 && snap0.entries.length === living.length && living.every(id => snap0.entries.some(e => e.id === id)), `${snap0 && snap0.entries.length} vs ${living.length}`);
  T.ok('the bearer is not listed', snap0 && !snap0.entries.some(e => e.id === Game.villagerId));
  const allowed = ['id', 'name', 'occupation', 'age', 'health', 'classLine', 'abilities', 'skills', 'tracks', 'trackTotal', 'sheets', 'gear', 'away'];
  T.ok('entries carry only build/class stats (no secrets, goals, trust)', snap0 && snap0.entries.every(e => Object.keys(e).every(k => allowed.includes(k))), snap0 && Object.keys(snap0.entries[0] || {}).join(','));
  const html0 = Game.officeRosterHTML();
  T.ok('roster markup shows the snapshot day', html0.includes('As of day ' + snap0.day));
  const secretWords = living.map(id => (Game.getPerson(id) || {}).secret).filter(x => typeof x === 'string' && x.length > 8);
  T.ok('no villager secret text leaks into the roster', secretWords.every(w => !html0.includes(w)), String(secretWords.length));

  T.section('a snapshot, not live');
  Game.exitBuilding();
  const target = living[0];
  const kit = ((Game.trackData().kits || {}).combat || []).find(id => !((v.npcAbilities || {})[target] || []).includes(id));
  T.ok('fixture: a kit ability to grant', !!kit);
  v.health = v.health || {};
  v.health[target] = 37;
  Game.npcGrantAbility(target, kit);
  const kitName = (Game.abilityDef(kit) || {}).name || kit;
  const heldNow = (v.npcAbilities[target] || []).includes(kit);
  T.ok('fixture: the villager really holds the new ability', heldNow);
  const before = Game.officeRoster().entries.find(e => e.id === target);
  T.ok('the stored roster does not follow live changes', before && before.health !== 37 && !before.abilities.includes(kitName), JSON.stringify(before && { h: before.health, a: before.abilities }));
  s.day += 1;
  // FAILING CONTROL: the same door with the roster hook removed does not refresh.
  const realTake = Game.takeRosterSnapshot;
  Game.takeRosterSnapshot = undefined;
  Game.enterBuilding();
  const ctl = Game.officeRoster().entries.find(e => e.id === target);
  T.ok('control: without the hook the door leaves the roster stale', ctl && ctl.health !== 37 && Game.state.officeRoster.day !== s.day);
  Game.takeRosterSnapshot = realTake;
  Game.exitBuilding();
  // REAL: purity during the refresh — count RNG draws and villager records.
  const rngReal = Math.random; let draws = 0;
  Math.random = function () { draws++; return rngReal.apply(this, arguments); };
  const xpKeys = Object.keys(v.npcXp || {}).length;
  const takeDraws = (() => { const d0 = draws; Game.takeRosterSnapshot('probe'); return draws - d0; })();
  Math.random = rngReal;
  T.ok('taking a snapshot draws no RNG', takeDraws === 0, String(takeDraws));
  T.ok('taking a snapshot creates no villager XP records', Object.keys(v.npcXp || {}).length === xpKeys);
  Game.state.officeRoster.day = s.day - 1; // the probe is not a hall visit
  Game.enterBuilding();
  const after = Game.officeRoster().entries.find(e => e.id === target);
  T.ok('entering the hall refreshes the roster', Game.state.officeRoster.reason === 'haven' && Game.state.officeRoster.day === s.day);
  T.ok('the refreshed roster shows the new health and ability', after && after.health === 37 && after.abilities.includes(kitName), JSON.stringify(after && { h: after.health, a: after.abilities }));

  T.section('succession: who you are now');
  const oldId = Game.villagerId;
  K.openSlots(Game, 3);
  const oldKit = ((Game.trackData().kits || {}).strange || []).find(id => !K.abilityIds(Game).includes(id));
  K.giveAbility(Game, oldKit, { force: true });
  const oldAbName = (Game.abilityDef(oldKit) || {}).name || oldKit;
  const rec1 = JSON.stringify(Game.state.scholar);
  Game.bearerBodyRecord();
  T.ok('reading the old body changes nothing', JSON.stringify(Game.state.scholar) === rec1);
  Game.playerDeath('a test fall');
  const heir = Game.villagerId;
  T.ok('fixture: a successor woke (run not over)', !Game.over && heir && heir !== oldId);
  const card = Game.state.wakeCard;
  const heirChar = (Game.data.villagers || []).find(x => x.id === heir) || {};
  T.ok('wake card names the new body', card && card.id === heir && card.name === heirChar.name && card.occupation === (heirChar.formerOccupation || 'survivor'));
  T.ok('wake card lists the new body\'s own abilities', card && JSON.stringify(card.abilities) === JSON.stringify((Game.state.scholar.abilities || []).map(a => a.name || a.id)));
  T.ok('wake card names the lost ability', card && card.lost.abilities.includes(oldAbName), JSON.stringify(card && card.lost));
  T.ok('wake card counts pending level-up sheets', card && card.pendingSheets >= (Game.state.scholar.levelUpQueue || []).length);
  T.ok('wake card is pending until dismissed', Game.pendingWakeCard() === card);
  const wh = Game.wakeCardHTML();
  T.ok('wake markup names the new body and the old', wh.includes(heirChar.name) && wh.includes('Gone with ' + String(card.oldName).split(' ')[0]));
  const snapW = Game.state.officeRoster;
  T.ok('the successor wakes in the hall with a fresh roster', snapW && snapW.reason === 'wake' && snapW.takenBy === heir);
  T.ok('the successor is not on their own roster; the dead are not either', !Game.officeRoster().entries.some(e => e.id === heir || e.id === oldId));
  // saved: the ledger saved before the card existed; the hook saves again
  Game.load();
  T.ok('wake card and roster survive save/load', Game.state.wakeCard && Game.state.wakeCard.id === heir && Game.state.officeRoster && Game.state.officeRoster.takenBy === heir);
  T.ok('dismiss marks it seen', Game.dismissWakeCard() && Game.pendingWakeCard() === null);
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
