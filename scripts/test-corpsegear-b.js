#!/usr/bin/env node
// test-corpsegear-b.js — proof for corpse-gear taking
// (arm sim-corpsegear-b, Loop B fleshout-loop-b-20261205T1130Z).
// Prereg: evidence/2026-12-05/sim-corpsegear-b-prereg.md.
//
// THE GAP (gearvoice GO): tier>1 weapons on haven corpses noticed
// weekly, never taken; holders 1-3 vs corpse pool 2-8. THE BUILD:
// step 3c in villagerGearDay, CORPSEGEAR default ON since
// sim-fliprejudge-b (=0 opts out; =1 explicit on), strictly-
// worse slot tier, 1 take/day, old weapon to armory pile, grief
// voice via _gearVoice('corpse-take').
//
// Staging (encounter-realistic, gearvoice pattern): geared scholar
// + hatchet/hide-armor party at home, haven corpse staged directly.
// Usage: node scripts/test-corpsegear-b.js
'use strict';
const H = require('./sim-harness');
const { GEAR_RE, TAKE_RE } = require('./corpsegear-field-driver-b');

let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  ok: ' + name); }
  else { fail++; failures.push(name); console.log('  FAIL: ' + name + (extra ? ' — ' + extra : '')); }
}
function captureSay(Game) {
  const lines = [];
  const orig = Game.say;
  Game.say = function () {
    try {
      const arg = arguments.length ? arguments[0] : null;
      if (typeof arg === 'string') lines.push(String(arg));
    } catch (e) {}
    return orig.apply(this, arguments);
  };
  return lines;
}
const takeLines = (lines) => lines.filter(l => TAKE_RE.test(l));
const idOf = (it) => (it && (it.itemId || it.id)) || it;

function stage(Game, day) {
  const st = Game.state;
  st.scholar.day = day;
  st.systemArrived = true;
  st._gearVoice = undefined;
  st._gearVoiceSpeakers = undefined;
  if (!Game.__cgRoster) Game.__cgRoster = (st.village.roster || []).slice();
  st.village.roster = Game.__cgRoster.slice();
  st.village.away = {};
  const roster = st.village.roster.filter(id => id !== Game.villagerId);
  st.scholar.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
    ranged: { itemId: 'searcaster', name: 'Searcaster' }, torso: { itemId: 'hide_armor' } };
  st.scholar.inventory = [];
  for (const id of roster) {
    const p = Game.getPerson(id);
    if (!p) continue;
    p.items = [{ itemId: 'hatchet', units: 1 }, { itemId: 'hide_armor', units: 1 }];
    p.equipped = { melee: { itemId: 'hatchet' }, torso: { itemId: 'hide_armor' } };
    p.stashed = []; p.dead = false;
  }
  const stash = Game.stashState();
  stash.weapons = []; stash.armor = [];
  st.corpses = [];
  return roster;
}
function corpse(Game, id, deadId, items, opts) {
  const v = Game.state.village;
  return Object.assign({ id: id, kind: 'villager', villagerId: deadId,
    name: Game.firstRef(deadId), buried: false,
    node: { x: v.px != null ? v.px : 4, y: v.py != null ? v.py : 4 },
    items: items }, opts || {});
}
const holderOf = (Game, roster, itemId) => roster
  .find(id => { const p = Game.getPerson(id);
    return p && p.equipped && Object.values(p.equipped).some(e => e && e.itemId === itemId); });

