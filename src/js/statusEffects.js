// @ontology
// system: statusEffects
// description: Data-driven status effect engine. Statuses (poison, disease, bleed, stun, fear, slow, burn) are declared in statusEffects.json; this module provides Game.applyStatus() as the single application path, Game.tickStatuses() for per-turn/per-dayPart ticks, and Game.cureStatus(). Stun-family bridges legacy stunned/stunFull fighter fields; poison/disease mirror s.poisons/s.diseases so herbal_remedy/purify keep working. Replaces ad-hoc status handling.
// provides:
//   - seDef(id)
//   - applyStatus(target, effectId, opts)
//   - tickStatuses(target, scope)
//   - seCause(def) -> the honest cause of a status's harm ('sickness' for an illness, 'cold' for frostbite, else its name)
//   - seHurtBearer(def, n) -> a status tick on the bearer through hurtVillager (sealed: rolled once); 0 HP ends them there (w9 2026-12-27)
//   - cureStatus(target, effectId, source)
//   - hasStatus(target, id)
//   - seTickFighter(f)
//   - seMoveMod(f)
//   - seSteps(f)
//   - seFizzle(f)
//   - seOwnTurn(f, take) -> a fighter's turn: bleed and the rest tick first, lost turn or not, then take()
//   - seSpend(f, field) -> true when a turn is owed to 'stunned' or 'hesitate', and one is paid
//   -- STATUS CURRENCY (build engine phase 2, 2026-11-14) --
//   - applyControl(target, id, turns, opts)
//   - seSyncControl(target)
//   - seAttackStatus(m, attackName, target, dealt)
//   - seInteractions()
//   - seApplyInteractions(target, effectId, opts)
//   - seStrikeInteractions(attacker, target)
//   - seSlowBlocksStep(m)
//   -- DISEASE REWORK (Steve 2026-10-09) --
//   - seIsDisease(id)
//   - isDiagnosed(target, id)
//   - diagnoseDisease(target, id, opts)
//   - diseaseLabel(target, st)
//   - diseaseDebuffs(target)
//   - partIdx()
//   - cureEffectFor(effectId, treatment)
//   - easeDisease(target, effectId, parts, source)
//   - afflictionOffers() -> {rows:[{who, label, desc, note, acts:[{key,label,sub}]}]}: the classic affliction panel's care as data (examine, treat, folk remedies, medicine, tick removal, villager care), behind the same gates
//   - afflictionDo(key) -> {ok, why?}: the panel's own call for an offered key
//   - seShown(target) -> [{id, icon, label, stacks}]: every status the target carries, as a card tells it (symptom until diagnosed; control states read from their legacy field too)
// rules:
//   - single_entry: all status applications go through applyStatus — no direct field sets (code: applyStatus)
//   - never_silent: application, ticks, expiry, and cures all narrate via say() (code: applyStatus)
//   - symptom_only: disease apply/tick/expire text never names the disease; the legacy s.diseases mirror stores the symptom label, not the true name (code: applyStatus)
//   - diagnosis_gated: the true name unlocks only via diagnoseDisease — medical ability, herb lore, or stethoscope (code: diagnoseDisease)
//   - two_pools: EVERY disease def carries pool 'mundane' (earthly vectors: water/food/wounds/ticks/mosquitoes) or 'alien' (monster bites, monster meat). The pools NEVER mix — seIsDisease admits mundane only; contractDisease refuses alien; cureStatus/diagnoseDisease/easeDisease refuse alien (mundane medicine never touches alien biology); alien diseases keep their own effects and transformations. (code: seIsDisease, contractDisease, cureStatus, diagnoseDisease, easeDisease)
//   - bridge: stun-family writes legacy stunned/stunFull fields; poison/disease mirror s.poisons/s.diseases (code: applyStatus)
//   - first_tick_spares: a bleed's first tick never finishes anyone, friend, stranger or beast (def.firstTickSpares); a cut that deepens a wound already ticking is not a new one
//   - legacy_countdown: stun-family turn countdown stays with existing consumption sites; engine tracks parallel turnsLeft (code: seTickFighter)
//   - resistible: resistMod is read via modTarget as an apply-chance multiplier (code: applyStatus)
//   - control_plumbing: the control states (frozen/bound/blind/hesitate) are statuses whose legacy fighter field stays authoritative — every write goes through applyControl, the old readers and countdowns are untouched, and the engine entry is dropped when the field runs out (code: applyControl, seSyncControl)
//   - one_interaction_table: status-on-status rules live in statusEffects.json `interactions` and are resolved only here (code: seApplyInteractions, seStrikeInteractions)
//   - attack_statuses: a monster attack's `status: {id, chance, stacks, turns}` lands through seAttackStatus (called from tbDamage for any blow labelled with that attack) only when the blow dealt damage (code: seAttackStatus)
//   - bus_events: every application raises onStatusApplied and every natural expiry onStatusExpired on the trigger bus (code: applyStatus, tickStatuses)
// consumes:
//   - say, audioEvent, modTarget, tbEndCheck, monsterDisplayName, encSubject, trig, tbDamage, encDamageSourceText
/* STATUS EFFECTS — src/js/statusEffects.js
 *
 * Steve (2026-10-07): s.diseases/s.poisons were bare arrays with no tick,
 * duration, resistance, or cure framework. Fighter stun was three separate
 * ad-hoc implementations (player tbBeginTurn, villager tbVillagerTurn,
 * monster tbMonsterTurn) plus scattered application sites. This module is
 * the single engine: JSON declares, Game.applyStatus() executes.
 *
 * Targets: 'scholar' (dayPart-scale, persists in save) or a fighter object
 * (combat-scale, transient). Scholar statuses live on s.statuses; fighter
 * statuses on f.statuses.
 */
