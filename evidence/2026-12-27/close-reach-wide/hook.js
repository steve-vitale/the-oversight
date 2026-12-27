'use strict';
// Loaded with `node -r` in both arms, before scripts/goals-probe.js. It only
// watches: the bearer going down (and in what fight), the people of Haven who
// stood with them and died in a fight (counted once, when the fight ends or
// the bearer falls), and how each fight ended. One JSON line a thing to DOUT.
const path = require('path'), fs = require('fs');
const H = require(path.join(process.cwd(), 'scripts/sim-harness.js')), load = H.loadGame;
let done = false;
H.loadGame = async function () {
  const r = await load.apply(this, arguments), G = r.Game;
  if (done) return r;
  done = true;
  const log = x => fs.appendFileSync(process.env.DOUT, JSON.stringify(x) + '\n');
  const kinds = f => { const n = { monsters: 0, people: 0, strangers: 0, ids: [] }; for (const x of f.fighters || []) if (x.kind === 'monster') { n.monsters++; n.ids.push([(x.mdef || {}).id || x.monsterId || x.id, G.fighterSize ? G.fighterSize(x) : 1]); } else if (x.kind === 'hostile') n[x.alienPid ? 'strangers' : 'people']++; return n; };
  const seen = new WeakMap();
  const helpersDead = f => { const s = seen.get(f) || new Set(); seen.set(f, s); const out = []; for (const x of f.fighters || []) if ((x.kind === 'villager' || x.kind === 'ally') && !x.alive && !x.fled && !s.has(x.key)) { s.add(x.key); out.push(x.villagerId || x.key); } return out; };
  const pd = G.playerDeath;
  G.playerDeath = Object.assign(function (cause) {
    const f = this.tbfight; log({ bearerDown: String(cause), day: this.state.scholar.day, inFight: !!(f && !f.over), fight: f ? kinds(f) : null, helpersDead: f ? helpersDead(f) : [] });
    return pd.apply(this, arguments);
  }, pd);
  const end = G.tbEnd;
  G.tbEnd = Object.assign(function (result) {
    const f = this.tbfight; if (f && !f.over) log({ fightEnd: String(result), day: this.state.scholar.day, round: f.round, ...kinds(f), helpersDead: helpersDead(f) });
    return end.apply(this, arguments);
  }, end);
  return r;
};
