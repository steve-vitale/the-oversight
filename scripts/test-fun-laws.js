#!/usr/bin/env node
// The laws of fun and replayability (docs/FUN-LAWS.md; scripts/fun-eval.js,
// scripts/lib/fun-laws.js, scripts/fun-probe.js). Steve 2026-12-17: "polishing
// the game almost entirel via sim and math bassedd on some empirial laws of
// fun and replayability". Proves, on prepared traces, that each law's
// reading computes what it claims:
//   1 meaningful choice: options that differ by less than the noise floor do
//     not count as mattering; most-often-best and -worst options; regret; the
//     branch runs are read off their names and the forced choice must be the
//     one taken; the policy's own choice reproduces the panel run
//   2 agency: the capable play against the first-run play, seed by seed
//   3 dice: the nested shares (play, world, dice) put the variance where it is
//   4 learnability: the competence ladder's steps are paired by seed
//   5 tension: danger, calm stretches, the doom tail is the trailing crisis
//     only, close calls
//   6 dead time: a day with only something new is not dead; one-option menus
//     and repeat presses are not decisions (on a stand-in Game)
//   7 readable failure: a death with full bars and no fight is out of the
//     blue; a Haven's loss warned by its hunger nights
//   8 variety: Jaccard distance, catalogue share, end evenness
//   9 build diversity: counts only the successful runs
//  10 comeback: a run that goes on without coming back has not recovered
//  11 pacing: the 80-120 day band
// and on real runs that the observer leaves the whole state unchanged and
// that the runner refuses the goal and confirmation seeds.
// Usage: node scripts/test-fun-laws.js
'use strict';
const path = require('path');
const cp = require('child_process');
const FL = require('./lib/fun-laws');
const FP = require('./fun-probe');
const FE = require('./fun-eval');

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}
const near = (a, b, e = 0.011) => a != null && Math.abs(a - b) <= e;
const J = JSON.stringify;

