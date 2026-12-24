#!/usr/bin/env node
// test-garden-wild-glass.js: Steve's season answer for gardens (2026-12-18,
// verbatim: "Sims should vary. Garden magic is the only way to cultivate in
// winter. The game isn't supposed to take crazy long. Growing things without
// garden magic should be basically pointless. Greenhouse needed to grow in
// winter."). On the real engine:
// 1. The wild takes: each day a crop stands in the bed, wild.takePerDay of it
//    goes, counted by the real day tick; the sow choice's harvest says so.
// 2. Without magic, growing is a poor use of a day: in every sowing month of
//    the landing, a plain hand's best bed (and a trade gardener's) brings
//    less food per person-day of its labour than a forage day; the same beds
//    with a daily Green Thumb cast bring more.
// 3. Winter needs glass: in the cold, garden magic takes only on a bed under
//    a glazed light; nothing grows there without it; a light keeps the frost
//    off a tender crop.
// 4. The greenhouse is work: a light takes days of work, Haven's wood and its
//    glazing, up to what Haven can roof; a keeper builds it only on a day the
//    beds need nothing, and only when someone at Haven works garden magic;
//    the player has it as a garden choice.
// 5. Worth a day: a resident sows only a crop that pays its labour better
//    than a forage day, unless someone at Haven works garden magic.
// Each claim is broken by a mutant in scripts/mutants.json.
// Usage: node scripts/test-garden-wild-glass.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const s = G.state.scholar, v = G.state.village, R = G.data.gardening;
  const say = G.say; const lines = []; G.say = function (t) { lines.push(String(t)); };
  const region = G.activeRegion();
  const plots = () => G.gardenPlots();
  const bed = (pid, d, i = 0) => { const pl = plots(); while (pl.length <= i) pl.push({ pid: null, plantedDay: 0, lastTend: 0, lastHarvest: 0, weeds: 0, dead: false }); G.gardenPlant(pl[i], pid, d); return pl[i]; };
  const findDay = pred => { for (let d = s.day; d < s.day + 400; d++) if (pred(G.season(d))) return d; return null; };
  const coldDay = findDay(x => x.temp === 'cold'), warmDay = findDay(x => x.temp === 'mild' || x.temp === 'warm' || x.temp === 'hot');
  ok('the landing has a cold season and a growing one', coldDay != null && warmDay != null, JSON.stringify({ coldDay, warmDay }));

  // 1. The wild takes.
  {
    s.day = warmDay; plots().length = 0; v.greenhouse = { lights: 0, work: 0 };
    const p = bed('dandelion', s.day);
    const k0 = G.gardenBedKcal(p);
    for (let i = 0; i < 10; i++) { G.gardenTickBeds(); s.day++; }
    const want = k0 * Math.pow(1 - R.wild.takePerDay, 10);
    ok('ten days standing in the bed leave (1 - takePerDay)^10 of the crop', p.wildDays === 10 && Math.abs(G.gardenBedKcal(p) - want) < 1, JSON.stringify({ wildDays: p.wildDays, got: G.gardenBedKcal(p), want }));
    G.gardenHarvestTaken(p, s.day);
    ok('a harvest starts the next cycle fresh', p.wildDays === 0);
    const val = G.gardenSowValue('burdock', 'roots');
    const full = G.gardenExpectedUnits('burdock', G.villagerId, 0);
    ok('the sow choice counts what the wild takes while it ripens', Number.isFinite(val.ripeIn) && val.units < full * 0.5, JSON.stringify({ units: val.units, full, ripeIn: val.ripeIn }));
  }

  // 2. Without magic a bed is a poor use of a day; with it, a good one.
  {
    const forageDay = G.data.characterGen.workFood.kcalPerPart * 3;
    const crops = G.data.plants.filter(p => ['shoots', 'berries', 'roots'].includes(p.form) && ['safe', 'cook'].includes(p.edibility) && p.caloriesPerUnit > 0 && (p.biomes || []).includes(region.biome));
    const cs0 = G.state.calendarStart, prac0 = G.gardenPractices, plots0 = G.gardenPlots, s0 = s.day;
    const M = R.magic;
    // One bed of one crop for a normal run's 120 days, re-sown after a
    // single harvest; food against the person-days of its own labour.
    const run = (pid, form, prac, magic) => {
      const pl = [{}]; G.gardenPlots = () => pl; G.gardenPractices = () => prac;
      let kcal = 0, work = 0;
      const sow = d => { G.gardenPlant(pl[0], pid, d, G.villagerId); work += G.gardenLabour(pl[0], 'sow'); };
      s.day = 1; sow(1);
      for (let d = 1; d <= 120; d++) {
        s.day = d; const p = pl[0];
        if (!p.pid) { if (magic || G.gardenSowValue(pid, form).ripeDay != null) sow(d); else continue; }
        if (G.gardenNeedsWeeding(p, d) || (prac.water && G.gardenDryToday(d))) { G.gardenMaintain(G.villagerId); work += G.gardenLastWork; }
        if (magic && G.gardenMagicTakes(p, d)) { p.magicGrowth = (p.magicGrowth || 0) + M.growthByLevel[1]; p.magicYield = Math.max(p.magicYield || 1, M.thumbYieldByLevel[1]); p.magicDay = d; p.lastTend = d; p.weeds = 0; work += 16 / 384; }
        if (G.gardenGrowthNeed(p, d) <= 0) { kcal += G.gardenBedKcal(p); work += G.gardenLabour(p, 'harvest'); G.gardenHarvestTaken(p, d); }
        if (G.gardenTickBeds()) p.dead = false;
      }
      return work > 0 ? kcal / work : 0;
    };
    const trade = { spacing: 1, seed: 1, pests: 1, water: 1 };
    let plainMax = 0, tradeMax = 0, worst = null; const magicMonths = [];
    v.greenhouse = { lights: 1, work: 0 };
    for (let m = 0; m < 12; m++) {
      G.state.calendarStart = G.calendarStartFor(region, Date.UTC(2025, m, 15));
      let pBest = 0, tBest = 0, mBest = 0;
      for (const c of crops) {
        pBest = Math.max(pBest, run(c.id, c.form, {}, false));
        tBest = Math.max(tBest, run(c.id, c.form, trade, false));
        mBest = Math.max(mBest, run(c.id, c.form, {}, true));
      }
      if (tBest > tradeMax) worst = { month: m + 1, season: G.season(1).id, tBest: Math.round(tBest) };
      plainMax = Math.max(plainMax, pBest); tradeMax = Math.max(tradeMax, tBest); magicMonths.push(mBest);
    }
    G.state.calendarStart = cs0; G.gardenPractices = prac0; G.gardenPlots = plots0; s.day = s0;
    ok('without magic, a plain hand\'s best bed in every month brings less per person-day than a forage day', plainMax > 0 && plainMax < forageDay, JSON.stringify({ plainMax: Math.round(plainMax), forageDay }));
    ok('and so does a trade gardener\'s, with every practice', tradeMax < forageDay, JSON.stringify({ tradeMax: Math.round(tradeMax), forageDay, worst }));
    const sorted = magicMonths.slice().sort((a, b) => a - b), med = sorted[6];
    ok('with a daily Green Thumb cast (a light over the bed), the same beds bring more than a forage day in most months', med > forageDay, JSON.stringify({ median: Math.round(med), forageDay, months: magicMonths.map(Math.round) }));
  }

  // 3. Winter needs glass.
  {
    s.day = coldDay; plots().length = 0; v.greenhouse = { lights: 1, work: 0 };
    const glass = bed('dandelion', s.day, 0), open = bed('dandelion', s.day, 1);
    ok('the first bed is under the light, the second is not', G.gardenUnderGlass(glass) && !G.gardenUnderGlass(open));
    ok('in the cold, magic takes only under glass', G.gardenMagicTakes(glass) && !G.gardenMagicTakes(open));
    const need0 = G.gardenGrowthNeed(glass);
    G.gardenTickBeds(); s.day++;
    ok('nothing grows in the cold without magic, glass or not', G.gardenGrowthNeed(glass) === need0, JSON.stringify({ need0, now: G.gardenGrowthNeed(glass) }));
    const caster = (v.roster || []).find(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
    v.npcAbilities = v.npcAbilities || {}; v.npcAbilities[caster] = ['green_thumb'];
    const needs = G.npcNeeds(caster); if (needs) needs.hunger = 0;
    G.cultivateGarden(caster);
    ok('a cast in the cold grows the bed under glass and not the open one', (glass.magicGrowth || 0) > 0 && !(open.magicGrowth > 0), JSON.stringify({ glass: glass.magicGrowth, open: open.magicGrowth }));
    plots().splice(0, 1); v.greenhouse.lights = 0;
    const gate = G.gardenMagicGate(caster);
    ok('with only open beds in the cold, the gate says a greenhouse is needed', !gate.ok && /greenhouse/i.test(gate.why || ''), JSON.stringify(gate));
    plots().length = 0; v.greenhouse.lights = 1;
    const tg = bed('sweet_potato', s.day, 0), to = bed('sweet_potato', s.day, 1);
    G.gardenTickBeds();
    ok('a light keeps the frost off a tender crop; the open bed dies', !tg.dead && to.dead, JSON.stringify({ glass: tg.dead, open: to.dead }));
    v.npcAbilities[caster] = [];
  }

  // 4. The greenhouse is work.
  {
    s.day = warmDay; plots().length = 0; v.greenhouse = { lights: 0, work: 0 };
    for (let i = 0; i < 3; i++) bed('dandelion', s.day, i);
    const st = G.stashState().materials;
    v.wood = 0; st.wood = 0; st.hide = 0; st.cloth = 0; st.fiber = 0;
    for (const it of s.inventory || []) if (['hide', 'cloth', 'fiber', 'wood'].includes(it.material)) it.units = 0;
    const keeper = (v.roster || []).find(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
    ok('no light without wood and glazing', !G.gardenGlazeGate(keeper).ok && /wood/.test(G.gardenGlazeGate(keeper).reason || ''));
    st.hide = 2;
    ok('glazing without wood is no light either', !G.gardenGlazeGate(keeper).ok);
    v.wood = R.greenhouse.wood;
    const cap = G.gardenGlassCap();
    const tier = R.greenhouse.lightsByTier[Math.max(0, Math.min(3, G.havenTier()))];
    const living = (v.roster || []).filter(id => G.getPerson(id) && !G.getPerson(id).dead).length;
    ok('Haven roofs its tier\'s lights plus one for each residentsPerLight people, never more than its beds', cap === Math.min(plots().length, tier + Math.floor(living / R.greenhouse.residentsPerLight)), JSON.stringify({ cap, tier, living }));
    v.npcAbilities = v.npcAbilities || {}; for (const id of v.roster || []) v.npcAbilities[id] = [];
    s.abilities = (s.abilities || []).filter(a => !['green_thumb', 'green_whisper'].includes(a && (a.id || a)));
    ok('with nobody at Haven working garden magic, a light is not worth a keeper\'s day', !G.gardenGlazeDue(keeper));
    const caster = (v.roster || []).find(id => id !== keeper && id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
    v.npcAbilities[caster] = ['green_thumb'];
    ok('once someone holds garden magic, it is', G.gardenGlazeDue(keeper));
    // A keeper's day with nothing in the beds goes to the light.
    for (const p of plots()) { p.lastTend = s.day; p.weeds = 0; }
    G.resolveOneAssignment(keeper, { task: 'garden' });
    ok('the keeper\'s empty garden day is a day on the light', v.greenhouse.work === 1 && v.greenhouse.lights === 0, JSON.stringify(v.greenhouse));
    G.resolveOneAssignment(keeper, { task: 'garden' });
    ok('after its days of work the light stands and its wood and glazing are spent', v.greenhouse.lights === 1 && v.wood === 0 && st.hide === 0, JSON.stringify({ gh: v.greenhouse, wood: v.wood, hide: st.hide }));
    v.wood = R.greenhouse.wood; st.fiber = 12;
    ok('fiber woven on the spot glazes too, a day more', (G.gardenGlazeGate(keeper).mat || {}).work === R.greenhouse.work + 1);
    // The player's choice: one decision, not presses (Steve 2026-12-18:
    // "Make sure there's no busy work"; changed on purpose from a press per
    // day of work, evidence/2026-12-18/busy-work-audit).
    v.greenhouse = { lights: 0, work: 0 }; st.hide = 2; st.fiber = 0; v.wood = R.greenhouse.wood;
    v.gardenKeeper = null; v.gardenKeeperDeclined = true; v.npcAbilities[caster] = [];
    s.abilities = (s.abilities || []).filter(a => !['green_thumb', 'green_whisper'].includes(a && (a.id || a)));
    G.map.px = G.gardenHome().x; G.map.py = G.gardenHome().y; s.insideHaven = false;
    // The light is built from the garden's build step (w11 2026-12-23,
    // changed on purpose: "glaze" is no longer a row of its own in the
    // garden list): read it among the build step's options.
    const rows = () => ((G.gardenChoices() || {}).choices || []);
    const glazeOf = () => { const b = rows().find(c => c.id === 'build'); return b && (b.options || []).find(c => c.id === 'glaze'); };
    const glazeRow = () => rows().find(c => c.id === 'glaze');
    // a. If you don't know, it doesn't show: with nobody at Haven working
    // garden magic a light grows nothing, so the card offers none (the old
    // card offered it whenever a bed could be roofed).
    ok('with nobody at Haven working garden magic, the card offers no light', !glazeOf() && !G.gardenGate('glaze').ok, JSON.stringify(glazeOf()));
    // A resident's garden magic the player never saw does not show the light
    // either; once seen, it does (the lead's gardenMagicKnown).
    v.npcAbilities[caster] = ['green_thumb']; v.gardenMagicSeen = {};
    ok('a resident\'s garden magic the player never saw: no light on the card', !glazeOf(), JSON.stringify(glazeOf()));
    v.gardenMagicSeen[caster] = true;
    ok('once the player has seen it cast, the card offers the light', !!glazeOf(), JSON.stringify(glazeOf()));
    ok('the light is in the build step, not a row of its own', !glazeRow(), JSON.stringify(rows().map(c => c.id)));
    v.npcAbilities[caster] = []; v.gardenMagicSeen = {};
    s.abilities = (s.abilities || []).concat([{ id: 'green_thumb', level: 1 }]);
    // b. With nobody to finish it, the choice says so rather than asking a
    // press a day.
    const alone = glazeOf();
    ok('with nobody free to finish it, the light is not begun and the card says why', !!alone && !alone.ok && /nobody at Haven is free/.test(alone.reason || ''), JSON.stringify(alone));
    // c. A keeper: one press gives the player's day, and the keeper finishes.
    v.gardenKeeperDeclined = false; v.gardenKeeper = keeper;
    const offer = glazeOf();
    ok('with a keeper, the card offers the light and names who finishes it', !!offer && offer.ok && offer.reason.indexOf(G.displayName(keeper)) >= 0, JSON.stringify(offer));
    v.gardenKeeperDay = s.day; // the keeper's own garden day is already spent today: the press is seen on its own
    const t0 = s.dayTicks || 0, d0 = s.day;
    G.gardenDo('build', 'glaze');
    ok('the player\'s press is a day\'s work on the light', v.greenhouse.work === 1 && (s.day > d0 || (s.dayTicks || 0) > t0), JSON.stringify({ gh: v.greenhouse, d0, day: s.day }));
    ok('one press: while the keeper is on it, the card offers nothing more to press', !glazeOf() && !G.gardenGate('glaze').ok, JSON.stringify(glazeOf()));
    ok('the light\'s first day set its wood and glazing aside', v.wood === 0 && st.hide === 0 && !!v.greenhouse.mat, JSON.stringify({ wood: v.wood, hide: st.hide, gh: v.greenhouse }));
    v.wood = 0; st.hide = 0; // the hearth burns whatever wood is left: a begun frame is not on the pile
    for (const p of plots()) { p.lastTend = s.day; p.weeds = 0; }
    G.resolveOneAssignment(keeper, { task: 'garden' });
    ok('the keeper finishes the light on their own garden day', v.greenhouse.lights === 1 && v.greenhouse.work === 0, JSON.stringify(v.greenhouse));
  }

  // 5. Worth a day: a resident sows only what pays better than foraging,
  //    unless someone at Haven works garden magic.
  {
    s.day = warmDay; plots().length = 0; bed('dandelion', s.day, 0); plots()[0].pid = null;
    const people = G.data.villagers.concat(G.data.background_survivors || []);
    const sowable = id => (G.villagerKnowsPlants(id) || []).some(pid => { const p = G.data.plants.find(x => x.id === pid) || {}; return ['shoots', 'berries', 'roots'].includes(p.form) && ['safe', 'cook'].includes(p.edibility) && p.caloriesPerUnit > 0 && G.gardenSowValue(pid, p.form, id).perDay > 0; });
    const farmer = (v.roster || []).find(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead && sowable(id));
    for (const r of [people.find(x => x.id === farmer), G.getPerson(farmer)]) if (r) r.formerOccupation = 'Farmer';
    v.npcAbilities = v.npcAbilities || {}; for (const id of v.roster || []) v.npcAbilities[id] = [];
    s.abilities = (s.abilities || []).filter(a => !['green_thumb', 'green_whisper'].includes(a && (a.id || a)));
    ok('a farmer who knows plants to work with', !!farmer, String((G.villagerKnowsPlants(farmer) || []).length));
    ok('with no garden magic at Haven, the farmer sows nothing that pays less than a forage day', G.gardenSowChoice(farmer) === null, JSON.stringify(G.gardenSowChoice(farmer) && G.gardenSowChoice(farmer).val));
    const caster = (v.roster || []).find(id => id !== farmer && id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
    v.npcAbilities[caster] = ['green_thumb'];
    ok('with a green hand at Haven, the farmer sows', !!G.gardenSowChoice(farmer));
    v.npcAbilities[caster] = [];
  }

  G.say = say;
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
