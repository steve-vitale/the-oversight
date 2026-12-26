#!/usr/bin/env node
// test-seed-words.js (w8 2026-12-26, agent decision on the lead's order):
// seed is named when the game takes it or holds it.
//
// THE HOMECOMING: walking home pools all but a day's food into Haven's
// pantry (returnToVillage). When that takes the last of the seed of a plant
// the bearer knows they can grow (2+ units of a known shoot, berry or root,
// leaving fewer than 2), the same line names it: "..., and with it the last
// of your <plant> seed." Seed kept in the pack, seed of a plant the bearer
// does not know, and spoiled seed are not named.
// THE SOW BUTTON: refused for want of seed, it says when Haven's pantry
// holds 2+ units of seed of a plant the bearer knows, instead of sending
// them out to forage. Unknown, spoiled or single units: the old words.
//
// Every scene runs the real game (sim-harness): the homecoming through
// returnToVillage, the button through gardenGate('sow'), gardenChoices (the
// play-loop garden card) and gardenDo('seed'). Usage:
// node scripts/test-seed-words.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));

let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const s = G.state.scholar, v = G.state.village;
  const say = []; const say0 = G.say; G.say = function (t) { say.push(String(t)); return say0.apply(this, arguments); };
  const day = () => s.day || 0;

  // Two gardenable food plants: one the bearer knows, one they do not.
  const garden = p => ['shoots', 'berries', 'roots'].includes(p.form) && ['safe', 'cook'].includes(p.edibility) && p.caloriesPerUnit > 0;
  const plants = G.data.plants.filter(garden);
  const known = plants[0], unknown = plants.find(p => p.id !== known.id && p.name !== known.name);
  G.state.codex.plants = G.state.codex.plants || {};
  G.state.codex.plants[known.id] = Object.assign({}, G.state.codex.plants[known.id], { level: 1 });
  delete G.state.codex.plants[unknown.id];
  ok('a plant the bearer knows and one they do not', !!known && !!unknown && G.plantKnown(known.id) && !G.plantKnown(unknown.id),
    JSON.stringify({ known: known && known.id, unknown: unknown && unknown.id }));

  const row = (p, units, extra) => Object.assign({ name: p.name, plantId: p.id, kcalEach: p.caloriesPerUnit, units, foodKind: 'plant', foodState: 'fresh',
    spoilDay: day() + 20, safe: true, edible: true, kg: 0.1 }, extra || {});
  const meal = units => ({ name: 'Smoked fish', kcalEach: 500, units, foodKind: 'meat', foodState: 'cooked', spoilDay: day() + 20, safe: true, edible: true, kg: 0.2 });
  const home = async (inv) => {
    v.pantry = []; v.pantryKcal = 0; v.pooledFoodExplained = true;
    s.inventory = inv; s.insideHaven = false; say.length = 0;
    await quietLog(() => G.returnToVillage());
    return say.filter(t => /You keep a day's food/.test(t)).join(' | ');
  };
  const pantryUnits = pid => (v.pantry || []).filter(i => i.plantId === pid).reduce((t, i) => t + (i.units || 0), 0);

  // 1. The homecoming takes the last of known seed: the line names it.
  {
    const line = await home([meal(5), row(known, 2)]);
    ok('the pool takes the known seed into the pantry', pantryUnits(known.id) === 2 && !s.inventory.some(i => i.plantId === known.id), JSON.stringify(v.pantry.map(i => [i.plantId, i.units])));
    ok('and the same line names it: the last of your seed', line.includes(`and unload`) && line.includes(`, and with it the last of your ${known.name} seed.`), line);
  }
  // 2. Seed kept in the pack (it fills the day's food first): not named.
  {
    const line = await home([row(known, 2), meal(8)]);
    ok('seed the pack keeps is not named', s.inventory.some(i => i.plantId === known.id && i.units >= 2) && !line.includes('seed'), line);
  }
  // 3. Seed of a plant the bearer does not know: pooled, never named.
  {
    const line = await home([meal(5), row(unknown, 3)]);
    ok('unknown seed is pooled but not named', pantryUnits(unknown.id) === 3 && !line.includes('seed') && !line.includes(unknown.name), line);
  }
  // 4. One unit is not seed (a bed takes 2): not named.
  {
    const line = await home([meal(5), row(known, 1)]);
    ok('a single unit is not called seed', pantryUnits(known.id) === 1 && !line.includes('seed'), line);
  }
  // 5. Some seed stays (the pool takes part, 2+ remain): not the last.
  {
    const line = await home([meal(3), row(known, 30)]);
    const left = s.inventory.filter(i => i.plantId === known.id).reduce((t, i) => t + i.units, 0);
    ok('when 2+ units stay in the pack it is not the last', left >= 2 && pantryUnits(known.id) > 0 && !line.includes('seed'), JSON.stringify({ left, line }));
  }
  // 6. Two known seeds both taken: both named.
  {
    const second = plants.find(p => p.id !== known.id && p.id !== unknown.id && p.name !== known.name);
    G.state.codex.plants[second.id] = Object.assign({}, G.state.codex.plants[second.id], { level: 1 });
    const line = await home([meal(5), row(known, 2), row(second, 2)]);
    ok('two known seeds taken are both named', line.includes(`the last of your ${known.name} and ${second.name} seed.`), line);
    delete G.state.codex.plants[second.id];
  }

  // THE SOW BUTTON. One empty bed, at the garden, no seed in the pack.
  const atGarden = () => {
    const pl = G.gardenPlots(); pl.length = 0; pl.push({ pid: null, plantedDay: 0, lastTend: 0, lastHarvest: 0, weeds: 0, dead: false });
    const hx = G.gardenHome(); G.map.px = hx.x; G.map.py = hx.y; s.insideHaven = false;
    s.inventory = [meal(2)];
  };
  const button = () => {
    const gate = G.gardenGate('sow'), card = ((G.gardenChoices() || {}).choices || []).find(c => c.id === 'sow') || {};
    say.length = 0; const did = G.gardenDo('seed', known.id);
    return { gate, card, did, said: say.join(' | ') };
  };
  // 7. The pantry holds known seed: the refusal says so, on the card and on a tap.
  {
    atGarden(); v.pantry = [row(known, 2)]; v.pantryKcal = G.pantryKcal();
    const b = button();
    ok('the gate is refused (sowing is from the pack)', b.gate.ok === false && b.gate.short === 'seed in the pantry', JSON.stringify(b.gate));
    ok('its reason names the pantry seed, not foraging', b.gate.reason.includes(`Haven's pantry holds ${known.name} seed`) && /Take 2 units from the pantry/.test(b.gate.reason) && !/forage/.test(b.gate.reason), b.gate.reason);
    ok('the play-loop card shows the same reason', b.card.ok === false && b.card.reason === b.gate.reason, JSON.stringify(b.card));
    ok('a tap says it and sows nothing', b.did && b.did.ok === false && b.said.includes(`${known.name} seed`) && !G.gardenPlots()[0].pid, JSON.stringify({ did: b.did, said: b.said }));
    ok('and the pantry seed is untouched', pantryUnits(known.id) === 2);
  }
  // 8. Controls: unknown seed, spoiled seed and a single unit keep the old words.
  for (const [name, rows] of [['unknown seed', [row(unknown, 4)]], ['spoiled seed', [row(known, 4, { spoilDay: day() - 1 })]], ['a single unit', [row(known, 1)]], ['an empty pantry', []]]) {
    atGarden(); v.pantry = rows; v.pantryKcal = G.pantryKcal();
    const b = button();
    ok(`${name} in the pantry: the old reason, nothing named`, b.gate.short === 'no seed stock' && /forage 2\+ units/.test(b.gate.reason) && !b.gate.reason.includes(unknown.name) && !b.gate.reason.includes(known.name), JSON.stringify(b.gate));
  }
  // 9. Seed in the pack: the button is open as before.
  {
    atGarden(); s.inventory.push(row(known, 2)); v.pantry = [row(known, 2)];
    ok('seed in the pack: the button opens', G.gardenGate('sow').ok === true);
  }

  console.log(`${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
