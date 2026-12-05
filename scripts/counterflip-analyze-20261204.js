// counterflip-analyze-20261204.js — enriched flip re-judge analyzer
// (arm sim-counterflip-a). Frozen bars per prereg (gate/primary/
// corpus guardrails; panel community-loss clause judged in evidence).
// Usage: RUN=counterflip node scripts/counterflip-analyze-20261204.js
'use strict';
const path = require('path');
const fs = require('fs');
const REPO = path.join(__dirname, '..');
const RUN = process.env.RUN || 'counterflip';
const DIR = path.join(REPO, 'evidence', '2026-12-04', 'perseed-counterflip-a');
const TPA = require(path.join(__dirname, 'talkpair-analyze-20261128'));
const SSA = require(path.join(__dirname, 'stallscreen-analyze-20261128'));

const KNOWN_SEEDS = [150261, 150270, 150274];
const FRESH_SEEDS = [150501,150502,150503,150504,150505,150506,150507,150508,150509,150510,150511,150512,150513];

function load(mode) {
  const out = {};
  fs.readdirSync(DIR).filter(function (f) { return f.indexOf('-' + RUN + '-' + mode + '.json') !== -1; }).forEach(function (f) {
    const j = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
    out[j.seed] = j;
  });
  return out;
}

function analyzeSeedCounterflip(j) {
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

// Frozen flip bars (prereg). Pure over per-seed rows.
// GATE: talk-only counters stage >=3 seeds incl >=2 known-stall.
// P1: paired pending-counter days <= 0.20 x talk-only (>=80% down).
// P2: paired second links >= talk-only.
// G-starv: starvation rate paired <= talk + 0.15/100 village-days.
// G-deaths: total deaths/100d paired <= talk + 2.0.
// G-panel (community loss) judged in evidence from panel compare.
// Verdict here: INSUFFICIENT-DATA (gate fail) | NO-GO (clause named)
// | CORPUS-GO (all corpus bars pass; flip still needs G-panel).
function judgeFlip(perSeedPaired, perSeedTalkonly, knownSeeds, freshSeeds) {
  knownSeeds = knownSeeds || KNOWN_SEEDS;
  const bySeed = function (rows, seed) { return rows.filter(function (x) { return x.seed === seed; })[0] || null; };
  const stagedSeeds = perSeedTalkonly.filter(function (x) { return x.counter.fresh > 0; }).map(function (x) { return x.seed; });
  const stagedKnown = stagedSeeds.filter(function (s) { return knownSeeds.indexOf(s) !== -1; });
  const gate = { stagedSeeds: stagedSeeds, stagedCount: stagedSeeds.length,
    stagedKnown: stagedKnown, stagedKnownCount: stagedKnown.length,
    pass: stagedSeeds.length >= 3 && stagedKnown.length >= 2 };
  const pendTalk = sum(perSeedTalkonly, function (x) { return x.counter.pendingCounterDays; });
  const pendPaired = sum(perSeedPaired, function (x) { return x.counter.pendingCounterDays; });
  const p1 = { talkPendingDays: pendTalk, pairedPendingDays: pendPaired,
    reduction: pendTalk > 0 ? 1 - pendPaired / pendTalk : null,
    pass: pendTalk > 0 && pendPaired <= 0.20 * pendTalk };
  const secondTalk = perSeedTalkonly.filter(function (x) { return x.secondLinkFormed; }).length;
  const secondPaired = perSeedPaired.filter(function (x) { return x.secondLinkFormed; }).length;
  const p2 = { talkSecond: secondTalk, pairedSecond: secondPaired, pass: secondPaired >= secondTalk };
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
  const rP = rates(perSeedPaired), rT = rates(perSeedTalkonly);
  const gStarv = { pairedRate: rP.starvationPer100, talkRate: rT.starvationPer100,
    allowance: rT.starvationPer100 + 0.15, pass: rP.starvationPer100 <= rT.starvationPer100 + 0.15 };
  const gDeaths = { pairedRate: rP.per100, talkRate: rT.per100,
    allowance: rT.per100 + 2.0, pass: rP.per100 <= rT.per100 + 2.0 };
  const failed = [];
  if (!p1.pass) failed.push('P1-pending-days');
  if (!p2.pass) failed.push('P2-second-links');
  if (!gStarv.pass) failed.push('G-starvation-rate');
  if (!gDeaths.pass) failed.push('G-deaths-rate');
  let verdict;
  if (!gate.pass) verdict = 'INSUFFICIENT-DATA';
  else if (failed.length) verdict = 'NO-GO';
  else verdict = 'CORPUS-GO';
  const stallSeeds = perSeedTalkonly.filter(function (x) { return x.counter.fresh > 0 && x.maxPendingDays > 30; }).map(function (x) { return x.seed; });
  const uncleared = stallSeeds.filter(function (seed) {
    const q = bySeed(perSeedPaired, seed);
    return !q || q.counter.stalledAtEnd || q.maxPendingDays > 30 || q.answers.answerCalls < 1;
  });
  return { verdict: verdict, failedClauses: failed, gate: gate, p1: p1, p2: p2,
    gStarv: gStarv, gDeaths: gDeaths,
    stallSeeds: stallSeeds, uncleared: uncleared,
    pairedSecond: secondPaired, talkonlySecond: secondTalk,
    pairedViaRaise: sum(perSeedPaired, function (x) { return x.secondLinksViaRaise; }),
    talkonlyViaRaise: sum(perSeedTalkonly, function (x) { return x.secondLinksViaRaise; }),
    pairedAnswers: sum(perSeedPaired, function (x) { return x.answers.answerCalls; }),
    rates: { paired: rP, talkonly: rT } };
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
  if (!seeds.length) { console.error('COUNTERFLIP ANALYZE STOP: no paired files for run ' + RUN); process.exit(2); }
  const missing = seeds.filter(function (s) { return !talkonly[s]; });
  if (missing.length) { console.error('COUNTERFLIP ANALYZE STOP: talk-only missing ' + missing.join(',')); process.exit(2); }
  const expected = KNOWN_SEEDS.concat(FRESH_SEEDS).sort(function (a, b) { return a - b; });
  if (JSON.stringify(seeds) !== JSON.stringify(expected)) {
    console.error('COUNTERFLIP ANALYZE STOP: seeds ' + seeds.join(',') + ' != prereg ' + expected.join(','));
    process.exit(2);
  }
  const perSeedPaired = seeds.map(function (s) { return analyzeSeedCounterflip(paired[s]); });
  const perSeedTalkonly = seeds.map(function (s) { return analyzeSeedCounterflip(talkonly[s]); });
  const judged = judgeFlip(perSeedPaired, perSeedTalkonly);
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

  const outFile = path.join(REPO, 'evidence', '2026-12-04', 'counterflip-summary-' + RUN + '.json');
  fs.writeFileSync(outFile, JSON.stringify({ band: band, perSeedPaired: perSeedPaired, perSeedTalkonly: perSeedTalkonly }, null, 2) + '\n');

  console.log('COUNTERFLIP BAND run=' + RUN + ' seeds=' + seeds.join(','));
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
  console.log('GATE ' + JSON.stringify(judged.gate));
  console.log('P1 ' + JSON.stringify(judged.p1) + ' P2 ' + JSON.stringify(judged.p2));
  console.log('GUARD starv ' + JSON.stringify(judged.gStarv) + ' deaths ' + JSON.stringify(judged.gDeaths));
  console.log('SECOND paired=' + judged.pairedSecond + '/' + n + ' talkonly=' + judged.talkonlySecond + '/' + n + ' viaRaise paired=' + judged.pairedViaRaise + ' talkonly=' + judged.talkonlyViaRaise + ' answers=' + judged.pairedAnswers);
  console.log('CLEARANCE stallSeeds=' + JSON.stringify(judged.stallSeeds) + ' uncleared=' + JSON.stringify(judged.uncleared));
  console.log('DEATHS paired=' + JSON.stringify(judged.rates.paired) + ' talkonly=' + JSON.stringify(judged.rates.talkonly));
  console.log('VERDICT ' + judged.verdict + ' failed=' + JSON.stringify(judged.failedClauses));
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
  analyzeSeedCounterflip: analyzeSeedCounterflip,
  judgeFlip: judgeFlip, wallOf: wallOf, load: load,
  KNOWN_SEEDS: KNOWN_SEEDS, FRESH_SEEDS: FRESH_SEEDS,
};
