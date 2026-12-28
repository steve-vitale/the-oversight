#!/usr/bin/env node
// test-table-door-bar.js: the bots read the bar before choosing a door
// (Steve 2026-12-16, decided from canon). capable.js scoreTableOption, which
// every reference bot and the play-loop bot use at the Table, scores each
// earned door by its printed price and met reads, and now also by its margin:
// what a run holds at the close given the opening price (a per-door fit,
// capable.js DOOR_HAVE) against the bar it closes on (Game.tableBar, the
// game's own rule). On the real Game:
//   1. a door priced high whose bar the run cannot reach loses to a cheaper
//      door the run can carry; with CAPABLE_READ_BAR=0 the old choice returns;
//   2. the bar the bot reads is the game's: a door at margin 2 or more scores
//      the same however far above it is (no reward past a safe margin);
//   3. a door with no printed price (a weakened downgrade door) is scored as
//      before: nothing to read the bar against;
//   4. a low-priced Beloved (4, the 2026-12-16 losses at 15-18 of 19) is not
//      read as carried: it does not beat a Witness the run can carry.
//   5. doorseek (policies/doorseek.js) does not read the bar and takes its
//      named risky door (Relay) where the reference bot takes Feared.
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
  const { scoreTableOption, doorMargin } = require(path.join(__dirname, 'policies', 'capable.js'));
  Game.tableEarnedPaths = () => []; // no standing term: price, reads and bar only

  const barOf = (pid) => {
    const br = (Game.tableBranch(pid) || {}).branch || 'light';
    return Game.tableBar({ path: pid, branch: br, opening: { path: pid }, meters: {} }).bar;
  };
  const barI = barOf('indispensable'), barF = barOf('feared');
  ok('the game prints a bar for both doors', barI > 0 && barF > 0, JSON.stringify({ barI, barF }));

  // Prices from the bot's own margin: the first price at which Feared holds
  // (margin 2) and an Indispensable price two short (margin <= -2).
  // The margin is the door's reach (capable.js DOOR_CLIMB0: climb + price +
  // 2 per read met, the lead's call (b) 2026-12-26) against the game's bar;
  // updated on purpose from the per-door fit. met is the reads the card shows.
  const priceAt = (pid, want, up, met) => { for (let p = 1; p <= 30; p++) { const m = doorMargin(Game, pid, p, met); if (up ? m >= want : m > want) return up ? p : p - 1; } return null; };
  const pF = priceAt('feared', 2, true, 0);
  const pI = priceAt('indispensable', -2, false, 4);
  ok('the margins come from the game\'s bar', pF > 0 && pI > 0 && doorMargin(Game, 'indispensable', pI, 4) <= -2, JSON.stringify({ pF, pI, mF: doorMargin(Game, 'feared', pF, 0), mI: doorMargin(Game, 'indispensable', pI, 4) }));
  // The door list is words since 2026-12-28 (no counts on screen); the bots
  // read the state the words come from (capable.js doorState: tableDoorLine,
  // tablePrice, tableDoorReads). Updated on purpose from printed prompts:
  // door() lays out one earned door's state, screen() puts the doors up.
  const door = (name, price, nReads) => ({ pid: name.toLowerCase(), price, reads: nReads, met: nReads });
  const screen = (...ds) => {
    const spec = {}; for (const d of ds) spec[d.pid] = d;
    Game.tableDoorLine = pid => (spec[pid] ? ' (priced)' : '');
    Game.tablePrice = pid => ({ open: ((spec[pid] || {}).price) | 0, terms: [], line: '' });
    Game.tableDoorReads = pid => Array.from({ length: ((spec[pid] || {}).reads) | 0 }, (_, i) => ({ id: 'r' + i, fact: 'fact' + i, met: i < ((spec[pid] || {}).met | 0) }));
    return '<p>Choose.</p>';
  };
  let prompt = screen(door('Indispensable', pI, 4), door('Feared', pF, 0));
  const oI = { id: 'path:indispensable', label: 'Walk the path of Indispensable' };
  const oF = { id: 'path:feared', label: 'Walk the path of Feared' };
  const pick = () => {
    prompt = screen(door('Indispensable', pI, 4), door('Feared', pF, 0));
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
  const s2 = scoreTableOption(Game, oF, {}, screen(door('Feared', pF, 0)), {}), s3 = scoreTableOption(Game, oF, {}, screen(door('Feared', pF + 2, 0)), {});
  ok('margin 2 and margin 4 differ only by the price tiebreak (0.5 a point)', Math.abs((s3 - s2) - 1) < 1e-9, JSON.stringify({ s2, s3 }));

  // 3. A weakened door: no printed price, no bar term.
  const prW = screen(door('Feared', pF, 0)); // a smaller door's list prints no price, whatever the door's own state
  const oW = { id: 'downgrade:feared', label: 'Take the weakened path of Feared' };
  const sOn = scoreTableOption(Game, oW, {}, prW, {});
  process.env.CAPABLE_READ_BAR = '0';
  const sOff = scoreTableOption(Game, oW, {}, prW, {});
  delete process.env.CAPABLE_READ_BAR;
  ok('an unpriced door is scored as before', sOn === sOff, JSON.stringify({ sOn, sOff }));

  // 4. Beloved at a price of 4 against a Witness the run can carry.
  const pW = priceAt('witness', 2, true, 0);
  const prB = screen(door('Beloved', 4, 2), door('Witness', pW, 0));
  const oB = { id: 'path:beloved', label: 'Walk the path of Beloved' }, oWt = { id: 'path:witness', label: 'Walk the path of Witness' };
  const sB = scoreTableOption(Game, oB, {}, prB, {}), sW = scoreTableOption(Game, oWt, {}, prB, {});
  ok('a Beloved opened at 4 is not read as carried, even with both reads', doorMargin(Game, 'beloved', 4, 2) < 0 && sW > sB, JSON.stringify({ mB: doorMargin(Game, 'beloved', 4, 2), pW, sB, sW }));

  // 5. doorseek (policies/doorseek.js): the risk-taker measures the doors the
  // bar steers the reference bots away from. It does not read the bar, and it
  // takes its named door over a door the reference bot would take.
  {
    const { tableCtx } = require(path.join(__dirname, 'policies', 'doorseek.js'));
    const seekCtx = tableCtx({ DOORSEEK_DOOR: 'relay' });
    prompt = screen(door('Indispensable', pI, 4), door('Feared', pF, 0));
    const sI = scoreTableOption(Game, oI, {}, prompt, seekCtx), sF = scoreTableOption(Game, oF, {}, prompt, seekCtx);
    ok('doorseek does not read the bar (the blind choice)', sI > sF, JSON.stringify({ sI, sF }));
    const prR = screen(door('Relay', Math.max(1, pF - 3), 0), door('Feared', pF, 0));
    const oR = { id: 'path:relay', label: 'Walk the path of Relay' };
    const refPick = scoreTableOption(Game, oR, {}, prR, {}) > scoreTableOption(Game, oF, {}, prR, {}) ? 'relay' : 'feared';
    const seekPick = scoreTableOption(Game, oR, {}, prR, seekCtx) > scoreTableOption(Game, oF, {}, prR, seekCtx) ? 'relay' : 'feared';
    ok('doorseek takes its door (Relay) where the reference bot takes Feared', refPick === 'feared' && seekPick === 'relay', JSON.stringify({ refPick, seekPick }));
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
