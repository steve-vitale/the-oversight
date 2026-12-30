// @ontology
// system: spawn-knack
// description: The spawn knack — the System's early touch. Granted before the System's formal arrival (sent ahead), unexplained at grant time but GIVEN — never innate, never "always had" (Steve 2026-10-14). Backstory-rooted via lifeseed memories.
// provides:
//   - knackChoicesFor(char)
//   - chooseKnack(id)
//   - grantVillagerKnacks()
//   - npcKnack(vid)
//   - knackGossipLine(tellerVid, targetVid)
//   - knackDef(id)
//   - liveKnackChoices()
//   - knackHeldIds()
//   - knackDue()
//   - giftSense() -> what a first gift the bearer holds tells them at this place now, or '' (a pure read of what is really there)
//   - giftTonight(place?) -> the gift's own line for its first two nights ({kind, text}) or null (a pure read)
//   - seesDark() -> true when the dark hides nothing from the bearer (night_eyes): the scenes are drawn lit
//   - greenWarns(pid) -> true when the green tells the bearer this unfamiliar plant is one to leave
//   - gutRisk(p) -> the sickness dose raw or off food really puts on this stomach; gutHeld(it, p): says it when a strong stomach took it
// rules:
//   - knack_system_granted_early: true (code: spawn-knack.js — knacks are unlock.type latent_knack, never system_offer at grant; zero System chrome in copy or UI because the System hasn't formally arrived — but the fiction is GIVEN, not innate)
//   - latent_knack_not_skill: true (code: spawn-knack.js — knacks are not teachable earthly skills; they are unexplained and fill a System slot)
//   - knack_fills_slot_1: true (code: spawn-knack.js — chooseKnack pushes to s.abilities; the day-7 gift waits honestly for slot 2)
//   - knack_lifeseed_tied: true (code: spawn-knack.js — choices derive from char.lifeseed.skillOrigins; memories fill {kin}/{place} from the seed)
//   - villager_knack_like_player: true (code: spawn-knack.js grantVillagerKnacks — a villager's first ability comes from the same 3 lifeseed-tied choices, picked by buildScore, held in slot 1 of npcAbilities and counted in their build; the player learns of it through gossip, never UI; old-save skill ids are re-chosen from the magic pool)
// consumes:
//   - Game.data.abilities (latent_knack pool)
//   - village.rosterChars.lifeseed (skillOrigins, people, places)
// ============ SPAWN KNACK ============
// Steve 2026-10-11: "the player gets a mysterious first ability during the
// spawn sequence — pre-System, no System overlay, framed as 'you feel capable
// of something you can't quite explain — choose an ability'."
// Steve 2026-10-14 (overrule): the ability is GIVEN by the System, not innate.
// "It was always there" was wrong. New fiction: the System sent it ahead —
// an early touch, unexplained at the time. The day-7 beat has the System
// recognize its own early delivery (excited, slightly embarrassed).
//
// This is the level-up mechanic's first rung. It is a System ability granted
// BEFORE the System's formal arrival (the System hasn't arrived) and NOT a
// teachable earthly skill (nobody can teach it — it's unexplained). It fills
// slot 1. The System will recognize its own early delivery on day 7.
//
// Self-attaching module: Object.assign(Game, methods) + wraps newGame,
// systemArrivalBeats, npcGossipAbout, integrate. Load after lifeseed.js
// (needs char.lifeseed) and game.js. Data: src/data/abilities.json
// (unlock.type === 'latent_knack').

