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
//   - nameTaken(name, exceptVid) -> vid|'' : who living at Haven, the party and
//     those away included, already goes by that first name or use-name
//   - bestowUseName(vid, name)
//   - distantShortName(p)
//   - sanitizeGivenName(name)
// rules:
//   - player_initiated: beats narrate the ASK; a name is only ever set by an
//     explicit player action (bestowUseName), never automatically.
//   - identity_adds_never_replaces: calledName is preferred, the true name
//     is kept on the record and stays reachable.
//   - one_name_one_person: a newcomer is never given a first name somebody at
//     Haven goes by (game.js genNameForOrigin takes the next free one on the
//     same list), and you cannot call two people the same thing. When a whole
//     list is taken the name stands, and the screens tell them apart
//     (havenLife.js distinctNames). Nobody already named is renamed.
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

    // nameTaken: who at Haven already answers to it. The dead keep nothing
    // back: a name can be given again once they are gone.
    nameTaken(name, exceptVid) {
      const v = (this.state || {}).village;
      // the screens show one word of a use-name, so one word is what must differ
      const low = n => String(n || '').trim().split(' ')[0].toLowerCase(), want = low(name);
      if (!v || !want) return '';
      for (const vid of (v.roster || [])) {
        if (vid === exceptVid) continue;
        // Read only: getPerson makes up somebody not met yet, and asking after a
        // name must not bring anyone into the world.
        const d = this.data || {}, is = x => x.id === vid;
        const p = (d.villagers || []).find(is) || (d.background_survivors || []).find(is);
        if (p && !p.dead && (low(p.name) === want || low(p.calledName) === want)) return vid;
      }
      return '';
    },

    // sanitizeGivenName: what the player typed, cleaned. Null when there's
    // nothing to bestow — the caller narrates the refusal honestly.
    sanitizeGivenName(name) {
      let s = String(name == null ? '' : name).replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim();
      if (!s) return null;
      if (s.length > 24) s = s.slice(0, 24).trim();
      return s || null;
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
      // TWO LARKS (seed 84303): one party of five had two of each, and one
      // seemed to go on fighting after the other died.
      const other = this.nameTaken(clean, vid);
      if (other) {
        const known = this.state.systemArrived || (this.nameKnown && this.nameKnown(other));
        const theirs = other === this.villagerId ? 'That one is yours.' : known ? `There is a ${clean} here already.` : 'They shake their head: somebody here has that one already.';
        this.say(`"${clean}," you start, and stop. ${theirs} Two of one name at one fire is no use to anybody. Another, or none.`);
        return { ok: false, taken: other };
      }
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
