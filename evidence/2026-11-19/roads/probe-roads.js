// Read-only: which road each run took, when each rung came, and whether it won.
// usage: node probe-roads.js <root> <policy> <outdir> <seed...>
const path = require('path'), fs = require('fs');
const root = process.argv[2], pol = process.argv[3], outdir = process.argv[4];
const SC = require(path.join(root, 'scripts/sweep-compare.js'));
const P = SC.POLICY_REGISTRY[pol];
const od = P.daily;
let rec = null;
P.daily = function (G, ctx) {
  try {
    const st = G.state, d = st.scholar.day;
    if (st.networkLive && rec.regional == null) rec.regional = d;
    if (st.nationalLive && rec.national == null) rec.national = d;
    if (st.globalLive && rec.global == null) rec.global = d;
    const sl = (st.titans || {}).slain || {};
    for (const k of Object.keys(sl)) if (sl[k] && rec.slain[k] == null) rec.slain[k] = d;
    if (G.tableAnnounced && G.tableAnnounced() && rec.table == null) rec.table = d;
  } catch (e) { rec.err = String(e && e.message); }
  return od.apply(this, arguments);
};
(async () => {
  const seeds = process.argv.slice(5).map(Number);
  for (const seed of seeds) {
    rec = { slain: {} };
    const rep = await SC.runComparison({ label: 'roads', seeds: [seed], policies: [pol], days: 150, extraMetrics: (G) => {
      const rs = G.roadsState ? G.roadsState() : {};
      const kinds = {}; (rs.chaosLog || []).forEach(x => { kinds[x.kind] = (kinds[x.kind] || 0) + 1; });
      const T = G.tableState ? G.tableState() : {};
      let seat = null; try { seat = G.tableSeat().seat; } catch (e) { seat = 'err'; }
      return { roads: G.havenRoads ? G.havenRoads() : null, regionalBy: rs.regionalBy || null, nationalBy: rs.nationalBy || null, kinds, broken: rs.brokenPolities | 0, seat, door: T.path || T.pathId || null, pg: !!(G.progState && G.progState().tableDone) };
    } });
    const r = rep.runs[0];
    fs.appendFileSync(path.join(outdir, 'roads-' + pol + '.jsonl'), JSON.stringify({ seed, won: r.won, days: r.gameDays, end: r.end || r.ending, rungs: rec, x: r.extra }) + '\n');
  }
})();
