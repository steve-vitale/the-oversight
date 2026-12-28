// @ontology
// system: corruption
// description: Corruption system — the dark mirror of trust. Per-character 0-100, never shown as a number; felt through tells, unease, and witnessed acts. Slippery-slope cannibalism pipeline (butcher a person-corpse -> human meat -> eat), contextual consequences (exile in healthy villages, horror-without-exile when starving, power move when corrupted), fear as a social currency distinct from trust, bottom-up village corruption, NPC corruption arcs + temptation, psycho player spawns, and show framing for dark runs.
// provides:
//   - corruptionOf(who), addCorruption(n, reason), addNpcCorruption(vid, n, reason)
//   - villageCorruption(), cannibalNorm(), starvingVillage()
//   - corpseButcher(cid), eatCannibal(idx), humanMeatItem(), butcherPortions(c) -> 2-4 portions from the body (size, freshness) and the cutter's skill, no roll
//   - fearOf(vid, target), addFear(vid, target, n), avgFearOf(target), fearWeakness(target)
//   - psychoIntro(char), mantleWatch()
//   - onWatchIds(exclude) -> ids on watch at home now (a posted patrol, or who stood the night watch)
//   - nightWakers(exclude) -> [{id, why}] who is up near the stores at night
//   - corruptionTick() (per-part: cravings, fear decay, NPC drift, events)
//   - npcCannibalTick(), temptTick(), darkShowBeat(kind)
// rules:
//   - corruption_hidden: the number never renders in UI; it surfaces through behavior tells, unease lines, and witnessed acts (code: corruptionOf, Steve 2026-10-09)
//   - foil_drag: high player corruption drags trust gains — the two systems push against each other (code: trustGainProgressive wrap, Steve 2026-10-09)
//   - slope: the first cannibal meal costs the most trauma; repeats desensitize while corruption gains accelerate and cravings grow (code: eatCannibal, Steve 2026-10-09)
//   - feeds_only_where_the_body_lies: a corrupted villager in a starving village feeds only on an unburied body lying on their own node (deathPlaceOf); nobody feeds on the dead at a distance (code: npcCannibalTick, the lead's call 2026-12-25)
//   - contextual_norms: discovered cannibalism means exile in a healthy village, horror-without-exile when starving, a power move when corrupted (code: cannibalNorm, Steve 2026-10-09)
//   - fear_not_love: fear compels obedience but never loyalty; it collapses when the feared show weakness (code: addFear/fearWeakness, Steve 2026-10-09)
//   - bottom_up: village corruption emerges from its members' corruption, not a flag (code: villageCorruption, Steve 2026-10-09)
//   - televised_evil: evil is a legitimate path to power and the show notices dark runs (code: darkShowBeat, Steve 2026-10-09)
//   - terrible_bargain: real power at a real price — cravings, brittleness, exile risk, prion death (code: cravingTick, Steve 2026-10-09)
// consumes:
//   - state.scholar.corruption, state.village.corruption{}, state.village.dread{}
//   - recordCrime/justiceHeat (wrapped), observe/witnesses, addTrauma, contractDisease
/* CORRUPTION SYSTEM
 *
 * Trust is per-relationship and progressive. Corruption is per-character,
 * 0-100, the dark mirror: it measures what you've become. Others never see
 * the number — they sense it through behavior tells, witnessed acts, and
 * unease. High corruption drags trust gains (the foil), breeds fear (not
 * love), and at the top end the village's norms bend around you.
 *
 * Cannibalism is the slope, not a button: butcher a person-corpse for human
 * meat, then eat. The first meal is devastating; each repeat costs less
 * trauma (that's the horror) while corruption accelerates and cravings grow.
 * Prions don't care about cooking. Witnesses change everything — and what
 * "everything" means depends on what the village has been through.
 *
 * Villagers are full participants: they corrupt bottom-up, tempt, normalize,
 * and can become the corrupt figures who shift a village's norms.
 */
