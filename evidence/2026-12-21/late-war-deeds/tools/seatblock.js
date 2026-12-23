// full-seat bars missed at the sitting (or at the run's end when it never sat), per policy
const fs = require('fs'); const dir = process.argv[2]; const need = { w1: 5, w2: 5, w3: 4, w4: 3, w5: 2 }; const out = {};
for (const f of fs.readdirSync(dir)) { const o = JSON.parse(fs.readFileSync(dir + '/' + f)); const pol = f.split('-')[0]; const s = o.tp.tl.sit; const sn = s ? s.snap : o.tp.end; const d = sn.seatDetail || {};
  const miss = []; for (const k in need) if ((d[k] | 0) < need[k]) miss.push('wave'); if ((d.contestsN|0) < 3) miss.push('contests'); if ((d.crisesN|0) < 3) miss.push('crises'); if (!/national|global/.test(d.rank||'')) miss.push('rank'); if ((d.stage|0) < 2) miss.push('stage'); if (!d.foodDeeds) miss.push('food'); if ((d.ladderPeakStage|0) < 3) miss.push('ladder'); if (!d.ladderCapstone) miss.push('capstone');
  const u = [...new Set(miss)]; const k = (s ? 'sat ' : 'nosit(day ' + sn.day + ') ') + (u.length ? u.join('+') : 'none');
  (out[pol] = out[pol] || {})[k] = ((out[pol] || {})[k] || 0) + 1; }
console.log(JSON.stringify(out, null, 1));
