// @ontology
// system: progression
// description: Character progression. XP, levels, abilities.
// provides:
//   - integrationStage()
//   - checkTrial(id)
//   - completeTrial(id)
//   - _synergyGiftPick(cands, owned)
//   - trialLessonSkill() -> the audience trial's lesson: an unknown skill (no magic gift; unified tracks 2026-10-14)
//   - progState()
//   - fireCrisis(kind, ctx)
//   - progDaily()
//   - slotMoment()
//   - teachSentiment()
//   - channelSentiment(idx)
//   - channelReadyKeepsakes()
//   - channelLabel()
//   - deedState()
//   - recordDeedFight(monsterId)
//   - deedGateReady()
//   - (wraps) slotMoment, fireCrisis, checkArc, arcBeat, offerAudienceTrial, checkTrial, completeTrial and the integration stage lines say through comms.js mustShowSaid: the play loop offers them at night when unread (world lane 2026-12-28)
// rules:
//   - crisis_once: true (code: progression.js — fireCrisis dedupes via pg.crises keys; one per kind per run)
//   - ability_cap: 6 (code: progression.js)
//   - feast_surge_gate: 3 abilities at L3 (mastery lane) OR surgeResonance>=35 (code: progression.js — channelSentiment; devotion lane fed by gainAbilityXP/unlockSynergy; rework 2026-10-10 — 3-mastered fired 0/180)
//   - arc2_deed: true (code: progression.js — checkArc requires breadth>=6 or a held contest; the beat text is honest again)
//   - arc3_crucible: 2 crisis kinds (code: progression.js — checkArc; grave-first runs get the acknowledgment line)
//   - arc4_deed_gate: true (code: progression.js — checkArc; Steve 2026-10-10: no knowledge gate — the table needs EVERY wave fought (5/5/4/3/2 distinct per wave 1-5), 3+ contests survived, scaleRank national+, 3+ crises; sentimentTaught + stage>=3 kept; retuned 2026-10-10 for the ~100-day target; LADDER leg 2 2026-11-08: feastSurgeUsed DROPPED from the food deeds — the feast stops being the key, the ladder stage takes its place, brief §b.4)
//   - sentiment_at_60: true (code: progression.js — slotMoment(60); was 80)
//   - audience_encore: true (code: progression.js — checkAudienceEncore, recurring post-40 trials)
// consumes:
//   - scholar.xp
//   - scholar.abilities
//   - abilitySlots() (game.js)
//   - accrueRelicBond(item) (game.js)
// ============ PROGRESSION, ARCS & SENTIMENTAL ITEMS ============
// Built on the lifeseed foundation (lifeseed.js). Steve's design (2026-10-04):
//
// 1. ABILITY SLOT LADDER: 6 slots. Each unlock is a MOMENT — discovery (20),
//    mentorship (40), audience trial (60), neural creep (70), the grant (80).
//    Slot GRANULARITY (pacing build 2026-10-10): 20->2, 35->3, 50->4, 65->5,
//    80->6 — the beats stay, the ladder fills between them. abilitySlots()
//    in game.js is the authority.
//    NPCs climb the same ladder visibly (gossip).
// 2. SYSTEM INTEGRATION STAGES: 0 journal (pre-Day 7) / 1 overlay / 2 neural
//    creep / 3 full integration. The interface IS the story (body class).
//    The System never understands food OR feelings — its sentiment theory is
//    wrong ("resonance harmonics") and that's the joke.
// 3. ARC TRIGGERS (earned, never timers): The Long Haul -> The Show ->
//    Engines -> The Inefficiency. Announced diegetically; the world changes.
// 4. ANTI-UNDERPOWERED: the watching System offers trials to strugglers —
//    "the audience is bored" is diegetic catch-up, telegraphed in the open.
// 5. SENTIMENTAL ITEMS: chosen at gear pick as a legible gamble (the opening
//    asks the player to trust the game). Undiscardable. Bond accrues; at
//    evolution thresholds the game plays a FLASHBACK — a scene from the
//    character's past, resolved against their lifeseed, revealing knowledge.
//    At integration 60 the System teaches sentiment-channeling (wrong
//    theory, right power) — the thesis mechanic as a mid-game engine, not
//    a pre-finale footnote (pacing build 2026-10-10). Keepsakes of the dead can evolve too — grief as
//    fuel, handled with care.
//
// Self-attaching module: Object.assign(Game, methods) + wraps. Load after
// lifeseed.js.

