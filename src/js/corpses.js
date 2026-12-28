// @ontology
// system: corpses
// description: Corpse system. Dead bodies persist, can be butchered, buried, or left.
// provides:
//   - buryCorpse(cid)
//   - corpseAt(x, y)
//   - corpseDesc(c)
//   - examineCorpse(cid)
//   - lootCorpse(cid)
//   - corpseTakeItem(cid, idx)
//   - corpseUseItem(cid, idx)
//   - corpseEatItem(cid, idx)
//   - registerDeath(vid, cause)
//   - corpseStage(c)
//   - corpseIsPerson(c): 'person' + 'villager' kinds are sapient dead (Steve 2026-10-09)
//   - corpseGlyph(c)
//   - knowsDeath(vid)
//   - generatePossessions(vid)
//   - payRespects(cid)
//   - codexDeathSync()
//   - deathPlaceOf(vid) -> {x, y, mx, my, how} | null: where a person really was when they died (the bearer's tile, with the bearer, or their own map node); null when nothing places them (w9 2026-12-25)
//   - deathNewsOf(vid) / havenKnowsDeath(vid) / bearerKnowsDeath(vid) / deathsUnknownToBearer() / deathMournDay(c): who knows a death yet; no record means both know (w9 2026-12-25)
//   - deathOnRoster(vid) -> true when the dead were one of Haven's at their death: on the roster, or just off it, fallen in a fight this day (game.js tbVillagerFalls)
//   - deathNewsOpen(corpse, opts) -> true when Haven knows at once; deathNewsTick(): each part, word moves with people (carriers home, the bearer home, the body found, overdue, given up)
//   - pantryDaysShown(): the stores header counting the dead the bearer does not know of as mouths still fed
//   - unheardDraw(): the kcal a day set aside for those dead, shared by the forecast and the pantry trend
//   - recoverBearer(): overnight, the village recovers the dead bearer's body to the fire and digs the grave; burial stays the successor's act (journey-succession r9 2026-10-12)
// rules:
//   - the_village_brings_its_bearer_home: the death beat's "somebody else starts digging" is real — one day after the bearer's death the village recovers the body to the fire and digs the grave (v.pendingBurials, fired from endDay). The death pack rides home on the corpse; the filling of the grave is the successor's (code: recoverBearer, Steve's loot-as-action law untouched)
//   - sapient_dead_carry_their_gear: villager corpses hold the dead person's actual carried + stashed gear as the lootable death pack — nothing auto-transfers (code: generatePossessions, Steve 2026-10-09)
//   - sentimentals_die_with_them: sentimental items are buried with the body, never lootable, and grant no bond to non-owners (code: generatePossessions, Steve 2026-10-09)
//   - hide_handling_teaches: taking an animal hide (corpse loot per-item or batch, butchering a carcass, taking rawhide from the stash) teaches hide_armor L1 — handling the material teaches the shape, breaking the hide_armor circular dependency (code: noteHideHandled, 2026-10-13; predicate + butcher/stash wiring 2026-10-16)
//   - ash_pile: a phoenix victim's corpse is flagged ash -- no body, no decay, no disease, no trauma (ashes aren't gross); carried gear ONLY (never stashed) as the lootable pack; pocketing it fires loot_ash (amplified theft; worse still when the bearer takes their own victim's gear); the ash description states the village norm (code: phoenixAshDeath/phoenixAshGearPack in game.js, Steve 2026-10-09)
//   - kill_xp_once: registerDeath calls harvestKill (tracks.js) once per death, after the double-death guard, so a person killed by a person pays the killer once (code: registerDeath, Steve 2026-12-18)
//   - a_body_lies_where_they_fell: a person's corpse lies where they really were when they died: the bearer's own tile, the bearer's tile for anyone travelling with them, otherwise their own map node (village.nodePos; Haven when they never left). A death site that knows better passes opts.node (raids at another fire, the arena under the bearer). Nothing places them: warned, then laid at the bearer's tile as before (code: deathPlaceOf, registerDeath; the lead's call 2026-12-25)
//   - those_beside_you_tell_you: a death among the people travelling with the bearer (party and followers), or seen by one of them, is told to the bearer at once and known; villager-kind dead count (code: partyDeathNotify, corpseIsPerson)
//   - fallen_in_a_fight_too: one of Haven's who falls in a fight leaves the roster just before the death is registered; the death's record is opened for them all the same, so a death out on the land is not known at Haven at once (code: deathOnRoster, deathNewsOpen; the lead's call 2026-12-26)
//   - word_comes_home_with_people: a death away from Haven (or at Haven while the bearer is out) is heard by Haven only when someone who knows it is at Haven: a witness or companion who saw it, the bearer, or whoever came on the body; otherwise, past the errand's own length (data: tracks.json deathNews), Haven worries and then gives them up. Until Haven hears, no grief, no death gossip, no first grave, no expedition death row (code: deathNewsOpen, deathNewsTick, _dnHear; the lead's call 2026-12-25, ours under "If you don't know, it doesn't show")
//   - the_screen_shows_what_the_bearer_knows: the headcount, the People list (as away), the roll, the stores header, the codex page and the departure line show a death only once the bearer saw it, found the body or was told; the bearer is told at the fire when Haven hears with them there or when they come home after; the first grave fires when both know (code: bearerKnowsDeath, _dnBearerLearns, _dnGrave)
//   - truth_ends_runs: who is alive for the mechanics, and every end condition, is the real roster; only displays and the village's reactions wait (code: registerDeath, removeVillager unchanged)
// consumes:
//   - state.corpses
/* CORPSE SYSTEM
 *
 * Steve's design: "One of the most essential parts of knowledge is confirming
 * the knowledge of death." Death is knowledge — and bodies persist.
 *
 * 1. CORPSES PERSIST — when a person or monster dies, a corpse entity stays at
 *    the location: who it was, what they carried, when they died.
 * 2. REAL-TIME DECAY — fresh -> stiff -> bloating -> rotting -> bones, on the
 *    game clock. Each stage changes the description, what's lootable, disease
 *    risk, and grossness.
 * 3. LOOTING HAS WEIGHT — bodies are lootable, but looting the dead costs
 *    trauma scaled by how well you knew them and how fresh they are. The
 *    existing trauma system carries it; no second system. Fresh is worse
 *    mentally, safer physically; rotten is the reverse.
 * 4. DISEASE FROM ROT — handling bloating+ corpses risks illness (existing
 *    disease pattern: honest roll, health damage, a message).
 * 5. DEATH IS KNOWLEDGE — confirming a death is a knowledge event. Early you
 *    learn by witnessing, finding the body, or being told. When the codex
 *    reaches attunement 2, death knowledge syncs in real time — the codex
 *    just knows, no checking or asking required.
 * 6. PARTY AUTO-NOTIFY — party members' deaths tell you immediately.
 * 7. SOCIAL CONSEQUENCES — looting a fresh person-corpse where others can see
 *    costs trust and seeds gossip. The village watches.
 *
 * Humane, not edgy: the grossness serves weight. Death should feel like
 * death, not a loot pinata. No gore for gore's sake; the horror is recognition.
 *
 * Self-attaching module: attaches methods to Game. game.js gets tiny hooks
 * in tbDamage's death branches (marked CORPSE SYSTEM). app.js renders corpse
 * glyphs + cell-tap actions. index.html loads this after food.js.
 */
