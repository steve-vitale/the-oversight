#!/usr/bin/env node
// test-join-log.js: the probes' record of each request to join (the lead
// 2026-12-24; names agreed with w14). state.joinLog holds one entry per
// request: day, via, arch, cause, trouble kind, village, stores in kcal and
// nights, the pantry days shown, the card's food words, a hard season; then
// the answer and its day, the arrival day (or why they never came) and the
// roster id, and when and how they left.
// 1. On the real engine: a request, refused; a request, accepted, arrived and
//    later gone; a wayfarer taken in at the gate (accepted at once); an
//    arrival that never came has no arrival day.
// 2. Observation only: the same seed, the same play-loop bot run, with the
//    log on and with every log write made a no-op, ends in the same game
//    (state, log and random draws), apart from the log itself. Each run is
//    a child process (one harness per process).
// Failing control for 2: a log write that also spends a random number is seen
// as a different game.
// Mutant: join-log-touches-game (scripts/mutants.json).
// Usage: node scripts/godpath/test-join-log.js [seed]
'use strict';
const path = require('path');
const { execFileSync } = require('child_process');
const K = require('./lib');

// 20 days (was 12): on lead/next 492ed13d6d no one asks to join in this
// seed's first 12 days, so the observation check had nothing to observe.
const DAYS = 20;
async function runChild(seed, mode) {
  const { loadGame, setupGame, quietLog, runDays } = require(path.join(K.ROOT, 'scripts/sim-harness.js'));
  const pmod = require(path.join(K.ROOT, 'scripts/policies/playloop.js')); const policy = pmod.playloop || pmod;
  const { Game: G } = await loadGame({ seed, landing: 'varied' });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  if (mode === 'off') { G.joinLogNote = () => null; G.joinLogRequest = () => null; }
  if (mode === 'rng') { const o = G.joinLogNote; G.joinLogNote = function () { Math.random(); return o.apply(this, arguments); }; }
  let draws = 0; const r0 = Math.random; Math.random = function () { draws++; return r0.apply(this, arguments); };
  const ctx = {}; const w = Object.assign({}, policy); if (policy.setup) { w.setup = policy.setup.bind(policy); w.setup(G, ctx); }
  // The prepared push: a neighbour's people hungry from day 0, so requests come inside the run.
  for (const ov of (G.state.otherVillages || [])) if (ov && ov.id !== 'haven') ov.famine = true;
  await quietLog(async () => { await runDays(G, w, { days: DAYS, ctx }); });
  const log = (G.state.joinLog || []).slice();
  // pacing is wall-clock play time (real milliseconds), different on every run, log or no log.
  const strip = (k, v) => (k === 'joinLog' || k === 'logKey' || k === 'pacing' ? undefined : v);
  const crypto = require('crypto');
  const digest = crypto.createHash('sha256').update(JSON.stringify(G.state, strip)).digest('hex').slice(0, 16);
  const said = crypto.createHash('sha256').update(JSON.stringify((G.log || []).map(x => (x && x.text) || x))).digest('hex').slice(0, 16);
  if (process.env.JOINLOG_DUMP) require('fs').writeFileSync(process.env.JOINLOG_DUMP + '-' + mode + '.json', JSON.stringify(G.state, strip));
  return { digest, said, draws, day: G.state.scholar.day, entries: log.length, answered: log.filter(e => e.answer).length, sample: log[0] || null };
}

