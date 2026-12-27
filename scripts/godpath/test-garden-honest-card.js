#!/usr/bin/env node
// test-garden-honest-card.js: the garden card as a decision, not a chore
// (w13 round 3, 2026-12-18). Steve 2026-12-18, verbatim: "Garden magic is
// the only way to cultivate in winter. ... Growing things without garden
// magic should be basically pointless. Greenhouse needed to grow in winter."
// and "If you don't know, it doesn't show." (docs/DIRECTIVES.md).
// On the real engine (gardenBedWorth, gardenOutlook, gardenChoices,
// gardenSeedNote):
// 1. Plain beds read honestly as little: in a growing season with no garden
//    magic known, the card's line says a bed gives little (without naming
//    garden magic: changed on purpose by w8 2026-12-26, the lead's call on
//    "If you don't know, it doesn't show."; the old line named garden
//    magic to a player who knew of none), a known seed's note sets its
//    harvest against a day's foraging (under one), and New bed says a bed
//    gives little.
// 2. The player's own garden magic shows: the seed note gives the magic's
//    ripe day and worth (more than the plain bed), Sow names the best seed
//    with the magic, the line says the magic brings a bed on.
// 3. A resident's magic shows only once seen: held but never seen, the card
//    reads as no magic; after a cast the player stood by, it names them.
// 4. Winter needs glass: in the cold, with magic and no light, the line says
//    to glaze; with a light over the empty bed the note gives a ripe day
//    under glass. Without magic known, the line says only that it is too
//    cold for anything to grow, naming no magic (changed on purpose, as 1).
// 5. The card comes up by itself only for a decision (gardenChoices raise):
//    an empty bed and seed whose plain harvest does not pay its labour does
//    not raise it; the player's magic (in the cold, under glass) does; weeds
//    raise it only with nobody keeping the beds.
// Each claim is broken by a mutant in scripts/mutants.json.
// Usage: node scripts/godpath/test-garden-honest-card.js [seed]
'use strict';
const path = require('path');
const K = require('./lib');

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const T = K.reporter('garden-honest-card');
  const G = await K.load({ seed });
  await K.newRun(G);
  const s = G.state.scholar, v = G.state.village;
  G.say = () => {};
  const findDay = pred => { for (let d = s.day; d < s.day + 400; d++) if (pred(G.season(d))) return d; return null; };
  const warmDay = findDay(x => x.temp === 'warm' || x.temp === 'mild' || x.temp === 'hot');
  const coldDay = findDay(x => x.temp === 'cold');
  T.ok('the landing has a growing season and a cold one', warmDay != null && coldDay != null, JSON.stringify({ warmDay, coldDay }));

  // A clean Haven: the player outside at the beds, two empty beds, no magic
  // anywhere, a known gardenable plant with seed stock in the pack.
  const resetMagic = () => {
    v.npcAbilities = v.npcAbilities || {};
    for (const id of v.roster || []) v.npcAbilities[id] = [];
    s.abilities = (s.abilities || []).filter(a => !['green_thumb', 'green_whisper'].includes(a && (a.id || a)));
    v.gardenMagicSeen = {};
    const cx = (G.state.codex = G.state.codex || {});
    cx.abilities = cx.abilities || {};
    delete cx.abilities.green_thumb; delete cx.abilities.green_whisper;
  };
  const plots = G.gardenPlots();
  plots.length = 0;
  for (let i = 0; i < 2; i++) plots.push({ pid: null, plantedDay: 0, lastTend: 0, lastHarvest: 0, weeds: 0, dead: false });
  v.greenhouse = { lights: 0, work: 0 };
  v.gardenKeeper = null;
  s.insideHaven = false;
  const plant = (G.data.plants || []).find(p => p.id === 'dandelion') || (G.data.plants || []).find(p => p.form === 'shoots' && p.caloriesPerUnit > 0 && ['safe', 'cook'].includes(p.edibility));
  const cx = (G.state.codex = G.state.codex || {}); cx.plants = cx.plants || {};
  cx.plants[plant.id] = { level: 2 };
  s.inventory = (s.inventory || []).filter(i => i.plantId !== plant.id).concat([{ id: plant.id + '_seed', plantId: plant.id, name: plant.name, units: 6, kcalEach: plant.caloriesPerUnit }]);
  const forageDay = G.data.characterGen.workFood.kcalPerPart * 3;
  const seedOf = gc => (gc.seeds || []).find(o => o.pid === plant.id);
  // The new bed and the light are built from the build step (w11 2026-12-23):
  // a choice is a row or one of the build step's options.
  const choiceOf = (gc, id) => (gc.choices || []).flatMap(c => [c].concat(c.options || [])).find(c => c.id === id);
  const caster = (v.roster || []).find(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
  T.ok('a living resident to hold magic', !!caster);

  // 1. Plain beds read as little.
  resetMagic(); s.day = warmDay;
  {
    const gc = G.gardenChoices();
    const o = seedOf(gc), note = o ? G.gardenSeedNote(o, o.units) : '';
    const w = G.gardenBedWorth(plant.id, plant.form);
    // Changed on purpose (w8 2026-12-26): was /Without garden magic a bed gives little/.
    T.ok('no magic known: the card says a bed gives little, naming no magic', /^A bed gives little/.test((gc.outlook || {}).say || '') && !/magic/i.test((gc.outlook || {}).say || ''), (gc.outlook || {}).say);
    T.ok('the plain harvest is under a day\'s foraging, and the note says so against a forage day', o && o.kcalHarvest > 0 && o.kcalHarvest < forageDay && /of a day's foraging|beside a day's foraging/.test(note) && !/with your magic/.test(note), note);
    T.ok('no magic known: the worth has no magic side', w.magic === null && w.plain.kcal > 0, JSON.stringify(w));
    T.ok('New bed says a plain bed gives little, naming no magic', (/gives little/.test((choiceOf(gc, 'make') || {}).note || '') && !/magic/i.test((choiceOf(gc, 'make') || {}).note || '')) || !choiceOf(gc, 'make'), JSON.stringify(choiceOf(gc, 'make')));
    T.ok('the card does not raise itself for a plain sow that does not pay its labour', gc.sowMagic === false && gc.sowWorth < 1 && gc.raise === false, JSON.stringify({ sowWorth: gc.sowWorth, sowMagic: gc.sowMagic, raise: gc.raise }));
  }

  // 2. The player's own magic shows, and is worth more.
  s.abilities = (s.abilities || []).concat([{ id: 'green_thumb', level: 1 }]);
  {
    const gc = G.gardenChoices();
    const o = seedOf(gc), note = o ? G.gardenSeedNote(o, o.units) : '';
    const w = G.gardenBedWorth(plant.id, plant.form);
    T.ok('own magic: a ripe day sooner and a bigger harvest than plain', w.magic && w.magic.self && w.magic.ripeIn < w.plain.ripeIn && w.magic.kcal > w.plain.kcal, JSON.stringify(w));
    T.ok('own magic: the note gives the magic\'s ripe day and worth', /with your magic: ripe on day \d+, /.test(note), note);
    T.ok('own magic: Sow names the best seed with your magic', /^Best: .+ with your magic$/.test((choiceOf(gc, 'sow') || {}).note || ''), (choiceOf(gc, 'sow') || {}).note);
    T.ok('own magic: the line says the magic brings a bed on', /^Your garden magic brings a bed on/.test(gc.outlook.say), gc.outlook.say);
    T.ok('own magic: the card raises itself for sowing', gc.sowMagic === true && gc.raise === true);
  }

  // 3. A resident's magic shows only once seen.
  resetMagic();
  v.npcAbilities[caster] = ['green_thumb'];
  {
    const w = G.gardenBedWorth(plant.id, plant.form);
    // Changed on purpose (w8 2026-12-26): was /Without garden magic/ on the line.
    T.ok('a resident\'s unseen magic does not show', w.magic === null && /^A bed gives little/.test(G.gardenOutlook().say) && !/magic/i.test(G.gardenOutlook().say) && G.gardenMagicAtHaven(), JSON.stringify({ magic: w.magic, say: G.gardenOutlook().say }));
    // They cast on a growing bed while the player stands at the beds. The
    // player already knows Green Thumb well from someone else, so the codex
    // records no new source for this resident: the beds' own record of the
    // cast seen (village.gardenMagicSeen) is what tells.
    G.state.codex.abilities.green_thumb = { level: 2, sources: ['taught:elsewhere'] };
    const p = plots[0]; G.gardenPlant(p, plant.id, s.day, caster);
    const home = G.gardenHome(); G.map.px = home.x; G.map.py = home.y; s.insideHaven = false;
    const needs = G.npcNeeds(caster); if (needs) needs.hunger = 0;
    const cast = G.cultivateGarden(caster);
    const w2 = G.gardenBedWorth(plant.id, plant.form), name = G.displayName(caster);
    T.ok('after a cast the player saw, the resident\'s magic shows by name', cast && w2.magic && w2.magic.vid === caster && G.gardenOutlook().say.startsWith(`${name}'s garden magic`), JSON.stringify({ cast, magic: w2.magic, say: G.gardenOutlook().say }));
    Object.assign(p, { pid: null, cultivation: null, magicGrowth: 0, magicYield: 1, magicDay: -1 });
  }

  // 4. Winter needs glass.
  resetMagic(); s.day = coldDay;
  {
    const gc0 = G.gardenChoices();
    // Changed on purpose (w8 2026-12-26): was /nothing grows now without garden magic/.
    T.ok('cold, no magic known: too cold for anything to grow, no magic named; no Glaze', /^It is too cold for anything to grow now/.test(gc0.outlook.say) && !/magic/i.test(gc0.outlook.say)
      && !choiceOf(gc0, 'glaze'), JSON.stringify({ say: gc0.outlook.say, glaze: choiceOf(gc0, 'glaze') }));
    s.abilities = (s.abilities || []).concat([{ id: 'green_thumb', level: 1 }]);
    const gc = G.gardenChoices(), o = seedOf(gc);
    const w = G.gardenBedWorth(plant.id, plant.form);
    T.ok('cold, magic, no light: the line says to glaze first', /Glaze a light first/.test(gc.outlook.say), gc.outlook.say);
    let thaw = s.day; while (G.gardenColdDay(thaw) && thaw < s.day + 400) thaw++;
    T.ok('cold, magic, no light: the magic takes nothing till the cold ends', !w.glass && w.magic && w.magic.ripeIn > thaw - s.day, JSON.stringify({ magic: w.magic, coldDaysLeft: thaw - s.day }));
    T.ok('Glaze, with magic: under it the magic grows in the cold', !choiceOf(gc, 'glaze') || /grows in the cold/.test(choiceOf(gc, 'glaze').note || ''), JSON.stringify(choiceOf(gc, 'glaze')));
    v.greenhouse = { lights: 1, work: 0 };
    const wg = G.gardenBedWorth(plant.id, plant.form);
    const noteG = o ? G.gardenSeedNote(o, o.units) : '';
    T.ok('cold, magic, a light over the empty bed: it ripens under glass in days', wg.glass && wg.magic && Number.isFinite(wg.magic.ripeIn) && wg.magic.ripeIn < (Number.isFinite(w.magic.ripeIn) ? w.magic.ripeIn : Infinity) && /under glass: ripe on day/.test(noteG), JSON.stringify({ wg, noteG }));
    T.ok('cold, under glass: the line names the bed under glass', /only the bed under glass grows, by your garden magic/.test(G.gardenOutlook().say), G.gardenOutlook().say);
    T.ok('cold, under glass: Sow names the magic\'s harvest and the card raises itself', /with your magic$/.test((choiceOf(G.gardenChoices(), 'sow') || {}).note || '') && G.gardenChoices().raise === true, (choiceOf(G.gardenChoices(), 'sow') || {}).note);
    v.greenhouse = { lights: 0, work: 0 };
    T.ok('cold, no light: the magic waits past the sowing horizon, so the card stays down for sowing', G.gardenChoices().sowMagic === false && G.gardenChoices().raise === false, JSON.stringify({ sowMagic: G.gardenChoices().sowMagic, raise: G.gardenChoices().raise }));
  }

  // 5. Weeds with a keeper are the keeper\'s; without one they raise the card.
  resetMagic(); s.day = warmDay;
  {
    const p = plots[0]; G.gardenPlant(p, plant.id, s.day - 10); p.lastTend = s.day - 20; p.weeds = 1;
    v.gardenKeeper = null;
    const a = G.gardenChoices();
    v.gardenKeeper = caster;
    const b = G.gardenChoices();
    T.ok('weeds raise the card with nobody keeping the beds, not with a keeper', a.status.needsTend > 0 && a.raise === true && b.raise === false, JSON.stringify({ needsTend: a.status.needsTend, a: a.raise, b: b.raise }));
    v.gardenKeeper = null; Object.assign(p, { pid: null, cultivation: null, weeds: 0 });
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
