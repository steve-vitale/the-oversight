// stallprobe-analyze-20261204.js — known-stall probe analyzer
// (arm sim-stallprobe-a). DIAG verdict per prereg; propose score
// distribution emitted. Usage: RUN=stallprobe node scripts/stallprobe-analyze-20261204.js
'use strict';
const path = require('path');
const fs = require('fs');
const REPO = path.join(__dirname, '..');
const RUN = process.env.RUN || 'stallprobe';
const DIR = path.join(REPO, 'evidence', '2026-12-04', 'perseed-stallprobe-a');
const TPA = require(path.join(__dirname, 'talkpair-analyze-20261128'));
const SSA = require(path.join(__dirname, 'stallscreen-analyze-20261128'));

const KNOWN_SEEDS = [150261, 150270, 150274];
const FRESH_SEEDS = [150401, 150402, 150403, 150404, 150405];

function load(mode) {
  const out = {};
  fs.readdirSync(DIR).filter(function (f) { return f.indexOf('-' + RUN + '-' + mode + '.json') !== -1; }).forEach(function (f) {
    const j = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
    out[j.seed] = j;
  });
  return out;
}

function analyzeSeedStallprobe(j) {
  const r = TPA.analyzeSeedTalkpair(j);
  r.judgments = SSA.judgmentBands(j);
  r.linkTotal = (j.linkTotal != null ? j.linkTotal : null);
  r.sweetenScores = (((j.counter || {}).judgments) || [])
    .filter(function (x) { return x.caller === 'answerCounter-sweeten'; })
    .map(function (x) { return { day: x.day, score: x.score, targetId: x.targetId }; });
  r.freshCounterEvents = (((j.counter || {}).propose) || [])
    .filter(function (p) { return p.kind === 'fresh-counter'; })
    .map(function (p) { return { day: p.day, target: p.targetName, targetId: p.villageId }; });
  r.proposeScores = (((j.counter || {}).judgments) || [])
    .filter(function (x) { return x.caller === 'proposeLink'; })
    .map(function (x) { return { day: x.day, score: x.score, targetId: x.targetId }; });
  r.deaths.villager = r.deaths.total - (r.deaths.player || 0);
  return r;
}

function sum(perSeed, fn) { return perSeed.reduce(function (t, s) { return t + (fn(s) || 0); }, 0); }
function villagerDeaths(s) { return s.deaths.villager != null ? s.deaths.villager : s.deaths.total - (s.deaths.player || 0); }

// Frozen DIAG verdict (prereg). Pure over per-seed rows.
// GO: >=2/3 stall seeds stage counter or stall (fresh + maxPend>30)
// talk-only. NO-GO: 0/3 stage/stall AND all stall-seed propose
// scores >54. Else MIXED. No re-scoring.
function judgeDiag(perSeedPaired, perSeedTalkonly, knownSeeds, freshSeeds) {
  knownSeeds = knownSeeds || KNOWN_SEEDS;
  const bySeed = function (rows, seed) { return rows.filter(function (x) { return x.seed === seed; })[0] || null; };
  const stallDetail = knownSeeds.map(function (seed) {
    const t = bySeed(perSeedTalkonly, seed);
    const staged = !!(t && t.counter && t.counter.fresh > 0);
    const stalled = !!(t && staged && t.maxPendingDays > 30);
    const scores = t ? (t.proposeScores || []).map(function (x) { return x.score; }) : [];
    return { seed: seed, staged: staged, stalled: stalled, maxPendingDays: t ? t.maxPendingDays : null,
      freshCounters: t ? t.counter.fresh : null, proposeScores: scores,
      allAbove54: scores.length > 0 && scores.every(function (x) { return x != null && x > 54; }) };
  });
  const stagedOrStalled = stallDetail.filter(function (d) { return d.staged || d.stalled; }).length;
  let verdict;
  if (stagedOrStalled >= 2) verdict = 'DIAG-GO';
  else if (stagedOrStalled === 0 && stallDetail.every(function (d) { return d.allAbove54; })) verdict = 'DIAG-NO-GO';
  else verdict = 'DIAG-MIXED';
  const stallSeeds = perSeedTalkonly.filter(function (x) { return x.counter.fresh > 0 && x.maxPendingDays > 30; }).map(function (x) { return x.seed; });
  const uncleared = stallSeeds.filter(function (seed) {
    const q = bySeed(perSeedPaired, seed);
    return !q || q.counter.stalledAtEnd || q.maxPendingDays > 30 || q.answers.answerCalls < 1;
  });
  function rates(rows) {
    const vd = sum(rows, function (x) { return x.days; });
    return { villageDays: vd,
      total: sum(rows, function (x) { return x.deaths.total; }),
      villager: sum(rows, villagerDeaths),
      starvation: sum(rows, function (x) { return x.deaths.starvation; }),
      starvationPer100: vd ? (sum(rows, function (x) { return x.deaths.starvation; }) / vd) * 100 : null,
      per100: vd ? (sum(rows, function (x) { return x.deaths.total; }) / vd) * 100 : null,
      villagerPer100: vd ? (sum(rows, villagerDeaths) / vd) * 100 : null,
      median: TPA.median(rows.map(function (x) { return x.days; })) };
  }
  return { verdict: verdict, stallDetail: stallDetail, stagedOrStalled: stagedOrStalled,
    stallSeeds: stallSeeds, uncleared: uncleared,
    pairedSecond: perSeedPaired.filter(function (x) { return x.secondLinkFormed; }).length,
    talkonlySecond: perSeedTalkonly.filter(function (x) { return x.secondLinkFormed; }).length,
    pairedViaRaise: sum(perSeedPaired, function (x) { return x.secondLinksViaRaise; }),
    talkonlyViaRaise: sum(perSeedTalkonly, function (x) { return x.secondLinksViaRaise; }),
    pairedAnswers: sum(perSeedPaired, function (x) { return x.answers.answerCalls; }),
    rates: { paired: rates(perSeedPaired), talkonly: rates(perSeedTalkonly) } };
}

