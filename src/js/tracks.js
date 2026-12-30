// @ontology
// system: tracks
// description: ONE progression system for the player and villagers (Steve 2026-10-14: "I think we need to sync the player and villager system. But the villager system sounds like the better model."). Five tracks (combat, field, social, craft, strange) fed by real deeds; thresholds and kits are data (src/data/tracks.json). Crossing a threshold is a level-up: a villager gets the same 1-of-3 sheet and picks by buildScore (villager-build.js), and learns the next track skill; the player gets a level-up sheet, pick 1 of 3 drafted from the whole eligible pool, with limited rerolls and banishes paid in food (src 'level_up:<track>'). Kits are magic only; skill-lane entries become villager SKILLS (no slot). Occupations seed a starting lean (characterGen trackLean), below the first threshold.
// provides:
//   - trackData() -> the tracks.json record (tracks, thresholds, kits, skills, deeds)
//   - trackThresholds(who) -> threshold list: ONE scale, the same for the player and every villager (who is ignored; kept for callers)
//   - trackLevelFor(xp, who) -> thresholds crossed
//   - gainTrackXP(who, track, n, why) -> new xp; who = 'player' or a villager id (the bearer's id = the player)
//   - villagerGainXP(vid, track, n, why) -> thin wrapper over gainTrackXP (kept for its callers)
//   - npcXp(vid) -> villager track record {combat, field, social, craft, strange, granted, skilled}
//   - villagerTrackLevel(xp) -> villager level for an xp total
//   - playerTracks() -> scholar.tracks {track: {xp, level}} (seeded with the occupation lean)
//   - occupationLean(occId) -> {track: xp} from characterGen trackLean
//   - creditDeed(who, deedId, trackOverride) -> track XP from the deed table for whoever did it ('player' or a villager id); the same n and the same per-day cap per doer
//   - noteDeed(deedId, trackOverride) -> creditDeed('player', ...)
//   - deedPractice(vid, deedId) -> skills that deepened: a villager's deed is a day's use of each skill it practises (tracks.json practice), through npcSkillUse on the bearer's thresholds
//   - practiceSkills(list) -> skill ids for a practice entry ("domain:X" = every knowledge.json skill of domain X)
//   - creditSynergy(who, synergyId) -> extra track XP when a deed is done synergistically (tracks.json synergies table); capped per day per doer; tele's 'track_synergy' + says a line for the player. The caller judges the shape.
//   - convertDeedToTrackXP(key, abilityId) -> once-only track XP for a deed that used to grant magic
//   - levelUpOffers(track, level, opts) -> the level-up sheet (godpath.js kitSheet, the same function villagers use): the real draft from the whole eligible pool, weighted by rarity and by what the bearer holds (godpaths.json rules.offers.draft), or with the draft off the next 6 unheld magic abilities of the track's kit; leaned to a forming god path or, before one, the job path
//   - draftState() -> scholar.draft {rerolls, banishes, banished} with safe defaults (old saves)
//   - draftStatus() -> {sheet, reroll: {ok, left, kcal, why}, banish: {...}} for the sheet's controls and the bots
//   - rerollOffers() -> pays kcal, deals a fresh level-up sheet (none of the cards just shown); limited per run (rules.offers.reroll)
//   - banishOffer(id) -> pays kcal, removes one offered ability from this run's pool for good and deals a replacement; limited per run (rules.offers.banish)
//   - trackFelt(kind, track, step, name) -> what is said when work has changed somebody (tracks.json felt); no level or count
//   - pumpLevelUps() -> opens the next queued level-up sheet when none is pending
//   - keepAbilities() -> declines a level-up sheet ("Keep what I have")
//   - isLevelUpSheet() -> the pending ability sheet is a track level-up
//   - trackStat(k) -> scholar.trackStats counters (offered/picked/replaced/kept)
//   - trackSummary() -> [{track, label, icon, level, xp, prev, next}] for the character sheet
//   - npcLearnSkill(vid, abilityId) / npcKnowsSkill(vid, skillId) / npcOwnedIds(vid)
//   - migrateNpcLanes() -> moves skill-lane ids out of villager ability slots (idempotent)
//   - migrateTrackScale() -> old saves: villager XP rescaled from the old villager thresholds to the one shared scale (idempotent, v.trackScale)
//   - harvestKill(opts) -> {day, killer, victim, xp, byTrack, seenBy, chosen, cause}|null: KILL XP (Steve 2026-12-18). Called once per death from registerDeath; a person killed by a person (opts.harvestBy or killerId) pays the killer killHarvest.share of each of the victim's tracks into the same track, then the price: corruption, dread and a cracked bond for those who saw it, a murder case for a seen villager killing
//   - killHarvestRule() -> tracks.json killHarvest
//   - harvestPersonId(id) -> canonical person id ('player'/'p' -> the bearer; ap_*/m_* -> null)
//   - harvestTrackXP(vid) -> {track: xp} what a person has grown (read only)
//   - harvestState() -> state.killHarvest {log, byKiller}: the run's kill record, keyed by person, outside any one village so a scatter or an adoption cannot launder it (an older save's state.village.killHarvest moves here on first touch)
//   - harvestRecord() -> the kill record as it stands, read only
//   - runRoad() -> 'light'|'dark': the road the bearer's run took, by cause (tracks.json killHarvest.road: a chosen killing by any bearer of the run, or the current bearer's corruption at corruptionAt). Side-effect free
//   - roadOf(who) -> 'light'|'dark': the same rule for one person (the bearer reads runRoad; a villager their own chosen killings and corruption). Side-effect free
//   - villagerKills(vid) -> {people, darkKit, harvested, chosen}: people this person killed (every registerDeath naming them the killer), whether they hold a dark kit (abilities.json dark), XP taken, killings chosen. Side-effect free
//   - holdsDarkKit(vid) -> holds an ability tagged dark
//   - onKillHarvest(fn) -> registers fn({killerId, victimId, xp, byTrack, seenBy, chosen, cause, day}), called after each harvest (Game-level, not saved)
//   - wentDark() -> villager ids who chose to kill a person while not bearing the mantle (proposal section F field). Side-effect free
//   - harvestPull(a, b) -> {score, gain, rel, price, reasons}: how hard the harvest of b pulls on a, with no roll (killHarvest.temptation); betrayal.js considerBetrayalPlot adds it to the ringleader's motive
// consumes:
//   - Game.data.tracks, Game.data.abilities, Game.data.characterGen
//   - state.village.npcXp, state.village.npcAbilities, state.village.npcSkills
//   - state.scholar.tracks, state.scholar.levelUpQueue, state.scholar.abilityChoices
//   - npcGrantAbility(vid, id), abilitySlots(), ownedAbilityIds(), isSkillLane(id), abilitySkillId(id)
//   - addNpcCorruption, addFear, bondAdd, openCase, betrayalState, cannibalNorm, corruptionOf, npcTemper, npcDark, npcNeeds (kill XP's price and pull)
// rules:
//   - same_events_feed_both: a deed credits whoever did it; villagerGainXP with the bearer's id credits the player (code: gainTrackXP)
//   - shared_data: thresholds, tracks and kits come from tracks.json for both (code: trackData)
//   - one_xp_scale: the player and villagers use the same thresholds, the same per-deed credit and the same per-day caps — no player-only multiplier (Steve 2026-10-14: "Villagers and players should get the same XP, when in doubt we treat them the same way.") (code: trackThresholds, creditDeed)
//   - kits_magic_only: kits hold lane 'magic' ids only; a villager's skill-lane grant becomes a villager skill, never a slot (code: npcGrantAbility, npcLearnSkill)
//   - villager_chooses_like_player: a villager crossing a threshold gets the player's sheet (the same draft from the whole pool), queued on npcXp.sheets and chosen by buildScore; full slots = swap or keep, same rule (code: _villagerTrackXP, villager-build.js villagerResolveLevelUps)
//   - player_pick_one_of_three: a player level-up offers 3 unheld magic abilities drawn from the whole pool (godpath.js draftSheet); full slots = each pick REPLACES a held ability, or keep what you have (code: pumpLevelUps, chooseAbility, keepAbilities)
//   - reroll_banish_paid_in_food: the player may reroll a level-up sheet or banish one card, each for kcal out of scholar.kcal and each capped per run; a banished id is never offered again this run; villagers use the same generator and never reroll (code: rerollOffers, banishOffer, draftStatus)
//   - queue_never_drop: level-ups wait in scholar.levelUpQueue behind any pending sheet and before the System's arrival (code: pumpLevelUps)
//   - lean_below_first_threshold: occupation lean never grants a free level-up at spawn (code: playerTracks, npcXp)
//   - kill_harvest: a person killed by a person pays the killer a large share (killHarvest.share) of each victim track, through gainTrackXP, once per death; monsters and animals pay nothing new; nothing moves before the System arrives; the victim's abilities and gear stay where they are (Steve 2026-12-18, overrules "XP weights discovery/survival over kills" for people only) (code: harvestKill)
//   - harvest_price: the killer's corruption rises (chosen > justified, plus perPrior per earlier killing up to cap); each who saw it dreads the killer and their bond cracks; a seen villager killing opens a murder case (moot and exile); the player's killings are booked by justice and villageEvent 'murder' (code: harvestKill)
//   - harvest_temptation_no_roll: a villager weighs the harvest by what they would take against what they hold, temperament, malice and hunger, less the village's norm (exile, horror, power) and less the corruption they carry; no random number (code: harvestPull)
(function () {
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;

  let _warned = {};
  function warn(msg, e) {
    // Reported, never swallowed (AGENTS.md rule 6); once per message so sims can count.
    const k = String(msg);
    if (_warned[k]) return;
    _warned[k] = true;
    console.warn('[tracks] ' + msg + (e ? ': ' + (e && e.message || e) : ''));
  }
  const FALLBACK = { tracks: [], thresholds: [18, 32, 50, 72, 98, 130, 168, 215], offerSize: 3, maxAbilities: 6, kits: {}, skills: {}, deeds: {}, deedConversions: {}, labels: {}, icons: {}, nouns: {} };
  const emptyRec = (T) => {
    const r = { granted: {}, skilled: {} };
    for (const t of T.tracks) { r[t] = 0; r.granted[t] = 0; r.skilled[t] = 0; }
    return r;
  };

  const methods = {

    trackData() {
      const d = this.data && this.data.tracks;
      if (d && Array.isArray(d.tracks)) return d;
      warn('tracks.json not loaded — no track progression');
      return FALLBACK;
    },

    // ONE XP SCALE (parity 2026-10-14): the same thresholds for the player
    // and every villager. `who` is accepted for old callers and ignored.
    trackThresholds(who) {
      const T = this.trackData();
      return (T.thresholds || FALLBACK.thresholds).slice();
    },

    // trackFelt(kind, track, step, name): what is said when work has changed
    // somebody (tracks.json felt): 'own' the bearer notices, 'seen' others
    // notice in {name}, 'asks' the heading of a choice. No level, no count.
    trackFelt(kind, track, step, name) {
      const f = ((this.trackData().felt || {})[kind] || {})[track], l = Array.isArray(f) ? f[Math.max(0, (step || 1) - 1) % f.length] : f;
      return String(l || '').replace(/\{name\}/g, name || 'Someone');
    },

    trackLevelFor(xp, who) {
      let lvl = 0;
      for (const t of this.trackThresholds(who)) if ((xp || 0) >= t) lvl++;
      return lvl;
    },

    villagerTrackLevel(xp) { return this.trackLevelFor(xp, 'villager'); },

    occupationLean(occId) {
      try {
        const occ = (((this.data.characterGen || {}).occupations) || []).find(o => o.id === occId);
        return (occ && occ.trackLean) || {};
      } catch (e) { warn('occupationLean', e); return {}; }
    },

    // npcXp(vid): the villager's track record, created on first touch and
    // seeded with their occupation's lean (below the first threshold).
    npcXp(vid) {
      const T = this.trackData();
      try {
        const v = this.personBooks ? this.personBooks(vid) : this.state.village; // their own fire's books
        if (!v.npcXp) { v.npcXp = {}; v.trackScale = (T.thresholds || [1])[0]; } // new records are on today's scale
        let x = v.npcXp[vid];
        if (!x) {
          x = v.npcXp[vid] = emptyRec(T);
          const p = this.getPerson ? this.getPerson(vid) : null;
          const lean = this.occupationLean(p && p.occupationId);
          const cap = (T.thresholds || [3])[0] - 1;
          for (const t of T.tracks) if (lean[t]) x[t] = Math.max(0, Math.min(cap, lean[t]));
        }
        x.granted = x.granted || {};
        x.skilled = x.skilled || {};
        for (const t of T.tracks) {
          if (x[t] == null) x[t] = 0;
          if (x.granted[t] == null) x.granted[t] = 0;
          // old saves: skills are new — the villager's past levels teach them
          if (x.skilled[t] == null) x.skilled[t] = 0;
        }
        return x;
      } catch (e) { warn('npcXp', e); return emptyRec(T); }
    },

    // playerTracks(): scholar.tracks, seeded on first touch with the bearer's
    // occupation lean (clamped below the first threshold, same as a villager's).
    playerTracks() {
      const T = this.trackData();
      const s = this.state.scholar;
      if (!s.tracks) {
        s.tracks = {};
        let occId = null;
        try { const p = this.getPerson && this.getPerson(this.villagerId); occId = p && p.occupationId; } catch (e) { warn('playerTracks person', e); }
        const lean = this.occupationLean(occId);
        const first = this.trackThresholds('player')[0] || 1;
        for (const t of T.tracks) {
          const xp = Math.max(0, Math.min(first - 1, Math.round(lean[t] || 0)));
          s.tracks[t] = { xp, level: 0 };
        }
      }
      for (const t of T.tracks) if (!s.tracks[t]) s.tracks[t] = { xp: 0, level: 0 };
      return s.tracks;
    },

    // gainTrackXP(who, track, n, why): THE one engine. who = 'player' or a
    // villager id. The bearer's own id is the player (a camp-healer path
    // that names the bearer credits the bearer).
    gainTrackXP(who, track, n, why) {
      try {
        const T = this.trackData();
        if (T.tracks.indexOf(track) < 0) { warn('unknown track "' + track + '" (' + why + ')'); return 0; }
        if (!who) return 0;
        if (who === 'player' || (this.villagerId && who === this.villagerId)) return this._playerTrackXP(track, n || 0, why);
        return this._villagerTrackXP(who, track, n || 0, why);
      } catch (e) { warn('gainTrackXP', e); return 0; }
    },

    villagerGainXP(vid, track, n, why) {
      return this.gainTrackXP(vid, track, n, why);
    },

    _playerTrackXP(track, n, why) {
      const s = this.state.scholar;
      if (!s || this.over) return 0;
      const t = this.playerTracks()[track];
      t.xp += n;
      const lvl = this.trackLevelFor(t.xp, 'player');
      while (t.level < lvl) {
        t.level++;
        s.levelUpQueue = s.levelUpQueue || [];
        s.levelUpQueue.push({ track, level: t.level, xp: t.xp });
        try { this.tele('track_level', { who: 'player', track, level: t.level, why: why || null }); } catch (e) { warn('tele track_level', e); }
      }
      // PARITY (skill-teaching.js): the track skill a villager learns at this level, for the player too.
      if (this.playerTrackSkills) this.playerTrackSkills(track, t);
      this.pumpLevelUps();
      return t.xp;
    },

    _villagerTrackXP(vid, track, n, why) {
      const T = this.trackData();
      const vp = this.vpOf ? this.vpOf(vid) : null;
      if (vp && vp.dead) return 0; // the dead earn nothing
      const x = this.npcXp(vid);
      const before = this.trackLevelFor(x[track], 'villager');
      x[track] = (x[track] || 0) + n;
      const level = this.trackLevelFor(x[track], 'villager');
      for (let l = before + 1; l <= level; l++) {
        try { this.tele('track_level', { who: vid, track, level: l, why: why || null }); } catch (e) { warn('tele track_level', e); }
      }
      const vname = () => { try { return this.displayName ? this.displayName(vid) : 'Someone'; } catch (e) { return 'Someone'; } };
      // SKILLS: human competence from the work itself — no System needed.
      // Only at the levels tracks.json names (skillLevels): the old kits gave
      // ONE thing per threshold; skills on alternate levels keep the
      // villager's total close to that while the magic follows the shared kit.
      const skills = (T.skills || {})[track] || [];
      const skillLevels = T.skillLevels || [1, 2, 3, 4, 5];
      while (x.skilled[track] < level) {
        x.skilled[track]++;
        if (skillLevels.indexOf(x.skilled[track]) < 0) continue;
        const next = skills.find(id => !this.npcKnowsSkill(vid, this.abilitySkillId(id) || id));
        if (!next) continue; // list exhausted: the work still counts
        this.npcLearnSkill(vid, next);
        const nm = ((this.abilityDef && this.abilityDef(next)) || {}).name || next;
        if (!(this.isForeign && this.isForeign(vid))) try { this.journalNote && this.journalNote('village', 'skill', `${vname()} got good at ${nm}. ${this.trackFelt('seen', track, x.skilled[track], vname())}`); } catch (e) { warn('journalNote skill', e); }
      }
      if (!this.state.systemArrived) return x[track]; // XP accrues; the System isn't watching yet
      // PARITY (Steve 2026-10-14: "You should get to swap on level up or keep
      // existing ... treat villagers and players as similarly as possible"):
      // each crossing is the player's sheet — the next 3 unheld kit
      // abilities — queued on x.sheets and chosen by the build brain
      // (villager-build.js: buildScore, swap or keep when full). x.granted
      // counts sheets queued, so a sheet is never dropped or doubled.
      let granted = x.granted[track] || 0;
      const day = (this.state.scholar || {}).day || 0;
      x.sheets = x.sheets || [];
      while (granted < level) {
        granted++;
        x.sheets.push({ track, level: granted, day });
      }
      x.granted[track] = granted;
      if (x.sheets.length && this.villagerResolveLevelUps) this.villagerResolveLevelUps(vid);
      return x[track];
    },

    // --- villager skills: the minimal store (v.npcSkills[vid] = [skillId]) ---
    npcKnowsSkill(vid, skillId) {
      try { return ((((this.personBooks ? this.personBooks(vid) : this.state.village) || {}).npcSkills || {})[vid] || []).indexOf(skillId) >= 0; }
      catch (e) { warn('npcKnowsSkill', e); return false; }
    },
    npcLearnSkill(vid, abilityId) {
      const v = this.personBooks ? this.personBooks(vid) : this.state.village; v.npcSkills = v.npcSkills || {};
      const list = v.npcSkills[vid] = v.npcSkills[vid] || [];
      const sid = (this.abilitySkillId && this.abilitySkillId(abilityId)) || abilityId;
      if (list.indexOf(sid) >= 0) return false;
      list.push(sid);
      try { this.tele('villager_skill', { vid, skill: sid, via: abilityId }); } catch (e) { warn('tele villager_skill', e); }
      // a new competence can complete a godhood pool (pools hold skills)
      try { this.checkVillagerGodhoodAscension && this.checkVillagerGodhoodAscension(vid); } catch (e2) { warn('godhood check', e2); }
      return true;
    },
    // npcOwnedIds(vid): every ability id that is mechanically theirs — magic
    // in the slots plus skill-lane abilities carried by skills they know.
    // The villager twin of ownedAbilityIds.
    npcOwnedIds(vid) {
      const v = (this.personBooks ? this.personBooks(vid) : this.state.village) || {};
      const ids = new Set(((v.npcAbilities || {})[vid] || []));
      const sk = (v.npcSkills || {})[vid] || [];
      if (sk.length) {
        for (const a of (this.data.abilities || [])) {
          if (a && a.lane === 'skill' && sk.indexOf(a.skillId || a.id) >= 0) ids.add(a.id);
        }
      }
      return Array.from(ids);
    },
    // migrateNpcLanes: old saves granted skill-lane ids into villager ability
    // slots. Move them to villager skills (frees the slot). Idempotent.
    migrateNpcLanes() {
      let moved = 0;
      try {
        const v = (this.state && this.state.village) || {};
        const m = v.npcAbilities || {};
        for (const vid of Object.keys(m)) {
          const keep = [];
          for (const id of (m[vid] || [])) {
            if (this.isSkillLane && this.isSkillLane(id)) { this.npcLearnSkill(vid, id); moved++; }
            else keep.push(id);
          }
          m[vid] = keep;
        }
      } catch (e) { warn('migrateNpcLanes', e); }
      return moved;
    },

    // migrateTrackScale(): OLD SAVES. Before the one XP scale (parity
    // 2026-10-14) villager XP sat on thresholds [3, 8, 16, 32, 64] while the
    // player's were x6. Villager records are rescaled to today's thresholds
    // (ratio of the first thresholds) so their earned levels hold; the
    // player's XP was already on this scale. Sheets already granted stay
    // granted (x.granted). Idempotent (v.trackScale).
    migrateTrackScale() {
      try {
        const v = (this.state && this.state.village) || {};
        const T = this.trackData();
        const first = (T.thresholds || [1])[0];
        if (!v.npcXp) return 0;
        if (v.trackScale === first) return 0;
        const ratio = first / (v.trackScale || 3);
        let n = 0;
        for (const vid of Object.keys(v.npcXp)) {
          const x = v.npcXp[vid];
          if (!x) continue;
          for (const t of T.tracks) if (x[t]) { x[t] = Math.round(x[t] * ratio); n++; }
        }
        // a save already on the one scale, retuned since: the player moves too
        const s = this.state.scholar || {};
        if (v.trackScale && s.tracks) {
          for (const t of T.tracks) if (s.tracks[t] && s.tracks[t].xp) { s.tracks[t].xp = Math.round(s.tracks[t].xp * ratio); n++; }
        }
        v.trackScale = first;
        return n;
      } catch (e) { warn('migrateTrackScale', e); return 0; }
    },

    // ============ KILL XP: the System's harvest (Steve 2026-12-18) ============
    // "The killer takes a large share of the victim's track XP, as the System
    // harvesting a cultivated subject. The victim's abilities and gear don't
    // move. Corruption, trust drag, fear, exile and the witness rule are the
    // price." Monsters and animals are unchanged: only a person killed by a
    // person. The rule lives in tracks.json killHarvest.
    killHarvestRule() {
      const T = this.trackData();
      return (T && T.killHarvest) || null;
    },
    // The canonical person id for a killer: the player is the bearer's id.
    // An alien persona (ap_*) is not a cultivated person and harvests nothing.
    harvestPersonId(id) {
      if (!id || typeof id !== 'string') return null;
      if (id === 'player' || id === 'p' || (this.villagerId && id === this.villagerId)) return this.villagerId || null;
      if (/^ap_/.test(id) || /^m_/.test(id)) return null;
      return id;
    },
    // What a person has grown, per track (the bearer's tracks or a villager's
    // record). Read only: never creates a record for a stranger.
    harvestTrackXP(vid) {
      const T = this.trackData();
      const out = {};
      try {
        if (this.villagerId && vid === this.villagerId) {
          const pt = (this.state.scholar || {}).tracks || {};
          for (const t of T.tracks) out[t] = Math.max(0, Math.round(((pt[t] || {}).xp) || 0));
          return out;
        }
        const x = (((this.state.village || {}).npcXp) || {})[vid] || {};
        for (const t of T.tracks) out[t] = Math.max(0, Math.round(x[t] || 0));
      } catch (e) { warn('harvestTrackXP', e); }
      return out;
    },
    // THE KILL RECORD lives on the run, keyed by person, not on the village:
    // a Haven that scatters or a bearer adopted into another fire takes a
    // new state.village, and a record kept there forgot every earlier
    // killing (the slope, villagerKills, wentDark). Lead Q4 (a), 2026-12-18:
    // "A gap that resets on adoption lets a killer launder their record."
    harvestState() {
      const st = this.state;
      if (!st.killHarvest) {
        const old = (st.village || {}).killHarvest;
        st.killHarvest = (old && typeof old === 'object') ? old : { log: [], byKiller: {} };
        if (old && st.village) delete st.village.killHarvest;
      }
      const hs = st.killHarvest;
      hs.byKiller = hs.byKiller || {};
      hs.log = hs.log || [];
      return hs;
    },
    // the record as it stands, read only (an older save may still hold it on the village)
    harvestRecord() {
      return (this.state && (this.state.killHarvest || ((this.state.village || {}).killHarvest))) || {};
    },
    // villagerKills(vid) -> {people, darkKit, harvested, chosen}: how many people
    // this person killed (every registerDeath with them as killer), whether
    // they hold a dark kit (an ability tagged dark in abilities.json), the XP
    // they took and how many killings they chose. Side-effect free.
    villagerKills(vid) {
      const id = this.harvestPersonId(vid);
      const out = { people: 0, darkKit: false, harvested: 0, chosen: 0 };
      if (!id) return out;
      try {
        const rec = (this.harvestRecord().byKiller || {})[id];
        if (rec) { out.people = rec.people || 0; out.harvested = rec.xp || 0; out.chosen = rec.chosen || 0; }
        out.darkKit = this.holdsDarkKit(id);
      } catch (e) { warn('villagerKills', e); }
      return out;
    },
    holdsDarkKit(vid) {
      try {
        const ids = (this.villagerId && vid === this.villagerId)
          ? ((this.ownedAbilityIds && this.ownedAbilityIds()) || [])
          : ((this.npcOwnedIds && this.npcOwnedIds(vid)) || []);
        for (const id of ids) { const d = this.abilityDef && this.abilityDef(id); if (d && d.dark) return true; }
      } catch (e) { warn('holdsDarkKit', e); }
      return false;
    },
    // onKillHarvest(fn): fn({killerId, victimId, xp, byTrack, seenBy, chosen,
    // cause, day}) after a person-kill paid its XP. Listeners live on the Game
    // object (not the save) and must not change state they did not own.
    onKillHarvest(fn) {
      if (typeof fn !== 'function') return false;
      (Game._killHarvestListeners = Game._killHarvestListeners || []).push(fn);
      return true;
    },
    // THE RUN'S ROAD (Lead 2026-12-18, the goal dark-side-tempts): by cause,
    // from the kill record (which outlives any one village) and corruption.
    // Justified killings do not darken a road. Read only.
    roadRule() {
      const R = this.killHarvestRule();
      return Object.assign({ bearerKills: 1, villagerKills: 1, corruptionAt: 60 }, (R && R.road) || {});
    },
    runRoad() {
      try {
        const rule = this.roadRule();
        const by = this.harvestRecord().byKiller || {};
        let bk = 0;
        for (const id of Object.keys(by)) bk += (by[id].bearerKills || 0);
        if (rule.bearerKills > 0 && bk >= rule.bearerKills) return 'dark';
        const c = this.corruptionOf ? (this.corruptionOf('player') || 0) : 0;
        if (rule.corruptionAt > 0 && c >= rule.corruptionAt) return 'dark';
      } catch (e) { warn('runRoad', e); }
      return 'light';
    },
    roadOf(who) {
      try {
        const id = this.harvestPersonId(who);
        if (!id || id === this.villagerId) return this.runRoad();
        const rule = this.roadRule();
        const rec = (this.harvestRecord().byKiller || {})[id] || {};
        if (rule.villagerKills > 0 && ((rec.chosen || 0) - (rec.bearerKills || 0)) >= rule.villagerKills) return 'dark';
        const c = this.corruptionOf ? (this.corruptionOf(id) || 0) : 0;
        if (rule.corruptionAt > 0 && c >= rule.corruptionAt) return 'dark';
      } catch (e) { warn('roadOf', e); }
      return 'light';
    },
    // wentDark() -> the villagers (never the bearer) who chose to kill a
    // person: the measurement field for "a villager who went dark" (proposal
    // section F). Read only.
    wentDark() {
      const out = [];
      try {
        const by = this.harvestRecord().byKiller || {};
        for (const id of Object.keys(by)) {
          // killings chosen while they were a villager, not while bearing the mantle
          if (((by[id].chosen || 0) - (by[id].bearerKills || 0)) > 0) out.push(id);
        }
      } catch (e) { warn('wentDark', e); }
      return out;
    },
    // harvestKill(opts): THE harvest, called once from registerDeath (after
    // its double-death guard) for every death. opts are registerDeath's:
    // kind 'person'|'villager', villagerId = the victim, killerId (or
    // harvestBy, the hand that actually struck when the fight's killerId is
    // the leader), witnesses, justified (the victim attacked first).
    harvestKill(opts) {
      try {
        opts = opts || {};
        if (opts.kind !== 'person' && opts.kind !== 'villager') return null;
        const victim = opts.villagerId;
        const killer = this.harvestPersonId(opts.harvestBy || opts.killerId);
        if (!victim || !killer || killer === victim) return null;
        const R = this.killHarvestRule();
        if (!R) return null;
        const hs = this.harvestState();
        const day = (this.state.scholar || {}).day || 0;
        const chosen = !opts.justified;
        const isPlayer = killer === this.villagerId;
        const rec = hs.byKiller[killer] = hs.byKiller[killer] || { people: 0, xp: 0, chosen: 0, bearerKills: 0 };
        const prior = rec.people || 0;
        rec.people = prior + 1;
        if (chosen) rec.chosen = (rec.chosen || 0) + 1;
        if (isPlayer && chosen) rec.bearerKills = (rec.bearerKills || 0) + 1;
        // the harvest: share of each track, into the same track
        const byTrack = {};
        let xp = 0;
        if (!R.needsSystem || this.state.systemArrived) {
          const vx = this.harvestTrackXP(victim);
          const share = Math.max(0, Math.min(1, Number(R.share) || 0));
          for (const t of Object.keys(vx)) {
            const n = Math.round(vx[t] * share);
            if (n <= 0) continue;
            byTrack[t] = n; xp += n;
            this.gainTrackXP(isPlayer ? 'player' : killer, t, n, 'kill_harvest');
          }
        }
        rec.xp = (rec.xp || 0) + xp;
        // the price: corruption on the killer, the slope's acceleration
        const C = R.corruption || {};
        const cn = (chosen ? (C.chosen || 0) : (C.justified || 0)) + Math.min(C.cap != null ? C.cap : 30, (C.perPrior || 0) * prior);
        if (cn > 0 && this.addNpcCorruption) this.addNpcCorruption(killer, cn, chosen ? 'killed a person' : 'killed to live');
        // those who saw it: dread of the killer and a cracked bond. The
        // player's own killings also move the whole village through
        // villageEvent('murder') where they are seen (one reaction a killing).
        const seenBy = [];
        for (const w of (opts.seenBy || opts.witnesses || [])) {
          if (!w || w === killer || w === victim || seenBy.indexOf(w) >= 0) continue;
          seenBy.push(w);
        }
        for (const w of seenBy) {
          if (R.fear && R.fear.seen && this.addFear) this.addFear(w, killer, R.fear.seen);
          if (R.bondDrag && R.bondDrag.seen && this.bondAdd) this.bondAdd(w, killer, -R.bondDrag.seen, 'saw a killing');
        }
        // THE WITNESS RULE: a seen killing by a villager is a crime. It opens
        // a murder case (the accusation, moot and exile path). The ambush
        // path opens its own case; the player's crimes are booked by justice.
        if (!isPlayer && chosen && seenBy.length && opts.cause !== 'ambush' && this.openCase) {
          try {
            const open = (this.betrayalState().cases || []).some(c => c.status === 'open' && c.target === victim && (c.accused || []).indexOf(killer) >= 0);
            if (!open) {
              const bs = this.betrayalState();
              this.openCase({ id: 'harvest_' + (bs.seq + 1), leader: killer, accomplices: [], target: victim, weakest: null, witnesses: seenBy.slice() }, 'murder');
            }
          } catch (e) { warn('harvest case', e); }
        }
        const entry = { day, killer, victim, xp, byTrack, seenBy, chosen, cause: opts.cause || null };
        hs.log.push(entry);
        if (hs.log.length > 200) hs.log.shift();
        try { this.tele('kill_harvest', { killer, victim, xp, chosen, seen: seenBy.length, cause: opts.cause || null, day }); } catch (e) { warn('tele kill_harvest', e); }
        if (isPlayer && xp > 0) {
          try { this.say('As they go still, something leaves them and pours into you: most of what they learned, the System\'s harvest. It does not feel like learning.'); } catch (e) { warn('harvest say', e); }
        }
        for (const fn of (Game._killHarvestListeners || [])) {
          try { fn.call(this, { killerId: killer, victimId: victim, xp, byTrack: Object.assign({}, byTrack), seenBy: seenBy.slice(), chosen, cause: entry.cause, day }); }
          catch (e) { warn('kill harvest listener', e); }
        }
        return entry;
      } catch (e) { warn('harvestKill', e); return null; }
    },
    // harvestPull(a, b) -> {score, gain, rel, price, reasons}: how hard the
    // harvest of b pulls on a, with no roll (tracks.json killHarvest.
    // temptation). What a would take against what a holds now, by a's
    // temperament, malice and hunger; less what this village would do to a
    // killer (cannibalNorm) and less the corruption a already carries.
    harvestPull(a, b) {
      const out = { score: 0, gain: 0, rel: 0, price: 0, reasons: [] };
      try {
        const R = this.killHarvestRule();
        const P = R && R.temptation;
        if (!P || !a || !b || a === b) return out;
        if (R.needsSystem && !this.state.systemArrived) return out;
        const sum = (o) => Object.keys(o).reduce((s, k) => s + (o[k] || 0), 0);
        const gain = sum(this.harvestTrackXP(b)) * Math.max(0, Math.min(1, Number(R.share) || 0));
        if (gain <= 0) return out;
        const own = sum(this.harvestTrackXP(a));
        const rel = gain / (own + gain + 1);
        const temper = this.npcTemper ? this.npcTemper(a) : 'steady';
        const tf = (P.temper || {})[temper] != null ? P.temper[temper] : 1;
        const dark = this.npcDark ? this.npcDark(a) : null;
        const mf = dark && dark.kind === 'malicious' ? (P.malicious || 1) : dark && dark.kind === 'benign' ? (P.benign != null ? P.benign : 1) : 1;
        let hf = 1;
        try { if (P.hungerAt != null && this.npcNeeds && (this.npcNeeds(a).hunger || 0) >= P.hungerAt) hf = P.hungerMult || 1; } catch (e) { warn('harvestPull hunger', e); }
        const want = (P.gainScale || 0) * rel * tf * mf * hf;
        const norm = this.cannibalNorm ? this.cannibalNorm() : 'exile';
        const price = Math.max(0, ((P.price || {})[norm] || 0) - (P.corruptionEases || 0) * (this.corruptionOf ? this.corruptionOf(a) : 0));
        out.gain = Math.round(gain); out.rel = rel; out.price = price;
        out.score = Math.max(0, Math.min(P.cap != null ? P.cap : 60, want - price));
        if (out.score > 0) out.reasons.push('harvest');
      } catch (e) { warn('harvestPull', e); }
      return out;
    },

    // --- deeds: ONE table for everyone ---
    // creditDeed(who, deedId, trackOverride): the deed table in tracks.json
    // maps a deed to {track, n, perDay}. Whoever did it — the player or a
    // villager — gets the same n under the same per-day cap (parity
    // 2026-10-14: same deed, same XP). Chores are capped per day: decisions,
    // not grinding. The bearer's villager id is the player.
    creditDeed(who, deedId, trackOverride) {
      try {
        const T = this.trackData();
        const d = (T.deeds || {})[deedId];
        if (!d) { warn('unknown deed "' + deedId + '"'); return 0; }
        if (!who || this.over) return 0;
        const isPlayer = who === 'player' || (this.villagerId && who === this.villagerId);
        const s = this.state.scholar;
        if (!s) return 0;
        // PRACTICE (Steve 2026-12-28, question UI: "Yes, count their deeds
        // as practice, on the bearer's thresholds."): before the XP cap, so a
        // capped deed is still the day's use. The bearer practises by using
        // the skill itself (gainSkillLaneXP).
        if (!isPlayer) this.deedPractice(who, deedId);
        if (d.perDay) {
          const day = s.day || 0;
          let book;
          if (isPlayer) { s.deedDay = s.deedDay || {}; book = s.deedDay; }
          else {
            const v = this.personBooks ? this.personBooks(who) : (this.state.village || (this.state.village = {}));
            v.npcDeedDay = v.npcDeedDay || {};
            book = v.npcDeedDay[who] = v.npcDeedDay[who] || {};
          }
          const rec = book[deedId];
          if (!rec || rec.day !== day) book[deedId] = { day, n: 0 };
          if (book[deedId].n >= d.perDay) return 0;
          book[deedId].n++;
        }
        // FOR HAVEN (foodStore.js deedForHaven, 2026-12-16): pulling weight
        // is work given to Haven. A Haven duty counts whole; a villager's own
        // pursuit counts by the share of its fruit their nature gives Haven
        // (Steve 2026-12-15: "To varying degree of selfishness depending on
        // personality."). The deed's XP is theirs either way.
        if (d.work > 0) this.recordWorkHist(isPlayer ? this.villagerId : who, d.work * (!isPlayer && this.deedForHaven ? this.deedForHaven(who) : 1));
        return this.gainTrackXP(isPlayer ? 'player' : who, trackOverride || d.track, d.n || 1, deedId);
      } catch (e) { warn('creditDeed', e); return 0; }
    },

    // deedPractice(vid, deedId): doing the thing counts. Each skill the
    // deed practises (tracks.json practice) and the villager knows gets a
    // day's use through npcSkillUse: the bearer's thresholds (6 / 12), one
    // use a skill a day, its top opening the family's evolution.
    deedPractice(vid, deedId) {
      try {
        if (!vid || !this.npcSkillUse) return 0;
        if (this._knowIsPlayer ? this._knowIsPlayer(vid) : vid === this.villagerId) return 0;
        const P = ((this.trackData() || {}).practice || {})[deedId];
        if (!Array.isArray(P)) return 0;
        let n = 0;
        for (const sid of this.practiceSkills(P)) if (this.npcSkillUse(vid, sid, 1)) n++;
        return n;
      } catch (e) { warn('deedPractice', e); return 0; }
    },
    practiceSkills(list) {
      const out = [];
      for (const k of (list || [])) {
        if (typeof k !== 'string') continue;
        if (k.indexOf('domain:') === 0) {
          const dom = k.slice(7);
          for (const e of ((this.data && this.data.knowledge) || [])) if (e && e.domain === dom && out.indexOf(e.id) < 0) out.push(e.id);
        } else if (out.indexOf(k) < 0) out.push(k);
      }
      return out;
    },

    // PULLING WEIGHT (Steve 2026-11-15: "most activities should count towards
    // pulling weight"): each counted deed with a "work" value in tracks.json
    // adds kcal-equivalent work to the doer's dated ledger. freeloaderTick
    // subtracts the trailing-7-day rate from net pantry take. Same window
    // and prune as giveHist.
    recordWorkHist(vid, kcal) {
      try {
        const v = this.personBooks ? this.personBooks(vid) : this.state.village; if (!v || !vid) return;
        v.workHist = v.workHist || {};
        const h = (v.workHist[vid] = v.workHist[vid] || []);
        const day = (this.state.scholar || {}).day || 0;
        h.push({ day, kcal: Math.round(kcal) || 0 });
        while (h.length && h[0].day < day - 7) h.shift();
      } catch (e) { warn('recordWorkHist', e); }
    },
    workRate7(vid) {
      try {
        const v = this.state.village; if (!v) return 0;
        const h = (v.workHist || {})[vid] || [];
        const day = (this.state.scholar || {}).day || 0;
        let sum = 0;
        for (const e of h) { if (e && e.day >= day - 6) sum += e.kcal || 0; }
        return sum / 7;
      } catch (e) { warn('workRate7', e); return 0; }
    },
    workToday(vid) {
      const v = (this.state || {}).village; if (!v) return 0;
      const day = (this.state.scholar || {}).day || 0;
      return ((v.workHist || {})[vid] || []).reduce((t, e) => t + (e && e.day === day ? (e.kcal || 0) : 0), 0);
    },

    noteDeed(deedId, trackOverride) {
      return this.creditDeed('player', deedId, trackOverride);
    },

    // creditSynergy(who, synergyId): a deed done synergistically grants MORE
    // XP (Steve 2026-11-05). The synergy table in tracks.json maps each
    // synergy to its base deed, track, bonus and per-day cap. The CALLER
    // judges the shape (the deed's site knows whether an ability fired, the
    // skill was learned from someone else, the recipe was taught, the save
    // happened, the plant is new) and calls this only when it holds. The
    // bonus is extra track XP on top of the deed's own n — never a granted
    // ability (deeds grant XP; the level-up sheet grants the ability). The
    // bonus is legible: a 'track_synergy' tele event and, for the player, a
    // say line naming the synergy and the bonus. Per-day cap per doer, like
    // deeds: decisions, not grinding. Returns the bonus granted, or 0.
    creditSynergy(who, synergyId) {
      try {
        const T = this.trackData();
        const s = (T.synergies || {})[synergyId];
        if (!s) { warn('unknown synergy "' + synergyId + '"'); return 0; }
        if (!who || this.over) return 0;
        const isPlayer = who === 'player' || (this.villagerId && who === this.villagerId);
        const st = this.state.scholar;
        if (!st) return 0;
        if (s.perDay) {
          const day = st.day || 0;
          let book;
          if (isPlayer) { st.synergyDay = st.synergyDay || {}; book = st.synergyDay; }
          else {
            const v = this.state.village || (this.state.village = {});
            v.npcSynergyDay = v.npcSynergyDay || {};
            book = v.npcSynergyDay[who] = v.npcSynergyDay[who] || {};
          }
          const rec = book[synergyId];
          if (!rec || rec.day !== day) book[synergyId] = { day, n: 0 };
          if (book[synergyId].n >= s.perDay) return 0;
          book[synergyId].n++;
        }
        const bonus = s.bonus || 1;
        const r = this.gainTrackXP(isPlayer ? 'player' : who, s.track || 'craft', bonus, 'synergy:' + synergyId);
        try { this.tele('track_synergy', { who: isPlayer ? 'player' : who, synergy: synergyId, deed: s.deed || null, track: s.track || null, bonus }); } catch (e) { warn('tele synergy', e); }
        if (isPlayer) {
          try { this.say(`One thing helped the other along, and you felt it: ${s.label || synergyId}.`); } catch (e) {}
        }
        return r ? bonus : 0;
      } catch (e) { warn('creditSynergy', e); return 0; }
    },

    // convertDeedToTrackXP(key, abilityId): a trial/practice deed that used to
    // GRANT a magic ability credits its track once instead. The power comes
    // from the level-up sheet. Returns the track credited, or null if spent.
    convertDeedToTrackXP(key, abilityId) {
      try {
        const T = this.trackData();
        const s = this.state.scholar;
        s.deedConverted = s.deedConverted || {};
        if (s.deedConverted[key]) return null;
        let conv = (T.deedConversions || {})[key];
        if (!conv) {
          const track = T.tracks.find(t => ((T.kits || {})[t] || []).indexOf(abilityId) >= 0) || 'strange';
          conv = { track, n: 3 };
        }
        s.deedConverted[key] = (s.day || 0) || true;
        this.gainTrackXP('player', conv.track, conv.n || 3, 'deed:' + key);
        return conv.track;
      } catch (e) { warn('convertDeedToTrackXP', e); return null; }
    },

    // --- the player's level-up sheet ---
    levelUpOffers(track, level, opts) {
      const T = this.trackData();
      const owned = new Set(this.ownedAbilityIds ? this.ownedAbilityIds() : []);
      const all = this.data.abilities || [];
      const banned = this.draftState().banished;
      const cands = [];
      for (const id of ((T.kits || {})[track] || [])) {
        if (owned.has(id)) continue;
        if (banned.indexOf(id) >= 0) continue; // banished this run (banishOffer)
        if (opts && opts.exclude && opts.exclude.indexOf(id) >= 0) continue; // a reroll never re-deals the cards just shown
        if (id === 'fusion_reactor' && this.state.fusionReactorHolder) continue;
        const def = all.find(a => a.id === id);
        if (!def || def.lane === 'skill') continue;
        cands.push(def);
      }
      const n = T.offerSize || 3;
      const out = cands.slice(0, n);
      // ONE SHEET: godpath.js kitSheet. THE REAL DRAFT (2026-11-14, rules in
      // godpaths.json rules.offers.draft): offers come from the whole
      // eligible pool (every kit), weighted by rarity and by what the bearer
      // already holds, deterministic per holder/track/level/reroll count,
      // then leaned: a forming class first, before that the bearer's job
      // path. With the draft off it is the old window: the next 6 unheld
      // entries of this track's kit (cands). Villagers use the same function
      // (villager-build.js villagerLevelUpOffers).
      if (typeof this.kitSheet === 'function') {
        if (level == null) { try { level = (this.playerTracks()[track] || {}).level || 0; } catch (e) { warn('levelUpOffers level', e); level = 0; } }
        const shaped = this.kitSheet(cands, 'player', track, level, opts);
        if (shaped._leaned) this.trackStat('leaned');
        if (shaped._jobLeaned) this.trackStat('jobLeaned');
        return shaped;
      }
      if (typeof this.shapeOffers === 'function') {
        const shaped = this.shapeOffers(out, cands.slice(n), 'player');
        if (shaped._leaned) this.trackStat('leaned');
        return shaped;
      }
      return out;
    },

    pumpLevelUps() {
      try {
        const s = this.state.scholar;
        if (!s || !this.state.systemArrived || this.over) return false;
        if ((s.abilityChoices || []).length) return false; // a sheet is open: the level-up waits, never drops
        const q = s.levelUpQueue || [];
        const T = this.trackData();
        while (q.length) {
          const lu = q.shift();
          const offers = this.levelUpOffers(lu.track, lu.level);
          const felt = this.trackFelt('own', lu.track, lu.level);
          if (felt) this.say(`💭 ${felt}`);
          if (!offers.length) {
            this.sysSay(`"We have nothing left on that shelf for you. You've taken it all. Impressive. Greedy, but impressive."`);
            try { this.tele('track_level_empty', { track: lu.track, level: lu.level }); } catch (e) { warn('tele', e); }
            continue;
          }
          s.abilityChoices = offers.map(d => ({ id: d.id, name: d.name, description: d.description, flavor: d.flavor, src: 'level_up:' + lu.track, level: lu.level }));
          this.trackStat('offered');
          const full = (s.abilities || []).length >= this.abilitySlots();
          const noun = (T.nouns || {})[lu.track] || lu.track;
          this.sysSay(`"We've been watching: all those ${noun}. We can make something of that. Pick one.${full ? ' You\'re full — whatever you take REPLACES something you hold. Or keep what you have.' : ''}"`);
          return true;
        }
        return false;
      } catch (e) { warn('pumpLevelUps', e); return false; }
    },

    // --- the draft: reroll and banish, paid in food (Steve 2026-11-14) ---
    // draftState(): scholar.draft = {rerolls, banishes, banished: [ids]}.
    // It belongs to the office (mantleBecome never replaces it), so the
    // limits and the banished list hold for the whole run. Old saves have no
    // record: it is created with zeros, and a damaged one is repaired.
    draftState() {
      const s = (this.state && this.state.scholar) || null;
      if (!s) return { rerolls: 0, banishes: 0, banished: [] };
      let d = s.draft;
      if (!d || typeof d !== 'object') d = s.draft = {};
      if (!Number.isFinite(d.rerolls) || d.rerolls < 0) d.rerolls = 0;
      if (!Number.isFinite(d.banishes) || d.banishes < 0) d.banishes = 0;
      if (!Array.isArray(d.banished)) d.banished = [];
      return d;
    },

    _draftRule(kind) {
      const gp = (this.data && this.data.godpaths) || {};
      const r = (((gp.rules || {}).offers) || {})[kind];
      return (r && typeof r === 'object') ? r : null;
    },

    // draftStatus(): what the sheet's Reroll / Banish controls show, and what
    // a bot reads before it spends food. {sheet, reroll: {ok, left, kcal,
    // why}, banish: {...}}. kcal is the price of the NEXT use.
    draftStatus() {
      const s = (this.state && this.state.scholar) || {};
      const d = this.draftState();
      const sheet = this.isLevelUpSheet();
      const one = (kind, used) => {
        const r = this._draftRule(kind);
        if (!r) return { ok: false, left: 0, kcal: 0, why: 'not on offer' };
        const left = Math.max(0, (r.perRun || 0) - used);
        const kcal = Math.max(0, Math.round((r.kcal || 0) + (r.kcalStep || 0) * used));
        let why = null;
        if (!sheet) why = 'nothing is on offer';
        else if (!left) why = 'none left this run';
        else if ((s.kcal || 0) - kcal < (r.minKcalAfter || 0)) why = `needs ${kcal} kcal to spare — eat first`;
        return { ok: !why, left, kcal, why };
      };
      return { sheet, reroll: one('reroll', d.rerolls), banish: one('banish', d.banishes) };
    },

    // _draftSheetRef(): {track, level} of the open level-up sheet.
    _draftSheetRef() {
      const ch = ((this.state.scholar || {}).abilityChoices) || [];
      if (!ch.length || !this.isLevelUpSheet()) return null;
      return { track: String(ch[0].src).slice('level_up:'.length), level: ch[0].level, ids: ch.map(c => c.id) };
    },
    _draftCards(defs, ref) {
      return defs.map(d => ({ id: d.id, name: d.name, description: d.description, flavor: d.flavor, src: 'level_up:' + ref.track, level: ref.level }));
    },

    // rerollOffers(): pay food, get a fresh sheet — none of the cards just
    // shown. Level-up sheets only. Returns true when the sheet changed.
    rerollOffers() {
      try {
        const s = this.state.scholar;
        const ref = this._draftSheetRef();
        const st = this.draftStatus().reroll;
        if (!ref || !st.ok) { if (ref && st.why) this.say(`No reroll: ${st.why}.`); return false; }
        const d = this.draftState();
        const offers = this.levelUpOffers(ref.track, ref.level, { reroll: d.rerolls + 1, exclude: ref.ids });
        if (!offers || !offers.length) { this.say('No reroll: there is nothing else on the shelf.'); return false; }
        s.kcal = (s.kcal || 0) - st.kcal;
        d.rerolls++;
        s.abilityChoices = this._draftCards(offers, ref);
        this.trackStat('rerolled');
        this.sysSay(`◈ "Not to your taste? Fine. That appetite of yours pays for the kitchen." (Reroll: −${st.kcal} kcal. ${Math.max(0, st.left - 1)} left this run.)`);
        try { this.tele('offer_rerolled', { track: ref.track, level: ref.level, kcal: st.kcal, n: d.rerolls }); } catch (e) { warn('tele reroll', e); }
        return true;
      } catch (e) { warn('rerollOffers', e); return false; }
    },

    // banishOffer(id): pay food, and one card on the open level-up sheet is
    // gone from this run's pool for good; another card is dealt in its place
    // (the sheet is one shorter only when the pool is empty). Returns true
    // when the ability was banished.
    banishOffer(id) {
      try {
        const s = this.state.scholar;
        const ref = this._draftSheetRef();
        if (!ref || ref.ids.indexOf(id) < 0) return false;
        const st = this.draftStatus().banish;
        if (!st.ok) { if (st.why) this.say(`No banish: ${st.why}.`); return false; }
        const d = this.draftState();
        const gone = s.abilityChoices.find(c => c.id === id);
        s.kcal = (s.kcal || 0) - st.kcal;
        d.banishes++;
        if (d.banished.indexOf(id) < 0) d.banished.push(id);
        let fresh = [];
        if (typeof this.draftSheet === 'function') {
          fresh = this.draftSheet('player', ref.track, ref.level, { n: 1, raw: true, exclude: ref.ids, reroll: d.rerolls, tag: 'b' + d.banishes }) || [];
        }
        const at = s.abilityChoices.indexOf(gone);
        const cards = this._draftCards(fresh, ref);
        s.abilityChoices.splice.apply(s.abilityChoices, [at, 1].concat(cards));
        this.trackStat('banished');
        this.sysSay(`◈ "${(gone && gone.name) || id}? Struck from your file. You will not see it again." (Banish: −${st.kcal} kcal. ${Math.max(0, st.left - 1)} left this run.)`);
        try { this.tele('offer_banished', { id, track: ref.track, level: ref.level, kcal: st.kcal, n: d.banishes }); } catch (e) { warn('tele banish', e); }
        if (!s.abilityChoices.length) { s.abilityChoices = null; this.pumpLevelUps(); }
        return true;
      } catch (e) { warn('banishOffer', e); return false; }
    },

    // trackStat(k): level-up sheet counters on the scholar (offered / picked /
    // replaced / kept / rerolled / banished) — what the sims read, and what a
    // run actually chose.
    trackStat(k) {
      const s = this.state.scholar;
      if (!s) return;
      s.trackStats = s.trackStats || {};
      s.trackStats[k] = (s.trackStats[k] || 0) + 1;
    },

    isLevelUpSheet() {
      const ch = ((this.state.scholar || {}).abilityChoices) || [];
      return !!(ch.length && String(ch[0].src || '').indexOf('level_up:') === 0);
    },

    keepAbilities() {
      const s = this.state.scholar;
      if (!this.isLevelUpSheet()) return false;
      const track = String(s.abilityChoices[0].src).slice('level_up:'.length);
      s.abilityChoices = null;
      this.trackStat('kept');
      this.say('You keep what you have. The offer passes — the System makes a note of your loyalty, or your stubbornness.');
      try { this.tele('level_up_kept', { track }); } catch (e) { warn('tele', e); }
      this.pumpLevelUps();
      return true;
    },

    trackSummary() {
      const T = this.trackData();
      const tr = this.playerTracks();
      const th = this.trackThresholds('player');
      return T.tracks.map(t => {
        const rec = tr[t];
        const lvl = this.trackLevelFor(rec.xp, 'player');
        return { track: t, label: (T.labels || {})[t] || t, icon: (T.icons || {})[t] || '', level: lvl, max: th.length, xp: rec.xp, prev: lvl > 0 ? th[lvl - 1] : 0, next: lvl < th.length ? th[lvl] : null };
      });
    },
  };

  Object.assign(Game, methods);

  // Old saves: skill-lane ids out of villager slots on load.
  const _load = Game.load;
  if (typeof _load === 'function') {
    Game.load = function () {
      const r = _load.apply(this, arguments);
      try { if (r !== false) this.migrateNpcLanes(); } catch (e) { warn('load migrate', e); }
      try { if (r !== false) this.migrateTrackScale(); } catch (e) { warn('load scale migrate', e); }
      return r;
    };
  }
})();
