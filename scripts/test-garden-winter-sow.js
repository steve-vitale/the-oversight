#!/usr/bin/env node
// test-garden-winter-sow.js (w8 2026-12-26, the lead's decision; Steve:
// "Garden magic is the only way to cultivate in winter.", "Greenhouse needed
// to grow in winter."): on a cold or frozen day nobody sows a bed unless it
// is under a glazed light and garden magic is to hand. One rule
// (gardenSowSeasonGate) for residents (gardenSowChoice, villagerSowPlot) and
// the player (gardenGate 'sow', gardenDo 'seed', sowPlot), with the reason
// said and nothing taken from pack or pantry.
//
// Edges, as chosen: the rule looks at the sowing day only. A bed sown on a
// mild day just before the cold is allowed (the seasons then decide its
// growth, as for every bed), and beds already in the ground, as in an old
// save, are never removed or changed by it.
//
// The cold is staged by setting the landing's season to a cold one for the
// scene (Game.season stubbed; labelled). Garden magic the player knows of is
// staged by stubbing gardenMagicKnown / gardenMagicPlan (labelled).
// Usage: node scripts/test-garden-winter-sow.js [seed]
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

  // A plant the bearer knows that ripens in any season the scene uses.
  const garden = p => ['shoots', 'berries', 'roots'].includes(p.form) && ['safe', 'cook'].includes(p.edibility) && p.caloriesPerUnit > 0;
  const plant = G.data.plants.filter(garden).find(p => G.gardenSowValue(p.id, p.form).ripeDay != null) || G.data.plants.filter(garden)[0];
  G.state.codex.plants = G.state.codex.plants || {};
  G.state.codex.plants[plant.id] = Object.assign({}, G.state.codex.plants[plant.id], { level: 1 });
  const row = units => ({ name: plant.name, plantId: plant.id, kcalEach: plant.caloriesPerUnit, units, foodKind: 'plant', foodState: 'fresh', spoilDay: day() + 20, safe: true, edible: true, kg: 0.1 });
  const meal = units => ({ name: 'Smoked fish', kcalEach: 500, units, foodKind: 'meat', foodState: 'cooked', spoilDay: day() + 20, safe: true, edible: true, kg: 0.2 });

  // Seasons for the scene: the real one, or a cold one.
  const season0 = G.season.bind(G);
  const cold = on => { G.season = on ? (d => Object.assign({}, season0(d), { id: 'winter', temp: 'cold' })) : season0; };
  const magic0 = G.gardenMagicKnown.bind(G), plan0 = G.gardenMagicPlan.bind(G);
  const playerMagic = on => { G.gardenMagicKnown = on ? (() => [{ vid: G.villagerId, self: true, plan: { growth: 1, yield: 1, source: 'scene' } }]) : magic0; };
  const glass = n => { v.greenhouse = Object.assign({}, v.greenhouse, { lights: n }); };
  const beds = (...pre) => { const pl = G.gardenPlots(); pl.length = 0; for (const p of pre) pl.push(p); pl.push({ pid: null, plantedDay: 0, lastTend: 0, lastHarvest: 0, weeds: 0, dead: false }); return pl; };
  const atGarden = () => { const hx = G.gardenHome(); G.map.px = hx.x; G.map.py = hx.y; s.insideHaven = false; };
  const fedPantry = units => { v.pantry = []; G.stockPantry(100000, 'scene stores', { pieceKcal: 500 }); v.pantry.push(row(units)); v.pantryKcal = G.pantryKcal(); };
  const seedIn = rows => (rows || []).filter(i => i.plantId === plant.id).reduce((t, i) => t + (i.units || 0), 0);
  const emptyIdx = () => G.gardenPlots().findIndex(p => !p.pid && !p.dead);
  const tryPlayer = () => { say.length = 0; const gate = G.gardenGate('sow'); const card = ((G.gardenChoices() || {}).choices || []).find(c => c.id === 'sow') || {};
    const outlook = G.gardenOutlook().say;
    const did = G.gardenDo('seed', plant.id); const direct = G.sowPlot(plant.id); return { gate, card, did, direct, outlook, said: say.join(' | ') }; };
  // The card's line and the refusal read one knowledge check (gardenKnows):
  // each names garden magic, and glass, only when the other does.
  const same = t => ['magic', 'glass|light'].every(w => new RegExp(w, 'i').test(t.outlook) === new RegExp(w, 'i').test(t.gate.reason));

  // 1. Cold, no glass, no magic: refused with the reason; nothing taken.
  {
    cold(true); playerMagic(false); glass(0); beds(); atGarden(); s.inventory = [meal(2), row(2)]; fedPantry(3);
    const t = tryPlayer();
    ok('the cold, no glass, no magic known: refused as a gardener sees it', t.gate.ok === false && t.gate.short === 'the cold' && t.gate.reason === 'It is too cold for anything to grow now. Nothing is sown.', JSON.stringify(t.gate));
    ok('the play-loop card says the same, with no Best note over the refusal', t.card.ok === false && t.card.reason === t.gate.reason && !t.card.note, JSON.stringify(t.card));
    ok('nothing said names garden magic or glass to a player who knows of neither', !/magic|glass|light/i.test(t.said + ' ' + t.gate.reason), t.said);
    ok('the card\'s line names neither either, as the refusal', same(t) && !/magic|glass|light/i.test(t.outlook), t.outlook);
    ok('a tap and a direct sow both sow nothing, and say why', t.did && t.did.ok === false && t.direct === null && !G.gardenPlots()[emptyIdx()].pid && /too cold for anything to grow now/.test(t.said), t.said);
    ok('nothing leaves the pack or the pantry', seedIn(s.inventory) === 2 && seedIn(v.pantry) === 3);
  }
  // 2. Cold, glass, no magic: refused, and the reason says magic is missing.
  {
    cold(true); playerMagic(false); glass(1); beds(); atGarden(); s.inventory = [meal(2), row(2)]; v.pantry = []; v.pantryKcal = 0;
    const t = tryPlayer();
    ok('the cold under glass with no magic known: refused, glass named, magic not', t.gate.ok === false && t.gate.reason === 'It is too cold for anything to grow now, under glass or out. Nothing is sown.' && !/magic/i.test(t.said) && !G.gardenPlots()[0].pid && seedIn(s.inventory) === 2, JSON.stringify({ gate: t.gate, said: t.said }));
    ok('no Best note over that refusal', !t.card.note, JSON.stringify(t.card));
    ok('glass known, magic not: the card\'s line names glass, not magic, as the refusal', same(t) && /glass/.test(t.outlook) && !/magic/i.test(t.outlook), t.outlook);
  }
  // 3. Cold, magic, no glass: refused, and the reason says glass is missing.
  {
    cold(true); playerMagic(true); glass(0); beds(); atGarden(); s.inventory = [meal(2), row(2)];
    const t = tryPlayer();
    ok('magic known, glass buildable: the card\'s line names both, as the refusal', same(t) && /magic/.test(t.outlook) && /glass/.test(t.outlook), t.outlook);
    ok('the cold with magic known, no light yet: refused, glass named as missing', t.gate.ok === false && /only under glass\. Glaze a light first/.test(t.gate.reason) && seedIn(s.inventory) === 2, JSON.stringify(t.gate));
  }
  // 3b. Magic known, but glass unknown (no light, and none can be built:
  // the glaze offer is stubbed hidden for the scene; labelled): magic is
  // named, glass is not.
  {
    cold(true); playerMagic(true); glass(0); beds(); atGarden(); s.inventory = [meal(2), row(2)];
    const glaze0 = G.gardenGlazeOffer; G.gardenGlazeOffer = () => ({ hidden: true, why: 'scene' });
    const t = tryPlayer(); G.gardenGlazeOffer = glaze0;
    ok('magic known, glass unknown: the card\'s line names magic, not glass, as the refusal', same(t) && /magic/.test(t.outlook) && !/glass|light/i.test(t.outlook), t.outlook);
    ok('magic known, glass unknown: magic named, glass not', t.gate.ok === false && t.gate.reason === 'The cold has come: even garden magic grows nothing in the open now. Nothing is sown.' && !/glass|light/i.test(t.said) && seedIn(s.inventory) === 2, JSON.stringify({ gate: t.gate, said: t.said }));
  }
  // 3c. Magic and a light, but the bed under glass is already sown: the next
  // empty bed is outside glass.
  {
    cold(true); playerMagic(true); glass(1); atGarden(); s.inventory = [meal(2), row(2)];
    beds({ pid: plant.id, plantedDay: day() - 3, lastTend: day(), lastHarvest: 0, weeds: 0, dead: false });
    const t = tryPlayer();
    ok('every bed under glass sown: refused, says so', t.gate.ok === false && /every bed under glass is sown/.test(t.gate.reason) && !G.gardenPlots()[1].pid && seedIn(s.inventory) === 2, JSON.stringify(t.gate));
  }
  // 4. Cold, glass and magic: sown.
  {
    cold(true); playerMagic(true); glass(1); beds(); atGarden(); s.inventory = [meal(2), row(2)];
    say.length = 0; const gate = G.gardenGate('sow'); const did = G.gardenDo('seed', plant.id);
    ok('the cold under glass with magic: sown', gate.ok === true && G.gardenPlots()[0].pid === plant.id && seedIn(s.inventory) === 0, JSON.stringify({ gate, said: say.join(' | ') }));
  }
  // 5. A mild day: sown as before (no glass, no magic).
  {
    cold(false); playerMagic(false); glass(0); beds(); atGarden(); s.inventory = [meal(2), row(2)];
    const mild = !G.gardenColdDay();
    const gate = G.gardenGate('sow'); G.gardenDo('seed', plant.id);
    ok('a mild day: the button opens and the bed is sown', mild && gate.ok === true && G.gardenPlots()[0].pid === plant.id, JSON.stringify({ mild, gate }));
  }
  // 6. Edge, late autumn: the day is mild but the cold comes tomorrow. The
  // rule looks at the sowing day, so the bed is sown.
  {
    const today = day();
    G.season = d => Object.assign({}, season0(d), d > today ? { id: 'winter', temp: 'cold' } : { temp: 'mild' });
    playerMagic(false); glass(0); beds(); atGarden(); s.inventory = [meal(2), row(2)];
    const gate = G.gardenGate('sow'); G.gardenDo('seed', plant.id);
    ok('late autumn (cold from tomorrow): sown today', gate.ok === true && G.gardenPlots()[0].pid === plant.id, JSON.stringify(gate));
  }
  // 7. Edge, old beds: a bed already growing (as in an old save) stays as it
  // is through refused sowing and the residents' garden day in the cold.
  {
    cold(true); playerMagic(false); glass(0); atGarden();
    const old = { pid: plant.id, plantedDay: day() - 40, lastTend: day() - 1, lastHarvest: 0, weeds: 0, dead: false };
    beds(old); const before = JSON.stringify(old);
    s.inventory = [meal(2), row(2)]; G.gardenGate('sow'); G.gardenDo('seed', plant.id); G.sowPlot(plant.id);
    const home = (v.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
    const green = home[0]; G.getPerson(green).formerOccupation = 'farmer';
    v.plantKnowledge = v.plantKnowledge || {}; v.plantKnowledge[green] = [plant.id];
    v.ownStores = v.ownStores || {}; v.ownStores[green] = [Object.assign(row(4), { plantId: plant.id })]; // real seed: only the cold refuses
    G.npcSetNode(green, G.gardenHome().x, G.gardenHome().y);
    const sown = G.villagerSowPlot(green);
    ok('an old bed is untouched and still listed', G.gardenPlots()[0] === old && JSON.stringify(old) === before && G.gardenPlots().length === 2, JSON.stringify(G.gardenPlots()));
    ok('the resident sows nothing in the cold either', sown === null && !G.gardenPlots()[1].pid, String(sown));
  }
  // 8. Residents, the same function: a green hand in the cold sows only under
  // glass with magic (their own here), and on a mild day as before.
  {
    const home = (v.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
    const green = home[0];
    G.gardenMagicPlan = id => (id === green ? { growth: 1, yield: 1, source: 'scene' } : null);
    // The seed is real (gardenSeedFor, lead/next): the green hand carries
    // seed of the plant, so only the cold decides here.
    v.ownStores = v.ownStores || {}; v.ownStores[green] = [Object.assign(row(4), { plantId: plant.id })];
    cold(true); glass(0); beds();
    const noGlass = G.gardenSowChoice(green), gateNoGlass = G.gardenSowSeasonGate(green);
    glass(1); beds();
    const withGlass = G.gardenSowChoice(green), gateGlass = G.gardenSowSeasonGate(green);
    G.gardenMagicPlan = plan0; cold(false); glass(0); beds();
    const mild = G.gardenSowChoice(green);
    ok('a resident in the cold without glass: no choice, by the shared gate', noGlass === null && gateNoGlass.ok === false && /glazed light/.test(gateNoGlass.why), JSON.stringify(gateNoGlass));
    ok('under glass with their magic: they choose a crop', !!withGlass && gateGlass.ok === true, JSON.stringify({ withGlass: withGlass && withGlass.pid, gateGlass }));
    ok('on a mild day: as before', !!mild && mild.pid === withGlass.pid);
  }

  // 9. FAILING CONTROL (the old rule put back, labelled): with the shared
  // gate opened (gardenSowSeasonGate always ok, as before a4f7c0532a), the
  // same cold scenes with no glass and no magic sow: the player's seed
  // leaves the pack, and a green hand chooses a crop. Each would fail the
  // checks above, so they test the rule, not the scene.
  {
    const gate0 = G.gardenSowSeasonGate;
    G.gardenSowSeasonGate = () => ({ ok: true, why: '' });
    cold(true); playerMagic(false); glass(0); beds(); atGarden();
    s.inventory = [meal(2), row(2)]; fedPantry(0);
    const sownPlayer = G.sowPlot(plant.id);
    const home = (v.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
    const green = home[0]; G.getPerson(green).formerOccupation = 'farmer';
    v.plantKnowledge = v.plantKnowledge || {}; v.plantKnowledge[green] = [plant.id];
    v.ownStores = v.ownStores || {}; v.ownStores[green] = [Object.assign(row(4), { plantId: plant.id })];
    beds();
    const choice = G.gardenSowChoice(green);
    G.gardenSowSeasonGate = gate0; cold(false);
    ok('control, old rule: the player sows in the cold with no glass and no magic', sownPlayer != null && seedIn(s.inventory) === 0, String(sownPlayer));
    ok('control, old rule: a green hand chooses a crop in the cold with no glass and no magic', !!choice, JSON.stringify(choice && choice.pid));
  }

  console.log(`${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
