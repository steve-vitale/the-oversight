// @ontology
// system: naming-rite
// description: The player naming rite (rogue P0-8, Vermilion/Nuzlocke talk):
//   the genre's cheapest attachment multiplier. Bestow use-names at high
//   trust. (No babies: Steve 2026-11-20, "There aren't supposed to be kids."
//   / "there never should have been a baby system.") A bestowed name ADDS identity: calledName is preferred by
//   displayName/firstRef, the generated true name stays on the record
//   (unique-person law: never overwrite who someone is).
// provides:
//   - useNameThreshold()
//   - useNameAvailable(vid)
//   - bestowUseName(vid, name)
//   - useNameTaken(name, vid) -> the id of someone else at Haven who already goes by that name | null
//   - distantShortName(p)
//   - sanitizeGivenName(name)
// rules:
//   - one_name_one_person: a use-name someone else living at Haven already answers to (true or given, the bearer included) is refused, said aloud (code: useNameTaken, bestowUseName)
//   - player_initiated: beats narrate the ASK; a name is only ever set by an
//     explicit player action (bestowUseName), never automatically.
//   - identity_adds_never_replaces: calledName is preferred, the true name
//     is kept on the record and stays reachable.
//   - knowledge_gated: names the player gives are known by definition; no
//     surface leaks a name the player hasn't earned.
// consumes:
//   - Game (say, displayName, npcName, firstRef, npcAge, npcTemper, getPerson,
//     trustBand, remember, journalNote, genNameForOrigin, socialTick)
//   - state.village.trust
//   - state.otherVillages[].roster
// ============ PLAYER NAMING RITE ============
// Steve 2026-10-22 (roguelike-celebration audit P0-8): permadeath + naming is
// the genre's attachment engine. The monster-naming verb exists (namebeast);
// this extends it to people — trusted villagers get use-names. Minimal by design: the talk's point is the attachment
// multiplier, not a naming sim.

