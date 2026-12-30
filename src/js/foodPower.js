// @ontology
// system: foodPower
// description: Food is fuel — every System ability burns kcal from the ONE economy (no mana pool); a topped-up user OVERCHARGES (+25% impact, max with the feast buff); village pantry tiers gate villager ability uses (starving: none, tight: only when outmatched, secure: normal, abundant: bonus uses). (Steve 2026-10-14: "Abilities should be stronger, and they were always meant to be powered by food.")
// provides:
//   - abilityKcalCost(abilityId, actionId, who)
//   - assemblyPriceMult(path, who)
//   - foodPowerGate()
//   - canFeedUse(who, id, act), feedUse(who, id, act) -> a use outside useAbility: the bearer's price from the asker's own body, or it does not happen
//   - burnFood(vid, kcal), burnBook(vid), burnOwed(vid), burnEaten(vid, paid) -> what a villager's gifts burned, owed to and eaten at their next meal; the book goes below zero when a whole piece gave more than was owed
//   - feedCombination(who, synId, kcal) -> a found combination's price each time it fires, from its holder's own body, or it does not fire (C37)
//   - overcharged()
//   - abilityPowerMult()
//   - overchargeMult()
//   - overchargeLine()
//   - villageDailyNeed()
//   - villageFoodDays()
//   - villageFoodTier()
// rules:
//   - one_economy: true (code: foodPower.js — kcal only, deducted from scholar.kcal; no mana/ability-point pool anywhere)
//   - data_cost_wins: true (code: foodPower.js — actions declaring cost.kcal keep their tuned number; the tier table only fills gaps)
//   - hunger_gate: true (code: foodPower.js — scholar.kcal < 500 refuses every ability with an "eat first" line; nothing is deducted on refusal; a human skill (lane 'skill') is never refused)
//   - skills_free: true (code: foodPower.js abilityKcalCost/useKcalFor/foodPowerGate — a human skill asks no food of anybody, the bearer included; Steve 2026-12-28: "Free for everyone. Only abilities eat.")
//   - overcharge: true (code: foodPower.js — kcal >= 75% of kcalCap → ×1.25 on player-sourced damage; takes the max with feastedMult, never stacks)
//   - village_tiers: true (code: foodPower.js — pantry days of food → starving/tight/secure/abundant; gates tbVillagerAbility uses, never the player's)
//   - honest_costs: true (code: foodPower.js — kcal cost shown on every ability button before use; the burn narrated after every real activation)
// consumes:
//   - state.scholar.kcal, kcalCap(), feastedActive(), feastedMult(), noteFeastedCombatUse()
//   - pantryKcalLive(), state.village.burnHistory / roster
//   - Game.useAbility, Game.payActionCost, Game._actionAvailable, Game.activatableAbilities, Game.activateAbility, Game.tbVillagerAbility, tbDamage player-source hook
// NOTE: self-attaching module (Object.assign(Game, methods)). Load AFTER
// abilityActions.js — every wrap below targets the unified dispatcher.
// Index order: directly after abilityActions.js.
(function () {
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;

  // Tier → kcal per activation. Data-declared cost.kcal always wins; this
  // table only fills the gaps so EVERY activatable ability burns something.
  // Scale: a day's food is ~2200 kcal; a fight's worth of casts should be a
  // real line item, not a rounding error and not a starvation sentence.
  const TIER_KCAL = {
    common: 25, uncommon: 40, utility: 40, combat: 60, wacky: 40,
    rare: 80, risky: 100, vile: 120, body_horror: 150,
  };
  const DEFAULT_KCAL = 40;
  const HUNGER_GATE_KCAL = 500; // the engine's STARVATION_THRESHOLD — the body won't burn what it doesn't have
  const V_BODY_HUNGER_GATE = 90; // a villager's own hunger (0-100) at which their body refuses to cast
  const V_USE_HUNGER_GATE = 80; // a use may not carry a villager past this (godpath.js V_HUNGER_GATE)
  const OVERCHARGE_FRAC = 0.75; // kcal >= 75% of cap → topped up
  const OVERCHARGE_MULT = 1.25;

  const methods = {
    // abilityKcalCost: the honest price of one activation. Data-declared
    // cost.kcal wins (tuned per ability); otherwise the tier table.
    // A committed build eats more: every same-path ability the caster holds
    // past the first raises the price by rules.assembly.kcalPerStep, the
    // same steps that make its payoff stronger (buildarounds assemblyMult).
    // who: a villager id; omitted, the player.
    abilityKcalCost(abilityId, actionId, who) {
      try {
        const abs = (this.data && this.data.abilities) || [];
        let ab = null;
        for (let i = 0; i < abs.length; i++) if (abs[i].id === abilityId) { ab = abs[i]; break; }
        if (!ab) return DEFAULT_KCAL;
        // A HUMAN SKILL IS FREE FOR EVERYONE (Steve 2026-12-28, question UI:
        // "Free for everyone. Only abilities eat."): a haymaker, a stare, a
        // bandage or an aimed shot asks no food of anybody. Its data carries no
        // kcal (abilities.json, lane 'skill'), and no tier price fills the gap.
        if (ab.lane === 'skill') return 0;
        let base = ab.useKcal || TIER_KCAL[ab.tier] || DEFAULT_KCAL;
        if (actionId && ab.actions) {
          for (let j = 0; j < ab.actions.length; j++) {
            const act = ab.actions[j];
            if (act.id === actionId && act.cost && act.cost.kcal) { base = act.cost.kcal; break; }
          }
        }
        return Math.round(base * this.assemblyPriceMult(ab.path, who));
      } catch (e) { return DEFAULT_KCAL; }
    },
    assemblyPriceMult(path, who) {
      try {
        const BA = globalThis.Scattering && globalThis.Scattering.buildarounds;
        const cfg = ((this.data.godpaths || {}).rules || {}).assembly || {};
        if (!path || !BA || !BA.pathCount || !cfg.kcalPerStep) return 1;
        const n = Math.max(1, BA.pathCount(this, path, who || null));
        return 1 + cfg.kcalPerStep * (n - 1);
      } catch (e) { return 1; }
    },

    // foodPowerGate: the hunger gate. Below the starvation threshold the
    // body refuses to burn — eat first. Checked BEFORE any cost is paid.
    foodPowerGate(abilityId) {
      try {
        // Only abilities eat: a human skill is not refused for hunger.
        if (abilityId && this.isSkillLane && this.isSkillLane(abilityId)) return { ok: true };
        const s = this.state.scholar || {};
        if ((s.kcal || 0) < HUNGER_GATE_KCAL) {
          return { ok: false, why: `Running on empty (${Math.round(s.kcal || 0)} kcal) — your body won't burn what it doesn't have. Eat first. (Abilities need ${HUNGER_GATE_KCAL}+ kcal.)` };
        }
        return { ok: true };
      } catch (e) { return { ok: true }; }
    },

    // overchargeMult: the one number for a topped-up fighter (player or,
    // through godpath.js villagerPowerMult, a well-fed villager).
    overchargeMult() { return OVERCHARGE_MULT; },

    // overcharged: topped up — at least 75% of the kcal bank filled.
    overcharged() {
      try {
        const s = this.state.scholar || {};
        const cap = (typeof this.kcalCap === 'function') ? this.kcalCap() : 2400;
        return (s.kcal || 0) >= OVERCHARGE_FRAC * cap;
      } catch (e) { return false; }
    },

    // abilityPowerMult: the ceiling, earned with food. Overcharge ×1.25 when
    // topped up; the feast buff when higher. Max wins — never stacks, so the
    // label always names one true number.
    abilityPowerMult() {
      let m = 1;
      try { if (this.overcharged()) m = Math.max(m, OVERCHARGE_MULT); } catch (e) {}
      try {
        if (typeof this.feastedActive === 'function' && this.feastedActive() &&
            typeof this.feastedMult === 'function') m = Math.max(m, this.feastedMult());
      } catch (e) {}
      return m;
    },

    // overchargeLine: the visible label. Empty when feasted (the FEASTED
    // label covers it) or not topped up.
    overchargeLine() {
      try {
        if (!this.overcharged()) return '';
        if (typeof this.feastedActive === 'function' && this.feastedActive() &&
            typeof this.feastedMult === 'function' && this.feastedMult() > OVERCHARGE_MULT) return '';
        return `OVERCHARGED · damage ×${OVERCHARGE_MULT}`;
      } catch (e) { return ''; }
    },

    // ---- village food security: the group's engine ----
    // villageDailyNeed: measured 7-day rolling burn, else roster × 1000.
    villageDailyNeed() {
      try {
        const v = this.state.village || {};
        const hist = (v.burnHistory || []).filter(x => x > 0);
        if (hist.length) return Math.round(hist.reduce((a, b) => a + b, 0) / hist.length);
        return ((v.roster || []).length || 12) * 1000;
      } catch (e) { return 12000; }
    },
    // villageFoodDays: days of real pantry food at the measured burn.
    villageFoodDays() {
      try {
        const v = this.state.village || {};
        const pk = (typeof this.pantryKcalLive === 'function') ? this.pantryKcalLive(v) : 0;
        const need = this.villageDailyNeed() || 12000;
        return pk / need;
      } catch (e) { return 0; }
    },
    // villageFoodTier: ABUNDANT ≥7d, SECURE 3–7d, TIGHT 1–3d, STARVING <1d.
    villageFoodTier() {
      const d = this.villageFoodDays();
      if (d >= 7) return 'abundant';
      if (d >= 3) return 'secure';
      if (d >= 1) return 'tight';
      return 'starving';
    },
    // villagerBodyCanCast(vid): the hunger gate, the villager's side of the
    // player's "eat first" rule (scholar.kcal < 500). A villager whose own
    // body is starving (hunger >= 90 of 100) burns nothing they do not
    // have; everyone else may cast whatever the pantry holds. One gate for
    // both grid casts (tbVillagerAbility) and subclass verbs
    // (godpath.js villagerCast). Unknown villager: allowed (fail open —
    // a foreign blade's camp feeds them).
    villagerBodyCanCast(vid) {
      try {
        if (!vid || typeof this.npcNeeds !== 'function') return true;
        const n = this.npcNeeds(vid);
        return !n || (n.hunger || 0) < V_BODY_HUNGER_GATE;
      } catch (e) { console.warn('[foodPower] villagerBodyCanCast', e); return true; }
    },
    // canFeedUse / feedUse(who, id, act): ONE PRICE FOR EVERYONE (the lead,
    // 2026-12-24; Steve: "when in doubt we treat them the same way"). A use of
    // a gift that does not go through useAbility asks here: the bearer's
    // price, the asker's own body. Too hungry to pay: it does not happen.
    // who: a villager id; 'p' or 'player', the bearer.
    // burnFood(vid, kcal): WHAT A GIFT BURNED IS EATEN BACK (Steve: "they were
    // always meant to be powered by food"; the lead, 2026-12-24). A villager's
    // use used to raise their hunger and nothing else, and supper, sized by
    // the body alone, wiped it: no food ever left the pantry. Now they are
    // hungrier until they eat, and owe their next meal that much, kcal for
    // kcal (game.js villagerMealDay, burnEaten). A negative kcal gives it back.
    // Food comes in whole pieces, so the book runs both ways: a burn too small
    // for a piece waits, and what a piece gave past the burn (book below zero)
    // pays for the next one. They feel only what they still owe.
    burnFood(vid, kcal) {
      try {
        // a foreign person's burn is on their own fire's books, eaten at its
        // next meal (game.js simVillageDay); they keep no hunger meter of their own
        const far = !!(this.isForeign && this.isForeign(vid));
        const v = far ? this.personBooks(vid) : this.state.village, n = far ? null : this.npcNeeds(vid);
        if (!v || (!n && !far) || !kcal) return;
        const B = v.npcBurn = v.npcBurn || {}, was = this.burnOwed(vid);
        B[vid] = (B[vid] || 0) + kcal;
        if (!B[vid]) delete B[vid];
        if (n) n.hunger = Math.max(0, Math.min(100, (n.hunger || 0) + Math.round((this.burnOwed(vid) - was) / 25)));
      } catch (e) { console.warn('[foodPower] burnFood', e); }
    },
    burnBook(vid) { return ((((this.personBooks ? this.personBooks(vid) : this.state.village) || {}).npcBurn || {})[vid]) || 0; },
    burnOwed(vid) { return Math.max(0, this.burnBook(vid)); },
    // The day's eating is done: the body eats first, so what is short is short
    // of the burn, stays owed, and stays felt. What was covered eases the
    // hunger the burn itself put on, once.
    burnEaten(vid, paid) {
      const owed = this.burnOwed(vid);
      if (!owed) return 0;
      const book = owed - paid, left = Math.max(0, book), eaten = owed - left;
      const far = !!(this.isForeign && this.isForeign(vid));
      const B = (far ? this.personBooks(vid) : this.state.village).npcBurn, n = far ? null : this.npcNeeds(vid);
      if (Math.abs(book) >= 1) B[vid] = book; else delete B[vid];
      if (n) n.hunger = Math.max(Math.round(left / 25), (n.hunger || 0) - Math.round(eaten / 25));
      if (eaten > 0) this.tele('gift_eaten', { who: vid, kcal: Math.round(eaten), left: Math.round(left) });
      return eaten;
    },
    // A VILLAGER'S HUMAN SKILL IS NOT PRICED AS A GIFT (our decision, the lead's,
    // 2026-12-25): a haymaker, a stare or a bandage has no gift's price here and
    // hunger does not refuse it. Steve answered (2026-12-28): free for everyone,
    // the bearer too; only abilities eat.
    useKcalFor(who, id, act) {
      const me = who === 'p' || who === 'player' || who === this.villagerId;
      if (this.isSkillLane(id)) return 0; // free for everyone (Steve 2026-12-28)
      const card = this.data.abilities.find(a => a.id === id) || {};
      // a price stated on the action is what payActionCost takes from the
      // bearer, as stated; only an unstated one rises with a committed path
      const stated = act && (((card.actions || []).find(a => a.id === act) || {}).cost || {}).kcal;
      if (stated) return stated;
      // a treatment's own bill comes on top, as activateAbility charges it
      const native = act ? 0 : ((card.legacyCost || {}).kcal || 0);
      return this.abilityKcalCost(id, act, me ? undefined : who) + native;
    },
    canFeedUse(who, id, act) {
      try {
        const me = who === 'p' || who === 'player' || who === this.villagerId;
        const kcal = this.useKcalFor(who, id, act);
        if (me) return this.foodPowerGate(id).ok && (this.state.scholar.kcal || 0) >= kcal;
        if (!kcal) return true; // nothing asked of the body
        const n = this.npcNeeds(who);
        return !n || (n.hunger || 0) + kcal / 25 < V_USE_HUNGER_GATE;
      } catch (e) { console.warn('[foodPower] canFeedUse', e); return false; }
    },
    feedUse(who, id, act) {
      try {
        if (!this.canFeedUse(who, id, act)) return false;
        const me = who === 'p' || who === 'player' || who === this.villagerId;
        const kcal = this.useKcalFor(who, id, act);
        if (!kcal) return true;
        if (me) this.state.scholar.kcal -= kcal;
        else this.burnFood(who, kcal);
        this.tele('gift_fed', { who: me ? 'player' : who, ability: id, act: act || null, kcal });
        return true;
      } catch (e) { console.warn('[foodPower] feedUse', e); return false; }
    },
    // feedCombination(who, synId, kcal): A COMBINATION EATS WHEN IT FIRES
    // (C37; Steve's pick 2026-12-28: "a food price like abilities"). The
    // same gates as any use outside useAbility (canFeedUse): the bearer's
    // "eat first" and enough in the belly; a villager not carried past the
    // use's hunger gate. Paid, it fires; refused, it does not, and nothing
    // is taken. The bearer is told what it burned.
    feedCombination(who, synId, kcal, o) {
      try {
        if (!(kcal > 0)) return true;
        const me = who === 'p' || who === 'player' || who === this.villagerId;
        if (me) {
          const s = this.state.scholar;
          if (!this.foodPowerGate().ok || (s.kcal || 0) < kcal) return false;
          s.kcal -= kcal;
          const syn = ((this.data && this.data.synergies) || []).find(x => x.id === synId);
          if (!(o && o.quiet)) this.say(`(${(syn && syn.name) || synId} burned ${kcal} kcal.)`);
        } else {
          const n = this.npcNeeds ? this.npcNeeds(who) : null;
          if (n && (n.hunger || 0) + kcal / 25 >= V_USE_HUNGER_GATE) return false;
          this.burnFood(who, kcal);
        }
        this.tele('combination_fed', { who: me ? 'player' : who, synergy: synId, kcal });
        return true;
      } catch (e) { console.warn('[foodPower] feedCombination', e); return false; }
    },
  };

  Object.assign(Game, methods);

  // ---- wraps ----

  // payActionCost: inject the tier kcal cost when the action's data didn't
  // declare one. The _fpCtx stash is set by the useAbility wrapper below so
  // the atomic precheck-then-pay ordering is preserved — a refused tap never
  // burns.
  const _payActionCost = Game.payActionCost;
  Game.payActionCost = function (cost) {
    try {
      const ctx = this._fpCtx;
      if (ctx && !(cost && cost.kcal)) {
        const kc = this.abilityKcalCost(ctx.abilityId, ctx.actionId);
        cost = Object.assign({}, cost, { kcal: kc });
        ctx.injectedKcal = kc;
      }
    } catch (e) {}
    return _payActionCost.call(this, cost);
  };

  // useAbility: the hunger gate, then the tier-cost injection (via _fpCtx),
  // then the burn narrated on real success. Data-declared burns narrate too —
  // no silent drains.
  // billFor(G, before): tag the bill just said with the first narration the
  // action said after `before` (off-save: log lines rebuild from text on
  // load, and then the message box falls back to the line before the bill).
  function billFor(G, before) {
    const log = G.log || [];
    const bill = log[log.length - 1];
    if (!bill || !/food becomes/.test(String(bill))) return;
    let i = 0;
    if (before) { i = log.lastIndexOf(before) + 1; if (i === 0) return; }
    for (; i < log.length - 1; i++) {
      const e = log[i], s = (e && e.surface) || 'narration';
      if (s === 'narration' || s === 'feedback') { bill.billFor = String(e); return; }
    }
  }
  const _useAbility = Game.useAbility;
  Game.useAbility = function (abilityId, actionId, target) {
    try {
      const gate = this.foodPowerGate(abilityId);
      if (!gate.ok) { this.say(gate.why + ' (' + abilityId + ')'); return false; }
      // declared burn, for the narration (injected burn is captured via _fpCtx)
      let declared = 0;
      try {
        const def = (typeof this.abilityActionDef === 'function') ? this.abilityActionDef(abilityId, actionId) : null;
        declared = (def && def.action && def.action.cost && def.action.cost.kcal) || 0;
      } catch (e) {}
      this._fpCtx = { abilityId: abilityId, actionId: actionId, injectedKcal: 0 };
      // The last line before the action: the bill names the first line the
      // action itself said (billFor), so the message box can show what the
      // food paid for even when a journal note or "that costs your action"
      // came between them (browser pilot 2026-12-18).
      const _before = (this.log && this.log.length) ? this.log[this.log.length - 1] : null;
      let result;
      try { result = _useAbility.call(this, abilityId, actionId, target); }
      finally {
        const ctx = this._fpCtx;
        this._fpCtx = null;
        const burned = (ctx && ctx.injectedKcal) || declared;
        if (result !== false && burned > 0) {
          try { this.say(`(−${burned} kcal — food becomes ${String(abilityId).replace(/_/g, ' ')}.)`); } catch (e) {}
          try { billFor(this, _before); } catch (e) { console.warn('[foodPower] bill line', e); }
          // PULLING WEIGHT (Steve 2026-11-15: "most activities should count
          // towards pulling weight"): food burned into an ability in a fight
          // is the bearer's labour for the village, not a second dinner; the
          // freeloader clock credits it as work.
          try {
            const fighting = (this.tbfight && !this.tbfight.over) || (typeof this.inCombat === 'function' && this.inCombat());
            if (fighting && typeof this.recordWorkHist === 'function') this.recordWorkHist(this.villagerId, burned);
          } catch (e) { console.warn('[foodPower] work credit', e); }
        }
      }
      return result;
    } catch (e) { return _useAbility.call(this, abilityId, actionId, target); }
  };

  // activateAbility: legacy hardcoded branches (blood_magic, time_skip,
  // dowsing, echo_location). Hunger-gated like everything else. blood_magic
  // is the kcal SOURCE — its price is HP, never kcal. The others burn their
  // tier cost; refusals burn nothing (time_skip's two refusal conditions and
  // echo_location's 1/day are checked first; any other branch's refusal is
  // given back after it answers; dowsing on dry ground still pays).
  const _activateAbility = Game.activateAbility;
  Game.activateAbility = function (id, target) {
    try {
      if (!id || id.indexOf('.') !== -1) return _activateAbility.call(this, id, target);
      const gate = this.foodPowerGate(id);
      if (!gate.ok) { this.say(gate.why + ' (' + id + ')'); return false; }
      if (id === 'blood_magic') return _activateAbility.call(this, id, target);
      const s = this.state.scholar || {};
      if (id === 'time_skip' && (s.timeSkipDay === s.day || (this.inCombat && this.inCombat()))) {
        return _activateAbility.call(this, id, target); // its own refusal; no burn
      }
      if (id === 'echo_location' && s.echoDay === s.day) {
        return _activateAbility.call(this, id, target); // its own refusal; no burn
      }
      const kc = this.abilityKcalCost(id, null);
      if ((s.kcal || 0) < kc) { this.say(`Not enough energy — need ${kc} kcal. (${id})`); return false; }
      s.kcal -= kc;
      const healingBefore = id === 'field_medicine' ? this._feastPreHp() : null;
      let r;
      this._foodBill = { kcal: kc }; // the branch's own notice waits for this one
      try { r = _activateAbility.call(this, id, target); } finally { this._foodBill = null; }
      const ab = ((this.data || {}).abilities || []).find(a => a.id === id);
      const native = r === false ? 0 : (((ab || {}).legacyCost || {}).kcal || 0);
      // REFUSALS BURN NOTHING (w10 2026-12-27, the lead's call): a press its
      // own branch refuses (herbal "Not sick", purify "Not poisoned",
      // nothing to bury, no dead in reach, a treatment already used) gives
      // the food back; the refusal line already said why. Dowsing is the
      // exception by design: the stick is held and the food is spent even
      // on dry ground (test-dowsing).
      const refunded = r === false && id !== 'dowsing';
      if (refunded) s.kcal += kc;
      try {
        // Dowsing on dry ground states only the food it took: nothing
        // became anything (it was always told as a success).
        if (refunded) { /* nothing spent, nothing to bill */ }
        else if (r === false) { if (kc) this.say(`(\u2212${kc} kcal spent.)`); }
        else if (id === 'field_medicine') {
          const healingAfter = this._feastPreHp();
          const restored = Math.max(0, (healingAfter.fighter ?? healingAfter.scholar) - (healingBefore.fighter ?? healingBefore.scholar));
          this.say(`Field Medicine: restored ${restored} HP.${kc + native ? ` (−${kc + native} kcal.)` : ''}${(s.bloodPriceWound || 0) > 0 ? ' Maximum HP lost to Blood Price recovers 10 per night.' : ''}`);
        } else if (kc + native) this.say(`(−${kc + native} kcal — food becomes ${String(id).replace(/_/g, ' ')}.)`);
      } catch (e) { console.warn('[foodPower] activation notice', e); }
      return r;
    } catch (e) { return _activateAbility.call(this, id, target); }
  };

  // _actionAvailable: the hunger gate reaches the buttons — a starving
  // scholar's abilities show "eat first", not a fake affordance.
  const __actionAvailable = Game._actionAvailable;
  if (typeof __actionAvailable === 'function') {
    Game._actionAvailable = function (abilityId, action) {
      try {
        const gate = this.foodPowerGate(abilityId);
        if (!gate.ok) return { ok: false, why: 'Running on empty — eat first. (Abilities need 500+ kcal.)' };
      } catch (e) {}
      return __actionAvailable.call(this, abilityId, action);
    };
  }

  // activatableAbilities: costs visible BEFORE use, overcharge visible when
  // live. Appended to desc (never the name — app.js keys abilityDescs by name).
  const _activatableAbilities = Game.activatableAbilities;
  Game.activatableAbilities = function () {
    const out = _activatableAbilities.call(this);
    try {
      const oc = this.overchargeLine();
      for (const a of out) {
        // Show the complete unchanged activation and native treatment bill.
        const ab = ((this.data || {}).abilities || []).find(x => x.id === (a.abilityId || a.id));
        const native = a.actionId ? 0 : (((ab || {}).legacyCost || {}).kcal || 0);
        const kc = ((a.cost && a.cost.kcal) || this.abilityKcalCost(a.abilityId, a.actionId)) + native;
        if (kc && !/kcal/.test(a.desc || '')) a.desc = (a.desc ? a.desc + ' ' : '') + `(${kc} kcal)`;
        if (oc && a.combat && !/OVERCHARGED/.test(a.desc || '')) a.desc = (a.desc ? a.desc + ' ' : '') + 'Your attacks: ' + oc;
      }
    } catch (e) {}
    return out;
  };

  // tbVillagerAbility: the village tier gates NPC casts. Starving villages
  // conserve every calorie (no casts); tight villages cast only when
  // outmatched; abundant villages earn ONE bonus cast per fight — when the
  // original's per-fight flags would block a cast, one spent flag is cleared
  // and the bonus is spent (the daily scream stays daily).
  const _tbVillagerAbility = Game.tbVillagerAbility;
  if (typeof _tbVillagerAbility === 'function') {
    Game.tbVillagerAbility = function (v) {
      try {
        const tier = this.villageFoodTier();
        // PARITY (Steve: "when in doubt we treat them the same way"): the
        // player's cast gate is their own body (kcal < 500 refuses). The
        // villager's is now the same kind of gate — THEIR body — not the
        // village pantry. The old rule (starving village: no villager
        // casts at all, the player unaffected) was a death spiral: the
        // hungrier the village, the worse its fighters, the less it ate.
        if (!this.villagerBodyCanCast(v && v.villagerId)) return false;
        if (tier === 'tight' || tier === 'starving') {
          const f = this.tbfight;
          const liveMonsters = ((f && f.fighters) || []).filter(m => m.kind === 'monster' && m.alive && !m.fled);
          if (liveMonsters.length < 2) return false; // conserve unless outmatched
        }
        const r = _tbVillagerAbility.call(this, v);
        if (r || tier !== 'abundant') return r;
        // Abundant bonus: one extra cast per fight. Try each spent per-fight
        // flag; the bonus is spent ONLY when the retry really casts (a blind
        // monster can't be sanded twice — the trigger must hold).
        const f = this.tbfight || {};
        const fid = f.id != null ? f.id : ('r' + (f.round || 0) + 'd' + ((this.state.scholar || {}).day || 0));
        if (v._vBonusFight !== fid) { v._vBonusFight = fid; v._vBonusCasts = 1; }
        if ((v._vBonusCasts || 0) > 0) {
          for (const fl of ['_vSandThrown', '_vLoomed', '_vRaged']) {
            if (!v[fl]) continue;
            v[fl] = false;
            const r2 = _tbVillagerAbility.call(this, v);
            if (r2) { v._vBonusCasts--; return true; }
            v[fl] = true; // trigger didn't hold — restore, bonus unspent
          }
        }
        return r;
      } catch (e) { return _tbVillagerAbility.call(this, v); }
    };
  }
})();
