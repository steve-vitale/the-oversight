// Scratch: trace the Finale camp and march, day by day (varied landing).
process.env.SIM_LANDING = process.env.SIM_LANDING || 'varied';
const path = require('path');
const root = process.argv[2], seed = +process.argv[3], pol = process.argv[4] || 'reference';
const { runComparison, POLICY_REGISTRY } = require(path.join(root, 'scripts/sweep-compare'));
const P = POLICY_REGISTRY[pol]; const s0 = P.setup;
P.setup = function (G) {
  const log = []; G.__trace = log;
  const oEnd = G.endDay.bind(G);
  G.endDay = function () {
    const t = G.state.titans || {}; const m = (t.musters || {}).finale; const wmz = (G.worldMonsters ? G.worldMonsters() : []).filter(w => /finale/.test(w.id)).map(w => w.id + "@" + w.tx + "," + w.ty + ":" + w.hp); const me = G.map ? G.map.px + "," + G.map.py : "?"; const hp = Math.round((G.state.scholar||{}).health||0); const fc = (t.campaigns || {}).finale || {};
    if (m || (t.omens || {}).finale) log.push([G.state.scholar.day, 'om' + (((t.omens || {}).finale || {}).stage || 0), m ? (m.allies || []).length + '+' + (m.haven || []).length : '-', m && m.lastCamp ? JSON.stringify({ s: m.lastCamp.share, h: m.lastCamp.hungry, r: m.lastCamp.restocked, p: m.lastCamp.packs }) : '', 'fc' + JSON.stringify(fc), 'slain' + JSON.stringify(t.slain || {}), 'wm' + JSON.stringify(wmz) + ' me' + me + ' hp' + hp + ' rdy' + (G.finaleNodeReady ? G.finaleNodeReady() : '?')].join(' '));
    return oEnd.apply(G, arguments);
  };
  return s0 ? s0.apply(this, arguments) : undefined;
};
(async () => {
  const rep = await runComparison({ label: 'trace', seeds: [seed], policies: [pol], days: 150, extraMetrics: (G) => ({ log: G.__trace || [] }) });
  const r = rep.runs[0];
  console.log(JSON.stringify({ seed, pol, won: r.won, diag: JSON.stringify(r.policyDiagnostics || {}).match(/"refTitanMarch[^}]*}|"refTitanMarches":[0-9]+/g), log: (r.extra || {}).log }));
})();