(function () {
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;
  const R = Math.random;
  const pick = (a) => a[Math.floor(R() * a.length)];

  const SLOT_MOMENT = { 20: 'spark', 40: 'mentor', 60: 'trial', 70: 'creep', 80: 'grant' };

  // CRISIS BEATS (Steve 2026-10-09): the road to Arc III. A crisis is a real
  // setback the village weathers — recorded permanently, once per kind per
  // run. name: the beat's title. line(ctx): the loud in-fiction beat.
  // sys: one earnest System line, said only after the System arrives.
  const CRISIS_BEATS = {
    'hunger-winter': {
      name: 'THE HUNGER WINTER',
      line: () => 'Three days now the village has gone to sleep hungry. The pantry is an echo. This is the part the old stories skip \u2014 the part where you find out what you\u2019re made of.',
      sys: 'SYSTEM: "Organic units require fuel. Noting. Noting loudly. The audience is very quiet, which for them is screaming."',
    },
    'first-grave': {
      name: 'THE FIRST GRAVE',
      line: (ctx) => ctx.away
        ? `${ctx.name || 'Someone'} is dead, out where they fell. There is no body to bury yet, and everyone understands at once: this place can kill you. It just did.`
        : `${ctx.name || 'Someone'} is dead. The village will dig its first grave, and everyone understands at once: this place can kill you. It just did.`,
      sys: 'SYSTEM: "Oh. Oh no. Was that supposed to happen? The audience is crying. I did not know they could do that."',
    },
    'breach': {
      name: 'THE BREACH',
      line: (ctx) => ctx.gate
        ? 'It came to Haven\u2019s own gate, with everyone listening on the other side. The haven was supposed to be the safe place \u2014 the one place. It knows the way now.'
        : 'It got INSIDE. The haven was supposed to be the safe place \u2014 the one place. It isn\u2019t.',
      sys: 'SYSTEM: "Perimeter violated! This is unprecedented! ...Is this unprecedented? Checking. Yes. Unprecedented."',
    },
    'schism': {
      name: 'THE SCHISM',
      line: (ctx) => (ctx.name === 'You'
        ? 'You are cast out. The village chose, and the choosing cut something that won\u2019t heal clean. The fire keeps burning without you.'
        : `${ctx.name || 'Someone'} is cast out. The village chose, and the choosing cut something that won\u2019t heal clean. Fewer chairs around the fire tonight.`),
      sys: 'SYSTEM: "Social unit ejected. The audience is divided. Half of them are furious. The other half is also furious, but differently."',
    },
    'blood-on-air': {
      name: 'BLOOD ON AIR',
      line: (ctx) => `It happened on camera. Trillions watched ${ctx.name || 'someone'} die, and the show kept rolling. The village will remember who the cameras loved.`,
      sys: 'SYSTEM: "That was... a lot. The producers say the ratings were historic. I don\u2019t know what to do with that sentence."',
    },
    // CRISIS (win-path lever 2026-10-11): THE SIEGE — raiders came for the
    // pantry and the village drove them off. This is the peaceful-stable
    // run's crisis: wealth has a scent, and the scent draws teeth. A
    // competent village that never starves and never loses its walls still
    // weathers THIS. Fires only when a RAID crisis (crisis.raiders, set by
    // havenRaidTick) resolves 'fought' — not for generic monster-at-the-door
    // aid crises. Once per run (fireCrisis dedupes).
    'the-siege': {
      name: 'THE SIEGE',
      line: () => 'They came in the night for the pantry \u2014 and the village met them at the door with blades and fire and drove them back into the dark. Wealth has a scent. So does defiance.',
      sys: 'SYSTEM: "INTRUDER REPELLED. The pantry\u2019s aroma is now classified as a defensive liability. The audience is chanting the defenders\u2019 names. Fan clubs are forming. This is how it starts."',
    },
  };

  const methods = {

    // ---------- STATE ----------
    progState() {
      const s = this.state.scholar;
      s.prog = s.prog || { slotMoments: {}, arc: 1, arcSeen: {}, sentimentTaught: false, trial: null, trialCd: 0, flags: {}, seeking: [], crises: {}, chanDay: {}, npcInteg: {} };
      return s.prog;
    },

    // ---------- INTEGRATION STAGES ----------
    // 0 = journal (pre-Day 7, the System doesn't exist yet)
    // 1 = overlay (arrival — the interface changes)
    // 2 = neural creep (abilities deepen, synergies unlock)
    // 3 = full integration (sentiment channeling)
    integrationStage() {
      if (!this.state.systemArrived) return 0;
      const integ = this.state.scholar.integration || 5;
      if (integ >= 80) return 3;
      if (integ >= 40) return 2;
      return 1;
    },
    integrationStageName() {
      return ['Journal', 'Overlay', 'Neural Creep', 'Full Integration'][this.integrationStage()] || 'Journal';
    },

    // ---------- CODE BREATH ----------
    // Breadth = how many DISTINCT things the village's codex genuinely
    // knows. Plants, monsters, animals, recipes, techniques, skills —
    // every domain the knowledge system actually writes. Breadth was a
    // plant monoculture (75%+ of every run's total): the monster branch
    // counted (e.level||0)>=1 but monster entries carry `stage`, never
    // `level` — the whole monster codex contributed ZERO, forever — and
    // animal/technique knowledge wasn't counted at all. Hunters, fighters
    // and readers compound breadth now, not just foragers.
    codexBreadth() {
      const cx = this.state.codex || {};
      let n = 0;
      for (const e of Object.values(cx.plants || {})) if ((e.level || 0) >= 1) n++;
      // MONSTER CODEX (gap-breadth 2026-10-10): mere sightings
      // ('encountered') still don't count (break-it knowledge 2026-10-08 —
      // a glimpse can't force arc triggers). A species counts once you've
      // actually learned it: fought it through three rounds ('observed')
      // or killed it ('slain'). Real fights, real breadth.
      for (const e of Object.values(cx.monsters || {})) {
        const stg = e.stage || '';
        if (stg === 'observed' || stg === 'slain') n++;
      }
      // ANIMAL CODEX (gap-breadth 2026-10-10): 48 animals of real knowledge
      // (hunting lore, butchering depth, books) — never counted before.
      for (const e of Object.values(cx.animals || {})) if ((e.level || 0) >= 1) n++;
      for (const e of Object.values(cx.recipes || {})) if ((e.level || 0) >= 1) n++;
      // TECHNIQUES (gap-breadth 2026-10-10): binary, earned (mastery,
      // books, village codices) — each one is a distinct thing learned.
      n += Object.keys(cx.techniques || {}).length;
      for (const e of Object.values(cx.skills || {})) if ((e.level || 0) >= 2) n++;
      return n;
    },

    // PACING STATS (measurement 2026-10-11): real minutes-per-day readout
    // for the 40-hour-content question. Reads state.pacing (written by
    // endDay); never affects gameplay. Returns null when no data yet.
    pacingStats() {
      try {
        const p = (this.state || {}).pacing || {};
        const arr = (p.dayMinutes || []).slice();
        if (!arr.length) return null;
        const sorted = arr.slice().sort((a, b) => a - b);
        const mean = arr.reduce((t, x) => t + x, 0) / arr.length;
        const median = sorted[Math.floor(sorted.length / 2)];
        return {
          days: arr.length,
          meanMin: +mean.toFixed(1),
          medianMin: +median.toFixed(1),
          totalMin: +(p.totalMin || 0).toFixed(1),
        };
      } catch (e) { return null; }
    },

    // ---------- SLOT MOMENTS ----------
    // Fired once per threshold crossing. Each unlock is a beat, not a number.
    slotMoment(t) {
      const s = this.state.scholar, pg = this.progState();
      if (pg.slotMoments[t]) return;
      pg.slotMoments[t] = true;
      const first = (this.data.villagers || []).find(v => v.id === this.villagerId);
      const fname = first ? first.name.split(' ')[0] : 'you';
      const sys = this.state.systemArrived;
      const led = (d, n) => { try { if (this.ledgerAdd) this.ledgerAdd(d, n); } catch (e) {} };
      if (t === 20) {
        led('embrace', 1);
        this.say(`◈ THE SPARK — something clicks. A trick ${fname} learned long ago suddenly has edges it never had. ${sys ? 'SYSTEM: "ANOMALY: organic unit demonstrates pattern recognition. Slot capacity increased. We are taking notes."' : 'The world feels a fraction more legible.'} ${this.giftRoomLine()}`);
      } else if (t === 40) {
        led('brokerage', 1);
        const mentor = this.bestMentor();
        if (mentor) {
          this.say(`◈ THE MENTOR — ${this.displayName(mentor)} watches ${fname} work, then reaches over. "No. Like this." An hour later something has unlocked that no manual could teach. ${this.giftRoomLine()}`);
          try { this.bumpTrust(mentor, 4, 'mentored you through the slot moment'); } catch (e) {}
        } else {
          this.say(`◈ THE MENTOR — nobody left to teach ${fname}. So the System tries, clumsily, to be a teacher. It almost works. ${this.giftRoomLine()}`);
        }
      } else if (t === 60) {
        led('showmanship', 1);
        this.say(`◈ THE TRIAL — the audience is restless. The System offers ${fname} a trial, broadcast live. Survive it and take the slot. Refuse it and... well. The audience remembers refusals. ${this.giftRoomLine()}`);
        this.offerAudienceTrial('milestone');
        // SENTIMENT AT 60 (pacing build 2026-10-10): the thesis mechanic was
        // taught at 80 to 2% of runs — a pre-finale footnote. It's a mid-game
        // engine now: the System teaches it while the trial runs, wrong theory
        // and all.
        this.teachSentiment();
      } else if (t === 70) {
        led('embrace', 1);
        this.say(`◈ THE CREEP — ${fname}'s thoughts have an echo now. The System's echo. Or theirs. Hard to tell anymore. Gifts used in sequence resonate — try them together. ${this.giftRoomLine()}`);
        try { if (this.state.scholar.synergyHint !== true) { this.state.scholar.synergyHint = true; } } catch (e) {}
      } else if (t === 80) {
        led('embrace', 1);
        this.say(`◈ THE GRANT — full integration. The System opens the last slot like a door it built just for ${fname}. "You have been adequate entertainment. We upgrade adequate." ${this.giftRoomLine()}`);
      }
      try { this.save(); } catch (e) {}
    },
    bestMentor() {
      try {
        const trust = (this.state.village.trust || {});
        // DEAD NEVER MENTOR (weirdness hunt 2026-10-10): the trust map is
        // never pruned on death, so the old Object.keys(trust) pick could
        // name a corpse — narrated as teaching you, plus a post-mortem trust
        // bump. The living roster is the candidate pool.
        const live = new Set((this.state.village.roster || []));
        const ids = Object.keys(trust).filter(id => id !== this.villagerId && live.has(id));
        ids.sort((a, b) => (trust[b] || 0) - (trust[a] || 0));
        return ids[0] || null;
      } catch (e) { return null; }
    },

    // ---------- SENTIMENT LESSON ----------
    // The System teaches channeling with a completely wrong theory.
    // The human truth (grief, love) is visible to the player, invisible to it.
    teachSentiment() {
      const pg = this.progState();
      if (pg.sentimentTaught) return;
      pg.sentimentTaught = true;
      this.say(`◈ RESONANCE HARMONICS — SYSTEM: "HYPOTHESIS CONFIRMED. Objects with high observer-attention waveforms function as auxiliary capacitors. We call this RESONANCE HARMONICS. We do not know why the waveforms taste like grief. We have stopped asking." — Hold a keepsake. Think about them. The System will do the math. (It is not math. It is love. The System will never know.) Channel keepsakes from your pack.`);
      // LIVE DEMONSTRATION (gap fix 2026-10-10): the lesson was fire-and-
      // forget — one message, one buried button, and no run ever channeled
      // organically. The mentor at 40 shows ("No. Like this."); channeling
      // was only described. So the System doesn't just describe — it grabs.
      // If you're carrying a keepsake, it channels it right now, in front of
      // you, narrated. Reactive: fires on the deed (crossing 60 while holding
      // one), once per run. No keepsake in pack: the invitation stands.
      try {
        const ready = this.channelReadyKeepsakes ? this.channelReadyKeepsakes() : [];
        if (ready.length) {
          const item = this.keepsakeAtRef(ready[0]);
          const nm = (item && (item.name || '')) || 'it';
          this.say(`SYSTEM: "DEMONSTRATION. Give me that — ${nm}. WATCH."`);
          this.channelSentiment(ready[0]);
        }
      } catch (e) {}
    },
    sentimentTaught() { return !!(this.progState && this.progState().sentimentTaught); },

    // channelReadyKeepsakes: refs of keepsakes not yet channeled today —
    // pack inventory indices first, then worn accessory slot keys
    // ('acc1'..'acc4'). One source for the demo, the trauma nudge, and the
    // button state. KEEPSAKE GROWTH (Steve 2026-10-14): channeling reads
    // worn OR pack — spending a keepsake's day is about holding it, not
    // where it sits; growth is what needs it worn.
    channelReadyKeepsakes() {
      try {
        const s = this.state.scholar, pg = this.progState();
        const day = s.day;
        const out = [];
        (s.inventory || []).forEach((it, idx) => {
          if (!it || !this.isKeepsake(it)) return;
          const key = it.itemId || it.id;
          if (!((pg.chanDay[key] || {})[day])) out.push(idx);
        });
        for (const sl of ['acc1', 'acc2', 'acc3', 'acc4']) {
          const it = (s.equipped || {})[sl];
          if (!it || !this.isKeepsake(it)) continue;
          const key = it.itemId || it.id;
          if (!((pg.chanDay[key] || {})[day])) out.push(sl);
        }
        return out;
      } catch (e) { return []; }
    },
    // keepsakeAtRef(ref): a channel ref -> the keepsake instance. A number
    // is a pack index; 'acc1'..'acc4' is a worn accessory slot.
    keepsakeAtRef(ref) {
      const s = this.state.scholar || {};
      if (typeof ref === 'string' && /^acc[1-4]$/.test(ref)) return (s.equipped || {})[ref] || null;
      return (s.inventory || [])[ref] || null;
    },

    // channelLabel: honest button copy. Mirrors channelSentiment's branch
    // order exactly — trauma soothes first, then surge, then practice. If the
    // branches change, update this too. (Steve: no silent actions; the button
    // says what it does. The old "💛 Channel" was a leap of faith.)
    channelLabel() {
      try {
        const s = this.state.scholar, pg = this.progState();
        if ((s.trauma || 0) >= 8) return '💛 Hold it (steady yourself)';
        const allAbs = [...(s.abilities || []), ...(s.backgroundAbilities || [])];
        const maxed = allAbs.filter(a => (a.level || 1) >= 3).length;
        // Surge arms via the mastery lane (3+ L3) OR the devotion lane
        // (surgeResonance >= 35) — the button is honest about which.
        if (maxed >= 3 || (pg.surgeResonance || 0) >= 35) return '💛 Channel (surge the feast)';
        if (allAbs.some(a => (a.level || 1) < 3)) return '💛 Channel (train gifts)';
        return '💛 Channel';
      } catch (e) { return '💛 Channel'; }
    },

    itemDef(item) {
      if (!item) return {};
      return (this.data.items || []).find(i => i.id === (item.itemId || item.id)) || {};
    },
    isKeepsake(item) {
      if (!item) return false;
      if (item.sentimental) return true;
      return this.itemDef(item).class === 'sentimental';
    },

    // ---------- CHANNELING ----------
    // One tap, context-smart: soothe trauma, inspire practice, or surge the
    // feast. Once per item per day. Chosen keepsakes and deep grief hit harder.
    channelSentiment(idx) {
      if (this.over) return null; // epilogue guard (r335): no verbs past the ending
      const s = this.state.scholar, pg = this.progState();
      const item = this.keepsakeAtRef(idx);
      if (!item || !this.isKeepsake(item)) return 'Not a keepsake.';
      if (!pg.sentimentTaught) return 'You hold it. Nothing happens. Not yet.';
      const day = s.day;
      pg.chanDay[item.itemId || item.id] = pg.chanDay[item.itemId || item.id] || {};
      if (pg.chanDay[item.itemId || item.id][day]) return 'It is quiet now. Tomorrow.';
      pg.chanDay[item.itemId || item.id][day] = true;
      const def = this.itemDef(item);
      const name = item.name || def.name || 'it';
      let mult = 1;
      if (item.chosen) mult *= 1.5; // you picked this at the start. It knows.
      if (def.id === 'wedding_ring') mult *= 2; // love with nowhere to go
      let msg;
      if ((s.trauma || 0) >= 8) {
        const amt = Math.round(6 * mult);
        s.trauma = Math.max(0, (s.trauma || 0) - amt);
        msg = `You hold ${name}. Breathe. The shaking eases. (−${amt} trauma)`;
      } else {
        // FEAST SURGE GATE (pacing build 2026-10-10, Steve: "Continue all
        // proposed"): the old gate was ALL owned abilities at L3 — best of 240
        // audit runs had exactly 1 L3, so Arc IV was unwalkable. New gate: 3+
        // abilities mastered. A real stretch goal, not fiction.
        // REWORK (bal-waves 2026-10-10): 3-mastered fired 0/180 in sweep r4 —
        // scholars die ~day 24 holding 1-2 abilities they barely use. The gate
        // now has two lanes. MASTERY lane (unchanged): 3+ gifts at L3. DEVOTION
        // lane (new): pg.surgeResonance (every ability use +1, level-up +5,
        // synergy discovered +10 — fed by gainAbilityXP/unlockSynergy) >= 35:
        // your gifts are not mastered, but they are LIVED-IN. Either lane arms
        // the surge via the keepsake beat. Practice XP is now FOCUSED (+6 to
        // the single closest-to-complete gift, not +2 sprayed everywhere) —
        // "one gift, deeply" — so the mastery lane is reachable by day 20-40
        // through channeling alone (~6 channels per mastery).
        const allAbs = [...(s.abilities || []), ...(s.backgroundAbilities || [])];
        const maxed = allAbs.filter(a => (a.level || 1) >= 3).length;
        const unmaxed = allAbs.filter(a => (a.level || 1) < 3);
        const resonance = pg.surgeResonance || 0;
        const RESONANCE_NEED = 35;
        const armSurge = (why) => {
          // HONESTY (gap fix 2026-10-10): the message always promised
          // ×(1.5×mult) but the old burn site applied a flat ×1.5 — a chosen
          // wedding ring overstated its surge 3×. Store the real multiplier;
          // the feasted buff applies it (true = legacy flat ×1.5).
          // REWORK (feast-surge 2026-10-10, Worker B): the arming no longer
          // feeds an on-strike burn. It GATES the feast buff: the next feast
          // grants FEASTED until the buff window's dawn (strikes & abilities
          // uplifted by quality × this devotion multiplier). The arming is
          // spent only by real combat use of the buff — a feast that warms no
          // blades costs no devotion.
          s.prog.feastSurge = 1.5 * mult;
          // FEAST-TOOLTIP-ONCE (journey-endgame r162): the arming beat
          // explains the FEASTED buff in a parenthetical — the same
          // ~200-char tooltip on every arming reads as a filler loop
          // (237 repeats on one pilot seed). Mark it said PER ITEM here:
          // armSurge is called only by the two arming branches, so the
          // practice branch never consumes the one explanation — and a
          // NEW keepsake's first arming still states the honest buff
          // terms (test-main67-beat-identity A-1 requires FEASTED on
          // every item's devotion line). Only repeat armings of the
          // SAME item drop the tooltip.
          pg.feastTooltipSaidByItem = pg.feastTooltipSaidByItem || {};
          pg.feastTooltipSaidByItem[itemKey] = true;
          return why;
        };
        // WINDOW WORD (journey-endgame r6 2026-10-12): the arm message must
        // promise the true span (the next fight since C19, 2026-12-28), read
        // from feastDawnWord like the grant — never a stale "until dawn".
        const dawnWord = (typeof this.feastDawnWord === 'function') ? this.feastDawnWord() : 'dawn';
        // FEAST-TOOLTIP-ONCE (journey-endgame r162, continued): the full
        // explanation fires once per keepsake; repeat armings of the same
        // item keep the short form. The multiplier is identical either
        // way — only the repeated paragraph is trimmed. itemKey is the
        // same per-item key chanDay uses above.
        const itemKey = item.itemId || item.id;
        const tip = (pg.feastTooltipSaidByItem && pg.feastTooltipSaidByItem[itemKey]) ? '' : ` (The next feast grants FEASTED until ${dawnWord}: strikes & abilities uplifted, devotion ×${(1.5 * mult).toFixed(1)} — richer feasts hit harder.)`;
        // ITEM IDENTITY (beat-identity 2026-10-19, finding 2026-10-13): the
        // surge-arming beat used to slot only the item NAME into a fixed line
        // — Contract Quill, Mixtape, Hard Candy, Grandma's Tin Cup all read
        // word-identical. The def's `memory` is the holder's lived story of
        // THIS object; threading it in makes the beat know what it holds.
        // (Every sentimental def carries memory; flavor is the fallback.)
        // KEEPSAKE RESOLUTION (fix #697): the beat used def.memory RAW, so
        // {kin} placeholders reached the player. lifeseed.js's rule is that
        // no unreplaced placeholders ever reach the player — resolve through
        // the engine's canonical resolveKeepsakeText, the same route
        // playFlashback takes below. The holder is the player (this
        // villagerId); the scholar object carries no name/lifeseed, so look
        // up the villager record and ensure a seed (hydrated successors may
        // carry only a { lived } stub — see playFlashback's guard).
        const rawMem = String((def.memory || def.flavor || '')).trim();
        const holderId = item.owner || this.villagerId;
        const me = (this.data.villagers || []).find(v => v.id === holderId) || {};
        if (me.id && !(me.lifeseed && Array.isArray(me.lifeseed.people)) && typeof this.ensurePersonLifeseed === 'function') {
          try { this.ensurePersonLifeseed(me.id); } catch (e) {}
        }
        const holderOk = me && me.name && me.lifeseed && Array.isArray(me.lifeseed.people);
        const mem = (holderOk && typeof this.resolveKeepsakeText === 'function')
          ? String(this.resolveKeepsakeText(me, def, rawMem)).trim()
          : rawMem;
        const knowsClause = mem ? ` ${mem}` : '';
        // REFRAIN ROTATION + CAP (sim-finalvoice-b, 2026-11-11, finding
        // #2252): the arming refrain printed byte-identical after EVERY
        // held item, 3-4x per finale transcript — a refrain the third
        // time, not a beat. Each lane's canonical closing prints ONCE
        // per run; later armings rotate the other three variants on a
        // per-run counter (no RNG — same house shape as the spoil-mutter
        // rotation). The first hearing stays the canonical line; afterwards
        // the gifts answer back differently, and the full sentence never
        // repeats verbatim. The devotion lane keeps "Your gifts are not
        // mastered — but they are lived-in" on every item (test-main67
        // A-1 requires it per item, plus the FEASTED terms); the mastery
        // lane keeps "The feast was the weapon" (A-1b). REVISED from a
        // pure rotation after the live band showed rotation alone still
        // repeats the canonical line every 4th arming (~25% verbatim).
        const DEVOTION_TAILS = [
          ', and they are with you. The feast was the weapon.',
          ', and they know your hands. The feast was the weapon.',
          ', and they have carried you this far. The feast was the weapon.',
          ', and they are still yours. The feast was the weapon.',
        ];
        const MASTERY_TAILS = [
          ' — and they are with you.',
          ' — and they stand with you.',
          ' — and they have not left your side.',
          ' — and they answer to you now.',
        ];
        const nextRefrainTail = (lane, tails) => {
          pg.surgeCanonSaid = pg.surgeCanonSaid || {};
          if (!pg.surgeCanonSaid[lane]) {
            pg.surgeCanonSaid[lane] = true;
            return tails[0];
          }
          const n = (pg.surgeRefrainN | 0);
          pg.surgeRefrainN = n + 1;
          return tails[1 + (n % (tails.length - 1))];
        };
        if (maxed >= 3) {
          msg = armSurge(`You hold ${name}.${knowsClause} The feast was the weapon${nextRefrainTail('mastery', MASTERY_TAILS)}${tip}`);
        } else if (resonance >= RESONANCE_NEED) {
          msg = armSurge(`You hold ${name}.${knowsClause} Your gifts are not mastered — but they are lived-in${nextRefrainTail('devotion', DEVOTION_TAILS)}${tip}`);
        } else if (unmaxed.length) {
          // FOCUSED PRACTICE: the closest-to-complete gift gets the session.
          const needFor = (a) => ((a.level || 1) === 1 ? 10 : 25) - (a.xp || 0);
          let target = unmaxed[0];
          for (const a of unmaxed) if (needFor(a) < needFor(target)) target = a;
          const xpAmt = Math.round(6 * mult);
          try { this.gainAbilityXP(target.id, xpAmt); } catch (e) { target.xp = (target.xp || 0) + 6; }
          msg = `You hold ${name} and practice — one gift, deeply. They would want you to get better at this. ${target.name || target.id} comes a little easier for it.`;
        } else {
          msg = `You hold ${name}. It hums — but the surge wants more from you: three gifts grown as far as they go. Not yet.`;
        }
      }
      this.say(`💛 ${msg}`);
      try { this.save(); } catch (e) {}
      return msg;
    },

    // ---------- FLASHBACKS ----------
    // Evolution moments play a scene from the character's past — resolved
    // against their lifeseed (real names, real places), revealing knowledge.
    // This is worldbuilding, not flavor text.
    playFlashback(item, def) {
      const s = this.state.scholar;
      // The holder is whose memory it is: the keepsake's owner (the player's
      // own for their own keepsakes), else the player. Hydrated survivors
      // (successors) are born without a seed and may carry only a { lived }
      // stub — ensurePersonLifeseed gives them a real one, so the memory
      // resolves against THEIR people and places.
      const holderId = item.owner || this.villagerId;
      const char = (this.data.villagers || []).find(v => v.id === holderId) || {};
      const ls0 = char.lifeseed;
      if (char.id && !(ls0 && Array.isArray(ls0.people) && Array.isArray(ls0.places)) && this.ensurePersonLifeseed) {
        this.ensurePersonLifeseed(char.id);
      }
      const holder = (char.lifeseed && Array.isArray(char.lifeseed.people)) ? char : { name: char.name || 'you', lifeseed: null };
      // keepsakes of the dead carry their own provenance — resolved against
      // THEIR lifeseed at the moment of taking, not the player's. Grief as fuel.
      const memory = (item.memoryOf && item.keepsakeMemory)
        ? item.keepsakeMemory
        : (this.resolveKeepsakeText
          ? this.resolveKeepsakeText(holder, def, def.memory || '')
          : (def.memory || ''));
      const itemName = item.name || def.name || 'it';
      this.say(`◈ FLASHBACK — ${itemName}\n${memory}`);
      const rev = def.reveals;
      if (rev) {
        const note = this.resolveKeepsakeText ? this.resolveKeepsakeText(holder, def, rev.note || '') : (rev.note || '');
        this.applyFlashbackReveal(rev);
        if (note) this.say(`📖 The memory leaves something behind: ${note}`);
      }
      // keepsakes of the dead: carrying them is the relationship continuing
      if (item.memoryOf) {
        try {
          const dead = (this.data.villagers || []).find(v => v.id === item.memoryOf);
          if (dead) this.say(`You carry ${dead.name.split(' ')[0]} with you. That's the whole of it. That's enough.`);
        } catch (e) {}
      }
    },
    applyFlashbackReveal(rev) {
      const s = this.state.scholar, pg = this.progState();
      try {
        if (rev.type === 'plant') {
          this.state.codex = this.state.codex || {};
          this.state.codex.plants = this.state.codex.plants || {};
          const e = this.state.codex.plants[rev.id] || {};
          e.level = Math.max(e.level || 0, 2);
          this.state.codex.plants[rev.id] = e;
        } else if (rev.type === 'skill') {
          this.state.codex = this.state.codex || {};
          this.state.codex.skills = this.state.codex.skills || {};
          const e = this.state.codex.skills[rev.id] || {};
          e.level = Math.max(e.level || 0, 2);
          this.state.codex.skills[rev.id] = e;
        } else if (rev.type === 'place') {
          this.state.codex = this.state.codex || {};
          this.state.codex.places = this.state.codex.places || [];
          if (!this.state.codex.places.some(p => p.id === rev.id)) this.state.codex.places.push({ id: rev.id, note: rev.note || '' });
        } else if (rev.type === 'name') {
          pg.seeking = pg.seeking || [];
          if (!pg.seeking.some(x => x.id === rev.id)) pg.seeking.push({ id: rev.id, note: rev.note || '' });
        } else if (rev.type === 'flag') {
          pg.flags[rev.id] = true;
        }
      } catch (e) {}
    },

    // ---------- ARCS ----------
    arcName() {
      return ['The Long Haul', 'The Show', 'Engines', 'The Inefficiency'][(this.progState().arc || 1) - 1] || 'The Long Haul';
    },
    noteCrisis(kind) {
      try { this.progState().crises[kind] = true; } catch (e) {}
    },
    fireCrisis(kind, ctx) {
      // CRISIS (Steve 2026-10-09): one loud beat + ledger moment + noteCrisis.
      // Dedupe lives here: once per kind per run — the hook sites stay 1-3
      // lines and never think about farming.
      let pg = null;
      try { pg = this.progState(); } catch (e) { return false; }
      if (!pg) return false;
      pg.crises = pg.crises || {};
      if (pg.crises[kind]) return false;
      const B = CRISIS_BEATS[kind] || null;
      if (B) {
        this.say('\u25C8 CRISIS \u2014 ' + B.name + '. ' + (typeof B.line === 'function' ? B.line(ctx || {}) : B.line));
        try { if (this.recordMoment) this.recordMoment('Crisis survived: ' + B.name + '.'); } catch (e) {}
        try { if (this.state.systemArrived && B.sys) this.say(B.sys); } catch (e) {}
      }
      this.noteCrisis(kind);
      // A CRISIS IS A DECISION (plan Phase 4, 2026-11-14; Steve: "Decisions,
      // not chores."): each crisis opens one played choice with real
      // consequences and at least one option the holder's build can open
      // (challengeOptions.js; data: challenge-options.json crises).
      try { if (B && typeof this.challengeCrisis === 'function') this.challengeCrisis(kind, ctx || {}); }
      catch (e) { console.warn('[crisis] choice beat ' + kind + ': ' + (e && e.message)); }
      return true;
    },
    villageNotabilityScore() {
      try {
        if (this.villageNotability) return this.villageNotability();
      } catch (e) {}
      const s = this.state.scholar;
      let n = 0;
      if ((s.day || 0) >= 7) n += 5;
      if (this.state.systemArrived) n += 5;
      return n;
    },

    // ---------- THE ENDGAME DEED GATE ----------
    // Steve 2026-10-10: "You shouldn't be able to beat the game without going
    // through a majority of game content. Don't gate on knowledge because
    // some places won't allow people to get knowledge unlocked in other
    // regions." A weak day-47 scholar (regional, wave-2 max, thin contests)
    // walked into the table on devotion metrics — the gates measured
    // channels, integration and codex breadth, not capability. Now the table
    // judges DEEDS.
    //
    // RETUNE (Steve 2026-10-10): the win targets ~100 days and the player
    // must progress through EVERY monster wave (1-5), not just wave-3+.
    // Per-wave DISTINCT-fight bars (blow-by-blow, not unlocked — fed by the
    // startCombat/recordWaveKill/fieldFight wraps below). Demanding but
    // reachable: pacing sim scripts/sim-wave-pacing-20261010.js shows a
    // strong run unlocking w5 ~day 77-93 and winning ~day 90-115 — the bars
    // below are completable inside that window without becoming a calendar
    // script (every unlock stays kill+scale reactive; day floors were already
    // floors, never scripts):
    //   - wave 1: 5+ distinct fought (of 15) — the early game
    //   - wave 2: 5+ distinct fought (of 15)
    //   - wave 3: 4+ distinct fought (of 9)
    //   - wave 4: 3+ distinct fought (of 9)
    //   - wave 5: 2+ distinct fought (of 8) — The Producers must be faced;
    //     the show's immune system is the narrative climax before the table
    //   - 3+ contests SURVIVED (the player taken and lived; death, refusal
    //     and watched-villager contests don't count — fed by _cxCountHeld)
    //   - scaleRank() >= 'national' (the table judges a world power, not a
    //     neighborhood — regional primacy is real standing but the
    //     deliberate call is: insufficient)
    //   - 3+ distinct crises weathered (pg.crises, already tracked)
    // Plus the food-thesis deed (sentimentTaught alone — LADDER leg 2
    // 2026-11-08, brief §b.4: feastSurgeUsed is dropped; the lesson stays,
    // the one dinner goes) and stage >= 3 (earned standing, not regional
    // knowledge). Everything reactive — no calendar thresholds beyond what
    // the deed paths already imply.
    deedState() {
      const pg = this.progState();
      pg.deeds = pg.deeds || {};
      if (!pg.deeds.wavesFaced || typeof pg.deeds.wavesFaced !== 'object') pg.deeds.wavesFaced = {};
      pg.deeds.contestsSurvived = pg.deeds.contestsSurvived | 0;
      return pg.deeds;
    },
    // recordDeedFight: a real blow-by-blow fight happened against this
    // monster. Keyed by monster id (distinct monsters), value = wave.
    // Called by the wraps below — the feed is the fight itself, never UI.
    // RETUNE 2026-10-10: every wave 1-5 feeds now (was wave-3+ only) — the
    // gate requires progressing through EVERY wave.
    recordDeedFight(monsterId) {
      try {
        if (!monsterId) return;
        const mdef = (this.data.monsters || []).find(m => m.id === monsterId);
        const wave = (mdef && mdef.wave) || 1;
        const d = this.deedState();
        if (!d.wavesFaced[monsterId]) d.wavesFaced[monsterId] = wave;
      } catch (e) {}
      // The deed feed still fires the unlock beat: a fight that happens after
      // the ledger filled announces the wave immediately (kills and
      // engagements both play on air; only kills score the ledger —
      // 2026-10-10 reversal of 8730921c).
      try { if (typeof this.checkWaveUnlockBeat === 'function') this.checkWaveUnlockBeat(); } catch (e) {}
    },
    // deedGateReady: the Arc IV want-gate's deed check, and the tableScene's
    // defense-in-depth re-check. Returns the full breakdown so beat text
    // and tests can be honest about WHICH deed is missing.
    deedGateReady() {
      const pg = this.progState(), d = this.deedState();
      const faced = d.wavesFaced || {};
      let w1 = 0, w2 = 0, w3 = 0, w4 = 0, w5 = 0;
      for (const mid of Object.keys(faced)) {
        const w = faced[mid] | 0;
        if (w === 1) w1++;
        else if (w === 2) w2++;
        else if (w === 3) w3++;
        else if (w === 4) w4++;
        else if (w === 5) w5++;
      }
      // Every wave must be progressed through: 5/5/4/3/2 distinct fought.
      const waves = w1 >= 5 && w2 >= 5 && w3 >= 4 && w4 >= 3 && w5 >= 2;
      const contestsN = d.contestsSurvived || 0;
      const contests = contestsN >= 3;
      const crisesN = Object.keys(pg.crises || {}).length;
      const crises = crisesN >= 3;
      let rank = 'village';
      try { rank = (typeof this.scaleRank === 'function') ? this.scaleRank() : 'village'; } catch (e) {}
      // STANDING (2026-10-13, Steve): the separate scale rung is DROPPED —
      // Standing (war/bonds/bread, standing.js) already measures what the
      // scale rung measured, and the Feared path must be able to sit at the
      // table without links. The experience/impact bars (waves fought,
      // contests, crises) stay. `scale` is still reported honestly in the
      // breakdown for beat text and tests.
      const scale = rank === 'national' || rank === 'global';
      // SUPERSET (audit 2026-10-14): the full seat also carries the lesser
      // seat's integration-stage (>=2) and food-thesis bars (tableSeat,
      // table.js) — a full seat must never be easier than the lesser one on
      // those. SCALE (Steve ruling 2026-10-27): the full seat requires
      // national/global standing — scale IS enforced in `ok` below, so
      // the full seat is never easier than the lesser seat on scale
      // either (the lesser seat already requires regional+).
      let stage = 0;
      try { stage = (typeof this.integrationStage === 'function') ? this.integrationStage() : 0; } catch (e) {}
      // LADDER (2026-11-08, leg 2, brief §b.4): foodDeeds is the keepsake
      // lesson alone — feastSurgeUsed is dropped from the full seat. The
      // feast stops being the key; the ladder stage takes its place
      // (tableSeat, table.js). The surge stays a real deed for the buff
      // (feastBuff.js) — it is just not a seat bar anymore. A pellet
      // bearer can be taught the lesson (teachSentiment needs no feast),
      // so the pellet no longer blocks the seat on food deeds.
      const foodDeeds = !!pg.sentimentTaught;
      const stageOk = stage >= 2;
      return { ok: !!(waves && contests && crises && stageOk && foodDeeds && scale), waves, contests, crises, scale, stageOk, foodDeeds, stage, w1, w2, w3, w4, w5, contestsN, crisesN, rank };
    },
    checkArc() {
      const pg = this.progState(), s = this.state.scholar;
      const stage = this.integrationStage();
      const breadth = this.codexBreadth();
      const crises = Object.keys(pg.crises || {}).length;
      let want = 1;
      // ARC II HONESTY (pacing build 2026-10-10, Steve: "Continue all
      // proposed"): the old gate (notability>=10) was mathematically true for
      // every village by day 7 — a timer wearing reactive's clothes, while the
      // beat text claimed "not because the plot says so." Now the Show arrives
      // when the village has DONE something notable: learned 6+ NEW things
      // since landing (starting endowment doesn't count — breadth starts at
      // ~8), or survived a televised contest. The beat text is true again.
      if (pg.baseBreadth == null) pg.baseBreadth = breadth;
      const deedDone = (breadth - (pg.baseBreadth || 0)) >= 6 || (this.state.contestsHeld || 0) >= 1;
      // ARCS FOLLOW EARNED STANDING (sense review 2026-12-17 #4: Arc II
      // passed on day 9 in every run, a timer again). The Show comes for a
      // village the System has ranked (Village Standing); Engines for one
      // whose name travels (Regional Standing). DIRECTIVES: transitions are
      // never speedrunnable; they follow what the village did.
      let ladPeak = 0;
      try { ladPeak = (typeof this.ladderPeakStage === 'function') ? (this.ladderPeakStage() | 0) : 0; } catch (e) { ladPeak = 0; }
      if (this.state.systemArrived && (s.day || 0) >= 7 && this.villageNotabilityScore() >= 10 && deedDone && ladPeak >= 1) want = 2;
      // ARC III CRUCIBLE (pacing build 2026-10-10): was crises>=1, but
      // first-grave fires in ~every run by day 13 — "someone died in week two"
      // read as attrition, not bonding. Two distinct crises = something the
      // village survived TOGETHER.
      // Engines waits for Regional Standing, or for a village that has
      // already done a seat's deeds (the seat bars are not raised by the arc).
      let seatNow = 'none';
      try { seatNow = (((typeof this.tableSeat === 'function') ? this.tableSeat() : null) || {}).seat || 'none'; } catch (e) { console.warn('[progression] tableSeat', e); }
      if (want >= 2 && stage >= 2 && breadth >= 12 && crises >= 2 && (ladPeak >= 2 || seatNow !== 'none')) want = 3;
      // ARC IV DEED GATE (Steve 2026-10-10): the old breadth>=25 was a
      // KNOWLEDGE gate — knowledge is regional; some regions can't unlock
      // other regions' knowledge, so it gated the endgame on where you
      // landed. "You shouldn't be able to beat the game without going
      // through a majority of game content." The gate is deeds now —
      // deedGateReady() below: EVERY wave fought (per-wave distinct bars),
      // contests survived, scale, crises. sentimentTaught stays (the
      // food-thesis deed, not knowledge) and stage>=3 stays (earned
      // standing); feastSurgeUsed no longer gates anything (LADDER leg 2,
      // brief §b.4). RETUNE 2026-10-10: every wave 1-5, ~100-day target.
      // ARC IV SEAT GATE (win-path lever 2026-10-11, docs/TABLE.md): the old
      // gate was deedGateReady() only (the FULL seat — national+, all five
      // waves). The table PRICES the run, never gates on godhood: competent
      // non-god play reaches Arc IV on the LESSER seat (tableSeat(): waves
      // 4/4/3 faced, 2+ contests, 2+ crises, regional+, stage>=2, food-thesis
      // deeds — the seat bars already encode stage/scale/contests/crises, so
      // no separate stage check). Before this change the lesser seat was dead
      // code in the invitation path — tableWaiting was only ever set on the
      // full gate, so the designed "reachable bar" never fired (0/32
      // baseline runs reached any seat; the table never came). The full seat
      // keeps its richer terms (indispensable needs full; the audit names
      // the seat). Measured before/after on identical seeds via
      // scripts/sweep-winpath.js.
      if (want >= 3 && (seatNow === 'full' || seatNow === 'lesser')) want = 4;
      // TABLE RE-FIRE (deed gate 2026-10-10; seat bar 2026-10-11): the
      // tableScene's defense-in-depth re-check can clear tableWaiting without
      // firing; when the seat bar holds again the invitation is re-extended —
      // aloud, never silently.
      if (pg.arc >= 4 && !pg.tableWaiting && !pg.tableDone && (seatNow === 'full' || seatNow === 'lesser')) {
        pg.tableWaiting = true;
        // NO SPOILERS (Steve 2026-10-14): the table is never named before the
        // seat can be taken (day 90). From then, the same seat-honest text as
        // arcBeat(4); tableAnnounce won't repeat it.
        if (this.winDayFloorOk && this.winDayFloorOk()) {
          pg.tableAnnounced = true;
          if (seatNow === 'full') this.say('The table is being set. They are watching to see who comes to it.');
          else this.say('The table is being set — a lesser seat, priced for what you built. They are watching to see who comes to it.');
        }
      }
      // REACTOR SEAT HONESTY (journey-endgame r14 2026-10-17): a fusion-reactor
      // bearer can never mark feastSurgeUsed — grantFeastBuff refuses while the
      // reactor is online ("the engine that never hungers never feasts"), and
      // the pellet never comes out ("death is the only uninstall"). So the
      // lesser seat's food-thesis deed is permanently uncompletable for this
      // bearer: Arc IV never fires, the table never comes, and the run sits at
      // arc 3 in silence for 100+ days — a no-silent-actions violation. Say it
      // aloud once, naming the pellet and the missing deeds. The mantle
      // passing to hungrier hands is the honest out: a new bearer can feast.
      if (want >= 3 && (s.day || 0) >= 90 && seatNow === 'none' && !pg.reactorSeatTold) {
        let online = false;
        try { online = (typeof this.fusionReactorOnline === 'function') && !!this.fusionReactorOnline(); } catch (e) {}
        if (online) {
          pg.reactorSeatTold = true;
          let detail = {};
          try { detail = (((typeof this.tableSeat === 'function') ? this.tableSeat() : null) || {}).detail || {}; } catch (e) {}
          const miss = [];
          const firstShort = typeof this.lesserWaveGaps === 'function' ? this.lesserWaveGaps(detail).early : true;
          if (firstShort && (detail.w1 | 0) < 4) miss.push('wave-1 monsters faced');
          if (firstShort && (detail.w2 | 0) < 4) miss.push('wave-2 monsters faced');
          if (firstShort && (detail.w3 | 0) < 3) miss.push('wave-3 monsters faced');
          if ((detail.contestsN | 0) < 2) miss.push('contests survived');
          if ((detail.crisesN | 0) < 2) miss.push('crises weathered');
          const rk = detail.rank || 'village';
          if (!(rk === 'regional' || rk === 'national' || rk === 'global')) miss.push('a regional standing');
          if ((detail.stage | 0) < 2) miss.push('deeper integration');
          if (!detail.foodDeeds) miss.push('the food-thesis deed (the keepsake lesson, not yet taught)');
          // LADDER leg 2: the seat also needs ladder standing now — name it
          // when the village has never reached Village Standing (the seat
          // detail carries the peak stage + counted points).
          if ((detail.ladderPeakStage | 0) < 1) miss.push(`ladder standing (Village Standing needs ${(((typeof this.ladderCfg === 'function') ? this.ladderCfg().thresholds : null) || [])[0]} counted points; the village holds ${detail.ladderCounted | 0})`);
          const missTxt = miss.length ? ' The ledger still wants: ' + miss.join('; ') + '.' : '';
          // PELLET QUOTE VARIANT (journey-endgame r74 2026-10-30): the
          // never-feasted quote contradicts the record for a bearer <redacted> feasted
          // BEFORE the pellet — the pellet blocks NEW feasts, it does not
          // erase banked food deeds (r73 88964 sat on wave-3 breadth alone
          // with the pellet still online). When food deeds are banked, say
          // that instead; the miss list still names the true bar.
          const pelletQuote = detail.foodDeeds
            ? '"WE PRICED THE RUN. THE FIRE BURNED BEFORE THE PELLET, AND WHAT IT BANKED STANDS — BUT THE PELLET HUMS WHERE THE FIRE SHOULD BE, AND NO NEW FEAST CAN CARRY THE SURGE."'
            : '"WE PRICED THE RUN. NO HUNGER ON THE RECORD — THE PELLET HUMS WHERE THE FIRE SHOULD BE. NO FEAST, NO SURGE, NOTHING HERE WE CAN PRICE. A COLD SPOT AT EVERY TABLE: THE WORDS WERE ON THE WRAPPER."';
          // Before the Table is set it does not exist for the player (tableKnown): the
          // same line without its name.
          // TABLE UNNAMED (w13 2026-12-24): no ring of light, no pricing, no
          // table at all before it is set: the System's own words, a ledger.
          if (this.tableKnown && !this.tableKnown()) this.say('◈ THE SYSTEM — the ledger opens on Haven... and closes again. The System does not apologize this time. ' + (detail.foodDeeds
            ? '"THE FIRE BURNED BEFORE THE PELLET, AND WHAT IT BANKED STANDS — BUT THE PELLET HUMS WHERE THE FIRE SHOULD BE, AND NO NEW FEAST CAN CARRY THE SURGE."'
            : '"NO HUNGER ON THE RECORD — THE PELLET HUMS WHERE THE FIRE SHOULD BE. NO FEAST, NO SURGE, NOTHING HERE WORTH THE AUDIENCE. A COLD SPOT AT EVERY FIRE: THE WORDS WERE ON THE WRAPPER."') + missTxt + ' The mantle may pass to hungrier hands; the ledger stays open.');
          else this.say('◈ THE TABLE — the ring of pale light flickers at the edge of the sky... and does not come. The System does not apologize this time. ' + pelletQuote + missTxt + ' The mantle may pass to hungrier hands; the table will still be here.');
          try { this.save(); } catch (e) {}
        }
      }
      // SEAT-WAITING HONESTY (journey-scale r24 2026-10-23): the reactor beat
      // above covers the pellet trap, but an ordinary bearer <redacted> arc 3 past
      // day 90 with no seat sat in the same silence — the Watchers promised
      // "the table has your name now" and nothing ever named what was missing
      // (r23 60001: global d94-d155, seat 'none', one wave-2 fight short).
      // Same once-per-run shape, same miss-list, no pellet framing: a status,
      // not a verdict — the seat can still be earned.
      if (want >= 3 && (s.day || 0) >= 90 && seatNow === 'none' && !pg.reactorSeatTold && !pg.seatWaitingTold) {
        let online = false;
        try { online = (typeof this.fusionReactorOnline === 'function') && !!this.fusionReactorOnline(); } catch (e) {}
        if (!online) {
          pg.seatWaitingTold = true;
          let detail = {};
          try { detail = (((typeof this.tableSeat === 'function') ? this.tableSeat() : null) || {}).detail || {}; } catch (e) {}
          const miss = [];
          const firstShort = typeof this.lesserWaveGaps === 'function' ? this.lesserWaveGaps(detail).early : true;
          if (firstShort && (detail.w1 | 0) < 4) miss.push('wave-1 monsters faced');
          if (firstShort && (detail.w2 | 0) < 4) miss.push('wave-2 monsters faced');
          if (firstShort && (detail.w3 | 0) < 3) miss.push('wave-3 monsters faced');
          if ((detail.contestsN | 0) < 2) miss.push('contests survived');
          if ((detail.crisesN | 0) < 2) miss.push('crises weathered');
          const rk = detail.rank || 'village';
          if (!(rk === 'regional' || rk === 'national' || rk === 'global')) miss.push('a regional standing');
          if ((detail.stage | 0) < 2) miss.push('deeper integration');
          if (!detail.foodDeeds) miss.push('the food-thesis deed (the keepsake lesson, not yet taught)');
          // LADDER leg 2: name the ladder bar too (see the reactor beat above).
          if ((detail.ladderPeakStage | 0) < 1) miss.push(`ladder standing (Village Standing needs ${(((typeof this.ladderCfg === 'function') ? this.ladderCfg().thresholds : null) || [])[0]} counted points; the village holds ${detail.ladderCounted | 0})`);
          const missTxt = miss.length ? ' The ledger still wants: ' + miss.join('; ') + '.' : '';
          // TABLE UNNAMED (w13 2026-12-24): the seat is 'none' here, so the
          // Table is never set yet: the line names no table, ring or seat.
          if (this.tableKnown && !this.tableKnown()) this.say('◈ THE SYSTEM — the ledger opens on Haven... and closes again. Not yet. Something is kept for those whose deeds are done, and yours are not done.' + missTxt + ' The climb is not over.');
          else this.say('◈ THE TABLE — the ring of pale light flickers at the edge of the sky... and does not come. Not yet. The table is being set for those whose deeds are done, and yours are not done.' + missTxt + ' The climb is not over.');
          try { this.save(); } catch (e) {}
        }
      }
      if (want > pg.arc) {
        pg.arc = want;
        // ARC DAY (bal-scale 2026-10-10): the System leans in when the
        // village moves — arc advancement weights the system-quest offer
        // chance (see offerSystemQuest's play-weighted cadence).
        try { pg.lastArcDay = (this.state.scholar || {}).day || 0; } catch (e) {}
        this.arcBeat(want);
      }
    },
    arcBeat(n) {
      const pg = this.progState();
      if (pg.arcSeen[n]) return;
      pg.arcSeen[n] = true;
      try { if (this.recordMoment) this.recordMoment(`Haven entered Arc ${['I','II','III','IV'][n - 1] || n}.`); } catch (e) {}
      if (n === 2) {
        try { if (this.ledgerAdd) this.ledgerAdd('showmanship', 2); } catch (e) {}
        this.say(`◈ ARC II — THE SHOW. The sky tore open a week ago and the village is still here. Still eating. The audience has noticed. Strangers will come — not because the plot says so, but because surviving is worth watching.`);
      } else if (n === 3) {
        try { if (this.ledgerAdd) this.ledgerAdd('might', 1); } catch (e) {}
        let arc3line = `◈ ARC III — ENGINES. SYSTEM: "VIEWERSHIP MILESTONE. Organic unit demonstrates compounding capability. Resonance protocols unlocked." — Your gifts have begun to answer one another. Used in sequence, they resonate. The village is no longer just surviving. It is becoming something.`;
        // GRAVE-FIRST ACKNOWLEDGMENT (pacing build 2026-10-10): the crucible
        // usually opens with a grave. Name it — the village survived the worst
        // thing together, and the beat should say so.
        try {
          const cr = Object.keys((this.progState() || {}).crises || {});
          if (cr.length && cr.every(k => k === 'first-grave' || k === 'hunger-winter')) {
            arc3line += ` The first grave is still fresh soil. The village didn't choose this crucible — but it chose to keep going.`;
          }
        } catch (e) {}
        this.say(arc3line);
        try { this.state.scholar.synergyBonus = true; } catch (e) {}
      } else if (n === 4) {
        let seat4 = 'none';
        try {
          if (this.ledgerAdd) this.ledgerAdd('foodShared', 1);
          try { seat4 = (((typeof this.tableSeat === 'function') ? this.tableSeat() : null) || {}).seat || 'none'; } catch (e2) {}
          this.progState().tableWaiting = true;
          // The beat is honest about the seat: the full-seat text names all
          // five waves; the lesser-seat text names only waves 1-3 in the ARC
          // IV line itself (the ones the lesser bar checks) — wave-4/5
          // deeds, when faced, are named in the seated audit (tableSeatLine,
          // journey-endgame r35 2026-10-21). Claiming the Mirror Draft and
          // Producers on a lesser run would be a lie the audit would catch.
          // NO SPOILERS (Steve 2026-10-14): silent before day 90 — the
          // table is announced by tableAnnounce once the seat can be taken.
          if (this.winDayFloorOk && this.winDayFloorOk()) {
            this.progState().tableAnnounced = true;
            if (seat4 === 'full') {
              this.say('The table is being set. They are watching to see who comes to it.');
            } else {
              this.say('The table is being set — a lesser seat, priced for what you built. They are watching to see who comes to it.');
            }
          }
        } catch (e) {}
        if (seat4 === 'full') {
          this.say(`◈ ARC IV — THE INEFFICIENCY. SYSTEM: "ROUNDING ERROR RECLASSIFIED: ANOMALY. Organic consumption yields impossible output. Recalculating. Recalculating." — They finally see it. The thing they laughed at — needing to EAT — is the engine. Their confusion is your weapon now. You fought every draft they threw at you — the calibration fauna, the audience's notes, the Final Draft, the Mirror Draft, the Producers themselves — lived through their Show, weathered the worst together, and built something bigger than a village. One day humanity will need a case to make. The case is made of deeds, not words — and yours are done. (Feasted buffs burn hotter from here.)`);
        } else {
          this.say(`◈ ARC IV — THE INEFFICIENCY. SYSTEM: "ROUNDING ERROR RECLASSIFIED: ANOMALY. Organic consumption yields impossible output. Recalculating. Recalculating." — They finally see it. The thing they laughed at — needing to EAT — is the engine. Their confusion is your weapon now. You stood up to the calibration fauna, the audience's notes, the Final Draft — lived through their Show, weathered the worst together, and built something bigger than a village. One day humanity will need a case to make. The case is made of deeds, not words — and yours, though unfinished, are undeniable. (Feasted buffs burn hotter from here.)`);
        }
        try { this.state.scholar.arc4burn = 1.25; } catch (e) {}
      }
      try { this.save(); } catch (e) {}
    },

    // ---------- ANTI-UNDERPOWERED ----------
    // The System is a SHOW. A struggling protagonist is bad television — so it
    // intervenes, openly. Telegraph the path: this is the catch-up, and the
    // game says so.
    checkStruggle() {
      const s = this.state.scholar, pg = this.progState();
      if (!this.state.systemArrived) return;
      if ((s.day || 0) < 10) return;
      if (pg.trial || (pg.trialCd || 0) > s.day) return;
      const integ = s.integration || 5;
      const fed = (s.kcal || 0) >= 2000;
      const strong = integ >= 25 || (s.abilities || []).length >= 2;
      if (!strong && !fed) this.offerAudienceTrial('struggle');
    },
    offerAudienceTrial(reason) {
      const s = this.state.scholar, pg = this.progState();
      if (pg.trial) return;
      // AUDIENCE TRIAL TASKS (pacing build 2026-10-10): the 3,000-kcal haul was
      // unreachable while the pantry drains ~3k/day — 7/240 completions. The
      // 1,000-kcal haul is the completable ask (chains to the snare); the
      // 3,000 stays as the ambitious option.
      const tasks = [
        { id: 'haul_small', text: 'Haul 1,000 kcal to the pantry within 3 days.', need: 1000, have: 0, kind: 'pantry' },
        { id: 'haul', text: 'Haul 3,000 kcal to the pantry within 3 days.', need: 3000, have: 0, kind: 'pantry' },
        { id: 'identify', text: 'Learn what 3 more plants are good for, until your pages on them say "you know its uses", within 3 days.', need: 3, have: 0, kind: 'identify' },
      ];
      // IDENTIFY AVAILABILITY (gap-integration 2026-10-10): late-game there
      // may be fewer than 3 plants left below L3 — offering the task then is
      // a dead offer the player can only fail. Drop it from the pool when
      // uncompletable; the hauls stay.
      const _cx = (this.state.codex || {}).plants || {};
      const _belowL3 = Object.values(_cx).filter(e => (e.level || 0) < 3).length;
      const _pool = _belowL3 >= 3 ? tasks : tasks.filter(t => t.id !== 'identify');
      let t;
      if (_pool.length === tasks.length) {
        const roll = Math.random();
        t = roll < 0.45 ? tasks[0] : roll < 0.7 ? tasks[1] : tasks[2];
      } else {
        t = _pool[Math.floor(Math.random() * _pool.length)];
      }
      if (t.kind === 'pantry') { try { t.start = this.pantryKcal ? this.pantryKcal() : 0; } catch (e) { t.start = 0; } }
      if (t.kind === 'identify') {
        t.startN = Object.values((this.state.codex || {}).plants || {}).filter(e => (e.level || 0) >= 3).length;
      }
      pg.trial = { ...t, reason, expires: (s.day || 0) + 3 };
      const why = reason === 'struggle'
        ? 'SYSTEM: "The audience is bored. Bored audiences stop watching. Stopped being watched is... we do not like to think about it. A trial, then. For you."'
        : reason === 'audience'
          ? 'SYSTEM: "The audience wants an encore. A trial, then — smaller this time, but televised."'
          : 'SYSTEM: "A trial, broadcast live. The audience loves a trial."';
      this.say(`◈ AUDIENCE TRIAL — ${why} ${t.text} Reward: integration, and a lesson.`);
      try { this.save(); } catch (e) {}
    },
    // AUDIENCE ENCORE (pacing build 2026-10-10): post-40 the audience keeps
    // wanting trials. Recurring, cooldown-gated (completeTrial sets +4 —
    // was +7, retuned longsim abilities r3 2026-10-11), so
    // the 60-milestone trial is the first of many, not a one-shot.
    // CADENCE (longsim abilities r3 2026-10-11): trials were the main
    // recurring System ability pipe but fired ~4.5/run with ~2 completions —
    // synergies stayed acquisition-starved (50/51 unreachable in sims).
    // 0.25 -> 0.40: the audience is keener, not the trials easier.
    checkAudienceEncore() {
      const s = this.state.scholar, pg = this.progState();
      if (!this.state.systemArrived) return;
      if ((s.integration || 0) < 40) return;
      if (pg.trial || (pg.trialCd || 0) > (s.day || 0)) return;
      if (Math.random() < 0.40) this.offerAudienceTrial('audience');
    },
    checkTrial(kind) {
      const s = this.state.scholar, pg = this.progState();
      const t = pg.trial;
      if (!t) return;
      if ((s.day || 0) > t.expires) {
        pg.trial = null; pg.trialCd = (s.day || 0) + 5;
        try { if (this.ledgerAdd) this.ledgerAdd('defiance', 1); } catch (e) {}
        this.say('The trial window closed. The audience makes a disappointed sound, like wind.');
        return;
      }
      let done = false;
      if (t.kind === 'pantry') {
        try {
          const now = this.pantryKcal ? this.pantryKcal() : 0;
          if (now - (t.start || 0) >= t.need) done = true;
        } catch (e) {}
      } else if (t.kind === 'identify') {
        const n = Object.values((this.state.codex || {}).plants || {}).filter(e => (e.level || 0) >= 3).length;
        if (n >= (t.startN || 0) + t.need) done = true;
      }
      if (done) this.completeTrial();
    },
    completeTrial() {
      const s = this.state.scholar, pg = this.progState();
      // SENSE-TESTING (longsim abilities r3 2026-10-11): the recordMoment
      // below referenced `t.name` — `t` was never bound in this scope
      // (pg.trial was just nulled), so the ReferenceError died in the
      // try/catch and the moment + its viewership point never fired.
      // Capture the trial first; record its player-facing text.
      const t = pg.trial;
      // CADENCE (longsim abilities r3 2026-10-11): +7 -> +4. A completed
      // trial means a proven performer — the audience books the next one
      // sooner. Expiry cooldown (checkTrial, +5) unchanged: failures keep
      // the old rhythm — the audience's disappointment has a half-life.
      pg.trial = null; pg.trialCd = (s.day || 0) + 4;
      this.integrate(15, 'audience trial');
      // THE LESSON (unified tracks 2026-10-14, Steve: "Things acquired from
      // events and other meaningful experiences, knowledge learned etc should
      // be typically ending up in skills"): the trial no longer gifts a magic
      // ability — powers come from track level-ups. It TEACHES one skill you
      // don't know (preferring one that carries an ability), and the trial
      // itself is System contact: the strange track.
      let gift = null;
      try {
        const lesson = this.trialLessonSkill();
        if (lesson && this.learnSkill(lesson.id, 1, 'trial')) {
          gift = 'a lesson: ' + lesson.name;
          try { this.tele('skill_taught', { id: lesson.id, via: 'audience_trial' }); } catch (eT) { console.warn('[tracks] tele', eT); }
        }
      } catch (e) { console.warn('[tracks] trial lesson', e); }
      try { this.noteDeed && this.noteDeed('audience_trial'); } catch (e) { console.warn('[tracks] trial deed', e); }
      try { if (this.ledgerAdd) this.ledgerAdd('showmanship', 3); } catch (e) {}
      try { if (this.recordMoment && t) this.recordMoment(`Survived the audience's trial: ${t.text}.`); } catch (e) {}
      const luck = (pg.flags || {}).quiet_luck ? ' Quiet luck was with you.' : '';
      this.say(`◈ TRIAL COMPLETE — the audience applauds, which sounds like static. ${gift ? `(A gift: ${gift}.)` : ''}${luck}`);
      try { this.save(); } catch (e) {}
    },

    // trialLessonSkill(): the audience trial's lesson — an unknown skill,
    // preferring one that carries an ability (lane 'skill' in abilities.json).
    trialLessonSkill() {
      const known = ((this.state.codex || {}).skills) || {};
      const all = (this.data.knowledge || []).filter(k => k && k.id && !((known[k.id] || {}).level >= 1));
      if (!all.length) return null;
      const carriers = new Set((this.data.abilities || []).filter(a => a && a.lane === 'skill').map(a => a.skillId || a.id));
      const pool = all.filter(k => carriers.has(k.id));
      const from = pool.length ? pool : all;
      return from[Math.floor(Math.random() * from.length)];
    },

    // _synergyGiftPick(cands, owned): prefer a trial gift that completes a
    // synergy leg the scholar holds (or has teased). Returns the def or null.
    // Legs are matched bare (tech:/skill: prefixes stripped); multi-path
    // synergies (requires_any) union their paths.
    // GODHOOD REWORK (Steve 2026-10-13): also prefers abilities from the
    // scholar's closest godhood pool — the System notices the shape of the
    // build and feeds it. Diegetic (observation, not a wiki): the bias only
    // kicks in once the scholar already holds 2+ pool abilities.
    _synergyGiftPick(cands, owned) {
      try {
        const syns = (this.data && this.data.synergies) || [];
        if (!syns.length) return null;
        const sch = this.state.scholar || {};
        const teased = sch.synergyAttempts || {};
        const hasTease = (id) => Object.keys(teased).some(k => k.indexOf(id) === 0);
        // godhood pool bias: find the closest unfinished godhood build
        let poolBias = null;
        try {
          const S = globalThis.Scattering || {};
          if (S.Godhood && S.Godhood.godhoods) {
            const day = ((this.state || {}).scholar || {}).day || (this.state || {}).day || 0;
            let bestClose = null, bestKit = 2;
            for (const gh of S.Godhood.godhoods()) {
              if ((sch.godhood || {}).recognized && sch.godhood.recognized[gh.id]) continue;
              const cl = S.Godhood.godhoodCloseness(sch, gh, day);
              if (!cl.complete && cl.kit >= bestKit) { bestKit = cl.kit; bestClose = gh; }
            }
            if (bestClose) {
              const req = bestClose.requires || {};
              poolBias = new Set(req.abilityPool || []);
            }
          }
        } catch (e) {}
        let best = null, bestScore = 0;
        for (const c of cands) {
          let score = 0;
          for (const syn of syns) {
            if ((sch.synergies || []).includes(syn.id)) continue;
            const paths = syn.requires_any || (syn.requires ? [syn.requires] : []);
            for (const path of paths) {
              const legs = (path || []).map(l => String(l).split(':').pop());
              if (!legs.includes(c.id)) continue;
              const others = legs.filter(l => l !== c.id);
              if (others.some(l => owned.has(l))) score = Math.max(score, 2);
              else if (others.some(l => hasTease(l))) score = Math.max(score, 1);
            }
          }
          // pool bias: completing the noticed build scores like a held leg
          if (poolBias && poolBias.has(c.id)) score = Math.max(score, 2);
          if (score > bestScore) { bestScore = score; best = c; }
        }
        return best;
      } catch (e) { return null; }
    },

    // ---------- PELLET PASS (Steve ruling 2026-11-07 17:55 CST) ----------
    // The pellet PASSES to hungrier hands. The trap it fixes: a pellet-fed
    // bearer never hungers (calories.js dailyNeed returns 0), so no feast
    // can carry the surge (feastBuff.js grantFeastBuff refuses while the
    // reactor is online), so feastSurgeUsed never marks, so the table never
    // prices the run — the village sits strong at arc 3 in silence
    // (seed 99767: 3 wave-5 kills, standing 422, 181 days, no seat).
    // The game already promised the out in checkArc's reactor beat: "The
    // mantle may pass to hungrier hands." This makes it true.
    //
    // Trigger (pinned in evidence/2026-11-07/sim-pelletpass-prereg.md,
    // amended by sim-pelletpass-prereg-amendment-1.md): at dawn, if a
    // bearer is actually pellet-fed while >=3 living present villagers
    // sit above hunger 70 (the game's own "hungry" line), the pellet
    // passes to the hungriest of them. No multi-day streak: the meter
    // above 70 IS the sustained-deprivation fact (it takes ~2 weeks of
    // under-eating to get there, one fed day clears it — a streak on it
    // would make the lever nearly dead). 30-day cooldown between passes.
    // Cooldown state lives in world state (state.pelletPass) so it survives
    // the mantle. The holder is never left null — the singularity (one
    // reactor per world) is preserved, the old bearer simply loses it
    // and can never reinstall.
    // Exile Q4 (should a villager's feast-surge spend count when the
    // scholar can never feast?) is NOT touched here — it stays open.
    maybePassPellet() {
      try {
        if (!this.state.systemArrived) return false;
        const st = this.state || {};
        const v = st.village || {};
        const holder = st.fusionReactorHolder;
        const pp = (st.pelletPass = st.pelletPass || { lastPassDay: null });
        const day = (st.scholar || {}).day || 0;
        if (!holder || !holder.vid) return false;
        // Is the holder actually pellet-fed right now? A stale holder (the
        // bearer died, the successor holds no reactor) means nobody is fed
        // — the trap already self-resolved; nothing to pass.
        let bearerFed = false;
        let bearerVid = null;
        if (holder.who === 'player') {
          try { bearerFed = !!(typeof this.fusionReactorOnline === 'function' && this.fusionReactorOnline()); } catch (e) { bearerFed = false; }
          if (bearerFed) bearerVid = this.villagerId;
        } else if (holder.who === 'villager') {
          const person = (typeof this.getPerson === 'function') ? this.getPerson(holder.vid) : null;
          if (person && !person.dead) {
            try { bearerFed = !!(this.npcHasAbility && this.npcHasAbility(holder.vid, 'fusion_reactor')); } catch (e) { bearerFed = false; }
            if (bearerFed) bearerVid = holder.vid;
          }
        }
        if (!bearerFed || !bearerVid) return false;
        // The village hungers: living, present, non-bearer villagers above
        // the game's own hungry line (hunger > 70).
        const roster = v.roster || [];
        let hungriest = null, hungriestHunger = -1, hungryCount = 0;
        for (const vid of roster) {
          if (!vid || vid === bearerVid) continue;
          if (v.away && v.away[vid]) continue;
          const person = (typeof this.getPerson === 'function') ? this.getPerson(vid) : null;
          if (!person || person.dead) continue;
          let h = 0;
          try { h = ((this.npcNeeds && this.npcNeeds(vid)) || {}).hunger || 0; } catch (e) { h = 0; }
          if (h > 70) {
            hungryCount++;
            // a person who refuses the System is hungry too, but the pellet
            // passes only to hands that will take it (villager-build.js
            // villagerRefusesSystem): else the old bearer is stripped for nothing.
            if (h > hungriestHunger && !(this.villagerRefusesSystem && this.villagerRefusesSystem(vid).refuses)) { hungriestHunger = h; hungriest = vid; }
          }
        }
        if (hungryCount < 3) return false;
        if (pp.lastPassDay != null && (day - pp.lastPassDay) < 30) return false;
        if (!hungriest) return false;
        // THE PASS: strip the old bearer, then grant the hungriest hands.
        // Order matters — npcGrantAbility refuses while a holder exists.
        const oldBearerVid = bearerVid;
        const oldName = (() => { try { return this.displayName(oldBearerVid).split(' ')[0]; } catch (e) { return 'Someone'; } })();
        const newName = (() => { try { return this.displayName(hungriest).split(' ')[0]; } catch (e) { return 'Someone'; } })();
        const wasPlayer = holder.who === 'player';
        try {
          if (wasPlayer) {
            const s = st.scholar || {};
            s.abilities = (s.abilities || []).filter(a => ((a && a.id) || a) !== 'fusion_reactor');
            if (s.fusionReactor) delete s.fusionReactor;
          } else {
            v.npcAbilities = v.npcAbilities || {};
            v.npcAbilities[oldBearerVid] = (v.npcAbilities[oldBearerVid] || []).filter(a => a !== 'fusion_reactor');
          }
        } catch (e) {}
        st.fusionReactorHolder = null;
        let granted = false;
        try { granted = (typeof this.npcGrantAbility === 'function') ? !!this.npcGrantAbility(hungriest, 'fusion_reactor') : false; } catch (e) { granted = false; }
        if (!granted) return false;
        // The pellet feeds its new carrier now — their hunger is gone, not
        // merely paused. (The feast code already treats a reactor villager
        // as not eating; the meter now agrees.)
        try { const n = this.npcNeeds && this.npcNeeds(hungriest); if (n) n.hunger = 0; } catch (e) {}
        pp.lastPassDay = day;
        try { this.tele && this.tele('pellet_pass', { from: oldBearerVid, to: hungriest, day }); } catch (e) {}
        this.say(`The little star inside ${oldName} goes quiet — and wakes up inside ${newName}. ${oldName} never got hungry while the village did, so the pellet moved to hungrier hands: ${newName} will never be hungry again while it hums, and ${oldName} is hungry again, for the first time in a long while. The table can hear a feast again.`);
        try { this.save(); } catch (e) {}
        return true;
      } catch (e) { return false; }
    },

    // ---------- DAILY ----------
    progDaily() {
      const s = this.state.scholar, pg = this.progState();
      // pre-arrival slot moments, fired now that the System exists to speak
      if (this.state.systemArrived && (pg.pendingMoments || []).length) {
        const pend = pg.pendingMoments.slice().sort((a, b) => a - b);
        pg.pendingMoments = [];
        for (const t of pend) this.slotMoment(t);
      }
      // trial progress
      this.checkTrial('daily');
      // struggle watch
      this.checkStruggle();
      // audience encore: recurring post-40 trials (pacing build 2026-10-10)
      this.checkAudienceEncore();
      // system quests: the System's curiosity is recurring — complete what's
      // teachable, then offer the next one. CADENCE (bal-scale 2026-10-10):
      // the chance is play-weighted inside offerSystemQuest (arc/link/
      // completion recency), not a flat 15%/day — integration is earned by
      // play, not by surviving coin flips. (gap-integration 2026-10-10)
      try { if (this.checkSystemQuest) this.checkSystemQuest(); } catch (e) {}
      try { if (this.offerSystemQuest) this.offerSystemQuest('daily'); } catch (e) {}
      // arc watch
      // PELLET PASS (Steve ruling 2026-11-07): the pellet moves to hungrier
      // hands at dawn — checked BEFORE checkArc so the reactor-seat beat
      // does not fire on the same dawn the pellet passes.
      try { if (this.maybePassPellet) this.maybePassPellet(); } catch (e) {}
      this.checkArc();
      // comfort flag: making bad days smaller, including your own
      if ((pg.flags || {}).comfort && (s.trauma || 0) > 0) s.trauma = Math.max(0, s.trauma - 1);
      // NPC ladder: villagers climb too, and the village notices
      this.npcLadderDaily();
      // feastSurge consumption is handled by the feasted buff's first combat
      // use (feastBuff.js noteFeastedCombatUse) — a feast that warms no
      // blades spends no devotion.
    },
    npcLadderDaily() {
      const s = this.state.scholar, pg = this.progState();
      pg.npcInteg = pg.npcInteg || {};
      const ids = ((this.state.village || {}).roster || []).filter(id => id !== this.villagerId).slice(0, 6);
      for (const id of ids) {
        pg.npcInteg[id] = (pg.npcInteg[id] || 5) + (R() < 0.3 ? 1 : 0);
        const cur = pg.npcInteg[id];
        pg.npcInteg[id + '_last'] = pg.npcInteg[id + '_last'] || 0;
        for (const t of [20, 40, 60, 80]) {
          if (cur >= t && pg.npcInteg[id + '_last'] < t) {
            try {
              const nm = this.displayName(id).split(' ')[0];
              this.say(`${nm} stared at their hands for a long time today. Something is changing.`);
            } catch (e) {}
          }
        }
        pg.npcInteg[id + '_last'] = cur;
      }
    },

    // ---------- ITEM POOL AUDIT ----------
    auditItemPool() {
      const errors = [];
      const items = this.data.items || [];
      const cg = this.data.characterGen || {};
      const biased = new Set();
      for (const o of (cg.occupations || [])) for (const ids of Object.values(o.itemBias || {})) for (const id of ids) biased.add(id);
      for (const it of items) {
        if (!it.flavor) errors.push(`${it.id}: no flavor text`);
        if (/\b(Ruth|Theo)\b/.test(it.flavor || '')) errors.push(`${it.id}: flavor names a specific NPC who may not exist`);
        if (it.class === 'sentimental') {
          if (!it.memory) errors.push(`${it.id}: sentimental without flashback memory`);
          if (!it.reveals) errors.push(`${it.id}: sentimental without knowledge reveal`);
          if (typeof it.kin !== 'string') errors.push(`${it.id}: sentimental without kin link`);
        }
        if (['tool', 'weapon', 'clothing', 'sentimental'].includes(it.class)) {
          if (!biased.has(it.id) && it.universal !== true) errors.push(`${it.id}: no occupation link and not universal`);
        }
      }
      return { errors: errors.slice(0, 40), total: errors.length, checked: items.length };
    },
  };

  Object.assign(Game, methods);
  // THE MOMENTS MUST SHOW (world lane 2026-12-28, C13): the classic log
  // carried progression's milestones (a gift slot's moment, an arc, a
  // crisis, the audience trial offered, won or let lapse, the table being
  // set); the play loop's night and first light dropped them when unread
  // (systemFeed missWeight under 3). Every line these say is flagged by
  // what said it (comms.js mustShowSaid), never by its words.
  ['slotMoment', 'fireCrisis', 'checkArc', 'arcBeat', 'offerAudienceTrial', 'checkTrial', 'completeTrial'].forEach(function (k) {
    const f = Game[k];
    if (typeof f !== 'function') { console.warn('[progression] no ' + k + ' to flag'); return; }
    // The trial's offer asks you to decide within its window (pg.trial.expires):
    // offered first at night and first light (feed lane, systemFeed missRank).
    const ask = k === 'offerAudienceTrial' ? function () { const t = this.progState && this.progState().trial; return t && t.expires; } : undefined;
    Game[k] = function () { const self = this, args = arguments; return this.mustShowSaid ? this.mustShowSaid('the System', () => f.apply(self, args), ask) : f.apply(this, args); };
  });

  // ============ WRAPS (chain-safe) ============
  (function attach() {
    // abilitySlots: the ladder lives in game.js only (20->2, 35->3, 50->4,
    // 65->5, 80->6). The identical duplicate wrap that stood here was
    // deleted 2026-10-14 — one ladder, one place to tune it.

    // integrate: fire slot moments + stage beats on threshold crossing.
    // Pre-arrival moments queue — the System can't speak before it exists.
    const _integrate = Game.integrate;
    Game.integrate = function (amount, reason) {
      const s = this.state.scholar;
      const before = s.integration || 5;
      const r = _integrate ? _integrate.call(this, amount, reason) : undefined;
      try {
        if ((reason === 'system' || reason === 'quest') && this.ledgerAdd) this.ledgerAdd('embrace', 1);
      } catch (e) {}
      try {
        const pg = this.progState();
        pg.pendingMoments = pg.pendingMoments || [];
        for (const t of [20, 40, 60, 70, 80]) {
          if (before < t && (s.integration || 0) >= t && !pg.slotMoments[t]) {
            if (this.state.systemArrived) this.slotMoment(t);
            else if (!pg.pendingMoments.includes(t)) pg.pendingMoments.push(t);
          }
        }
        // stage-change beat: the interface IS the story
        const st = this.integrationStage();
        if (st !== (pg.lastStage === undefined ? (this.state.systemArrived ? 1 : 0) : pg.lastStage)) {
          pg.lastStage = st;
          try {
            if (typeof document !== 'undefined') document.body.className =
              document.body.className.replace(/\binteg-stage-\d\b/g, '').trim() + ' integ-stage-' + st;
          } catch (e) {}
          const _say = (t) => this.mustShowSaid ? this.mustShowSaid('the System', () => this.say(t)) : this.say(t);
          if (this.state.systemArrived && st === 2) _say('◈ NEURAL CREEP — the overlay isn\'t on the world anymore. It\'s under it. Behind your eyes, faintly, when you blink.');
          if (this.state.systemArrived && st === 3) _say('◈ FULL INTEGRATION — you don\'t look AT the System anymore. You look WITH it.');
        }
      } catch (e) {}
      return r;
    };

    // offerRelicEnhancement: sentimental evolution plays the flashback FIRST.
    const _offer = Game.offerRelicEnhancement;
    Game.offerRelicEnhancement = function (item, threshold) {
      try {
        const def = this.itemDef ? this.itemDef(item) : ((this.data.items || []).find(i => i.id === (item.itemId || item.id)) || {});
        // KEEPSAKE GROWTH (Steve 2026-10-14): the memory opens once (at L1,
        // keepsakes.js); the L3 offer only replays it if it never played.
        if (def.class === 'sentimental' && def.memory && !item.flashbackPlayed) {
          item.flashbackPlayed = true;
          this.playFlashback(item, def);
        }
      } catch (e) {}
      return _offer ? _offer.call(this, item, threshold) : undefined;
    };

    // accrueRelicBond: chosen keepsakes (picked at gear select) bond faster —
    // the opening gamble pays off in a stronger evolution curve.
    const _accrue = Game.accrueRelicBond;
    Game.accrueRelicBond = function () {
      const r = _accrue ? _accrue.call(this) : undefined;
      try {
        // KEEPSAKE GROWTH (Steve 2026-10-14): the chosen bonus also needs
        // the keepsake worn (keepsakeGrow is the worn-only gate).
        for (const it of this.relicItems()) {
          if (it.chosen && this.isKeepsake(it) && this.keepsakeGrow) this.keepsakeGrow(it, 1, 'chosen');
        }
      } catch (e) {}
      return r;
    };

    // noteToolUse: work_song flag — you sang while you worked; everything earned it.
    const _ntu = Game.noteToolUse;
    Game.noteToolUse = function () {
      const r = _ntu ? _ntu.call(this) : undefined;
      try {
        if ((this.progState().flags || {}).work_song) {
          for (const it of this.relicItems()) this.noteRelicUse(it.itemId || it.id);
        }
      } catch (e) {}
      return r;
    };

    // feastBurn RETIRED (feast-surge rework, Worker B 2026-10-10): the
    // on-strike burn trigger is gone. The devotion arming (prog.feastSurge)
    // now gates Game.grantFeastBuff (feastBuff.js): the feast grants a buff
    // window until next dawn, and strikes + ability resolutions read the
    // feasted multiplier via the tbDamage player-source hook. feastSurgeUsed
    // marks on first real combat use of the buff, not on the burn.
    // The old wrapper is deleted, not wrapped — nothing calls feastBurn
    // anymore (food.js keeps a deprecated stub for old scripts).

    // newGame: the gear pick is the gamble. Picked keepsakes are marked CHOSEN —
    // the opening asks the player to trust the game, and the game remembers.
    const _newGame = Game.newGame;
    Game.newGame = function (homeRegionText, locationId, villagerId, pickedItems, runName) {
      // Forward arguments (not the 5 named params): newGame takes an optional
      // 6th runSeed (shareable run seeds, rogue P1) that must survive the
      // wrapper chain.
      const r = _newGame ? _newGame.apply(this, arguments) : undefined;
      try {
        const s = this.state.scholar;
        const picked = new Set(pickedItems || []);
        for (const it of (s.inventory || [])) {
          const def = this.itemDef ? this.itemDef(it) : {};
          if (def.class === 'sentimental') {
            it.sentimental = true;
            if (picked.has(it.itemId || it.id)) it.chosen = true;
          }
        }
      } catch (e) {}
      return r;
    };

    // endDay: arcs, trials, struggle watch, NPC ladder.
    const _endDay = Game.endDay;
    Game.endDay = function () {
      try { this.progDaily(); } catch (e) {}
      return _endDay ? _endDay.call(this) : undefined;
    };

    // DEED FEEDS (endgame deed gate 2026-10-10): pg.deeds is fed from real
    // code paths only — no calendar, no UI. All wraps defensive and
    // exception-guarded: a deed failure can never break gameplay.
    const _deedWrap = (name, after, before) => {
      const orig = Game[name];
      if (typeof orig !== 'function') return;
      Game[name] = function (...args) {
        let pre = null;
        if (before) { try { pre = before.call(this, args); } catch (e) {} }
        const r = orig.apply(this, args);
        if (after) { try { after.call(this, args, r, pre); } catch (e) {} }
        return r;
      };
    };
    // WAVES FACED: startCombat is the player's blow-by-blow fight entry —
    // record the fight that ACTUALLY starts. The double-tap refusal path
    // creates no new tbfight and records nothing; fleeing still counts —
    // you stood on the grid with it. Read the monster id off the new
    // tbfight (exact), never off the args (the no-id path resolves
    // pendingMonsterId inside).
    _deedWrap('startCombat',
      function (args, r, pre) {
        const nf = this.tbfight;
        if (!nf || nf === pre || nf.over) return; // refused — no fight started
        const m = (nf.fighters || []).find(f => f.kind === 'monster' && f.monsterId);
        if (m && m.monsterId && this.recordDeedFight) this.recordDeedFight(m.monsterId);
      },
      function () { try { return this.tbfight || null; } catch (e) { return null; } });
    // recordWaveKill catches every real kill path (player TB kills,
    // villager field/patrol kills): a kill is the strongest proof of a
    // fight — the village's fights count too (the village is the
    // protagonist).
    _deedWrap('recordWaveKill', function (args) {
      if (args[0] && this.recordDeedFight) this.recordDeedFight(args[0]);
    });
    // fieldFight is the villager blow-by-blow fight (patrols, wild
    // encounters, expeditions) — its module loads AFTER this one in the
    // browser, so the wrap attaches lazily on first progDaily (and eagerly
    // at init when fieldFight already exists, e.g. the node harness).
    // VILLAGER XP LAW (Steve 2026-10-10): a villager's blow-by-blow
    // encounter counts toward the wave-unlock engagement lanes AND the
    // deed bars exactly like the player's — fight, survive, flee, or kill.
    // What counts: 'vKill' (killed it), 'mFlee' (drove it off — survived),
    // 'vFlee' (fled — same as the player fleeing, you stood on the ground).
    // What does NOT count: 'evade' (saw it, gave it room — no fight),
    // 'vDie' (the dead told no tale — no experience the village can use),
    // 'alreadyDead' (a corpse is not a fight). Dedupe is by monster id —
    // the same villager fighting the same hushwolf twice is one count;
    // a villager and the player facing the same hushwolf is one count.
    const _attachFieldFight = function () {
      try {
        if (this._deedFieldFightWrapped || typeof this.fieldFight !== 'function') return;
        this._deedFieldFightWrapped = true;
        const origFF = this.fieldFight;
        const self = this;
        this.fieldFight = function (...args) {
          const r = origFF.apply(this, args);
          try {
            const mdef = args[1];
            const o = r && r.outcome;
            // Another haven's party over held ground (heldPlaces.js) fights here
            // too, led by an 'aid:' person: that is their story, not ours.
            const theirs = String(args[0]).startsWith('aid:');
            if (!theirs && o && (o === 'vKill' || o === 'mFlee' || o === 'vFlee') && mdef && mdef.id) self.recordDeedFight(mdef.id);
          } catch (e) {}
          return r;
        };
      } catch (e) {}
    };
    // Eager attach at init when possible (harness: all modules loaded).
    try { _attachFieldFight.call(Game); } catch (e) {}
    // Also attach when the player departs — day-1 patrol/expedition fights
    // can fire before the first endDay (progDaily), and the deed feed must
    // not miss them.
    _deedWrap('depart', null, function () { try { _attachFieldFight.call(this); } catch (e) {} });
    const _progDailyOrig = Game.progDaily;
    Game.progDaily = function () {
      try { _attachFieldFight.call(this); } catch (e) {}
      return _progDailyOrig ? _progDailyOrig.call(this) : undefined;
    };
    // CONTESTS SURVIVED: _cxCountHeld is the single choke every contest
    // terminal flows through (end/die/refuse/arena-lost), once-guarded per
    // contest object. "Survived" = the player was taken AND lived:
    // death terminals (_contestDie, the arena-lost branch) and refusals
    // are marked before they reach the choke; watched-villager contests
    // never had the player at risk.
    _deedWrap('_contestDie', null, function (args) {
      try { const ac = args[0]; if (ac) ac._deedDied = true; } catch (e) {}
    });
    _deedWrap('_contestArenaAfter', null, function (args) {
      try { if (args[1] === 'lost' && this.state && this.state.activeContest) this.state.activeContest._deedDied = true; } catch (e) {}
    });
    _deedWrap('_cxCountHeld', function (args) {
      const ac = args[0];
      if (!ac || ac._deedSurvivalCounted) return;
      if (ac.participant === 'player' && !ac._deedDied && !ac._refused) {
        ac._deedSurvivalCounted = true;
        try {
          const d = this.deedState ? this.deedState() : null;
          if (d) d.contestsSurvived = (d.contestsSurvived || 0) + 1;
        } catch (e) {}
      }
    });
  })();
})();