(function () {
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;

  const methods = {
    // useNameThreshold: 75 — the 'loyal' trust band. A use-name is intimate:
    // 'friendly' (50) is too easy, 'devoted' (90) is nearly unreachable in
    // one run (90-100 moves one point per extraordinary act). Loyal is
    // earned-but-reachable, so the beat actually fires in real play.
    useNameThreshold() { return 75; },

    // useNameAvailable: the beat's gate. Trust at/above threshold, an adult,
    // alive, not the player, no use-name bestowed yet — and you know their
    // name (knowledge-gating: the beat speaks their true first name).
    useNameAvailable(vid) {
      try {
        if (!vid || vid === this.villagerId) return false;
        const v = (typeof this.getPerson === 'function' ? this.getPerson(vid) : null)
          || (this.data.villagers || []).find(x => x.id === vid);
        if (!v || v.dead) return false;
        if (v.calledName) return false;
        if (this.npcAge(vid) < 15) return false;
        if (!(this.state.systemArrived || (typeof this.nameKnown === 'function' && this.nameKnown(vid)))) return false;
        const trust = (this.state.village.trust || {})[vid];
        return (trust === undefined ? 10 : trust) >= this.useNameThreshold();
      } catch (e) { return false; }
    },

    // sanitizeGivenName: what the player typed, cleaned. Null when there's
    // nothing to bestow — the caller narrates the refusal honestly.
    sanitizeGivenName(name) {
      let s = String(name == null ? '' : name).replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim();
      if (!s) return null;
      if (s.length > 24) s = s.slice(0, 24).trim();
      return s || null;
    },

    // useNameTaken(name, vid): someone else living at Haven (the bearer
    // included) already goes by that name, true or given (w10 2026-12-23:
    // day 88 listed two Wrens, two Sparrows and two Ridges). -> their id | null
    useNameTaken(name, vid) {
      const clean = this.sanitizeGivenName(name);
      if (!clean) return null;
      const want = clean.split(' ')[0].toLowerCase();
      const v = (this.state && this.state.village) || {};
      const ids = [...new Set([this.villagerId].concat(v.roster || []))].filter(id => id && id !== vid);
      for (const id of ids) {
        let p = null;
        try { p = typeof this.getPerson === 'function' ? this.getPerson(id) : null; } catch (e) { console.warn('[naming-rite] person', e && e.message); }
        if (!p || p.dead) continue;
        const names = [p.calledName, p.name].filter(Boolean).map(n => String(n).split(' ')[0].toLowerCase());
        if (names.includes(want)) return id;
      }
      return null;
    },

    // bestowUseName: the player gives a use-name. Voiced as a moment, not a
    // menu: they try it on, the village's tongue learns it. The true name
    // stays on the record — displayName/firstRef prefer calledName.
    bestowUseName(vid, name) {
      const v = (typeof this.getPerson === 'function' ? this.getPerson(vid) : null)
        || (this.data.villagers || []).find(x => x.id === vid);
      if (!v || v.dead) { this.say('There is nobody here by that name anymore.'); return { ok: false }; }
      if (vid === this.villagerId) { this.say('Your own name is yours already.'); return { ok: false }; }
      const clean = this.sanitizeGivenName(name);
      if (!clean) { this.say('You open your mouth — and no name comes. Some other time.'); return { ok: false, empty: true }; }
      // One name, one person at this fire: a name someone here already
      // answers to is not given again.
      const taken = this.useNameTaken(clean, vid);
      if (taken) { this.say(`Someone at this fire already answers to ${clean}. Two would turn at once; pick another name.`); return { ok: false, taken: true }; }
      const trueFirst = String(v.name || 'Someone').split(' ')[0];
      const temp = (typeof this.npcTemper === 'function') ? this.npcTemper(vid) : 'steady';
      const replacing = !!v.calledName;
      v.calledName = clean;
      v.calledNameDay = (this.state.scholar || {}).day || 0;
      v.calledNameBy = 'bearer';
      // The reaction is generated from who they are — unique-person law, no
      // fixed cast. Temperament shapes the receiving, not the honor.
      let react;
      if (/prickly|suspicious|cynical/.test(temp)) {
        react = `"${clean}," you say. A long look — then the corner of their mouth gives. "${clean}." They say it like testing ice. "Fine. From you, I'll wear it."`;
      } else if (/withdrawn|cautious|guarded/.test(temp)) {
        react = `"${clean}," you say, quiet. A nod — small, quick, the yes ${trueFirst} gives when words cost too much. Later you hear them try it under their breath, getting used to being called something chosen.`;
      } else if (/bold|intense|passionate/.test(temp)) {
        react = `"${clean}!" you say, and ${trueFirst} laughs out loud. "${clean}!" Louder, to the whole fire. "Hear that? The bearer named me ${clean}." They wear it like a banner.`;
      } else {
        react = `"${clean}," you say. ${trueFirst} goes still — then smiles, slow and real. "${clean}." Said back like a promise. "Nobody's named me anything since I was small. I'll keep it."`;
      }
      this.say(react);
      if (!replacing) {
        this.say(`(It's a use-name, not a replacement — ${trueFirst} is still ${trueFirst}. But around your fire, they're ${clean} now.)`);
      }
      try { this.remember(vid, 'usename', `gave them the use-name "${clean}"`, { sticky: true }); } catch (e) {}
      try {
        this.journalNote('people', 'usename_' + vid,
          `You gave ${trueFirst} a use-name: "${clean}". Their true name stays theirs — this one's from you.`);
      } catch (e) {}
      try { this.socialTick(vid); } catch (e) {}
      return { ok: true, vid, name: clean, replaced: replacing };
    },

    // distantShortName: a distant-roster person's first name. News and
    // drama must never print "null"/"undefined".
    distantShortName(p) {
      try {
        if (p && p.name) return String(p.name).split(' ')[0];
        return 'someone';
      } catch (e) { console.warn('[naming-rite] short name', e); return 'someone'; }
    },
  };

  Object.assign(Game, methods);
})();
