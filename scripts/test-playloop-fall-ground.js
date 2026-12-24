#!/usr/bin/env node
// test-playloop-fall-ground.js (w9 2026-12-24): a successor does not hunt
// the ground where the last bearer was killed (w8's 79906 and 79915: six
// bearers in a row, fed and whole, hunted the same tile one step from Haven
// and died to the same big cat). Only what Haven knows: the fallen card (the
// place and day, state.lastFall, and the lineage's cause) or a body brought
// home from there (placeRisk's account). Prepared scene on non-goal seed
// 64031: the bearer stands on the day's first hunting ground and dies there
// to "the Jaguar" by the game's own playerDeath; the next dawn's hunt plans
// are read through the bot's own safeKind.
// Controls: PL_FALLHUNT=1 (the old bot) keeps the ground; a death to hunger
// says nothing about the ground; a bigger party does not reopen it (in w8's
// runs bearers out with 4, 6 and 7 died there); past FALL_DAYS it is hunted
// again; a body found there with no card is enough.
// Usage: node scripts/test-playloop-fall-ground.js
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const K = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));
const PL = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
function withEnv(k, v, fn) { const was = process.env[k]; if (v == null) delete process.env[k]; else process.env[k] = v; try { return fn(); } finally { if (was == null) delete process.env[k]; else process.env[k] = was; } }

(async () => {
  const Game = await K.load({ seed: 64031 });
  K.newRun(Game);
  const P = PL.field.surface(Game);
  const huntKind = () => (P.journeyKinds() || []).find(k => k.id === 'hunt' && k.plans.length > 1);
  const k0 = huntKind();
  ok('scene: the dawn offers at least two hunting grounds', !!k0, JSON.stringify((P.journeyKinds() || []).map(k => [k.id, k.plans.length])));
  if (!k0) { console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); }
  const A = k0.plans[0].target;
  const has = (k, t) => !!(k && k.plans.some(p => p.target && p.target.x === t.x && p.target.y === t.y));
  const read = (ctx, env) => withEnv(env && env[0], env && env[1], () => PL.dawn.safeKind(P, ctx, huntKind()));
  ok('before any fall, the first ground is hunted', has(read({}), A));

  // The bearer dies on that ground to the cat, by the game's own call.
  const s = Game.state.scholar, home = { x: Game.map.px, y: Game.map.py };
  const v = Game.state.village;
  const others = (v.roster || []).filter(id => id !== Game.villagerId);
  v.party = others.slice(0, 2);
  const huntCtx = {};
  Game.map.px = A.x; Game.map.py = A.y;
  const n0 = Game.lineage().length;
  Game.playerDeath('the Jaguar');
  const lf = Game.state.lastFall || {};
  ok('scene: the fall is recorded where it happened, with its cause', lf.x === A.x && lf.y === A.y && Game.lineage().length > n0 && /Jaguar/.test(String((Game.lineage().slice(-1)[0] || {}).cause)), JSON.stringify(lf));
  if (Game.map.px !== home.x || Game.map.py !== home.y) { Game.map.px = home.x; Game.map.py = home.y; }
  v.party = [];
  const ctx = huntCtx;
  const after = read(ctx);
  ok('the next bearer does not hunt the ground where the cat killed the last', after && !has(after, A) && after.plans.length > 0, JSON.stringify(after && after.plans.map(p => p.target)));
  ok('the pass is counted', ctx.plFallHuntPassed > 0, JSON.stringify(ctx));
  ok('control: the old bot (PL_FALLHUNT=1) hunts it again', has(read({}, ['PL_FALLHUNT', '1']), A));

  // A bigger party, fit, does not reopen it.
  const hp0 = s.health; s.health = 100;
  v.party = others.slice(0, 5);
  ok('fit and with five companions, the ground is still passed', others.length >= 5 && !has(read(ctx), A));
  v.party = []; s.health = hp0;

  // Past FALL_DAYS the ground is hunted again.
  const d0 = s.day; s.day = lf.day + PL.dawn.FALL_DAYS + 1;
  ok('past ' + PL.dawn.FALL_DAYS + ' days the ground is hunted again', has(read(ctx), A));
  s.day = d0;

  // A death to hunger says nothing about the ground.
  const lin = Game.lineage(); const last = lin[lin.length - 1]; const c0 = last.cause; last.cause = 'starvation';
  ok('control: a fall to hunger does not close the ground', has(read({}), A));
  last.cause = c0;

  // No card, only a body brought home from there (placeRisk's account).
  Game.state.lastFall = null;
  const B = k0.plans[1].target;
  ok('scene: the second ground is hunted before a body is found there', has(read({}), B));
  Game.placeTell('body', 'corpse_test', B.x, B.y, { who: 'Gina Adams', bearer: true });
  ok('a body brought home from a ground closes it to the hunt', !has(read({}), B), JSON.stringify(P.placeRisk(B.x, B.y, 'light')));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
