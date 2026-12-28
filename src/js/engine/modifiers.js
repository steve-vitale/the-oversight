// @ontology
// system: modifier-pipeline
// description: The scalability core. Every computed value resolves base -> collect modifiers -> apply adds, then multiplies -> final.
// provides:
//   - resolve(base, target, modifiers, context)
//   - applying(target, modifiers, context)
//   - checkCondition(cond, ctx)
//   - levelOf(entry)
//   - scaledValue(m, level)
//   - describeModifier(m, level)   (plain-English modifier rendering for ability cards; exported as Scattering.modifiers.describe)
//   - collectModifiers(scholar, abilitiesData)
//   - combinationCard(syn), combinationPrice(syn), combinationStrength(syn), combinationScaled(m, k), combinationEats(syn) -> a found combination at its family's strength and its food price (C37, godpaths.json rules.combinations)
//   - hasAbility(scholar, id)
//   - abilityLevel(scholar, id)
//   - ownedEntries(scholar)        (slots + background + skill-lane abilities known via codex skills)
//   - collectKnowledgeModifiers(codexSkills, knowledgeData)
//   - hasKnowledgeUnlock(codexSkills, knowledgeData, unlockId)
// rules:
//   - wildcard_target_all: modifiers with target 'all' apply to every resolution target (code: resolve)
// consumes:
//   - (none documented)
/* The modifier pipeline — the scalability core.
   Every computed value resolves through here:
     base → collect active modifiers → apply adds, then multiplies → final.
   Abilities, relics, injuries, and conditions all speak this one language,
   so new content never touches engine code. */
