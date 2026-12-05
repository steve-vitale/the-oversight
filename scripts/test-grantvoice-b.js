#!/usr/bin/env node
// test-grantvoice-b.js — proof for grant-moment voice + corpse-take
// shape rotation (arm sim-grantvoice-b, Loop B
// fleshout-loop-b-20261205T1330Z).
// Prereg: evidence/2026-12-05/sim-grantvoice-b-prereg.md bars A-F.
//
// THE BLANKS: (1) alien gear granted at contest/broadcast/fan/kill
// sites landed silently — recipient never spoke. (2) corpse-take
// voice had 3 hash shapes, no rotation — identical shape
// consecutive days read robotic. THE BUILD: _gearVoice('grant')
// recipient speaks (source opener + temperament register tail,
// own 2/day cadence, per-speaker shape rotation, GRANTVOICE=0
// opt-out, default ON); corpse-take shapes 3 -> 6 with per-taker
// last-shape exclusion.
// Staging: encounter-gear party (hatchet + hide armor villagers,
// geared scholar), grant sites fired directly. villagerKillLoot
// leg stubs rollAlienLoot to a fixed drop (staging only — the
// grant/voice path under test is real).
// Usage: node scripts/test-grantvoice-b.js
'use strict';
const H = require('./sim-harness');
const { GRANT_RE, TAKE_RE } = require('./grantvoice-field-driver-b');
const { takeSignature } = require('./analyze-grantvoice-b');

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
const grantLines = (lines) => lines.filter(l => GRANT_RE.test(l));
const takeLines = (lines) => lines.filter(l => TAKE_RE.test(l));

function stage(Game, day) {
  const st = Game.state;
  st.scholar.day = day;
  st.systemArrived = true;
  st._gearVoice = undefined;
  st._gearVoiceSpeakers = undefined;
  st._gearVoiceShapes = undefined;
  if (!Game.__gvbRoster) Game.__gvbRoster = (st.village.roster || []).slice();
  st.village.roster = Game.__gvbRoster.slice();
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
  delete process.env.GRANTVOICE;
  delete process.env.GEARVOICE;
  return roster;
}

const FEAR = /want(s)? from me|wrong person|scares me/;
const GRAT = /picked me|thank you|make it count/;
const WONDER = /hums like|never held|warm/;

