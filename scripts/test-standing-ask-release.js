#!/usr/bin/env node
// test-standing-ask-release.js: the bots end a standing ask when the need
// that opened it is met (lead 2026-12-18, from w13's standing asks: "an ask
// stands until the player changes it, the person refuses, or they can't").
// Competent's fish crew grows to three while the pantry is critical and
// shrinks back as it recovers; the water fetcher, the woodcutter and the
// deadfall crew go back to their day once the cistern, the woodpile and the
// stick pile are stocked. The leader says "You should rest." (assignTask
// 'rest', the same ask on the person's card), least able at the work first.
// The play loop says it through the card (askThroughCard). All read from
// state; COMPETENT_KEEP_ASKS=1 is the old keep-them-forever arm.
// Usage: node scripts/test-standing-ask-release.js
'use strict';
// The fixed creek crew: the play-loop bot keeps it, and it is how a version
// without the ask card is played. The capable bot reads the card instead
// (w5 2026-12-24; test-ask-says-food.js).
process.env.COMPETENT_ASK_READ = '0';
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const K = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));
const C = require(path.join(ROOT, 'scripts', 'policies', 'competent.js'));
const PL = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
function withEnv(k, v, fn) { const was = process.env[k]; if (v == null) delete process.env[k]; else process.env[k] = v; try { return fn(); } finally { if (was == null) delete process.env[k]; else process.env[k] = was; } }

