#!/usr/bin/env node
// test-playloop-arrival-save.js: a play-loop run that has passed the System's
// arrival does not replay the arrival cinematic when the classic view opens
// (w11 phone fixes, 2026-12-23). The classic view plays the cinematic while
// systemArrived && !systemAnimationShown (app.js expeditionScreen), and the
// play loop never set systemAnimationShown: on a day-161 play-loop save the
// classic view opened on "Day 8. Dawn. The sky glitches." and seven taps.
// The play loop's render now calls Game.playLoopArrivalTold() on every
// screen it draws (proved in the browser by scripts/phone-fixes-browser.js).
//
// Here, through the real arrival (checkSystemArrival on day 7) and the game's
// own save (Game.save / Game.load):
//   - before the arrival nothing is marked (a classic game still gets it);
//   - after it the cinematic would play (control), and once the play loop
//     marks it, it would not;
//   - an existing save written with the arrival unmarked is marked on load
//     into the play loop, and the mark survives a save and load;
//   - a classic game the play loop never draws keeps the cinematic.
// Usage: node scripts/test-playloop-arrival-save.js
'use strict';
const K = require('./godpath/lib');
// in-memory localStorage for the save/load round trip (node has none)
const _store = {};
globalThis.localStorage = globalThis.localStorage || {
  getItem: (k) => (k in _store ? _store[k] : null),
  setItem: (k, v) => { _store[k] = String(v); },
  removeItem: (k) => { delete _store[k]; },
  key: (i) => Object.keys(_store)[i] || null,
  get length() { return Object.keys(_store).length; },
};
const T = K.reporter('playloop-arrival-save');
const cinematicWouldPlay = st => !!(st.systemArrived && !st.systemAnimationShown); // app.js expeditionScreen's gate

(async () => {
  const G = await K.load({ seed: 61908 });
  K.newRun(G);
  G.say = () => {};

  T.section('before the arrival');
  G.state.scholar.day = 3;
  T.ok('before the arrival the play loop marks nothing', G.playLoopArrivalTold() === false && !G.state.systemAnimationShown);

  T.section('the real arrival (day 7)');
  G.state.scholar.day = 7;
  G.checkSystemArrival();
  T.ok('setup: the System arrived through checkSystemArrival', G.state.systemArrived === true);
  T.ok('control: right after the arrival the classic view would play the cinematic', cinematicWouldPlay(G.state));
  T.ok('a play-loop screen marks the arrival told', G.playLoopArrivalTold() === true && G.state.systemAnimationShown === true);
  T.ok('then the classic view would not replay it', !cinematicWouldPlay(G.state));
  T.ok('marking again changes nothing', G.playLoopArrivalTold() === false && G.state.systemAnimationShown === true);

  T.section('an existing save, made before the fix');
  const old = JSON.parse(JSON.stringify(G.state));
  delete old.systemAnimationShown;
  T.ok('control: the old save would replay the cinematic in the classic view', cinematicWouldPlay(old));
  G.state = old;
  G.state.runKey = 'arrival-old-save';
  const saved = G.save();
  T.ok('setup: the old save is written through the game\'s own save', saved === true, String(saved));
  const loaded = G.load('arrival-old-save');
  T.ok('setup: it loads back unmarked', loaded !== false && G.state.systemArrived === true && !G.state.systemAnimationShown, String(loaded));
  T.ok('its first play-loop screen marks it', G.playLoopArrivalTold() === true && !cinematicWouldPlay(G.state));
  G.save();
  G.load('arrival-old-save');
  T.ok('the mark survives a save and load', G.state.systemAnimationShown === true && !cinematicWouldPlay(G.state));

  T.section('a classic game the play loop never draws');
  K.newRun(G);
  G.say = () => {};
  G.state.scholar.day = 7;
  G.checkSystemArrival();
  T.ok('a classic game past the arrival still gets the cinematic (nothing marks it)', cinematicWouldPlay(G.state));

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