async function oneSeed(seed) {
  console.log('\n== seed ' + seed + ' ==');
  const { Game } = await H.loadGame({ seed: seed, mode: 'competent', fullTelemetry: false });
  await H.setupGame(Game);
  check('api _gearVoice/alienLootGrant/villagerKillLoot/apGrantItem exist',
    typeof Game._gearVoice === 'function' && typeof Game.alienLootGrant === 'function' &&
    typeof Game.villagerKillLoot === 'function' && typeof Game.apGrantItem === 'function');
  const lines = captureSay(Game);
  const lastGrant = () => grantLines(lines).slice(-1)[0] || '';

  // CONTEST grant to villager via alienLootGrant opts.voice.
  let roster = stage(Game, 60);
  const winner = roster[0];
  Game.getPerson(winner).personality = { temperament: 'cautious' };
  let n = grantLines(lines).length;
  const person = Game.getPerson(winner);
  person.items = person.items || [];
  const granted = Game.alienLootGrant('phase_blade', person,
    { voice: { speakerId: winner, source: 'contest' } });
  console.log('  contest line: ' + lastGrant());
  check('contest: grant landed in winner pack', !!granted &&
    person.items.some(e => (e.itemId || e.id) === 'phase_blade'));
  check('contest: exactly one grant line, recipient speaks, item named, no tier',
    grantLines(lines).length === n + 1 &&
    lastGrant().startsWith(Game.firstRef(winner) + ':') &&
    /I won the Phase blade/.test(lastGrant()) && !/\btier\b/i.test(lastGrant()));
  check('contest: cautious temperament -> fear register', FEAR.test(lastGrant()), lastGrant());

  // CONTEST grant to scholar (null recipient + voice opts).
  roster = stage(Game, 61);
  n = grantLines(lines).length;
  Game.alienLootGrant('starfall_bow', null,
    { voice: { speakerId: Game.villagerId, source: 'contest' } });
  console.log('  scholar line: ' + lastGrant());
  check('scholar contest: grant line, scholar speaks, item in pack',
    grantLines(lines).length === n + 1 &&
    lastGrant().startsWith(Game.firstRef(Game.villagerId) + ':') &&
    /I won the Starfall bow/.test(lastGrant()) &&
    Game.state.scholar.inventory.some(e => e.itemId === 'starfall_bow'));

  // BROADCAST gift to villager.
  roster = stage(Game, 62);
  const fan = roster[1] || roster[0];
  Game.getPerson(fan).personality = { temperament: 'warm' };
  const fp = Game.getPerson(fan); fp.items = fp.items || [];
  n = grantLines(lines).length;
  Game.alienLootGrant('hardlight_knife', fp,
    { voice: { speakerId: fan, source: 'broadcast' } });
  console.log('  broadcast line: ' + lastGrant());
  check('broadcast: line, recipient speaks, gratitude register',
    grantLines(lines).length === n + 1 &&
    lastGrant().startsWith(Game.firstRef(fan) + ':') &&
    /(The System|A viewer) sent me the Hardlight knife/.test(lastGrant()) && GRAT.test(lastGrant()));

  // KILL loot to villager (roll stubbed to fixed drop, staging only).
  roster = stage(Game, 63);
  const killer = roster[0];
  Game.getPerson(killer).personality = { temperament: 'bold' };
  const origRoll = Game.rollAlienLoot;
  Game.rollAlienLoot = () => 'phase_sling';
  n = grantLines(lines).length;
  const dropId = Game.villagerKillLoot(killer, { id: 'test_monster', wave: 2 });
  Game.rollAlienLoot = origRoll;
  console.log('  kill line: ' + lastGrant());
  check('kill: drop landed + line, killer speaks, wonder register',
    dropId === 'phase_sling' && grantLines(lines).length === n + 1 &&
    lastGrant().startsWith(Game.firstRef(killer) + ':') &&
    /I took the Phase sling off the body/.test(lastGrant()) && WONDER.test(lastGrant()));

  // FAN package via apGrantItem voiceSource; salvage (no source) silent.
  roster = stage(Game, 64);
  n = grantLines(lines).length;
  Game.apGrantItem('phase_blade', 'fan');
  console.log('  fan line: ' + lastGrant());
  check('fan: package grant line, scholar speaks',
    grantLines(lines).length === n + 1 && /The package held the Phase blade/.test(lastGrant()));
  n = grantLines(lines).length;
  Game.apGrantItem('starfall_lance'); // salvage strip path: no voiceSource
  check('salvage: apGrantItem without voiceSource silent', grantLines(lines).length === n);

  // Non-grant alienLootGrant paths silent: monster corpse, trader buy.
  roster = stage(Game, 65);
  n = grantLines(lines).length;
  Game.alienLootGrant('phase_blade', { kind: 'monster', items: [] });
  Game.alienLootGrant('phase_blade', null);
  check('corpse loot + trader purchase: no grant voice', grantLines(lines).length === n);

  // Knowledge gate: unknown def, tier-1, non-weapon all silent.
  roster = stage(Game, 66);
  n = grantLines(lines).length;
  check('gate: unknown def silent',
    Game._gearVoice('grant', { itemId: 'no_such_weapon_xyz', speakerId: roster[0], source: 'contest' }) === false);
  check('gate: tier-1 weapon silent',
    Game._gearVoice('grant', { itemId: 'hatchet', speakerId: roster[0], source: 'contest' }) === false);
  check('gate: non-weapon tier>1 silent (medfoam, alien helm)',
    Game._gearVoice('grant', { itemId: 'medfoam_canister', speakerId: roster[0], source: 'fan' }) === false &&
    Game._gearVoice('grant', { itemId: 'alien_helm', speakerId: roster[0], source: 'fan' }) === false);
  check('gate: no speaker / bad source silent',
    Game._gearVoice('grant', { itemId: 'phase_blade', source: 'contest' }) === false &&
    Game._gearVoice('grant', { itemId: 'phase_blade', speakerId: roster[0], source: 'bogus' }) === false);
  check('gate: no lines from silent legs', grantLines(lines).length === n);

  // Opt-out: GRANTVOICE=0 no line, no voice-store writes.
  roster = stage(Game, 67);
  process.env.GRANTVOICE = '0';
  n = grantLines(lines).length;
  const p2 = Game.getPerson(roster[0]); p2.items = p2.items || [];
  Game.alienLootGrant('phase_blade', p2, { voice: { speakerId: roster[0], source: 'contest' } });
  delete process.env.GRANTVOICE;
  check('opt-out: grant lands, no line', grantLines(lines).length === n &&
    p2.items.some(e => (e.itemId || e.id) === 'phase_blade'));
  check('opt-out: no grant voice store written',
    Game.state._gearVoice === undefined && Game.state._gearVoiceShapes === undefined);
  // GEARVOICE=0 also silences grant (family gate).
  roster = stage(Game, 68);
  process.env.GEARVOICE = '0';
  n = grantLines(lines).length;
  check('GEARVOICE=0 silences grant',
    Game._gearVoice('grant', { itemId: 'phase_blade', speakerId: roster[0], source: 'contest' }) === false &&
    grantLines(lines).length === n);
  delete process.env.GEARVOICE;

  // Cadence: 2 grant lines/day cap, third silent, next day fires.
  roster = stage(Game, 70);
  n = grantLines(lines).length;
  const fires = [0, 1, 2].map(i =>
    Game._gearVoice('grant', { itemId: 'phase_blade', speakerId: roster[i % roster.length], source: 'contest' }));
  check('cadence: 2/day cap (third silent)',
    fires[0] === true && fires[1] === true && fires[2] === false &&
    grantLines(lines).length === n + 2, JSON.stringify(fires));
  Game.state.scholar.day = 71;
  check('cadence: next day fires again',
    Game._gearVoice('grant', { itemId: 'phase_blade', speakerId: roster[0], source: 'contest' }) === true);
  // Grant cadence does not consume the shared event cap, and vice versa.
  roster = stage(Game, 72);
  Game._gearVoice('grant', { itemId: 'phase_blade', speakerId: roster[0], source: 'contest' });
  Game._gearVoice('grant', { itemId: 'phase_blade', speakerId: roster[1] || roster[0], source: 'contest' });
  check('cadence: armory take line still fires after 2 grants',
    Game._gearVoice('take', { itemId: 'phase_blade', speakerId: roster[0], equipped: true }) === true);
  roster = stage(Game, 73);
  Game._gearVoice('take', { itemId: 'phase_blade', speakerId: roster[0], equipped: true });
  Game._gearVoice('take', { itemId: 'phase_blade', speakerId: roster[1] || roster[0], equipped: true });
  check('cadence: grant line still fires after 2 event lines',
    Game._gearVoice('grant', { itemId: 'phase_blade', speakerId: roster[0], source: 'contest' }) === true);

  // Grant rotation: same speaker, same source/item, 8 days —
  // never the identical line twice running.
  roster = stage(Game, 80);
  Game.getPerson(roster[0]).personality = { temperament: 'bold' };
  const gl = [];
  for (let i = 0; i < 8; i++) {
    Game.state.scholar.day = 80 + i;
    if (Game._gearVoice('grant', { itemId: 'phase_blade', speakerId: roster[0], source: 'contest' }))
      gl.push(lastGrant());
  }
  check('grant rotation: 8 firings', gl.length === 8, JSON.stringify(gl));
  check('grant rotation: no consecutive identical line',
    gl.every((l, i) => i === 0 || l !== gl[i - 1]), gl.join(' | '));

  // Corpse-take rotation + pool: same taker 30 days direct voice.
  roster = stage(Game, 100);
  const deadName = Game.firstRef(roster[roster.length - 1]);
  const tl = [];
  for (let i = 0; i < 30; i++) {
    Game.state.scholar.day = 100 + i;
    const before = takeLines(lines).length;
    Game._gearVoice('corpse-take', { itemId: 'godslayer_spear', speakerId: roster[0], deadName: deadName });
    if (takeLines(lines).length === before + 1) tl.push(takeLines(lines).slice(-1)[0]);
  }
  const sigs = tl.map(takeSignature);
  check('corpse rotation: 30 firings, dead named in all, no tier',
    tl.length === 30 && tl.every(l => l.includes(deadName) && !/\btier\b/i.test(l)));
  check('corpse rotation: no consecutive identical shape',
    sigs.every((s, i) => i === 0 || s !== sigs[i - 1]), sigs.join(' || '));
  check('corpse pool: >=5 distinct shapes observed',
    new Set(sigs).size >= 5, 'distinct=' + new Set(sigs).size);
  console.log('  corpse shapes distinct: ' + new Set(sigs).size);

  // Integration: corpse take via villagerGearDay still voiced.
  roster = stage(Game, 140);
  const v = Game.state.village;
  Game.state.corpses = [{ id: 'gvb-1', kind: 'villager', villagerId: roster[roster.length - 1],
    name: deadName, buried: false,
    node: { x: v.px != null ? v.px : 4, y: v.py != null ? v.py : 4 },
    items: [{ itemId: 'godslayer_spear', units: 1 }] }];
  process.env.CORPSEGEAR = '1';
  n = takeLines(lines).length;
  Game.villagerGearDay();
  delete process.env.CORPSEGEAR;
  check('integration: corpse take via gearDay voiced once',
    takeLines(lines).length === n + 1, takeLines(lines).slice(-1)[0]);

  // Marker pin: every grant opener captured by GRANT_RE.
  const samples = [
    'A: "I won the Phase blade. Look at it."',
    'A: "They sent me the Phase blade. Thank you."',
    'A: "I took the Phase blade off the body. It scares me."',
    'A: "The package held the Phase blade. Me. They picked me."',
    'A: "They handed me the Phase blade. Feel that?"',
  ];
  check('marker: every grant opener captured',
    samples.every(l => GRANT_RE.test(l)), samples.filter(l => !GRANT_RE.test(l)).join(' | '));
  check('marker: all proof grant lines captured',
    grantLines(lines).length >= 10 && grantLines(lines).every(l => GRANT_RE.test(l)));
}

