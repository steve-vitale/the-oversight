// Re-reads the recorded offers through the game's own confrontCfg (w13 r4).
const fs = require('fs'), path = require('path');
const ROOT = process.env.ROOT || path.resolve(__dirname, '../../../..'), dir = process.argv[2];
const { loadGame } = require(path.join(ROOT, 'scripts/sim-harness'));
(async () => {
  const { Game: G } = await loadGame({ seed: 7 });
  const C = G.confrontCfg();
  const offers = []; for (const f of fs.readdirSync(dir).filter(f => /\.json$/.test(f))) { const R = JSON.parse(fs.readFileSync(path.join(dir, f))); for (const o of R.offers) offers.push(Object.assign({ pol: R.pol }, o)); }
  const lean = (o, t) => C.base + (o.honest >= 0 ? C.honestYes : C.honestNo) + o.trust * C.trustPer + (C.temper[t] || 0) + Math.min(C.grownCap, Math.max(0, o.dist - 1) * C.grownPer);
  const TS = Object.keys(C.temper);
  const rate = (L, t) => L.length ? L.filter(o => lean(o, t || o.temper) >= 0).length / L.length : null;
  const anyT = L => TS.reduce((s, t) => s + rate(L, t), 0) / TS.length;
  const B = { all: () => 1, 'typical (honest view, trust 75-90)': o => o.honest >= 0 && o.trust >= 75 && o.trust <= 90, 'honest view +': o => o.honest >= 0, 'honest view -': o => o.honest < 0, 'trust <75': o => o.trust < 75, 'trust 75-90': o => o.trust >= 75 && o.trust <= 90, 'trust 91+': o => o.trust > 90, 'distortion <=5': o => o.dist <= 5, 'distortion 6-11': o => o.dist >= 6 && o.dist <= 11, 'distortion 12+': o => o.dist >= 12 };
  const out = { cfg: C, n: offers.length, byCause: {}, byTemper: {}, byPolicy: {} };
  for (const [k, f] of Object.entries(B)) { const L = offers.filter(f); out.byCause[k] = { n: L.length, asPlayed: +rate(L).toFixed(3), anyTemper: +anyT(L).toFixed(3) }; }
  for (const t of TS) out.byTemper[t] = +rate(offers, t).toFixed(3);
  for (const p of ['playloop', 'capable']) { const L = offers.filter(o => o.pol === p); out.byPolicy[p] = { n: L.length, asPlayed: +rate(L).toFixed(3) }; }
  console.log(JSON.stringify(out, null, 1));
})();
