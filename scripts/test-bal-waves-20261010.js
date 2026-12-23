#!/usr/bin/env node
// test-bal-waves-20261010.js — proof test for the bal-waves rework.
// 1. The exam calendar (1ade0a9617, Steve 2026-12-18): each wave on its
//    date; kills, engagements, rank and Standing move none. (This section
//    proved the kill lanes and the Standing gate the calendar retired.)
//    Deed bars (5/5/4/3/2) untouched.
// 2. Feast-surge rework: mastery lane (3x L3) kept; devotion lane
//    (surgeResonance >= 35 from uses/level-ups/synergies) added; channel XP
//    is focused (+6 to closest gift), not sprayed.
// BEFORE (old HEAD): engagement-lane assertions FAIL (engagement ignored),
//   devotion-lane assertions FAIL (3-mastered only), focused-XP FAIL.
// AFTER: all green.
// Usage: node scripts/test-bal-waves-20261010.js [seed]
'use strict';
const { stripReadiness, prepareReadiness } = require('./lib/standing-fixture');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame } = require(ROOT + '/scripts/sim-harness');

let pass = 0, fail = 0;
const results = [];
function check(name, cond, detail) {
  if (cond) { pass++; }
  else { fail++; results.push(`FAIL: ${name}${detail ? ' — ' + detail : ''}`); }
}