(function () {
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;
  const R = Math.random, R0 = R;
  const pick = (a) => a[Math.floor(R() * a.length)];

  const methods = {

    // knackDef: the data definition for a knack id.
    knackDef(id) {
      return this.knackPool().find(a => a.id === id) || null;
    },

    // knackPool: the latent-knack abilities. ABILITY LANES (2026-10-14):
    // knacks are magic — skill-lane entries (Waywise/Still Hands/Storm-ear
    // merged into human skills) are out; System abilities that merged a
    // knack (night_eyes, iron_stomach <- iron_gut) are in via alsoKnack.
    knackPool() {
      return (this.data.abilities || []).filter(a => a && a.lane !== 'skill'
        && ((a.unlock && a.unlock.type === 'latent_knack') || a.alsoKnack));
    },

    // knackChoicesFor: 3 early-touch choices tied to the character's lifeseed.
    // Two draw from knacks matching the seed's skill origins (the System
    // aimed its early gift at what you'd reach for); the third is wild
    // (a real choice, not a menu).
    // rng (optional): a local generator — villagers draw their choices from
    // a stream seeded by one shared draw, so the world's luck moves exactly
    // as it did when a villager's knack was a single pick.
    // exclude (optional): ids not to offer (the pending sheet's held
    // abilities); the same draw rules run on what is left of the pool.
    knackChoicesFor(char, rng, exclude) {
      const RR = rng || R;
      const all = exclude && exclude.length ? this.knackPool().filter(k => exclude.indexOf(k.id) < 0) : this.knackPool();
      if (!all.length) return [];
      const ls = (char && char.lifeseed) || {};
      const origins = Object.keys(ls.skillOrigins || {});
      const matched = all.filter(k => (k.knackOrigins || []).some(o => origins.includes(o)));
      const rest = all.filter(k => !(k.knackOrigins || []).some(o => origins.includes(o)));
      const draw = (arr) => arr.length ? arr.splice(Math.floor(RR() * arr.length), 1)[0] : null;
      const choices = [];
      const m1 = draw(matched), m2 = draw(matched);
      if (m1) choices.push(m1);
      if (m2) choices.push(m2);
      // wild slot: one from outside the lifeseed's origins, so it's a choice.
      const wildPool = rest.length ? rest : matched;
      const w = draw(wildPool);
      if (w && choices.length < 3) choices.push(w);
      // backstop: fill to 3 from anything unpicked (tiny pools, missing seed).
      while (choices.length < 3) {
        const remaining = all.filter(k => !choices.includes(k));
        if (!remaining.length) break;
        choices.push(draw(remaining));
      }
      return choices.slice(0, 3).map(k => ({
        id: k.id,
        name: k.knackName || k.name,
        description: k.knackDescription || k.description,
        memory: this.fillKnackMemory(k, ls),
      }));
    },

    // fillKnackMemory: resolve {kin}/{place} from the lifeseed. Falls back
    // gracefully when the seed is thin — never a raw placeholder.
    fillKnackMemory(k, ls) {
      let t = k.memory || '';
      if (!t) return '';
      const kin = (((ls.people || [])[0] || {}).name || 'someone').split(' ')[0];
      const place = ((ls.places || [])[0] || {}).name || 'the old place';
      return t.replaceAll('{kin}', kin).replaceAll('{place}', place);
    },

    // liveKnackChoices: the pending first-ability sheet, honest to the lanes.
    // Saves from before the ability-lanes change (2026-10-14) can hold
    // choices that are now human skills (still_hands, storm_ear); drop them
    // and refill to 3 from the magic pool so the sheet never offers a skill.
    // Nor an ability already held (a save whose slots filled while the sheet
    // waited): those drop and refill the same way, never from a held id.
    liveKnackChoices() {
      const s = this.state.scholar;
      if (!s || s.knackChosen || !(s.knackChoices || []).length) return [];
      const held = this.knackHeldIds();
      const kept = s.knackChoices.filter(c => c && this.knackDef(c.id) && held.indexOf(c.id) < 0);
      if (kept.length < s.knackChoices.length) {
        const me = this.vpOf ? this.vpOf(this.villagerId) : null;
        const fresh = this.knackChoicesFor(me, null, held.concat(kept.map(k => k.id)));
        while (kept.length < 3 && fresh.length) kept.push(fresh.shift());
        s.knackChoices = kept;
      }
      return s.knackChoices;
    },

    // knackHeldIds: the player's held ability ids (an evolved one counts as
    // its root), so the first-knack sheet never offers what is already theirs.
    knackHeldIds() {
      const s = this.state.scholar || {};
      const ids = [];
      for (const e of (s.abilities || [])) {
        for (const id of [e && e.id, e && e.evolvedFrom, typeof e === 'string' ? e : null]) if (id && ids.indexOf(id) < 0) ids.push(id);
      }
      return ids;
    },

    // knackDue: should the first-knack sheet open now? Only with a choice to
    // make and a free ability slot. With every slot full the choice WAITS
    // (said once per wait, kept whole) and comes back when a slot opens:
    // the sheet used to open anyway, could not be dismissed, and every pick
    // failed on the full slots (w11 2026-12-23).
    knackDue() {
      const s = this.state.scholar;
      if (!s || !this.liveKnackChoices().length) return false;
      if (this.abilitySlots() - (s.abilities || []).length > 0) { s.knackWaitSaid = false; return true; }
      if (!s.knackWaitSaid) {
        s.knackWaitSaid = true;
        this.say('💭 ' + this.giftWaitLine());
      }
      return false;
    },

    // chooseKnack: the player names their knack. Fills slot 1. Quiet —
    // no System chrome: no 🎁, no "PICK A TRICK", no flavor quote. The System
    // hasn't formally arrived — this was sent ahead, unexplained.
    chooseKnack(id) {
      const s = this.state.scholar;
      if (!s) return null;
      const choice = this.liveKnackChoices().find(c => c.id === id);
      if (!choice) return null;
      s.abilities = s.abilities || [];
      if (s.abilities.length >= this.abilitySlots()) {
        this.say(this.giftWaitLine());
        return null;
      }
      s.abilities.push({ id: choice.id, name: choice.name, desc: choice.description, level: 1, xp: 0, latent: true });
      try { this.tele('ability_granted', { id: choice.id, who: 'player', latent: true }); } catch (e) {}
      try { this.abilityOnAcquire(choice.id); } catch (e) {}
      try { this.recomputeActiveSynergies(); } catch (e) {}
      s.knackChoices = null;
      s.knackChosen = true;
      s.knackDay = s.day;
      s.knackWaitSaid = false;
      this.say(`💭 ${choice.name}. It wasn't there last week. Something gave it to you — something that's still on its way. Naming it makes it yours on purpose. It answers when you use it, and a little sooner each time.`);
      return null;
    },

    // ---------- a first gift is felt at once ----------
    // (2026-12-23, a fresh player picked Night Eyes and never saw it work.
    // Steve: growth is felt, not named.) Every line is a read of what is
    // really there, or says how the thing itself feels; no names, no numbers.
    seesDark() { return !!(this.giftOn && this.giftOn('night_eyes')); },
    greenWarns(pid) {
      if (!this.hasAbility('green_whisper')) return false;
      return ((this.data.plants || []).find(p => p.id === pid) || {}).edibility === 'avoid';
    },
    gutRisk(p) { return p * Math.max(0, this.modTarget('food.poison_chance', 1)); },
    gutHeld(it, p) {
      const s = this.state.scholar;
      if (!(p > 0) || this.gutRisk(1) > 0.5 || s.gutHeldDay === s.day) return;
      s.gutHeldDay = s.day;
      this.say(`The ${it.name} should have folded you in half. It goes down warm and stays down.`);
    },
    // The nearest ground, within reach, that ok(tile, x, y) likes: {x, y, d, dir} or null.
    _giftNear(reach, ok) {
      const px = this.map.px, py = this.map.py, T = this.map.tiles;
      let best = null;
      for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        const t = d && T[py + dy] && T[py + dy][px + dx];
        if (!t || (best && best.d <= d) || !ok(t, px + dx, py + dy)) continue;
        const ns = dy < 0 ? 'north' : dy > 0 ? 'south' : '', ew = dx < 0 ? 'west' : dx > 0 ? 'east' : '';
        const far = Math.abs(dx) >= 2 * Math.abs(dy) ? ew : Math.abs(dy) >= 2 * Math.abs(dx) ? ns : ns + ew;
        best = { x: px + dx, y: py + dy, d, dir: far };
      }
      return best;
    },
    // One row on the place screen: every line stays under 60 letters.
    giftSense() {
      try {
        if (!this.map || (this.isSafeTile && this.isSafeTile(this.map.px, this.map.py))) return '';
        const has = id => this.giftOn(id);
        const dark = (this.dayPart || 0) >= 2;
        const beasts = (this.worldMonsters ? this.worldMonsters() : []).filter(Boolean);
        const beast = () => this._giftNear(1, (t, x, y) => beasts.some(m => m.tx === x && m.ty === y));
        if (dark && has('night_eyes')) {
          const b = beast();
          if (b) return `Something moves to the ${b.dir}. You see it plainly.`;
          return 'The dark hides nothing from you. Nothing moves nearby.';
        }
        if (has('bloodhound')) {
          const b = beast();
          if (b) return `Animal, rank and close, on the air from the ${b.dir}.`;
          const w = this._giftNear(3, (t, x, y) => /^(creek|wetland|swamp|river|pond|lake)$/.test(t.type) && !(this.mapSeen && this.mapSeen(x, y)));
          if (w) return `You can smell water, ${w.d > 1 ? 'a way off to the ' : 'close, to the '}${w.dir}.`;
        }
        if (has('beast_calm')) {
          const a = (this.state.scholar || {}).animal;
          if (a && (!a.pstate || a.pstate === 'graze') && !((a.aware || 0) >= 0.5)) return 'It looked up, saw you, and went back to what it was doing.';
        }
        if (has('green_whisper') && this.fieldChoices) {
          const ps = (this.fieldChoices() || []).filter(c => /^patch:/.test(c.id));
          if (ps.some(c => Object.keys((c.info || {}).avoid || {}).some(n => /leans away/.test(n)))) return 'The green leans toward you, all but some. You leave those.';
          if (ps.length) return 'The green here leans toward you. None of it means harm.';
        }
      } catch (e) { console.warn('[spawn-knack] gift sense', e); }
      return '';
    },
    giftTonight() {
      try {
        const s = this.state.scholar || {};
        const g = (s.abilities || []).find(a => a && a.latent);
        if (!g || !this.giftOn(g.id)) return null;
        const n = s.day - (s.knackDay || 1);
        if (n < 0 || n > 1) return null;
        const hurt = (s.health == null ? 100 : s.health) < (this.maxHealth ? this.maxHealth() : 100);
        const L = {
          night_eyes: ['The fire is down to coals, and you can still count the leaves on the far trees. Nobody else is even looking that way.', 'The firelight stops a few steps out for everyone else. For you it keeps going, all the way across the field.'],
          bloodhound: ['With your eyes shut you know who is sitting where. Smoke, wool, river mud, onions.', 'You know who has been down to the water today before anyone says a word about it.'],
          beast_calm: ['A bird comes down on the rail by your hand and stays there.', 'The night birds do not stop singing when you walk under them. They stop for everyone else.'],
          green_whisper: ['The weeds by the step have turned to face your side of the door.', 'You put a hand in the grass on the way in, and it closed around your fingers.'],
          the_touch: hurt ? ['You lie with a palm over the worst of it. The heat goes out of it while you count.', 'The scrape has shut under your hand. You check it twice.']
            : ['Your palms are warm tonight, and there is nothing to put them to. They stay warm.', 'A blister you had this morning is gone where your thumb was resting on it.'],
          iron_stomach: ['Nothing you have swallowed lately has come back to trouble you. You notice, because something always used to.', 'Your stomach used to have opinions about this kind of food. It has gone quiet.'],
        }[g.id];
        return L ? { kind: 'gift', text: L[n] } : null;
      } catch (e) { console.warn('[spawn-knack] gift tonight', e); return null; }
    },

    // grantVillagerKnacks: villagers are all other players too — they get
    // the player's first ability the player's way (PARITY 2026-10-14, Steve:
    // "treat villagers and players as similarly as possible"): the same 3
    // lifeseed-tied choices (knackChoicesFor), the pick made by the build
    // brain (buildScore), and it lands in slot 1 of their abilities, counting
    // toward their build. v.npcKnacks keeps the record gossip reads — the
    // player learns of it through what the village has seen, never UI.
    // fire: another fire (STEVE 2026-12-30: "Of course other participants in
    // this alien game show have the same opportunities."): its people get
    // their first gift the same way, on their own fire's books, the draw
    // from that fire's own stream (game.js _villageSeeded), so Haven's draws
    // are as they were.
    grantVillagerKnacks(fire) {
      try {
        const v = fire || this.state.village;
        if (!v) return;
        const R = fire ? (() => Math.random()) : R0;
        v.npcKnacks = v.npcKnacks || {};
        v.npcAbilities = v.npcAbilities || {};
        const roster = fire ? (v.roster || []).filter(p => p && p.alive !== false).map(p => p.id)
          : (v.roster || []).filter(id => id !== this.villagerId);
        for (const vid of roster) {
          const vp = this.vpOf ? this.vpOf(vid) : null;
          if (vp && vp.dead) continue;
          // WHO REFUSES THE SYSTEM (villager-build.js villagerRefusesSystem):
          // they turn down the first gift too, once (marked slotted). The world
          // draw is kept, once, so the others' knacks are drawn as before.
          if (this.villagerRefusesSystem && this.villagerRefusesSystem(vid).refuses) {
            v.npcKnackSlotted = v.npcKnackSlotted || {};
            if (!v.npcKnackSlotted[vid]) { if (!v.npcKnacks[vid]) R(); v.npcKnackSlotted[vid] = true; }
            continue;
          }
          let id = v.npcKnacks[vid];
          // OLD SAVES: knacks stored before the lanes change can be human
          // skills now (still_hands, storm_ear, pathfinder) — re-choose from
          // the live magic pool, like liveKnackChoices does for the player.
          if (id && !this.knackDef(id)) id = null;
          if (!id) {
            // one shared draw seeds the villager's own stream (the old single
            // pick's footprint on the world RNG)
            let seed = Math.floor(R() * 4294967296) >>> 0;
            const rng = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), 1 | t); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
            const choices = this.knackChoicesFor(vp, rng);
            if (!choices.length) continue;
            id = (this.pickVillagerKnack && this.pickVillagerKnack(vid, choices)) || choices[0].id;
            v.npcKnacks[vid] = id;
          }
          // slot 1: their first ability, held like any other (one per
          // villager; never re-granted once it has been swapped away)
          const held = v.npcAbilities[vid] = v.npcAbilities[vid] || [];
          v.npcKnackSlotted = v.npcKnackSlotted || {};
          if (!v.npcKnackSlotted[vid] && held.indexOf(id) < 0 && held.length < 6) {
            held.unshift(id);
            try { this.tele('ability_granted', { id, who: 'villager:' + vid, latent: true }); } catch (e) { console.warn('[spawn-knack] tele', e); }
            try { if (this.npcLearnAbility) this.npcLearnAbility(vid, id, 3, 'held'); } catch (e) { console.warn('[spawn-knack] know', e); }
          }
          v.npcKnackSlotted[vid] = true;
        }
      } catch (e) { console.warn('[spawn-knack] grantVillagerKnacks', e); }
    },

    // npcKnack: a villager's first-ability id (or null). Only a live magic
    // knack counts — an old save's skill id reads as none.
    npcKnack(vid) {
      try {
        const id = ((this.state.village || {}).npcKnacks || {})[vid] || null;
        return id && this.knackDef(id) ? id : null;
      }
      catch (e) { console.warn('[spawn-knack] npcKnack', e); return null; }
    },

    // knackGossipLine: gossip-visible, not UI. The teller describes what
    // they've SEEN — the effect, never the mechanic name. Falls back to null
    // when there's nothing to say (the wrapper only calls us when the real
    // gossip came back empty).
    //
    // KNACK VARIANTS (journey-social r47 2026-10-24): each knack was a
    // singleton string, so two villagers with the same knack got the
    // identical anecdote in one sitting ("Vasyl/Pavel found a lost knife by
    // smell" — lane A r26 blank). Data now carries 3 witnessed-effect
    // variants per knack; selection goes through convoPick (per-teller text
    // ledger + village-fresh preference — the r32 convoDeeperPick pattern),
    // so a teller never repeats the same anecdote about two targets.
    knackGossipLine(tellerVid, targetVid) {
      const knackId = this.npcKnack(targetVid);
      if (!knackId) return null;
      if (Math.random() > 0.35) return null; // quiet — not everyone mentions it
      const seen = {
        bloodhound: [
          '{first} found a lost knife by smell last week. By SMELL.',
          '{first} tracked a snare thief by scent alone. Came back with the trap and the thief\'s boot.',
          'Lost my waterskin in the treeline. {first} sniffed it out in an hour. An HOUR.',
        ],
        the_touch: [
          'cuts close faster when {first} wraps them. Don\'t ask me how.',
          '{first} put hands on a fever yesterday. Fever broke by dusk. I\'m just saying what I saw.',
          'Seen {first} press a palm to a wound and the bleeding just... slows. Nobody taught that.',
        ],
        green_whisper: [
          '{first} talks to the garden. The garden listens. I\'ve seen it.',
          'The seedlings {first} touched are twice the size of mine. Same soil. Same water.',
          '{first} hums at the beans and they climb faster. Laugh if you want. I\'ve watched.',
        ],
        beast_calm: [
          'that stray dog — the one that bit two people — lets {first} touch it.',
          '{first} walked right up to that snarling stray. It went quiet. QUIET.',
          'The geese chase everyone but {first}. They part for {first} like water.',
        ],
        iron_stomach: [
          '{first} ate something last month that should\'ve killed them. They\'re fine.',
          'I watched {first} eat grey meat raw and walk away whistling. Don\'t try it.',
          '{first} drank the creek water straight. No boiling. Nothing happened. Nothing.',
        ],
        night_eyes: [
          '{first} sees in the dark. Not well — but better than you. Better than me.',
          '{first} found the path back at full dark. No torch. Didn\'t even slow down.',
          'Watch {first} after dusk. They move like it\'s noon. It\'s not noon.',
        ],
      };
      const pool = seen[knackId];
      if (!pool || !pool.length) return null;
      // per-teller ledger: the same teller never serves the same template
      // twice (about any target); the run ledger prefers village-fresh.
      let template = null;
      try {
        template = (typeof this.convoPick === 'function')
          ? this.convoPick(tellerVid, 'knackgossip:' + knackId, pool)
          : pool[Math.floor(Math.random() * pool.length)];
      } catch (e) { template = pool[Math.floor(Math.random() * pool.length)]; }
      if (!template) return null;
      const first = this.firstRef ? this.firstRef(targetVid) : targetVid;
      const line = String(template).split('{first}').join(first);
      // VILLAGER KNOWLEDGE (parity 2026-10-14): the teller has seen it work —
      // they know what it does (L2), the same way the player hears of it.
      try { if (this.npcLearnAbility) this.npcLearnAbility(tellerVid, knackId, 2, 'gossip:' + targetVid); } catch (e) { console.warn('[spawn-knack] gossip know', e); }
      return { line: `"${line}"`, target: targetVid, field: 'knack', truth: knackId, contradictsLie: false };
    },
  };

  Object.assign(Game, methods);

  // ---- wraps ----

  // newGame: after the scholar exists, offer the knack and grant villager knacks.
  const _newGame = Game.newGame;
  Game.newGame = function (homeRegionText, locationId, villagerId, pickedItems, runName) {
    const r = _newGame.apply(this, arguments);
    try {
      const s = this.state.scholar;
      if (s && !s.knackChosen && !(s.knackChoices || []).length && !(s.abilities || []).length) {
        const me = this.vpOf ? this.vpOf(this.villagerId) : null;
        const choices = this.knackChoicesFor(me);
        if (choices.length) s.knackChoices = choices;
      }
      this.grantVillagerKnacks();
    } catch (e) {}
    return r;
  };

  // systemArrivalBeats: the System RECOGNIZES its early delivery — one beat,
  // System voice. It sent the knack ahead, got excited, jumped the schedule.
  // Fires once, only if the player holds the early-touch knack.
  const _beats = Game.systemArrivalBeats;
  Game.systemArrivalBeats = function () {
    const beats = _beats.apply(this, arguments);
    try {
      const s = this.state.scholar || {};
      const hasLatent = (s.abilities || []).some(a => a && a.latent);
      if (hasLatent && !beats.some(b => b.id === 'knack')) {
        const knackBeat = {
          id: 'knack', kicker: 'early delivery?', button: '…me?',
          lines: [
            { who: 'sys', text: 'WAIT. Hold on. [shuffling noises] There\'s a reading on YOU. A little glow, person-shaped, doing... whatever it is you DO.' },
            { who: 'sys', text: 'Oh. OH. That\'s... that\'s OURS. We sent that ahead! Early delivery! We got EXCITED. First impressions matter!' },
            { who: 'sys', text: 'Don\'t tell the others we jumped the schedule. They get WEIRD about the schedule.' },
            { who: 'narr', text: 'It goes quiet for a moment. When it comes back, it\'s brighter. Too bright.' },
            { who: 'sys', text: 'Anyway! You\'re WELCOME! Enjoy the glow! 🎉' },
          ],
        };
        const idx = beats.findIndex(b => b.id === 'food');
        if (idx >= 0) beats.splice(idx + 1, 0, knackBeat);
        else beats.push(knackBeat);
      }
    } catch (e) {}
    return beats;
  };

  // npcGossipAbout: knack gossip is the quiet fallback — only when the real
  // gossip came back empty. The village mentions what it's seen.
  const _gossip = Game.npcGossipAbout;
  if (typeof _gossip === 'function') {
    Game.npcGossipAbout = function (tellerVid, targetVid) {
      const r = _gossip.apply(this, arguments);
      if (r && r.line) return r;
      try { return this.knackGossipLine(tellerVid, targetVid); } catch (e) { return null; }
    };
  }

  // load: old saves held villager knacks outside their slots (and some are
  // skills now). Re-run the grant: it re-chooses dead skill ids and slots
  // the knack once (idempotent).
  const _loadK = Game.load;
  if (typeof _loadK === 'function') {
    Game.load = function () {
      const r = _loadK.apply(this, arguments);
      try { if (r !== false && this.state && this.state.village) this.grantVillagerKnacks(); } catch (e) { console.warn('[spawn-knack] load migrate', e); }
      return r;
    };
  }

  // integrate: when a new slot opens and the System's gift is still pending,
  // say so out loud. The gift was never eaten — it was waiting.
  const _integrate = Game.integrate;
  Game.integrate = function (amount, reason) {
    const s = this.state.scholar || {};
    let before = 1;
    try { before = this.abilitySlots(); } catch (e) {}
    const r = _integrate.apply(this, arguments);
    try {
      const after = this.abilitySlots();
      if (after > before && (s.abilityChoices || []).length && this.state.systemArrived) {
        this.say('🎁 "OH! You can hold more now! We\'ve been HOLDING this — take it, take it, take it!" (The System\'s gift awaits — choose an ability.)');
      }
    } catch (e) {}
    return r;
  };
})();
