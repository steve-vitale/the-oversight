// tributeroster-analyze-a: reads corpus dir (argv[2])
// sim-tributeroster-a-b-{vetpair,fullprice,vetkill,deathcensus,trust}-<seed>.json
// Prints classification + wall JSON; writes analysis JSON if argv[3].
'use strict';
const fs = require('fs'); const path = require('path');
const { classifySeed } = require('./vetpair-classify-a');
const dir = process.argv[2];
const seeds = [286101, 286102, 286103, 286104, 286105, 286106, 286107, 286108];
const out = { seeds: {}, wall: {}, classCounts: {}, unclassified: 0, classified: 0 };
let natEver = 0, lesserPriced = 0, fullPriced = 0, lesserSat = 0, fullSat = 0, wins = 0, people = 0, lost = 0, exiled = 0;
const days = []; const finalRank = {}; let w4f = 0, w5f = 0, w4k = 0, w5k = 0, pairSeeds = 0;
for (const seed of seeds) {
  const rd = (kind) => JSON.parse(fs.readFileSync(path.join(dir, `sim-tributeroster-a-b-${kind}-${seed}.json`), 'utf8'));
  const vp = rd('vetpair'), fp = rd('fullprice'), vk = rd('vetkill'), dc = rd('deathcensus'), tr = rd('trust');
  const c = tr.census || {};
  const cls = classifySeed({
    daily: vp.daily || [], fullpriceDaily: fp.daily || [],
    waveKillLog: vk.waveKillLog || [], scholarVidsByDay: vk.scholarVidsByDay || {},
    deaths: dc.deaths || [], finalRoster: vk.finalRoster || [], endDay: c.day,
  });
  const rows = fp.daily || [];
  const last = rows[rows.length - 1] || {};
  const nationalDay = (rows.find(r => r.rank === 'national' || r.rank === 'global') || {}).day ?? null;
  const deliveredRow = rows.find(r => r.delivered) || null;
  const envUnset = Object.values(vp.envState || {}).every(v => String(v).startsWith('unset'));
  if (!envUnset) { cls.problems.push('env-not-unset'); cls.unclassified = true; }
  let tributeLines = [];
  try { tributeLines = fs.readFileSync(path.join(dir, `sim-tributeroster-a-b-capture-${seed}.txt`), 'utf8').split('\n').filter(l => l.includes('THE TRIBUTE')); } catch (e) {}
  out.seeds[seed] = { tributeLines,
    cls, nationalDay,
    delivered: deliveredRow ? { kind: deliveredRow.delivered, day: deliveredRow.day } : null,
    finalRank: last.rank, finalSeat: last.seat, day: c.day, popAlive: c.popAlive,
    deaths: (c.deathCensus || {}).deaths ?? null, byCause: (c.deathCensus || {}).byCause || {},
    personDeaths: (dc.deaths || []).map(d => ({ name: d.name, vid: d.vid, day: d.day, cause: d.cause })),
    won: !!c.won, over: !!c.over,
    teleOnly: (c.deathCensus || {}).teleOnly, booksClose: (c.deathCensus || {}).booksClose,
    fightsByWave: tr.fightsByWave || {}, envUnset,
    stall199Days: rows.filter(r => r.standing && r.standing.gatedDerived === 199).length,
    veteransShortDays: rows.filter(r => r.capstones && r.capstones.military_tribute
      && r.capstones.military_tribute.reason === 'veterans-short').length,
  };
  if (nationalDay != null) natEver++;
  if (cls.lesserPricedDay != null) lesserPriced++;
  if (cls.fullPricedDay != null) fullPriced++;
  if (cls.satDay != null && cls.fullPricedDay == null) lesserSat++;
  if (cls.satDay != null && cls.fullPricedDay != null && cls.satDay >= cls.fullPricedDay) fullSat++;
  if (c.won) wins++;
  people += c.popAlive || 0; lost += (c.deathCensus || {}).deaths || 0;
  if (rows.some(r => r.exiled)) exiled++;
  days.push(c.day || 0); finalRank[last.rank] = (finalRank[last.rank] || 0) + 1;
  w4f += (tr.fightsByWave || {})['4'] || 0; w5f += (tr.fightsByWave || {})['5'] || 0;
  w4k += cls.killsW4; w5k += cls.killsW5;
  if (cls.pairFirstDay != null) pairSeeds++;
  out.classCounts[cls.class] = (out.classCounts[cls.class] || 0) + 1;
  if (cls.unclassified) out.unclassified++; else out.classified++;
}
days.sort((a, b) => a - b);
out.wall = { nationalEver: natEver, finalRank, lesserPriced, fullPriced, lesserSat, fullSat, wins,
  wave4Fights: w4f, wave5Fights: w5f, wave4Kills: w4k, wave5Kills: w5k, pairSeeds,
  medianDay: days[3] + (days[4] - days[3]) / 2, days, peopleLiving: people, lost, exiled };
console.log(JSON.stringify(out, null, 1));
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 1));
