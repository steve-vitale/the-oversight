'use strict';
// The villager brain's pick log is part of the saved state. Its per-candidate
// scoring detail was ~90% of each entry: 400 entries reached ~3 MB of a
// ~4 MB state by day 60, against a ~5 MB browser save quota. The detail
// stays readable in-run but is no longer serialized; every field the game
// acts on (override, pick, vid, day) still round-trips through a save.
const K = require('./lib'), T = K.reporter('vbrain-log-save-size');
(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  const ids = (v.roster || []).filter(id => id !== G.villagerId && !(G.vpOf(id) || {}).dead);
  T.ok('fixture: living villagers', ids.length >= 2, String(ids.length));
  G.stockPantry(20000, 'test');
  for (const id of ids) { const n = G.npcNeeds(id); n.hunger = 10; n.energy = 80; n.social = 40; n.fear = 10; G.npcSetNode(id, hx, hy); }
  v.vbrain = v.vbrain || {}; v.vbrain.logs = [];
  // Real dawn picks through the live objective path, many times over.
  for (let r = 0; r < 20; r++) for (const id of ids) { const o = G.objOf(id); o.kind = 'idle'; o.state = 'idle'; G.objPick(id, hx, hy); }
  const logs = G.vbrainLogs(true);
  const scored = logs.filter(l => l.scorer === 'utility_top3');
  T.ok('fixture: the live dawn wrote scored picks', scored.length >= 10, String(scored.length));
  T.ok('in-run readers still see each pick\'s candidates', scored.every(l => Array.isArray(l.candidates) && l.candidates.length >= 2));
  const saved = JSON.parse(JSON.stringify(G.state));
  const savedLogs = saved.village.vbrain.logs;
  T.ok('the saved log carries no candidate detail', savedLogs.every(l => !('candidates' in l)));
  const keep = ['vid', 'pick', 'override', 'mode', 'scorer', 'committed', 'winPlanAction', 'pickSrc'];
  // A save keeps each person's latest pick only: nothing reads the older ones (evidence/2026-12-26).
  const latest = logs.filter((l, i) => !logs.slice(i + 1).some(o => o.vid === l.vid));
  T.ok('a save keeps the latest pick of everyone who made one', latest.length === new Set(logs.map(l => l.vid)).size && latest.length >= 2 && logs.length > latest.length);
  T.ok('every field the game acts on round-trips', savedLogs.length === latest.length &&
    savedLogs.every((l, i) => keep.every(k => JSON.stringify(l[k]) === JSON.stringify(latest[i][k]))));
  const withDetail = JSON.stringify(latest.map(l => Object.assign({}, l, { candidates: l.candidates }))).length;
  const without = JSON.stringify(savedLogs).length;
  T.ok('the saved picks are a fraction of the same picks in full', without * 3 < withDetail, without + ' vs ' + withDetail);
  // The live reader that acts on the log still works on a restored log.
  const last = ids.find(id => G.vbrainLastLog(id));
  const before = G.vbrainLastLog(last);
  v.vbrain.logs = savedLogs;
  const after = G.vbrainLastLog(last);
  T.ok('vbrainLastLog reads the same override after a reload', !!after && after.override === before.override && after.pick === before.pick);
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
