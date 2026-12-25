'use strict';
// node -r hookdeadly.js scripts/goals-probe.js. OLD=1 plays the rule as it was at
// 73d77a9159: the danger word read raw, so `deadly` is neither hard nor medium.
// Otherwise it only counts what each kind of village hunt brought in, by animal.
const path = require('path'), fs = require('fs');
const H = require(path.join(process.cwd(), 'scripts/sim-harness.js')), load = H.loadGame;
let done = false;
H.loadGame = async function () {
  const r = await load.apply(this, arguments), G = r.Game;
  if (done) return r; done = true;
  if (process.env.OLD) G.huntHardness = a => a && a.difficulty;
  const by = { own: {}, asked: {} }, add = (k, id, kcal, n) => { const o = by[k][id] || (by[k][id] = [0, 0]); o[0] += n; o[1] += Math.round(kcal); };
  const t = G.takeGameNear;
  G.takeGameNear = function (vid, x, y, role) {
    const out = t.apply(this, arguments);
    if (role === 'hunt' && out.takes > 0) {
      const got = String(out.what).split(', ').map(s => { const m = /^(\d+) (.*)$/.exec(s), n = m ? +m[1] : 1, nm = m ? m[2] : s; return { n, a: this.data.animals.find(q => (q.name || q.id) === nm) }; });
      const sum = got.reduce((q, g) => q + (g.a ? g.a.calories * g.n : 0), 0) || 1;
      for (const g of got) if (g.a) add('own', g.a.id, out.kcal * g.a.calories * g.n / sum, g.n);
    }
    return out;
  };
  const v = G.villagerHuntResolve;
  G.villagerHuntResolve = function () { const o = v.apply(this, arguments); if (o && o.kcal > 0 && o.aid) add('asked', o.aid, o.kcal, 1); return o; };
  process.on('exit', () => fs.writeFileSync(process.env.DOUT, JSON.stringify(by)));
  return r;
};