(async () => {
  // Seed 74412 since 2026-12-28 (was 74411): with everyone starting new (C18)
  // the original body eats as a founder from day 1, Haven's stores run lower
  // and on 74411 no famine neighbour asks to join in the 20 days, so the
  // observation check had nothing to observe. Seeds 1, 7, 42, 74412 and 74413
  // all log requests. The checks are unchanged.
  const seed = Number(process.argv[2]) || 74412;
  if (process.argv[3] === 'child') { console.log('RESULT ' + JSON.stringify(await runChild(seed, process.argv[4]))); return; }
  const T = K.reporter('join-log');
  const G = await K.load({ seed: 7 });
  await K.newRun(G);
  G.say = () => {};
  const m = G.mshipState();
  const ovs = (G.state.otherVillages || []).filter(o => o && !o.extinct);
  for (const ov of ovs) if (!Array.isArray(ov.roster) && G.genVillageRoster) G.genVillageRoster(ov);
  const ov = ovs.find(o => (o.roster || []).filter(p => p && p.alive !== false && (p.age | 0) >= 18).length >= 3);
  const [a, b] = ov.roster.filter(p => p && p.alive !== false && (p.age | 0) >= 18);
  G.migrantDrawn = () => [{ id: ov.id, name: ov.name, weight: 1 }];
  ov.famine = true;
  m.applications.length = 0; G.state.joinLog = [];
  for (const p of ov.roster) if (p) p.leaveResolve = 0;
  a.leaveResolve = 1000; b.leaveResolve = 0;
  G.considerApplications();
  const app1 = m.applications.find(x => x.faceId === a.id);
  const e1 = (G.state.joinLog || [])[0] || {};
  const want = ['day', 'via', 'cause', 'village', 'villageName', 'storesKcal', 'storesNights', 'pantryDaysShown', 'foodWords', 'hardSeason'];
  T.ok('a request is logged as it is made, with every field', !!app1 && want.every(k => k in e1) && e1.via === 'applicant' && e1.cause === 'famine' && e1.village === ov.id && typeof e1.foodWords === 'string' && e1.foodWords.length > 0, JSON.stringify(e1));
  T.ok('its food words are the card\'s own', app1 && G.judgeApplication(app1).reasons.indexOf(e1.foodWords) >= 0, JSON.stringify([e1.foodWords, app1 && G.judgeApplication(app1).reasons]));
  G.refuseApplication(app1.id);
  T.ok('a refusal is logged with its day', e1.answer === 'refuse' && e1.answerDay === G.state.scholar.day, JSON.stringify(e1));
  // accepted, arrived, gone
  a.leaveResolve = 0; b.leaveResolve = 1000; m.turnedAway = {};
  G.considerApplications();
  const app2 = m.applications.find(x => x.faceId === b.id);
  G.acceptApplication(app2.id);
  const e2 = G.state.joinLog[G.state.joinLog.length - 1];
  T.ok('an acceptance is logged', e2.answer === 'accept' && e2.id === app2.id, JSON.stringify(e2));
  app2.arriveDay = G.state.scholar.day; G.arrivalTick();
  T.ok('the arrival day and the roster id are logged', e2.arriveDay === G.state.scholar.day && !!e2.rosterId && G.state.village.roster.indexOf(e2.rosterId) >= 0, JSON.stringify(e2));
  G.removeVillager(e2.rosterId, 'fled');
  T.ok('when they leave, the day and how', e2.leftDay === G.state.scholar.day && e2.leftHow === 'fled', JSON.stringify(e2));
  // a wayfarer taken in at the gate
  m.arrivals.push({ id: 'wf_test', charId: 'wf_test', name: 'Ro Vance', day: G.state.scholar.day, arriveDay: G.state.scholar.day, status: 'accepted', via: 'wayfarer', arch: 'hungry_stranger', road: true });
  G.arrivalTick();
  const e3 = G.state.joinLog.find(e => e.id === 'wf_test') || {};
  T.ok('a wayfarer at the gate: logged as asked and accepted at once, with its arch', e3.via === 'wayfarer' && e3.arch === 'hungry_stranger' && e3.answer === 'accept' && e3.answerDay === G.state.scholar.day, JSON.stringify(e3));
  T.ok('and its arrival when it walks in', e3.arriveDay === G.state.scholar.day || e3.arriveFailed != null, JSON.stringify(e3));
  // an arrival that never came
  m.arrivals.push({ id: 'wf_gone', charId: 'wf_gone', name: 'Nobody', day: G.state.scholar.day, arriveDay: G.state.scholar.day, status: 'accepted', via: 'wayfarer', arch: 'news_runner', road: true });
  const tm = G.takeMigrant; G.takeMigrant = () => ({ ok: false, reason: 'gone' }); G.arrivalTick(); G.takeMigrant = tm;
  const e4 = G.state.joinLog.find(e => e.id === 'wf_gone') || {};
  T.ok('one who never came has no arrival day, and says why', e4.arriveDay == null && e4.arriveFailed === 'gone', JSON.stringify(e4));

  // 2. observation only
  const child = mode => { try { const out = execFileSync(process.execPath, [__filename, String(seed), 'child', mode], { encoding: 'utf8', maxBuffer: 64 << 20 }); const mm = /RESULT (.*)/.exec(out); return mm ? JSON.parse(mm[1]) : null; } catch (e) { console.warn('[test] child', mode, e && e.message); return null; } };
  const on = child('on'), off = child('off');
  T.ok('fixture: the run with the log on logs requests, some answered (' + (on && on.entries) + ' entries, ' + (on && on.answered) + ' answered)', on && on.entries > 0 && on.answered > 0, JSON.stringify(on));
  T.ok('with the log on and off, the same seed ends in the same game: state, what was said and the random draws', on && off && on.digest === off.digest && on.said === off.said && on.draws === off.draws && on.day === off.day, JSON.stringify({ on, off }));
  const rng = child('rng');
  T.ok('control: a log write that spends a random number is seen as a different game', rng && off && (rng.digest !== off.digest || rng.draws !== off.draws), JSON.stringify({ rng, off }));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
