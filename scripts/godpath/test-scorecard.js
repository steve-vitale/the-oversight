'use strict';
// The scorecard's summary is pure arithmetic over sweep rows; prove it on
// fixtures, including that missing facts stay unknown and never read as met.
const K = require('./lib'), T = K.reporter('scorecard');
const S = require('../scorecard');

const row = (o) => Object.assign({ policy: 'p', won: 0, endReason: 'survived', gameDays: 150, waveReach: 4, deaths: {}, extra: {} }, o);
const win = (path, branch, seat, extra) => row({ won: 1, endReason: 'over-other', gameDays: 90,
  extra: Object.assign({ tablePath: path, tableBranch: branch, seatKind: seat, gods: [], abilities: ['a', 'b'], synergies: 0 }, extra || {}) });

T.ok('seed ranges and lists parse', JSON.stringify(S.parseSeeds('5-7,11')) === '[5,6,7,11]');
let threw = false; try { S.parseSeeds('5-x'); } catch (e) { threw = true; }
T.ok('a malformed seed spec is refused, not skipped', threw);

// One narrow road: every win through the same door, light, lesser seat.
const narrow = [];
for (let i = 0; i < 16; i++) narrow.push(win('feared', 'light', 'lesser'));
const a = S.summarize(narrow);
T.ok('16/16 wins reads as above the win-rate band, not met', a.metrics.winRate === 1 && a.verdicts.winRate === 'above');
T.ok('one door is reported as one door', a.metrics.doorsAtFivePercent === 1 && a.verdicts.doorsAtFivePercent === 'below');
T.ok('no dark win is below target', a.metrics.darkWins === 0 && a.verdicts.darkWins === 'below');
T.ok('all-lesser wins give a zero full-seat share', a.metrics.fullSeatShare === 0 && a.verdicts.fullSeatShare === 'below');

// A varied field: 8 wins of 16 across five doors, one dark, two full seats.
const varied = [
  win('feared', 'light', 'full', { gods: ['apex'], synergies: 3, abilities: ['a', 'b', 'c', 'd', 'e', 'f'] }),
  win('beloved', 'light', 'lesser', { gods: ['shepherd'], synergies: 2, abilities: ['a', 'b', 'c', 'd', 'e', 'f'] }),
  win('witness', 'dark', 'lesser'), win('relay', 'light', 'full'), win('defiant', 'light', 'lesser'),
  win('feared', 'light', 'lesser'), win('beloved', 'light', 'lesser'), win('witness', 'light', 'lesser'),
];
for (let i = 0; i < 8; i++) varied.push(row({ endReason: i < 3 ? 'village-lost' : 'survived', deaths: { 'player:combat': 2, 'villager:monster': 5 } }));
const b = S.summarize(varied);
T.ok('8/16 is inside the win-rate band', b.metrics.wins === 8 && b.verdicts.winRate === 'met');
T.ok('five doors each over 5% of wins are counted', b.metrics.doorsAtFivePercent === 5 && b.verdicts.doorsAtFivePercent === 'met');
T.ok('the dark win and the full-seat share are read from wins only', b.metrics.darkWins === 1 && b.metrics.fullSeatShare === 0.25 && b.verdicts.fullSeatShare === 'met');
T.ok('distinct known gods are counted but missing observations do not become absent gods', b.metrics.godsSeen === 2 && b.verdicts.godsSeen === 'unknown');
T.ok('an explicitly observed empty god list is different from an unobserved one', S.summarize([row({extra:{gods:[]}})]).verdicts.godsSeen === 'below');
T.ok('missing promises remain unknown', S.summarize([row({})]).metrics.promisesKeptPerRun === null);
T.ok('a generic engine stop without an ending is not a completed campaign', S.summarize([row({endReason:'over-other',gameDays:80})]).metrics.endedRuns===0);
T.ok('bearer deaths count player entries only', b.metrics.bearerDeathsPerRun === 1);
T.ok('villages lost are counted from the end reason', b.metrics.villagesLost === 3);

// Unknown stays unknown: wins whose door the game did not expose.
const blind = [win(null, null, null), win(null, null, null)];
const c = S.summarize(blind);
T.ok('unexposed doors are counted as unknown, not as a door', c.metrics.doors.unknown === 2 && c.metrics.doorsAtFivePercent === 0);
T.ok('a metric the sweep cannot derive is unknown, never met', c.metrics.firstBearerDay60 === null && S.summarize([row({ endReason: 'survived' })]).verdicts.runLengthMean === 'unknown');

