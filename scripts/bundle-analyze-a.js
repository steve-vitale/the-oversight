// bundle-analyze-a: reads corpus dir (argv[2]) sim-bundle-a-b-{bundle,trust}-<seed>.json
// Prints classification + wall JSON; writes analysis JSON if argv[3].
'use strict';
const fs = require('fs'); const path = require('path');
const { classifyFeast, classifyCharter, timing } = require('./bundle-classify-a');
const { classifyVillage } = require('./fullprice-classify-a');
const dir = process.argv[2];
const seeds = (process.env.SEEDS ? process.env.SEEDS.split(',').map(Number)
  : [284101,284102,284103,284104,284105,284106,284107,284108]);
const out = { seeds: {}, wall: {}, feastClasses: {}, charterClasses: {}, unclassified: 0, classified: 0 };
let natEver=0, lesserPriced=0, fullPriced=0, lesserSat=0, fullSat=0, wins=0, people=0, lost=0, exiled=0;
const days=[]; const finalRank={}; let w4f=0,w5f=0;
for (const seed of seeds) {
  const bp = JSON.parse(fs.readFileSync(path.join(dir, `sim-bundle-a-b-bundle-${seed}.json`), 'utf8'));
  const tr = JSON.parse(fs.readFileSync(path.join(dir, `sim-bundle-a-b-trust-${seed}.json`), 'utf8'));
  const c = tr.census || {};
  const rows = bp.daily || [];
  const feast = classifyFeast(rows, bp.attempts);
  const charter = classifyCharter(rows, bp.attempts);
  const fp = classifyVillage(bp.fullpriceDaily || []);
  const t = timing(rows);
  const last = rows[rows.length-1] || {};
  const lesserSatDay = t.satDay != null && t.fullPricedDay == null ? t.satDay : null;
  out.seeds[seed] = { feast, charter, timing: t, rows: rows.length,
    attemptsByFn: (bp.attempts||[]).reduce((m,a)=>{m[a.fn]=(m[a.fn]||0)+1;return m;},{}),
    finalRank: last.rank, finalSeat: last.seat, day: c.day, popAlive: c.popAlive,
    deaths: (c.deathCensus||{}).deaths ?? null, byCause: (c.deathCensus||{}).byCause || {},
    won: !!c.won, over: !!c.over, teleOnly: (c.deathCensus||{}).teleOnly,
    booksClose: (c.deathCensus||{}).booksClose, fightsByWave: tr.fightsByWave || {},
    envUnset: Object.values(bp.envState||{}).every(v=>String(v).startsWith('unset')),
    fullpriceVerdict: fp.verdict, delivered: fp.delivered, lesserSatDay };
  out.feastClasses[feast.verdict] = (out.feastClasses[feast.verdict]||0)+1;
  out.charterClasses[charter.verdict] = (out.charterClasses[charter.verdict]||0)+1;
  if (feast.unclassified || charter.unclassified) out.unclassified++; else out.classified++;
  if (t.nationalRankDay != null) natEver++;
  if (t.lesserPricedDay != null) lesserPriced++;
  if (t.fullPricedDay != null) fullPriced++;
  if (lesserSatDay != null) lesserSat++;
  if (fp.verdict === 'priced-full-sat') fullSat++;
  if (c.won) wins++;
  people += c.popAlive||0; lost += (c.deathCensus||{}).deaths||0;
  if (rows.some(r=>r.exiled)) exiled++;
  days.push(c.day||0); finalRank[last.rank]=(finalRank[last.rank]||0)+1;
  w4f += (tr.fightsByWave||{})['4']||0; w5f += (tr.fightsByWave||{})['5']||0;
}
days.sort((a,b)=>a-b);
out.wall = { nationalEver: natEver, finalRank, lesserPriced, fullPriced, lesserSat, fullSat, wins,
  wave4Fights: w4f, wave5Fights: w5f,
  medianDay: days.length ? days[Math.floor((days.length-1)/2)] + (days.length%2?0:(days[days.length/2]-days[days.length/2-1])/2) : null,
  days, peopleLiving: people, lost, exiled };
console.log(JSON.stringify(out, null, 1));
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 1));
