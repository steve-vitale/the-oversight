#!/usr/bin/env node
// test-prizeorder-b.js — proof for prize voice ordering +
// sender-grounded broadcast opener (arm sim-prizeorder-b, Loop B
// fleshout-loop-b-20261205T2030Z).
// Prereg: evidence/2026-12-05/sim-prizeorder-b-prereg.md bars A-F.
//
// THE BLANK (sim-scholarprize-b finding): recipient voice fired
// BEFORE the prize announcement (voice inside the grant helpers,
// announcement after at call sites) and opener "They sent me"
// matched neither announcement sender (System scholar / viewer
// villager). Census scoped the same ordering defect into contest
// prize + arena note; fan already announcement-first, kill has
// no announcement — both pinned here unchanged.
// THE BUILD: announcement before grant on scholar/villager/
// contest paths, arena voice deferred past do.note, broadcast
// opener sender-grounded; PRIZEORDER=0 exact old order+opener.
// Staging: encounter-gear party (hatchet + hide armor villagers,
// geared scholar, day 60+, System arrived), real show/contest
// engines driven; roll/gift selection stubbed only where noted.
// Usage: node scripts/test-prizeorder-b.js
'use strict';
const fs = require('fs');
const path = require('path');
const H = require('./sim-harness');
const { GRANT_RE, ANNOUNCE_RE } = require('./prizeorder-field-driver-b');
const { judge } = require('./analyze-prizeorder-b');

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
  const origSys = Game.sysSay;
  Game.sysSay = function () {
    try {
      const arg = arguments.length ? arguments[0] : null;
      if (typeof arg === 'string') lines.push(String(arg));
    } catch (e) {}
    return origSys.apply(this, arguments);
  };
  return lines;
}
const grantLines = (lines) => lines.filter(l => GRANT_RE.test(l));
const idxOf = (lines, re, from) => lines.findIndex((l, i) => i >= (from || 0) && re.test(l));

function stage(Game, day) {
  const st = Game.state;
  st.scholar.day = day;
  st.systemArrived = true;
  st._gearVoice = undefined;
  st._gearVoiceSpeakers = undefined;
  st._gearVoiceShapes = undefined;
  st.activeContest = null;
  st.pendingContest = null;
  if (!Game.__pobRoster) Game.__pobRoster = (st.village.roster || []).slice();
  st.village.roster = Game.__pobRoster.slice();
  st.village.away = {};
  const roster = st.village.roster.filter(id => id !== Game.villagerId);
  st.scholar.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
    ranged: { itemId: 'searcaster', name: 'Searcaster' }, torso: { itemId: 'hide_armor' } };
  st.scholar.inventory = [];
  st.scholar.health = 90;
  st.scholar.kcal = 3000;
  st.scholar.trauma = 10;
  st.scholar.exiled = false;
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
  delete process.env.PRIZEORDER;
  return roster;
}
function withRandom(v, fn) {
  const orig = Math.random;
  Math.random = () => v;
  try { return fn(); } finally { Math.random = orig; }
}
function playerShow(Game, showId) {
  const show = Game.showPool().find(s => s.id === showId);
  const ac = { kind: 'show', showId: show.id, showName: show.name,
    participant: 'player', phase: 'intro', phaseIdx: 0,
    phases: Game.showPhases(show, 'player'), variant: null, wounds: 0 };
  Game.state.activeContest = ac;
  return ac;
}
function villagerShow(Game, fan) {
  Game.state.notability = Game.state.notability || {};
  Game.state.notability[fan] = Object.assign({}, Game.state.notability[fan], { showmanship: 3 });
  const ac = { kind: 'show', showId: 'why_eat', showName: 'WHY DO THEY EAT?',
    participant: fan, phase: 'intro', phaseIdx: 0, phases: [], variant: null, wounds: 0, cheer: 0.15 };
  Game.state.activeContest = ac;
  return ac;
}

