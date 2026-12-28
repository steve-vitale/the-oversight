// @ontology
// system: abilityActions
// description: Data-driven ability action execution engine. Abilities declare actions in abilities.json (id, context, name, cost, effect); this module provides Game.useAbility() as the single entry point, pays costs, validates context, and dispatches to implementations. Replaces hardcoded activatableAbilities() if-blocks.
// provides:
//   - useAbility(abilityId, actionId, target)
//   - abilityActionDef(abilityId, actionId)
//   - activatableAbilities()
//   - socialAbilityChoices(vid) -> [{id, label, sub, ok, why}]: the bar's social entries while talking with vid; socialAbilityDo(vid, id) -> {ok, why?}: pressed at vid through useAbility
//   - walkInChance() -> out of 100: the talk check Walk In is drawn at, and the button speaks from
//   - stareChance() -> 0 to 1: the same for Stare Down, against anything that can be frightened
//   - payActionCost(cost)
//   - actionContextValid(action)
// rules:
//   - single_entry: all ability action invocations go through useAbility — no direct impl calls (code: useAbility)
//   - never_silent: every action narrates via say(), even on failure (code: useAbility)
//   - honest_costs: costs are paid before effects; insufficient resources block with explanation (code: payActionCost)
//   - precheck_before_payment: per-fight refusals (used-up, no target) run BEFORE costs are paid — a refused tap never eats the turn (code: ABILITY_ACTION_PRECHECKS, useAbility)
//   - context_gated: combat actions only in combat, camp actions only at camp/haven (code: actionContextValid)
// consumes:
//   - hasAbility, abilityLevel, say, tickAction, spendCombatAction, inCombat
//   - state.scholar (kcal, health, actionClock), state.village, state.codex

/* ABILITY ACTIONS — src/js/abilityActions.js
 *
 * Steve (2026-10-07): Abilities were passive flags scattered through the code.
 * The actions arrays in abilities.json define what you can DO, but nothing
 * executed them. This module is the execution engine.
 *
 * Architecture:
 * - abilities.json declares actions: {id, context, name, cost, effect}
 * - useAbility(abilityId, actionId, target) is the single entry point
 * - ABILITY_ACTION_IMPLS maps "abilityId.actionId" -> implementation function
 * - Costs: time_min (ticks), kcal, hp, turn (combat action)
 * - Contexts: combat, explore, camp, social
 *
 * Adding a new action:
 * 1. Add to abilities.json actions array with id/context/name/cost/effect
 * 2. Add implementation to ABILITY_ACTION_IMPLS below
 * 3. The action automatically appears in activatableAbilities() and menus
 */
