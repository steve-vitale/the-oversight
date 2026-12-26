#!/usr/bin/env node
'use strict';
// The browser scenes' dice (screen-truth-check.js runDice): the run draws the
// same numbers however often the music ticks or a frame is drawn. The control
// is the one shared stream the scenes had before 2026-12-26.
const { runDice } = require('../screen-truth-check.js');
let pass = 0, fail = 0;
const ok = (n, c, i) => { if (c) { pass++; console.log('ok   ' + n); } else { fail++; console.log('FAIL ' + n + (i ? ' ' + JSON.stringify(i) : '')); } };
const real = Math.random;

// A page with its three clocks, moved by hand.
function page(dice) {
  const q = { every: [], frame: [], later: [] };
  global.window = { setInterval: f => q.every.push(f), requestAnimationFrame: f => q.frame.push(f), setTimeout: f => q.later.push(f) };
  dice(7);
  const wake = k => q[k].splice(0).forEach(f => { f(); if (k === 'every') q.every.push(f); });
  return { wake };
}
const one = (seed) => { let a = seed; Math.random = () => { a = Math.imul(a ^ a >>> 15, 0x2C1B3C6D) + 0x6D2B79F5 | 0; return (a >>> 0) / 4294967296; }; };

// The beast's turn is the run's own, so it is taken at the same place in each.
const turnAt = (dice, ticks) => {
  const p = page(dice), out = [];
  window.setInterval(() => { Math.random(); window.setTimeout(() => Math.random()); });
  const draw = () => { Math.random(); window.requestAnimationFrame(draw); }; window.requestAnimationFrame(draw);
  for (let i = 0; i < 6; i++) {
    out.push(Math.random());
    for (let k = 0; k < ticks; k++) { p.wake('every'); p.wake('frame'); p.wake('later'); }
    if (i === 2) { window.setTimeout(() => out.push(Math.random())); p.wake('later'); }
  }
  const n = Object.assign({}, window.__draws); Math.random = real; delete global.window;
  return { out, n };
};
const still = turnAt(runDice, 0), slow = turnAt(runDice, 1), fast = turnAt(runDice, 9);
ok('the run draws the same numbers with no ticks, one, or nine between draws', JSON.stringify(still.out) === JSON.stringify(slow.out) && JSON.stringify(slow.out) === JSON.stringify(fast.out), [still.out, fast.out]);
ok('a turn the game sets for later draws from the run', still.out.length === 7 && new Set(still.out).size === 7);
ok('it counts both: the run\'s draws the same, the timers\' more on a faster machine', still.n.run === 7 && fast.n.run === 7 && still.n.timer === 0 && fast.n.timer > slow.n.timer && slow.n.timer > 0, [still.n, slow.n, fast.n]);
ok('another seed is another run', JSON.stringify(still.out) !== JSON.stringify((() => { const s = turnAt(() => runDice(8), 0); return s.out; })()));
{
  const p = page(runDice), a = [Math.random(), Math.random()];
  window.setInterval(() => Math.random()); p.wake('every');
  window.__seed(7); const b = [Math.random(), Math.random()]; window.__seed(9); const c = Math.random();
  ok('started again part way on the same seed, the run draws the same again', JSON.stringify(a) === JSON.stringify(b) && c !== a[0], [a, b, c]);
  Math.random = real; delete global.window;
}
{
  // A sound card at another rate: the first noise takes two seconds of draws.
  const drawsOn = (card) => { page(seed => { window.AudioContext = class { constructor(o) { this.sampleRate = (o && o.sampleRate) || card; } }; runDice(seed); }); const n = new window.AudioContext().sampleRate, l = new window.AudioContext({ latencyHint: 'playback' }).sampleRate; Math.random = real; delete global.window; return [n, l]; };
  ok('every sound card is asked for one rate, so a sound takes as many draws on any machine', JSON.stringify(drawsOn(44100)) === JSON.stringify(drawsOn(96000)), [drawsOn(44100), drawsOn(96000)]);
}
ok('CONTROL: on one shared stream the ticks move the run', JSON.stringify(turnAt(one, 0).out) !== JSON.stringify(turnAt(one, 1).out));
console.log(`test-scene-dice: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
