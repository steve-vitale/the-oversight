'use strict';
// One death, one lineage entry (2026-12-24): the last bearer was written three
// times (playerDeath with the true cause, recordLegend's own entry, and a
// second playerDeath('the expedition') after the run was already over), so the
// end screen read "Bearers: 3" for one person.
const K = require('./lib'), T = K.reporter('last bearer once');
(async () => {
  const G = await K.load({ seed: 20261224 });
  K.newRun(G);
  const v = G.state.village;
  for (const id of (v.roster || []).filter(x => x !== G.villagerId)) G.removeVillager(id, 'scattered');
  const me = G.villagerId, before = G.lineage().length;
  T.ok('control: the lineage starts empty', before === 0, JSON.stringify(G.lineage()));
  G.playerDeath('starvation');
  T.ok('the last bearer\'s death ends the run', !!G.over && !!G.villageLost);
  G.playerDeath('the expedition'); // the same tick's expedition return, re-reading health <= 0
  const lin = G.lineage();
  T.ok('one death, one entry', lin.length === 1, JSON.stringify(lin.map(l => [l.villagerId, l.cause, l.outcome])));
  T.ok('the entry is this bearer, with the true cause and how the run ended', lin[0] && lin[0].villagerId === me && lin[0].cause === 'starvation' && lin[0].outcome === 'village-lost', JSON.stringify(lin[0]));
  // A bearer who dies with a successor still gets their own entry; the next
  // bearer's ending is a second, separate entry (not merged into the dead one).
  const H = await K.load({ seed: 20261225 });
  K.newRun(H);
  const first = H.villagerId;
  H.playerDeath('injuries');
  const second = H.villagerId;
  H.recordLegend({ outcome: 'died' });
  const lin2 = H.lineage();
  T.ok('control: a successor\'s ending is its own entry', second !== first && lin2.length === 2 && lin2[0].villagerId === first && lin2[0].cause === 'injuries' && lin2[1].villagerId === second, JSON.stringify(lin2.map(l => [l.villagerId, l.cause, l.outcome])));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
