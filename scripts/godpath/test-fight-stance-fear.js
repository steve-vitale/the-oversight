'use strict';
// A villager's fight stance (curve.aiTag) after the survival floor: bravery
// comes from temperament only, but fear of the unknown and careful
// temperaments still make a villager 'cautious' (they run in round one), as
// on master. The survival-floor change briefly reduced the tag to
// bold/cautious only, so frightened helpers stayed and fought.
const K = require('./lib'), T = K.reporter('fight-stance-fear');
(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village;
  const ids = v.roster.filter(x => x !== G.villagerId && G.npcAge(x) >= 18);
  const id = ids[0];
  const realTemper = G.npcTemper;
  const stance = (temper, fear, fought) => {
    G.npcTemper = () => temper;
    G.npcNeeds(id).fear = fear;
    const a = G.state.agency || (G.state.agency = {});
    a.know = a.know || {}; a.know[id] = { fought: fought ? ['hushwolf'] : [] };
    a.scars = a.scars || {}; a.scars[id] = [];
    try { return G.fighterState(id, { foeId: 'hushwolf' }); } finally { G.npcTemper = realTemper; }
  };
  const calm = stance('steady', 0, false), scared = stance('steady', 100, false);
  T.ok('a calm steady villager is a helper', calm.curve.aiTag === 'helpful', JSON.stringify(calm.curve));
  T.ok('fear of the foe raises the personality line', scared.curve.rawLine > calm.curve.rawLine, calm.curve.rawLine + ' -> ' + scared.curve.rawLine);
  T.ok('a frightened steady villager fights cautious', scared.curve.aiTag === 'cautious', JSON.stringify(scared.curve));
  for (const t of ['withdrawn', 'guarded', 'cautious'])
    T.ok(t + ' temperament fights cautious', stance(t, 0, false).curve.aiTag === 'cautious');
  T.ok('intense temperament fights brave', stance('intense', 0, false).curve.aiTag === 'brave');
  // The survival-floor guard: experience lowers the line but never makes a
  // steady villager brave, and never lowers the leave line below legacy.
  const vet = stance('steady', 0, true);
  T.ok('a veteran steady villager is not retagged brave', vet.curve.aiTag !== 'brave', JSON.stringify(vet.curve));
  T.ok('control: the leave line keeps its legacy floor', vet.curve.fleeLine >= 0.7);
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