(async () => {
  const Game = await K.load({ seed: 61902 });
  K.newRun(Game);
  const v = Game.state.village;
  const atHaven = () => { Game.map.px = v.px ?? 4; Game.map.py = v.py ?? 4; };
  const on = (task) => Object.keys(v.assignments || {}).filter(id => (v.assignments[id] || {}).task === task);
  const pantry = (kcal) => { v.pantry = kcal ? [{ name: 'Smoked fish', kcalEach: 1000, units: Math.round(kcal / 1000), foodState: 'preserved', spoilDay: 9999 }] : []; };
  // Everyone willing: the test is about the leader's asks, not obedience.
  v.trust = v.trust || {};
  for (const id of (v.roster || [])) v.trust[id] = 90;
  // Past the first days' two-fisher floor (competent counterPlay: day <= 5).
  Game.state.scholar.day = 10;
  const day = () => (Game.state.scholar || {}).day || 0;
  const staffDay = (ctx) => { ctx._cpDay = -1; C.counterPlay(Game, ctx, { noGarden: true }); };

  const fishRun = (keep) => {
    v.assignments = {};
    atHaven();
    pantry(0);
    const ctx = {};
    staffDay(ctx);
    const crew = on('fish');
    const comp = id => Game.villagerCompetence(id, 'fish') || 0;
    pantry(60000);
    if (keep) withEnv('COMPETENT_KEEP_ASKS', '1', () => staffDay(ctx)); else staffDay(ctx);
    return { crew, after: on('fish'), ctx, best: crew.slice().sort((a, b) => comp(b) - comp(a))[0], comps: crew.map(comp) };
  };
  const f0 = fishRun(false);
  ok('fish: a critical pantry staffs three fishers', f0.crew.length === 3, JSON.stringify(f0.crew));
  ok('fish: the pantry recovered, the crew shrinks to the one it now calls for', f0.after.length === 1 && (f0.ctx.askReleased_fish || 0) === 2, JSON.stringify({ after: f0.after, rel: f0.ctx.askReleased_fish }));
  ok('fish: the ablest fisher is the one kept', f0.after[0] === f0.best || new Set(f0.comps).size === 1, JSON.stringify({ kept: f0.after, best: f0.best, comps: f0.comps }));
  const f1 = fishRun(true);
  ok('fish: COMPETENT_KEEP_ASKS=1 keeps all three (the old bot)', f1.after.length === 3 && !f1.ctx.askReleased_fish, JSON.stringify(f1.after));
  {
    // Middling pantry: two wanted; three on it lose one, two keep both.
    v.assignments = {}; atHaven(); pantry(0);
    const ctx = {}; staffDay(ctx);
    pantry(20000); staffDay(ctx);
    ok('fish: a middling pantry keeps two', on('fish').length === 2, JSON.stringify(on('fish')));
    staffDay(ctx);
    ok('fish: and asks nobody to rest while the need holds', on('fish').length === 2 && ctx.askReleased_fish === 1);
  }
  {
    // Water and wood: asked while the cistern and the woodpile are low,
    // released once they are stocked (twice the line that opened the ask).
    v.assignments = {}; atHaven();
    const mouths = (v.roster || []).length;
    v.water = { clean: 0, dirty: 0 }; v.wood = 0;
    const ctx = {};
    C.workWater(Game, ctx);
    const w0 = on('water').length, wd0 = on('wood').length;
    v.water = { clean: mouths * 5, dirty: 0 }; v.wood = 10;
    C.workWater(Game, ctx);
    const w1 = on('water').length, wd1 = on('wood').length;
    v.water = { clean: mouths * 8, dirty: 0 }; v.wood = 16;
    C.workWater(Game, ctx);
    ok('water and wood: asked while low', w0 === 1 && wd0 === 1, JSON.stringify({ w0, wd0 }));
    ok('water and wood: kept above the ask line until stocked', w1 === 1 && wd1 === 1, JSON.stringify({ w1, wd1 }));
    ok('water and wood: released once the cistern and the pile are stocked', on('water').length === 0 && on('wood').length === 0 && ctx.askReleased_water === 1 && ctx.askReleased_wood === 1, JSON.stringify(ctx));
  }
  {
    // The deadfall crew: the stick pile stocked, they go back to their day.
    v.assignments = {}; atHaven();
    const st = Game.stashState ? Game.stashState() : null;
    if (st && st.materials) {
      st.materials.stick = 0;
      const ctx = {};
      C.staffDeadfallDuty(Game, ctx);
      const d0 = on('deadfall').length;
      st.materials.stick = C.DEADFALL_PILE_WANT;
      C.staffDeadfallDuty(Game, ctx);
      ok('deadfall: the crew asked while the pile is short is released when it is stocked', d0 === 2 && on('deadfall').length === 0 && ctx.askReleased_deadfall === 2, JSON.stringify({ d0, now: on('deadfall'), ctx }));
    } else ok('deadfall: stash state readable', false, 'no stashState');
  }
  {
    // The play loop says it through the person's card ("You should rest."),
    // as a player would (askThroughCard -> havenPersonDo ask rest).
    v.assignments = {}; atHaven(); pantry(0);
    const P = PL.field.surface(Game);
    const ctx = {};
    const G = PL.staff.askThroughCard(Game, P, ctx);
    ctx._cpDay = -1; C.counterPlay(G, ctx, { noGarden: true });
    const c0 = on('fish').length;
    pantry(60000);
    const asks0 = ctx.plStaffAsk || 0;
    ctx._cpDay = -1; C.counterPlay(G, ctx, { noGarden: true });
    ok('play loop: the crew is released through the people card', c0 === 3 && on('fish').length === 1 && (ctx.plStaffAsk || 0) - asks0 === 2 && ctx.askReleased_fish === 2, JSON.stringify({ c0, now: on('fish'), asks: (ctx.plStaffAsk || 0) - asks0 }));
  }

  {
    // The cook: asked while fresh food is at risk, back to their day once
    // nothing is (under a third of the line that opened the ask).
    const cookRun = (keep) => {
      v.assignments = {}; atHaven();
      v.pantry = [{ name: 'Fresh fish', kcalEach: 500, units: 6, foodState: 'fresh', spoilDay: day() + 2 }];
      const ctx = {};
      staffDay(ctx);
      const c0 = on('cook').length;
      pantry(60000);
      if (keep) withEnv('COMPETENT_KEEP_ASKS', '1', () => staffDay(ctx)); else staffDay(ctx);
      return { c0, c1: on('cook').length, ctx };
    };
    const k0 = cookRun(false), k1 = cookRun(true);
    ok('cook: asked while fresh food is at risk', k0.c0 === 1, JSON.stringify(k0));
    ok('cook: released once nothing is at risk', k0.c1 === 0 && k0.ctx.askReleased_cook === 1, JSON.stringify(k0));
    ok('cook: COMPETENT_KEEP_ASKS=1 keeps the cook (the old bot)', k1.c1 === 1, JSON.stringify(k1));
  }
  {
    // The cistern low: the deadfall crew goes back to its day, to the water
    // runs, and no new crew is asked; COMPETENT_HEARTH=0 is the old arm.
    const st = Game.stashState ? Game.stashState() : null;
    const mouths = (v.roster || []).length;
    const lowRun = (hearth) => withEnv('COMPETENT_HEARTH', hearth, () => {
      v.assignments = {}; atHaven(); st.materials.stick = 0;
      v.water = { clean: mouths * 6, dirty: 0 }; v.wood = 30;
      const ctx = {};
      C.staffDeadfallDuty(Game, ctx);
      const d0 = on('deadfall').length;
      v.water = { clean: mouths * 2, dirty: 0 };
      C.workWater(Game, ctx);
      C.staffDeadfallDuty(Game, ctx);
      return { d0, d1: on('deadfall').length, water: on('water').length, ctx };
    });
    const l0 = lowRun(null), l1 = lowRun('0');
    ok('cistern low: the deadfall crew is released and not asked again', l0.d0 === 2 && l0.d1 === 0 && l0.water === 1, JSON.stringify(l0));
    ok('cistern low: COMPETENT_HEARTH=0 keeps the crew (the old bot)', l1.d0 === 2 && l1.d1 === 2, JSON.stringify(l1));
  }
  {
    // The hearth short: under a day's clean water a mouth and more creek
    // water than the pile can boil, two woodcutters, not one.
    const mouths = (v.roster || []).length;
    const hearthRun = (hearth, w) => withEnv('COMPETENT_HEARTH', hearth, () => {
      v.assignments = {}; atHaven();
      v.water = w; v.wood = 2;
      const ctx = {};
      C.workWater(Game, ctx);
      return { wood: on('wood').length, short: C.hearthShort(Game), ctx };
    });
    const h0 = hearthRun(null, { clean: 0, dirty: mouths * 6 });
    const h1 = hearthRun('0', { clean: 0, dirty: mouths * 6 });
    const h2 = hearthRun(null, { clean: mouths * 6, dirty: mouths * 6 });
    ok('hearth short: two woodcutters are asked', h0.short && h0.wood === C.HEARTH_WOOD_HANDS && h0.ctx.hearthWoodAsk === C.HEARTH_WOOD_HANDS, JSON.stringify(h0));
    ok('hearth short: COMPETENT_HEARTH=0 asks one (the old bot)', h1.wood === 1, JSON.stringify(h1));
    ok('clean side stocked: one woodcutter for a low pile', !h2.short && h2.wood === 1, JSON.stringify(h2));
    // Two on wood and the pile stocked while the hearth is still short: kept.
    v.wood = 16; v.water = { clean: 0, dirty: 200 };
    const ctx = {}; C.workWater(Game, ctx);
    ok('hearth short: a stocked pile that cannot boil the cistern keeps its cutters', on('wood').length === C.HEARTH_WOOD_HANDS && !ctx.askReleased_wood, JSON.stringify(ctx));
    v.water = { clean: mouths * 8, dirty: 0 };
    C.workWater(Game, ctx);
    ok('hearth stocked: the cutters go back to their day', on('wood').length === 0 && ctx.askReleased_wood === C.HEARTH_WOOD_HANDS, JSON.stringify(ctx));
  }
  {
    // The play loop's evening food asks ("Could you go forage?" while the
    // stores hold under 3 days) end through the card once they hold 6.
    const P = PL.field.surface(Game);
    const foodRun = (kcal, keep) => {
      v.assignments = {}; atHaven(); pantry(0);
      const ids = (v.roster || []).filter(id => id !== Game.villagerId).slice(0, 2);
      for (const id of ids) P.havenPersonDo(id, 'ask', 'forage');
      const f0 = on('forage').length;
      pantry(kcal);
      const ctx = {};
      const G = PL.staff.askThroughCard(Game, P, ctx);
      const days = P.status().pantryDays;
      if (keep) withEnv('COMPETENT_KEEP_ASKS', '1', () => PL.staff.releaseFoodAsks(G, P, ctx)); else PL.staff.releaseFoodAsks(G, P, ctx);
      return { f0, f1: on('forage').length, days, asks: ctx.plStaffAsk || 0, rel: ctx.askReleased_forage || 0 };
    };
    const mouths = (v.roster || []).length;
    const deep = foodRun(mouths * 2400 * 10, false), thin = foodRun(mouths * 2400 * 4, false), kept = foodRun(mouths * 2400 * 10, true);
    ok('play loop: the forage asks are made on the card', deep.f0 === 2, JSON.stringify(deep));
    ok('play loop: stores at twice the ask line, released through the card', deep.days >= PL.staff.FOOD_ASK_DAYS * 2 && deep.f1 === 0 && deep.asks === 2 && deep.rel === 2, JSON.stringify(deep));
    ok('play loop: stores under twice the line, the asks stand', thin.days < PL.staff.FOOD_ASK_DAYS * 2 && thin.f1 === 2, JSON.stringify(thin));
    ok('play loop: COMPETENT_KEEP_ASKS=1 keeps them (the old bot)', kept.f1 === 2, JSON.stringify(kept));
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
