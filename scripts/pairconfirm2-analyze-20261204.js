// pairconfirm2-analyze-20261204.js — counter-enriched pair CONFIRM
// analyzer (arm sim-pairconfirm2-a, run fleshout-20261204T2015Z).
// Reuses talkpair's analyzeSeedTalkpair (talkturn-confirm per-seed
// classification + maxConsecutivePendingDays + answerSummary) and
// stallscreen's judgmentBands UNCHANGED — measured the same way.
// Adds the frozen prereg verdict (evidence/2026-12-04/
// sim-pairconfirm2-a-prereg.md): GATE G1-G3 (counter occurrence;
// fail = VACUOUS/INSUFFICIENT-DATA, never GO/NO-GO), primary
// P1 clearance / P2 second links +2 / P3 via-raise +3, deaths
// guardrail under BOTH definitions (total + villager/non-player
// per 100 village-days, starvation +2, median 0.8x).
// Loads paired + talkonly from
// evidence/2026-12-04/perseed-pairconfirm2-a/ (RUN=pairconfirm2).
// Usage: RUN=pairconfirm2 node scripts/pairconfirm2-analyze-20261204.js
'use strict';
const path = require('path');
const fs = require('fs');
const REPO = path.join(__dirname, '..');
const RUN = process.env.RUN || 'pairconfirm2';
const DIR = path.join(REPO, 'evidence', '2026-12-04', 'perseed-pairconfirm2-a');
const TPA = require(path.join(__dirname, 'talkpair-analyze-20261128'));
const SSA = require(path.join(__dirname, 'stallscreen-analyze-20261128'));

const KNOWN_SEEDS = [150261, 150270, 150274];
const FRESH_SEEDS = [];
for (let s = 150281; s <= 150293; s++) FRESH_SEEDS.push(s);

function load(mode) {
  const out = {};
  fs.readdirSync(DIR).filter(function (f) { return f.indexOf('-' + RUN + '-' + mode + '.json') !== -1; }).forEach(function (f) {
    const j = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
    out[j.seed] = j;
  });
  return out;
}

function analyzeSeedPairconfirm2(j) {
  const r = TPA.analyzeSeedTalkpair(j);
  r.judgments = SSA.judgmentBands(j);
  r.linkTotal = (j.linkTotal != null ? j.linkTotal : null);
  r.sweetenScores = (((j.counter || {}).judgments) || [])
    .filter(function (x) { return x.caller === 'answerCounter-sweeten'; })
    .map(function (x) { return { day: x.day, score: x.score, targetId: x.targetId }; });
  r.freshCounterEvents = (((j.counter || {}).propose) || [])
    .filter(function (p) { return p.kind === 'fresh-counter'; })
    .map(function (p) { return { day: p.day, target: p.targetName, targetId: p.villageId }; });
  r.deaths.villager = r.deaths.total - (r.deaths.player || 0);
  return r;
}

function sum(perSeed, fn) { return perSeed.reduce(function (t, s) { return t + (fn(s) || 0); }, 0); }
function villagerDeaths(s) { return s.deaths.villager != null ? s.deaths.villager : s.deaths.total - (s.deaths.player || 0); }

