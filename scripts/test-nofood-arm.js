#!/usr/bin/env node
// test-nofood-arm.js: the goals probe's nofood arm (playloop.js NOFOODCALLS)
// answers no decision about Haven's food, and the probe counts them where the
// game takes them, so a leak shows (lead 2026-12-24; food-decisions-matter
// reads unknown unless every nofood run reports foodAnswers 0). Since
// 2026-12-24 Haven's food asked for from outside (a beg, a tribute, a demand)
// and food promised to one person are food decisions too: the arm lets them
// lapse and promises nothing, and the lapses are counted.
// The control is the same bot, seed and days as itself: it must answer some.
// Usage: node scripts/test-nofood-arm.js [--run <arm>] (its own child process)
'use strict';
const path = require('path');
const { spawn } = require('child_process');
const K = require('./godpath/lib.js'); // installs the mutation hook first
const PROBE = require('./goals-probe.js');
// Seed 9206 (was 9203; changed 2026-12-25 on purpose, w10 package): on
// 9203 the only food cards in 30 days were begs from unvisited villages in
// the flat-drain famine that the package removes (unvisited villages now
// live a real food day), so no food card ever opened and nothing could be
// left alone. On 9206 a food card is left to lapse on both lead/next
// ae55464812 (two begs) and the package (an aid offer). Same days, same
// assertion.
// THE SEEDS, WALKED (w12 2026-12-26, the lead's call): a card left alone
// is counted only once it closes unanswered (goals-probe watchFood), and a
// card still open when the 30 days end is not. Which seed first closes one
// depends on how the world draws: on 9206 lead/next d53a245ff0 closes two
// begs, while the post rule (posts3) draws a world whose aid offer and aid
// beg stay open from day 20 to the end (traced: evidence/2026-12-26/
// w12-nofood-cards). So the test walks this fixed list in order, the arm
// and the bot as itself side by side on each seed, until the arm has left
// a card to close; it fails if no seed in the list does.
const SEEDS = [9206, 9207, 9208, 9209, 9210], DAYS = 30;
if (process.argv[2] === '--run') {
  PROBE.probe({ seed: Number(process.argv[4]), policyName: 'playloop', days: DAYS, arm: process.argv[3] })
    .then(o => { process.stdout.write('\nRESULT ' + JSON.stringify({ n: o.foodAnswers, by: o.foodAnswered, promises: o.foodPromises, lapsed: o.foodLapsed }) + '\n'); process.exit(0); },
      e => { console.error(e && e.stack || e); process.exit(2); });
} else main();