(function (_g) {
  'use strict';
  var G = (_g.Scattering && _g.Scattering.Game) ? _g.Scattering.Game : null;
  if (!G) return;

  // targetIf predicates (abilities.json action.targetIf): which fighters an
  // aimed action may choose. The engines keep their own refusals; this is
  // the same rule stated once so the picker never offers a wasted tap.
  var _ctl = function (m) { return (m.stunned || 0) > 0 || (m._frozen || 0) > 0 || (m.blind || 0) > 0 || (m.hesitate || 0) > 0; };
  var TARGET_IF = {
    controlled: function (m) { return _ctl(m) || (m._bound || 0) > 0; },
    bindable: function (m) { return _ctl(m); },
    blinded: function (m) { return (m.blind || 0) > 0; },
    frightenable: function (m, game) { return !(game.tbUnmoved && game.tbUnmoved(m)); }, // wired-exempt: dispatched by name from abilities.json targetIf (Stare Down)
    hurt: function (x) { return (x.hp || 0) < (x.maxHp || 0); }
  };

  // Cost type handlers. Each returns {ok: bool, why: string} — if not ok,
  // the action is blocked with the explanation.
  var COST_HANDLERS = {
    // time_min: advance the action clock. 1 tick ≈ 2 minutes (512 ticks/day).
    time_min: function (game, amount) {
      var ticks = Math.max(1, Math.round(amount / 2));
      game.tickAction(ticks);
      return { ok: true };
    },
    // kcal: deduct from scholar. Block if insufficient.
    kcal: function (game, amount) {
      var s = game.state.scholar;
      if ((s.kcal || 0) < amount) {
        return { ok: false, why: 'Not enough energy — need ' + amount + ' kcal.' };
      }
      s.kcal -= amount;
      return { ok: true };
    },
    // hp: deduct from health. Block if would kill (leave at least 1).
    // COMBAT (Steve 2026-10-08, break-it round 2): in a fight the live pool
    // is the fighter's — a raw s.health write was erased at tbEnd, making
    // the HP cost free mid-combat. Route through addHealth; the
    // would-kill check reads the fighter too.
    hp: function (game, amount) {
      var s = game.state.scholar;
      var cur = (s.health || 0);
      try {
        var pf = game.inCombat() ? game.tbFighter('p') : null;
        if (pf && pf.alive) cur = pf.hp || 0;
      } catch (e) {}
      if (cur <= amount) {
        return { ok: false, why: 'Too weak — need ' + (amount + 1) + '+ HP.' };
      }
      game.addHealth(-amount);
      return { ok: true };
    },
    // turn: spend the combat action. Only valid in combat.
    turn: function (game, amount) {
      if (!amount) return { ok: true };
      if (!game.inCombat()) {
        return { ok: false, why: 'This costs your combat turn — only usable in a fight.' };
      }
      game.spendCombatAction('focus');
      return { ok: true };
    }
  };

  // Capture the original activateAbility before we override it.
  // The new version dispatches data-driven actions to useAbility(),
  // and falls back to the legacy hardcoded branches for old abilities.
  var _origActivateAbility = G.activateAbility;

  var methods = {
    // activateAbility: UNIFIED dispatcher. Replaces the hardcoded version.
    // - If id is composite ("abilityId.actionId"), route to useAbility().
    // - Otherwise, fall back to legacy hardcoded branches (blood_magic, etc.)
    activateAbility: function (id, target) {
      if (id && id.indexOf('.') !== -1) {
        var parts = id.split('.');
        return this.useAbility(parts[0], parts[1], target);
      }
      // Legacy path: old hardcoded abilities without actions arrays.
      if (typeof _origActivateAbility === 'function') {
        // FEASTED (feast-surge rework, Worker B 2026-10-10): the legacy branch
        // gets the same feasted-form treatment as useAbility below. The two
        // paths are exclusive (composite ids route to useAbility first), so
        // the twist can never double-fire.
        var _lpre = null;
        try { _lpre = (typeof this._feastPreHp === 'function') ? this._feastPreHp() : null; } catch (e) {}
        var _lr = _origActivateAbility.call(this, id, target);
        try {
          if (_lr !== false && typeof this.applyFeastedForm === 'function')
            this.applyFeastedForm(id, null, target, _lpre);
        } catch (e) {}
        return _lr;
      }
      this.say('Unknown ability: ' + id);
      return false;
    },

    // walkInChance: the odds of peacemaker.walk_in, out of 100. The button
    // (fightChoices.js) says them in words; the draw uses the same number.
    walkInChance: function () {
      var bonus = 0;
      try { bonus = Math.round(this.modTarget('drama.resolve_bonus', 0)); } catch (e) { console.warn('[abilities] resolve bonus', e); }
      return Math.min(90, 35 + bonus * 2);
    },

    // stareChance: the odds of intimidating_presence.stare_down, the same way.
    stareChance: function () {
      var menace = 0;
      try { menace = this.modTarget('social.intimidate', 0, {}); } catch (e) { console.warn('[abilities] menace', e); }
      return Math.min(0.95, 0.5 + menace);
    },

    // abilityActionDef: look up an action definition from abilities.json.
    // Returns {ability, action} or null.
    abilityActionDef: function (abilityId, actionId) {
      if (abilityId === 'god' && typeof this.godActionDef === 'function') return this.godActionDef(actionId);
      // KEEPSAKE ACTIONS (Steve 2026-10-14, COHERENCE-SPINE.md): a worn L2
      // keepsake grants a combat action; its data lives in keepsakes.js.
      if (abilityId === 'keepsake' && typeof this.keepsakeActionDef === 'function') {
        return this.keepsakeActionDef(actionId);
      }
      var abilities = (this.data && this.data.abilities) || [];
      var ability = null;
      for (var i = 0; i < abilities.length; i++) {
        if (abilities[i].id === abilityId) { ability = abilities[i]; break; }
      }
      if (!ability || !ability.actions) return null;
      for (var j = 0; j < ability.actions.length; j++) {
        if (ability.actions[j].id === actionId) {
          return { ability: ability, action: ability.actions[j] };
        }
      }
      return null;
    },

    // actionContextValid: check if the current game state matches the action's context.
    // Returns {ok: bool, why: string}.
    actionContextValid: function (action) {
      var ctx = action.context || 'explore';
      var inCombat = this.inCombat();
      if (ctx === 'combat' && !inCombat) {
        return { ok: false, why: 'This is a combat action — only usable in a fight.' };
      }
      if (ctx === 'camp') {
        // Camp actions need downtime — not in combat, not mid-crisis.
        if (inCombat) {
          return { ok: false, why: 'This needs calm and time — not in the middle of a fight.' };
        }
      }
      // explore and social are generally available; specific checks are in impls.
      return { ok: true };
    },

    // payActionCost: pay all costs in the cost object. Returns {ok, why}.
    // Costs are paid in order; if any fails, none are paid (atomic).
    payActionCost: function (cost) {
      cost = cost || {};
      // Pre-check all costs first (atomic — don't half-pay).
      for (var key in cost) {
        if (!cost.hasOwnProperty(key)) continue;
        var handler = COST_HANDLERS[key];
        if (!handler) continue; // Unknown cost types are ignored (data may evolve)
        // For pre-check, we simulate without applying for kcal/hp.
        if (key === 'kcal' || key === 'hp') {
          var s = this.state.scholar;
          var current = key === 'kcal' ? (s.kcal || 0) : (s.health || 0);
          var needed = key === 'hp' ? cost[key] + 1 : cost[key]; // hp leaves 1
          if (current < needed) {
            return {
              ok: false,
              why: key === 'kcal'
                ? 'Not enough energy — need ' + cost[key] + ' kcal.'
                : 'Too weak — need ' + needed + '+ HP.'
            };
          }
        }
        if (key === 'turn' && cost[key] && !this.inCombat()) {
          return { ok: false, why: 'This costs your combat turn — only usable in a fight.' };
        }
      }
      // All pre-checks passed — apply.
      for (var k in cost) {
        if (!cost.hasOwnProperty(k)) continue;
        var h = COST_HANDLERS[k];
        if (!h) continue;
        var result = h(this, cost[k]);
        if (!result.ok) return result; // Shouldn't happen after pre-check, but be safe
      }
      return { ok: true };
    },

    // useAbility: THE single entry point for ability action invocation.
    // 1. Look up ability + action
    // 2. Validate player has the ability
    // 3. Validate context
    // 4. Pay costs (atomic)
    // 5. Dispatch to implementation
    // 6. Narrate (never silent)
    useAbility: function (abilityId, actionId, target) {
      var def = this.abilityActionDef(abilityId, actionId);
      if (!def) {
        this.say('That action doesn\'t exist. (Unknown: ' + abilityId + '.' + actionId + ')');
        return false;
      }
      var _held = (abilityId === 'keepsake')
        ? !!(typeof this.keepsakeActionReady === 'function' && this.keepsakeActionReady(actionId))
        : abilityId === 'god'
          ? !!(typeof this.godActionReady === 'function' && this.godActionReady(actionId))
          : this.hasAbility(abilityId);
      if (!_held) {
        this.say('You don\'t have that ability. (' + (def.ability.name || abilityId) + ')');
        return false;
      }
      // Context check
      var ctxCheck = this.actionContextValid(def.action);
      if (!ctxCheck.ok) {
        this.say(ctxCheck.why + ' (' + (def.action.name || actionId) + ')');
        return false;
      }
      // WIRING CHECK FIRST (Steve 2026-10-08, break-it): an action defined in
      // data but with no implementation must fail BEFORE costs are paid —
      // the old order spent your combat turn (and kcal/hp) and then said
      // "isn't wired up yet". Failing fast costs nothing.
      var key = abilityId + '.' + actionId;
      var impl = ABILITY_ACTION_IMPLS[key];
      if (typeof impl !== 'function') {
        // No implementation yet — this is honest, not silent.
        // The action is defined in data but not yet wired. Flag it.
        this.say('(' + (def.action.name || actionId) + ' isn\'t wired up yet — the data defines it but the code doesn\'t. This is a bug, not a feature. Nothing spent.)');
        return false;
      }
      // Cost check + payment (atomic)
      // PER-FIGHT PRECHECK (break-it r3): refuse BEFORE payment. Several
      // impls refused after costs were paid (used-up shake_off / read_stance /
      // settle_debt, targetless calm_beast) — the tap ate the turn on a
      // known no-op. Same class as round-1's unwired turn-eaters.
      // DECLARED REACH (targeting 2026-11-14): an action that declares a
      // range in data offers only targets inside it. An explicit target
      // outside the offered list (a bot or a stale tap) is refused here,
      // before anything is paid. No target at all keeps the old default.
      var _tt = def.action.target;
      if (target != null && def.action.range != null && (_tt === 'foe' || _tt === 'ally' || _tt === 'tile') && this.inCombat()) {
        var _legal = this.abilityTargetChoices(abilityId, actionId).choices, _hit = false;
        for (var _li = 0; _li < _legal.length; _li++) if (_legal[_li].key === target) { _hit = true; break; }
        if (!_hit) {
          this.say((_tt === 'tile' ? 'You can\'t reach that spot.' : 'That one is out of reach or not open to it.') + ' Nothing spent. (' + (def.action.name || actionId) + ')');
          return false;
        }
      }
      var preKey2 = abilityId + '.' + actionId;
      var preFn2 = ABILITY_ACTION_PRECHECKS[preKey2];
      if (preFn2) {
        var preR2 = preFn2(this, target);
        if (!preR2.ok) {
          this.say(preR2.why + ' (' + (def.action.name || actionId) + ')');
          return false;
        }
      }
      // TURN-LAST ORDERING (brawler break-it 2026-10-10): the turn handler
      // advances the world — the monster acts on the spent turn — so paying
      // it before dispatch let the response land before the effect. Brace's
      // "next incoming damage" wasn't up for the hit the tap itself provoked,
      // and settle_debt cashed in the activation-turn hit. Strike applies its
      // effect before the response; abilities now match: pay everything
      // except the turn, run the impl, THEN spend the turn. The turn's
      // usability is still prechecked atomically — no kcal paid for a turn
      // you can't spend.
      var fullCost = def.action.cost || {};
      if (fullCost.turn) {
        if (!this.inCombat()) {
          this.say('This costs your combat turn — only usable in a fight. (' + (def.action.name || actionId) + ')');
          return false;
        }
        var _pp = this.tbFighter ? this.tbFighter('p') : null;
        if (_pp && _pp.acted) {
          this.say('Already acted this turn. (' + (def.action.name || actionId) + ')');
          return false;
        }
      }
      var costNoTurn = {};
      for (var _ck in fullCost) {
        if (fullCost.hasOwnProperty(_ck) && _ck !== 'turn') costNoTurn[_ck] = fullCost[_ck];
      }
      var costCheck = this.payActionCost(costNoTurn);
      if (!costCheck.ok) {
        this.say(costCheck.why + ' (' + (def.action.name || actionId) + ')');
        return false;
      }
      // Dispatch to implementation
      // FIZZLE HONESTY (hunter break-it 2026-10-08b): the fallback below
      // used to fire even when the impl had already narrated its refusal —
      // a refused Field Dress said "No game to dress..." AND "Nothing
      // happened. (Field Dress fizzled.)". Count says during the impl; the
      // fallback only speaks when the impl said nothing.
      var _said = 0;
      var _say = this.say;
      var _self = this;
      // FEASTED (feast-surge rework, Worker B 2026-10-10): snapshot HP before
      // the impl so the feasted-form twist can measure what the ability did
      // (heal_bonus needs the true healed amount).
      var _feastPre = null;
      try { _feastPre = (typeof this._feastPreHp === 'function') ? this._feastPreHp() : null; } catch (e) {}
      this.say = function (t) { _said++; return _say.call(_self, t); };
      var result;
      try { result = impl(this, target); }
      finally { this.say = _say; }
      // The turn is spent AFTER the effect lands (see TURN-LAST ORDERING
      // above). Fizzle or fire, the tap took the turn — same as before.
      if (fullCost.turn && typeof COST_HANDLERS !== 'undefined' && COST_HANDLERS.turn) {
        try { COST_HANDLERS.turn(this, fullCost.turn); } catch (e) {}
      }
      // Peace can finish combat during dispatch. Retain the declared cost on
      // that original actor without advancing a finished fight.
      if (fullCost.turn && _pp && !this.inCombat()) _pp.acted = true;
      if (result === false) {
        if (_said === 0) this.say('Nothing happened. (' + (def.action.name || actionId) + ' fizzled.)');
      } else {
        // SYNERGY (XP coverage, 2026-11-05): a real ability use inside a
        // turn-based fight marks the fight — a win with an ability in play
        // earns the fight_with_ability synergy at settlement (game.js).
        // The flag is descriptive only; nothing else reads it.
        try { if (this.tbfight && !this.tbfight.over) this.tbfight._abilityUsed = true; } catch (e) {}
        // XP + synergy: only a REAL attempt counts. gainAbilityXP logs the
        // use for synergy discovery internally (game.js:14421), so a separate
        // noteAbilityUse here would double-count every activation as two
        // synergy attempts (Steve 2026-10-08). And it must come AFTER
        // dispatch: granting it before let zero-cost refused actions farm
        // free levels — 35 taps of second_wind.refuse_death ("automatic",
        // impl refuses) took L1->L3 in one turn with no cost, no turn spent.
        // A fizzled action is not practice. (brawler loop 2026-10-08)
        // XP RICHNESS (evolution build 2026-10-11, measured): real activations
        // grant 2 XP (were 1) — they cost food/actions, they're investments.
        // Related-action grants elsewhere stay at 1 (passive).
        // Keepsake actions grow by being WORN (bond), not by ability XP.
        if (abilityId !== 'keepsake' && abilityId !== 'god') { try { this.gainAbilityXP(abilityId, 2); } catch (e) {} }
        // FEASTED (feast-surge rework, Worker B 2026-10-10): the feasted
        // form — the known ability, temporarily evolved. Generic framework:
        // uplift rode the damage funnels; here the data-driven twist runs.
        // Only on REAL success (result !== false): a fizzled tap while
        // feasted is not a feasted form, and marks no combat use.
        try {
          if (typeof this.applyFeastedForm === 'function')
            this.applyFeastedForm(abilityId, actionId, target, _feastPre);
        } catch (e) {}
      }
      return result !== false;
    },

    // activatableAbilities: DATA-DRIVEN version. Reads from abilities.json
    // actions arrays instead of hardcoded if-blocks.
    //
    // Returns [{abilityId, actionId, name, desc, context, available, why, target}]
    // Filtered by current context (combat vs non-combat).
    //
    // NOTE: This replaces the hardcoded version. The old hardcoded abilities
    // (blood_magic, time_skip, etc.) that don't have actions arrays in data
    // are still supported via LEGACY_ACTIVATABLES below for backward compat.
    activatableAbilities: function () {
      var s = this.state.scholar;
      var out = [];
      var inCombat = this.inCombat();
      var abilities = (this.data && this.data.abilities) || [];

      for (var i = 0; i < abilities.length; i++) {
        var ab = abilities[i];
        if (!ab.actions || !ab.actions.length) continue;
        if (!this.hasAbility(ab.id)) continue;

        for (var j = 0; j < ab.actions.length; j++) {
          var act = ab.actions[j];
          var ctx = act.context || 'explore';
          if (act.gardenOnly) continue; // Garden owns these controls; one surface per task.

          // Context filtering: in combat, show combat actions;
          // out of combat, show non-combat actions.
          // (Camp actions show out of combat; social shows in conversation.)
          if (inCombat && ctx !== 'combat') continue;
          if (!inCombat && ctx === 'combat') continue;

          // Check availability (costs, cooldowns, etc.)
          var avail = this._actionAvailable(ab.id, act);
          // Nothing to act on here: not offered at all (hide), never a dim
          // button pressed for practice (sense review 2026-12-17 #14).
          if (avail.hide) continue;
          out.push({
            abilityId: ab.id,
            actionId: act.id,
            id: ab.id + '.' + act.id, // composite for UI
            target: act.target || 'none', // self | foe | ally | tile | none (abilities.json)
            name: act.name || act.id,
            desc: act.effect || act.desc || '',
            context: ctx,
            cost: act.cost || {},
            available: avail.ok,
            why: avail.why || null,
            combat: ctx === 'combat'
          });
        }
      }

      // LEGACY: hardcoded abilities without actions arrays (backward compat).
      // These will be migrated to data as actions arrays are added.
      var legacy = this._legacyActivatables();
      for (var k = 0; k < legacy.length; k++) out.push(legacy[k]);

      return out;
    },

    // abilityTargetChoices(abilityId, actionId): what this action may be
    // aimed at right now -> {type, range, choices}. type is the action's
    // declared target (abilities.json: self | foe | ally | tile | none).
    // choices is filled for foe / ally / tile, in the shape the grid picker
    // takes: {key, cx, cy, label, tiles}. A tile's key is "x,y". Data may
    // narrow the list: range (Chebyshev tiles, +1 once the ability reaches
    // level rangeUp), targetSize (largest body it works on), targetSelf
    // (ally actions that may also choose you) and targetIf (TARGET_IF).
    // The phone, the bots and useAbility all read this one list.
    // socialAbilityChoices(vid): the classic ability bar's social entries
    // (fear_aura's menace, mediate, end it before, make friends, the dare),
    // offered while you are talking with vid, as the classic bar offered them
    // in a conversation (social shows in conversation). The play loop's talk
    // lists them with the replies (havenLife havenTalkState).
    // -> [{id: 'ability:<aid>.<act>', label, sub, ok, why}]
    socialAbilityChoices: function (vid) {
      var c = null;
      try { c = this.convoUI ? this.convoUI(vid) : null; } catch (e) { console.warn('[abilities] social convo', e); }
      if (!c || !c.active) return [];
      var acts = [];
      try { acts = this.activatableAbilities() || []; } catch (e) { console.warn('[abilities] social list', e); return []; }
      return acts.filter(function (a) { return a.context === 'social' && a.abilityId; }).map(function (a) {
        var kc = (a.cost && a.cost.kcal) || 0;
        return { id: 'ability:' + a.id, label: a.name, sub: (a.desc || '') + (kc ? ' · ' + kc + ' kcal' : ''), ok: !!a.available, why: a.why || null };
      });
    },
    // socialAbilityDo(vid, id): the press, aimed at whom you are talking with,
    // through useAbility (single_entry). -> {ok, why?}
    socialAbilityDo: function (vid, id) {
      var c = this.socialAbilityChoices(vid).filter(function (x) { return x.id === id; })[0];
      if (!c) return { ok: false, why: 'Not offered now.' };
      if (!c.ok) return { ok: false, why: c.why || 'Not now.' };
      var parts = id.slice(8).split('.');
      return { ok: !!this.useAbility(parts[0], parts[1], vid) };
    },

    abilityTargetChoices: function (abilityId, actionId) {
      var def = this.abilityActionDef(abilityId, actionId);
      var act = def && def.action;
      var type = (act && act.target) || 'none';
      var out = { type: type, range: null, choices: [] };
      var f = this.tbfight;
      if (!act || !f || f.over || (type !== 'foe' && type !== 'ally' && type !== 'tile')) return out;
      var p = this.tbFighter('p');
      if (!p) return out;
      var range = act.range != null ? act.range : null;
      if (range != null && act.rangeUp && this.abilityLevel && (this.abilityLevel(abilityId) || 1) >= act.rangeUp) range += 1;
      out.range = range;
      var self = this;
      var dist = function (x) { return self.fighterDistTo ? self.fighterDistTo(x, p.mx, p.my) : Math.max(Math.abs(x.mx - p.mx), Math.abs(x.my - p.my)); };
      var entry = function (x) {
        var tiles = null;
        try { tiles = self.fighterTiles(x); } catch (e) { console.warn('[abilityTargetChoices] fighterTiles', e && e.message); }
        return { key: x.key, cx: x.mx, cy: x.my, label: x.kind === 'player' ? 'You' : x.name, tiles: tiles || [[x.mx, x.my]] };
      };
      var pred = act.targetIf ? TARGET_IF[act.targetIf] : null;
      if (act.targetIf && !pred) console.warn('[abilityTargetChoices] unknown targetIf ' + act.targetIf + ' on ' + abilityId + '.' + actionId);
      var i, x;
      if (type === 'tile') {
        var r = range != null ? range : 1, gmax = this.tbGridMax ? this.tbGridMax() : 8;
        for (var tx = Math.max(0, p.mx - r); tx <= Math.min(gmax, p.mx + r); tx++) {
          for (var ty = Math.max(0, p.my - r); ty <= Math.min(gmax, p.my + r); ty++) {
            if (tx === p.mx && ty === p.my) continue;
            if (!this.tbCanOccupy(p, tx, ty)) continue;
            out.choices.push({ key: tx + ',' + ty, cx: tx, cy: ty, label: 'there', tiles: [[tx, ty]] });
          }
        }
        return out;
      }
      var pool;
      if (type === 'foe') {
        pool = [];
        for (i = 0; i < f.fighters.length; i++) {
          x = f.fighters[i];
          if (x.alive && !x.fled && x.kind !== 'player' && x.kind !== 'villager' && x.kind !== 'ally') pool.push(x);
        }
      } else {
        pool = (this.tbOtherAllies ? this.tbOtherAllies(p) : []).slice();
        if (act.targetSelf) pool.unshift(p);
      }
      for (i = 0; i < pool.length; i++) {
        x = pool[i];
        if (range != null && x !== p && dist(x) > range) continue;
        if (act.targetSize != null && (this.fighterSize ? (this.fighterSize(x) || 1) : 1) > act.targetSize) continue;
        if (pred && !pred(x, self)) continue;
        out.choices.push(entry(x));
      }
      return out;
    },

    // _actionAvailable: check if an action can currently be used.
    // Returns {ok: bool, why: string}.
    _actionAvailable: function (abilityId, action) {
      var s = this.state.scholar;
      var cost = action.cost || {};

      // AUTOMATIC (brawler loop 2026-10-08): actions that only trigger on
      // their own (second_wind.refuse_death) are not tappable buttons.
      // Offering them as available zero-cost buttons is a trap: every tap
      // narrated a refusal while the old XP-before-dispatch order farmed
      // free levels. The automatic trigger path (maybeCheatDeath) never
      // goes through here, so this only affects the button.
      if (action.automatic) {
        return { ok: false, why: 'Automatic — triggers on its own.' };
      }
      // Check kcal
      if (cost.kcal && (s.kcal || 0) < cost.kcal) {
        return { ok: false, why: 'Need ' + cost.kcal + ' kcal.' };
      }
      // Check hp (leave at least 1)
      if (cost.hp && (s.health || 0) <= cost.hp) {
        return { ok: false, why: 'Too weak — need ' + (cost.hp + 1) + '+ HP.' };
      }
      // Check turn (combat only)
      if (cost.turn && !this.inCombat()) {
        return { ok: false, why: 'Needs a combat turn.' };
      }
      if (cost.turn && this.inCombat()) {
        var p = this.tbFighter('p');
        if (p && p.acted) {
          return { ok: false, why: 'Already acted this turn.' };
        }
      }
      // Per-action cooldown/usage checks are in the impls via state flags.
      // Here we do a generic "once per fight" check if the action declares it.
      // BREAK-IT R3: prechecks run here (button disabled state) AND in
      // useAbility before payment — a refused tap must never cost the turn.
      var preKey = abilityId + '.' + (action.id || '');
      var preFn = ABILITY_ACTION_PRECHECKS[preKey];
      if (preFn) {
        var preR = preFn(this, null);
        if (!preR.ok) return preR;
      }
      return { ok: true };
    },

    // _stanceHint: return a human-readable hint about a monster's likely next move.
    // Used by read_stance and read_fight. Generic fallback if no specific intel.
    // Returns a full sentence — both call sites only reach this on the KNOWN
    // path (pattern learned), so naming the attack is earned, not given.
    _stanceHint: function (m) {
      if (!m) return 'Something violent is coming — you can\'t tell what yet.';
      // Active telegraph (object form): name the incoming attack and its
      // timing. (HUNTER LOOP 2026-10-08: m.telegraph is an object for
      // telegraphed attacks — the old string-only check fell through to
      // 'something violent' even with a live telegraph, so read_stance named
      // nothing for every wave-2 monster mid-windup.)
      try {
        if (m.telegraph && typeof m.telegraph === 'object') {
          var an = m.telegraph.attackName || ((m.telegraph.pattern || {}).type);
          if (an) {
            var tl = m.telegraph.turnsLeft;
            var when = (tl != null) ? (tl <= 1 ? 'lands next beat' : 'lands in ' + tl + ' beats') : 'coming soon';
            return 'It\'s winding up ' + an + ' — ' + when + '.';
          }
        }
        if (m.nextMove) return 'It\'s about to ' + m.nextMove + '.';
        if (typeof m.telegraph === 'string' && m.telegraph) return 'It\'s about to ' + m.telegraph + '.';
      } catch (e) {}
      // Generic based on monster behavior flags.
      if (m.charging) return 'It\'s lining up a charge.';
      if (m.windingUp) return 'It\'s winding up something big.';
      // Learned patterns (codex): name what you know it can do, honestly
      // flagged as not-yet-incoming when nothing is telegraphed.
      try {
        var mid = (m.mdef && m.mdef.id) || null;
        var cx = mid && this.state.codex.monsters && this.state.codex.monsters[mid];
        var pats = cx && cx.patterns ? Object.keys(cx.patterns) : [];
        if (pats.length) {
          var pk = pats[0];
          var more = pats.length > 1 ? ' — and ' + (pats.length - 1) + ' other trick' + (pats.length > 2 ? 's' : '') : '';
          return 'Nothing\'s winding up yet — it\'s circling. You know its moves: ' + pk + ' (' + cx.patterns[pk] + ')' + more + '.';
        }
      } catch (e) {}
      return 'Something violent is coming — you can\'t tell what yet.';
    },

    // _applyAbilityActionMods: called from tbPlayerStrike to consume action flags.
    // Each flag is set by a useAbility() action and consumed here on the next strike.
    // Returns the modified damage. Narrates via say().
    _applyAbilityActionMods: function (d, p, t) {
      var s = this.state.scholar;

      // TAKE AIM: 2.5x, cannot miss. Consumed on use.
      if (s.aimBonus) {
        d = Math.round(d * s.aimBonus.mult);
        this.say('TAKE AIM: the shot lands exactly where you pictured it. ×' + s.aimBonus.mult + '.');
        delete s.aimBonus;
      }
      // DEAD AIM SHOT: 3x, ignores armor.
      if (s.deadAimShot) {
        d = Math.round(d * s.deadAimShot.mult);
        // Armor ignore is handled by setting a flag the armor block checks.
        s.ignoreArmorNext = true;
        this.say('DEAD AIM: one perfect shot. ×' + s.deadAimShot.mult + ', armor means nothing.');
        delete s.deadAimShot;
      }
      // AMBUSH: 2x -- they never saw it coming. (No dodge mechanic on the
      // player-strike path: monsters don't dodge strikes, so there is no
      // no-dodge flag to set. The fiction is the surprise, not a mechanic.)
      if (s.ambushReady) {
        d = Math.round(d * s.ambushReady.mult);
        this.say('AMBUSH: they never saw it coming. ×' + s.ambushReady.mult + '.');
        delete s.ambushReady;
      }
      // HAYMAKER: 2.5x, -30% accuracy (handled at roll time via flag).
      if (s.haymakerReady) {
        // HEAVY DAMAGE (wired 2026-10-07): combat.heavy_damage sharpens the
        // heavy swing for a brawler who holds the haymaker ability.
        var heavyMult = 1;
        try { heavyMult = this.modTarget('combat.heavy_damage', 1, {}); } catch (e) {}
        d = Math.round(d * s.haymakerReady.mult * heavyMult);
        this.say('HAYMAKER: a wild, devastating swing. ×' + s.haymakerReady.mult + '.' +
          (heavyMult !== 1 ? ' Heavy hands hit harder still (×' + heavyMult + ').' : ''));
        delete s.haymakerReady;
      }
      // TRADE OPEN: +50% for 3 attacks.
      if (s.tradeOpen && s.tradeOpen.attacksLeft > 0) {
        d = Math.round(d * (1 + s.tradeOpen.bonus));
        s.tradeOpen.attacksLeft--;
        this.say('TRADE OF BLOWS: the pain pays out. +' + Math.round(s.tradeOpen.bonus * 100) + '%. (' + s.tradeOpen.attacksLeft + ' left.)');
        if (s.tradeOpen.attacksLeft <= 0) delete s.tradeOpen;
      }
      // SETTLE DEBT: flat bonus from damage taken.
      if (s.settleDebtBonus) {
        d += s.settleDebtBonus;
        this.say('SETTLE THE DEBT: +' + s.settleDebtBonus + ' from everything you endured.');
        delete s.settleDebtBonus;
      }
      // RAGE: +100% while active.
      if (s.rageActive && s.rageActive.rounds > 0) {
        d = Math.round(d * s.rageActive.dmgMult);
        s.rageActive.rounds--;
        if (s.rageActive.rounds <= 0) {
          delete s.rageActive;
          this.say('The rage burns out. You\'re yourself again — shaking, but yourself.');
        }
      }
      // NEXT STRIKES (god-path 2026-10-14): Stoke (furnace) and Back from the
      // Brink (undying) load a multiplier for the next N strikes (godpath.js).
      if (s._nextStrikes && s._nextStrikes.n > 0) {
        d = Math.round(d * s._nextStrikes.mult);
        var _brink = (_g.Scattering || {}).buildarounds;
        if (s._nextStrikes.back && _brink && _brink.swung) _brink.swung(this, { id: this.villagerId, isPlayer: true, fighter: p }, 'back_from_the_brink', s._nextStrikes.mult / s._nextStrikes.back);
        s._nextStrikes.n--;
        this.say(s._nextStrikes.label + ': ×' + s._nextStrikes.mult + (s._nextStrikes.n > 0 ? ' (' + s._nextStrikes.n + ' left).' : '.'));
        if (s._nextStrikes.n <= 0) delete s._nextStrikes;
      }
      // ONE PERSON ARMY (wired 2026-10-07): the synergy's modifiers fire here.
      // Outnumbered (2+ living foes): bonus scales the strike. Alone with a
      // single foe and no allies standing: solo damage. Needs a live fight.
      try {
        var _f = this.tbfight;
        if (_f && !_f.over && _f.fighters) {
          var foes = 0, allies = 0;
          for (var _i = 0; _i < _f.fighters.length; _i++) {
            var _w = _f.fighters[_i];
            if (!_w || !_w.alive) continue;
            if (_w.kind === 'monster' || _w.kind === 'hostile') foes++;
            else if (_w !== p) allies++;
          }
          if (foes >= 2) {
            var _ob = this.modTarget('combat.outnumbered_bonus', 0, {});
            if (_ob) {
              d = Math.round(d * (1 + _ob));
              this.say('ONE PERSON ARMY: surrounded — good. +' + Math.round(_ob * 100) + '% for the crowd.');
            }
          } else if (foes >= 1 && allies === 0) {
            var _sm = this.modTarget('combat.solo_damage', 1, {});
            if (_sm !== 1) {
              d = Math.round(d * _sm);
              this.say('ONE PERSON ARMY: alone in it — ×' + _sm + '. The whole army, in one body.');
            }
          }
        }
      } catch (e) {}
      return d;
    },

    // _applyAbilityDefenseMods: called when the player takes damage.
    // Checks braceActive and other defensive flags.
    _applyAbilityDefenseMods: function (dmg, source) {
      var s = this.state.scholar;
      // UNSTOPPABLE (wired 2026-10-07): combat.damage_taken — pain is
      // information; you read it and keep moving. Passive while held. First.
      try {
        var _dtm = this.modTarget('combat.damage_taken', 1, {});
        if (_dtm !== 1) dmg = Math.round(dmg * _dtm);
      } catch (e) {}
      // BRACE: 60% reduction. (Knockdown clause removed 2026-10-07: no
      // knockdown mechanic exists in src/js — the text no longer promises it.)
      if (s.braceActive) {
        var reduced = Math.round(dmg * (1 - s.braceActive.reduce));
        this.say('BRACE: you take it on the shoulder, rolling with it. ' + dmg + ' → ' + reduced + '.');
        delete s.braceActive;
        return reduced;
      }
      return dmg;
    },

    // _legacyActivatables: the OLD hardcoded activatable abilities that don't
    // yet have actions arrays in abilities.json. Kept for backward compat
    // until they're migrated to data. Each maps to useAbility when migrated.
    _legacyActivatables: function () {
      var s = this.state.scholar;
      var out = [];
      var has = function (id) { return G.hasAbility(id); }.bind(this);
      // NOTE: 'this' binding — use arrow or bind carefully.
      var self = this;
      var hasAb = function (id) { return self.hasAbility(id); };

      if (hasAb('blood_magic')) {
        var bc = this.hasSynergy('crimson_circuit') ? 7 : 10;
        // BLOOD-PRICE CAP (Steve 2026-10-08, break-it): 2/day part — the body
        // must knit. WOUND (forager run): the cut is missing mass — max HP
        // drops while open, knits ~10/night, body refuses past 50 wound.
        // See game.js _activateAbilityInner 'blood_magic'.
        var bpKey = s.day + '-' + this.dayPart;
        var bpUses = (s.bloodPriceDayPart === bpKey) ? (s.bloodPriceUses || 0) : 0;
        var bpCapped = bpUses >= 2;
        var bpWoundRefused = (s.bloodPriceWound || 0) >= 50;
        var bpAvail = !bpCapped && !bpWoundRefused && (s.health || 0) > bc;
        out.push({
          abilityId: 'blood_magic', actionId: null, id: 'blood_magic',
          target: 'self', name: 'Blood Price',
          desc: 'Spend ' + bc + ' HP to gain 500 kcal. Also reduces maximum HP until you recover 10 per night. Twice each part of the day; unavailable at 50 wound damage.',
          available: bpAvail,
          // BAR-WHY: an enabled row carries no refusal sentence; the reason
          // appears only when the button is actually disabled.
          why: bpAvail ? null : (bpCapped ? 'Used twice this part of the day.' : (bpWoundRefused ? 'Recover wound damage overnight before using again.' : 'Need at least ' + (bc + 1) + ' HP.'))
        });
      }
      if (hasAb('time_skip')) {
        // TIME-SKIP GATE (Steve 2026-10-08, break-it food run): 1/day — the
        // old "Ages you 1 day" cost was fictional (ageDebt was write-only).
        var tsUsed = s.timeSkipDay === s.day;
        out.push({
          abilityId: 'time_skip', actionId: null, id: 'time_skip',
          target: 'none', name: 'Time Skip',
          desc: 'Skip to the next part of the day instantly. Time passes — food spoils forward, calories burn, the world moves without you. 1/day.',
          available: !tsUsed, why: tsUsed ? 'Used today.' : null
        });
      }
      if (hasAb('dowsing')) out.push({
        abilityId: 'dowsing', actionId: null, id: 'dowsing',
        target: 'none', name: 'Dowse',
        desc: 'A forked stick pulls toward the nearest water you haven\'t found, if it is within a walk.', available: true
      });
      if (hasAb('echo_location')) out.push({
        abilityId: 'echo_location', actionId: null, id: 'echo_location',
        target: 'none', name: 'Echo-locate',
        desc: 'Clap once: sense the 3x3 around you. 1/day.',
        available: s.echoDay !== s.day, why: s.echoDay === s.day ? 'Used today.' : null, combat: true
      });
      if (hasAb('field_medicine')) {
        var used = s.fieldMedDayPart === (s.day + '-' + this.dayPart);
        var medicineDesc = 'Restore up to 20 HP. Once each part of the day.';
        if (this.feastedActive && this.feastedActive() && this.feastedForm) {
          var medicineTwist = this.feastedForm('field_medicine', null).twist;
          if (medicineTwist && medicineTwist.kind === 'heal_bonus') {
            var medicineBonus = Math.round(20 * medicineTwist.pct / 100);
            medicineDesc = 'Restore up to ' + (20 + medicineBonus) + ' HP (20 treatment + ' + medicineBonus + ' feast bonus). Once each part of the day.';
          }
        }
        if ((s.bloodPriceWound || 0) > 0) medicineDesc += ' Cannot restore maximum HP lost to Blood Price; it recovers 10 per night.';
        var fmAvail = !used && (s.health || 0) < this.maxHealth();
        out.push({
          abilityId: 'field_medicine', actionId: null, id: 'field_medicine',
          target: 'self', name: 'Field Medicine',
          desc: medicineDesc,
          available: fmAvail,
          why: fmAvail ? null : (used ? 'Used this part of the day.' : 'Already at full health.'), combat: true
        });
      }
      if (hasAb('herbal_remedy')) {
        var sick = (s.diseases || []).length > 0;
        var hrAvail = sick && s.herbalDay !== s.day;
        out.push({
          abilityId: 'herbal_remedy', actionId: null, id: 'herbal_remedy',
          target: 'self', name: 'Herbal Remedy',
          desc: 'Treat illness: cure some diseases and reduce symptoms of others. Some require a diagnosis first. Once per day.',
          available: hrAvail,
          why: hrAvail ? null : (!sick ? 'Not sick.' : 'Used today.')
        });
      }
      if (hasAb('purify')) {
        var pr = self.purifyReach(), pfDoes = [pr.self ? 'the poison in you' : '', pr.creek ? 'the creek water in you' : '', pr.beside ? (pr.beside.creek ? 'the creek water in ' : 'the poison in ') + pr.beside.name : '', pr.bottles ? 'the creek water you carry' : '', pr.cistern ? 'the creek water in the cistern' : ''].filter(Boolean);
        var pfAvail = pfDoes.length > 0 && s.purifyDay !== s.day;
        out.push({
          abilityId: 'purify', actionId: null, id: 'purify',
          target: 'self', name: 'Purify',
          desc: 'Use magic to clear ' + (pfDoes.length ? pfDoes.join(', and ') : 'poison') + '. Once per day.',
          available: pfAvail,
          why: pfAvail ? null : (!pfDoes.length ? 'Nothing here to clear.' : 'Used today.')
        });
      }
      if (hasAb('compost_king')) {
        var rot = self.rotToBury() >= 0, fed = !!self.playerTile().compost;
        out.push({
          abilityId: 'compost_king', actionId: null, id: 'compost_king',
          target: 'none', name: 'Bury Spoiled Food',
          desc: 'Bury food that has gone bad. From now on, this ground gives 10% more when you gather here.',
          available: rot && !fed, why: !rot ? 'You carry nothing that has gone bad.' : fed ? 'This ground is already fed.' : null
        });
      }
      // RED HUNGER (Steve 2026-10-09): pipeline shortcut, not a free lunch.
      if (hasAb('cannibal_frenzy')) {
        var dc2 = (typeof Game !== 'undefined' && Game.nearButcherableCorpse) ? Game.nearButcherableCorpse() : null;
        out.push({
          abilityId: 'cannibal_frenzy', actionId: null, id: 'cannibal_frenzy',
          target: 'self', name: 'Feed the Red Hunger',
          desc: 'Butcher the dead nearby and feed on the spot — all the usual costs apply.',
          available: !!dc2, why: dc2 ? null : 'No butcherable dead within reach.'
        });
      }
      return out;
    }
  };

  // =========================================================================
  // ACTION IMPLEMENTATIONS
  // Each key is "abilityId.actionId". The function receives (game, target).
  // Must narrate via game.say(). Return true on success, false on failure.
  // Costs are already paid by useAbility() before dispatch.
  // =========================================================================
  // PER-FIGHT PRECHECKS (break-it r3): several combat actions refuse when
  // already used (or unusable) this fight — but the refusal lived INSIDE the
  // impl, AFTER payActionCost, so the tap spent the turn (and kcal/hp) on a
  // known no-op. Same class as round-1's unwired turn-eaters. Prechecks run
  // BEFORE payment in useAbility, and drive the button's disabled state via
  // _actionAvailable. Each receives (game, target); returns {ok, why}.
  // ONCE-A-DAY DAY-ROLL PREDICTOR (sim-onceaday-b 2026-10-27): the
  // challenge/posture impls check their flag against the POST-payment
  // day, and payment for these social actions is a time cost
  // (time_min -> ticks via COST_HANDLERS.time_min: max(1, round(min/2))).
  // tickAction rolls the day iff dayTicks + ticks >= TICKS_PER_DAY, and
  // no-ops entirely under a fight or a nested tick (and never rolls when
  // the game is over). Mirror that exactly and return the day the impl
  // will see. Pure reads only. Returns null when the action def cannot
  // be read at all — the caller then passes through rather than
  // guessing a refusal (a guessed refusal could regress a success;
  // a pass-through preserves baseline behaviour).
  function _onceADayPostPaymentDay(game, abilityId, actionId) {
    var s = game.state && game.state.scholar;
    if (!s || typeof s.day !== 'number') return null;
    var ticks = 0;
    try {
      var def = game.abilityActionDef(abilityId, actionId);
      if (!def || !def.action) return null;
      var cost = def.action.cost || {};
      if (typeof cost.time_min === 'number' && isFinite(cost.time_min))
        ticks = Math.max(1, Math.round(cost.time_min / 2));
    } catch (e) { return null; }
    if (game.tbfight || game._ticking || game.over) return s.day;
    var perDay = (game.TIME && game.TIME.TICKS_PER_DAY) || 512;
    if (ticks > 0 && ((s.dayTicks || 0) + ticks) >= perDay) return s.day + 1;
    return s.day;
  }
  // Current local encounter only. Lifetime sightings are knowledge, not a
  // location/time record; they cannot establish a fresh trail on this ground.
  function _localAnimal(game) {
    var a = game.state.scholar.animal;
    return a && a.id && Number.isFinite(a.mx) && Number.isFinite(a.my) ? a : null;
  }
  function _animalSign(game, a) {
    var s = game.state.scholar, dx = a.mx - s.mx, dy = a.my - s.my;
    var distance = Math.max(Math.abs(dx), Math.abs(dy));
    var direction = (dy < 0 ? 'north' : dy > 0 ? 'south' : '') +
      (dx < 0 ? 'west' : dx > 0 ? 'east' : '');
    var def = (game.data.animals || []).find(function (x) { return x.id === a.id; });
    var name = def && game.encAnimalKnown(a.id) ? def.name : 'something';
    return name + (distance ? ', ' + distance + ' square' + (distance === 1 ? '' : 's') + ' ' + direction : ', right under your feet');
  }
  var ABILITY_ACTION_PRECHECKS = {
    'intimidating_presence.stare_down': function (game, target) {
      var m = target && game.tbFighter ? game.tbFighter(target) : null;
      if (m && m.alienPid && game.apStarePlan(m, 'p', game.apMenace()).does === 'nothing')
        return { ok: false, why: 'They have had that look from you. It will not hold them twice.' };
      return { ok: true };
    },
    'blood_trail.follow_blood': function (game) {
      var a = _localAnimal(game);
      return a && a.boltedOnce ? { ok: true } : { ok: false, why: 'No fleeing animal here to follow.' };
    },
    // THE READS ONLY SHOW WHEN THERE IS SOMETHING TO READ (sense review
    // 2026-12-17 #14; Steve: "Decisions, not chores." / "If you don't know,
    // it doesn't show."). hide: true keeps the read off the menus entirely
    // (activatableAbilities), so it is never pressed for practice alone.
    'animal_ken.read_beast': function (game) {
      var a = _localAnimal(game);
      if (!a || a.pstate === 'hiding') return { ok: false, why: 'No animal here to observe.', hide: true };
      if (game.encAnimalKnown && game.encAnimalKnown(a.id)) return { ok: false, why: 'You know this animal already.', hide: true };
      if (a.beastRead) return { ok: false, why: 'You have watched this one already.', hide: true };
      return { ok: true };
    },
    'game_sense.read_sign': function (game) {
      var a = _localAnimal(game);
      if (!a || a.pstate === 'hiding') return { ok: false, why: 'No fresh sign here to read.', hide: true };
      if (a.signRead) return { ok: false, why: 'You have read its sign already.', hide: true };
      return { ok: true };
    },
    'tracker.track': function (game) {
      var a = _localAnimal(game);
      if (!a || a.pstate === 'hiding') return { ok: false, why: 'No trail here to follow.', hide: true };
      if (a.pstate === 'winded') return { ok: false, why: 'Spent: it has nowhere left to run.', hide: true };
      if (a.tracked) return { ok: false, why: 'You have its line already.', hide: true };
      return { ok: true };
    },
    'patient_aim.clean_shot': function (game) {
      if (!_localAnimal(game)) return { ok: false, why: 'Nothing here to line up on.', hide: true };
      if (game.state.scholar.cleanShotReady) return { ok: false, why: 'The shot is lined up.', hide: true };
      return { ok: true };
    },
    'game_sense.read_stance': function (game) {
      var fid = game.tbfight ? game.tbfight.id : null;
      if (fid != null && game.state.scholar.stanceReadFight === fid)
        return { ok: false, why: 'Already read this fight.' };
      return { ok: true };
    },
    'trade_of_blows.settle_debt': function (game) {
      if (game.state.scholar.debtSettled)
        return { ok: false, why: 'Debt already settled this fight.' };
      if ((game.state.scholar.fightDamageTaken || 0) <= 0)
        return { ok: false, why: 'No damage taken this fight — nothing to cash in.' };
      return { ok: true };
    },
    'unbreakable.shake_off': function (game) {
      if (game.state.scholar.shakeOffUsed)
        return { ok: false, why: 'Already shaken off this fight.' };
      return { ok: true };
    },
    'war_cry.bellow': function (game) {
      // NO FOES (brawler break-it 2026-10-10): bellowing at an empty room
      // spent the turn + 30 kcal on a known no-op, then lied "they hold
      // their ground". Refuse before payment.
      var f = game.tbfight;
      if (!f || f.over) return { ok: false, why: 'No fight to bellow in.' };
      for (var i = 0; i < f.fighters.length; i++) {
        var m = f.fighters[i];
        if ((m.kind === 'monster' || m.kind === 'hostile') && m.alive && !m.fled)
          return { ok: true };
      }
      return { ok: false, why: 'No one left to bellow at.' };
    },
    'haymaker.throw_haymaker': function (game) {
      // WIND-UP IS LOADED (journey-endgame r6 2026-10-12): re-tapping
      // Haymaker while a wind-up is loaded silently overwrote it — the turn,
      // the 40 kcal, and the loaded 2.5x all burned for nothing, and a
      // policy that taps it every turn softlocked the fight (wind up
      // forever, never swing). Refuse before payment: swing to release it.
      if (game.state.scholar.haymakerReady)
        return { ok: false, why: 'Already wound up — swing to release it.' };
      return { ok: true };
    },
    'rage.unleash_rage': function (game) {
      // RAGE IS LIVE (sim-rageprecheck-b 2026-11-14, run
      // fleshout-loop-b-20261114T0330Z): re-pressing Unleash Rage while
      // the buff is live re-armed an unspent buff for a turn + 60 kcal —
      // 221/242 presses on the steeple check band were refreshes at
      // rounds=3, worst fight 32 presses. A policy-side guard (A) zeroed
      // competent (62 -> 0) but capable's fallback into competent's
      // fight code pressed a second time through a separate once-per-
      // fight map (117 -> 7), so no policy map can close it. The engine
      // is the single choke point — every caller goes through
      // useAbility — so refuse here, before payment, while any live
      // buff remains (rounds > 0; the engine counts STRIKES, and the
      // buff is deleted at 0 and at fight end). Strike to spend it.
      var ra = game.state.scholar.rageActive;
      if (ra && (ra.rounds || 0) > 0)
        return { ok: false, why: 'The red is already down — your next strikes are already doubled. Strike to spend it.' };
      return { ok: true };
    },
    'retribution.unleash': function (game) {
      // REFUSED TAPS COST NOTHING (2026-10-14): BA.unleash empties the
      // battery and takes the 25% self-hit, and the turn + 30 kcal are paid,
      // all BEFORE the impl looked for an adjacent enemy. Check the battery,
      // the fight and adjacency here, before anything is spent.
      var bs = (game.state.scholar && game.state.scholar.buildaround) || {};
      if ((bs.retribution || 0) < 10)
        return { ok: false, why: 'Nothing stored yet — block damage first, then serve it back.' };
      var f = game.tbfight;
      var p = game.tbFighter ? game.tbFighter('p') : null;
      if (!f || f.over || !p) return { ok: false, why: 'Retribution needs a fight to answer.' };
      for (var i = 0; i < f.fighters.length; i++) {
        var m = f.fighters[i];
        if ((m.kind !== 'monster' && m.kind !== 'hostile') || !m.alive || m.fled) continue;
        if (Math.max(Math.abs((m.mx || 0) - (p.mx || 0)), Math.abs((m.my || 0) - (p.my || 0))) <= 1) return { ok: true };
      }
      return { ok: false, why: 'No one adjacent to take it — the stored fury stays stored.' };
    },
    // CALM FROM ITS STATE (w12 2026-12-27): for the animal in front of you on
    // the hunt, never a person or a beast on a fight board. Nothing here: not
    // offered. An animal its state will not let settle: refused with that
    // read, before the beat is spent (encounters.js encCalmRead).
    'animal_ken.calm_beast': function (game) {
      var a = _localAnimal(game);
      if (!a || game.inCombat()) return { ok: false, why: 'Nothing here to calm.', hide: true };
      var r = game.encCalmRead ? game.encCalmRead(a) : null;
      if (!r) return { ok: false, why: 'Nothing here to calm.', hide: true };
      if (!r.settles) return { ok: false, why: r.why === 'starving' ? 'It is too hungry to settle.' : r.why === 'blood up' ? 'Its blood is up and its belly is not full: it will not settle.' : 'It is at ease already: nothing to calm.' };
      return { ok: true };
    },
    'field_dressing.dress_game': function (game, target) {
      // REFUSED TAPS COST NOTHING (hunter break-it 2026-10-08b): tapping
      // Field Dress with no carcass in the pack used to pay the 30-min /
      // 40-kcal cost and then fizzle. The no-carcass check runs here, before
      // payment, like the per-fight refusals above.
      // ROT (hunter break-it 2026-10-09): a turned carcass is refused here too —
      // dressing rot into dinner was the old impl's worst lie. The rot stays
      // for the pack's Clean path to discard; no cost is paid for a refusal.
      var inv = (game.state.scholar && game.state.scholar.inventory) || [];
      var rotten = false;
      for (var i = inv.length - 1; i >= 0; i--) {
        var it = inv[i];
        if (it && it.foodKind === 'meat' && it.foodState === 'carcass' && !it.charred) {
          if (game.isSpoiled(it)) { rotten = true; continue; }
          return { ok: true };
        }
      }
      if (rotten) return { ok: false, why: 'That carcass has turned — maggots, smell, the whole sad story. Dressing rot doesn\'t make dinner. Beyond dressing.' };
      return { ok: false, why: 'No game to dress. Hunt or trap something first, then break it down clean.' };
    },
    // ---- BREAK-IT ABILITIES 2026-10-10: prechecks for the newly wired ----
    'molt.shed_skin': function (game) {
      var s = game.state.scholar;
      var week = Math.floor((s.day || 0) / 7);
      var uses = (s.moltWeek === week) ? (s.moltUses || 1) : 0;
      var max = game.hasSynergy('refuses_death') ? 2 : 1;
      if (uses >= max) return { ok: false, why: 'Already molted this week.' };
      return { ok: true };
    },
    'scream_cheese.scream': function (game) {
      var s = game.state.scholar;
      if (s.screamDay === s.day) return { ok: false, why: 'Your throat is raw. No scream left today.' };
      var f = game.tbfight;
      if (!f || f.over) return { ok: false, why: 'No fight to scream in.' };
      for (var i = 0; i < f.fighters.length; i++) {
        var m = f.fighters[i];
        if (m.kind === 'monster' && m.alive && !m.fled) return { ok: true };
      }
      return { ok: false, why: 'Nothing left to scream at.' };
    },
    'pocket_sand.throw_sand': function (game) {
      var f = game.tbfight;
      if (!f || f.over) return { ok: false, why: 'No fight to throw sand in.' };
      for (var i = 0; i < f.fighters.length; i++) {
        var m = f.fighters[i];
        if (m.kind === 'monster' && m.alive && !m.fled) return { ok: true };
      }
      return { ok: false, why: 'Nothing left to blind.' };
    },
    // ---- CONTROL-ABILITIES 2026-10-14 (Steve: control verbs are ABILITIES,
    // not basic actions) ----
    'shoulder_check.shove': function (game) {
      var f = game.tbfight;
      if (!f || f.over) return { ok: false, why: 'No fight to shove in.' };
      var p = game.tbFighter ? game.tbFighter('p') : null;
      var isC = function (m) { return ((m.stunned || 0) > 0 || (m._frozen || 0) > 0 || (m._bound || 0) > 0 || (m.blind || 0) > 0 || (m.hesitate || 0) > 0); };
      for (var i = 0; i < f.fighters.length; i++) {
        var m = f.fighters[i];
        if ((m.kind !== 'monster' && m.kind !== 'hostile') || !m.alive || m.fled) continue;
        if (!isC(m)) continue;
        if (p && Math.max(Math.abs(m.mx - p.mx), Math.abs(m.my - p.my)) <= 1 && (game.fighterSize(m) || 1) <= 1) return { ok: true };
      }
      return { ok: false, why: 'No controlled monster in reach. (Needs: stunned/rooted/bound/blinded/hesitating, adjacent, size-1.)' };
    },
    'hogtie.bind': function (game) {
      var f = game.tbfight;
      if (!f || f.over) return { ok: false, why: 'No fight to tie up in.' };
      var p = game.tbFighter ? game.tbFighter('p') : null;
      var isC = function (m) { return ((m.stunned || 0) > 0 || (m._frozen || 0) > 0 || (m.blind || 0) > 0 || (m.hesitate || 0) > 0); };
      for (var i = 0; i < f.fighters.length; i++) {
        var m = f.fighters[i];
        if ((m.kind !== 'monster' && m.kind !== 'hostile') || !m.alive || m.fled) continue;
        if (!isC(m)) continue;
        if (p && Math.max(Math.abs(m.mx - p.mx), Math.abs(m.my - p.my)) <= 1 && (game.fighterSize(m) || 1) <= 1) return { ok: true };
      }
      return { ok: false, why: 'No controlled monster in reach. (Needs: stunned/rooted/blinded/hesitating, adjacent, size-1, and rope.)' };
    },
    'come_get_some.goad': function (game) {
      var f = game.tbfight;
      if (!f || f.over) return { ok: false, why: 'No fight to goad in.' };
      var p = game.tbFighter ? game.tbFighter('p') : null;
      for (var i = 0; i < f.fighters.length; i++) {
        var m = f.fighters[i];
        if ((m.kind !== 'monster' && m.kind !== 'hostile') || !m.alive || m.fled) continue;
        if ((m.blind || 0) <= 0) continue;
        if (p && Math.max(Math.abs(m.mx - p.mx), Math.abs(m.my - p.my)) <= 3) return { ok: true };
      }
      return { ok: false, why: 'No blinded monster within earshot (3 tiles).' };
    },
    // ---- ABILITY-GAPS 2026-10-14 ----
    'static_toss.toss': function (game) {
      var f = game.tbfight;
      if (!f || f.over) return { ok: false, why: 'No fight to throw static in.' };
      if (game.state.scholar._staticTossed) return { ok: false, why: 'Static spent this fight.' };
      return { ok: true };
    },
    'cheese_wheel.hurl': function (game) {
      var f = game.tbfight;
      if (!f || f.over) return { ok: false, why: 'No fight to hurl cheese in.' };
      if (game.state.scholar._cheeseWheelDay === (game.state.scholar.day || 0)) return { ok: false, why: 'Cheese wheel spent today.' };
      return { ok: true };
    },
    'bird_strike.call': function (game) {
      var f = game.tbfight;
      if (!f || f.over) return { ok: false, why: 'No fight for the birds.' };
      return { ok: true };
    },
    'tripwire.string': function (game) {
      var f = game.tbfight;
      if (!f || f.over) return { ok: false, why: 'No fight to wire.' };
      if (f._tripwireSet) return { ok: false, why: 'Wire already strung.' };
      return { ok: true };
    },
    'turncoat.persuade': function (game) {
      var f = game.tbfight;
      if (!f || f.over) return { ok: false, why: 'No fight to mediate.' };
      var n = f.fighters.filter(function (m) { return m.kind === 'monster' && m.alive && !m.fled; }).length;
      if (n < 2) return { ok: false, why: 'Needs 2+ monsters.' };
      return { ok: true };
    },
    'freeze_tag.tag': function (game) {
      var f = game.tbfight;
      if (!f || f.over) return { ok: false, why: 'No fight to play tag in.' };
      return { ok: true };
    },
    'green_thumb.ask': function (game) {
      var day = game.state.scholar.day || 0;
      if (game.state.scholar._askPlantsDay === day) return { ok: false, why: 'The plants have told you enough today.' };
      return { ok: true };
    },
    'grave_robber.rob_grave': function (game) {
      // GRAVE GATE (w10 2026-12-27): a body already stripped is not offered
      // and not charged for. lootCorpse refused it after the 20 minutes were
      // paid ("Nothing left worth taking"); the vile-need panel saw 97 such
      // refusals. Same for a body whose first thing your pack can't take:
      // takeAll stops at the first item that doesn't fit.
      var r = _graveRobberReach(game);
      if (r.corpse) return { ok: true };
      if (r.heavy) return { ok: false, why: 'Your pack can\'t take what\'s on the body.' };
      if (r.stripped) return { ok: false, why: 'The body here is already stripped.' };
      return { ok: false, why: 'No body in reach to rob.' };
    },
    'mediator.mediate_dispute': function (game) {
      var v = game.state.village;
      var cs = ((v || {}).conflicts || []).filter(function (x) { return !x.resolved && x.known; });
      if (!cs.length) return { ok: false, why: 'No open disputes.' };
      return { ok: true };
    },
    'leech.leech_stance': function (game) {
      var f = game.tbfight;
      if (!f || f.over) return { ok: false, why: 'No fight to stand in.' };
      for (var i = 0; i < f.fighters.length; i++) {
        var m = f.fighters[i];
        if ((m.kind === 'villager' || m.kind === 'hostile') && m.alive && !m.fled) return { ok: true };
      }
      return { ok: false, why: 'No one here to shield.' };
    },
    'intimidating_presence.stare_down': function (game, target) {
      // Refused before the turn is paid: a mast has no nerve to lose.
      var m = target && game.tbFighter ? game.tbFighter(target) : null;
      if (m && game.tbUnmoved && game.tbUnmoved(m)) return { ok: false, why: 'There is nothing in ' + m.name + ' to frighten. Nothing spent.' };
      return { ok: true };
    },
    'peacemaker.walk_in': function (game) {
      var f = game.tbfight;
      if (!f || f.over) return { ok: false, why: 'No fight to walk into.' };
      var any = false;
      for (var i = 0; i < f.fighters.length; i++) {
        var m = f.fighters[i];
        if (m.kind !== 'monster' || !m.alive || m.fled) continue;
        // Talk ends a FIGHT, so it needs everyone in it able to listen.
        if (game.tbUnmoved && game.tbUnmoved(m)) return { ok: false, why: 'There is no one in ' + m.name + ' to talk to. Nothing spent.' };
        any = true;
      }
      return any ? { ok: true } : { ok: false, why: 'Nothing left to talk down.' };
    },
    'peacemaker.make_friends': function (game) {
      var v = game.state.village;
      var cs = ((v || {}).conflicts || []).filter(function (x) { return !x.resolved && x.known; });
      if (!cs.length) return { ok: false, why: 'No tense situations.' };
      return { ok: true };
    },
    'water_breathing.dive_deep': function (game) {
      var tile = game.tileAt(game.map.px, game.map.py);
      var tt = tile && tile.type;
      if (tt !== 'creek' && tt !== 'wetland') return { ok: false, why: 'Need a creek or wetland under you.' };
      var s = game.state.scholar;
      // DAY-ROLL-AWARE (sim-divedeep-fix-b 2026-10-28): the impl keys the
      // once-per-tile-per-day flag on the POST-payment day, and dive costs
      // time_min 30 -> 15 ticks, so a tap at dayTicks >= 497 rolls the day.
      // A pre-payment-day comparison refuses a tap the impl would accept
      // as tomorrow's dive — the same class onceaday-b fixed for
      // challenge/posture. Predict the post-payment day the same way;
      // null (def unreadable) falls back to the pre-payment day, which
      // preserves baseline behaviour rather than guessing a refusal.
      var postDay = _onceADayPostPaymentDay(game, 'water_breathing', 'dive_deep');
      var dayKey = (postDay === null) ? s.day : postDay;
      var key = game.map.px + ',' + game.map.py + ':' + dayKey;
      if (s.diveDayTiles && s.diveDayTiles[key]) return { ok: false, why: 'Already worked this water today.' };
      return { ok: true };
    },
    // ---- REFUSALPRECHECK 2026-10-27 (sim-refusalprecheck-b): the three
    // post-payment refusals now refuse BEFORE payment, like the five
    // above. Each mirrors its impl's WORLD-STATE condition exactly
    // (audience resolution, kill record) — code, not narration: no
    // liveness check, no target-type validation for trophy mark.
    // ONCE-A-DAY (sim-onceaday-b 2026-10-27): the once-a-day flags ARE
    // now prechecked, but DAY-ROLL-AWARE, not flag===day. The impl
    // checks them against the POST-payment day, so a boundary tap
    // (payment rolls the day) is that new day's dare/posture and
    // succeeds — a naive pre-payment flag===day check would refuse a
    // tap the impl accepts. Each entry below refuses only when the
    // flag equals _onceADayPostPaymentDay's predicted post-payment
    // day. Non-boundary taps (payment cannot roll the day) now refuse
    // before payment: no ticks, no kcal tier burn. The why strings
    // reuse the impls' refusal sentences so the narrated refusal is
    // unchanged; useAbility appends ' (action name)' as usual.
    'war_cry.challenge': function (game, target) {
      var v = game.state.village;
      var vid = target;
      if (!vid) {
        try {
          var convos = (v && v.conv) || {};
          for (var cid in convos) {
            if (!convos[cid] || !convos[cid].active) continue;
            if ((v.roster || []).indexOf(cid) < 0 || cid === game.villagerId) continue;
            // LIVENESS (sim-liveness-b 2026-10-28): a dead conversation
            // partner is not an audience — skip them, don't resolve to them.
            var _cp = null;
            try { _cp = game.getPerson ? game.getPerson(cid) : null; } catch (e2) {}
            if (_cp && _cp.dead) continue;
            vid = cid; break;
          }
        } catch (e) {}
      }
      var onRoster = vid && (v.roster || []).indexOf(vid) >= 0 && vid !== game.villagerId;
      // LIVENESS (sim-liveness-b 2026-10-28): an explicit dead-flag target
      // is not "alive", so it refuses with the same audience sentence.
      var _deadTarget = false;
      try { var _pp = game.getPerson ? game.getPerson(vid) : null; _deadTarget = !!(_pp && _pp.dead); } catch (e) {}
      if (!onRoster || _deadTarget) return { ok: false, why: 'A challenge needs someone to challenge — and they have to be here, alive, and one of yours. Talk to them first.' };
      var postDay = _onceADayPostPaymentDay(game, 'war_cry', 'challenge');
      if (postDay !== null && game.state.scholar.challengeDay === postDay)
        return { ok: false, why: 'You already threw down a challenge today. The village is still talking about it — another one just looks desperate.' };
      return { ok: true };
    },
    'intimidating_presence.end_it_before': function (game, target) {
      var v = game.state.village;
      var vid = target;
      if (!vid) {
        try {
          var convos = (v && v.conv) || {};
          for (var cid in convos) {
            if (!convos[cid] || !convos[cid].active) continue;
            if ((v.roster || []).indexOf(cid) < 0 || cid === game.villagerId) continue;
            // LIVENESS (sim-liveness-b 2026-10-28): a dead conversation
            // partner is not an audience — skip them, don't resolve to them.
            var _cp2 = null;
            try { _cp2 = game.getPerson ? game.getPerson(cid) : null; } catch (e2) {}
            if (_cp2 && _cp2.dead) continue;
            vid = cid; break;
          }
        } catch (e) {}
      }
      var onRoster = vid && (v.roster || []).indexOf(vid) >= 0 && vid !== game.villagerId;
      // LIVENESS (sim-liveness-b 2026-10-28): an explicit dead-flag target
      // is not "alive", so it refuses with the same audience sentence.
      var _deadTarget2 = false;
      try { var _pp2 = game.getPerson ? game.getPerson(vid) : null; _deadTarget2 = !!(_pp2 && _pp2.dead); } catch (e) {}
      if (!onRoster || _deadTarget2) return { ok: false, why: 'Posturing needs an audience — someone whose dispute you are ending. Talk to them first.' };
      var postDayP = _onceADayPostPaymentDay(game, 'intimidating_presence', 'end_it_before');
      if (postDayP !== null && game.state.scholar.postureDay === postDayP)
        return { ok: false, why: 'You already threw your weight around today. Doing it twice makes you the bully, not the legend.' };
      return { ok: true };
    },
    'trophy_room.mark': function (game, target) {
      var kills = game.state.villageSlain || {};
      var types = Object.keys(kills).filter(function (k) { return kills[k] > 0; });
      if (!types.length) return { ok: false, why: 'Trophy Room: no kills recorded yet — hunt something first, then mark it.' };
      var BAp = (_g.Scattering || {}).buildarounds;
      if (BAp && !BAp.trophyPick(game)) return { ok: false, why: 'Everything you could hang there is already on the wall today.' };
      return { ok: true };
    },
  };
  // _graveRobberCorpse: nearest unburied corpse in reach (same node,
  // adjacent cell) — the same reach rule lootCorpse enforces. Shared by the
  // grave_robber.rob_grave precheck (refuse before payment) and impl.
  // GRAVE GATE (w10 2026-12-27): only a body with something left on it,
  // whose first remaining thing fits your pack, counts. _graveRobberReach
  // says why none does, for the button.
  function _graveRobberCorpse(game) { return _graveRobberReach(game).corpse; }
  function _graveRobberLeft(c) {
    var out = [];
    var items = (c && c.items) || [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it && (it.units == null ? 1 : it.units) > 0) out.push(it);
    }
    return out;
  }
  function _graveRobberReach(game) {
    var res = { corpse: null, stripped: false, heavy: false };
    var corpses = [];
    try { corpses = game.corpses() || []; } catch (e) { console.warn('[grave_robber] corpses', e); return res; }
    var s = game.state.scholar;
    var px = game.map.px, py = game.map.py;
    for (var i = 0; i < corpses.length; i++) {
      var c = corpses[i];
      if (!c || c.buried) continue;
      var n = c.node || {};
      if (n.x !== px || n.y !== py) continue;
      // R52 FIX (journey-deepening r52, same falsy-0 class as r51's
      // corpses.js fix): 0 is a real edge cell. (c.my || 0) already keeps
      // 0 and is left alone.
      if (Math.max(Math.abs((c.mx ?? 4) - (s.mx ?? 4)), Math.abs((c.my || 0) - (s.my ?? 4))) > 1) continue;
      var left = _graveRobberLeft(c);
      if (!left.length) { res.stripped = true; continue; }
      if (typeof game.canCarry === 'function' && !game.canCarry(left[0].kg || 0.3)) { res.heavy = true; continue; }
      res.corpse = c;
      return res;
    }
    return res;
  }
  var ABILITY_ACTION_IMPLS = {

    // ---- HUNTER ----

    'game_sense.read_sign': function (game, target) {
      // READ SIGN DOES SOMETHING (sense review 2026-12-17 #14): fresh sign
      // tells how this animal lives. A habit you did not know goes in the
      // codex (codex.animalHabits; its cue shows from now on,
      // encHabitKnown); a habit you knew tells you where it feeds and which
      // way it watches, so you come at it from its blind side: it notices you
      // less (awareness -0.2). Once an encounter.
      var a = _localAnimal(game);
      if (!a) { game.say('No fresh local trail you can read. Earlier sightings do not tell you what is here now. (Read Sign)'); return false; }
      a.signRead = true;
      var head = 'You crouch, reading the ground. Fresh sign of ' + _animalSign(game, a) + '. ';
      if (!(game.encHabitKnown && game.encHabitKnown(a.id))) {
        var cx = game.state.codex = game.state.codex || {};
        cx.animalHabits = cx.animalHabits || {};
        cx.animalHabits[a.id] = (game.state.scholar || {}).day || 1;
        var cue = game.encAnimalCue ? game.encAnimalCue(a.id) : null;
        game.say(head + 'The sign tells you how it lives' + (cue ? ': ' + cue : '.') + ' (Read Sign: habit noted)');
        return true;
      }
      var before = a.aware == null ? 0.6 : a.aware;
      a.aware = Math.max(0, before - 0.2);
      game.say(head + 'Where it fed, which way it watches: you take its blind side. It notices you less. (Read Sign)');
      return true;
    },

    'game_sense.read_stance': function (game, target) {
      // Once per fight: reveal monster's likely next move (knowledge-gated).
      var s = game.state.scholar;
      // NULL-GUARD (hunter loop 2026-10-07): tbfight.id must exist for the
      // once-per-fight check — undefined===undefined made the FIRST read of
      // every fight claim "already read". (tbfight.id is now set at creation,
      // but old saves / odd states still guard here.)
      var fid = game.tbfight ? game.tbfight.id : null;
      if (fid != null && s.stanceReadFight === fid) {
        game.say('You\'ve already read this fight. Trust what you saw. (Read Stance — once per fight.)');
        return false;
      }
      s.stanceReadFight = fid;
      // Pick the first alive monster as the read target.
      var m = game.tbFighter(target);
      if (!m && game.tbfight) {
        for (var fi = 0; fi < game.tbfight.fighters.length; fi++) {
          var cand = game.tbfight.fighters[fi];
          if (cand.kind === 'monster' && cand.alive) { m = cand; break; }
        }
      }
      if (!m) {
        game.say('No enemy to read. (Read Stance)');
        return false;
      }
      // Knowledge-gated: only reveal if the pattern is known.
      var mid = (m.mdef && m.mdef.id) || 'unknown';
      var known = false;
      try { known = game.tbPatternKnown(mid); } catch (e) {}
      if (known) {
        game.say('You read its weight, its breath, the set of its shoulders. ' +
          game._stanceHint(m) + ' (Read Stance — pattern known.)');
      } else {
        game.say('You study it — the way it shifts, the tension coiling. You don\'t know this one well enough to read it yet. Keep watching. (Read Stance — pattern unknown.)');
      }
      return true;
    },

    'patient_aim.take_aim': function (game, target) {
      // Spend turn aiming. Next shot 2.5x, can't miss. Exposed.
      var s = game.state.scholar;
      s.aimBonus = { mult: 2.5, guaranteed: true, exposeTurns: 1 };
      game.say('You go still. Breath slows. The world narrows to the target. Next shot: 2.5x damage, cannot miss. But you\'re exposed — enemies hit easier until your next turn. (Take Aim)');
      return true;
    },

    'patient_aim.clean_shot': function (game, target) {
      // (Precheck: offered only with an animal here and the shot not yet
      // lined up: sense review 2026-12-17 #14.)
      // Hunting: line up the shot. The flag steadies the next hunting strike
      // (+0.25 chance, consumed in huntAnimal); a lined-up kill is narrated
      // clean. Cleared by startCombat — the moment doesn't survive a fight.
      var s = game.state.scholar;
      s.cleanShotReady = true;
      game.say('You settle in, waiting for the perfect angle. Your next hunting strike lands more reliably — and when it lands, it lands clean: no suffering. (Line Up Clean Shot)');
      return true;
    },

    'field_dressing.dress_game': function (game, target) {
      // Break down game: convert a carcass to usable meat + parts.
      var s = game.state.scholar;
      // Find the most recent unprocessed carcass in the pack. (Hunted game
      // lands in the inventory as foodCarcass — state.corpses is the
      // person/monster death ledger, which carries no meat.)
      var inv = s.inventory || [];
      var idx = -1;
      for (var i = inv.length - 1; i >= 0; i--) {
        var it = inv[i];
        if (it && it.foodKind === 'meat' && it.foodState === 'carcass' && !it.charred) { idx = i; break; }
      }
      if (idx === -1) {
        game.say('No game to dress. Hunt or trap something first, then break it down clean. (Field Dress)');
        return false;
      }
      var c = inv[idx];
      // ROT (hunter break-it 2026-10-09): belt-and-braces — the precheck
      // refuses rot before payment, but a carcass that turned mid-tap is
      // discarded honestly, never dressed.
      if (game.isSpoiled(c)) {
        game.say('The ' + c.name + ' went bad — maggots, smell, the whole sad story. Beyond dressing. You leave it for the flies. (Field Dress)');
        inv.splice(idx, 1);
        return false;
      }
      // NO DOUBLE-DIP (hunter loop 2026-10-07, reworked break-it 2026-10-10):
      // the hunt.meat_yield skill bonus applies exactly once, at the
      // conversion (carcassToMeat -> butcherYieldFrac): skill is waste
      // reduction, capped at 0.95 of the species-honest gross — never gross
      // inflation. Dressing converts the carcass to usable meat + parts; it
      // multiplies nothing, so it claims no multiplier in the text either
      // (hunter break-it 2026-10-08b: the old "(Field Dressing ×1.3)" line
      // implied the dress action applied the bonus — for trapped game it had
      // never applied at all).
      // SHARED PIPELINE (hunter break-it 2026-10-09): dress_game used to
      // convert the carcass to instant safe kcal on the scholar's bar — no
      // knife, no cooking, no trichinosis, rot accepted — while the card
      // promised "usable meat plus hide, sinew, bone" and delivered neither
      // meat nor parts. Now it runs the same carcassToMeat conversion as
      // cleanCarcass: honest portions, raw disease risk, trichinosis on
      // bear/boar/javelina, fat slabs, hide/bone parts. The ability's value
      // is the missing knife — a System edge, not a pipeline bypass. The
      // 30-min / 40-kcal action cost is paid by useAbility before dispatch.
      game.carcassToMeat(inv, idx, game.knowsTechnique('clean'));
      game.say('You work fast and clean — the carcass becomes honest portions, hide and bone and sinew kept. It\'s still raw: cook it, or preserve it. Spoils fast. (Field Dress)');
      try { game.audioEvent('animalButcher'); } catch (e) {}
      return true;
    },

    'tracker.track': function (game, target) {
      // TRACK READS ITS LINE (sense review 2026-12-17 #14): which way it runs
      // when a strike sends it off, from where you stand (food.js
      // preyBoltPreview, preyReaction's own rule). Once tracked, the hunt's
      // strike row says it as you move (fieldChoices.js), so you can stand
      // where its way out is blocked: a boxed-in animal hardly bolts.
      var a = _localAnimal(game);
      if (!a) { game.say('Cold ground. No fresh local trail you can read. (Track)'); return false; }
      a.tracked = true;
      var b = game.preyBoltPreview ? game.preyBoltPreview(a) : null;
      var line = !b ? 'Move carefully.'
        : b.boxed ? 'From here it is boxed in: struck, it has nowhere to run.'
        : b.scatter ? 'Right on top of it: struck, it would panic past you, any way it can.'
        : b.water ? 'It keeps to the water: struck, it dives.'
        : b.spent ? 'It is spent: it cannot run.'
        : b.dir ? 'Struck from here, it would bolt ' + b.dir + (b.edge ? ', to the edge of this place' : '') + '. Stand where that way is blocked and it can hardly run.'
        : 'Move carefully.';
      game.say('You follow the trail — ' + _animalSign(game, a) + '. ' + line + ' (Track)');
      return true;
    },

    'stalk.stalk_prey': function (game, target) {
      var s = game.state.scholar;
      // STALK CALMS (hunter loop 2026-10-07): the promise is "animals won't
      // flee your approach" — if an animal encounter is active, the slow
      // approach settles it. Its awareness drops, which flows straight into
      // the preyReaction flee roll. (The old stalkActive flag was set and
      // read by nothing — removed 2026-10-07; the awareness drop IS the
      // mechanism. The stalk passive stealth.move_silent is wired into the
      // preyReaction flee roll (food.js, via modTarget) for quiet movement
      // in general — holding stalk shaves the bolt chance beyond the aware
      // drop.)
      try {
        var a = s.animal;
        if (a) a.aware = Math.min(a.aware == null ? 0.6 : a.aware, 0.2);
      } catch (e) {}
      game.say('You become uninteresting. Just another shadow, just wind in grass. Animals won\'t flee your approach — until you act. (Stalk — once per approach.)');
      return true;
    },

    'blood_trail.follow_blood': function (game, target) {
      var a = _localAnimal(game);
      if (!a || !a.boltedOnce) { game.say('No fleeing animal here to follow.'); return false; }
      game.say('You pick up the fleeing animal\'s trail — ' + _animalSign(game, a) +
        (a.pstate === 'winded' ? '. It is winded.' : '. It is still in this area.') + ' (Follow fleeing prey)');
      return true;
    },

    'ambush.set_ambush': function (game, target) {
      var s = game.state.scholar;
      s.ambushReady = { mult: 2.0 };
      game.say('You pick your ground, settle your weight, and wait. Next attack: 2x damage — they never see it coming. (Ambush — prepared.)');
      return true;
    },

    'ambush.lay_wait': function (game, target) {
      var s = game.state.scholar;
      s.layWaitActive = true;
      game.say('You find the blind spot, the downwind side, the place they won\'t look. Your next animal encounter starts with you hidden. (Lay in Wait)');
      return true;
    },

    'animal_ken.read_beast': function (game, target) {
      // READ THE BEAST TEACHES IT (sense review 2026-12-17 #14): a long look
      // at an animal you do not know counts as meeting it once more
      // (codex.animalEncounters; three and you know it: name, habit, cue).
      // Offered only for an animal you do not know yet, once an encounter.
      var a = _localAnimal(game);
      if (!a) { game.say('No animal here to observe.'); return false; }
      a.beastRead = true;
      var posture = a.pstate === 'winded' ? 'winded — its sides are heaving' :
        a.pstate === 'bolt' ? 'fleeing — it is moving away from you' :
        a.aware >= 0.75 ? 'alert — it is watching your movements' : 'not yet alarmed by you';
      var cx = game.state.codex = game.state.codex || {};
      cx.animalEncounters = cx.animalEncounters || {};
      cx.animalEncounters[a.id] = (cx.animalEncounters[a.id] || 0) + 1;
      var knows = game.encAnimalKnown ? game.encAnimalKnown(a.id) : false;
      var def = (game.data.animals || []).find(function (x) { return x.id === a.id; });
      game.say('You watch how it moves, how it breathes. It is ' + posture + '. ' +
        (knows && def ? 'Now you know it: ' + def.name + '.' : 'You learn a little of how it lives.') + ' (Read the Beast)');
      return true;
    },

    'animal_ken.calm_beast': function (game) {
      // Calm spent on the animal in front of you (encounters.js encCalm): it
      // settles where it stands, or turns and leaves the ground.
      var a = _localAnimal(game);
      if (!a || !game.encCalm) { game.say('Nothing here to calm. (Calm)'); return false; }
      var r = game.encCalm();
      return !!(r && r.done);
    },

    'dead_aim.dead_aim_shot': function (game, target) {
      // One perfect shot: 3x, ignores armor, can't move.
      var s = game.state.scholar;
      s.deadAimShot = { mult: 3.0, ignoreArmor: true };
      // HONESTY (break-it combat r6 2026-10-09): "you cannot move this turn"
      // never touched moveLeft — plant the feet for real, then re-evaluate
      // the turn end (the gravity-well pattern: the turn may be over now).
      try {
        var pf = game.tbFighter && game.tbFighter('p');
        if (pf && game.tbfight && !game.tbfight.over) pf.moveLeft = 0;
      } catch (e) {}
      game.say('One breath. One shot. 3x damage, and armor won\'t save them. You plant your feet — you\'re not moving this turn. (Dead Aim — the shot is ready, strike to fire it.)');
      // BREAK-IT abilities 2026-10-10: this action costs {turn:true} and the
      // ability-actions framework spends the turn AFTER dispatch — the old
      // direct tbAfterPlayerAction() call here advanced the world twice per
      // tap (the monster acted twice). The framework owns the turn now.
      return true;
    },

    'iron_stomach.push_through': function (game, target) {
      var s = game.state.scholar;
      // EXPEDITION CLOCK (Steve 2026-10-07): was wall-clock Date.now() in a
      // game with no wall clock. Now lasts one day part, decremented in
      // advancePart; the food poison roll checks s.pushThroughParts.
      s.pushThroughParts = 1;
      game.say('Your gut clenches and settles. Poison, nausea, bad food — you\'ll push through it until the next part of the day. Your body tells itself a useful lie. (Push Through)');
      return true;
    },

    // ---- BRAWLER ----

    'trade_of_blows.open_trade': function (game, target) {
      var s = game.state.scholar;
      // HP cost already paid via cost: {hp: 10}
      // TRADE WINDOW (wired 2026-10-07): combat.trade_window extends how many
      // strikes the +50% window covers (3 base + modifier).
      var attacks = 3;
      try { attacks = 3 + game.modTarget('combat.trade_window', 0, {}); } catch (e) {}
      s.tradeOpen = { attacksLeft: attacks, bonus: 0.5 };
      game.say('You let one through — take the hit, feel where it lands. The pain focuses you. Your next ' + attacks + ' attacks deal +50% damage. (Open the Trade — the exchange rate favors the bold.)');
      return true;
    },

    'trade_of_blows.settle_debt': function (game, target) {
      var s = game.state.scholar;
      if (s.debtSettled) {
        game.say('The debt\'s already settled. No double-dipping. (Settle the Debt — once per fight.)');
        return false;
      }
      var taken = s.fightDamageTaken || 0;
      if (taken <= 0) {
        game.say('You haven\'t taken any damage this fight. Nothing to cash in. Take a hit first. (Settle the Debt)');
        return false;
      }
      s.debtSettled = true;
      var bonus = Math.round(taken * 0.5);
      s.settleDebtBonus = bonus;
      game.say('You cash in every bruise, every cut. +' + bonus + ' damage on your next strike — the pain pays out. (Settle the Debt — once per fight.)');
      return true;
    },

    'unbreakable.brace': function (game, target) {
      var s = game.state.scholar;
      // HONESTY (2026-10-07): no knockdown mechanic exists in src/js, so the
      // old noKnockdown flag promised immunity to a non-existent system.
      s.braceActive = { reduce: 0.6 };
      game.say('You plant your feet, set your jaw, become a wall. Next incoming damage reduced 60%. (Brace)');
      return true;
    },

    'unbreakable.shake_off': function (game, target) {
      var s = game.state.scholar;
      if (s.shakeOffUsed) {
        game.say('You\'ve already shaken off what you can. The rest you\'ll have to carry. (Shake It Off — once per fight.)');
        return false;
      }
      s.shakeOffUsed = true;
      // STATUS ENGINE (Steve 2026-10-07): was clearing s.stun/s.slow/s.bleed,
      // which don't exist. Cure real statuses via Game.cureStatus on the
      // player fighter (or the scholar outside combat).
      var pf = null;
      try { pf = (game.tbfight && !game.tbfight.over) ? game.tbFighter('p') : null; } catch (e) {}
      var tgt = pf || 'scholar';
      var cleared = [];
      ['stun', 'stun_full', 'slow', 'bleed'].forEach(function (id) {
        try {
          if (game.cureStatus && game.cureStatus(tgt, id, 'Shake It Off')) cleared.push(id);
        } catch (e) {}
      });
      if (pf && !game.cureStatus) {
        try { pf.stunned = 0; pf.stunFull = 0; cleared.push('stun'); } catch (e) {}
      }
      // kcal cost already paid
      game.say('You roll your shoulders, spit blood, and keep moving. ' +
        (cleared.length > 0 ? 'Stun, slow, bleed — cleared. ' : 'Nothing to shake off — you were already clean. ') +
        'Your body burns fuel to keep going. (Shake It Off)');
      return true;
    },

    'war_cry.bellow': function (game, target) {
      // All enemies courage check or lose turn. Beasts may flee.
      var f = game.tbfight;
      if (!f) {
        game.say('No one to bellow at. (War Cry)');
        return false;
      }
      var affected = 0, fled = 0;
      // ENEMY MORALE (wired 2026-10-07): combat.enemy_morale — fear_itself
      // guts their nerve; the courage check fails more often when your
      // reputation precedes you.
      var morale = 1;
      try { morale = game.modTarget('combat.enemy_morale', 1, {}); } catch (e) {}
      var failChance = Math.min(0.95, 0.6 / morale);
      for (var i = 0; i < f.fighters.length; i++) {
        var m = f.fighters[i];
        // HONESTY (break-it combat r7 2026-10-09): the copy says "ALL enemies"
        // — the old filter skipped kind 'hostile', so in a betrayal fight the
        // bellow hit nobody and ate the turn. Hostiles take their turns via
        // tbMonsterTurn, which consumes stun/loomHesitate like monsters.
        if ((m.kind !== 'monster' && m.kind !== 'hostile') || !m.alive || m.fled) continue;
        // Courage check: 60% fail (worse for them when morale is broken).
        // Skittish/curious beasts may bolt outright.
        if (Math.random() < failChance) {
          var fearless = m.fearless || (m.mdef && m.mdef.fearless);
          var skittish = m.mdef && (m.mdef.aggression === 'skittish' || m.mdef.aggression === 'curious');
          if (!fearless && skittish && Math.random() < 0.25) {
            try { m.fled = true; } catch (e) {}
            fled++;
            try { game.say(game.encSubject(m) + ' bolts — not paid enough for this. (fled)'); } catch (e) {}
          } else {
            // STATUS ENGINE (Steve 2026-10-07): was m.stunTurns, which
            // nothing read. applyStatus bridges to m.stunned, which
            // tbMonsterTurn consumes.
            try {
              if (game.applyStatus) game.applyStatus(m, 'stun', { turns: 1, source: 'War Cry', by: 'p' });
              else m.stunned = (m.stunned || 0) + 1;
            } catch (e) { try { m.stunned = (m.stunned || 0) + 1; } catch (e2) {} }
            affected++;
          }
        }
      }
      try { game.tbEndCheck(); } catch (e) {}
      game.say('You BELLOW — raw, wordless, from the gut. ' +
        (affected > 0 ? affected + ' of them flinch, losing their next turn. ' : '') +
        (fled > 0 ? fled + ' bolt outright. ' : '') +
        ((affected === 0 && fled === 0) ? 'They hold their ground, but they heard you. ' : '') +
        '(War Cry)');
      return true;
    },

    'war_cry.challenge': function (game, target) {
      // HONESTY (brawler break-it 2026-10-10): the old impl narrated a bout
      // that never happened — no fight, no respect, no humility. The button
      // is the DARE: public, witnessed, and real. The bout itself comes later
      // (real fight, content-run); the dare moves the room NOW.
      var s = game.state.scholar, v = game.state.village;
      var vid = target;
      if (!vid) {
        // Social context = you're talking to someone. Default to the active
        // conversation partner; the UI passes no target for social actions.
        try {
          var convos = (v && v.conv) || {}; // socialite r11 2026-10-10: was the plural key (dead; convoGet stores v.conv) — the active-partner default never found anyone
          for (var cid in convos) {
            if (!convos[cid] || !convos[cid].active) continue;
            if ((v.roster || []).indexOf(cid) < 0 || cid === game.villagerId) continue;
            // LIVENESS (sim-liveness-b 2026-10-28): skip dead partners, mirroring the precheck.
            var _cp = null;
            try { _cp = game.getPerson ? game.getPerson(cid) : null; } catch (e2) {}
            if (_cp && _cp.dead) continue;
            vid = cid; break;
          }
        } catch (e) {}
      }
      var onRoster = vid && (v.roster || []).indexOf(vid) >= 0 && vid !== game.villagerId;
      // LIVENESS (sim-liveness-b 2026-10-28): mirror the precheck — an
      // explicit dead-flag target is not "alive" and refuses the same way.
      var _deadTarget = false;
      try { var _pp = game.getPerson ? game.getPerson(vid) : null; _deadTarget = !!(_pp && _pp.dead); } catch (e) {}
      if (!onRoster || _deadTarget) {
        game.say('A challenge needs someone to challenge — and they have to be here, alive, and one of yours. Talk to them first. (Issue Challenge)');
        return false;
      }
      // ONE DARE A DAY (brawler break-it 2026-10-10): the dare is public and
      // the village judges it — but twelve challenges a day for free rep is
      // a farm. The village stops being impressed after the first.
      if (s.challengeDay === s.day) {
        game.say('You already threw down a challenge today. The village is still talking about it — another one just looks desperate. (Issue Challenge — once a day.)');
        return false;
      }
      s.challengeDay = s.day;
      var dname = game.displayName(vid);
      try { game.remember(vid, 'you_challenged', 'challenged to a witnessed non-lethal bout'); } catch (e) {}
      // PUBLIC DARE: the village hears it. The bold respect the nerve; some
      // think it's showing off. Gossip moves REP (canon), never trust.
      try { game.seedGossip('challenged', { brave: 4, generous: -2 }, [vid]); } catch (e) {}
      var temp = 'steady';
      try { temp = game.npcTemper ? game.npcTemper(vid) : 'steady'; } catch (e) {}
      var resp;
      if (temp === 'bold' || temp === 'prickly' || temp === 'intense') {
        resp = dname + ' grins — slow, wide. "Anytime." The dare stands. (They will remember this.)';
      } else if (temp === 'cautious' || temp === 'withdrawn') {
        resp = dname + ' goes pale and looks at the ground. No answer — and the whole village saw that. (They yield the dare.)';
        try { game.seedGossip('yielded', { who: vid, brave: -4 }, [vid]); } catch (e) {}
      } else {
        resp = dname + ' holds your gaze, then nods once. "Witnessed." (The dare stands.)';
      }
      game.say('You point at ' + dname + ', in front of everyone. "You. A bout. Non-lethal. Witnessed." ' + resp + ' (Issue Challenge — the dare is public; the bout comes when hands are thrown.)');
      return true;
    },

    'haymaker.throw_haymaker': function (game, target) {
      var s = game.state.scholar;
      s.haymakerReady = { mult: 2.5, accPenalty: 0.3, offBalanceOnMiss: true };
      game.say('You wind up — telegraphed, wild, devastating. Next strike: 2.5x damage, but -30% accuracy. Miss, and you\'re off-balance (enemies hit easier next turn). (Haymaker — swing to fire.)');
      return true;
    },

    'rage.unleash_rage': function (game, target) {
      var s = game.state.scholar;
      // HONESTY (2026-10-07): the old frenzy:true flag and "nearest thing,
      // friend or foe / cannot retreat" text promised targeting and
      // retreat-lock mechanics that don't exist. What it does: +100% x3.
      // HONESTY (break-it combat r6 2026-10-09): the engine counts STRIKES,
      // not rounds (decremented in _applyAbilityActionMods per strike) —
      // "for 3 rounds" was wrong when a round passed without a strike.
      s.rageActive = { rounds: 3, dmgMult: 2.0 };
      // RAGE DEDUP (sim-steeple-a 2026-11-13, findings #2301): the
      // competent policy presses rage every winning turn, re-applying a
      // wholly unspent buff — 221/242 presses on the check band were
      // refreshes at rounds=3, and the line fired up to 32x in one
      // fight. Announce once per fight; the mechanic is untouched (the
      // refresh still applies, the turn + 60 kcal are still paid).
      var announceRage = true;
      try {
        var rf = game.tbfight;
        if (rf && !rf.over) {
          if (rf._rageAnnounced) announceRage = false;
          else rf._rageAnnounced = true;
        }
      } catch (e) { announceRage = true; }
      if (announceRage) game.say('The red comes down. Your next 3 strikes deal +100% damage. (Unleash Rage — hold on.)');
      return true;
    },

    'second_wind.refuse_death': function (game, target) {
      // This is automatic (triggered on death), not manually invoked.
      // If called manually, explain.
      game.say('Refuse isn\'t something you choose — it\'s what happens when you would die and your body says NO. Once per day, automatic. (Refuse Death)');
      return false;
    },

    'fear_aura.loom': function (game, target) {
      var f = game.tbfight;
      if (!f || f.over) {
        game.say('No one to loom over. (Loom)');
        return false;
      }
      // LOOM (Steve 2026-10-07): was setting s.loomActive, which nothing
      // read. Each enemy hesitated one full round (tbMonsterTurn,
      // m.loomHesitate).
      // THE BOARD, NOT A FREEZE (broken-build search 2026-12-17, #6: Loom
      // every other turn held a hushwolf for twelve turns at 0 HP, an
      // endless free stall; Steve: "It should be a fight. A hard one." and
      // "control must change the board, not the numbers."). Fear now gives
      // you ground: each enemy backs off up to two squares from you and
      // loses its next round. One with no ground left to give is cornered:
      // it stops being afraid of you for the rest of the fight and comes on.
      var p = game.tbFighter ? game.tbFighter('p') : null;
      var backed = 0, cornered = 0;
      var cheb = function (ax, ay, bx, by) { return Math.max(Math.abs(ax - bx), Math.abs(ay - by)); };
      for (var i = 0; i < f.fighters.length; i++) {
        var m = f.fighters[i];
        if (!((m.kind === 'monster' || m.kind === 'hostile') && m.alive && !m.fled)) continue;
        if (m.loomCornered) { m.loomHesitate = false; cornered++; continue; }
        var moved = 0;
        for (var step = 0; step < 2 && p; step++) {
          var d0 = cheb(m.mx, m.my, p.mx, p.my), best = null;
          for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            var nx = m.mx + dx, ny = m.my + dy, nd = cheb(nx, ny, p.mx, p.my);
            if (nd <= d0) continue;
            var free = false;
            try { free = game.tbCanOccupy ? game.tbCanOccupy(m, nx, ny) : false; } catch (e) { console.warn('[loom] occupy', e); }
            if (!free) continue;
            if (!best || nd > best.d) best = { x: nx, y: ny, d: nd };
          }
          if (!best) break;
          m.mx = best.x; m.my = best.y; moved++;
        }
        // Loom keeps its own field (w13 2026-12-25, agent decision with the
        // lead): tbMonsterTurn spends m.loomHesitate before status ticks and
        // before a pending telegraph. The hesitate status is read later, after
        // a telegraph resolves (where nine foes end their turn), so moving
        // Loom onto it would weaken it.
        if (moved > 0) { m.loomHesitate = true; backed++; }
        else { m.loomHesitate = false; m.loomCornered = true; cornered++; }
      }
      game.say('You stand still. You let them look at you. Really look. ' +
        (backed > 0 ? (backed > 1 ? 'They give ground, backing away from you, and lose their next round. ' : 'It gives ground, backing away from you, and loses its next round. ') : '') +
        (cornered > 0 ? (cornered > 1 ? 'The ones with nowhere left to back to stop being afraid of you. ' : 'With nowhere left to back to, it stops being afraid of you. ') : '') +
        'The villagers watching lose a little trust; this isn\'t the you they know. (Loom)');
      // Trust cost: -5 per the action text (was -2, and hit the wrong entry —
      // the player's own. Now hits the villagers actually watching: the
      // villager fighters in this fight).
      try {
        var v = game.state.village;
        if (v) {
          v.trust = v.trust || {};
          for (var j = 0; j < f.fighters.length; j++) {
            var w = f.fighters[j];
            if (w.kind === 'villager' && w.villagerId) {
              var cur = (v.trust[w.villagerId] === undefined) ? 15 : v.trust[w.villagerId];
              v.trust[w.villagerId] = Math.max(0, cur - 5);
            }
          }
        }
      } catch (e) {}
      return true;
    },

    'fear_aura.menace': function (game, target) {
      // HONESTY (break-it combat r7 2026-10-09): the old copy promised
      // "+intimidation in this conversation, -trust afterward" — neither was
      // wired (no convo read, no trust hit anywhere). The copy now says what
      // the action does; real menace wiring (convo intimidation checks,
      // trust cost on a target) is content-run work, not a break-it fix.
      game.say('You don\'t raise a hand. You don\'t need to. Your point lands — they\'ll remember the look on your face, and not fondly. (Menace)');
      return true;
    },

    'brawler_instinct.read_fight': function (game, target) {
      var s = game.state.scholar;
      // SPEED, NOT INITIATIVE (Steve 2026-10-07): turn order is speed-based
      // (engine/combat.js turnOrder), so the old "+2 initiative" was dead.
      // Grant +2 speed: mid-fight it re-sorts from next round (orderDirty).
      // DEAD BRANCH (break-it combat r6 2026-10-09): the old else banked
      // s.fightRead for "the NEXT fight when used out of combat" — but this
      // action's context is combat-only, so useAbility can never reach that
      // branch. The flag was write-only. Removed.
      var pf = null;
      try { pf = (game.tbfight && !game.tbfight.over) ? game.tbFighter('p') : null; } catch (e) {}
      if (pf) {
        pf.speed = (pf.speed || 3) + 2;
        try { game.tbfight.orderDirty = true; } catch (e) {}
      }
      var m = game.tbFighter(target);
      if (m) {
        var mid = (m.mdef && m.mdef.id) || 'unknown';
        var known = false;
        try { known = game.tbPatternKnown(mid); } catch (e) {}
        if (known) {
          game.say('You\'ve seen this dance. ' + game._stanceHint(m) + ' You\'re already moving. +2 speed for the rest of the fight. (Read the Fight)');
        } else {
          game.say('You study the way it moves — but you don\'t know this one yet. +2 speed anyway; you\'re learning fast. (Read the Fight — pattern unknown.)');
        }
      } else {
        game.say('You size up the room, the angles, the exits. +2 speed for the rest of the fight. (Read the Fight)');
      }
      return true;
    },

    'intimidating_presence.stare_down': function (game, target) {
      var m = game.tbFighter(target);
      if (!m) {
        game.say('No one to stare down. (Stare Down)');
        return false;
      }
      // A stranger is a person: who they are and how hurt decides
      // (alienPlayers.js apStareDown), one rule with the villagers' look.
      if (m.alienPid) return game.apStareDown(m, { key: 'p', name: null, menace: game.apMenace() }) !== 'nothing';
      // Courage check: 50% back off, unless fearless. Your menace
      // (social.intimidate modifiers) makes the stare land harder.
      var fearless = m.fearless || (m.mdef && m.mdef.fearless);
      if (fearless) {
        game.say('You lock eyes. It doesn\'t blink. This one doesn\'t know fear — or doesn\'t care. It\'s still coming. (Stare Down — truly fearless.)');
        return true; // Action worked (you tried), effect failed honestly
      }
      if (Math.random() < game.stareChance()) {
        game.say('You lock eyes and don\'t look away. It falters — then backs off, disengaging. Smart. (Stare Down — it backed down.)');
        // DISENGAGE (Steve 2026-10-07): was m.disengaging, which nothing
        // read. m.fled is the engine's real disengage (cf. lockpick raccoon).
        try { m.fled = true; game.tbEndCheck(); } catch (e) {}
      } else {
        game.say('You lock eyes. It meets your stare and holds. Respect — but it\'s not backing down. (Stare Down — it held.)');
      }
      return true;
    },

    'intimidating_presence.end_it_before': function (game, target) {
      // HONESTY (brawler break-it 2026-10-10): the old impl said "most
      // disputes resolve in your favor" and "some will resent you" — and did
      // neither. Now the posturing is real: the target yields THIS dispute
      // (memory + the room hears it) and the promised resentment lands as a
      // real trust hit. Theft is allowed; posturing is too — but socially
      // punished.
      var s = game.state.scholar, v = game.state.village;
      var vid = target;
      if (!vid) {
        // Social context = you're talking to someone. Default to the active
        // conversation partner; the UI passes no target for social actions.
        try {
          var convos = (v && v.conv) || {}; // socialite r11 2026-10-10: was the plural key (dead; convoGet stores v.conv) — the active-partner default never found anyone
          for (var cid in convos) {
            if (!convos[cid] || !convos[cid].active) continue;
            if ((v.roster || []).indexOf(cid) < 0 || cid === game.villagerId) continue;
            // LIVENESS (sim-liveness-b 2026-10-28): skip dead partners, mirroring the precheck.
            var _cp = null;
            try { _cp = game.getPerson ? game.getPerson(cid) : null; } catch (e2) {}
            if (_cp && _cp.dead) continue;
            vid = cid; break;
          }
        } catch (e) {}
      }
      var onRoster = vid && (v.roster || []).indexOf(vid) >= 0 && vid !== game.villagerId;
      // LIVENESS (sim-liveness-b 2026-10-28): mirror the precheck — an
      // explicit dead-flag target is not "alive" and refuses the same way.
      var _deadTarget2 = false;
      try { var _pp2 = game.getPerson ? game.getPerson(vid) : null; _deadTarget2 = !!(_pp2 && _pp2.dead); } catch (e) {}
      if (!onRoster || _deadTarget2) {
        game.say('Posturing needs an audience — someone whose dispute you are ending. Talk to them first. (End It Before It Starts)');
        return false;
      }
      // ONCE A DAY (brawler break-it 2026-10-10): throwing your weight around
      // twice a day just makes you the bully — and the resentment stacks.
      if (s.postureDay === s.day) {
        game.say('You already threw your weight around today. Doing it twice makes you the bully, not the legend. (End It Before It Starts — once a day.)');
        return false;
      }
      s.postureDay = s.day;
      var dname = game.displayName(vid);
      // THE PROMISED RESENTMENT: the copy said "some resent you for it" —
      // so they do. Trust, not rep: this is personal.
      try { game.bumpTrust(vid, -5); } catch (e) {}
      try { game.remember(vid, 'you_postured', 'made the room yield without raising a hand'); } catch (e) {}
      // The room hears it. Strong, not straight: brave up, honest down.
      try { game.seedGossip('postured', { brave: 3, honest: -3 }, [vid]); } catch (e) {}
      game.say('Your reputation walks in before you do. You do not raise a hand — you do not need to. ' + dname + ' yields the point, and the room feels it. The dispute ends here. The resentment does not. (End It Before It Starts — they will remember the look, and not fondly.)');
      return true;
    },

    // LIGHT FINGERS (wired 2026-10-08, break-it): the data action existed but
    // had no implementation — the button said "isn't wired up yet". Effect per
    // data: steal from the pantry, 50% clean (no trust loss), caught = -20 trust.
    // (2026-12-25: the 50% is gone; who is in the hall decides, below.)
    // Theft is allowed; it's socially punished. A lift, not a haul: 2 units max.
    'thief.steal_pantry': function (game, target) {
      var s = game.state.scholar, v = game.state.village;
      if (game.havenStoresAccess && game.havenStoresAccess() === 'none') {
        game.say('The pantry is in the hall. Your hands are not. (Light Fingers)');
        return false;
      }
      var pantry = v.pantry || [];
      var idx = -1, best = 0;
      for (var i = 0; i < pantry.length; i++) {
        var t = (pantry[i].kcalEach || 0) * (pantry[i].units || 1);
        if (t > best) { best = t; idx = i; }
      }
      if (idx < 0 || best <= 0) {
        game.say('Nothing worth lifting. (Light Fingers)');
        return false;
      }
      var item = pantry[idx];
      // weight: a lift still has to fit on your back
      var inv = s.inventory || [];
      var carryKg = inv.reduce(function (t, it) { return t + (it.kg || 0) * (it.units || 1); }, 0);
      try { carryKg += game.waterWeight(); } catch (e) {}
      var room = game.carryCapacity() - carryKg;
      var take = 0;
      var unitKg = item.kg || 0.1;
      var want = Math.min(item.units || 1, 2);
      for (var u = 0; u < want; u++) { if (room >= unitKg) { take++; room -= unitKg; } }
      if (take <= 0) {
        game.say('Too heavy for even a light lift. (Light Fingers)');
        return false;
      }
      item.units -= take;
      if (item.units <= 0) pantry.splice(pantry.indexOf(item), 1);
      // FUNGIBILITY (break-it food 2026-10-08): merge only into a truly
      // identical stack — name-only merging laundered kcalEach upward and
      // stripped processing state here too.
      var takenStack = { name: item.name, kcalEach: item.kcalEach, units: take, spoilDay: item.spoilDay, safe: item.safe, kg: item.kg, unit: item.unit || 'item',
        plantId: item.plantId, foodKind: item.foodKind, foodState: item.foodState, edible: item.edible, hiddenKcal: item.hiddenKcal, diseaseRisk: item.diseaseRisk, poisonRisk: item.poisonRisk, wellMade: item.wellMade, needsCooking: item.needsCooking, prep: item.prep,
        // TRICHINOSIS (break-it food 2026-10-10): a light lift doesn't wash worms either.
        parasiteRisk: item.parasiteRisk, harvestShares: item.harvestShares, gardenShares: item.gardenShares };
      var existing = inv.find(function (it) { return game.stacksMatch(it, takenStack); });
      if (existing) { game.mergeHarvestShares(existing, takenStack, take); existing.units += take; }
      else inv.push(takenStack);
      // NO COIN (w9 2026-12-25, agent decision, OPEN-QUESTIONS.md): the lift
      // is seen as any take by the gift is (foodStore.js lightFingersTake):
      // within the day's allowance it is no theft at all; past it, the
      // sharpest one in the hall sees it when what was lifted past it today
      // is more than they let by; nobody there, nobody sees. Caught still
      // costs -20 through bumpTrust (sim-caughtlift-fix-b 2026-10-28).
      var lf = null;
      try { lf = game.lightFingersTake ? game.lightFingersTake(take * (item.kcalEach || 0)) : null; } catch (e) { console.warn('[thief] lift', e); }
      if (lf && lf.within) game.say('Within your share today: nobody would call it stealing. (Light Fingers)');
      return true;
    },

    // ---- BREAK-IT ABILITIES 2026-10-10: the twelve dead buttons ----
    // Twelve actions were declared in abilities.json but had no entry here.
    // activatableAbilities() surfaced them as tappable buttons and every tap
    // answered "isn't wired up yet — this is a bug, not a feature." Two were
    // pure duplicates of working legacy buttons (echo_location.echo_locate,
    // purify.purify_poison — removed from data); the other ten are wired
    // below, each honoring its data copy as the contract.

    'molt.shed_skin': function (game, target) {
      // Manual Molt: the camp action shares the weekly budget with the
      // automatic death-cheat (maybeCheatDeath). Once per week — twice with
      // the refuses_death synergy. Heal to full, lose all equipped gear.
      var s = game.state.scholar;
      var week = Math.floor((s.day || 0) / 7);
      var uses = (s.moltWeek === week) ? (s.moltUses || 1) : 0;
      var max = game.hasSynergy('refuses_death') ? 2 : 1;
      if (uses >= max) {
        game.say('The new skin isn\'t ready yet — you already molted this week. (Molt: once per week' + (max > 1 ? ', twice with Refuses Death' : '') + '.)');
        return false;
      }
      if (uses >= 1) game.tele('pair_payoff', { id: 'refuses_death', who: 'player', what: 'molt' });
      s.moltWeek = week; s.moltUses = uses + 1;
      var had = s.equipped && Object.keys(s.equipped).length;
      s.equipped = {};
      // Whole in the new skin, which wears nothing: full is the maximum
      // without the gear left behind (a bonded relic's +10 stays in the old
      // skin; w14 2026-12-18, it read 110 of 100).
      s.health = game.maxHealth();
      // BREAK-IT abilities 2026-10-10: no direct noteAbilityUse here —
      // useAbility's post-dispatch gainAbilityXP() already logs the use.
      // The direct call double-logged every tap (2 synergy attempts for 1
      // tap — 3-attempt synergies unlocked in 2 taps).
      game.say('MOLT: your skin splits. You step out new, whole — and naked.' + (had ? ' All equipped gear lost in the old skin.' : '') + ' (Once per week.)');
      return true;
    },

    'scream_cheese.scream': function (game, target) {
      // The engine lives in game.tbPlayerScream; viaAbility tells it the
      // ability-actions framework owns the turn + the 20 kcal cost, so it
      // must not spend the turn itself (that double-advanced the world).
      return game.tbPlayerScream({ viaAbility: true });
    },

    'pocket_sand.throw_sand': function (game, target) {
      // Blind the nearest live monster for 2 rounds. The combat engine
      // already honors m.blind > 0 as a 50% miss (see tbMonsterTurn), so
      // this is the same disadvantage the copy promises — no new plumbing.
      var f = game.tbfight;
      var p = game.tbFighter ? game.tbFighter('p') : null;
      var best = null, bestD = 1e9;
      // A chosen target wins; with none, the nearest (as before).
      var chosen = target ? game.tbFighter(target) : null;
      if (chosen && chosen.kind === 'monster' && chosen.alive && !chosen.fled) best = chosen;
      for (var i = 0; !best && i < f.fighters.length; i++) {
        var m = f.fighters[i];
        if (m.kind !== 'monster' || !m.alive || m.fled) continue;
        var d = p ? Math.abs((m.mx || 0) - (p.mx || 0)) + Math.abs((m.my || 0) - (p.my || 0)) : 0;
        if (d < bestD) { bestD = d; best = m; }
      }
      if (!best) { game.say('Nothing left to throw sand at.'); return false; }
      game.applyControl(best, 'blind', 2, { by: 'p' });
      var label = game.encSubject ? game.encSubject(best) : (best.name || 'it');
      game.say('You fling a handful of grit into ' + label + '\'s eyes. It reels, clawing at its face — half-blind for 2 rounds. (Pocket Sand: attacks at disadvantage.)');
      return true;
    },

    // ---- CONTROL-ABILITIES 2026-10-14 (Steve: control verbs are ABILITIES,
    // not basic actions). The engine lives in game.tbPlayerShove/Bind/Goad;
    // viaAbility tells them the framework owns the turn + kcal cost.
    'shoulder_check.shove': function (game, target) {
      return game.tbPlayerShove(target, { viaAbility: true });
    },

    'hogtie.bind': function (game, target) {
      return game.tbPlayerBind(target, { viaAbility: true });
    },

    'come_get_some.goad': function (game, target) {
      return game.tbPlayerGoad(target, { viaAbility: true });
    },

    // ---- ABILITY-GAPS 2026-10-14 (Steve: "address all gaps") ----
    // 3 ranged + 3 control-with-teeth. All alien magic, System-granted.

    'static_toss.toss': function (game, target) {
      var f = game.tbfight;
      var p = game.tbFighter ? game.tbFighter('p') : null;
      var s = game.state.scholar;
      if (s._staticTossed) { game.say('The static needs to build up again. (Static Toss: once per fight.)'); return false; }
      var m = target ? game.tbFighter(target) : null;
      if (!m || m.kind !== 'monster' || !m.alive) {
        // nearest live monster within 3
        var best = null, bestD = 1e9;
        for (var i = 0; i < f.fighters.length; i++) {
          var c = f.fighters[i];
          if (c.kind !== 'monster' || !c.alive || c.fled) continue;
          // Chebyshev, the same reach the target picker offers (abilityTargetChoices).
          var d = p ? Math.max(Math.abs((c.mx || 0) - (p.mx || 0)), Math.abs((c.my || 0) - (p.my || 0))) : 0;
          if (d <= 3 && d < bestD) { bestD = d; best = c; }
        }
        m = best;
      }
      if (!m) { game.say('Nothing in static range (3 tiles).'); return false; }
      s._staticTossed = true;
      var dmg = 20 + Math.floor(Math.random() * 11);
      var label = game.encSubject ? game.encSubject(m) : (m.name || 'it');
      game.say('You ball up the static and THROW it — crackling blue-white, straight into ' + label + '! (Static Toss: ' + dmg + ' energy.)');
      game.tbDamage(m.key, dmg, 'static toss', 'p');
      return true;
    },

    'cheese_wheel.hurl': function (game, target) {
      var f = game.tbfight;
      var s = game.state.scholar;
      var day = s.day || 0;
      if (s._cheeseWheelDay === day) { game.say('The cheese needs a day to re-form. (Screaming Cheese Wheel: 1/day.)'); return false; }
      var m = target ? game.tbFighter(target) : null;
      if (!m || m.kind !== 'monster' || !m.alive) {
        // homing: loudest = highest HP live monster
        var best = null, bestHp = -1;
        for (var i = 0; i < f.fighters.length; i++) {
          var c = f.fighters[i];
          if (c.kind !== 'monster' || !c.alive || c.fled) continue;
          if ((c.hp || 0) > bestHp) { bestHp = c.hp; best = c; }
        }
        m = best;
      }
      if (!m) { game.say('Nothing left to scream at.'); return false; }
      s._cheeseWheelDay = day;
      var dmg = 25 + Math.floor(Math.random() * 11);
      // CROWD FAVORITE (showrunner payoff, god-path 2026-10-14): the
      // audience scales your social tricks — the wheel flies on fan noise.
      try { var _BAc = (_g.Scattering || {}).buildarounds; if (_BAc && _BAc.socialMult) dmg = Math.round(dmg * _BAc.socialMult(game)); }
      catch (eC) { console.warn('[godpath] crowd favorite', eC); }
      var label = game.encSubject ? game.encSubject(m) : (m.name || 'it');
      game.say('You hurl the wheel — it SCREAMS the whole way there, homing in on ' + label + '! It cannot miss. (Cheese Wheel: ' + dmg + '.)');
      _g.Scattering.Godpath.wheelLands(m, dmg, 'p', game.abilityLevel('cheese_wheel'));
      return true;
    },

    'bird_strike.call': function (game, target) {
      var f = game.tbfight;
      var m = target ? game.tbFighter(target) : null;
      if (!m || m.kind !== 'monster' || !m.alive) {
        for (var i = 0; i < f.fighters.length; i++) {
          var c = f.fighters[i];
          if (c.kind === 'monster' && c.alive && !c.fled) { m = c; break; }
        }
      }
      if (!m) { game.say('No monster for the birds.'); return false; }
      m._birdStrike = 3;
      var label = game.encSubject ? game.encSubject(m) : (m.name || 'it');
      game.say('You point at the sky. The birds have been waiting for this — they dive on ' + label + ', 3 rounds of feathers and fury! (Bird Strike: [8,12]/round, 20% blind.)');
      return true;
    },

    'tripwire.string': function (game, target) {
      var f = game.tbfight;
      if (f._tripwireSet) { game.say('The wire is already strung. (Tripwire: one at a time.)'); return false; }
      f._tripwireSet = true; f._tripwireBy = 'p';
      game.say('You string a wire at ankle height, almost invisible. The next monster that moves eats dirt. (Tripwire: set.)');
      return true;
    },

    'turncoat.persuade': function (game, target) {
      var f = game.tbfight;
      var live = f.fighters.filter(function (m) { return m.kind === 'monster' && m.alive && !m.fled; });
      if (live.length < 2) { game.say('You need at least two monsters to turn against each other. (Turncoat: needs 2+.)'); return false; }
      var a = live[0], b = live[1];
      // A chosen monster is the one you talk to; it turns on whichever
      // other monster stands nearest to it. No choice: the first two.
      var pick = target ? game.tbFighter(target) : null;
      if (pick && live.indexOf(pick) >= 0) {
        a = pick; b = null;
        for (var ti = 0, tbest = 1e9; ti < live.length; ti++) {
          if (live[ti] === a) continue;
          var td = Math.max(Math.abs((live[ti].mx || 0) - (a.mx || 0)), Math.abs((live[ti].my || 0) - (a.my || 0)));
          if (td < tbest) { tbest = td; b = live[ti]; }
        }
      }
      var rounds = _g.Scattering.Godpath.turnThem(a, b, game.abilityLevel('turncoat'));
      var la = game.encSubject ? game.encSubject(a) : (a.name || 'it');
      var lb = game.encSubject ? game.encSubject(b) : (b.name || 'it');
      // r131: the opener rotates per fight — one fight used Turncoat 5
      // times and printed the same line verbatim 5 times. Mechanics are
      // untouched (same targets, same 2 rounds, same tail); the counter
      // lives on the fight object so no RNG stream is consumed and a
      // fresh fight restarts at the first opener.
      var turnLines = [
        'You explain to them, very reasonably, why the OTHER one is the real problem. ',
        'You lay it out, calm as a ledger: the OTHER one is the problem, and here is why. ',
        'You plant the doubt where it grows fastest — the OTHER one started this. '
      ];
      var li = (f._turncoatLineIdx || 0) % turnLines.length;
      f._turncoatLineIdx = (f._turncoatLineIdx || 0) + 1;
      game.say(turnLines[li] + la + ' and ' + lb + ' believe you — for ' + rounds + ' rounds, anyway. (Turncoat: they fight each other.)');
      return true;
    },

    'freeze_tag.tag': function (game, target) {
      var f = game.tbfight;
      var p = game.tbFighter ? game.tbFighter('p') : null;
      var m = target ? game.tbFighter(target) : null;
      if (!m || m.kind !== 'monster' || !m.alive) {
        var best = null, bestD = 1e9;
        for (var i = 0; i < f.fighters.length; i++) {
          var c = f.fighters[i];
          if (c.kind !== 'monster' || !c.alive || c.fled) continue;
          // Chebyshev: a diagonal neighbour is in touch range, as for Strike and Shove.
          var d = p ? Math.max(Math.abs((c.mx || 0) - (p.mx || 0)), Math.abs((c.my || 0) - (p.my || 0))) : 0;
          if (d <= 1 && d < bestD) { bestD = d; best = c; }
        }
        m = best;
      }
      if (!m) { game.say('Nothing adjacent to tag. (Freeze Tag: touch range.)'); return false; }
      var told = _g.Scattering.Godpath.tagThem(p, m, game.abilityLevel('freeze_tag'));
      var label = game.encSubject ? game.encSubject(m) : (m.name || 'it');
      game.say('You touch ' + label + ' and yell "YOU\'RE IT!" It freezes — rooted for 2 rounds. Nobody\'s coming to tag it back.' + told + ' (Freeze Tag: cannot move.)');
      return true;
    },

    'green_thumb.ask': function (game, target) {
      var s = game.state.scholar;
      var day = s.day || 0;
      s._askPlantsDay = day;
      // Reveal this tile's forage table — what the plants say is growing here.
      var px = game.map ? game.map.px : 0, py = game.map ? game.map.py : 0;
      var found = [];
      try {
        var detail = game.genDetail ? game.genDetail(px, py) : null;
        // genDetail is 9x9; the center is the player's tile. Scan for forageables.
        for (var y = 0; y < 9 && detail; y++) {
          for (var x = 0; x < 9; x++) {
            var cell = detail[y] && detail[y][x];
            if (cell && cell.forage) found.push(cell.forage);
          }
        }
      } catch (e) {}
      found = found.filter(function (v, i, a) { return a.indexOf(v) === i; }).slice(0, 5);
      if (found.length) {
        game.say('You crouch and listen. The plants gossip: ' + found.join(', ') + ' growing here. (Ask the Plants.)');
      } else {
        game.say('You crouch and listen. The plants say: nothing worth eating here. They\'re blunt. (Ask the Plants.)');
      }
      return true;
    },

    'grave_robber.rob_grave': function (game, target) {
      // Rob the Dead: loot a corpse thoroughly — takeAll in one action, where
      // normal looting takes one item per action. That's the "better gear
      // than normal looting": the whole body, now, not piece by piece.
      // Seen doing it (party members travel with you): -15 trust each.
      var c = _graveRobberCorpse(game);
      if (!c) { game.say('No body in reach to rob. The dead are elsewhere.'); return false; }
      var took = null;
      try { took = game.lootCorpse(c.id, true); } catch (e) {}
      if (!took) return false;
      var seen = [];
      try { seen = game.partyMembers ? game.partyMembers() : []; } catch (e) {}
      if (seen.length && game.corpseIsPerson && game.corpseIsPerson(c)) {
        var v = game.state.village; v.trust = v.trust || {};
        for (var i = 0; i < seen.length; i++) {
          var vid = seen[i];
          v.trust[vid] = Math.max(0, (v.trust[vid] || 10) - 15);
        }
        var names = seen.map(function (id) { try { return game.displayName(id); } catch (e) { return 'someone'; } });
        game.say(names.join(', ') + ' watched you work the body over. They won\'t forget it. (-15 trust each. Robbing the dead is a choice.)');
      }
      return true;
    },

    'mediator.mediate_dispute': function (game, target) {
      // Find the hottest known unresolved dispute and mediate it through
      // the shared engine — with the drama.resolve_bonus the copy promises.
      var v = game.state.village;
      var cs = ((v || {}).conflicts || []).filter(function (x) { return !x.resolved && x.known; });
      if (!cs.length) { game.say('No open disputes to mediate. The village is — improbably — at peace.'); return false; }
      cs.sort(function (a, b) { return (b.tension || 0) - (a.tension || 0); });
      var bonus = 0;
      try { bonus = Math.round(game.modTarget('drama.resolve_bonus', 0)); } catch (e) {}
      game.mediateConflict(cs[0].a, { resolveBonus: bonus });
      return true;
    },

    'leech.leech_stance': function (game, target) {
      // Enter leech stance: until your next turn, when an ally fighter takes
      // damage near you, you take half of it. The redirect lives in
      // tbDamage; the flag clears in tbBeginTurn.
      var p = game.tbFighter ? game.tbFighter('p') : null;
      if (!p) return false;
      p.leechStance = true;
      game.say('You plant yourself between your people and what\'s coming. Anything that hits them near you hits you first — half of it, anyway. They owe you. (They know it.) (Leech Stance: this round.)');
      return true;
    },

    'scarecrow.stage_injury': function (game, target) {
      // Stage a fake injury. The next trap check with game on its ground is
      // guaranteed to trigger (see checkTraps) — they fall for it. Every
      // time. The staging waits: empty woods don't consume it.
      game.state.scholar.stagedInjury = { day: game.state.scholar.day };
      game.say('You stage the injury — the limp, the cry, the blood that isn\'t. Somewhere out there, something curious starts walking toward your line. The next trap with game on its ground WILL trigger. (Scarecrow)');
      return true;
    },

    'peacemaker.walk_in': function (game, target) {
      // Walk into the fight and attempt to end it peacefully. Talk check
      // with the deescalate bonus (drama.resolve_bonus — the peacemaker's
      // lane). Success: they stand down. Failure: you are exposed — no
      // dodging until your next turn. Elders have seen it all: they don't
      // stand down for talk.
      var f = game.tbfight;
      var p = game.tbFighter ? game.tbFighter('p') : null;
      var foes = f.fighters.filter(function (m) { return m.kind === 'monster' && m.alive && !m.fled; });
      if (!foes.length) { game.say('Nothing left to talk down.'); return false; }
      var chance = game.walkInChance();
      var talkable = foes.filter(function (m) { return !m.elderCalm; });
      if (Math.random() * 100 < chance && talkable.length) {
        for (var i = 0; i < talkable.length; i++) {
          talkable[i].fled = true;
          if (talkable[i].telegraph) talkable[i].telegraph = null;
        }
        var unmoved = foes.length - talkable.length;
        game.say('You walk in open-handed, talking — low, steady, unafraid. And impossibly, they listen. They stand down.' + (unmoved ? ' (The Elder doesn\'t even flinch — it has heard worse.)' : '') + ' (Walk In: the fight ends.)');
        try { if (game.tbEndCheck) game.tbEndCheck(); } catch (e) {}
        return true;
      }
      if (p) { p.exposedTurns = 1; p.exposedTold = false; }
      game.say('You walk in open-handed — and it goes wrong. They don\'t want peace. You\'re exposed, off-balance, nowhere to slip to until your next turn. (Walk In failed.)');
      return true;
    },

    'peacemaker.make_friends': function (game, target) {
      // Turn the tensest social situation friendly: a big tension cut on
      // the hottest known dispute, trust for the peacemaking.
      var v = game.state.village;
      var cs = ((v || {}).conflicts || []).filter(function (x) { return !x.resolved && x.known; });
      if (!cs.length) { game.say('No tense situations to walk into. Everyone\'s already friends — suspiciously so.'); return false; }
      cs.sort(function (a, b) { return (b.tension || 0) - (a.tension || 0); });
      var c = cs[0];
      c.tension = Math.max(0, (c.tension || 50) - 50);
      var an = '', bn = '';
      try { an = game.displayName(c.a); bn = game.displayName(c.b); } catch (e) {}
      if (c.tension <= 10) {
        c.resolved = true; c.tension = 0;
        game.say('You walk in, and somehow walk out with friends. ' + an + ' and ' + bn + ' are laughing — actually laughing. It is a gift. (Dispute resolved.)');
      } else {
        game.say('You walk into the worst of it and walk out with the temperature down. ' + an + ' and ' + bn + ' aren\'t friends yet — but they\'re not enemies right now. (Tension eased.)');
      }
      try {
        v.trust = v.trust || {};
        v.trust[c.a] = Math.min(100, (v.trust[c.a] || 10) + game.trustGainProgressive(c.a, 4));
        v.trust[c.b] = Math.min(100, (v.trust[c.b] || 10) + game.trustGainProgressive(c.b, 4));
      } catch (e) {}
      return true;
    },

    'water_breathing.dive_deep': function (game, target) {
      // Dive at real water (creek/wetland tile under you) and come up with
      // sunken salvage — things others can't reach. Once per tile per day;
      // the salvage is modest (lost tackle and old knives, not treasure).
      var px = game.map.px, py = game.map.py;
      var tile = game.tileAt(px, py);
      var tt = tile && tile.type;
      if (tt !== 'creek' && tt !== 'wetland') {
        game.say('No water here worth diving. You need a creek or wetland under you — the deep places. (Dive Deep)');
        return false;
      }
      var s = game.state.scholar;
      s.diveDayTiles = s.diveDayTiles || {};
      var key = px + ',' + py + ':' + s.day;
      if (s.diveDayTiles[key]) { game.say('You already worked this water today. The creek keeps its other secrets. (Dive Deep: once per tile per day.)'); return false; }
      s.diveDayTiles[key] = true;
      var table = ['fishing_line', 'fishing_line', 'lucky_coin', 'stone_knife', 'stone_knife'];
      var pickId = table[Math.floor(Math.random() * table.length)];
      var def = (game.data.items || []).find(function (x) { return x.id === pickId; }) || { name: pickId };
      (s.inventory = s.inventory || []).push({ id: pickId, name: def.name, units: 1, salvaged: true });
      game.say('You go down into the cold dark and feel along the bottom. Your lungs don\'t burn — they never do, down here. You come up with ' + (def.name || pickId).toLowerCase() + ', lost by someone, kept by the water, yours now. (Dive Deep)');
      return true;
    },

    // ---- BUILD-AROUNDS 2026-10-14 (Steve: ability coherency rework) ----
    // The 10 path build-arounds — weak alone, run-defining with 2+ same-path.

    'retribution.unleash': function (game, target) {
      var BA = (typeof globalThis !== 'undefined' && globalThis.Scattering || {}).buildarounds;
      if (!BA) { game.say('Retribution: the engine is not loaded.'); return false; }
      var stored = BA.unleash(game);
      if (stored <= 0) return false;
      // Shockwave: damage all adjacent enemies.
      var f = game.tbfight;
      var p = game.tbFighter ? game.tbFighter('p') : null;
      if (!f || !p) { game.say('Retribution needs a fight to answer.'); return false; }
      var hit = 0, struck = [];
      for (var i = 0; i < f.fighters.length; i++) {
        var m = f.fighters[i];
        if ((m.kind !== 'monster' && m.kind !== 'hostile') || !m.alive || m.fled) continue;
        // A diagonal neighbour is adjacent, as for Strike, Shove and a villager's own.
        var d = Math.max(Math.abs((m.mx || 0) - (p.mx || 0)), Math.abs((m.my || 0) - (p.my || 0)));
        if (d <= 1) {
          // RETRIBUTION-ORDER (sim-retribution-b 2026-11-13): same
          // inversion class as #2303 (strike-after-fall) — the falls
          // line tbDamage says inline lands BEFORE this shockwave's
          // summary line. Defer the death narration out of tbDamage
          // and flush it right after the RETRIBUTION say, so the blow
          // precedes its kills. Mechanics untouched; the death-throes
          // line stays inline deliberately (see tbDamage).
          game.tbDamage(m.key, stored, 'your retribution', 'p', { quiet: true, deferDeathLines: true });
          hit++; struck.push(m);
        }
      }
      if (!hit) game.say('The shockwave finds no one adjacent — the stored fury dissipates into the air.');
      else {
        game.say(`RETRIBUTION: ${stored} damage erupts outward — ${hit} ${hit === 1 ? 'enemy' : 'enemies'} caught in it.`);
        game.tbFlushDeathLines();
        _g.Scattering.Godpath.retributionStaggers(struck, game.abilityLevel('retribution'), 'p');
      }
      try { game.audioEvent('buildaround', { path: 'shieldbearer', id: 'retribution' }); } catch (e) {}
      return true;
    },

    'trophy_room.mark': function (game, target) {
      var BA2 = (typeof globalThis !== 'undefined' && globalThis.Scattering || {}).buildarounds;
      if (!BA2) { game.say('Trophy Room: the engine is not loaded.'); return false; }
      // Mark a monster type from recent kills. state.villageSlain is the real
      // per-type kill record (recordWaveKill, the choke point for every kill);
      // state.codex.monsterKills was never written.
      var kills = game.state.villageSlain || {};
      var types = Object.keys(kills).filter(function (k) { return kills[k] > 0; });
      if (!types.length) { game.say('Trophy Room: no kills recorded yet — hunt something first, then mark it.'); return false; }
      // If a target type was passed, use it; otherwise mark the most-killed.
      var markType = target || BA2.trophyPick(game);
      if (!markType) { game.say('Everything you could hang there is already on the wall today.'); return false; }
      BA2.mark(game, markType);
      return true;
    },
  };

  Object.assign(G, methods);

  // Exposed for tests.
  _g.AbilityActionImpls = ABILITY_ACTION_IMPLS;
  _g.AbilityActionPrechecks = ABILITY_ACTION_PRECHECKS;
  _g.AbilityCostHandlers = COST_HANDLERS;
})(typeof window !== 'undefined' ? window : global);
