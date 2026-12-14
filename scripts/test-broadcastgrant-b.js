#!/usr/bin/env node
// test-broadcastgrant-b.js — proof for broadcast/arena grant
// recipient voice (arm sim-broadcastgrant-b, Loop B
// fleshout-loop-b-20261205T1830Z).
// Prereg: evidence/2026-12-05/sim-broadcastgrant-b-prereg.md bars A-F.
//
// THE BLANK: broadcast gifts stage in honest play (~1.25/seed,
// grantvoice corpus) but the pool is curios by canon and arena
// grantWeapon choices are tier-1 mundane by design, so the
// tier>1-weapon voice gate silenced every broadcast/arena
// recipient. THE BUILD: grant eligibility widens for
// broadcast/arena sources to any known def (arena tails
// grounded); contest/fan/kill keep the old gate;
// BROADCASTGRANT=0 restores the exact old gate.
// Staging: encounter-gear party (hatchet + hide armor villagers,
// geared scholar), grant sites fired directly.
// Usage: node scripts/test-broadcastgrant-b.js
'use strict';
const fs = require('fs');
const path = require('path');
const H = require('./sim-harness');
const { GRANT_RE } = require('./broadcastgrant-field-driver-b');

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

function stage(Game, day) {
  const st = Game.state;
  st.scholar.day = day;
  st.systemArrived = true;
  st._gearVoice = undefined;
  st._gearVoiceSpeakers = undefined;
  st._gearVoiceShapes = undefined;
  if (!Game.__bgbRoster) Game.__bgbRoster = (st.village.roster || []).slice();
  st.village.roster = Game.__bgbRoster.slice();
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
  delete process.env.GRANTVOICE;
  delete process.env.GEARVOICE;
  delete process.env.BROADCASTGRANT;
  return roster;
}

function census(Game) {
  console.log('\n== census ==');
  const contests = fs.readFileSync(path.join(__dirname, '..', 'src/js/contests.js'), 'utf8');
  const alien = fs.readFileSync(path.join(__dirname, '..', 'src/js/alienPlayers.js'), 'utf8');
  const gw = [...contests.matchAll(/grantWeapon: '([a-z_]+)'/g)].map(m => m[1]);
  check('census: arena grantWeapon choices are spear/knife only',
    gw.length >= 3 && gw.every(id => id === 'hunting_spear' || id === 'stone_knife'), gw.join(','));
  const defs = Game.data.items || [];
  const defOf = (id) => defs.find(d => d.id === id) || null;
  check('census: arena weapons tier-1 mundane (old gate could never fire)',
    ['hunting_spear', 'stone_knife'].every(id => { const d = defOf(id);
      return d && d.weapon && ((d.tier || d.lootTier || 1)) <= 1 && d.origin !== 'alien'; }));
  check('census: broadcast villager + scholar sites voice-hooked',
    /alienLootGrant\(gift\.id, person, \{ voice: \{ speakerId: pid, source: 'broadcast', sender: 'viewer' \} \}\)/.test(contests) &&
    /apGrantItem\(gift\.id, 'broadcast', 'system'\)/.test(contests));
  check('census: arena site voice-hooked',
    /_gearVoice\('grant', \{ itemId: def\.id, speakerId: this\.villagerId, source: 'arena' \}\)/.test(contests));
  check('census: fan sites voice-hooked, salvage unhooked',
    (alien.match(/apGrantItem\([^)]*'fan'\)/g) || []).length >= 4 &&
    /apGrantItem\(dropId\)/.test(alien));
  const cfg = ((Game.data.rewardEconomy || {}).broadcast) || {};
  check('census: broadcast tier earned 3/6 wins or 40/70 favor, gift 35%',
    JSON.stringify(cfg.winsForTier) === '[0,3,6]' &&
    JSON.stringify(cfg.favorForTier) === '[0,40,70]' && cfg.showGiftChance === 0.35,
    JSON.stringify(cfg));
  // Pool math: apWackyGift eligibility per gift tier.
  const extra = (Game.data.rewardEconomy || {}).extraItems || {};
  const tierOf = (d) => d.lootTier || d.tier || 1;
  const pool = (t) => defs.filter(d =>
    (d.origin === 'alien' || (extra[tierOf(d)] || []).includes(d.id)) &&
    tierOf(d) <= t && !d.kcalEach && d.class !== 'food');
  const eligible = (d) => !!(d.weapon && tierOf(d) > 1);
  const p1 = pool(1), p2 = pool(2), p3 = pool(3);
  check('census: tier1 gift pool has 0 old-gate-eligible items',
    p1.length >= 4 && p1.filter(eligible).length === 0,
    p1.map(d => d.id).join(','));
  check('census: tier2/3 pools carry eligible weapons (rare, not dead)',
    p2.filter(eligible).length >= 2 && p3.filter(eligible).length >= 3,
    't2=' + p2.filter(eligible).map(d => d.id) + ' t3=' + p3.filter(eligible).map(d => d.id));
  check('census: broadcastRewardTier thresholds live',
    typeof Game.broadcastRewardTier === 'function');
}