function main() {
  const T = K.reporter('nofood-arm');
  const PL = require('./policies/playloop.js');
  T.section('the cards');
  const P = { status: () => ({ pantryDays: 1, rosterCount: 12 }), havenPeople: () => Array.from({ length: 11 }, (_, i) => ({ vid: 'v' + i })), view: { pantryKcal: () => 9000 }, st: () => ({ scholar: { day: 30, health: 100 }, village: {} }), reserve: () => ({ warning: true, kcal: 0, remaining: 1 }) };
  const pick = (card, arm, p) => { PL.playloop.lastCtx = arm ? { arm } : {}; const c = PL.sense.askChoice(p || P, card, PL.playloop.lastCtx); PL.playloop.lastCtx = {}; return c && c.id; };
  const card = (kind, text, ...ids) => ({ id: kind, kind, text, choices: ids.map(id => ({ id, ok: true })) });
  const both = (label, c, off, on) => T.ok(`${label}: the arm answers ${off}, the bot as itself ${on}`, pick(c, 'nofood') === off && pick(c) === on, JSON.stringify([pick(c, 'nofood'), pick(c)]));
  both('relief for the fever', card('relief', 'Wren proposes relief for the fever:', 'triage', 'rations', 'dismiss'), 'dismiss', 'triage');
  both('relief for the empty bins', card('relief', 'Wren proposes relief for the empty bins:', 'triage', 'rations', 'hunt', 'rally', 'dismiss'), 'dismiss', 'hunt');
  // A lapse is no choice pressed at all: the card runs out as the game has it.
  const deep = Object.assign({}, P, { status: () => ({ pantryDays: 20, rosterCount: 12 }), view: { pantryKcal: () => 400000 } });
  const lapses = (label, c, on) => T.ok(`${label}: the arm presses nothing, the bot as itself ${on}`, pick(c, 'nofood', deep) === null && pick(c, null, deep) === on, JSON.stringify([pick(c, 'nofood', deep), pick(c, null, deep)]));
  T.ok('food offered: the arm lets it lapse, the bot as itself accepts', pick(card('aidoffer', 'Ash of Millrace offers food (~4,000 kcal, no tribute).', 'accept', 'refuse'), 'nofood') === null && pick(card('aidoffer', 'Ash of Millrace offers food (~4,000 kcal, no tribute).', 'accept', 'refuse')) === 'accept');
  lapses('a beg', card('beg', 'Millrace asks for 1,500 kcal.', 'give', 'refuse'), 'give');
  lapses('a tribute', card('tribute', 'Millrace demands 1,500 kcal.', 'pay', 'refuse', 'defy'), pick(card('tribute', 'Millrace demands 1,500 kcal.', 'pay', 'refuse', 'defy'), null, deep));
  lapses('a link that asks for food', card('link', 'Millrace asks 1,500 kcal of the link.', 'yes', 'no'), 'yes');
  const talkOnly = card('fold', 'Millrace asks Haven to come and live with them.', 'join', 'hold');
  T.ok('a card about another village with no food in it is still answered', pick(talkOnly, 'nofood', deep) === 'hold' && pick(talkOnly, null, deep) === 'hold');
  both('fewer mouths', card('mouths', '"They eat about 2,000 kcal a day and bring in nothing."', 'feed', 'send'), 'feed', 'send');

  T.section('the counter sees each food decision, and nothing else');
  const calls = {
    answerRelief: [['triage'], ['dismiss']], answerPutBy: [['putby'], ['later']], answerAidOffer: [['accept'], ['refuse']], darkAnswerMouths: [['send'], ['feed']],
    setGardenKeeper: [['v1'], [null]], havenGatherDo: [['grain:l1'], ['respects:l1']], counterDo: [['asksmoke', 0], ['cook', 0]],
    answerBeg: [['give'], ['refuse']], answerRivalDemand: [['pay'], ['refuse']], answerDemand: [['l1', true], ['l1', false]], convoFavorCommit: [['v1', { kind: 'food_share' }], ['v1', { kind: 'mend' }]],
    assignTask: [['v1', 'fish', { via: 'in-person' }], ['v1', 'water', { via: 'in-person' }]],
  };
  const G = { ran: 0, giveFood() { this.ran++; }, completeVillageQuest() { return this.giveFood('v1', 'meal'); } };
  for (const fn of Object.keys(calls)) G[fn] = function () { this.ran++; };
  const F = PROBE.watchFood(G);
  const total = () => Object.values(F.answered).reduce((a, b) => a + b, 0);
  for (const [fn, [yes, no]] of Object.entries(calls)) {
    const n = total(); G[fn](...no); const after = total(); G[fn](...yes);
    T.ok(`${fn}: ${JSON.stringify(yes)} counts, ${JSON.stringify(no)} does not`, after === n && total() === n + 1, JSON.stringify(F.answered));
  }
  const n0 = total(); G.assignTask('v1', 'hunt');
  T.ok('the game\'s own order (no via) is not the player\'s', total() === n0);
  G.completeVillageQuest();
  T.ok('food promised to one person and brought counts, under its own name', total() === n0 + 1 && F.promises === 1 && F.answered['promise:kept'] === 1);
  G.giveFood('v1', 'meal');
  T.ok('a meal shared counts', total() === n0 + 2);
  T.ok('the game still runs every call', G.ran === 2 * Object.keys(calls).length + 3, String(G.ran));

  T.section('a food card that runs out unanswered is counted as a lapse');
  const C = { state: { havenLifeLog: { answers: {} } }, asks: [], havenAsks() { return this.asks; } };
  const L = PROBE.watchFood(C);
  C.asks = [{ id: 'beg:1', kind: 'beg', text: '' }, { id: 'tribute:1', kind: 'tribute', text: '' }, { id: 'fold', kind: 'fold', text: '' }]; L.look();
  C.state.havenLifeLog.answers['beg:give'] = 1; C.asks = []; L.look();
  T.ok('the tribute left alone lapsed; the beg answered and the card with no food did not', JSON.stringify(L.lapsed) === '{"tribute":1}', JSON.stringify(L.lapsed));

  const play = (arm, seed) => new Promise(res => {
    const c = spawn(process.execPath, [__filename, '--run', arm, String(seed)], { cwd: path.join(__dirname, '..') });
    let out = '', err = ''; c.stdout.on('data', d => { out += d; }); c.stderr.on('data', d => { err += d; });
    c.on('close', () => { const m = /^RESULT (.*)$/m.exec(out); res(m ? JSON.parse(m[1]) : { error: err.slice(-400) }); });
  });
  const left = o => Object.values((o && o.lapsed) || {}).reduce((a, b) => a + b, 0);
  (async () => {
    let seed = null, on = null, off = null; const walked = [];
    for (const s of SEEDS) {
      [on, off] = await Promise.all([play('none', s), play('nofood', s)]);
      walked.push(s + ':' + left(off));
      if (left(off) > 0 || off.error || on.error) { seed = s; break; }
    }
    T.section(`the real game, ${DAYS} days, seeds walked ${walked.join(' ')}`);
    T.ok('a seed in the list has the arm leave a food card to close', seed != null && left(off) > 0, JSON.stringify({ walked, off }));
    T.ok('control: the bot as itself answers food decisions', !!on && on.n > 0, JSON.stringify(on));
    T.ok('the arm answers none and promises none', !!off && off.n === 0 && !off.promises, JSON.stringify(off));
    T.ok('what it left alone is counted', left(off) > 0, JSON.stringify(off && off.lapsed));
    console.log('       as itself ' + JSON.stringify(on) + '\n       the arm   ' + JSON.stringify(off));
    T.done();
  })();
}