async function main() {
  const seed = parseInt(process.argv[2] || process.env.SEED || '7', 10);
  const { Game } = await loadGame({ seed, mode: 'bal-waves-test' });
  Game.debugRegion = 'na_eastern_woodlands';
  await setupGame(Game);
  const s = Game.state.scholar;

  // ---- helpers ----
  // Note: scoreLedgerKill caps 2 pts per monster type — every id credited
  // below is a distinct type, so each scores exactly 1 point.
  const W1 = ['bulldozer', 'hushwolf', 'gallowdeer', 'mirrormoth', 'belltoad'];
  const W2 = ['voice_mimic_radio', 'mirror_stag', 'review_drone', 'bright_idea', 'memory_projector'];
  const W3 = ['redactor', 'gavel', 'spool', 'chorus_line'];
  const W4 = ['congregation', 'strike', 'influencer'];
  const setDay = (d) => { s.day = d; };
  // setLedger({wave: [monsterIds]}): reset the ledger, credit via the REAL
  // scorer (per-type caps enforced honestly, not hand-set points).
  const setLedger = (pts) => {
    delete Game.state._standingPeakWave; // independent scripted gate case
    Game.state.waveLedger = null;
    Game.ledgerState();
    for (const w of Object.keys(pts)) {
      for (const id of pts[w]) Game.scoreLedgerKill(id);
    }
  };
  const setFaced = (ids) => {
    // reset the deed feed, then feed real recordDeedFight calls
    try { Game.progState().deeds = {}; } catch (e) {}
    for (const id of ids) Game.recordDeedFight(id);
  };
  const realScaleRank = Game.scaleRank;
  const setRank = (r) => { Game.scaleRank = () => r; };
  // ============ 1. THE EXAM CALENDAR (1ade0a9617; Steve 2026-12-18,
  // "Calendar, early call": "Waves come by date on the 30-day seasons the
  // ladder already uses. Kills pay in XP, codex, standing and loot."). The
  // ledger lanes, day floors and the Standing gate on waves 4-5 this section
  // proved are retired. Every case the old gate locked or opened is kept,
  // and each must now sit exactly on its calendar date: kills, engagements,
  // scale rank and Standing move no wave, either way.
  const due = (w) => Game.waveCalendarDay(w);
  const onDate = (name, day, want) => {
    Game.state.waveCalendar = { arrived: {}, called: {}, calls: [], callSaid: {} };
    Game.state._waveAnnounced = null;
    check(name, Game.unlockedWave() === want && Game.calendarWave(day) === want, 'uw=' + Game.unlockedWave() + ' want ' + want);
  };
  const lastBefore = (w) => due(w) - 1;
  // wave 2's date
  setDay(lastBefore(2)); setLedger({ 1: W1 }); setFaced([]);
  onDate('w1 ledger full, the day before wave 2\'s date: wave 1', s.day, 1);
  setDay(due(2)); setLedger({}); setFaced([]);
  onDate('wave 2\'s date, no kills: wave 2', s.day, 2);
  setDay(due(2)); setLedger({}); setFaced(['bulldozer', 'hushwolf', 'gallowdeer', 'mirrormoth']);
  onDate('engagements move no date (4 faced, 0 kills, wave 2\'s date): wave 2', s.day, 2);
  setDay(7); setLedger({ 1: W1 }); setFaced([]);
  onDate('day 7, ledger full: wave 1', s.day, 1);
  setDay(due(2)); setLedger({ 1: W1.slice(0, 4) }); setFaced([]);
  onDate('4 w1 points on wave 2\'s date: wave 2 (the bar gates no wave)', s.day, 2);
  // wave 3's date
  setDay(lastBefore(3)); setLedger({ 2: W2 }); setFaced([]);
  onDate('w2 ledger full, the day before wave 3\'s date: wave 2', s.day, 2);
  setDay(due(3)); setLedger({}); setFaced(W2);
  onDate('wave 3\'s date, 5 faced and 0 kills: wave 3', s.day, 3);
  setDay(due(3)); setLedger({ 2: W2.slice(0, 3) }); setFaced([]);
  onDate('3 w2 points on wave 3\'s date: wave 3', s.day, 3);
  // wave 4's date: Standing gates nothing
  setDay(lastBefore(4)); setLedger({ 2: W2, 3: W3 }); setFaced([]); setRank('regional');
  prepareReadiness(Game, 5);
  check('prepared live village meets wave-5 capability bars', prepareReadiness(Game, 5).ready);
  onDate('standing 100 and ready, the day before wave 4\'s date: wave 3', s.day, 3);
  setDay(due(4)); setLedger({}); setFaced([]); setRank('village');
  stripReadiness(Game);
  onDate('wave 4\'s date, standing 0, unready, village rank: wave 4', s.day, 4);
  setDay(due(4)); setLedger({}); setFaced(['redactor', 'gavel', 'spool']); setRank('regional');
  onDate('wave 4\'s date, engagements only: wave 4', s.day, 4);
  // wave 5's date
  setDay(lastBefore(5)); setLedger({ 2: W2, 3: W3.concat(W3) }); setFaced(['congregation']); setRank('national');
  prepareReadiness(Game, 5);
  onDate('200 standing, wave 4 faced and ready, the day before wave 5\'s date: wave 4', s.day, 4);
  setDay(due(5)); setLedger({}); setFaced([]); setRank('village');
  stripReadiness(Game);
  onDate('wave 5\'s date, standing 0 and wave 4 never faced: wave 5', s.day, 5);
  setDay(due(5)); setLedger({}); setFaced(['congregation', 'strike']); setRank('national');
  onDate('wave 5\'s date, engagements only: wave 5', s.day, 5);
  setRank('village');
  if (realScaleRank) Game.scaleRank = realScaleRank;

  // waveEngaged helper still reads the deed feed honestly (engine-unused for
  // unlocks since the ledger; the ENDGAME deed gate is its remaining reader)
  const wEng = (w) => (typeof Game.waveEngaged === 'function') ? Game.waveEngaged(w) : -1;
  setFaced(['bulldozer', 'hushwolf', 'voice_mimic_radio']);
  check('waveEngaged(1)==2', wEng(1) === 2, 'got ' + wEng(1));
  check('waveEngaged(2)==1', wEng(2) === 1, 'got ' + wEng(2));
  check('waveEngaged(3)==0', wEng(3) === 0, 'got ' + wEng(3));
  // duplicate feeds don't double-count (distinct)
  Game.recordDeedFight('bulldozer');
  check('waveEngaged distinct (dup feed)', wEng(1) === 2, 'got ' + wEng(1));

  // ============ 2. FEAST SURGE REWORK ============
  // build a keepsake-holding scholar with sentiment taught
  const pg = Game.progState();
  pg.sentimentTaught = true;
  s.trauma = 0;
  // ensure a keepsake in inventory
  let kidx = (s.inventory || []).findIndex(it => it && (it.sentimental || (Game.itemDef(it) || {}).class === 'sentimental'));
  if (kidx < 0) {
    s.inventory = s.inventory || [];
    s.inventory.push({ itemId: 'wedding_ring', id: 'wedding_ring', name: 'wedding ring', sentimental: true, chosen: false });
    kidx = s.inventory.length - 1;
  }
  const chanOK = () => (Game.channelReadyKeepsakes ? Game.channelReadyKeepsakes().length : 1) > 0;

  // mastery lane (kept): 3 abilities at L3
  s.abilities = [
    { id: 'ab1', name: 'Ab One', level: 3, xp: 0 },
    { id: 'ab2', name: 'Ab Two', level: 3, xp: 0 },
    { id: 'ab3', name: 'Ab Three', level: 3, xp: 0 },
  ];
  s.backgroundAbilities = [];
  s.prog.feastSurge = false; pg.surgeResonance = 0;
  // reset chanDay so the channel fires
  pg.chanDay = {};
  let msg = Game.channelSentiment(kidx);
  check('mastery lane arms (3x L3)', !!s.prog.feastSurge, 'msg=' + msg);

  // devotion lane (NEW): 0 mastered, resonance >= 35
  s.abilities = [{ id: 'ab1', name: 'Ab One', level: 1, xp: 0 }];
  s.prog.feastSurge = false; pg.surgeResonance = 55; pg.chanDay = {};
  msg = Game.channelSentiment(kidx);
  check('devotion lane arms (resonance 55, 0 mastered)', !!s.prog.feastSurge, 'msg=' + msg);
  check('devotion message is honest (lived-in, not mastered)', /lived-in/.test(msg), 'msg=' + msg);

  // below threshold: focused practice, no arm
  s.abilities = [
    { id: 'ab1', name: 'Ab One', level: 1, xp: 9 },   // needs 1 to L2
    { id: 'ab2', name: 'Ab Two', level: 1, xp: 0 },   // needs 10
  ];
  s.prog.feastSurge = false; pg.surgeResonance = 10; pg.chanDay = {};
  const xpBefore = s.abilities[0].xp;
  msg = Game.channelSentiment(kidx);
  check('below threshold does NOT arm', !s.prog.feastSurge, 'msg=' + msg);
  check('focused XP goes to closest-to-complete (ab1)', s.abilities[0].xp > xpBefore || s.abilities[0].level > 1,
    'ab1 xp=' + s.abilities[0].xp + ' lvl=' + s.abilities[0].level);
  check('focused XP does NOT spray to ab2', s.abilities[1].xp === 0, 'ab2 xp=' + s.abilities[1].xp);
  check('practice message names the gift', /Ab One/.test(msg), 'msg=' + msg);

  // resonance accounting: +1 per use, +5 per level-up
  s.abilities = [{ id: 'abX', name: 'Ab X', level: 1, xp: 0 }];
  pg.surgeResonance = 0;
  Game.gainAbilityXP('abX', 1);
  check('gainAbilityXP +1 resonance per call', pg.surgeResonance === 1, 'got ' + pg.surgeResonance);
  // 9 more to hit 10 -> level up (+5 bonus)
  for (let i = 0; i < 9; i++) Game.gainAbilityXP('abX', 1);
  check('level-up adds +5 resonance', pg.surgeResonance === 15, 'got ' + pg.surgeResonance);
  check('ability leveled to 2', s.abilities[0].level === 2, 'lvl=' + s.abilities[0].level);

  // channelLabel honesty
  pg.surgeResonance = 60; s.trauma = 0;
  s.abilities = [{ id: 'ab1', name: 'Ab One', level: 1, xp: 0 }];
  check('channelLabel offers surge on devotion lane', /surge the feast/.test(Game.channelLabel()), Game.channelLabel());
  pg.surgeResonance = 0;
  check('channelLabel offers training below threshold', /train gifts/.test(Game.channelLabel()), Game.channelLabel());

  console.log(`\nbal-waves proof: ${pass} passed, ${fail} failed`);
  for (const r of results) console.log(r);
  process.exit(fail ? 1 : 0);
}

main().catch(e => { console.error('HARNESS ERROR: ' + (e && e.stack || e)); process.exit(2); });
