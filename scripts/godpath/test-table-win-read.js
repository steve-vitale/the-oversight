'use strict';
// A TABLE WIN IS READ AS A WIN (w5 2026-12-18). The game ends a run at the
// Table in table.js tableSettle and sets Game.won there: true only when the
// chosen door was walked to its end, false for a downgraded ending (TABLE.md
// law 4; Steve: "Winning shouldn't be easy"). Nothing in the game writes
// state.won, and the goals probe and the broken-build probe read it, so every
// run they recorded read won false, Table wins included. Both now read the
// run's end through goals-probe.js runOutcome (Game.won).
// Proved on the real tableSettle: a door walked to its end reads won, a
// downgraded one does not; state.won stays unwritten (the old read is the
// failing control); no instrument reads state.won.
// Usage: node scripts/godpath/test-table-win-read.js
const fs = require('fs');
const path = require('path');
const K = require('./lib'), T = K.reporter('table-win-read');
const { runOutcome } = require('../goals-probe.js');

(async () => {
  try {
    const G = await K.load({ seed: 72104 });
    K.newRun(G);
    G.say = () => {};
    const ts = G.tableState();
    ts.failedDoors = []; ts.seat = 'full'; ts.path = ts.path || 'beloved';
    G.tableSettle(ts, false);
    const won = runOutcome(G);
    T.ok('a door walked to its end at the Table: the game says won', G.over === true && G.won === true && G.state.runEnd && G.state.runEnd.reason === 'table-won', JSON.stringify({ over: G.over, won: G.won, runEnd: G.state.runEnd }));
    T.ok('the probes read it as won (runOutcome)', won.over === true && won.won === true && /^table-won/.test(won.runEnd), JSON.stringify(won));
    T.ok('failing control: state.won, which the probes used to read, is never written, so the old read called this win a loss', !G.state.won, String(G.state.won));
    const ts2 = G.tableState();
    ts2.failedDoors = ['feared'];
    G.tableSettle(ts2, false);
    const down = runOutcome(G);
    T.ok('a downgraded Table ending is not a win, and reads so', G.won === false && down.won === false && /^table-downgraded/.test(down.runEnd), JSON.stringify(down));
    // No instrument reads state.won (it is never written).
    const ROOT = path.join(__dirname, '..', '..');
    const readers = ['scripts/goals-probe.js', 'scripts/buildseek-probe.js', 'scripts/sweep-compare.js', 'scripts/sim-value-probe.js', 'scripts/fun-probe.js', 'scripts/sim-harness.js', 'scripts/lib/campaign-prefix.js'];
    const bad = readers.filter(f => /(G|Game)\.state\.won\b/.test(fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\/\/.*$/gm, '')));
    T.ok('no win reader reads state.won', !bad.length, bad.join(', '));
    const src = fs.readdirSync(path.join(ROOT, 'src/js')).filter(f => f.endsWith('.js')).filter(f => /state\.won\s*=/.test(fs.readFileSync(path.join(ROOT, 'src/js', f), 'utf8')));
    T.ok('the game writes no state.won (Game.won is the one record)', !src.length, src.join(', '));
  } catch (e) {
    console.error(e);
    T.ok('test ran without throwing', false, String(e && e.stack || e));
  }
  T.done();
})();
