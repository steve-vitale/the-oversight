#!/usr/bin/env node
// Time settlement under the play loop's Sleep (timeSettlement, knowing lane
// 2026-12-28). timeSettlement.js wraps the engine's own time calls at
// Game.init (docs/TIME-SETTLEMENT.md), so it is not a classic screen: the
// play loop's night ends in the same Game.sleep and settles through it.
// Proves, pressing the play loop's real Sleep button over the harness:
//   - a save asked for inside the dawn is 'deferred', never a durable claim;
//   - the run's durable payload is written once, after the whole dawn, and
//     holds the new day;
//   - the play loop leaves the night.
// Usage: node scripts/test-sleep-settles-playloop.js
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const blobs = new Map(), writes = [];
globalThis.localStorage = {
  get length() { return blobs.size; }, key: i => [...blobs.keys()][i] ?? null,
  getItem: k => blobs.get(k) ?? null, removeItem: k => blobs.delete(k),
  setItem(k, v) { blobs.set(k, String(v)); writes.push(k); },
};
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const PH = require(path.join(ROOT, 'scripts', 'lib', 'playloop-html.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

(async () => {
  const { Game } = await loadGame({ seed: 64141 });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  PH.render(Game);
  const PL = globalThis.Scattering.PlayLoop;
  const s = Game.state.scholar;
  s.dayTicks = Game.TIME.TICKS_PER_PART * 3 + 10; Game.dayPart = 3; // prepared: evening
  ok('scene: a durable checkpoint before the night', Game.save() === true);
  const key = Game.state.runKey, day = s.day;
  let nested = null;
  const pre = Game.progDaily;
  Game.progDaily = function () { nested = this.save(); return pre.apply(this, arguments); };
  PL.ui.night = true;
  const night = PH.render(Game);
  ok('scene: the night offers Sleep', /data-pl="sleep"/.test(night), PH.text(night).slice(0, 200));
  writes.length = 0;
  await quietLog(async () => { PH.press(Game, '[data-pl="sleep"]'); });
  Game.progDaily = pre;
  if (Game.state.scholar.day === day) console.log('# sleep said: ' + JSON.stringify(PL.ui.msg));
  ok('Sleep through the play loop passed a dawn', Game.state.scholar.day === day + 1, `day ${day} -> ${Game.state.scholar.day}`);
  ok('a save asked for inside the dawn is deferred', nested === 'deferred', String(nested));
  const runWrites = writes.filter(k => k === key).length;
  ok('the run is written once, after the whole dawn', runWrites === 1, `${runWrites} writes of ${key}`);
  const saved = JSON.parse(blobs.get(key) || '{}');
  ok('the durable payload holds the new day', saved.scholar && saved.scholar.day === day + 1, saved.scholar && saved.scholar.day);
  ok('the play loop leaves the night', !PL.ui.night);
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
