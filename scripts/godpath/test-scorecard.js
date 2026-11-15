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
T.ok('gods are distinct across all runs', b.metrics.godsSeen === 2 && b.verdicts.godsSeen === 'below');
T.ok('bearer deaths count player entries only', b.metrics.bearerDeathsPerRun === 1);
T.ok('villages lost are counted from the end reason', b.metrics.villagesLost === 3);

// Unknown stays unknown: wins whose door the game did not expose.
const blind = [win(null, null, null), win(null, null, null)];
const c = S.summarize(blind);
T.ok('unexposed doors are counted as unknown, not as a door', c.metrics.doors.unknown === 2 && c.metrics.doorsAtFivePercent === 0);
T.ok('a metric the sweep cannot derive is unknown, never met', c.verdicts.firstBearerDay60 === 'unknown');

// Control: the same narrow field must not pass if the verdict logic ignored the cap.
T.ok('control: a win rate above the band is never reported as met', S.summarize(narrow).verdicts.winRate !== 'met');
T.ok('render names every target', Object.values(S.TARGETS).every(t => S.render('p', b).includes(t.label)));
T.done();
