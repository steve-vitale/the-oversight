// @ontology
// system: minds
// description: Every mind that is not a Haven villager's dawn chooses here, with the decision core's idea (docs/VILLAGER-BRAIN.md): list what can be done, score each option from what the chooser knows and who they are, pick the best (near-ties by a deterministic hash roll, never Math.random). Four users. (1) THE COMBAT BRAIN: a villager's fight turn — which foe (focus fire on the most killable threat, the one mauling a badly wounded friend, the one a held trigger or status interaction can bite), and which held ability (the hand-written ones in game.js tbVillagerAbilityCast and the subclass verbs in godpath.js villagerCast on ONE score scale; a setup turn is not spent on a foe the next blow kills). (2) ALIEN PERSONAS: each of the twelve picks targets by who they are and uses the six-ability kit it carries (Steve: "more like adversarial villagers. Monsters with intelligence and personality, characters." / "the 12 must range across real personalities"); persona preferences are data (alienPlayers.json mind). (3) FOREIGN VILLAGES and (4) CONTENDERS call mindPick for their choices. The SURVIVAL FLOOR is not here and is not touched: villager-agency.js fighterState / fighterShouldFlee decide leaving a fight.
// provides:
//   - mindRoll(key) -> deterministic [0,1) from the world seed and a key (FNV-1a -> mulberry32)
//   - mindPick(options, key, opts) -> the chosen {id, score, ...}: weighted among the top 3 within the near band, by mindRoll(key); null when nothing scores above 0
//   - combatRead(v) -> {foes, allies, hp, wounded, danger} from one fighter's seat
//   - combatTargetScores(actor, weights, opts) -> [{key, f, score, parts}] best first (one scorer for villagers and aliens)
//   - combatFocusTarget(v) -> foe key a villager should strike this turn, or null (one foe, or the brain is off)
//   - combatSituation(v) -> the facts the ability scores read
//   - combatAbilityScore(id, I, x) -> 0..10 worth of a hand-written villager ability right now (5 = worth the turn)
//   - combatAbilityPick(v, options) -> the option to cast, or null (below the cast line, or a subclass verb scores higher)
//   - combatStatusValue(statusId, target) -> what statusEffects.json interactions add when that status lands on that target
//   - combatTriggerLeans(holder) -> {has, lacks, onKill} read from the trigger bus entries the holder carries
//   - apMind(pid) -> the persona's mind record (alienPlayers.json mind, with defaults)
//   - apChooseTarget(m) -> the fighter this persona goes for
//   - apKitTurn(m, t) -> {consumed, t} : the persona uses its kit this turn (free steps, then at most one scored move)
//   - apStrikeMod(m, t, base) -> {base, skip, line}: kit passives and persona restraint on the melee strike
//   - apAfterStrike(m, t, landed) -> persona beats after a strike (savoring)
//   - vaCharacter(v) -> {bold, proud, giving, from}: who a foreign village is (its people's temperaments, else a stable hash)
//   - vaFamineChoice(v, linked) -> 'beg' | 'raid' | 'endure': a hungry village's scored choice (villageAgency.js _vaFamineAct)
//   - contenderPresses(id, score) -> boolean: a would-be leader presses their claim today (villager-agency.js agencyLeadershipTick)
// rules:
//   - deterministic: no Math.random in any choice here; rolls are mindRoll keyed by fight, round and actor (code: mindRoll)
//   - one_scale: hand-written villager abilities and subclass verbs are compared on the same 0..10 scale; below 5 nothing is cast (code: combatAbilityPick)
//   - floor_untouched: nothing here keeps anyone in a fight; fleeing is villager-agency.js fighterShouldFlee (code: none here)
//   - kit_is_carried: a persona only uses an ability in the kit its fighter carries (apProgressiveKit), so kit use grows with encounters (code: apKitTurn)
//   - knowledge_safe_lines: persona kit lines never name the alien truth; they use the fighter's shown name (code: apKitTurn)
// consumes:
//   - Scattering.combat (isFoe, distanceToBody), Scattering.triggers (holderOf, entriesFor), Scattering.Godpath (villagerCastPlan, finishTacticalEscape)
//   - Game.tbfight, tbDangerCells, tbDamage, tbCanOccupy, tbBlocked, hasStatus, applyControl, npcHasAbility, data.statusEffects, apPersona, apKnowsAlien, state.worldSeed
(function () {
  'use strict';
  const S = globalThis.Scattering || {};
  const Game = S.Game;
  if (!Game) return;

  const _warned = {};
  function warn(where, e) {
    const k = String(where);
    if (_warned[k]) return;
    _warned[k] = true;
    try {
      const GP = S.GP;
      if (GP && typeof GP.warn === 'function') { GP.warn('minds:' + where, e); return; }
    } catch (e2) { console.warn('[minds] warn sink', e2); }
    console.warn('[minds] ' + where + (e ? ': ' + (e && e.message || e) : ''));
  }

  // ---------- deterministic rolls ----------
  function hash01(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    let a = (h + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function seedOf(game) {
    try { return ((game.state && game.state.worldSeed) || (game.map && game.map.worldSeed) || 0) >>> 0; }
    catch (e) { warn('seedOf', e); return 0; }
  }
  function fightKey(game, actor, salt) {
    const f = game.tbfight || {};
    return [(game.state.scholar || {}).day || 0, f.round || 0, f.turnIdx || 0, (actor && actor.key) || '', salt || ''].join('|');
  }

  const clamp01 = (x) => (x < 0 ? 0 : (x > 1 ? 1 : x));
  const hpFrac = (o) => (o.hp || 0) / Math.max(1, o.maxHp || 1);
  const isOurs = (o) => o.kind === 'player' || o.kind === 'villager' || o.kind === 'ally';
  const C = () => (globalThis.Scattering || {}).combat;
  function dist(a, b) {
    try { return C().distanceToBody(a.mx, a.my, b); }
    catch (e) { return Math.max(Math.abs((a.mx || 0) - (b.mx || 0)), Math.abs((a.my || 0) - (b.my || 0))); }
  }
  const controlled = (m) => (m.stunned || 0) > 0 || (m._frozen || 0) > 0 || (m._bound || 0) > 0 || (m.blind || 0) > 0 || (m.hesitate || 0) > 0;
  const loadedBlow = (o) => !!(o._vAimBonus || o._vDeadAim || o._vAmbushReady || o._vHaymakerReady || o.aimed);
  function has(game, fighter, statusId) {
    try {
      if (game.hasStatus && game.hasStatus(fighter, statusId)) return true;
      const legacy = { stun: 'stunned', frozen: '_frozen', bound: '_bound', blind: 'blind', hesitate: 'hesitate' }[statusId];
      return !!(legacy && (fighter[legacy] || 0) > 0);
    } catch (e) { warn('has', e); return false; }
  }

  // What a villager's next strike is worth (game.js tbVillagerTurn: 4..8 plus
  // half the weapon bonus, times any loaded setup).
  function expectedStrike(v) {
    let e = 6 + Math.round((v.wbonus || 0) / 2);
    if ((v._vRageRounds || 0) > 0) e *= 2;
    for (const k of ['_vAimBonus', '_vDeadAim', '_vAmbushReady', '_vHaymakerReady']) if (v[k] && v[k].mult) e *= v[k].mult;
    return e;
  }

  // Villager target weights by the fight tag their temperament gives them
  // (villager-agency.js fighterState): the brave go for the kill and the
  // biggest threat, the helpful for whoever is mauling a friend, the
  // cautious for what cannot hit back.
  const VILLAGER_WEIGHTS = {
    brave: { kill: 3, threat: 2, near: 1.5, focus: 1.5, guard: 1.2, open: 0.5, lean: 1 },
    helpful: { kill: 2, threat: 1, near: 1.5, focus: 2, guard: 2.8, open: 0.8, lean: 1 },
    cautious: { kill: 2, threat: 0.5, near: 2, focus: 1.8, guard: 1, open: 2, lean: 1 },
  };
  const STICKY = 0.85;   // the target they were on keeps it unless clearly beaten
  const CAST_LINE = 5;   // an ability worth less than this is not worth the turn
  const WOUNDED_LINE = 0.4;

  // ---------- persona minds (alienPlayers.json `mind`) ----------
  const DEFAULT_MIND = { target: { near: 2, wounded: 0.5 }, kit: {} };

  const methods = {
    mindRoll(key) { return hash01(seedOf(this) + '|' + String(key)); },

    // mindPick(options, key, opts): options [{id, score}], the decision
    // core's arbiter for everyone else — top `top` (3) options within
    // `band` (0.34) of the best, weighted by score, one hash roll.
    mindPick(options, key, opts) {
      opts = opts || {};
      const list = (options || []).filter(o => o && o.score > 0);
      if (!list.length) return null;
      list.sort((a, b) => (b.score - a.score) || (String(a.id) < String(b.id) ? -1 : 1));
      const band = opts.band != null ? opts.band : 0.34;
      const pool = list.filter(o => o.score >= list[0].score * band).slice(0, opts.top || 3);
      if (pool.length === 1) return pool[0];
      let tot = 0;
      for (const o of pool) tot += o.score;
      let r = this.mindRoll(key) * tot;
      for (const o of pool) { r -= o.score; if (r < 0) return o; }
      return pool[pool.length - 1];
    },

    // ================= THE COMBAT BRAIN =================
    combatRead(v) {
      const f = this.tbfight;
      if (!f || !v) return null;
      const foes = [], allies = [];
      const cb = C();
      for (const o of (f.fighters || [])) {
        if (!o || !o.alive || o.fled || o === v || o.key === v.key) continue;
        if (cb.isFoe(v, o)) foes.push(o);
        else if (isOurs(o) || o.kind === v.kind) allies.push(o);
      }
      let wounded = null;
      for (const a of allies) if (hpFrac(a) < WOUNDED_LINE && (!wounded || hpFrac(a) < hpFrac(wounded))) wounded = a;
      let danger = null;
      try { danger = this.tbDangerCells ? this.tbDangerCells() : null; } catch (e) { warn('danger cells', e); }
      return { foes, allies, hp: hpFrac(v), wounded, danger };
    },

    // combatTriggerLeans(holder): what the pieces this fighter carries want
    // in a target, read from the trigger bus — "onHit if targetLacks burn"
    // wants a foe that is not burning yet; an onKill piece wants the kill.
    combatTriggerLeans(holder) {
      const out = { has: [], lacks: [], onKill: false };
      try {
        const T = (globalThis.Scattering || {}).triggers;
        if (!T || !T.entriesFor || !T.holderOf) return out;
        const L = T.holderOf(this, holder);
        if (!L || !L.id) return out;
        for (const entry of (T.entriesFor(this, L, null) || [])) {
          for (const t of (entry.triggers || [])) {
            if (!t || !t.on) continue;
            const c = t.if || {};
            if (c.role && c.role !== 'self') continue;
            if (t.on === 'onKill') { out.onKill = true; continue; }
            if (t.on !== 'onHit' && t.on !== 'onStrike') continue;
            if (c.targetHas != null) out.has.push(c.targetHas);
            if (c.targetLacks != null) out.lacks.push(c.targetLacks);
          }
        }
      } catch (e) { warn('trigger leans', e); }
      return out;
    },

    // combatStatusValue(statusId, target): the extra a status is worth on
    // THIS target because of a status interaction (statusEffects.json):
    // stun on something already afraid also costs it its attack (cowed),
    // slow on a charge wind-up breaks the charge (mired). Negative when the
    // interaction only undoes something (fire on a bound target).
    combatStatusValue(statusId, target) {
      let v = 0;
      try {
        const list = ((this.data || {}).statusEffects || {}).interactions || [];
        for (const it of list) {
          if (!it || it.when !== 'apply') continue;
          const applied = Array.isArray(it.applied) ? it.applied : [it.applied];
          if (applied.indexOf(statusId) < 0) continue;
          if (it.targetHas != null && !has(this, target, it.targetHas)) continue;
          if (it.targetWindup != null) {
            const tg = target.telegraph;
            const pat = tg && (tg.pattern || tg.kind || (tg.attack && tg.attack.pattern));
            if (pat !== it.targetWindup) continue;
            if (target.mdef && target.mdef.uninterruptible) continue;
          }
          const ef = it.effect || {};
          if (ef.interrupt || ef.control || ef.apply) v += 1.5;
          else if (ef.extend || ef.damagePerStack) v += 1;
          else if (ef.remove) v -= 1.5;
        }
      } catch (e) { warn('status value', e); }
      return v;
    },

    // combatTargetScores(actor, W, opts): one scorer for whoever is choosing
    // a target. parts are each 0..1; the weights say who the chooser is.
    combatTargetScores(actor, W, opts) {
      opts = opts || {};
      const R = opts.read || this.combatRead(actor);
      if (!R || !R.foes.length) return [];
      const E = opts.strike || expectedStrike(actor);
      let maxMax = 1;
      for (const o of R.foes) maxMax = Math.max(maxMax, o.maxHp || o.hp || 1);
      const leans = (W.lean || 0) > 0 ? this.combatTriggerLeans(actor) : null;
      const out = [];
      for (const o of R.foes) {
        const d = dist(actor, o);
        const p = {};
        p.kill = Math.max(clamp01(E / Math.max(1, o.hp || 1)), 0.6 * (1 - hpFrac(o)));
        if (leans && leans.onKill) p.kill = clamp01(p.kill * 1.3);
        p.threat = clamp01((o.telegraph ? 0.6 : 0) + 0.4 * ((o.maxHp || o.hp || 1) / maxMax));
        p.near = 1 / (1 + Math.max(0, d - 1));
        let on = 0;
        for (const a of R.allies) if (dist(a, o) <= 1) on++;
        p.focus = clamp01(on / 2);
        p.guard = 0;
        if (R.wounded) {
          if (dist(R.wounded, o) <= 1) p.guard = 1;
          else if (o.telegraph && (o.telegraph.cells || []).some(c => c.cx === R.wounded.mx && c.cy === R.wounded.my)) p.guard = 1;
        }
        p.open = controlled(o) ? 1 : 0;
        p.lean = 0;
        if (leans) {
          let n = 0;
          for (const s of leans.has) if (has(this, o, s)) n++;
          for (const s of leans.lacks) if (!has(this, o, s)) n++;
          p.lean = clamp01(n / 2);
        }
        // parts only personas weigh
        p.wounded = 1 - hpFrac(o);
        p.strong = (o.maxHp || o.hp || 1) / maxMax;
        p.bearer = o.kind === 'player' ? 1 : 0;
        p.afraid = has(this, o, 'fear') ? 1 : 0;
        p.hurtMe = actor._lastHurtBy && actor._lastHurtBy === o.key ? 1 : 0;
        p.fresh = (actor._apStruck && actor._apStruck[o.key]) ? 0 : 1;
        p.loaded = loadedBlow(o) ? 1 : 0;
        p.whim = (W.whim || 0) ? this.mindRoll(fightKey(this, actor, 'whim:' + o.key)) : 0;
        let sc = 0;
        for (const k of Object.keys(W)) sc += (W[k] || 0) * (p[k] || 0);
        out.push({ key: o.key, f: o, d, score: +sc.toFixed(4), parts: p });
      }
      out.sort((a, b) => (b.score - a.score) || (a.d - b.d) || (String(a.key) < String(b.key) ? -1 : 1));
      return out;
    },

    // combatFocusTarget(v): the foe this villager goes for. One foe: nothing
    // to choose (null keeps the engine's nearest). The target they were on
    // keeps their attention unless another clearly outscores it.
    // (Failing-control seam: combatBrainOff.)
    combatFocusTarget(v) {
      try {
        if (this.combatBrainOff || !v) return null;
        const R = this.combatRead(v);
        if (!R || R.foes.length < 2) return null;
        const W = VILLAGER_WEIGHTS[v.ai] || VILLAGER_WEIGHTS.helpful;
        const sc = this.combatTargetScores(v, W, { read: R });
        if (!sc.length) return null;
        let top = sc[0];
        const prev = v._cbTarget ? sc.find(s => s.key === v._cbTarget) : null;
        if (prev && prev.score >= top.score * STICKY) top = prev;
        v._cbTarget = top.key;
        return top.key;
      } catch (e) { warn('focus target', e); return null; }
    },

    combatSituation(v) {
      const f = this.tbfight || {};
      const R = this.combatRead(v) || { foes: [], allies: [], hp: 1, wounded: null };
      const foes = R.foes;
      let near = null, nd = 1e9, total = 0, weakest = null;
      for (const m of foes) {
        const d = dist(v, m);
        if (d < nd) { nd = d; near = m; }
        total += (m.maxHp || m.hp || 0);
        if (!weakest || (m.hp || 0) < (weakest.hp || 0)) weakest = m;
      }
      let focus = near;
      if (foes.length >= 2) {
        const k = this.combatFocusTarget(v);
        const ff = k ? foes.find(m => m.key === k) : null;
        if (ff) focus = ff;
      }
      const E = expectedStrike(v);
      return {
        v, hp: R.hp, losing: R.hp < 0.5, foes, n: foes.length, near, nearD: nd, weakest, focus,
        focusHits: focus ? Math.ceil(Math.max(1, focus.hp || 1) / Math.max(1, E)) : 99,
        totalMaxHp: total, nontrivial: total >= 40 || foes.length >= 2,
        woundedAlly: R.wounded, round: f.round || 1,
      };
    },

    // combatAbilityScore(id, I, x): what a hand-written villager ability is
    // worth this turn, on the subclass verbs' scale (godpath.js V_PLAN:
    // 5 = worth a turn, 8 = the play). x = facts only the cast site knows.
    combatAbilityScore(id, I, x) {
      x = x || {};
      const setup = (base) => (I.focusHits <= 1 ? 2 : base + (I.focusHits >= 3 ? 0.5 : 0));
      switch (id) {
        case 'scream_cheese':
          return 5 + 0.7 * Math.max(0, (x.targets || 1) - 1) + 2 * Math.min(2, x.interrupts || 0)
            + (I.woundedAlly ? 1.5 : 0) + (I.losing ? 1 : 0) + (I.nontrivial ? 0 : -2) + (x.combo || 0);
        case 'pocket_sand': return 5.5 + (x.isFocus ? 0.8 : 0) + (x.followUp ? 1 : 0) + (I.nontrivial ? 0 : -1);
        case 'fear_aura': return 6 + ((I.woundedAlly || I.losing) ? 1 : 0);
        case 'rage': return I.focusHits <= 1 ? 2 : (I.nontrivial ? 6.5 : 5);
        case 'shoulder_check': return 5 + (x.protectsOther && (x.worstFrac || 1) < 0.5 ? 2.5 : 0);
        case 'war_cry': return 7.5 + 0.5 * Math.max(0, I.n - 1) + (x.combo || 0);
        case 'tripwire': return I.nontrivial ? (x.movers ? 5.6 : 5) : 3.5;
        case 'intimidating_presence': return (x.knownFearless ? 1 : 5.5) + (I.n >= 2 ? 0.5 : 0);
        case 'peacemaker': return 6 + (I.hp < 0.3 ? 1.5 : 0);
        case 'come_get_some': return I.losing ? 2 : 5.2 + (x.pullsOffWounded ? 2 : 0);
        case 'hogtie': return 7 - (x.fireRisk ? 2.5 : 0);
        case 'ambush': return setup(5.5);
        case 'haymaker': return setup(6);
        case 'dead_aim': return setup(6.2);
        case 'patient_aim': return (I.nearD <= 1 && I.hp < 0.5) ? 3 : setup(5.6);
        case 'trade_of_blows': return setup(5.8);
        case 'settle_debt': return I.focusHits <= 1 ? 2 : 5 + Math.min(3, (x.bonus || 0) / 6);
        case 'brawler_instinct': return I.round <= 2 ? 5.4 : 5;
        default: return CAST_LINE;
      }
    },

    // combatAbilityPick(v, options): options [{id, sc, cast, i}] in the old
    // cascade's order. Returns the one to cast: the best score at or above
    // the cast line, unless a subclass verb this villager holds scores
    // higher (then null: godpath.js casts the verb right after). With the
    // brain off, the first option, as the cascade always did.
    combatAbilityPick(v, options) {
      try {
        if (!options || !options.length) return null;
        if (this.combatBrainOff) return options[0];
        const sorted = options.slice().sort((a, b) => (b.sc - a.sc) || (a.i - b.i));
        const best = sorted[0];
        let verb = null;
        try {
          const GP = (globalThis.Scattering || {}).Godpath;
          verb = (GP && GP.villagerCastPlan) ? GP.villagerCastPlan(this, v) : null;
        } catch (e) { warn('verb plan', e); }
        v._cbLast = { best: best.id, sc: best.sc, verb: verb ? verb.key : null, verbSc: verb ? verb.sc : null, options: sorted.map(o => o.id + ':' + o.sc) };
        if (best.sc < CAST_LINE) return null;
        if (verb && verb.sc > best.sc) return null;
        return best;
      } catch (e) { warn('ability pick', e); return (options && options[0]) || null; }
    },

    // ================= ALIEN PERSONAS =================
    apMind(pid) {
      try {
        const p = this.apPersona ? this.apPersona(pid) : null;
        const m = (p && p.mind) || {};
        return { target: m.target || DEFAULT_MIND.target, kit: m.kit || {}, spares: m.spares || 0, prolong: m.prolong || 0,
          savor: m.savor || 0, distract: m.distract || 0, boredAfter: m.boredAfter || 0, shy: m.shy || 0, holdsBack: m.holdsBack || 0 };
      } catch (e) { warn('apMind', e); return { target: DEFAULT_MIND.target, kit: {} }; }
    },

    // apChooseTarget(m): the persona goes for whoever its character wants —
    // the hunter for the strongest prey, the executioner for the one named
    // on the warrant, the frightened one for the collector of dread.
    apChooseTarget(m) {
      try {
        if (this.apMindsOff) return null;
        const R = this.combatRead(m);
        if (!R || !R.foes.length) return null;
        if (R.foes.length === 1) return R.foes[0];
        const mind = this.apMind(m.alienPid);
        const W = Object.assign({}, mind.target);
        const kit = m.abilities || [];
        if (kit.indexOf('tracker') >= 0) W.wounded = (W.wounded || 0) + 1.5;        // reads the blood trail
        if (kit.indexOf('eyes_in_back') >= 0) W.loaded = (W.loaded || 0) + 2;       // sees the wind-up behind her
        const sc = this.combatTargetScores(m, W, { read: R, strike: 11 });
        if (!sc.length) return null;
        let top = sc[0];
        const prev = m._cbTarget ? sc.find(s => s.key === m._cbTarget) : null;
        if (prev && prev.score >= top.score * STICKY) top = prev;
        m._cbTarget = top.key;
        return top.f;
      } catch (e) { warn('apChooseTarget', e); return null; }
    },

    // apKitTurn(m, t): the kit the fighter carries, used. Free steps first
    // (they cost no turn), then at most one scored move that does. Returns
    // {consumed}. Every line uses the fighter's shown name.
    apKitTurn(m, t) {
      const out = { consumed: false };
      try {
        if (this.apMindsOff || !m || !t) return out;
        const f = this.tbfight;
        const kit = m.abilities || [];
        const holds = (id) => kit.indexOf(id) >= 0;
        const mind = this.apMind(m.alienPid);
        const pref = (id) => (mind.kit[id] != null ? mind.kit[id] : 1);
        const K = m._apKit = m._apKit || {};
        const nm = m.name || 'The stranger';
        const R = this.combatRead(m) || { foes: [] };
        const turn = m.apTurns || 0;
        const roll = (salt) => this.mindRoll(fightKey(this, m, salt + ':' + turn));
        const use = (id) => { try { this.tele && this.tele('alien_kit_use', { pid: m.alienPid, ability: id }); } catch (e) { warn('tele kit', e); } K.used = (K.used || 0) + 1; };

        // --- persona beats that cost the turn before any choice ---
        if (K.savor) {
          K.savor = 0;
          this.say(`${nm} stops, head tilted, replaying the last blow. Smiling. (An opening.)`);
          out.consumed = true; return out;
        }
        if (mind.distract > 0 && turn > 1 && roll('distract') < mind.distract) {
          this.say(`${nm} looks away mid-fight — at a bird, at the light, at nothing. (An opening.)`);
          out.consumed = true; return out;
        }
        if (mind.boredAfter > 0 && turn >= mind.boredAfter && hpFrac(m) > 0.6 && !K.bored) {
          K.bored = true; m.fled = true;
          this.say(`${nm} sighs, loudly, and simply walks off. This stopped being fun.`);
          out.consumed = true; return out;
        }
        if (mind.shy > 0 && hpFrac(m) < mind.shy) { m._wantsRetreat = true; }

        // --- free steps ---
        if (holds('adrenaline_control') && !K.adrenaline && hpFrac(m) < 0.5) {
          K.adrenaline = true; m._apAdrenaline = 3; use('adrenaline_control');
          this.say(`${nm}'s breathing changes — fast, even, deliberate. The next blows land harder.`);
        }
        if (holds('third_eye') && !K.thirdEye) {
          const amb = R.foes.find(o => o._vAmbushReady && dist(m, o) <= 2);
          if (amb) {
            K.thirdEye = true; delete amb._vAmbushReady; use('third_eye');
            this.say(`${nm} turns and looks straight at ${amb.name}. The ambush is seen.`);
          }
        }
        if (holds('soft_step') && (K.slipTurn == null || turn - K.slipTurn >= 2)) {
          const adjNow = R.foes.filter(o => dist(m, o) <= 1).length;
          if (adjNow >= 2) {
            let best = null;
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
              if (!dx && !dy) continue;
              const nx = m.mx + dx, ny = m.my + dy;
              if (this.tbCanOccupy ? !this.tbCanOccupy(m, nx, ny) : this.tbBlocked(nx, ny)) continue;
              const probe = { mx: nx, my: ny };
              const adj = R.foes.filter(o => dist(probe, o) <= 1).length;
              const keeps = dist(probe, t) <= 1 ? 0 : 1;
              const cost = adj * 2 + keeps;
              if (!best || cost < best.cost) best = { nx, ny, cost, adj };
            }
            if (best && best.adj < adjNow) {
              m.mx = best.nx; m.my = best.ny; K.slipTurn = turn; use('soft_step');
              this.say(`${nm} slips sideways out of the press — quiet feet, no wasted motion.`);
            }
          }
        }

        // --- one scored move ---
        const d = dist(m, t);
        const opts = [];
        const offer = (id, base, run) => { if (holds(id)) opts.push({ id, score: +(base * pref(id)).toFixed(3), run }); };
        if (!K.triage && hpFrac(m) < 0.45) offer('triage', 7.5, () => {
          K.triage = true;
          const amt = Math.round((m.maxHp || 80) * 0.15) + 5;
          m.hp = Math.min(m.maxHp, (m.hp || 0) + amt);
          this.say(`${nm} steps back and works on the wound with practiced hands. (+${amt})`);
        });
        const threat = R.foes.find(o => loadedBlow(o) && dist(m, o) <= 1);
        if (threat && K.readTurn !== turn - 1) offer('game_sense', 6.8, () => {
          K.readTurn = turn;
          let moved = 0;
          for (let i = 0; i < 2; i++) {
            let best = null;
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
              if (!dx && !dy) continue;
              const nx = m.mx + dx, ny = m.my + dy;
              if (this.tbCanOccupy ? !this.tbCanOccupy(m, nx, ny) : this.tbBlocked(nx, ny)) continue;
              const dd = dist({ mx: nx, my: ny }, threat);
              if (!best || dd > best.dd) best = { nx, ny, dd };
            }
            if (!best || best.dd <= dist(m, threat)) break;
            m.mx = best.nx; m.my = best.ny; moved++;
          }
          this.say(moved ? `${nm} reads ${threat.name}'s wind-up and is simply not there when it comes.` : `${nm} reads ${threat.name}'s wind-up — and has nowhere to go.`);
        });
        if (!m._apAim && K.aimTurn !== turn - 1) offer('patient_aim', d > 1 ? 6.5 : (hpFrac(t) > 0.6 ? 5.2 : 3), () => {
          K.aimTurn = turn; m._apAim = 2; m.exposedTurns = 1;
          this.say(`${nm} goes still and sights along the blade. The next strike will be the one that counts. (Open while aiming.)`);
        });
        if (d >= 2 && d <= 4) offer('eagle_eye', 6, () => {
          const dmg = 5 + Math.floor(roll('eagle') * 4);
          this.say(`${nm} picks the angle from where they stand and throws.`);
          this.tbDamage(t.key, dmg, nm + "'s thrown blade", m.key);
        });
        const villagers = R.foes.filter(o => o.kind === 'villager');
        if (!K.diplomat && villagers.length && turn >= 2) offer('diplomat', 5.8, () => {
          K.diplomat = true;
          const mark = villagers.slice().sort((a, b) => hpFrac(a) - hpFrac(b))[0];
          const sealed = this.contestFleeSealed ? this.contestFleeSealed({ fight: f }) : false;
          if (!sealed && !(mark.rallied > 0) && (mark.ai === 'cautious' || hpFrac(mark) < 0.6)) {
            mark.fled = true;
            try { const GP = (globalThis.Scattering || {}).Godpath; if (GP && GP.finishTacticalEscape) GP.finishTacticalEscape(this, f, mark); } catch (e) { warn('diplomat escape', e); }
            this.say(`${nm} speaks to ${mark.name}, low and reasonable: this is not their fight. ${mark.name} believes it, and goes.`);
          } else {
            this.say(`${nm} speaks to ${mark.name}, low and reasonable: this is not their fight. ${mark.name} does not move.`);
          }
        });
        if (!K.scrounge && d >= 2 && d <= 3) offer('scrounger', 5.4, () => {
          K.scrounge = true;
          const dmg = 3 + Math.floor(roll('junk') * 4);
          this.say(`${nm} snatches something off the ground and hurls it.`);
          this.tbDamage(t.key, dmg, nm + "'s thrown junk", m.key);
        });
        if (!K.squirrels) offer('squirrel_friend', 5.2, () => {
          K.squirrels = true;
          const dmg = 3 + Math.floor(roll('squirrels') * 3);
          this.say(`Something small and furious drops out of the branches onto ${t.kind === 'player' ? 'you' : t.name}. ${nm} claps, delighted.`);
          this.tbDamage(t.key, dmg, 'the squirrels', m.key);
        });
        if (!K.rain && hpFrac(m) < 0.8) offer('rain_dancer', 5, () => {
          K.rain = true;
          let wet = false;
          try { const w = this.state.weather || {}; wet = !!(w.raining || w.rain || w.kind === 'rain' || w.type === 'rain'); } catch (e) { warn('weather', e); }
          if (wet) { m.hp = Math.min(m.maxHp, (m.hp || 0) + 8); this.say(`${nm} turns their face up into the rain and dances a few steps. It seems to help. (+8)`); }
          else this.say(`${nm} dances a few steps, looking hopefully at the sky. Nothing happens. (An opening.)`);
        });
        if (!opts.length) return out;
        const pick = this.mindPick(opts, fightKey(this, m, 'kit:' + turn), { band: 0.8 });
        if (!pick || pick.score < CAST_LINE) return out;
        pick.run(); use(pick.id);
        out.consumed = true;
        return out;
      } catch (e) { warn('apKitTurn', e); return out; }
    },

    // apStrikeMod(m, t, base): the melee strike through the kit's passives
    // and the persona's restraint. skip = they do not strike this turn.
    apStrikeMod(m, t, base) {
      const out = { base, skip: false, line: null };
      try {
        if (this.apMindsOff || !m || !t) return out;
        const kit = m.abilities || [];
        const holds = (id) => kit.indexOf(id) >= 0;
        const mind = this.apMind(m.alienPid);
        const nm = m.name || 'The stranger';
        const tn = t.kind === 'player' ? 'you' : t.name;
        // restraint first: an honourable or atoning fighter does not strike the nearly down
        if (mind.spares > 0 && hpFrac(t) < mind.spares && !(m._lastHurtBy === t.key && mind.spares < 0.3)) {
          out.skip = true;
          out.line = holds('generous')
            ? `${nm} lowers the blade and steps back from ${tn}. "Breathe. Then again."`
            : `${nm} checks the blow — ${tn === 'you' ? 'you are' : tn + ' is'} in no state to answer it. They wait.`;
          return out;
        }
        let b = base;
        if (holds('steady_hands')) b = Math.max(b, 11);
        if (holds('night_eyes') && this.isNight && this.isNight()) b += 2;
        m._apStruck = m._apStruck || {};
        if (holds('taste_vision') && !m._apStruck[t.key]) b += 3;
        if (holds('evidence_board')) b += Math.min(3, Object.keys(m._apStruck).length);
        if ((m._apAdrenaline || 0) > 0) { b = Math.round(b * 1.3); m._apAdrenaline -= 1; }
        if (m._apAim) { b = Math.round(b * m._apAim); m._apAim = 0; out.line = `${nm}'s aimed strike lands exactly where it was pictured.`; }
        if (mind.holdsBack > 0) b = Math.max(1, Math.round(b * (1 - mind.holdsBack)));
        // the one who studies pain does not end the lesson early
        if (mind.prolong > 0 && hpFrac(t) < mind.prolong && b >= (t.hp || 0)) {
          b = Math.max(1, (t.hp || 1) - 1);
          out.line = `${nm} turns the blade at the last instant — a wound, not an ending. Not yet.`;
        }
        m._apStruck[t.key] = (m._apStruck[t.key] || 0) + 1;
        out.base = b;
        return out;
      } catch (e) { warn('apStrikeMod', e); return out; }
    },

    apAfterStrike(m, t, landed) {
      try {
        if (this.apMindsOff || !m) return;
        const mind = this.apMind(m.alienPid);
        if (mind.savor > 0 && (landed || 0) >= 12 && this.mindRoll(fightKey(this, m, 'savor:' + (m.apTurns || 0))) < mind.savor) {
          (m._apKit = m._apKit || {}).savor = 1;
        }
      } catch (e) { warn('apAfterStrike', e); }
    },
  };

  // ================= FOREIGN VILLAGES and CONTENDERS =================
  // Who a foreign village IS: read from its own people's temperaments when
  // its roster carries them (a bold fire, a generous one), else a stable
  // hash of the village id. Kept on v.inner.mind (plain data; an old save
  // without it gets it on first read).
  const TEMPER_BOLD = { bold: 0.85, hotheaded: 0.9, reckless: 0.9, steady: 0.5, cautious: 0.2, gentle: 0.25, anxious: 0.15, stoic: 0.5, curious: 0.6 };
  const TEMPER_GIVE = { gentle: 0.8, warm: 0.85, steady: 0.55, cautious: 0.5, bold: 0.4, hotheaded: 0.3, stoic: 0.5, anxious: 0.45, curious: 0.55 };
  Object.assign(methods, {
    vaCharacter(v) {
      try {
        if (!v) return { bold: 0.5, proud: 0.5, giving: 0.5 };
        v.inner = v.inner || {};
        // Cached, unless it was read from history and their people have since
        // been met (genVillageRoster gives adults a temperament, 2026-11-18).
        if (v.inner.mind && v.inner.mind.bold != null && !(v.inner.mind.from === 'their history' && (v.roster || []).some(p => p && (p.temperament || (p.personality && p.personality.temperament))))) return v.inner.mind;
        let nb = 0, ng = 0, n = 0;
        for (const p of (v.roster || [])) {
          const t = p && ((p.personality && p.personality.temperament) || p.temperament);
          if (!t) continue;
          nb += TEMPER_BOLD[t] != null ? TEMPER_BOLD[t] : 0.5;
          ng += TEMPER_GIVE[t] != null ? TEMPER_GIVE[t] : 0.5;
          n++;
        }
        const h = (salt) => hash01('village|' + (v.id || v.name || '') + '|' + salt);
        const mind = {
          bold: +(n ? nb / n : 0.25 + 0.5 * h('bold')).toFixed(3),
          giving: +(n ? ng / n : 0.25 + 0.5 * h('give')).toFixed(3),
          proud: +(0.2 + 0.6 * h('proud')).toFixed(3),
          from: n ? 'their people' : 'their history',
        };
        if (v.isSplinter && v.splinterCause === 'hardline') mind.bold = Math.max(mind.bold, 0.8);
        v.inner.mind = mind;
        return mind;
      } catch (e) { warn('vaCharacter', e); return { bold: 0.5, proud: 0.5, giving: 0.5 }; }
    },
    // vaFamineChoice(v, linked): a hungry foreign village that knows Haven
    // chooses: BEG, RAID or ENDURE another day. Scored by who they are and
    // what they believe of Haven (opinion, the link); the share that acts
    // at all keeps the old pace (8% of hungry days, 25% when linked),
    // rising the longer the hunger lasts. One deterministic roll.
    vaFamineChoice(v, linked) {
      try {
        const ch = this.vaCharacter(v);
        const inner = v.inner || {};
        const op = v.opinion || 0;
        const beg = 1 * (1 - 0.6 * ch.proud) * (op >= 0 ? 1.2 : 0.7) * (linked ? 1.3 : 1) * (0.6 + 0.4 * ch.giving);
        const raid = 1 * (0.3 + ch.bold) * (op < -10 ? 1.8 : 0.6) * (1 - 0.5 * ch.giving) * (linked ? 0.7 : 1);
        const p = Math.min(0.6, (linked ? 0.25 : 0.08) * (1 + 0.15 * Math.min(5, Math.max(0, (inner.famineDays || 0) - 2))));
        const endure = (beg + raid) * (1 - p) / p;
        const day = (this.state.scholar || {}).day || 0;
        const pick = this.mindPick([{ id: 'beg', score: beg }, { id: 'raid', score: raid }, { id: 'endure', score: endure }],
          'famine|' + (v.id || '') + '|' + day, { band: 0 });
        try { this.tele && this.tele('village_famine_choice', { village: v.id, pick: pick && pick.id, beg: +beg.toFixed(3), raid: +raid.toFixed(3), bold: ch.bold }); } catch (e) { warn('tele famine', e); }
        return pick ? pick.id : 'endure';
      } catch (e) { warn('vaFamineChoice', e); return 'endure'; }
    },
    // contenderPresses(id, score): a would-be leader (goal 'lead', standing
    // score 20+, the gate the old roll kept) decides whether to press their
    // claim today — bolder, less trusting of the bearer, and more standing
    // all lean in. Mean pace about the old 10%. One deterministic roll.
    contenderPresses(id, score) {
      try {
        let temper = 'steady';
        try { temper = this.npcTemper ? (this.npcTemper(id) || 'steady') : 'steady'; } catch (e) { warn('contender temper', e); }
        const bold = TEMPER_BOLD[temper] != null ? TEMPER_BOLD[temper] : 0.5;
        let trust = 50;
        try { const t = ((this.state.village || {}).trust || {})[id]; if (t != null) trust = t; } catch (e) { warn('contender trust', e); }
        const stand = clamp01(((score || 0) - 20) / 40);
        const p = Math.max(0.02, Math.min(0.3, 0.10 * (0.5 + bold) * (1.4 - 0.8 * clamp01(trust / 100)) * (0.8 + 0.4 * stand)));
        const day = (this.state.scholar || {}).day || 0;
        return this.mindRoll('lead|' + id + '|' + day) < p;
      } catch (e) { warn('contenderPresses', e); return false; }
    },
  });

  Object.assign(Game, methods);

  // WHO HURT THEM LAST: a persona remembers whose blow just landed (the
  // raging one turns on it; the honourable one answers it). Read-through
  // wrap: the damage call is untouched, the key is noted afterwards.
  const _tbDamage = Game.tbDamage;
  if (typeof _tbDamage === 'function') {
    Game.tbDamage = function (key, dmg, label, sourceKey) {
      const landed = _tbDamage.apply(this, arguments);
      try {
        if (landed > 0 && sourceKey && this.tbfight) {
          const t = this.tbFighter ? this.tbFighter(key) : null;
          if (t && t.alienPid && sourceKey !== t.key) t._lastHurtBy = sourceKey;
        }
      } catch (e) { warn('lastHurtBy', e); }
      return landed;
    };
  }
  S.minds = { hash01, VILLAGER_WEIGHTS, CAST_LINE, expectedStrike };
})();