// Frozen verdict (prereg). Pure over per-seed analysis rows so the
// proof test can fixture every branch, including gate failure.
function judgePair(perSeedPaired, perSeedTalkonly, knownSeeds, freshSeeds) {
  knownSeeds = knownSeeds || KNOWN_SEEDS;
  freshSeeds = freshSeeds || FRESH_SEEDS;
  const bySeed = function (rows, seed) { return rows.filter(function (x) { return x.seed === seed; })[0] || null; };
  const freshCounter = function (rows, seed) { const r = bySeed(rows, seed); return !!(r && r.counter && r.counter.fresh > 0); };

  const g1Seeds = knownSeeds.filter(function (s) { return freshCounter(perSeedTalkonly, s); });
  const g2Seeds = freshSeeds.filter(function (s) { return freshCounter(perSeedTalkonly, s); });
  const pairedAnswerCalls = sum(perSeedPaired, function (s) { return s.answers.answerCalls; });
  const gate = {
    g1: g1Seeds.length === knownSeeds.length, g1Seeds: g1Seeds,
    g2: g2Seeds.length >= 1, g2Seeds: g2Seeds,
    g3: pairedAnswerCalls >= 3, pairedAnswerCalls: pairedAnswerCalls,
  };
  gate.pass = gate.g1 && gate.g2 && gate.g3;

  const stallSeeds = perSeedTalkonly
    .filter(function (s) { return s.counter.fresh > 0 && s.maxPendingDays > 30; })
    .map(function (s) { return s.seed; });
  const uncleared = stallSeeds.filter(function (seed) {
    const p = bySeed(perSeedPaired, seed);
    return !p || p.counter.stalledAtEnd || p.maxPendingDays > 30 || p.answers.answerCalls < 1;
  });
  const pairedStalled = perSeedPaired.filter(function (s) { return s.counter.stalledAtEnd; }).map(function (s) { return s.seed; });
  const p1 = stallSeeds.length > 0 && uncleared.length === 0 && pairedStalled.length === 0;

  const pairedSecond = perSeedPaired.filter(function (s) { return s.secondLinkFormed; }).length;
  const talkonlySecond = perSeedTalkonly.filter(function (s) { return s.secondLinkFormed; }).length;
  const p2 = pairedSecond >= talkonlySecond + 2;
  const pairedViaRaise = sum(perSeedPaired, function (s) { return s.secondLinksViaRaise; });
  const talkonlyViaRaise = sum(perSeedTalkonly, function (s) { return s.secondLinksViaRaise; });
  const p3 = pairedViaRaise >= talkonlyViaRaise + 3;

  function rates(rows) {
    const vd = sum(rows, function (s) { return s.days; });
    return {
      villageDays: vd,
      total: sum(rows, function (s) { return s.deaths.total; }),
      villager: sum(rows, villagerDeaths),
      starvation: sum(rows, function (s) { return s.deaths.starvation; }),
      per100: vd ? (sum(rows, function (s) { return s.deaths.total; }) / vd) * 100 : null,
      villagerPer100: vd ? (sum(rows, villagerDeaths) / vd) * 100 : null,
      median: TPA.median(rows.map(function (s) { return s.days; })),
    };
  }
  const dp = rates(perSeedPaired), dt = rates(perSeedTalkonly);
  const reasons = [];
  if (dt.per100 != null && (dp.per100 == null || dp.per100 > 1.1 * dt.per100)) reasons.push('deaths/100d ' + (dp.per100 == null ? 'n/a' : dp.per100.toFixed(2)) + ' > talk-only ' + dt.per100.toFixed(2) + ' x1.1');
  if (dt.villagerPer100 != null && (dp.villagerPer100 == null || dp.villagerPer100 > 1.1 * dt.villagerPer100)) reasons.push('villager deaths/100d ' + (dp.villagerPer100 == null ? 'n/a' : dp.villagerPer100.toFixed(2)) + ' > talk-only ' + dt.villagerPer100.toFixed(2) + ' x1.1');
  if (dp.starvation > dt.starvation + 2) reasons.push('starvation ' + dp.starvation + ' > talk-only ' + dt.starvation + '+2');
  if (dt.median != null && (dp.median == null || dp.median < 0.8 * dt.median)) reasons.push('median ' + dp.median + ' < 0.8x talk-only ' + dt.median);
  const guardrail = { pass: reasons.length === 0, reasons: reasons, paired: dp, talkonly: dt };

  const primary = p1 && p2 && p3;
  let verdict;
  if (!gate.pass) verdict = 'VACUOUS/INSUFFICIENT-DATA';
  else if (primary && guardrail.pass) verdict = 'GO';
  else if (primary && !guardrail.pass) verdict = 'HELD';
  else verdict = 'NO-GO';
  return {
    gate: gate,
    p1: p1, stallSeeds: stallSeeds, uncleared: uncleared, pairedStalled: pairedStalled,
    p2: p2, pairedSecond: pairedSecond, talkonlySecond: talkonlySecond,
    p3: p3, pairedViaRaise: pairedViaRaise, talkonlyViaRaise: talkonlyViaRaise,
    primary: primary, guardrail: guardrail, verdict: verdict,
  };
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
  if (!seeds.length) { console.error('PAIRCONFIRM2 ANALYZE STOP: no paired files for run ' + RUN); process.exit(2); }
  const missing = seeds.filter(function (s) { return !talkonly[s]; });
  if (missing.length) { console.error('PAIRCONFIRM2 ANALYZE STOP: talk-only missing ' + missing.join(',')); process.exit(2); }
  const expected = KNOWN_SEEDS.concat(FRESH_SEEDS).sort(function (a, b) { return a - b; });
  if (JSON.stringify(seeds) !== JSON.stringify(expected)) {
    console.error('PAIRCONFIRM2 ANALYZE STOP: seeds ' + seeds.join(',') + ' != prereg ' + expected.join(','));
    process.exit(2);
  }
  const perSeedPaired = seeds.map(function (s) { return analyzeSeedPairconfirm2(paired[s]); });
  const perSeedTalkonly = seeds.map(function (s) { return analyzeSeedPairconfirm2(talkonly[s]); });
  const judged = judgePair(perSeedPaired, perSeedTalkonly);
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

  const outFile = path.join(REPO, 'evidence', '2026-12-04', 'pairconfirm2-summary-' + RUN + '.json');
  fs.writeFileSync(outFile, JSON.stringify({ band: band, perSeedPaired: perSeedPaired, perSeedTalkonly: perSeedTalkonly }, null, 2) + '\n');

  console.log('PAIRCONFIRM2 BAND run=' + RUN + ' seeds=' + seeds.join(','));
  seeds.forEach(function (s) {
    const a = perSeedPaired.filter(function (x) { return x.seed === s; })[0];
    const c = perSeedTalkonly.filter(function (x) { return x.seed === s; })[0];
    const tag = KNOWN_SEEDS.indexOf(s) !== -1 ? 'KNOWN' : 'fresh';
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
  console.log('PRIMARY p1=' + judged.p1 + ' stallSeeds=' + JSON.stringify(judged.stallSeeds) + ' uncleared=' + JSON.stringify(judged.uncleared) + ' pairedStalled=' + JSON.stringify(judged.pairedStalled));
  console.log('PRIMARY p2=' + judged.p2 + ' second paired=' + judged.pairedSecond + '/' + n + ' talkonly=' + judged.talkonlySecond + '/' + n);
  console.log('PRIMARY p3=' + judged.p3 + ' viaRaise paired=' + judged.pairedViaRaise + ' talkonly=' + judged.talkonlyViaRaise);
  console.log('GUARDRAIL pass=' + judged.guardrail.pass + ' reasons=' + JSON.stringify(judged.guardrail.reasons));
  console.log('DEATHS paired=' + JSON.stringify(judged.guardrail.paired) + ' talkonly=' + JSON.stringify(judged.guardrail.talkonly));
  console.log('VERDICT ' + judged.verdict);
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
  analyzeSeedPairconfirm2: analyzeSeedPairconfirm2,
  judgePair: judgePair, wallOf: wallOf, load: load,
  KNOWN_SEEDS: KNOWN_SEEDS, FRESH_SEEDS: FRESH_SEEDS,
};
