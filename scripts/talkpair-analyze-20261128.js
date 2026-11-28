// talkpair-analyze-20261128.js — talk+counter PAIRING pilot analyzer
// (arm sim-talkpair-a, run fleshout-20261128T1315Z).
// Reuses the talkturn-confirm analyzer's analyzeSeedTalkturnConfirm
// for per-village raise classification, staging fates, census, wall
// numbers, and the snapshot-based counter classification (fresh vs
// blocked re-knock, stall at end from the last snapshot) UNCHANGED —
// the pair is measured the same way the talk flag and the counter
// flag were each measured. Adds on top:
//   (1) maxConsecutivePendingDays per seed — the longest single
//       stretch one counter sat pending, read off the daily
//       snapshots (the prereg's clause (c): no paired seed with a
//       counter pending > 30 days);
//   (2) the counter-answer summary — sweeten/walk calls and their
//       results from the counterclose instrument, plus the policy
//       ctx counts;
//   (3) the pair verdict — the prereg's four-clause primary plus
//       the three-clause revised per-day cost bar (deaths/100d,
//       starvation, median; arm-only starvation is recorded as a
//       diagnostic, NOT judged — the prereg names three clauses).
// Fixes the confirm analyzer's wallOf `survivors` field: the driver
// records the end as 'survived', not 'horizon' (confirm-b metric
// review #4d) — survivors now counts endReason 'survived' OR
// 'horizon'.
//
// Loads the paired + talkonly legs from
// evidence/2026-11-28/perseed-talkpair-a/ (RUN=talkpair).
// Usage:
//   RUN=talkpair node scripts/talkpair-analyze-20261128.js
// Writes evidence/2026-11-28/talkpair-summary-<RUN>.json and
// prints the band report.
'use strict';
const path = require('path');
const fs = require('fs');
const REPO = path.join(__dirname, '..');
const RUN = process.env.RUN || 'talkpair';
const DIR = path.join(REPO, 'evidence', '2026-11-28', 'perseed-talkpair-a');
const TCA = require(path.join(__dirname, 'talkturn-confirm-analyze-20261110'));

function load(mode) {
  const out = {};
  fs.readdirSync(DIR).filter(function (f) { return f.indexOf('-' + RUN + '-' + mode + '.json') !== -1; }).forEach(function (f) {
    const j = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
    out[j.seed] = j;
  });
  return out;
}

function median(xs) { return TCA.median(xs); }

// Longest single stretch one counter sat pending, read off the daily
// snapshots: consecutive snapshot days with pending.counter set.
// A counter answered within 30 days passes even if a second counter
// stages later (the run resets); the stall-at-end verdict is separate
// (counterOf's stalledAtEnd, from the last snapshot only).
function maxConsecutivePendingDays(j) {
  const days = j.daily || [];
  let best = 0, run = 0;
  days.forEach(function (d) {
    if (d.pending && d.pending.counter) { run++; if (run > best) best = run; }
    else run = 0;
  });
  return best;
}

// Counter-answer summary for one seed: the instrument's answer calls
// (how + result class) and the policy ctx counts.
function answerSummary(j) {
  const c = j.counter || {};
  const answers = c.answers || [];
  const ctx = c.ctx || {};
  return {
    answerCalls: answers.length,
    sweeten: answers.filter(function (a) { return a.how === 'sweeten'; }).length,
    sweetenFormed: answers.filter(function (a) { return a.how === 'sweeten' && a.result === 'formed-link'; }).length,
    sweetenHeld: answers.filter(function (a) { return a.how === 'sweeten' && a.result === 'held-counter'; }).length,
    sweetenFailed: answers.filter(function (a) { return a.how === 'sweeten' && a.result === 'refused-null'; }).length,
    walked: answers.filter(function (a) { return a.how === 'walk'; }).length,
    ctxSweetened: ctx.counterSweetened || 0,
    ctxSweetenFormed: ctx.counterSweetenFormed || 0,
    ctxWalked: ctx.counterWalked || 0,
    ctxSweetenKcal: ctx.counterSweetenKcal || 0,
  };
}

