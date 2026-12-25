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
// runs bearers out with 4, 6 and 7 died there); time alone does not reopen
// it; a walk there since that came home does, unless it met something; a
// hunt there since that brought the killer home does; a body found there
// with no card is enough; a death on the way (not the end) closes the plan.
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

  // Time alone does not reopen it: nothing known since is still the death.
  const d0 = s.day; s.day = lf.day + 60;
  ok('sixty days on, with nothing known since, the ground is still passed', !has(read(ctx), A));
  // Someone walked it since and came home (the record a journey leg leaves).
  const recA = Game.placeRecord(A.x, A.y); const back0 = recA.lastDay;
  recA.lastDay = lf.day + 5;
  ok('someone walked it since and came home with nothing to tell: hunted again', has(read(ctx), A));
  // ...but not if they met the cat there on that walk.
  s.day = lf.day + 5;
  Game.placeTell('met', 'jaguar_seen', A.x, A.y);
  ok('a walk back that met something there keeps it passed', !has(read(ctx), A), JSON.stringify(Game.placeAccounts(A.x, A.y)));
  recA.lastDay = back0;
  // A hunt there since that brought the cat home: the killer is known dead.
  s.day = lf.day + 6;
  Game.placeTellYield('hunt', A.x, A.y, { who: 'you', kcal: 9000, items: { 'Jaguar (meat)': 1 } });
  ok('a hunt on that ground since that brought the Jaguar home reopens it', has(read(ctx), A), JSON.stringify(Game.placeGains(A.x, A.y)));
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

  // A body found on a walk is not drawn by the play loop: not read.
  const kB = huntKind();
  const D = kB && kB.plans.map(p => p.target).find(q => !(q.x === A.x && q.y === A.y) && !(q.x === B.x && q.y === B.y));
  if (D) {
    Game.placeTell('body', 'corpse_seen_not', D.x, D.y, { who: 'Ann Lee' });
    ok('control: a body the screen never showed does not close the ground', has(read({}), D), JSON.stringify(D));
  } else ok('scene: a third ground', false);

  // A death on the way, not at the end: the route's own risk reading
  // counts every tile of the path, and so does the bot.
  const kNow = huntKind();
  const via = kNow && kNow.plans.find(p => p.path && p.path.length >= 2 && !(p.path[0].x === p.target.x && p.path[0].y === p.target.y));
  ok('scene: a hunt plan walks over another tile on its way', !!via, JSON.stringify(kNow && kNow.plans.map(p => p.path)));
  if (via) {
    const C = via.path[0];
    Game.placeTell('body', 'corpse_way', C.x, C.y, { who: 'Ivy Moss', bearer: true });
    const passed = read({});
    ok('a body found on the way closes a hunt that walks over it', !(passed && passed.id === 'hunt' && passed.plans.some(p => p.target.x === via.target.x && p.target.y === via.target.y && p.path.some(q => q.x === C.x && q.y === C.y))), JSON.stringify(passed && [passed.id, passed.plans.map(p => p.path)]));
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
