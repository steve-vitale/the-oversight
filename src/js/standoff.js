// @ontology
// system: standoff
// description: A monster on the place you are at is a live danger, played
//   before any fight (Steve 2026-12-14: "Choosing the non fight option on a
//   node with monster present should risk stating the fight right away. So
//   does leaving if you don't have the right skills etc."). Reads the world
//   monster's real stance as a mood, offers its authored counters outside the
//   fight (shout for the noise-fearing, food for the thief, a first strike on
//   the unaware), and rolls the risk of any other action or of walking away
//   from the player's own senses, quiet, speed and company.
// provides:
//   - standoffRead() -> null | {mid, name, mood, line, hint, options:[{id,label,small,risky}], leave:{chance, word}}
//   - standoffProvokeChance(label) -> 0..1: chance a non-fight action starts the fight at once
//   - standoffTryAct(label) -> {provoked}: roll before a place action; provoked starts the fight
//   - standoffLeaveChance() -> 0..1: chance to get away when walking on or heading home
//   - standoffTryLeave() -> {ok, caught}: roll before a leg; caught starts the fight (journeyLeg calls it)
//   - standoffChoose(id) -> {ok, fight, gone}: strike | fight | shout | offer | watch
// rules:
//   - real_stance: mood comes from the world monster's own stance machine (stanceFor / monsterTurn): grazing or unwarned territorial = unaware, ambush = lurking, curious/cautious/warned = watching, hungry = coming, fearful = fearful
//   - played_not_rng: shout and offer are deterministic against the monster's authored fear/counter (they work or they turn it on you); only provoking and slipping away roll
//   - own_skills: leaving reads the same senses as the slip-away roll (monster.detect_chance, night_eyes, monster.night_detect, combat.ambush_avoid), quiet (travel.encounter_chance, stealth.move_silent), speed against the monster's, its follows/relentless, company for fear:numbers, and having watched it
//   - first_strike: the unaware can be struck first: startCombat(mid, {unaware:true}) opens with you and the monster hesitating one turn (the deer's "unaware while grazing" weakness, now real)
//   - knowledge_only: a counter's hint shows only once monsterCounterKnown; odds show as words, never numbers
// consumes:
//   - Game.playerMonster, stanceFor, monsterDisplayName, monsterNoun, startCombat, removeWorldMonster, checkMonsterCounter, monsterCounterKnown, modTarget, hasAbility, isNight, playerSpeed, travelingWith, isSafeTile, inCombat
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S || !S.Game) return;
  const G = S.Game;
  const warn = (where, e) => console.warn('[standoff] ' + where, e);
  const cfg = () => (G.data && G.data.standoff) || null;
  const clamp = (x) => { const c = cfg() || {}; return Math.max(c.min ?? 0.03, Math.min(c.max ?? 0.97, x)); };

  function live() {
    try {
      if (G.over || (G.inCombat && G.inCombat()) || G.pendingEncounter) return null;
      const m = G.playerMonster && G.playerMonster();
      if (!m || m.lingering) return null;
      if (G.isSafeTile && G.isSafeTile(G.map.px, G.map.py)) return null;
      const mdef = (G.data.monsters || []).find(d => d.id === m.id);
      return mdef ? { m, mdef } : null;
    } catch (e) { warn('live', e); return null; }
  }

  function moodOf(m, mdef) {
    const st = m.stance || G.stanceFor(mdef);
    if (st === 'fearful') return 'fearful';
    if (st === 'grazing') return 'unaware';
    if (st === 'territorial') return m.warned ? 'watching' : 'unaware';
    if (st === 'ambush') return 'lurking';
    if (st === 'hungry') return 'coming';
    return 'watching';
  }

  function nightFor(mdef) {
    return !!(G.isNight && G.isNight() && /nocturnal|both/.test(mdef.activity || ''));
  }
  // Your own senses: the same reads as the slip-away roll in checkEncounter.
  function senses() {
    let v = 0;
    try {
      v += G.modTarget('monster.detect_chance', 0);
      if (G.isNight && G.isNight()) {
        if (G.hasAbility('night_eyes')) v += 0.3;
        v += G.modTarget('monster.night_detect', 0);
      }
      v += G.modTarget('combat.ambush_avoid', 0);
    } catch (e) { warn('senses', e); }
    return Math.max(0, v);
  }
  // How quiet you are: Soft Step lowers travel.encounter_chance below 1;
  // the Stalk passive adds stealth.move_silent.
  function quiet() {
    let q = 0;
    try {
      q += Math.max(0, 1 - G.modTarget('travel.encounter_chance', 1));
      q += G.modTarget('stealth.move_silent', 0, {});
    } catch (e) { warn('quiet', e); }
    return Math.max(0, Math.min(0.9, q));
  }
  function company() {
    try { return (G.travelingWith ? G.travelingWith() : []).length; } catch (e) { return 0; }
  }

  Object.assign(G, {
    standoffProvokeChance(label) {
      const L = live(); const c = cfg();
      if (!L || !c) return 0;
      const mood = moodOf(L.m, L.mdef);
      const base = (c.moods[mood] || {}).provoke ?? 0.3;
      if (!base) return 0;
      const noise = (c.noise[label] ?? c.noise._default ?? 1);
      let p = base * noise * (1 - quiet() * (c.skills.quietToProvoke ?? 1));
      if (nightFor(L.mdef)) p *= (c.skills.nightNocturnal || 1);
      if (L.mdef.fear === 'numbers' && company() >= 2) p *= 0.5;
      return clamp(p);
    },

    standoffTryAct(label) {
      const L = live();
      const p = this.standoffProvokeChance(label);
      if (!L || p <= 0 || Math.random() >= p) return { provoked: false };
      const noun = this.monsterNoun ? this.monsterNoun(L.m.id) : 'it';
      this.say(`You get no further. The ${noun} has had enough of you here — it comes, now.`);
      this.startCombat(L.m.id);
      return { provoked: true };
    },

    standoffLeaveChance() {
      const L = live(); const c = cfg();
      if (!L || !c) return 1;
      const k = c.skills;
      const mood = moodOf(L.m, L.mdef);
      let p = (c.moods[mood] || {}).leave ?? 0.6;
      if (mood === 'fearful') return 1;
      p += senses() * (k.sensesToLeave ?? 0.5);
      p += quiet() * (k.quietToLeave ?? 0.8);
      const ms = L.mdef.speed || 3;
      p += (this.playerSpeed() - ms) * (k.speedStep ?? 0.06);
      if (L.mdef.follows === false && mood !== 'coming') p += (k.stays ?? 0.15);
      if (L.mdef.relentless) p += (k.relentless ?? -0.2);
      if (L.mdef.fear === 'numbers' && company() >= 2) p += (k.numbers ?? 0.15);
      if (L.m.watched) p += (k.watched ?? 0.1);
      if (nightFor(L.mdef)) p /= (k.nightNocturnal || 1);
      return clamp(p);
    },

    standoffTryLeave() {
      const L = live();
      if (!L) return { ok: true };
      const p = this.standoffLeaveChance();
      if (Math.random() < p) {
        this.say(moodOf(L.m, L.mdef) === 'unaware' ? 'You ease away. It never looks up.' : 'You back off, slow and steady, and keep going. It lets you.');
        return { ok: true };
      }
      const noun = this.monsterNoun ? this.monsterNoun(L.m.id) : 'it';
      this.say(`You turn to go — and the ${noun} is already there, cutting you off.`);
      this.startCombat(L.m.id);
      return { ok: false, caught: true };
    },

    standoffRead() {
      const L = live(); const c = cfg();
      if (!L || !c) return null;
      const { m, mdef } = L;
      const mood = moodOf(m, mdef);
      const name = String((this.monsterDisplayName && this.monsterDisplayName(m.id)) || 'something').replace(/\.+$/, '');
      const known = !!(this.monsterCounterKnown && this.monsterCounterKnown(m.id));
      const hint = known && mdef.counter ? (mdef.counter.trick || mdef.counter.hint || '') : '';
      const options = [];
      if (mood === 'unaware') options.push({ id: 'strike', label: 'Strike first', small: 'Before it knows you are here', risky: false });
      if (mood !== 'fearful') options.push({ id: 'fight', label: 'Fight', small: '', risky: true });
      if (mood !== 'fearful') options.push({ id: 'shout', label: 'Make yourself loud', small: 'Some things hate noise', risky: true });
      const inv = this.state.scholar.inventory || [];
      if (mood !== 'fearful' && inv.some(i => i && (i.units || 0) > 0 && (i.kcalEach || 0) > 0)) options.push({ id: 'offer', label: 'Throw it food', small: 'Some things can be bought off', risky: true });
      if (!m.watched && mood !== 'coming' && mood !== 'fearful') options.push({ id: 'watch', label: 'Watch it', small: 'Learn how it moves', risky: true });
      const chance = this.standoffLeaveChance();
      const word = ((c.words || []).find(w => chance >= w.at) || {}).word || '';
      return { mid: m.id, name, mood, line: (c.moods[mood] || {}).line || '', hint, options, leave: { chance, word } };
    },

    standoffChoose(id) {
      const L = live();
      if (!L) return { ok: false };
      const { m, mdef } = L;
      const noun = this.monsterNoun ? this.monsterNoun(m.id) : 'it';
      const mood = moodOf(m, mdef);
      if (id === 'strike') {
        if (mood !== 'unaware') { this.say('Too late for that. It knows you are here.'); this.startCombat(m.id); return { ok: true, fight: true }; }
        this.say(`You close the distance while it isn't looking.`);
        this.startCombat(m.id, { unaware: true });
        return { ok: true, fight: true };
      }
      if (id === 'fight') { this.startCombat(m.id); return { ok: true, fight: true }; }
      if (id === 'shout') {
        const fears = mdef.fear === 'loud noise' || (mdef.counter && mdef.counter.kind === 'shout');
        this.say('You cup your hands and BELLOW — raw noise, no words, all lungs.');
        try { this.audioEvent && this.audioEvent('shout'); } catch (e) { warn('shout audio', e); }
        if (fears) {
          try { this.checkMonsterCounter(m.id, { type: 'shout', via: 'trick' }); } catch (e) { warn('shout counter', e); }
          driveOff(m, `The ${noun} flinches from the noise and bolts.`);
          return { ok: true, gone: true };
        }
        this.say(`The ${noun} turns toward the noise. Toward you.`);
        this.startCombat(m.id);
        return { ok: true, fight: true };
      }
      if (id === 'offer') {
        const inv = this.state.scholar.inventory || [];
        const fi = inv.findIndex(i => i && (i.units || 0) > 0 && (i.kcalEach || 0) > 0);
        if (fi < 0) { this.say('No food to throw.'); return { ok: false }; }
        const food = inv[fi];
        const fname = food.name || 'food';
        food.units -= 1;
        if (food.units <= 0) inv.splice(fi, 1);
        const bought = mdef.counter && mdef.counter.kind === 'offer_food';
        if (bought) {
          try { this.checkMonsterCounter(m.id, { type: 'offer_food', via: 'trick' }); } catch (e) { warn('offer counter', e); }
          driveOff(m, `You toss ${fname}. It snatches it mid-air, stuffs its cheeks and is gone.`);
          return { ok: true, gone: true };
        }
        this.say(`You toss ${fname}. The ${noun} doesn't even look at it.`);
        this.startCombat(m.id);
        return { ok: true, fight: true };
      }
      if (id === 'watch') {
        const r = this.standoffTryAct('watch');
        if (r.provoked) return { ok: true, fight: true };
        m.watched = true;
        const cue = (mdef.cues && (mdef.cues.curious || mdef.cues.warn)) || '';
        const hint = mdef.counter && mdef.counter.hint;
        this.say(`You keep still and watch it. ${cue ? cue + ' ' : ''}${hint || 'You learn the rhythm of it.'}`.trim());
        try { if (this.tickAction) this.tickAction(4); } catch (e) { warn('watch time', e); }
        return { ok: true };
      }
      return { ok: false };
    },
  });

  // A driven-off monster runs to a neighbouring place, the same way a
  // frightened one does in monsterTurn (state.fledMonsters), never vanishing.
  function driveOff(m, line) {
    try {
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => G.tileAt(G.map.px + dx, G.map.py + dy));
      const [dx, dy] = dirs.length ? dirs[Math.floor(Math.random() * dirs.length)] : [0, 0];
      if (dx || dy) {
        const key = (G.map.px + dx) + ',' + (G.map.py + dy);
        G.state.fledMonsters = G.state.fledMonsters || {};
        G.state.fledMonsters[key] = { id: m.id, mx: dx > 0 ? 0 : dx < 0 ? 8 : (m.mx ?? 4), my: dy > 0 ? 0 : dy < 0 ? 8 : (m.my ?? 4), stance: 'fearful', fearTurns: 0, hp: m.hp, maxHp: m.maxHp };
      }
      G.removeWorldMonster(m);
      G.say(line);
    } catch (e) { warn('drive off', e); }
  }
})();
