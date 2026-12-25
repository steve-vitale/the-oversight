'use strict';
// A SAVE KEEPS NO HISTORY NOBODY READS (w16 2026-12-25). Three lists were most
// of what a late save grew by: every line each person ever said to you, the
// scores behind the last 200 ties, and the last 400 decisions, of which the
// game asks only for each person's latest. They are whole while the game is
// open where a sim reads them, and not in the save. An older save opens with
// every answer the same and is written back smaller.
// Usage: node scripts/godpath/test-unread-history.js
const kept = {};
globalThis.localStorage = {
  getItem: (k) => (k in kept ? kept[k] : null), setItem: (k, v) => { kept[k] = String(v); }, removeItem: (k) => { delete kept[k]; },
  key: (i) => Object.keys(kept)[i] || null, get length() { return Object.keys(kept).length; },
};
const H = require('../sim-harness'), K = require('./lib'), T = K.reporter('unread-history');
(async () => {
  // A real run, played by a policy: decisions, talks and ties are its own.
  const { Game: G } = await H.loadGame({ seed: 72650, mode: 'hauls', landing: 'varied', fullTelemetry: false });
  await H.quietLog(async () => { await H.setupGame(G); await H.runDays(G, require('../policies/capable').capable, { days: 10 }); });
  const v = () => G.state.village, key = () => globalThis.Scattering.state.listSaves()[0].key;
  const read = () => JSON.parse(kept[key()]).village;
  const people = () => [...new Set(G.vbrainLogs(true).map(e => e.vid))];
  T.section('1. A run of today');
  const live = G.vbrainLogs(true).length, who = people();
  T.ok('ten days of a real run: more decisions than people', !G.over && live > who.length && who.length > 2, `${live} by ${who.length}`);
  const talk = who.find(id => (v().roster || []).includes(id) && id !== G.villagerId);
  G.startConvo(talk);
  const c = G.convoGet(talk), line = 'The well rope is new.';
  const first = G.sayLine(talk, line), again = G.sayLine(talk, line);
  T.ok('one line is still not said twice in one sitting', (c.saidLinesConvo || []).filter(l => l === line).length === 1, JSON.stringify([first, again]).slice(0, 200));
  const A = who.find(id => id !== G.villagerId), B = who.find(id => id !== A && id !== G.villagerId);
  T.ok('the tie scores are there for a sim to read while the game is open', (v().bondScoreLog || []).length > 0);
  G.save();
  let s = read();
  T.ok('the save has each person\'s latest decision and no more', s.vbrain.logs.length === people().length && s.vbrain.logs.every(e => JSON.stringify(e) === JSON.stringify(G.vbrainLastLog(e.vid))), `${s.vbrain.logs.length} of ${live}`);
  T.ok('and neither of the other two', !('bondScoreLog' in s) && Object.values(s.conv).every(x => !('saidLines' in x)));
  T.ok('saving takes nothing from the open game', G.vbrainLogs(true).length === live);
  T.section('2. A save from before');
  const old = JSON.parse(kept[key()]), logs = JSON.parse(JSON.stringify([...G.vbrainLogs(true)]));
  old.village.vbrain.logs = logs;
  old.village.bondScoreLog = Array.from({ length: 200 }, (_, i) => ({ day: i, initiator: A, target: B, score: i, prepared: true }));
  for (const x of Object.values(old.village.conv)) x.saidLines = Array.from({ length: 300 }, (_, i) => `A line said long ago, number ${i}.`);
  const last = {}; for (const e of logs) last[e.vid] = JSON.stringify(e);
  const size = (kept[key()] = JSON.stringify(old)).length;
  T.ok('it opens', G.load(key()) === true);
  T.ok('each person\'s latest decision is the one it held', Object.keys(last).every(id => JSON.stringify(G.vbrainLastLog(id)) === last[id]));
  G.save(); s = read();
  const now = kept[key()].length;
  T.ok('it is written back without them, before anyone has moved', s.vbrain.logs.length === Object.keys(last).length && !('bondScoreLog' in s) && Object.values(s.conv).every(x => !('saidLines' in x)) && now < size - 20000, `${size} -> ${now}`);
  for (let i = 0; i < 8 && !G.over && !v().bondScoreLog; i++) await H.quietLog(() => H.runDays(G, require('../policies/capable').capable, { days: 4 }));
  T.ok('and the tie scores begin again, out of the save', (v().bondScoreLog || []).length > 0 && !v().bondScoreLog.some(e => e.prepared) && !Object.keys(v()).includes('bondScoreLog'));
  G.endDay(); G.save();
  T.ok('played on, it stays that way', read().vbrain.logs.length <= people().length && G.load(key()) === true);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