function analyzeSeedTalkpair(j) {
  const r = TCA.analyzeSeedTalkturnConfirm(j);
  r.maxPendingDays = maxConsecutivePendingDays(j);
  r.answers = answerSummary(j);
  return r;
}

// Pair cost bar (prereg, three clauses exactly — the talkturn-confirm
// revised per-day form minus the arm-only clause, which is recorded
// as a diagnostic, not judged): deaths per 100 village-days paired
// <= talk-only + 10%, starvation paired <= talk-only + 2, median
// survival paired >= 0.8x talk-only median.
function costBarPair(paired, talkonly) {
  const reasons = [];
  if (paired.starvation > talkonly.starvation + 2) reasons.push('starvation ' + paired.starvation + ' > talk-only ' + talkonly.starvation + '+2');
  if (talkonly.deathsPer100Days != null && (paired.deathsPer100Days == null || paired.deathsPer100Days > 1.1 * talkonly.deathsPer100Days)) reasons.push('deaths/100d ' + (paired.deathsPer100Days == null ? 'n/a' : paired.deathsPer100Days.toFixed(2)) + ' > talk-only ' + talkonly.deathsPer100Days.toFixed(2) + ' x1.1');
  if (talkonly.median != null && (paired.median == null || paired.median < 0.8 * talkonly.median)) reasons.push('median ' + paired.median + ' < 0.8x talk-only ' + talkonly.median);
  return { pass: reasons.length === 0, reasons: reasons };
}

function wallOf(perSeed) {
  return {
    wins: perSeed.filter(function (s) { return s.won; }).length,
    national: perSeed.filter(function (s) { return s.scaleRank === 'national' || s.scaleRank === 'global'; }).length,
    table: perSeed.filter(function (s) { return s.won; }).length,
    wave4unlocks: perSeed.filter(function (s) { return (s.maxWave || 1) >= 4; }).length,
    wave5unlocks: perSeed.filter(function (s) { return (s.maxWave || 1) >= 5; }).length,
    medianSurvival: median(perSeed.map(function (s) { return s.days; })),
    survivors: perSeed.filter(function (s) { return s.endReason === 'survived' || s.endReason === 'horizon'; }).length,
    seasonedLinksMax: Math.max.apply(null, perSeed.map(function (s) { return s.seasonedLinks; })),
    polityEver: perSeed.filter(function (s) { return s.polityEver; }).length,
  };
}

