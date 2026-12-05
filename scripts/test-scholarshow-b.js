#!/usr/bin/env node
// test-scholarshow-b.js — proof for scholar broadcast
// show-prize reachability diag (arm sim-scholarshow-b, Loop B
// fleshout-b-20261205T2130Z). Prereg bars A-E. Includes a
// broken-gate control: the won+roll-pass fixture under a
// deliberately broken grant gate must stage 0 grants, proving
// the passing assertions can detect a dead gate.
// Fixtures stage an average encounter context (geared scholar +
// hatchet/hide-armor party, day 60, System arrived) and drive
// the real show phase engine (contestChoose -> _showEnd /
// _showVillagerEnd), not bare grant calls, wherever the gate
// lives in the engine. Math.random is pinned per fixture to
// force the 35% roll pass/fail deterministically.
// Usage: node scripts/test-scholarshow-b.js
'use strict';
const fs = require('fs');
const path = require('path');
const H = require('./sim-harness');
const { GRANT_RE } = require('./scholarshow-field-driver-b');
const { judge } = require('./analyze-scholarshow-b');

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
const broadcastLines = (lines) => lines.filter(l => /(They sent me the|The System sent me the|A viewer sent me the)/.test(l));

function stage(Game, day) {
  const st = Game.state;
  st.scholar.day = day;
  st.systemArrived = true;
  st._gearVoice = undefined;
  st._gearVoiceSpeakers = undefined;
  st._gearVoiceShapes = undefined;
  st.activeContest = null;
  st.pendingContest = null;
  if (!Game.__spbRoster) Game.__spbRoster = (st.village.roster || []).slice();
  st.village.roster = Game.__spbRoster.slice();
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

function census(Game) {
  console.log('\n== census ==');
  const pool = Game.showPool();
  const beats = Game.SHOW_BEATS || {};
  check('census: 30 pool shows, all authored beats',
    pool.length === 30 && pool.every(s => beats[s.id]));
  let won0 = 0, mixed0 = 0, lost0 = 0, prize0 = 0;
  for (const s of pool) {
    const c0 = beats[s.id].choices[0];
    if (c0.end === 'won') won0++; else if (c0.end === 'mixed') mixed0++; else lost0++;
    if (c0.do && c0.do.prize) prize0++;
  }
  check('census: choice-0 (harness default) won 22 / mixed 8 / lost 0, prize-flag 3',
    won0 === 22 && mixed0 === 8 && lost0 === 0 && prize0 === 3,
    `won${won0} mixed${mixed0} lost${lost0} prize${prize0}`);
  const cfg = ((Game.data.rewardEconomy || {}).broadcast) || {};
  check('census: showGiftChance 0.35, tier earned 3/6 wins or 40/70 favor',
    cfg.showGiftChance === 0.35 && JSON.stringify(cfg.winsForTier) === '[0,3,6]' &&
    JSON.stringify(cfg.favorForTier) === '[0,40,70]', JSON.stringify(cfg));
  const contests = fs.readFileSync(path.join(__dirname, '..', 'src/js/contests.js'), 'utf8');
  check('census: _showEnd gate = prize || player && !summons && won && 35%',
    /earnedGift = prize \|\| \(isPlayer && !isSummons && outcome === 'won'/.test(contests) &&
    /apGrantItem\(gift\.id, 'broadcast', 'system'\)/.test(contests));
  check('census: summons stunt carries no prize flag (care package singular)',
    Game.ratingsSummonsPhases()[0].choices.every(c => !(c.do && c.do.prize)));
  check('census: together WIN carries no prize flag, participant not player',
    Game.showTogetherPhases(pool[0])[0].choices.every(c => !(c.do && c.do.prize)));
  // Analyzer judge on synthetic rows (gate-counter reconciliation).
  const mk = (seed, instr) => ({ seed: seed,
    grantLines: [{ day: 20, line: 'Ana: "The System sent me the Wrong bandage. Thank you."' }],
    grantLedger: [{ day: 20, speaker: 'Ana', itemName: 'Wrong bandage', source: 'broadcast', sender: 'system', isScholar: true }],
    orderEvents: [
      { seq: 1, day: 20, kind: 'announce', via: 'sysSay', line: '📺 The System presses something humming into your hands: Wrong bandage.' },
      { seq: 2, day: 20, kind: 'voice', via: 'say', line: 'Ana: "The System sent me the Wrong bandage. Thank you."' }],
    tvLines: [{ day: 20, line: '📺 The System presses something humming into your hands: Wrong bandage.' }],
    deaths: [], standing: 199, peakWave: 4, maxWave: 4, scaleRank: 'regional',
    villageLost: false, gameDays: 90, won: true, endReason: 'won', sayCount: 100,
    instrumentErrors: [], sysSayCount: 10,
    gateEvents: instr ? [
      { day: 20, kind: 'fireShow', showId: 'tiny_door', who: 'player', entered: true },
      { day: 20, kind: 'showEnd', acKind: 'show', who: 'player', showId: 'tiny_door',
        outcome: 'won', prizeFlag: true, wacky: [{ giftId: 'wrong_bandage' }],
        grants: [{ item: 'wrong_bandage' }], voice: [{ fired: true }] }] : [] });
  const plain = [], instr = [];
  for (let i = 0; i < 8; i++) { plain.push(mk(1 + i, false)); instr.push(mk(1 + i, true)); }
  const out = judge(plain, instr);
  check('census: analyzer reconciles synthetic gate counters, identity holds',
    out.verdict === 'DIAG-GO-pending-E' && out.scholar.prizes === 8 && out.bars.B);
}

async function oneSeed(seed) {
  console.log('\n== seed ' + seed + ' ==');
  const { Game } = await H.loadGame({ seed: seed, mode: 'competent', fullTelemetry: false });
  await H.setupGame(Game);
  if (seed === 7) census(Game);
  const lines = captureSay(Game);
  let roster, n, inv0;

  // 1. Prize-flag WIN via real phase engine (tiny_door choice 0).
  roster = stage(Game, 60);
  n = broadcastLines(lines).length; inv0 = Game.state.scholar.inventory.length;
  const ac1 = playerShow(Game, 'tiny_door');
  const r1 = withRandom(0.99, () => Game.contestChoose(0)); // roll would fail; flag bypasses
  const announceIdx = lines.findIndex(l => /presses something humming into your hands/.test(l));
  const voiceIdx = lines.findIndex(l => /(The System|A viewer) sent me the/.test(l));
  console.log('  prize-flag moment: ' + lines.slice(Math.max(0, voiceIdx - 1), announceIdx + 1).join(' | '));
  check('prize-flag won: grant lands despite 35% roll pinned fail',
    Game.state.scholar.inventory.length === inv0 + 1 && r1 && r1.outcome === 'show_won');
  check('prize-flag won: scholar voices, item named, announcement present',
    broadcastLines(lines).length === n + 1 && announceIdx >= 0 &&
    broadcastLines(lines)[n].startsWith(Game.firstRef(Game.villagerId) + ':'));
  check('ordering (sim-prizeorder-b): announcement precedes recipient voice',
    voiceIdx >= 0 && announceIdx >= 0 && announceIdx < voiceIdx, `voice${voiceIdx} announce${announceIdx}`);
  check('sender truth: scholar opener names the System the announcement named',
    /: "The System sent me the /.test(broadcastLines(lines)[n] || ''), broadcastLines(lines)[n]);
  // Re-entry: same ac again grants nothing.
  Game._showEnd(ac1, 'won', true);
  check('idempotent: re-entrant _showEnd grants nothing twice',
    Game.state.scholar.inventory.length === inv0 + 1);

  // 2. Won, no prize flag, 35% roll pinned pass (why_eat choice 0).
  roster = stage(Game, 61);
  n = broadcastLines(lines).length; inv0 = Game.state.scholar.inventory.length;
  playerShow(Game, 'why_eat');
  withRandom(0.10, () => Game.contestChoose(0));
  check('won + roll pass: scholar prize granted + voiced',
    Game.state.scholar.inventory.length === inv0 + 1 &&
    broadcastLines(lines).length === n + 1);

  // 3. Won, no prize flag, roll pinned fail.
  roster = stage(Game, 62);
  n = broadcastLines(lines).length; inv0 = Game.state.scholar.inventory.length;
  playerShow(Game, 'why_eat');
  withRandom(0.99, () => Game.contestChoose(0));
  check('won + roll fail: no prize, no voice (gate eats it, honestly)',
    Game.state.scholar.inventory.length === inv0 &&
    broadcastLines(lines).length === n);

  // 4. Mixed, no prize flag (break_room choice 0), roll pinned pass.
  roster = stage(Game, 63);
  inv0 = Game.state.scholar.inventory.length;
  playerShow(Game, 'break_room');
  withRandom(0.10, () => Game.contestChoose(0));
  check('mixed no-flag: no prize even with roll pinned pass',
    Game.state.scholar.inventory.length === inv0);

  // 5. Mixed + prize flag (lost_found choice 0) grants.
  roster = stage(Game, 64);
  n = broadcastLines(lines).length; inv0 = Game.state.scholar.inventory.length;
  playerShow(Game, 'lost_found');
  withRandom(0.99, () => Game.contestChoose(0));
  check('mixed + prize-flag: grant lands + voiced (flag bypasses won gate)',
    Game.state.scholar.inventory.length === inv0 + 1 &&
    broadcastLines(lines).length === n + 1);

  // 6. Together WIN: no scholar prize.
  roster = stage(Game, 65);
  inv0 = Game.state.scholar.inventory.length;
  const show6 = Game.showPool()[0];
  Game.state.activeContest = { kind: 'show', showId: show6.id, showName: show6.name,
    participant: 'together', phase: 'intro', phaseIdx: 0,
    phases: Game.showTogetherPhases(show6), variant: null, wounds: 0 };
  withRandom(0.10, () => Game.contestChoose(0));
  check('together won: no scholar prize (participant gate)',
    Game.state.scholar.inventory.length === inv0);

  // 7. Summons stunt WIN: care package lane, never broadcast curio voice.
  roster = stage(Game, 66);
  n = broadcastLines(lines).length;
  Game.state.activeContest = { kind: 'summons', showId: '__summons',
    showName: 'Ratings Summons', participant: 'player', phase: 'intro',
    phaseIdx: 0, phases: Game.ratingsSummonsPhases(), variant: null, wounds: 0 };
  withRandom(0.10, () => Game.contestChoose(0));
  check('summons won: no broadcast curio voice (prize is care package)',
    broadcastLines(lines).length === n);

  // 8. Villager fans + roll pass: gift + voice + viewer announcement.
  roster = stage(Game, 67);
  const fan = roster[0];
  Game.state.notability = Game.state.notability || {};
  Game.state.notability[fan] = Object.assign({}, Game.state.notability[fan], { showmanship: 3 });
  const fp = Game.getPerson(fan); const items0 = (fp.items || []).length;
  n = broadcastLines(lines).length;
  const ac8 = { kind: 'show', showId: 'why_eat', showName: 'WHY DO THEY EAT?',
    participant: fan, phase: 'intro', phaseIdx: 0, phases: [], variant: null, wounds: 0, cheer: 0.15 };
  Game.state.activeContest = ac8;
  withRandom(0.10, () => Game._showVillagerEnd(ac8));
  check('villager fans + roll pass: gift to their items + voiced + announced',
    (fp.items || []).length === items0 + 1 &&
    broadcastLines(lines).length === n + 1 &&
    lines.some(l => /A viewer sends .* a gift:/.test(l)));

  // 9. Villager fans + roll fail: no gift.
  roster = stage(Game, 68);
  const fan9 = roster[0];
  Game.state.notability[fan9] = Object.assign({}, Game.state.notability[fan9], { showmanship: 3 });
  const fp9 = Game.getPerson(fan9); const items9 = (fp9.items || []).length;
  const ac9 = { kind: 'show', showId: 'why_eat', showName: 'WHY DO THEY EAT?',
    participant: fan9, phase: 'intro', phaseIdx: 0, phases: [], variant: null, wounds: 0, cheer: 0.15 };
  Game.state.activeContest = ac9;
  withRandom(0.99, () => Game._showVillagerEnd(ac9));
  check('villager fans + roll fail: no gift', (fp9.items || []).length === items9);

  // 10. Voice cap: third broadcast grant same day lands silent.
  roster = stage(Game, 69);
  n = broadcastLines(lines).length;
  Game.apGrantItem('audience_token', 'broadcast');
  Game.apGrantItem('spare_battery', 'broadcast');
  Game.apGrantItem('wrong_bandage', 'broadcast');
  check('cadence: 2 voiced, third grant lands but silent (cap-explained)',
    broadcastLines(lines).length === n + 2 &&
    Game.state.scholar.inventory.length === 3);

  // 11. Opt-outs: grant lands, voice silent.
  roster = stage(Game, 70);
  process.env.BROADCASTGRANT = '0';
  n = broadcastLines(lines).length;
  Game.apGrantItem('audience_token', 'broadcast');
  check('BROADCASTGRANT=0: scholar curio grant lands, old gate silences voice',
    broadcastLines(lines).length === n && Game.state.scholar.inventory.length === 1);
  delete process.env.BROADCASTGRANT;
  roster = stage(Game, 71);
  process.env.GRANTVOICE = '0';
  n = broadcastLines(lines).length;
  Game.apGrantItem('audience_token', 'broadcast');
  check('GRANTVOICE=0: scholar grant lands silent',
    broadcastLines(lines).length === n && Game.state.scholar.inventory.length === 1);
  delete process.env.GRANTVOICE;

  // 12. Reward tier earned thresholds (player wins).
  roster = stage(Game, 72);
  Game.state.notability.player = { contestWin: 0 };
  const t1 = Game.broadcastRewardTier('player');
  Game.state.notability.player = { contestWin: 3 };
  const t2 = Game.broadcastRewardTier('player');
  Game.state.notability.player = { contestWin: 6 };
  const t3 = Game.broadcastRewardTier('player');
  check('broadcastRewardTier: wins 0/3/6 -> tier 1/2/3 (favor may raise, never lower)',
    t1 >= 1 && t2 >= 2 && t3 === 3, `${t1}/${t2}/${t3}`);

  // 12b. Lost / refused, no prize flag, roll pinned pass: blocked.
  for (const outcome of ['lost', 'refused']) {
    roster = stage(Game, outcome === 'lost' ? 74 : 75);
    inv0 = Game.state.scholar.inventory.length;
    n = broadcastLines(lines).length;
    const acX = playerShow(Game, 'why_eat');
    withRandom(0.10, () => Game._showEnd(acX, outcome, false));
    check(outcome + ' no-flag: no prize even with roll pinned pass (outcome conjunct)',
      Game.state.scholar.inventory.length === inv0 &&
      broadcastLines(lines).length === n);
  }

  // 12c. Vault-shy: earned gift but pool null -> shy line said
  // aloud, no grant, no voice (never a silent pocket).
  roster = stage(Game, 76);
  inv0 = Game.state.scholar.inventory.length;
  n = broadcastLines(lines).length;
  const shy0 = lines.filter(l => /vault was feeling shy/.test(l)).length;
  const origWacky = Game.apWackyGift;
  Game.apWackyGift = () => null;
  try {
    const acShy = playerShow(Game, 'why_eat');
    withRandom(0.10, () => Game._showEnd(acShy, 'won', false));
  } finally { Game.apWackyGift = origWacky; }
  check('vault-shy: shy line announced, no grant, no recipient voice',
    lines.filter(l => /vault was feeling shy/.test(l)).length === shy0 + 1 &&
    Game.state.scholar.inventory.length === inv0 &&
    broadcastLines(lines).length === n);

  // 12d. PRIZEORDER=0: exact old order + old opener (opt-out).
  roster = stage(Game, 77);
  process.env.PRIZEORDER = '0';
  const mark0 = lines.length;
  playerShow(Game, 'tiny_door');
  withRandom(0.99, () => Game.contestChoose(0));
  delete process.env.PRIZEORDER;
  const seg = lines.slice(mark0);
  const oldVoice = seg.findIndex(l => /: "They sent me the /.test(l));
  const oldAnn = seg.findIndex(l => /presses something humming into your hands/.test(l));
  check('PRIZEORDER=0: voice before announcement, old "They sent me" opener',
    oldVoice >= 0 && oldAnn > oldVoice, seg.join(' | '));

  // 12e. BROKEN-GATE CONTROL: same won+roll-pass fixture with
  // the grant path deliberately broken (apGrantItem stubbed to
  // a no-op in this proof only) must stage 0 grants and 0 voice
  // — the assertions above would FAIL there, so they detect a
  // dead gate. Current code (fixture 2) stages 1.
  roster = stage(Game, 78);
  inv0 = Game.state.scholar.inventory.length;
  n = broadcastLines(lines).length;
  const origApGrant = Game.apGrantItem;
  Game.apGrantItem = () => null;
  try {
    playerShow(Game, 'why_eat');
    withRandom(0.10, () => Game.contestChoose(0));
  } finally { Game.apGrantItem = origApGrant; }
  check('broken-gate control: broken grant path stages 0 grants / 0 voice (proof detects dead gate)',
    Game.state.scholar.inventory.length === inv0 &&
    broadcastLines(lines).length === n);

  // 13. Gift pool: never dinner, tier-capped.
  roster = stage(Game, 73);
  let poolOk = true;
  for (let i = 0; i < 40; i++) {
    const g = Game.apWackyGift(1);
    if (!g || g.kcalEach || g.class === 'food' || (g.lootTier || g.tier || 1) > 1) poolOk = false;
  }
  check('apWackyGift(1): 40 draws, never food/kcal, tier<=1', poolOk);
}

async function main() {
  for (const seed of [7, 42]) await oneSeed(seed);
  console.log('\nscholarshow-b: ' + pass + ' passed, ' + fail + ' failed' +
    (fail ? ' — ' + failures.join('; ') : ''));
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error('TEST FAIL', e); process.exit(1); });
