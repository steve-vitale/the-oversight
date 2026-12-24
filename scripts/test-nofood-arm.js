#!/usr/bin/env node
// test-nofood-arm.js: the goals probe's nofood arm (playloop.js NOFOODCALLS)
// answers no decision about Haven's food, and the probe counts them where the
// game takes them, so a leak shows (lead 2026-12-24; food-decisions-matter
// reads unknown unless every nofood run reports foodAnswers 0).
// The control is the same bot, seed and days as itself: it must answer some.
// Usage: node scripts/test-nofood-arm.js [--run <arm>] (its own child process)
'use strict';
const path = require('path');
const { spawnSync } = require('child_process');
const K = require('./godpath/lib.js'); // installs the mutation hook first
const PROBE = require('./goals-probe.js');
const SEED = 9203, DAYS = 30;
if (process.argv[2] === '--run') {
  PROBE.probe({ seed: SEED, policyName: 'playloop', days: DAYS, arm: process.argv[3] })
    .then(o => { process.stdout.write('\nRESULT ' + JSON.stringify({ n: o.foodAnswers, by: o.foodAnswered, promises: o.foodPromises }) + '\n'); process.exit(0); },
      e => { console.error(e && e.stack || e); process.exit(2); });
} else main();

function main() {
  const T = K.reporter('nofood-arm');
  const PL = require('./policies/playloop.js');
  T.section('the cards');
  const P = { status: () => ({ pantryDays: 1, rosterCount: 12 }), havenPeople: () => Array.from({ length: 11 }, (_, i) => ({ vid: 'v' + i })), view: { pantryKcal: () => 9000 }, st: () => ({ scholar: { day: 30, health: 100 }, village: {} }), reserve: () => ({ warning: true, kcal: 0, remaining: 1 }) };
  const pick = (card, arm) => { PL.playloop.lastCtx = arm ? { arm } : {}; const c = PL.sense.askChoice(P, card, PL.playloop.lastCtx); PL.playloop.lastCtx = {}; return c && c.id; };
  const card = (kind, text, ...ids) => ({ id: kind, kind, text, choices: ids.map(id => ({ id, ok: true })) });
  const both = (label, c, off, on) => T.ok(`${label}: the arm answers ${off}, the bot as itself ${on}`, pick(c, 'nofood') === off && pick(c) === on, JSON.stringify([pick(c, 'nofood'), pick(c)]));
  both('relief for the fever', card('relief', 'Wren proposes relief for the fever:', 'triage', 'rations', 'dismiss'), 'dismiss', 'triage');
  both('relief for the empty bins', card('relief', 'Wren proposes relief for the empty bins:', 'triage', 'rations', 'hunt', 'rally', 'dismiss'), 'dismiss', 'hunt');
  both('food offered', card('aidoffer', 'Ash of Millrace offers food (~4,000 kcal, no tribute).', 'accept', 'refuse'), 'refuse', 'accept');
  both('fewer mouths', card('mouths', '"They eat about 2,000 kcal a day and bring in nothing."', 'feed', 'send'), 'feed', 'send');

  T.section('the counter sees each food decision, and nothing else');
  const calls = {
    answerRelief: [['triage'], ['dismiss']], answerPutBy: [['putby'], ['later']], answerAidOffer: [['accept'], ['refuse']], darkAnswerMouths: [['send'], ['feed']],
    setGardenKeeper: [['v1'], [null]], havenGatherDo: [['feast'], ['grain:l1']], counterDo: [['asksmoke', 0], ['cook', 0]],
    assignTask: [['v1', 'fish', { via: 'in-person' }], ['v1', 'water', { via: 'in-person' }]],
  };
  const G = { ran: 0, giveFood() { this.ran++; }, completeVillageQuest() { return this.giveFood('v1', 'meal'); } };
  for (const fn of Object.keys(calls)) G[fn] = function () { this.ran++; };
  const F = PROBE.watchFood(G);
  const total = () => Object.values(F.answered).reduce((a, b) => a + b, 0);
  for (const [fn, [yes, no]] of Object.entries(calls)) {
    const n = total(); G[fn](...no); const after = total(); G[fn](...yes);
    T.ok(`${fn}: ${yes[0]} ${yes[1] || ''} counts, ${no[0]} ${no[1] || ''} does not`, after === n && total() === n + 1, JSON.stringify(F.answered));
  }
  const n0 = total(); G.assignTask('v1', 'hunt');
  T.ok('the game\'s own order (no via) is not the player\'s', total() === n0);
  G.completeVillageQuest();
  T.ok('food promised to one person and brought is told apart', total() === n0 && F.promises === 1);
  G.giveFood('v1', 'meal');
  T.ok('a meal shared counts', total() === n0 + 1);
  T.ok('the game still runs every call', G.ran === 19, String(G.ran));

  T.section(`the real game, seed ${SEED}, ${DAYS} days`);
  const play = arm => {
    const r = spawnSync(process.execPath, [__filename, '--run', arm], { cwd: path.join(__dirname, '..'), encoding: 'utf8', maxBuffer: 1 << 28 });
    const m = /^RESULT (.*)$/m.exec(r.stdout || '');
    return m ? JSON.parse(m[1]) : { error: String(r.stderr || '').slice(-400) };
  };
  const on = play('none'), off = play('nofood');
  T.ok('control: the bot as itself answers food decisions', on.n > 0, JSON.stringify(on));
  T.ok('the arm answers none', off.n === 0, JSON.stringify(off));
  console.log('       as itself ' + JSON.stringify(on) + '\n       the arm   ' + JSON.stringify(off));
  T.done();
}