async function oneSeed(seed) {
  console.log('\n== seed ' + seed + ' ==');
  const { Game } = await H.loadGame({ seed: seed, mode: 'competent', fullTelemetry: false });
  await H.setupGame(Game);
  if (seed === 7) census(Game);
  const lines = captureSay(Game);
  const lastGrant = () => grantLines(lines).slice(-1)[0] || '';
  let roster, n;

  // BROADCAST curio to villager (the corpus case: wrong bandage).
  roster = stage(Game, 60);
  const fan = roster[0];
  Game.getPerson(fan).personality = { temperament: 'warm' };
  const fp = Game.getPerson(fan); fp.items = fp.items || [];
  n = grantLines(lines).length;
  const granted = Game.alienLootGrant('wrong_bandage', fp,
    { voice: { speakerId: fan, source: 'broadcast' } });
  console.log('  broadcast curio line: ' + lastGrant());
  check('broadcast curio: grant landed + recipient speaks, item named, no tier',
    !!granted && fp.items.some(e => (e.itemId || e.id) === 'wrong_bandage') &&
    grantLines(lines).length === n + 1 &&
    lastGrant().startsWith(Game.firstRef(fan) + ':') &&
    /(The System|A viewer) sent me the Wrong bandage/.test(lastGrant()) && !/\btier\b/i.test(lastGrant()));

  // BROADCAST tier1 weapon (shard spear) + tier2 non-weapon (medfoam).
  roster = stage(Game, 61);
  n = grantLines(lines).length;
  check('broadcast tier1 weapon voices',
    Game._gearVoice('grant', { itemId: 'shard_spear', speakerId: roster[0], source: 'broadcast' }) === true &&
    grantLines(lines).length === n + 1 && /(The System|A viewer) sent me the Shard spear/.test(lastGrant()));
  roster = stage(Game, 62);
  n = grantLines(lines).length;
  check('broadcast tier2 non-weapon voices (medfoam corpus case)',
    Game._gearVoice('grant', { itemId: 'medfoam_canister', speakerId: roster[0], source: 'broadcast' }) === true &&
    grantLines(lines).length === n + 1 && /(The System|A viewer) sent me the Medfoam canister/.test(lastGrant()));

  // BROADCAST scholar prize via apGrantItem.
  roster = stage(Game, 63);
  n = grantLines(lines).length;
  Game.apGrantItem('audience_token', 'broadcast');
  console.log('  broadcast scholar line: ' + lastGrant());
  check('broadcast scholar: prize lands + scholar speaks',
    grantLines(lines).length === n + 1 &&
    /(The System|A viewer) sent me the Audience token/.test(lastGrant()) &&
    Game.state.scholar.inventory.some(e => e.itemId === 'audience_token'));

  // ARENA mundane weapons: grounded tails, every register.
  for (const [i, temper] of ['bold', 'cautious', 'warm'].entries()) {
    roster = stage(Game, 64 + i);
    Game.getPerson(Game.villagerId);
    const scholar = Game.getPerson(Game.villagerId);
    if (scholar) scholar.personality = { temperament: temper };
    n = grantLines(lines).length;
    const fired = Game._gearVoice('grant',
      { itemId: i === 1 ? 'stone_knife' : 'hunting_spear', speakerId: Game.villagerId, source: 'arena' });
    console.log('  arena ' + temper + ' line: ' + lastGrant());
    check('arena ' + temper + ': voices, grounded (no hum/warm/alien/glow), no tier',
      fired === true && grantLines(lines).length === n + 1 &&
      /They handed me the (Hunting spear|Stone knife)/.test(lastGrant()) &&
      !/\b(hums?|warm|alien|glows?|humming|tier)\b/i.test(lastGrant()), lastGrant());
  }

  // SCOPE PIN: contest/fan/kill eligibility unchanged.
  roster = stage(Game, 70);
  n = grantLines(lines).length;
  check('scope: contest tier1 weapon still silent',
    Game._gearVoice('grant', { itemId: 'shard_spear', speakerId: roster[0], source: 'contest' }) === false);
  check('scope: fan non-weapon still silent',
    Game._gearVoice('grant', { itemId: 'medfoam_canister', speakerId: roster[0], source: 'fan' }) === false);
  check('scope: kill curio still silent',
    Game._gearVoice('grant', { itemId: 'wrong_bandage', speakerId: roster[0], source: 'kill' }) === false);
  check('scope: unknown def broadcast silent',
    Game._gearVoice('grant', { itemId: 'no_such_item_xyz', speakerId: roster[0], source: 'broadcast' }) === false);
  check('scope: bad source silent, no lines from silent legs',
    Game._gearVoice('grant', { itemId: 'wrong_bandage', speakerId: roster[0], source: 'bogus' }) === false &&
    grantLines(lines).length === n);
  // Old-gate-eligible broadcast still voices (widening is a superset).
  check('superset: broadcast tier>1 weapon still voices',
    Game._gearVoice('grant', { itemId: 'hardlight_knife', speakerId: roster[0], source: 'broadcast' }) === true);

  // OPT-OUT: BROADCASTGRANT=0 exact old gate, no store writes.
  roster = stage(Game, 71);
  process.env.BROADCASTGRANT = '0';
  n = grantLines(lines).length;
  const curioOff = Game._gearVoice('grant', { itemId: 'wrong_bandage', speakerId: roster[0], source: 'broadcast' });
  const arenaOff = Game._gearVoice('grant', { itemId: 'hunting_spear', speakerId: Game.villagerId, source: 'arena' });
  check('opt-out: widened lines silent, no voice store written',
    curioOff === false && arenaOff === false && grantLines(lines).length === n &&
    Game.state._gearVoice === undefined && Game.state._gearVoiceShapes === undefined);
  check('opt-out: old-gate broadcast weapon still voices (exact old gate)',
    Game._gearVoice('grant', { itemId: 'hardlight_knife', speakerId: roster[0], source: 'broadcast' }) === true);
  delete process.env.BROADCASTGRANT;

  // Family gates silence widened lines too.
  roster = stage(Game, 72);
  process.env.GRANTVOICE = '0';
  check('GRANTVOICE=0 silences widened broadcast',
    Game._gearVoice('grant', { itemId: 'wrong_bandage', speakerId: roster[0], source: 'broadcast' }) === false);
  delete process.env.GRANTVOICE;
  process.env.GEARVOICE = '0';
  check('GEARVOICE=0 silences widened arena',
    Game._gearVoice('grant', { itemId: 'hunting_spear', speakerId: Game.villagerId, source: 'arena' }) === false);
  delete process.env.GEARVOICE;

  // CADENCE: widened lines share the 2/day grant cap.
  roster = stage(Game, 73);
  n = grantLines(lines).length;
  const fires = [
    Game._gearVoice('grant', { itemId: 'wrong_bandage', speakerId: roster[0], source: 'broadcast' }),
    Game._gearVoice('grant', { itemId: 'hunting_spear', speakerId: Game.villagerId, source: 'arena' }),
    Game._gearVoice('grant', { itemId: 'audience_token', speakerId: roster[0], source: 'broadcast' }),
  ];
  check('cadence: 2/day cap across widened sources (third silent)',
    fires[0] === true && fires[1] === true && fires[2] === false &&
    grantLines(lines).length === n + 2, JSON.stringify(fires));
  Game.state.scholar.day = 74;
  check('cadence: next day fires again',
    Game._gearVoice('grant', { itemId: 'audience_token', speakerId: roster[0], source: 'broadcast' }) === true);

  // ROTATION: same speaker broadcast curio 8 days, no identical repeat.
  roster = stage(Game, 80);
  Game.getPerson(roster[0]).personality = { temperament: 'warm' };
  const gl = [];
  for (let i = 0; i < 8; i++) {
    Game.state.scholar.day = 80 + i;
    if (Game._gearVoice('grant', { itemId: 'wrong_bandage', speakerId: roster[0], source: 'broadcast' }))
      gl.push(lastGrant());
  }
  check('rotation: 8 firings, no consecutive identical line',
    gl.length === 8 && gl.every((l, i) => i === 0 || l !== gl[i - 1]), gl.join(' | '));
}

