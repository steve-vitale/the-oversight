'use strict';
// Loaded with `node -r` in both arms, before scripts/goals-probe.js. It only
// watches: who the bearer was killed by, and which fights were begun and how
// they ended. Writes one JSON line a thing to DOUT.
const path = require('path'), fs = require('fs');
const H = require(path.join(process.cwd(), 'scripts/sim-harness.js')), load = H.loadGame;
let done = false;
H.loadGame = async function (o) {
  const r = await load.apply(this, arguments), G = r.Game;
  if (done) return r;
  done = true;
  const log = x => fs.appendFileSync(process.env.DOUT, JSON.stringify(x) + '\n');
  const kinds = f => { const n = { monsters: 0, people: 0, strangers: 0 }; for (const x of f.fighters || []) if (x.kind === 'monster') n.monsters++; else if (x.kind === 'hostile') n[x.alienPid ? 'strangers' : 'people']++; return n; };
  const pd = G.playerDeath;
  G.playerDeath = Object.assign(function (cause) {
    const f = this.tbfight; log({ bearerDown: String(cause), day: this.state.scholar.day, fight: f ? kinds(f) : null });
    return pd.apply(this, arguments);
  }, pd);
  const end = G.tbEnd;
  G.tbEnd = Object.assign(function (result) {
    const f = this.tbfight; if (f && !f.over) log({ fightEnd: String(result), day: this.state.scholar.day, round: f.round, ...kinds(f) });
    return end.apply(this, arguments);
  }, end);
  return r;
};