function main() {
  const paired = load('paired');
  const talkonly = load('talkonly');
  const seeds = Object.keys(paired).map(Number).sort(function (a, b) { return a - b; });
  if (!seeds.length) { console.error('TALKPAIR ANALYZE STOP: no paired-leg files for run ' + RUN); process.exit(2); }
  const missingTalkonly = seeds.filter(function (s) { return !talkonly[s]; });
  if (missingTalkonly.length) { console.error('TALKPAIR ANALYZE STOP: talk-only leg missing seeds ' + missingTalkonly.join(',')); process.exit(2); }
  const perSeedPaired = seeds.map(function (s) { return analyzeSeedTalkpair(paired[s]); });
  const perSeedTalkonly = seeds.map(function (s) { return analyzeSeedTalkpair(talkonly[s]); });

  function sum(perSeed, fn) { return perSeed.reduce(function (t, s) { return t + (fn(s) || 0); }, 0); }
  const n = seeds.length;
  const villageDays = function (perSeed) { return sum(perSeed, function (s) { return s.days; }); };
  const deathsPer100Days = function (perSeed) {
    const vd = villageDays(perSeed);
    return vd ? (sum(perSeed, function (s) { return s.deaths.total; }) / vd) * 100 : null;
  };
  // Arm-only starvation (diagnostic, not judged): paired starvation
  // on seeds where the talk-only twin starved nobody.
  const armOnlyStarvation = perSeedPaired.reduce(function (t, s) {
    const c = perSeedTalkonly.filter(function (x) { return x.seed === s.seed; })[0];
    return t + (((c && c.deaths.starvation === 0)) ? s.deaths.starvation : 0);
  }, 0);
  const band = {
    run: RUN, seeds: seeds,
    primary: {
      pairedSecondLinks: perSeedPaired.filter(function (s) { return s.secondLinkFormed; }).length,
      talkonlySecondLinks: perSeedTalkonly.filter(function (s) { return s.secondLinkFormed; }).length,
      pairedSecondViaRaise: sum(perSeedPaired, function (s) { return s.secondLinksViaRaise; }),
      talkonlySecondViaRaise: sum(perSeedTalkonly, function (s) { return s.secondLinksViaRaise; }),
      pairedStalledSeeds: perSeedPaired.filter(function (s) { return s.counter.stalledAtEnd; }).map(function (s) { return s.seed; }),
      talkonlyStalledSeeds: perSeedTalkonly.filter(function (s) { return s.counter.stalledAtEnd; }).map(function (s) { return s.seed; }),
      pairedMaxPendingDays: perSeedPaired.map(function (s) { return { seed: s.seed, maxPendingDays: s.maxPendingDays, pendingCounterDays: s.counter.pendingCounterDays, stalledAtEnd: s.counter.stalledAtEnd }; }),
      talkonlyMaxPendingDays: perSeedTalkonly.map(function (s) { return { seed: s.seed, maxPendingDays: s.maxPendingDays, pendingCounterDays: s.counter.pendingCounterDays, stalledAtEnd: s.counter.stalledAtEnd }; }),
    },
    answered: {
      paired: { accepted: sum(perSeedPaired, function (s) { return s.answered.accepted; }), refused: sum(perSeedPaired, function (s) { return s.answered.refused; }), expired: sum(perSeedPaired, function (s) { return s.answered.expired; }), staged: sum(perSeedPaired, function (s) { return s.answered.staged; }) },
      talkonly: { accepted: sum(perSeedTalkonly, function (s) { return s.answered.accepted; }), refused: sum(perSeedTalkonly, function (s) { return s.answered.refused; }), expired: sum(perSeedTalkonly, function (s) { return s.answered.expired; }), staged: sum(perSeedTalkonly, function (s) { return s.answered.staged; }) },
      pairedSecond: { accepted: sum(perSeedPaired, function (s) { return s.secondAnswered.accepted; }), refused: sum(perSeedPaired, function (s) { return s.secondAnswered.refused; }), expired: sum(perSeedPaired, function (s) { return s.secondAnswered.expired; }), staged: sum(perSeedPaired, function (s) { return s.secondAnswered.staged; }) },
      talkonlySecond: { accepted: sum(perSeedTalkonly, function (s) { return s.secondAnswered.accepted; }), refused: sum(perSeedTalkonly, function (s) { return s.secondAnswered.refused; }), expired: sum(perSeedTalkonly, function (s) { return s.secondAnswered.expired; }), staged: sum(perSeedTalkonly, function (s) { return s.secondAnswered.staged; }) },
    },
    firstLinkSource: { paired: {}, talkonly: {} },
    talk: {
      paired: { talks: sum(perSeedPaired, function (s) { return s.talk.talks; }), turns: sum(perSeedPaired, function (s) { return s.talk.turns; }), linkPicks: sum(perSeedPaired, function (s) { return s.talk.linkPicks; }), bondPicks: sum(perSeedPaired, function (s) { return s.talk.bondPicks; }), talksWithRaiserPending: sum(perSeedPaired, function (s) { return s.talk.talksWithRaiserPending; }), deepConvos: sum(perSeedPaired, function (s) { return s.talk.deepConvos; }), deepTurns: sum(perSeedPaired, function (s) { return s.talk.deepTurns; }) },
      talkonly: { talks: sum(perSeedTalkonly, function (s) { return s.talk.talks; }), turns: sum(perSeedTalkonly, function (s) { return s.talk.turns; }), linkPicks: sum(perSeedTalkonly, function (s) { return s.talk.linkPicks; }), bondPicks: sum(perSeedTalkonly, function (s) { return s.talk.bondPicks; }), talksWithRaiserPending: sum(perSeedTalkonly, function (s) { return s.talk.talksWithRaiserPending; }), deepConvos: sum(perSeedTalkonly, function (s) { return s.talk.deepConvos; }), deepTurns: sum(perSeedTalkonly, function (s) { return s.talk.deepTurns; }) },
    },
    deaths: {
      paired: { total: sum(perSeedPaired, function (s) { return s.deaths.total; }), starvation: sum(perSeedPaired, function (s) { return s.deaths.starvation; }), villageDays: villageDays(perSeedPaired), deathsPer100Days: deathsPer100Days(perSeedPaired), armOnlyStarvation: armOnlyStarvation },
      talkonly: { total: sum(perSeedTalkonly, function (s) { return s.deaths.total; }), starvation: sum(perSeedTalkonly, function (s) { return s.deaths.starvation; }), villageDays: villageDays(perSeedTalkonly), deathsPer100Days: deathsPer100Days(perSeedTalkonly), armOnlyStarvation: 0 },
    },
    counter: {
      paired: { fresh: sum(perSeedPaired, function (s) { return s.counter.fresh; }), blocked: sum(perSeedPaired, function (s) { return s.counter.blocked; }), pendingCounterDays: sum(perSeedPaired, function (s) { return s.counter.pendingCounterDays; }), answerCalls: sum(perSeedPaired, function (s) { return s.answers.answerCalls; }), sweeten: sum(perSeedPaired, function (s) { return s.answers.sweeten; }), sweetenFormed: sum(perSeedPaired, function (s) { return s.answers.sweetenFormed; }), sweetenHeld: sum(perSeedPaired, function (s) { return s.answers.sweetenHeld; }), sweetenFailed: sum(perSeedPaired, function (s) { return s.answers.sweetenFailed; }), walked: sum(perSeedPaired, function (s) { return s.answers.walked; }), ctxSweetenKcal: sum(perSeedPaired, function (s) { return s.answers.ctxSweetenKcal; }) },
      talkonly: { fresh: sum(perSeedTalkonly, function (s) { return s.counter.fresh; }), blocked: sum(perSeedTalkonly, function (s) { return s.counter.blocked; }), pendingCounterDays: sum(perSeedTalkonly, function (s) { return s.counter.pendingCounterDays; }), answerCalls: sum(perSeedTalkonly, function (s) { return s.answers.answerCalls; }), sweeten: sum(perSeedTalkonly, function (s) { return s.answers.sweeten; }), sweetenFormed: sum(perSeedTalkonly, function (s) { return s.answers.sweetenFormed; }), sweetenHeld: sum(perSeedTalkonly, function (s) { return s.answers.sweetenHeld; }), sweetenFailed: sum(perSeedTalkonly, function (s) { return s.answers.sweetenFailed; }), walked: sum(perSeedTalkonly, function (s) { return s.answers.walked; }), ctxSweetenKcal: sum(perSeedTalkonly, function (s) { return s.answers.ctxSweetenKcal; }) },
    },
    wall: { paired: wallOf(perSeedPaired), talkonly: wallOf(perSeedTalkonly) },
    instrumentErrors: sum(perSeedPaired, function (s) { return s.instrumentErrors; }) + sum(perSeedTalkonly, function (s) { return s.instrumentErrors; }),
    reconcileBad: [],
  };
  perSeedPaired.forEach(function (s) {
    band.firstLinkSource.paired[s.firstLinkSource] = (band.firstLinkSource.paired[s.firstLinkSource] || 0) + 1;
    band.reconcileBad = band.reconcileBad.concat(s.reconcile.bad.map(function (b) { return Object.assign({ seed: s.seed, leg: 'paired' }, b); }));
  });
  perSeedTalkonly.forEach(function (s) {
    band.firstLinkSource.talkonly[s.firstLinkSource] = (band.firstLinkSource.talkonly[s.firstLinkSource] || 0) + 1;
    band.reconcileBad = band.reconcileBad.concat(s.reconcile.bad.map(function (b) { return Object.assign({ seed: s.seed, leg: 'talkonly' }, b); }));
  });
  band.costBar = costBarPair(
    { starvation: band.deaths.paired.starvation, deaths: band.deaths.paired.total, villageDays: band.deaths.paired.villageDays, deathsPer100Days: band.deaths.paired.deathsPer100Days, median: band.wall.paired.medianSurvival },
    { starvation: band.deaths.talkonly.starvation, deaths: band.deaths.talkonly.total, villageDays: band.deaths.talkonly.villageDays, deathsPer100Days: band.deaths.talkonly.deathsPer100Days, median: band.wall.talkonly.medianSurvival }
  );
  // Primary verdict (prereg, four clauses): (a) paired second links
  // >= 7/8, (b) zero paired seeds stalled, (c) no paired seed with a
  // counter pending > 30 days, (d) paired second links >= talk-only.
  // Cost bar is a separate gate: GO + cost-bar fail = HELD.
  const clauseA = band.primary.pairedSecondLinks >= 7;
  const clauseB = band.primary.pairedStalledSeeds.length === 0;
  const clauseC = band.primary.pairedMaxPendingDays.every(function (p) { return p.maxPendingDays <= 30; });
  const clauseD = band.primary.pairedSecondLinks >= band.primary.talkonlySecondLinks;
  band.verdict = {
    clauseA: clauseA, clauseB: clauseB, clauseC: clauseC, clauseD: clauseD,
    primary: clauseA && clauseB && clauseC && clauseD,
    costBar: band.costBar.pass,
    go: clauseA && clauseB && clauseC && clauseD && band.costBar.pass,
    held: clauseA && clauseB && clauseC && clauseD && !band.costBar.pass,
  };

  const outFile = path.join(REPO, 'evidence', '2026-11-28', 'talkpair-summary-' + RUN + '.json');
  fs.writeFileSync(outFile, JSON.stringify({ band: band, perSeedPaired: perSeedPaired, perSeedTalkonly: perSeedTalkonly }, null, 2) + '\n');

  console.log('TALKPAIR BAND run=' + RUN + ' seeds=' + seeds.join(','));
  seeds.forEach(function (s) {
    const a = perSeedPaired.filter(function (x) { return x.seed === s; })[0];
    const c = perSeedTalkonly.filter(function (x) { return x.seed === s; })[0];
    console.log(' seed ' + s +
      ' PAIRED days=' + a.days + ' end=' + a.endReason + ' scale=' + a.scaleRank + ' wave=' + a.maxWave + ' standing=' + a.standing +
      ' firstLink=' + (a.firstLink ? a.firstLink.other + '@d' + a.firstLink.day + '(' + a.firstLinkSource + ')' : 'none') +
      ' secondLink=' + (a.secondLinkFormed ? 'YES(' + a.secondLinkVillages.join(',') + ',viaRaise=' + a.secondLinksViaRaise + ')' : 'no') +
      ' stalled=' + (a.counter.stalledAtEnd ? 'YES' : 'no') + ' maxPend=' + a.maxPendingDays + 'd ctr=' + a.counter.fresh + 'fresh/' + a.counter.blocked + 'blocked' +
      ' ans=' + a.answers.answerCalls + '(sweeten ' + a.answers.sweeten + ' formed ' + a.answers.sweetenFormed + ' held ' + a.answers.sweetenHeld + ' failed ' + a.answers.sweetenFailed + ' walk ' + a.answers.walked + ')' +
      ' ansRaise=' + a.answered.accepted + '/' + a.answered.refused + '/' + a.answered.expired + '(acc/ref/exp)' +
      ' talk=' + a.talk.talks + 't/' + a.talk.turns + 'turns/linkPicks=' + a.talk.linkPicks + '/raiserPending=' + a.talk.talksWithRaiserPending +
      ' deaths=' + a.deaths.total + '(starv ' + a.deaths.starvation + ')' + ' err=' + a.instrumentErrors);
    console.log('   TALKONLY days=' + c.days + ' end=' + c.endReason + ' scale=' + c.scaleRank + ' wave=' + c.maxWave + ' standing=' + c.standing +
      ' firstLink=' + (c.firstLink ? c.firstLink.other + '@d' + c.firstLink.day + '(' + c.firstLinkSource + ')' : 'none') +
      ' secondLink=' + (c.secondLinkFormed ? 'YES(' + c.secondLinkVillages.join(',') + ')' : 'no') +
      ' stalled=' + (c.counter.stalledAtEnd ? 'YES' : 'no') + ' maxPend=' + c.maxPendingDays + 'd ctr=' + c.counter.fresh + 'fresh/' + c.counter.blocked + 'blocked' +
      ' ans=' + c.answers.answerCalls +
      ' ansRaise=' + c.answered.accepted + '/' + c.answered.refused + '/' + c.answered.expired +
      ' deaths=' + c.deaths.total + '(starv ' + c.deaths.starvation + ')' + ' err=' + c.instrumentErrors);
  });
  console.log('PRIMARY secondLinks paired=' + band.primary.pairedSecondLinks + '/' + n + ' (viaRaise ' + band.primary.pairedSecondViaRaise + ') talkonly=' + band.primary.talkonlySecondLinks + '/' + n + ' (viaRaise ' + band.primary.talkonlySecondViaRaise + ')');
  console.log('PRIMARY stalled paired=' + JSON.stringify(band.primary.pairedStalledSeeds) + ' talkonly=' + JSON.stringify(band.primary.talkonlyStalledSeeds));
  console.log('PRIMARY maxPending paired=' + JSON.stringify(band.primary.pairedMaxPendingDays) + ' talkonly=' + JSON.stringify(band.primary.talkonlyMaxPendingDays));
  console.log('ANSWERED paired=' + JSON.stringify(band.answered.paired) + ' talkonly=' + JSON.stringify(band.answered.talkonly));
  console.log('ANSWERED-2ND paired=' + JSON.stringify(band.answered.pairedSecond) + ' talkonly=' + JSON.stringify(band.answered.talkonlySecond));
  console.log('FIRSTLINK paired=' + JSON.stringify(band.firstLinkSource.paired) + ' talkonly=' + JSON.stringify(band.firstLinkSource.talkonly));
  console.log('TALK paired=' + JSON.stringify(band.talk.paired) + ' talkonly=' + JSON.stringify(band.talk.talkonly));
  console.log('DEATHS paired=' + JSON.stringify(band.deaths.paired) + ' talkonly=' + JSON.stringify(band.deaths.talkonly));
  console.log('COUNTER paired=' + JSON.stringify(band.counter.paired) + ' talkonly=' + JSON.stringify(band.counter.talkonly));
  console.log('COSTBAR pass=' + band.costBar.pass + ' reasons=' + JSON.stringify(band.costBar.reasons));
  console.log('VERDICT ' + JSON.stringify(band.verdict));
  console.log('WALL paired wins=' + band.wall.paired.wins + '/' + n + ' national=' + band.wall.paired.national + ' table=' + band.wall.paired.table + ' w4=' + band.wall.paired.wave4unlocks + ' w5=' + band.wall.paired.wave5unlocks + ' median=' + band.wall.paired.medianSurvival + ' survivors=' + band.wall.paired.survivors + ' seasonedMax=' + band.wall.paired.seasonedLinksMax + ' polityEver=' + band.wall.paired.polityEver);
  console.log('WALL talkonly wins=' + band.wall.talkonly.wins + '/' + n + ' national=' + band.wall.talkonly.national + ' table=' + band.wall.talkonly.table + ' w4=' + band.wall.talkonly.wave4unlocks + ' w5=' + band.wall.talkonly.wave5unlocks + ' median=' + band.wall.talkonly.medianSurvival + ' survivors=' + band.wall.talkonly.survivors + ' seasonedMax=' + band.wall.talkonly.seasonedLinksMax + ' polityEver=' + band.wall.talkonly.polityEver);
  console.log('RECONCILE bad=' + band.reconcileBad.length + ' ' + JSON.stringify(band.reconcileBad) + ' err=' + band.instrumentErrors);
  console.log('WROTE ' + path.relative(REPO, outFile));
}

if (require.main === module) main();

module.exports = { analyzeSeedTalkpair: analyzeSeedTalkpair, maxConsecutivePendingDays: maxConsecutivePendingDays, answerSummary: answerSummary, costBarPair: costBarPair, median: median, load: load };

