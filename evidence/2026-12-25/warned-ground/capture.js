// Preload for scripts/endgame-reach.js, read-only: the whole saved game the moment before each of the Finale's first two fights opens (once each). Stops the run once both are kept, or when its last fight opens.
const path = require('path'), fs = require('fs'), zlib = require('zlib'), H = require(path.join(process.cwd(), 'scripts/sim-harness.js')), o = H.loadGame;
H.loadGame = async function () {
  const r = await o.apply(this, arguments), G = r.Game, S = G.startCombat, have = {};
  G.startCombat = function (id) {
    if (id === 'finale') { console.log('LAST FIGHT, stop'); process.exit(0); }
    let kept = null;
    if ((id === 'finale_crew' || id === 'finale_opening') && !have[id]) { G.syncRun(); kept = JSON.stringify(G.state); }
    const x = S.apply(this, arguments), f = G.tbfight;
    if (kept && f && !f.over && f.fighters.some(q => (q.mdef || {}).id === id)) {
      have[id] = true;
      const p = f.fighters.find(q => q.key === 'p'), s = G.state.scholar;
      const row = { seed: +process.env.SEEDNOW, id, day: s.day, helpers: f.fighters.filter(q => q.kind === 'villager' || q.kind === 'ally').length, own: f.fighters.filter(q => q.kind === 'villager').length, hp: p.hp, maxHp: p.maxHp, abilities: (s.abilities || []).map(a => a.id || a), equipped: s.equipped, foes: f.fighters.filter(q => q.kind === 'monster').map(q => q.mdef.id + ':' + q.maxHp) };
      fs.writeFileSync(process.env.CAPDIR + '/' + row.seed + '-' + id + '.json.gz', zlib.gzipSync(kept));
      fs.appendFileSync(process.env.CAPDIR + '/index.jsonl', JSON.stringify(row) + '\n');
      if (have.finale_crew && have.finale_opening) process.exit(0);
    }
    return x;
  };
  return r;
};
