#!/usr/bin/env node
// test-reach-wavebeat-20261010.js — Worker B parity sweep (2026-10-10).
// REWRITTEN 2026-10-12 (longsim wave lever r5): the original asserted the
// 2026-10-10 engagement lanes (recordDeedFight unlocking waves) — Steve
// REVERSED those the same day (engagements feed the endgame deed gate only,
// never wave unlocks; see docs/MONSTER-WAVES.md), and its kill-path rig fed
// 8 kills of ONE type against perTypeCap=2 (2 points, never the 4 needed).
// Both staleness classes verified on pristine HEAD (1 pass / 7 fail).
// REWRITTEN 2026-12-23 for the exam calendar (1ade0a9617): waves air by
// date. PROOF now: (1) neither the deed feed nor kills move the clock;
// (2) the date opens the wave and the beat fires exactly once;
// (3) adoption stays silent; (4) no villager drop-beat for wave 2.
'use strict';
const assert = require('assert');
const { loadGame, setupGame } = require('./sim-harness');

// THE EXAM CALENDAR (1ade0a9617; Steve 2026-12-18, "Calendar, early call":
// "Waves come by date on the 30-day seasons the ladder already uses. Kills
// pay in XP, codex, standing and loot."). The beat now lands when a wave's
// date comes, never from kills; each path below keeps its old question
// against the new clock.
async function fresh(seed) {
  const { Game } = await loadGame({ seed, mode: 'reach' });
  await setupGame(Game);
  Game.state.scholar.day = Game.waveCalendarDay(3) - 1; // the last day of wave 2
  return Game;
}

// Cap-aware rig: 2 types x 4 kills = 4 points (perTypeCap=2): a full wave-2 bar.
function killToWave3(Game) {
  for (let i = 0; i < 4; i++) Game.recordWaveKill('voice_mimic_radio');
  for (let i = 0; i < 4; i++) Game.recordWaveKill('review_drone');
}
const watch = (Game) => { const beats = []; const orig = Game.waveUnlockBeat; Game.waveUnlockBeat = function (w) { beats.push(w); return orig.apply(this, arguments); }; return beats; };

(async () => {
  let pass = 0, fail = 0;
  const t = (name, fn) => { try { fn(); pass++; console.log('ok -', name); } catch (e) { fail++; console.log('FAIL -', name, '::', e.message); } };

  // PATH 1 (reversal, and the calendar): neither the deed feed nor kills
  // move the clock — the day before wave 3's date it is wave 2.
  {
    const Game = await fresh(101);
    const beats = watch(Game);
    assert.strictEqual(Game.unlockedWave(), 2, 'pre: wave 2 on the last day before wave 3');
    Game.checkWaveUnlockBeat(); // first sight adopts wave 2
    Game.recordDeedFight('voice_mimic_radio');
    Game.recordDeedFight('review_drone');
    Game.recordDeedFight('warranty_caller');
    Game.recordDeedFight('understudy');
    t('reversal: deed feed does not open wave 3', () => assert.strictEqual(Game.unlockedWave(), 2));
    killToWave3(Game);
    t('calendar: a full wave-2 bar does not open wave 3 before its date', () => assert.strictEqual(Game.unlockedWave(), 2));
    Game.checkWaveUnlockBeat();
    t('no beat from deeds or kills', () => assert.deepStrictEqual(beats, []));
  }

  // PATH 2: wave 3's date comes -> the beat fires.
  {
    const Game = await fresh(102);
    const beats = watch(Game);
    Game.checkWaveUnlockBeat(); // adopts wave 2
    Game.state.scholar.day = Game.waveCalendarDay(3);
    Game.checkWaveUnlockBeat();
    t('date path: wave 3 opens on its date', () => assert.strictEqual(Game.unlockedWave(), 3));
    t('date path: wave-3 beat fired', () => assert.deepStrictEqual(beats, [3]));
  }

  // IDEMPOTENCY: further feeds and checks don't re-fire.
  {
    const Game = await fresh(103);
    let beats = 0;
    const orig = Game.waveUnlockBeat;
    Game.waveUnlockBeat = function (w) { beats++; return orig.apply(this, arguments); };
    Game.checkWaveUnlockBeat();
    Game.state.scholar.day = Game.waveCalendarDay(3);
    Game.checkWaveUnlockBeat();
    killToWave3(Game);
    Game.recordWaveKill('voice_mimic_radio');
    Game.recordWaveKill('warranty_caller');
    Game.checkWaveUnlockBeat();
    t('idempotent: one beat for wave 3', () => assert.strictEqual(beats, 1));
  }

  // ADOPT: in-flight wave-2 games don't get a spurious wave-2 announcement
  // or villager drop-beat; the wave-3 beat still lands after.
  {
    const Game = await fresh(104);
    Game.state.scholar.day = Game.waveCalendarDay(2); // wave 2's date
    assert.strictEqual(Game.unlockedWave(), 2, 'pre: wave 2 on its date');
    const said = [];
    const origSay = Game.say;
    Game.say = function (...a) { said.push(a.join(' ')); return origSay.apply(this, arguments); };
    const beats = watch(Game);
    Game.checkWaveUnlockBeat(); // first sight: adopts wave 2 silently
    t('adopt: no spurious wave-2 beat', () => assert.deepStrictEqual(beats, []));
    t('adopt: no villager drop-beat for wave 2', () =>
      assert.strictEqual(said.filter(s => /at the fire/.test(s)).length, 0));
    Game.say = origSay;
    Game.state.scholar.day = Game.waveCalendarDay(3);
    Game.checkWaveUnlockBeat();
    t('adopt: wave-3 beat fires after adoption', () => assert.deepStrictEqual(beats, [3]));
  }

  console.log(`\n${pass} pass, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
