// stallscreen-analyze-20261128.js — counter-stall SCREEN analyzer
// (arm sim-stallscreen-a, run fleshout-20261128T1615Z).
// Single-leg screen: 24 fresh seeds, talk-only, on the PARTYSTART
// substrate. Reuses the talkturn-confirm analyzer's
// analyzeSeedTalkturnConfirm for per-village raise classification,
// staging fates, census, wall numbers, and the snapshot-based counter
// classification (fresh vs blocked re-knock, stall at end from the
// last snapshot) UNCHANGED — the screen is measured the same way the
// talk flag and the counter flag were each measured. Adds on top:
//   (1) maxConsecutivePendingDays per seed — the longest single
//       stretch one counter sat pending, read off the daily
//       snapshots (same helper as the talkpair analyzer);
//   (2) the propose-judgment distribution — every proposeLink-caller
//       judgeLink score banded accept (>= 55) / counter (35-54) /
//       decline (< 35), band-wide and per seed; sweeten re-judgments
//       (answerCounter caller) counted separately, never mixed into
//       the propose bands;
//   (3) the screen verdict — GO iff >= 2 seeds stage a fresh counter
//       (a new stall class exists to enrich the confirm with);
//       exactly 1 = single-seed class (reported with caution, NOT a
//       GO); 0 = INSUFFICIENT-DATA (the counter is rarer than the old
//       2/16 rate on this substrate) — STOP, no bigger blind screen,
//       no silent band extension.
// No balanced panel: a screen is a single-leg measurement with no
// before/after, so §15 does not apply — stated in the evidence, not
// skipped silently.
//
// Loads the talk-only leg from
// evidence/2026-11-28/perseed-stallscreen-a/ (RUN=stallscreen).
// Usage:
//   RUN=stallscreen node scripts/stallscreen-analyze-20261128.js
// Writes evidence/2026-11-28/stallscreen-summary-<RUN>.json and
// prints the band report.
'use strict';
const path = require('path');
const fs = require('fs');
const REPO = path.join(__dirname, '..');
const RUN = process.env.RUN || 'stallscreen';
const DIR = path.join(REPO, 'evidence', '2026-11-28', 'perseed-stallscreen-a');
const TCA = require(path.join(__dirname, 'talkturn-confirm-analyze-20261110'));

function load() {
  const out = {};
  fs.readdirSync(DIR).filter(function (f) { return f.indexOf('-' + RUN + '-talkonly.json') !== -1; }).forEach(function (f) {
    const j = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
    out[j.seed] = j;
  });
  return out;
}

function median(xs) { return TCA.median(xs); }

// Longest single stretch one counter sat pending, read off the daily
// snapshots: consecutive snapshot days with pending.counter set.
function maxConsecutivePendingDays(j) {
  const days = j.daily || [];
  let best = 0, run = 0;
  days.forEach(function (d) {
    if (d.pending && d.pending.counter) { run++; if (run > best) best = run; }
    else run = 0;
  });
  return best;
}

// Propose-judgment distribution for one seed. Only proposeLink-caller
// judgments count toward the bands (a fresh courtship judgment):
// accept >= 55, counter 35-54, decline < 35. Scores of null (the
// instrument records null when judgeLink returns no score) are
// counted as unknown, never forced into a band. Sweeten
// re-judgments (answerCounter caller) are reported separately.
function judgmentBands(j) {
  const js = ((j.counter || {}).judgments) || [];
  const propose = js.filter(function (x) { return x.caller === 'proposeLink'; });
  const sweeten = js.filter(function (x) { return x.caller === 'answerCounter-sweeten'; });
  function band(xs) {
    const r = { accept: 0, counter: 0, decline: 0, unknown: 0, total: xs.length };
    xs.forEach(function (x) {
      if (x.score == null) r.unknown++;
      else if (x.score >= 55) r.accept++;
      else if (x.score >= 35) r.counter++;
      else r.decline++;
    });
    return r;
  }
  return { propose: band(propose), sweetenRejudge: band(sweeten), proposeScores: propose.map(function (x) { return x.score; }) };
}

