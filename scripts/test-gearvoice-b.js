#!/usr/bin/env node
// test-gearvoice-b.js — proof for gear social-life voice
// (arm sim-gearvoice-b, Loop B fleshout-loop-b-20261205T0930Z).
// Prereg: evidence/2026-12-05/sim-gearvoice-b-prereg.md bars A–E.
//
// THE GAP (gearaccess census): tier>1 weapons have no social
// life — silent grants/equip, scholar-only deposit narration,
// corpse loot never noticed. THE BUILD: _gearVoice in
// villager-build.js, five triggers inside villagerGearDay
// (take/gift/deposit/spare/corpse), default ON, GEARVOICE=0
// opt-out, dedicated RNG, cadence caps, speaker rotation.
//
// Staging: encounter-gear party (hatchet + hide armor villagers,
// geared scholar) with armory pile / spare / scholar pack /
// haven corpse staged directly. Usage: node scripts/test-gearvoice-b.js
'use strict';
const H = require('./sim-harness');
const { GEAR_RE } = require('./gearvoice-field-driver-b');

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
const gearLines = (lines) => lines.filter(l => GEAR_RE.test(l));

// Stage a geared party at home; returns roster (non-scholar).
function stage(Game, day) {
  const st = Game.state;
  st.scholar.day = day;
  st.systemArrived = true;
  st._gearVoice = undefined;
  st._gearVoiceSpeakers = undefined;
  if (!Game.__gvRoster) Game.__gvRoster = (st.village.roster || []).slice();
  st.village.roster = Game.__gvRoster.slice();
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

async function oneSeed(seed) {
  console.log('\n== seed ' + seed + ' ==');
  const { Game } = await H.loadGame({ seed: seed, mode: 'competent', fullTelemetry: false });
  await H.setupGame(Game);
  check('api _gearVoice exists', typeof Game._gearVoice === 'function');
  check('api villagerGearDay exists', typeof Game.villagerGearDay === 'function');
  const lines = captureSay(Game);
  const lastGear = () => gearLines(lines).slice(-1)[0] || '';

  // TAKE: armory pile holds a phase blade; biggest-gain villager
  // takes + equips it and speaks.
  let roster = stage(Game, 60);
  Game.stashState().weapons.push({ itemId: 'phase_blade', units: 1 });
  let n = gearLines(lines).length;
  Game.villagerGearDay();
  console.log('  take line: ' + lastGear());
  check('take fires once via gearDay', gearLines(lines).length === n + 1);
  check('take line: marker + weapon named + no tier number',
    /off the armory pile/.test(lastGear()) && /Phase blade/.test(lastGear()) &&
    !/\btier\b/i.test(lastGear()));
  const holder = roster.map(id => Game.getPerson(id))
    .find(p => p && p.equipped && p.equipped.melee && p.equipped.melee.itemId === 'phase_blade');
  check('take truthful: a villager actually equipped the phase blade', !!holder);
  check('take speaker is the holder',
    !!holder && lastGear().startsWith(Game.firstRef(
      roster.find(id => Game.getPerson(id) === holder)) + ':'));

  // GIFT: giver equipped starfall, spare phase blade in items;
  // receiver hatchet-only gains most and speaks, giver named.
  roster = stage(Game, 70);
  const giver = Game.getPerson(roster[0]);
  // Both weapon slots worn with better tier gear, so autoEquip
  // leaves the phase blade a true spare (else it equips melee and
  // the lance rides ranged — no spare, no gift, correctly).
  giver.equipped = { melee: { itemId: 'starfall_lance' },
    ranged: { itemId: 'searcaster' }, torso: { itemId: 'hide_armor' } };
  giver.items = [{ itemId: 'starfall_lance', units: 1 },
    { itemId: 'searcaster', units: 1 },
    { itemId: 'phase_blade', units: 1 }, { itemId: 'hide_armor', units: 1 }];
  n = gearLines(lines).length;
  Game.villagerGearDay();
  console.log('  gift line: ' + lastGear());
  check('gift fires once via gearDay', gearLines(lines).length === n + 1);
  check('gift line: handed-me marker + weapon + giver named',
    /handed me the/.test(lastGear()) && /Phase blade/.test(lastGear()) &&
    lastGear().includes(Game.firstRef(roster[0])));
  check('gift speaker is not the giver',
    !lastGear().startsWith(Game.firstRef(roster[0]) + ':'));

  // DEPOSIT: GEARACCESS=1, scholar spare phase blade (equipped
  // starfall kept, spare deposited); a present villager reacts.
  // The same pass then distributes it (take) — deposit line must
  // precede and both fit the 2/day event cap.
  roster = stage(Game, 80);
  Game.state.scholar.inventory = [{ itemId: 'phase_blade', units: 1, name: 'Phase blade' }];
  process.env.GEARACCESS = '1';
  n = gearLines(lines).length;
  Game.villagerGearDay();
  delete process.env.GEARACCESS;
  const depLines = gearLines(lines).slice(n);
  console.log('  deposit lines: ' + depLines.join(' | '));
  check('deposit: villager reaction fires (into the armory)',
    depLines.some(l => /into the armory/.test(l) && /Phase blade/.test(l)));
  check('deposit: speaker is a living villager, not scholar narration',
    depLines.filter(l => /into the armory/.test(l))
      .every(l => roster.some(id => l.startsWith(Game.firstRef(id) + ':'))));

  // SPARE: everyone equipped starfall+searcaster, phase blade
  // sits on the pile unclaimed — noticed once, cadence 7d.
  roster = stage(Game, 90);
  for (const id of roster) {
    const p = Game.getPerson(id);
    p.equipped = { melee: { itemId: 'starfall_lance' },
      ranged: { itemId: 'searcaster' }, torso: { itemId: 'hide_armor' } };
    p.items = [{ itemId: 'starfall_lance', units: 1 },
      { itemId: 'searcaster', units: 1 }, { itemId: 'hide_armor', units: 1 }];
  }
  Game.stashState().weapons.push({ itemId: 'phase_blade', units: 1 });
  n = gearLines(lines).length;
  Game.villagerGearDay();
  console.log('  spare line: ' + lastGear());
  check('spare fires once via gearDay', gearLines(lines).length === n + 1 &&
    /still sitting in the armory/.test(lastGear()) && /Phase blade/.test(lastGear()));
  Game.state.scholar.day = 93;
  n = gearLines(lines).length;
  Game.villagerGearDay();
  check('spare cadence: silent 3 days later', gearLines(lines).length === n);
  Game.state.scholar.day = 97;
  Game.villagerGearDay();
  check('spare cadence: fires again 7 days later', gearLines(lines).length === n + 1);

  // CORPSE: unburied person corpse at haven node holding a
  // godslayer spear — noticed, dead named. Buried / wild silent.
  roster = stage(Game, 110);
  const v = Game.state.village;
  const deadId = roster[roster.length - 1];
  const deadName = Game.firstRef(deadId);
  Game.state.corpses = [{ id: 'gv-corpse-1', kind: 'villager', villagerId: deadId,
    name: deadName, buried: false,
    node: { x: v.px != null ? v.px : 4, y: v.py != null ? v.py : 4 },
    items: [{ itemId: 'godslayer_spear', units: 1 }] }];
  n = gearLines(lines).length;
  Game.villagerGearDay();
  console.log('  corpse line: ' + lastGear());
  check('corpse fires once via gearDay', gearLines(lines).length === n + 1 &&
    /lying with/.test(lastGear()) && /Godslayer Spear/.test(lastGear()));
  check('corpse line names the dead', lastGear().includes(deadName));
  // buried: silent (fresh day + fresh voice store)
  stage(Game, 120);
  Game.state.corpses = [{ id: 'gv-corpse-2', kind: 'villager', villagerId: deadId,
    name: deadName, buried: true,
    node: { x: v.px != null ? v.px : 4, y: v.py != null ? v.py : 4 },
    items: [{ itemId: 'godslayer_spear', units: 1 }] }];
  n = gearLines(lines).length;
  Game.villagerGearDay();
  check('corpse silent when buried', gearLines(lines).length === n);
  // wild node: silent (perception gate)
  stage(Game, 130);
  Game.state.corpses = [{ id: 'gv-corpse-3', kind: 'villager', villagerId: deadId,
    name: deadName, buried: false, node: { x: 0, y: 0 },
    items: [{ itemId: 'godslayer_spear', units: 1 }] }];
  n = gearLines(lines).length;
  Game.villagerGearDay();
  check('corpse silent when not at haven (perception)', gearLines(lines).length === n);

  // Notice cadence is per KIND: a second corpse (different body,
  // different weapon) inside 7 days stays silent — the corpse
  // pool must not cycle into daily notices (first-corpus defect).
  roster = stage(Game, 135);
  Game.state.corpses = [
    { id: 'gv-corpse-4', kind: 'villager', villagerId: deadId, name: deadName,
      buried: false, node: { x: v.px != null ? v.px : 4, y: v.py != null ? v.py : 4 },
      items: [{ itemId: 'godslayer_spear', units: 1 }] },
    { id: 'gv-corpse-5', kind: 'villager', villagerId: roster[0],
      name: Game.firstRef(roster[0]), buried: false,
      node: { x: v.px != null ? v.px : 4, y: v.py != null ? v.py : 4 },
      items: [{ itemId: 'phase_blade', units: 1 }] }];
  n = gearLines(lines).length;
  Game.villagerGearDay();
  check('corpse notice fires (pool staged)', gearLines(lines).length === n + 1);
  Game.state.scholar.day = 138;
  Game.villagerGearDay();
  check('corpse cadence per-kind: second body silent 3d later',
    gearLines(lines).length === n + 1);
  Game.state.scholar.day = 142;
  Game.villagerGearDay();
  check('corpse cadence per-kind: fires again 7d later',
    gearLines(lines).length === n + 2);

  // Silence legs (direct).
  roster = stage(Game, 140);
  n = gearLines(lines).length;
  check('silent: tier-1 weapon take', Game._gearVoice('take',
    { itemId: 'hatchet', speakerId: roster[0], equipped: true }) === false &&
    gearLines(lines).length === n);
  check('silent: unknown def (knowledge gate)', Game._gearVoice('take',
    { itemId: 'no_such_weapon_xyz', speakerId: roster[0], equipped: true }) === false &&
    gearLines(lines).length === n);
  check('silent: no living speaker pool', Game._gearVoice('spare',
    { itemId: 'phase_blade', peopleIds: [] }) === false &&
    gearLines(lines).length === n);
  process.env.GEARVOICE = '0';
  const optOut = Game._gearVoice('take',
    { itemId: 'phase_blade', speakerId: roster[0], equipped: true });
  delete process.env.GEARVOICE;
  check('silent: GEARVOICE=0 opt-out', optOut === false && gearLines(lines).length === n);

  // Daily event cap: 3rd take/gift/deposit same day silent.
  roster = stage(Game, 150);
  const caps = [0, 1, 2].map(i => Game._gearVoice('take',
    { itemId: 'phase_blade', speakerId: roster[i % roster.length], equipped: true }));
  check('cap: events 2/day then silent', caps[0] === true && caps[1] === true && caps[2] === false,
    JSON.stringify(caps));

  // Rotation: deposit speakers rotate, no consecutive repeat.
  roster = stage(Game, 160);
  const speakers = [];
  for (let i = 0; i < 6; i++) {
    Game.state.scholar.day = 160 + i;
    Game.state._gearVoice = undefined; // daily cap reset per day
    // Track speaker IDS: generated villagers can share a first
    // name, so name-prefix repetition is not rotation failure.
    if (Game._gearVoice('deposit', { itemId: 'phase_blade', peopleIds: roster }))
      speakers.push(Game.state._gearVoiceSpeakers.last);
  }
  console.log('  rotation speakers: ' + speakers.join(', '));
  check('rotation: 6 firings speak', speakers.length === 6);
  check('rotation: no consecutive repeat',
    speakers.every((s, i) => i === 0 || s !== speakers[i - 1]));
  const counts = {};
  for (const s of speakers) counts[s] = (counts[s] || 0) + 1;
  check('rotation: nobody > ceil(6/2)=3',
    Math.max(...Object.values(counts)) <= 3, JSON.stringify(counts));

  // Marker pin (all shapes): sentence-initial shapes capitalize
  // the marker phrase ("Off the armory pile...", "Into the
  // armory...") — the capture regex must be case-insensitive or
  // corpus lines vanish from gearLines while sayCount moves
  // (first-corpus instrument defect, vetvoice lesson).
  const shapeSamples = [
    'A: "The Phase blade, off the armory pile and into my hands."',
    'A: "Off the armory pile, the Phase blade — and I\'ll carry it."',
    'A: "B handed me the Phase blade — their spare, they said."',
    'A: "The Phase blade goes into the armory, then."',
    'A: "Into the armory with the Phase blade. Good."',
    'A: "The Phase blade is still sitting in the armory."',
    'A: "Still sitting in the armory: the Phase blade."',
    'A: "The Phase blade is still lying with B."',
    'A: "Still lying with B: the Phase blade."',
  ];
  check('marker: every phrasing shape captured (case-insensitive)',
    shapeSamples.every(l => GEAR_RE.test(l)),
    shapeSamples.filter(l => !GEAR_RE.test(l)).join(' | '));

  // Marker pin: every gear line this proof produced matches the
  // driver capture regex (vetvoice instrument-bug lesson).
  check('marker: all gear lines captured by GEAR_RE',
    gearLines(lines).length >= 10 &&
    gearLines(lines).every(l => GEAR_RE.test(l)));
}

async function rngNeutrality(seed) {
  const a = await H.loadGame({ seed: seed, mode: 'competent', fullTelemetry: false });
  await H.setupGame(a.Game);
  const rosterA = stage(a.Game, 60);
  const drawsA = [Math.random(), Math.random(), Math.random(), Math.random()];
  const b = await H.loadGame({ seed: seed, mode: 'competent', fullTelemetry: false });
  await H.setupGame(b.Game);
  const rosterB = stage(b.Game, 60);
  captureSay(b.Game);
  const firedB = b.Game._gearVoice('deposit',
    { itemId: 'phase_blade', peopleIds: rosterB });
  const drawsB = [Math.random(), Math.random(), Math.random(), Math.random()];
  check('RNG: gear voice fires in neutrality check', firedB === true);
  check('RNG: main-stream draws identical with/without voice',
    drawsA.every((v, i) => v === drawsB[i]),
    'A=' + drawsA.join(',') + ' B=' + drawsB.join(','));
}

async function main() {
  // flipconfirm: CORPSEGEAR default ON would take the staged corpse
  // weapons before the notice voice this proof prices; pin the
  // opt-out (notice subject unchanged, take priced by corpsegear).
  process.env.CORPSEGEAR = '0';
  for (const seed of [7, 42]) await oneSeed(seed);
  delete process.env.CORPSEGEAR;
  await rngNeutrality(7);
  console.log('\ngearvoice-b: ' + pass + ' passed, ' + fail + ' failed' +
    (fail ? ' — ' + failures.join('; ') : ''));
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error('TEST FAIL', e); process.exit(1); });
