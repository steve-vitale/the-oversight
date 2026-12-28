// @ontology
// system: triggers
// description: The trigger bus (build engine phase 2). One place where build pieces react to what just happened. Game code emits events from the real combat/food/day sites; data entries (abilities, synergies, evolutions, weapons, and anything another module registers as a source) declare triggers [{on, if, do}] that the bus evaluates for every holder in scope — the player AND villagers, through the same code. Code modules (buildarounds) subscribe with on().
// provides:
//   - emit(game, event, ctx)            (code: T.emit)
//   - on(event, handler)                (code: T.on)
//   - registerSource(name, fn)          (code: T.registerSource)
//   - holderOf(game, x)                 (code: T.holderOf)
//   - holds(game, holderId, abilityId)  (code: T.holds)
//   - entriesFor(game, listener, event) (code: T.entriesFor)
// rules:
//   - holder_parity: a trigger fires for whoever holds the piece — the player through hasAbility/activeSynergies, a villager through npcHasAbility/npcSynergies. No player-only gate lives in the bus. (code: entriesFor)
//   - role_scoped: a trigger fires for the listener that DID the thing (role self) unless it asks for role target / ally / any; onAllyHit defaults to ally. (code: roleOk)
//   - bounded_chains: a trigger's effects may raise further events (that is the point) but never deeper than MAX_DEPTH. (code: emit)
//   - gear_parity: an item's own `triggers` fire for whoever wears it (player: s.equipped; villager: person.equipped) or carries it as a plain tool (player inventory, villager items); the player's equipped weapon stays the weapon source's (code: registerSource gear)
//   - counted_errors: a failing handler or op is reported and counted, never swallowed. (code: fail)
//   - no_saved_state: gate counters live in a WeakMap keyed by the fight (or on an unpersisted Game prop for day gates); nothing new enters a save. (code: gateState)
// consumes:
//   - tbFighter, tbDamage, applyStatus, cureStatus, hasStatus, addHealth, say, hasAbility, npcHasAbility, ownedAbilityIds, npcOwnedIds, equippedWeapon, tbCanOccupy, fighterTiles
/* THE TRIGGER BUS — src/js/engine/triggers.js
 *
 * Audit finding (plan phase 2): build pieces almost all output "add/multiply
 * a number" or "a once-per-fight button"; nothing reacted to what another
 * piece just did, apart from ten hand-wired hooks in buildarounds.js, eight
 * of them player-only.
 *
 * Data shape (any entry in abilities.json / synergies.json / evolutions.json
 * / a weapon def / a registered source):
 *
 *   "triggers": [
 *     { "on": "onHit",
 *       "if": { "chance": 0.25, "targetLacks": "burn" },
 *       "do": [ { "op": "status", "id": "burn", "to": "target" } ],
 *       "say": "{name}: the blow leaves fire behind." }
 *   ]
 *
 * Events and the context each carries are listed in EVENTS below.
 */
