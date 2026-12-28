#!/usr/bin/env node
// The run's end in the play loop (leadership, ledger.js; knowing lane
// 2026-12-28). A run that ended under the play loop fell back to the
// classic end screen. The ending is now composed once by the engine
// (ledger.js runEndHTML: title, meaning, the Table's story, the record,
// what the village learned, the chain of bearers) and drawn by both: the
// classic ending() and the play loop's endScreen.
// Proves:
//   - runEndHTML carries runEndCopy's own words for a lone death (a real
//     loneDeathEnd), and the chain of bearers;
//   - the actual app.js ending() hands that ending to the play loop when it
//     is on, and draws it itself when it is off (the same markup);
//   - the play loop's end screen draws it (asking the engine itself), and Begin a new village goes to
//     the title.
// Usage: node scripts/test-run-end-playloop.js
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const PH = require(path.join(ROOT, 'scripts', 'lib', 'playloop-html.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

(async () => {
  const { Game } = await loadGame({ seed: 64161 });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  PH.install(Game);
  const PL = globalThis.Scattering.PlayLoop;
  await quietLog(() => Game.loneDeathEnd('exiled', 'Ada Stone', 'the cold'));
  const copy = Game.runEndCopy();
  const end = Game.runEndHTML();
  ok('scene: a lone death ended the run', Game.over && copy && /NOBODY/.test(copy.endTitle));
  ok('runEndHTML carries runEndCopy\'s own title and meaning', end.html.includes(copy.endTitle) && end.html.includes(copy.sub.replace(/'/g, '&#39;').slice(0, 40)), end.html.slice(0, 300));
  ok('and the record with its tail, and the tone', end.html.includes('Expedition record') && end.html.includes(copy.recordTail.slice(0, 30)) && end.tone === 'fallen');

  // The actual app.js ending(), run with the play loop on, then off.
  const src = fs.readFileSync(path.join(ROOT, 'src', 'js', 'app.js'), 'utf8');
  const start = src.indexOf('  function ending()'), stop = src.indexOf('  // ============ DEBUG MODE', start);
  const plBtn = {}, screen = { innerHTML: '', querySelector: sel => (sel === '[data-pl="again"]' ? plBtn : null) }, again = {};
  let titles = 0;
  const doc = { body: {}, getElementById: () => again, querySelectorAll: () => [] };
  const ending = new Function('Game', 'screen', 'document', 'esc', 'bar', 'title', 'globalThis', src.slice(start, stop) + '; return ending;');
  const handed = [];
  const fakePL = { ui: {}, enabled: () => true, endScreen: (root, t) => { handed.push(t); return PL.endScreen(root, t); } };
  const G = { Scattering: { PlayLoop: fakePL } };
  globalThis.document.body = globalThis.document.body || {};
  ending(Game, screen, doc, s => String(s), () => '<bar>', () => { titles++; }, G)();
  ok('the actual ending() hands the end to the play loop when it is on', handed.length === 1 && typeof handed[0] === 'function');
  ok('the play loop draws it in its frame', /pl-end/.test(screen.innerHTML) && screen.innerHTML.includes(end.html) && /data-pl="again"/.test(screen.innerHTML), screen.innerHTML.slice(0, 200));
  plBtn.onclick({ preventDefault() {} });
  ok('the play loop\'s Begin a new village goes to the title', titles === 1);
  fakePL.enabled = () => false;
  ending(Game, screen, doc, s => String(s), () => '<bar>', () => { titles++; }, G)();
  ok('with the play loop off, ending() draws the same ending itself', !/pl-end/.test(screen.innerHTML) && screen.innerHTML.includes(end.html) && /b-again/.test(screen.innerHTML));
  again.onclick();
  ok('the classic Begin a new village goes to the title', titles === 2);
  fakePL.enabled = () => true; fakePL.ui.classic = true;
  ending(Game, screen, doc, s => String(s), () => '<bar>', () => { titles++; }, G)();
  ok('in the classic view the classic screen draws it', !/pl-end/.test(screen.innerHTML) && screen.innerHTML.includes(end.html));

  // The play loop's end screen itself, with its own button.
  let btn = null;
  const root = { innerHTML: '', querySelector: sel => (sel === '[data-pl="again"]' ? (btn = btn || {}) : null) };
  let t2 = 0;
  ok('endScreen draws the engine\'s ending and says so', PL.endScreen(root, () => { t2++; }) === true && root.innerHTML.includes(end.html) && /The run is over/.test(root.innerHTML));
  btn.onclick({ preventDefault() {} });
  ok('its Begin a new village goes to the title', t2 === 1);
  const rh = Game.runEndHTML; Game.runEndHTML = () => null;
  ok('no ending, nothing drawn', PL.endScreen(root, () => {}) === false);
  Game.runEndHTML = rh;
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
