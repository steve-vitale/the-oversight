// fullprice-analyze-a: reads corpus dir (argv[2]) sim-fullprice-a-b-{fullprice,trust}-<seed>.json
// Prints classification + wall JSON; writes sim-fullprice-a-analysis.json beside corpus parent if argv[3].
'use strict';
const fs = require('fs'); const path = require('path');
const { classifyVillage } = require('./fullprice-classify-a');
const dir = process.argv[2];
const seeds = [281101,281102,281103,281104,281105,281106,281107,281108];
const out = { seeds: {}, wall: {}, termTotals: {}, unclassified: 0, classified: 0 };
let natEver=0, lesserPriced=0, fullPriced=0, lesserSat=0, fullSat=0, wins=0, people=0, lost=0, exiled=0;
const days=[]; const finalRank={}; let w4f=0,w5f=0;
for (const seed of seeds) {
  const fp = JSON.parse(fs.readFileSync(path.join(dir, `sim-fullprice-a-b-fullprice-${seed}.json`), 'utf8'));
  const tr = JSON.parse(fs.readFileSync(path.join(dir, `sim-fullprice-a-b-trust-${seed}.json`), 'utf8'));
  const c = tr.census || {};
  const rows = fp.daily || [];
  const cls = classifyVillage(rows);
  const last = rows[rows.length-1] || {};
  const lesserSatDay = rows.some(r=>r.tableDone) && cls.fullDay==null ? (rows.find(r=>r.tableDone)||{}).day : null;
  out.seeds[seed] = { cls, rows: rows.length, finalRank: last.rank, finalSeat: last.seat,
    day: c.day, popAlive: c.popAlive, deaths: (c.deathCensus||{}).deaths ?? null,
    byCause: (c.deathCensus||{}).byCause || {}, won: !!c.won, over: !!c.over,
    teleOnly: (c.deathCensus||{}).teleOnly, booksClose: (c.deathCensus||{}).booksClose,
    fightsByWave: tr.fightsByWave || {}, envUnset: Object.values(fp.envState||{}).every(v=>String(v).startsWith('unset')),
    ladderEnd: last.ladder, deedEnd: last.deed, capstonesEnd: last.capstones, delivered: cls.delivered,
    standingEnd: last.standing, veteransEnd: last.veterans, lesserSatDay };
  if (cls.nationalDay!=null) natEver++;
  if (cls.lesserDay!=null) lesserPriced++;
  if (cls.fullDay!=null) fullPriced++;
  if (lesserSatDay!=null) lesserSat++;
  if (cls.verdict==='priced-full-sat') fullSat++;
  if (c.won) wins++;
  people += c.popAlive||0; lost += (c.deathCensus||{}).deaths||0;
  if (rows.some(r=>r.exiled)) exiled++;
  days.push(c.day||0); finalRank[last.rank]=(finalRank[last.rank]||0)+1;
  w4f += (tr.fightsByWave||{})['4']||0; w5f += (tr.fightsByWave||{})['5']||0;
  for (const [t,n] of Object.entries(cls.termCounts)) out.termTotals[t]=(out.termTotals[t]||0)+n;
  if (cls.unclassified) out.unclassified++; else out.classified++;
}
days.sort((a,b)=>a-b);
out.wall = { nationalEver: natEver, finalRank, lesserPriced, fullPriced, lesserSat, fullSat, wins,
  wave4Fights: w4f, wave5Fights: w5f, medianDay: days[3]+(days[4]-days[3])/2, days, peopleLiving: people, lost, exiled };
out.dominant = Object.entries(out.termTotals).sort((a,b)=>b[1]-a[1]);
console.log(JSON.stringify(out, null, 1));
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 1));