async function oneSeed(seed) {
  console.log('\n== seed ' + seed + ' ==');
  const { Game } = await H.loadGame({ seed: seed, mode: 'competent', fullTelemetry: false });
  await H.setupGame(Game);
  const lines = captureSay(Game);
  const tele = [];
  const origTele = Game.tele;
  if (typeof origTele === 'function') Game.tele = function (kind, data) {
    if (kind === 'villager_gear' && data && data.via === 'corpse') tele.push(data);
    return origTele.apply(this, arguments);
  };

  // OFF leg byte-identity: staged corpse, CORPSEGEAR=0 opt-out
  // (fliprejudge: unset now means ON, so pin the opt-out). Stage
  // everyone best-gear so no other gear step moves anything; the
  // corpse notice is cadence-armed off via a fresh store + day, so
  // snapshot state JSON around the pass: identical, no take line,
  // corpse item intact. (Notice may fire — that writes voice store;
  // pre-arm it: run once, snapshot, run again same day: notice
  // cadence blocks, take step must add nothing.)
  let roster = stage(Game, 60);
  const deadId = roster[roster.length - 1];
  const deadName = Game.firstRef(deadId);
  Game.state.corpses = [corpse(Game, 'cg-1', deadId, [{ itemId: 'godslayer_spear', units: 1 }])];
  process.env.CORPSEGEAR = '0';
  Game.villagerGearDay(); // notice fires here (voice on), no take
  check('off: corpse item intact, nobody equipped it',
    Game.state.corpses[0].items.length === 1 && !holderOf(Game, roster, 'godslayer_spear'));
  check('off: no take line, no corpse tele', takeLines(lines).length === 0 && tele.length === 0);
  const snapOff = JSON.stringify(Game.state);
  const nLinesOff = lines.length;
  Game.villagerGearDay();
  check('off: second pass byte-identical state + no new lines',
    JSON.stringify(Game.state) === snapOff && lines.length === nLinesOff);

  // ON: take fires, equips, old hatchet to armory pile, line truthful.
  roster = stage(Game, 70);
  Game.state.corpses = [corpse(Game, 'cg-2', deadId, [{ itemId: 'godslayer_spear', units: 1 }])];
  process.env.CORPSEGEAR = '1';
  let n = takeLines(lines).length;
  Game.villagerGearDay();
  const line = takeLines(lines).slice(-1)[0] || '';
  console.log('  take line: ' + line);
  check('on: exactly one take line', takeLines(lines).length === n + 1);
  check('on: line names weapon + dead, no tier number',
    /Godslayer Spear/.test(line) && line.includes(deadName) && !/\btier\b/i.test(line));
  const holder = holderOf(Game, roster, 'godslayer_spear');
  check('on: a villager actually equipped the corpse weapon', !!holder);
  check('on: speaker is the taker', !!holder && line.startsWith(Game.firstRef(holder) + ':'));
  check('on: corpse items emptied of the weapon', Game.state.corpses[0].items.length === 0);
  check('on: replaced hatchet deposited to armory pile',
    (Game.stashState().weapons || []).some(e => idOf(e) === 'hatchet' && (e.units || 1) >= 1),
    JSON.stringify(Game.stashState().weapons));
  check('on: tele via=corpse fired once', tele.length === 1 && tele[0].item === 'godslayer_spear');

  // 1/day cap: two corpses, two weapons, one pass -> one take;
  // next day the second is taken.
  roster = stage(Game, 80);
  Game.state.corpses = [
    corpse(Game, 'cg-3', deadId, [{ itemId: 'godslayer_spear', units: 1 }]),
    corpse(Game, 'cg-4', roster[0], [{ itemId: 'phase_blade', units: 1 }])];
  n = takeLines(lines).length;
  Game.villagerGearDay();
  check('cap: one take per day village-wide', takeLines(lines).length === n + 1);
  Game.state.scholar.day = 81;
  Game.villagerGearDay();
  check('cap: second corpse weapon taken next day', takeLines(lines).length === n + 2);

  // No-take legs.
  const noTake = (label, setupFn) => {
    roster = stage(Game, 90 + Math.floor(Math.random() * 0) + noTake.i++);
    setupFn(roster);
    const before = takeLines(lines).length;
    const teleBefore = tele.length;
    Game.villagerGearDay();
    check('no-take: ' + label, takeLines(lines).length === before && tele.length === teleBefore);
  };
  noTake.i = 0;
  noTake('tier-1 corpse weapon', () => {
    Game.state.corpses = [corpse(Game, 'cg-5', deadId, [{ itemId: 'hatchet', units: 1 }])];
  });
  noTake('equipped tier not strictly worse (all starfall+searcaster)', (r) => {
    for (const id of r) { const p = Game.getPerson(id);
      p.equipped = { melee: { itemId: 'starfall_lance' }, ranged: { itemId: 'searcaster' }, torso: { itemId: 'hide_armor' } };
      p.items = [{ itemId: 'starfall_lance', units: 1 }, { itemId: 'searcaster', units: 1 }, { itemId: 'hide_armor', units: 1 }]; }
    Game.state.corpses = [corpse(Game, 'cg-6', deadId, [{ itemId: 'phase_blade', units: 1 }])];
  });
  noTake('buried corpse', () => {
    Game.state.corpses = [corpse(Game, 'cg-7', deadId, [{ itemId: 'godslayer_spear', units: 1 }], { buried: true })];
  });
  noTake('wild corpse (perception gate)', () => {
    Game.state.corpses = [corpse(Game, 'cg-8', deadId, [{ itemId: 'godslayer_spear', units: 1 }], { node: { x: 0, y: 0 } })];
  });
  noTake('bonded corpse item stays with the dead', () => {
    Game.state.corpses = [corpse(Game, 'cg-9', deadId, [{ itemId: 'godslayer_spear', units: 1, bonded: true }])];
  });
  noTake('unknown def (knowledge gate)', () => {
    Game.state.corpses = [corpse(Game, 'cg-10', deadId, [{ itemId: 'no_such_weapon_xyz', units: 1 }])];
  });
  noTake('no people home (all away)', (r) => {
    for (const id of r) Game.state.village.away[id] = true;
    Game.state.corpses = [corpse(Game, 'cg-11', deadId, [{ itemId: 'godslayer_spear', units: 1 }])];
  });

  // GEARVOICE=0: take still happens, line silenced (opt-out).
  roster = stage(Game, 120);
  Game.state.corpses = [corpse(Game, 'cg-12', deadId, [{ itemId: 'godslayer_spear', units: 1 }])];
  process.env.GEARVOICE = '0';
  n = takeLines(lines).length;
  Game.villagerGearDay();
  delete process.env.GEARVOICE;
  check('GEARVOICE=0: take happens silently (opt-out)',
    takeLines(lines).length === n && !!holderOf(Game, roster, 'godslayer_spear'));

  // Event-cap exemption: two armory event lines already fired
  // today; corpse-take line still fires (never silent).
  roster = stage(Game, 130);
  Game._gearVoice('take', { itemId: 'phase_blade', speakerId: roster[0], equipped: true });
  Game._gearVoice('take', { itemId: 'phase_blade', speakerId: roster[1], equipped: true });
  Game.state.corpses = [corpse(Game, 'cg-13', deadId, [{ itemId: 'godslayer_spear', units: 1 }])];
  n = takeLines(lines).length;
  Game.villagerGearDay();
  check('cap-exempt: take voiced after 2 event lines', takeLines(lines).length === n + 1);
  delete process.env.CORPSEGEAR;

  // Marker pin: every take shape captured by both regexes.
  const shapes = [
    'A: "I took the Godslayer Spear from beside B. Forgive me."',
    'A: "B\'s Godslayer Spear is in my hands now. It should have stayed with them."',
    'A: "Off B\'s hands, the Godslayer Spear. I hate that I\'m the one holding it."',
  ];
  check('marker: every corpse-take shape captured (TAKE_RE + GEAR_RE)',
    shapes.every(l => TAKE_RE.test(l) && GEAR_RE.test(l)),
    shapes.filter(l => !TAKE_RE.test(l)).join(' | '));
  check('marker: all corpus take lines captured', takeLines(lines).every(l => GEAR_RE.test(l)));
}

async function main() {
  for (const seed of [7, 42]) await oneSeed(seed);
  console.log('\ncorpsegear-b: ' + pass + ' passed, ' + fail + ' failed' +
    (fail ? ' — ' + failures.join('; ') : ''));
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error('TEST FAIL', e); process.exit(1); });