(function () {
  'use strict';
  const G = (typeof globalThis !== 'undefined' && globalThis.Scattering && globalThis.Scattering.Game)
    ? globalThis.Scattering.Game
    : (typeof Game !== 'undefined' ? Game : null);
  if (!G) return;

  // ---------- decay ----------

  // stages by days since death. Real time = game clock.
  var STAGES = [
    { id: 'fresh',    until: 1, diseaseP: 0.02, diseaseDmg: 4,  traumaMult: 1.5,
      glyphPerson: '😔', glyphMonster: '👹', glyphAnimal: '🐾' },
    { id: 'stiff',    until: 2, diseaseP: 0.05, diseaseDmg: 6,  traumaMult: 1.25,
      glyphPerson: '😔', glyphMonster: '👹', glyphAnimal: '🐾' },
    { id: 'bloating', until: 4, diseaseP: 0.15, diseaseDmg: 10, traumaMult: 1.0,
      glyphPerson: '😵', glyphMonster: '💀', glyphAnimal: '💀' },
    { id: 'rotting',  until: 8, diseaseP: 0.25, diseaseDmg: 14, traumaMult: 0.7,
      glyphPerson: '😵', glyphMonster: '💀', glyphAnimal: '💀' },
    { id: 'bones',    until: 1e9, diseaseP: 0.03, diseaseDmg: 4, traumaMult: 0.4,
      glyphPerson: '🦴', glyphMonster: '🦴', glyphAnimal: '🦴' },
  ];

  var methods = {

    // ---------- storage ----------

    corpses() {
      this.state.corpses = this.state.corpses || [];
      return this.state.corpses;
    },

    corpseStage(c) {
      if (c.ash) return 0; // ASH (Steve 2026-10-09): ashes don't decay. No rot, ever.
      const days = (this.state.scholar.day || 0) - (c.dayDied || 0);
      for (let i = 0; i < STAGES.length; i++) {
        if (days < STAGES[i].until) return i;
      }
      return STAGES.length - 1;
    },

    corpseStageInfo(c) { return STAGES[this.corpseStage(c)]; },

    corpseAt(cx, cy) {
      const px = this.map.px, py = this.map.py;
      return this.corpses().filter(c =>
        !c.buried && c.node.x === px && c.node.y === py && c.mx === cx && c.my === cy);
    },

    // corpseIsPerson: 'person' and 'villager' kinds are both sapient dead.
    // Every villager death registers kind 'villager' (starvation, thirst,
    // wounds, player death, phoenix) -- bare kind === 'person' gates missed
    // them all: no witness path, wrong glyph, wrong voice. (Steve 2026-10-09)
    corpseIsPerson(c) {
      return !!c && (c.kind === 'person' || c.kind === 'villager');
    },

    corpseGlyph(c) {
      if (c.ash) return '⚱️'; // ASH (Steve 2026-10-09): a pile of ashes, not a body.
      const st = this.corpseStageInfo(c);
      if (this.corpseIsPerson(c)) return st.glyphPerson;
      if (c.kind === 'monster') return st.glyphMonster;
      return st.glyphAnimal;
    },

    // ---------- death registration ----------

    // DEATH PLACE (w9 2026-12-25, the lead's call): a body lies where the
    // person was, not where the bearer happens to stand. The bearer and
    // anyone travelling with them (party, followers: placePartyAtPlayer
    // moves their grid spot, never their nodePos) are on the bearer's tile;
    // everyone else on their own node (expeditions and errands move it;
    // nobody moved means Haven, as npcNode says). Read-only: never writes
    // nodePos. null: nothing places them (not one of Haven's own).
    deathPlaceOf(vid) {
      if (!vid) return null;
      const map = this.map || {}, s = (this.state && this.state.scholar) || {};
      const v = (this.state && this.state.village) || {};
      if (vid === this.villagerId) return { x: map.px, y: map.py, mx: s.mx, my: s.my, how: 'bearer' };
      let withYou = [];
      try { withYou = this.travelingWith ? (this.travelingWith() || []) : []; } catch (e) { console.warn('[corpses] death place, with you', e && e.message); }
      const pos = (v.positions || {})[vid] || null;
      if (withYou.includes(vid)) return { x: map.px, y: map.py, mx: pos ? pos.mx : s.mx, my: pos ? pos.my : s.my, how: 'with-you' };
      const own = (v.nodePos || {})[vid] || null;
      if (!own && !(v.roster || []).includes(vid)) return null;
      const nx = own ? own.nx : (v.px != null ? v.px : 4), ny = own ? own.ny : (v.py != null ? v.py : 4);
      const here = nx === map.px && ny === map.py;
      return { x: nx, y: ny, mx: here && pos ? pos.mx : 4, my: here && pos ? pos.my : 4, how: 'own' };
    },

    // fightWitnesses: who's alive and present when someone dies in combat.
    // Villagers in the fight + the player (you saw it happen).
    fightWitnesses(excludeVid) {
      const out = [];
      try {
        const f = this.tbfight;
        if (!f) return out;
        for (const o of f.fighters) {
          if (!o.alive || o.fled) continue;
          if (o.kind === 'villager' && o.villagerId && o.villagerId !== excludeVid) out.push(o.villagerId);
        }
        // you were there
        if (this.villagerId && this.villagerId !== excludeVid) out.push(this.villagerId);
      } catch (e) {}
      return out;
    },

    // registerDeath: THE hook. Call whenever someone/something dies.
    // opts: {kind:'person'|'monster'|'animal', villagerId?, monsterId?, monsterName?,
    //        name, mx, my, cause, killerId?, items?}
    registerDeath(opts) {
      opts = opts || {};
      // The cause rides to removeVillager's departure line (betrayal.js noteDeparture).
      if (opts.villagerId) this._deathCause = { vid: opts.villagerId, cause: opts.cause || null };
      // DOUBLE-DEATH GUARD (journey-social 2026-10-11): two systems can both
      // process the same death (observed: a field-fight kill and a disease
      // tick on the same day → two fallen entries, two corpses, double
      // grief/gossip/tele). A villager dies once — the second registration
      // is a no-op. (The phoenix link carries its own guard for the same
      // class; this is the choke point for everything else.)
      if (opts.villagerId) {
        try {
          const vv = this.state.village || {};
          vv.deathSeen = vv.deathSeen || {};
          if (vv.deathSeen[opts.villagerId]) {
            // TELEFLAG (2026-10-16, sim-findings #400/#403): key player deaths
            // BEFORE the no-op decision. A villager-death path can register the
            // scholar's death before playerDeath does (observed belongfeast-s529):
            // the guard then no-ops playerDeath's registerDeath call and the
            // death tele would never carry player:true. Record the flag before
            // the no-op: repair the already-fired death tele in place so it
            // carries player:true. Still exactly one registration, one corpse,
            // one fallen entry, one death tele — no double-counting. (The sim
            // harness's live death capture reads player lazily off the tele
            // record, so the repair is visible to harness teles too.)
            if (opts.player) {
              try {
                const tel = this.state.telemetry || [];
                for (let i = tel.length - 1; i >= 0; i--) {
                  const e = tel[i];
                  if (e && e.type === 'death' && String(e.who) === String(opts.villagerId)) { e.player = true; break; }
                }
              } catch (e2) {}
            }
            return null;
          }
          vv.deathSeen[opts.villagerId] = (this.state.scholar || {}).day || 0;
        } catch (e) {}
      }
      // DEAD IS DEAD (journey-endgame r275, 2026-11-23): a combat death
      // reached registerDeath without ever marking the villager record —
      // only removeVillager('killed'/'ambushed') set rec.dead, and neither
      // tbDamage's hostile branch (betrayer killed in the fight) nor
      // tbVillagerFalls (villager fallen to a monster) marks it. Readers
      // of vpOf(vid).dead — the alien-contact release guard (2026-10-09),
      // isMember(), party skips — kept reading a corpse as alive, so a
      // dead alien contact kept whispering dream warnings the day after
      // dying (r275 pilot, seed 107583: Rosa died d90, spoke d91).
      // registerDeath is THE death hook; the mark belongs here, once,
      // for every death path. Mirrors the betrayal lookup
      // (data.villagers, then background_survivors), plus rosterChars,
      // which vpOf falls back to — mark whichever record vpOf returns.
      try {
        if ((opts.kind === 'person' || opts.kind === 'villager') && opts.villagerId) {
          var _dr = ((this.data || {}).villagers || []).find(function (x) { return x.id === opts.villagerId; })
            || ((this.data || {}).background_survivors || []).find(function (x) { return x.id === opts.villagerId; });
          if (_dr) _dr.dead = true;
          var _rc = ((((this.state || {}).village) || {}).rosterChars || {})[opts.villagerId];
          if (_rc && _rc !== _dr) _rc.dead = true;
        }
      } catch (e) { console.warn('[corpses] dead-mark', e); }
      // KILL XP (Steve 2026-12-18): a person killed by a person pays the
      // killer a large share of the victim's track XP, and the price
      // (tracks.js harvestKill). Once per death: after the guard above,
      // before anything else reads the victim's record.
      try { if (this.harvestKill) this.harvestKill(opts); } catch (e) { console.warn('[corpses] kill harvest', e); }
      // AUDIO (Steve 2026-10-12): a person's death is a moment — the knock.
      // Fires once per death (guarded above). Monster deaths already voice
      // at the kill site (monsterDown/deathAudio); this is for people.
      if (opts.kind === 'person' || opts.kind === 'villager') {
        try { this.audioEvent('villagerDeath'); } catch (e) {}
        // UNIFIED TRACKS (2026-10-14): a death in the family is System
        // contact — the strange track. PARITY (Steve 2026-10-14: "Yes any
        // death for strange path"): every living member of the village gets
        // the same deed, the player and each villager alike (per-day cap per
        // doer). The bearer's own death credits the villagers; the successor
        // also gets the mantle deed.
        try {
          if (opts.villagerId && this.creditDeed) {
            if (!opts.player && opts.villagerId !== this.villagerId) this.creditDeed('player', 'death_in_family');
            for (const rid of (((this.state.village || {}).roster) || []).slice()) {
              if (rid === opts.villagerId || rid === this.villagerId) continue;
              this.creditDeed(rid, 'death_in_family');
            }
          }
        } catch (eT) { console.warn('[tracks] death deed', eT); }
      }
      // SIM TELEMETRY (2026-10-09): THE death hook — cause-of-death analysis
      // across world runs. kind covers person/monster/animal; wave for monsters.
      // PLAYER FLAG (scale-wall r17 2026-10-13): opts.player (set by
      // ledger.js playerDeath) rides ONLY into this tele record — the corpse,
      // grief, gossip, and funeral paths below key on kind, untouched. The
      // sampler keys player deaths 'player:<cause>' so scholar successions
      // become attributable. Telemetry-only: zero gameplay effect.
      try {
        let wave = null;
        if (opts.monsterId && this.data && this.data.monsters) {
          const md = this.data.monsters.find(m => m.id === opts.monsterId);
          if (md) wave = md.wave || null;
        }
        this.tele('death', { kind: opts.kind || '?', who: opts.villagerId || opts.monsterId || opts.name || '?', cause: opts.cause || '?', wave: wave, player: !!opts.player });
      } catch (e) {}
      const s = this.state.scholar;
      // WHERE THEY FELL (w9 2026-12-25): a person's body lies where they
      // were (deathPlaceOf), unless the death site knows better (opts.node).
      let _node = opts.node || null, _mx = opts.mx, _my = opts.my;
      if (!_node && opts.villagerId && (opts.kind === 'person' || opts.kind === 'villager' || !opts.kind)) {
        let pl = null;
        try { pl = this.deathPlaceOf(opts.villagerId); } catch (e) { console.warn('[corpses] death place', e && e.message); }
        if (pl) {
          _node = { x: pl.x, y: pl.y };
          if (_mx == null) _mx = pl.mx;
          if (_my == null) _my = pl.my;
        } else {
          console.warn('[corpses] no place known for the death of ' + opts.villagerId + ' (' + (opts.cause || '?') + '): laid at the bearer\'s tile');
        }
      }
      const corpse = {
        id: 'corpse_' + (s.day || 0) + '_' + Math.random().toString(36).slice(2, 8),
        kind: opts.kind || 'person',
        name: opts.name || 'someone',
        villagerId: opts.villagerId || null,
        // A stranger's body (alienPlayers.js): named 'Stranger' until they are
        // known; apRevealAlien gives it their name (the place says it then).
        alienPid: opts.alienPid || null,
        monsterId: opts.monsterId || null,
        descriptor: opts.descriptor || null,
        // NODE OVERRIDE (break-it 2026-10-09): deaths off the player's tile
        // (villager-vs-monster field fights) register where they happened,
        // not where the player stands — corpses are node-scoped (corpseAt).
        node: _node || { x: this.map.px, y: this.map.py },
        // R52 FIX (journey-deepening r52, same falsy-0 class as r51):
        // a scholar at edge 0 spawned the corpse at the center (4,4).
        mx: _mx != null ? _mx : (s.mx ?? 4),
        my: _my != null ? _my : (s.my ?? 4),
        dayDied: s.day || 0,
        cause: opts.cause || 'combat',
        killerId: opts.killerId || null,
        items: opts.items || this.generatePossessions(opts),
        looted: false,
        buried: false,
        deathKnown: false,
        respectsPaid: false,
        witnesses: opts.witnesses || [],
      };
      const list = this.corpses();
      list.push(corpse);
      // bones persist as markers, but cap the list
      if (list.length > 40) {
        const idx = list.findIndex(c => this.corpseStage(c) === 4);
        if (idx >= 0) list.splice(idx, 1);
      }

      // KNOWLEDGE: did you see it happen?
      const sawIt = (opts.witnesses || []).includes(this.villagerId) || !!opts.youWitnessed;
      if (sawIt) corpse.deathKnown = true;

      // PARTY: your people tell you immediately. No codex stage required.
      this.partyDeathNotify(corpse);

      // CODEX: at attunement 2, death knowledge syncs in real time.
      this.codexDeathSync(corpse);

      // DEATH NEWS (w9 2026-12-25, the lead's call): the death is real at
      // once, but Haven hears of it only when word comes home (deathNewsOpen).
      // What the village does waits for that; what the screen shows waits
      // for the bearer's own knowing (corpse.deathKnown).
      let _heard = true;
      try { _heard = this.deathNewsOpen(corpse, opts); } catch (e) { console.warn('[corpses] death news open', e && e.message); }

      // GOSSIP: the village learns, distorted, along social lines.
      // GOSSIP GATE (journey-succession r9 2026-10-12): the bare
      // kind==='person' check meant villager deaths (kind 'villager' — i.e.
      // ALL of them) never seeded death gossip. Same class as the funeral
      // gates fixed below; the grief branch beside it already had it right.
      if (_heard && this.corpseIsPerson(corpse) && corpse.witnesses.length) {
        try {
          this.seedGossip('death:' + (corpse.villagerId || corpse.id),
            { victim: corpse.villagerId }, corpse.witnesses.filter(id => id !== this.villagerId));
        } catch (e) {}
      }
      // GRIEF: a villager's death is a village event — this is what makes
      // the grief dialogue fire. Without it, NPCs had nothing to say about
      // the dead (the trigger existed, the event never did).
      if (corpse.kind === 'person' || corpse.kind === 'villager') {
        try {
          if (opts.killerId && opts.killerId === this.villagerId) {
            // Combat kills already fired the witness-gated murder event in
            // tbDamage — firing it here too double-punished (the village
            // reacted twice to one killing). Only non-combat player murders
            // (poison, etc.) fire it from death registration, witness-gated
            // the same way: unseen means unsolved, not broadcast.
            if (opts.cause !== 'combat' && this.villageEvent) {
              const wit = (opts.witnesses || []).filter(id => id !== this.villagerId);
              this.villageEvent('murder', { victim: corpse.villagerId, witnessed: wit.length > 0 });
            }
          } else if (this.villageEvent && _heard) {
            this.villageEvent('death');
          }
        } catch (e) {}
      }
      try { if (this.corpseIsPerson(corpse) && this.livedDeath) this.livedDeath(corpse); } catch (e) { console.warn('[corpses] lived', e); }
      // CRISIS (Steve 2026-10-09): the first grave — first villager death
      // (not the player). The village digs, and understands.
      try {
        if (_heard && (corpse.deathKnown || !this.deathNewsOf(corpse.villagerId)) && (corpse.kind === 'person' || corpse.kind === 'villager') && corpse.villagerId && corpse.villagerId !== this.villagerId && this.fireCrisis) {
          const nm = (() => { try { return this.displayName(corpse.villagerId); } catch (e) { return corpse.name || 'Someone'; } })();
          // Where the body lies: at Haven's fire, or out where they fell.
          let away = false;
          try { const h = this.havenNodeXY ? this.havenNodeXY() : null; away = !!(h && corpse.node && (corpse.node.x !== h.x || corpse.node.y !== h.y)); } catch (e) { console.warn('[corpses] first grave where', e && e.message); }
          this.fireCrisis('first-grave', { name: nm, away });
        }
      } catch (e) {}
      // REARM (sim-rearm-b, finding #2717): a witness who needs the cells
      // takes them from the fresh corpse — the dead holder's gun gets a
      // second life instead of rotting on an unburied body. Perception-
      // gated: only witnesses (never a roster scan). Env-gated inside
      // villagerRearmWitnessTake.
      try { this.villagerRearmWitnessTake && this.villagerRearmWitnessTake(corpse); } catch (e) {}
      return corpse;
    },
    // Sapient dead: their own non-sentimental gear (sentimentals die with them).
    generatePossessions(opts) {
      opts = opts || {};
      if (opts.items) return opts.items;
      const items = [];
      const R = Math.random;
      if (opts.kind === 'monster') {
        const mid = opts.monsterId || 'beast';
        const pool = [
          { name: 'Stripped hide', units: 1, kg: 1.5, kcalEach: 0, note: 'Tough. Useful.' },
          { name: 'Gland sac', units: 1, kg: 0.3, kcalEach: 0, note: 'Smells wrong. Alchemists would pay.' },
          { name: 'Teeth', units: 2 + Math.floor(R() * 3), kg: 0.1, kcalEach: 0, note: 'Trophies. Or tools.' },
          { name: 'Sinew cord', units: 1 + Math.floor(R() * 2), kg: 0.2, kcalEach: 0, note: 'Strong fiber.' },
        ];
        const n = 1 + Math.floor(R() * 2);
        for (let i = 0; i < n; i++) {
          const p = pool[Math.floor(R() * pool.length)];
          items.push({ plantId: mid + '_trophy_' + i, name: p.name, units: p.units, kg: p.kg, kcalEach: 0, spoilDay: 9999, prep: p.note });
        }
        return items;
      }
      if (opts.kind === 'animal') {
        // HIDE (Steve 2026-10-09): the hide_armor recipe's honest source.
        // The hide is a crafting material (craft() matches item.material).
        return [{ plantId: 'animal_hide', material: 'hide', name: 'Hide', units: 1, kg: 1.0, kcalEach: 0, spoilDay: 9999, prep: 'Cure it or lose it.' }];
      }
      // people carry practical things
      // SAPIENT DEAD CARRY THEIR OWN GEAR (Steve 2026-10-09): a villager's
      // corpse holds what they actually owned — carried + stashed — as the
      // lootable death pack. Nothing auto-transfers: you open the pack and
      // take, leave, or use per item (loot-as-action). SENTIMENTAL ITEMS DIE
      // WITH THEM: keepsakes are buried with the body, never lootable, and
      // grant no bond to anyone they didn't spawn with. Animals/monsters keep
      // the generic pools above — this is just for sapient dead.
      if (opts.villagerId) {
        try {
          const rec = ((this.data.villagers || []).find(x => x.id === opts.villagerId))
            || ((this.data.background_survivors || []).find(x => x.id === opts.villagerId))
            || ((((this.state || {}).village || {}).rosterChars || {})[opts.villagerId]);
          if (rec) {
            const defs = {}; (this.data.items || []).forEach(i => { defs[i.id] = i; });
            const seen = new Set();
            const gearIds = [];
            for (const src of [rec.items, rec.stashed]) {
              for (const it of (src || [])) {
                const gid = (it && (it.itemId || it.id)) || it;
                if (!gid || seen.has(gid)) continue;
                seen.add(gid);
                const def = defs[gid] || {};
                if (def.class === 'sentimental') continue; // dies with them
                gearIds.push(gid);
              }
            }
            if (gearIds.length) {
              for (const gid of gearIds) {
                const def = defs[gid] || {};
                const personal = (rec.itemPersonal || {})[gid];
                items.push({
                  itemId: gid,
                  name: personal ? personal.name : (def.name || gid),
                  units: 1, kg: def.kg != null ? def.kg : 0.3, kcalEach: 0,
                  spoilDay: 9999,
                  prep: 'Theirs. Take it, leave it, or use it — the village watches.',
                });
              }
              return items;
            }
          }
        } catch (e) {}
        // EMPTY SAPIENT DEATH PACK (Steve 2026-10-09): a sapient corpse with
        // no transferable gear carries nothing — never invent practical props
        // or a keepsake for a person. The generic pools below are for
        // non-sapient dead only.
        return items;
      }
      const practical = [
        { name: 'Worn knife', kg: 0.4, note: 'Still sharp.' },
        { name: 'Lighter', kg: 0.1, note: 'Half full.' },
        { name: 'Coil of rope', kg: 0.8, note: 'Good rope.' },
        { name: 'Dried meat', kg: 0.3, kcalEach: 400, units: 2, note: 'Their last meal, uneaten.', spoilDays: 30 },
        { name: 'Water bottle', kg: 0.5, note: 'Still sealed.' },
        { name: 'Bandages', kg: 0.2, note: 'Clean. They were careful.' },
        { name: 'Work gloves', kg: 0.3, note: 'Broken in.' },
      ];
      const shuffled = practical.slice().sort(() => R() - 0.5);
      const n = 2 + Math.floor(R() * 2);
      for (let i = 0; i < n && i < shuffled.length; i++) {
        const p = shuffled[i];
        // HONEST CLOCKS (break-it food r4): the old push stamped spoilDay
        // 9999 on everything — corpse-looted dried meat was immortal food.
        // Dried meat keeps ~a month (PRESERVATION.md); gear doesn't rot.
        const cd0 = ((this.state || {}).scholar || {}).day || 0;
        items.push({ plantId: 'effect_' + i, name: p.name, units: p.units || 1, kg: p.kg, kcalEach: p.kcalEach || 0, spoilDay: (p.kcalEach || 0) > 0 ? cd0 + (p.spoilDays || 30) : 9999, prep: p.note });
      }
      return items;
    },

    // ---------- looting ----------

    // LOOT-AS-ACTION (Steve 2026-10-06): no auto-loot. The kill leaves a
    // corpse with an inventory; the player opens the pack deliberately and
    // takes, leaves, or uses per item. These are the per-item primitives —
    // the app.js loot UI calls them. Trauma/disease apply once per corpse
    // (first touch), not per item — the horror is the act, not the count.

    // _corpseFirstTouch(c): trauma + disease on first handling. Idempotent.
    _corpseFirstTouch(c) {
      if (!c || c._touched) return;
      c._touched = true;
      const st = this.corpseStageInfo(c);
      const trauma = this.corpseTrauma(c, {});
      try { this.addTrauma(trauma); } catch (e) {}
      const s = this.state.scholar;
      // ASH: no rot, no disease from ashes. BODY LOAD (w5 2026-12-17): the
      // handling doses you by how far gone they are; no roll.
      if (!c.ash && this.exposeBody('scholar', 'rot', st.diseaseP)) {
        const hpBefore = s.health == null ? 100 : s.health;
        this.addHealth(-st.diseaseDmg);
        const damage = Math.max(0, hpBefore - s.health);
        this.say(`Handling the ${st.id} remains was a mistake. (-${damage} health)`);
      }
      // WITNESSES: looting a fresh person-corpse where others can see.
      // ASH (Steve 2026-10-09): pocketing a phoenix victim's gear is theft
      // with an amplifier -- they died for the bearer, or for the village.
      // The bearer taking their own victim's gear is the worst case (see the loot_ash lens).
      if (this.corpseIsPerson(c) && this.corpseStage(c) <= 2) {
        if (c.ash) {
          const bearerTakesOwn = !!(c.ashBearer && c.ashBearer === this.villagerId);
          try { this.observe('loot_ash', { target: c.villagerId, bearerTakesOwn }); } catch (e) {}
          if (bearerTakesOwn) this.say('You burned them to live -- and now you\'re picking through their ashes. Someone saw.');
        } else {
          try { this.observe('loot_corpse', { target: c.villagerId }); } catch (e) {}
        }
      }
      if (this.tickAction) this.tickAction(8);
    },

    _corpseCheckRange(c, quiet) {
      const s = this.state.scholar;
      // R51 FIX (journey-deepening r51, arm-proven): s.mx/s.my are cell
      // coordinates where 0 is a real edge cell, not "missing" — the old
      // `|| 4` fallback read a scholar at (4,0) as standing at the center
      // (4,4), so a corpse 4 cells away passed the range gate (d37: the
      // take then failed on weight instead of range). `??` keeps 0.
      if (c.node.x !== this.map.px || c.node.y !== this.map.py ||
          Math.max(Math.abs(c.mx - (s.mx ?? 4)), Math.abs(c.my - (s.my ?? 4))) > 1) {
        if (!quiet) this.say('Too far — get closer to the body.');
        return false;
      }
      return true;
    },

    // _corpseTakeStack(c, it): move one item stack from a corpse into the
    // scholar's pack. Shared by corpseTakeItem (one stack) and corpseLootAll
    // (many). Assumes: range checked, units > 0, carry-weight gate passed.
    // First-touch trauma/disease fires once per corpse (idempotent).
    _corpseTakeStack(c, it) {
      const units = it.units || 1;
      this._corpseFirstTouch(c);
      const s = this.state.scholar;
      const inv = s.inventory;
      // FUNGIBILITY (miser break-it 2026-10-08): the old merge keyed on plantId
      // alone — raw corpse meat folded into a cooked pack stack at the cooked
      // kcalEach, minting phantom calories (measured +500 on 2 units). Merge
      // only into a truly identical stack; otherwise it rides separately.
      const ex = inv.find(x => x.plantId === it.plantId && !x.keepsake && !it.keepsake &&
        (!this.stacksMatch || this.stacksMatch(x, it)));
      if (ex && !it.keepsake) ex.units = (ex.units || 1) + units;
      else {
        // ASH (Steve 2026-10-09): gear taken from a phoenix ash-pile carries
        // provenance -- the village knows whose ashes it came from. Bringing
        // it home to Haven honors the dead; pocketing it is theft amplified.
        const carried = Object.assign({}, it, { units });
        if (c.ash) carried.ashOf = c.ashVictim;
        inv.push(carried);
      }
      it.units = 0;
      try { this.tele('loot_taken', { id: it.itemId || it.plantId || '?', alien: !!it.alienLoot }); } catch (e) {}
      // GEAR DISCOVERY (Steve 2026-10-09): looting a gear item teaches its
      // recipe L1 — you've held one. (Sapient dead carry their real gear.)
      try { if (it.itemId) this.noteGearHandled(it.itemId); } catch (e) {}
      // HIDE-HANDLING BEAT (armor discovery 2026-10-13): the first time you
      // take an animal hide in your hands, the shape of armor suggests
      // itself — hide_armor L1 (seen). Breaks the hide_armor circular
      // dependency (needed L1 to craft, L1 only from having hide_armor):
      // handling the MATERIAL teaches the shape, the same way handling gear
      // teaches its recipe. Fires once, L0 only.
      try { this.noteHideHandled({ ...it, units }); } catch (e) { console.warn('[corpses] hide handling', e); }
      return it;
    },

    // noteHideHandled(it): the hide-handling beat (armor discovery
    // 2026-10-13). Called from every hide-handling path: corpse loot
    // (per-item/batch), butchering (food.js carcassToMeat), stash take
    // (storage.js takeMaterial). An animal hide in your hands teaches
    // hide_armor L1 — you've SEEN the material up close and the shape of
    // armor suggests itself. Same gates as every recipe:
    // L1 is a blind 35% attempt with materials at risk; a successful blind
    // craft teaches L2 (your hands learn). One system, no parallel track.
    // Hides come as corpse loot (plantId 'animal_hide') or butchered/stash
    // material (material 'hide') — both are the same rawhide.
    noteHideHandled(it) {
      try {
        if (!it || !Number.isSafeInteger(it.units ?? 1) || (it.units ?? 1) <= 0 || (it.plantId !== 'animal_hide' && it.material !== 'hide')) return;
        const rk = ((this.state.codex || {}).recipes || {})['hide_armor'] || {};
        if ((rk.level || 0) >= 1) return;
        if (this.grantKnowledge) this.grantKnowledge('recipe', 'hide_armor', 1, { type: 'witnessed' });
        this.say(`🔪 You hold the hide — thick, raw, smelling of the animal. Scrape it, cure it, cut it, lace it... the shape of armor suggests itself. Your hands don't know it yet. Your eyes do.`);
        try { this.tele('hide_handled', {}); } catch (e) {}
      } catch (e) {}
    },

    // corpseTakeItem(cid, idx): take the whole stack of one item.
    corpseTakeItem(cid, idx) {
      const c = this.corpses().find(x => x.id === cid);
      if (!c || c.buried) { this.say('Nothing there.'); return null; }
      if (!this._corpseCheckRange(c)) return null;
      const it = (c.items || [])[idx];
      if (!it || (it.units == null ? 1 : it.units) <= 0) { this.say('Nothing left of that.'); return null; }
      const units = it.units || 1;
      const kg = (it.kg || 0.3) * units;
      if (this.canCarry && !this.canCarry(kg)) { this.say("Too heavy — your pack can't take it."); return null; }
      // THE WEIGHT, NAMED (journey-succession r22 2026-10-17): the per-item
      // button fired the trauma number silently, like the batch path did —
      // only the search verb named the dead. Name them once, first touch.
      const wasTouched = !!c._touched;
      // NUMBER-AT-FIRE (journey-succession r24 2026-10-18): the trauma number
      // must be computed BEFORE the take — _corpseFirstTouch fires
      // addTrauma(corpseTrauma) and then observe('loot_corpse') moves trust,
      // so a recompute after the take names a smaller number than the one
      // that actually landed (9 fired, line said 6). r22's contract is "the
      // trauma number is the same one _corpseFirstTouch already added."
      const traumaAtFire = (!wasTouched && !c.ash && this.corpseIsPerson(c)) ? this.corpseTrauma(c, {}) : 0;
      this._corpseTakeStack(c, it);
      const nm = this.itemDisplayName ? this.itemDisplayName(it) : (it.name || 'it');
      this.say(`Taken: ${nm} x${units}.`);
      if (!wasTouched && !c.ash && this.corpseIsPerson(c)) {
        const known = this.nameKnown ? this.nameKnown(c.villagerId) : true;
        const who = known ? this.displayName(c.villagerId) : 'them';
        this.say(`You take ${String(nm).toLowerCase()} from ${who}. Your hands know what they did. (+${traumaAtFire} trauma)`);
      }
      if (!c.items.some(i => (i.units == null ? 1 : i.units) > 0)) {
        c.looted = true;
        this.say(c.ash ? 'The ashes are picked clean. Nothing left but grey.' : 'The body is stripped. What\'s left isn\'t worth taking.');
      }
      return it;
    },

    // corpseLootAll(cid, skipFn): ONE deliberate decision clears a corpse.
    // Takes every remaining item stack that passes the per-item carry-weight
    // gate (canCarry re-checked as the pack fills); overweight stacks stay on
    // the corpse and are reported, never silently dropped. Items flagged
    // _left (the player chose Leave) and items matching skipFn are skipped.
    // Rotting rules unchanged: meat left on the corpse still rots. Human meat
    // is NOT skipped by default — callers that want the trembles rule pass
    // (it) => it.plantId === 'meat_human' (the loot UI and policies do).
    // Returns { taken: [{name, units, kcalEach}], left: [...], skipped: n,
    // looted: bool } or null when the verb fizzles (range/burial).
    corpseLootAll(cid, skipFn) {
      const c = this.corpses().find(x => x.id === cid);
      if (!c || c.buried) { this.say('Nothing there.'); return null; }
      if (!this._corpseCheckRange(c)) return null;
      const nm = (it) => this.itemDisplayName ? this.itemDisplayName(it) : (it.name || 'it');
      const taken = [], left = [];
      let skipped = 0, humanSkipped = 0;
      const items = c.items || [];
      // THE WEIGHT, NAMED (journey-succession r22 2026-10-17): the per-item
      // path names the dead and the weight ("You take X from Marco. Your
      // hands know what they did."); the batch path fired the trauma number
      // silently. One deliberate decision deserves the same honesty — name
      // them once, on the first touch. Ash keeps its own voice (in
      // _corpseFirstTouch); a corpse already touched per-item keeps that one.
      const wasTouched = !!c._touched;
      // NUMBER-AT-FIRE (journey-succession r24 2026-10-18): see the per-item
      // path above — the named number must be the one _corpseFirstTouch
      // actually fired, computed before the take moves trust.
      const traumaAtFire = (!wasTouched && !c.ash && this.corpseIsPerson(c)) ? this.corpseTrauma(c, {}) : 0;
      for (let idx = 0; idx < items.length; idx++) {
        const it = items[idx];
        if (!it || (it.units == null ? 1 : it.units) <= 0) continue;
        if (it._left) { skipped++; continue; }
        if (skipFn && skipFn(it)) { skipped++; if (it.plantId === 'meat_human') humanSkipped++; continue; }
        const units = it.units || 1;
        const kg = (it.kg || 0.3) * units;
        if (this.canCarry && !this.canCarry(kg)) { left.push({ name: nm(it), units }); continue; }
        this._corpseTakeStack(c, it);
        taken.push({ name: nm(it), units, kcalEach: it.kcalEach || 0 });
      }
      if (taken.length) this.say('Taken: ' + taken.map(t => `${t.name} x${t.units}`).join(', ') + '.');
      if (taken.length && !wasTouched && !c.ash && this.corpseIsPerson(c)) {
        const known = this.nameKnown ? this.nameKnown(c.villagerId) : true;
        const who = known ? this.displayName(c.villagerId) : 'them';
        this.say(`You take ${taken.map(t => String(t.name).toLowerCase()).join(', ')} from ${who}. Your hands know what they did. (+${traumaAtFire} trauma)`);
      }
      if (left.length) this.say('Too heavy for the rest — left where it lies: ' + left.map(t => `${t.name} x${t.units}`).join(', ') + '.');
      if (humanSkipped > 0) this.say('Left the human meat. Trembles has no cure.');
      if (!taken.length && !left.length) this.say('Nothing worth taking.');
      if (!c.items.some(i => (i.units == null ? 1 : i.units) > 0)) {
        c.looted = true;
        this.say(c.ash ? 'The ashes are picked clean. Nothing left but grey.' : 'The body is stripped. What\'s left isn\'t worth taking.');
      }
      return { taken, left, skipped, looted: !!c.looted };
    },

    // corpseUseItem(cid, idx): take one unit into your pack, then use it
    // through the normal use path. "Use it on the spot."
    corpseUseItem(cid, idx) {
      const c = this.corpses().find(x => x.id === cid);
      if (!c || c.buried) { this.say('Nothing there.'); return null; }
      if (!this._corpseCheckRange(c)) return null;
      const it = (c.items || [])[idx];
      if (!it || (it.units == null ? 1 : it.units) <= 0) { this.say('Nothing left of that.'); return null; }
      if (!this.isUsable || !this.isUsable(it)) { this.say("You can't use that here."); return null; }
      this._corpseFirstTouch(c);
      const s = this.state.scholar;
      // move one unit to the pack, then use via the standard path
      it.units = (it.units || 1) - 1;
      const copy = Object.assign({}, it, { units: 1 });
      if (c.ash) copy.ashOf = c.ashVictim; // ASH: provenance rides along
      s.inventory.push(copy);
      const invIdx = s.inventory.length - 1;
      try { this.useItem(invIdx); } catch (e) {}
      if (!c.items.some(i => (i.units == null ? 1 : i.units) > 0)) c.looted = true;
      return copy;
    },

    // corpseEatItem(cid, idx): take one unit, eat it on the spot.
    corpseEatItem(cid, idx) {
      const c = this.corpses().find(x => x.id === cid);
      if (!c || c.buried) { this.say('Nothing there.'); return null; }
      if (!this._corpseCheckRange(c)) return null;
      const it = (c.items || [])[idx];
      if (!it || (it.units == null ? 1 : it.units) <= 0) { this.say('Nothing left of that.'); return null; }
      if (!((it.kcalEach || 0) > 0 && it.edible !== false)) { this.say("That's not food."); return null; }
      this._corpseFirstTouch(c);
      const s = this.state.scholar;
      it.units = (it.units || 1) - 1;
      const copy = Object.assign({}, it, { units: 1 });
      s.inventory.push(copy);
      const invIdx = s.inventory.length - 1;
      try { this.eatOne(invIdx); } catch (e) {}
      if (!c.items.some(i => (i.units == null ? 1 : i.units) > 0)) c.looted = true;
      return copy;
    },

    // corpseTrauma: the grossness factor. Existing trauma system carries it.
    // Fresh + knew them well = horrifying. Old bones = just sad.
    // Monsters are field-dressing; people are people.
    corpseTrauma(c, opts) {
      opts = opts || {};
      // ASH (Steve 2026-10-09): ashes aren't a body -- no grossness, no
      // handling-the-dead trauma. The weight of the act is carried by the
      // phoenix aftermath and the theft path, not the pile.
      if (c.ash) return 0;
      const st = this.corpseStageInfo(c);
      let base;
      if (c.kind === 'monster') base = 2;
      else if (c.kind === 'animal') base = 1;
      else {
        const trust = ((this.state.village.trust || {})[c.villagerId]) || 10;
        if (trust >= 60) base = 14;       // friend
        else if (trust >= 30) base = 9;   // acquaintance
        else if (trust >= 10) base = 6;   // knew their name
        else base = 4;                    // stranger — still a person
        // party bonds cut deeper
        try {
          if (this.partyMembers && this.partyMembers().includes(c.villagerId)) base += 4;
        } catch (e) {}
        if (this.villagerId === c.killerId) base += 3; // you did this
      }
      let n = base * st.traumaMult;
      if (opts.keepsake) n += 3; // you took the photograph too
      return Math.max(1, Math.round(n));
    },

    // lootCorpse(id, takeAll): search the body. Weight, trauma, disease, witnesses.
    lootCorpse(id, takeAll) {
      if (this.over) return null; // epilogue guard (r335): no verbs past the ending
      const c = this.corpses().find(x => x.id === id);
      if (!c || c.buried) { this.say('Nothing there.'); return null; }
      // must be close: same node, adjacent cell
      const s = this.state.scholar;
      // R51 FIX: same falsy-0 bug as _corpseCheckRange (see there) — a
      // scholar on row/col 0 was read as standing at the center (4,4).
      if (c.node.x !== this.map.px || c.node.y !== this.map.py ||
          Math.max(Math.abs(c.mx - (s.mx ?? 4)), Math.abs(c.my - (s.my ?? 4))) > 1) {
        this.say('Too far — get closer to the body.'); return null;
      }
      const st = this.corpseStageInfo(c);
      const remaining = c.items.filter(i => (i.units == null ? 1 : i.units) > 0);
      if (!remaining.length) { this.say('Nothing left worth taking.'); return null; }

      const took = [];
      const takeOne = (it) => {
        const kg = (it.kg || 0.3) * 1;
        if (this.canCarry && !this.canCarry(kg)) { this.say('Too heavy — your pack can\'t take it.'); return false; }
        const inv = s.inventory;
        // FUNGIBILITY GATE (break-it food r3 2026-10-08): the old merge keyed
        // on plantId alone — looted low-quality meat folded into a
        // high-quality pack stack kept the pack's kcalEach (value laundering,
        // same class as round 2's F1). Only truly identical stacks merge.
        const ex = (!it.keepsake && this.stacksMatch)
          ? inv.find(x => x.plantId === it.plantId && !x.keepsake && this.stacksMatch(x, it))
          : null;
        if (ex) ex.units = (ex.units || 1) + 1;
        else {
          const carried = Object.assign({}, it, { units: 1 });
          if (c.ash) carried.ashOf = c.ashVictim; // ASH: provenance rides along
          inv.push(carried);
        }
        it.units = (it.units ?? 1) - 1;
        took.push(it);
        // HIDE-HANDLING BEAT (armor discovery 2026-10-13): batch looting
        // teaches the shape too — same as the per-item path. See noteHideHandled.
        try { this.noteHideHandled({ ...it, units: 1 }); } catch (e) { console.warn('[corpses] batch hide handling', e); }
        return true;
      };

      if (takeAll) {
        for (const it of remaining.slice()) { if (!takeOne(it)) break; }
      } else {
        takeOne(remaining[0]);
      }
      if (!took.length) return null;

      // THE WEIGHT: trauma scaled by knowing them + freshness
      const keepsakeTaken = took.some(t => t.keepsake);
      const trauma = this.corpseTrauma(c, { keepsake: keepsakeTaken });
      this.addTrauma(trauma);

      // DISEASE: handling rot risks illness. Fresh is safer physically.
      // addHealth routing (break-it food r3 2026-10-08): the old direct write
      // bypassed the combat fighter — mid-fight damage was erased at tbEnd.
      // ASH: no rot, no disease from ashes. BODY LOAD (w5 2026-12-17): dosed.
      if (!c.ash && this.exposeBody('scholar', 'rot', st.diseaseP)) {
        const hpBefore = s.health == null ? 100 : s.health;
        this.addHealth(-st.diseaseDmg);
        const damage = Math.max(0, hpBefore - s.health);
        this.say(`Handling the ${st.id} remains was a mistake. (-${damage} health)`);
      }

      // voice: what it felt like
      if (this.corpseIsPerson(c)) {
        const known = this.nameKnown ? this.nameKnown(c.villagerId) : true;
        const who = known ? this.displayName(c.villagerId) : 'them';
        this.say(`You take ${took.map(t => t.name.toLowerCase()).join(', ')} from ${who}. Your hands know what they did. (+${trauma} trauma)`);
      } else {
        this.say(`Field-dressed: ${took.map(t => t.name.toLowerCase()).join(', ')}. (+${trauma} trauma)`);
      }

      // WITNESSES: looting a fresh person-corpse where others can see.
      // The village watches. Trust hits; gossip carries it.
      // ASH (Steve 2026-10-09): the ash-pile fires the amplified loot_ash.
      if (this.corpseIsPerson(c) && this.corpseStage(c) <= 2) {
        if (c.ash) {
          const bearerTakesOwn = !!(c.ashBearer && c.ashBearer === this.villagerId);
          try { this.observe('loot_ash', { target: c.villagerId, bearerTakesOwn }); } catch (e) {}
        } else {
          try { this.observe('loot_corpse', { target: c.villagerId }); } catch (e) {}
        }
      }

      if (!c.items.some(i => (i.units == null ? 1 : i.units) > 0)) {
        c.looted = true;
        this.say('The body is stripped. What\'s left isn\'t worth taking.');
      }
      // searching a body costs time — the day doesn't pause for this
      if (this.tickAction) this.tickAction(8);
      return took;
    },

    // ---------- examination & rites ----------

    corpseDesc(c) {
      // ASH (Steve 2026-10-09): the funeral custom, stated plainly. A burned
      // villager's belongings belong to the village -- not to whoever's
      // standing in the ashes. Both paths visible, no lecture, no hidden rules.
      if (c.ash) {
        const known = this.nameKnown ? this.nameKnown(c.villagerId) : true;
        const who = known ? this.displayName(c.villagerId) : 'Someone';
        const first = (who || 'Someone').split(' ')[0];
        const n = (c.items || []).filter(i => (i.units == null ? 1 : i.units) > 0).length;
        return `${first}'s ashes lie here, still warm. ${n ? `Their gear -- ${n} ${n === 1 ? 'thing' : 'things'} -- is scattered in the grey.` : 'The fire took everything they carried.'} What they carried belongs to the village now, not to whoever's standing here. Pocket it, or bring it home. The village will remember.`;
      }
      const st = this.corpseStageInfo(c);
      const s = this.state.scholar;
      const days = (s.day || 0) - (c.dayDied || 0);
      const when = days <= 0 ? 'today' : days === 1 ? 'yesterday' : days + ' days ago';
      let who;
      if (this.corpseIsPerson(c)) {
        const known = this.nameKnown ? this.nameKnown(c.villagerId) : true;
        who = known ? this.displayName(c.villagerId) : 'someone you don\'t recognize';
      } else if (c.kind === 'monster') {
        who = c.descriptor || (c.monsterName || 'the beast');
      } else {
        who = c.name;
      }
      const D = {
        fresh: [
          `${who} lies here. Still. It happened ${when}, and the ground hasn't forgotten yet.`,
          `This is ${who}. Was. The word sticks in your throat. ${when}.`,
        ],
        stiff: [
          `${who}. ${when}. Rigor has set in — the body holds the shape of its last moment.`,
        ],
        bloating: [
          `${who}. ${when}. The body is changing. You don't look too long.`,
          `What's left of ${who}. ${when}. The smell tells you before your eyes do.`,
        ],
        rotting: [
          `The remains of ${who}. ${when}. Nature is thorough and unbothered.`,
        ],
        bones: [
          `Bones. ${who}, ${when}. The land kept what mattered and returned the rest.`,
          `Picked clean. ${who} — ${when}. Just the shape of a person now.`,
        ],
      };
      const lines = D[st.id] || D.fresh;
      return lines[Math.floor(Math.random() * lines.length)];
    },

    // examineCorpse: looking closely is a knowledge event. Confirming the death.
    examineCorpse(id) {
      const c = this.corpses().find(x => x.id === id);
      if (!c || c.buried) { this.say('Nothing there.'); return null; }
      this.say(this.corpseDesc(c));
      const st = this.corpseStageInfo(c);
      const remaining = c.items.filter(i => (i.units == null ? 1 : i.units) > 0).length;
      if (remaining && !c.looted) {
        this.say(this.corpseIsPerson(c)
          ? `They're still wearing their life: ${remaining} thing${remaining > 1 ? 's' : ''} worth taking. Whether you should is another question.`
          : `The carcass has ${remaining} thing${remaining > 1 ? 's' : ''} worth cutting free.`);
      } else if (c.looted) {
        this.say('Stripped already. Nothing left but the fact of it.');
      }
      if (!c.deathKnown) {
        c.deathKnown = true;
        this.say('You know now. Really know. That\'s its own kind of weight.');
      }
      return c;
    },

    // payRespects: a small rite. Costs a little time, steadies you, and the
    // village notices the difference between this and looting.
    // FUNERAL GATE (journey-succession r9 2026-10-12): the old bare
    // `kind !== 'person'` check rejected kind 'villager' — and EVERY
    // villager death registers kind 'villager' (starvation, wounds, player
    // death, phoenix). The UI offered "Say a few words" via corpseIsPerson
    // but the API answered "Nothing to honor here.": no villager corpse in
    // the game could ever be honored. Same class as Steve's 2026-10-09
    // corpseIsPerson fix — the gate now matches the button.
    payRespects(id) {
      const c = this.corpses().find(x => x.id === id);
      if (!c || c.buried || !this.corpseIsPerson(c)) { this.say('Nothing to honor here.'); return null; }
      if (c.respectsPaid) { this.say('You already said your words.'); return null; }
      c.respectsPaid = true;
      const s = this.state.scholar;
      s.trauma = Math.max(0, (s.trauma || 0) - 3);
      const known = this.nameKnown ? this.nameKnown(c.villagerId) : true;
      const who = known ? this.displayName(c.villagerId) : 'them';
      this.say(`You say a few words for ${who}. Not a ceremony — just: you were here, and someone noticed you leaving. (-3 trauma)`);
      try { this.observe('honor_dead', { target: c.villagerId }); } catch (e) {}
      if (this.tickAction) this.tickAction(4);
      return true;
    },

    // buryCorpse: lay them to rest. Removes the corpse, ends the decay.
    // FUNERAL GATE (journey-succession r9 2026-10-12): same fix as
    // payRespects above — the bare kind==='person' gate made "Bury them" a
    // dead button for every villager corpse (all register kind 'villager').
    buryCorpse(id) {
      const c = this.corpses().find(x => x.id === id);
      if (!c || c.buried || !this.corpseIsPerson(c)) return null;
      const st = this.corpseStageInfo(c);
      c.buried = true;
      const known = this.nameKnown ? this.nameKnown(c.villagerId) : true;
      const who = known ? this.displayName(c.villagerId) : 'them';
      // burying the rotten is honest work; burying the fresh is heartbreak
      const trauma = Math.max(1, Math.round(this.corpseTrauma(c) * 0.6));
      this.addTrauma(trauma);
      // BODY LOAD (w5 2026-12-17): the burial doses you; no roll.
      if (this.exposeBody('scholar', 'rot', st.diseaseP)) {
        const s = this.state.scholar;
        const hpBefore = s.health == null ? 100 : s.health;
        this.addHealth(-st.diseaseDmg);
        const damage = Math.max(0, hpBefore - s.health);
        this.say(`Burying the ${st.id} dead was honest work, and it cost you. (-${damage} health)`);
      }
      this.say(`You bury ${who}. A marker, of sorts. The village will know where. (+${trauma} trauma)`);
      // GRAVE GOODS, NAMED (journey-succession r22 2026-10-17): the unlooted
      // death pack goes into the ground with the body — always the mechanic,
      // never the fiction. The burial said nothing about the 4–22 items
      // vanishing with them. Name what the earth keeps.
      const kept = (c.items || []).filter(i => i && (i.units == null ? 1 : i.units) > 0);
      if (kept.length) {
        const names = kept.map(i => String(this.itemDisplayName ? this.itemDisplayName(i) : (i.name || 'something')).toLowerCase()).join(', ');
        this.say(`What they carried goes into the ground with them: ${names}. The village leaves the dead their things.`);
      }
      // GRAVE MARKERS (rogue P1 T7 2026-10-22): the burial raises a
      // persistent marker at the Haven fire — "the village will know
      // where," made literal. createGrave owns the Taken gate, the
      // one-per-villager rule, and the knowledge-gated name.
      try { if (this.createGrave) this.createGrave(c); } catch (e) { console.warn('[corpses] createGrave', e && e.message); }
      try { this.observe('bury_dead', { target: c.villagerId }); } catch (e) {}
      if (this.tickAction) this.tickAction(16);
      return true;
    },

    // recoverBearer: THE VILLAGE BRINGS ITS BEARER HOME (journey-succession
    // r9 2026-10-12). The death beat says "somebody else starts digging" —
    // now somebody does. Overnight (fired from endDay, one day after the
    // death), the village recovers the dead bearer's body to the fire and
    // digs the grave. The BURIAL stays the successor's act — payRespects /
    // buryCorpse are still player-facing, and the death pack rides home on
    // the corpse (loot-as-action: take, leave, or use per item — nothing
    // auto-transfers). Plain data in v.pendingBurials, so save/load
    // mid-grief is safe. List, not a slot: two deaths in one day each get
    // their recovery. If the player already buried them, the entry clears
    // silently — the work is done.
    recoverBearer() {
      const v = this.state.village, s = this.state.scholar;
      const pend = v.pendingBurials || [];
      if (!pend.length) return;
      const day = (s || {}).day || 0;
      const due = pend.filter(p => p && (day > (p.day || 0)));
      if (!due.length) return;
      v.pendingBurials = pend.filter(p => p && (day <= (p.day || 0)));
      for (const p of due) {
        try {
          const c = (this.corpses() || []).find(x => x && x.id === p.corpseId);
          if (!c || c.buried) continue;
          const hx = (v.px != null ? v.px : 4), hy = (v.py != null ? v.py : 4);
          c.node = { x: hx, y: hy };
          c.mx = 4; c.my = 4;
          c.recovered = true;
          c.deathKnown = true; // the village told the new Bearer they'd brought the body home
          const first = String(p.name || 'them').split(' ')[0];
          this.say(`That night, they bring ${first} home. Nobody asks you to help carry; nobody has to. By morning the grave is dug by the fire, and the body is laid out beside it. The filling of it is yours.`);
          try { this.recordMoment(`${p.name || 'The bearer'} was brought home. The village dug the grave.`); } catch (e2) {}
        } catch (e) {}
      }
    },

    // ---------- death news (w9 2026-12-25) ----------
    // The lead's call, our decision under Steve's "If you don't know, it
    // doesn't show": a death is real at once (the body lies where they fell,
    // they leave the roster), but Haven hears of it only when word comes home,
    // and the bearer knows it only when they saw it, find the body, or are
    // told. Two questions, kept apart: havenKnowsDeath (what the village
    // does: grief, the first grave, gossip, the death line) and
    // bearerKnowsDeath (what the screen shows: headcount, People, the roll,
    // the forecast, the codex page, the departure line, the card). No
    // record (older saves, deaths at Haven with the bearer there, contest
    // deaths on air, people not Haven's own) means both know.
    deathNewsOf(vid) {
      const v = (this.state && this.state.village) || {};
      return (vid && v.deathNews && v.deathNews[vid]) || null;
    },
    havenKnowsDeath(vid) { const r = this.deathNewsOf(vid); return !r || !!r.heard; },
    bearerKnowsDeath(vid) { const r = this.deathNewsOf(vid); return !r || !!r.bearer; },
    // The dead the bearer does not know are dead: shown as they were last
    // known, out and not back yet.
    deathsUnknownToBearer() {
      const dn = ((this.state && this.state.village) || {}).deathNews || {};
      return Object.keys(dn).map(k => dn[k]).filter(r => r && !r.bearer);
    },
    // The day Haven began to mourn them (the day it heard), or null while
    // Haven has not heard. No record: the day they died.
    deathMournDay(c) {
      if (!c) return null;
      const r = this.deathNewsOf(c.villagerId);
      if (!r) return c.dayDied || 0;
      return r.heard ? Math.floor((r.heardAt || 0) / 4) : null;
    },
    // pantryDaysShown: the stores header as the bearer would reckon it. The
    // dead they do not know of still count as mouths: their share of the
    // measured draw since they died is put back (2000 kcal a day each, the
    // same figure the header uses before anything is measured).
    pantryDaysShown() {
      const un = this.deathsUnknownToBearer();
      if (!un.length) return this.pantryDaysEstimate();
      const v = this.state.village || {};
      const pk = (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0);
      const hist = v.burnHistory || [];
      if (!hist.length) return Math.floor(pk / Math.max(1, (((v.roster || []).length + un.length) || 12) * 2000));
      const burn = (this.pantryNetBurn() || 0) + this.unheardDraw();
      return burn > 0 ? Math.floor(pk / burn) : 999;
    },
    // unheardDraw: kcal a day the bearer still reckons for the dead they do
    // not know of (food set aside for them), averaged over the measured
    // days since each died. The forecast and the trend both add it.
    unheardDraw() {
      const un = this.deathsUnknownToBearer();
      const hist = ((this.state.village || {}).burnHistory) || [];
      if (!un.length || !hist.length) return 0;
      const day = (this.state.scholar || {}).day || 0;
      return un.reduce((t, r) => t + 2000 * Math.min(hist.length, Math.max(0, day - (r.day || 0))) / hist.length, 0);
    },
    _dnNow() { return (((this.state.scholar || {}).day || 0) * 4) + (this.dayPart || 0); },
    _dnCfg() { return ((this.data && this.data.tracks) || {}).deathNews || { overdueOver: 0.5, overdueMinParts: 2, giveUpOver: 2, giveUpMinParts: 16 }; },
    _dnCorpse(rec) { return (this.corpses() || []).find(c => c && c.id === rec.cid) || null; },
    // deathOnRoster(vid): one of Haven's at their death. Most deaths are
    // registered before they leave the roster; one who fell in a fight left
    // it a moment before (game.js tbVillagerFalls marks them, this day).
    deathOnRoster(vid) {
      const v = this.state.village || {};
      if ((v.roster || []).includes(vid)) return true;
      const f = this._fellJust;
      return !!(f && f.vid === vid && f.day === ((this.state.scholar || {}).day || 0));
    },
    // deathNewsOpen(corpse, opts) -> true when Haven knows at once. Called
    // from registerDeath before removeVillager, so their errand is still on
    // record (village.away) and those beside the bearer are still listed.
    deathNewsOpen(corpse, opts) {
      opts = opts || {};
      if (!corpse || !this.corpseIsPerson(corpse)) return true;
      const vid = corpse.villagerId;
      if (!vid || vid === this.villagerId || opts.player) return true;
      const v = this.state.village || {};
      if (!this.deathOnRoster(vid)) return true;
      if (corpse.cause === 'contest') return true; // on air: everyone watched it
      const hv = { x: v.px != null ? v.px : 4, y: v.py != null ? v.py : 4 };
      const bt = { x: this.map.px, y: this.map.py };
      const atHaven = !!corpse.node && corpse.node.x === hv.x && corpse.node.y === hv.y;
      const bearerHome = bt.x === hv.x && bt.y === hv.y;
      if (atHaven && bearerHome) { corpse.deathKnown = true; return true; }
      // Who saw it: the witnesses, and those beside the bearer when it
      // happened beside the bearer.
      let carriers = (corpse.witnesses || []).filter(id => id && id !== vid);
      if (corpse.node && corpse.node.x === bt.x && corpse.node.y === bt.y && corpse.deathKnown) {
        let withYou = [];
        try { withYou = this.travelingWith ? (this.travelingWith() || []) : []; } catch (e) { console.warn('[corpses] death news, with you', e && e.message); }
        carriers = carriers.concat(withYou.filter(id => id !== vid));
      }
      if (corpse.deathKnown) carriers.push(this.villagerId);
      carriers = [...new Set(carriers)];
      const now = this._dnNow(), cfg = this._dnCfg();
      const aw = (v.away || {})[vid] || null;
      let due = now, len = 0;
      if (aw && aw.sinceDay != null) { len = Math.max(0, aw.duration || 0); due = Math.max(now, aw.sinceDay * 4 + (aw.sincePart || 0) + len); }
      const rec = {
        vid, cid: corpse.id, name: corpse.name || 'someone', day: corpse.dayDied || 0, at: now,
        x: corpse.node ? corpse.node.x : null, y: corpse.node ? corpse.node.y : null, cause: corpse.cause || null,
        purpose: aw ? (aw.purpose || null) : null, carriers,
        due, overdue: due + Math.max(cfg.overdueMinParts || 0, Math.round(len * (cfg.overdueOver || 0))),
        giveUp: due + Math.max(cfg.giveUpMinParts || 0, Math.round(len * (cfg.giveUpOver || 0))),
        heard: atHaven, heardAt: atHaven ? now : null, heardBy: atHaven ? 'there' : null,
        bearer: !!corpse.deathKnown, worried: false, givenUp: false,
        // as the People list last showed them (never the 0 of their death)
        lastHealth: (() => { const e = (((this.state.officeRoster || {}).entries) || []).find(x => x && x.id === vid); return e && e.health > 0 ? e.health : 100; })(),
      };
      v.deathNews = v.deathNews || {};
      v.deathNews[vid] = rec;
      return rec.heard;
    },
    _dnName(id) { try { return String(this.displayName ? this.displayName(id) : id); } catch (e) { console.warn('[corpses] death news name', e && e.message); return 'Someone'; } },
    _dnFirst(rec) { try { return this.firstRef ? String(this.firstRef(rec.vid)) : String(rec.name).split(' ')[0]; } catch (e) { return String(rec.name || 'them').split(' ')[0]; } },
    // Haven hears: the village's held beats, once.
    _dnHear(rec, by) {
      const v = this.state.village || {}, hv = { x: v.px != null ? v.px : 4, y: v.py != null ? v.py : 4 };
      const bearerHome = this.map.px === hv.x && this.map.py === hv.y;
      rec.heard = true; rec.heardAt = this._dnNow(); rec.heardBy = by;
      if (by === 'given up') rec.givenUp = true;
      const nm = rec.name, first = this._dnFirst(rec);
      let said = false;
      // The expedition's own death row (npc-triggers.js 'death': gossip,
      // moment, grief voice), held from the moment of death.
      if (rec.trigger && this.npcTrigger) {
        try { this.npcTrigger(rec.vid, 'death', Object.assign({}, rec.trigger, { playerAtHaven: bearerHome && by !== 'given up' && by !== this.villagerId })); said = bearerHome && by !== 'given up' && by !== this.villagerId; }
        catch (e) { console.warn('[corpses] death news trigger', e && e.message); }
        rec.trigger = null;
      }
      if (bearerHome && !said) {
        if (by === this.villagerId) this.say(`You tell them at the fire: ${nm} is dead.`);
        else if (by === 'given up') this.say(`Nobody says it first. Then somebody stops setting a place for ${first}. Haven gives ${first} up.`);
        else if (by !== 'there') this.say(`${this._dnName(by)} comes home with word: ${nm} is dead.`);
      }
      try { if (this.villageEvent) this.villageEvent('death'); } catch (e) { console.warn('[corpses] death news grief', e && e.message); }
      if (by !== 'given up' && by !== 'there') {
        try { if (this.seedGossip) this.seedGossip('death:' + rec.vid, { victim: rec.vid }, [by].filter(id => id && id !== this.villagerId)); } catch (e) { console.warn('[corpses] death news gossip', e && e.message); }
      }
      if (bearerHome && !rec.bearer) this._dnBearerLearns(rec, by === this.villagerId ? 'knew' : 'told');
      this._dnGrave(rec);
    },
    // The bearer knows: the screen may show it.
    _dnBearerLearns(rec, how) {
      rec.bearer = true;
      const c = this._dnCorpse(rec);
      if (c) c.deathKnown = true;
      const nm = rec.name, first = this._dnFirst(rec);
      if (how === 'told' && !rec.toldLine) { rec.toldLine = true; this.say(`At the fire they tell you: ${nm} is dead.`); }
      if (how === 'found') {
        rec.foundLine = true;
        this.say(rec.givenUp
          ? `${nm}. Haven gave ${first} up for lost; this is where ${first} fell.`
          : `${nm} lies here, dead.`);
      }
      if (rec.bookHeld && this.closePersonBook) {
        rec.bookHeld = false;
        try { this.closePersonBook(rec.vid, { cause: rec.cause, place: 'out there' }); } catch (e) { console.warn('[corpses] death news book', e && e.message); }
      }
      this._dnGrave(rec);
    },
    // The first grave: Haven's beat, shown when the bearer knows too.
    _dnGrave(rec) {
      if (!rec.heard || !rec.bearer || rec.graveTried) return;
      rec.graveTried = true;
      try {
        const h = this.havenNodeXY ? this.havenNodeXY() : null;
        const c = this._dnCorpse(rec);
        const away = !!(h && (!c || !c.node || c.node.x !== h.x || c.node.y !== h.y));
        if (this.fireCrisis) this.fireCrisis('first-grave', { name: this._dnName(rec.vid), away });
      } catch (e) { console.warn('[corpses] death news grave', e && e.message); }
    },
    // deathNewsTick: each part. Word moves only with people.
    deathNewsTick() {
      const v = (this.state && this.state.village) || {};
      const dn = v.deathNews;
      if (!dn) return;
      const now = this._dnNow();
      const hv = { x: v.px != null ? v.px : 4, y: v.py != null ? v.py : 4 };
      const bt = { x: this.map.px, y: this.map.py };
      const bearerHome = bt.x === hv.x && bt.y === hv.y;
      let withYou = null;
      const beside = () => { if (withYou) return withYou; try { withYou = this.travelingWith ? (this.travelingWith() || []) : []; } catch (e) { console.warn('[corpses] death news beside', e && e.message); withYou = []; } return withYou; };
      const nodeOf = (id) => {
        if (id === this.villagerId || beside().includes(id)) return bt;
        const n = (v.nodePos || {})[id];
        return n ? { x: n.nx, y: n.ny } : hv;
      };
      const alive = (id) => id === this.villagerId || (v.roster || []).includes(id);
      for (const k of Object.keys(dn)) {
        const rec = dn[k];
        if (!rec) continue;
        const c = this._dnCorpse(rec);
        if (rec.closed) {
          // Given up, and the body turns up after all: found, with its own words.
          if (rec.givenUp && !rec.foundLine && c && !c.buried && c.node && c.node.x === bt.x && c.node.y === bt.y) {
            rec.foundLine = true;
            this.say(`${rec.name}. Haven gave ${this._dnFirst(rec)} up for lost; this is where ${this._dnFirst(rec)} fell.`);
          }
          continue;
        }
        // The bearer's own knowing.
        if (!rec.bearer) {
          if (c && c.deathKnown) this._dnBearerLearns(rec, 'knew');
          else if (rec.heard && bearerHome) this._dnBearerLearns(rec, 'told');
          else if (c && !c.buried && c.node && c.node.x === bt.x && c.node.y === bt.y) this._dnBearerLearns(rec, 'found');
          if (rec.bearer && rec.carriers.indexOf(this.villagerId) < 0) rec.carriers.push(this.villagerId);
        }
        if (!rec.heard) {
          // Whoever comes on the body learns it, and carries it.
          if (c && !c.buried && rec.x != null) {
            for (const id of (v.roster || [])) {
              if (id === this.villagerId || rec.carriers.indexOf(id) >= 0) continue;
              const n = nodeOf(id);
              if (n.x === rec.x && n.y === rec.y) rec.carriers.push(id);
            }
          }
          const by = rec.carriers.find(id => alive(id) && (() => { const n = nodeOf(id); return n.x === hv.x && n.y === hv.y; })());
          if (by) this._dnHear(rec, by);
          else if (now >= rec.giveUp) this._dnHear(rec, 'given up');
          else if (now >= rec.overdue && !rec.worried) {
            rec.worried = true;
            if (bearerHome && !rec.bearer) this.say(`${this._dnFirst(rec)} should be back by now. People keep looking at the road.`);
          }
        }
        if (rec.heard && rec.bearer) rec.closed = true;
      }
    },

    // ---------- death as knowledge ----------

    knowsDeath(c) {
      if (c.deathKnown) return true;
      // party told you, codex synced you, gossip reached you
      return false;
    },

    // codexAttunement: 0 = pre-System (journal only), 1 = System arrived,
    // 2 = attuned — the codex is deeply integrated and syncs on its own.
    // Stage 2: the System is here AND (you've survived 12+ days OR the codex
    // holds real breadth). Documented threshold; tested.
    codexAttunement() {
      if (!this.state.systemArrived) return 0;
      const cx = this.state.codex || {};
      const breadth = Object.keys(cx.plants || {}).length +
        Object.keys(cx.monsters || {}).length +
        Object.keys(cx.skills || {}).length;
      const day = (this.state.scholar || {}).day || 0;
      return (day >= 12 || breadth >= 15) ? 2 : 1;
    },

    maybeAttune() {
      if (this.codexAttunement() === 2 && !this.state.codex._attunedTold) {
        this.state.codex._attunedTold = true;
        this.say('📖 The Codex settles deeper into you. It knows things before you do now. Deaths, especially — it will tell you itself.');
      }
    },

    // codexDeathSync: at attunement 2, the codex updates on its own.
    // No checking, no asking. It just knows, and so do you.
    codexDeathSync(corpse) {
      try { this.maybeAttune(); } catch (e) {}
      if (this.codexAttunement() < 2 || corpse.deathKnown) return false;
      corpse.deathKnown = true;
      const who = corpse.kind === 'person'
        ? (this.displayName ? this.displayName(corpse.villagerId) : corpse.name)
        : (corpse.descriptor || corpse.name);
      this.say(`📖 The Codex turns a page on its own. ${who} is dead. You didn't ask. It knew.`);
      return true;
    },

    // partyDeathNotify: your people tell you immediately. No codex needed.
    // BESIDE YOU (w9 2026-12-25): the people travelling with you (party and
    // followers) count, and so do villager-kind dead -- the bare 'person'
    // gate missed every villager death (same class as the funeral gates).
    partyDeathNotify(corpse) {
      let members = [];
      try { members = this.travelingWith ? this.travelingWith() : (this.partyMembers ? this.partyMembers() : []); } catch (e) { console.warn('[corpses] party death notify', e && e.message); }
      const person = this.corpseIsPerson(corpse);
      if (person && members.includes(corpse.villagerId)) {
        const who = this.displayName ? this.displayName(corpse.villagerId) : corpse.name;
        this.say(`💔 ${who} is dead.`);
        corpse.deathKnown = true;
        return true;
      }
      // a party member saw it happen — they'd tell you
      if (corpse.witnesses.some(w => members.includes(w)) && person) {
        const who = this.displayName ? this.displayName(corpse.villagerId) : corpse.name;
        this.say(`Someone in your party saw it happen. ${who} is dead. They tell you straight.`);
        corpse.deathKnown = true;
        return true;
      }
      return false;
    },

    // ---------- re-arm (sim-rearm-b) ----------
    //
    // Finding #2717: NO RE-ARM PATH EXISTS FOR SEARCASTERS. Both staged
    // holders who fired spent both cells in one volley and never gained
    // another cell by any route; the gun is a two-shot weapon for its
    // whole life. The only second life observed is the scholar taking a
    // gun/cell from a holder's corpse (2 of 17 arrivals).
    //
    // Design call (coordinator's, Steve can overrule): CORPSE TRANSFER.
    // When a searcaster holder dies holding fusion cells, another
    // villager can take the cells (and the gun, if they hold none) from
    // the corpse — the smallest extension of an observed mechanic; no
    // new system. Villagers never loot corpses at all today (every
    // corpseTakeItem/lootCorpse path is scholar-only); this is the first
    // villager corpse-take, and it is deliberately narrow:
    //   - PERCEPTION-GATED (local_perception_first): the taker must have
    //     actually perceived the corpse — a fight witness at the death
    //     (villagerRearmWitnessTake), or a villager sharing the Haven
    //     tile with a corpse at the fire (villagerRearmHavenSweep).
    //     Never a roster scan for dead holders.
    //   - NEED-GATED: the taker must need what they take — a dry holder
    //     (searcaster, 0 cells) takes cells only ('rearm'); a villager
    //     holding no searcaster takes gun + cells ('second-life'). A
    //     holder already carrying cells takes nothing.
    //   - CELLS-GATED: no cells on the corpse, no take. A dry gun alone
    //     is not a second life.
    //   - ENV-GATED: REARM_CELLS=1 (node sims only). Default off; the
    //     control leg (REARM unset) is byte-identical in behavior.
    //   - NO RNG: candidate order is witness / Haven order, dry holders
    //     before the gun-less; the take draws nothing from the RNG
    //     stream, so the armed leg diverges from control only at the
    //     first take.
    //   - SUPPLY NOTE: generatePossessions writes one units:1 entry per
    //     gear id, so a corpse carries at most 1 fusion cell even when
    //     the holder died with 2 (the scholar's 1-cell takes in
    //     killbundle-b §7 are the same collapse). A re-armed holder
    //     therefore gets 1 cell — enough for a 1-shot volley at wave 4+.
    //     Fixing the collapse is a separate arm; this one measures the
    //     transfer with the supply the corpse actually holds.
    //   - WEIGHT: the take is voiced (say) and teled ('rearm_take') but
    //     carries no villager trauma ledger — villagers have none, and
    //     inventing one is out of scope. The line names the dead, which
    //     is the weight-carrying part for now. Recorded, not hidden.

    // On in play (w14 2026-12-23, ledger C17): it was an experiment flag no
    // browser ever set, so no villager ever took up a dead friend's gun.
    // REARM_CELLS=0 turns it off for a measurement's control leg.
    _rearmCellsOn() {
      try { return !(typeof process !== 'undefined' && process.env && process.env.REARM_CELLS === '0'); } catch (e) { return true; }
    },

    _rearmCellCount(person) {
      let n = 0;
      try {
        for (const e of (person.items || [])) {
          if (!e) continue;
          const id = (typeof e === 'string') ? e : (e.itemId || e.id);
          if (id === 'fusion_cell' || e.material === 'fusion_cell') n += (typeof e === 'string') ? 1 : (e.units == null ? 1 : e.units);
        }
      } catch (e) {}
      return n;
    },

    _rearmHasGun(person) {
      try {
        for (const e of (person.items || [])) {
          if (!e) continue;
          const id = (typeof e === 'string') ? e : (e.itemId || e.id);
          if (id === 'searcaster') return true;
        }
        const eq = (person.equipped || {}).ranged || null;
        if (eq && (eq.itemId || eq.id) === 'searcaster') return true;
      } catch (e) {}
      return false;
    },

    // _rearmCorpseCells(c): fusion-cell units still on the corpse, or 0.
    _rearmCorpseCells(c) {
      let n = 0;
      try {
        for (const it of (c.items || [])) {
          if (!it || (it.units == null ? 1 : it.units) <= 0) continue;
          const id = (typeof it === 'string') ? it : (it.itemId || it.id);
          if (id === 'fusion_cell' || it.material === 'fusion_cell') n += (typeof it === 'string') ? 1 : (it.units == null ? 1 : it.units);
        }
      } catch (e) {}
      return n;
    },

    // villagerRearmFromCorpse(c, takerVid, channel): the transfer itself. One
    // taker, one corpse, one call. Returns the take record, or null
    // when nothing moves (gated, no cells, no need, no gun to give).
    villagerRearmFromCorpse(c, takerVid, channel) {
      if (!c || c.buried || !takerVid) return null;
      if (!this._rearmCellsOn()) return null;
      if (takerVid === this.villagerId) return null; // the scholar has their own corpse-take
      if (takerVid === c.villagerId) return null; // the dead don't take from themselves
      let taker = null;
      try { taker = this.getPerson ? this.getPerson(takerVid) : null; } catch (e) {}
      if (!taker || taker.dead) return null;
      const cellUnits = this._rearmCorpseCells(c);
      if (cellUnits <= 0) return null; // no cells, no re-arm
      const takerCells = this._rearmCellCount(taker);
      const takerHasGun = this._rearmHasGun(taker);
      let kind = null;
      if (takerHasGun && takerCells === 0) kind = 'rearm'; // dry holder: cells only
      else if (!takerHasGun) kind = 'second-life'; // gun-less: gun + cells
      else return null; // already armed: holds a gun with cells
      const items = c.items || [];
      let tookGun = false, tookCells = 0;
      // Move the gun first (second-life only). The corpse entry is
      // spliced out; the taker gains it in kill-loot shape (the bare
      // 'searcaster' string), so villagerGearUp seats it.
      if (kind === 'second-life') {
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          if (!it || (it.units == null ? 1 : it.units) <= 0) continue;
          const id = (typeof it === 'string') ? it : (it.itemId || it.id);
          if (id === 'searcaster') {
            items.splice(i, 1);
            taker.items = taker.items || [];
            taker.items.push('searcaster');
            tookGun = true;
            break;
          }
        }
        if (!tookGun) return null; // gun promised but not on the corpse: no partial take
      }
      // Move the cells — all of them; the dead don't need them. Merge
      // into the taker's existing cell stack when one is there (a
      // gun-less taker can already hold stray cells).
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (!it || (it.units == null ? 1 : it.units) <= 0) continue;
        const id = (typeof it === 'string') ? it : (it.itemId || it.id);
        if (id === 'fusion_cell' || it.material === 'fusion_cell') {
          tookCells = (typeof it === 'string') ? 1 : (it.units == null ? 1 : it.units);
          it.units = 0;
          taker.items = taker.items || [];
          let merged = false;
          for (const e of taker.items) {
            if (e && typeof e !== 'string' && (e.itemId || e.id) === 'fusion_cell') {
              e.units = (e.units == null ? 1 : e.units) + tookCells;
              merged = true;
              break;
            }
          }
          if (!merged) taker.items.push({ itemId: 'fusion_cell', name: 'Fusion cell', units: tookCells, kg: 0.4 });
          break;
        }
      }
      if (tookCells <= 0) return null; // cells vanished between the check and the move: no take
      // Seat the gun: the volley reads the equipped slot, and a gun
      // that only sits in items never fires. The game's own re-equip
      // path (villagerGearUp, acquire=false) — no new wiring.
      try { if (tookGun && this.villagerGearUp) this.villagerGearUp(takerVid, false); } catch (e) {}
      if (!items.some(function (x) { return x && (x.units == null ? 1 : x.units) > 0; })) c.looted = true;
      // Voice: the village notices the gun changing hands, honestly.
      try {
        const tName = this.displayName ? this.displayName(takerVid) : takerVid;
        const dName = c.villagerId && this.displayName ? this.displayName(c.villagerId) : (c.name || 'them');
        if (kind === 'rearm') {
          this.say(`${tName} takes the fusion cells from ${dName}'s body — the gun will speak again. Their hands know what they did.`);
        } else {
          this.say(`${tName} lifts ${dName}'s Searcaster from the body, and the fusion cells with it. The gun has a new holder.`);
        }
      } catch (e) {}
      try { this.tele('rearm_take', { taker: takerVid, corpseVid: c.villagerId || null, corpseId: c.id || null, kind: kind, gun: tookGun, cells: tookCells, channel: channel || 'direct' }); } catch (e) {}
      return { taker: takerVid, corpseVid: c.villagerId || null, corpseId: c.id || null, kind: kind, gun: tookGun, cells: tookCells, channel: channel || 'direct', day: ((this.state || {}).scholar || {}).day || 0 };
    },

    // _rearmTryCandidates(c, candidateVids, channel): two passes over one
    // candidate list, witness/Haven order, no RNG — dry holders first
    // (they can fire the gun they already hold), then the gun-less.
    // Returns the first take record, or null.
    _rearmTryCandidates(c, candidateVids, channel) {
      for (let pass = 0; pass < 2; pass++) {
        for (const wid of (candidateVids || [])) {
          if (!wid || wid === this.villagerId || wid === c.villagerId) continue;
          let p = null;
          try { p = this.getPerson ? this.getPerson(wid) : null; } catch (e) {}
          if (!p || p.dead) continue;
          const hasGun = this._rearmHasGun(p), cells = this._rearmCellCount(p);
          if (pass === 0 && !(hasGun && cells === 0)) continue;
          if (pass === 1 && hasGun) continue;
          const rec = this.villagerRearmFromCorpse(c, wid, channel);
          if (rec) return rec;
        }
      }
      return null;
    },

    // villagerRearmWitnessTake(corpse): the death-time channel. Called
    // from registerDeath after the corpse is built: the people who saw
    // the holder die are standing right there, and the gun is in reach.
    villagerRearmWitnessTake(corpse) {
      if (!this._rearmCellsOn() || !corpse || corpse.buried) return null;
      if (!this.corpseIsPerson(corpse)) return null;
      if (this._rearmCorpseCells(corpse) <= 0) return null;
      const witnesses = (corpse.witnesses || []).slice();
      if (!witnesses.length) return null;
      return this._rearmTryCandidates(corpse, witnesses, 'witness');
    },

    // villagerRearmHavenSweep(): the same-tile channel, once a day from
    // endDay (beside recoverBearer). Corpses at the Haven node with
    // cells on them; takers are the living people at Haven
    // (campPeopleIds('haven') — the tile's population, never a roster
    // scan). One take per corpse per day; a taker takes from at most
    // one corpse per sweep.
    villagerRearmHavenSweep() {
      if (!this._rearmCellsOn()) return [];
      const v = this.state.village || {};
      const hx = (v.px != null ? v.px : 4), hy = (v.py != null ? v.py : 4);
      let takers = [];
      try { takers = this.campPeopleIds ? this.campPeopleIds('haven') : []; } catch (e) { takers = []; }
      takers = (takers || []).filter(function (id) { return !!id; });
      const took = new Set();
      const out = [];
      for (const c of (this.corpses() || [])) {
        if (!c || c.buried || !this.corpseIsPerson(c)) continue;
        if (!c.node || c.node.x !== hx || c.node.y !== hy) continue;
        if (this._rearmCorpseCells(c) <= 0) continue;
        const fresh = takers.filter(function (id) { return !took.has(id); });
        const rec = this._rearmTryCandidates(c, fresh, 'haven');
        if (rec) { took.add(rec.taker); out.push(rec); }
      }
      return out;
    },

    // villagerRearmExpeditionStep(vid, nx, ny): the wild-corpse channel
    // (sim-rearm-witness-b, finding #2717 thread #1). Called when a
    // villager steps onto a node while away on expedition / objective
    // travel — from expeditionLeg (agency expeditions) and objAwayStep
    // (objective walkers), right beside mapmemNoticeNode, which is the
    // same perception moment ("they see what's on the node they're
    // standing on"). The walker themself is the only candidate: they
    // must be standing on the corpse's node — never a roster scan,
    // never a remembered site, never a rumor. Wild nodes only: a corpse
    // on the Haven node belongs to the daily Haven sweep, and the
    // channels stay attributable (every 'expedition' take is a wild
    // corpse, by construction). One take per step, through the shared
    // transfer (need/cells/env gates, voice, telemetry, channel
    // 'expedition'). No RNG: the scan is corpse-list order, and the
    // take draws nothing — the armed leg diverges from control only at
    // the first take. No stage gate, by consistency with the Haven
    // sweep: a gun on a months-old skeleton is still a gun.
    villagerRearmExpeditionStep(vid, nx, ny) {
      if (!this._rearmCellsOn() || !vid || vid === this.villagerId) return null;
      if (nx == null || ny == null) return null;
      let p = null;
      try { p = this.getPerson ? this.getPerson(vid) : null; } catch (e) {}
      if (!p || p.dead) return null;
      // Already armed (gun + cells): nothing to gain — skip the scan.
      try { if (this._rearmHasGun(p) && this._rearmCellCount(p) > 0) return null; } catch (e) {}
      const v = this.state.village || {};
      const hx = (v.px != null ? v.px : 4), hy = (v.py != null ? v.py : 4);
      if (nx === hx && ny === hy) return null; // Haven node: the sweep owns it
      for (const c of (this.corpses() || [])) {
        if (!c || c.buried || !c.node) continue;
        if (c.node.x !== nx || c.node.y !== ny) continue;
        if (!this.corpseIsPerson(c)) continue;
        if (this._rearmCorpseCells(c) <= 0) continue;
        const rec = this.villagerRearmFromCorpse(c, vid, 'expedition');
        if (rec) return rec;
      }
      return null;
    },
  };

  Object.assign(G, methods);

  // DEATH NEWS (w9 2026-12-25): word moves each part, with people.
  const _dnAdvance = G.advancePart;
  if (typeof _dnAdvance === 'function') {
    G.advancePart = function () {
      const r = _dnAdvance.apply(this, arguments);
      try { if (!this.over) this.deathNewsTick(); } catch (e) { console.warn('[corpses] death news tick', e && e.message); }
      return r;
    };
  }
})();