// Real runs first, in parallel (one harness per process).
const probe = (env) => new Promise((resolve) => {
  const child = cp.spawn(process.execPath, [path.join(__dirname, 'fun-probe.js')], { env: Object.assign({}, process.env, env), stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '', err = '';
  child.stdout.on('data', d => { out += d; });
  child.stderr.on('data', d => { err = (err + d).slice(-1500); });
  child.on('exit', (code) => { try { resolve(JSON.parse(out)); } catch (e) { resolve({ error: 'exit ' + code + ': ' + err }); } });
});
const runs = Promise.all([
  probe({ SEED: '7', POLICY: 'playloop', DAYS: '4' }),
  probe({ SEED: '7', POLICY: 'playloop', DAYS: '4', NO_OBSERVER: '1' }),
]);

const T = (d, o) => Object.assign({ d, span: 1, wave: 1, season: 'fall', bearer: 'b1', hp: 100, food: 0.9, water: 90, pantry: 60000, pack: 0, roster: 12, hungry: 0, scattered: false, abil: 0, fights: 0, deaths: 0, bearerDeaths: 0, losses: 0, acts: 10, dec: {}, opts: {}, open: {}, nov: { content: 0, knowledge: 0 } }, o || {});
const days = (n, f) => Array.from({ length: n }, (_, i) => T(i + 1, f ? f(i + 1) : {}));
const run = (policy, seed, o) => Object.assign({ policy, seed, days: 150, landingMode: 'fixed', outcome: { won: false, havenKept: false, days: 60 }, arm: {}, deaths: [], fights: [], trace: days(60) }, o || {});

(async () => {
  // 1. Meaningful choice.
  const st = (opts, own, noise) => ({ policy: 'p', seed: 1, D: 10, type: 'day', options: Object.fromEntries(Object.entries(opts).map(([k, v]) => [k, { v }])), own, noise, invalid: {} });
  const states = [st({ a: 5, b: 8 }, 'a', 0.5), st({ a: 4, b: 7 }, 'a', 0.5), st({ a: 6, b: 9 }, 'b', 0.5), st({ a: 5, b: 5.2 }, 'a', 0.5)];
  const mc = FL.meaningfulChoice(states).types['p day'];
  ok('the noise floor is the median gap between the own choice and the same choice on fresh dice', FL.meaningfulChoice(states).tol === 0.5);
  ok('options closer than the noise floor do not count as a choice that matters', mc.matters === 0.75, J(mc));
  ok('the option best in 3 of 4 states is the most often best; the other the most often worst', mc.bestOption.option === 'b' && near(mc.bestOption.share, 0.75) && mc.worstOption.option === 'a' && near(mc.worstOption.share, 0.75), J([mc.bestOption, mc.worstOption]));
  ok('regret: the best value less the value of the policy\'s own pick', near(mc.regretMean, (3 + 3 + 0 + 0.2) / 4), J(mc.regretMean));
  // Branch runs read off their names.
  const ftr = (v) => days(30, (d) => (d >= 20 ? { roster: v } : {}));
  const panel1 = [run('playloop', 1, { firsts: { day: [[5, 'hunt', 4], [10, 'forage', 4]] }, trace: ftr(12) })];
  const br = (what, pick, v) => ({ _name: 'playloop-1-D10-' + what, firsts: { day: [[10, pick, 4]] }, trace: ftr(v), arm: { stopped: 30 }, outcome: { havenKept: true } });
  const bs = FL.branchStates([br('day-forage', 'forage', 12), br('day-hunt', 'hunt', 15), br('day-visit', 'forage', 12), br('noise', 'forage', 12.5)], panel1, 10);
  const s0 = bs[0] || {};
  ok('branch runs: forced options where the forced choice was taken; one not taken is invalid', bs.length === 1 && s0.type === 'day' && Object.keys(s0.options).sort().join() === 'forage,hunt' && /forage/.test(s0.invalid.visit), J(s0));
  ok('the own choice is the panel run\'s first decision on or after the day; its forced run reproduces it', s0.own === 'forage' && s0.reproduced === true && near(s0.options.hunt.v - s0.ownValue, 3), J(s0));
  ok('the noise run gives the noise of the own choice', near(s0.noise, 0.5), J(s0.noise));
  ok('the runner\'s branch case names are the names the reader parses', FE.cases(FE.config({}), ['branch']).every(c => FL.branchName(c.name)) && FL.branchName('capable-33001-D35-offer-rank2').want === 'rank2');
  ok('value at the horizon: people, food weeks, health, bearer deaths, the Haven', FL.valueAt([T(1), T(11, { roster: 10, pantry: 14000, hp: 50, bearerDeaths: 1 })], 11).v === 10 + 0.5 + 0.5 - 1);

  // 2. Agency.
  const ag = FL.agency([1, 2, 3, 4].flatMap(s => [run('capable', s, { arm: { stopped: 0 }, outcome: { havenKept: false, days: 100 + s } }), run('naive', s, { outcome: { havenKept: false, days: 50 + s } })]));
  ok('agency: the capable play outlives the first-run play on every matched seed, by 50 days', ag.skill.fixed.wins === 1 && ag.skill.fixed.daysGap === 50, J(ag.skill));
  ok('agency: the policy explains nearly all of days survived when it sets them', ag.landings.fixed.days.play > 0.99, J(ag.landings.fixed));

  // 3. Dice.
  const dr = (seed, stream, y) => ({ policy: 'p', seed, arm: { diceBurn: stream }, outcome: { havenKept: true, days: y }, days: 150, trace: [] });
  const world = FL.nested([1, 2, 3].flatMap(s => [0, 1, 2].map(k => dr(s, k, 10 * s))), r => r.outcome.days);
  const dice = FL.nested([1, 2, 3].flatMap(s => [0, 1, 2].map(k => dr(s, k, 10 * k))), r => r.outcome.days);
  ok('dice: identical streams within a seed leave the dice nothing', world.dice === 0 && world.world === 1, J(world));
  ok('dice: outcomes that follow only the stream are all dice', dice.dice === 1 && dice.world === 0, J(dice));
  const dpanel = [run('p', 1, { trace: days(20, d => ({ pantry: 1000 * d })), outcome: { havenKept: false, days: 40 } })];
  const ddice = [run('p', 1, { arm: { diceBurn: 1009 }, trace: days(20, d => ({ pantry: d < 6 ? 1000 * d : 7 })), outcome: { havenKept: false, days: 50 } })];
  const DS = FL.diceShare(dpanel, ddice);
  ok('dice arm: the panel run is stream 0; the dice change the pantry from day 6', DS.runs === 2 && DS.divergeDay.p === 6 && DS.all.days.dice === 1, J(DS));
  // Varied by default (Steve 2026-12-18: "Sims should vary."): the panel
  // lands varied, the dice and branch arms land as the panel does, and a
  // dice run's stream 0 is the panel run of its own landing.
  const C0 = FE.config({}), C2 = FE.config({ LANDINGS: 'fixed,varied' });
  ok('fun-eval lands varied by default; the dice and branch arms land with the panel; LANDINGS=fixed,varied keeps the fixed arms', C0.landings.join() === 'varied' && FE.cases(C0, ['panel', 'dice', 'branch']).every(c => c.env.SIM_LANDING === 'varied') && FE.cases(C2, ['dice', 'branch']).every(c => c.env.SIM_LANDING === 'fixed') && FE.cases(C2, ['panel']).some(c => c.env.SIM_LANDING === 'fixed'), J([C0.landings, C2.landings]));
  const vpanel = dpanel.concat([run('p', 1, { landingMode: 'varied', trace: days(20, d => ({ pantry: 500 * d })), outcome: { havenKept: false, days: 30 } })]);
  const vdice = [run('p', 1, { landingMode: 'varied', arm: { diceBurn: 1009 }, trace: days(20, d => ({ pantry: d < 9 ? 500 * d : 7 })), outcome: { havenKept: false, days: 35 } })];
  const VS = FL.diceShare(vpanel, vdice);
  ok('dice arm: a varied dice run pairs with the varied panel run of its seed, never the fixed one', VS.runs === 2 && VS.divergeDay.p === 9, J(VS));

  // 4. Learnability.
  const lad = FL.ladder([1, 2, 3].flatMap(s => [run('naive', s, { outcome: { days: 50 } }), run('playloop', s, { outcome: { days: 80 + s } }), run('capable', s, { outcome: { days: 100 } })]));
  ok('the ladder: each step paired by seed (naive>playloop +32, playloop>capable +18)', lad.steps.length === 2 && near(lad.steps[0].meanPaired, 32) && near(lad.steps[1].meanPaired, 18) && lad.steps[0].medianDays === 32, J(lad.steps));
  ok('a step between the play loop and the classic surface is reported, not read as a competence step', !lad.steps[0].crossSurface && lad.steps[1].crossSurface && FL.headline({ ladder: lad }).learnability.filter(m => m.id === 'ladderStep').length === 1);

  // 5. Tension.
  const doom = run('p', 1, { outcome: { havenKept: false, days: 20 }, trace: days(20, d => (d === 5 || d >= 18 ? { hungry: 1 } : {})) });
  const tn = FL.tension([doom]).p;
  ok('the doom tail is the trailing crisis before a lost Haven, not every crisis day', tn.doomTailMedian === 3, J(tn.doomTailMedian));
  ok('danger share and the longest calm stretch', near(tn.dangerShare, 4 / 20) && tn.longestCalmMedian === 12, J([tn.dangerShare, tn.longestCalmMedian]));
  const cc = run('p', 1, { trace: [T(1), T(2, { hp: 15 }), T(3), T(4), T(5), T(6, { hp: 10 }), T(7, { bearerDeaths: 1, bearer: 'b2' })], fights: [{ day: 3, hpLost: 60, result: 'won' }, { day: 4, hpLost: 70, result: 'lost', bearerDied: false }] });
  ok('close calls: under 20 HP and alive three days on, or half the HP lost in a fight won', FL.closeCalls(cc) === 2, J(FL.closeCalls(cc)));

  // 6. Dead time.
  const dt = FL.deadTime([run('p', 1, { trace: [T(1, { dec: { day: 1 } }), T(2, { nov: { content: 2, knowledge: 0 } }), T(3, { dec: { offer: 1 } }), T(4, { fights: 1 })], firsts: { day: [[1, 'forage'], [2, 'forage'], [3, 'hunt']] } })]).p;
  ok('a day with a fight or an event decision is live; a routine-only day is dead; something new is live only in the lenient reading', near(dt.deadShare, 0.5) && near(dt.deadShareWithNovelty, 0.25), J(dt));
  ok('chores: actions that are not a choice among options; the routine repeat rate', near(dt.choreShare, 1 - 2 / 40) && near(dt.routineRepeat, 0.5), J(dt));
  // The decision recorder, on a stand-in Game.
  const G = { state: { scholar: { day: 3, abilityChoices: [] } }, journeyKinds() { return this._k; }, journeyStart() { return true; }, journeyWalk() { return true; } };
  const fo = FP.observeFun(G, { groups: {} });
  fo.F.inPolicy = 1;
  G._k = [{ id: 'forage', plans: [{ kind: 'forage' }] }];
  G.journeyKinds(); G.journeyStart({ kind: 'forage' });
  G._k = [{ id: 'forage', plans: [{ kind: 'forage' }] }, { id: 'hunt', plans: [{ kind: 'hunt' }] }, { id: 'visit', plans: [] }];
  G.journeyKinds(); G.journeyStart({ kind: 'hunt' }); G.journeyStart({ kind: 'hunt' }); G.journeyWalk();
  fo.F.inPolicy = 0; G.journeyKinds(); G.journeyStart({ kind: 'forage' });
  const dd = fo.F.decisions.day || {};
  ok('the recorder: a one-option menu, a repeat press and a press outside the policy are not decisions', dd.n === 2 && dd.two === 1 && dd.picks.hunt === 1 && dd.avail.forage === 1 && !dd.avail.visit && fo.F.days[3].acts === 4, J([dd, fo.F.days[3]]));
  const lg = fo.F.ledger;
  ok('the press ledger: one-option, decision, repeat and plain-action presses by place, function and verb', lg['away|journeyStart|forage|single'] === 1 && lg['away|journeyStart|hunt|decision'] === 1 && lg['away|journeyStart||repeat'] === 1 && lg['away|journeyWalk||action'] === 1 && Object.keys(lg).length === 4, J(lg));
  // The day budget, from a prepared ledger: 10 days, 20 presses.
  const bud = FL.dayBudget([run('p', 1, { trace: [T(10, { span: 10 })], decisions: { home: { avail: { putaway: 30, cook: 30 }, picks: { putaway: 29, cook: 10 } } },
    ledger: { 'haven|counterDo|putaway|decision': 8, 'haven|counterDo|cook|decision': 4, 'away|areaDo|forage|action': 5, 'fight|tbPlayerStrike||open': 2, 'away|journeyStart||repeat': 1 },
    ledgerDays: { 3: { 'haven|counterDo|putaway|decision': 8 }, 4: { 'haven|counterDo|cook|decision': 4 }, 5: { 'fight|tbPlayerStrike||open': 2 } } })]).p;
  ok('day budget: the near-certain pick is a chore, the open choice and events are decisions; food work named', near(bud.pressesPerDay, 2) && near(bud.decisionsPerDay, 0.6) && near(bud.choresPerDay, 1.4) && near(bud.byClass.obvious, 0.8) && near(bud.foodChoreShare, 13 / 14), J(bud));
  ok('day budget: a day is live only with a real decision (the obvious putaway day is not)', near(bud.liveDayShare, 0.2) && bud.topChores[0].verb === 'putaway' && bud.byWhere.haven.decisions === 0.4, J(bud));

  // 7. Readable failure.
  const rf = run('p', 1, {
    trace: [T(8), T(9, { hp: 30 }), T(10, { bearer: 'b2' }), T(18, { bearer: 'b2' }), T(19, { bearer: 'b2' }), T(20, { bearer: 'b3' }), T(28, { bearer: 'b3' }), T(29, { bearer: 'b3' })],
    deaths: [{ day: 10, bearer: true, cause: 'the wild' }, { day: 20, bearer: true, cause: 'starvation' }, { day: 30, bearer: true, cause: 'a stranger' }],
    fights: [{ day: 30, result: 'lost' }],
  });
  const rd = FL.readable([rf]).p;
  ok('a bearer death after full bars and no fight is out of the blue; hurt or a fight is warned', near(rd.readable, 2 / 3) && rd.outOfTheBlue.length === 1 && rd.outOfTheBlue[0].cause === 'starvation', J(rd));
  const lostWarned = run('p', 2, { outcome: { havenKept: false, days: 30 }, trace: days(30, d => (d >= 25 ? { hungry: d - 24 } : {})) });
  const lostBlind = run('p', 3, { outcome: { havenKept: false, days: 30 }, trace: days(30, d => (d === 30 ? { hungry: 1 } : {})) });
  const rl = FL.readable([lostWarned, lostBlind]).p;
  ok('a lost Haven is warned when its hunger nights show 3+ days before the end', rl.lostHavens === 2 && rl.lossesWarned === 0.5, J(rl));

  // 8. Variety.
  ok('Jaccard distance of {a,b,c} and {b,c,d} is 0.5', FL.jaccardDistance(['a', 'b', 'c'], ['b', 'c', 'd']) === 0.5);
  const vr = (seed, met, won) => run('p', seed, { reach: { monsters: { met } }, outcome: { won, havenKept: true, days: 150 } });
  const cat = { groups: { monsters: ['m1', 'm2', 'm3', 'm4'] } };
  const V = FL.variety([vr(1, { m1: 1, m2: 1 }, true), vr(2, { m2: 1, m3: 1 }, false)], cat)['p fixed'];
  ok('variety: content distance, catalogue share and how evenly runs end', near(V.contentDistance, 2 / 3) && V.contentShare === 0.5 && V.ends.evenness === 1 && V.successContentShare === 0.5, J(V));

  // 9. Build diversity among the successful.
  const bd = (seed, b, o) => run('p', seed, Object.assign({ gained: { build: { [b]: 20 } } }, o));
  const B = FL.buildDiversity([bd(1, 'brawler'), bd(2, 'brawler'), bd(3, 'brawler'), bd(4, 'hunter', { outcome: { won: true, havenKept: true, days: 120 } }), bd(5, 'hunter/x', { outcome: { won: true, havenKept: true, days: 110 } }), bd(6, 'forager', { arm: { stopped: 150 }, outcome: { havenKept: true, days: 150 } })]).all;
  ok('build diversity counts only the successful runs (won, or kept to the cap), by path', B.successes === 3 && B.top === 'hunter' && near(B.topShare, 2 / 3) && B.k === 2, J(B));

  // 10. Comeback.
  const fam = (d0, back) => days(60, d => (d >= 10 && (back ? d < 15 : true) ? { hungry: 1 } : {}));
  const rc = FL.recovery([
    run('p', 1, { outcome: { havenKept: true, days: 60 }, arm: { stopped: 60 }, trace: fam(10, true) }),
    run('p', 2, { outcome: { havenKept: true, days: 60 }, arm: { stopped: 60 }, trace: fam(10, false) }),
    run('p', 3, { outcome: { havenKept: false, days: 20 }, trace: fam(10, false).slice(0, 20) }),
  ]).p;
  ok('a bad turn: came back, went on without coming back, went under', rc.turns === 3 && near(rc.recovered, 1 / 3) && near(rc.fatal, 1 / 3), J(rc));

  // 11. Pacing.
  const pc = FL.pacing([60, 90, 100, 140].map((d, i) => run('p', i, { outcome: { havenKept: false, days: d } }))).p;
  ok('pacing: two of four runs end inside 80-120 days', pc.in80to120 === 0.5 && pc.daysMedian === 95, J(pc));

  // Bands and ranking.
  ok('the gap outside a band, in band units', FL.gap('lengthMedian', 60) === 1 && FL.gap('lengthMedian', 100) === 0 && FL.gap('diceShare', 0.5) === 1);
  const rk = FL.rank({ a: [{ id: 'lengthMedian', gap: 0 }], b: [{ id: 'diceShare', gap: 2 }, { id: 'diceShare', gap: 1 }] });
  ok('laws rank by their worst reading per metric', rk[0].law === 'b' && rk[0].gap === 2 && rk[1].gap === 0, J(rk));
  const doc = require('fs').readFileSync(path.join(__dirname, '..', 'docs', 'FUN-LAWS.md'), 'utf8');
  ok('every law\'s band is marked proposed in docs/FUN-LAWS.md, never as Steve\'s', /\*\*Every band on this page is proposed\.\*\*/.test(doc) && (doc.match(/\*\*Healthy \(proposed\)\.\*\*/g) || []).length === 11 && !/Healthy \(Steve/.test(doc) && Object.values(FL.BANDS).every(b => b.what && b.scale > 0));

  // The runner refuses the holdout seeds and caps parallel runs at 3.
  let refused = false;
  try { FE.config({ SEEDS: '5001-5003' }); } catch (e) { refused = /holdout/.test(e.message); }
  let refused2 = false;
  try { FE.config({ SEEDS: '33001-33002', BRANCH_SEEDS: '50101', DICE_SEEDS: '33001' }); } catch (e) { refused2 = /holdout/.test(e.message); }
  ok('the runner refuses goal and confirmation seeds, and runs at most 3 at once', refused && refused2 && FE.config({ JOBS: '12' }).jobs === 3);

  const [obs, raw] = await runs;
  ok('the probe ran a real run and recorded its days and decisions', !obs.error && obs.trace && obs.trace.length >= 3 && obs.decisions && (obs.decisions.day || {}).two >= 2, obs.error || J(obs.decisions && obs.decisions.day));
  ok('the observer leaves the whole saved state unchanged (same hash without it)', !raw.error && obs.fingerprint && obs.fingerprint.state === raw.fingerprint.state && J(obs.fingerprint) === J(raw.fingerprint), J([obs.fingerprint, raw.fingerprint]));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