function analyzeSeedStallscreen(j) {
  const r = TCA.analyzeSeedTalkturnConfirm(j);
  r.maxPendingDays = maxConsecutivePendingDays(j);
  r.judgments = judgmentBands(j);
  r.proposeOutcomes = {
    formed: ((j.counter || {}).propose || []).filter(function (p) { return p.outcome === 'formed'; }).length,
    counter: ((j.counter || {}).propose || []).filter(function (p) { return p.outcome === 'counter'; }).length,
    declinedNull: ((j.counter || {}).propose || []).filter(function (p) { return p.outcome === 'declined-null'; }).length,
    freshCounterDays: ((j.counter || {}).propose || []).filter(function (p) { return p.kind === 'fresh-counter'; }).map(function (p) { return { day: p.day, target: p.targetName, targetId: p.villageId }; }),
  };
  return r;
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
  const cells = load();
  const seeds = Object.keys(cells).map(Number).sort(function (a, b) { return a - b; });
  if (!seeds.length) { console.error('STALLSCREEN ANALYZE STOP: no talk-only files for run ' + RUN); process.exit(2); }
  if (seeds.length !== 24) { console.error('STALLSCREEN ANALYZE STOP: expected 24 seeds, found ' + seeds.length + ' (' + seeds.join(',') + ')'); process.exit(2); }
  const perSeed = seeds.map(function (s) { return analyzeSeedStallscreen(cells[s]); });

  function sum(fn) { return perSeed.reduce(function (t, s) { return t + (fn(s) || 0); }, 0); }
  const n = seeds.length;
  const freshSeeds = perSeed.filter(function (s) { return s.counter.fresh > 0; }).map(function (s) { return s.seed; });
  const stalledSeeds = perSeed.filter(function (s) { return s.counter.stalledAtEnd; }).map(function (s) { return s.seed; });
  const bandJudgments = {
    propose: {
      accept: sum(function (s) { return s.judgments.propose.accept; }),
      counter: sum(function (s) { return s.judgments.propose.counter; }),
      decline: sum(function (s) { return s.judgments.propose.decline; }),
      unknown: sum(function (s) { return s.judgments.propose.unknown; }),
      total: sum(function (s) { return s.judgments.propose.total; }),
    },
    sweetenRejudge: {
      accept: sum(function (s) { return s.judgments.sweetenRejudge.accept; }),
      counter: sum(function (s) { return s.judgments.sweetenRejudge.counter; }),
      decline: sum(function (s) { return s.judgments.sweetenRejudge.decline; }),
      unknown: sum(function (s) { return s.judgments.sweetenRejudge.unknown; }),
      total: sum(function (s) { return s.judgments.sweetenRejudge.total; }),
    },
  };
  const band = {
    run: RUN, seeds: seeds,
    screen: {
      freshCounterSeeds: freshSeeds,
      freshCounterSeedCount: freshSeeds.length,
      stalledSeeds: stalledSeeds,
      totalFresh: sum(function (s) { return s.counter.fresh; }),
      totalBlocked: sum(function (s) { return s.counter.blocked; }),
      totalPendingCounterDays: sum(function (s) { return s.counter.pendingCounterDays; }),
      perSeed: perSeed.map(function (s) { return { seed: s.seed, fresh: s.counter.fresh, blocked: s.counter.blocked, pendingCounterDays: s.counter.pendingCounterDays, maxPendingDays: s.maxPendingDays, stalledAtEnd: s.counter.stalledAtEnd, freshCounterDays: s.proposeOutcomes.freshCounterDays }; }),
    },
    judgments: bandJudgments,
    proposeOutcomes: {
      formed: sum(function (s) { return s.proposeOutcomes.formed; }),
      counter: sum(function (s) { return s.proposeOutcomes.counter; }),
      declinedNull: sum(function (s) { return s.proposeOutcomes.declinedNull; }),
    },
    secondLinks: perSeed.filter(function (s) { return s.secondLinkFormed; }).length,
    secondLinksViaRaise: sum(function (s) { return s.secondLinksViaRaise; }),
    answered: { accepted: sum(function (s) { return s.answered.accepted; }), refused: sum(function (s) { return s.answered.refused; }), expired: sum(function (s) { return s.answered.expired; }), staged: sum(function (s) { return s.answered.staged; }) },
    firstLinkSource: {},
    talk: { talks: sum(function (s) { return s.talk.talks; }), turns: sum(function (s) { return s.talk.turns; }), linkPicks: sum(function (s) { return s.talk.linkPicks; }), bondPicks: sum(function (s) { return s.talk.bondPicks; }), talksWithRaiserPending: sum(function (s) { return s.talk.talksWithRaiserPending; }), deepConvos: sum(function (s) { return s.talk.deepConvos; }), deepTurns: sum(function (s) { return s.talk.deepTurns; }) },
    deaths: { total: sum(function (s) { return s.deaths.total; }), starvation: sum(function (s) { return s.deaths.starvation; }), villageDays: sum(function (s) { return s.days; }), deathsPer100Days: null },
    wall: wallOf(perSeed),
    instrumentErrors: sum(function (s) { return s.instrumentErrors; }),
    reconcileBad: [],
  };
  band.deaths.deathsPer100Days = band.deaths.villageDays ? (band.deaths.total / band.deaths.villageDays) * 100 : null;
  perSeed.forEach(function (s) {
    band.firstLinkSource[s.firstLinkSource] = (band.firstLinkSource[s.firstLinkSource] || 0) + 1;
    band.reconcileBad = band.reconcileBad.concat(s.reconcile.bad.map(function (b) { return Object.assign({ seed: s.seed }, b); }));
  });
  // Screen verdict (prereg, frozen): GO iff >= 2 seeds stage a fresh
  // counter; exactly 1 = single-seed class (NOT a GO); 0 =
  // INSUFFICIENT-DATA.
  band.verdict = screenVerdict(freshSeeds.length);

  const outFile = path.join(REPO, 'evidence', '2026-11-28', 'stallscreen-summary-' + RUN + '.json');
  fs.writeFileSync(outFile, JSON.stringify({ band: band, perSeed: perSeed }, null, 2) + '\n');

  console.log('STALLSCREEN BAND run=' + RUN + ' seeds=' + seeds.join(','));
  seeds.forEach(function (s) {
    const a = perSeed.filter(function (x) { return x.seed === s; })[0];
    console.log(' seed ' + s +
      ' days=' + a.days + ' end=' + a.endReason + ' scale=' + a.scaleRank + ' wave=' + a.maxWave + ' standing=' + a.standing +
      ' firstLink=' + (a.firstLink ? a.firstLink.other + '@d' + a.firstLink.day + '(' + a.firstLinkSource + ')' : 'none') +
      ' secondLink=' + (a.secondLinkFormed ? 'YES(' + a.secondLinkVillages.join(',') + ',viaRaise=' + a.secondLinksViaRaise + ')' : 'no') +
      ' stalled=' + (a.counter.stalledAtEnd ? 'YES' : 'no') + ' maxPend=' + a.maxPendingDays + 'd ctr=' + a.counter.fresh + 'fresh/' + a.counter.blocked + 'blocked' +
      ' pendDays=' + a.counter.pendingCounterDays +
      ' judge=' + a.judgments.propose.accept + 'acc/' + a.judgments.propose.counter + 'ctr/' + a.judgments.propose.decline + 'dec/' + a.judgments.propose.unknown + 'unk' +
      ' ansRaise=' + a.answered.accepted + '/' + a.answered.refused + '/' + a.answered.expired + '(acc/ref/exp)' +
      ' talk=' + a.talk.talks + 't/' + a.talk.turns + 'turns/linkPicks=' + a.talk.linkPicks + '/raiserPending=' + a.talk.talksWithRaiserPending +
      ' deaths=' + a.deaths.total + '(starv ' + a.deaths.starvation + ')' + ' err=' + a.instrumentErrors);
  });
  console.log('SCREEN freshCounterSeeds=' + JSON.stringify(freshSeeds) + ' totalFresh=' + band.screen.totalFresh + ' totalBlocked=' + band.screen.totalBlocked + ' pendingCounterDays=' + band.screen.totalPendingCounterDays + ' stalled=' + JSON.stringify(stalledSeeds));
  console.log('JUDGMENTS propose=' + JSON.stringify(bandJudgments.propose) + ' sweetenRejudge=' + JSON.stringify(bandJudgments.sweetenRejudge));
  console.log('PROPOSE outcomes=' + JSON.stringify(band.proposeOutcomes));
  console.log('SECONDLINKS ' + band.secondLinks + '/' + n + ' (viaRaise ' + band.secondLinksViaRaise + ') firstLinkSource=' + JSON.stringify(band.firstLinkSource));
  console.log('TALK ' + JSON.stringify(band.talk));
  console.log('DEATHS ' + JSON.stringify(band.deaths));
  console.log('VERDICT ' + JSON.stringify(band.verdict));
  console.log('WALL wins=' + band.wall.wins + '/' + n + ' national=' + band.wall.national + ' table=' + band.wall.table + ' w4=' + band.wall.wave4unlocks + ' w5=' + band.wall.wave5unlocks + ' median=' + band.wall.medianSurvival + ' survivors=' + band.wall.survivors + ' seasonedMax=' + band.wall.seasonedLinksMax + ' polityEver=' + band.wall.polityEver);
  console.log('RECONCILE bad=' + band.reconcileBad.length + ' ' + JSON.stringify(band.reconcileBad) + ' err=' + band.instrumentErrors);
  console.log('WROTE ' + path.relative(REPO, outFile));
}

function screenVerdict(freshCount) {
  return {
    freshCounterSeedCount: freshCount,
    go: freshCount >= 2,
    singleSeedClass: freshCount === 1,
    insufficientData: freshCount === 0,
    verdict: freshCount >= 2 ? 'GO' : (freshCount === 1 ? 'SINGLE-SEED-CLASS' : 'INSUFFICIENT-DATA'),
  };
}

if (require.main === module) main();

module.exports = { analyzeSeedStallscreen: analyzeSeedStallscreen, maxConsecutivePendingDays: maxConsecutivePendingDays, judgmentBands: judgmentBands, screenVerdict: screenVerdict, median: median, load: load };