async function rngNeutrality(seed) {
  const a = await H.loadGame({ seed: seed, mode: 'competent', fullTelemetry: false });
  await H.setupGame(a.Game);
  const rosterA = stage(a.Game, 60);
  process.env.BROADCASTGRANT = '0';
  a.Game._gearVoice('grant', { itemId: 'wrong_bandage', speakerId: rosterA[0], source: 'broadcast' });
  delete process.env.BROADCASTGRANT;
  const drawsA = [Math.random(), Math.random(), Math.random(), Math.random()];
  const b = await H.loadGame({ seed: seed, mode: 'competent', fullTelemetry: false });
  await H.setupGame(b.Game);
  const rosterB = stage(b.Game, 60);
  captureSay(b.Game);
  const firedB = b.Game._gearVoice('grant',
    { itemId: 'wrong_bandage', speakerId: rosterB[0], source: 'broadcast' });
  const drawsB = [Math.random(), Math.random(), Math.random(), Math.random()];
  check('RNG: widened voice fires in neutrality check', firedB === true);
  check('RNG: main-stream draws identical on vs opt-out',
    drawsA.every((x, i) => x === drawsB[i]),
    'A=' + drawsA.join(',') + ' B=' + drawsB.join(','));
}

async function main() {
  for (const seed of [7, 42]) await oneSeed(seed);
  await rngNeutrality(7);
  console.log('\nbroadcastgrant-b: ' + pass + ' passed, ' + fail + ' failed' +
    (fail ? ' — ' + failures.join('; ') : ''));
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error('TEST FAIL', e); process.exit(1); });
