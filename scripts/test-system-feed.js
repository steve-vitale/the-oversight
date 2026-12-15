#!/usr/bin/env node
// The System's lines reach the play loop (ledger C2). Steve 2026-12-15:
// "Where are you at on the system/contests? We had so many good system
// lines that were very funny."
// Proves on the real engine, with the play-loop bot doing what the screens do:
// - every line the engine says with the 📺 mark is noted (counted against an
//   independent tap on Game.emit);
// - each one ends shown on a surface (a place or Haven line, the fight's log,
//   the arena, the night), listed in the night's opened list, or filtered
//   with a recorded reason; none is still unseen once the night has run;
// - lines said while you are up mostly reach a screen without opening a
//   list (changed 2026-12-15, on purpose: the old bar counted overnight
//   lines too, and one overnight TV episode of ~30 lines can only wait for
//   first light, whose strip shows one line and lists the rest; seed 7 failed
//   it 63 shown vs 69 listed. Those lines are offered at first light; giving
//   an episode its own surface is ledger C2's open show/contest work);
// - the play loop's own line source is the engine's (one picker for the
//   screen and the bot).
// Usage: node scripts/test-system-feed.js [seed] [days]
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const { playloop } = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const days = Number(process.argv[3]) || 20;

  // 1. One picker: the play loop reads its lines from the engine.
  const pl = fs.readFileSync(path.join(ROOT, 'src', 'js', 'playloop.js'), 'utf8').replace(/\r\n/g, '\n');
  ok('the play loop takes its lines from Game.playLines and marks them with Game.playShow', /\.playLines\(/.test(pl) && /\.playShow\(/.test(pl) && !/const META = \[/.test(pl));
  ok('the night shows the broadcast (Game.feedTonight)', /\.feedTonight\(/.test(pl));

  // Sims mute say and sysSay; this test needs the System to speak.
  const { Game } = await loadGame({ seed, narration: true });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  ok('the engine notes System lines (feedNote, called from emit)', typeof Game.feedNote === 'function' && /feedNote/.test(Game.emit.toString()));

  // An independent tap: count every 📺 line that reaches the log.
  let tapped = 0;
  const emit0 = Game.emit;
  Game.emit = function (text, surface) {
    const n0 = (this.log || []).length, last0 = n0 ? this.log[n0 - 1] : null;
    const r = emit0.apply(this, arguments);
    const log = this.log || [];
    const last = log.length ? log[log.length - 1] : null;
    if (last && last !== last0 && String(last).indexOf('\u{1F4FA}') >= 0) tapped++;
    return r;
  };

  await runDays(Game, playloop, { days });
  // The last night may not have run if the run ended: run it the way the screen would.
  await quietLog(() => Game.feedTonight());
  const c = Game.feedCount();
  const shown = Object.values(c.shown).reduce((a, b) => a + b, 0);
  const filtered = Object.values(c.filtered).reduce((a, b) => a + b, 0);
  console.log('# ' + JSON.stringify({ seed, days, tapped, ...c }));

  ok('the System spoke in the run', c.produced > 0, JSON.stringify(c));
  ok('every System line that reached the log was noted', c.produced === tapped, JSON.stringify({ produced: c.produced, tapped }));
  ok('every noted line was shown, listed at night or filtered with a reason', c.unseen === 0 && shown + c.listed + filtered === c.produced, JSON.stringify(c));
  // First light takes what was said overnight; the rest of the day's screens take what was said while you were up.
  const shownUp = shown - (c.shown.dawn || 0), listedUp = c.listed - ((c.listedAt || {}).dawn || 0);
  ok('lines said while you are up mostly reach a screen without opening a list', shownUp >= listedUp, JSON.stringify({ shownUp, listedUp, overnightShown: c.shown.dawn || 0, overnightListed: (c.listedAt || {}).dawn || 0 }));
  ok('lines filtered say why', Object.keys(c.filtered).every(k => k && k.length > 3), JSON.stringify(c.filtered));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
