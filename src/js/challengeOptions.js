// @ontology
// system: challenge
// description: Contests and events read the build (plan Phase 4, 2026-11-14). ONE helper, challengeOptions(ctx), turns the holder's abilities (by path/role/pool/subclass, not ids), tracks, knowledge, worn keepsakes, statuses, gear and godhood into extra options, meter head starts and changes to authored options, from the rules in src/data/challenge-options.json. Every gated option carries its requirement in its label, "(needs X N+)", and its stake in its sub line. Steve: "contests are to be played, not as RNG." / "control must change the board, not the numbers" / "Decisions, not chores." / "If you don't know, it doesn't show." Also owns the played choice beat (crises and data-driven events ride the contest modal as kind 'beat') and the build-gated answers of the open village beats (beg, raid, succession, petition, justice).
// provides:
//   - challengeData() -> the challenge-options.json record
//   - challengeBuild() -> {abilities, tracks, skills, domains, keepsakes, gear, pack, god, hpFrac, trauma, sick} read through public functions only
//   - challengeMeets(req, ctx) -> {ok, known, label}; known = the holder has evidence the requirement exists (a lower level, a carried item, a worn keepsake of the lane)
//   - challengeStake(d, ctx) -> the stake line for an effect object ("Cover +2 · 4-16 dmg · -150 kcal")
//   - challengeOptions(ctx) -> {options, base, baseWhy, mods}; ctx = {kind, id, cat, phase, meter:{label,key}, dmgScale, max}
//   - challengeApply(ctx, choices) -> authored choices with mods applied + at most ctx.max gated options appended (never at index 0)
//   - challengeApplyDo(d, opts) -> log; the beat effect vocabulary (note, dmg, heal, kcal, give, pantry, trauma, trust, favor, fracture, unity, notability, trackXP, learn, loot, moment)
//   - challengeBeat(def) -> opens (or queues) a played choice beat on the contest modal; challengePump() opens the next queued beat when nothing else holds the modal
//   - challengeBeatChoose(idx) -> resolves a beat choice (contestChoose routes kind 'beat' here)
//   - challengeYield() -> an open, unanswered beat gives the modal back to a firing contest and requeues
//   - challengeCrisis(kind, ctx) -> the crisis's choice beat (progression.js fireCrisis)
//   - evChallenge(ev) -> events.json handler for every event that carries a `beat`
//   - challengeEventsDue() -> dawn catch-up for beat events (old saves and successors, via triggerEvent)
//   - challengeSiteOptions(kind) -> gated answers for an open village beat; challengeAnswer(kind, id) -> the taken option (costs paid) or null
// rules:
//   - requirement_in_label: a gated option's label ends "(needs X N+)"; the stake rides the sub line (code: challengeOptions, challengeStake)
//   - dont_know_dont_show: an unmet option shows (locked) only when challengeMeets reports known; otherwise it is absent (code: challengeOptions)
//   - never_only_way: gated options are appended to authored choices and never replace them; a locked option is refused aloud and costs nothing (code: challengeApply, contests.js contestChoose)
//   - beats_never_kill: beat damage goes through addHealth with minHealth 1 (code: challengeApplyDo)
//   - one_modal: a beat never overwrites an active contest, show or fight; crises and events always queue and open after the player's next action or sleep has settled, never inside it (code: challengeBeat, challengePump, pumpAfter)
// consumes:
//   - Game.data.challengeOptions, Game.data.abilities, Game.data.knowledge, Game.data.events
//   - ownedAbilityIds, abilityDef, playerTracks, trackLevelFor, wornKeepsakes, keepsakeLane, keepsakePowerLevel, itemDef, contestKnowledge (public reads only)
//   - addHealth, kcalCap, stockPantry, bumpTrust, apAdjustFavor, leadShift, addNotability, gainTrackXP, learnSkill, rollAlienLoot, alienLootGrant, recordMoment, triggerEvent
//   - state.activeContest, state.challengeQueue, state.firedEvents
(function () {
  'use strict';
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;
  const warn = (m) => { try { console.warn('[challenge] ' + m); } catch (e) { /* console unavailable */ } };
  const cap = (s) => String(s || '').replace(/_/g, ' ').replace(/^./, c => c.toUpperCase());
  const arr = (v) => (v == null ? [] : (Array.isArray(v) ? v : [v]));

  function data() { return (Game.data && Game.data.challengeOptions) || {}; }
  function labels(kind) { return ((data().labels || {})[kind]) || {}; }

  // ---------- the build, read through public functions ----------
  function build(G) {
    const s = (G.state && G.state.scholar) || {};
    const B = { abilities: [], tracks: {}, skills: {}, domains: {}, keepsakes: [], gear: [], pack: [], god: null, hpFrac: 1, trauma: s.trauma || 0, sick: false };
    try {
      for (const id of (G.ownedAbilityIds ? G.ownedAbilityIds() : [])) { const d = G.abilityDef(id); if (d) B.abilities.push(d); }
    } catch (e) { warn('abilities: ' + e.message); }
    try {
      const tr = G.playerTracks ? G.playerTracks() : {};
      for (const t of Object.keys(tr)) B.tracks[t] = G.trackLevelFor ? G.trackLevelFor(tr[t].xp || 0, 'player') : (tr[t].level || 0);
    } catch (e) { warn('tracks: ' + e.message); }
    try {
      const sk = ((G.state.codex || {}).skills) || {};
      for (const k of (G.data.knowledge || [])) {
        const lvl = sk[k.id] ? (sk[k.id].level || 0) : 0;
        if (lvl > 0) { B.skills[k.id] = lvl; B.domains[k.domain] = (B.domains[k.domain] || 0) + lvl; }
      }
    } catch (e) { warn('skills: ' + e.message); }
    try {
      for (const it of (G.wornKeepsakes ? G.wornKeepsakes() : [])) B.keepsakes.push({ lane: G.keepsakeLane(it), level: G.keepsakePowerLevel(it) || 0 });
    } catch (e) { warn('keepsakes: ' + e.message); }
    try {
      const eq = s.equipped || {};
      for (const sl of Object.keys(eq)) { const def = eq[sl] && G.itemDef(eq[sl]); if (def) B.gear.push({ slot: sl, def }); }
      for (const it of (s.inventory || [])) { const def = it && G.itemDef(it); if (def && def.id) B.pack.push(def); }
    } catch (e) { warn('gear: ' + e.message); }
    try {
      const g = s.godhood;
      B.god = (g && g.active && g.active.length) ? g.active[0] : null;
    } catch (e) { warn('god: ' + e.message); }
    try { B.hpFrac = Math.max(0, (s.health || 0) / Math.max(1, G.maxHealth ? G.maxHealth() : 100)); } catch (e) { warn('hp: ' + e.message); }
    B.sick = !!((s.diseases && s.diseases.length) || (s.poisons && s.poisons.length));
    return B;
  }

  function abilityMatches(def, r) {
    if (r.id && def.id !== r.id && arr(def.aliases).indexOf(r.id) < 0) return false;
    if (r.path && def.path !== r.path && arr(def.alsoPath).indexOf(r.path) < 0) return false;
    for (const k of ['role', 'slotRole', 'pool', 'subclass', 'lane']) if (r[k] && def[k] !== r[k]) return false;
    return true;
  }
  const gearTier = (def) => (def && (def.tier || def.lootTier)) || 1;
  function gearMatches(def, r) {
    if (!def) return false;
    if (r.id && def.id !== r.id) return false;
    if (r.class === 'weapon' && !(def.class === 'weapon' || def.weapon)) return false;
    if (r.class === 'armor' && !(def.class === 'armor' || def.armor)) return false;
    if (r.class && r.class !== 'weapon' && r.class !== 'armor' && def.class !== r.class) return false;
    return true;
  }

  // One requirement key -> {ok, known, label}.
  function meetsKey(G, B, key, r, ctx) {
    if (key === 'ability') {
      const n = r.count || 1;
      const have = B.abilities.filter(d => abilityMatches(d, r)).length;
      let name = 'power';
      if (r.id) { const d = G.abilityDef(r.id); name = (d && d.name) || cap(r.id); }
      else if (r.subclass) name = cap(r.subclass);
      else if (r.path) name = labels('path')[r.path] || cap(r.path);
      else if (r.pool) name = labels('pool')[r.pool] || cap(r.pool);
      else if (r.slotRole) name = cap(r.slotRole) + ' power';
      else if (r.role) name = cap(r.role) + ' power';
      return { ok: have >= n, known: have >= 1, label: name + ' ' + n + '+' };
    }
    if (key === 'track') {
      const lvl = B.tracks[r.id] || 0;
      let name = cap(r.id);
      try { name = ((G.trackData().labels || {})[r.id]) || name; } catch (e) { warn('track label: ' + e.message); }
      // The five tracks are on the character sheet for everyone: always known.
      return { ok: lvl >= (r.level || 1), known: true, label: name + ' ' + (r.level || 1) + '+' };
    }
    if (key === 'skill') {
      if (r.id) {
        const lvl = B.skills[r.id] || 0;
        const k = (G.data.knowledge || []).find(x => x.id === r.id);
        return { ok: lvl >= (r.level || 1), known: lvl >= 1, label: ((k && k.name) || cap(r.id)) + ' ' + (r.level || 1) + '+' };
      }
      const sum = B.domains[r.domain] || 0;
      return { ok: sum >= (r.levels || 1), known: sum >= 1, label: (labels('domain')[r.domain] || cap(r.domain) + ' lore') + ' ' + (r.levels || 1) + '+' };
    }
    if (key === 'keepsake') {
      const worn = B.keepsakes.filter(k => !r.lane || k.lane === r.lane);
      const best = worn.reduce((m, k) => Math.max(m, k.level), -1);
      const name = r.lane ? (labels('lane')[r.lane] || cap(r.lane) + ' keepsake') : 'Worn keepsake';
      return { ok: best >= (r.level || 1), known: worn.length > 0, label: name + ' ' + (r.level || 1) + '+' };
    }
    if (key === 'gear') {
      const t = r.tier || 1;
      const worn = B.gear.filter(g => gearMatches(g.def, r) && (!r.slot || g.slot === r.slot));
      const ok = worn.some(g => gearTier(g.def) >= t);
      const carried = B.pack.some(d => gearMatches(d, r));
      const name = r.id ? ((worn[0] && worn[0].def.name) || cap(r.id)) : (labels('gear')[r.class] || cap(r.class || r.slot || 'gear') + ' tier');
      return { ok, known: ok || worn.length > 0 || carried, label: name + ' ' + t + '+' };
    }
    if (key === 'god') {
      const ok = !!B.god && (r === true || B.god === r);
      return { ok, known: ok, label: 'Godhood 1+' };
    }
    if (key === 'knows') {
      let lvl = 0;
      try { lvl = (ctx && ctx.id && G.contestKnowledge) ? (G.contestKnowledge(ctx.id).level || 0) : 0; } catch (e) { warn('knows: ' + e.message); }
      return { ok: lvl >= (r.contest || 1), known: lvl >= 1, label: 'Contest lore ' + (r.contest || 1) + '+' };
    }
    if (key === 'hp') {
      const ok = (r.min == null || B.hpFrac >= r.min) && (r.max == null || B.hpFrac <= r.max);
      return { ok, known: true, label: 'Health ' + Math.round((r.min || 0) * 100) + '%+' };
    }
    if (key === 'trauma') {
      const ok = (r.min == null || B.trauma >= r.min) && (r.max == null || B.trauma <= r.max);
      return { ok, known: true, label: 'Trauma ' + (r.min != null ? r.min + '+' : '≤' + r.max) };
    }
    if (key === 'sick') return { ok: B.sick === !!r, known: true, label: r ? 'Sickness 1+' : 'Health 1+' };
    warn('unknown requirement key: ' + key);
    return { ok: false, known: false, label: key };
  }

  function meets(G, B, req, ctx) {
    if (!req) return { ok: true, known: true, label: '' };
    let ok = true, known = true;
    const parts = [];
    for (const key of Object.keys(req)) {
      let r;
      if (key === 'any') {
        const alts = arr(req.any).map(a => meets(G, B, a, ctx));
        const hit = alts.find(a => a.ok);
        const shown = hit ? [hit] : alts.filter(a => a.known).slice(0, 2);
        r = { ok: !!hit, known: !!hit || shown.length > 0, label: shown.map(a => a.label).join(' or ') };
      } else r = meetsKey(G, B, key, req[key], ctx);
      ok = ok && r.ok; known = known && r.known;
      if (r.label) parts.push(r.label);
    }
    return { ok, known, label: parts.join(' and ') };
  }

  function whenMatches(w, ctx) {
    if (!w) return true;
    if (w.kind && arr(w.kind).indexOf(ctx.kind) < 0) return false;
    // id and cat widen each other: a rule naming both fires for either.
    const idHit = w.id ? arr(w.id).indexOf(ctx.id) >= 0 : null;
    const catHit = w.cat ? arr(w.cat).indexOf(ctx.cat) >= 0 : null;
    if (idHit === false && catHit !== true) return false;
    if (catHit === false && idHit !== true) return false;
    if (w.phase != null && ctx.phase != null && arr(w.phase).indexOf(ctx.phase) < 0) return false;
    if (w.phase != null && ctx.phase == null) return false;
    return true;
  }

  const sign = (n) => (n > 0 ? '+' : '−') + Math.abs(n);

  const methods = {
    challengeData() { return data(); },
    challengeBuild() { return build(this); },
    challengeMeets(req, ctx) { return meets(this, build(this), req, ctx || {}); },

    // The stake, said plainly. Ranges stay ranges; nothing is hidden.
    challengeStake(d, ctx) {
      d = d || {}; ctx = ctx || {};
      const out = [];
      const ml = (ctx.meter && ctx.meter.label) || 'Meter';
      if (typeof d.meter === 'number' && d.meter) out.push(ml + ' ' + sign(d.meter));
      if (typeof d.sway === 'number' && d.sway && d.meter == null) out.push('Standing ' + sign(d.sway));
      if (typeof d.mawDist === 'number' && d.mawDist && d.meter == null) out.push(sign(d.mawDist) + (Math.abs(d.mawDist) === 1 ? ' length' : ' lengths'));
      if (d.arena) out.push('a real fight');
      if (d.dmg) {
        const sc = ctx.dmgScale || 1;
        const lo = Array.isArray(d.dmg) ? d.dmg[0] : d.dmg, hi = Array.isArray(d.dmg) ? d.dmg[1] : d.dmg;
        if (hi > 0) out.push((lo === hi ? Math.ceil(lo * sc) : Math.ceil(lo * sc) + '–' + Math.ceil(hi * sc)) + ' dmg');
      }
      if (d.heal) out.push('+' + d.heal + ' health');
      if (d.kcal) out.push(sign(d.kcal) + ' kcal');
      if (d.give) out.push('up to ' + d.give + ' kcal of yours to the pantry');
      if (d.pantry) out.push(sign(d.pantry) + ' kcal pantry');
      if (d.trauma) out.push(sign(d.trauma) + ' trauma');
      if (d.trust) out.push('trust ' + sign(d.trust));
      if (d.favor) { const n = typeof d.favor === 'object' ? d.favor.n : d.favor; if (n) out.push('audience ' + sign(n)); }
      if (d.fracture) out.push('divides the village');
      if (d.unity) out.push('binds the village');
      if (d.loot) out.push('a System gift');
      if (d.learn) out.push('you learn something');
      return out.join(' · ');
    },

    // challengeOptions(ctx): the one helper. Returns gated options (usable
    // first, then known-but-locked), meter head starts and authored-choice mods.
    challengeOptions(ctx) {
      ctx = ctx || {};
      const out = { options: [], base: 0, baseWhy: [], mods: [] };
      let B;
      try { B = build(this); } catch (e) { warn('build: ' + e.message); return out; }
      for (const rule of (data().rules || [])) {
        if (!rule || !whenMatches(rule.when, ctx)) continue;
        let m;
        try { m = meets(this, B, rule.req, ctx); } catch (e) { warn('rule ' + rule.id + ': ' + e.message); continue; }
        if (typeof rule.base === 'number') {
          if (m.ok) { out.base += rule.base; out.baseWhy.push((rule.why || rule.id) + ' (' + sign(rule.base) + ')'); }
          continue;
        }
        if (rule.mod) { if (m.ok) out.mods.push(Object.assign({ why: rule.why || '' }, rule.mod)); continue; }
        if (!rule.option) continue;
        if (!m.ok && !m.known) continue; // if you don't know, it doesn't show
        const o = rule.option;
        const d = Object.assign({}, o.do || {});
        const stake = this.challengeStake(d, ctx);
        out.options.push({
          label: o.label + (m.label ? ' (needs ' + m.label + ')' : ''),
          sub: [o.sub, stake].filter(Boolean).join(' · '),
          do: d, next: o.next, site: o.site || null,
          gated: rule.id, locked: !m.ok, need: m.label,
        });
      }
      out.options.sort((a, b) => (a.locked ? 1 : 0) - (b.locked ? 1 : 0));
      return out;
    },

    // challengeApply(ctx, choices): authored choices (mods applied) + gated
    // extras. ctx.next = where an extra goes; ctx.meter.key renames the meter
    // move for engines that keep their own counter (moot sway, maw lengths).
    challengeApply(ctx, choices) {
      ctx = ctx || {};
      const res = this.challengeOptions(ctx);
      const key = (ctx.meter && ctx.meter.key) || 'meter';
      const list = (choices || []).map(c => Object.assign({}, c, { do: Object.assign({}, c.do || {}) }));
      for (const mod of res.mods) {
        list.forEach((c, i) => {
          if (mod.index != null && mod.index !== i) return;
          if (mod.label && !(new RegExp(mod.label, 'i')).test(c.label || '')) return;
          if (c.fold) return;
          if (typeof mod.meter === 'number' && typeof c.do[key] === 'number') c.do[key] += mod.meter;
          if (typeof mod.dmgScale === 'number' && Array.isArray(c.do.dmg)) c.do.dmg = c.do.dmg.map(x => Math.round(x * mod.dmgScale));
          if (typeof mod.kcal === 'number') c.do.kcal = (c.do.kcal || 0) + mod.kcal;
          if (typeof mod.trauma === 'number') c.do.trauma = (c.do.trauma || 0) + mod.trauma;
          if (mod.why && (mod.index != null || mod.label)) c.sub = [c.sub, mod.why].filter(Boolean).join(' · ');
          c.modded = true;
        });
      }
      const max = ctx.max == null ? 1 : ctx.max;
      const extras = res.options.slice(0, max).map(o => {
        const c = Object.assign({}, o, { do: Object.assign({}, o.do) });
        if (c.next == null) c.next = ctx.next;
        if (key !== 'meter' && typeof c.do.meter === 'number') {
          c.do[key] = key === 'mawDist' ? (c.do.meter >= 3 ? 1 : 0) : c.do.meter;
          delete c.do.meter;
          c.sub = [o.sub.split(' · ')[0], this.challengeStake(c.do, ctx)].filter(Boolean).join(' · ');
        }
        if (ctx.prize && (c.next === ctx.judge)) c.do.prize = true;
        return c;
      });
      return { choices: list.concat(extras), base: res.base, baseWhy: res.baseWhy, added: extras.length };
    },

    // ---------- the beat effect vocabulary (everything outside a contest) ----------
    challengeApplyDo(d, opts) {
      d = d || {}; opts = opts || {};
      const s = this.state.scholar, log = [];
      const why = opts.why || 'a choice';
      if (d.note) this.say(d.note);
      if (d.dmg) {
        const lo = Array.isArray(d.dmg) ? d.dmg[0] : d.dmg, hi = Array.isArray(d.dmg) ? d.dmg[1] : d.dmg;
        const amt = lo + Math.floor(Math.random() * (hi - lo + 1));
        if (amt > 0) {
          const before = s.health || 0;
          // Beats never kill: the floor is part of the hit (AGENTS.md incoming damage).
          this.addHealth(-amt, { minHealth: 1, scene: 'beat' });
          const took = Math.max(0, before - (s.health || 0));
          if (took > 0) { this.say(`You take ${took} damage.`); log.push('-' + took + ' hp'); }
        }
      }
      if (d.heal) { this.addHealth(d.heal); log.push('+' + d.heal + ' hp'); }
      if (d.kcal) {
        const before = s.kcal || 0;
        s.kcal = Math.min(this.kcalCap(), Math.max(0, before + d.kcal));
        log.push(sign(Math.round(s.kcal - before) || d.kcal) + ' kcal');
      }
      if (d.give) {
        const amt = Math.max(0, Math.min(Math.round(s.kcal || 0), d.give));
        if (amt > 0) {
          s.kcal -= amt;
          try { this.stockPantry(amt, 'Shared from your own stores'); } catch (e) { warn('give: ' + e.message); }
          this.say(`${amt.toLocaleString()} kcal of yours goes into the village pot.`);
          log.push('gave ' + amt + ' kcal');
        } else this.say('You turn out your pack. There is nothing in it to give. They see that too.');
      }
      if (d.pantry) {
        try { if (d.pantry > 0) this.stockPantry(d.pantry, 'Gathered in the crisis'); } catch (e) { warn('pantry: ' + e.message); }
        log.push(sign(d.pantry) + ' kcal pantry');
      }
      if (d.trauma) { s.trauma = Math.max(0, Math.min(100, (s.trauma || 0) + d.trauma)); log.push(sign(d.trauma) + ' trauma'); }
      if (d.trust) {
        try {
          for (const rid of ((this.state.village || {}).roster || [])) if (rid !== this.villagerId) this.bumpTrust(rid, d.trust, why);
        } catch (e) { warn('trust: ' + e.message); }
        log.push('trust ' + sign(d.trust));
      }
      if (d.favor) {
        const f = typeof d.favor === 'object' ? d.favor : { n: d.favor };
        try { if (f.n && this.state.systemArrived && this.apAdjustFavor) this.apAdjustFavor(f.n, why, f.lane || 'showbiz'); } catch (e) { warn('favor: ' + e.message); }
        log.push('audience ' + sign(f.n || 0));
      }
      if (d.fracture) { try { this.leadShift('fracture', d.fracture); } catch (e) { warn('fracture: ' + e.message); } log.push('fracture +' + d.fracture); }
      if (d.unity) { try { this.leadShift('unity', d.unity); } catch (e) { warn('unity: ' + e.message); } log.push('unity +' + d.unity); }
      if (d.notability) { try { this.addNotability('player', d.notability); } catch (e) { warn('notability: ' + e.message); } log.push('noted: ' + d.notability); }
      if (d.trackXP) {
        for (const t of Object.keys(d.trackXP)) {
          try { this.gainTrackXP('player', t, d.trackXP[t], why); } catch (e) { warn('trackXP: ' + e.message); }
          log.push(t + ' xp +' + d.trackXP[t]);
        }
      }
      if (d.learn) {
        try {
          const sk = ((this.state.codex || {}).skills) || {};
          const pool = (this.data.knowledge || []).filter(k => (!d.learn.domain || k.domain === d.learn.domain) && (!d.learn.skill || k.id === d.learn.skill));
          const pick = pool.find(k => !sk[k.id]) || pool.find(k => (sk[k.id].level || 0) < 2);
          if (pick) { this.learnSkill(pick.id, ((sk[pick.id] || {}).level || 0) + 1, 'event'); log.push('learned ' + pick.id); }
        } catch (e) { warn('learn: ' + e.message); }
      }
      if (d.loot) {
        try {
          const wave = this.unlockedWave ? this.unlockedWave() : 1;
          const id = this.rollAlienLoot({ wave, loot: { chance: 1, tier: d.loot.tier || 2, rewardSource: 'event' } });
          const got = id ? this.alienLootGrant(id) : null;
          if (got && got.def) {
            this.say(`Something humming is pressed into your hands: ${got.def.name}.`);
            try { this.tele('challenge_item', { id: got.def.id, tier: got.def.lootTier || got.def.tier || 1, why }); } catch (e2) { warn('tele: ' + e2.message); }
            log.push('gift: ' + got.def.id);
          }
        } catch (e) { warn('loot: ' + e.message); }
      }
      if (d.moment) { try { this.recordMoment(d.moment); } catch (e) { warn('moment: ' + e.message); } }
      return log;
    },

    // ---------- the played beat (crises, events) ----------
    _challengeIdle() {
      return !this.over && !this.state.activeContest && !(this.tbfight && !this.tbfight.over) && !this.pendingEncounter
        && ((this.state.scholar || {}).health || 0) > 0;
    },
    // challengeBeat(def): def = {kind, id, title, text, choices:[{label, sub, do}]}.
    // Gated options come from the helper (ctx kind/id). Opens now when the
    // modal is free, else (or with opts.defer) queues for the pump. Crises
    // and events always defer: a crisis fires from inside a fight starting,
    // a death landing or the dawn of a night's sleep, and a modal opened
    // there would sit on top of the fight or cost the sleeper the night's
    // rest. The pump runs after the player's next action or sleep.
    challengeBeat(def, opts) {
      if (!def || !def.id || !Array.isArray(def.choices) || !def.choices.length) return null;
      const st = this.state;
      st.challengeQueue = st.challengeQueue || [];
      if ((opts && opts.defer) || !this._challengeIdle()) {
        if (!st.challengeQueue.some(q => q.id === def.id && q.kind === def.kind)) st.challengeQueue.push(def);
        return 'queued';
      }
      const ctx = { kind: def.kind || 'event', id: def.id, next: 'END', max: def.max == null ? 2 : def.max };
      const authored = def.choices.map(c => {
        const d = Object.assign({}, c.do || {});
        return { label: c.label, sub: [c.sub, this.challengeStake(d, ctx)].filter(Boolean).join(' · '), do: d, next: 'END' };
      });
      let applied;
      try { applied = this.challengeApply(ctx, authored); } catch (e) { warn('beat options: ' + e.message); applied = { choices: authored }; }
      const text = (def.title ? def.title + '\n\n' : '') + (def.text || '');
      st.activeContest = {
        kind: 'beat', beatKind: ctx.kind, beatId: def.id, title: def.title || '◈ A DECISION',
        contestId: 'beat:' + def.id, participant: 'player', participants: ['player'], others: [],
        phase: 'intro', phaseIdx: 0, wounds: 0, def,
        phases: [{ text, choices: applied.choices }],
      };
      this.say(text);
      try { this.tele('challenge_beat_open', { kind: ctx.kind, id: def.id, options: applied.choices.length, gated: applied.added || 0 }); } catch (e) { warn('tele: ' + e.message); }
      return st.activeContest;
    },
    // challengeYield(): an open, unanswered beat gives the modal back (a
    // contest is about to take it) and waits on the queue.
    challengeYield() {
      const ac = this.state.activeContest;
      if (!ac || ac.kind !== 'beat' || !ac.def) return false;
      this.state.challengeQueue = this.state.challengeQueue || [];
      this.state.challengeQueue.unshift(ac.def);
      this.state.activeContest = null;
      return true;
    },
    challengePump() {
      const q = this.state.challengeQueue;
      if (!q || !q.length || !this._challengeIdle()) return null;
      return this.challengeBeat(q.shift());
    },
    challengeBeatChoose(idx) {
      const ac = this.state.activeContest;
      if (!ac || ac.kind !== 'beat') return null;
      const phase = (ac.phases || [])[ac.phaseIdx || 0];
      const choice = phase && phase.choices && phase.choices[idx];
      if (!choice) return null;
      if (choice.locked) {
        this.say(`That is not something you can do yet. (needs ${choice.need})`);
        return { blocked: true, log: ['locked'] };
      }
      ac.phase = 'done';
      this.state.activeContest = null;
      const log = this.challengeApplyDo(choice.do, { why: ac.title || ac.beatId });
      const done = this.state.challengeDone = this.state.challengeDone || {};
      done[ac.beatKind + ':' + ac.beatId] = { day: (this.state.scholar || {}).day || 0, choice: idx, gated: choice.gated || null };
      try { this.tele('challenge_beat', { kind: ac.beatKind, id: ac.beatId, choice: idx, gated: choice.gated || null }); } catch (e) { warn('tele: ' + e.message); }
      return { done: true, outcome: 'chosen', gated: choice.gated || null, log };
    },

    challengeCrisis(kind, ctx) {
      const def = (data().crises || {})[kind];
      if (!def) return null;
      // An exiled bearer has no fire to decide at.
      if (kind === 'schism' && ctx && ctx.name === 'You') return null;
      return this.challengeBeat({ kind: 'crisis', id: kind, title: def.title, text: def.text, choices: def.choices }, { defer: true });
    },

    // events.json: every event with a `beat` names this handler.
    evChallenge(ev) {
      const def = ((this.data.events && this.data.events.events) || []).find(e => e.id === (ev && ev.id));
      if (!def || !def.beat) return null;
      return this.challengeBeat({ kind: 'event', id: def.id, title: def.beat.title || ('◈ ' + String(def.name || '').toUpperCase()), text: def.beat.text || def.description, choices: def.beat.choices }, { defer: true });
    },
    // Dawn catch-up: a save made before these events existed, or a successor
    // whose timed list never held them, still meets each beat event inside
    // its window. One per dawn; the rest of an old backlog is skipped.
    challengeEventsDue() {
      const day = (this.state.scholar || {}).day || 0;
      const fired = this.state.firedEvents = this.state.firedEvents || {};
      for (const def of ((this.data.events && this.data.events.events) || [])) {
        if (!def.beat || def.scheduledDay == null || (fired[def.id] && fired[def.id].done)) continue;
        if (day < def.scheduledDay) continue;
        if (day - def.scheduledDay > (def.windowDays || 6)) { fired[def.id] = { done: true, lastDay: day, count: 0, skipped: true }; continue; }
        if (def.requires === 'system' && !this.state.systemArrived) continue;
        this.triggerEvent({ id: def.id });
        return def.id;
      }
      return null;
    },

    // ---------- open village beats (beg, raid, succession, petition, justice) ----------
    challengeSiteOptions(kind) {
      try { return this.challengeOptions({ kind }).options; } catch (e) { warn('site options: ' + e.message); return []; }
    },
    // challengeAnswer(kind, id): the taken gated answer with its costs paid,
    // or null (unknown, or locked: refused aloud, nothing spent).
    challengeAnswer(kind, id) {
      const o = this.challengeSiteOptions(kind).find(x => x.gated === id);
      if (!o) return null;
      if (o.locked) { this.say(`You can't do that yet. (needs ${o.need})`); return null; }
      this.challengeApplyDo(o.do, { why: o.label });
      try { this.tele('challenge_site', { kind, id }); } catch (e) { warn('tele: ' + e.message); }
      return o;
    },
  };
  Object.assign(Game, methods);

  // THE PUMP: a queued beat opens after the player's own action or sleep has
  // fully settled (dawn accounting included), never inside it.
  const pumpAfter = (name) => {
    const orig = Game[name];
    if (typeof orig !== 'function') { warn('pump: no Game.' + name); return; }
    Game[name] = function () {
      const r = orig.apply(this, arguments);
      try { if (this.state && this.state.challengeQueue && this.state.challengeQueue.length) this.challengePump(); }
      catch (e) { warn('pump after ' + name + ': ' + e.message); }
      return r;
    };
  };
  pumpAfter('doAction');
  pumpAfter('sleep');
})();