async function rngNeutrality(seed) {
  const a = await H.loadGame({ seed: seed, mode: 'competent', fullTelemetry: false });
  await H.setupGame(a.Game);
  const rosterA = stage(a.Game, 60);
  process.env.GRANTVOICE = '0';
  a.Game._gearVoice('grant', { itemId: 'phase_blade', speakerId: rosterA[0], source: 'contest' });
  delete process.env.GRANTVOICE;
  const drawsA = [Math.random(), Math.random(), Math.random(), Math.random()];
  const b = await H.loadGame({ seed: seed, mode: 'competent', fullTelemetry: false });
  await H.setupGame(b.Game);
  const rosterB = stage(b.Game, 60);
  captureSay(b.Game);
  const firedB = b.Game._gearVoice('grant',
    { itemId: 'phase_blade', speakerId: rosterB[0], source: 'contest' });
  const drawsB = [Math.random(), Math.random(), Math.random(), Math.random()];
  check('RNG: grant voice fires in neutrality check', firedB === true);
  check('RNG: main-stream draws identical voice on vs opt-out',
    drawsA.every((x, i) => x === drawsB[i]),
    'A=' + drawsA.join(',') + ' B=' + drawsB.join(','));
}

async function main() {
  for (const seed of [7, 42]) await oneSeed(seed);
  await rngNeutrality(7);
  console.log('\ngrantvoice-b: ' + pass + ' passed, ' + fail + ' failed' +
    (fail ? ' — ' + failures.join('; ') : ''));
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error('TEST FAIL', e); process.exit(1); });
