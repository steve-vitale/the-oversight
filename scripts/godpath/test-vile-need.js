#!/usr/bin/env node
// Vile need (w10 2026-12-27, census follow-up 4): with VILENEED=1 the
// capable and play-loop bots press thief, grave_robber and scarecrow when
// need says so (scripts/policies/vile-need.js); off by default, they never do.
// PREPARED: a fresh run; the ability placed in a slot; hunger, a body, a
// snare and the gear set by hand. Controls: the same scene without the need,
// and the same scene with the flag off.
'use strict';
const K = require('./lib'), T = K.reporter('vile-need');
const VN = require('../policies/vile-need');
const PL = require('../policies/playloop');
(async () => {
  const G = await K.load({ seed: 12 });
  let s, v;
  function fresh(id) {
    K.newRun(G);
    s = G.state.scholar; v = G.state.village; s.day = 20;
    if (!G.hasAbility(id)) K.giveAbility(G, id);
  }
  const P = () => ({ st: () => G.state, over: () => G.over, inCombat: () => G.inCombat(), placeSkillActions: () => G.placeSkillActions(), placeSkillDo: id => G.placeSkillDo(id), areaActions: () => [], game: G });
  const atHaven = () => { const h = G.gardenHome ? G.gardenHome() : { x: G.state.village.px, y: G.state.village.py }; G.map.px = h.x; G.map.py = h.y; };
  const pantryFood = () => (v.pantry || []).reduce((t, it) => t + (it.kcalEach || 0) * (it.units || 0), 0);

  T.section('off by default');
  delete process.env.VILENEED;
  fresh('thief'); atHaven(); s.kcal = 800;
  T.ok('control: flag off, a hungry thief at the pantry is not pressed', !VN.want(G, 'thief.steal_pantry') && VN.press(G, {}) === 0);

  process.env.VILENEED = '1';
  T.section('thief: hungry, the pantry in reach');
  fresh('thief'); atHaven(); s.kcal = 800;
  v.pantry = (v.pantry || []).concat([{ name: 'Smoked venison', plantId: 'meat_white_tailed_deer', foodKind: 'meat', foodState: 'preserved', edible: true, safe: true, units: 10, kcalEach: 400, kg: 0.2, spoilDay: s.day + 30 }]);
  T.ok('wanted when hungry with food in the pantry', VN.want(G, 'thief.steal_pantry'));
  const p0 = pantryFood(), ctx = {};
  T.ok('capable presses it, and food leaves the pantry for the pack', VN.press(G, ctx) === 1 && pantryFood() < p0 && ctx.vileNeed['thief.steal_pantry'] === 1, JSON.stringify(ctx));
  fresh('thief'); atHaven(); s.kcal = 2600;
  T.ok('control: fed, not wanted', !VN.want(G, 'thief.steal_pantry'));
  fresh('thief'); atHaven(); s.kcal = 800; v.pantry = [];
  T.ok('control: an empty pantry, not wanted', !VN.want(G, 'thief.steal_pantry'));

  T.section('grave robber: short of gear');
  fresh('grave_robber'); s.equipped = {};
  T.ok('bare hands and no torso: wanted', VN.want(G, 'grave_robber.rob_grave'));
  s.equipped = { melee: { itemId: 'stone_knife', name: 'Stone knife' }, torso: { itemId: 'x', name: 'Coat' } };
  T.ok('control: armed and clothed, not wanted', !VN.want(G, 'grave_robber.rob_grave'));

  T.section('scarecrow: a snare set and food short');
  fresh('scarecrow'); s.kcal = 900; s.stagedInjury = null;
  const t = G.tileAt(G.map.px + 1, G.map.py); t.traps = [{ recipeId: 'snare', setDay: s.day, uses: 5, mx: 4, my: 4 }];
  T.ok('wanted', VN.want(G, 'scarecrow.stage_injury'));
  const c2 = {};
  T.ok('capable stages it, and the injury is staged', VN.press(G, c2) >= 1 && !!s.stagedInjury, JSON.stringify(c2));
  T.ok('control: already staged, not wanted again', !VN.want(G, 'scarecrow.stage_injury'));
  t.traps = [{ recipeId: 'snare', owner: 'other_haven', setDay: s.day, uses: 5 }]; s.stagedInjury = null;
  T.ok('control: only another haven\'s snare, not wanted', !VN.want(G, 'scarecrow.stage_injury'));

  T.section('the play-loop bot presses it from the place screen');
  fresh('thief'); atHaven(); s.kcal = 800;
  v.pantry = (v.pantry || []).concat([{ name: 'Smoked venison', plantId: 'meat_white_tailed_deer', foodKind: 'meat', foodState: 'preserved', edible: true, safe: true, units: 10, kcalEach: 400, kg: 0.2, spoilDay: s.day + 30 }]);
  const offered = (G.placeSkillActions() || []).find(a => a.id === 'thief.steal_pantry');
  const pc = {}, p1 = pantryFood(), n = PL.skills.useSkills(P(), pc, 'home');
  T.ok('offered on the screen, pressed by need, food lifted', !!offered && n >= 1 && pc.plSkill_thief_steal_pantry === 1 && pantryFood() < p1, JSON.stringify({ offered: !!offered, n, pc }));
  delete process.env.VILENEED;
  fresh('thief'); atHaven(); s.kcal = 800;
  v.pantry = (v.pantry || []).concat([{ name: 'Smoked venison', plantId: 'meat_white_tailed_deer', foodKind: 'meat', foodState: 'preserved', edible: true, safe: true, units: 10, kcalEach: 400, kg: 0.2, spoilDay: s.day + 30 }]);
  const pc2 = {}; PL.skills.useSkills(P(), pc2, 'home');
  T.ok('control: flag off, the play-loop bot leaves it', !pc2.plSkill_thief_steal_pantry, JSON.stringify(pc2));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