(function (global) {
  'use strict';
  const S = global.Scattering = global.Scattering || {};

  // event -> who the actor is / what ctx carries. The first twelve are the
  // public contract; the last four are plumbing the build-arounds needed.
  const EVENTS = {
    onStrike: 'actor swings a basic strike at target, before damage. ctx.mult is writable (multiply it).',
    onHit: 'actor\'s damage landed on target (strike, ability or status tick). ctx.amount, ctx.strike, ctx.crit, ctx.label.',
    onCrit: 'actor\'s strike was a critical and landed. ctx.amount.',
    onKill: 'actor\'s damage dropped target. ctx.amount.',
    onStatusApplied: 'ctx.statusId landed on target; actor is whoever applied it (may be null).',
    onStatusExpired: 'ctx.statusId ran out on target (actor = target).',
    onDodge: 'actor slipped an attack from target (the attacker).',
    onBlocked: 'actor\'s armor absorbed ctx.amount of a blow from target (the attacker).',
    onAllyHit: 'target (a friend of the listener) was hit by actor for ctx.amount.',
    onEat: 'actor ate. ctx.kcal when known.',
    onFeast: 'the village feasted; fires for every living resident. ctx.quality when known.',
    onDayTick: 'dawn; fires for every living resident.',
    onMiss: 'actor\'s strike dealt nothing.',
    onIncoming: 'a blow is about to land on actor, before absorbs (target = attacker).',
    onHeal: 'actor healed target for ctx.amount (ctx.overheal).',
    onMove: 'actor moved ctx.tiles in a fight.',
  };
  const MAX_DEPTH = 3;

  const handlers = {};      // event -> [fn(game, ctx)]
  const sources = [];       // [{name, fn(game, listener) -> [{id, name, kind, triggers}]}]
  const stats = { emitted: {}, fired: {}, errors: 0 };
  let depth = 0;
  const fightGates = new WeakMap(); // fight -> {key: {n, round, used}}

  function fail(where, e) {
    stats.errors++;
    try { console.warn('[triggers] ' + where + ':', e && e.message ? e.message : e); } catch (e2) { /* console unavailable: the count above is the report */ stats.errors++; }
  }

  function on(event, fn) {
    if (!EVENTS[event]) throw new Error('triggers.on: unknown event ' + event);
    (handlers[event] = handlers[event] || []).push(fn);
    return fn;
  }
  function registerSource(name, fn) {
    const at = sources.findIndex(s => s.name === name);
    if (at >= 0) sources[at] = { name, fn }; else sources.push({ name, fn });
  }

  // ---- holders -----------------------------------------------------------
  // A listener is {id, isPlayer, fighter}. id is the canonical person id (the
  // player's villagerId, or 'player' before one exists); monsters have none.
  function playerId(game) { return game.villagerId || 'player'; }
  function holderOf(game, x) {
    try {
      if (x == null) return null;
      const f = game.tbfight && !game.tbfight.over ? game.tbfight : null;
      if (typeof x === 'object') {
        if (x.kind === 'player') return { id: playerId(game), isPlayer: true, fighter: x };
        if (x.kind === 'villager' && x.villagerId) return { id: x.villagerId, isPlayer: false, fighter: x };
        if (x.kind) return { id: null, isPlayer: false, fighter: x };
        return null;
      }
      if (x === 'p' || x === 'player' || x === 'scholar' || x === game.villagerId) {
        return { id: playerId(game), isPlayer: true, fighter: f ? game.tbFighter('p') : null };
      }
      if (f) {
        const byKey = f.fighters.find(o => o.key === x);
        if (byKey) return holderOf(game, byKey);
        const byVid = f.fighters.find(o => o.villagerId === x);
        if (byVid) return holderOf(game, byVid);
      }
      return { id: String(x), isPlayer: false, fighter: null };
    } catch (e) { fail('holderOf', e); return null; }
  }
  // Does this person hold the ability? One check for both kinds of holder.
  function holds(game, who, abilityId) {
    try {
      if (!who) return false;
      const id = typeof who === 'object' ? who.id : who, isP = typeof who === 'object' ? who.isPlayer : (who === 'player' || who === 'p' || who === game.villagerId);
      if (isP) return !!(game.hasAbility && game.hasAbility(abilityId));
      if (!id || !game.npcHasAbility || !game.npcHasAbility(id, abilityId)) return false;
      const person = game.vpOf ? game.vpOf(id) : null;
      return !(person && person.dead);
    } catch (e) { fail('holds', e); return false; }
  }

  // ---- built-in sources --------------------------------------------------
  let indexFor = null, index = null;
  function dataIndex(game) {
    const d = game.data || {};
    const evs = (d.evolutions || {}).evolutions;
    const n = ((d.abilities || []).length) + ':' + ((d.synergies || []).length) + ':' + ((evs || []).length);
    if (indexFor === d && index && index.a === d.abilities && index.s === d.synergies && index.e === evs && index.n === n) return index;
    const pick = list => {
      const m = new Map();
      for (const x of list || []) if (x && Array.isArray(x.triggers) && x.triggers.length) m.set(x.id, x);
      return m;
    };
    indexFor = d;
    index = { a: d.abilities, s: d.synergies, e: evs, n,
      abilities: pick(d.abilities), synergies: pick(d.synergies), evolutions: pick(evs), events: new Set() };
    // Which events any data entry listens to: an event nobody declares skips
    // the three data sources outright (tbDamage raises three a blow).
    for (const m of [index.abilities, index.synergies, index.evolutions]) {
      for (const def of m.values()) for (const t of def.triggers) if (t && t.on) index.events.add(t.on);
    }
    return index;
  }
  registerSource('ability', function (game, L) {
    const ix = dataIndex(game);
    if (!ix.abilities.size || !L.id) return [];
    const out = [];
    const owned = L.isPlayer ? (game.ownedAbilityIds ? game.ownedAbilityIds() : [])
      : (game.npcOwnedIds ? game.npcOwnedIds(L.id) : (((game.state.village || {}).npcAbilities || {})[L.id] || []));
    for (const id of owned || []) { const def = ix.abilities.get(id); if (def) out.push({ id, name: def.name || id, kind: 'ability', triggers: def.triggers }); }
    return out;
  });
  registerSource('synergy', function (game, L) {
    const ix = dataIndex(game);
    if (!ix.synergies.size || !L.id) return [];
    const held = L.isPlayer ? ((game.state.scholar || {}).activeSynergies || [])
      : ((((game.state.village || {}).npcSynergies) || {})[L.id] || []);
    const out = [];
    for (const id of held) { const def = ix.synergies.get(id); if (def) out.push({ id, name: def.name || id, kind: 'synergy', triggers: def.triggers }); }
    return out;
  });
  registerSource('evolution', function (game, L) {
    const ix = dataIndex(game);
    if (!ix.evolutions.size || !L.id) return [];
    const s = game.state.scholar || {}, out = [];
    if (!L.isPlayer) {
      const mine = ((game.state.village || {}).npcGifts || {})[L.id];
      for (const id of Object.keys(mine || {})) {
        const e = mine[id].evo && game.giftEvolution && game.giftEvolution(L.id, id), def = e && ix.evolutions.get(e.id);
        if (def) out.push({ id: def.id, name: def.name || def.id, kind: 'evolution', triggers: def.triggers });
      }
      // a skill of theirs at its top (villager-magic.js npcSkillTopsOut)
      const sk = ((game.state.village || {}).npcSkillEvo || {})[L.id] || {};
      for (const fam of Object.keys(sk)) {
        const def = sk[fam] && ix.evolutions.get(sk[fam].evo);
        if (def && !out.some(o => o.id === def.id)) out.push({ id: def.id, name: def.name || def.id, kind: 'evolution', triggers: def.triggers });
      }
      return out;
    }
    for (const ab of (s.abilities || []).concat(s.backgroundAbilities || [], s.skillEvolutions || [])) {
      const evo = ab && ab.evolution;
      const def = evo && ix.evolutions.get(evo.id);
      if (def) out.push({ id: def.id, name: def.name || def.id, kind: 'evolution', triggers: def.triggers });
    }
    return out;
  });
  registerSource('weapon', function (game, L) {
    if (!L.isPlayer || !game.equippedWeapon) return [];
    const w = game.equippedWeapon();
    return (w && Array.isArray(w.triggers) && w.triggers.length) ? [{ id: 'weapon:' + (w.id || w.name), name: w.name || 'weapon', kind: 'weapon', triggers: w.triggers }] : [];
  });

  // GEAR (gear grants actions, 2026-11-15): any worn item with triggers, for
  // the player AND for a villager wearing it (holder parity). A plain tool
  // (no wearable slot) works from the pack. The player's equipped weapon is
  // the weapon source's; a villager's weapon rides here.
  // Only items that declare triggers matter: one map per items array.
  let gearFor = null, gearMap = null;
  function gearDef(game, it) {
    const list = (game.data || {}).items || [];
    if (gearFor !== list) {
      gearFor = list; gearMap = new Map();
      for (const d of list) if (d && d.id && Array.isArray(d.triggers) && d.triggers.length) gearMap.set(d.id, d);
    }
    const id = it && (typeof it === 'string' ? it : (it.itemId || it.id));
    if (!id || !gearMap.has(id)) return null;
    if (typeof it === 'object' && it.units != null && !(it.units > 0)) return null;
    return gearMap.get(id);
  }
  function plainTool(def) {
    if (!def || def.slot || def.weapon || def.armor) return false;
    const E = S.equipment;
    return !(E && E.slotForItem && E.slotForItem(def));
  }
  registerSource('gear', function (game, L) {
    if (!L.id) return [];
    const out = [], seen = new Set();
    const add = (def) => {
      if (!def || seen.has(def.id) || !Array.isArray(def.triggers) || !def.triggers.length) return;
      seen.add(def.id);
      out.push({ id: 'gear:' + def.id, name: def.name || def.id, kind: 'gear', itemId: def.id, triggers: def.triggers });
    };
    let holder;
    if (L.isPlayer) {
      holder = game.state.scholar || {};
      const w = game.equippedWeapon ? game.equippedWeapon() : null;
      if (w && w.id) seen.add(w.id);
    } else {
      holder = game.vpOf ? game.vpOf(L.id) : null;
      if (!holder || holder.dead) return [];
    }
    for (const it of Object.values(holder.equipped || {})) add(gearDef(game, it));
    for (const it of (L.isPlayer ? holder.inventory : holder.items) || []) {
      const def = gearDef(game, it);
      if (plainTool(def)) add(def);
    }
    return out;
  });

  const DATA_SOURCES = { ability: true, synergy: true, evolution: true };
  function entriesFor(game, L, event) {
    let out = [];
    const quiet = event != null && !dataIndex(game).events.has(event);
    for (const src of sources) {
      if (quiet && DATA_SOURCES[src.name]) continue;
      try { const got = src.fn(game, L); if (got && got.length) out = out.concat(got); }
      catch (e) { fail('source ' + src.name, e); }
    }
    return out;
  }

  // ---- listeners ---------------------------------------------------------
  function listeners(game, event, ctx) {
    if (ctx.listeners) return ctx.listeners.map(x => holderOf(game, x)).filter(L => L && L.id);
    const f = game.tbfight && !game.tbfight.over ? game.tbfight : null;
    const out = [];
    if (f && event !== 'onDayTick' && event !== 'onFeast') {
      for (const o of f.fighters) {
        if (o.fled || !(o.kind === 'player' || (o.kind === 'villager' && o.villagerId))) continue;
        if (!o.alive && o !== ctx.actorFighter) continue;
        out.push(holderOf(game, o));
      }
      return out;
    }
    out.push({ id: playerId(game), isPlayer: true, fighter: null });
    if (event === 'onDayTick' || event === 'onFeast') {
      const v = game.state.village || {};
      for (const id of v.roster || []) {
        if (id === game.villagerId) continue;
        const person = game.vpOf ? game.vpOf(id) : null;
        if (person && !person.dead) out.push({ id, isPlayer: false, fighter: null });
      }
    }
    return out;
  }

  // ---- conditions --------------------------------------------------------
  function has(game, fighter, L, statusId) {
    try {
      if (fighter && game.hasStatus(fighter, statusId)) return true;
      // Legacy control fields written before the status plumbing (old saves).
      if (fighter) {
        const legacy = { stun: 'stunned', frozen: '_frozen', bound: '_bound', blind: 'blind', hesitate: 'hesitate' }[statusId];
        if (legacy && (fighter[legacy] || 0) > 0) return true;
      }
      if (L && L.isPlayer && game.hasStatus('scholar', statusId)) return true;
    } catch (e) { fail('has', e); }
    return false;
  }
  function hpFrac(game, L, fighter) {
    if (fighter) return (fighter.hp || 0) / Math.max(1, fighter.maxHp || 1);
    if (L && L.isPlayer) return ((game.state.scholar || {}).health || 0) / Math.max(1, game.maxHealth ? game.maxHealth() : 100);
    return 1;
  }
  // targetIs tags. "controlled" is any state that takes its turn or its
  // feet away; "winding" is a declared attack still in the air.
  function isA(game, f, tag) {
    const md = f.mdef || {};
    switch (tag) {
      case 'controlled': return ['stun', 'frozen', 'bound', 'blind', 'hesitate'].some(id => has(game, f, null, id));
      case 'winding': return !!f.telegraph;
      case 'big': return !!(game.fighterSize && game.fighterSize(f) > 1);
      case 'armored': return (md.armor || 0) > 0;
      case 'apex': return !!md.apex;
      default: {
        const w = /^wave(\d+)$/.exec(tag);
        if (w) return (md.wave || 0) === Number(w[1]);
        fail('unknown targetIs tag ' + tag, null);
        return false;
      }
    }
  }
  // Who stepped, and in which round (onMove). Kept off the fighter so it
  // never reaches a save; after a reload everyone counts as having stood.
  const movedRound = new WeakMap();
  on('onMove', function (game, ctx) {
    if (ctx.actorFighter && game.tbfight) movedRound.set(ctx.actorFighter, game.tbfight.round || 0);
    if (ctx.blink && ctx.actorFighter && game.tbfight) blinkRound.set(ctx.actorFighter, game.tbfight.round || 0);
  });
  // Who blinked, and in which round (a blink raises onMove with blink: true).
  const blinkRound = new WeakMap();
  function blinked(game, me) { return !!(me && game.tbfight && blinkRound.get(me) === (game.tbfight.round || 0)); }
  // Raging: the bearer's rage (scholar.rageActive), a villager's (_vRageRounds).
  function raging(game, L, me) {
    if (L && L.isPlayer) { const r = ((game.state || {}).scholar || {}).rageActive; return !!(r && (r.rounds || 0) > 0); }
    return !!(me && (me._vRageRounds || 0) > 0);
  }
  const FRIEND = { player: 1, villager: 1, ally: 1 };
  function bodyDist(game, of, from) {
    return game.fighterDistTo ? game.fighterDistTo(of, from.mx, from.my) : cheb(of, from);
  }
  function unmoved(game, me) {
    const f = game.tbfight;
    if (!f || !me) return false;
    const at = (f.order || []).indexOf(me.key);
    const went = at >= 0 && at <= (f.turnIdx || 0); // has their turn come up this round?
    return movedRound.get(me) !== (went ? (f.round || 0) : (f.round || 0) - 1);
  }
  function gateState(game, key) {
    const f = game.tbfight && !game.tbfight.over ? game.tbfight : null;
    if (f) {
      let m = fightGates.get(f);
      if (!m) fightGates.set(f, m = {});
      return m[key] || (m[key] = { n: 0, round: null, used: false });
    }
    const day = ((game.state || {}).scholar || {}).day || 0;
    if (!game._trigGates || game._trigGates.day !== day) game._trigGates = { day, m: {} };
    return game._trigGates.m[key] || (game._trigGates.m[key] = { n: 0, round: null, used: false });
  }
  function roleOf(L, ctx) {
    if (ctx.actorId && L.id === ctx.actorId) return 'self';
    if (ctx.targetId && L.id === ctx.targetId) return 'target';
    return 'ally';
  }
  function roleOk(event, want, role, ctx) {
    want = want || (event === 'onAllyHit' ? 'ally' : (event === 'onDayTick' || event === 'onFeast') ? 'any' : 'self');
    if (want === 'any') return true;
    if (want !== role) return false;
    // "ally" means a friend of the one it happened to — never a bystander to
    // a monster hitting a monster.
    if (role === 'ally' && event === 'onAllyHit') return !!ctx.targetId;
    return true;
  }
  function check(game, c, event, ctx, L, role, key, entry) {
    if (!roleOk(event, c && c.role, role, ctx)) return false;
    if (!c) return true;
    const me = L.fighter, tgt = ctx.targetFighter;
    // minLevel: the holder's level in the ability that carries the trigger
    // (a deepening), whoever holds it.
    if (c.minLevel != null) {
      const lv = !(entry && entry.kind === 'ability') ? 1 : (L.isPlayer ? (game.abilityLevel ? game.abilityLevel(entry.id) : 1) : (game.npcAbilityLevel && me ? game.npcAbilityLevel(me.villagerId, entry.id) : 1)) || 1;
      if (lv < c.minLevel) return false;
    }
    if (c.status != null && ctx.statusId !== c.status && !(Array.isArray(c.status) && c.status.includes(ctx.statusId))) return false;
    if (c.strike != null && !!ctx.strike !== !!c.strike) return false;
    if (c.crit != null && !!ctx.crit !== !!c.crit) return false;
    if (c.label != null && String(ctx.label || '').toLowerCase().indexOf(String(c.label).toLowerCase()) === -1) return false;
    if (c.minAmount != null && !((ctx.amount || 0) >= c.minAmount)) return false;
    if (c.targetKind != null && !(tgt && (tgt.kind === c.targetKind || (c.targetKind === 'foe' && (tgt.kind === 'monster' || tgt.kind === 'hostile'))))) return false;
    if (c.targetHas != null && !has(game, tgt, null, c.targetHas)) return false;
    if (c.targetLacks != null && has(game, tgt, null, c.targetLacks)) return false;
    if (c.selfHas != null && !has(game, me, L, c.selfHas)) return false;
    if (c.selfLacks != null && has(game, me, L, c.selfLacks)) return false;
    if (c.selfHpBelow != null && !(hpFrac(game, L, me) < c.selfHpBelow)) return false;
    if (c.selfHpAtLeast != null && !(hpFrac(game, L, me) >= c.selfHpAtLeast)) return false;
    if (c.targetHpBelow != null && !(tgt && hpFrac(game, null, tgt) < c.targetHpBelow)) return false;
    // What the target is (any of): controlled | winding | big | armored | apex | wave<N>.
    if (c.targetIs != null && !(tgt && [].concat(c.targetIs).some(tag => isA(game, tgt, tag)))) return false;
    // Tiles between the holder and the target (Chebyshev, whole bodies).
    if (c.minDist != null && !(me && tgt && bodyDist(game, tgt, me) >= c.minDist)) return false;
    if (c.maxDist != null && !(me && tgt && bodyDist(game, tgt, me) <= c.maxDist)) return false;
    // Stood their ground: no step since their own latest turn began.
    if (c.selfUnmoved != null && unmoved(game, me) !== !!c.selfUnmoved) return false;
    if (c.inCombat != null && !!(game.tbfight && !game.tbfight.over) !== !!c.inCombat) return false;
    // The one who acted is on the holder's side (and not the holder).
    if (c.actorFriend != null && !!(ctx.actorFighter && ctx.actorFighter !== me && FRIEND[ctx.actorFighter.kind]) !== !!c.actorFriend) return false;
    // ...and is emboldened (rallyBuff: Rally Aura, War Cry, Live Broadcast).
    if (c.actorEmboldened != null && !!(ctx.actorFighter && (ctx.actorFighter.rallyBuff || 0) > 0) !== !!c.actorEmboldened) return false;
    if (c.selfRaging != null && raging(game, L, me) !== !!c.selfRaging) return false;
    if (c.selfBlinked != null && blinked(game, me) !== !!c.selfBlinked) return false;
    // The holder holds these gifts now (a pair that pays off by one of its
    // part sets names that set here).
    if (c.selfHolds != null && ![].concat(c.selfHolds).every(id => L.isPlayer ? !!(game.hasAbility && game.hasAbility(id)) : !!(game.npcHasAbility && game.npcHasAbility(L.id, id)))) return false;
    // Came in off the road today (journeys.js arrivedToday): a fight on the
    // day the holder arrived somewhere by a journey.
    if (c.arrived != null && !!(game.arrivedToday && game.arrivedToday(L.isPlayer ? 'p' : L.id)) !== !!c.arrived) return false;
    // A blow taken on a brace (onBlocked raised by the brace, not by armor).
    if (c.brace != null && !!ctx.brace !== !!c.brace) return false;
    if (c.feasted != null && !!(game.feastedActive && game.feastedActive()) !== !!c.feasted) return false;
    // The holder was really with a living herd animal the day before: a hunt,
    // an encounter, one on their own ground (game.js herdMetOn). A cause, no draw.
    if (c.metHerd != null && !!(game.herdMetOn && game.herdMetOn(L.isPlayer ? 'p' : L.id, ((((game.state || {}).scholar) || {}).day || 0) - 1)) !== !!c.metHerd) return false;
    // Gates last, so a failed condition never spends one.
    const st = (c.every != null || c.oncePerFight || c.oncePerTurn || c.oncePerDay) ? gateState(game, key) : null;
    if (c.oncePerFight || c.oncePerDay) { if (st.used) return false; }
    if (c.oncePerTurn) {
      const round = game.tbfight ? (game.tbfight.round || 0) + ':' + (game.tbfight.turnIdx || 0) : 'x';
      if (st.round === round) return false;
    }
    if (c.every != null) { st.n++; if (st.n % c.every !== 0) return false; }
    if (c.chance != null && !((ctx.rng || Math.random)() < c.chance)) return false;
    if (st) {
      if (c.oncePerFight || c.oncePerDay) st.used = true;
      if (c.oncePerTurn) st.round = game.tbfight ? (game.tbfight.round || 0) + ':' + (game.tbfight.turnIdx || 0) : 'x';
    }
    return true;
  }

  // ---- effects -----------------------------------------------------------
  function foes(game, of) {
    const f = game.tbfight;
    if (!f || !of) return [];
    const mine = of.kind === 'monster' || of.kind === 'hostile';
    return f.fighters.filter(o => o.alive && !o.fled && ((o.kind === 'monster' || o.kind === 'hostile') !== mine));
  }
  function cheb(a, b) { return Math.max(Math.abs((a.mx || 0) - (b.mx || 0)), Math.abs((a.my || 0) - (b.my || 0))); }
  // d (the effect) may widen the two "near" sets with radius (default 1) and
  // drop the event's own target from foesNearSelf with notTarget.
  function resolveTo(game, to, ctx, L, d) {
    const me = L.fighter, r = (d && d.radius) || 1;
    switch (to || 'target') {
      case 'self': return me ? [me] : [];
      case 'target': return ctx.targetFighter ? [ctx.targetFighter] : [];
      case 'attacker': return ctx.actorFighter ? [ctx.actorFighter] : [];
      case 'foes': return foes(game, me);
      case 'foesNearSelf': return me ? foes(game, me).filter(o => cheb(o, me) <= r && !(d && d.notTarget && o === ctx.targetFighter)) : [];
      case 'foesNearTarget': {
        const t = ctx.targetFighter;
        return (me && t) ? foes(game, me).filter(o => o !== t && cheb(o, t) <= r) : [];
      }
      default: return [];
    }
  }
  function amountOf(d, ctx) {
    let n = d.amount != null ? d.amount : 0;
    if (d.pct != null) n += (ctx.amount || 0) * d.pct;
    return Math.max(0, Math.round(n));
  }
  const ops = {
    // Multiply the swing (onStrike only).
    mult(game, d, ctx) { if (typeof ctx.mult === 'number') ctx.mult *= d.value; },
    status(game, d, ctx, L, entry) {
      for (const t of resolveTo(game, d.to, ctx, L, d)) {
        if (!t.alive) continue;
        if (d.unique && has(game, t, null, d.id)) continue; // never re-apply to one already carrying it
        const o = { source: d.source || entry.name, by: L.fighter ? L.fighter.key : null };
        if (d.chance != null) o.chance = d.chance;
        if (d.turns != null) o.turns = d.turns;
        const wind = d.id === 'hesitate' && game.windupNote ? game.windupNote(t) : '';
        for (let i = 0; i < (d.stacks || 1); i++) game.applyStatus(t, d.id, o);
        // Words only: a hesitate does not stop a blow already wound up.
        if (wind) game.say(wind.trim() + ' (' + entry.name + ')');
      }
    },
    cure(game, d, ctx, L, entry) {
      const list = d.to === 'scholar' ? (L.isPlayer ? ['scholar'] : []) : resolveTo(game, d.to || 'self', ctx, L, d);
      for (const t of list) if (game.hasStatus(t, d.id)) game.cureStatus(t, d.id, entry.name);
    },
    damage(game, d, ctx, L, entry) {
      const n = amountOf(d, ctx);
      if (!(n > 0) || !L.fighter) return;
      for (const t of resolveTo(game, d.to, ctx, L, d)) {
        if (t.alive) game.tbDamage(t.key, n, d.label || entry.name, L.fighter.key, { quiet: !!d.quiet });
      }
    },
    heal(game, d, ctx, L) {
      const n = amountOf(d, ctx);
      if (!(n > 0)) return;
      if (L.isPlayer) { game.addHealth(n); return; }
      const f = L.fighter;
      if (f && f.alive) f.hp = Math.min(f.maxHp || f.hp, (f.hp || 0) + n);
    },
    // Board control: shove the target straight away from the holder.
    push(game, d, ctx, L) {
      const me = L.fighter;
      if (!me) return;
      for (const t of resolveTo(game, d.to, ctx, L, d)) {
        if (!t.alive || (game.fighterSize && game.fighterSize(t) > 1)) continue;
        let dx = Math.sign(t.mx - me.mx), dy = Math.sign(t.my - me.my);
        if (!dx && !dy) dx = 1;
        let moved = 0;
        for (let i = 0; i < (d.tiles || 1); i++) {
          const nx = t.mx + dx, ny = t.my + dy;
          if (!game.tbCanOccupy(t, nx, ny)) break;
          if (game.tbfight.fighters.some(o => o !== t && o.alive && !o.fled && game.fighterTiles(o).some(c => c[0] === nx && c[1] === ny))) break;
          t.mx = nx; t.my = ny; moved++;
        }
        // what really happened, for a say that names it ({pushed})
        if (t === ctx.targetFighter || ctx._pushed == null) ctx._pushed = { moved, want: d.tiles || 1 };
      }
    },
    // Tempo: hand the holder steps back (never more than a full turn's worth).
    move(game, d, ctx, L) {
      const me = L.fighter;
      if (me && me.kind === 'player') me.moveLeft = Math.min((me.speed || 3) * 2, (me.moveLeft || 0) + (d.tiles || 1));
    },
    // Break a windup: the target's declared attack is lost.
    interrupt(game, d, ctx, L) {
      for (const t of resolveTo(game, d.to, ctx, L, d)) {
        if (t.alive && t.telegraph && !(t.mdef && t.mdef.uninterruptible)) t.telegraph = null;
      }
    },
    pantry(game, d, ctx, L, entry) { if (d.kcal > 0 && game.stockPantry) game.stockPantry(d.kcal, entry.name); },
    // Standing: the player's trust with every living villager moves by amount.
    trust(game, d, ctx, L, entry) {
      if (!L.isPlayer || !game.bumpTrust) return;
      for (const id of ((game.state.village || {}).roster) || []) {
        if (id === game.villagerId) continue;
        const person = game.vpOf ? game.vpOf(id) : null;
        if (person && person.dead) continue;
        game.bumpTrust(id, d.amount || 1, entry.name);
      }
    },
    say() { /* text is handled by fire() */ },
  };

  function fill(text, ctx, L, entry) {
    const who = L.isPlayer ? 'You' : (L.fighter && L.fighter.name) || 'Someone';
    const t = ctx.targetFighter;
    let tn = 'it';
    try { if (t) tn = t.kind === 'player' ? 'you' : ((t.kind === 'monster' && S.Game && S.Game.encSubject) ? S.Game.encSubject(t) : (t.name || 'it')); }
    catch (e) { fail('fill', e); }
    return String(text).split('{name}').join(entry.name).split('{self}').join(who).split('{target}').join(tn).split('{n}').join(String(ctx.amount || 0))
      .split('{pushed}').join(pushedWords(ctx._pushed));
  }
  // {pushed}: the steps a push really made (a square behind may stop it).
  function pushedWords(p) {
    const n = p ? p.moved : 0, want = p ? p.want : 0;
    if (!n) return 'wants to go, and has nowhere to';
    const steps = n === 1 ? 'a step' : n === 2 ? 'two steps' : n + ' steps';
    return n < want ? `backs ${steps} out of the fight, and something behind it stops the rest` : `backs ${steps} out of the fight`;
  }

  // atStrength(d, k): one effect of a combination at its family's strength
  // (C37): amount, pct and turns k times, a swing's multiplier to the power
  // k, as engine/modifiers.js combinationScaled. Tiles and chances stay.
  function atStrength(d, k) {
    const o = Object.assign({}, d);
    if (typeof o.amount === 'number') o.amount = o.amount * k;
    if (typeof o.pct === 'number') o.pct = o.pct * k;
    if (typeof o.turns === 'number') o.turns = Math.max(1, Math.round(o.turns * k));
    if (o.op === 'mult' && typeof o.value === 'number') o.value = Math.pow(o.value, k);
    return o;
  }
  function fire(game, event, ctx, L, entry, trig, i) {
    const role = roleOf(L, ctx);
    const key = L.id + '|' + entry.kind + ':' + entry.id + '|' + i;
    if (!check(game, trig.if, event, ctx, L, role, key, entry)) return false;
    // COMBINATIONS (C37): a found combination with a System leg eats each
    // time it fires, from its holder's own body, and a body too hungry to
    // pay does not fire it (foodPower feedCombination). Its amounts, turns
    // and multiplier work at the family's strength.
    let k = 1, paidKcal = 0;
    if (entry.kind === 'synergy') {
      const def = dataIndex(game).synergies.get(entry.id);
      const M = S.modifiers || {};
      const price = def && M.combinationPrice ? M.combinationPrice(def) : null;
      if (price && price.per === 'fire' && game.feedCombination && !game.feedCombination(L.isPlayer ? 'player' : L.id, entry.id, price.kcal, { quiet: true })) return false;
      if (price && price.per === 'fire' && L.isPlayer) paidKcal = price.kcal;
      k = def && M.combinationStrength ? M.combinationStrength(def) : 1;
    }
    stats.fired[entry.id] = (stats.fired[entry.id] || 0) + 1;
    // Alien gear that just acted for the player names itself (once).
    if (entry.kind === 'gear' && L.isPlayer && game.challengeRevealGear) {
      try { game.challengeRevealGear([entry.itemId], 'trigger:' + event); } catch (e) { fail('gear reveal', e); }
    }
    const say = trig.say || null;
    const speak = () => {
      if (say && (L.isPlayer || trig.sayAll)) game.say(fill(say, ctx, L, entry));
      else if (say && L.fighter) game.say(fill(trig.sayOther || say, ctx, L, entry));
    };
    // A line that names what a push did is said after it happens.
    const after = !!(say && /\{pushed\}/.test(say + (trig.sayOther || '')));
    if (!after) speak();
    const list = Array.isArray(trig.do) ? trig.do : (trig.do ? [trig.do] : []);
    if (after) ctx._pushed = null;
    for (const d0 of list) {
      const d = k === 1 ? d0 : atStrength(d0, k);
      const op = ops[d.op];
      if (!op) { fail('unknown op ' + d.op + ' on ' + entry.id, null); continue; }
      try { op(game, d, ctx, L, entry); } catch (e) { fail('op ' + d.op + ' on ' + entry.id, e); }
    }
    if (after) speak();
    // What it burned, said after what it did (foodPower honest_costs).
    if (paidKcal) game.say(`(${entry.name || entry.id} burned ${paidKcal} kcal.)`);
    try { if (game.tele) game.tele('trigger', { id: entry.id, kind: entry.kind, on: event, who: L.id }); } catch (e) { fail('tele', e); }
    return true;
  }

  // emit(game, event, ctx) -> ctx. ctx.actor / ctx.target may be fighters,
  // fighter keys or person ids; the bus normalises them once.
  function emit(game, event, ctx) {
    ctx = ctx || {};
    if (!EVENTS[event]) { fail('emit unknown event ' + event, null); return ctx; }
    if (depth >= MAX_DEPTH) return ctx;
    stats.emitted[event] = (stats.emitted[event] || 0) + 1;
    depth++;
    try {
      const a = holderOf(game, ctx.actor), t = holderOf(game, ctx.target);
      ctx.event = event;
      ctx.actorFighter = a ? a.fighter : null; ctx.actorId = a ? a.id : null; ctx.actorIsPlayer = !!(a && a.isPlayer);
      ctx.targetFighter = t ? t.fighter : null; ctx.targetId = t ? t.id : null; ctx.targetIsPlayer = !!(t && t.isPlayer);
      for (const fn of handlers[event] || []) {
        try { fn(game, ctx); } catch (e) { fail('handler ' + event, e); }
      }
      for (const L of listeners(game, event, ctx)) {
        if (!L || !L.id) continue;
        for (const entry of entriesFor(game, L, event)) {
          for (let i = 0; i < entry.triggers.length; i++) {
            const trig = entry.triggers[i];
            if (!trig || trig.on !== event) continue;
            try { fire(game, event, ctx, L, entry, trig, i); } catch (e) { fail('trigger ' + entry.id, e); }
          }
        }
      }
    } catch (e) { fail('emit ' + event, e); }
    finally { depth--; }
    return ctx;
  }

  S.triggers = { EVENTS, MAX_DEPTH, emit, on, registerSource, holderOf, holds, entriesFor, stats, ops,
    // Tests and hot data edits: forget the trigger index and the counters.
    reindex() { indexFor = null; index = null; },
    resetStats() { stats.emitted = {}; stats.fired = {}; stats.errors = 0; } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
