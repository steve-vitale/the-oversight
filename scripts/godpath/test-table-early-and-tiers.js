'use strict';
// THE TABLE: EARLY, AND WHAT A WIN MEANS (Steve 2026-11-16: "if they are
// strong enough to win they should be allowed to go early, but the final
// challenges etc shouldn't become easier ... no cop out respected village ...
// The lowest level win is 'survived game, but subjugated as a species after
// a lesser table seat'"). Proven through the live runtime:
// - no day floor: the Table exists and previews as soon as the seat bar
//   holds, at day 40 the same as day 120, with the same door prices;
// - the Respected Village cash-out is gone (engine, data, Haven button);
// - a door walked to its end from the lesser seat wins as 'subjugated' and
//   says so; from the full seat it wins as 'full'; a lost door is no win.
// Failing control: put the old day-90 floor back and the day-40 preview
// disappears.
const fs = require('fs'), path = require('path');
const K = require('./lib'), T = K.reporter('table-early-and-tiers');

(async () => {
  const G = await K.load({ seed: 20261116, narration: true });
  K.newRun(G);
  const s = G.state.scholar;

  T.section('no cash-out');
  T.ok('the engine has no Respected Village exit', typeof G.ladderCashOut !== 'function' && typeof G._ladderCashOutEnding !== 'function');
  T.ok('the endings data has no respected-village entry', !(((G.data.tableEndings || {}).paths || {})['respected-village']));
  const app = fs.readFileSync(path.join(K.ROOT, 'src/js/app.js'), 'utf8');
  T.ok('the Haven has no cash-out button', !/data-ladder-cashout|Respected Village/.test(app));

  T.section('no day floor, same challenge');
  // open the Table on a seat bar that holds (forced seat, live preview code)
  const pg = G.progState();
  pg.tableWaiting = true; pg.tableDone = false;
  const _seat = G.tableSeat;
  G.tableSeat = () => ({ seat: 'lesser', detail: {} });
  s.day = 40; const p40 = G.tablePreview();
  const price40 = JSON.stringify(G.tableEarnedPaths().map(p => [p.id, p.earned, G.tablePrice(p.id).open]));
  s.day = 120; const p120 = G.tablePreview();
  const price120 = JSON.stringify(G.tableEarnedPaths().map(p => [p.id, p.earned, G.tablePrice(p.id).open]));
  T.ok('the Table previews on day 40', !!p40, JSON.stringify(p40 || null).slice(0, 120));
  T.ok('doors and prices on day 40 are those of day 120 (no early discount)', price40 === price120, price40.slice(0, 160));
  const _floor = G.winDayFloorOk;
  G.winDayFloorOk = function () { return ((this.state.scholar || {}).day || 0) >= 90; };
  s.day = 40;
  T.ok('control: the old day-90 floor hides the day-40 Table', G.tablePreview() === null);
  G.winDayFloorOk = _floor;
  G.tableSeat = _seat;

  T.section('the build prices the door, on any day');
  const pid = 'beloved';
  const facts0 = G.tableRunFacts(pid);
  const withFacts = (over) => { const _f = G.tableRunFacts; G.tableRunFacts = function (p) { return Object.assign({}, _f.call(this, p), over); }; const o = G.tablePrice(pid).open; G.tableRunFacts = _f; return o; };
  // DESIGN CHANGE ON PURPOSE (Steve 2026-11-17, "Both, war first": the Table
  // reads what the build did). The price reads lateKills, discovered and
  // practice in place of wave faced, synergies in play and abilities held.
  const weak = withFacts({ lateKills: 0, veterans: 0, discovered: 2, practice: 0, keepsake: 1 });
  const strong = withFacts({ lateKills: 12, veterans: 4, discovered: 16, practice: 6, keepsake: 3 });
  T.ok('an incredible build opens the door far higher than a thin one', strong - weak >= 12, `weak ${weak} strong ${strong}`);
  T.ok('the run facts include what the build did', ['lateKills', 'discovered', 'practice'].every(k => k in facts0), JSON.stringify(facts0));
  const filled = withFacts({ wave: 5, synergies: 9, abilities: 6, lateKills: 0, discovered: 2, practice: 0, veterans: 0, keepsake: 1 });
  T.ok('CONTROL: wave 5 faced, 6 abilities held and 9 synergies in play buy nothing on their own', filled === weak, `filled ${filled} weak ${weak}`);
  const add = G.data.tableBeats.price.barAdd;
  const TS0 = G.tableState(); const keep0 = { path: TS0.path, opening: TS0.opening, branch: TS0.branch };
  TS0.path = pid; TS0.branch = 'light'; TS0.opening = { path: pid, open: 0, terms: [] };
  const raw = G.data.tableBeats.paths[pid].bar.light;
  T.ok('every door bar carries barAdd (the beats alone never carry a door)', add > 0 && G.tableBar(TS0).bar === raw + add, `bar ${G.tableBar(TS0).bar} raw ${raw} add ${add}`);
  G.data.tableBeats.price.barAdd = 0;
  T.ok('control: without barAdd the bar is the beats-only bar', G.tableBar(TS0).bar === raw);
  G.data.tableBeats.price.barAdd = add;
  Object.assign(TS0, keep0);

  T.section('what a win means');
  const settle = (seat, failed) => {
    G.over = false; G.won = false;
    const TS = G.tableState();
    TS.seat = seat; TS.failedDoors = failed ? ['beloved'] : []; TS.path = 'beloved'; TS.winTier = undefined;
    const before = G.log.length;
    const r = G.tableSettle(TS);
    return { r, tier: TS.winTier, won: G.won, said: G.log.slice(before).map(x => String(x.text || x)).join(' | ') };
  };
  const lesser = settle('lesser', false);
  T.ok('a lesser-seat door walked to its end is a win, tier subjugated', lesser.won && lesser.r === 'won' && lesser.tier === 'subjugated', JSON.stringify(lesser).slice(0, 200));
  T.ok('the game says the species is subjugated', /SUBJUGATED/.test(lesser.said) && /did not win the planet back/.test(lesser.said));
  const full = settle('full', false);
  T.ok('a full-seat win is tier full and never says subjugated', full.won && full.tier === 'full' && !/SUBJUGATED/.test(full.said));
  const lost = settle('lesser', true);
  T.ok('a lost door is no win and carries no tier', !lost.won && lost.r === 'downgraded' && lost.tier === undefined);

  T.done();
})().catch(e => { console.error('HARNESS ERROR:', e); process.exit(2); });