(function (global) {
  'use strict';

  // A modifier: {target, op: 'add'|'multiply', value, condition?}
  // condition is a string like "biome:se_woodlands" — evaluated by the caller.

  function resolve(base, target, modifiers, context) {
    let add = 0, mul = 1;
    for (const m of modifiers || []) {
      // BREAK-IT abilities 2026-10-10: target 'all' is a wildcard — the
      // Versatile Generalist's "+10% to everything" was dead because no
      // resolution target is literally named 'all'. Documented engine rule.
      if (m.target !== target && m.target !== 'all') continue;
      if (m.condition && context && !checkCondition(m.condition, context)) continue;
      if (m.op === 'add') add += m.value;
      else if (m.op === 'multiply') mul *= m.value;
    }
    return (base + add) * mul;
  }

  // applying(target, modifiers, context): the modifiers resolve() would use
  // for this target that change the value (an add of 0 or a multiply of 1
  // changes nothing). Pure: for observers (game.js modTarget's watch).
  function applying(target, modifiers, context) {
    const out = [];
    for (const m of modifiers || []) {
      if (m.target !== target && m.target !== 'all') continue;
      if (m.condition && context && !checkCondition(m.condition, context)) continue;
      if ((m.op === 'add' && m.value) || (m.op === 'multiply' && m.value !== 1)) out.push(m);
    }
    return out;
  }

  function checkCondition(cond, ctx) {
    const [k, v] = cond.split(':');
    // Loose compare: ctx values may be numbers (e.g. round:1).
    return ctx && String(ctx[k]) === String(v);
  }

  // Gather modifiers from a scholar's abilities + relics + injuries.
  // abilitiesData: the abilities.json array. In slice 1 this is passed in;
  // later it comes from a content registry.
  // LEVEL SCALING: a modifier with scale:'level' grows with the ability's level.
  //   multiply: value^level (×1.5 at L1 → ×2.25 at L2)
  //   add: value*level
  // Without scale, the modifier applies flat (L1 values). Background abilities
  // level through use too, so they scale the same way.
  function levelOf(entry) {
    return (entry && entry.level) || 1;
  }

  function scaledValue(m, level) {
    if (level > 1 && m.at) { // a card that names its number at a depth keeps it from there on
      for (let l = level; l > 1; l--) if (m.at[l] !== undefined) return m.at[l];
    }
    if (!m.scale || m.scale !== 'level' || level <= 1) return m.value;
    if (m.op === 'multiply') return Math.pow(m.value, level);
    return m.value * level; // add
  }

  // ABILITY LANES (2026-10-14): skill-lane abilities (human competences)
  // are owned by knowing their codex skill, not by a slot. The game
  // registers itself as Scattering.Game; for ITS scholar we append the
  // known skill-lane entries ({id, level}) after the slot/background ones.
  // Any other scholar-shaped object (villagers, fixtures) gets none.
  function laneEntries(scholar) {
    const G = global.Scattering && global.Scattering.Game;
    if (!G || !G.state || G.state.scholar !== scholar || typeof G.skillLaneEntries !== 'function') return [];
    return G.skillLaneEntries();
  }
  function ownedEntries(scholar) {
    const base = (scholar.abilities || []).concat(scholar.backgroundAbilities || []);
    const lane = laneEntries(scholar);
    // A skill's evolution (game.js skillTopsOut), once it has turned.
    const turned = (scholar.skillEvolutions || []).filter(e => e && e.evolution);
    if (!lane.length) return turned.length ? base.concat(turned) : base;
    const have = new Set(base.map(e => (e && e.id) || e));
    return base.concat(lane.filter(e => !have.has(e.id)), turned);
  }

  function collectModifiers(scholar, abilitiesData, synergiesData) {
    const out = [];
    const byId = {};
    // first entry per id wins (matches every .find lookup in the game)
    (abilitiesData || []).forEach(a => { if (!byId[a.id]) byId[a.id] = a; });
    // abilities may be string IDs (legacy) or objects {id, level, xp} (slice 2+).
    // background abilities count too — they're still abilities. Skill-lane
    // abilities count at their skill's level (ownedEntries).
    const all = ownedEntries(scholar);
    all.forEach(entry => {
      const id = (entry && entry.id) || entry;
      // EVOLUTION: evolved forms keep their root's modifiers (look up by
      // evolvedFrom), scaled at the entry's level (3, the capstone).
      // A skill's evolution adds its own; its root's are the skill's (lane entry).
      const a = entry && entry.laneFamily ? null : (byId[id] || (entry && entry.evolvedFrom ? byId[entry.evolvedFrom] : null));
      // A gift lying still on a hungry day does nothing (villager-magic.js settleGifts).
      if (scholar.giftRest && byId[id] && global.Scattering.modifiers.giftRests && global.Scattering.modifiers.giftRests(byId[id])) return;
      if (a && a.modifiers) {
        const lvl = levelOf(entry);
        for (const m of a.modifiers) {
          out.push(Object.assign({}, m, { value: scaledValue(m, lvl), gift: a.id }));
        }
      }
      // EVOLUTION (2026-10-11): evolved forms carry their own modifiers on
      // the scholar entry (entry.evolution.modifiers). The root's modifiers
      // still apply via byId above — evolution ADDS, never replaces.
      if (entry && entry.evolution && entry.evolution.modifiers) {
        for (const m of entry.evolution.modifiers) {
          out.push(Object.assign({ source: 'evolution:' + entry.evolution.id }, m, a ? { gift: a.id } : {}));
        }
      }
    });
    // SYNERGIES: discovered synergies grant modifiers too. (Fix 2026-10-09:
    // synergy modifiers were never collected — every synergy reward was dead.)
    const synById = {};
    (synergiesData || []).forEach(s => { synById[s.id] = s; });
    // BREAK-IT abilities 2026-10-09: only ACTIVE synergies (discovered AND
    // currently held) grant modifiers. The old code read scholar.synergies
    // (discovered), so a synergy stayed mechanically live after you lost a
    // leg — pact's Static taking a leg ability, loseAbilityXP dropping a leg
    // below minLevel — while the card promised "active only while held".
    // activeSynergies is recomputed on load/equip/level-up/discovery; states
    // that predate it fall back to discovered (identical to the old behavior).
    const liveSyns = Array.isArray(scholar.activeSynergies) ? scholar.activeSynergies : (scholar.synergies || []);
    for (const sid of liveSyns) {
      // COMBINATIONS (C37): the numbers at the family's strength; one that
      // eats lies still with its holder's gifts on a hungry day.
      const s = synById[sid] ? combinationCard(synById[sid]) : null;
      if (s && scholar.giftRest && global.Scattering.modifiers.giftRests && global.Scattering.modifiers.giftRests(s)) continue;
      if (s && s.modifiers) {
        for (const m of s.modifiers) {
          out.push(Object.assign({ source: 'synergy:' + sid }, m));
        }
      }
    }
    // RELICS: bonded relic enhancements speak the same modifier language.
    // Each enhancement maps to real game targets (see RELIC_MOD_MAP).
    // resolve/anchor are special-cased in game.js (not plain modifiers).
    const relics = [];
    const relicHolders = (scholar.inventory || []).concat(Object.values(scholar.equipped || {}));
    relicHolders.forEach(it => {
      if (!it || !it.bonded) return;
      (it.enhancements || []).forEach(eid => {
        (RELIC_MOD_MAP[eid] || []).forEach(m => relics.push(Object.assign({ source: 'relic:' + (it.name || eid) }, m)));
      });
    });
    out.push(...relics);
    // injuries hook in here in later slices (same shape)
    return out;
  }

  // COMBINATIONS (C37; Steve's pick 2026-12-28: "every combination family
  // pays off strongly and has a food price like abilities"). A found
  // combination pays off at its family's strength (godpaths.json
  // rules.combinations): an add moves strength times as far, a multiply is
  // raised to the power strength (scaledValue's level rule). It eats only
  // when one of its legs is an ability (the lead's call: a pairing of human
  // skills only stays free). With numbers it eats kcal a day, an ability's
  // metabolic price; with triggers it eats kcal each time it fires (the
  // trigger bus asks foodPower feedCombination).
  function combinationRules() {
    const G = global.Scattering && global.Scattering.Game;
    return ((((G && G.data) || {}).godpaths || {}).rules || {}).combinations || null;
  }
  function combinationFamily(syn) {
    const r = combinationRules();
    return (r && r.families && syn && r.families[syn.family]) || null;
  }
  function combinationStrength(syn) {
    const f = combinationFamily(syn);
    return f && f.strength > 0 ? f.strength : 1;
  }
  function combinationScaled(m, k) {
    if (k === 1 || typeof m.value !== 'number') return m;
    return Object.assign({}, m, { value: m.op === 'multiply' ? Math.pow(m.value, k) : m.value * k });
  }
  // Does any leg on any of its paths belong to the System? A leg naming a
  // combination eats when that one does; tech:/skill: legs are human.
  const _eats = new WeakMap();
  function combinationEats(syn, seen) {
    const G = global.Scattering && global.Scattering.Game;
    const d = (G && G.data) || {};
    if (!seen && syn) {
      const hit = _eats.get(syn);
      if (hit && hit.a === d.abilities && hit.s === d.synergies) return hit.v;
      const v = combinationEats(syn, {});
      _eats.set(syn, { a: d.abilities, s: d.synergies, v });
      return v;
    }
    seen = seen || {};
    if (!syn || seen[syn.id]) return false;
    seen[syn.id] = true;
    const ab = {}; (d.abilities || []).forEach(a => { if (!ab[a.id]) ab[a.id] = a; });
    const sy = {}; (d.synergies || []).forEach(s => { sy[s.id] = s; });
    const paths = syn.requires_any || [syn.requires || []];
    return paths.some(p => (p || []).some(l => {
      if (sy[l]) return combinationEats(sy[l], seen);
      if (/^(tech|skill):/.test(l)) return false;
      if (/^item:/.test(l)) return true;
      return !!ab[l] && ab[l].lane !== 'skill';
    }));
  }
  // combinationPrice(syn) -> {kcal, per: 'day'|'fire'} or null (free).
  function combinationPrice(syn) {
    const f = combinationFamily(syn);
    if (!f || !(f.kcal > 0) || !combinationEats(syn)) return null;
    return { kcal: f.kcal, per: (syn.triggers || []).length ? 'fire' : 'day' };
  }
  // combinationCard(syn): the card as it works now, its numbers at strength
  // and a day price as metabolic.daily, as an ability's. Cached per card and
  // rules values; the data card itself is never written.
  const _combo = new WeakMap();
  function combinationCard(syn) {
    if (!syn) return syn;
    const k = combinationStrength(syn), price = combinationPrice(syn);
    const key = k + '|' + (price ? price.kcal + price.per : '-');
    const hit = _combo.get(syn);
    if (hit && hit.key === key) return hit.card;
    const card = Object.assign({}, syn, { modifiers: (syn.modifiers || []).map(m => combinationScaled(m, k)) });
    if (!syn.modifiers) delete card.modifiers;
    delete card.metabolic;
    if (price && price.per === 'day') card.metabolic = { daily: price.kcal };
    _combo.set(syn, { key, card });
    return card;
  }

  // Relic enhancement -> real game modifier targets.
  // The data files use evocative targets (task.speed, despair.anchor);
  // this table grounds them in mechanics the engine actually reads.
  const RELIC_MOD_MAP = {
    efficient_action: [{ target: 'forage.yield', op: 'multiply', value: 1.25 }],
    never_fails: [{ target: 'hunt.success', op: 'add', value: 0.10 }],
    impossible_edge: [{ target: 'cook.kcal', op: 'multiply', value: 1.10 }],
    weatherproof: [{ target: 'travel.cost_mult', op: 'multiply', value: 0.9 }],
    second_skin: [{ target: 'rest.energy', op: 'multiply', value: 1.3 }],
    ghost_weave: [{ target: 'travel.encounter', op: 'multiply', value: 0.6 }],
    quiet_luck: [{ target: 'forage.yield', op: 'multiply', value: 1.1 }],
    // --- variability expansion: hidden/rare, affinity, and secret evolutions ---
    whisper_edge: [{ target: 'travel.encounter', op: 'multiply', value: 0.7 }],
    storm_cloth: [{ target: 'travel.cost_mult', op: 'multiply', value: 0.85 }],
    unseen_hand: [{ target: 'forage.yield', op: 'multiply', value: 1.15 }],
    careful_hands: [{ target: 'forage.yield', op: 'multiply', value: 1.2 }],
    blood_remembers: [{ target: 'hunt.success', op: 'add', value: 0.15 }],
    // RELIC HONESTY (hunter break-it 2026-10-10): butchers_friend's card
    // promises "Carcass utilization +15%" but the enhancement was missing
    // here — dead at runtime, the card lied. Utilization is waste reduction:
    // it now feeds hunt.meat_yield, which butcherYieldFrac applies at the
    // cleaning, capped at 0.95 of the species-honest gross.
    butchers_friend: [{ target: 'hunt.meat_yield', op: 'multiply', value: 1.15 }],
    quick_spark: [{ target: 'forage.yield', op: 'multiply', value: 1.15 }],
    trail_ghost: [{ target: 'travel.encounter', op: 'multiply', value: 0.6 }],
    steady_ground: [{ target: 'travel.cost_mult', op: 'multiply', value: 0.9 }],
    open_hearth: [{ target: 'trust.gain_mult', op: 'multiply', value: 1.25 }],
    unbreakable: [{ target: 'rest.energy', op: 'multiply', value: 1.2 }],
    her_handwriting: [{ target: 'trust.gain_mult', op: 'multiply', value: 1.5 }],
    last_message: [{ target: 'rest.energy', op: 'multiply', value: 1.5 }],
    inheritance: [{ target: 'trust.gain_mult', op: 'multiply', value: 1.5 }],
    old_ghost: [{ target: 'hunt.success', op: 'add', value: 0.2 }],
    // RELIC HONESTY (audit 2026-10-14): these ids were offerable but had no
    // line here, so their cards lied. Each is copied 1:1 from its effect in
    // relicEnhancements.json; every target below has a live modTarget reader.
    many_pockets: [{ target: 'carry.weight_mult', op: 'multiply', value: 1.15 }],
    warm_bones: [{ target: 'travel.cost_mult', op: 'multiply', value: 0.9 }],
    stay_put: [{ target: 'healing.amount', op: 'add', value: 4 }],
    rain_funnel: [{ target: 'water.rain_catch', op: 'add', value: 1 }],
    light_feet: [{ target: 'combat.dodge_chance', op: 'add', value: 0.05 }],
    smoke_keeper: [{ target: 'food.spoilage_days', op: 'add', value: 1 }],
    calm_stone: [{ target: 'drama.resolve_bonus', op: 'add', value: 4 }],
    true_measure: [{ target: 'craft.success', op: 'multiply', value: 1.15 }],
    patient_wire: [{ target: 'hunt.trap_catch', op: 'add', value: 0.08 }],
    glass_eye: [{ target: 'hunt.find_chance', op: 'add', value: 0.1 }],
    hot_stone: [{ target: 'cook.kcal', op: 'multiply', value: 1.1 }],
    field_guide: [{ target: 'forage.learn_threshold', op: 'multiply', value: 0.9 }],
    tasters_spoon: [{ target: 'food.poison_chance', op: 'multiply', value: 0.7 }],
    grey_cloak: [{ target: 'travel.encounter_chance', op: 'multiply', value: 0.75 }],
    winter_lining: [{ target: 'travel.cost_mult', op: 'multiply', value: 0.92 }],
    quiet_soles: [{ target: 'monster.hear_mult', op: 'multiply', value: 0.85 }],
    spare_plating: [{ target: 'armor.flat', op: 'add', value: 2 }],
    lucky_coin: [{ target: 'luck.global', op: 'multiply', value: 1.15 }],
    come_home: [{ target: 'health.max_add', op: 'add', value: 10 }],
    ledger_of_debts: [{ target: 'drama.resolve_bonus', op: 'add', value: 5 }],
    hearth_song: [{ target: 'rest.energy', op: 'multiply', value: 1.2 }],
    mothers_compass: [{ target: 'trust.gain_mult', op: 'multiply', value: 1.3 }],
    harvest_memory: [{ target: 'forage.gift_chance', op: 'add', value: 0.05 }],
    // forest_scent (2026-11-14): its card says monsters notice you less, but
    // its data pointed at monster.detect_chance (the PLAYER spotting
    // monsters). Retargeted in data to monster.hear_mult, the live "they
    // hear you" reader (game.js), the same lever quiet_soles uses.
    forest_scent: [{ target: 'monster.hear_mult', op: 'multiply', value: 0.92 }],
    // RETIRED from data (2026-11-14): blood_bonded, path_attuned and
    // veterans_edge had no reader anywhere and each changed abilities from
    // gear (Steve: "Gear changing abilities should be one of our least
    // frequent levers"). An old save that chose one keeps the id; it does
    // nothing, as before.
    // KEEPSAKE LANE EVOLUTIONS (evo_*, class keepsake_evolution): read by
    // keepsakes.js keepsakeEvolved (the L2 action twice a fight, free) —
    // a hook, not a modifier, like resolve and anchor below.
    // resolve (morale.break_immunity): once/day ignore starvation health damage — game.js
    // anchor (despair.anchor): hold at 1 HP once/30 days — game.js
  };

  // hasAbility: does this scholar hold the ability? Works for string IDs and objects,
  // system abilities and background abilities. Returns the entry (or level via .level).
  function hasAbility(scholar, id) {
    const all = ownedEntries(scholar);
    return all.find(entry => {
      const eid = ((entry && entry.id) || entry);
      if (eid === id) return true;
      // EVOLUTION LINEAGE (2026-10-11): an evolved ability counts as its root
      // for synergy legs, hooks, and level checks. The root is never lost.
      if (entry && entry.evolvedFrom === id) return true;
      return false;
    }) || null;
  }

  function abilityLevel(scholar, id) {
    const e = hasAbility(scholar, id);
    return e ? (e.level || 1) : 0;
  }

  // KNOWLEDGE MODIFIERS: skills from the knowledge taxonomy feed the same pipeline.
  // Knowledge isn't separate from powers — it AMPLIFIES them.
  // Takes codex.skills {skillId: {level}} and knowledge data, returns modifier objects.
  // Mechanical keys map to modifier targets (same language as abilities/relics).
  //
  // BREAK-IT abilities 2026-10-10 (sibling sweep): 19 of these 25 keys
  // emitted targets NOTHING reads (hunt.find vs the engine's hunt.find_chance,
  // food.spoil vs food.spoilage_days, ...). The skills' mechanicals were
  // doubly dead: allModifiers() had no callers AND the emissions missed.
  // Retargeted below to live engine targets where the mapping is
  // unambiguous.
  // KNOWLEDGE WIRING (2026-11-14): every mechanical key in knowledge.json
  // now maps to a target with a real reader (scripts/audit-knowledge.js and
  // scripts/godpath/test-knowledge-wired.js fail on any key, target or
  // unlock nothing reads). The eleven keys that used to be dropped are
  // mapped at the bottom of the table.
  const KNOWLEDGE_MOD_MAP = {
    // key in knowledge.json mechanical -> modifier target
    'fuel_save': (v) => [{ target: 'fire.fuel', op: 'multiply', value: 1 - v }],
    'fire_success': (v) => [{ target: 'fire.success', op: 'add', value: v }],
    'fire_heat': (v) => [{ target: 'fire.heat', op: 'add', value: v }],
    // BREAK-IT abilities 2026-10-09: was 'heal.amount' — a target nothing
    // reads (the engine's healing target is 'healing.amount'). Every
    // knowledge skill granting heal_bonus was silently doing nothing.
    'heal_bonus': (v) => [{ target: 'healing.amount', op: 'add', value: v }],
    // BREAK-IT abilities 2026-10-10: was 'hunt.find' — nothing reads it.
    // The engine's find target is 'hunt.find_chance' (encounters/game.js).
    'hunt_find': (v) => [{ target: 'hunt.find_chance', op: 'multiply', value: 1 + v }],
    // BREAK-IT abilities 2026-10-10: was 'hunt.success' — nothing reads it.
    // Tracking finds game: same live target as hunt_find.
    'hunt_success': (v) => [{ target: 'hunt.find_chance', op: 'multiply', value: 1 + v }],
    // BREAK-IT abilities 2026-10-10: was 'trap.success' — nothing reads it.
    // The engine's trap target is 'hunt.trap_catch' (base 0.4, cap 0.95).
    'trap_success': (v) => [{ target: 'hunt.trap_catch', op: 'add', value: v }],
    'combat_crit': (v) => [{ target: 'combat.crit', op: 'add', value: v }],
    // BREAK-IT abilities 2026-10-10: was 'combat.damage' — nothing reads it.
    // The engine's generic damage target is 'combat.strike_damage'.
    'combat_damage': (v) => [{ target: 'combat.strike_damage', op: 'multiply', value: 1 + v }],
    // BREAK-IT abilities 2026-10-10: was 'food.spoil' — nothing reads it.
    // More spoilage_days IS slower spoilage (engine: food.spoilage_days).
    // PRESERVE (agent/w10-preserve 2026-12-23): food.spoilage_days is days
    // ADDED at the spoil boundary on a base of 0, so a multiply there did
    // nothing alone and, beside preservation_instinct's +2, multiplied the
    // instinct's days (the knowledge counted through the ability). The key
    // now slows the food's own clock: food in the knower's keeping ages
    // 1/(1+v) of a day each day (food.js slowSpoilage), so its shelf life is
    // x(1+v), as authored (L2 0.5, L3 0.75; top-level: the value at a level).
    'spoil_slow': (v) => [{ target: 'food.spoil_slow', op: 'multiply', value: 1 + v }],
    'trust_gain': (v) => [{ target: 'trust.gain_mult', op: 'multiply', value: 1 + v }],
    'lie_detect': (v) => [{ target: 'social.lie_detect', op: 'add', value: v }],
    'conflict_resolve': (v) => [{ target: 'social.conflict_resolve', op: 'add', value: v }],
    'fear_resist': (v) => [{ target: 'psych.fear_resist', op: 'add', value: v }],
    'village_morale': (v) => [{ target: 'village.morale', op: 'add', value: v }],
    'storm_warning': (v) => [{ target: 'weather.warning', op: 'add', value: v }],
    'ambush_avoid': (v) => [{ target: 'combat.ambush_avoid', op: 'add', value: v }],
    'scout_find': (v) => [{ target: 'scout.find', op: 'add', value: v }],
    'scavenge_find': (v) => [{ target: 'scavenge.find', op: 'add', value: v }],
    'travel_lost': (v) => [{ target: 'travel.lost', op: 'add', value: v }],
    'party_damage': (v) => [{ target: 'party.damage', op: 'multiply', value: 1 + v }],
    'party_coord': (v) => [{ target: 'party.coord', op: 'add', value: v }],
    'disease_resist': (v) => [{ target: 'health.disease_resist', op: 'add', value: v }],
    'system_favor': (v) => [{ target: 'system.favor', op: 'add', value: v }],
    'shelter_warmth': (v) => [{ target: 'shelter.warmth', op: 'add', value: v }],
    // BREAK-IT abilities 2026-10-10: was 'forage.find' — nothing reads it.
    // The engine's forage target is 'forage.yield' (relic map precedent).
    'forage_find': (v) => [{ target: 'forage.yield', op: 'multiply', value: 1 + v }],
    // BREAK-IT abilities 2026-10-10: new keys for the fishing/foraging
    // skills (knowledge.json). The gill-net check reads fishing.yield /
    // fishing.rare_chance through mods().
    'fish_yield': (v) => [{ target: 'fishing.yield', op: 'multiply', value: 1 + v }],
    'fish_rare': (v) => [{ target: 'fishing.rare_chance', op: 'add', value: v }],
    'forage_yield': (v) => [{ target: 'forage.yield', op: 'multiply', value: 1 + v }],
    // KNOWLEDGE WIRING (2026-11-14): the eleven keys that were dropped.
    // Readers: food.js preyReaction (hunt.prey_calm), game.js strike roll
    // (combat.focus), craft (craft.tool_uses), _maybeResolveContendArc
    // (village.desertion_resist), villageEvent grief (village.grief_recover),
    // comfort (village.comfort_cheer), huntAnimal + encounters.js
    // (hunt.night_bonus), checkEncounter (monster.night_detect),
    // alienPlayers.js meddler moves (system.hide), checkTraps
    // (tool.decay_slow), trustTone (social.trust_read).
    'animal_calm': (v) => [{ target: 'hunt.prey_calm', op: 'add', value: v }],
    'combat_focus': (v) => [{ target: 'combat.focus', op: 'add', value: v }],
    'craft_quality': (v) => [{ target: 'craft.tool_uses', op: 'add', value: v }],
    'desertion_resist': (v) => [{ target: 'village.desertion_resist', op: 'add', value: v }],
    'grief_recover': (v) => [{ target: 'village.grief_recover', op: 'add', value: v }],
    'morale_boost': (v) => [{ target: 'village.comfort_cheer', op: 'add', value: v }],
    'night_hunt': (v) => [{ target: 'hunt.night_bonus', op: 'add', value: v }],
    'night_spot': (v) => [{ target: 'monster.night_detect', op: 'add', value: v }],
    'system_hide': (v) => [{ target: 'system.hide', op: 'add', value: v }],
    'tool_decay_slow': (v) => [{ target: 'tool.decay_slow', op: 'add', value: v }],
    'trust_read': (v) => [{ target: 'social.trust_read', op: 'add', value: v }],
  };
  // KNOWLEDGE_TOP_LEVEL (2026-11-14): keys whose authored numbers are the
  // value AT that level (fear_resist 0.5 at L2, 0.9 at L3), so only the
  // highest known level applies. The keys that were already live before
  // this pass keep the old cumulative rule (every level up to the current
  // one stacks) so their balance does not move; the keys below had no
  // reader at all until now, so the as-authored reading costs nothing.
  const KNOWLEDGE_TOP_LEVEL = {
    fuel_save: 1, combat_crit: 1, conflict_resolve: 1, fear_resist: 1, village_morale: 1,
    storm_warning: 1, ambush_avoid: 1, scout_find: 1, scavenge_find: 1, travel_lost: 1,
    party_damage: 1, party_coord: 1, disease_resist: 1, system_favor: 1, shelter_warmth: 1,
    animal_calm: 1, combat_focus: 1, craft_quality: 1, desertion_resist: 1, grief_recover: 1,
    morale_boost: 1, night_hunt: 1, night_spot: 1, system_hide: 1, tool_decay_slow: 1, trust_read: 1,
    spoil_slow: 1,
  };
  // Exposed for the audit / regression guard (read-only use).
  global.Scattering = global.Scattering || {};
  global.Scattering.knowledgeModMap = KNOWLEDGE_MOD_MAP;
  global.Scattering.knowledgeTopLevel = KNOWLEDGE_TOP_LEVEL;

  function collectKnowledgeModifiers(codexSkills, knowledgeData) {
    const out = [];
    if (!codexSkills || !knowledgeData) return out;
    for (const [skillId, entry] of Object.entries(codexSkills)) {
      const k = knowledgeData.find(x => x.id === skillId);
      if (!k || !k.mechanical) continue;
      const level = (entry && entry.level) || 1;
      // mechanical effects are keyed by level: {"1": {...}, "2": {...}}
      // apply all levels up to current (cumulative)
      const top = {}; // top-level keys: the highest known level wins
      for (let l = 1; l <= level; l++) {
        const mech = k.mechanical[String(l)];
        if (!mech) continue;
        for (const [key, val] of Object.entries(mech)) {
          if (key === 'unlock') continue; // unlocks are handled separately, not as modifiers
          if (KNOWLEDGE_TOP_LEVEL[key]) { top[key] = val; continue; }
          const mapper = KNOWLEDGE_MOD_MAP[key];
          if (mapper) {
            out.push(...mapper(val).map(m => Object.assign({ source: 'knowledge:' + skillId }, m)));
          }
        }
      }
      for (const [key, val] of Object.entries(top)) {
        const mapper = KNOWLEDGE_MOD_MAP[key];
        if (mapper) out.push(...mapper(val).map(m => Object.assign({ source: 'knowledge:' + skillId }, m)));
      }
    }
    return out;
  }

  // hasKnowledgeUnlock: does the scholar's knowledge unlock a specific action?
  function hasKnowledgeUnlock(codexSkills, knowledgeData, unlockId) {
    if (!codexSkills || !knowledgeData) return false;
    for (const [skillId, entry] of Object.entries(codexSkills)) {
      const k = knowledgeData.find(x => x.id === skillId);
      if (!k || !k.mechanical) continue;
      const level = (entry && entry.level) || 1;
      for (let l = 1; l <= level; l++) {
        const mech = k.mechanical[String(l)];
        if (mech && mech.unlock === unlockId) return true;
      }
    }
    return false;
  }

  // describeModifier: plain-English rendering of a modifier for ability cards
  // (Steve 2026-10-12: cards printed raw engine data — "travel.cost_mult
  // multiply 0.85" — which reads as dev jargon next to the flavor text).
  // Every known (target, op) pair gets a template; unknown pairs fall back
  // to a cleaned generic ("travel.cost_mult ×0.85") so the card never lies
  // and never speaks engine. Level scaling mirrors scaledValue().
  function describeModifier(m, level) {
    if (!m || !m.target) return null;
    var v = scaledValue(m, level || 1);
    if (m.op === 'add' && v === 0) return null; // nothing at this depth yet
    var T = MOD_NOUNS[m.target];
    if (!T) {
      // cleaned generic fallback — better than "multiply 0.85"
      var gv = (m.op === 'multiply') ? '×' + trimNum(v) : '+' + trimNum(v);
      return m.target + ' ' + gv;
    }
    if (T.custom) return T.custom(m.op, v);
    if (m.op === 'multiply') {
      if (v > 1) return '+' + pct(v - 1) + ' ' + T.more;
      if (v < 1) return pct(1 - v) + ' less ' + T.less;
      return null; // ×1: no effect, say nothing
    }
    // add
    if (T.chance) return '+' + pct(v) + ' ' + T.noun;
    return '+' + trimNum(v) + ' ' + T.noun;
  }
  function pct(x) { return Math.round(x * 100) + '%'; }
  function trimNum(x) {
    if (!isFinite(x)) return '?';
    return (Math.round(x * 100) / 100).toString();
  }
  // MOD_NOUNS: per-target plain nouns. `more`/`less` are the multiply
  // phrasings (v>1 good-news / v<1 reduction); `noun` is the add phrasing
  // with `chance:true` for probability-point adds (shown as %).
  var MOD_NOUNS = {
    'forage.yield':            { more: 'from foraging', less: 'from foraging' },
    'travel.cost_mult':        { more: 'travel cost', less: 'travel cost' },
    'travel.encounter_chance': { more: 'run-ins while traveling', less: 'run-ins while traveling' },
    'carry.weight_mult':       { more: 'pack weight', less: 'pack weight' },
    'combat.strike_damage':    { more: 'strike damage', less: 'strike damage' },
    'combat.first_strike_damage': { more: 'first-strike damage', less: 'first-strike damage' },
    'combat.heavy_damage':     { more: 'heavy damage', less: 'heavy damage' },
    'combat.dodge_chance':     { noun: 'dodge chance', chance: true },
    'combat.trade_window':     { noun: 'attack when trading blows' },
    'craft.success':           { more: 'crafting success', less: 'crafting success' },
    'drama.resolve_bonus':     { noun: 'resolve when settling village drama' },
    'healing.true_cure':       { custom: function () { return 'a treated sickness ends, not just eases'; } },
    'fire.heat':               { noun: 'fire heat (each point: fires burn ~25% stronger)' },
    'fire.success':            { noun: 'fire-starting success', chance: true },
    'food.bank_mult':          { custom: function (op, v) { return (op === 'multiply' ? trimNum(v) + 'x calorie bank' : '+' + trimNum(v) + ' calorie bank'); } },
    'food.eat_target_mult':    { custom: function (op, v) { return (op === 'multiply' ? trimNum(v) + 'x meal size' : '+' + trimNum(v) + ' meal size'); } },
    'food.poison_chance':      { more: 'food-poisoning risk', less: 'food-poisoning risk' },
    'food.spoilage_days':      { noun: 'days before food spoils' },
    'forage.gift_chance':      { more: 'forage gift chance', less: 'forage gift chance', noun: 'forage gift chance', chance: true },
    'healing.amount':          { more: 'healing', less: 'healing' },
    'health.max_add':          { noun: 'max health' },
    'hunt.find_chance':        { more: 'chance to find game', less: 'chance to find game' },
    'hunt.meat_yield':         { more: 'meat from carcasses', less: 'meat from carcasses' },
    'hunt.trap_catch':         { more: 'trap catches', less: 'trap catches' },
    'luck.global':             { more: 'luck', less: 'luck' },
    'monster.detect_chance':   { more: 'early warning of monsters', less: 'early warning of monsters', noun: 'early warning of monsters', chance: true },
    'animal.notice_mult':      { more: 'how fast animals notice you', less: 'how fast animals notice you' },
    'monster.hear_mult':       { custom: function (op, v) { return (op === 'multiply' && v > 1) ? 'monsters hear you ' + trimNum(v) + 'x as well' : (op === 'multiply' ? pct(1 - v) + ' less noticeable to monsters' : '+' + trimNum(v) + ' monster hearing'); } },
    'ruin.find_mult':          { more: 'ruin finds', less: 'ruin finds', noun: 'ruin finds', chance: true },
    'social.intimidate':       { noun: 'intimidation', chance: true },
    'social.lie_detect':       { noun: 'lie detection', chance: true },
    'stealth.move_silent':     { more: 'silent movement', less: 'silent movement', noun: 'silent movement', chance: true },
    'trust.gain_mult':         { more: 'trust gained', less: 'trust gained', noun: 'trust gained', chance: true },
    'water.rain_catch':        { more: 'rainwater caught', less: 'rainwater caught', noun: 'L rainwater caught' },
    'armor.flat':              { noun: 'armor' },
    // GOD-PATH (2026-10-14): keeper and dealer modifiers.
    'keepsake.story_bond':     { custom: function () { return 'what you live through sinks deeper into a worn keepsake'; } },
    'keepsake.bond_mult':      { custom: function (op, v) { return (op === 'multiply' ? trimNum(v) + 'x keepsake growth while worn' : '+' + trimNum(v) + ' keepsake bond'); } },
    'trade.price_mult':        { more: 'trader prices', less: 'trader prices' },
    'trade.tariff_mult':       { more: 'trade-route income', less: 'trade-route income' },
  };

  global.Scattering = global.Scattering || {};
  global.Scattering.modifiers = { resolve, applying, scaledValue, collectModifiers, checkCondition, collectKnowledgeModifiers, hasKnowledgeUnlock, describe: describeModifier, MOD_NOUNS: MOD_NOUNS,
    combinationCard, combinationPrice, combinationStrength, combinationScaled, combinationEats };
  global.Scattering.hasAbility = hasAbility;
  global.Scattering.abilityLevel = abilityLevel;
  global.Scattering.ownedAbilityEntries = ownedEntries;
})(typeof window !== 'undefined' ? window : globalThis);