// First bearer alive at day 60: measured from the sweep's firstBearer record.
const fb = (gameDays, deathDay, changeDay) => row({ gameDays, firstBearer: { id: 'v1', deathDay, changeDay } });
const bearers = [fb(150, null, null), fb(150, 80, 80), fb(150, 30, 31), fb(150, null, 50), fb(45, null, null)];
const d = S.summarize(bearers);
T.ok('first bearer alive at day 60 is a measured share, not unknown', d.metrics.firstBearerDay60 === 0.4 && !('firstBearerDay60' in d.verdicts));
T.ok('a death after day 60 still counts as alive at day 60', S.summarize([fb(150, 61, 61)]).metrics.firstBearerDay60 === 1);
T.ok('a death on day 60 does not', S.summarize([fb(150, 60, null)]).metrics.firstBearerDay60 === 0);
T.ok('a hand-off without a death ends the first bearer too', S.summarize([fb(150, null, 12)]).metrics.firstBearerDay60 === 0);
T.ok('a run that ended before day 60 did not get there', S.summarize([fb(45, null, null)]).metrics.firstBearerDay60 === 0);
T.ok('four of five reads as 80%', S.summarize([fb(150, null, null), fb(90, null, null), fb(150, 70, 70), fb(150, 100, null), fb(150, 5, 5)]).metrics.firstBearerDay60 === 0.8);
// Rows without the record are left out, and said so; they never count as alive or dead.
const mixed = S.summarize([fb(150, null, null), row({})]);
T.ok('rows without a first-bearer record are excluded and counted', mixed.metrics.firstBearerDay60 === 1 && mixed.metrics.firstBearerKnown === 1 && S.render('p', mixed).includes('first-bearer record present on 1/2 runs'));
// Control: the old derivation (bearer deaths at end of run) would call the day-80 death "dead at 60".
T.ok('control: counting any bearer death as dead-at-60 gives a different answer', (bearers.filter(r => r.firstBearer.deathDay == null && r.firstBearer.changeDay == null && r.gameDays >= 60).length / bearers.length) !== d.metrics.firstBearerDay60);
// Context lines: promises and keepsake growth are means over what the game exposed.
const ctxRows = [row({ extra: { promises: { kept: 3, broken: 1 }, keepsakeLevels: [1, 3] } }), row({ extra: { promises: { kept: 1, broken: 1 }, keepsakeLevels: [2] } })];
const e = S.summarize(ctxRows);
T.ok('promises kept and broken are per-run means', e.metrics.promisesKeptPerRun === 2 && e.metrics.promisesBrokenPerRun === 1);
T.ok('keepsake level is a mean over worn keepsakes; none worn stays unknown', e.metrics.keepsakeLevelMean === 2 && S.summarize([row({})]).metrics.keepsakeLevelMean === null);

// The village is the survival target (2026-11-15): villages reaching the end,
// the loss rate and the run length of runs that ended.
const vrows = [
  win('feared', 'light', 'lesser'), win('beloved', 'light', 'full'),                 // two wins on day 90
  row({ endReason: 'over-other', gameDays: 95, extra: { tableResult: 'downgraded' } }), // sat, lost the door: an ending
  row({ endReason: 'village-lost', gameDays: 40 }), row({ endReason: 'village-lost', gameDays: 70 }),
  row({ endReason: 'survived', gameDays: 150 }),                                       // hit the day cap
];
const vs = S.summarize(vrows);
T.ok('a lost door at the Table still reaches the end; a cap run does not', vs.metrics.villagesReachedEndCount === 3 && vs.metrics.villagesReachedEnd === 0.5 && vs.verdicts.villagesReachedEnd === 'met');
T.ok('village loss rate and mean loss day', vs.metrics.villagesLost === 2 && Math.abs(vs.metrics.villageLossRate - 1 / 3) < 1e-9 && vs.metrics.lossDayMean === 55);
T.ok('run length counts ended runs only (the cap run survived)', vs.metrics.endedRuns === 5 && vs.metrics.runLengthMean === 77 && vs.metrics.runLengthMedian === 90 && vs.metrics.survivedToCap === 1);
T.ok('a 77-day mean is below the 80-120 band', vs.verdicts.runLengthMean === 'below');
T.ok('control: counting the cap run as ended would read inside the band', ((90 + 90 + 95 + 40 + 70 + 150) / 6) >= 80 && vs.verdicts.runLengthMean !== 'met');
T.ok('first bearer alive at day 60 is context, not a target', !S.TARGETS.firstBearerDay60 && S.render('p', vs).includes('CONTEXT first bearer alive at day 60'));
T.ok('all wins reaching the end is above the band', S.summarize(narrow).verdicts.villagesReachedEnd === 'above');

// Control: the same narrow field must not pass if the verdict logic ignored the cap.
T.ok('control: a win rate above the band is never reported as met', S.summarize(narrow).verdicts.winRate !== 'met');
T.ok('render names every target', Object.values(S.TARGETS).every(t => S.render('p', b).includes(t.label)));
T.done();