function wallOf(perSeed) {
  return {
    wins: perSeed.filter(function (s) { return s.won; }).length,
    national: perSeed.filter(function (s) { return s.scaleRank === 'national' || s.scaleRank === 'global'; }).length,
    table: perSeed.filter(function (s) { return s.won; }).length,
    wave4unlocks: perSeed.filter(function (s) { return (s.maxWave || 1) >= 4; }).length,
    wave5unlocks: perSeed.filter(function (s) { return (s.maxWave || 1) >= 5; }).length,
    medianSurvival: TPA.median(perSeed.map(function (s) { return s.days; })),
    survivors: perSeed.filter(function (s) { return s.endReason === 'survived' || s.endReason === 'horizon'; }).length,
    seasonedLinksMax: Math.max.apply(null, perSeed.map(function (s) { return s.seasonedLinks; })),
    polityEver: perSeed.filter(function (s) { return s.polityEver; }).length,
    scaleRanks: perSeed.reduce(function (m, s) { m[s.scaleRank] = (m[s.scaleRank] || 0) + 1; return m; }, {}),
  };
}

function main() {
  const paired = load('paired');
  const talkonly = load('talkonly');
  const seeds = Object.keys(paired).map(Number).sort(function (a, b) { return a - b; });
  if (!seeds.length) { console.error('STALLPROBE ANALYZE STOP: no paired files for run ' + RUN); process.exit(2); }
  const missing = seeds.filter(function (s) { return !talkonly[s]; });
  if (missing.length) { console.error('STALLPROBE ANALYZE STOP: talk-only missing ' + missing.join(',')); process.exit(2); }
  const expected = KNOWN_SEEDS.concat(FRESH_SEEDS).sort(function (a, b) { return a - b; });
  if (JSON.stringify(seeds) !== JSON.stringify(expected)) {
    console.error('STALLPROBE ANALYZE STOP: seeds ' + seeds.join(',') + ' != prereg ' + expected.join(','));
    process.exit(2);
  }
  const perSeedPaired = seeds.map(function (s) { return analyzeSeedStallprobe(paired[s]); });
  const perSeedTalkonly = seeds.map(function (s) { return analyzeSeedStallprobe(talkonly[s]); });
  const judged = judgeDiag(perSeedPaired, perSeedTalkonly);
  const n = seeds.length;

  function legSummary(rows) {
    return {
      secondLinks: rows.filter(function (s) { return s.secondLinkFormed; }).length,
      secondViaRaise: sum(rows, function (s) { return s.secondLinksViaRaise; }),
      linkTotal: sum(rows, function (s) { return s.linkTotal; }),
      stalledSeeds: rows.filter(function (s) { return s.counter.stalledAtEnd; }).map(function (s) { return s.seed; }),
      counter: {
        fresh: sum(rows, function (s) { return s.counter.fresh; }),
        blocked: sum(rows, function (s) { return s.counter.blocked; }),
        pendingCounterDays: sum(rows, function (s) { return s.counter.pendingCounterDays; }),
        answerCalls: sum(rows, function (s) { return s.answers.answerCalls; }),
        sweeten: sum(rows, function (s) { return s.answers.sweeten; }),
        sweetenFormed: sum(rows, function (s) { return s.answers.sweetenFormed; }),
        sweetenHeld: sum(rows, function (s) { return s.answers.sweetenHeld; }),
        sweetenFailed: sum(rows, function (s) { return s.answers.sweetenFailed; }),
        walked: sum(rows, function (s) { return s.answers.walked; }),
        ctxSweetenKcal: sum(rows, function (s) { return s.answers.ctxSweetenKcal; }),
      },
      judgments: {
        propose: {
          accept: sum(rows, function (s) { return s.judgments.propose.accept; }),
          counter: sum(rows, function (s) { return s.judgments.propose.counter; }),
          decline: sum(rows, function (s) { return s.judgments.propose.decline; }),
          unknown: sum(rows, function (s) { return s.judgments.propose.unknown; }),
          total: sum(rows, function (s) { return s.judgments.propose.total; }),
        },
        sweetenRejudge: {
          accept: sum(rows, function (s) { return s.judgments.sweetenRejudge.accept; }),
          counter: sum(rows, function (s) { return s.judgments.sweetenRejudge.counter; }),
          decline: sum(rows, function (s) { return s.judgments.sweetenRejudge.decline; }),
          unknown: sum(rows, function (s) { return s.judgments.sweetenRejudge.unknown; }),
          total: sum(rows, function (s) { return s.judgments.sweetenRejudge.total; }),
        },
      },
      sweetenScores: rows.reduce(function (acc, s) {
        return acc.concat(s.sweetenScores.map(function (x) { return Object.assign({ seed: s.seed }, x); }));
      }, []),
      talk: {
        talks: sum(rows, function (s) { return s.talk.talks; }),
        deepTurns: sum(rows, function (s) { return s.talk.deepTurns; }),
        linkPicks: sum(rows, function (s) { return s.talk.linkPicks; }),
      },
      wall: wallOf(rows),
    };
  }

  const band = {
    run: RUN, seeds: seeds, knownSeeds: KNOWN_SEEDS, freshSeeds: FRESH_SEEDS,
    judged: judged,
    paired: legSummary(perSeedPaired),
    talkonly: legSummary(perSeedTalkonly),
    instrumentErrors: sum(perSeedPaired, function (s) { return s.instrumentErrors; }) + sum(perSeedTalkonly, function (s) { return s.instrumentErrors; }),
    reconcileBad: [],
  };
  perSeedPaired.forEach(function (s) { band.reconcileBad = band.reconcileBad.concat(s.reconcile.bad.map(function (b) { return Object.assign({ seed: s.seed, leg: 'paired' }, b); })); });
  perSeedTalkonly.forEach(function (s) { band.reconcileBad = band.reconcileBad.concat(s.reconcile.bad.map(function (b) { return Object.assign({ seed: s.seed, leg: 'talkonly' }, b); })); });

  const outFile = path.join(REPO, 'evidence', '2026-12-04', 'stallprobe-summary-' + RUN + '.json');
  fs.writeFileSync(outFile, JSON.stringify({ band: band, perSeedPaired: perSeedPaired, perSeedTalkonly: perSeedTalkonly }, null, 2) + '\n');

  console.log('STALLPROBE BAND run=' + RUN + ' seeds=' + seeds.join(','));
  seeds.forEach(function (s) {
    const a = perSeedPaired.filter(function (x) { return x.seed === s; })[0];
    const c = perSeedTalkonly.filter(function (x) { return x.seed === s; })[0];
    const tag = KNOWN_SEEDS.indexOf(s) !== -1 ? 'known-stall' : 'fresh';
    console.log(' seed ' + s + ' ' + tag +
      ' PAIRED days=' + a.days + ' end=' + a.endReason + ' scale=' + a.scaleRank + ' wave=' + a.maxWave + ' standing=' + a.standing + ' links=' + a.linkTotal +
      ' second=' + (a.secondLinkFormed ? 'YES(viaRaise=' + a.secondLinksViaRaise + ')' : 'no') +
      ' stalled=' + (a.counter.stalledAtEnd ? 'YES' : 'no') + ' maxPend=' + a.maxPendingDays + 'd ctr=' + a.counter.fresh + 'f/' + a.counter.blocked + 'b' +
      ' ans=' + a.answers.answerCalls + '(sw ' + a.answers.sweeten + ' formed ' + a.answers.sweetenFormed + ' held ' + a.answers.sweetenHeld + ' failed ' + a.answers.sweetenFailed + ' walk ' + a.answers.walked + ')' +
      ' deaths=' + a.deaths.total + '(vill ' + a.deaths.villager + ' starv ' + a.deaths.starvation + ') err=' + a.instrumentErrors);
    console.log('   TALKONLY days=' + c.days + ' end=' + c.endReason + ' scale=' + c.scaleRank + ' wave=' + c.maxWave + ' standing=' + c.standing + ' links=' + c.linkTotal +
      ' second=' + (c.secondLinkFormed ? 'YES(viaRaise=' + c.secondLinksViaRaise + ')' : 'no') +
      ' stalled=' + (c.counter.stalledAtEnd ? 'YES' : 'no') + ' maxPend=' + c.maxPendingDays + 'd ctr=' + c.counter.fresh + 'f/' + c.counter.blocked + 'b' +
      ' ans=' + c.answers.answerCalls +
      ' deaths=' + c.deaths.total + '(vill ' + c.deaths.villager + ' starv ' + c.deaths.starvation + ') err=' + c.instrumentErrors);
  });
  console.log('STALL-DETAIL ' + JSON.stringify(judged.stallDetail));
  console.log('SECOND paired=' + judged.pairedSecond + '/' + n + ' talkonly=' + judged.talkonlySecond + '/' + n + ' viaRaise paired=' + judged.pairedViaRaise + ' talkonly=' + judged.talkonlyViaRaise + ' answers=' + judged.pairedAnswers);
  console.log('CLEARANCE stallSeeds=' + JSON.stringify(judged.stallSeeds) + ' uncleared=' + JSON.stringify(judged.uncleared));
  console.log('DEATHS paired=' + JSON.stringify(judged.rates.paired) + ' talkonly=' + JSON.stringify(judged.rates.talkonly));
  console.log('VERDICT ' + judged.verdict + ' stagedOrStalled=' + judged.stagedOrStalled + '/3');
  console.log('COUNTER paired=' + JSON.stringify(band.paired.counter) + ' talkonly=' + JSON.stringify(band.talkonly.counter));
  console.log('JUDGMENTS paired=' + JSON.stringify(band.paired.judgments) + ' talkonly=' + JSON.stringify(band.talkonly.judgments));
  console.log('SWEETEN-SCORES paired=' + JSON.stringify(band.paired.sweetenScores));
  console.log('WALL paired wins=' + band.paired.wall.wins + '/' + n + ' national=' + band.paired.wall.national + ' table=' + band.paired.wall.table + ' w4=' + band.paired.wall.wave4unlocks + ' w5=' + band.paired.wall.wave5unlocks + ' median=' + band.paired.wall.medianSurvival + ' survivors=' + band.paired.wall.survivors + ' polityEver=' + band.paired.wall.polityEver + ' scale=' + JSON.stringify(band.paired.wall.scaleRanks));
  console.log('WALL talkonly wins=' + band.talkonly.wall.wins + '/' + n + ' national=' + band.talkonly.wall.national + ' table=' + band.talkonly.wall.table + ' w4=' + band.talkonly.wall.wave4unlocks + ' w5=' + band.talkonly.wall.wave5unlocks + ' median=' + band.talkonly.wall.medianSurvival + ' survivors=' + band.talkonly.wall.survivors + ' polityEver=' + band.talkonly.wall.polityEver + ' scale=' + JSON.stringify(band.talkonly.wall.scaleRanks));
  console.log('RECONCILE bad=' + band.reconcileBad.length + ' ' + JSON.stringify(band.reconcileBad) + ' err=' + band.instrumentErrors);
  console.log('WROTE ' + path.relative(REPO, outFile));
}

if (require.main === module) main();

module.exports = {
  analyzeSeedStallprobe: analyzeSeedStallprobe,
  judgeDiag: judgeDiag, wallOf: wallOf, load: load,
  KNOWN_SEEDS: KNOWN_SEEDS, FRESH_SEEDS: FRESH_SEEDS,
};
