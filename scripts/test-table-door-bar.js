#!/usr/bin/env node
// test-table-door-bar.js: the bots read the bar before choosing a door
// (Steve 2026-12-16, decided from canon). capable.js scoreTableOption, which
// every reference bot and the play-loop bot use at the Table, scores each
// earned door by its printed price and met reads, and now also by its margin:
// the opening price plus the door's usual climb against the bar it closes on
// (Game.tableBar, the game's own rule). On the real Game:
//   1. a door priced high whose bar the run cannot reach loses to a cheaper
//      door the run can carry; with CAPABLE_READ_BAR=0 the old choice returns;
//   2. the bar the bot reads is the game's: a door at margin 2 or more scores
//      the same however far above it is (no reward past a safe margin);
//   3. a door with no printed price (a weakened downgrade door) is scored as
//      before: nothing to read the bar against.
// Usage: node scripts/test-table-door-bar.js [seed]   Exit 0 pass, 1 fail. No repo writes.
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game } = await loadGame({ seed });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  global.__policyRandom = () => 0; // no jitter: the scores are the rule
  const { scoreTableOption } = require(path.join(__dirname, 'policies', 'capable.js'));
  Game.tableEarnedPaths = () => []; // no standing term: price, reads and bar only

  const barOf = (pid) => {
    const br = (Game.tableBranch(pid) || {}).branch || 'light';
    return Game.tableBar({ path: pid, branch: br, opening: { path: pid }, meters: {} }).bar;
  };
  const barI = barOf('indispensable'), barF = barOf('feared');
  ok('the game prints a bar for both doors', barI > 0 && barF > 0, JSON.stringify({ barI, barF }));

  // Indispensable climbs about 16 from its price; Feared about 11.
  const pI = barI - 18;   // margin -2: the table will not be moved
  const pF = barF - 9;    // margin 2: it holds
  const reads = (n) => Array.from({ length: n }, (_, i) => `fact${i} 1+ (you have 2)`).join('; ');
  const door = (name, price, nReads) => `<p><b>◈ ${name}</b> — earned. The table's price on this door: +${price}. It will read: ${reads(nReads)}.</p>`;
  const prompt = '<p>Choose your door.</p>' + door('Indispensable', pI, 4) + door('Feared', pF, 0);
  const oI = { id: 'path:indispensable', label: 'Walk the path of Indispensable' };
  const oF = { id: 'path:feared', label: 'Walk the path of Feared' };
  const pick = () => {
    const sI = scoreTableOption(Game, oI, {}, prompt, {}), sF = scoreTableOption(Game, oF, {}, prompt, {});
    return { pick: sI > sF ? 'indispensable' : 'feared', sI, sF };
  };

  delete process.env.CAPABLE_READ_BAR;
  const withBar = pick();
  ok('a door the run cannot carry loses to one it can', withBar.pick === 'feared', JSON.stringify({ pI, pF, ...withBar }));
  process.env.CAPABLE_READ_BAR = '0';
  const blind = pick();
  ok('without the bar the higher price and reads win, as before', blind.pick === 'indispensable', JSON.stringify(blind));
  delete process.env.CAPABLE_READ_BAR;

  // 2. Past a safe margin, no extra pull.
  const pr2 = '<p>Choose.</p>' + door('Feared', barF - 9, 0);
  const pr3 = '<p>Choose.</p>' + door('Feared', barF - 7, 0);
  const s2 = scoreTableOption(Game, oF, {}, pr2, {}), s3 = scoreTableOption(Game, oF, {}, pr3, {});
  ok('margin 2 and margin 4 differ only by the price term', Math.abs((s3 - s2) - 4) < 1e-9, JSON.stringify({ s2, s3 }));

  // 3. A weakened door: no printed price, no bar term.
  const prW = '<p>The offer changes.</p><p><b>◇ Feared</b> — weakened terms (standing 30)</p>';
  const oW = { id: 'downgrade:feared', label: 'Take the weakened path of Feared' };
  const sOn = scoreTableOption(Game, oW, {}, prW, {});
  process.env.CAPABLE_READ_BAR = '0';
  const sOff = scoreTableOption(Game, oW, {}, prW, {});
  delete process.env.CAPABLE_READ_BAR;
  ok('an unpriced door is scored as before', sOn === sOff, JSON.stringify({ sOn, sOff }));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