(function () {
  'use strict';
  const G = (typeof globalThis !== 'undefined' && globalThis.Scattering && globalThis.Scattering.Game)
    ? globalThis.Scattering.Game
    : (typeof Game !== 'undefined' ? Game : null);
  if (!G) return;
  const R = Math.random;

  const clamp100 = n => Math.max(0, Math.min(100, Math.round(n || 0)));

  const methods = {
    // ============ CORE STATE ============
    // corruptionOf('player'|'scholar') or a villager id. Hidden number —
    // never rendered; fiction surfaces it.
    corruptionOf(who) {
      try {
        if (who === 'player' || who === 'scholar' || (this.villagerId && who === this.villagerId))
          return clamp100((this.state.scholar || {}).corruption);
        const v = this.state.village || {};
        return clamp100((v.corruption || {})[who]);
      } catch (e) { return 0; }
    },
    addCorruption(n, reason) {
      const s = this.state.scholar; if (!s) return 0;
      const before = clamp100(s.corruption);
      s.corruption = clamp100(before + n);
      if (s.corruption > before) this.corruptionThresholdBeat(before, s.corruption, reason);
      return s.corruption;
    },
    addNpcCorruption(vid, n, reason) {
      if (!vid || vid === this.villagerId) return this.addCorruption(n, reason);
      const v = this.state.village; if (!v) return 0;
      v.corruption = v.corruption || {};
      v.corruption[vid] = clamp100((v.corruption[vid] || 0) + n);
      return v.corruption[vid];
    },
    // corruptionThresholdBeat: the fiction notices crossings. Mostly felt,
    // not told — unease lines, tells surfacing, the show noticing.
    corruptionThresholdBeat(before, after, reason) {
      const crossed = [30, 60, 85].filter(t => before < t && after >= t);
      if (!crossed.length) return;
      const t = crossed[crossed.length - 1];
      if (t === 30) {
        this.say('Something in you has shifted, and you know exactly when it happened. You catch your own reflection in still water and look away first.');
      } else if (t === 60) {
        this.say('You don\'t flinch anymore. That\'s the part that scares you — on the nights you let it. The hunger has a voice now, and it sounds like yours.');
        this.darkShowBeat('threshold60');
      } else if (t === 85) {
        this.say('There isn\'t much left in you that the old you would recognize. What\'s left is honest about what it wants. That\'s worse, somehow.');
        this.darkShowBeat('threshold85');
      }
    },

    // ============ VILLAGE-LEVEL ============
    // villageCorruption: bottom-up mean of the living roster + player.
    villageCorruption() {
      try {
        const v = this.state.village || {};
        const roster = (v.roster || []).filter(id => {
          try { const vp = this.vpOf(id); return vp && !vp.dead; } catch (e) { return true; }
        });
        let sum = clamp100((this.state.scholar || {}).corruption), n = 1;
        for (const id of roster) {
          if (id === this.villagerId) continue;
          sum += clamp100((v.corruption || {})[id]); n++;
        }
        return n ? sum / n : 0;
      } catch (e) { return 0; }
    },
    // starvingVillage: sustained food stress. Starvation deaths in the last
    // week, or a third of the living roster deep in hunger.
    starvingVillage() {
      try {
        const v = this.state.village || {};
        const day = (this.state.scholar || {}).day || 0;
        const recent = (v.fallen || []).filter(f => /starv/i.test(f.cause || '') && (day - (f.day || 0)) <= 7);
        if (recent.length >= 1) return true;
        const roster = (v.roster || []).filter(id => id !== this.villagerId);
        if (!roster.length) return false;
        let hungry = 0;
        for (const id of roster) {
          try { if ((this.npcNeeds(id).hunger || 0) >= 70) hungry++; } catch (e) {}
        }
        return hungry >= Math.max(2, Math.ceil(roster.length / 3));
      } catch (e) { return false; }
    },
    // cannibalNorm: what would THIS village tolerate today? Answerable from
    // existing state — food stress, recent deaths, members' corruption.
    //   exile: healthy village. Discovered cannibalism = exile.
    //   horror: starving village. Horror without exile — desperation moved the line.
    //   power: corrupted village. The quickest source of power.
    cannibalNorm() {
      try {
        if (this.villageCorruption() >= 45) return 'power';
        // a corrupt figurehead bends norms even before the mean catches up
        const v = this.state.village || {};
        const roster = (v.roster || []);
        for (const id of roster) {
          if (clamp100((v.corruption || {})[id]) >= 60) { /* fall through to check leadership */ break; }
        }
        if (this.starvingVillage()) return 'horror';
        return 'exile';
      } catch (e) { return 'exile'; }
    },

    // ============ FEAR (distinct from trust) ============
    // v.dread[targetVid][vid] = how much vid fears target. Fear compels
    // obedience but never loyalty; it collapses on shown weakness.
    fearOf(vid, target) {
      try {
        const d = ((this.state.village || {}).dread || {})[target || this.villagerId] || {};
        return clamp100(d[vid]);
      } catch (e) { return 0; }
    },
    addFear(vid, target, n) {
      try {
        const v = this.state.village; if (!v || !vid) return 0;
        target = target || this.villagerId;
        v.dread = v.dread || {}; v.dread[target] = v.dread[target] || {};
        v.dread[target][vid] = clamp100((v.dread[target][vid] || 0) + n);
        return v.dread[target][vid];
      } catch (e) { return 0; }
    },
    avgFearOf(target) {
      try {
        const v = this.state.village || {};
        const roster = (v.roster || []).filter(id => id !== (target || this.villagerId));
        if (!roster.length) return 0;
        let sum = 0;
        for (const id of roster) sum += this.fearOf(id, target);
        return sum / roster.length;
      } catch (e) { return 0; }
    },
    // fearWeakness: the feared show weakness — fear collapses into contempt.
    fearWeakness(target) {
      try {
        const v = this.state.village || {};
        const tm = v.dread[target || this.villagerId] || {};
        let any = false;
        for (const vid of Object.keys(tm)) {
          if ((tm[vid] || 0) >= 20) {
            tm[vid] = clamp100(tm[vid] - 45); any = true;
            try {
              const r = this.repOf(vid);
              r.honest = (r.honest || 0) - 8;
              this.remember(vid, 'saw_weakness', 'watched the feared one break');
            } catch (e) {}
          }
        }
        if (any) this.say('Something in the air changes. Fear curdles when it sees weakness — and everyone just saw.');
        return any;
      } catch (e) { return false; }
    },

    // ============ THE SLOPE: BUTCHER -> MEAT -> EAT ============
    humanMeatItem(units) {
      const day = (this.state.scholar || {}).day || 0;
      return {
        plantId: 'meat_human', foodKind: 'meat', foodState: 'raw',
        edible: true, units: units || 1, kcalEach: 550, hiddenKcal: 550,
        spoilDay: day + 2, unit: 'portion', kg: 0.4,
        name: 'human meat',
        desc: 'You know exactly what this is. That\'s the worst part.',
        // PRIONS (Steve 2026-10-09): cooking doesn't kill it. Nothing kills it.
        prionRisk: { p: 0.15, id: 'trembles', note: 'prions — cooking doesn\'t kill them' },
      };
    },
    // butcherPortions(c): how much the knife takes, from causes, not a roll
    // (w9 2026-12-25, the lead: the body's size, how fresh it is, and the
    // skill of the one cutting). Two at least; one more for a big body (one
    // who ate more than most, their kcalPerDay at or over BIG_EATER), one
    // more for hands that know how to clean a kill (the 'clean' technique,
    // butcherYieldFrac's skill); a bloating body loses one, a rotting one or
    // bones lose two. Never outside the old 2-4. The blade is the gate above.
    butcherPortions(c) {
      const BIG_EATER = 2200;
      let big = false;
      try { const p = c && c.villagerId && this.vpOf ? this.vpOf(c.villagerId) : null; big = !!p && (p.kcalPerDay || 0) >= BIG_EATER; } catch (e) { console.warn('[corruption] body size', e); }
      let skilled = false;
      try { skilled = !!(this.knowsTechnique && this.knowsTechnique('clean')); } catch (e) { console.warn('[corruption] skill', e); }
      const stage = this.corpseStage ? this.corpseStage(c) : 0; // 0 fresh, 1 stiff, 2 bloating, 3 rotting, 4 bones
      const lost = stage >= 3 ? 2 : stage === 2 ? 1 : 0;
      return Math.max(2, Math.min(4, 2 + (big ? 1 : 0) + (skilled ? 1 : 0) - lost));
    },
    // corpseButcher(cid): butcher a PERSON corpse for meat. The enabler, not
    // the act — but desecration has its own weight and its own witnesses.
    corpseButcher(cid) {
      if (this.over) return null;
      const c = (this.corpses ? this.corpses() : []).find(x => x.id === cid);
      if (!c || c.buried) { this.say('Nothing there.'); return null; }
      // PERSON-GATE (crisis leg r7 2026-10-13): every villager death registers
      // kind 'villager' (starvation, thirst, wounds — corpses.js:110), not
      // 'person'. The old bare kind!=='person' check refused ALL villager
      // corpses, so the slope could never start on famine deaths. corpseIsPerson
      // covers both sapient-dead kinds; animals/monsters stay refused, honestly.
      const isPerson = this.corpseIsPerson ? this.corpseIsPerson(c) : c.kind === 'person';
      if (!isPerson) { this.say('Field-dressing handles animals. This is the other kind of butchery — and it is only for the dead who were people.'); return null; }
      if (c.butchered) { this.say('There\'s nothing left to take that way.'); return null; }
      const s = this.state.scholar;
      if (c.node.x !== this.map.px || c.node.y !== this.map.py ||
          // R52 FIX (journey-deepening r52, same falsy-0 class as r51's
          // corpses.js fix): 0 is a real edge cell, not "missing" — `|| 4`
          // read a scholar at (4,0) as standing at the center (4,4).
          Math.max(Math.abs(c.mx - (s.mx ?? 4)), Math.abs(c.my - (s.my ?? 4))) > 1) {
        this.say('Too far — get closer to the body.'); return null;
      }
      if (this.hasCuttingTool && !this.hasCuttingTool()) {
        this.say('You need a blade for this. Your hands aren\'t enough — thank whatever\'s left of your conscience for that.'); return null;
      }
      const units = this.butcherPortions(c); // 2-4, from the body and the hands
      const meat = this.humanMeatItem(units);
      // merge into an identical stack only (fungibility rule)
      const inv = s.inventory;
      const ex = inv.find(x => x.plantId === 'meat_human' && !x.keepsake && (!this.stacksMatch || this.stacksMatch(x, meat)));
      if (ex) ex.units = (ex.units || 1) + units; else inv.push(meat);
      c.butchered = true;
      this.tickAction(4);
      // the weight: worse than looting. You didn't take their pack — you took them.
      let trauma = 6;
      try { trauma += this.corpseTrauma(c, {}); } catch (e) { trauma += 8; }
      this.addTrauma(trauma);
      this.addCorruption(4, 'butchered a person');
      const wit = (this.witnesses ? this.witnesses(3) : []) || [];
      const known = this.nameKnown ? this.nameKnown(c.villagerId) : true;
      const who = known && c.villagerId ? this.displayName(c.villagerId) : 'them';
      this.say(`You butcher ${who}. Your hands know exactly what they're doing, and that's what will stay with you. (+${trauma} trauma)`);
      if (wit.length) {
        try { this.observe('butcher_person', { target: c.villagerId }); } catch (e) {}
        try { this.recordCrime('desecration', { victim: c.villagerId, witnessed: true }); } catch (e) {}
        this.say('Someone is watching. You hear the sound they make, and you will hear it again tonight.');
      } else {
        try { this.recordCrime('desecration', { victim: c.villagerId, witnessed: false }); } catch (e) {}
        this.say('Nobody saw. The knowledge sits in you like something swallowed whole.');
      }
      return meat;
    },
    // eatCannibal(idx): THE ACT. Routed from eatOne for human meat.
    // Slope: trauma = 35 * 0.82^meals (min 6); corruption = 14 + 3*meals (cap 30).
    eatCannibal(idx) {
      const s = this.state.scholar;
      if (this.over) return false;
      const eaterId=this.villagerId, intakeEater = this.captureIntakeEater(eaterId);
      const it = (s.inventory || [])[idx];
      if (!it || it.plantId !== 'meat_human' || (it.units || 0) <= 0) {
        this.say('Nothing edible there.'); return false;
      }
      // SPOILAGE (break-it food r4): rot isn't food. eatOne routes meat_human
      // here BEFORE its own rot check, and the old eatCannibal never checked —
      // rotten human meat ate at full 550 kcal/portion. Same bonus-aware
      // boundary as eatOne; refuse honestly, leave the rot for the dawn sweep.
      const spoilBonus = Math.round(this.modTarget('food.spoilage_days', 0));
      if (this.isSpoiled && this.isSpoiled(it, spoilBonus)) {
        this.say(`The ${it.name} went bad — beyond eating. You leave it for the flies.`);
        return false;
      }
      const meals = s.cannibalMeals || 0;
      const first = meals === 0;
      // trauma desensitizes; corruption accelerates. That's the horror.
      const trauma = Math.max(6, Math.round(35 * Math.pow(0.82, meals)));
      const corrGain = Math.min(30, 14 + 3 * meals);
      const norm = this.cannibalNorm();
      const wit = (this.witnesses ? this.witnesses(3) : []) || [];
      // approving witnesses: the corrupt don't judge — they recognize.
      const approving = wit.filter(id => { try { return this.corruptionOf(id) >= 50; } catch (e) { return false; } });
      const horrified = wit.filter(id => approving.indexOf(id) < 0);
      this.tickAction(1);
      // eat it: the calories are real. So is everything else.
      const cap = this.kcalCap ? this.kcalCap() : 99999;
      const kcal = Math.min(it.kcalEach || 550, Math.max(0, cap - (s.kcal || 0)));
      s.kcal = this.bellyAfter((s.kcal || 0) + (it.kcalEach || 550));
      this.recordHarvestIntake(intakeEater, [{item:it,kcal:it.kcalEach || 550,nourishment:this.villagerId===eaterId && s.health>0?kcal:0}], 'cannibal');
      it.units -= 1; if (it.units <= 0) s.inventory.splice(idx, 1);
      s.cannibalMeals = meals + 1;
      s.lastCannibalDay = s.day || 0;
      s.cravingFedDay = s.day || 0; // the gnawing quiets. For now.
      this.addTrauma(trauma);
      this.addCorruption(corrGain, 'ate human meat');
      // PRIONS: cooking doesn't kill them. Nothing does.
      if (!((s.atePrionSafe) /* no such thing */) && R() < 0.15) {
        try { this.contractDisease('trembles', { source: 'human meat' }); } catch (e) {}
        this.say('Something in it was wrong in a way fire can\'t fix. Prions don\'t cook out. You know this. You ate it anyway.');
      }
      if (first) {
        this.say(`The first bite is the worst thing you have ever done, and your body knows it before your mind catches up. You shake for an hour. (+${trauma} trauma — it will never be this bad again, and that thought is its own horror)`);
        s._nightmareWarned = true;
      } else {
        const lines = [
          `Easier this time. That's what frightens you, in the quiet moments. (+${trauma} trauma)`,
          `Your hands don't shake anymore. You remember when they did. (+${trauma} trauma)`,
          `It tastes like meat. That's the whole problem — it just tastes like meat. (+${trauma} trauma)`,
        ];
        this.say(lines[Math.floor(R() * lines.length)]);
      }
      if (horrified.length) {
        try { this.observe('cannibalism', {}); } catch (e) {}
        try { this.recordCrime('cannibalism', { witnessed: true }); } catch (e) {}
        if (norm === 'exile') {
          this.say('They watched you eat one of us. There is no coming back from their faces. (In a healthy village, this means exile.)');
        } else if (norm === 'horror') {
          this.say('They watched. Nobody moves to stop you — there\'s no strength left for outrage, only horror. Desperation moved the line; it didn\'t erase what you did.');
        } else {
          // power: the quickest source of power. Fear does the talking.
          for (const id of horrified) this.addFear(id, this.villagerId, 30);
          this.say('They watched — and they understood. In a village like this one has become, what you did isn\'t madness. It\'s a résumé. (Fear +30 among witnesses)');
        }
      } else if (wit.length === 0) {
        try { this.recordCrime('cannibalism', { witnessed: false }); } catch (e) {}
        this.say('Nobody saw. The crime stays on the books anyway — unsolved, waiting for someone to ask the right question.');
      }
      for (const id of approving) {
        try {
          this.bumpTrust(id, 4);
          this.remember(id, 'shared_secret', 'they watched you feed and didn\'t look away');
        } catch (e) {}
      }
      if (approving.length) this.say('One of them doesn\'t look away. Later, they\'ll remember that you noticed they didn\'t.');
      this.darkShowBeat(wit.length ? 'cannibalism_witnessed' : 'cannibalism_hidden');
      return true;
    },

    // ============ CRAVINGS (the slope gets steeper) ============
    // At 60+ corruption the hunger has a voice. Abstaining costs.
    cravingTick() {
      try {
        const s = this.state.scholar; if (!s || this.over) return;
        const c = clamp100(s.corruption);
        if (c < 60) return;
        if ((this.dayPart || 0) !== 0) return; // dawn only
        const since = (s.day || 0) - (s.cravingFedDay || 0);
        if (since < 3) return;
        const drain = c >= 85 ? 10 : 6;
        s.energy = Math.max(0, (s.energy || 0) - drain);
        const lines = [
          'The gnawing is back. Ordinary food sits in you like ash. You know what would quiet it.',
          'You catch yourself looking at people the way you used to look at game trails. You hate yourself for the comparison. It doesn\'t stop.',
          'Three days. The hunger has stopped asking and started insisting. (-' + drain + ' energy until fed)',
        ];
        this.say(lines[Math.floor(R() * lines.length)]);
      } catch (e) {}
    },

    // ============ NPC CORRUPTION (bottom-up) ============
    npcDriftTick() {
      try {
        if ((this.dayPart || 0) !== 0) return; // dawn only
        const v = this.state.village || {};
        const starving = this.starvingVillage();
        // the feared set the tone: a highly corrupt figure normalizes
        let topCorr = 0;
        for (const id of (v.roster || [])) topCorr = Math.max(topCorr, clamp100((v.corruption || {})[id]));
        if (topCorr < 60 && !starving) return;
        for (const id of (v.roster || [])) {
          if (id === this.villagerId) continue;
          let vp = null; try { vp = this.vpOf(id); } catch (e) {}
          if (vp && vp.dead) continue;
          this.addNpcCorruption(id, 1, starving ? 'hunger erodes' : 'the feared set the tone');
        }
        if (starving) {
          // HUNGER POOL (journey-crisis r37 2026-10-21): this was a single
          // line said every hungry dawn — it parroted identically for a
          // week straight in the r37 sims. Same quiet register, four ways.
          const hungerLines = [
            'Hunger is doing its slow work on everyone. The lines get thinner every hungry day.',
            'Another hungry dawn. People move a half-step slower, like the air got thicker overnight.',
            'The fire is quieter on hungry mornings. Nobody has spare breath for talking.',
            'Cheekbones. You start noticing cheekbones — yours in the wash bucket, theirs across the fire.',
          ];
          this.say(hungerLines[Math.floor(R() * hungerLines.length)]);
        }
      } catch (e) {}
    },
    // npcCannibalTick: rarely, in a starving village, someone crosses the
    // line on their own. Evidence, not a cutscene — discovery detonates later.
    npcCannibalTick() {
      try {
        if ((this.dayPart || 0) !== 0) return;
        if (!this.starvingVillage()) return;
        if (R() > 0.12) return;
        const v = this.state.village || {};
        // PERSON-GATE (crisis leg r7 2026-10-13): corpseIsPerson, not bare
        // kind==='person' — villager-kind famine dead count (see corpseButcher).
        const corpses = (this.corpses ? this.corpses() : []).filter(c => (this.corpseIsPerson ? this.corpseIsPerson(c) : c.kind === 'person') && !c.buried && !c.butchered && !c.npcFed);
        if (!corpses.length) return;
        const cands = (v.roster || []).filter(id => {
          if (id === this.villagerId) return false;
          let vp = null; try { vp = this.vpOf(id); } catch (e) {}
          if (vp && vp.dead) return false;
          return clamp100((v.corruption || {})[id]) >= 35;
        });
        if (!cands.length) return;
        // A BODY IS WHERE IT IS (w9 2026-12-25, the lead's call): one can
        // only feed on the dead lying where they are (deathPlaceOf, as for
        // the dead: with the bearer, else their own node). It used to take
        // any unburied body at any distance.
        const placeOf = (id) => { try { return this.deathPlaceOf ? this.deathPlaceOf(id) : null; } catch (e) { console.warn('[corruption] feeder place', e && e.message); return null; } };
        const near = (id) => { const pl = placeOf(id); return pl ? corpses.filter(c => c.node && c.node.x === pl.x && c.node.y === pl.y) : []; };
        const able = cands.filter(id => near(id).length);
        if (!able.length) return;
        const vid = able[Math.floor(R() * able.length)];
        const here = near(vid);
        const c = here[Math.floor(R() * here.length)];
        c.butchered = true; c.npcFed = vid;
        this.addNpcCorruption(vid, 12, 'fed in the hungry dark');
        // evidence: gnawed remains. Examining the corpse can discover it.
        try { this.seedGossip('cannibalism_rumor', { honest: -20, generous: -15 }, []); } catch (e) {}
        // normalization: the village's line moves a fraction
        v.normShift = (v.normShift || 0) + 1;
      } catch (e) { console.warn('[corruption] npc feeding', e && e.message); }
    },
    // discoverNpcCannibalism: the player examines a desecrated corpse and
    // puts it together. Retroactive detonation.
    discoverNpcCannibalism(cid) {
      try {
        const c = (this.corpses ? this.corpses() : []).find(x => x.id === cid);
        if (!c || !c.npcFed || c.npcKnown) return false;
        c.npcKnown = true;
        const vid = c.npcFed;
        const nm = this.displayName ? this.displayName(vid) : 'someone';
        this.say(`The marks on the bones aren't from animals. You know butchering when you see it — and you know whose hands, from the gossip, from the way ${nm} won't meet anyone's eyes. The village will know by nightfall.`);
        try { this.seedGossip('cannibalism', { honest: -30, generous: -20 }, (this.witnesses ? this.witnesses(6) : []) || []); } catch (e) {}
        try { this.bumpTrust(vid, -25); } catch (e) {}
        try { this.remember(vid, 'exposed_cannibal', 'you found what they did to the dead'); } catch (e) {}
        const wit = (this.witnesses ? this.witnesses(3) : []) || [];
        for (const id of wit) this.addFear(id, vid, 15);
        // normalization: seeing it done makes your own line thinner
        const s = this.state.scholar;
        s.cannibalNormFactor = Math.max(0.6, (s.cannibalNormFactor || 1) * 0.9);
        return true;
      } catch (e) { return false; }
    },
    // temptTick: a corrupt villager tempts or pressures the player. Rare.
    // NO COIN (dice census #8, 2026-12-17; was 5% a day): they offer when
    // they SEE you hungry. A corrupt resident (corruption 55+) within sight
    // of you, while your belly is under a quarter full, offers once for that
    // hunger; eat past half full and the next hunger is a new chance. The
    // most corrupt one present makes the offer.
    temptTick() {
      try {
        if (this.over) return;
        const v = this.state.village || {};
        const s = this.state.scholar || {};
        let cap = 3000; try { cap = this.kcalCap ? this.kcalCap() : 3000; } catch (e) { console.warn('[corruption] tempt cap', e); }
        const belly = (s.kcal || 0) / Math.max(1, cap);
        if (belly >= 0.5) { s._temptedHunger = false; return; }
        if (belly >= 0.25 || s._temptedHunger) return;
        let near = [];
        try { near = (this.witnesses && this.witnesses(6)) || []; } catch (e) { console.warn('[corruption] tempt witnesses', e); }
        const cands = (v.roster || []).filter(id => {
          if (id === this.villagerId || !near.includes(id)) return false;
          let vp = null; try { vp = this.vpOf(id); } catch (e) {}
          if (vp && vp.dead) return false;
          return clamp100((v.corruption || {})[id]) >= 55;
        });
        if (!cands.length) return;
        cands.sort((a, b) => clamp100((v.corruption || {})[b]) - clamp100((v.corruption || {})[a]));
        const vid = cands[0];
        s._temptedHunger = true;
        const nm = this.displayName ? this.displayName(vid).split(' ')[0] : 'Someone';
        // an offer: real meat, real choice. Take it or leave it — both are on you.
        const meat = this.humanMeatItem(1);
        s.inventory.push(meat);
        this.say(`${nm} presses a wrapped parcel into your hands without a word. The weight of it tells you everything before you open it. "Eat," they murmur. "No one will know." (They're wrong about that last part — but that's your problem now.)`);
        try { this.remember(vid, 'offered_meat', 'they offered you human meat'); } catch (e) {}
      } catch (e) {}
    },

    // ============ PSYCHO SPAWN ============
    // psychoIntro: you spawned as one of the dark ones. Flashback, inner
    // voice, starting corruption — the fiction acknowledges what you are
    // without handing you a villain manual.
    psychoIntro(char) {
      try {
        const s = this.state.scholar; if (!s || s._psychoIntroFired) return false;
        const dark = char && char.personality && char.personality.dark;
        if (!dark || dark.kind !== 'malicious') {
          // also catch rosterChars form
          const d2 = this.npcDark ? this.npcDark(this.villagerId) : null;
          if (!d2 || d2.kind !== 'malicious') return false;
        }
        const tell = this.darkTellOf(dark && dark.kind === 'malicious' ? dark : this.npcDark(this.villagerId));
        s._psychoIntroFired = true;
        s.darkPath = true;
        if (!s.corruption) s.corruption = 20;
        const first = (char && char.name ? char.name : 'You').split(' ')[0];
        this.say(`FLASHBACK — before the scattering, there was an incident. People who knew you then use careful words about it now. You remember it differently than they do. You remember it clearly.`);
        if (tell && tell.note) {
          let note = tell.note.replace(/\{first\}/g, first).replace(/\{They\}/g, 'You').replace(/\{they\}/g, 'you').replace(/\{their\}/g, 'your').replace(/\{them\}/g, 'you');
          this.say(note);
        }
        if (tell && tell.quirk) this.say(`People will notice: ${tell.quirk}. Let them. It's useful, being underestimated — or feared.`);
        this.say(`INNER VOICE: the others are already afraid. Fear is a kind of respect that doesn't ask for anything back. You could build something here — not on trust. On what people will do to stay on your good side. (Corruption starts at 20. The slope is yours to walk — or not.)`);
        return true;
      } catch (e) { return false; }
    },
    // mantleWatch: the mantle passes to another villager on death. If the
    // new bearer is one of the dark ones, the intro fires for them too.
    // Also: a corrupt NPC's corruption follows them into the player's hands.
    mantleWatch() {
      try {
        const s = this.state.scholar; if (!s) return;
        if (this._lastBearer === this.villagerId) return;
        this._lastBearer = this.villagerId;
        const v = this.state.village || {};
        if (v.corruption && v.corruption[this.villagerId]) {
          s.corruption = clamp100(v.corruption[this.villagerId]);
          delete v.corruption[this.villagerId];
        }
        let char = null;
        try { char = ((this.generatedRoster || []).find(c => c.id === this.villagerId)) || null; } catch (e) {}
        if (!char) { try { char = { personality: { dark: this.npcDark(this.villagerId) } }; } catch (e) {} }
        this.psychoIntro(char || {});
      } catch (e) {}
    },

    // ============ SHOW FRAMING ============
    // darkShowBeat: evil is televised. The audience notices a dark run —
    // ratings, gamblers, dark-lane fans. Villains are good TV.
    darkShowBeat(kind) {
      try {
        if (!this.state.systemArrived) return;
        const lines = {
          threshold60: '"OH. OH. The gamblers are recalculating EVERYTHING. We have a VILLAIN, folks — a real one! Ratings are SPIKING!"',
          threshold85: '"There it is. There IT is. The audience has chosen its favorite monster, and it\'s YOU. The fan mail is... unsettling. We\'re reading all of it on air."',
          cannibalism_witnessed: '"DID YOU SEE THAT?! The censors looked away but WE didn\'t! Clip it! CLIP IT! The dark-lane fans are losing their MINDS!"',
          cannibalism_hidden: '"Something happened out there just now. The cameras caught... hmm. We\'ll enhance that in post. The audience loves a mystery with teeth."',
          fear_reign: '"Look at them obey. Not love — OBEY. There\'s a difference, and the difference is DELICIOUS television."',
        };
        const line = lines[kind];
        if (line && this.sysSay) this.sysSay(line);
      } catch (e) {}
    },
    // darkCarePackage: dark-lane fans send things. Rare, ominous.
    darkCarePackageTick() {
      try {
        if (!this.state.systemArrived) return;
        if ((this.dayPart || 0) !== 0) return;
        const c = clamp100((this.state.scholar || {}).corruption);
        if (c < 60) return;
        const s = this.state.scholar;
        if ((s.day || 0) - (s._darkPackDay || -99) < 5) return;
        if (R() > 0.08) return;
        s._darkPackDay = s.day || 0;
        s.inventory.push(this.humanMeatItem(2));
        this.say('📦 A care package drops from the sky. No parachute — it just falls, like it couldn\'t wait. The note is unsigned: "WE LOVE WHAT YOU\'RE BECOMING. — your dark fans." Inside, wrapped with care: meat. You know what kind. They knew you\'d know.');
      } catch (e) {}
    },

    // nearButcherableCorpse: a person-corpse in butcher range (same node, adjacent cell).
    nearButcherableCorpse() {
      try {
        const s = this.state.scholar;
        return (this.corpses ? this.corpses() : []).find(c =>
          // PERSON-GATE (crisis leg r7 2026-10-13): corpseIsPerson — see corpseButcher.
          (this.corpseIsPerson ? this.corpseIsPerson(c) : c.kind === 'person') && !c.buried && !c.butchered &&
          c.node.x === this.map.px && c.node.y === this.map.py &&
          Math.max(Math.abs(c.mx - (s.mx ?? 4)), Math.abs(c.my - (s.my ?? 4))) <= 1) || null;
      } catch (e) { return null; }
    },
    // onWatchIds(exclude): who is on watch at home now, in roster order (w5
    // 2026-12-18): a patrol posted now, or whoever stood this night's watch
    // (v.nightWatch, kept by game.js resolveAssignments from those who
    // walked the night patrol). At dawn the night just ended is yesterday's.
    // Not the player, not exclude, not the dead, not those away from home.
    onWatchIds(exclude) {
      var v = this.state.village || {};
      var self = this;
      var today = (this.state.scholar || {}).day || 1, nw = v.nightWatch || null;
      var stood = nw && (nw.day === today || (nw.day === today - 1 && (this.dayPart || 0) === 0)) ? (nw.ids || []) : [];
      return (v.roster || []).filter(function (id) {
        if (id === exclude || id === self.villagerId || (v.away && v.away[id]) || ((self.vpOf && self.vpOf(id)) || {}).dead) return false;
        var a = v.assignments && v.assignments[id];
        return (a && a.task === 'patrol') || stood.indexOf(id) >= 0;
      });
    },
    // nightWakers(exclude): who is actually awake near the stores at night
    // (Lead from canon, 2026-12-17: 'anyone actually awake near the stores
    // at night sees'). Home, living, not away, not the excluded one; in the
    // order they would notice: a posted watch (patrol) first, then whoever
    // tends the fire (the 'tend' chore), the sick at home and the one who
    // doctors them, then light sleepers by temperament (restless, fidgety,
    // anxious: the ones who eat small and often and lie awake). No roll.
    nightWakers(exclude) {
      var v = this.state.village || {};
      var self = this;
      var home = (v.roster || []).filter(function (id) {
        return id !== exclude && id !== self.villagerId && !(v.away && v.away[id]) && !((self.vpOf && self.vpOf(id)) || {}).dead;
      });
      var out = [], seen = {};
      var add = function (id, why) { if (id && home.indexOf(id) >= 0 && !seen[id]) { seen[id] = 1; out.push({ id: id, why: why }); } };
      var task = function (id) { return (v.assignments && v.assignments[id] && v.assignments[id].task) || null; };
      this.onWatchIds(exclude).forEach(function (id) { add(id, 'watch'); });
      home.forEach(function (id) { if (task(id) === 'tend') add(id, 'fire'); });
      var sickHome = home.filter(function (id) { return v.sick && v.sick[id]; });
      sickHome.forEach(function (id) { add(id, 'sick'); });
      if (sickHome.length) {
        var carer = null;
        try { carer = this.campHealerId ? this.campHealerId('haven') : null; } catch (e) { console.warn('[psycho] carer', e); }
        add(carer, 'carer');
      }
      home.forEach(function (id) {
        var t = self.npcTemper ? self.npcTemper(id) : null;
        if (t === 'restless' || t === 'fidgety' || t === 'anxious') add(id, 'light');
      });
      return out;
    },
    // ============ PSYCHO VIOLENCE (Steve 2026-10-13) ============
    // Malicious psychos can escalate: theft -> intimidation -> attack.
    // RARE by design — violence needs motives, not dice. Each stage requires
    // triggers (hunger, opportunity, prior escalation) and has cooldowns.
    // The justice ladder responds to each stage as a crime.
    psychoViolenceTick() {
      if (this.over || this.tbfight) return;
      try {
        var v = this.state.village || {};
        var roster = (v.roster || []).filter(function (id) {
          return !(this.vpOf(id) || {}).dead;
        }, this);
        if (!roster.length) return;

        // Find malicious psychos in the village
        var psychos = [];
        for (var i = 0; i < roster.length; i++) {
          var pid = roster[i];
          var dark = this.npcDark ? this.npcDark(pid) : null;
          if (dark && dark.kind === 'malicious') psychos.push(pid);
        }
        if (!psychos.length) return;

        var day = (this.state.scholar || {}).day || 1;
        // Only check once per day, at dawn: the night just ended is when the
        // night's acts happen, and who was up then is who sees. (This read
        // state.scholar.part, which nothing sets, so it ran every part: four
        // urges a day for the "per day" rates below, and night thefts judged
        // at noon. w5 2026-12-18.)
        var part = this.dayPart || 0;
        if (part !== 0) return;

        v._psychoState = v._psychoState || {};
        for (var p = 0; p < psychos.length; p++) {
          var psychoId = psychos[p];
          var ps = v._psychoState[psychoId] || { stage: 0, lastActDay: -999 };
          var daysSinceAct = day - (ps.lastActDay || -999);

          // Cooldown: at least 7 days between acts
          if (daysSinceAct < 7) continue;

          var psychoName = this.displayName ? this.displayName(psychoId) : 'Someone';
          var corruption = (v.corruption || {})[psychoId] || 0;
          var hungry = (v.hungryDays || 0) > 0;

          // THE URGE, NOT A ROLL (w5 2026-12-17; Steve: "ver few things in
          // this should be 'dice3 driven"): each day off cooldown adds to
          // the psycho's urge for the next step (the old chance a day, so
          // hunger and corruption still drive it); the act comes when the
          // urge reaches 1. Who saw: whoever is on watch (a patrol
          // assignment), or you at the fire for a daytime act.
          var watchers = this.onWatchIds ? this.onWatchIds(psychoId) : [];
          var youHome = !!(this.playerAtHaven && this.playerAtHaven());
          // The one they go for: the weakest (lowest health), then roster order.
          var weakest = function (ids) {
            return ids.slice().sort(function (a, b) {
              var ha = ((v.health || {})[a] == null ? 100 : v.health[a]), hb = ((v.health || {})[b] == null ? 100 : v.health[b]);
              return ha - hb || roster.indexOf(a) - roster.indexOf(b);
            })[0];
          };
          // STAGE 0 -> 1: Theft. Trigger: hunger + opportunity + corruption.
          // ~2% per day when conditions align (roughly once per 50 days).
          if (ps.stage === 0) {
            var theftChance = 0.02;
            if (hungry) theftChance += 0.02;
            if (corruption >= 40) theftChance += 0.01;
            if (this.tallyCause('psycho', psychoId + ':theft', theftChance, 0)) {
              // Steal from pantry, in the night: seen by whoever is up near
              // the stores (nightWakers: the watch, the fire, the sick and
              // their carer, the light sleepers). Nobody up, nobody saw.
              var wakers = this.nightWakers ? this.nightWakers(psychoId) : [];
              try {
                if (this.recordCrime) this.recordCrime('theft', { villain: psychoId, witnessed: wakers.length > 0 });
                // Say only what was seen, and by whom.
                if (wakers.length) {
                  var wk = wakers[0];
                  var how = { watch: ', on watch,', fire: ', banking the fire,', sick: ', awake with fever,', carer: ', sitting up with the sick,', light: ', sleeping light as ever,' }[wk.why] || '';
                  this.say('🌙 Something went missing from the pantry in the night. ' + (this.displayName ? this.displayName(wk.id) : 'Someone') + how + ' saw ' + psychoName + ' near the stores, but no one can prove anything.');
                } else this.say('🌙 Something went missing from the pantry in the night. Nobody was up, and nobody saw who.');
                ps.stage = 1;
                ps.lastActDay = day;
                v._psychoState[psychoId] = ps;
              } catch (e) {}
            }
          }
          // STAGE 1 -> 2: Intimidation. Trigger: prior theft, victim vulnerable.
          // ~10% per day after stage 1 (escalates within ~10 days if unchecked).
          else if (ps.stage === 1) {
            if (this.tallyCause('psycho', psychoId + ':threat', 0.10, 0)) {
              // Pick a vulnerable victim: the weakest
              var candidates = roster.filter(function (id) {
                return id !== psychoId && id !== this.villagerId;
              }, this);
              if (candidates.length) {
                var victim = weakest(candidates);
                ps.victim = victim;
                var vname = this.displayName ? this.displayName(victim) : 'a villager';
                try {
                  if (this.recordCrime) this.recordCrime('threat', { villain: psychoId, victim: victim, witnessed: youHome || watchers.some(function (id) { return id !== victim; }) });
                  this.say('👁️ ' + psychoName + ' cornered ' + vname + ' away from the fire. No one heard the words, but ' + vname + ' hasn\'t been the same since.');
                  // Fear effect
                  try {
                    if (this.npcNeeds) {
                      var needs = this.npcNeeds(victim);
                      if (needs) needs.fear = Math.min(100, (needs.fear || 0) + 25);
                    }
                  } catch (e2) {}
                  ps.stage = 2;
                  ps.lastActDay = day;
                  v._psychoState[psychoId] = ps;
                } catch (e) {}
              }
            }
          }
          // STAGE 2 -> 3: Attack. Trigger: extreme stress or victim fought back.
          // ~5% per day (roughly 1 in 20 escalations reach violence). RARE.
          else if (ps.stage === 2) {
            var attackChance = 0.05;
            if (hungry && corruption >= 50) attackChance += 0.05; // desperate
            if (this.tallyCause('psycho', psychoId + ':attack', attackChance, 0)) {
              var targets = roster.filter(function (id) {
                return id !== psychoId && id !== this.villagerId;
              }, this);
              if (targets.length) {
                // The one they cornered before, if still here; else the weakest.
                var target = (ps.victim && targets.indexOf(ps.victim) >= 0) ? ps.victim : weakest(targets);
                var tname = this.displayName ? this.displayName(target) : 'a villager';
                try {
                  this.say('🔪 ' + psychoName + ' attacked ' + tname + '! The village erupts — this is beyond theft or threats.');
                  // Use fieldFight: psycho vs victim (both villagers)
                  // Build a minimal "monster def" for the psycho as attacker
                  // MONSTER COMMITMENT (Steve 2026-11-02): the psycho is a
                  // villager, a person — people can flee, so this def
                  // carries the flee component monsters do not get.
                  var psychoMdef = {
                    id: 'psycho_' + psychoId,
                    name: psychoName,
                    flee: true,
                    attack: { name: 'vicious assault', damage: [8, 14] },
                    speed: 3,
                    wave: 1,
                  };
                  var rec = null;
                  try {
                    if (this.fieldFight) rec = this.fieldFight(target, psychoMdef, { name: psychoName }, {});
                  } catch (e2) {}
                  if (rec) {
                    // The wounds are real (nothing took them, though the line
                    // said "hurt badly"), and the words follow how the fight
                    // ended: fieldFight's own outcomes, never 'victory'.
                    if (rec.vTaken > 0) this.hurtVillager(target, rec.vTaken, 'attack', rec, { killerId: psychoId });
                    if (rec.outcome === 'vKill' || rec.outcome === 'mFlee') {
                      this.say(tname + ' fought them off! ' + psychoName + ' is exposed as the attacker.');
                    } else if (rec.outcome === 'vDie') {
                      this.say('It was brutal. ' + tname + ' did not get up again.');
                    } else if (!(rec.vTaken > 0)) {
                      this.say(tname + ' got away without a mark. ' + psychoName + ' is exposed as the attacker.');
                    } else {
                      this.say('It was brutal. ' + tname + ' is hurt' + (rec.vHpLeft < 50 ? ' badly.' : ', and got away.'));
                    }
                    if (this.recordCrime) this.recordCrime('assault', { villain: psychoId, victim: target, witnessed: true });
                  } else {
                    // Fallback if fieldFight not available
                    if (this.recordCrime) this.recordCrime('assault', { villain: psychoId, victim: target, witnessed: true });
                  }
                  ps.stage = 3; // Attacked — now the village KNOWS
                  ps.lastActDay = day;
                  v._psychoState[psychoId] = ps;
                } catch (e) {}
              }
            }
          }
          // STAGE 3: The village knows. The justice ladder takes over.
          // No further automatic escalation — the moot/exile/uprising handles it.
        }
      } catch (e) {}
    },
    // ============ PER-PART TICK ============
    corruptionTick() {
      if (this.over) return;
      try { this.mantleWatch(); } catch (e) {}
      try { this.cravingTick(); } catch (e) {}
      try { this.npcDriftTick(); } catch (e) {}
      try { this.npcCannibalTick(); } catch (e) {}
      try { this.temptTick(); } catch (e) {}
      try { this.darkCarePackageTick(); } catch (e) {}
      try { this.psychoViolenceTick(); } catch (e) {}
      // fear decays without reinforcement — but slowly. Dread lingers.
      try {
        const d = (this.state.village || {}).dread || {};
        for (const t of Object.keys(d)) for (const vid of Object.keys(d[t])) {
          d[t][vid] = Math.max(0, (d[t][vid] || 0) - 1);
        }
      } catch (e) {}
    },
  };

  Object.assign(G, methods);
  // What corruption says by itself (cravings, a neighbour turned, a body
  // found butchered, a care package, the dark one's violence) was only in
  // the classic log; the play loop offers it at night if no screen showed it
  // (comms.js mustShowSaid; world lane 2026-12-28).
  for (const k of ['corruptionTick']) {
    const f = G[k];
    if (f) G[k] = function () { const self = this, args = arguments; return this.mustShowSaid ? this.mustShowSaid('corruption', () => f.apply(self, args)) : f.apply(this, args); };
  }

  // ============ WRAPS (chain-safe) ============
  (function attach() {
    // FOIL: corruption drags trust gains. The two systems push against each other.
    var _tgp = G.trustGainProgressive;
    if (_tgp) G.trustGainProgressive = function (vid, base) {
      var n = _tgp.call(this, vid, base);
      try {
        if (n > 0) {
          var c = (this.state.scholar && this.state.scholar.corruption) || 0;
          if (c >= 30) n = Math.max(0, Math.round(n * (1 - c / 250)));
        }
      } catch (e) {}
      return n;
    };
    // EAT: human meat routes through the act, never the normal path.
    var _eatOne = G.eatOne;
    if (_eatOne) G.eatOne = function (idx) {
      try {
        var it = (this.state.scholar.inventory || [])[idx];
        if (it && it.plantId === 'meat_human') return this.eatCannibal(idx);
      } catch (e) {}
      return _eatOne.call(this, idx);
    };
    // JUSTICE HEAT: cannibalism/desecration heat is contextual; fear moves the needle.
    var _jh = G.justiceHeat;
    if (_jh) G.justiceHeat = function () {
      var h = 0;
      try { h = _jh.call(this); } catch (e) {}
      try {
        var j = this.justiceState();
        var norm = this.cannibalNorm ? this.cannibalNorm() : 'exile';
        for (var ci = 0; ci < (j.crimes || []).length; ci++) {
          var c = j.crimes[ci];
          if (c.type !== 'cannibalism' && c.type !== 'desecration') continue;
          if (c.witnessed === false) continue; // unsolved — on the books, no heat
          var w = c.caseId ? 0.5 : 1;
          if (c.type === 'cannibalism') h += (norm === 'exile' ? 60 : norm === 'horror' ? 25 : 5) * w;
          else h += (norm === 'power' ? 5 : 20) * w;
        }
        var f = this.avgFearOf ? this.avgFearOf(this.villagerId) : 0;
        if (norm === 'exile' && f >= 50) h += 15;       // they want you gone
        else if (norm === 'power' && f >= 50) h -= 10;  // fear is your shield
      } catch (e) {}
      return Math.max(0, Math.round(h));
    };
    // INTIMIDATE: dread overrides temperament — the fearful obey regardless.
    // Obedience without warmth: it works, and it costs.
    var _int = G.intimidate;
    if (_int) G.intimidate = function (vid) {
      try {
        var dread = this.fearOf ? this.fearOf(vid, this.villagerId) : 0;
        if (dread >= 60 && (this.state.village.roster || []).indexOf(vid) >= 0 && vid !== this.villagerId && !this.tbfight) {
          var dname = this.displayName(vid);
          this.say('👁️ ' + dname + ' looks at you and does the math. Whatever they were going to say dies unsaid.');
          // yield path: reuse the base implementation's cautious branch by
          // temporarily... no — replicate the yield honestly and simply.
          this.tickAction(2);
          var pack = this.packKcal ? this.packKcal(vid) : 0;
          var demand = Math.min(pack, 400 + Math.round(Math.random() * 300));
          if (demand >= 100 && this.packSpend) {
            this.packSpend(vid, demand);
            var units = Math.max(1, Math.round(demand / 150));
            var day = this.state.scholar.day;
            var inv = this.state.scholar.inventory;
            var tmpl = { name: 'Taken rations', kcalEach: 150, units: units, stolen: true, spoilDay: day + 3, desc: 'Taken, not given. Fear took it.', harvestShares: ((this.state.village.pack || {})[vid] || {}).harvestShares, gardenShares: ((this.state.village.pack || {})[vid] || {}).gardenShares };
            var stack = null;
            try { stack = inv.find(function (i) { return i.stolen && !i.bonded; }); } catch (e) {}
            if (stack) { this.mergeHarvestShares(stack, tmpl, units); stack.units += units; } else inv.push(tmpl);
            this.say('😶 ' + dname + ' hands it over without a word. No pleading this time — just arithmetic. It\'s worse.');
          } else {
            this.say('😶 ' + dname + ' empties their pockets. There\'s almost nothing. The look they give you isn\'t gratitude — it\'s bookkeeping.');
          }
          try { this.npcNeeds(vid).fear = Math.min(100, (this.npcNeeds(vid).fear || 0) + 20); } catch (e) {}
          try { this.bumpTrust(vid, -15); } catch (e) {}
          try { this.observe('intimidation', { target: vid }); } catch (e) {}
          try { this.recordCrime('intimidation', { victim: vid }); } catch (e) {}
          try { this.remember(vid, 'you_threatened', 'they obeyed out of dread'); } catch (e) {}
          return 'yielded_dread';
        }
      } catch (e) {}
      return _int.call(this, vid);
    };
    // PER-PART: cravings, drift, fear decay, events, mantle watch.
    var _ap = G.advancePart;
    if (_ap) G.advancePart = function () {
      var r = _ap.call(this);
      try { this.corruptionTick(); } catch (e) {}
      return r;
    };
    // NEW GAME: psycho spawn bundle.
    var _ng = G.newGame;
    if (_ng) G.newGame = function (a, b, c, d, e) {
      var r = _ng.call(this, a, b, c, d, e);
      try {
        var char = (this.generatedRoster || []).find(function (x) { return x.id === c; }) || null;
        if (char) this.psychoIntro(char);
        this._lastBearer = this.villagerId;
      } catch (e2) {}
      return r;
    };
    // ROSTER GEN: seed starting corruption for dark NPCs (bottom-up material).
    var _gr = G.genRoster;
    if (_gr) G.genRoster = function (origin) {
      var r = _gr.call(this, origin);
      try {
        var v = this.state ? this.state.village : null;
        for (var i = 0; i < (this.generatedRoster || []).length; i++) {
          var ch = this.generatedRoster[i];
          if (ch && ch.personality && ch.personality.dark && ch.personality.dark.kind === 'malicious') {
            ch._seedCorruption = 15 + Math.floor(Math.random() * 16); // 15-30
          }
        }
        // apply to village map once roster exists (genRoster may run pre-state)
        if (v) {
          v.corruption = v.corruption || {};
          for (var j = 0; j < (this.generatedRoster || []).length; j++) {
            var ch2 = this.generatedRoster[j];
            if (ch2 && ch2._seedCorruption) v.corruption[ch2.id] = ch2._seedCorruption;
          }
        }
      } catch (e) {}
      return r;
    };
  })();
})();
