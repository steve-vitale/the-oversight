// node agg.js [outBase]: paired A (lead/live-merge 63d2385897) vs B (agent/w11-ammo) per policy
const fs = require('fs'), path = require('path');
const OB = process.argv[2] || path.join(__dirname, 'out');
const load = tag => { const o = {}; const d = path.join(OB, tag); for (const f of fs.readdirSync(d).filter(f => f.endsWith('.json'))) { const r = JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')); o[r.policy + ':' + r.seed] = r; } return o; };
const A = load('A'), B = load('B');
const mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const sd = a => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / Math.max(1, a.length - 1)); };
const r4 = x => +x.toFixed(4);
const out = {};
for (const p of ['capable', 'playloop']) {
  const keys = Object.keys(A).filter(k => k.startsWith(p + ':') && B[k]).sort();
  const row = (name, f) => {
    const pr = keys.map(k => [f(A[k]), f(B[k])]).filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b));
    const d = pr.map(([a, b]) => b - a), se = sd(d) / Math.sqrt(d.length || 1);
    return { name, n: pr.length, before: r4(mean(pr.map(x => x[0]))), after: r4(mean(pr.map(x => x[1]))), diff: r4(mean(d)), ci95: [r4(mean(d) - 2 * se), r4(mean(d) + 2 * se)], up: d.filter(x => x > 0).length, down: d.filter(x => x < 0).length };
  };
  const ends = R => { const c = {}; for (const k of keys) { const e = R[k].runEnd || (R[k].communityLost ? 'lost' : 'alive at day 90'); c[e] = (c[e] || 0) + 1; } return c; };
  const sources = new Set(); for (const k of keys) for (const s of Object.keys(Object.assign({}, A[k].stock, B[k].stock))) sources.add(s);
  const food = [...sources].map(s => row('food: ' + s, x => (x.stock || {})[s] || 0)).filter(r => r.before || r.after).sort((a, b) => (b.before + b.after) - (a.before + a.after));
  const causes = R => { const c = {}; for (const k of keys) for (const d of R[k].ammoCensus.playerDeaths) c[d.cause] = (c[d.cause] || 0) + 1; return c; };
  const sum = (R, f) => keys.reduce((t, k) => t + f(R[k]), 0);
  const ctr = (R, name) => sum(R, x => (x.ammoCounters || {})[name] || 0);
  out[p] = {
    pairs: keys.length,
    runEnd: { before: ends(A), after: ends(B) },
    villageLost: { before: keys.filter(k => A[k].communityLost).length, after: keys.filter(k => B[k].communityLost).length },
    rows: [
      row('resident-days', x => x.residentDays),
      row('hungry share (resident-days at hunger 80+)', x => x.residentDays ? x.hungry / x.residentDays : NaN),
      row('kills: fights won', x => (x.combat || {}).won || 0),
      row('kills: hunt kills (carcasses)', x => x.ammoCensus.huntKills),
      row('kills: total', x => ((x.combat || {}).won || 0) + x.ammoCensus.huntKills),
      row('solo deaths (bearer, fight cause, no living ally)', x => x.ammoCensus.soloDeaths),
      row('bearer deaths (all causes)', x => x.ammoCensus.playerDeaths.length),
      row('human deaths', x => x.humanDeaths),
      row('days owning a ranged weapon', x => x.ammoCensus.rangedDays),
      row('days a ranged weapon is dry', x => x.ammoCensus.dryDays),
      row('days armed only with dry ranged weapons', x => x.ammoCensus.dryOnlyDays),
      row('mean stones carried / day', x => x.ammoCensus.ammoSum.stone / Math.max(1, x.ammoCensus.days)),
      row('mean arrows carried / day', x => x.ammoCensus.ammoSum.arrow / Math.max(1, x.ammoCensus.days)),
      row('mean bolts carried / day', x => x.ammoCensus.ammoSum.bolt / Math.max(1, x.ammoCensus.days)),
      row('fight shots spent', x => x.ammoCensus.shotsSpent),
      row('food total (kcal in)', x => Object.values(x.stock || {}).reduce((t, v) => t + v, 0)),
    ],
    food,
    bearerDeathCauses: { before: causes(A), after: causes(B) },
    botAmmo: { takes: ctr(B, 'ammoTakes'), stonesTaken: ctr(B, 'ammoTaken_stone'), crafts: ctr(B, 'ammoCrafts'), craftTries: ctr(B, 'ammoCraftTries'), takeUnfair: ctr(B, 'ammoTakeUnfair'), lowSeen: ctr(B, 'ammoLowSeen'), stillDry: ctr(B, 'ammoStillDry'), stashKept: ctr(B, 'plStashKeptAmmo'), readyNoAmmoBefore: ctr(A, 'plReadyNoAmmo'), readyNoAmmoAfter: ctr(B, 'plReadyNoAmmo') },
    errors: { before: sum(A, x => x.ammoCensus.errors.length), after: sum(B, x => x.ammoCensus.errors.length) },
    identical: keys.filter(k => JSON.stringify(Object.assign({}, A[k], { ammoCounters: 0 })) === JSON.stringify(Object.assign({}, B[k], { ammoCounters: 0 }))).length,
  };
}
console.log(JSON.stringify(out, null, 1));
