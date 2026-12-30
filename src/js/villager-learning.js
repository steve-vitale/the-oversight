// @ontology
// system: villager-learning
// description: WHAT A VILLAGER KNOWS CHANGES WHAT THEY ALREADY DO (Steve 2026-12-22, verbatim: "Make it matter and spread, but let's not take this game too far off the course or turn it into survival craft grinding boredom."). No new press, verb, card, resource, recipe or upkeep: a skill a villager knows makes work they already do go better. Snares: the old knowsSnare flag and the snare_wire skill are one knowledge, and the trap line reads its level. Mending and cordage: a mender who knows them mends more in Haven's day of mending. Boiling: the best boiler at Haven stretches the wood (purify_boil's fuel_save). Steady hands: a villager's own craft at the bench and the camp healer's patching. Soft step: a companion who moves quiet adds no noise on the road with you. Skills deepen by use on the player's own thresholds (6 uses to level 2, 12 to level 3; one use a skill a day, a day's work). Lessons between villagers come from need, days worked side by side, the teacher's level and the pair's regard, through the shared cause tally, not a daily chance. Bench crafts succeed from the recipe level, the hands and the attempts already made (cause tally), not a coin. The player feels it as people: one line when a skill made the difference, at most one a day and never the same one two days running.
// provides:
//   - npcSkillLevel(vid, sid) -> 0..3: the villager's level in a knowledge skill (0 = unknown)
//   - npcSkillUse(vid, sid, n) -> true when a day's use of a known skill deepened it (player thresholds 6 / 12)
//   - npcLaneTarget(vid, target, base) -> a target resolved through the skill-lane abilities a villager's skills carry, at the skill's level (the bearer: the Codex skills, same rule)
//   - skillFelt(key, line) -> true when the one felt line was said (one a day, never the same key two days running, only with the player at Haven)
//   - villagerKnowsSnare(vid) -> true when the villager knows the snare (knowsSnare or snare_wire: one knowledge)
//   - syncSnareSkill(vid?) -> keeps knowsSnare and snare_wire the same knowledge (idempotent)
//   - huntSnareMult(vid) -> the work-food hunt's take with wire along the runs (1 without the snare; 1.1 / 1.2 / 1.375 by level)
//   - trapCatchChance(vid) -> the trap line's catch chance from the trapper's snare level and bait skills (hunt.trap_catch, base 0.4: snare_wire, then scarecrow / poisoner)
//   - snareLaneSkills(vid) -> the bait skills a trapper holds (scarecrow, poisoner)
//   - huntSnareMultWithout(vid) -> the hunt's snare take without the bait (what the trip would have been)
//   - havenMendMult(vid) -> how much more a mender's day mends, from mending and cordage or sewing (the better)
//   - craftKnowTier(vid, task) -> 0 / 1.2 / 1.4: the hand woodcraft or stonework makes at wood or stone (villagerCompetence's ladder)
//   - craftKnowUse(vid, task) -> true when the craft lifted the day's hand (a use, told)
//   - fishingYield(vid) -> what the fisher knows of the water (fishing.yield, knowledge fish_yield)
//   - havenMediator(c) -> {vid, val}: the best mediator at Haven for a quarrel (bearer at home included, never one of the two)
//   - quarrelSides(vid) -> the two people in vid's known quarrel when the bearer (Diplomatic Incident) can end it by taking a side today, or null; takeSides(winner) ends it; sidesPick(c) -> who at home would end this one, and for whom
//   - quarrelCool(c) -> true when a mediator at home cooled the quarrel today (and at 10 it is over)
//   - mendHandCraft(vid) -> {sid, add}: the hand-craft a mender brings (cordage or sewing, the better one)
//   - hearthBoiler() -> {vid, perLog}: the best boiler at Haven and the litres one log boils
//   - havenPreserver() -> {vid, days, slow}: the best preserver at Haven (bearer at home included): the days the pantry keeps longer and how much slower its clock runs
//   - personSkillUse(who, sid, n) -> a day's use of a skill by a villager or the bearer, same thresholds (6 / 12)
//   - knowHealBonus(vid) -> {add, by}: what wound_care and anatomy add to a patch (heal_bonus on healing.amount)
//   - healerHands(vid) -> the camp healer's patching factor from steady hands (villager or bearer, the same rule)
//   - villagerCraftSucceeds(vid, recipeId, level) -> boolean: a bench craft from recipe level, hands and practice (cause tally)
//   - noteWorkedTask(vid, task) -> records a day's work for side-by-side days and need
//   - skillNeedFor(vid, sid) -> 0..1: the learner's work uses the skill, or Haven lacks it
//   - lessonPull(teacher, learner, sid) -> the day's weight toward a lesson (cause tally); days side by side count at the teacher's level in the skill
// consumes:
//   - Game.data.knowledge, Game.data.abilities, Game.data.havenWork (mend.skill)
//   - state.village.npcSkills, npcSkillLv, npcSkillXp, workDays, sideDays, skillFelt, water, away, roster
//   - knowledgeSkillsOf, knowTarget, npcKnowsSkill, npcLearnSkill, npcSeedSkills, vpOf, tallyCause, pairAffinity, playerAtHaven, say, tele, firstRef, displayName
// rules:
//   - port_not_invent: every effect sits on work a villager already does: the hunt and the trap line, Haven's mending, the hearth's boiling, the bench craft, the healer's patch, the road with you (code: huntSnareMult, trapCatchChance, havenMendMult, hearthBoiler, villagerCraftSucceeds, healerHands, party.js monsterComing)
//   - same_xp: a villager's skill deepens by use on the player's gainSkillLaneXP thresholds (6 to L2, 12 to L3), one use a skill a day (code: npcSkillUse)
//   - one_snare_knowledge: knowsSnare and snare_wire are kept the same knowledge both ways (code: syncSnareSkill, npcLearnSkill wrap)
//   - no_dice: lessons and bench crafts come from the cause tally; nothing here draws a random number (code: lessonPull, villagerCraftSucceeds)
//   - felt_rare: at most one felt line a day, never the same skill's line two days running, and only when the skill changed the outcome (code: skillFelt)
(function () {
  'use strict';
  const S = globalThis.Scattering || {};
  const Game = S.Game;
  if (!Game) return;

  const _warned = {};
  function warn(msg, e) {
    const k = String(msg);
    if (_warned[k]) return;
    _warned[k] = true;
    console.warn('[villager-learning] ' + msg + (e ? ': ' + (e && e.message || e) : ''));
  }
  const today = g => ((g.state && g.state.scholar) || {}).day || 1;
  // The player's lane thresholds (game.js gainSkillLaneXP): 6 uses from L1, 12 from L2.
  const NEED_XP = { 1: 6, 2: 12 };
  // LESSONS (set by sim, evidence/2026-12-22/villager-learning): the day's
  // weight a fitting lesson adds to the learner's tally. BASE is the old
  // 0.15 daily chance; side-by-side days, need, the teacher's level and the
  // pair's regard move it.
  const LESSON = { base: 0.15, sideDay: 0.02, sideMax: 0.15, need: 0.1, perTeacherLevel: 0.05, regard: 0.002 };
  // The camp healer's patch (game.js villagerHealCheck): +25 HP.
  const PATCH = 25;
  // Taking a side (Diplomatic Incident): days between, the trust it moves (Mediate's own six), the heat a villager steps in at, what the loser's circle makes of it.
  const SIDES_DAYS = 7, SIDES_TRUST = 6, SIDES_HOT = 55, SIDES_TALE = { honest: -2, generous: -4 };
  // The skill-lane bait skills on the trap line (abilities.json hunt.trap_catch).
  const TRAP_LANE = ['scarecrow', 'poisoner'];
  // What a healer knows of wounds and the body (knowledge.json heal_bonus).
  const HEAL_KNOW = ['wound_care', 'anatomy'];
  // The hand-crafts beside mending (haven-work.json mend.skill).
  const MEND_HAND = ['cordage', 'sewing'];
  // The craft each Haven work reads (villagerCompetence's wood and stone).
  const CRAFT_TASK = { wood: 'woodcraft', stone: 'stonework' };

  const methods = {
    // ---------- C. depth ----------
    npcSkillLevel(vid, sid) {
      try {
        if (!vid || !sid) return 0;
        const ks = this.knowledgeSkillsOf ? this.knowledgeSkillsOf(vid) : {};
        const e = ks && ks[sid];
        return e ? Math.min(3, e.level || 1) : 0;
      } catch (e) { warn('npcSkillLevel', e); return 0; }
    },
    // npcSkillUse: a day's real use of a known skill. Same rule as the
    // player's gainSkillLaneXP: XP adds up, 6 takes level 1 to 2, 12 takes
    // level 2 to 3. One use a skill a day (a day's work, not every swing).
    npcSkillUse(vid, sid, n) {
      try {
        const v = this.state && (this.personBooks ? this.personBooks(vid) : this.state.village); // their own fire's books
        if (!v || !vid || vid === this.villagerId) return false;
        if (!(this.npcKnowsSkill && this.npcKnowsSkill(vid, sid))) return false;
        const day = today(this);
        const used = v.npcSkillUsed = v.npcSkillUsed || {};
        const uk = vid + ':' + sid;
        if (used[uk] === day) return false;
        used[uk] = day;
        const X = v.npcSkillXp = v.npcSkillXp || {};
        const xp = X[vid] = X[vid] || {};
        xp[sid] = (xp[sid] || 0) + (n || 1);
        const lvl = this.npcSkillLevel(vid, sid);
        if (lvl < 1 || lvl >= 3) return false;
        if (xp[sid] < NEED_XP[lvl]) return false;
        const L = v.npcSkillLv = v.npcSkillLv || {};
        const rec = L[vid] = L[vid] || {};
        rec[sid] = lvl + 1;
        try { this.tele && this.tele('villager_skill_deepen', { vid, skill: sid, level: lvl + 1 }); } catch (e2) { warn('tele deepen', e2); }
        // its top opens its family's evolution, as the bearer's does (villager-magic.js)
        if (lvl + 1 >= 3 && this.npcSkillTopsOut) this.npcSkillTopsOut(vid, sid);
        return true;
      } catch (e) { warn('npcSkillUse', e); return false; }
    },
    // npcLaneTarget: what the skill-lane abilities a villager's skills carry
    // do to a target (steady_hands' craft.success, soft_step's
    // travel.encounter_chance), scaled at the skill's level like the
    // player's (modifiers.js scaledValue).
    npcLaneTarget(vid, target, base) {
      try {
        // The player by the same rule (Steve, On parity: "when in doubt we
        // treat them the same way"): the skills in the Codex at their levels.
        const sk = (this._knowIsPlayer && this._knowIsPlayer(vid))
          ? Object.keys(((this.state.codex || {}).skills) || {}).filter(k => ((((this.state.codex || {}).skills || {})[k] || {}).level || 0) >= 1)
          : (((((this.personBooks ? this.personBooks(vid) : this.state.village) || {}).npcSkills) || {})[vid] || []);
        if (!sk.length) return base;
        const mods = [];
        const seen = new Set();
        for (const a of (this.data.abilities || [])) {
          if (!a || a.lane !== 'skill') continue;
          const sid = a.skillId || a.id;
          if (sk.indexOf(sid) < 0) continue;
          // one carrier per skill and target: still_hands and steady_hands are the same hands
          if (seen.has(sid + '>' + target)) continue;
          const lvl = Math.max(1, this.npcSkillLevel(vid, sid));
          for (const m of (a.modifiers || [])) {
            if (!m || m.target !== target) continue;
            let val = m.value;
            if (m.scale === 'level' && lvl > 1) val = m.op === 'multiply' ? Math.pow(m.value, lvl) : m.value * lvl;
            mods.push(Object.assign({}, m, { value: val }));
            seen.add(sid + '>' + target);
          }
        }
        if (!mods.length) return base;
        return S.modifiers.resolve(base, target, mods, {});
      } catch (e) { warn('npcLaneTarget', e); return base; }
    },
    // skillFelt: the one line a day. Said only while the player is at Haven
    // (if you don't know, it doesn't show); never the same key two days running.
    skillFelt(key, line) {
      try {
        const v = this.state.village;
        if (!v || !line) return false;
        const day = today(this);
        const f = v.skillFelt = v.skillFelt || { day: -1, key: null, n: 0, byKey: {} };
        if (f.day === day) return false;
        if (f.key === key && f.day === day - 1) return false;
        if (!(this.playerAtHaven && this.playerAtHaven())) return false;
        f.day = day; f.key = key; f.n = (f.n || 0) + 1;
        f.byKey = f.byKey || {};
        f.byKey[key] = (f.byKey[key] || 0) + 1;
        this.say(line);
        try { this.tele && this.tele('skill_felt', { key, day }); } catch (e2) { warn('tele felt', e2); }
        return true;
      } catch (e) { warn('skillFelt', e); return false; }
    },
    _learnName(vid) {
      try { return (this.firstRef ? this.firstRef(vid) : null) || this.displayName(vid) || 'Someone'; } catch (e) { return 'Someone'; }
    },

    // ---------- A1. snares: one knowledge ----------
    villagerKnowsSnare(vid) {
      try {
        const vp = this.vpOf ? this.vpOf(vid) : null;
        return !!((vp && vp.knowsSnare) || (this.npcKnowsSkill && this.npcKnowsSkill(vid, 'snare_wire')));
      } catch (e) { warn('villagerKnowsSnare', e); return false; }
    },
    syncSnareSkill(only) {
      let n = 0;
      try {
        const v = this.state.village || {};
        const ids = only ? [only] : (v.roster || []);
        for (const vid of ids) {
          if (!vid || vid === this.villagerId) continue;
          const vp = this.vpOf ? this.vpOf(vid) : null;
          if (!vp) continue;
          const sk = !!(this.npcKnowsSkill && this.npcKnowsSkill(vid, 'snare_wire'));
          if (vp.knowsSnare && !sk) { this._snareSyncing = true; try { this.npcLearnSkill(vid, 'snare_wire'); } finally { this._snareSyncing = false; } n++; }
          else if (sk && !vp.knowsSnare) { vp.knowsSnare = true; n++; }
        }
      } catch (e) { warn('syncSnareSkill', e); }
      return n;
    },
    // huntSnareMult: the work-food hunt (foodStore.js takeGameNear) with
    // wire along the runs: 1.1 at snare level 1, 1.2 at 2, 1.375 at 3
    // (half the catch chance over 0.2). Not knowing it: 1.
    huntSnareMult(vid) {
      try {
        if (!this.villagerKnowsSnare(vid)) return 1;
        this.syncSnareSkill(vid);
        this.npcSkillUse(vid, 'snare_wire', 1);
        return 1 + (this.trapCatchChance(vid) - 0.2) * 0.5;
      } catch (e) { warn('huntSnareMult', e); return 1; }
    },
    // trapCatchChance: the snare's catch, what the trapper knows of the
    // wire (snare_wire's trap_success) and then the skill-lane abilities
    // their skills carry on the same target: scarecrow's x2 and poisoner's
    // x1.5 (abilities.json, hunt.trap_catch), the player's own trap rule
    // (checkTraps reads modTarget('hunt.trap_catch', 0.4), which carries the
    // same lane abilities). Capped at 0.95 like the player's.
    trapCatchChance(vid) {
      try {
        if (this._knowIsPlayer && this._knowIsPlayer(vid)) return Math.min(0.95, this.modTarget('hunt.trap_catch', 0.4));
        // then their held magic, the bearer's modTarget way (a pair such as The Long Con)
        const lane = this.npcLaneTarget(vid, 'hunt.trap_catch', this.knowTarget('hunt.trap_catch', 0.4, vid));
        return Math.min(0.95, this.magicTarget ? this.magicTarget(vid, 'hunt.trap_catch', lane) : lane);
      } catch (e) { warn('trapCatchChance', e); return 0.4; }
    },
    // snareLaneSkills: the bait skills that move a trapper's catch (scarecrow,
    // poisoner), for use and for telling which one changed a take.
    snareLaneSkills(vid) {
      try {
        const out = [];
        for (const sid of TRAP_LANE) if (this.npcKnowsSkill && this.npcKnowsSkill(vid, sid)) out.push(sid);
        return out;
      } catch (e) { warn('snareLaneSkills', e); return []; }
    },
    // huntSnareMultWithout: the same take without the bait skills (the
    // knowledge of the wire alone): what the trip would have been.
    huntSnareMultWithout(vid) {
      try {
        if (!this.villagerKnowsSnare(vid)) return 1;
        const c = Math.min(0.95, this.knowTarget('hunt.trap_catch', 0.4, vid));
        return 1 + (c - 0.2) * 0.5;
      } catch (e) { warn('huntSnareMultWithout', e); return 1; }
    },

    // ---------- A2. mending and cordage ----------
    havenMendMult(vid) {
      try {
        const sk = ((((Game.data || {}).havenWork || {}).mend) || {}).skill || {};
        const lm = this.npcSkillLevel(vid, 'mending');
        // the hand-craft beside mending: the splice (cordage) or the needle
        // (sewing, haven-work.json mend.skill.sewing): the better of the two,
        // never both added
        return 1 + (sk.perLevel || 0) * lm + this.mendHandCraft(vid).add;
      } catch (e) { warn('havenMendMult', e); return 1; }
    },

    // mendHandCraft: which hand-craft a mender brings to the nets and
    // cloth, and how much more it mends: cordage or sewing, the better one.
    mendHandCraft(vid) {
      const out = { sid: null, add: 0 };
      try {
        const sk = ((((Game.data || {}).havenWork || {}).mend) || {}).skill || {};
        for (const sid of MEND_HAND) {
          if (this.npcSkillLevel(vid, sid) <= 0) continue;
          const add = sk[sid] || 0;
          if (add > out.add) { out.sid = sid; out.add = add; }
        }
      } catch (e) { warn('mendHandCraft', e); }
      return out;
    },

    // ---------- A6. the axe, the pry bar, the line ----------
    // craftKnowTier(vid, task): knowing the craft of the day's work sets
    // how good a hand they are at it, on villagerCompetence's own ladder:
    // the craft learned (level 1) is the related trade's 1.2, the old trade
    // (level 2 and up) is the trade's 1.4. woodcraft for the wood, stonework
    // for the stone. 0 when it does not apply; it never lowers a hand.
    craftKnowTier(vid, task) {
      try {
        const sid = CRAFT_TASK[task];
        if (!sid || this._noCraftKnow) return 0;
        const lv = this.npcSkillLevel(vid, sid);
        return lv >= 2 ? 1.4 : lv >= 1 ? 1.2 : 0;
      } catch (e) { warn('craftKnowTier', e); return 0; }
    },
    // craftKnowUse(vid, task): at the work itself. A day of the work is a
    // use of the craft they know; when the craft lifted the hand above what
    // job, practice and temper make it, it is told.
    craftKnowUse(vid, task) {
      try {
        const sid = CRAFT_TASK[task];
        if (!sid || !this.villagerCompetence || this.npcSkillLevel(vid, sid) <= 0) return false;
        this.npcSkillUse(vid, sid, 1);
        const withIt = this.villagerCompetence(vid, task);
        this._noCraftKnow = true;
        let without;
        try { without = this.villagerCompetence(vid, task); } finally { this._noCraftKnow = false; }
        if (!(withIt > without)) return false;
        try { this.tele('skill_changed', { skill: sid, who: vid, kind: task }); } catch (e2) { warn('tele craft', e2); }
        return true;
      } catch (e) { warn('craftKnowUse', e); return false; }
    },
    // fishingYield(vid): what the fisher knows of the water: the knowledge
    // fish_yield on fishing.yield (knowledge.json fishing: L2 +15%, L3 +30%
    // more), the same target the player's nets read.
    fishingYield(vid) {
      try { return Math.max(1, this.knowTarget('fishing.yield', 1, vid)); }
      catch (e) { warn('fishingYield', e); return 1; }
    },

    // ---------- A7. a quarrel at Haven ----------
    // havenMediator(c): the best mediator at home for a quarrel, never one
    // of the two in it: what they know of mediation (knowledge.json mediate:
    // conflict_resolve 0.3 at L2, 0.6 at L3, social.conflict_resolve), read
    // from knowledge alone, the same rule for the bearer at home.
    havenMediator(c) {
      const out = { vid: null, val: 0 };
      try {
        const S2 = globalThis.Scattering || {};
        const home = this.campPeopleIds ? this.campPeopleIds('haven') : [];
        for (const id of home) {
          if (c && (id === c.a || id === c.b)) continue;
          const ks = this.knowledgeSkillsOf ? this.knowledgeSkillsOf(id) : {};
          if (!ks.mediate) continue;
          if (!out.learner) out.learner = id;
          const mods = S2.modifiers.collectKnowledgeModifiers({ mediate: ks.mediate }, this.data.knowledge || []);
          const val = S2.modifiers.resolve(0, 'social.conflict_resolve', mods, {});
          if (val > out.val) { out.vid = id; out.val = val; }
        }
      } catch (e) { warn('havenMediator', e); }
      return out;
    },
    // ---------- A7b. Diplomatic Incident: a quarrel ended by taking a side ----------
    // The card (w6 2026-12-25, agent decision): once in seven days its holder
    // can end a real quarrel over one person's head. It takes no roll. What
    // it costs is people: the one who won trusts the holder more and the
    // other the same amount less, the loser remembers who did it, those they
    // talk to hear of it, and what they held against the winner stays, cooler.
    quarrelSides(vid) {
      try {
        const v = this.state.village || {};
        if (!this.hasAbility || !this.hasAbility('diplomat')) return null;
        if (v.sidesDay != null && this.state.scholar.day - v.sidesDay < SIDES_DAYS) return null;
        const c = (v.conflicts || []).find(x => !x.resolved && x.known && (x.a === vid || x.b === vid));
        if (!c || !this._bothHome(c)) return null;
        return { c, them: vid, other: c.a === vid ? c.b : c.a };
      } catch (e) { warn('quarrelSides', e); return null; }
    },
    _bothHome(c) {
      const v = this.state.village || {}, dead = id => !!((this.vpOf && this.vpOf(id)) || {}).dead;
      return [c.a, c.b].every(id => (v.roster || []).includes(id) && !(v.away || {})[id] && !dead(id));
    },
    takeSides(winner) {
      const q = this.quarrelSides(winner);
      if (!q) return null;
      const v = this.state.village, loser = q.other, w = this._learnName(winner), l = this._learnName(loser);
      const n = this.trustGainProgressive ? this.trustGainProgressive(winner, SIDES_TRUST) : SIDES_TRUST;
      this.bumpTrust(winner, SIDES_TRUST, 'took their side');
      this.bumpTrust(loser, -n, 'took the other side');
      v.sidesDay = this.state.scholar.day;
      this._endOverHead(q.c, winner, loser);
      this.remember(winner, 'sided_with', 'took their side against ' + loser);
      this.remember(loser, 'sided_against', 'took ' + winner + "'s side against them");
      // the loser's circle feels it, and the tale goes round the usual way
      this.applyRep(loser, SIDES_TALE, 1, true);
      this.seedGossip('took_sides', SIDES_TALE, [loser, winner], true);
      this.say(`You say it in front of them both: ${w} is right. ${l} looks at you, not at ${w}, for a long moment, and goes to eat somewhere else. It's over. It isn't forgiven.`);
      this.tele('sides_taken', { by: 'player', winner, loser, trust: n });
      this.notePlaystyle('social'); this.socialTick(winner);
      this.save();
      return { ok: true, winner, loser, trust: n };
    },
    // The quarrel is over; the one it went against keeps half of what an open
    // quarrel puts between two people (grievanceBetween: 0.8 of its heat).
    _endOverHead(c, winner, loser) {
      const left = Math.round((c.tension || 0) * 0.4);
      c.resolved = true; c.tension = 0;
      if (left > 0 && this.recordGrievance) this.recordGrievance(loser, winner, 'overruled', left);
    },
    // sidesPick(c): somebody at home who holds the gift, is no part of it and
    // is closer to one of the two than to the other. They step in when it is
    // hot enough to turn into something worse (betrayal.js: 55 and over) and
    // nobody at home knows how to talk it down.
    sidesPick(c) {
      try {
        if (!c || c.resolved || (c.tension || 0) < SIDES_HOT || !this._bothHome(c) || !this.pairAffinity) return null;
        const v = this.state.village, day = this.state.scholar.day;
        let best = null;
        for (const id of (this.campPeopleIds ? this.campPeopleIds('haven') : [])) {
          if (id === c.a || id === c.b || (this._knowIsPlayer && this._knowIsPlayer(id))) continue;
          if (!this.npcHasAbility(id, 'diplomat')) continue;
          const last = (v.sidesBy || {})[id];
          if (last != null && day - last < SIDES_DAYS) continue;
          const lean = this.pairAffinity(id, c.a) - this.pairAffinity(id, c.b);
          if (lean && (!best || Math.abs(lean) > best.lean)) best = { by: id, winner: lean > 0 ? c.a : c.b, loser: lean > 0 ? c.b : c.a, lean: Math.abs(lean) };
        }
        return best;
      } catch (e) { warn('sidesPick', e); return null; }
    },
    _sidesAtHome(c) {
      const p = this.sidesPick(c);
      if (!p) return false;
      const v = this.state.village;
      (v.sidesBy = v.sidesBy || {})[p.by] = this.state.scholar.day;
      this._endOverHead(c, p.winner, p.loser);
      this.bondAdd(p.by, p.winner, SIDES_TRUST, 'took their side');
      this.bondAdd(p.by, p.loser, -SIDES_TRUST, 'took the other side');
      this.villagerAbilityEffect(p.by, 'diplomat', { winner: p.winner, loser: p.loser });
      this.tele('sides_taken', { by: p.by, winner: p.winner, loser: p.loser });
      if (c.known && this.playerAtHaven && this.playerAtHaven()) {
        const n = id => this._learnName(id);
        this.say(`${n(p.by)} has had enough of it, and says so in front of everyone: ${n(p.winner)} is right. That's the end of the argument. ${n(p.loser)} doesn't say a word to either of them all evening.`);
      }
      return true;
    },
    // quarrelCool(c): a day of a quarrel at Haven (game.js socialSimmer).
    // Nobody to mediate: it cools a point a day down to 30, as always. A
    // mediator at home talks it down by 1 + what they know (1.3 or 1.6 a
    // day), past 30, and at 10 it is over (mediateConflict's own line).
    quarrelCool(c) {
      try {
        if (!c || c.resolved) return false;
        const m = this.havenMediator(c);
        if (!m.vid) {
          // someone at home who knows mediation but not yet enough to move it
          // (level 1 adds nothing) still sits with it: a use, no change
          if (m.learner) this.personSkillUse(m.learner, 'mediate', 1);
          else if (this._sidesAtHome(c)) return true;
          if (c.tension > 30) c.tension -= 1;
          return false;
        }
        c.tension = Math.max(0, (c.tension || 0) - (1 + m.val));
        this.personSkillUse(m.vid, 'mediate', 1);
        try { this.tele('skill_changed', { skill: 'mediate', who: m.vid, kind: 'cool' }); } catch (e2) { warn('tele cool', e2); }
        if (c.tension <= 10) {
          c.resolved = true; c.tension = 0;
          try { this.tele('skill_changed', { skill: 'mediate', who: m.vid, kind: 'ended' }); } catch (e2) { warn('tele ended', e2); }
          if (c.known && this.playerAtHaven && this.playerAtHaven()) {
            const pair = `${this.displayName(c.a)} and ${this.displayName(c.b)}`;
            this.say((this._knowIsPlayer && this._knowIsPlayer(m.vid))
              ? `The talk around the fire, evening after evening, has worn down the old argument between ${pair}. It's over. Haven breathes easier.`
              : `${this._learnName(m.vid)} kept sitting with ${pair}, evening after evening. Today the old argument is simply over. Haven breathes easier.`);
          }
        }
        return true;
      } catch (e) { warn('quarrelCool', e); return false; }
    },

    // ---------- A3. boiling ----------
    // The best boiler at Haven: purify_boil's fuel_save (fire.fuel) stretches
    // a log over more litres. Nobody who knows it: 6L a log, as always.
    hearthBoiler() {
      const out = { vid: null, perLog: 6 };
      try {
        const v = this.state.village || {};
        for (const vid of (v.roster || [])) {
          if (vid === this.villagerId || (v.away || {})[vid]) continue;
          if (!(this.npcKnowsSkill && this.npcKnowsSkill(vid, 'purify_boil'))) continue;
          const vp = this.vpOf ? this.vpOf(vid) : null;
          if (!vp || vp.dead) continue;
          const f = this.knowTarget('fire.fuel', 1, vid);
          const per = 6 / Math.max(0.2, f);
          if (!out.vid || per > out.perLog) { out.vid = vid; out.perLog = per; }
        }
      } catch (e) { warn('hearthBoiler', e); }
      return out;
    },

    // ---------- A5. the store ----------
    // havenPreserver: the best preserver at home keeps Haven's pantry. One
    // person's preserving, never everyone's added: the skill-lane abilities
    // preserve_food carries on food.spoilage_days (preservation_instinct,
    // +2 days a level, abilities.json), the same rule for the bearer at
    // home (what they bring to their own pack) as for a villager. Nobody at
    // home who preserves: 0 days.
    havenPreserver() {
      const out = { vid: null, days: 0, slow: 1 };
      try {
        const v = this.state.village || {};
        const cx = (((this.state.codex || {}).skills) || {}).preserve_food;
        const key = today(this) + '|' + (v.roster || []).length + '|' + Object.keys(v.away || {}).filter(k => (v.away || {})[k]).join(',') + '|' + ((this.map || {}).px) + ',' + ((this.map || {}).py) + '|' + (v.party || []).length
          + '|' + (v.roster || []).filter(id => this.npcKnowsSkill && this.npcKnowsSkill(id, 'preserve_food')).map(id => id + ':' + ((((v.npcSkillLv || {})[id]) || {}).preserve_food || 0)).join(',')
          + '|' + (this.spoilBonusDays ? this.spoilBonusDays() : 0) + '|' + ((cx && cx.level) || 0) + '|' + (v.pantry || []).length + '|' + (this._noSpoilSlow ? 1 : 0);
        if (this._presCache && this._presCache.key === key) return this._presCache.out;
        const home = this.campPeopleIds ? this.campPeopleIds('haven') : [];
        // PRESERVE (agent/w10-preserve): a preserver brings two things, the
        // instinct's days at the boundary and the knowledge's slower clock
        // (food.js spoilSlowOf). One person keeps the pantry, so the best is
        // the one who would keep this pantry's food longest: the days, plus
        // what the slower clock saves over each good item's remaining days.
        const day = today(this);
        const left = [];
        for (const it of (v.pantry || [])) {
          if (!it || it.bonded || it.spoilDay == null || it.spoilDay >= 9000) continue;
          left.push(Math.max(0, it.spoilDay - day));
        }
        let best = -1;
        for (const id of home) {
          // the bearer at home keeps the stores as they keep their own pack
          // (food.js spoilBonusDays: preservation_instinct through the one
          // pipeline); a villager by the same skill-lane preserving
          let dd = 0, m = 1;
          const isP = this._knowIsPlayer && this._knowIsPlayer(id);
          if (isP) dd = this.spoilBonusDays ? this.spoilBonusDays() : 0;
          else if (this.npcKnowsSkill && this.npcKnowsSkill(id, 'preserve_food')) dd = Math.round(this.npcLaneTarget(id, 'food.spoilage_days', 0));
          else continue;
          if (!this._noSpoilSlow && this.spoilSlowOf) m = this.spoilSlowOf(isP ? null : id);
          if (dd <= 0 && m <= 1) continue;
          let score = 0;
          if (left.length) for (const l of left) score += dd + l * (1 - 1 / m);
          else score = dd + (m - 1);
          if (score > best) { best = score; out.vid = id; out.days = dd; out.slow = m; }
        }
        this._presCache = { key, out };
      } catch (e) { warn('havenPreserver', e); }
      return out;
    },
    // pantryKept(it): the preserver kept this pantry food from the rot
    // today (it would have turned without them). Told once an item a day;
    // a day it kept something is a use of the skill.
    _pantryKept(it, vid) {
      try {
        const day = today(this);
        if (!this._keptSeen || this._keptSeen.day !== day) this._keptSeen = { day, set: new WeakSet(), used: false };
        if (this._keptSeen.set.has(it)) return;
        this._keptSeen.set.add(it);
        try { this.tele('skill_changed', { skill: 'preserve_food', who: vid, kind: 'kept' }); } catch (e2) { warn('tele kept', e2); }
        if (!this._keptSeen.used) {
          this._keptSeen.used = true;
          this.personSkillUse(vid, 'preserve_food', 1);
          if (!(this._knowIsPlayer && this._knowIsPlayer(vid)) && this.skillFelt) this.skillFelt('preserve_food', `${this._learnName(vid)} turned the stores and dried what was going over: food that would have rotted is still good.`);
        }
      } catch (e) { warn('pantryKept', e); }
    },
    // personSkillUse: a day's real use of a skill, by whoever used it: a
    // villager's by npcSkillUse; the bearer's on the same thresholds (6 / 12,
    // one use a skill a day) in the Codex, by the Codex's own learnSkill.
    personSkillUse(who, sid, n) {
      try {
        if (!(this._knowIsPlayer && this._knowIsPlayer(who))) return this.npcSkillUse(who, sid, n);
        const e = (((this.state.codex || {}).skills) || {})[sid];
        if (!e || (e.level || 0) < 1 || e.level >= 3) return false;
        const v = this.state.village || {};
        const used = v.bearerSkillUsed = v.bearerSkillUsed || {};
        const day = today(this);
        if (used[sid] === day) return false;
        used[sid] = day;
        e.xp = (e.xp || 0) + (n || 1);
        if (e.xp < NEED_XP[e.level]) return false;
        return !!(this.learnSkill && this.learnSkill(sid, e.level + 1, 'practice'));
      } catch (e) { warn('personSkillUse', e); return false; }
    },

    // ---------- A4. steady hands ----------
    // The healer's hands, the bearer's too: the steady-hands skill at its
    // level, the same rule for both (only the skill lane, never a relic, so
    // nothing the bearer carries is counted twice or counted for one side).
    healerHands(vid) {
      try { return vid ? this.npcLaneTarget(vid, 'craft.success', 1) : 1; }
      catch (e) { warn('healerHands', e); return 1; }
    },

    // knowHealBonus: what the healer knows of wounds and the body adds to a
    // patch: the knowledge heal_bonus on healing.amount (knowledge.json:
    // wound_care L2 +5, L3 +12 more; anatomy L3 +8), read from the person's
    // knowledge only, the same rule for the bearer and a villager.
    knowHealBonus(vid) {
      const out = { add: 0, by: [] };
      try {
        const S2 = globalThis.Scattering || {};
        const ks = this.knowledgeSkillsOf ? this.knowledgeSkillsOf(vid) : {};
        for (const sid of HEAL_KNOW) {
          if (!ks[sid]) continue;
          const mods = S2.modifiers.collectKnowledgeModifiers({ [sid]: ks[sid] }, this.data.knowledge || []);
          const add = S2.modifiers.resolve(0, 'healing.amount', mods, {});
          if (add > 0) { out.add += add; out.by.push(sid); }
        }
      } catch (e) { warn('knowHealBonus', e); }
      return out;
    },
    healerPatch(vid, room) { // room: how much hurt there is to close
      const h = this.healerHands(vid);
      if (h > 1) {
        // the use deepens the skill: a villager's by npcSkillUse, the bearer's by the lane XP (game.js gainSkillLaneXP)
        if (this._knowIsPlayer && this._knowIsPlayer(vid)) { try { if (this.gainSkillLaneXP) this.gainSkillLaneXP('steady_hands', 1); } catch (e) { warn('bearer hands xp', e); } }
        else this.npcSkillUse(vid, 'steady_hands', 1);
      }
      // a day of healing is healer's work (need for what a healer knows)
      try {
        const v = this.state.village;
        if (v && vid) { v.healDays = v.healDays || {}; v.healDays[vid] = (v.healDays[vid] || 0) + 1; }
      } catch (e) { warn('heal days', e); }
      const kb = this.knowHealBonus(vid);
      // the patch is the work: what they know of it is used whether or not
      // its level adds yet (wound care's and anatomy's first levels add
      // nothing to a patch, and use is how they deepen); told only when it added
      for (const sid of HEAL_KNOW) {
        const known = (this._knowIsPlayer && this._knowIsPlayer(vid))
          ? (((((this.state.codex || {}).skills) || {})[sid] || {}).level || 0) >= 1
          : this.npcSkillLevel(vid, sid) > 0;
        if (known) this.personSkillUse(vid, sid, 1);
      }
      for (const sid of kb.by) {
        try { this.tele('skill_changed', { skill: sid, who: vid, kind: 'patch' }); } catch (e) { warn('tele patch', e); }
      }
      const patch = Math.round(PATCH * h + kb.add);
      return this.magicHeal ? this.magicHeal(vid, patch, { hands: true, room }) : patch; // the_touch and its kind (villager-magic.js)
    },

    // ---------- D. the bench, without a coin ----------
    // The old roll: 0.35 blind (L1), 0.85 with the materials known (L2+).
    // Now each attempt adds that much, times the hands, to the crafter's
    // tally for the recipe: an attempt that fails leaves its practice in
    // the tally, so the next one is closer (the same long-run share).
    villagerCraftSucceeds(vid, recipeId, level) {
      try {
        this.noteWorkedTask(vid, 'craft');
        const hands = this.npcLaneTarget(vid, 'craft.success', 1);
        if (hands > 1) this.npcSkillUse(vid, 'steady_hands', 1);
        const rate = Math.min(1, ((level || 1) >= 2 ? 0.85 : 0.35) * hands);
        return this.tallyCause('craft', vid + ':' + recipeId, rate);
      } catch (e) { warn('villagerCraftSucceeds', e); return false; }
    },

    // ---------- B. lessons ----------
    noteWorkedTask(vid, task) {
      try {
        const v = this.state.village;
        if (!v || !vid || !task) return;
        const day = today(this);
        const T = v.workTag = v.workTag || {};
        if (T[vid] && T[vid].day === day) return;
        T[vid] = { day, task };
        const W = v.workDays = v.workDays || {};
        const w = W[vid] = W[vid] || {};
        w[task] = (w[task] || 0) + 1;
        // side by side: anyone already at the same work today
        const sd = v.sideDays = v.sideDays || {};
        for (const other of Object.keys(T)) {
          if (other === vid || !T[other] || T[other].day !== day || T[other].task !== task) continue;
          const k = vid < other ? vid + '|' + other : other + '|' + vid;
          sd[k] = (sd[k] || 0) + 1;
        }
      } catch (e) { warn('noteWorkedTask', e); }
    },
    _sideDays(a, b) {
      const sd = ((this.state.village || {}).sideDays) || {};
      return sd[a < b ? a + '|' + b : b + '|' + a] || 0;
    },
    skillNeedFor(vid, sid) {
      try {
        const v = this.state.village || {};
        const w = (v.workDays || {})[vid] || {};
        if (sid === 'snare_wire') return (w.traps || w.hunt) ? 1 : 0;
        // the bait goes on wire: a hunter or trapper who sets snares
        if (TRAP_LANE.indexOf(sid) >= 0) return ((w.traps || w.hunt) && this.villagerKnowsSnare(vid)) ? 1 : 0;
        if (sid === 'mending' || MEND_HAND.indexOf(sid) >= 0) return (w.mend || 0) > 0 ? 1 : 0;
        if (sid === 'mediate') {
          // Haven needs a mediator when a quarrel lives there and nobody at home can sit with it
          const open = (v.conflicts || []).filter(q => q && !q.resolved && q.a !== vid && q.b !== vid);
          return (open.length && !open.some(q => this.havenMediator(q).vid)) ? 1 : 0;
        }
        if (sid === 'woodcraft') return (w.wood || 0) > 0 ? 1 : 0;
        if (sid === 'stonework') return (w.stone || 0) > 0 ? 1 : 0;
        if (sid === 'fishing') return (w.fish || 0) > 0 ? 1 : 0;
        if (sid === 'steady_hands') return ((w.tend || 0) + (w.craft || 0)) > 0 ? 1 : 0;
        if (sid === 'soft_step') return (w.road || 0) > 0 ? 1 : 0;
        if (HEAL_KNOW.indexOf(sid) >= 0) return ((v.healDays || {})[vid] || 0) > 0 ? 1 : 0;
        if (sid === 'preserve_food') {
          // Haven needs a preserver when its stores can rot and nobody at home keeps them
          const rots = ((v.pantry || []).some(it => it && (it.kcalEach || 0) > 0 && it.spoilDay != null && it.spoilDay < 9999));
          return (rots && !this.havenPreserver().vid) ? 1 : 0;
        }
        if (sid === 'purify_boil') {
          if (!(((v.water || {}).dirty || 0) > 0)) return 0;
          return this.hearthBoiler().vid ? 0 : 1;
        }
      } catch (e) { warn('skillNeedFor', e); }
      return 0;
    },
    lessonPull(teacher, learner, sid) {
      try {
        let add = LESSON.base;
        // A LEAD GOOD AT THE WORK (Steve 2026-12-28, question UI: "Yes: they
        // learn faster side by side; no flat output bonus."): the days worked
        // beside the teacher count at the teacher's level in the skill (a
        // level-3 hand teaches three times as fast beside you). Nobody's
        // catch or output changes; only the lesson's tally.
        add += Math.min(LESSON.sideMax, LESSON.sideDay * this._sideDays(teacher, learner)) * Math.max(1, this.npcSkillLevel(teacher, sid));
        add += LESSON.need * this.skillNeedFor(learner, sid);
        add += LESSON.perTeacherLevel * Math.max(0, this.npcSkillLevel(teacher, sid) - 1);
        let aff = 0;
        try { aff = this.pairAffinity ? this.pairAffinity(teacher, learner) : 0; } catch (e2) { warn('affinity', e2); }
        add += LESSON.regard * aff;
        return Math.max(0, add);
      } catch (e) { warn('lessonPull', e); return LESSON.base; }
    },
  };
  Object.assign(Game, methods);

  // B: a day on an assignment is a day of that work (need, side by side).
  const _resolve = Game.resolveOneAssignment;
  if (typeof _resolve === 'function') {
    Game.resolveOneAssignment = function (vid, a) {
      try { if (a && a.task) this.noteWorkedTask(vid, a.task); } catch (e) { warn('assignment work', e); }
      return _resolve.apply(this, arguments);
    };
  }
  // A5: Haven's pantry keeps by the best preserver at home, not by the
  // bearer wherever they are (food.js isSpoiled's default bonus is the
  // bearer's spoilBonusDays, which stays for the bearer's own pack).
  const _isSpoiled = Game.isSpoiled;
  if (typeof _isSpoiled === 'function') {
    Game.isSpoiled = function (it, bonus) {
      try {
        if ((bonus === undefined || bonus === null) && it && it.spoilDay != null && it.spoilDay <= today(this)) { // before its day it is good whoever keeps it (food.js isSpoiled)
          const pan = (this.state && this.state.village && this.state.village.pantry) || null;
          if (pan && pan.indexOf(it) >= 0) {
            const p = this.havenPreserver();
            const sp = _isSpoiled.call(this, it, p.days);
            if (!sp && p.vid && p.days > 0 && _isSpoiled.call(this, it, 0)) this._pantryKept(it, p.vid);
            return sp;
          }
        }
      } catch (e) { warn('pantry spoil', e); }
      return _isSpoiled.apply(this, arguments);
    };
  }
  // A1: a snare_wire lesson is the snare (one knowledge both ways).

  const _learn = Game.npcLearnSkill;
  if (typeof _learn === 'function') {
    Game.npcLearnSkill = function (vid, abilityId) {
      const ok = _learn.call(this, vid, abilityId);
      try {
        if (!this._snareSyncing && this.npcKnowsSkill && this.npcKnowsSkill(vid, 'snare_wire')) {
          const vp = this.vpOf ? this.vpOf(vid) : null;
          if (vp && !vp.knowsSnare) vp.knowsSnare = true;
        }
      } catch (e) { warn('snare learn sync', e); }
      return ok;
    };
  }
})();
