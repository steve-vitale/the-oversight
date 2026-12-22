// r5: per run, the sitting: seat, oracle result per door, the late-war facts, and an offline
// re-weighting (price delta only; door reads not modelled) for candidate weight sets.
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const dir = process.argv[2];
const B = { lateKills: [[10,3],[6,2],[3,1],[1,0],[0,-3]], veterans: [[4,3],[2,1],[1,0],[0,-3]] };
const band = (f, n) => { for (const [a, p] of B[f]) if (n >= a) return p; return 0; };
const SETS = JSON.parse(process.argv[3] || '{}');
function facts(raw, W) {
  if (!raw) return null;
  const living = new Set(raw.living.map(String)), by = {};
  for (const id of raw.killers) if (living.has(String(id))) (by[id] = by[id] || new Set()).add('kill');
  for (const [who, d, w] of raw.d) if (w >= 4 && living.has(String(who))) (by[who] = by[who] || new Set()).add(d);
  let vets = 0; for (const id in by) { let p = 0; for (const d of by[id]) p += W.veteranDeeds[d] ?? 1; if (p >= W.veteranNeeds) vets++; }
  let a = 0; for (const [how, w] of raw.a) if (w >= 4) a += (W.answeredPoints[how] ?? 1) * (w >= 5 ? 2 : 1);
  return { vets, ansDeeds: Math.floor(a) };
}
const rows = [];
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json'))) {
  const o = JSON.parse(fs.readFileSync(path.join(dir, f)));
  const tp = o.tp, sit = tp.tl.sit, or = tp.tl.oracle;
  const s = sit ? sit.snap : null;
  const r = { f, pol: f.split('-')[0], seed: +f.split('-')[2], sat: !!sit, day: sit && sit.day, seat: sit && sit.seat,
    won: !!(tp.runEndFull && tp.runEndFull.reason === 'table-won'),
    result: tp.table.result, end: o.over ? (tp.runEndFull ? tp.runEndFull.reason : '?') : 'going',
    oracleWin: or ? or.win : null, oracleMargin: or ? or.margin : null, oracleDoors: or ? (or.doors || []).map(d => d.door + ':' + (d.win ? 'W' : d.margin)).join(' ') : null,
    lw: s && s.lw ? { vets: s.lw.vets, ans: s.lw.ans, kinds: s.lwDeedKinds } : null, k45: s && s.kills45,
    terms: sit ? (sit.doors.find(d => d.earned) || {}).terms : null,
    endKinds: tp.end.lwDeedKinds, endAns: tp.end.lw && tp.end.lw.ans,
    seatDetail: s && s.seatDetail ? (({w1,w2,w3,w4,w5,contestsN,crisesN,rank,stage})=>({w1,w2,w3,w4,w5,contestsN,crisesN,rank,stage}))(s.seatDetail) : null };
  if (s && s.lwRaw) {
    r.alt = {};
    const base = facts(s.lwRaw, SETS.cur);
    for (const k of Object.keys(SETS)) { const x = facts(s.lwRaw, SETS[k]); const lk = (s.lw.ans.kills) + x.ansDeeds;
      r.alt[k] = { vets: x.vets, lateKills: lk, dPrice: band('veterans', x.vets) + band('lateKills', lk) - band('veterans', base.vets) - band('lateKills', s.lw.ans.kills + base.ansDeeds) };
      if (or && or.margin != null) r.alt[k].estWin = or.win || (or.margin + r.alt[k].dPrice >= 0); }
  }
  rows.push(r);
}
rows.sort((a, b) => a.pol.localeCompare(b.pol) || a.seed - b.seed);
if (process.argv[4]) fs.writeFileSync(process.argv[4], JSON.stringify(rows));
for (const pol of [...new Set(rows.map(r => r.pol))]) {
  const R = rows.filter(r => r.pol === pol);
  console.log(`\n== ${pol}: ${R.length} runs, ${R.filter(r => r.sat).length} sat, won ${R.filter(r => r.won).length}, oracle-winnable ${R.filter(r => r.oracleWin).length}`);
  for (const r of R) console.log(r.seed, r.sat ? `d${r.day} ${r.seat}` : 'no-sit', 'won=' + r.won, 'or=' + r.oracleWin + '/' + r.oracleMargin, 'k45=' + r.k45, 'lw=' + JSON.stringify(r.lw), 'endKinds=' + JSON.stringify(r.endKinds), 'endAns=' + JSON.stringify(r.endAns), r.alt ? 'alt=' + JSON.stringify(r.alt) : '', r.end ? 'end=' + r.end : '');
  for (const k of Object.keys(SETS)) console.log(`  ${k}: estWins ${R.filter(r => r.alt && r.alt[k] && r.alt[k].estWin).length}`);
}
