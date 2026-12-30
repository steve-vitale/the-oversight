// @ontology
// system: villager-build
// description: PARITY (Steve 2026-10-14: "Villagers and players should get the same XP, when in doubt we treat them the same way. You should get to swap on level up or keep existing. ... villagers need to act in smart ways, including towards getting good gear and builds. They want to win as well." / "Villagers can't just take the next ability, they need to seek knowledge about the abilities and go for a build that suits their technology."). THE build brain for the player's bots and every villager: buildScore scores an ability for whoever would hold it (what they hold, synergies, build-around paths, their technology = gear, tools, skills and job lean, their target build, what they know). Villagers keep ability KNOWLEDGE (0-3, the player's codex levels), seek it from people who hold or know abilities, keep a target build, choose on the same 1-of-3 level-up sheet the player gets (swap or keep, same rule), and gear up from their own things, gifts and the village armory with a daily greedy allocation.
// provides:
//   - buildScore(who, abilityId, opts) -> number; who = 'player' or a villager id (THE one scoring function)
//   - villagerRefusesSystem(vid | person) -> {refuses, score, parts}; who turns down the System's offers by who they are (tracks.json systemRefusal): no knack, no sheet, no magic grant
//   - villagerCalling(vid, opts) -> {path, count, lead, counts} | null; the god path a villager is growing into (their leading held path, else their job's)
//   - buildPathLean(who, abilityId) -> 0; the god-path redesign adds path/subclass lean HERE (single hook)
//   - buildTechnology(who) -> {melee, ranged, armor, tools, skillTracks, lean} — what their hands and kit can use
//   - abilityKnowledge(who, abilityId) -> 0-3 (held = 3; player = codex level; villager = v.npcKnow)
//   - npcLearnAbility(vid, abilityId, level, source) -> true if knowledge rose
//   - villagerTargetBuild(vid) -> up to 6 ability ids they are building toward (from what they know)
//   - buildDecide(who, offerIds, opts) -> {pick, replace} | {keep: true}; the swap-or-keep rule for both
//   - buildGodKit(who) -> Set of held ability ids an active godhood's recognition rests on (never the swap-out choice)
//   - villagerLevelUpOffers(vid, track, level) -> the player's sheet for them: 3 of the next 6 unheld kit abilities (godpath.js kitSheet, the same function)
//   - villagerResolveLevelUps(vid) -> resolves queued sheets: pick by buildScore, swap or keep; defers to seek knowledge when they know too little
//   - villagerWantsKnowledge(vid) -> 'sheet' | 'build' | null
//   - villagerSeekKnowledge(vid) -> {teacher, abilityId, level} | null (the agency action)
//   - npcLearnFromTalk(learnerVid, teacherId) -> abilityId | null (a held conversation teaches)
//   - npcWitnessAbility(abilityId, witnessIds, userId) -> count of witnesses who learned
//   - villagerNeedTrack(vid) -> the track whose level-up would bring their next target ability
//   - villagerGearFit(vid, itemId) -> multiplier for how well an item fits their build
//   - villagerGearDay() -> greedy daily gear allocation (own stash, gifts of spares, armory)
//   - vesselStashFetch() -> {item, slot} | null; the vessel's own-stash weapon fetch, once a day at haven
//   - vesselArmorFetch() -> {item, slot} | null; the vessel's own-stash armor fetch, once a day at haven (mirror of the weapon fetch)
//   - villagerWeaponCraftDay() -> number crafted; a weaponless villager who personally knows a weapon recipe and can reach the materials (own pack / camp pile at home) crafts up the spear/bow recipe ladder and equips the result (own knowledge, own hands only)
//   - villagerAmmoCraftDay() -> number of batches crafted; a bow/crossbow-carrier at home short of matching ammo crafts one batch from own carried materials / camp pile at home, using the existing arrow/bolt recipes (own hands only)
//   - havenAmmoShareDay() -> [{from, to, mat, n, how}]; people with the craft make arrows and bolts, and people back from the creek or the forage ground bring sling stones, for whoever at home is nearly out
//   - villagerBuildDay() -> the daily tick: gear, pending sheets
//   - pickVillagerKnack(vid, choices) -> knack id chosen by buildScore
//   - mantleBecome(oldId, newId) -> the new bearer keeps THEIR OWN tracks, XP, abilities, skills, knowledge, godhood and gear; the predecessor's do not pass (Steve 2026-10-14: "No I don't think you should take your XP or the abilities. You become that villager.")
// rules:
//   - one_brain: the player's bot picks (capable policy) and every villager use buildScore/buildDecide (code: buildScore, buildDecide)
//   - path_lean_hook: god-path/subclass lean is added ONLY in buildPathLean (code: buildPathLean)
//   - knowledge_gates_planning: an ability nobody told them about scores 0; the sheet shows its offers (L2), held = L3 (code: abilityKnowledge, buildScore)
//   - seek_not_drift: a villager whose build knowledge is too thin defers a sheet (max 3 days) and seeks knowledge instead (code: villagerResolveLevelUps, villagerSeekKnowledge)
//   - swap_or_keep_same_rule: full slots -> the best offer replaces the weakest held only if it beats it by more than 1, else keep (code: buildDecide)
//   - god_keeps_kit: a god's kit (its path's pool, payoffs, class pieces and the legs of its held path synergies) is never the swap-out choice, like the reactor; offers from the god's own path score as before (code: buildGodKit, buildDecide)
//   - you_become_that_villager: on the mantle, scholar.abilities/tracks/levelUpQueue/deedDay/godhood/inventory/equipped/languages are REPLACED by the successor's own villager records (npcAbilities, npcXp + pending sheets, npcDeedDay, npcGodhood, person.items/equipped/stashed, person.languages + occupation polyglot); integration, slots, Codex knowledge, ledger, trust and village state stay with the office (code: mantleBecome, ledger.js playerDeath)
//   - gear_greedy_no_hoard: equipped gear is never taken; spares go to whoever gains most; armory weapons go to the biggest gain first, one per villager per day, the old weapon goes back (code: villagerGearDay)
// consumes:
//   - Game.data.abilities, Game.data.synergies, Game.data.tracks, Game.data.items
//   - state.village.npcAbilities, npcSkills, npcXp, npcKnow, npcBuild, rosterChars (person.items/equipped/stashed)
//   - state.scholar.abilities, state.codex.abilities, stashState().weapons
//   - Scattering.equipment (autoEquip, weaponBonusOf, armorOf, slotForItem, isRangedWeapon)
(function () {
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;

  let _warned = {};
  function warn(msg, e) {
    // Reported, never swallowed (AGENTS.md rule 6); once per message.
    const k = String(msg);
    if (_warned[k]) return;
    _warned[k] = true;
    console.warn('[villager-build] ' + msg + (e ? ': ' + (e && e.message || e) : ''));
  }
  const EQ = () => (globalThis.Scattering || {}).equipment || null;

  // Ability features, computed once per data set (cheap: every villager scores daily).
  let _feat = null, _featSrc = null;
  const RANGED_RE = /\branged\b|throw|hurl|dive-bomb|point at the sky/i;
  function features(G) {
    const abil = (G.data && G.data.abilities) || [];
    if (_feat && _featSrc === abil) return _feat;
    _feat = {}; _featSrc = abil;
    const T = (G.trackData ? G.trackData() : (G.data.tracks || {})) || {};
    const trackOf = {};
    for (const t of (T.tracks || [])) for (const id of ((T.kits || {})[t] || [])) trackOf[id] = t;
    const partners = {};
    for (const syn of ((G.data && G.data.synergies) || [])) {
      const legs = ((syn && syn.requires) || []).map(l => String(l).split(':').pop());
      for (const l of legs) (partners[l] = partners[l] || []).push(legs.filter(x => x !== l));
    }
    for (const a of abil) {
      if (!a || !a.id) continue;
      const mods = (a.modifiers || []).map(m => String(m.target || ''));
      const ctx = (a.actions || []).map(x => x.context || 'explore');
      const text = (a.description || '') + ' ' + (a.flavor || '');
      _feat[a.id] = {
        track: trackOf[a.id] || null,
        lane: a.lane || 'magic',
        price: Number((a.metabolic || {}).daily) || 0,
        // build-around assembly only (buildarounds.js payoffs): the general
        // god-path lean is buildPathLean. Every magic ability carries a path
        // since the god-path redesign; counting them all here would double it.
        paths: (a.unlock && a.unlock.buildaround) ? [a.path, a.alsoPath].filter(Boolean) : [],
        partners: partners[a.id] || [],
        role: a.role, slotRole: a.slotRole,
        combat: ctx.includes('combat') || mods.some(m => /^(combat|armor|health)\./.test(m)),
        combatAction: (a.actions || []).some(x => x.context === 'combat' && !x.automatic),
        ranged: RANGED_RE.test(text),
        field: mods.some(m => /^(forage|hunt|monster|stealth|water|travel|carry|ruin|luck)\./.test(m)) || ctx.includes('field') || ctx.includes('explore'),
        social: mods.some(m => /^(trust|social)\./.test(m)) || ctx.includes('social'),
        craft: mods.some(m => /^(food|fire|healing)\./.test(m)) || ctx.includes('camp'),
        // CAN A VILLAGER USE IT? (they want to win: a villager should not
        // build toward magic only the scholar's hands can work.)
        //   'cast'    — a villager engine presses it: the grid cascade /
        //               field hooks name it (NPC_WIRED), or it carries a
        //               combat verb godpath.js villagerCast scores;
        //   'passive' — its modifiers are ones the villager fight engines
        //               read (strike, dodge, armor);
        //   null      — nothing a villager does ever reads it.
        npcUse: (NPC_WIRED.indexOf(a.id) !== -1 ||
            (a.actions || []).some(x => x && x.context === 'combat' && x.do && npcVerbKnown(x.do)))
          ? 'cast'
          : (mods.some(m => NPC_PASSIVE_TARGETS.indexOf(m) !== -1) ? 'passive' : null),
      };
    }
    return _feat;
  }
  const isPlayerWho = (G, who) => who === 'player' || (G.villagerId && who === G.villagerId);
  // Ability ids a villager code path names directly: npcHasAbility(vid,
  // '<id>') anywhere in src/js, godpath.js's off-screen field kit
  // (FIELD_IDS / FIELD_KIT) and death refusals (has('<id>')), and the
  // garden casts (gardenCultivation.js). scripts/godpath/
  // test-villager-build-usable.js greps the source for all of these and
  // fails when this list falls behind it.
  const NPC_WIRED = [
    'ambush', 'back_from_the_brink', 'brawler_instinct', 'come_get_some', 'cornucopia',
    'dead_aim', 'fear_aura', 'field_dressing', 'field_medicine', 'fusion_reactor',
    'game_sense', 'haymaker', 'herbal_remedy', 'hoarders_interest', 'hogtie',
    'intimidating_presence', 'iron_stomach', 'misdirection', 'patient_aim', 'peacemaker',
    'phoenix_clause', 'pocket_sand', 'prophecy', 'purify', 'rage', 'scream_cheese',
    'shoulder_check', 'tracker', 'trade_of_blows', 'triage', 'tripwire', 'unbreakable', 'war_cry',
    // godpath.js FIELD_IDS
    'raise_earth', 'gravity_well', 'landslide', 'pack_hunt', 'mending_hands', 'blink', 'switcheroo',
    'foresight', 'live_broadcast', 'the_crowd_moves', 'stoke', 'coin_guard', 'bribe', 'aegis_link',
    'ember_heart', 'rally_aura', 'lifeline', 'last_rites', 'sweetener',
    // godpath.js FIELD_KIT + death refusals
    'static_toss', 'cheese_wheel', 'bird_strike', 'turncoat', 'retribution', 'second_wind', 'molt',
    // godpath.js villagerFeedCamp (after the evening meal)
    'long_table',
    // gardenCultivation.js
    'green_thumb', 'green_whisper',
    // godpath.js villagerLeech (Leech Stance) and villagerDive (the fish duty)
    'leech', 'water_breathing',
    // godpath.js KIT_TB and fieldFights.js (Freeze Tag); buildarounds.js, held
    // by either (Trophy Room, Nowhere Man)
    'freeze_tag', 'trophy_room', 'nowhere_man',
    // buildarounds.js payoffs that fire in a villager's hands too, and
    // fieldFights.js (Echo Location, away at night)
    'battlefield_grace', 'blood_frenzy', 'feast_engine', 'echo_location',
    // buildarounds.js socialMult: a villager plays to the people at Haven who know them (Steve 2026-12-28)
    'crowd_favorite',
    // party.js eyesBehind, on the road with the bearer; fieldFights.js, away
    'eyes_in_back',
    // game.js dowserHome: water felt on the way, told when they are home
    'dowsing',
    // conversation.js tongueBridge, tonguesDay
    'translator',
  ];
  // THE EMPTY ONES: magic a villager can hold and nothing they do ever reads.
  // It is still offered and still counts toward a class or a synergy, but it
  // eats nothing in their hands (villager-magic.js magicPrice): food is paid
  // for what a gift does. Every magic gift must be wired, read or listed here,
  // and never two of them (test-villager-build-usable.js), so a gift leaves
  // this list, and starts to cost, in the change that makes it work.
  const NPC_EMPTY = [
    'beard_moss', 'blood_magic', 'cannibal_frenzy', 'cartographers_eye', 'cornered_rat',
    'haggle', 'harvest_table', 'hive_mind', 'hoarder', 'keepers_oath',
    'loud_chewer', 'night_eyes', 'pact', 'taste_vision', 'time_skip',
  ];
  // Modifier targets the villager fight engines sum over a villager's
  // abilities (godpath.js field kit: strike, dodge, armor).
  // The calling term in buildScore (villagers): what an ability on their
  // path is worth, and what one that would level a rival path costs.
  const CALLING_BONUS = 3, CALLING_RIVAL = 2;
  const NPC_PASSIVE_TARGETS = ['combat.strike_damage', 'combat.dodge_chance', 'armor.flat',
    // villager-magic.js: food work and water
    'forage.yield', 'forage.gift_chance', 'hunt.find_chance', 'hunt.success', 'fishing.yield', 'luck.global', 'water.rain_catch', 'water.purify',
    // the body and healing
    'body.sun_kcal', 'body.cold_need', 'food.bank_mult', 'food.eat_target_mult', 'healing.amount',
    // the road
    'travel.cost_mult', 'carry.weight_mult',
    // the hearth
    'fire.heat',
    // keepsakes.js: what they wear and grieve over
    'keepsake.bond_mult',
    // godpath.js fieldBegin: what they see coming, and what does not see them
    'monster.detect_chance', 'animal.notice_mult',
    // villagerMaxHealth
    'health.max_add',
  ];
  function npcVerbKnown(verb) {
    try { const GP = (globalThis.Scattering || {}).Godpath; return !!(GP && GP.VERBS && GP.VERBS[verb]); }
    catch (e) { warn('npcVerbKnown', e); return false; }
  }

  const methods = {

    // ---------- who holds what ----------
    _buildHeld(who) {
      const v = (this.personBooks ? this.personBooks(who) : this.state.village) || {};
      if (isPlayerWho(this, who)) return ((this.state.scholar || {}).abilities || []).map(e => (e && (e.evolvedFrom || e.id)) || e).filter(Boolean);
      return ((v.npcAbilities || {})[who] || []).slice();
    },
    _buildOwned(who) {
      if (isPlayerWho(this, who)) return this.ownedAbilityIds ? this.ownedAbilityIds() : this._buildHeld(who);
      return this.npcOwnedIds ? this.npcOwnedIds(who) : this._buildHeld(who);
    },
    // buildGodKit(who): THE GOD KEEPS ITS KIT (broken-build search #4,
    // 2026-12-17; Steve: "They should pretty much be end game, and not
    // looking to renounce their godhood."). For each active godhood: the
    // abilities its recognition rests on, read from its own ascension gate
    // (godhood.js poolProgress / godhoodCloseness): the path's ability pool,
    // its payoffs, the class pieces of the path's subclasses (payoff,
    // enablers, tie), and both legs of every path synergy they hold. Only
    // the held ones are returned. The build brain never offers these up.
    buildGodKit(who) {
      const out = new Set();
      try {
        const S = globalThis.Scattering || {};
        const GH = S.Godhood;
        if (!GH || !GH.byId) return out;
        const v = (this.personBooks ? this.personBooks(who) : this.state.village) || {};
        const me = isPlayerWho(this, who);
        const rec = me ? (this.state.scholar || {}).godhood : (v.npcGodhood || {})[who];
        const active = (rec && rec.active) || [];
        if (!active.length) return out;
        const held = new Set(this._buildHeld(who));
        const syns = new Set(me ? ((this.state.scholar || {}).activeSynergies || []) : ((v.npcSynergies || {})[who] || []));
        const synDefs = (this.data && this.data.synergies) || [];
        const kit = new Set();
        for (const gid of active) {
          const gh = GH.byId(gid);
          if (!gh) continue;
          const req = gh.requires || {};
          for (const id of (req.abilityPool || req.abilities || [])) kit.add(id);
          for (const id of (req.coreAbilities || [])) kit.add(id);
          const subs = ((((S.GODPATHS || {}).paths || {})[req.path || gh.path] || {}).subclasses) || {};
          for (const k of Object.keys(subs)) {
            const sc = subs[k] || {};
            if (sc.payoff) kit.add(sc.payoff);
            for (const id of (sc.enablers || [])) kit.add(id);
            if (sc.tie) kit.add(sc.tie);
          }
          for (const sid of (req.synergies || [])) {
            if (!syns.has(sid)) continue;
            const sd = synDefs.find(x => x && x.id === sid);
            for (const id of ((sd && sd.requires) || [])) kit.add(id);
          }
        }
        for (const id of held) if (kit.has(id)) out.add(id);
      } catch (e) { warn('buildGodKit', e); }
      return out;
    },
    _buildSlots(who) {
      if (isPlayerWho(this, who)) { try { return this.abilitySlots(); } catch (e) { warn('abilitySlots', e); return 6; } }
      const T = this.trackData ? this.trackData() : {};
      return T.maxAbilities || 6;
    },

    // buildTechnology(who): their "technology" (Steve: "a build that suits
    // their technology") = the gear they wear and carry, their tools, the
    // know-how they have (skills, by track) and the job they came from.
    buildTechnology(who) {
      const out = { melee: 0, ranged: 0, armor: 0, tools: 0, skillTracks: {}, lean: {} };
      try {
        const eq = EQ();
        const defs = this.data.items || [];
        const player = isPlayerWho(this, who);
        const s = this.state.scholar || {};
        const person = player ? { equipped: s.equipped || {}, items: (s.inventory || []) } : (this.getPerson ? this.getPerson(who) : null);
        if (person && eq) {
          out.melee = eq.weaponBonusOf(person, defs, 'melee') || 0;
          out.ranged = eq.weaponBonusOf(person, defs, 'ranged') || 0;
          // a bow in the pack is still their technology (they can wield it)
          for (const it of (person.items || [])) {
            const d = defs.find(x => x.id === ((it && (it.itemId || it.id)) || it));
            if (!d) continue;
            if (d.weapon && eq.isRangedWeapon(d)) out.ranged = Math.max(out.ranged, d.weapon.bonus || 1);
            if (d.tool) out.tools++;
          }
          out.armor = eq.armorOf(person, defs) || 0;
        }
        // know-how by track: a skill-lane ability they own counts for the
        // track whose skills list teaches it.
        const T = this.trackData ? this.trackData() : {};
        const owned = new Set(this._buildOwned(who));
        for (const t of (T.tracks || [])) {
          const n = ((T.skills || {})[t] || []).filter(id => owned.has(id)).length;
          if (n) out.skillTracks[t] = n;
        }
        let occ = null;
        try { const p = this.getPerson(player ? this.villagerId : who); occ = p && p.occupationId; } catch (e) { warn('tech person', e); }
        out.lean = this.occupationLean ? this.occupationLean(occ) : {};
      } catch (e) { warn('buildTechnology', e); }
      return out;
    },

    // abilityKnowledge(who, id): 0 never heard, 1 heard of, 2 seen what it
    // does, 3 understood (what it combines with). Held = 3. The player's is
    // the codex; a villager's is v.npcKnow.
    abilityKnowledge(who, id) {
      if (this._buildHeld(who).indexOf(id) >= 0) return 3;
      if (isPlayerWho(this, who)) return this.codexAbilityLevel ? this.codexAbilityLevel(id) : 0;
      return (((((this.personBooks ? this.personBooks(who) : this.state.village) || {}).npcKnow) || {})[who] || {})[id] || 0;
    },
    npcLearnAbility(vid, id, level, source) {
      try {
        if (!vid || isPlayerWho(this, vid)) return false;
        const f = features(this)[id];
        if (!f || f.lane === 'skill') return false;
        const v = (this.personBooks ? this.personBooks(vid) : this.state.village); v.npcKnow = v.npcKnow || {};
        const k = v.npcKnow[vid] = v.npcKnow[vid] || {};
        if ((k[id] || 0) >= level) return false;
        k[id] = level;
        const b = (v.npcBuild || {})[vid];
        if (b) b.dirty = true; // the target build is re-planned on new knowledge
        return true;
      } catch (e) { warn('npcLearnAbility', e); return false; }
    },

    // buildPathLean(who, id): GOD-PATH HOOK. The path/subclass lean (which
    // god a build serves) lives HERE, and only here — every caller of
    // buildScore picks it up. godpath.js pathLean. Knowledge: buildScore has
    // already refused an ability they don't know (or that the sheet doesn't
    // show) before it reaches this hook, and the lean counts only what they
    // HOLD. Symmetric for the swap test: a held ability is scored as if it
    // were not held, so keeping and taking compare on the same footing.
    buildPathLean(who, id) {
      try {
        if (typeof this.pathLean !== 'function') return 0;
        const held = this._buildHeld(who).filter(h => h !== id);
        return this.pathLean(isPlayerWho(this, who) ? 'player' : who, id, { held }) || 0;
      } catch (e) { warn('buildPathLean', e); return 0; }
    },

    // villagerCalling(vid, opts): the god path this villager is growing
    // into, read from their own magic and their own past. A strictly
    // leading held path is the calling; with none (nothing held, or a tie)
    // their old job's path speaks (godpath.js holderJobPaths) — a tied path
    // first, else the job's first path. opts.without / opts.skip: ids scored
    // as if not held (the swap test). Returns {path, count, lead, counts}
    // or null. Pure read.
    villagerCalling(vid, opts) {
      opts = opts || {};
      try {
        const counts = {};
        for (const h of this._buildHeld(vid)) {
          if (h === opts.without || h === opts.skip) continue;
          const d = this.abilityDef ? this.abilityDef(h) : null;
          if (!d || d.lane !== 'magic' || !d.path) continue;
          counts[d.path] = (counts[d.path] || 0) + 1;
        }
        let top = 0;
        for (const p of Object.keys(counts)) if (counts[p] > top) top = counts[p];
        const leaders = Object.keys(counts).filter(p => counts[p] === top).sort();
        if (leaders.length === 1) return { path: leaders[0], count: top, lead: true, counts };
        let jobs = [];
        const GP = (globalThis.Scattering || {}).Godpath;
        if (GP && typeof GP.holderJobPaths === 'function') jobs = GP.holderJobPaths(vid) || [];
        for (const p of jobs) if (leaders.indexOf(p) >= 0) return { path: p, count: top, lead: false, counts };
        if (!leaders.length && jobs.length) return { path: jobs[0], count: 0, lead: false, counts };
        return null;
      } catch (e) { warn('villagerCalling', e); return null; }
    },

    // buildScore(who, id, opts): THE build brain. Same function for the
    // player's bots and every villager. opts: {without: heldId} scores as if
    // that held ability were gone (the swap test), {noTarget: true} skips the
    // target-build term (used to plan the target), {know: n} overrides
    // knowledge, {onSheet: true} = the System's sheet shows it (knowledge >= 2).
    buildScore(who, id, opts) {
      opts = opts || {};
      try {
        const F = features(this);
        const f = F[id];
        if (!f) return 0;
        let know = opts.know != null ? opts.know : this.abilityKnowledge(who, id);
        if (opts.onSheet) know = Math.max(know, 2);
        if (know <= 0) return 0; // you can't plan around what nobody told you about
        const owned = this._buildOwned(who).filter(h => h !== opts.without && h !== id);
        const ownedSet = new Set(owned);
        // The card's daily food price, read like the rest of the card: 1 off
        // for each 1000 kcal a day (extra_stomach's 2200 is a second mouth).
        // A gift that does nothing in a villager's hands eats nothing there.
        let sc = 1 - (!isPlayerWho(this, who) && this.villagerGiftEmpty(id) ? 0 : (f.price || 0)) / 1000;
        if (f.role === 'payoff') sc += 1; else if (f.role === 'enabler') sc += 0.5;
        if (f.combatAction) sc += 1; // "It should be a fight." Fights decide runs
        // same track: a build that keeps to its lane
        let sameTrack = 0;
        for (const h of owned) if (F[h] && F[h].track && F[h].track === f.track) sameTrack++;
        sc += Math.min(2, 0.5 * sameTrack);
        // CAN I USE IT? A villager's engines either press this ability, read
        // its numbers, or never touch it. The scholar can work anything.
        // (Failing-control seam: buildDisableUsable scores as before this term.)
        if (this.buildDisableUsable) opts = Object.assign({}, opts, { ignoreUsable: true });
        const npcWho = !isPlayerWho(this, who);
        const usable = npcWho ? this.villagerAbilityUsable(id) : 'cast';
        // build-around paths (buildarounds.js: weak alone, run-defining with 2+)
        // — for a villager only when BOTH legs are things a villager can
        // use: most build-around payoffs fire only in the scholar's hands,
        // and a villager should not chase a payoff that will never pay them.
        for (const h of owned) {
          const hp = (F[h] && F[h].paths) || [];
          if (npcWho && !opts.ignoreUsable && !(usable && F[h] && F[h].npcUse)) continue;
          for (const p of f.paths) if (hp.indexOf(p) >= 0) sc += 1.5;
        }
        // synergies.json: a leg toward something they hold part of; completing
        // one is the big prize. Understanding (L3) sees the full value.
        let syn = 0;
        for (const others of f.partners) {
          const have = others.filter(o => ownedSet.has(o)).length;
          if (others.length && have === others.length) syn += 6; else syn += 2 * have;
        }
        sc += syn * (know >= 3 ? 1 : 0.5);
        // technology: what their gear, tools, know-how and past make usable
        const tech = opts.tech || this.buildTechnology(who);
        if (f.ranged && tech.ranged > 0) sc += 2;
        if (f.combat && (f.slotRole === 'nuke' || f.slotRole === 'opener' || f.slotRole === 'control') && tech.melee > 0) sc += 1;
        if (f.combat && f.slotRole === 'sustain' && tech.armor >= 10) sc += 1;
        if (f.field && tech.tools > 0) sc += 0.5 * Math.min(2, tech.tools);
        if (f.track && tech.skillTracks[f.track]) sc += Math.min(1.5, 0.5 * tech.skillTracks[f.track]);
        const first = ((this.trackData ? this.trackData() : {}).thresholds || [15])[0] || 15;
        if (f.track && tech.lean[f.track]) sc += 1.5 * Math.min(1, tech.lean[f.track] / first);
        // the target build: what they've decided to become
        if (!opts.noTarget && !isPlayerWho(this, who)) {
          const tgt = this.villagerTargetBuild(who);
          if (tgt.indexOf(id) >= 0) sc += 3;
        }
        sc += this.buildPathLean(who, id) || 0;
        // THE CALLING (2026-11-14, the named-class regression): a villager
        // builds toward ONE god path — the one their magic already leads on,
        // or before that their old job's. An ability on it is worth more; one
        // that would pull a second path level with it (the System names a
        // class only on a strict lead) is worth less. A leg of the class
        // (fewer than the naming count held on the calling) is never demoted
        // for being something no villager engine presses: the name is what
        // it buys. Villagers only; the bearer's bots score as before.
        // (Failing-control seam: buildDisableCalling.)
        let classLeg = false;
        if (npcWho && !this.buildDisableCalling && f.lane !== 'skill') {
          const def = this.abilityDef ? this.abilityDef(id) : null;
          const gpath = (def && def.lane === 'magic' && def.path) || null;
          const call = gpath ? this.villagerCalling(who, { without: opts.without, skip: id }) : null;
          if (call && gpath === call.path) {
            const need = (((((this.godpathData && this.godpathData()) || {}).rules || {}).recognize || {}).minAbilities) || 3;
            sc += CALLING_BONUS;
            classLeg = call.count < need;
          } else if (call && call.lead && call.count >= 2 && ((call.counts[gpath] || 0) + 1) >= call.count) {
            sc -= CALLING_RIVAL;
          }
        }
        const kf = know >= 3 ? 1.25 : know >= 2 ? 1 : 0.5; // understanding (L3) is worth planning around
        // Nothing a villager does reads it: worth less to them (it still
        // names a class and may complete a synergy, so never zero). Usable
        // abilities keep their score exactly — the term only demotes what a
        // villager cannot use, so the path a villager is building along
        // still decides among the things they can.
        const uf = (npcWho && !opts.ignoreUsable && !usable && !classLeg) ? 0.6 : 1;
        return +(Math.max(0.05, sc) * kf * uf).toFixed(3);
      } catch (e) { warn('buildScore', e); return 0; }
    },
    // villagerRefusesSystem(vid) -> {refuses, score, parts}: WHO REFUSES THE
    // SYSTEM (tracks.json systemRefusal; w10 agent decision 2026-12-17). A
    // player can turn down every System offer and stay physical; so can a
    // villager, by who they are: curiosity, temperament, how much their old
    // work leaned on systems, what they secretly fear. Never a roll. The
    // bearer is not asked (their choices are their own).
    // (Failing-control seam: systemRefusalOff.)
    villagerRefusesSystem(vid) {
      const no = { refuses: false, score: 0, parts: {} };
      try {
        if (this.systemRefusalOff || !vid || vid === 'player' || vid === this.villagerId) return no;
        const given = typeof vid === 'object' ? vid : null; // a person record (a roster not yet in play)
        const R = ((this.trackData ? this.trackData() : null) || (this.data && this.data.tracks) || {}).systemRefusal;
        if (!R) return no;
        // a foreign person is asked the same, from who they are on their own roster
        const fp = !given && this.isForeign && this.isForeign(vid) ? this.foreignPerson(vid).p : null;
        const p = given || fp || (this.getPerson && this.getPerson(vid)) || (((this.state.village || {}).rosterChars || {})[vid]) || null;
        if (!p) return no;
        const pers = p.personality || (p.temperament ? { temperament: p.temperament } : {});
        let occSys = (p.abilityWeights || {}).system;
        if (occSys == null) {
          const occ = ((this.data.characterGen || {}).occupations || []).find(o => o.id === p.occupationId);
          occSys = occ && occ.abilityWeights ? occ.abilityWeights.system : null;
        }
        const parts = {
          curiosity: (R.curiosity || {})[pers.curiosity] || 0,
          temperament: (R.temperament || {})[pers.temperament] || 0,
          occupation: occSys == null ? 0 : ((R.occupationSystem || {})[String(occSys)] || 0),
          fear: (R.secretFear || {})[p.secretFear] || 0,
        };
        const score = parts.curiosity + parts.temperament + parts.occupation + parts.fear;
        return { refuses: score >= (R.refuseAt == null ? 3 : R.refuseAt), score, parts };
      } catch (e) { warn('villagerRefusesSystem', e); return no; }
    },

    // villagerAbilityUsable(id) -> 'cast' | 'passive' | null: can a
    // villager's own engines use this ability? (see features().npcUse)
    villagerAbilityUsable(id) {
      try { const f = features(this)[id]; return f ? (f.npcUse || null) : null; }
      catch (e) { warn('villagerAbilityUsable', e); return null; }
    },
    // villagerGiftEmpty(id): magic no villager gets anything from yet.
    villagerGiftEmpty(id) { return NPC_EMPTY.indexOf(id) !== -1; },

    // villagerTargetBuild(vid): up to 6 magic abilities they're building
    // toward, chosen from what they KNOW (L2+) and hold. Re-planned at most
    // once a day, or when knowledge changes.
    villagerTargetBuild(vid) {
      try {
        const v = (this.personBooks ? this.personBooks(vid) : this.state.village); v.npcBuild = v.npcBuild || {};
        const day = (this.state.scholar || {}).day || 0;
        const b = v.npcBuild[vid];
        if (b && b.day === day && !b.dirty) return b.target;
        const held = this._buildHeld(vid);
        const know = (v.npcKnow || {})[vid] || {};
        const F = features(this);
        const cands = new Set(held);
        for (const id of Object.keys(know)) if (know[id] >= 2 && F[id] && F[id].lane !== 'skill') cands.add(id);
        cands.delete('fusion_reactor');
        const tech = this.buildTechnology(vid);
        const scored = Array.from(cands).map(id => ({ id, sc: this.buildScore(vid, id, { noTarget: true, tech }) }));
        scored.sort((a, c) => c.sc - a.sc || (a.id < c.id ? -1 : 1));
        const target = scored.slice(0, 6).map(x => x.id);
        v.npcBuild[vid] = { day, target, dirty: false };
        return target;
      } catch (e) { warn('villagerTargetBuild', e); return []; }
    },

    // villagerNeedTrack(vid): the track whose next level-up would bring the
    // best target ability they don't hold yet (the deeds their build needs).
    villagerNeedTrack(vid) {
      try {
        const held = this._buildHeld(vid);
        const F = features(this);
        for (const id of this.villagerTargetBuild(vid)) if (held.indexOf(id) < 0 && F[id] && F[id].track) return F[id].track;
        return null;
      } catch (e) { warn('villagerNeedTrack', e); return null; }
    },

    // buildDecide(who, offerIds, opts): the swap-or-keep rule, the same for
    // the player's bots and villagers. Free slot: take the best. Full: the
    // best replaces the weakest held only if it beats it by more than 1;
    // otherwise keep what you have.
    buildDecide(who, offerIds, opts) {
      opts = Object.assign({ onSheet: true }, opts || {});
      const tech = this.buildTechnology(who);
      let best = null;
      for (const id of offerIds) {
        const sc = this.buildScore(who, id, Object.assign({}, opts, { tech }));
        if (!best || sc > best.sc) best = { id, sc };
      }
      if (!best) return { keep: true };
      const held = this._buildHeld(who);
      if (held.length < this._buildSlots(who)) return { pick: best.id, score: best.sc };
      let worst = null;
      const godKit = this.buildGodKit(who); // a god's kit is not the swap-out choice
      for (const h of held) {
        if (h === 'fusion_reactor' || godKit.has(h)) continue;
        const sc = this.buildScore(who, h, { without: h, tech });
        if (!worst || sc < worst.sc) worst = { id: h, sc };
      }
      if (worst && best.sc > worst.sc + 1) return { pick: best.id, replace: worst.id, score: best.sc, worstScore: worst.sc };
      return { keep: true, score: best.sc, worstScore: worst ? worst.sc : null };
    },

    // villagerLevelUpOffers(vid, track): the player's sheet, for a villager:
    // the next 3 unheld magic abilities of the track's kit.
    villagerLevelUpOffers(vid, track, level) {
      const T = this.trackData();
      const held = new Set(this._buildOwned(vid));
      const F = features(this);
      const cands = [];
      for (const id of ((T.kits || {})[track] || [])) {
        if (held.has(id)) continue;
        if (id === 'fusion_reactor' && this.state.fusionReactorHolder) continue;
        if (!F[id] || F[id].lane === 'skill') continue;
        cands.push(id);
      }
      const n = T.offerSize || 3;
      const out = cands.slice(0, n);
      const d = (id) => (this.abilityDef && this.abilityDef(id)) || { id };
      // ONE SHEET: the player's own function (godpath.js kitSheet): drawn from
      // the next 6 unheld entries per holder/level, leaned to their class or,
      // before one, their job path, distinct roles.
      if (typeof this.kitSheet === 'function') {
        try {
          if (level == null) level = this.trackLevelFor ? this.trackLevelFor(this.npcXp(vid)[track] || 0, 'villager') : 0;
          return this.kitSheet(cands.map(d), vid, track, level).map(x => x.id);
        } catch (e) { warn('villager kit sheet', e); }
      }
      if (typeof this.shapeOffers === 'function') {
        try {
          return this.shapeOffers(out.map(d), cands.slice(n).map(d), vid).map(x => x.id);
        } catch (e) { warn('villager sheet lean', e); }
      }
      return out;
    },

    // _knowsTooLittle(vid, offers): fewer than 2 abilities to build around
    // (held, or known well enough to plan) besides the sheet itself.
    _knowsTooLittle(vid, offers) {
      const held = this._buildHeld(vid);
      const know = (((this.personBooks ? this.personBooks(vid) : this.state.village) || {}).npcKnow || {})[vid] || {};
      let n = held.length;
      for (const id of Object.keys(know)) if (know[id] >= 2 && held.indexOf(id) < 0 && offers.indexOf(id) < 0) n++;
      return n < 2;
    },

    // villagerResolveLevelUps(vid): queued sheets (x.sheets) resolve here —
    // pick 1 of 3 by buildScore, swap or keep when full. A villager who knows
    // too little to choose defers (up to 3 days) and seeks knowledge first.
    villagerResolveLevelUps(vid) {
      try {
        if (!this.state.systemArrived || this.over) return 'waiting';
        const vp = this.vpOf ? this.vpOf(vid) : null;
        if (vp && vp.dead) return 'dead';
        const x = this.npcXp(vid);
        const q = x.sheets = x.sheets || [];
        const day = (this.state.scholar || {}).day || 0;
        const T = this.trackData();
        let last = 'none';
        while (q.length) {
          const sh = q[0];
          if (sh.day == null) sh.day = day;
          // WHO REFUSES THE SYSTEM: the sheet is turned down whole; the level
          // stands (the XP counts, the track's human skills still come).
          if (this.villagerRefusesSystem(vid).refuses) {
            q.shift(); x.seekFor = null;
            const v = (this.personBooks ? this.personBooks(vid) : this.state.village); v.npcRefusalSaid = v.npcRefusalSaid || {};
            if (!v.npcRefusalSaid[vid]) {
              v.npcRefusalSaid[vid] = day;
              if (v === this.state.village) { // what happens at another fire is not told here
              const vname = (() => { try { return this.displayName ? this.displayName(vid) : 'Someone'; } catch (e) { return 'Someone'; } })();
              this.say(`${vname} looks at what the System holds out, and closes their hand. "Not in me. I'll do it the long way."`);
              try { this.journalNote && this.journalNote('village', 'refuses-system-' + vid, `${vname} turned down the System's offer. They will grow by their own hands.`); } catch (e) { warn('journalNote', e); }
              }
            }
            try { this.tele('villager_level_up', { vid, track: sh.track, level: sh.level, kept: true, refused: 'system' }); } catch (e) { warn('tele', e); }
            last = 'refused-system';
            continue;
          }
          const offers = this.villagerLevelUpOffers(vid, sh.track, sh.level);
          if (!offers.length) { q.shift(); last = 'empty'; continue; } // the shelf is bare: the XP still counts
          for (const id of offers) this.npcLearnAbility(vid, id, 2, 'system-sheet'); // the System shows what each does
          if (this._knowsTooLittle(vid, offers) && day - sh.day < 3) {
            x.seekFor = sh.track; // agency: go and learn before choosing
            return 'defer';
          }
          const d = this.buildDecide(vid, offers);
          q.shift();
          x.seekFor = null;
          const vname = (() => { try { return this.displayName ? this.displayName(vid) : 'Someone'; } catch (e) { return 'Someone'; } })();
          if (d.keep) {
            try { this.tele('villager_level_up', { vid, track: sh.track, level: sh.level, kept: true, offers }); } catch (e) { warn('tele', e); }
            last = 'kept';
            continue;
          }
          if (d.replace) this.npcRevokeAbility(vid, d.replace);
          if (this.npcGrantAbility(vid, d.pick) === false) { last = 'refused'; continue; } // never narrate a grant that didn't happen
          this.npcLearnAbility(vid, d.pick, 3, 'held');
          const aname = ((this.abilityDef && this.abilityDef(d.pick)) || {}).name || d.pick;
          const rname = d.replace ? (((this.abilityDef && this.abilityDef(d.replace)) || {}).name || d.replace) : null;
          if (!(this.isForeign && this.isForeign(vid))) { // another fire's choices are not told here
            this.say(`${this.trackFelt('seen', sh.track, sh.level, vname)} ◈ The System has been watching too. It held out three things, and ${vname} took ${aname}${rname ? ', letting go of ' + rname : ''}.`);
            try { this.journalNote && this.journalNote('system', 'grant-' + vid + '-' + d.pick, `${vname} chose ${aname}.`); } catch (e) { warn('journalNote', e); }
          }
          try { this.tele('villager_grant', { vid, ability: d.pick, track: sh.track, xp: x[sh.track] }); } catch (e) { warn('tele', e); }
          try { this.tele('villager_level_up', { vid, track: sh.track, level: sh.level, pick: d.pick, replaced: d.replace || null, offers }); } catch (e) { warn('tele', e); }
          last = d.replace ? 'replaced' : 'picked';
        }
        return last;
      } catch (e) { warn('villagerResolveLevelUps', e); return 'error'; }
    },

    // villagerWantsKnowledge(vid): 'sheet' when a level-up waits on what they
    // know; 'build' when their plan is thin (held + known < 3), at most every
    // 4 days; else null.
    villagerWantsKnowledge(vid) {
      try {
        if (!this.state.systemArrived) return null;
        const x = this.npcXp(vid);
        if (x.seekFor && (x.sheets || []).length) return 'sheet';
        const day = (this.state.scholar || {}).day || 0;
        if (x.lastSeek != null && day - x.lastSeek < 4) return null;
        if (this.villagerTargetBuild(vid).length < 3) return 'build';
        return null;
      } catch (e) { warn('villagerWantsKnowledge', e); return null; }
    },

    // villagerSeekKnowledge(vid): the agency action. They go to someone who
    // holds or knows an ability (a villager at home, or the bearer when at
    // the haven) and learn the one that fits their build best. A holder can
    // show it (L2) and, to someone who's seen it, how it combines (L3); a
    // knower can describe it (up to L2). Nobody to ask: the System's
    // broadcasts (L2 of the next kit ability on their strongest track).
    villagerSeekKnowledge(vid) {
      try {
        // their own fire's people teach them (a foreign fire's roster holds people)
        const v = (this.personBooks ? this.personBooks(vid) : this.state.village) || {}, far = v !== this.state.village;
        const x = this.npcXp(vid);
        const day = (this.state.scholar || {}).day || 0;
        x.lastSeek = day;
        const teachers = [];
        for (const r of (v.roster || [])) {
          const rid = far ? (r && r.alive !== false ? r.id : null) : r;
          if (!rid || rid === vid || rid === this.villagerId) continue;
          const p = this.vpOf ? this.vpOf(rid) : null;
          if (p && p.dead) continue;
          if ((v.away || {})[rid]) continue;
          teachers.push(rid);
        }
        let atHaven = false;
        try { atHaven = !far && this.playerAtHaven ? this.playerAtHaven() : false; } catch (e) { warn('playerAtHaven', e); }
        if (atHaven) teachers.push('player');
        const tech = this.buildTechnology(vid);
        let best = null;
        for (const t of teachers) {
          const holds = this._buildHeld(t);
          const knows = t === 'player' ? Object.keys(((this.state.codex || {}).abilities) || {}).filter(id => this.codexAbilityLevel(id) >= 2)
            : Object.keys(((v.npcKnow || {})[t]) || {}).filter(id => v.npcKnow[t][id] >= 2);
          const pool = new Set(holds.concat(knows));
          for (const id of pool) {
            const cur = this.abilityKnowledge(vid, id);
            const cap = holds.indexOf(id) >= 0 ? 3 : 2;
            const to = Math.min(cap, Math.max(2, cur + 1));
            if (to <= cur) continue;
            const sc = this.buildScore(vid, id, { know: to, noTarget: true, tech }) * (to - cur);
            if (!best || sc > best.sc) best = { teacher: t, abilityId: id, level: to, sc };
          }
        }
        if (!best && this.state.systemArrived) {
          // the System's broadcasts: the next unknown kit ability of their strongest track
          const T = this.trackData();
          const tr = (T.tracks || []).slice().sort((a, b) => (x[b] || 0) - (x[a] || 0));
          for (const t of tr) {
            const id = ((T.kits || {})[t] || []).find(k => this.abilityKnowledge(vid, k) < 2);
            if (id) { best = { teacher: 'system', abilityId: id, level: 2, sc: 0 }; break; }
          }
        }
        if (!best) return null;
        this.npcLearnAbility(vid, best.abilityId, best.level, 'sought:' + best.teacher);
        try { this.tele('villager_seek_knowledge', { vid, teacher: best.teacher, ability: best.abilityId, level: best.level }); } catch (e) { warn('tele', e); }
        if (atHaven && Math.random() < 0.25) {
          const nm = this.displayName ? this.displayName(vid) : 'Someone';
          const an = ((this.abilityDef && this.abilityDef(best.abilityId)) || {}).name || best.abilityId;
          const who = best.teacher === 'player' ? 'you' : best.teacher === 'system' ? 'the System\'s broadcast' : (this.displayName ? this.displayName(best.teacher) : 'someone');
          this.say(`💬 ${nm} has been asking ${who} about ${an} — what it does, what it goes with. Planning something.`);
        }
        // a sheet that waited on this can be chosen now
        if ((x.sheets || []).length) this.villagerResolveLevelUps(vid);
        return { teacher: best.teacher, abilityId: best.abilityId, level: best.level };
      } catch (e) { warn('villagerSeekKnowledge', e); return null; }
    },

    // npcLearnFromTalk(learner, teacher): a held conversation between the
    // bearer and a villager teaches the villager one thing the bearer holds
    // (L2). The player learns from villagers through the codex paths.
    npcLearnFromTalk(learnerVid, teacherId) {
      try {
        if (!learnerVid || isPlayerWho(this, learnerVid) || !this.state.systemArrived) return null;
        const holds = this._buildHeld(teacherId || 'player');
        const tech = this.buildTechnology(learnerVid);
        let best = null;
        for (const id of holds) {
          if (this.abilityKnowledge(learnerVid, id) >= 2) continue;
          const sc = this.buildScore(learnerVid, id, { know: 2, noTarget: true, tech });
          if (!best || sc > best.sc) best = { id, sc };
        }
        if (!best) return null;
        if (!this.npcLearnAbility(learnerVid, best.id, 2, 'talk:' + (teacherId || 'player'))) return null;
        // TACKLE-TEACH 2026-10-27: a conversation teach used to be invisible
        // — no tele event, no journal note, nothing any measurement could
        // count, and nothing the player could read back. Ledger it like
        // the seek path ledgers its lessons: who taught whom what. The
        // lesson itself is unchanged; only its record is new.
        try { this.tele('villager_talk_teach', { vid: learnerVid, teacher: teacherId || 'player', ability: best.id, level: 2 }); } catch (e) { warn('tele talk teach', e); }
        try {
          const nm = (id) => { try { return this.displayName ? this.displayName(id) : 'Someone'; } catch (e) { return 'Someone'; } };
          const an = ((this.abilityDef && this.abilityDef(best.id)) || {}).name || best.id;
          const who = (!teacherId || teacherId === 'player') ? 'you' : nm(teacherId);
          if (this.journalNote) this.journalNote('village', 'talk-teach:' + learnerVid + ':' + best.id, `${nm(learnerVid)} picked up ${an} from talking with ${who} — what it does, and what it might go with.`);
        } catch (e) { warn('journal talk teach', e); }
        return best.id;
      } catch (e) { warn('npcLearnFromTalk', e); return null; }
    },

    // npcWitnessAbility(id, witnesses, userId): watching it used in a fight
    // shows what it does (L2), for every villager who saw it.
    npcWitnessAbility(id, witnesses, userId) {
      let n = 0;
      for (const w of (witnesses || [])) {
        if (!w || w === userId || isPlayerWho(this, w)) continue;
        if (this.npcLearnAbility(w, id, 2, 'witnessed:' + (userId || '?'))) n++;
      }
      return n;
    },

    // pickVillagerKnack(vid, choices): the villager's first ability, chosen
    // from the same 3 lifeseed-tied choices the player gets, by buildScore.
    pickVillagerKnack(vid, choices) {
      let best = null;
      const tech = this.buildTechnology(vid);
      for (const c of (choices || [])) {
        const id = c && (c.id || c);
        if (!id) continue;
        const sc = this.buildScore(vid, id, { know: 2, noTarget: true, tech });
        if (!best || sc > best.sc) best = { id, sc };
      }
      return best ? best.id : null;
    },

    // mantleBecome(oldId, newId): "You become that villager." Called by
    // playerDeath after the successor is chosen and villagerId points at
    // them. What is PERSONAL is replaced by the successor's own record; what
    // belongs to the office or the village stays. Field by field:
    //   scholar.abilities     <- npcAbilities[newId] (the dead bearer's die with them)
    //   scholar.tracks        <- npcXp[newId] (levels already earned are not re-offered)
    //   scholar.levelUpQueue  <- their pending sheets; a predecessor's open level-up sheet closes
    //   scholar.deedDay       <- npcDeedDay[newId] (today's caps are per person)
    //   scholar.godhood       <- npcGodhood[newId] (recognition is of a build, a person's)
    //   scholar.inventory / equipped <- person.items / person.equipped / person.stashed
    //                            (body AND accessory slots stay worn exactly as worn;
    //                            stashed belongings ride in the pack; keepsakes via
    //                            migrateKeepsakes into any still-free accessory slot)
    //   scholar.languages     <- their own tongues (npcLangs + occupation polyglot),
    //                            never the predecessor's (tackle-succession 2026-10-27)
    //   codex.abilities       += npcKnow[newId] (the Codex is the office's: it keeps
    //                            what it knew and learns what they knew)
    //   codex.skills          += npcSkills[newId] (their know-how, taught into the Codex)
    //   knack                 their own (npcKnacks[newId], already in their slots)
    //   kept with the office: integration (and so slots), arc, ledger, Codex, trust
    //   (discounted, ledger.js), trialDeeds/deedConverted, trackStats (run counters).
    // The village records for newId are cleared: they are the bearer now.
    mantleBecome(oldId, newId) {
      const s = this.state.scholar, v = this.state.village || {};
      const T = this.trackData();
      // Whatever is asked of another system here answers for itself: one that
      // fails is reported, and the heir still gets the rest of what is theirs.
      const ask = (what, f, or) => { try { return f(); } catch (e) { warn('mantle ' + what, e); return or; } };
      try {
        // fusion singularity (Steve 2026-10-12: "only affect a single one of
        // the villagers"): a dead bearer's reactor goes with the body and the
        // world's flag STAYS set, so no second reactor rises (game.js
        // abilityOnAcquire). Clearing it here re-opened the offer for every
        // successor (diagnosis 2026-10-15). A successor who already holds
        // the world's reactor keeps it as the bearer's.
        const fh = this.state.fusionReactorHolder;
        if (fh && fh.who === 'villager' && fh.vid === newId) this.state.fusionReactorHolder = Object.assign({}, fh, { who: 'player' });
        // abilities: theirs
        const mine = ((v.npcAbilities || {})[newId] || []).slice();
        const knack = ((v.npcKnacks || {})[newId]) || null;
        s.abilities = mine.map(id => {
          const d = ask('ability', () => this.abilityDef && this.abilityDef(id)) || {};
          const g = ((v.npcGifts || {})[newId] || {})[id] || {}; // as deep as they had taken it
          const e = { id, name: d.name || id, desc: d.description || '', level: g.level || 1, xp: g.xp || 0 };
          if (id === knack) e.latent = true;
          return e;
        });
        // what a gift had turned into in them, it still is; the dead bearer's own turnings end with them
        s.evoFlags = {};
        for (const a of s.abilities) { const g = ((v.npcGifts || {})[newId] || {})[a.id] || {}; if (g.evo && this.evolveAbility) ask('turning', () => this.evolveAbility(a, g.evo)); }
        // what their skills at the top turned into is theirs too (npcSkillTopsOut); the dead bearer's ends with them
        s.skillEvolutions = [];
        ask('skill turning', () => {
          const skEvo = (v.npcSkillEvo || {})[newId] || {};
          for (const fam of Object.keys(skEvo)) {
            const r = skEvo[fam] || {}, k = (this.data.knowledge || []).find(x => x.id === r.from) || {};
            const rec = { id: r.root, name: k.name || r.from, level: 3, xp: 0, lane: 'skill', laneFamily: fam, fromSkill: r.from, choiceIds: [r.evo] };
            if (r.root && r.evo && this.evolveAbility && this.evolveAbility(rec, r.evo)) s.skillEvolutions.push(rec);
          }
        });
        if (v.npcSkillEvo) delete v.npcSkillEvo[newId];
        // a gift they took to its bottom waits on their choice now, not the dead bearer's
        s.pendingEvolution = null; s.evolutionChoices = null;
        ask('choice', () => { const ripe = this.evolutionsWaiting ? this.evolutionsWaiting()[0] : null; if (ripe) this.stageEvolution(ripe); });
        s.knackChoices = null; s.knackChosen = true; // their first ability is already theirs
        // tracks: theirs
        const x = (v.npcXp || {})[newId] || ask('tracks', () => this.npcXp ? this.npcXp(newId) : null) || {};
        s.tracks = {};
        for (const t of T.tracks) {
          const xp = x[t] || 0;
          s.tracks[t] = { xp, level: ask('level', () => this.trackLevelFor(xp), 0) };
        }
        // a level-up sheet open for the dead bearer closes; theirs carry over
        if (ask('sheet', () => this.isLevelUpSheet && this.isLevelUpSheet(), true)) s.abilityChoices = null;
        s.levelUpQueue = (x.sheets || []).map(sh => ({ track: sh.track, level: sh.level, xp: x[sh.track] || 0 }));
        s.deedDay = Object.assign({}, ((v.npcDeedDay || {})[newId]) || {});
        // godhood: a person's build
        s.godhood = ((v.npcGodhood || {})[newId]) || { recognized: {}, active: [] };
        // god-path class: a person's, like godhood (godpath.js recognizeClass)
        s.godpath = ((v.npcGodpath || {})[newId]) || null;
        // Humanity belongs to the person, not the inherited office. Preserve
        // legacy scholar grounding for the departing body; zero is real.
        const humanity = this.state.groundingByPerson || (this.state.groundingByPerson = {});
        humanity[oldId] = s.grounding == null ? 100 : Math.max(0, Math.min(100, s.grounding | 0));
        s.grounding = Number.isFinite(humanity[newId]) ? Math.max(0, Math.min(100, humanity[newId] | 0)) : 100;
        delete humanity[newId]; // the current body uses scholar.grounding
        // knowledge into the Codex (never lowers what the Codex knew)
        const know = ((v.npcKnow || {})[newId]) || {};
        const cx = this.state.codex = this.state.codex || {};
        cx.abilities = cx.abilities || {};
        for (const id of Object.keys(know)) {
          const cur = cx.abilities[id] || { level: 0, sources: [] };
          if ((cur.level || 0) < know[id]) { cur.level = know[id]; cur.sources = (cur.sources || []).concat(['mantle:' + newId]); cx.abilities[id] = cur; }
        }
        // They remember plants too. Import their actual personal union as
        // names, without a new discovery, XP, integration or witness event.
        // A mistaken memory cannot overrule correct written knowledge.
        cx.plants = cx.plants || {};
        const plants = ask('plants', () => this.plantsKnownBy ? this.plantsKnownBy(newId, v) : [], []);
        for (const pid of plants) {
          if (!(this.data.plants || []).some(p => p.id === pid)) continue;
          const old = cx.plants[pid], wrong = v.wrongAbout?.[newId]?.[pid];
          const mistaken = !!(wrong && wrong.wrongPid && !wrong.deliberate);
          if (old && old.level >= 1 && (!old.wrongAs && !old.wrongPid || mistaken)) continue;
          const entry = Object.assign({}, old || {}, { level: Math.max(1, old?.level || 0),
            identifiedDay: old?.identifiedDay ?? s.day, by: 'mantle', rememberedBy: newId });
          cx.plants[pid] = entry;
          if (mistaken) {
            const named = (this.data.plants || []).find(p => p.id === wrong.wrongPid);
            entry.wrongAs = named?.name || wrong.wrongPid; entry.wrongPid = wrong.wrongPid;
          } else if (entry.wrongAs) ask('plant name', () => this.resolveWrongName(pid, 'their own memory'));
          else delete entry.wrongPid;
        }
        const sk = ((v.npcSkills || {})[newId]) || [];
        for (const sid of sk) { try { if (this.learnSkill) this.learnSkill(sid, 1, 'their own hands'); } catch (e) { warn('mantle skill', e); } }
        // gear: what they owned and wore
        const eq = EQ();
        const defs = this.data.items || [];
        const person = ask('person', () => this.getPerson ? this.getPerson(newId) : null, null);
        const personItems = ((person && person.items) || []).slice();
        const BODY = ['melee', 'ranged', 'head', 'torso', 'legs', 'hands', 'shoes'];
        const WORN_SLOTS = BODY.concat(['acc1', 'acc2', 'acc3', 'acc4']);
        // Pool items are usually BARE STRING ids (choosePersonalFive) — the
        // old match read (itemId||id) off every pool entry, so a string
        // never matched and NO worn slot ever carried: the successor woke
        // up with an empty equipped set and everything in the pack, and the
        // keepsake migration then re-wore a reshuffled accessory set.
        // (tackle-succession 2026-10-27: what they wore stays worn, in the
        // same slot — body and accessory alike.)
        const idOfItem = (it) => (typeof it === 'string' ? it : (it && (it.itemId || it.id)));
        // Pool carries the source OBJECTS (not bare ids) so the inventory
        // map below keeps each copy's own units/kcalEach — duplicate ids
        // (two stone knives) must not collapse onto the first copy.
        const pool = personItems.slice();
        s.equipped = {};
        for (const sl of WORN_SLOTS) {
          const e = ((person && person.equipped) || {})[sl];
          if (!e || !e.itemId) continue;
          const i = pool.findIndex(it => idOfItem(it) === e.itemId);
          if (i < 0) continue;
          const srcIt = pool[i];
          pool.splice(i, 1);
          s.equipped[sl] = Object.assign({}, e);
          // WORN-STACK (sim-wornstack-a, finding #2698): the worn copy
          // used to drop the stack's units — a 2-cell stack worn as one
          // accessory collapsed to 1 on succession (the pool object
          // holding units:2 was spliced out, the copy had none). Carry
          // the source stack's units when it holds more than one, the
          // same rule toScholarItem uses for the pack (#807). A single
          // unit stays bare, as every other worn copy in the codebase.
          const srcUnits = (srcIt && srcIt.units) || e.units || 1;
          if (srcUnits > 1) s.equipped[sl].units = srcUnits;
        }
        // GAP-W4-NARR #807: the old map collapsed every item object
        // to its id and rebuilt units:1/kcalEach:0 — a 6-strip dried-meat
        // stack became one 0-kcal strip on succession. Carry the source
        // object's own units and kcalEach (def as fallback).
        const toScholarItem = (srcIt) => {
          const id = (srcIt && (srcIt.itemId || srcIt.id)) || srcIt;
          const def = defs.find(d => d.id === id) || {};
          const personal = ((person && person.itemPersonal) || {})[id];
          return {
            itemId: id, units: (srcIt && srcIt.units) || 1, kcalEach: (srcIt && srcIt.kcalEach != null) ? srcIt.kcalEach : (def.kcalEach || 0),
            kg: (srcIt && srcIt.kg != null) ? srcIt.kg : (def.kg != null ? def.kg : 0.2),
            name: personal ? personal.name : ((srcIt && srcIt.name) || def.name || id),
            flavor: personal ? personal.flavor : def.flavor, owner: newId,
            bonded: true, bond: 0, bondOffered: [], enhancements: [],
          };
        };
        // STASHED BELONGINGS (tackle-succession 2026-10-27): person.stashed
        // is their own things at their space — but after the mantle npcIds
        // excludes the bearer, so no player path ever reads it again, and
        // the next death's death pack (scholar only) deletes it outright.
        // Their things ride in their pack now, like their carried things.
        s.inventory = pool.map(toScholarItem)
          .concat(((person && person.stashed) || []).map(toScholarItem));
        // LANGUAGES (tackle-succession 2026-10-27): scholar.languages was
        // never set on the mantle, so the successor woke up speaking the
        // dead bearer's tongues. Mirror newGame: the heir's own languages,
        // plus their occupation's polyglot tongues at fluent.
        try {
          const langSrc = (typeof this.npcLangs === 'function') ? this.npcLangs(newId) : ((person && person.languages) || null);
          const plv = (typeof this.levelsOf === 'function') ? this.levelsOf(langSrc) : { english: 2 };
          const occL = (((this.data.characterGen || {}).occupations) || []).find(o => o.id === ((person && person.occupationId) || null)) || {};
          for (const l of (occL.polyglot || [])) plv[l] = 2;
          s.languages = plv;
          s.englishLevel = plv.english != null ? plv.english : 2;
          // LANGUAGE EXPOSURE (journey-deepening r116 2026-11-07): the
          // dead bearer's earned words died with them in languages but
          // NOT in langExposure — exposure stayed at 25 while the heir
          // knew none of the tongue, and the 25-grant only fires on a
          // crossing (before<25), so the heir could never re-earn it:
          // comm 'none' forever on 25 exposure. Exposure is the bearer's
          // lived learning, like languages: drop it for tongues the heir
          // doesn't know, so the heir can earn them from zero. Tongues
          // the heir knows keep their exposure (harmless).
          try {
            const ex = s.langExposure || {};
            for (const l of Object.keys(ex)) {
              if (!(plv[l] >= 1)) delete ex[l];
            }
          } catch (e) { warn('mantle langExposure', e); }
        } catch (e) { warn('mantle languages', e); }
        if (person) { person.items = []; person.equipped = {}; person.stashed = []; } // the bearer's kit lives on scholar.* now — never counted twice
        // they are the bearer now: no villager records
        for (const k of ['npcAbilities', 'npcGifts', 'npcBurn', 'npcXp', 'npcSkills', 'npcKnow', 'npcBuild', 'npcDeedDay', 'npcGodpath']) { if (v[k]) delete v[k][newId]; }
        try { if (this.recomputeActiveSynergies) this.recomputeActiveSynergies(); } catch (e) { warn('mantle synergies', e); }
        try { this.tele('mantle_become', { from: oldId, to: newId, abilities: s.abilities.length, gear: Object.keys(s.equipped).length }); } catch (e) { warn('tele', e); }
        return true;
      } catch (e) { warn('mantleBecome', e); return false; }
    },

    // ---------- gear ----------
    // villagerGearFit(vid, itemId): how well an item suits their build — a
    // ranged-leaning build wants the bow, a sustain build wants the armor.
    villagerGearFit(vid, itemId) {
      try {
        const eq = EQ();
        const def = (this.data.items || []).find(d => d.id === itemId);
        if (!def || !eq) return 1;
        const F = features(this);
        const tgt = this.villagerTargetBuild(vid).concat(this._buildHeld(vid));
        let ranged = 0, fight = 0, sustain = 0;
        for (const id of tgt) { const f = F[id]; if (!f) continue; if (f.ranged) ranged++; if (f.combat) fight++; if (f.combat && f.slotRole === 'sustain') sustain++; }
        if (def.weapon && eq.isRangedWeapon(def)) return 1 + 0.25 * Math.min(2, ranged);
        if (def.weapon) return 1 + 0.15 * Math.min(2, fight);
        if (def.armor) return 1 + 0.2 * Math.min(2, sustain);
        return 1;
      } catch (e) { warn('villagerGearFit', e); return 1; }
    },

    // _slotValue(person, slot): what's in that slot now (weapon bonus or armor).
    _gearValue(def) {
      if (!def) return 0;
      if (def.weapon) return def.weapon.bonus || 0;
      if (def.armor) return def.armor.protection || 0;
      return 0;
    },

    // vesselStashFetch(): STASH-FETCH (sim-stashfetch-b 2026-10-30). The
    // vessel's own stashed weapons never reached the vessel's hands:
    // villagerGearUp's stash block needs acquire=true (only two NPC
    // departure sites pass it) and villagerGearDay skips the vessel, while
    // the vessel's live kit lives on scholar.* (person.* frozen at spawn).
    // Once a day, at haven, the vessel fetches their own best stashed
    // weapon into the pack when it beats what they wield in its slot
    // (empty counts as beaten). WEAPONS ONLY, own stash only — nothing
    // granted, nothing generated, no communal draw. Equipping stays on
    // the normal path (policy gearUp in sims, player UI in live play):
    // the fix OFFERS the choice, it does not force the wield. Narrated,
    // never silent. Returns {item, slot} or null.
    vesselStashFetch() {
      try {
        if (this.over) return null;
        const s = this.state.scholar;
        if (!s) return null;
        if (s._stashFetchDay != null && s._stashFetchDay === s.day) return null; // one fetch per day
        const vid = this.villagerId;
        if (!vid) return null;
        let atHaven = true;
        try { if (this.playerAtHaven) atHaven = this.playerAtHaven(); } catch (e) {}
        if (!atHaven) return null; // a fetch from their space in haven while away would be a teleport
        const person = this.getPerson ? this.getPerson(vid) : null;
        if (!person || person.dead) return null;
        const stash = person.stashed || [];
        if (!stash.length) return null;
        const eq = EQ();
        if (!eq) return null;
        const defs = this.data.items || [];
        const defOf = (id) => defs.find(d => d.id === id) || null;
        const idOf = (it) => (it && (it.itemId || it.id)) || it;
        const invIds = new Set((s.inventory || []).map(idOf));
        const eqIds = new Set(Object.values(s.equipped || {}).map(e => e && e.itemId).filter(Boolean));
        let best = null, bestB = -1, bestIdx = -1, bestSlot = null;
        for (let i = 0; i < stash.length; i++) {
          const gid = idOf(stash[i]);
          const def = defOf(gid);
          if (!def || def.class !== 'weapon' || !def.weapon) continue;
          if (invIds.has(gid) || eqIds.has(gid)) continue; // already carried/worn: no duplicate
          let slot = null;
          try { slot = eq.slotForItem ? eq.slotForItem(def) : null; } catch (e2) {}
          if (slot !== 'melee' && slot !== 'ranged') continue;
          const cur = (s.equipped || {})[slot];
          const curB = cur && cur.itemId ? ((defOf(cur.itemId) || {}).weapon || {}).bonus || 0 : 0;
          const b = def.weapon.bonus || 0;
          if (b > curB && b > bestB) { bestB = b; best = gid; bestIdx = i; bestSlot = slot; }
        }
        if (!best) return null;
        stash.splice(bestIdx, 1);
        const def = defOf(best);
        const personal = ((person.itemPersonal || {})[best]) || null;
        s.inventory = s.inventory || [];
        s.inventory.push({ itemId: best, units: 1, kcalEach: 0,
          kg: def.kg != null ? def.kg : 0.2,
          name: personal ? personal.name : (def.name || best),
          flavor: personal ? personal.flavor : def.flavor, owner: vid,
          bonded: true, bond: 0, bondOffered: [], enhancements: [] });
        s._stashFetchDay = s.day;
        try { this.say(`You remember the ${def.name || best} at your space in the haven and fetch it — it rides in your pack now.`); } catch (e2) {}
        try { if (this.tele) this.tele('vessel_stash_fetch', { item: best, via: 'own_stash', slot: bestSlot }); } catch (e2) {}
        return { item: best, slot: bestSlot };
      } catch (e) { warn('vesselStashFetch', e); return null; }
    },

    // vesselArmorFetch(): ARMOR-FETCH (sim-armorfetch-b 2026-10-30).
    // Mirror of vesselStashFetch for ARMOR: the vessel's own stashed
    // armor never reached the vessel's hands (stashfetch evidence:
    // 16103's swat_vest sat beside the hatchet and never moved).
    // Once a day, at haven, the vessel fetches their own best stashed
    // armor into the pack when it beats what they wear in its slot
    // (empty counts as beaten). ARMOR ONLY, own stash only — nothing
    // granted, nothing generated, no communal draw. Ordering is the
    // gear path's own reading: per-slot def.armor.protection via
    // equipment.slotForItem, largest GAIN first (candidate minus worn
    // in its slot, tie-broken by higher protection — villagerGearDay's
    // "biggest gains first" armory rule). Wearing stays on the normal
    // path (policy gearUp in sims, player UI in live play): the fix
    // OFFERS the choice, it does not force the wear. Own day flag
    // (_armorFetchDay) so it can never block the weapon fetch on a
    // night both apply. Narrated, never silent.
    // Returns {item, slot} or null.
    vesselArmorFetch() {
      try {
        if (this.over) return null;
        const s = this.state.scholar;
        if (!s) return null;
        if (s._armorFetchDay != null && s._armorFetchDay === s.day) return null; // one armor fetch per day
        const vid = this.villagerId;
        if (!vid) return null;
        let atHaven = true;
        try { if (this.playerAtHaven) atHaven = this.playerAtHaven(); } catch (e) {}
        if (!atHaven) return null; // a fetch from their space in haven while away would be a teleport
        const person = this.getPerson ? this.getPerson(vid) : null;
        if (!person || person.dead) return null;
        const stash = person.stashed || [];
        if (!stash.length) return null;
        const eq = EQ();
        if (!eq) return null;
        const defs = this.data.items || [];
        const defOf = (id) => defs.find(d => d.id === id) || null;
        const idOf = (it) => (it && (it.itemId || it.id)) || it;
        const invIds = new Set((s.inventory || []).map(idOf));
        const eqIds = new Set(Object.values(s.equipped || {}).map(e => e && e.itemId).filter(Boolean));
        let best = null, bestGain = -1, bestProt = -1, bestIdx = -1, bestSlot = null;
        for (let i = 0; i < stash.length; i++) {
          const gid = idOf(stash[i]);
          const def = defOf(gid);
          if (!def || !def.armor) continue;
          if (invIds.has(gid) || eqIds.has(gid)) continue; // already carried/worn: no duplicate
          let slot = null;
          try { slot = eq.slotForItem ? eq.slotForItem(def) : null; } catch (e2) {}
          if (!slot) continue;
          const cur = (s.equipped || {})[slot];
          const curP = cur && cur.itemId ? ((defOf(cur.itemId) || {}).armor || {}).protection || 0 : 0;
          const p = def.armor.protection || 0;
          const gain = p - curP;
          if (gain > 0 && (gain > bestGain || (gain === bestGain && p > bestProt))) {
            bestGain = gain; bestProt = p; best = gid; bestIdx = i; bestSlot = slot;
          }
        }
        if (!best) return null;
        stash.splice(bestIdx, 1);
        const def = defOf(best);
        const personal = ((person.itemPersonal || {})[best]) || null;
        s.inventory = s.inventory || [];
        s.inventory.push({ itemId: best, units: 1, kcalEach: 0,
          kg: def.kg != null ? def.kg : 0.2,
          name: personal ? personal.name : (def.name || best),
          flavor: personal ? personal.flavor : def.flavor, owner: vid,
          bonded: true, bond: 0, bondOffered: [], enhancements: [] });
        s._armorFetchDay = s.day;
        try { this.say(`You remember the ${def.name || best} at your space in the haven and fetch it — it rides in your pack now.`); } catch (e2) {}
        try { if (this.tele) this.tele('vessel_armor_fetch', { item: best, via: 'own_stash', slot: bestSlot }); } catch (e2) {}
        return { item: best, slot: bestSlot };
      } catch (e) { warn('vesselArmorFetch', e); return null; }
    },


    // _gearVoice(kind, ctx): GEARVOICE (sim-gearvoice-b, 2026-12-05,
    // tracker blank #3). Gear had no social life (gearaccess census:
    // 123 tier>1 grants, nobody wants/asks/boasts; equip automatic
    // and silent; deposit scholar-voiced only; corpse tier>1 never
    // taken, never noticed). This is villagers acting like people
    // about the best gear in the village, voice-only: take (armory
    // receiver speaks), gift (spare receiver, giver named), deposit
    // (present villager reacts to scholar deposit), spare (tier>1
    // still on the armory pile, noticed), corpse (tier>1 lying with
    // an unburied person corpse at the haven node, noticed, dead
    // named). Perception/knowledge gate: speakers are the gear
    // pass's people (living, non-scholar, at home) or the
    // receiver/giver; the weapon is named only from its def (in
    // hand / communal pile / corpse at haven — seen); unknown def
    // or tier-1 = no line; no tier numbers, no stats. Cadence:
    // take/gift/deposit <=2/day; spare/corpse <=1/day and <=1/7d
    // per kind total (per-item keys alone cycle the corpse pool
    // into near-daily notices — first-corpus cadence defect). Speaker rotation
    // for deposit/spare/corpse via own memory (defervoice shape,
    // separate store). Dedicated mulberry32 stream — never main
    // Math.random — so trajectories are identical voice on or off.
    // Default ON; GEARVOICE=0 opts out. Returns true when fired;
    // never throws — fiction never breaks the gear pass.
    // GRANTVOICE (sim-grantvoice-b, 2026-12-05): kind 'grant' — the
    // recipient (villager or scholar) speaks at the moment alien gear
    // is granted (contest prize / broadcast gift / fan package /
    // villager kill loot), item named, source opener truthful,
    // wonder/fear/gratitude tail by temperament; name only, never
    // tier/stats/effect (effect hidden until first use). Own cadence
    // counter <=2/day, NOT the shared event cap (a grant line must
    // not suppress an armory line). Default ON; GRANTVOICE=0 opts
    // out before any state write (GEARVOICE=0 also silences it).
    // Corpse-take shapes widened 3 -> 6 with per-taker last-shape
    // rotation memory (identical-shape consecutive-day takes read
    // robotic — corpsegear/flipconfirm weakness).
    // BROADCASTGRANT (sim-broadcastgrant-b, 2026-12-05): broadcast
    // gifts stage in honest play (~1.25/seed) but the pool is
    // curios by canon (wacky, never dinner) and arena grantWeapon
    // choices are tier-1 mundane by design — so the tier>1-weapon
    // gate silenced every broadcast/arena recipient (grantvoice
    // corpus: 10 broadcast grants, 0 voiced; arena opener could
    // never fire). Grant eligibility for broadcast/arena sources
    // widens to any known def; contest/fan/kill keep the tier>1
    // weapon gate. Arena tails are grounded (a mundane spear does
    // not hum). Default ON; BROADCASTGRANT=0 restores the exact
    // old gate before any state write.
    _gearVoice(kind, ctx) {
      try {
        if (typeof process !== 'undefined' && process.env && process.env.GEARVOICE === '0') return false;
        if (kind === 'grant' && typeof process !== 'undefined' && process.env && process.env.GRANTVOICE === '0') return false;
        ctx = ctx || {};
        const defs = this.data.items || [];
        const def = defs.find(d => d.id === ctx.itemId) || null;
        const widened = kind === 'grant'
          && (ctx.source === 'broadcast' || ctx.source === 'arena')
          && !(typeof process !== 'undefined' && process.env && process.env.BROADCASTGRANT === '0');
        if (!def) return false;
        if (!widened && !def.weapon) return false;
        if (!widened && ((def.tier || def.lootTier || 1)) <= 1) return false;
        const wname = def.name || def.id;
        const st = this.state || {};
        const day = ((st.scholar || {}).day || 0);
        st._gearVoice = st._gearVoice || { day: -1, events: 0, notices: 0, seen: {} };
        const gv = st._gearVoice;
        if (gv.day !== day) { gv.day = day; gv.events = 0; gv.notices = 0; gv.grants = 0; }
        const notice = (kind === 'spare' || kind === 'corpse');
        if (notice) {
          if (gv.notices >= 1) return false;
          // Cadence is per KIND, not only per item/corpse: the
          // haven corpse pool holds many tier>1 weapons on many
          // bodies, so per-corpse keys cycle into a near-daily
          // notice (first corpus: 275 corpse lines / 8 seeds).
          // One spare notice and one corpse notice per 7 days,
          // total — the village remarks on it weekly, not daily.
          const kindKey = kind + '|*';
          if (gv.seen[kindKey] != null && day - gv.seen[kindKey] < 7) return false;
          const key = kind + '|' + (ctx.corpseId || '') + '|' + ctx.itemId;
          if (gv.seen[key] != null && day - gv.seen[key] < 7) return false;
          gv._pendingKey = key;
          gv._pendingKindKey = kindKey;
        // corpse-take (sim-corpsegear-b): exempt from the event cap —
        // its own cadence is the 1/day take cap, and a take must
        // never be silent because two armory lines fired first. It
        // still increments events below.
        } else if (kind === 'grant') {
          if ((gv.grants | 0) >= 2) return false;
        } else if (kind !== 'corpse-take' && gv.events >= 2) return false;
        const nameOf = (vid) => {
          try { return (typeof this.firstRef === 'function' ? this.firstRef(vid) : null) || null; } catch (e) { return null; }
        };
        let TR = null;
        try { TR = this.mulberry32(this._hashStr('gearvoice|' + day + '|' + kind + '|' + ctx.itemId + '|' + (ctx.speakerId || '') + (ctx.source ? '|' + ctx.source : ''))); } catch (e) { TR = null; }
        const pick = (arr) => TR ? arr[Math.floor(TR() * arr.length)] : arr[0];
        // Speaker: receiver for take/gift; rotation pick from the
        // present people for deposit/spare/corpse.
        let speakerId = ctx.speakerId || null;
        if (!speakerId) {
          const pool = (ctx.peopleIds || []).filter(id => id && id !== this.villagerId && nameOf(id));
          if (!pool.length) return false;
          st._gearVoiceSpeakers = st._gearVoiceSpeakers || { last: null, counts: {} };
          const mem = st._gearVoiceSpeakers;
          mem.counts = mem.counts || {};
          let cand = pool.slice();
          if (cand.length >= 2 && mem.last) {
            const f = cand.filter(id => id !== mem.last);
            if (f.length) cand = f;
          }
          let min = Infinity;
          for (const id of cand) min = Math.min(min, mem.counts[id] | 0);
          cand = cand.filter(id => (mem.counts[id] | 0) === min);
          speakerId = pick(cand);
          mem.last = speakerId;
          mem.counts[speakerId] = (mem.counts[speakerId] | 0) + 1;
        }
        const sname = nameOf(speakerId);
        if (!sname) return false;
        const giver = ctx.giverId ? nameOf(ctx.giverId) : null;
        const dead = ctx.deadName || null;
        let shapes = null;
        if (kind === 'take') {
          shapes = ctx.equipped ? [
            `The ${wname}, off the armory pile and into my hands. Let the next beast come and see it.`,
            `I took the ${wname} off the armory pile. I've wanted a weapon like this since the first draft.`,
            `Off the armory pile, the ${wname} — and I'll carry it like it matters, because it does.`,
          ] : [
            `The ${wname} is mine now, off the armory pile. I'll learn its weight before I need it.`,
            `I took the ${wname} off the armory pile. Not carrying it yet — but it's spoken for.`,
            `Off the armory pile and into my keeping: the ${wname}. Nobody leaves that sitting.`,
          ];
        } else if (kind === 'gift') {
          if (!giver) return false;
          shapes = [
            `${giver} handed me the ${wname} — their spare, they said. Spare. I'll put it to work.`,
            `You handed me the ${wname}, ${giver}. I won't forget whose hands it came from.`,
            `${giver} handed me the ${wname} like it was nothing. It isn't nothing. Watch me carry it.`,
          ];
        } else if (kind === 'deposit') {
          shapes = [
            `The ${wname} goes into the armory, then. Whoever walks out next — that's the one you want in your hands.`,
            `Into the armory with the ${wname}. Good. It was wasted sitting in a pack.`,
            `That's the ${wname} into the armory. Somebody here is about to get a lot harder to kill.`,
          ];
        } else if (kind === 'spare') {
          shapes = [
            `The ${wname} is still sitting in the armory. A weapon like that, waiting — somebody should be carrying it.`,
            `Still sitting in the armory: the ${wname}. We bleed out there with lesser steel while that waits.`,
            `I keep seeing the ${wname} still sitting in the armory. If nobody else wants it, I do.`,
          ];
        } else if (kind === 'corpse') {
          if (!dead) return false;
          shapes = [
            `The ${wname} is still lying with ${dead}. I know why nobody's taken it. I also know what it could do out there.`,
            `Still lying with ${dead}: the ${wname}. It feels wrong to touch it. It feels worse to leave it.`,
            `${dead}'s ${wname} is still lying with them. When we're ready to say it out loud, somebody should carry it again.`,
          ];
        } else if (kind === 'corpse-take') {
          // CORPSEGEAR (sim-corpsegear-b): the taker speaks, dead
          // and weapon named, grief/respect register. GRANTVOICE arm
          // widened 3 -> 6 shapes; marker phrases retained so the
          // inherited capture regexes still see every shape.
          if (!dead) return false;
          shapes = [
            `I took the ${wname} from beside ${dead}. Forgive me. I'll carry it the way you did — out front.`,
            `${dead}'s ${wname} is in my hands now. It should have stayed with them. It can't help them there. It can help us.`,
            `Off ${dead}'s hands, the ${wname}. I hate that I'm the one holding it. I won't waste what it cost.`,
            `I lifted the ${wname} from beside ${dead}. My hands shook doing it. They still do, holding it.`,
            `${dead}'s ${wname} is in my hands now, and I keep listening for them to ask for it back.`,
            `Off ${dead}'s hands, the ${wname} — taken, not inherited. There's a difference, and I feel every bit of it.`,
          ];
        } else if (kind === 'grant') {
          // GRANTVOICE: recipient speaks, item named, source opener
          // truthful, register tail by temperament. No effect claim:
          // what it does is learned by using it, not by receiving it.
          if (!ctx.speakerId) return false;
          // PRIZEORDER (sim-prizeorder-b, 2026-12-05): broadcast
          // opener names the sender the announcement named —
          // scholar announcement is the System pressing it into
          // your hands, villager announcement is a viewer sending
          // a gift; "They sent me" matched neither. Sender rides
          // ctx.sender ('system'|'viewer', default system).
          // PRIZEORDER=0 restores the exact old opener.
          const _poOff = (typeof process !== 'undefined' && process.env && process.env.PRIZEORDER === '0');
          const openers = {
            contest: `I won the ${wname}.`,
            broadcast: _poOff ? `They sent me the ${wname}.`
              : ctx.sender === 'viewer' ? `A viewer sent me the ${wname}.`
              : `The System sent me the ${wname}.`,
            kill: `I took the ${wname} off the body.`,
            fan: `The package held the ${wname}.`,
            arena: `They handed me the ${wname}.`,
          };
          const opener = openers[ctx.source] || null;
          if (!opener) return false;
          let temper = null;
          try { const p = this.getPerson ? this.getPerson(speakerId) : null;
            temper = p && p.personality && p.personality.temperament; } catch (e) {}
          // BROADCASTGRANT: arena weapons are mundane (spear/knife,
          // yours to keep) — grounded tails, no alien properties.
          const tails = ctx.source === 'arena' ? {
            wonder: [
              `Honest weight. Honest edge. Whatever's coming, it meets this first.`,
              `It feels like it was made for a hand. Mine, apparently.`,
              `No tricks in it. I like that. I can work with honest.`,
            ],
            fear: [
              `My hands won't steady. It isn't the weapon. It's what it's for.`,
              `They don't hand you this for nothing. Something's coming.`,
              `It scares me a little, how ready this feels. I'll carry it anyway.`,
            ],
            gratitude: [
              `Mine to keep, they said. I'll earn having it.`,
              `Thank you. Whoever's listening — thank you. I won't waste it.`,
              `I didn't expect this. Nobody expects this. I'll make it count for all of us.`,
            ],
          } : {
            wonder: [
              `Look at it. Whatever it does, it hums like it already knows.`,
              `I've never held anything like this. I don't want to put it down.`,
              `Feel that? It's warm. Nothing we make is warm like that.`,
            ],
            fear: [
              `I don't know what it wants from me yet. Things like this always want something.`,
              `My hands won't steady. What if I'm the wrong person to be holding this?`,
              `It scares me a little. I'll carry it anyway — but it scares me.`,
            ],
            gratitude: [
              `Me. They picked me. I'll earn having it.`,
              `Thank you. Whoever's listening — thank you. I won't waste it.`,
              `I didn't expect this. Nobody expects this. I'll make it count for all of us.`,
            ],
          };
          let register = null;
          if (['cautious', 'anxious', 'withdrawn', 'prickly'].includes(temper)) register = 'fear';
          else if (['warm', 'gentle', 'earnest'].includes(temper)) register = 'gratitude';
          else if (['bold', 'intense', 'restless', 'mischievous'].includes(temper)) register = 'wonder';
          else register = pick(['wonder', 'fear', 'gratitude']);
          shapes = tails[register].map(t => opener + ' ' + t);
          gv._pendingShapeKey = register;
        }
        if (!shapes) return false;
        // Shape rotation (grant + corpse-take): never re-pick the
        // speaker's last shape for that kind. Other kinds keep the
        // plain hash pick.
        let line = null;
        if (kind === 'corpse-take' || kind === 'grant') {
          st._gearVoiceShapes = st._gearVoiceShapes || {};
          const store = st._gearVoiceShapes[kind] = st._gearVoiceShapes[kind] || {};
          const last = store[speakerId];
          const candIdx = shapes.map((s, i) => i)
            .filter(i => (kind === 'grant' ? gv._pendingShapeKey + ':' + i : i) !== last);
          const idx = pick(candIdx.length ? candIdx : shapes.map((s, i) => i));
          store[speakerId] = kind === 'grant' ? gv._pendingShapeKey + ':' + idx : idx;
          gv._pendingShapeKey = null;
          line = shapes[idx];
        } else line = pick(shapes);
        this.say(`${sname}: "${line}"`);
        if (notice) { gv.notices++;
          if (gv._pendingKey) { gv.seen[gv._pendingKey] = day; gv._pendingKey = null; }
          if (gv._pendingKindKey) { gv.seen[gv._pendingKindKey] = day; gv._pendingKindKey = null; } }
        else if (kind === 'grant') gv.grants = (gv.grants | 0) + 1;
        else gv.events++;
        return true;
      } catch (e) { return false; }
    },

    // villagerGearDay(): daily, cheap, greedy. Every villager at home:
    //  1. wears the best of their own things (autoEquip) and fetches upgrades
    //     from their own stash;
    //  2. spares (weapons/armor carried but not worn) go to whoever gains
    //     most from them — nobody hoards what another needs more; worn gear
    //     is never taken;
    //  3. the village armory (deposited weapons — deposit is consent) goes to
    //     the biggest gains first, one per villager per day; the weapon they
    //     replace goes back on the pile.
    // Returns the number of items that changed hands.
    villagerGearDay() {
      const eq = EQ();
      if (!eq) return 0;
      let moved = 0;
      try {
        const v = this.state.village || {};
        const defs = this.data.items || [];
        const defOf = (id) => defs.find(d => d.id === id) || null;
        const idOf = (it) => (it && (it.itemId || it.id)) || it;
        const people = [];
        for (const rid of (v.roster || [])) {
          if (rid === this.villagerId) continue;
          if ((v.away || {})[rid]) continue;
          const p = this.getPerson ? this.getPerson(rid) : null;
          if (!p || p.dead) continue;
          people.push({ vid: rid, p });
        }
        const slotVal = (p, slot) => { const e = (p.equipped || {})[slot]; return e ? this._gearValue(defOf(e.itemId)) : 0; };
        // GEARACCESS (sim-gearaccess-b, census 2026-12-04): the scholar
        // is excluded from this daily gear pass, so tier>1 weapons that
        // land with the scholar (contest/broadcast/trade prizes, corpse
        // takes) pile up spare in the scholar pack — census: 69 of 123
        // tier>1 weapon grants went to the scholar, B-SCHOLAR-SPARE met
        // on 10/16 seeds, armory empty on every seed — while expedition
        // parties (villagers, never the scholar) fight tier-1. With
        // GEARACCESS=1 the scholar, at haven, deposits SPARE tier>1
        // weapons to the communal armory (deposit is consent, Steve
        // 2026-10-09; same entry/ledger shape as donateWeapon without
        // its tick cost, inside the daily pass), and step 3 below
        // distributes them biggest-gain first the same day. The
        // scholar keeps their equipped weapons plus the best pack
        // upgrade per weapon slot; bonded/keepsake pieces never move.
        // Env-gated OFF by default (browser has no process.env); off =
        // no writes, no RNG, byte-identical old behavior.
        try {
          let _gaOn = false;
          try { _gaOn = (typeof process !== 'undefined' && process.env && process.env.GEARACCESS === '1'); } catch (e2) {}
          if (_gaOn && (!this.playerAtHaven || this.playerAtHaven())) {
            const sch = this.state.scholar || {};
            const inv = sch.inventory || [];
            const tierOf = (d) => (d && (d.tier || d.lootTier || 1)) || 1;
            const isTierWeapon = (d) => !!(d && d.weapon && tierOf(d) > 1);
            // Keep the scholar's own best pack upgrade per slot.
            const keep = new Set();
            for (const wslot of ['melee', 'ranged']) {
              const worn = (sch.equipped || {})[wslot];
              const wornVal = worn ? this._gearValue(defOf(worn.itemId)) : 0;
              let bestIdx = -1, bestVal = wornVal;
              inv.forEach((it, idx) => {
                const d = defOf(idOf(it));
                if (!isTierWeapon(d) || eq.slotForItem(d) !== wslot) return;
                const val = this._gearValue(d);
                if (val > bestVal) { bestVal = val; bestIdx = idx; }
              });
              if (bestIdx >= 0) keep.add(bestIdx);
            }
            let pile = null;
            try { const st = this.stashState ? this.stashState() : null; pile = st && st.weapons; } catch (e2) {}
            if (pile) {
              for (let idx = inv.length - 1; idx >= 0; idx--) {
                if (keep.has(idx)) continue;
                const it = inv[idx];
                const d = defOf(idOf(it));
                if (!isTierWeapon(d)) continue;
                if (it && typeof it === 'object' && it.bonded) continue;
                if (this.isKeepsake && it && typeof it === 'object' && this.isKeepsake(it)) continue;
                inv.splice(idx, 1);
                pile.push({ itemId: d.id, name: (it && it.name) || d.name || d.id,
                  kg: (it && it.kg != null) ? it.kg : (d.kg || 0.3), units: (it && it.units) || 1 });
                try { if (this.stashLog) this.stashLog('give', d.name || d.id, 1); } catch (e2) {}
                v.gearAccessFires = (v.gearAccessFires || 0) + 1;
                moved++;
                try { this.say('You leave the ' + (d.name || d.id) + ' in the armory. It was gathering dust in your pack; someone who walks into the wild can use it.'); } catch (e2) {}
                try { this._gearVoice('deposit', { itemId: d.id, peopleIds: people.map(x => x.vid) }); } catch (e2) {}
                try { if (this.tele) this.tele('villager_gear', { item: d.id, via: 'scholar_spare' }); } catch (e2) {}
              }
            }
          }
        } catch (e) { warn('gearaccess scholar spare', e); }
        // 1. own things
        for (const { p } of people) {
          try {
            eq.autoEquip(p, defs);
            const stash = p.stashed || [];
            for (let i = stash.length - 1; i >= 0; i--) {
              const d = defOf(idOf(stash[i]));
              if (!d || !(d.weapon || d.armor)) continue;
              const slot = eq.slotForItem(d);
              if (!slot) continue;
              if (this._gearValue(d) > slotVal(p, slot)) {
                p.items = p.items || [];
                p.items.push(idOf(stash[i]));
                stash.splice(i, 1);
                eq.autoEquip(p, defs);
              }
            }
          } catch (e) { warn('gear own', e); }
        }
        // 2. spares to whoever gains most
        const spares = [];
        for (const { vid, p } of people) {
          const worn = new Set(Object.values(p.equipped || {}).map(e => e && e.itemId));
          const seenWorn = {};
          (p.items || []).forEach((it, idx) => {
            const id = idOf(it);
            const d = defOf(id);
            if (!d || !(d.weapon || d.armor) || d.class === 'sentimental') return;
            if (worn.has(id) && !seenWorn[id]) { seenWorn[id] = true; return; } // the worn copy stays
            const slot = eq.slotForItem(d);
            if (slot) spares.push({ from: vid, p, id, d, slot });
          });
        }
        for (const sp of spares) {
          let best = null;
          for (const { vid, p } of people) {
            if (vid === sp.from) continue;
            const gain = (this._gearValue(sp.d) - slotVal(p, sp.slot)) * this.villagerGearFit(vid, sp.id);
            if (gain > 0 && (!best || gain > best.gain)) best = { vid, p, gain };
          }
          const ownGain = this._gearValue(sp.d) - slotVal(sp.p, sp.slot);
          if (!best || ownGain >= best.gain) continue;
          const idx = (sp.p.items || []).findIndex(it => idOf(it) === sp.id);
          if (idx < 0) continue;
          sp.p.items.splice(idx, 1);
          best.p.items = best.p.items || [];
          best.p.items.push(sp.id);
          eq.autoEquip(best.p, defs);
          moved++;
          try { this._gearVoice('gift', { itemId: sp.id, speakerId: best.vid, giverId: sp.from }); } catch (e) {}
          try { this.tele('villager_gear', { vid: best.vid, item: sp.id, from: sp.from, via: 'gift' }); } catch (e) { warn('tele', e); }
        }
        // 3. the armory: biggest gains first, one per villager per day
        let pile = [];
        try { const st = this.stashState ? this.stashState() : null; pile = (st && st.weapons) || []; } catch (e) { warn('stashState', e); }
        if (pile.length) {
          const wants = [];
          for (const { vid, p } of people) {
            for (let i = 0; i < pile.length; i++) {
              const id = idOf(pile[i]);
              const d = defOf(id);
              if (!d || !d.weapon) continue;
              const slot = eq.slotForItem(d);
              const gain = (this._gearValue(d) - slotVal(p, slot)) * this.villagerGearFit(vid, id);
              if (gain > 0) wants.push({ vid, p, id, slot, gain });
            }
          }
          wants.sort((a, b) => b.gain - a.gain);
          const served = new Set();
          for (const w of wants) {
            if (served.has(w.vid)) continue;
            const idx = pile.findIndex(e => idOf(e) === w.id && (e.units || 1) > 0);
            if (idx < 0) continue;
            if (this._gearValue(defOf(w.id)) <= slotVal(w.p, w.slot)) continue;
            const ent = pile[idx];
            ent.units = (ent.units || 1) - 1;
            if (ent.units <= 0) pile.splice(idx, 1);
            try { if (this.stashLog) this.stashLog('take', w.id, 1, w.vid); } catch (e) { warn('stashLog', e); }
            const old = (w.p.equipped || {})[w.slot];
            w.p.items = w.p.items || [];
            w.p.items.push(w.id);
            if (old && old.itemId) {
              const oi = w.p.items.findIndex(it => idOf(it) === old.itemId);
              if (oi >= 0) {
                w.p.items.splice(oi, 1);
                const back = pile.find(e => idOf(e) === old.itemId);
                if (back) back.units = (back.units || 1) + 1; else pile.push({ itemId: old.itemId, units: 1 });
                try { if (this.stashLog) this.stashLog('deposit', old.itemId, 1, w.vid); } catch (e) { warn('stashLog', e); }
              }
            }
            eq.autoEquip(w.p, defs);
            served.add(w.vid);
            moved++;
            try { this._gearVoice('take', { itemId: w.id, speakerId: w.vid,
              equipped: !!((w.p.equipped || {})[w.slot] && (w.p.equipped || {})[w.slot].itemId === w.id) }); } catch (e) {}
            try { this.tele('villager_gear', { vid: w.vid, item: w.id, via: 'armory' }); } catch (e) { warn('tele', e); }
          }
        }
        // 3b. the armory — ARMOR (armorvillage 2026-10-23; LIVE-ENABLED by
        // fixall-armor round 3): the pile's deposited armor,
        // deposit-is-consent, mirrored exactly on the weapons pattern above:
        // biggest gains first, one per villager per day; the armor they
        // replace goes back on the pile. The ledger remembers the giver.
        // Formerly gated on ARMORVILLAGE=1, which no browser game can set
        // (no process.env there) — the same dead gate r2 removed from the
        // craft beat. The weapons pile above is ungated; armor now matches.
        try {
            let apile = [];
            try { const st2 = this.stashState ? this.stashState() : null; apile = (st2 && st2.armor) || []; } catch (e2) { warn('stashStateArmor', e2); }
            if (apile.length) {
              const wants = [];
              for (const { vid, p } of people) {
                for (let i = 0; i < apile.length; i++) {
                  const id = idOf(apile[i]);
                  const d = defOf(id);
                  if (!d || !d.armor) continue;
                  const slot = eq.slotForItem(d);
                  if (!slot) continue;
                  const gain = (this._gearValue(d) - slotVal(p, slot)) * this.villagerGearFit(vid, id);
                  if (gain > 0) wants.push({ vid, p, id, slot, gain });
                }
              }
              wants.sort((a, b) => b.gain - a.gain);
              const served = new Set();
              for (const w of wants) {
                if (served.has(w.vid)) continue;
                const idx = apile.findIndex(e => idOf(e) === w.id && (e.units || 1) > 0);
                if (idx < 0) continue;
                if (this._gearValue(defOf(w.id)) <= slotVal(w.p, w.slot)) continue;
                const ent = apile[idx];
                ent.units = (ent.units || 1) - 1;
                if (ent.units <= 0) apile.splice(idx, 1);
                try { if (this.stashLog) this.stashLog('take', w.id, 1, w.vid); } catch (e2) { warn('stashLog', e2); }
                const old = (w.p.equipped || {})[w.slot];
                w.p.items = w.p.items || [];
                w.p.items.push(w.id);
                if (old && old.itemId) {
                  const oi = w.p.items.findIndex(it => idOf(it) === old.itemId);
                  if (oi >= 0) {
                    w.p.items.splice(oi, 1);
                    const back = apile.find(e => idOf(e) === old.itemId);
                    if (back) back.units = (back.units || 1) + 1; else apile.push({ itemId: old.itemId, units: 1 });
                    try { if (this.stashLog) this.stashLog('deposit', old.itemId, 1, w.vid); } catch (e2) { warn('stashLog', e2); }
                  }
                }
                eq.autoEquip(w.p, defs);
                served.add(w.vid);
                moved++;
                try { this.tele('villager_gear', { vid: w.vid, item: w.id, via: 'armor_pile' }); } catch (e2) { warn('tele', e2); }
              }
            }
        } catch (e) { warn('gear armor pile', e); }
        // 3c. CORPSEGEAR (sim-corpsegear-b, 2026-12-05): corpse
        // tier>1 weapons were noticed weekly (gearvoice, 89 lines /
        // 8 seeds) but never taken — holders peak 1-3 vs corpse
        // pool 2-8. A person who sees a better weapon lying with a
        // dead comrade, and knows what it is, takes it, with
        // feeling. Perception/knowledge gate exactly as the corpse
        // notice below: takers are this pass's people (living,
        // non-scholar, at home, not away); corpses are unburied
        // person corpses AT the haven node only (wild corpses are
        // not perceivable from home, never scanned); weapon known
        // only from its def; unknown def / tier<=1 / sentimental /
        // bonded-or-keepsake corpse item never taken (the dead's
        // personal piece stays). Eligible: equipped weapon in that
        // slot strictly worse in tier (empty = 0) AND gear-value
        // gain > 0 (autoEquip then actually equips — no spoken
        // carry that didn't happen). Biggest gain x fit wins; at
        // most ONE take per day village-wide (somebody finally
        // does it while the village watches; pool drains over
        // days, not one silent sweep). Replaced weapon goes to
        // the armory pile (step-3 pattern — lesser steel stays
        // communal; swapping steel onto a body is ghoulish
        // bookkeeping), unless bonded/keepsake, then it stays in
        // the taker's items. Voiced via _gearVoice('corpse-take')
        // (grief register, dead named; GEARVOICE=0 silences the
        // line, take still happens). Default ON since
        // sim-corpseflip-b (single-lever flip pricing; combined
        // flip refused twice: sim-flipconfirm-b metric-broken
        // primary, sim-fliprejudge-b absolute guardrails lead +5):
        // on unless CORPSEGEAR=0 (unset/1/browser = on); =0
        // opt-out returns on the env read alone — zero state
        // reads/writes, zero RNG, byte-identical pre-flip off.
        try {
          let _cgOn = true;
          try { _cgOn = !(typeof process !== 'undefined' && process.env && process.env.CORPSEGEAR === '0'); } catch (e2) { _cgOn = true; }
          if (_cgOn && people.length) {
            const tierOf2 = (d) => (d && (d.tier || d.lootTier || 1)) || 1;
            const vh = this.state.village || {};
            const hx2 = (vh.px != null ? vh.px : 4), hy2 = (vh.py != null ? vh.py : 4);
            let bestCg = null;
            for (const c of ((typeof this.corpses === 'function' ? this.corpses() : []) || [])) {
              if (!c || c.buried || !c.node || c.node.x !== hx2 || c.node.y !== hy2) continue;
              if (typeof this.corpseIsPerson === 'function' && !this.corpseIsPerson(c)) continue;
              const cItems = c.items || [];
              for (let ci = 0; ci < cItems.length; ci++) {
                const it = cItems[ci];
                const cid = idOf(it);
                const d = defOf(cid);
                if (!d || !d.weapon || tierOf2(d) <= 1 || d.class === 'sentimental') continue;
                if (it && typeof it === 'object' && it.bonded) continue;
                if (this.isKeepsake && it && typeof it === 'object' && this.isKeepsake(it)) continue;
                const slot = eq.slotForItem(d);
                if (!slot) continue;
                for (const { vid, p } of people) {
                  const worn = (p.equipped || {})[slot];
                  const wornTier = worn ? tierOf2(defOf(worn.itemId)) : 0;
                  if (wornTier >= tierOf2(d)) continue;
                  const gain = (this._gearValue(d) - slotVal(p, slot)) * this.villagerGearFit(vid, cid);
                  if (gain > 0 && (!bestCg || gain > bestCg.gain))
                    bestCg = { vid, p, c, ci, id: cid, d, slot, gain };
                }
              }
            }
            if (bestCg) {
              const cItems = bestCg.c.items || [];
              // Re-verify the exact entry (nothing mutated since scan).
              if (idOf(cItems[bestCg.ci]) === bestCg.id) {
                const ent2 = cItems[bestCg.ci];
                if (ent2 && typeof ent2 === 'object' && (ent2.units || 1) > 1) ent2.units -= 1;
                else cItems.splice(bestCg.ci, 1);
                const old = (bestCg.p.equipped || {})[bestCg.slot];
                bestCg.p.items = bestCg.p.items || [];
                bestCg.p.items.push(bestCg.id);
                eq.autoEquip(bestCg.p, defs);
                if (old && old.itemId && old.itemId !== bestCg.id) {
                  const oldEnt = bestCg.p.items.find(x => idOf(x) === old.itemId);
                  const oldBonded = !!(oldEnt && typeof oldEnt === 'object' && oldEnt.bonded);
                  const oldKeep = !!(this.isKeepsake && oldEnt && typeof oldEnt === 'object' && this.isKeepsake(oldEnt));
                  if (!oldBonded && !oldKeep) {
                    const oi = bestCg.p.items.findIndex(x => idOf(x) === old.itemId);
                    if (oi >= 0) {
                      bestCg.p.items.splice(oi, 1);
                      let pile3 = null;
                      try { const st4 = this.stashState ? this.stashState() : null; pile3 = st4 && st4.weapons; } catch (e2) {}
                      if (pile3) {
                        const back = pile3.find(e => idOf(e) === old.itemId);
                        if (back) back.units = (back.units || 1) + 1;
                        else pile3.push({ itemId: old.itemId, units: 1 });
                        try { if (this.stashLog) this.stashLog('deposit', old.itemId, 1, bestCg.vid); } catch (e2) {}
                      } else bestCg.p.items.push(old.itemId);
                    }
                  }
                }
                moved++;
                let deadName2 = null;
                try { deadName2 = (bestCg.c.villagerId && typeof this.firstRef === 'function' ? this.firstRef(bestCg.c.villagerId) : null) || bestCg.c.name || null; } catch (e2) { deadName2 = bestCg.c.name || null; }
                try { this._gearVoice('corpse-take', { itemId: bestCg.id, speakerId: bestCg.vid, deadName: deadName2 }); } catch (e2) {}
                try { if (this.tele) this.tele('villager_gear', { vid: bestCg.vid, item: bestCg.id, via: 'corpse' }); } catch (e2) {}
              }
            }
          }
        } catch (e) { warn('corpsegear take', e); }
        // 4. GEARVOICE notices (sim-gearvoice-b): a tier>1 weapon
        // still on the armory pile after the pass, or lying with an
        // unburied person corpse at the haven node, gets noticed by
        // someone present (people list = at home, perceiving).
        // Corpse first (the sharper blank); the voice's own cadence
        // caps notices at 1/day. Wild corpses never scanned.
        try {
          const peopleIds = people.map(x => x.vid);
          let noticed = false;
          const v2 = this.state.village || {};
          const hx = (v2.px != null ? v2.px : 4), hy = (v2.py != null ? v2.py : 4);
          for (const c of ((typeof this.corpses === 'function' ? this.corpses() : []) || [])) {
            if (noticed) break;
            if (!c || c.buried || !c.node || c.node.x !== hx || c.node.y !== hy) continue;
            if (typeof this.corpseIsPerson === 'function' && !this.corpseIsPerson(c)) continue;
            for (const it of (c.items || [])) {
              const cid2 = idOf(it);
              const d2 = defOf(cid2);
              if (!d2 || !d2.weapon || ((d2.tier || d2.lootTier || 1)) <= 1) continue;
              let deadName = null;
              try { deadName = (c.villagerId && typeof this.firstRef === 'function' ? this.firstRef(c.villagerId) : null) || c.name || null; } catch (e2) { deadName = c.name || null; }
              if (this._gearVoice('corpse', { itemId: cid2, corpseId: c.id, deadName: deadName, peopleIds: peopleIds })) { noticed = true; break; }
            }
          }
          if (!noticed) {
            let pile2 = [];
            try { const st3 = this.stashState ? this.stashState() : null; pile2 = (st3 && st3.weapons) || []; } catch (e2) {}
            for (const ent of pile2) {
              const pid2 = idOf(ent);
              const d3 = defOf(pid2);
              if (!d3 || !d3.weapon || ((d3.tier || d3.lootTier || 1)) <= 1) continue;
              if ((ent.units || 1) <= 0) continue;
              if (this._gearVoice('spare', { itemId: pid2, peopleIds: peopleIds })) break;
            }
          }
        } catch (e) { warn('gearvoice notices', e); }
      } catch (e) { warn('villagerGearDay', e); }
      return moved;
    },

    // villagerBuildDay(): the daily tick (endDay, beside npcSynergyTick).
    villagerBuildDay() {
      try {
        // recruits who arrived after the first day get their first ability too
        try { if (this.grantVillagerKnacks) this.grantVillagerKnacks(); } catch (e) { warn('knacks', e); }
        this.villagerGearDay();
        // STASH-FETCH (sim-stashfetch-b 2026-10-30): the vessel's own
        // stashed weapons never reach the vessel's hands (see
        // vesselStashFetch) — offer the choice once a day, at haven,
        // from their own stash only.
        try { if (this.vesselStashFetch) this.vesselStashFetch(); } catch (e) { warn('stashfetch', e); }
        // ARMOR-FETCH (sim-armorfetch-b 2026-10-30): mirror of the weapon
        // fetch for armor — own stash only, one armor fetch per day.
        try { if (this.vesselArmorFetch) this.vesselArmorFetch(); } catch (e) { warn('armorfetch', e); }
        // ARMOR CRAFT (armorvillage 2026-10-23): NPC armor-craft beats —
        // villagers who demonstrably know an armor recipe sew for themselves.
        try { if (this.villagerArmorCraftDay) this.villagerArmorCraftDay(); } catch (e) { warn('armorcraft', e); }
        // WEAPON SELF-CRAFT (lootabilities-w3 2026-10-31, Arm 6): a
        // weaponless villager who personally knows a weapon recipe and
        // can reach the materials crafts up the spear/bow ladder and
        // equips it — self-seeking, modeled on the armor-craft beat.
        try { if (this.villagerWeaponCraftDay) this.villagerWeaponCraftDay(); } catch (e) { warn('weaponcraft', e); }
        // AMMO SELF-CRAFT (build-arrow-make 2026-11-01, Arm 5): a
        // bow/crossbow-carrier at home short of ammo crafts a batch
        // for themselves — the weapon-craft beat applied to arrows.
        try { if (this.villagerAmmoCraftDay) this.villagerAmmoCraftDay(); } catch (e) { warn('ammocraft', e); }
        // AMMO SHARED (w14 2026-12-23): the ones with the craft, and the
        // ones whose work took them past the stones, see to the others.
        try { if (this.havenAmmoShareDay) this.havenAmmoShareDay(); } catch (e) { warn('ammoshare', e); }
        const v = this.state.village || {};
        for (const rid of (v.roster || [])) {
          if (rid === this.villagerId) continue;
          const x = (v.npcXp || {})[rid];
          if (x && (x.sheets || []).length) this.villagerResolveLevelUps(rid);
        }
        // ONE SNARE KNOWLEDGE (villager-learning.js): knowsSnare and snare_wire agree before the lessons.
        try { if (this.syncSnareSkill) this.syncSnareSkill(); } catch (e) { warn('snare sync', e); }
        // SKILL LESSONS (skill-teaching.js): villagers teach each other human skills that fit their builds.
        if (this.villagerSkillLessonsDay) this.villagerSkillLessonsDay();

      } catch (e) { warn('villagerBuildDay', e); }
    },

    // noteNpcHideHandled(vid): the NPC half of the hide-handling beat
    // (gapscomp-hide 2026-10-30). The player's beat (corpses.js
    // noteHideHandled) teaches hide_armor L1 for HANDLING hide — the shape
    // suggests itself from the material. A villager who brings hide home
    // to the stash handled it the same way, so the stash inflow (storage.js
    // npcBatchTurn wrap) records them here, in the craft beat's own level
    // map (avCraft): L1, never lowering an earned L2. This is hide-only:
    // bark's discovery route is seeing a finished cuirass (wearing / the
    // old-cuirass beat), not handling bark — the asymmetry is the canon
    // one, extended to NPCs, not a second bark seed. Returns true when the
    // record is newly set, false when already known. Never throws.
    noteNpcHideHandled(vid) {
      try {
        if (!vid || vid === this.villagerId) return false;
        const v = this.state.village || {};
        v.avCraft = v.avCraft || {};
        const lv = v.avCraft[vid] = v.avCraft[vid] || {};
        if ((lv.hide_armor || 0) >= 1) return false;
        lv.hide_armor = 1;
        return true;
      } catch (e) { return false; }
    },

    // villagerArmorCraftDay(): NPC armor-craft beats (armorvillage 2026-10-23,
    // design calls #4-6). A villager at home who demonstrably knows an armor
    // recipe spends downtime sewing. KNOWLEDGE = demonstrated by wearing:
    // wearing bark_armor means bark_armor L1; wearing hide_armor means
    // hide_armor L1 (no new knowledge system — "if you don't know, it doesn't
    // show", and wearing it IS the showing). TAUGHT (build-armor-lesson
    // 2026-11-01): a taught avCraft level counts too, for both armors — a
    // taught villager knows the recipe even unworn. HIDE-HANDLED (gapscomp-hide
    // 2026-10-30): handling hide also counts, hide-only — a villager the
    // stash inflow recorded via noteNpcHideHandled knows hide_armor L1
    // (the NPC analogue of the player's hide-handling beat). Materials come from the communal
    // materials pile (bark/vine/hide already in MAT_DEFS; the
    // whittle-from-the-woodpile precedent covers communal-materials to
    // personal-gear). Odds mirror the player's craft() exactly: L1 35% blind
    // (materials at risk), L2+ 85%; a successful blind craft teaches L2 (the
    // PRACTICE rule). ≤1 attempt per villager per 3 days. The piece is THEIRS
    // (individual ownership) — it enters their spares, and villagerGearDay's
    // spares flow moves it to whoever gains most. Formerly gated on
    // ARMORVILLAGE=1; live-enabled by tackle-armor-r2 (see inside).
    // Returns the number of pieces crafted.
    villagerArmorCraftDay() {
      let made = 0;
      try {
        // LIVE ENABLE (tackle-armor-r2 2026-10-28): the ARMORVILLAGE
        // process-env gate is removed. It could never be set in the browser
        // game (no process.env there), so this beat — called every day by
        // villagerBuildDay — returned 0 in live play even with materials on
        // hand. The beat now runs exactly as it ran in flag-on sims; odds,
        // cooldown, knowledge and recipes are untouched. (The armory-pile
        // draw in villagerGearDay step 3b was live-enabled by fixall-armor
        // round 3 on the same argument; crafted pieces also reach others
        // through the ungated spares flow in step 2.)
        // Gated on ARMORVILLAGE=1 (control = no structure) — NO LONGER:
        // see live-enable note above.
        const v = this.state.village || {};
        const day = (this.state.scholar || {}).day || 0;
        const defs = this.data.items || [];
        const recipes = this.data.recipes || [];
        const eq = (typeof globalThis !== 'undefined' && globalThis.Scattering && globalThis.Scattering.equipment) || null;
        v.avCraft = v.avCraft || {};       // vid -> { recipeId: level }
        v.avCraftCd = v.avCraftCd || {};   // vid -> last attempt day
        const home = (v.roster || []).filter(id =>
          id !== this.villagerId && !((v.away || {})[id]) &&
          !(this.getPerson ? (this.getPerson(id) || {}).dead : false));
        for (const vid of home) {
          try {
            if ((v.avCraftCd[vid] || -99) > day - 3) continue; // ≤1 attempt / 3d
            const p = this.getPerson ? this.getPerson(vid) : null;
            if (!p) continue;
            // knowledge: demonstrated by wearing, plus hide handled
            // (gapscomp-hide: noteNpcHideHandled records a villager who
            // brought hide home — handling the material teaches its shape,
            // the NPC analogue of the player's hide-handling beat), plus
            // taught avCraft levels for both armors (build-armor-lesson).
            const wornIds = new Set(Object.values(p.equipped || {}).map(e => e && e.itemId).filter(Boolean));
            const known = [];
            if (wornIds.has('bark_armor')) known.push('bark_armor');
            if (wornIds.has('hide_armor')) known.push('hide_armor');
            // TAUGHT (build-armor-lesson 2026-11-01): a villager taught an armor
            // recipe to L2 knows it whether or not they wear a piece — hide
            // already read avCraft; bark did not, so a taught bark-maker
            // could never spend the lesson. Read both the same way.
            if (!known.includes('bark_armor') && ((v.avCraft[vid] || {}).bark_armor)) known.push('bark_armor');
            if (!known.includes('hide_armor') && ((v.avCraft[vid] || {}).hide_armor)) known.push('hide_armor');
            if (!known.length) continue;
            const lv = v.avCraft[vid] = v.avCraft[vid] || {};
            // pick the best-known recipe with materials on hand
            let pick = null;
            for (const rid of known) {
              const recipe = recipes.find(r => r.id === rid);
              if (!recipe || !recipe.materials) continue;
              const level = lv[rid] || 1;
              const mats = v.stash && v.stash.materials;
              let ok = true;
              for (const [m, need] of Object.entries(recipe.materials)) {
                if (((mats || {})[m] || 0) < need) { ok = false; break; }
              }
              if (!ok) continue;
              const prot = ((defs.find(d => d.id === rid) || {}).armor || {}).protection || 0;
              if (!pick || prot > pick.prot) pick = { rid, recipe, level, prot };
            }
            if (!pick) continue;
            v.avCraftCd[vid] = day;
            // honest take: communal materials, one craft's worth, narrated
            const mats = v.stash.materials;
            for (const [m, need] of Object.entries(pick.recipe.materials)) mats[m] -= need;
            // THE BENCH (villager-learning.js villagerCraftSucceeds, no coin): the recipe level, the hands and the attempts already made.
            const success = this.villagerCraftSucceeds ? this.villagerCraftSucceeds(vid, pick.rid, pick.level) : Math.random() < (pick.level >= 2 ? 0.85 : 0.35);
            let nm = 'Someone';
            try { nm = (this.firstRef ? this.firstRef(vid) : null) || p.name || 'Someone'; } catch (e) {}
            let atHaven = false;
            try { atHaven = this.playerAtHaven ? this.playerAtHaven() : false; } catch (e) {}
            const cdef = defs.find(d => d.id === pick.rid) || {};
            const pieceName = cdef.name || pick.recipe.name || pick.rid;
            if (!success) {
              try { if (this.tele) this.tele('armor_craft', { vid: vid, item: pick.rid, ok: false }); } catch (e) {}
              // SILENT-ARMOR-CRAFT DECISION (gap-batch 2026-11-03, item
              // 17): the craft speaks ONLY when you're home to witness
              // it, and stays silent when you're away — deliberately.
              // Standing intent, not a new rule: "If you don't know,
              // it doesn't show" (DIRECTIVES.md), and home narration
              // is presence-gated across systems (game.js
              // home_narration_presence: villageLives/ambientSocial/
              // firesideTeaching narrate only when playerAtHaven()).
              // The no-silent-actions rule is still honored: the
              // RESULT is visible (the piece enters spares, the spares
              // flow moves it to whoever gains most, the villager
              // wears it, and the tele event records it) — only the
              // unwitnessable moment stays silent. A failed craft is
              // witnessed when you're home:
              if (atHaven) { try { this.say(`${nm} spent the afternoon sewing, and the ${pieceName} came apart in their hands. The bark strips are wasted.`); } catch (e) {} }
              continue; // materials already consumed above — the woods keep them
            }
            if (pick.level < 2) lv[pick.rid] = 2; // PRACTICE: blind success teaches
            p.items = p.items || [];
            p.items.push({ itemId: pick.rid, name: cdef.name || pick.recipe.name || pick.rid,
              units: 1, kcalEach: 0, kg: cdef.kg || pick.recipe.kg || 0.5 });
            try { if (eq) eq.autoEquip(p, defs); } catch (e) {}
            made++;
            try { if (this.tele) this.tele('armor_craft', { vid: vid, item: pick.rid, ok: true }); } catch (e) {}
            if (atHaven) { try { this.say(`${nm} spent the afternoon at the workbench and sewed a ${pieceName} that holds together. ${nm} wears it now.`); } catch (e) {} }
          } catch (e) { warn('armorcraft one', e); }
        }
      } catch (e) { warn('villagerArmorCraftDay', e); }
      return made;
    },

    // villagerWeaponCraftDay(): VILLAGER SELF-CRAFT (lootabilities-w3
    // 2026-10-31, Arm 6). Today a weaponless villager only whittles a
    // stick (villagerGearUp's last resort in game.js); nobody crafts a
    // real weapon for themselves. This duty is the armor-craft beat
    // (villagerArmorCraftDay, above) and the pocket-ammo craft
    // (villagerPocketAmmo, game.js) applied to weapons: a WEAPONLESS
    // villager at home who PERSONALLY knows a weapon recipe and can
    // reach the materials crafts up the EXISTING recipe ladder —
    // spear first (hunting_spear, then fire_hardened_spear), then bow
    // (bow, then crude_bow) — and equips the result through autoEquip.
    // The ladder is a preference order for a villager with NO weapon
    // at all: the first rung they personally know and can pay for is
    // the one they make. (Slot note: items.json gives the spears
    // range 2, so equipment.js puts them in the ranged/reach slot —
    // the ladder follows the game's own classification, not slot
    // names.) Recipe costs come from recipes.json only; nothing
    // cheaper is invented.
    // KNOWLEDGE = the per-villager record v.weaponCraft[vid][recipeId]
    // (the ammoCraft/avCraft shape), seeded ONLY by the villager's own
    // hands: wearing, carrying or stashing the finished weapon teaches
    // L1 (the noteGearHandled rule — you have SEEN one up close), and a
    // successful blind (L1) craft teaches L2 (the PRACTICE rule, exactly
    // as craft() / villagerPocketAmmo). Odds mirror craft() exactly:
    // L1 35% blind (materials at risk), L2+ 85%. Materials come from
    // what the villager can reach at home: their own carried materials
    // first, then the communal camp pile (stashState().materials — the
    // whittle-from-the-woodpile / armor-craft communal-materials
    // precedent). At most 1 attempt per villager per 3 days (the
    // armor-craft cooldown). The sharpened-stick whittle fallback in
    // villagerGearUp is untouched: a villager with no knowledge or no
    // materials simply never attempts here, so the truly bare still
    // whittle. Scholar-driven crafting (the player's craft()) is
    // untouched. Returns the number of weapons crafted.
    // BOWCRAFT (sim-bowcraft-a, 2026-11-19, finding #2597; TURNED ON
    // 2026-11-19 by the 1815Z adoption — pilot BUILD-GO + confirm GO
    // on two fresh bands, no regression): the duty below always runs
    // now — (a) a villager with NO volley-capable ranged weapon is
    // served even when armed — a spear in the ranged slot is not a
    // ranged weapon (volleyWeaponOf, speargate #2590) — but an armed
    // villager crafts BOW rungs only, never a second spear; (b)
    // knowledge seeds from SEEING: a ladder weapon EQUIPPED by another
    // villager at home (same tile, visible in hand) teaches L1,
    // exactly as handling teaches — a bow in a pack or stash is not
    // seen. The seeing snapshot is taken before the loop, so a
    // same-day craft cannot seed a same-day attempt. Teaching a
    // recipe to someone who has never seen the weapon, and gossip
    // seeding, are NOT built here (design calls — see the prereg).
    // PERCEPTION LAW (Steve 2026-10-28): every input below is the
    // villager's OWN state or the camp pile they are standing at —
    // own equipped/carried/stashed gear (the weaponless check and the
    // knowledge seeding), own knowledge record, own carried materials,
    // the communal pile at home, and recipes.json (public recipe
    // data). The roster is iterated only to SCHEDULE each villager's
    // own decision (the villagerArmorCraftDay pattern); no villager's
    // decision reads another villager's knowledge or materials, and
    // no global "who is weaponless" list is built or consulted. The
    // ONE exception is BOWCRAFT seeing (above): a villager SEES the
    // weapon another villager at home has EQUIPPED — visible gear on
    // the same tile, not a roster read; a pack or stash is never seen.
    villagerWeaponCraftDay() {
      let made = 0;
      try {
        const v = this.state.village || {};
        const day = (this.state.scholar || {}).day || 0;
        const defs = this.data.items || [];
        const recipes = this.data.recipes || [];
        const eq = EQ();
        if (!eq) return 0;
        v.weaponCraft = v.weaponCraft || {};       // vid -> { recipeId: level }
        v.weaponCraftCd = v.weaponCraftCd || {};   // vid -> last attempt day
        const LADDER = ['hunting_spear', 'fire_hardened_spear', 'bow', 'crude_bow'];
        const BOW_RUNGS = ['bow', 'crude_bow'];
        // BOWCRAFT (sim-bowcraft-a, finding #2597): TURNED ON
        // 2026-11-19 (1815Z adoption: pilot + confirm GO) — the duty
        // is always on in live play now; the env gate is gone and
        // BOWCRAFT=1 is a no-op. Kept as a named local so the
        // seeing-snapshot and rung branches below read plainly.
        let bowcraftOn = true;
        const idOf = (it) => (it && (it.itemId || it.id)) || it;
        const defOf = (id) => defs.find(d => d.id === id) || null;
        const home = (v.roster || []).filter(id =>
          id !== this.villagerId && !((v.away || {})[id]) &&
          !(this.getPerson ? (this.getPerson(id) || {}).dead : false));
        // BOWCRAFT SEEING SNAPSHOT: the ladder rungs EQUIPPED by
        // anyone at home right now — visible in hand on the same
        // tile. Taken before the loop, so a craft made during this
        // duty call cannot seed an attempt later in the same call.
        // A bow in a pack or stash is not seen; only equipped gear.
        const seenRungs = [];
        if (bowcraftOn) {
          for (const hid of home) {
            try {
              const hp = this.getPerson ? this.getPerson(hid) : null;
              if (!hp) continue;
              for (const e of Object.values(hp.equipped || {})) {
                const eid = e && (e.itemId || e.id);
                if (eid && LADDER.indexOf(eid) >= 0 && seenRungs.indexOf(eid) === -1) seenRungs.push(eid);
              }
            } catch (e) {}
          }
        }
        // BOWKNOW (sim-bowknow-a, finding #2590): MENTORING. A
        // villager at home who KNOWS the bow (lv[bow] >= 1 in their
        // own record) can show a spear-holder how it is strung.
        // Knowledge, unlike a bow, does not go away on expedition,
        // so a knower at home teaches where seeing cannot reach:
        // spear-holders never handled a bow, so they never learned
        // it, and no bow is ever equipped at home on their day.
        // One learner per mentor per duty day, spear-holders only
        // (armed but no volley-capable ranged weapon); the learner
        // still needs materials and still faces the blind 35%
        // craft roll — knowledge opens the door, it hands them no
        // bow. Off = no teaching (old behavior, byte-identical).
        // Mentors are read from the records as they stand BEFORE
        // today's seeing seeding — a villager taught today teaches
        // tomorrow, the same rule as the snapshot (a craft made
        // during this call cannot seed an attempt later in it).
        // On in play (w14 2026-12-23, ledger C17); BOWKNOW=0 turns
        // it off for a measurement's control leg.
        let bowknowOn = true;
        try { bowknowOn = !(typeof process !== 'undefined' && process.env && process.env.BOWKNOW === '0'); } catch (e) {}
        if (bowknowOn) {
          try {
            const mentors = [];
            const learners = [];
            for (const hid of home) {
              try {
                const hp = this.getPerson ? this.getPerson(hid) : null;
                if (!hp) continue;
                if ((((v.weaponCraft || {})[hid] || {}).bow || 0) >= 1) { mentors.push(hid); continue; }
                let hasVolley = false;
                try { hasVolley = !!(eq.volleyWeaponOf && eq.volleyWeaponOf(hp, defs)); } catch (e2) {}
                if (!hasVolley) {
                  hasVolley = (hp.items || []).some(e => { const d = defOf(idOf(e)); return d && d.weapon && d.weapon.ammo; });
                }
                if (hasVolley) continue;
                const armed = ((eq.weaponBonusOf ? (eq.weaponBonusOf(hp, defs, 'melee') || 0) + (eq.weaponBonusOf(hp, defs, 'ranged') || 0) : 0) > 0) ||
                  (hp.items || []).some(e => { const d = defOf(idOf(e)); return d && d.weapon; });
                if (!armed) continue;
                learners.push(hid);
              } catch (e2) {}
            }
            const pairs = Math.min(mentors.length, learners.length);
            if (pairs > 0) {
              let atHaven = false;
              try { atHaven = this.playerAtHaven ? this.playerAtHaven() : false; } catch (e2) {}
              for (let i = 0; i < pairs; i++) {
                const mvid = mentors[i], lvid = learners[i];
                const llv = v.weaponCraft[lvid] = v.weaponCraft[lvid] || {};
                if ((llv.bow || 0) >= 1) continue;
                llv.bow = 1;
                try { if (this.tele) this.tele('weapon_teach', { vid: lvid, by: mvid, item: 'bow' }); } catch (e2) {}
                if (atHaven) {
                  try {
                    const mn = (this.firstRef ? this.firstRef(mvid) : null) || (this.getPerson(mvid) || {}).name || 'Someone';
                    const ln = (this.firstRef ? this.firstRef(lvid) : null) || (this.getPerson(lvid) || {}).name || 'Someone';
                    this.say(mn + ' showed ' + ln + ' how a bow is strung, hands moving slow so the lesson sticks. ' + ln + ' can try one now.');
                  } catch (e2) {}
                }
              }
            }
          } catch (e) { warn('weaponcraft teach', e); }
        }
        for (const vid of home) {
          try {
            const p = this.getPerson ? this.getPerson(vid) : null;
            if (!p) continue;
            const lv = v.weaponCraft[vid] = v.weaponCraft[vid] || {};
            // KNOWLEDGE SEEDING (own hands only): a finished ladder
            // weapon they wear, carry or keep in their own stash has
            // been SEEN up close — L1, recorded in their own record.
            const ownGear = []
              .concat(Object.values(p.equipped || {}).map(e => e && e.itemId).filter(Boolean))
              .concat((p.items || []).map(idOf).filter(Boolean))
              .concat((p.stashed || []).map(idOf).filter(Boolean));
            for (const rid of LADDER) {
              if ((lv[rid] || 0) < 1 && ownGear.indexOf(rid) >= 0) lv[rid] = 1;
            }
            // BOWCRAFT SEEING: a ladder weapon equipped by another
            // villager at home is SEEN up close — L1, same rule as
            // handling. Only when BOWCRAFT is on; off = the old
            // handling-only seeding above.
            if (bowcraftOn) {
              for (const rid of seenRungs) {
                if ((lv[rid] || 0) < 1) lv[rid] = 1;
              }
            }
            if ((v.weaponCraftCd[vid] || -99) > day - 3) continue; // ≤1 attempt / 3d
            try { eq.autoEquip(p, defs); } catch (e) {}
            // WEAPONLESS: no weapon in either hand and none in their
            // pack. Already armed -> no craft (they are not the bare
            // villager this duty exists for).
            const armed = ((eq.weaponBonusOf ? (eq.weaponBonusOf(p, defs, 'melee') || 0) + (eq.weaponBonusOf(p, defs, 'ranged') || 0) : 0) > 0) ||
              (p.items || []).some(e => { const d = defOf(idOf(e)); return d && d.weapon; });
            // BOWCRAFT: a villager with no volley-capable ranged
            // weapon is served even when armed — a spear in the
            // ranged slot is not a ranged weapon (volleyWeaponOf).
            // Armed-but-ranged-less villagers craft BOW rungs only;
            // weaponless villagers keep the full ladder. A villager
            // holding a volley weapon is still skipped. Off = the
            // old weaponless-only rule.
            let rungs = LADDER;
            if (bowcraftOn) {
              let hasVolley = false;
              try { hasVolley = !!(eq.volleyWeaponOf && eq.volleyWeaponOf(p, defs)); } catch (e) {}
              if (!hasVolley) {
                hasVolley = (p.items || []).some(e => { const d = defOf(idOf(e)); return d && d.weapon && d.weapon.ammo; });
              }
              if (hasVolley) continue;
              if (armed) rungs = BOW_RUNGS;
            } else if (armed) continue;
            // their own carried materials: pack entries carrying a
            // material key (the craft() matching rule), never gear
            const isMatEntry = (e, mat) => {
              if (typeof e === 'string') return e === mat;
              if (!e) return false;
              if (e.material === mat) return true;
              if (e.itemId === mat) { const d = defOf(mat); return !(d && (d.weapon || d.armor)); }
              return false;
            };
            const ownMat = (mat) => {
              let n = 0;
              for (const e of (p.items || [])) if (isMatEntry(e, mat)) n += (typeof e === 'string') ? 1 : (e.units || 1);
              return n;
            };
            // the camp pile, reachable because the villager is at home
            let mats = null;
            try { const st = this.stashState ? this.stashState() : null; mats = (st && st.materials) || null; } catch (e) { warn('weaponcraft stash', e); }
            if (!mats) mats = (v.stash && v.stash.materials) || {};
            // first ladder rung whose recipe they personally know and
            // whose materials they can reach (BOWCRAFT: an armed
            // but ranged-less villager only considers bow rungs)
            let pick = null;
            for (const rid of rungs) {
              const recipe = recipes.find(r => r.id === rid);
              if (!recipe || !recipe.materials) continue;
              const level = lv[rid] || 0;
              if (level < 1) continue; // no knowledge -> no craft
              let ok = true;
              for (const [m, need] of Object.entries(recipe.materials)) {
                if (ownMat(m) + (mats[m] || 0) < need) { ok = false; break; }
              }
              if (!ok) continue; // no materials -> no craft
              pick = { rid, recipe, level };
              break;
            }
            if (!pick) continue;
            v.weaponCraftCd[vid] = day;
            // honest take: own carried materials first, then the pile
            for (const [m, need] of Object.entries(pick.recipe.materials)) {
              let left = need;
              const items = p.items || [];
              for (let i = items.length - 1; i >= 0 && left > 0; i--) {
                if (!isMatEntry(items[i], m)) continue;
                const have = (typeof items[i] === 'string') ? 1 : (items[i].units || 1);
                const take = Math.min(have, left);
                left -= take;
                if (typeof items[i] === 'string') items.splice(i, 1);
                else { items[i].units = have - take; if (items[i].units <= 0) items.splice(i, 1); }
              }
              if (left > 0) {
                mats[m] = (mats[m] || 0) - left;
                try { if (this.stashLog) this.stashLog('take', m, left, vid); } catch (e2) {}
              }
            }
            // THE BENCH (villager-learning.js villagerCraftSucceeds, no coin): the recipe level, the hands and the attempts already made.
            const success = this.villagerCraftSucceeds ? this.villagerCraftSucceeds(vid, pick.rid, pick.level) : Math.random() < (pick.level >= 2 ? 0.85 : 0.35);
            let nm = 'Someone';
            try { nm = (this.firstRef ? this.firstRef(vid) : null) || p.name || 'Someone'; } catch (e) {}
            let atHaven = false;
            try { atHaven = this.playerAtHaven ? this.playerAtHaven() : false; } catch (e) {}
            const cdef = defOf(pick.rid) || {};
            const pieceName = cdef.name || pick.recipe.name || pick.rid;
            if (!success) {
              try { if (this.tele) this.tele('weapon_craft', { vid: vid, item: pick.rid, ok: false }); } catch (e) {}
              // no silent actions: a failed craft is witnessed when you're home
              if (atHaven) { try { this.say(`${nm} spent the afternoon at the workbench, and the ${pieceName} came apart in their hands. The materials are wasted.`); } catch (e) {} }
              continue; // materials already consumed above — the woods keep them
            }
            if (pick.level < 2) lv[pick.rid] = 2; // PRACTICE: blind success teaches
            p.items = p.items || [];
            p.items.push({ itemId: pick.rid, name: cdef.name || pick.recipe.name || pick.rid,
              units: 1, kcalEach: 0, kg: cdef.kg || pick.recipe.kg || 0.5 });
            try { eq.autoEquip(p, defs); } catch (e) {}
            made++;
            try { if (this.tele) this.tele('weapon_craft', { vid: vid, item: pick.rid, ok: true }); } catch (e) {}
            if (atHaven) { try { this.say(`🗡️ ${nm} spent the afternoon at the workbench and made a ${pieceName} — and carries it now, their own work in their own hands.`); } catch (e) {} }
          } catch (e) { warn('weaponcraft one', e); }
        }
      } catch (e) { warn('villagerWeaponCraftDay', e); }
      return made;
    },

    // villagerAmmoCraftDay(): ARCHER ARROW-MAKING (build-arrow-make
    // 2026-11-01, Arm 5). The blank: bows with NO arrows in 24/65
    // wave-4 fights, volley 0% (1415Z ammo census). The volley engine
    // already fires when the fighter CARRIES matching ammo, and
    // villagerPocketAmmo already crafts arrows at DEPARTURE — but a
    // bow-carrier who never departs (home defense, a failed 35%
    // blind departure craft, arrows spent in an earlier fight)
    // reaches a fight arrowless, and nothing at home ever re-arms
    // them. This duty is the weapon self-craft beat
    // (villagerWeaponCraftDay, above) applied to ammunition: a
    // bow/crossbow-carrier AT HOME carrying fewer than one batch
    // (5, the recipe's makesUnits; the volley caps at 4 shots per
    // fight) crafts one batch from their own carried materials
    // first, then the communal camp pile, using the EXISTING
    // arrow/bolt recipes and the player's craft odds exactly
    // (blind 35%, learned 85%; a blind success teaches, the
    // PRACTICE rule). Knowledge is the SHARED v.ammoCraft record
    // villagerPocketAmmo already writes — carrying the weapon IS
    // the showing, so no new knowledge system. At most 1 attempt
    // per villager per 3 days (the weapon-craft cooldown), so a
    // failed blind craft cannot drain the pile day after day.
    // REJECTED: fight-entry top-up — fieldFight deliberately gears
    // up acquire=false ("a fighter doesn't whittle a spear
    // mid-fight"); a fighter far from home cannot honestly spend
    // pile materials. This beat fires only at home, standing at
    // the pile. Spear-carriers fall out honestly: spear defs carry
    // no weapon.ammo, so the ammo check skips them.
    // PERCEPTION LAW (Steve 2026-10-28): every input below is the
    // villager's OWN state or the camp pile they are standing at —
    // own equipped/carried gear, own carried materials, the
    // communal pile at home, and recipes.json (public recipe
    // data). The roster is iterated only to SCHEDULE each
    // villager's own decision (the villagerWeaponCraftDay pattern);
    // no villager's decision reads another villager's gear,
    // knowledge or materials, and no global "who is arrowless"
    // list is built or consulted. Returns the number of batches
    // successfully crafted.
    // CAVEAT (volleyfix): perfect ammo alone is only ~2% of a
    // wave-4 beast's HP — this restores a verb, it does not claim
    // to fix lethality.
    villagerAmmoCraftDay() {
      let made = 0;
      try {
        const v = this.state.village || {};
        const day = (this.state.scholar || {}).day || 0;
        const defs = this.data.items || [];
        const recipes = this.data.recipes || [];
        const eq = EQ();
        if (!eq) return 0;
        v.ammoCraft = v.ammoCraft || {};       // vid -> { ammoId: level } (shared with villagerPocketAmmo)
        v.arrowCraftCd = v.arrowCraftCd || {}; // vid -> last attempt day
        const CAP = 5; // one recipe batch; the volley caps at 4 shots per fight
        const idOf = (it) => (it && (it.itemId || it.id)) || it;
        const defOf = (id) => defs.find(d => d.id === id) || null;
        const home = (v.roster || []).filter(id =>
          id !== this.villagerId && !((v.away || {})[id]) &&
          !(this.getPerson ? (this.getPerson(id) || {}).dead : false));
        for (const vid of home) {
          try {
            const p = this.getPerson ? this.getPerson(vid) : null;
            if (!p) continue;
            if ((v.arrowCraftCd[vid] || -99) > day - 3) continue; // ≤1 attempt / 3d
            try { eq.autoEquip(p, defs); } catch (e) {}
            // RANGED WEAPON: the equipped ranged weapon (autoEquip
            // above seats a carried bow). Spears carry no ammo id
            // and fall out at the ammo check below.
            let rw = null;
            try { rw = (eq.rangedWeaponOf ? eq.rangedWeaponOf(p, defs) : null) || null; } catch (e) {}
            if (!rw) rw = (p.equipped || {}).ranged || null;
            if (!rw) continue;
            const rwId = rw.itemId || rw.id;
            const rdef = defOf(rwId);
            const ammoId = (rdef && rdef.weapon && rdef.weapon.ammo) || null;
            if (!ammoId || (ammoId !== 'arrow' && ammoId !== 'bolt')) continue;
            // ALREADY STOCKED: a full batch covers a fight plus a spare
            const carried = () => {
              let n = 0;
              for (const e of (p.items || [])) {
                const eid = (typeof e === 'string') ? e : (e && (e.itemId || e.id || e.material));
                if (eid === ammoId) n += (typeof e === 'string') ? 1 : (e.units || 1);
              }
              return n;
            };
            if (carried() >= CAP) continue;
            const recipe = recipes.find(r => r.id === ammoId);
            if (!recipe || !recipe.materials) continue;
            // their own carried materials: pack entries carrying a
            // material key (the craft() matching rule), never gear
            const isMatEntry = (e, mat) => {
              if (typeof e === 'string') return e === mat;
              if (!e) return false;
              if (e.material === mat) return true;
              if (e.itemId === mat) { const d = defOf(mat); return !(d && (d.weapon || d.armor)); }
              return false;
            };
            const ownMat = (mat) => {
              let n = 0;
              for (const e of (p.items || [])) if (isMatEntry(e, mat)) n += (typeof e === 'string') ? 1 : (e.units || 1);
              return n;
            };
            // the camp pile, reachable because the villager is at home
            let mats = null;
            try { const st = this.stashState ? this.stashState() : null; mats = (st && st.materials) || null; } catch (e) { warn('ammocraft stash', e); }
            if (!mats) mats = (v.stash && v.stash.materials) || {};
            let ok = true;
            for (const [m, need] of Object.entries(recipe.materials)) {
              if (ownMat(m) + (mats[m] || 0) < need) { ok = false; break; }
            }
            if (!ok) continue; // no materials -> no craft, no cooldown spent
            v.arrowCraftCd[vid] = day;
            // honest take: own carried materials first, then the pile
            for (const [m, need] of Object.entries(recipe.materials)) {
              let left = need;
              const items = p.items || [];
              for (let i = items.length - 1; i >= 0 && left > 0; i--) {
                if (!isMatEntry(items[i], m)) continue;
                const have = (typeof items[i] === 'string') ? 1 : (items[i].units || 1);
                const take = Math.min(have, left);
                left -= take;
                if (typeof items[i] === 'string') items.splice(i, 1);
                else { items[i].units = have - take; if (items[i].units <= 0) items.splice(i, 1); }
              }
              if (left > 0) {
                mats[m] = (mats[m] || 0) - left;
                try { if (this.stashLog) this.stashLog('take', m, left, vid); } catch (e2) {}
              }
            }
            const lv = v.ammoCraft[vid] = v.ammoCraft[vid] || {};
            const level = lv[ammoId] || 1; // carrying the weapon IS the showing (pocketAmmo rule)
            // THE BENCH (villager-learning.js villagerCraftSucceeds, no coin): the recipe level, the hands and the attempts already made.
            const success = this.villagerCraftSucceeds ? this.villagerCraftSucceeds(vid, ammoId, level) : Math.random() < (level >= 2 ? 0.85 : 0.35);
            let nm = 'Someone';
            try { nm = (this.firstRef ? this.firstRef(vid) : null) || p.name || 'Someone'; } catch (e) {}
            let atHaven = false;
            try { atHaven = this.playerAtHaven ? this.playerAtHaven() : false; } catch (e) {}
            const adef = defOf(ammoId) || {};
            const ammoName = adef.name || recipe.name || ammoId;
            if (!success) {
              try { if (this.tele) this.tele('ammo_craft', { vid: vid, item: ammoId, ok: false }); } catch (e) {}
              // no silent actions: a failed craft is witnessed when you're home
              if (atHaven) { try { this.say(`${nm} spent the afternoon at the workbench, and the ${ammoName} came apart in their hands. The materials are wasted.`); } catch (e) {} }
              continue; // materials already consumed above — the woods keep them
            }
            if (level < 2) lv[ammoId] = 2; // PRACTICE: blind success teaches
            const madeN = recipe.makesUnits || 1;
            let placed = false;
            for (const e of (p.items || [])) {
              if (e && typeof e !== 'string' && (e.itemId === ammoId || e.id === ammoId || e.material === ammoId)) {
                e.units = (e.units || 1) + madeN; placed = true; break;
              }
            }
            if (!placed) {
              p.items = p.items || [];
              p.items.push({ itemId: ammoId, material: ammoId, units: madeN, name: ammoName, kcalEach: 0, kg: adef.kg || 0.1 });
            }
            made++;
            try { if (this.tele) this.tele('ammo_craft', { vid: vid, item: ammoId, ok: true }); } catch (e) {}
            if (atHaven) { try { this.say(`${nm} spent the afternoon at the workbench and made ${madeN} ${ammoName} — and carries them now, their own work in their own hands.`); } catch (e) {} }
          } catch (e) { warn('ammocraft one', e); }
        }
      } catch (e) { warn('villagerAmmoCraftDay', e); }
      return made;
    },

    // havenAmmoShareDay(): Haven's own source of ammunition (ledger C17).
    // The duty above arms only the archer who makes the arrows. Here the
    // people at home see to whoever is standing there with an empty weapon,
    // the bearer included:
    //  - a FLETCHER is someone who has made good arrows or bolts before
    //    (v.ammoCraft level 2) or whose hands know wood (woodcraft). They work
    //    from Haven's pile, on the archer's own recipe and cooldown, and the
    //    batch succeeds or fails by the same bench (villagerCraftSucceeds, no
    //    coin). Nobody learns the craft on other people's wood: a first try
    //    spends the pile and holds up the archer who would have learned it;
    //  - STONES come from whoever's work took them to the creek, the forage
    //    ground or the diggings that day (v.workTag): a handful for a sling.
    // Who gets them is who they like best of the people they can see; nobody
    // makes for someone they cannot stand (haven-work.json ammoShare). The bearer does nothing for it but
    // be there and be on good terms. Returns what was given.
    havenAmmoShareDay() {
      const given = [];
      const v = this.state.village || {};
      const day = (this.state.scholar || {}).day || 0;
      const defs = this.data.items || [];
      const cfg = (this.data.havenWork || {}).ammoShare; // haven-work.json
      if (!cfg) return given;
      const defOf = (e) => { const id = e && (e.itemId || e.id || (typeof e === 'string' ? e : null)); return id ? defs.find(d => d.id === id) : null; };
      const unitsOf = (list, mat) => (list || []).reduce((n, e) => n + ((e && (e.material || e.itemId || e.id || e)) === mat ? (e.units == null ? 1 : e.units) : 0), 0);
      const me = this.villagerId;
      let atHaven = false;
      try { atHaven = !!(this.playerAtHaven && this.playerAtHaven()); } catch (e) { warn('ammoshare where', e); }
      const home = (v.roster || []).filter(id => id !== me && !(v.away || {})[id] && !((this.getPerson(id) || { dead: true }).dead));
      // Who can be seen with an empty weapon, and what it takes.
      const need = {};
      const look = (id, worn, pack) => {
        for (const e of Object.values(worn || {}).concat(pack || [])) {
          const mat = ((defOf(e) || {}).weapon || {}).ammo;
          if (!mat || !cfg.batch[mat]) continue;
          if (unitsOf(pack, mat) < cfg.short) (need[id] = need[id] || new Set()).add(mat);
        }
      };
      if (atHaven && !this.over) look(me, this.state.scholar.equipped, this.state.scholar.inventory);
      for (const id of home) { const p = this.getPerson(id); look(id, p.equipped, p.items); }
      if (!Object.keys(need).length) return given;
      const regard = (from, to) => (to === me ? ((v.trust || {})[from] == null ? 10 : v.trust[from]) : this.pairAffinity(from, to));
      // The best-liked person who lacks one of these; none they cannot stand.
      const pickFor = (from, mats) => {
        let best = null;
        for (const [id, set] of Object.entries(need)) {
          const mat = id === from ? null : mats.find(m => set.has(m));
          if (!mat) continue;
          const r = regard(from, id);
          if (r >= cfg.regardMin && (!best || r > best.r)) best = { id, mat, r };
        }
        return best;
      };
      const name = (id) => (this.firstRef ? this.firstRef(id) : null) || (this.getPerson(id) || {}).name || 'Someone';
      const Name = (id) => { const n = String(name(id)); return n.charAt(0).toUpperCase() + n.slice(1); };
      const give = (from, to, mat, how) => {
        const n = cfg.batch[mat], d = defOf(mat) || {};
        if (to === me && mat === 'stone') this.addMaterial('stone', n);
        else {
          const pack = to === me ? (this.state.scholar.inventory = this.state.scholar.inventory || []) : ((p) => (p.items = p.items || []))(this.getPerson(to));
          const row = pack.find(e => e && typeof e !== 'string' && (e.material || e.itemId || e.id) === mat);
          if (row) row.units = (row.units == null ? 1 : row.units) + n;
          else pack.push({ itemId: mat, material: mat, units: n, name: d.name || (mat === 'stone' ? 'Stone' : mat), kcalEach: 0, kg: d.kg || (mat === 'stone' ? 0.3 : 0.1) });
        }
        need[to].delete(mat);
        given.push({ from, to, mat, n, how });
        try { this.tele('ammo_share', { from, to: to === me ? 'player' : to, item: mat, n, how }); } catch (e) { warn('ammoshare tele', e); }
        if (!atHaven) return;
        if (how === 'stones') this.say(to === me ? `${Name(from)} empties a pocket into your hands: ${n} smooth stones. "Saw them and thought of your sling."` : `${Name(from)} drops ${n} smooth stones by ${name(to)}'s sling and goes to wash up.`);
        else this.say(to === me ? `${Name(from)} has been at the workbench. ${n} ${mat === 'bolt' ? 'bolts' : 'arrows'}, still smelling of cut wood, and they are for you. "You were about out."` : `${Name(from)} hands ${name(to)} ${n} new ${mat === 'bolt' ? 'bolts' : 'arrows'} across the workbench.`);
      };
      v.arrowCraftCd = v.arrowCraftCd || {};
      v.ammoCraft = v.ammoCraft || {};
      for (const vid of home) {
        try {
          // Stones: picked up on the way back from the day's work.
          const w = (v.workTag || {})[vid];
          if (w && w.day >= day - 1 && cfg.stoneWork.indexOf(w.task) >= 0) {
            const to = pickFor(vid, ['stone']);
            if (to) { give(vid, to.id, 'stone', 'stones'); continue; }
          }
          if ((v.arrowCraftCd[vid] || -99) > day - 3) continue;
          const lv = v.ammoCraft[vid] || {};
          const wood = this.npcSkillLevel ? this.npcSkillLevel(vid, 'woodcraft') : 0;
          const can = ['arrow', 'bolt'].filter(m => (lv[m] || 0) >= 2 || wood > 0);
          const to = can.length ? pickFor(vid, can) : null;
          if (!to) continue;
          const recipe = (this.data.recipes || []).find(r => r.id === to.mat);
          const st = this.stashState ? this.stashState() : null;
          const mats = (st && st.materials) || null;
          if (!recipe || !mats || Object.entries(recipe.materials).some(([m, n]) => (mats[m] || 0) < n)) continue;
          for (const [m, n] of Object.entries(recipe.materials)) {
            mats[m] -= n;
            try { if (this.stashLog) this.stashLog('take', m, n, vid); } catch (e) { warn('ammoshare log', e); }
          }
          v.arrowCraftCd[vid] = day;
          const ok = this.villagerCraftSucceeds(vid, to.mat, 2);
          try { this.tele('ammo_craft', { vid, item: to.mat, ok }); } catch (e) { warn('ammoshare tele', e); }
          if (!ok) {
            if (atHaven) this.say(`${Name(vid)} split two shafts trying to make ${to.mat === 'bolt' ? 'bolts' : 'arrows'} for ${to.id === me ? 'you' : name(to.id)}. "Next ones will be straighter."`);
            continue;
          }
          (v.ammoCraft[vid] = lv)[to.mat] = 2;
          give(vid, to.id, to.mat, 'bench');
        } catch (e) { warn('ammoshare one', e); }
      }
      return given;
    },
  };

  Object.assign(Game, methods);

  // WATCHING IT USED (parity 2026-10-14): when the bearer uses an ability,
  // the party beside them sees what it does (L2). useAbility/activateAbility
  // load after this module (abilityActions.js), so the wrap installs on the
  // first newGame/load — always before play.
  let _witnessWrapped = false;
  function installWitnessWraps(G) {
    if (_witnessWrapped) return;
    _witnessWrapped = true;
    for (const fn of ['useAbility', 'activateAbility']) {
      const orig = G[fn];
      if (typeof orig !== 'function') { warn(fn + ' missing: the party cannot witness abilities'); continue; }
      G[fn] = function (id) {
        const r = orig.apply(this, arguments);
        try {
          if (r !== false && r != null && this.npcWitnessAbility && this.partyMembers) {
            const aid = String(id || '').split('.')[0];
            this.npcWitnessAbility(aid, this.partyMembers(), this.villagerId);
          }
        } catch (e) { warn('witness', e); }
        return r;
      };
    }
  }
  for (const entry of ['newGame', 'load']) {
    const orig = Game[entry];
    if (typeof orig !== 'function') { warn(entry + ' missing'); continue; }
    Game[entry] = function () {
      try { installWitnessWraps(this); } catch (e) { warn('install witness', e); }
      return orig.apply(this, arguments);
    };
  }
})();
