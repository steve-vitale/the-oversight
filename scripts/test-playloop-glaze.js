#!/usr/bin/env node
// test-playloop-glaze.js: the play-loop bot gives a day to the garden's light
// when the card says so (field lane, 2026-12-29; the coordinator's order after
// the C20 garden ablation: on cold landings no light was ever built when no
// resident happened to be free, because the bot never pressed Glaze).
// On the real engine and the real policy (playloop.js garden):
// 1. In the cold, with garden magic known at Haven, two empty beds and no
//    light, the card's line says "Glaze a light first" and the bot's garden
//    turn presses the build step's light once. Control: PL_NOGLAZE=1 (the old
//    bot) presses nothing on the same screen.
// 2. One press: while the keeper finishes it the card offers no light, and
//    a second garden turn presses none.
// 3. The keeper finishes it on their garden days (resolveOneAssignment), and
//    the next day the bot sows the bed under glass and casts its magic.
// 4. When the crop is ripe the bot harvests it.
// Usage: node scripts/test-playloop-glaze.js [seed]   (PL_NOGLAZE=1: the old bot, which fails)
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const PL = require(path.join(__dirname, 'policies', 'playloop.js'));
  const s = G.state.scholar, v = G.state.village, R = G.data.gardening;
  G.say = function () {};
  const P = PL.field.surface(G);
  const plots = () => G.gardenPlots();
  const cold = (() => { for (let d = s.day; d < s.day + 400; d++) if (G.gardenColdDay(d)) return d; return null; })();
  ok('setup: a cold day ahead', cold != null);
  s.day = cold;
  const newBed = () => ({ pid: null, plantedDay: 0, lastTend: 0, lastHarvest: 0, weeds: 0, dead: false });
  const st = G.stashState().materials;
  const alive = id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead;
  const keeper = (v.roster || []).find(alive);
  const caster = (v.roster || []).find(id => id !== keeper && alive(id));
  v.npcAbilities = v.npcAbilities || {}; for (const id of v.roster || []) v.npcAbilities[id] = [];
  const plant = (G.data.plants || []).find(p => p.id === 'lambs_quarters');
  const setup = () => {
    plots().length = 0; plots().push(newBed(), newBed());
    v.greenhouse = { lights: 0, work: 0 }; v.wood = R.greenhouse.wood; st.hide = 2; st.fiber = 0; st.cloth = 0;
    v.npcAbilities[caster] = ['green_thumb']; v.gardenMagicSeen = { [caster]: true };
    v.gardenKeeper = keeper; v.gardenKeeperDeclined = false; v.gardenKeeperDay = s.day;
    s.kcal = 2000; s.insideHaven = true;
    // the bearer works garden magic (as on seed 73042, green_thumb): the card's Sow note names a seed worth it with magic
    s.abilities = (s.abilities || []).filter(a => a !== 'green_thumb').concat(['green_thumb']);
    s.inventory = (s.inventory || []).filter(i => i.plantId !== plant.id);
    s.inventory.push({ id: plant.id, name: plant.name, plantId: plant.id, units: 4, weight: 0.2 });
    G.state.codex = G.state.codex || {}; G.state.codex.plants = G.state.codex.plants || {};
    G.state.codex.plants[plant.id] = Object.assign({}, G.state.codex.plants[plant.id], { level: 1 });
  };
  ok('setup: a keeper, a caster and lamb\'s quarters', !!keeper && !!caster && !!plant);

  // 1. The control first: the old bot on the same screen.
  setup();
  const say0 = ((G.gardenChoices() || {}).outlook || {}).say || '';
  ok('1. the card says to glaze a light first', /Glaze a light first/.test(say0), say0);
  // PL_NOGLAZE=1 on the command line runs every step with the old bot (the
  // whole-test control: steps 1, 3 and 4 fail).
  const OLD = !!process.env.PL_NOGLAZE;
  process.env.PL_NOGLAZE = '1';
  const c0 = {};
  PL.garden.garden(P, c0);
  ok('1. control: the old bot (PL_NOGLAZE=1) gives the light nothing', v.greenhouse.work === 0 && v.greenhouse.lights === 0 && !c0.plGarden_glaze, JSON.stringify({ gh: v.greenhouse, c0 }));
  if (!OLD) delete process.env.PL_NOGLAZE;
  setup();
  const c1 = {};
  PL.garden.garden(P, c1);
  const gh1 = Object.assign({}, v.greenhouse);
  ok('1. the bot gives the light its day', c1.plGarden_glaze === 1 && ((gh1.work || 0) + (gh1.lights || 0) * 100) > 0, JSON.stringify({ gh: gh1, c1 }));
  ok('1. the bot is back in the hall after the garden', s.insideHaven === true);

  // 2. Once a day.
  PL.garden.garden(P, c1);
  ok('2. while the keeper finishes it, a second garden turn presses no second light', c1.plGarden_glaze === 1, JSON.stringify(c1));

  // 3. The keeper finishes it; the next day the bot sows under glass.
  for (let i = 0; i < 20 && G.gardenLights() < 1; i++) { v.gardenKeeperDay = null; G.resolveOneAssignment(keeper, { task: 'garden' }); }
  ok('3. the keeper finishes the light', G.gardenLights() === 1, JSON.stringify(v.greenhouse));
  s.day += 1; s.kcal = 2000;
  PL.garden.garden(P, c1);
  const bed = plots()[0];
  ok('3. the next day the bot sows the bed under glass', bed.pid === plant.id && !plots()[1].pid, JSON.stringify(plots()));

  // 4. Ripe: the bot harvests. Each day the beds grow by the real tick
  // (gardenTickBeds) and the bot takes its garden turn (casts, tends, and
  // harvests what is ripe).
  let harvestDay = null, gain = 0;
  for (let d = 1; d <= 40 && harvestDay == null; d++) {
    s.day += 1; s.kcal = 2000; v.gardenKeeperDay = s.day; G.gardenTickBeds();
    const food = () => G.pantryKcalLive(v) + (s.inventory || []).filter(i => i.plantId === plant.id).reduce((a, i) => a + (i.units ?? 1) * (plant.caloriesPerUnit || 0), 0);
    const pk0 = food(), h0 = c1.plGarden_harvest || 0;
    PL.garden.garden(P, c1);
    if ((c1.plGarden_harvest || 0) > h0) { harvestDay = d; gain = food() - pk0; }
  }
  ok('4. the bot casts on the bed under glass', (c1.plGarden_cultivate || 0) >= 1, JSON.stringify(c1));
  ok('4. the bot harvests it in the cold (food in the pantry or the pack)', harvestDay != null && G.gardenColdDay(s.day) && gain > 0 && plots()[0].lastHarvest === s.day, JSON.stringify({ harvestDay, gain, cold: G.gardenColdDay(s.day) }));

  console.log(`${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
