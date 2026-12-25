// sum-screen.js <dir> <armX,armY,...> : per-arm table from screen.js outputs (<arm>-<policy>-<seed>.json),
// then ordinal fight pairs for each adjacent arm pair given in PAIRS (env, "L:B,B:AB").
const fs = require('fs'), path = require('path');
const dir = process.argv[2], arms = (process.argv[3] || 'L,B,AB').split(',');
const pairs = (process.env.PAIRS || 'L:B,B:AB,L:AB').split(',').map(s => s.split(':'));
const R = {};
for (const f of fs.readdirSync(dir)) {
  const m = /^([A-Za-z0-9]+)-(capable|playloop)-(\d+)\.json$/.exec(f); if (!m) continue;
  const t = fs.readFileSync(path.join(dir, f), 'utf8').trim(); if (!t.startsWith('{')) continue;
  R[m[1] + '|' + m[2] + '|' + m[3]] = JSON.parse(t);
}
const pols = ['capable', 'playloop', 'both'];
const sel = (arm, pol) => Object.keys(R).filter(k => { const [a, p] = k.split('|'); return a === arm && (pol === 'both' || p === pol); }).map(k => R[k]);
const sum = (a, f) => a.reduce((t, x) => t + (f(x) || 0), 0);
const pct = (a, b) => b ? (100 * a / b).toFixed(1) + '%' : '-';
const lines = [];
const P = s => lines.push(s);
for (const pol of pols) {
  P('\n== ' + pol + ' ==');
  const rows = {};
  for (const arm of arms) {
    const rs = sel(arm, pol); if (!rs.length) continue;
    const trips = [].concat(...rs.map(r => r.trips)); const hw = trips.filter(t => t.turnLeg != null);
    const full = trips.filter(t => t.turnLeg == null && t.end === 'home');
    const fullLegs = sum(full, t => t.legs), fullFood = sum(full, t => t.haul + t.meat), fullNodes = sum(full, t => t.newNodes);
    const cut = sum(hw, t => Math.max(0, (t.dur | 0) - (t.turnLeg | 0)));
    const hurt = [].concat(...rs.map(r => r.hurt));
    const d = [].concat(...rs.map(r => r.deaths));
    const ff = [].concat(...rs.map(r => r.ff)); const walks = [].concat(...rs.map(r => r.walks || []));
    const k = [].concat(...rs.map(r => r.kills));
    const rd = sum(rs, r => r.residentDays);
    const NF = rs.reduce((o, r) => { for (const x in r.nightsFullNeed) o[x] = (o[x] || 0) + r.nightsFullNeed[x]; return o; }, {});
    const N = rs.reduce((o, r) => { for (const x in r.nights) o[x] = (o[x] || 0) + r.nights[x]; return o; }, {});
    const nn = N.full + N.short + N.hungry + N.fasting;
    const late = rs.reduce((o, r) => { const b = (r.nightsBy || {})['d91+'] || {}; for (const x in b) o[x] = (o[x] || 0) + b[x]; return o; }, {});
    const fi = sum(rs, r => r.foodInTotal), fiEx = sum(rs, r => (r.foodIn['Expedition haul'] || 0) + (r.foodIn['Expedition meat'] || 0));
    rows[arm] = {
      runs: rs.length, wins: sum(rs, r => r.won), residentDays: rd,
      personDeaths: sum(rs, r => (r.personDeathList || []).length), deathsAway: d.filter(x => x.away).length, deathsHaven: d.filter(x => !x.away).length,
      diedHomeward: d.filter(x => x.homeward).length, per1000rd: (1000 * sum(rs, r => (r.personDeathList || []).length) / Math.max(1, rd)).toFixed(2),
      w5kills: k.filter(x => x[2] === 5).length, w6kills: k.filter(x => x[2] === 6).length, w4kills: k.filter(x => x[2] === 4).length,
      trips: trips.length, homeward: hw.length, homewardPct: pct(hw.length, trips.length), legsCut: cut,
      tripFood: sum(trips, t => t.haul + t.meat), foodPerFullLeg: (fullFood / Math.max(1, fullLegs)).toFixed(0), estFoodLost: Math.round(cut * fullFood / Math.max(1, fullLegs)),
      newGround: sum(trips, t => t.newNodes), groundPerFullLeg: (fullNodes / Math.max(1, fullLegs)).toFixed(3), estGroundLost: (cut * fullNodes / Math.max(1, fullLegs)).toFixed(1), groundAtEnd: sum(rs, r => r.ground),
      foodIn: fi, foodInExped: fiEx, eaten: N.eaten,
      nights: nn, fed: pct(N.full, nn), short: pct(N.short, nn), hungry: pct(N.hungry, nn), fasting: pct(N.fasting, nn),
      fullNeedFed: pct(NF.full, NF.nights), fullNeedShort: pct(NF.short, NF.nights), fullNeedHungry: pct(NF.hungry, NF.nights), rationed: pct(NF.rationed, NF.nights),
      lateHungry: pct(late.hungry || 0, (late.full || 0) + (late.short || 0) + (late.hungry || 0) + (late.fasting || 0)),
      hurtOut: hurt.length, hurtDiedOut: hurt.filter(h => /died/.test(h.end || '')).length, hurtDiedHomeward: hurt.filter(h => h.end === 'diedHomeward').length,
      hurtFightsLost: sum(hurt, h => h.fightsLost), hurtMeanDist: (sum(hurt, h => h.dist) / Math.max(1, hurt.length)).toFixed(2), hurtMeanLegsToEnd: (sum(hurt, h => h.legsAfter) / Math.max(1, hurt.length)).toFixed(2),
      hurtLegsLeftIfStayed: (sum(hurt, h => h.legsLeft) / Math.max(1, hurt.length)).toFixed(2),
      fights: ff.length, fKill: ff.filter(x => x[3] === 'vKill').length, fFlee: ff.filter(x => x[3] === 'vFlee').length, fDie: ff.filter(x => x[3] === 'vDie').length,
      fFleeNearlyDown: ff.filter(x => x[3] === 'vFlee' && x[6] != null && x[6] <= 0.25).length, fightDeaths: sum(ff, x => x[8]), fightsOnHomeward: ff.filter(x => x[11]).length,
      fightDeathsHomeward: sum(ff.filter(x => x[11]), x => x[8]),
      endReasons: JSON.stringify(rs.reduce((o, r) => { o[r.endReason] = (o[r.endReason] || 0) + 1; return o; }, {})),
      aimReads: walks.length, aimedSign: walks.filter(w => w[2] && w[2] !== 'stale').length, passedThenWalked: walks.filter(w => w[3] > 0).length, passedAll: walks.filter(w => w[4] > 0).length,
      passedSeatShort: walks.filter(w => (w[3] > 0 || w[4] > 0) && w[5] != null && w[5] < 2).length,
      runsPassedSeatShortNoWin: rs.filter(r => !r.won && (r.walks || []).some(w => (w[3] > 0 || w[4] > 0) && w[5] != null && w[5] < 2)).length,
      passedStrongerParty: walks.filter(w => { if (!(w[3] > 0 || w[4] > 0)) return false; const by = {}; for (const sg of w[8] || []) if (sg[2]) { const o = by[sg[0]] = by[sg[0]] || { n: 0, died: 0, hard: 0 }; o.n += sg[2][0] | 0; o.died += sg[2][1] | 0; o.hard = Math.max(o.hard, sg[2][2] | 0); } const minHp = Math.min(...(w[7] || [0])); return Object.values(by).some(o => o.n - o.died <= o.died && w[6] > o.n && minHp > o.hard); }).length,
      signTrips: trips.filter(t => t.sign).length, signTripDeaths: trips.filter(t => t.sign && /died/.test(t.end || '')).length,
    };
  }
  const keys = Object.keys(rows[arms.find(a => rows[a])] || {});
  P('metric'.padEnd(22) + arms.filter(a => rows[a]).map(a => a.padStart(12)).join(''));
  for (const kk of keys) P(kk.padEnd(22) + arms.filter(a => rows[a]).map(a => String(rows[a][kk]).padStart(12)).join(''));
  // per beast (wave >= 4) per arm: n/kill/flee/die/fleeNearlyDown
  const beasts = new Set();
  for (const arm of arms) for (const r of sel(arm, pol)) for (const x of r.ff) if (x[2] >= 4) beasts.add(x[1]);
  P('beast (n kill flee die flee<=25%)');
  for (const b of [...beasts].sort()) P('  ' + b.padEnd(16) + arms.map(arm => { const f = [].concat(...sel(arm, pol).map(r => r.ff)).filter(x => x[1] === b); return (arm + ':' + f.length + '/' + f.filter(x => x[3] === 'vKill').length + '/' + f.filter(x => x[3] === 'vFlee').length + '/' + f.filter(x => x[3] === 'vDie').length + '/' + f.filter(x => x[3] === 'vFlee' && x[6] != null && x[6] <= 0.25).length).padEnd(24); }).join(''));
}
// ordinal pairs: the kth fight with beast b in seed s, policy p, in arm X vs the same in arm Y.
P('\n== fights left that the other arm won (kth fight with the same beast, same seed and bot; all beasts) ==');
for (const [X, Y] of pairs) {
  const by = {}; let xLeftYWon = 0, yLeftXWon = 0, matched = 0;
  for (const k of Object.keys(R)) {
    const [a, p, s] = k.split('|'); if (a !== X) continue; const ry = R[Y + '|' + p + '|' + s]; if (!ry) continue;
    const g = (r) => { const o = {}; for (const x of r.ff) (o[x[1]] = o[x[1]] || []).push(x); return o; };
    const gx = g(R[k]), gy = g(ry);
    for (const b of Object.keys(gx)) { const fx = gx[b], fy = gy[b] || []; for (let i = 0; i < Math.min(fx.length, fy.length); i++) {
      matched++; const e = (by[b] = by[b] || [0, 0, 0]); e[2]++;
      if (fx[i][3] === 'vFlee' && fy[i][3] === 'vKill') { xLeftYWon++; e[0]++; }
      if (fy[i][3] === 'vFlee' && fx[i][3] === 'vKill') { yLeftXWon++; e[1]++; } } }
  }
  P(X + ' vs ' + Y + ': matched fights ' + matched + '; ' + X + ' left, ' + Y + ' won: ' + xLeftYWon + '; ' + Y + ' left, ' + X + ' won: ' + yLeftXWon);
  for (const b of Object.keys(by).sort()) if (by[b][0] || by[b][1]) P('  ' + b.padEnd(16) + X + ' left/' + Y + ' won ' + by[b][0] + ', ' + Y + ' left/' + X + ' won ' + by[b][1] + ' (of ' + by[b][2] + ')');
}
console.log(lines.join('\n'));
