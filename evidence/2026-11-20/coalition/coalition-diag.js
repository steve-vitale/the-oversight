const path = require('path');
const root = process.argv[2], seed = +process.argv[3], pol = process.argv[4] || 'reference';
const { runComparison } = require(path.join(root, 'scripts/sweep-compare'));
(async () => {
  const rep = await runComparison({ label: 'diag', seeds: [seed], policies: [pol], days: 150, extraMetrics: (G) => {
    const out = { day: G.state.scholar.day, slain: (G.state.titans || {}).slain };
    for (const tid of ['finale', 'nielsen']) {
      try { const r = G.titanCallReadiness(tid); out[tid] = { need: r.need, allies: r.alliesProj, haven: r.havenProj, links: r.links.map(l => ({ v: l.villageId, t: l.trust, o: l.opinion, arr: l.arrears, q: l.quota, al: l.already, free: l.freeAdults, ref: l.wouldRefuse, c: l.contribution })) }; } catch (e) { out[tid] = 'err ' + e.message; }
    }
    out.links = (G.hierarchyState ? G.hierarchyState() : []).map(l => ({ s: l.status, p: l.primary, sub: l.subordinate, a: l.a, b: l.b, t: l.trust, arr: l.arrears }));
    out.vills = (G.state.otherVillages || []).map(v => ({ id: v.id, pop: v.population, ext: v.extinct, ros: (v.roster || []).filter(r => r && r.alive).map(r => [r.age, r.health, r.titanFell, r.status, r.away, r.role].join('|')), rosN: (v.roster || []).length, op: v.opinion }));
    out.musters = Object.fromEntries(Object.entries((G.state.titans || {}).musters || {}).map(([k, m]) => [k, m && { allies: (m.allies || []).length, haven: (m.haven || []).length, day: m.day }]));
    return out;
  } });
  console.log(JSON.stringify({ seed, end: rep.runs[0].extra, won: rep.runs[0].won }));
})();