function census(Game) {
  console.log('\n== census ==');
  const contests = fs.readFileSync(path.join(__dirname, '..', 'src/js/contests.js'), 'utf8');
  const gw = [...contests.matchAll(/\{ label: '[^']+', sub: '[^']+', do: \{ grantWeapon: '([a-z_]+)', note: '[^']+' \}/g)].map(m => m[1]);
  check('census: every grantWeapon choice carries a do.note, none maw/arena/dmg',
    gw.length >= 4 && gw.every(id => id === 'hunting_spear' || id === 'stone_knife') &&
    !/grantWeapon: '[a-z_]+', note: '[^']+', (mawDist|arena|dmg)/.test(contests), gw.join(','));
  check('census: scoped sites announce-first under PRIZEORDER, opt-out branches present',
    (contests.match(/PRIZEORDER/g) || []).length >= 6 &&
    /sender: 'viewer'/.test(contests) && /apGrantItem\(gift\.id, 'broadcast', 'system'\)/.test(contests));
  const vb = fs.readFileSync(path.join(__dirname, '..', 'src/js/villager-build.js'), 'utf8');
  check('census: broadcast opener sender-grounded, old opener under PRIZEORDER=0',
    /The System sent me the/.test(vb) && /A viewer sent me the/.test(vb) &&
    /They sent me the/.test(vb));
  // Analyzer judge on synthetic paired rows (ordering both legs).
  const mk = (seed, after) => {
    const ledger = [{ day: 10, speaker: 'Ana', item: 'wrong_bandage', itemName: 'Wrong bandage',
      tierWeapon: false, source: 'broadcast', sender: 'viewer', isScholar: false }];
    const voice = after ? 'Ana: "A viewer sent me the Wrong bandage. Thank you."'
      : 'Ana: "They sent me the Wrong bandage. Thank you."';
    const ann = '📺 A viewer sends Ana a gift: Wrong bandage. It belongs to them.';
    return { seed: seed, grantLines: [{ day: 10, line: voice }], grantLedger: ledger,
      orderEvents: after
        ? [{ seq: 1, day: 10, kind: 'announce', line: ann }, { seq: 2, day: 10, kind: 'voice', line: voice }]
        : [{ seq: 1, day: 10, kind: 'voice', line: voice }, { seq: 2, day: 10, kind: 'announce', line: ann }],
      tvLines: [{ day: 10, line: ann, sys: true }], takeLines: [], gearLines: [], deaths: [],
      standing: 199, peakWave: 4, maxWave: 4, scaleRank: 'regional', villageLost: false,
      gameDays: 90, won: true, endReason: 'won', pinDaily: [], sayCount: 10, sysSayCount: 5,
      instrumentErrors: [], grantSuspects: [] };
  };
  const before = [], after = [];
  for (let i = 0; i < 8; i++) { before.push(mk(1 + i, false)); after.push(mk(1 + i, true)); }
  const out = judge(before, after);
  check('census: analyzer orders synthetic pair (after 8/8, before 0/8, bars A+B)',
    out.ordering.after === '8/8' && out.ordering.before === '0/8' && out.bars.B && out.bars.A);
}

async function oneSeed(seed) {
  console.log('\n== seed ' + seed + ' ==');
  const { Game } = await H.loadGame({ seed: seed, mode: 'competent', fullTelemetry: false });
  await H.setupGame(Game);
  if (seed === 7) census(Game);
  const lines = captureSay(Game);
  let roster, mark;

  // 1. SCHOLAR show prize (tiny_door prize-flag, real engine):
  // announcement BEFORE voice, System opener.
  roster = stage(Game, 60); mark = lines.length;
  playerShow(Game, 'tiny_door');
  withRandom(0.99, () => Game.contestChoose(0));
  const aIdx = idxOf(lines, /presses something humming into your hands/, mark);
  const vIdx = idxOf(lines, /The System sent me the/, mark);
  console.log('  scholar moment: ' + lines.slice(mark).filter(l => ANNOUNCE_RE.test(l) || GRANT_RE.test(l)).join(' | '));
  check('scholar: prize lands in inventory', Game.state.scholar.inventory.length === 1);
  check('scholar: announcement before voice, System sender opener, item matches',
    aIdx >= mark && vIdx > aIdx &&
    lines[vIdx].startsWith(Game.firstRef(Game.villagerId) + ':') &&
    !/They sent me/.test(lines.slice(mark).join(' ')) && !/\btier\b/i.test(lines[vIdx]),
    lines.slice(mark).join(' | '));

  // 2. VILLAGER show gift (fans + roll pass, real _showVillagerEnd):
  // viewer announcement BEFORE voice, viewer opener.
  roster = stage(Game, 61); mark = lines.length;
  const fan = roster[0];
  const fp = Game.getPerson(fan); const items0 = (fp.items || []).length;
  const ac2 = villagerShow(Game, fan);
  withRandom(0.10, () => Game._showVillagerEnd(ac2));
  const vaIdx = idxOf(lines, /A viewer sends .* a gift:/, mark);
  const vvIdx = idxOf(lines, /A viewer sent me the/, mark);
  console.log('  villager moment: ' + lines.slice(mark).filter(l => ANNOUNCE_RE.test(l) || GRANT_RE.test(l)).join(' | '));
  check('villager: gift lands in their items', (fp.items || []).length === items0 + 1);
  check('villager: viewer announcement before voice, viewer sender opener (not System)',
    vaIdx >= mark && vvIdx > vaIdx &&
    lines[vvIdx].startsWith(Game.firstRef(fan) + ':') &&
    !/The System sent me/.test(lines.slice(mark).join(' ')),
    lines.slice(mark).join(' | '));

  // 3. CONTEST prize (_cxItemPrize, loot selection stubbed to a
  // voiced tier>1 weapon — staging only): announcement first.
  roster = stage(Game, 62); mark = lines.length;
  const origRoll = Game.rollAlienLoot;
  Game.rollAlienLoot = () => 'phase_blade';
  const won3 = Game._cxItemPrize({ variant: null }, { id: 'test_contest', risk: 'low' }, 'player');
  Game.rollAlienLoot = origRoll;
  const caIdx = idxOf(lines, /presses something humming into your hands: Phase blade/, mark);
  const cvIdx = idxOf(lines, /I won the Phase blade/, mark);
  console.log('  contest moment: ' + lines.slice(mark).filter(l => ANNOUNCE_RE.test(l) || GRANT_RE.test(l)).join(' | '));
  check('contest: prize granted + announcement before voice',
    won3 === true && caIdx >= mark && cvIdx > caIdx, lines.slice(mark).join(' | '));

  // 4. CONTEST shy vault: no loot -> shy line, NO phantom announcement.
  roster = stage(Game, 63); mark = lines.length;
  Game.rollAlienLoot = () => null;
  const won4 = Game._cxItemPrize({ variant: null }, { id: 'test_contest', risk: 'low' }, 'player');
  Game.rollAlienLoot = origRoll;
  check('contest shy: no grant, shy line, no phantom announcement/voice',
    won4 === false && idxOf(lines, /vault was feeling shy/, mark) >= mark &&
    idxOf(lines, /presses something humming/, mark) === -1 &&
    grantLines(lines.slice(mark)).length === 0, lines.slice(mark).join(' | '));

  // 5. ARENA weapon (real contestChoose, grantWeapon+note choice):
  // note announcement BEFORE deferred voice.
  roster = stage(Game, 64); mark = lines.length;
  Game.state.activeContest = { kind: 'contest', participant: 'player', phaseIdx: 0,
    phases: [
      { choices: [{ label: 'Spear', sub: 'reach', do: { grantWeapon: 'hunting_spear', note: 'You take the spear. It feels honest.' }, next: 1 }] },
      { choices: [{ label: 'On', do: {}, next: 2 }] },
    ], variant: null, wounds: 0 };
  Game.contestChoose(0);
  const aaIdx = idxOf(lines, /You take the spear/, mark);
  const avIdx = idxOf(lines, /They handed me the Hunting spear/, mark);
  console.log('  arena moment: ' + lines.slice(mark).filter(l => ANNOUNCE_RE.test(l) || GRANT_RE.test(l)).join(' | '));
  check('arena: weapon equipped + note before voice',
    Object.values(Game.state.scholar.equipped || {}).some(e => e && e.itemId === 'hunting_spear') &&
    aaIdx >= mark && avIdx > aaIdx, lines.slice(mark).join(' | '));

  // 6. FAN care package pin (gift selection stubbed to voiced
  // weapon): "Inside:" announcement already before voice, unchanged.
  roster = stage(Game, 65); mark = lines.length;
  const ap = Game.apState();
  ap.fanClubs = { fight: 0, survival: 0, social: 0, showbiz: 30 };
  ap.lastPackageDay = -999;
  const origGift = Game.apWackyGift;
  Game.apWackyGift = () => (Game.data.items || []).find(d => d.id === 'phase_blade');
  const pkg = Game.apCarePackage();
  Game.apWackyGift = origGift;
  const faIdx = idxOf(lines, /^Inside: Phase blade/, mark);
  const fvIdx = idxOf(lines, /The package held the Phase blade/, mark);
  check('fan pin: package lands, Inside announcement before voice (already ordered)',
    pkg === true && faIdx >= mark && fvIdx > faIdx, lines.slice(mark).join(' | '));

  // 7. KILL loot pin (drop stubbed): voice fires, no announcement
  // line exists at the grant site to invert.
  roster = stage(Game, 66); mark = lines.length;
  const killer = roster[0];
  Game.rollAlienLoot = () => 'phase_sling';
  const dropId = Game.villagerKillLoot(killer, { id: 'test_monster', wave: 2 });
  Game.rollAlienLoot = origRoll;
  check('kill pin: drop + voice, no scoped announcement emitted',
    dropId === 'phase_sling' && idxOf(lines, /off the body\./, mark) >= mark &&
    lines.slice(mark).filter(l => ANNOUNCE_RE.test(l)).length === 0,
    lines.slice(mark).join(' | '));

  // 8. OPT-OUT scholar: PRIZEORDER=0 exact old (voice BEFORE
  // announcement, "They sent me" opener).
  roster = stage(Game, 67); mark = lines.length;
  process.env.PRIZEORDER = '0';
  playerShow(Game, 'tiny_door');
  withRandom(0.99, () => Game.contestChoose(0));
  delete process.env.PRIZEORDER;
  const oaIdx = idxOf(lines, /presses something humming into your hands/, mark);
  const ovIdx = idxOf(lines, /They sent me the/, mark);
  check('opt-out scholar: exact old order + old opener, prize still lands',
    Game.state.scholar.inventory.length === 1 && ovIdx >= mark && oaIdx > ovIdx &&
    idxOf(lines, /(The System|A viewer) sent me/, mark) === -1,
    lines.slice(mark).join(' | '));

  // 9. OPT-OUT villager + contest + arena: exact old order each.
  roster = stage(Game, 68); mark = lines.length;
  process.env.PRIZEORDER = '0';
  const fan9 = roster[0];
  const ac9 = villagerShow(Game, fan9);
  withRandom(0.10, () => Game._showVillagerEnd(ac9));
  delete process.env.PRIZEORDER;
  check('opt-out villager: voice before viewer announcement, old opener',
    idxOf(lines, /They sent me the/, mark) >= mark &&
    idxOf(lines, /A viewer sends .* a gift:/, mark) > idxOf(lines, /They sent me the/, mark),
    lines.slice(mark).join(' | '));

  roster = stage(Game, 69); mark = lines.length;
  process.env.PRIZEORDER = '0';
  Game.rollAlienLoot = () => 'phase_blade';
  Game._cxItemPrize({ variant: null }, { id: 'test_contest', risk: 'low' }, 'player');
  Game.rollAlienLoot = origRoll;
  delete process.env.PRIZEORDER;
  check('opt-out contest: voice before announcement (exact old)',
    idxOf(lines, /I won the Phase blade/, mark) >= mark &&
    idxOf(lines, /presses something humming/, mark) > idxOf(lines, /I won the Phase blade/, mark),
    lines.slice(mark).join(' | '));

  roster = stage(Game, 70); mark = lines.length;
  process.env.PRIZEORDER = '0';
  Game.state.activeContest = { kind: 'contest', participant: 'player', phaseIdx: 0,
    phases: [
      { choices: [{ label: 'Spear', sub: 'reach', do: { grantWeapon: 'hunting_spear', note: 'You take the spear. It feels honest.' }, next: 1 }] },
      { choices: [{ label: 'On', do: {}, next: 2 }] },
    ], variant: null, wounds: 0 };
  Game.contestChoose(0);
  delete process.env.PRIZEORDER;
  check('opt-out arena: voice before note (exact old)',
    idxOf(lines, /They handed me the Hunting spear/, mark) >= mark &&
    idxOf(lines, /You take the spear/, mark) > idxOf(lines, /They handed me the Hunting spear/, mark),
    lines.slice(mark).join(' | '));

  // 10. Opener sender defaults: direct broadcast voice without
  // sender = System (scholar-like); sender viewer = viewer.
  roster = stage(Game, 71); mark = lines.length;
  Game._gearVoice('grant', { itemId: 'wrong_bandage', speakerId: Game.villagerId, source: 'broadcast', sender: 'system' });
  Game.state.scholar.day = 72;
  Game._gearVoice('grant', { itemId: 'wrong_bandage', speakerId: roster[0], source: 'broadcast', sender: 'viewer' });
  check('opener: sender system/viewer shapes exact, item named, no tier',
    idxOf(lines, /The System sent me the Wrong bandage/, mark) >= mark &&
    idxOf(lines, /A viewer sent me the Wrong bandage/, mark) > idxOf(lines, /The System sent me the Wrong bandage/, mark) &&
    !/\btier\b/i.test(lines.slice(mark).join(' ')), lines.slice(mark).join(' | '));
}

async function rngNeutrality(seed) {
  // Same staged scholar prize, PRIZEORDER on vs off: main-stream
  // draws after the moment identical (announcement move + opener
  // add/reorder no RNG).
  const run = async (off) => {
    const { Game } = await H.loadGame({ seed: seed, mode: 'competent', fullTelemetry: false });
    await H.setupGame(Game);
    stage(Game, 60);
    captureSay(Game);
    if (off) process.env.PRIZEORDER = '0'; else delete process.env.PRIZEORDER;
    playerShow(Game, 'tiny_door');
    withRandom(0.99, () => Game.contestChoose(0));
    delete process.env.PRIZEORDER;
    return [Math.random(), Math.random(), Math.random(), Math.random()];
  };
  const drawsOn = await run(false);
  const drawsOff = await run(true);
  check('RNG: main-stream draws identical PRIZEORDER on vs off',
    drawsOn.every((x, i) => x === drawsOff[i]),
    'on=' + drawsOn.join(',') + ' off=' + drawsOff.join(','));
}

async function main() {
  for (const seed of [7, 42]) await oneSeed(seed);
  await rngNeutrality(7);
  console.log('\nprizeorder-b: ' + pass + ' passed, ' + fail + ' failed' +
    (fail ? ' — ' + failures.join('; ') : ''));
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error('TEST FAIL', e); process.exit(1); });
