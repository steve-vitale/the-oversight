// Preload for scripts/goals-probe.js, read-only: the whole saved game the moment before each fight with a person opens while two or more of ours are with the bearer.
const path = require('path'), fs = require('fs'), zlib = require('zlib'), H = require(path.join(process.cwd(), 'scripts/sim-harness.js')), o = H.loadGame; let n = 0;
H.loadGame = async function () {
  const r = await o.apply(this, arguments), G = r.Game, S = G.apStartEncounter;
  G.apStartEncounter = function (pid, opts) {
    let kept = null; const busy = G.tbfight && !G.tbfight.over;
    if (!busy) { G.syncRun(); kept = JSON.stringify(G.state); }
    const x = S.apply(this, arguments), f = G.tbfight;
    if (kept && x && f && !f.over) {
      const ours = f.fighters.filter(q => q.kind === 'villager' || q.kind === 'ally').length;
      if (ours >= 2) { const name = process.env.SEEDNOW + '-' + (++n); fs.writeFileSync(process.env.CAPDIR + '/' + name + '.json.gz', zlib.gzipSync(kept));
        fs.appendFileSync(process.env.CAPDIR + '/index.jsonl', JSON.stringify({ name, day: G.state.scholar.day, pid, opts: opts || null, ours, known: !!G.apKnowsAlien(pid) }) + '\n'); }
    }
    return x;
  };
  return r;
};
