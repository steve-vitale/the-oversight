#!/usr/bin/env node
// test-depth-choice.js: every bot answers the depth choice (app.js
// evolutionOffer, evolveSheet) the way its kind of player would, from the
// cards' words and what its days have been (policies/depth-choice.js).
// BOT_NODEPTH=1 is the old bot, the failing control: the choice waits for ever.
// Usage: node scripts/test-depth-choice.js [seed]
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const K = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));
const D = require(path.join(ROOT, 'scripts', 'policies', 'depth-choice.js'));
const PL = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js'));
const NV = require(path.join(ROOT, 'scripts', 'policies', 'naive.js'));
const { capable } = require(path.join(ROOT, 'scripts', 'policies', 'capable.js'));
const { competent } = require(path.join(ROOT, 'scripts', 'policies', 'competent.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
function withEnv(k, v, fn) { const was = process.env[k]; if (v == null) delete process.env[k]; else process.env[k] = v; try { return fn(); } finally { if (was == null) delete process.env[k]; else process.env[k] = was; } }

(async () => {
  // The reader, on cards of the test's own.
  const bite = { id: 'a', name: 'Teeth', verb: 'Your strikes hit harder.', choiceText: 'It wants more.' };
  const duck = { id: 'b', name: 'Reeds', verb: 'You dodge what you used to take.', choiceText: 'It wants you whole.' };
  const pick = (cards, style, seen, seed) => D.pickDepth(cards, style, seen, seed);
  ok('the fighting player takes the fighting card', pick([duck, bite], 'competent', null, 1).pick === bite);
  ok('the careful player takes the safe one', pick([bite, duck], 'capable', null, 1).pick === duck);
  ok('a player who leans nowhere splits by the seed, and both sides are seen',
    pick([bite, duck], 'naive', null, 1).pick !== pick([bite, duck], 'naive', null, 2).pick && pick([bite, duck], 'naive', null, 1).split);
  ok('what the days have been decides for that player', [1, 2].every(sd => pick([bite, duck], 'naive', { days: 10, fight: 6, safe: 1, food: 0 }, sd).pick === bite)
    && [1, 2].every(sd => pick([bite, duck], 'naive', { days: 10, fight: 1, safe: 5, food: 0 }, sd).pick === duck));
  const talk = { id: 'c', name: 'Both', verb: 'Your strikes hit harder and you dodge.', choiceText: 'It wants you to travel.' };
  ok('a card that speaks to more things does not win by that alone', pick([talk, bite], 'competent', null, 1).pick === bite && pick([talk, duck], 'capable', null, 1).pick === duck);
  const dressed = Object.assign({}, bite, { id: 'zz', modifiers: [{ target: 'dodge', value: 9 }], flags: ['safe'] });
  ok('hidden numbers, flags and ids are never read', JSON.stringify(D.readCard(dressed)) === JSON.stringify(D.readCard(bite)));

  // The real game: a gift earns its third depth through practice, and the
  // bot's own turn answers it.
  const seed = Number(process.argv[2] || 76003);
  const Game = await K.load({ seed });
  const giftOf = family => Game.data.abilities.filter(a => Game.evolutionFamilyFor(a.id) === family && !(Game.isSkillLane && Game.isSkillLane(a.id)))[0].id;
  const gift = giftOf('system_combat'), green = giftOf('system_utility');
  const ripen = gift => {
    K.newRun(Game);
    const s = Game.state.scholar;
    s.abilities = []; s.kcal = 3000; s.health = 100;
    K.giveAbility(Game, gift, { level: 2, force: true });
    for (let i = 0; i < 400 && !s.pendingEvolution; i++) Game.gainAbilityXP(gift, 50);
    return s;
  };
  const turn = (bot, hook, env, arm, gift = giftOf('system_combat')) => {
    const s = ripen(gift), ctx = { seed, arm };
    if (bot.setup) bot.setup(Game, ctx);
    ctx.arm = arm;
    const ripe = s.pendingEvolution === gift && s.abilities[0].level === 3;
    withEnv('BOT_NODEPTH', env, () => bot[hook](Game, ctx));
    const got = (Game.state.scholar.abilities || []).find(a => a.evolvedFrom === gift);
    return { ripe, took: got ? got.id : null, waits: Game.state.scholar.pendingEvolution, log: ctx.depthOffers || [] };
  };
  const cards = Game.evolutionChoicesFor(gift);
  const safer = cards.find(c => D.readCard(c).includes('safe')).id, fiercer = cards.find(c => c.id !== safer).id;
  const foodOnly = Game.evolutionChoicesFor(green).find(c => D.readCard(c).join() === 'food').id;
  const old = turn(PL.playloop, 'upkeep', '1');
  ok('setup: practice alone brings the gift to its choice', old.ripe);
  ok('control BOT_NODEPTH=1 (the old bot): the choice waits, and is logged as offered', !old.took && old.waits === gift && old.log.length === 1 && old.log[0].took === null, JSON.stringify(old));
  const seats = [
    ['the careful bot (capable)', capable, 'upkeep', undefined, safer],
    // its card is the food one; the fighting pair comes out even for it
    ['the play-loop bot', PL.playloop, 'upkeep', undefined, foodOnly, green],
    ['the play-loop bot that never strikes first', PL.playloop, 'upkeep', 'fightaverse', safer],
    ['the fighting bot (competent)', competent, 'daily', undefined, fiercer],
  ];
  for (const [who, bot, hook, arm, want, of = gift] of seats) {
    const r = turn(bot, hook, null, arm, of);
    ok(`${who} chooses on its own turn, the card its kind would`, r.ripe && r.took === want && !r.waits, JSON.stringify({ r, want }));
    ok(`${who}: offered and taken are both in the log`, r.log.length === 1 && r.log[0].gift === of && r.log[0].took === r.took && r.log[0].cards.length === 2, JSON.stringify(r.log));
  }
  const nv = turn(NV.naive || NV, 'upkeep', null);
  ok('the first-run bot chooses too, through its own surface', nv.ripe && !!nv.took && !nv.waits, JSON.stringify(nv));

  // THE BARS ARE THE SCREEN'S, SIMOPT OR NOT: the sim harness slims
  // Game.status() to a few fields; a hungry day must still be seen.
  {
    K.newRun(Game);
    const G2 = Game, s2 = G2.state.scholar;
    ok('setup: this harness slims status() (SIMOPT), no kcal on it', typeof G2._fullStatus === 'function' && G2.status().kcal === undefined, JSON.stringify(G2.status()));
    s2.kcal = Math.floor(G2.kcalCap() * 0.3);
    const c2 = {};
    D.watch(G2, c2);
    ok('a hungry day is marked under the slim status too (the screen\'s food bar)', c2.depthSeen && c2.depthSeen.food === 1, JSON.stringify(c2.depthSeen));
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