(function (_g) {
  'use strict';
  var G = (_g.Scattering && _g.Scattering.Game) ? _g.Scattering.Game : null;
  if (!G) return;

  // Display name for narration. Never throws.
  function seName(game, target) {
    try {
      if (target === 'scholar') return 'You';
      if (target && target.kind === 'player') return 'You';
      if (target && game.monsterDisplayName && target.mdef)
        return game.monsterDisplayName(target.mdef.id) || target.name || 'it';
      if (target && target.name) return target.name;
    } catch (e) {}
    return 'it';
  }
  function seVerb(name) { return name === 'You' ? 'are' : 'is'; }

  var methods = {
    // Look up a status definition from statusEffects.json.
    seDef: function (id) {
      try {
        var all = ((this.data || {}).statusEffects || {}).statuses || {};
        return all[id] || null;
      } catch (e) { return null; }
    },

    // The status list for a target. Initializes if missing. Never throws.
    seList: function (target) {
      try {
        if (target === 'scholar') {
          var s = this.state.scholar;
          if (!s) return [];
          s.statuses = s.statuses || [];
          return s.statuses;
        }
        if (!target || typeof target !== 'object') return [];
        target.statuses = target.statuses || [];
        return target.statuses;
      } catch (e) { return []; }
    },

    // Fill {name} {verb} {n} {source} {stacks} placeholders. Never throws.
    seFill: function (tpl, target, vars) {
      try {
        var name = seName(this, target);
        var out = String(tpl == null ? '' : tpl);
        // POSSESSIVE (break-it disease r14 2026-10-11): "{name}'s" renders as
        // "You's" for the player — ungrammatical ("You's neck", "You's jaw").
        // The player gets "your"; named targets keep the 's. Must run BEFORE
        // the plain {name} replacement below. Both ASCII and curly apostrophes.
        var poss = (name === 'You') ? 'your' : name + "'s";
        out = out.split("{name}'s").join(poss);
        out = out.split("{name}\u2019s").join(poss);
        // SENTENCE-CASE (longsim disease r2 2026-10-11): a mid-sentence
        // {name} renders as capital "You" for the player ("Spasms run through
        // You like a struck wire"). Only a template-INITIAL {name} is
        // sentence-initial; later occurrences get lowercase "you". Verbs stay
        // in the You-form (seVerb('You') = 'are' = 'you are'). No def has two
        // {name}s, so the first-occurrence branch covers the single case.
        if (name === 'You') {
          var lead = out.replace(/^[\s"'\(\[]*/, '');
          if (lead.indexOf('{name}') === 0) {
            var i0 = out.indexOf('{name}');
            out = out.slice(0, i0) + '\u0000SE_YOU\u0000' + out.slice(i0 + 6);
            out = out.split('{name}').join('you');
            out = out.split('\u0000SE_YOU\u0000').join('You');
          } else {
            out = out.split('{name}').join('you');
          }
        } else {
          out = out.split('{name}').join(name);
        }
        out = out.split('{verb}').join(seVerb(name));
        if (vars) {
          for (var k in vars) out = out.split('{' + k + '}').join(String(vars[k]));
        }
        return out;
      } catch (e) { return String(tpl || ''); }
    },

    hasStatus: function (target, id) {
      // CONTROL PLUMBING: a control state is true exactly while its legacy
      // field is running — also for fields written before this plumbing
      // (old mid-fight saves) and after the old countdown sites spend it.
      if (target && typeof target === 'object') {
        var cdef = this.seDef(id);
        if (cdef && cdef.bridge && cdef.bridge.control) return (target[cdef.bridge.legacyField] || 0) > 0;
      }
      var list = this.seList(target);
      for (var i = 0; i < list.length; i++) if (list[i].id === id) return true;
      return false;
    },

    // Apply a status. opts: {turns, dayParts, chance, source, name, silent, verbose}.
    // Returns true if applied (or refreshed/stacked), false if resisted/immune/unknown.
    applyStatus: function (target, effectId, opts) {
      opts = opts || {};
      var def = this.seDef(effectId);
      if (!def) return false;
      var t = (target === 'scholar') ? null : target;
      var self = this;

      // Cleared by a deep Purify: nothing of the kind takes hold before dawn.
      if (effectId === 'poison' && target === 'scholar' && this.purifyHolds && this.purifyHolds('player')) {
        if (!opts.silent) this.say('Your veins go hot, then cold. Whatever it was finds nothing in you to hold on to.');
        return false;
      }

      // Immunity (data-driven, e.g. elderCalm vs stun).
      if (def.immuneIf && t && t[def.immuneIf]) {
        if (!opts.silent) {
          try { this.say(seName(this, target) + ' is immune — ' + (opts.source || 'it') + ' has no hold. (' + def.name + ' resisted)'); } catch (e) {}
        }
        return false;
      }

      // Resistance: apply-chance multiplier via modTarget.
      var chance = (opts.chance != null) ? opts.chance : 1;
      if (def.resistMod) {
        try { chance *= this.modTarget(def.resistMod, 1); } catch (e) {}
      }
      if (chance < 1 && Math.random() >= chance) {
        if (!opts.silent && opts.verbose) {
          try { this.say(this.seFill('{name} {verb} resisting ' + def.name.toLowerCase() + '.', target, {})); } catch (e) {}
        }
        return false;
      }

      var list = this.seList(target);
      var dur = def.duration || {};
      var existing = null;
      for (var i = 0; i < list.length; i++) if (list[i].id === effectId) { existing = list[i]; break; }
      var entry;
      if (existing) {
        entry = existing;
        if (def.stacking && (entry.stacks || 1) < (def.maxStacks || 99)) {
          entry.stacks = (entry.stacks || 1) + 1;
        }
        if (dur.turns != null) entry.turnsLeft = (opts.turns != null) ? opts.turns : dur.turns;
        if (dur.dayParts != null) entry.dayPartsLeft = (opts.dayParts != null) ? opts.dayParts : dur.dayParts;
      } else {
        entry = { id: effectId, stacks: 1 };
        if (dur.turns != null) entry.turnsLeft = (opts.turns != null) ? opts.turns : dur.turns;
        if (dur.dayParts != null) entry.dayPartsLeft = (opts.dayParts != null) ? opts.dayParts : dur.dayParts;
        if (opts.name) entry.name = opts.name;
        if (opts.by) entry.by = opts.by; // fighter key of whoever applied it (trigger bus: onKill by a tick)
        // MIRROR SYNC (break-it disease 2026-10-10): each engine entry gets a
        // session-unique seq, stamped onto its legacy mirror entry too. The
        // old seRemove/cureStatus used shift() / blanket-clear on the mirror
        // array, which dropped the WRONG entry when two diseases overlapped
        // (out-of-order expiry) or wiped a still-sick entry when curing one of
        // two — the herbal_remedy button then read "Not sick" while a disease
        // was still active (the mirror is the ability gate). Mirrors are now
        // removed by seq match, never by position.
        // SEQ RESEED (break-it persistence r8 2026-10-10): _seSeq is a
        // Game-level counter — it does NOT survive save/load (Game props are
        // deliberately unpersisted, pass-4). A fresh load reset it to
        // undefined, so the first post-load applyStatus re-minted seq 1 and
        // COLLIDED with a pre-load entry's seq — seDropMirror then removed
        // the WRONG legacy mirror (cure trichinosis, lose gutrot's mirror:
        // engine and the herbal_remedy/purify gate disagreed in both
        // directions). Reseed from the max live _seq (scholar + any live
        // fight fighters, whose statuses persist mid-fight) before minting,
        // so seqs stay unique across loads.
        if (this._seSeq == null) {
          var _mx = 0;
          try {
            var _lists = [];
            try { _lists.push(this.seList('scholar')); } catch (e0rs) {}
            if (this.tbfight && this.tbfight.fighters) {
              for (var _fi = 0; _fi < this.tbfight.fighters.length; _fi++) {
                var _ff = this.tbfight.fighters[_fi];
                if (_ff && Array.isArray(_ff.statuses)) _lists.push(_ff.statuses);
              }
            }
            for (var _li = 0; _li < _lists.length; _li++) {
              var _L = _lists[_li] || [];
              for (var _ei = 0; _ei < _L.length; _ei++) {
                var _sq = _L[_ei] && _L[_ei]._seq;
                if (typeof _sq === 'number' && _sq > _mx) _mx = _sq;
              }
            }
          } catch (e1rs) {}
          this._seSeq = _mx;
        }
        entry._seq = (this._seSeq = (this._seSeq || 0) + 1);
        list.push(entry);
      }

      // Legacy bridges: keep existing consumption code working.
      try {
        if (def.bridge) {
          if (target === 'scholar') {
            var s = this.state.scholar;
            if (s && def.bridge.legacy === 'diseases') {
              s.diseases = s.diseases || [];
              // SYMPTOM-ONLY MIRROR (disease rework 2026-10-09): the legacy
              // mirror must never carry the true disease name — nothing reads
              // .name for display, but the symptom label is the honest value.
              var mLabel = (def.symptomLabel || opts.name || def.name);
              if (!existing) s.diseases.push({ name: mLabel, day: s.day, seq: entry._seq });
            } else if (s && def.bridge.legacy === 'poisons') {
              s.poisons = s.poisons || [];
              if (!existing) s.poisons.push({ name: opts.name || def.name, day: s.day, seq: entry._seq });
            }
          } else if (t && def.bridge.control) {
            // CONTROL PLUMBING: the legacy field is the clock. The caller's
            // mode keeps each old write exactly as it was: set (m.blind = 2),
            // add (m.hesitate += 1) or max (Math.max(m._frozen, n)).
            var cTurns = (opts.turns != null) ? opts.turns : 1;
            var cCur = t[def.bridge.legacyField] || 0;
            t[def.bridge.legacyField] = opts.mode === 'add' ? cCur + cTurns : opts.mode === 'max' ? Math.max(cCur, cTurns) : cTurns;
          } else if (t) {
            if (def.bridge.legacyField) t[def.bridge.legacyField] = Math.max(t[def.bridge.legacyField] || 0, entry.turnsLeft || 1);
            if (def.bridge.legacyFullField) t[def.bridge.legacyFullField] = 1;
          }
        }
      } catch (e) {}

      if (!opts.silent) {
        try {
          // APPLYSTATUS DEDUP (sim-applystatus-a 2026-11-13): the stun
          // application line ("X is frozen — War Cry. (stunned: no
          // movement)") fired once per bellow per monster (~10x per
          // fight on 190396 d89/d130) — the same repetition class as
          // the tbMonsterTurn freeze line fixed by sim-freezeline-a,
          // one layer down. Announce once per monster per fight; the
          // bellow itself announces each fresh stun ("N of them
          // flinch, losing their next turn"), so the player is told at
          // application time. Per-application dedup could not fix
          // this: every stun source is 1 turn, so each round IS a
          // fresh application. The stun MECHANIC is untouched — the
          // entry refresh + legacy bridge above already ran; only the
          // narration dedups. Flag lives on the fight object (fresh
          // per fight: startCombat assigns a new tbfight literal),
          // keyed by fighter key + effect, and only when the target
          // is actually a fighter in the live fight. Out-of-combat /
          // scholar applications narrate every time (never_silent).
          // Fail-open: any error here announces, never silences.
          var _dedup = false;
          try {
            if ((effectId === 'stun' || effectId === 'stun_full') && t && typeof t === 'object' && this.tbfight && Array.isArray(this.tbfight.fighters) && this.tbfight.fighters.indexOf(t) !== -1) {
              var _f = this.tbfight;
              var _k = (t.key || t.name || 'it') + ':' + effectId;
              _f._seApplyAnnounced = _f._seApplyAnnounced || {};
              if (_f._seApplyAnnounced[_k]) _dedup = true;
              else _f._seApplyAnnounced[_k] = true;
            }
          } catch (e0dd) {}
          if (!_dedup) {
            this.say(this.seFill(def.applyText || ('{name} {verb} afflicted: ' + def.name + '.'), target, { source: opts.source || 'something in the dark', stacks: entry.stacks || 1 }));
            this.audioEvent('statusApplied', { id: effectId });
          }
        } catch (e) {}
      }
      // SIM TELEMETRY (2026-10-09): disease contractions are analysis-grade —
      // pool matters (mundane vs alien min-max building blocks).
      try {
        if (this.tele && def && (def.pool === 'mundane' || def.pool === 'alien')) {
          this.tele('disease', { id: effectId, pool: def.pool, target: target, source: (opts && opts.source) || '?' });
        }
      } catch (e) {}
      // PURIFY IS SYSTEM MAGIC (Steve 2026-10-11): the only poison cure comes
      // from the System, never an occupation. A freshly poisoned scholar gets
      // a reactive offer — friction inspires augmentation (translator rule).
      // maybeOfferPurify is idempotent (pending offer / held / no slot / the
      // System hasn't arrived all refuse quietly).
      try {
        if (target === 'scholar' && effectId === 'poison' && this.maybeOfferPurify) this.maybeOfferPurify();
      } catch (e) {}
      // STATUS CURRENCY (phase 2): the status landed — tell the trigger bus
      // (who applied it, on whom), then let the interaction table react to
      // what the target was already carrying.
      try {
        if (this.trig) this.trig('onStatusApplied', { actor: opts.by || null, target: target === 'scholar' ? 'p' : target, statusId: effectId, stacks: entry.stacks || 1 });
      } catch (e) { console.warn('[status] onStatusApplied', e); }
      try { this.seApplyInteractions(target, effectId, opts); } catch (e) { console.warn('[status] interactions', e); }
      return true;
    },

    // ============ STATUS CURRENCY (build engine phase 2, 2026-11-14) ============

    // applyControl: the ONE write path for the control states (frozen, bound,
    // blind, hesitate). Plumbing only — the legacy fighter field every reader
    // and countdown already uses is still what gets written, in the caller's
    // own mode ('set' default, 'add', 'max'); the status entry beside it is
    // what lets triggers and the interaction table see the control. Silent:
    // each call site narrates its own line, as before.
    applyControl: function (target, id, turns, opts) {
      opts = opts || {};
      var def = this.seDef(id);
      if (!target || typeof target !== 'object') return false;
      if (!def || !def.bridge || !def.bridge.control) {
        // Data missing (old cached JSON): keep the fight working the old way.
        var legacy = { frozen: '_frozen', bound: '_bound', blind: 'blind', hesitate: 'hesitate' }[id];
        if (!legacy) return false;
        var cur = target[legacy] || 0;
        target[legacy] = opts.mode === 'add' ? cur + turns : opts.mode === 'max' ? Math.max(cur, turns) : turns;
        return true;
      }
      return this.applyStatus(target, id, { turns: turns, mode: opts.mode || 'set', by: opts.by || null, source: opts.source, silent: true });
    },

    // Drop control entries whose legacy field has run out; raise the expiry.
    seSyncControl: function (target) {
      if (!target || typeof target !== 'object' || !Array.isArray(target.statuses) || !target.statuses.length) return;
      for (var i = target.statuses.length - 1; i >= 0; i--) {
        var st = target.statuses[i];
        var def = this.seDef(st.id);
        if (!def || !def.bridge || !def.bridge.control) continue;
        if ((target[def.bridge.legacyField] || 0) > 0) continue;
        target.statuses.splice(i, 1);
        try { if (this.trig) this.trig('onStatusExpired', { actor: target, target: target, statusId: st.id }); }
        catch (e) { console.warn('[status] onStatusExpired', e); }
      }
    },

    // A monster attack that carries `status: {id, chance, stacks, turns}` (or
    // a list of them) in monsters.json lands it when the blow dealt damage.
    // Called from tbDamage for any blow whose label encDamageSource built for
    // that attack — the generic resolve paths and the per-monster ones alike.
    seAttackStatus: function (m, attackName, target, dealt) {
      try {
        if (!m || !m.mdef || !target || !target.alive || !(dealt > 0)) return false;
        var atks = m.mdef.attacks || [];
        var atk = null;
        for (var i = 0; i < atks.length; i++) if (atks[i] && atks[i].name === attackName) { atk = atks[i]; break; }
        if (!atk && m.mdef.attack && m.mdef.attack.name === attackName) atk = m.mdef.attack;
        if (!atk || !atk.status) return false;
        var list = Array.isArray(atk.status) ? atk.status : [atk.status];
        var src = 'the blow';
        try { src = String(this.encDamageSourceText(m, attackName) || src).replace(/^The /, 'the '); } catch (e) { console.warn('[status] attack source', e); }
        var any = false;
        for (var j = 0; j < list.length; j++) {
          var s = list[j];
          if (!s || !s.id || !this.seDef(s.id)) continue;
          for (var k = 0; k < (s.stacks || 1); k++) {
            var o = { source: src, by: m.key };
            if (s.chance != null) o.chance = s.chance;
            if (s.turns != null) o.turns = s.turns;
            if (this.applyStatus(target, s.id, o)) any = true; else break;
          }
        }
        return any;
      } catch (e) { console.warn('[status] seAttackStatus', e); return false; }
    },

    // The interaction table (statusEffects.json `interactions`).
    seInteractions: function () {
      try { return ((this.data || {}).statusEffects || {}).interactions || []; }
      catch (e) { return []; }
    },

    // when:'apply' — `applied` just landed on a target that already carries
    // `targetHas` (or is winding up `targetWindup`). Effects: remove, extend,
    // apply, control, interrupt, damage / damagePerStack. One place.
    seApplyInteractions: function (target, effectId, opts) {
      var table = this.seInteractions();
      if (!table.length) return 0;
      this._seIxDepth = this._seIxDepth || 0;
      if (this._seIxDepth >= 2) return 0;
      var fired = 0, isObj = target && typeof target === 'object';
      this._seIxDepth++;
      try {
        for (var i = 0; i < table.length; i++) {
          var ix = table[i];
          if (!ix || ix.when !== 'apply') continue;
          var ids = Array.isArray(ix.applied) ? ix.applied : [ix.applied];
          if (ids.indexOf(effectId) === -1) continue;
          if (ix.targetHas && !this.hasStatus(target, ix.targetHas)) continue;
          if (ix.targetWindup) {
            var tg = isObj ? target.telegraph : null;
            if (!tg || !tg.pattern || tg.pattern.type !== ix.targetWindup) continue;
            if (target.mdef && target.mdef.uninterruptible) continue;
          }
          var fx = ix.effect || {}, n = 0;
          var stacks = 1;
          if (ix.targetHas) { var l = this.seList(target); for (var j = 0; j < l.length; j++) if (l[j].id === ix.targetHas) stacks = l[j].stacks || 1; }
          // A hesitate from the table says, as every hesitate caller does, that a
          // blow already wound up is still coming (words only: windupNote).
          var ixWind = (fx.control && fx.control.id === 'hesitate' && isObj && this.windupNote) ? this.windupNote(target) : '';
          if (ix.text) { try { this.say(this.seFill(ix.text, target, { n: (fx.damage || 0) + (fx.damagePerStack || 0) * stacks, stacks: stacks }) + ixWind); } catch (e) { console.warn('[status] interaction text', e); } }
          if (fx.remove) {
            var rdef = this.seDef(fx.remove), lst = this.seList(target);
            for (var r = lst.length - 1; r >= 0; r--) if (lst[r].id === fx.remove) this.seRemove(target, lst[r]);
            if (isObj && rdef && rdef.bridge && rdef.bridge.legacyField) target[rdef.bridge.legacyField] = 0;
          }
          if (fx.extend && fx.extend.id) {
            var el = this.seList(target);
            for (var x = 0; x < el.length; x++) if (el[x].id === fx.extend.id && el[x].turnsLeft != null) el[x].turnsLeft += (fx.extend.turns || 1);
          }
          if (fx.interrupt && isObj && target.telegraph) {
            target.telegraph = null;
            try { if (this.tbRefreshTelegraphUI) this.tbRefreshTelegraphUI(); } catch (e) { console.warn('[status] telegraph ui', e); }
          }
          if (fx.control && isObj) this.applyControl(target, fx.control.id, fx.control.turns || 1, { mode: fx.control.mode || 'max', by: opts && opts.by });
          if (fx.apply && fx.apply.id) this.applyStatus(target, fx.apply.id, { turns: fx.apply.turns, source: ix.name || ix.id, by: opts && opts.by, silent: true });
          n = (fx.damage || 0) + (fx.damagePerStack || 0) * stacks;
          if (n > 0 && isObj && target.alive && target.key && this.tbDamage && this.tbfight && !this.tbfight.over) {
            // Through tbDamage: worn avoidance, armor, kills and the bus all apply.
            this.tbDamage(target.key, n, ix.name || ix.id, (opts && opts.by) || null, { quiet: true, undodgeable: true, indirect: true });
          }
          fired++;
          try { if (this.tele) this.tele('statusInteraction', { id: ix.id, on: effectId }); } catch (e) { console.warn('[status] interaction tele', e); }
        }
      } finally { this._seIxDepth--; }
      return fired;
    },

    // when:'strike' — the attacker carries `attackerHas`, the target carries
    // `targetHas`. Returns {add, mult} for the swing and narrates. `attacker`
    // is a fighter; the player's own scholar-scale statuses count too.
    seStrikeInteractions: function (attacker, target) {
      var out = { add: 0, mult: 1 };
      var table = this.seInteractions();
      for (var i = 0; i < table.length; i++) {
        var ix = table[i];
        if (!ix || ix.when !== 'strike') continue;
        if (ix.attackerHas) {
          var mine = this.hasStatus(attacker, ix.attackerHas) || (attacker && attacker.kind === 'player' && this.hasStatus('scholar', ix.attackerHas));
          if (!mine) continue;
        }
        if (ix.targetHas && !(target && this.hasStatus(target, ix.targetHas))) continue;
        var fx = ix.effect || {};
        if (fx.strikeAdd) out.add += fx.strikeAdd;
        if (fx.strikeMult) out.mult *= fx.strikeMult;
        if (ix.text && attacker && attacker.kind === 'player') { try { this.say(this.seFill(ix.text, target, {})); } catch (e) { console.warn('[status] strike interaction text', e); } }
      }
      return out;
    },

    // Slow, for anything that walks with tbStepToward: a slowed fighter has
    // seSteps(f) steps this turn (half its speed, at least one). The count
    // resets when its turn begins (seTickFighter). True = this step is refused.
    seSlowBlocksStep: function (m) {
      if (!m || !Array.isArray(m.statuses) || !m.statuses.length) return false;
      if (!(this.seMoveMod(m) < 1)) return false;
      if ((m._slowSteps || 0) >= this.seSteps(m)) return true;
      m._slowSteps = (m._slowSteps || 0) + 1;
      return false;
    },

    // Remove one status entry from a target's list. Returns the removed entry or null.
    seRemove: function (target, st) {
      var list = this.seList(target);
      var idx = list.indexOf(st);
      if (idx === -1) return null;
      list.splice(idx, 1);
      // LEGACY BRIDGE (survivalist loop 2026-10-07): applyStatus pushes one
      // s.diseases/s.poisons mirror entry per engine entry. Natural expiry
      // (tickStatuses) used to leave the mirror behind — a ghost disease that
      // kept the journal badge on and the herbal_remedy/purify "cure" gates
      // open forever. Expiry drops the mirror with the engine entry.
      // MIRROR SYNC (break-it disease 2026-10-10): the old code used shift()
      // here — position, not identity. When two diseases overlapped and the
      // second-applied expired first (folk slowRoll targeting, different
      // durations), the mirror dropped the wrong entry: the engine was clean
      // but the mirror still claimed sickness, or vice versa. Now matched by
      // the entry's _seq (see applyStatus); pre-seq saves fall back to shift().
      this.seDropMirror(target, st);
      return st;
    },

    // Drop exactly one legacy mirror entry for an engine entry: seq match
    // when the entry was created by the current applyStatus (see _seq), else
    // the old shift() behavior for pre-seq saves. Never throws.
    seDropMirror: function (target, entry) {
      try {
        if (target !== 'scholar' || !entry) return;
        var def = this.seDef && this.seDef(entry.id);
        if (!def || !def.bridge) return;
        var key = def.bridge.legacy === 'diseases' ? 'diseases'
          : def.bridge.legacy === 'poisons' ? 'poisons' : null;
        if (!key) return;
        var s = this.state.scholar;
        if (!s || !Array.isArray(s[key]) || !s[key].length) return;
        var at = -1;
        if (entry._seq != null) {
          for (var i = 0; i < s[key].length; i++) {
            if (s[key][i] && s[key][i].seq === entry._seq) { at = i; break; }
          }
        }
        if (at === -1) at = 0; // pre-seq mirror: old behavior
        s[key].splice(at, 1);
      } catch (e) {}
    },

    // Tick statuses for a target at a scope ('combat' = per-turn, 'dayPart').
    // Applies tick damage, decrements duration, expires. Never throws.
    // DISEASE REWORK (2026-10-09): easedUntil (treatment holding — tick halved),
    // severe entries (escalation flag — deadlier tick), hydration drain
    // from fever debuffs, lockjaw spasms, lemons chronic aftermath on expiry.
    // seCause(def): the honest cause of a status's harm: an illness is
    // sickness, frostbite is the cold, anything else its own name.
    seCause: function (def) {
      return def.id === 'frostbite' ? 'cold' : (def.bridge && def.bridge.legacy === 'diseases') ? 'sickness' : String(def.name || def.id).toLowerCase();
    },
    // seHurtBearer(def, n): a status's tick on the bearer, already past the
    // worn-avoidance roll, through the real hurt route (a sealed receipt, so
    // nothing rolls again). A tick that takes the bearer to 0 ends them
    // there, named by its cause, with the cheats asked first (hurtVillager);
    // they no longer walk at 0 HP until the night (w9 2026-12-27, the
    // lead's order; seen on cold 16, capable 92415).
    seHurtBearer: function (def, n) {
      if (!(n > 0)) return;
      var s = this.state.scholar, cause = this.seCause(def);
      // The last hit names a death the night finds (engine/calories.js).
      s.lastHurt = { cause: cause, day: s.day || 0, vid: this.villagerId };
      this.hurtVillager(this.villagerId, n, cause, this.sealDamageResult({}, [[this.villagerId, n]]), { nonviolent: true });
    },
    tickStatuses: function (target, scope) {
      var list = this.seList(target);
      if (!list.length) return;
      var self = this;
      var isScholar = (target === 'scholar');
      var pIdx = 0;
      try { pIdx = this.partIdx ? this.partIdx() : 0; } catch (e) {}
      if (!isScholar) this.seSyncControl(target);
      // A tick that ends the bearer ends the ticking: the mantle has passed,
      // and the rest of the list was the dead bearer's.
      var bearer0 = self.villagerId, ended = false;
      list.slice().forEach(function (st) {
        if (ended) return;
        var def = self.seDef(st.id);
        if (!def) { self.seRemove(target, st); return; }
        // CONTROL PLUMBING: the legacy field is the clock; nothing to tick.
        if (def.bridge && def.bridge.control) return;
        // A stun still owed has not worn off: the turn it costs comes first.
        if (!isScholar && def.bridge && def.bridge.legacyField && (target[def.bridge.legacyField] || 0) > 0) return;
        var want = (scope === 'dayPart') ? 'dayPart' : 'turn';
        var eased = !!(st.easedUntil && pIdx < st.easedUntil);
        if (def.tick && def.tick.per === want) {
          var baseHp = (st.severe && def.severe && def.severe.tickHp != null) ? def.severe.tickHp : (def.tick.hp || 0);
          var n = baseHp * (st.stacks || 1);
          if (eased) n = Math.floor(n / 2);
          var drain = (isScholar && def.debuff && def.debuff.hydrationDrain) ? def.debuff.hydrationDrain : 0;
          try {
            if (isScholar) {
              var s = self.state.scholar;
              if (n > 0) {
                n = self.wornDamage(self.villagerId, n, { scene: 'status' });
                var msg = self.seFill(def.tickText || '{name} {verb} hurting. (-{n} HP)', target, { n: n });
                if (drain > 0) msg += ' (-' + drain + ' hydration)';
                self.say(msg);
                self.seHurtBearer(def, n);
                if (self.over || self.villagerId !== bearer0) { ended = true; return; }
              } else if (eased) {
                var sym = (def.symptomLabel || def.name || 'it').toLowerCase();
                self.say(self.seFill('The ' + sym + ' eases a little \u2014 the treatment is holding.', target, {}));
              }
              if (drain > 0) s.hydration = Math.max(0, (s.hydration || 0) - drain);
              // LOCKJAW SPASM: the wire strikes at random.
              if (def.spasm && Math.random() < (def.spasm.chance || 0)) {
                var sd = self.wornDamage(self.villagerId, def.spasm.dmg || 0, { scene: 'status-spasm' });
                self.say(self.seFill(def.spasm.text || '{name} {verb} seizing. (-{n} HP)', target, { n: sd }));
                self.seHurtBearer(def, sd);
                if (self.over || self.villagerId !== bearer0) { ended = true; return; }
              }
            } else if (target && typeof target === 'object') {
              // A NEW WOUND IS NOT A DEATH YET (first_tick_spares): whoever it
              // is, its first tick stops short, so their side has had a turn.
              if (def.firstTickSpares && !st.ticked && target.hp > 0 && n >= target.hp) {
                n = target.hp - 1;
                if (def.nearText) self.say(self.seFill(def.nearText, target, {}));
              }
              st.ticked = true;
              if (n > 0) {
                if (target.kind === 'player' || target.kind === 'villager') {
                  n = self.wornDamage(target.kind === 'player' ? self.villagerId : target.villagerId, n, { scene: 'status', body: target });
                }
                target.hp = Math.max(0, (target.hp || 0) - n);
                if (target.kind === 'player') {
                  try { self.state.scholar.health = Math.max(0, target.hp); } catch (e) {}
                }
                // ZOMBIE-FIGHT FIX (journey-scale r2 2026-10-11): a tick that
                // drops a fighter to 0 must kill them — the old code left
                // alive=true at hp=0 and the fight spun forever (271828:
                // 113k rounds vs a turtle, 0-HP "alive" player). Same
                // invariant as tbDamage/addHealth.
                // The same fall as any blow's (game.js tbWouldFall, then
                // tbPersonFalls): their refusals are asked, then last rites.
                // The wound speaks before the fall: "is losing blood" came after
                // "falls" and the grave (w15's list, w11 2026-12-26).
                self.say(self.seFill(def.tickText || '{name} {verb} hurting. (-{n} HP)', target, { n: n }));
                if (target.hp <= 0 && target.alive && !self.tbWouldFall(target)) {
                  // KILLER NAMED (Lead 2026-12-18): a bleed that finishes
                  // someone was put there by st.by, the fighter who applied it.
                  var byPerson = null;
                  try { byPerson = (st.by && self.tbPersonOf) ? self.tbPersonOf(st.by, null) : null; } catch (eB) { console.warn('[status] tick killer', eB); }
                  if (!self.tbPersonFalls(target, { byPerson: byPerson })) target.alive = false;
                  if ((target.kind === 'hostile' || target.kind === 'kneeling') && target.villagerId && !target.alienPid) self.tbHostileFalls(target, byPerson);
                  // TRIGGER BUS: a status tick dropped them — credit whoever applied it.
                  try { if (st.by && self.trig) self.trig('onKill', { actor: st.by, target: target, amount: n, label: st.id, statusId: st.id }); }
                  catch (e4) { console.warn('[status] tick onKill', e4); }
                  try { if (self.inCombat && self.inCombat()) self.tbEndCheck(); } catch (e3) {}
                }
              }
            }
          } catch (e) {}
        }
        var key = (scope === 'dayPart') ? 'dayPartsLeft' : 'turnsLeft';
        if (st[key] != null) {
          st[key] -= 1;
          // DISEASE-NAME KNOWLEDGE GATE (crisis leg r44 2026-10-23): docs/DISEASES.md
          // -- diseases never announce their names, only symptoms; diagnosis
          // unlocks the true name. The villager pipeline already gates on it
          // (game.js DEATH-CAUSE HONESTY); the scholar pipeline named lockjaw /
          // the trembles unconditionally in warnings and death lines. Same gate.
          var _knowsDisease = function (id) { try { return !!(self.villageKnowsDisease && self.villageKnowsDisease(id)); } catch (e) { return false; } };
          // TREMBLES LATE WARNING (break-it disease r10): ~2 days left.
          // Agency: settle what matters — the mantle is about to pass.
          if (isScholar && st.id === 'trembles' && st[key] === 8) {
            self.say('The tremor is moving inward now \u2014 hands, arms, the throat. Days, not weeks. Settle what matters. ' + (_knowsDisease('trembles') ? '(the trembles: ~2 days left)' : '(the tremor: ~2 days left)'));
          }
          // LOCKJAW LATE WARNING (longsim disease 2026-10-11): same agency —
          // the clock is real and the cure direction was named at diagnosis.
          if (isScholar && st.id === 'lockjaw' && st[key] === 8) {
            self.say('The spasms are locking the jaw shut \u2014 swallowing is work now, and the neck barely turns. Days, not weeks. Find real treatment (antibiotics, skilled wound care) or settle what matters. ' + (_knowsDisease('lockjaw') ? '(lockjaw: ~2 days left)' : '(the spasms: ~2 days left)'));
          }
          if (st[key] <= 0) {
            // TREMBLES CERTAINTY (Steve 2026-10-09, break-it disease r10):
            // prion disease — no cure at any tier; slow (40 day-parts) and
            // CERTAIN. The old code just expired it like a cold, and the
            // expireText ("it never lets go") lied about the engine. When the
            // clock runs out the bearer dies; the mantle passes. Death-cheats
            // (phoenix) still hold at the threshold — the disease killed you,
            // the cheat is a separate system. (docs/DISEASES.md)
            if (isScholar && st.id === 'trembles') {
              try {
                self.seRemove(target, st);
                self.say('The tremor reaches all the way in and does not come back out. Your hands still first. Then everything else. It never lets go \u2014 it was never going to. ' + (_knowsDisease('trembles') ? '(the trembles)' : '(the tremor \u2014 it never lets go)'));
                // BREAK-IT abilities 2026-10-10: a disease death is not a violent
                // one -- second_wind's spite-ration (+500 kcal) must not fire.
                self.bearerDies(_knowsDisease('trembles') ? 'the trembles' : 'sickness', () => self.maybeCheatDeath && self.maybeCheatDeath('disease'));
              } catch (e) {}
              return;
            }
            // LOCKJAW CERTAINTY (longsim disease 2026-10-11, Steve's canon:
            // docs/DISEASES.md "lethal untreated"; diagnosedDesc "Without
            // real treatment it kills"). The old code expired it like a cold
            // and the expireText ("the stiffness lets go") lied about the
            // engine. Mirrors the trembles certainty: easing (herbal_remedy,
            // healer tea) halves the suffering but does NOT stop the clock —
            // only a real cure (triage/field_medicine/antibiotics, diagnosed)
            // removes the entry. When the clock runs out the spasms lock
            // everything shut; the mantle passes. Death-cheats hold at the
            // threshold; a disease death is not violent (second_wind stays off).
            if (isScholar && st.id === 'lockjaw') {
              try {
                self.seRemove(target, st);
                self.say('The spasms lock everything shut at once \u2014 jaw, throat, back. The body starves behind a clenched jaw, breath coming in thinner and thinner. It never opens again. ' + (_knowsDisease('lockjaw') ? '(lockjaw \u2014 without real treatment, it kills)' : '(the spasms \u2014 without real treatment, they kill)'));
                self.bearerDies(_knowsDisease('lockjaw') ? 'lockjaw' : 'sickness', () => self.maybeCheatDeath && self.maybeCheatDeath('disease'));
              } catch (e) {}
              return;
            }
            self.seRemove(target, st);
            try { self.say(self.seFill(def.expireText || ('{name} {verb} no longer ' + def.name.toLowerCase() + '.'), target, {})); } catch (e) {}
            try { if (self.trig) self.trig('onStatusExpired', { actor: isScholar ? 'p' : target, target: isScholar ? 'p' : target, statusId: st.id }); }
            catch (e) { console.warn('[status] onStatusExpired', e); }
          }
        }
      });
    },

    // Combat tick for one fighter at turn start. Returns true if the fight ended.
    seTickFighter: function (f) {
      if (!f || !f.alive || f._ticked) return false; // _ticked: this turn's is done (seOwnTurn)
      f._slowSteps = 0; // a new turn: the slowed step budget starts over
      this.tickStatuses(f, 'combat');
      try {
        if ((f.hp || 0) <= 0 && this.tbEndCheck && this.tbEndCheck()) return true;
      } catch (e) {}
      if (f.alive === false) return true; // finished by it: whoever they were, the turn is not theirs
      return false;
    },

    // Cure a status (ability/item/rest). Clears engine + legacy bridges. Narrates.
    cureStatus: function (target, effectId, source) {
      var def = this.seDef(effectId);
      // TWO POOLS (Steve 2026-10-09, break-it disease 2026-10-10): mundane
      // medicine never touches alien biology. The generic cure path is not a
      // back door around the pool law — alien conditions leave on their own
      // terms (meat-quirks expire; the warping viruses never do).
      if (def && def.pool === 'alien') {
        try { this.say('Earthly medicine doesn\u2019t touch alien biology \u2014 the ' + (def.name || effectId) + ' stays.'); } catch (e) {}
        return false;
      }
      var list = this.seList(target);
      var removed = false;
      var dropped = [];
      for (var i = list.length - 1; i >= 0; i--) {
        if (list[i].id === effectId) { dropped.push(list.splice(i, 1)[0]); removed = true; }
      }
      try {
        if (def && def.bridge) {
          if (target === 'scholar') {
            // MIRROR SYNC (break-it disease 2026-10-10): the old code
            // blanket-cleared s.diseases/s.poisons here. Curing one of two
            // active diseases wiped the OTHER's mirror too — the engine still
            // had it, but the mirror (which the herbal_remedy/purify buttons
            // and the journal badge read) said clean, and the button vanished
            // while you were still sick. Mirrors now drop only for the entries
            // actually removed, matched by _seq.
            for (var j = 0; j < dropped.length; j++) this.seDropMirror(target, dropped[j]);
          } else if (target && typeof target === 'object') {
            if (def.bridge.legacyField) target[def.bridge.legacyField] = 0;
            if (def.bridge.legacyFullField) target[def.bridge.legacyFullField] = 0;
          }
        }
      } catch (e) {}
      if (removed) {
        // RADIATION CURE (Steve 2026-11-08 13:12 CST): curing the
        // scholar's radiation sickness clears their exposure faster.
        // The pass is not the only relief.
        try { if (effectId === 'radiation_sickness' && this.pelletRadiationCured) this.pelletRadiationCured('p'); } catch (e) {}
        try {
          this.say(this.seFill((def && def.cureText) || '{name} {verb} recovering.', target, { source: source || 'treatment' }));
          this.audioEvent('statusCured', { id: effectId });
        } catch (e) {}
        // SIM TELEMETRY (2026-10-09): cures pair with contractions for
        // disease-economy analysis (which pool, what cured it).
        try {
          if (this.tele && def && (def.pool === 'mundane' || def.pool === 'alien')) {
            this.tele('cured', { id: effectId, pool: def.pool, target: target, source: source || '?' });
          }
        } catch (e) {}
      }
      return removed;
    },

    // Slow: movement multiplier for a fighter (1 = unaffected).
    seMoveMod: function (f) {
      try {
        var list = this.seList(f);
        var mod = 1;
        for (var i = 0; i < list.length; i++) {
          var def = this.seDef(list[i].id);
          if (def && def.effect === 'slow' && def.moveMult != null) mod *= def.moveMult;
        }
        return mod;
      } catch (e) { return 1; }
    },

    // Effective movement steps for monster step loops.
    seSteps: function (f) {
      var base = (f && f.speed) || 3;
      return Math.max(1, Math.floor(base * this.seMoveMod(f)));
    },

    // seOwnTurn: what they carry comes first, whoever they are and however the
    // turn then goes. It was read at a different place in each kind of turn, so
    // a stunned beast, stranger or attacker stopped bleeding and a friend did not.
    seOwnTurn: function (f, take) {
      if (!f || !f.alive || f.fled || f._ticked) return take();
      if (this.seTickFighter(f)) return undefined;
      f._ticked = true;
      try { return take(); } finally { delete f._ticked; this.seSyncControl(f); } // a root or a rope spent this turn is off them now, not a turn on
    },

    // seSpend: the one reader of a turn lost to a stun or a falter. True once
    // for each turn owed, and it is paid. Monsters, strangers, people who come
    // at you and your own all read it here; the bearer's stun takes their feet
    // and leaves their hands (game.js tbAdvance), as it always has.
    seSpend: function (f, field) {
      if (!f || !((f[field] || 0) > 0)) return false;
      f[field] -= 1;
      return true;
    },

    // Fear: roll fizzleChance — the fighter is too afraid to act. Narrates.
    seFizzle: function (f) {
      try {
        var list = this.seList(f);
        for (var i = 0; i < list.length; i++) {
          var def = this.seDef(list[i].id);
          if (def && def.effect === 'fizzle') {
            var ch = (def.fizzleChance != null) ? def.fizzleChance : 0.5;
            if (Math.random() < ch) {
              this.say(this.seFill('{name} {verb} too afraid to close in — the turn slips.', f, {}));
              return true;
            }
          }
        }
      } catch (e) {}
      return false;
    },

    // ============ DISEASE REWORK (Steve 2026-10-09) ============
    // Diseases never announce their names. Until diagnosed, a disease is its
    // symptoms; diagnosis (medical ability, herb lore, stethoscope, or a
    // medical villager's word) unlocks the true name, the class, and the cure.

    // Absolute dayPart index for easedUntil/chronic bookkeeping.
    partIdx: function () {
      try {
        var s = this.state.scholar || {};
        return (s.day || 0) * 4 + (this.dayPart || 0);
      } catch (e) { return 0; }
    },

    // Is this status id a disease (symptom-presented, diagnosis-gated)?
    seIsDisease: function (id) {
      var def = this.seDef(id);
      // TWO POOLS (Steve 2026-10-09): mundane only. Alien diseases (monster
      // bites, monster meat) are a separate pool with alien effects — they
      // are never diagnosed, eased, or cured by the mundane machinery.
      return !!(def && def.pool === 'mundane' && def.symptomLabel);
    },

    // Has this disease been diagnosed on this target?
    isDiagnosed: function (target, effectId) {
      try {
        if (target === 'scholar') {
          var s = this.state.scholar || {};
          s.diagnosed = s.diagnosed || {};
          return !!s.diagnosed[effectId];
        }
        if (target && typeof target === 'object') {
          target.diagnosed = target.diagnosed || {};
          return !!target.diagnosed[effectId];
        }
      } catch (e) {}
      return false;
    },

    // Diagnosis: unlock the true name. Narrates name + class + cure direction,
    // records in the codex. Never throws. Returns true.
    // ruinDirection(): compass direction of the nearest ruin tile from the
    // player, for the diagnosis->cure findability nudge (longsim disease r2
    // 2026-10-11). Canon (DISEASES.md): specific ruin medicine
    // (antibiotics/antiparasitic) is real — the nudge only names where to
    // look; it adds no medicine and changes no rates. Returns 'north',
    // 'south', 'east', 'west' per the line-19311 convention (dy<0 = north).
    ruinDirection: function () {
      try {
        var m = this.map;
        if (!m || !m.tiles) return null;
        var px = m.px, py = m.py, bx = -1, by = -1, bd = 1e9;
        for (var y = 0; y < 9; y++) for (var x = 0; x < 9; x++) {
          if (x === px && y === py) continue;
          var t = m.tiles[y] && m.tiles[y][x];
          if (!t || t.type !== 'ruin') continue;
          var d = Math.abs(x - px) + Math.abs(y - py);
          if (d < bd) { bd = d; bx = x; by = y; }
        }
        if (bx < 0) return null;
        var dx = bx - px, dy = by - py;
        return Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'east' : 'west') : (dy >= 0 ? 'south' : 'north');
      } catch (e) { return null; }
    },

    diagnoseDisease: function (target, effectId, opts) {
      opts = opts || {};
      var def = this.seDef(effectId);
      if (!def) return false;
      // TWO POOLS (break-it disease 2026-10-10): alien conditions are never
      // diagnosed by mundane medicine — there is no earthly name for them.
      // (The player reads them in the afflictions panel instead: what
      // happened, what changed, what it costs.)
      if (def.pool === 'alien') {
        if (!opts.silent) { try { this.say('No earthly diagnosis names this \u2014 it isn\u2019t a sickness of this earth.'); } catch (e) {} }
        return false;
      }
      try {
        if (target === 'scholar') {
          var s = this.state.scholar || {};
          s.diagnosed = s.diagnosed || {};
          s.diagnosed[effectId] = { day: s.day || 0, by: opts.by || 'you' };
          this.state.codex = this.state.codex || {};
          this.state.codex.diseases = this.state.codex.diseases || {};
          this.state.codex.diseases[effectId] = { diagnosed: s.day || 0, by: opts.by || 'you' };
        } else if (target && typeof target === 'object') {
          target.diagnosed = target.diagnosed || {};
          target.diagnosed[effectId] = true;
        }
      } catch (e) {}
      if (!opts.silent) {
        try {
          var cls = def['class'] || 'unknown';
          var clsHint = cls === 'bacterial' ? 'Antibiotics would end it.'
            : cls === 'parasitic' ? 'Antiparasitics would end it.'
            : cls === 'viral' ? 'No pill touches it \u2014 rest, water, care.'
            : 'Folk care and time.';
          var who = (target === 'scholar' || (target && target.kind === 'player')) ? 'You' : seName(this, target);
          // FINDABILITY NUDGE (longsim disease r2 2026-10-11): the cure for
          // bacterial/parasitic classes lives in ruin medicine cabinets
          // (canon, DISEASES.md) — but r1 showed no sim ever looted one in
          // 12 runs. Naming a concrete direction turns the pills from rumor
          // into a quest. Villager targets don't quest, so this is scholar-only.
          var ruinHint = '';
          if (target === 'scholar' && (cls === 'bacterial' || cls === 'parasitic')) {
            var rd = this.ruinDirection ? this.ruinDirection() : null;
            if (rd) ruinHint = ' The ruins to the ' + rd + ' sometimes still hold medicine cabinets — worth searching.';
          }
          this.say(who + (who === 'You' ? ' have' : ' has') + ' ' + def.name + '. ' +
            (def.diagnosedDesc || '') + ' (' + clsHint + ')' + ruinHint +
            (opts.by ? ' \u2014 diagnosed by ' + opts.by + '.' : ''));
          try { this.audioEvent('statusCured', { id: effectId }); } catch (e2) {}
        } catch (e) {}
      }
      return true;
    },

    // Display label for one status entry: symptom until diagnosed, true name after.
    // Poison and meat-quirks show their names (identifiable phenomena).
    diseaseLabel: function (target, st) {
      var def = this.seDef(st.id);
      if (!def) return { icon: '', label: st.id };
      if (def.symptomLabel && !this.isDiagnosed(target, st.id)) {
        return { icon: def.icon || '', label: def.symptomLabel };
      }
      return { icon: def.icon || '', label: def.name || st.id };
    },

    // Aggregated disease debuffs for a target: {hydrationDrain, kcalAbsorbMult, healMult, energyMult}.
    diseaseDebuffs: function (target) {
      var out = { hydrationDrain: 0, kcalAbsorbMult: 1, healMult: 1, energyMult: 1 };
      try {
        var list = this.seList(target);
        for (var i = 0; i < list.length; i++) {
          var def = this.seDef(list[i].id);
          if (!def || !def.debuff) continue;
          var db = def.debuff;
          out.hydrationDrain += (db.hydrationDrain || 0);
          if (db.kcalAbsorbMult) out.kcalAbsorbMult *= db.kcalAbsorbMult;
          if (db.healMult) out.healMult *= db.healMult;
          if (db.energyMult) out.energyMult *= (list[i].severe ? Math.min(db.energyMult, 0.5) : db.energyMult);
        }
      } catch (e) {}
      return out;
    },

    // Cure-table lookup: 'cure' | 'ease' | 'support' | 'no' (+ folk: 'slow'|'none').
    cureEffectFor: function (effectId, treatment) {
      var def = this.seDef(effectId);
      if (!def || !def.cure) return 'no';
      return def.cure[treatment] || 'no';
    },

    // Ease a disease entry: halve its tick for `parts` dayParts. Narrates.
    easeDisease: function (target, effectId, parts, source) {
      // TWO POOLS (break-it disease 2026-10-10): alien conditions are never
      // eased by mundane medicine either.
      try { var _ed = this.seDef && this.seDef(effectId); if (_ed && _ed.pool === 'alien') return false; } catch (e) {}
      try {
        var list = this.seList(target);
        for (var i = 0; i < list.length; i++) {
          if (list[i].id === effectId) {
            var until = this.partIdx() + (parts || 2);
            list[i].easedUntil = Math.max(list[i].easedUntil || 0, until);
            if (source) this.say(this.seFill('{name} {verb} eased a little \u2014 ' + source + '.', target, {}));
            return true;
          }
        }
      } catch (e) {}
      return false;
    },

    // AFFLICTIONS AS OFFERS (lane fights 2026-12-28): the classic affliction
    // panel (app.js renderAfflictionsSection) as data, so the play loop's pack
    // offers the same care behind the same gates, through the same calls.
    // afflictionOffers() -> {rows:[{who, label, desc, note, severe, alien, acts:[{key, label, sub}]}]}
    afflictionOffers: function () {
      var g = this, rows = [], s = g.state.scholar || {};
      var has = function (ab) { try { return !!g.hasAbility(ab); } catch (e) { console.warn('[afflictions] hasAbility', e); return false; } };
      var sick = (g.sickDiseases && g.sickDiseases()) || [], alien = (g.alienAfflictions && g.alienAfflictions()) || [];
      var v = (g.state && g.state.village) || {};
      var canDx = !!(g.canDiagnose && g.canDiagnose());
      for (var i = 0; i < sick.length; i++) {
        var e = sick[i], def = g.seDef(e.id) || {}, dl = g.diseaseLabel('scholar', e) || {}, dx = g.isDiagnosed('scholar', e.id);
        var acts = [];
        if (!dx && canDx) acts.push({ key: 'examine', label: 'Examine it', sub: 'Put a name to it' });
        if (has('herbal_remedy')) acts.push({ key: 'treat:herbal_remedy', label: 'Herbal remedy', sub: 'Your ability' });
        if (has('field_medicine')) acts.push({ key: 'treat:field_medicine', label: 'Field medicine', sub: 'Your ability' });
        if (has('triage')) acts.push({ key: 'treat:triage', label: 'Triage', sub: 'Your ability' });
        acts.push({ key: 'folk:rest', label: 'Rest up', sub: 'A folk remedy' }, { key: 'folk:fluids', label: 'Clean water', sub: 'A folk remedy' },
          { key: 'folk:tea', label: 'Bitter tea', sub: 'A folk remedy' }, { key: 'folk:fast', label: 'Fast', sub: 'A folk remedy' });
        (s.inventory || []).forEach(function (m) { if (m && m.medType && (m.doses || 0) > 0) acts.push({ key: 'med:' + m.medType, label: m.name, sub: m.doses + ' dose' + (m.doses > 1 ? 's' : '') + ' · read the label' }); });
        rows.push({ who: 'you', label: (dl.icon ? dl.icon + ' ' : '') + (dl.label || 'Unwell'), desc: dx ? (def.diagnosedDesc || def.description || '') : (def.description || ''), note: dx ? '' : 'Unnamed: examine to identify.', severe: !!e.severe, acts: acts });
      }
      for (var j = 0; j < alien.length; j++) {
        var a = alien[j];
        rows.push({ who: 'you', alien: true, label: (a.icon ? a.icon + ' ' : '') + a.label, desc: (a.description || '') + (a.transformation ? ' ' + a.transformation : ''),
          note: a.permanent ? 'It doesn\u2019t leave. No earthly medicine touches alien biology.' : 'It will pass on its own. No earthly medicine speeds it.', acts: [] });
      }
      if (g.hasStatus && g.hasStatus('scholar', 'tick_attached')) {
        var knows = !!(((g.state.codex || {}).techniques || {}).tick_removal) || has('triage') || has('field_medicine') || has('herbal_remedy');
        rows.push({ who: 'you', label: 'Tick attached', desc: 'Something itches at your ankle: a tick, latched on. Each day it stays, the fever risk climbs.', note: '', acts: [{ key: 'removetick', label: knows ? 'Remove the tick' : 'Remove the tick (blind, risky)', sub: '' }] });
      }
      Object.keys(v.sick || {}).forEach(function (vid) {
        var rec = v.sick[vid] || {}, name = vid;
        try { name = String(g.displayName ? g.displayName(vid) : vid).split(' ')[0]; } catch (e) { console.warn('[afflictions] name', e); }
        var acts = [];
        if (canDx && !rec.diagnosed) acts.push({ key: 'vexamine:' + vid, label: 'Examine ' + name, sub: 'Put a name to it' });
        acts.push({ key: 'vtend:' + vid, label: 'Tend ' + name, sub: '' });
        ['herbal_remedy', 'field_medicine', 'triage'].forEach(function (ab) {
          if (has(ab) && g.abilityLevel(ab) >= 2) acts.push({ key: 'vtreat:' + vid + ':' + ab, label: 'Treat ' + name, sub: (ab === 'herbal_remedy' ? 'Herbs' : ab === 'field_medicine' ? 'Field medicine' : 'Triage') + ' · 150 kcal' });
        });
        rows.push({ who: name, vid: vid, label: name + ': ' + (rec.diagnosed || 'sick (unnamed)'), desc: '', note: '', acts: acts });
      });
      return { rows: rows };
    },
    // afflictionDo(key): the classic panel's own call for that button.
    afflictionDo: function (k) {
      var offered = this.afflictionOffers().rows.some(function (r) { return r.acts.some(function (a) { return a.key === k; }); });
      if (!offered) return { ok: false, why: 'Not offered now.' };
      if (k === 'examine') this.examineSick();
      else if (k.indexOf('treat:') === 0) { var ab = k.slice(6); this.treatDisease(ab); this.gainAbilityXP(ab, 1); }
      else if (k.indexOf('folk:') === 0) this.folkRemedy(k.slice(5));
      else if (k.indexOf('med:') === 0) this.useMedicine(k.slice(4));
      else if (k.indexOf('vexamine:') === 0) this.examineSick(k.slice(9));
      else if (k.indexOf('vtend:') === 0) this.tendVillager(k.slice(6));
      else if (k.indexOf('vtreat:') === 0) { var parts = k.split(':'); this.treatVillager(parts[1], parts[2]); }
      else if (k === 'removetick') this.removeTick();
      return { ok: true };
    },
    // seShown(target): every status the target carries, as it can be told on
    // a card: icon, the label (a disease's symptom until it is diagnosed),
    // stacks. Control states whose legacy field is the clock (stunned,
    // rooted, bound, blinded, hesitating) are read from that field too, so a
    // state set outside applyControl is still shown while it holds.
    seShown: function (target) {
      var out = [], seen = {}, g = this;
      var holder = target === 'scholar' ? this.state.scholar : target;
      var add = function (id, st) {
        if (seen[id]) return;
        var def = g.seDef(id);
        if (!def) return;
        seen[id] = 1;
        // diseaseLabel's rule (symptom until diagnosed), read without writing.
        var dx = !!(holder && holder.diagnosed && holder.diagnosed[id]);
        var label = def.symptomLabel && !dx ? def.symptomLabel : (def.name || id);
        out.push({ id: id, icon: def.icon || '', label: label, stacks: (st && st.stacks) || 1 });
      };
      // A look writes nothing: the list is read where it is, never made.
      var list = (holder && typeof holder === 'object' && Array.isArray(holder.statuses)) ? holder.statuses : [];
      for (var i = 0; i < list.length; i++) if (list[i] && list[i].id) add(list[i].id, list[i]);
      if (target && typeof target === 'object') {
        if ((target.stunned || 0) > 0) add(target.stunFull ? 'stun_full' : 'stun');
        var ctl = { _frozen: 'frozen', _bound: 'bound', blind: 'blind', hesitate: 'hesitate' };
        for (var k in ctl) if ((target[k] || 0) > 0) add(ctl[k]);
      }
      return out;
    },
  };
  Object.assign(G, methods);

  // Exposed for tests.
  _g.StatusEffects = { seName: seName };
})(typeof window !== 'undefined' ? window : global);
