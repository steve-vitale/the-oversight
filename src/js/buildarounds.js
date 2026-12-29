// @ontology
// system: buildarounds
// description: Build-around ability engine (Steve 2026-10-14 ability coherency rework). The 10 path build-arounds — weak alone, run-defining with 2+ same-path abilities. Each tracks its own state and exposes hook functions called from combat/heal/move/forage paths. All hooks are hasAbility-guarded and try/catch-safe.
// provides:
//   - onStrikeHit (code: BA.onStrikeHit)
//   - onStrikeMiss (code: BA.onStrikeMiss)
//   - onBlocked (code: BA.onBlocked)
//   - onHeal (code: BA.onHeal)
//   - onMove (code: BA.onMove)
//   - onDamaged (code: BA.onDamaged)
//   - onForage (code: BA.onForage)
//   - onDayTick (code: BA.onDayTick)
//   - damageMult (code: BA.damageMult)
//   - dodgeBonus (code: BA.dodgeBonus)
//   - socialMult (code: BA.socialMult(game, who): the bearer's fans, a villager's crowd at Haven, BA.crowdOf)
//   - forageMult (code: BA.forageMult)
//   - unleash (code: BA.unleash)
//   - mark (code: BA.mark)
//   - HANDLERS (code: HANDLERS)
// rules:
//   - guarded_hooks: every hook checks the holder's ability first (hasAbility for the player, npcHasAbility for a villager); no-ability = no-op, no state touched (code: frenzyHit)
//   - on_the_bus: the payoffs are handlers on the trigger bus; the public on* functions only raise the event (code: HANDLERS)
//   - holder_parity: blood_frenzy, feast_engine, trophy_room, retribution, nowhere_man and battlefield_grace work for a villager holder by the same rule, with their own state; cartographers_eye and crowd_favorite stay player-shaped because their inputs are (code: HANDLERS, retributionKeep, nowhereDodge)
//   - fight_scoped: per-fight state lives on the fight object, discarded at fight end (code: fightState)
//   - never_silent: state changes that matter narrate via say() (code: frenzyHit)
//   - assembly_scaled: build-arounds are weak alone and grow with every same-path ability held, past the old step at 2, up to rules.assembly.max (Steve: "I love the broken builds component of roguelites."; the price grows with it in foodPower abilityKcalCost) (code: assemblyMult)
//   - cornucopia_gathers: real plant gathers advance a canonical person's streak before yield; walking keeps the chain, failed gathering, other work, combat and dawn break it (code: onForage / forageMult)
//   - interest_holder_parity: each living resident holder earns once per person/day from the same opening pantry, using their own build and the shared pantry cap (code: onDayTick)
(function (global) {
  'use strict';

  // Count held abilities on a path (for assembly gating).
  function baPathCount(game, path, who) {
    try {
      // An evolved ability counts as its root (evolvedFrom keeps the lineage).
      // ABILITY LANES (2026-10-14): known skill-lane abilities (a human
      // haymaker, ambush...) still count toward their path — one helper.
      const held = who && who !== game.villagerId ? game.npcOwnedIds(who)
        : (typeof game.ownedAbilityIds === 'function') ? game.ownedAbilityIds()
        : (game.state.scholar.abilities || []).map(a => (a && (a.evolvedFrom || a.id)) || a);
      const data = game.data.abilities || [];
      return held.filter(id => {
        const def = data.find(d => d.id === id);
        // GOD-PATH REDESIGN (2026-10-14): one source — def.path (+ alsoPath).
        return def && (def.path === path || def.alsoPath === path);
      }).length;
    } catch (e) { return 0; }
  }

  // assemblyMult(game, path, who): how strongly a payoff fires for this
  // holder, against the old "2+ same-path abilities" value (1.0). One path
  // ability gives base (the old "alone"); each more adds perAbility, so a
  // committed build keeps growing (godpaths.json rules.assembly; ROGUELIKE-
  // NOTES 3.2, after Balatro/Monster Train stacking). Pure read.
  function assemblyMult(game, path, who) {
    const cfg = ((game.data && game.data.godpaths && game.data.godpaths.rules) || {}).assembly || {};
    const n = Math.max(1, baPathCount(game, path, who));
    const base = cfg.base != null ? cfg.base : 0.5, per = cfg.perAbility != null ? cfg.perAbility : 0.25;
    return Math.min(cfg.max != null ? cfg.max : 2.5, base + per * (n - 1));
  }

  // Per-fight state, stored on the fight object.
  function fightState(game) {
    const f = game.tbfight;
    if (!f) return null;
    f.buildaround = f.buildaround || {};
    return f.buildaround;
  }

  // Per-day state, stored on scholar.
  function dayState(game) {
    const s = game.state.scholar;
    s.buildaround = s.buildaround || {};
    return s.buildaround;
  }

  function forageWho(game, who) { return !who || who === 'player' ? game.villagerId || 'player' : who; }
  function forageEntry(game, who) { return ((game.state.village || {}).cornucopia || {})[forageWho(game, who)]; }
  function forageHeld(game, who) {
    const id = forageWho(game, who);
    if (id === game.villagerId || id === 'player') return !!(game.hasAbility && game.hasAbility('cornucopia'));
    if (!game.npcHasAbility || !game.npcHasAbility(id, 'cornucopia')) return false;
    const person = game.vpOf(id);
    return (game.state.village.roster || []).includes(id) && !!person && !person.dead;
  }
  function forageCount(game, who) {
    const entry = forageEntry(game, who);
    // Preserve a legacy player's manually recorded streak until their next action.
    const old = forageWho(game, who) === game.villagerId ? ((game.state.scholar.buildaround || {}).cornucopia || 0) : 0;
    return Math.max(0, Math.min(10, entry ? entry.streak || 0 : old));
  }

  // ---- holders (trigger bus, phase 2) ---------------------------------
  // Every payoff below is expressed as a handler on the trigger bus
  // (engine/triggers.js) and is holder-aware: `who` is a bus listener
  // ({id, isPlayer, fighter}), a fighter, a fighter key or a person id;
  // omitted means the player. A villager who holds the ability gets the same
  // effect through the same code (npcHasAbility), with their own state.
  function bus() { return (global.Scattering || {}).triggers || null; }
  function holder(game, who) {
    if (who && typeof who === 'object' && Object.prototype.hasOwnProperty.call(who, 'isPlayer')) return who;
    const T = bus();
    if (T) return T.holderOf(game, who == null ? 'p' : who) || { id: null, isPlayer: false, fighter: null };
    // No bus loaded (old hand-ordered scripts): the player only, as before.
    return { id: game.villagerId || 'player', isPlayer: who == null || who === 'p' || who === 'player', fighter: game.tbFighter ? game.tbFighter('p') : null };
  }
  function has(game, L, id) {
    if (!L) return false;
    if (L.isPlayer) return !!(game.hasAbility && game.hasAbility(id));
    const T = bus();
    return !!(T && L.id && T.holds(game, L, id));
  }
  function pathCount(game, L, path) { return baPathCount(game, path, L && !L.isPlayer ? L.id : null); }
  // Per-fight state: the player's lives where it always did (saves keep
  // working); a villager's sits beside it under npc[vid].
  function fightStateOf(game, L, create) {
    const st = fightState(game);
    if (!st || !L) return null;
    if (L.isPlayer) return st;
    if (!L.id) return null;
    if (!st.npc) { if (!create) return null; st.npc = {}; }
    if (!st.npc[L.id]) { if (!create) return null; st.npc[L.id] = {}; }
    return st.npc[L.id];
  }
  function dayStateOf(game, L, create) {
    if (!L) return null;
    if (L.isPlayer) return dayState(game);
    const v = game.state.village;
    if (!v || !L.id) return null;
    if (!v.buildaroundNpc) { if (!create) return null; v.buildaroundNpc = {}; }
    if (!v.buildaroundNpc[L.id]) { if (!create) return null; v.buildaroundNpc[L.id] = {}; }
    return v.buildaroundNpc[L.id];
  }
  // How deep this holder's gift has grown (1 when nobody can say).
  function depthOf(game, L, id) {
    const n = !L ? 1 : L.isPlayer ? (game.abilityLevel ? game.abilityLevel(id) : 1) : (game.npcAbilityLevel ? game.npcAbilityLevel(L.id, id) : 1);
    return n || 1;
  }
  function whoName(L) { return (L.fighter && L.fighter.name) || 'Someone'; }
  // Raise an event on the bus; with no bus, run our own handler directly so
  // the payoff still happens.
  function raise(game, event, ctx) {
    const T = bus();
    if (T) return T.emit(game, event, ctx);
    ctx.actorFighter = game.tbFighter ? game.tbFighter('p') : null;
    ctx.actorId = game.villagerId || 'player'; ctx.actorIsPlayer = true;
    ctx.targetFighter = (ctx.target && typeof ctx.target === 'object') ? ctx.target : null;
    if (HANDLERS[event]) HANDLERS[event](game, ctx);
    return ctx;
  }
  function actorOf(ctx) { return ctx.actorId ? { id: ctx.actorId, isPlayer: !!ctx.actorIsPlayer, fighter: ctx.actorFighter } : null; }

  // What a fight taught someone to reach for: keeping people whole, or hitting.
  const GUARDS = ['nowhere_man', 'lifeline', 'last_rites', 'battlefield_grace', 'adrenaline_surge', 'prophecy'];
  var BA = {
    // ===== public hooks: thin emitters. Game code may call these or raise
    // the bus event itself; either way the handlers below do the work. =====
    onStrikeHit: function (game, target, who) { raise(game, 'onHit', { actor: who == null ? 'p' : who, target: target, strike: true, amount: 1 }); }, // wired-exempt: public emitter; tbDamage raises onHit on the bus itself
    onStrikeMiss: function (game, who) { raise(game, 'onMiss', { actor: who == null ? 'p' : who }); }, // wired-exempt: public emitter; the strike sites raise onMiss on the bus themselves
    onBlocked: function (game, amount, who) { raise(game, 'onBlocked', { actor: who == null ? 'p' : who, amount: amount }); },
    onHeal: function (game, targetId, amount, overheal, who) { raise(game, 'onHeal', { actor: who == null ? 'p' : who, target: targetId, healKey: targetId, amount: amount, overheal: overheal }); },
    onMove: function (game, tiles, who) { raise(game, 'onMove', { actor: who == null ? 'p' : who, tiles: tiles }); },
    onDamaged: function (game, who) { raise(game, 'onIncoming', { actor: who == null ? 'p' : who }); }, // wired-exempt: public emitter; tbDamage raises onIncoming on the bus itself
    onDayTick: function (game) { raise(game, 'onDayTick', {}); },

    // BLOOD FRENZY (brawler): 3rd consecutive hit = guaranteed crit.
    // Designed for 3-turn fights: one decisive moment, not a ramp.
    // ORDER (2026-10-14): the strike reads frenzyMult (onStrike) BEFORE the
    // hit advances the count (onHit). frenzyMult only reads; the hit
    // advances it and spends the crit. Multipliers per consecutive hit:
    // 1, 1, 2, 1, 1, 2…
    frenzyHit: function (game, L) {
      try {
        if (!has(game, L, 'blood_frenzy')) return;
        const st = fightStateOf(game, L, true);
        if (!st) return;
        // This hit was the crit, and it burned what its card says. A body with
        // nothing to burn struck plain, and the count waits.
        if ((st.frenzy || 0) >= 2) { if (!game.feedUse || game.feedUse(L.isPlayer ? 'p' : L.id, 'blood_frenzy')) { st.frenzy = 0; if (L.isPlayer && game.feedUse) game.say(`(−${game.abilityKcalCost('blood_frenzy')} kcal — food becomes blood frenzy.)`); } return; }
        st.frenzy = (st.frenzy || 0) + 1;
        if (st.frenzy === 2) {
          if (L.isPlayer) game.say(`BLOOD FRENZY: two in a row — THIS ONE HURTS. (guaranteed crit)`);
          else game.say(`${whoName(L)}'s BLOOD FRENZY: two in a row — the next one HURTS.`);
          try { game.audioEvent('buildaround', { path: 'brawler', id: 'blood_frenzy' }); } catch (e) { console.warn('[buildarounds] frenzy audio:', e && e.message); }
        }
      } catch (e) { console.warn('[buildarounds] frenzy hit:', e && e.message); }
    },
    frenzyMiss: function (game, L) {
      try {
        if (!has(game, L, 'blood_frenzy')) return;
        const st = fightStateOf(game, L, false);
        if (!st || !st.frenzy) return;
        st.frenzy = 0;
        if (L.isPlayer) game.say('Blood Frenzy breaks — the red comes down. (missed)');
      } catch (e) { console.warn('[buildarounds] frenzy miss:', e && e.message); }
    },
    frenzyMult: function (game, who) {
      try {
        const L = holder(game, who);
        if (!has(game, L, 'blood_frenzy')) return 1;
        const st = fightStateOf(game, L, false);
        // Two consecutive hits already landed: this strike is the crit.
        // Read-only — the hit (raised after) resets the count.
        return ((st && st.frenzy) || 0) >= 2 && (!game.canFeedUse || game.canFeedUse(L.isPlayer ? 'p' : L.id, 'blood_frenzy')) ? 2.0 : 1;
      } catch (e) { return 1; }
    },

    // RETRIBUTION (shieldbearer): one battery, the same rule for whoever holds
    // it (the lead, 2026-12-25; it was two gifts, the bearer's fed by armour
    // alone and a villager's by pain alone). It keeps all that armour held and
    // half of what got through, three quarters once it is deep, and letting it
    // go costs the one who lets go a quarter of it.
    retributionKeep: function (game, L, amount, pain) {
      if (!(amount > 0)) return;
      const st = dayStateOf(game, L, true);
      if (!st) return;
      st.retribution = (st.retribution || 0) + Math.round(amount);
      const deep = depthOf(game, L, 'retribution') >= 2 ? 2 : 1;
      if (pain && L.isPlayer && (st.retributionFelt || 0) < deep) {
        st.retributionFelt = deep;
        game.say(deep === 2 ? 'Most of the blow stays with you now. It is not hurting you. It is waiting.'
          : 'Not all of the blow goes through you. Some of it stays, and waits.');
      }
      if (st.retribution >= 20 && !st.retributionTold) {
        st.retributionTold = true;
        if (L.isPlayer) game.say(`RETRIBUTION: ${st.retribution} stored. Unleash it. (active ability)`);
        else if (game.tbfight) game.say(`${whoName(L)} has stopped flinching. Everything that hit them is still in there, looking for the way out.`);
        try { game.audioEvent('buildaround', { path: 'shieldbearer', id: 'retribution' }); } catch (e2) { console.warn('[buildarounds] retribution audio:', e2 && e2.message); }
      }
    },
    retributionStore: function (game, L, amount) {
      try { if (L && has(game, L, 'retribution')) BA.retributionKeep(game, L, amount, false); }
      catch (e) { console.warn('[buildarounds] retribution store:', e && e.message); }
    },
    // What got through: called where a blow takes health (game.js tbDamage,
    // and the away fight through godpath's fieldAct).
    retributionPain: function (game, L, amount) {
      try {
        if (!(amount > 0) || !L || !has(game, L, 'retribution')) return;
        BA.retributionKeep(game, L, amount * (depthOf(game, L, 'retribution') >= 2 ? 0.75 : 0.5), true);
      } catch (e) { console.warn('[buildarounds] retribution pain:', e && e.message); }
    },
    // retributionHeld(game, who): { stored, self } or null when there is too
    // little to let go of. self is the quarter that stays with them.
    retributionHeld: function (game, who) {
      const st = dayStateOf(game, holder(game, who), false);
      const stored = (st && st.retribution) || 0;
      return stored < 10 ? null : { stored: stored, self: Math.round(stored * 0.25) };
    },
    // A villager's sense: is there enough, and would their quarter drop them?
    retributionWise: function (game, vid, hp) {
      const h = BA.retributionHeld(game, { id: vid, isPlayer: false, fighter: null });
      return h && h.self < hp ? h : null;
    },
    retributionSpend: function (game, who) {
      const st = dayStateOf(game, holder(game, who), false);
      if (st) { st.retribution = 0; st.retributionTold = false; }
    },
    unleash: function (game) {
      try {
        const held = BA.retributionHeld(game);
        if (!held) {
          game.say('Retribution: nothing stored yet — block damage first, then serve it back.');
          return 0;
        }
        const stored = held.stored, selfHit = held.self;
        BA.retributionSpend(game);
        // The pain has to go somewhere. You keep 25% of what you give.
        try {
          const p = game.tbFighter('p');
          if (p && p.alive && selfHit > 0) {
            p.hp = Math.max(1, p.hp - selfHit);
            game.say(`RETRIBUTION: ${stored} erupts outward — and ${selfHit} stays with you. Pain has to go somewhere.`);
          } else {
            game.say(`RETRIBUTION: ${stored} erupts outward!`);
          }
        } catch (e2) {
          game.say(`RETRIBUTION: ${stored} erupts outward!`);
        }
        try { game.audioEvent('buildaround', { path: 'shieldbearer', id: 'retribution' }); } catch (e) { console.warn('[buildarounds] retribution audio:', e && e.message); }
        return stored;
      } catch (e) { console.warn('[buildarounds] unleash:', e && e.message); return 0; }
    },

    // TROPHY ROOM (hunter): mark a slain type, +50% vs marked; +75% once it is
    // deep, and deeper still there is room on the wall for two.
    trophyBonus: function (game, L) { return (depthOf(game, L, 'trophy_room') >= 2 ? 0.75 : 0.5) * assemblyMult(game, 'hunter', L && !L.isPlayer ? L.id : null); },
    trophyHang: function (game, L, st, id) {
      if (st.trophyMark === id) return;
      st.trophyMark2 = depthOf(game, L, 'trophy_room') >= 3 && st.trophyMark ? st.trophyMark : null;
      st.trophyMark = id;
    },
    // trophyPick(game): the kind the bearer's next mark goes to: the one they
    // have brought down most, and with room for two, the next after it. null
    // when both places are taken or nothing else has been killed.
    trophyPick: function (game) {
      const kills = game.state.villageSlain || {}, st = dayState(game), L = holder(game);
      const types = Object.keys(kills).filter(k => kills[k] > 0).sort((a, b) => kills[b] - kills[a]);
      if (depthOf(game, L, 'trophy_room') < 3) return types[0] || null;
      if (st.trophyMark && st.trophyMark2) return null;
      return types.find(k => k !== st.trophyMark) || null;
    },
    mark: function (game, monsterType) {
      try {
        const st = dayState(game), L = holder(game);
        BA.trophyHang(game, L, st, monsterType);
        const named = id => {
          try { return (game.monsterDisplayName && game.monsterDisplayName(id)) || id; }
          catch (e) { console.warn('[buildarounds] mark name:', e && e.message); return id; }
        };
        const percent = Math.round(100 * BA.trophyBonus(game, L));
        game.say(`Trophy Room: ${named(monsterType)} marked. +${percent}% damage against this type today.` +
          (st.trophyMark2 ? ` The wall has room for two now. ${named(st.trophyMark2)} stays up beside it.` : ''));
        try { game.audioEvent('buildaround', { path: 'hunter', id: 'trophy_room' }); } catch (e) { console.warn('[buildarounds] mark audio:', e && e.message); }
      } catch (e) { console.warn('[buildarounds] mark:', e && e.message); }
    },
    // A villager hunter marks what they just brought down (the player marks
    // by choice, through the trophy_room.mark action).
    trophyKill: function (game, L, target) {
      try {
        if (!L || L.isPlayer || !has(game, L, 'trophy_room')) return;
        const id = target && (target.monsterId || (target.mdef && target.mdef.id));
        if (!id) return;
        const st = dayStateOf(game, L, true);
        // The mark is the villager's use of Trophy Room (the player's is the
        // mark action): recorded when it is taken, never per hit.
        if (st) { BA.trophyHang(game, L, st, id); if (game.villagerAbilityEffect) game.villagerAbilityEffect(L.id, 'trophy_room', { mark: id }); }
      } catch (e) { console.warn('[buildarounds] trophy kill:', e && e.message); }
    },
    trophyMult: function (game, target, who) {
      try {
        const L = holder(game, who);
        if (!has(game, L, 'trophy_room')) return 1;
        const st = dayStateOf(game, L, false);
        const marks = [st && st.trophyMark, st && st.trophyMark2].filter(Boolean);
        if (!marks.length || !target) return 1;
        // Fighters carry monsterId (the mark is a monster id); the display
        // name is a village name/descriptor that never contains the id.
        const tId = target.monsterId || (target.mdef && target.mdef.id);
        const tType = (target.monsterType || target.name || '').toLowerCase();
        return marks.some(k => tId ? tId === k : tType.includes(k.toLowerCase())) ? 1 + BA.trophyBonus(game, L) : 1;
      } catch (e) { return 1; }
    },

    // BATTLEFIELD GRACE (caregiver): the same ally healed three times in one
    // fight (twice at level 2) acts at once, on their own terms, as someone
    // called on by The Crowd Moves does. Level 3: a round of courage with it.
    // One rule for the bearer and a villager; your own wounds are not an ally.
    graceHeal: function (game, L, t) {
      try {
        const f = game.tbfight;
        if (!L || !t || t === L.fighter || !f || f.over || !has(game, L, 'battlefield_grace')) return;
        if (!['player', 'villager', 'ally'].includes(t.kind)) return;
        const st = fightStateOf(game, L, true);
        if (!st) return;
        st.graceHeals = st.graceHeals || {};
        st.graceHeals[t.key] = (st.graceHeals[t.key] || 0) + 1;
        const lvl = L.isPlayer ? game.abilityLevel('battlefield_grace') : game.npcAbilityLevel(L.id, 'battlefield_grace');
        if (st.graceHeals[t.key] !== (lvl >= 2 ? 2 : 3) || !t.alive || t.fled) return;
        const you = t.kind === 'player';
        game.say(`${L.isPlayer ? 'You let' : whoName(L) + ' lets'} go of ${you ? 'you' : t.name}, and ${you ? 'you are' : 'they are'} already moving. (Battlefield Grace)`);
        if (!L.isPlayer) game.villagerAbilityEffect(L.id, 'battlefield_grace', { freed: t.key });
        try { game.audioEvent('buildaround', { path: 'caregiver', id: 'battlefield_grace' }); } catch (e) { console.warn('[buildarounds] grace audio:', e && e.message); }
        if (lvl >= 3) t.rallyBuff = Math.max(t.rallyBuff || 0, 1);
        // It learns when the turn it gave was used: a body that still could not
        // move, and did nothing with it, teaches nothing.
        if (you) { if (game.tbCommandPlayer(L.fighter, 'Battlefield Grace')) BA.learnedInFight(game, L, 'battlefield_grace'); return; }
        const board = () => f.fighters.map(x => [x.key, x.mx, x.my, x.hp, x.alive, x.fled].join()).join('|'), was = board();
        t._gpCommanded = true;
        try { game.tbVillagerTurn(t); } finally { delete t._gpCommanded; }
        if (board() !== was) BA.learnedInFight(game, L, 'battlefield_grace');
        if (game.tbfight === f && !f.over) game.tbEndCheck();
      } catch (e) { console.warn('[buildarounds] grace:', e && e.message); }
    },
    // FEAST ENGINE (survivalist): full HP → +25% damage. Simple, triggers.
    feastMult: function (game, who) {
      try {
        const L = holder(game, who);
        if (!has(game, L, 'feast_engine')) return 1;
        if (!L.isPlayer) {
          const f = L.fighter;
          return (f && f.alive && (f.hp || 0) >= (f.maxHp || 100)) ? 1.25 : 1;
        }
        const s = game.state.scholar;
        const p = game.inCombat() ? game.tbFighter('p') : null;
        const hp = (p && p.alive) ? (p.hp || 0) : (s.health || 0);
        const maxHp = (p && p.alive) ? (p.maxHp || 100) : game.maxHealth();
        if (hp >= maxHp) return 1.25;
        return 1;
      } catch (e) { return 1; }
    },

    // learnedInFight(game, L, id, away): a gift nobody presses learns once a
    // fight, when it changed how a blow went. away: the fight's own book, off
    // the board. The caller has checked that it did.
    learnedInFight: function (game, L, id, away) {
      try {
        const st = away || fightStateOf(game, L, true);
        if (!L || !st || !game.giftLesson || (st.taught && st.taught[id])) return;
        (st.taught = st.taught || {})[id] = true;
        game.giftLesson(L.isPlayer ? 'player' : L.id, id, 'fight', GUARDS.includes(id) ? 'guard' : 'strike');
      } catch (e) { console.warn('[buildarounds] learned:', e && e.message); }
    },
    // swung(game, L, id, mult): this swing is mult times what it would be
    // without the gift. If it lands (onHit) and landed harder for it, the
    // gift teaches; a miss teaches nothing.
    swung: function (game, L, id, mult) {
      const st = fightStateOf(game, L, mult > 1); if (!st) return;
      const sw = st.swings = st.swings || {};
      if (mult > 1) sw[id] = mult; else delete sw[id];
    },
    // slipped(game, L, id, guard, blow, away): the gift is why a blow missed.
    // A guard already up that would have taken the whole of it (Coin Guard,
    // Last Rites) means it saved nothing.
    slipped: function (game, L, id, guard, blow, away) {
      if (guard && guard.hits > 0 && (guard.cap || blow) >= blow) return;
      BA.learnedInFight(game, L, id, away);
    },
    // trophyLanded(game, L, mult, dealt, away): the mark taught its holder
    // something if the blow landed harder than it would have without it.
    trophyLanded: function (game, L, mult, dealt, away) {
      if (mult > 1 && dealt > Math.round(dealt / mult)) BA.learnedInFight(game, L, 'trophy_room', away);
    },

    // NOWHERE MAN (drifter): move unhit → dodge, 5% a tile and 7% once it is
    // deep. The bearer's streak feeds their roll in tbDamage; a villager's
    // feeds the dodge they already roll (godpath absorbVillagerHit).
    nowhereMove: function (game, L, tiles) {
      try {
        if (!L || !(tiles > 0) || !has(game, L, 'nowhere_man')) return;
        const st = fightStateOf(game, L, true);
        if (!st) return;
        st.nowhereStreak = (st.nowhereStreak || 0) + tiles;
        const deep = depthOf(game, L, 'nowhere_man');
        if (deep >= 2 && !st.nowhereTold && BA.nowhereDodge(game, L) >= 0.35) {
          st.nowhereTold = true;
          game.say(L.isPlayer ? (deep >= 3 ? 'There is less and less of you to hit. Things swing at where they are sure you were.' : 'Every step puts you a little further off than it should.')
            : `It is hard to keep your eyes on ${whoName(L)}. It must be harder to hit them.`);
        }
      } catch (e) { console.warn('[buildarounds] nowhere move:', e && e.message); }
    },
    nowhereHit: function (game, L) {
      try {
        if (!L || !has(game, L, 'nowhere_man')) return;
        const st = fightStateOf(game, L, false);
        if (st) st.nowhereStreak = 0;
      } catch (e) { console.warn('[buildarounds] nowhere hit:', e && e.message); }
    },
    dodgeBonus: function (game) {
      // GOD-PATH (2026-10-14): Prophecy (seer payoff) dodge while Foresight runs.
      let gp = 0;
      try { const GP = (global.Scattering || {}).Godpath; if (GP && GP.dodgeBonus) gp = GP.dodgeBonus(game) || 0; }
      catch (e) { console.warn('[buildarounds] godpath dodge', e); }
      return gp + BA.nowhereDodge(game);
    },
    nowhereDodge: function (game, who) {
      try {
        const L = holder(game, who);
        if (!has(game, L, 'nowhere_man')) return 0;
        const st = fightStateOf(game, L, false), deep = depthOf(game, L, 'nowhere_man');
        const streak = (st && st.nowhereStreak) || 0;
        const cap = Math.min(0.85, (deep >= 3 ? 0.60 : 0.40) * assemblyMult(game, 'drifter', L.isPlayer ? null : L.id));
        return Math.min(streak * (deep >= 2 ? 0.07 : 0.05), cap);
      } catch (e) { console.warn('[buildarounds] nowhere dodge:', e && e.message); return 0; }
    },

    // CARTOGRAPHER'S EYE (explorer): terrain knowledge → dodge. You know
    // where the ground is uneven, where the cover is. They don't.
    cartographerDodge: function (game) {
      try {
        if (!game.hasAbility || !game.hasAbility('cartographers_eye')) return 0;
        // Revealed tiles of the current region's map (tile.revealed, set by
        // game.reveal). There was never a game.revealedTileCount.
        let revealed = 0;
        const rows = (game.map && game.map.tiles) || [];
        for (const row of rows) for (const tile of (row || [])) if (tile && tile.revealed) revealed++;
        return Math.min(Math.floor(revealed / 10) * 0.01, 0.15);
      } catch (e) { return 0; }
    },

    // CROWD FAVORITE (socialite): fans → social multiplier. socialMult(game,
    // who): the bearer's audience is their fans; a villager's (Steve
    // 2026-12-28, question UI: "A villager's audience is the people who know
    // and watch them.") is the people at Haven who know them (crowdOf). One
    // formula for both.
    socialMult: function (game, who) {
      try {
        const npc = !!who && who !== game.villagerId;
        if (npc ? !(game.npcHasAbility && game.npcHasAbility(who, 'crowd_favorite')) : (!game.hasAbility || !game.hasAbility('crowd_favorite'))) return 1;
        let fans = 0;
        if (npc) fans = BA.crowdOf(game, who).length;
        else { try { fans = (game.state.scholar.fans || 0); } catch (e) { console.warn('[buildarounds] fans', e); } }
        const div = 10 / assemblyMult(game, 'socialite', npc ? who : undefined);
        return 1 + fans / div;
      } catch (e) { console.warn('[buildarounds] socialMult', e); return 1; }
    },
    // crowdOf(game, vid): who at Haven knows and watches this villager: the
    // people there (campPeopleIds('haven'), the bearer when home) with a warm
    // tie to them (pairAffinity above 0: a shared group or a bond).
    crowdOf: function (game, vid) {
      try {
        const here = game.campPeopleIds ? game.campPeopleIds('haven') : [];
        return here.filter(id => id && id !== vid && game.pairAffinity && game.pairAffinity(vid, id) > 0);
      } catch (e) { console.warn('[buildarounds] crowdOf', e); return []; }
    },

    // HOARDER'S INTEREST (miser): pantry generates interest.
    dayTick: function (game) {
        // Rest breaks a gathering chain for every person, not just the bearer.
        BA.onForage(game, false);
        for (const id of Object.keys((game.state.village || {}).cornucopia || {})) BA.onForage(game, false, id);
      // Trophy Room mark resets daily — under its own guard, not only for
      // Hoarder's Interest holders.
      try {
        const bs = game.state.scholar.buildaround;
        if (bs && game.hasAbility && game.hasAbility('trophy_room')) bs.trophyMark = bs.trophyMark2 = null;
        const npc = (game.state.village || {}).buildaroundNpc;
        if (npc) for (const id of Object.keys(npc)) if (npc[id]) npc[id].trophyMark = npc[id].trophyMark2 = null;
      } catch (e) { console.warn('[buildarounds] trophy reset:', e && e.message); }
      try {
          const v = game.state.village, me = game.villagerId;
          if (!v) return;
          const holders = new Set();
          if (game.hasAbility && game.hasAbility('hoarders_interest')) holders.add(me || 'player');
          for (const id of (v.roster || [])) {
            if (id === me || !game.npcHasAbility || !game.npcHasAbility(id, 'hoarders_interest')) continue;
            const person = game.vpOf(id);
            if (person && !person.dead) holders.add(id);
          }
          if (!holders.size) return;
          const day = game.state.scholar.day;
          // Canonical-person receipts persist through save/load and succession.
          // Shared opening stock avoids interest-on-interest within one dawn.
          let ledger = v.hoarderInterest;
          if (!ledger || ledger.day !== day) ledger = v.hoarderInterest = { day, opening: game.pantryKcal(), paid: {} };
          if (ledger.opening < 1000) return;
          for (const who of Array.from(holders).sort()) {
            if (Object.prototype.hasOwnProperty.call(ledger.paid, who)) continue;
            const rate = Math.min(0.1, 0.05 * assemblyMult(game, 'miser', who === 'player' ? null : who));
            const requested = Math.round(ledger.opening * rate);
            const room = game.pantryCapKcal ? Math.max(0, Math.floor(game.pantryCapKcal() - game.pantryKcal())) : Infinity;
            const interest = Math.min(requested, room);
            ledger.paid[who] = { rate, requested, kcal: interest };
            if (interest <= 0) {
              if (who === me || who === 'player') game.say(`HOARDER'S INTEREST: the bins are full — nowhere to put the interest.`);
              continue;
            }
            game.stockPantry(interest, "Hoarder's interest");
            if (who === me || who === 'player') game.say(`HOARDER'S INTEREST: your stores earned ${interest} kcal overnight. Patience pays.`);
            else game.say(`${game.displayName(who)} watches the bins. The stores have grown by ${interest} kcal overnight.`);
          }
        } catch (e) { console.warn('[buildarounds] interest:', e && e.message); }
    },

    // CORNUCOPIA (forager): forage streaks → yield.
    onForage: function (game, success, who) {
      try {
        const id = forageWho(game, who), old = forageCount(game, who);
        const gathered = success && forageHeld(game, who);
        if (!gathered && !old) return;
        const v = game.state.village;
        v.cornucopia = v.cornucopia || {};
        const st = v.cornucopia[id] || (v.cornucopia[id] = { streak: old, sequence: 0 });
        st.streak = gathered ? Math.min(old + 1, 10) : 0;
        if (gathered) st.sequence++;
        if (gathered && st.streak >= 3 && st.streak !== old && id === game.villagerId) {
          game.say(`CORNUCOPIA: ${st.streak} in a row — +${st.streak * 15}% yield. The land rewards devotion.`);
          game.audioEvent('buildaround', { path: 'forager', id: 'cornucopia' });
        }
      } catch (e) { console.warn('[buildarounds] forage streak:', e && e.message); }
    },
    forageMult: function (game, who) {
      try {
        return forageHeld(game, who) ? 1 + forageCount(game, who) * 0.15 : 1;
      } catch (e) { console.warn('[buildarounds] forage multiplier:', e && e.message); return 1; }
    },

    // GEAR REWRITES (2026-10-14): item hooks are checked at their ability's
    // execution point (spear pin in the dead_aim crit path, knife blind in
    // pocket_sand, machete bleed in shove).

    // Combined strike multiplier for one holder (the onStrike handler
    // multiplies the swing by this).
    damageMult: function (game, target, who) {
      try {
        const L = holder(game, who);
        let m = 1;
        m *= BA.frenzyMult(game, L);
        m *= BA.trophyMult(game, target, L);
        m *= BA.feastMult(game, L);
        // GOD-PATH subclass payoffs (misdirection) live in godpath.js. A
        // villager's are applied by godpath's villagerStrikeMult at the
        // strike site, so only the player's are folded in here.
        if (L.isPlayer) {
          try { const GP = (global.Scattering || {}).Godpath; if (GP && GP.damageMult) m *= GP.damageMult(game, target); }
          catch (e) { console.warn('[buildarounds] godpath damageMult', e); }
        }
        return m;
      } catch (e) { return 1; }
    },
  };

  // ===== THE TEN PAYOFFS ON THE BUS =====================================
  // event -> handler(game, ctx). ctx.actor* is whoever did the thing; every
  // handler resolves the holder from it, so the player and a villager run
  // the same line. (cartographers_eye, crowd_favorite and cornucopia are
  // read at their own sites as queries: dodge roll, social damage, yield.)
  const HANDLERS = {
    // blood_frenzy x2, trophy_room, feast_engine (+ godpath misdirection).
    onStrike: function (game, ctx) {
      const L = actorOf(ctx);
      if (!L || typeof ctx.mult !== 'number') return;
      ctx.mult *= BA.damageMult(game, ctx.targetFighter, L);
      const tm = BA.trophyMult(game, ctx.targetFighter, L), st = fightStateOf(game, L, tm > 1);
      if (st) st.trophySwing = tm > 1 ? tm : 0; // read when the blow lands
    },
    // blood_frenzy: a strike that landed advances the count.
    onHit: function (game, ctx) {
      const L = actorOf(ctx);
      if (!L || !ctx.strike) return;
      BA.frenzyHit(game, L);
      const st = fightStateOf(game, L, false);
      if (st && st.swings) { const sw = st.swings, dealt = ctx.amount || 0; delete st.swings; for (const id of Object.keys(sw)) if (dealt > Math.round(dealt / sw[id])) BA.learnedInFight(game, L, id); }
      if (st && st.trophySwing) { BA.trophyLanded(game, L, st.trophySwing, ctx.amount || 0); st.trophySwing = 0; }
    },
    // blood_frenzy: a whiff breaks it.
    onMiss: function (game, ctx) {
      const L = actorOf(ctx); if (!L) return;
      BA.frenzyMiss(game, L);
      const st = fightStateOf(game, L, false); if (st) { st.trophySwing = 0; delete st.swings; }
    },
    // trophy_room: a villager hunter marks their kill.
    onKill: function (game, ctx) { const L = actorOf(ctx); if (L) BA.trophyKill(game, L, ctx.targetFighter); },
    // retribution: armor that held charges the battery (pain is retributionPain).
    onBlocked: function (game, ctx) { const L = actorOf(ctx); if (L) BA.retributionStore(game, L, ctx.amount || 0); },
    // nowhere_man: getting hit resets the streak.
    onIncoming: function (game, ctx) { const L = actorOf(ctx); if (L) BA.nowhereHit(game, L); },
    // nowhere_man: tiles moved unhit.
    onMove: function (game, ctx) { const L = actorOf(ctx); if (L) BA.nowhereMove(game, L, ctx.tiles || 0); },
    // battlefield_grace: heals per target per fight.
    onHeal: function (game, ctx) { const L = actorOf(ctx); if (L) BA.graceHeal(game, L, ctx.targetFighter); },
    // hoarders_interest, cornucopia rest-break, trophy mark reset.
    onDayTick: function (game) { BA.dayTick(game); },
  };
  (function subscribe() {
    const T = bus();
    if (!T) return;
    for (const ev of Object.keys(HANDLERS)) T.on(ev, HANDLERS[ev]);
  })();

  // Export
  global.Scattering = global.Scattering || {};
  BA.assemblyMult = assemblyMult;
  BA.pathCount = baPathCount;
  global.Scattering.buildarounds = BA;

  // NPC actions may return through many needs/redirect branches. Only an
  // actual gather advances sequence; walking keeps focus, other work breaks it.
  const Game = global.Scattering.Game;
  if (Game) {
    for (const name of ['npcTakeAction', 'resolveOneAssignment']) {
      const act = Game[name];
      if (typeof act !== 'function') continue;
      Game[name] = function (who, ...args) {
        const serial = (forageEntry(this, who) || {}).sequence || 0;
        const before = ((this.state.village || {}).positions || {})[who];
        const x = before && before.mx, y = before && before.my;
        try { return act.call(this, who, ...args); }
        finally {
          const after = ((this.state.village || {}).positions || {})[who];
          const walked = name === 'npcTakeAction' && before && after && (after.mx !== x || after.my !== y);
          if (!walked && ((forageEntry(this, who) || {}).sequence || 0) === serial) BA.onForage(this, false, who);
        }
      };
    }
    const startCombat = Game.startCombat;
    Game.startCombat = function (...args) { BA.onForage(this, false); return startCombat.apply(this, args); };
    const tbBeginTurn = Game.tbBeginTurn;
    Game.tbBeginTurn = function (...args) {
      if (this.tbfight && !this.tbfight.over) {
        BA.onForage(this, false);
        for (const fighter of this.tbfight.fighters || []) if (fighter.villagerId) BA.onForage(this, false, fighter.villagerId);
      }
      return tbBeginTurn.apply(this, args);
    };
    const playerDeath = Game.playerDeath;
    Game.playerDeath = function (...args) {
      const prior = this.villagerId, legacy = (this.state.scholar.buildaround || {}).cornucopia;
      BA.onForage(this, false);
      try { return playerDeath.apply(this, args); }
      finally {
        // Old unscoped player counters must not become a successor's history.
        if (legacy && this.villagerId !== prior && this.state.scholar.buildaround) this.state.scholar.buildaround.cornucopia = 0;
      }
    };
  }

})(typeof globalThis !== 'undefined' ? globalThis : this);
