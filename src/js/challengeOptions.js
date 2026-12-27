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
//   - challengeApplyDo(d, opts) -> log; the beat effect vocabulary (trial / trialDecline: the System's trial, game.js; note, dmg, heal, kcal, give, pantry, trauma, trust, favor, fracture, unity, notability, trackXP, learn, loot, moment, pod, jackpot)
//   - challengeBeat(def) -> opens (or queues) a played choice beat on the contest modal; challengePump() opens the next queued beat when nothing else holds the modal
//   - beatFoodNote() -> "Haven has food for N nights." (the Stores row's number), added to a beat whose def says foodNote
//   - challengePumpSettled(where) -> the pump after a settled press, sleep or load (doAction, sleep, load, and the play loop's presses); a held modal keeps the beat queued in place
//   - challengeBeatChoose(idx) -> resolves a beat choice (contestChoose routes kind 'beat' here)
//   - challengeYield() -> an open, unanswered beat gives the modal back to a firing contest and requeues
//   - challengeCrisis(kind, ctx) -> the crisis's choice beat (progression.js fireCrisis)
//   - evChallenge(ev) -> events.json handler for every event that carries a `beat`
//   - challengeEventsDue() -> dawn catch-up for beat events (old saves and successors, via triggerEvent)
//   - challengeSiteOptions(kind) -> gated answers for an open village beat; challengeAnswer(kind, id) -> the taken option (costs paid) or null
//   - challengeRevealGear(ids, why) -> the gear that opened a taken option reveals its effect (alienLootReveal) and is counted (tele gear_option)
//   - convoBuildChoices(vid) -> at most two build-read conversation replies (id 'build:<rule>'), from rules of kind 'convo'
//   - convoBuildTurn(vid, choiceId) -> {line, you}; convoBuildDo(vid, effect, note) -> their line (trust, heal, calm, feed, drill, revealGoal, readLie, confess)
// rules:
//   - requirement_in_label: a gated option's label ends with what opens it or keeps it shut, in plain words, never a level (challenge-options.json why); the stake rides the sub line (code: challengeOptions, challengeStake)
//   - dont_know_dont_show: an unmet option shows (locked) only when challengeMeets reports known; otherwise it is absent (code: challengeOptions)
//   - never_only_way: gated options are appended to authored choices and never replace them; a locked option is refused aloud and costs nothing (code: challengeApply, contests.js contestChoose)
//   - gear_worn_or_tool: req {item: id | [ids]} is met by a worn wearable or a carried plain tool (no slot); a carried, unworn wearable is known and locked "(needs X worn)" (code: meetsKey item, wearable)
//   - convo_reads_them: req {them: {hurt, afraid, hungry, trustMin, trustMax, goalKnown, doubted}} reads only visible or learned state of the person you talk to; an unmet `them` hides the option (situational, not a goal) (code: them)
//   - convo_menu_room: a locked conversation reply shows only for carried, unworn gear; unmet tracks/lore/abilities stay out of the seven-slot menu (code: convoBuildChoices)
//   - convo_once: a build reply is once a day per person; oncePerson rules once ever (state.village.convoBuild) (code: convoBuildChoices)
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

  const convoOf = (G, vid) => { try { return G.convoGet ? G.convoGet(vid) : null; } catch (e) { warn('convoGet: ' + e.message); return null; } };
  function data() { return (Game.data && Game.data.challengeOptions) || {}; }
  // why(kind) and whyText(w, ok, begun): the plain words for what opens a choice
  // or keeps it shut (challenge-options.json why). No level, track or number.
  function why(kind) { return ((data().why || {})[kind]) || {}; }
  function whyText(w, ok, begun) { return (w && (ok ? w.can : begun ? w.some : (w.none || w.some))) || 'you are not ready for it'; }

  // ---------- the build, read through public functions ----------
  function build(G) {
    const s = (G.state && G.state.scholar) || {};
    const B = { abilities: [], begun: {}, tracks: {}, skills: {}, domains: {}, keepsakes: [], gear: [], pack: [], god: null, hpFrac: 1, trauma: s.trauma || 0, sick: false };
    try {
      for (const id of (G.ownedAbilityIds ? G.ownedAbilityIds() : [])) { const d = G.abilityDef(id); if (d) B.abilities.push(d); }
    } catch (e) { warn('abilities: ' + e.message); }
    try {
      const tr = G.playerTracks ? G.playerTracks() : {};
      for (const t of Object.keys(tr)) B.tracks[t] = G.trackLevelFor ? G.trackLevelFor(tr[t].xp || 0, 'player') : (tr[t].level || 0);
    } catch (e) { warn('tracks: ' + e.message); }
    try { const tr = G.playerTracks ? G.playerTracks() : {}; for (const t of Object.keys(tr)) B.begun[t] = (tr[t].xp || 0) > 0; } catch (e) { warn('begun: ' + e.message); }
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

  // wearable: the item has a body/weapon/accessory slot the holder can put
  // it in. A plain tool (no slot) works from the pack.
  function wearable(def) {
    if (!def) return false;
    if (def.slot) return true;
    if (def.weapon || def.armor) return true;
    try {
      const E = (globalThis.Scattering || {}).equipment;
      if (E && E.slotForItem && E.slotForItem(def)) return true;
    } catch (e) { warn('wearable: ' + e.message); }
    return false;
  }

  // them(G, vid): what the holder can honestly read about a conversation
  // partner. check(r) -> {ok, known, label}; every key is visible state
  // (a wound you can see, fear on a face) or earned knowledge (a goal you
  // learned, a doubt you hold, their trust as the bar shows it).
  function them(G, vid) {
    if (!vid) return null;
    const v = G.state.village || {};
    const person = G.vpOf ? G.vpOf(vid) : null;
    if (!person || person.dead) return null;
    const hp = (v.health || {})[vid] != null ? v.health[vid] : 100;
    const trust = (v.trust || {})[vid] != null ? v.trust[vid] : 10;
    let fear = 0, hunger = 0;
    try { const n = (G.npcNeeds ? G.npcNeeds(vid) : null) || {}; fear = n.fear || 0; hunger = n.hunger || 0; } catch (e) { warn('them needs: ' + e.message); }
    const goalKnown = !!(G.goalKnown && G.goalKnown(vid));
    const doubts = (((G.state.codex || {}).doubts) || []).filter(d => d && !d.resolved && d.vid === vid);
    return {
      check(r) {
        let ok = true; const parts = [];
        if (r.hurt != null) { const h = hp < (r.hurt === true ? 80 : r.hurt); ok = ok && h; parts.push('a wound on them'); }
        if (r.afraid != null) { const a = fear >= (r.afraid === true ? 50 : r.afraid); ok = ok && a; parts.push('fear in them'); }
        if (r.hungry != null) { ok = ok && hunger >= (r.hungry === true ? 60 : r.hungry); parts.push('hunger in them'); }
        if (r.trustMin != null) { ok = ok && trust >= r.trustMin; parts.push('their trust ' + r.trustMin + '+'); }
        if (r.trustMax != null) { ok = ok && trust <= r.trustMax; parts.push('a stranger'); }
        if (r.goalKnown != null) { ok = ok && goalKnown === !!r.goalKnown; parts.push(r.goalKnown ? 'knowing what they want' : 'not knowing what they want'); }
        if (r.doubted != null) { ok = ok && (doubts.length > 0) === !!r.doubted; parts.push('a doubt about them'); }
        // Situational, not a requirement the holder could work toward: the
        // label stays the holder's own need, so nothing about them is shown.
        return { ok, known: ok, label: '' };
      },
    };
  }

  // One requirement key -> {ok, known, label}.
  function meetsKey(G, B, key, r, ctx) {
    if (key === 'ability') {
      const n = r.count || 1;
      const have = B.abilities.filter(d => abilityMatches(d, r)).length;
      const W = why('ability');
      let can = why('subclass')[r.subclass] || why('path')[r.path] || why('pool')[r.pool] || W.can;
      if (r.id) { const d = G.abilityDef(r.id); can = 'you have ' + ((d && d.name) || cap(r.id)); }
      return { ok: have >= n, known: have >= 1, label: have >= n ? can : have ? W.some : W.none };
    }
    if (key === 'track') {
      const lvl = B.tracks[r.id] || 0;
      // Everyone knows what work they have done: always known.
      const ok = lvl >= (r.level || 1);
      return { ok, known: true, label: whyText(why('track')[r.id], ok, B.begun[r.id]) };
    }
    if (key === 'skill') {
      if (r.id) {
        const lvl = B.skills[r.id] || 0;
        const k = (G.data.knowledge || []).find(x => x.id === r.id);
        const ok = lvl >= (r.level || 1);
        return { ok, known: lvl >= 1, label: whyText(why('skill'), ok, lvl >= 1).replace('{name}', (k && k.name) || cap(r.id)) };
      }
      const sum = B.domains[r.domain] || 0;
      return { ok: sum >= (r.levels || 1), known: sum >= 1, label: whyText(why('domain')[r.domain], sum >= (r.levels || 1), sum >= 1) };
    }
    if (key === 'keepsake') {
      const worn = B.keepsakes.filter(k => !r.lane || k.lane === r.lane);
      const best = worn.reduce((m, k) => Math.max(m, k.level), -1);
      const ok = best >= (r.level || 1);
      return { ok, known: worn.length > 0, label: whyText(why('lane')[r.lane] || why('keepsake'), ok, worn.length > 0) };
    }
    if (key === 'gear') {
      const t = r.tier || 1;
      const worn = B.gear.filter(g => gearMatches(g.def, r) && (!r.slot || g.slot === r.slot));
      const ok = worn.some(g => gearTier(g.def) >= t);
      const carried = B.pack.some(d => gearMatches(d, r));
      return { ok, known: ok || worn.length > 0 || carried, label: whyText(why('gear'), ok, worn.length > 0) };
    }
    if (key === 'item') {
      // One named piece of gear (or any of a list). Wearables count only when
      // worn (carried gear does nothing, the Phase Shawl rule); a tool with
      // no wearable slot counts when carried. Known = you hold it at all, so
      // an option for gear you have never found never shows.
      const ids = arr(typeof r === 'object' && !Array.isArray(r) ? r.id : r);
      let ok = false, known = false, label = '';
      for (const id of ids) {
        const worn = B.gear.find(g => g.def.id === id);
        const carried = B.pack.find(d => d.id === id);
        const def = (worn && worn.def) || carried || (G.itemDef ? G.itemDef(id) : null) || { id };
        const tool = !wearable(def);
        const hit = !!worn || (!!carried && tool);
        if (hit || worn || carried) {
          known = true;
          if (!label || hit) label = (def.name || cap(id)) + (hit || tool ? '' : ' worn');
        }
        if (hit) { ok = true; break; }
      }
      return { ok, known, label: 'needs ' + (label || cap(ids[0])) };
    }
    if (key === 'them') {
      // The person you are talking to, read only through what you can see
      // or have learned (ctx.vid). Unknown traits never satisfy a rule.
      const T = them(G, ctx && ctx.vid);
      const tr = T ? T.check(r) : { ok: false, known: false, label: '' };
      return { ok: tr.ok, known: tr.known, label: tr.label };
    }
    if (key === 'god') {
      const ok = !!B.god && (r === true || B.god === r);
      return { ok, known: ok, label: data().why && data().why.god || '' };
    }
    if (key === 'knows') {
      let lvl = 0;
      try { lvl = (ctx && ctx.id && G.contestKnowledge) ? (G.contestKnowledge(ctx.id).level || 0) : 0; } catch (e) { warn('knows: ' + e.message); }
      return { ok: lvl >= (r.contest || 1), known: lvl >= 1, label: whyText(why('knows'), lvl >= (r.contest || 1), lvl >= 1) };
    }
    if (key === 'hp') {
      const ok = (r.min == null || B.hpFrac >= r.min) && (r.max == null || B.hpFrac <= r.max);
      return { ok, known: true, label: whyText(why('hp'), ok, true) };
    }
    if (key === 'trauma') {
      const ok = (r.min == null || B.trauma >= r.min) && (r.max == null || B.trauma <= r.max);
      return { ok, known: true, label: whyText(why('trauma'), ok, true) };
    }
    if (key === 'sick') return { ok: B.sick === !!r, known: true, label: whyText(why(r ? 'sick' : 'well'), B.sick === !!r, true) };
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

  // reqItems(req): every item id a requirement names (any depth), so a taken
  // option can reveal the gear that opened it.
  function reqItems(req) {
    const out = [];
    const walk = (q) => {
      if (!q || typeof q !== 'object') return;
      if (Array.isArray(q)) { q.forEach(walk); return; }
      for (const k of Object.keys(q)) {
        if (k === 'item') arr(typeof q.item === 'object' && !Array.isArray(q.item) ? q.item.id : q.item).forEach(id => out.push(id));
        else if (k === 'any') walk(q.any);
      }
    };
    walk(req);
    return out;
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
      // in words, never the number (w12 2026-12-25: trust shown as a number breaks "Growth is felt")
      if (d.trust) out.push(this.trustShiftWords ? this.trustShiftWords(d.trust) : (d.trust > 0 ? 'trust grows' : 'trust falls'));
      if (d.favor) { const n = typeof d.favor === 'object' ? d.favor.n : d.favor; if (n) out.push('audience ' + sign(n)); }
      if (d.fracture) out.push('divides the village');
      if (d.unity) out.push('binds the village');
      if (d.loot) out.push('a System gift');
      // The System's trial (game.js evTrialOffer): the trial's own costs, as chooseTrialOption pays them.
      // The trial's six hours are the morning's when the card opens at first
      // light, as it does after the night it was offered (w11 2026-12-24:
      // the old dawn pick ran them on a day already spent; the card spends
      // a real morning, and says so).
      if (d.trial) { const early = ((this.state.scholar || {}).dayTicks || 0) < 32; out.push((early ? 'the morning, ' : '') + (this.timeWords ? this.timeWords(128) : 'about six hours') + ' · ' + sign(-250) + ' kcal'); }
      if (d.trialDecline) out.push('costs nothing');
      if (d.pod && this.podStake) { const ps = this.podStake(d.pod); if (ps) out.push(ps); }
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
          label: o.label + (m.label ? ' (' + m.label + ')' : ''), said: o.label,
          sub: [o.sub, stake].filter(Boolean).join(' · '),
          do: d, next: o.next, site: o.site || null, convo: o.convo || null,
          gated: rule.id, locked: !m.ok, need: m.label,
          gear: reqItems(rule.req),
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
        s.kcal = this.bellyAfter(Math.max(0, before + d.kcal));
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
      // The seed is eaten: whichever seed vault you hold has none left to sow.
      if (d.emptySeeds) {
        const H = (((this.data || {}).gardening || {}).sowing || {}).held || {};
        for (const id of Object.keys(H)) if (!H[id].crop && this.challengeMeets({ item: id }).ok) { const all = s.heldSeed || (s.heldSeed = {}); (all[id] || (all[id] = {})).eaten = true; }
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
      // The System's trial: run the one chosen, or turn it down (game.js).
      if (d.trial) { try { this.chooseTrialOption(d.trial); log.push('trial: ' + d.trial); } catch (e) { warn('trial: ' + e.message); } }
      if (d.trialDecline) { try { this.declineTrialOffer(); log.push('trial declined'); } catch (e) { warn('trial decline: ' + e.message); } }
      // The pods (pods.js): an intrusion's answer, and the jackpot's spin or walk.
      if (d.pod && this.podAnswer) { this.podAnswer(d.pod === 'act' ? 'act' : 'shrug'); log.push('pods ' + d.pod); }
      if (d.jackpot) {
        if (d.jackpot === 'walk') { if (this.podJackpotWalk) this.podJackpotWalk(); }
        else if (this.podJackpotApproach) this.podJackpotApproach(d.jackpot);
        log.push('jackpot ' + d.jackpot);
      }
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
      // A beat that asks for hours or food says Haven's nights of food as
      // the Stores row does, read when it opens (w11 2026-12-24, lead: a
      // careful player can say no to the trial the bot always takes).
      const food = def.foodNote ? this.beatFoodNote() : '';
      // The breach's card is read when it opens, from where the thing is
      // (breachStillOut): "gone" only when it is gone.
      let body = def.text || '';
      if (def.kind === 'crisis' && def.id === 'breach') {
        const out = ((data().crises || {}).breach || {}).outside;
        try { if (out && out.text && this.breachStillOut && this.breachStillOut()) body = out.text; } catch (e) { warn('breach words: ' + e.message); }
      }
      const text = (def.title ? def.title + '\n\n' : '') + body + (food ? ' ' + food : '');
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
    // beatFoodNote(): Haven's food in nights, the Stores row's own number
    // (pantryDaysEstimate) and words.
    beatFoodNote() {
      let d = null;
      try { d = this.pantryDaysEstimate ? this.pantryDaysEstimate() : null; } catch (e) { warn('food note: ' + e.message); }
      if (d == null || !Number.isFinite(d)) return '';
      return 'Haven has food for ' + (d < 1 ? 'under a night' : Math.floor(d) === 1 ? '1 night' : Math.floor(d) + ' nights') + '.';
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
    // challengePumpSettled(where): the pump's one entry, after a press or
    // sleep has fully settled. A beat that still finds the modal held (a
    // fight begun by that press, an encounter) stays queued in its place for
    // the next settled press: never dropped, never opened over the fight.
    challengePumpSettled(where) {
      try { if (this.state && this.state.challengeQueue && this.state.challengeQueue.length) return this.challengePump(); }
      catch (e) { warn('pump after ' + where + ': ' + e.message); }
      return null;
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
        this.say(`That is not something you can do yet. (${choice.need[0].toUpperCase() + choice.need.slice(1)}.)`);
        return { blocked: true, log: ['locked'] };
      }
      ac.phase = 'done';
      this.state.activeContest = null;
      const log = this.challengeApplyDo(choice.do, { why: ac.title || ac.beatId });
      if (choice.gear && choice.gear.length && !choice.locked) this.challengeRevealGear(choice.gear, ac.beatKind + ':' + ac.beatId);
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
      // A death far from Haven (corpses.js: ctx.away): the card's away words,
      // where they exist, so it never says a grave was dug or filled for a
      // body still lying where it fell (w9 2026-12-25, the lead).
      const v = ctx && ctx.away && def.away ? def.away : def;
      return this.challengeBeat({ kind: 'crisis', id: kind, title: def.title, text: v.text || def.text, choices: v.choices || def.choices }, { defer: true });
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
      if (o.locked) { this.say(`You can't do that yet: ${o.need}.`); return null; }
      this.challengeApplyDo(o.do, { why: o.label });
      if (o.gear && o.gear.length) this.challengeRevealGear(o.gear, kind + ':' + id);
      try { this.tele('challenge_site', { kind, id }); } catch (e) { warn('tele: ' + e.message); }
      return o;
    },

    // ---------- gear that opened an option ----------
    // challengeRevealGear(ids): the alien gear that just opened a taken option
    // names itself (alienLootReveal), and the use is counted. Worn first,
    // then the pack.
    challengeRevealGear(ids, why) {
      const s = this.state.scholar || {};
      const got = [];
      for (const id of arr(ids)) {
        const worn = Object.values(s.equipped || {}).find(it => it && typeof it === 'object' && (it.itemId || it.id) === id);
        const inst = worn || (s.inventory || []).find(it => it && (it.itemId || it.id) === id);
        if (!inst) continue;
        try { if (this.alienLootReveal) this.alienLootReveal(inst); } catch (e) { warn('reveal: ' + e.message); }
        try { this.tele('gear_option', { id, why: why || null }); } catch (e) { warn('tele: ' + e.message); }
        got.push(id);
      }
      return got;
    },

    // ---------- conversations read the build ----------
    // convoBuildChoices(vid): at most two build-gated replies for this
    // sitting (usable first). Rules: challenge-options.json kind 'convo';
    // ctx.vid lets `them` read the person in front of you. A reply already
    // used today with this person, or ever (oncePerson), is gone.
    convoBuildChoices(vid) {
      const out = [];
      try {
        const cv = convoOf(this, vid);
        if (!cv || !cv.active || cv.thread === 'nonverbal' || cv.thread === 'ambush') return out;
        const mem = ((this.state.village || {}).convoBuild || {})[vid] || {};
        const day = (this.state.scholar || {}).day || 0;
        const rules = {};
        for (const r of (data().rules || [])) if (r && r.when && r.when.kind === 'convo') rules[r.id] = r;
        const res = this.challengeOptions({ kind: 'convo', id: cv.want && cv.want.id, vid });
        for (const o of res.options) {
          const r = rules[o.gated] || {};
          if (mem[o.gated] != null && (r.oncePerson || mem[o.gated] === day)) continue;
          // A conversation has seven slots: a locked reply shows only for
          // gear you already carry (wear it and the reply opens). A track or
          // lore you have not reached stays out of the menu.
          if (o.locked && !(o.gear && o.gear.length)) continue;
          out.push({ id: 'build:' + o.gated, label: o.label, sub: o.sub, locked: o.locked });
          if (out.length >= 2) break;
        }
      } catch (e) { warn('convo choices: ' + e.message); }
      return out;
    },

    // convoBuildTurn(vid, choiceId) -> {line, you}: the reply taken. Locked:
    // refused aloud, nothing spent. Otherwise the holder pays the option's
    // `do` (kcal, trauma) and its `convo` consequence lands on this person.
    convoBuildTurn(vid, choiceId) {
      const id = String(choiceId || '').slice(6);
      const cv = convoOf(this, vid) || {};
      const o = this.challengeOptions({ kind: 'convo', id: cv.want && cv.want.id, vid }).options.find(x => x.gated === id);
      if (!o) return { line: '"...What were you going to say?"', you: null };
      const you = o.said || o.label;
      if (o.locked) {
        this.say(`You can't do that yet: ${o.need}.`);
        return { line: '"...Go on?"', you: '"Never mind."' };
      }
      const v = this.state.village;
      v.convoBuild = v.convoBuild || {};
      v.convoBuild[vid] = v.convoBuild[vid] || {};
      v.convoBuild[vid][id] = (this.state.scholar || {}).day || 0;
      const cost = Object.assign({}, o.do || {});
      delete cost.note;
      this.challengeApplyDo(cost, { why: you });
      if (o.gear && o.gear.length) this.challengeRevealGear(o.gear, 'convo:' + id);
      const line = this.convoBuildDo(vid, o.convo || {}, o.do && o.do.note) || '"Huh."';
      try { this.tele('convo_build', { id, vid, gear: (o.gear || []).join(',') || null }); } catch (e) { warn('tele: ' + e.message); }
      return { line, you: you.charAt(0) === '"' ? you : '"' + you + '"' };
    },

    // convoBuildDo(vid, e, note) -> their line. The conversation effect
    // vocabulary: trust, heal, calm, feed, drill, revealGoal, readLie, confess.
    convoBuildDo(vid, e, note) {
      const v = this.state.village;
      const first = String(this.displayName ? this.displayName(vid) : 'They').split(' ')[0];
      const lines = [];
      if (note) this.say(note);
      if (e.heal) {
        v.health = v.health || {};
        const before = v.health[vid] != null ? v.health[vid] : 100;
        v.health[vid] = Math.min(this.villagerMaxHealth ? this.villagerMaxHealth(vid) : 100, before + e.heal);
        lines.push(`${first} hisses while you work, then lets out a breath. "...That's better. Thank you."`);
      }
      if (e.calm) {
        const n = this.npcNeeds(vid);
        n.fear = Math.max(0, (n.fear || 0) - e.calm);
        lines.push(`"Feet like that. Shoulder in." ${first} tries it, and stands a little straighter.`);
      }
      if (e.feed) {
        const n = this.npcNeeds(vid);
        n.hunger = Math.max(0, (n.hunger || 0) - e.feed);
        lines.push(`${first} chews, considers, and nods. "I walk past that every day."`);
      }
      if (e.drill) {
        for (const t of Object.keys(e.drill)) { try { this.gainTrackXP(vid, t, e.drill[t], 'a lesson from the Bearer'); } catch (er) { warn('drill: ' + er.message); } }
      }
      if (e.revealGoal) {
        const goal = this.npcGoal ? this.npcGoal(vid) : null;
        if (goal) {
          v.goalsKnown = v.goalsKnown || {};
          v.goalsKnown[vid] = goal;
          try { this.remember(vid, 'shared_goal', goal); } catch (er) { warn('remember: ' + er.message); }
          const want = this.goalWantText ? this.goalWantText(goal) : goal;
          lines.push(`The translator turns the pause into words before ${first} can choose different ones. "...I want ${want}." They look at the device, then at you. "Well. Now you know."`);
        }
      }
      if (e.readLie || e.confess) {
        const lies = this.npcLies ? (this.npcLies(vid) || {}) : {};
        const live = ['occupation', 'origin', 'goal'].filter(f => lies[f] && this.lieLive && this.lieLive(vid, lies[f]));
        if (!live.length) {
          lines.push(e.confess
            ? `${first} puts a hand on the seal without hesitating. "Ask me anything." You do. Every answer holds. "...Satisfied?" They are not pleased you asked.`
            : `You watch ${first} talk. Nothing in it reads false. Whatever else is true about them, they have not lied to you.`);
          if (e.confess) this.convoBuildTrust(vid, -2, 'made to swear on the seal');
        } else if (e.readLie) {
          const f = live[0], l = lies[f];
          const what = f === 'occupation' ? 'what they used to do' : f === 'origin' ? 'where they come from' : 'what they want';
          try { if (this.addDoubt) this.addDoubt(vid, 'observation', `${this.displayName(vid)} is lying about ${what}.`, [{ text: `seen through: "${l.told}" did not sit right (day ${(this.state.scholar || {}).day || 0})`, kind: 'claimed', field: f, value: l.told }], { field: f }); } catch (er) { warn('doubt: ' + er.message); }
          lines.push(`${first} says it again: "${l.told}." You see it plainly now: that one is a lie. (A doubt is noted. You can press it.)`);
        } else {
          const f = live[0], l = lies[f];
          const T = (globalThis.Scattering || {}).Text;
          const an = (w) => (T && T.anPhrase) ? T.anPhrase(w) : ('a ' + w);
          const gw = (g) => this.goalWantText ? this.goalWantText(g) : g;
          l.confessed = true;
          const cv = convoOf(this, vid);
          if (cv) cv.confessedThisSitting = true;
          try {
            if (this.recordExposure) this.recordExposure({ kind: 'confession', accuser: this.villagerId, accused: vid, charge: `lied about ${f}, confessed on the seal`, detail: 'confessed to the Bearer', amount: 1 });
            else if (this.ledgerAdd) this.ledgerAdd('exposed', 1);
          } catch (er) { warn('exposure: ' + er.message); }
          try { if (this.noteTrialDeed) this.noteTrialDeed('catch_3_lies', 1); } catch (er) { warn('trial deed: ' + er.message); }
          const truthWord = f === 'occupation' ? `I wasn't ${an(l.told)}. I was ${an(l.truth)}`
            : f === 'origin' ? `I'm not from ${l.told}. I'm from ${l.truth}`
            : `I don't want ${gw(l.told)}. I want ${gw(l.truth)}`;
          lines.push(`${first}'s hand stops on the seal. The words won't come out wrong. "${truthWord}." Quiet. They did not choose to say it.`);
        }
      }
      if (e.trust) this.convoBuildTrust(vid, e.trust, 'a reply only you could give');
      if (!lines.length) lines.push(e.trust > 0 ? `${first} is quiet a moment. "...I didn't expect that from you."` : `"Huh."`);
      return lines.join(' ');
    },
    // convoBuildTrust: the one trust write of a build-read reply (named for
    // the trust census, scripts/trustdeltas-20261014.js).
    convoBuildTrust(vid, n, why) { this.bumpTrust(vid, n, why); },
  };
  Object.assign(Game, methods);

  // THE PUMP: a queued beat opens after the player's own action or sleep has
  // fully settled (dawn accounting included), never inside it.
  const pumpAfter = (name, onlyIf) => {
    const orig = Game[name];
    if (typeof orig !== 'function') { warn('pump: no Game.' + name); return; }
    Game[name] = function () {
      const r = orig.apply(this, arguments);
      if (!onlyIf || onlyIf(r)) this.challengePumpSettled(name);
      return r;
    };
  };
  pumpAfter('doAction');
  pumpAfter('sleep');
  // A save loaded with a beat still waiting opens it (w11 2026-12-24); a
  // refused save loads nothing and opens nothing.
  pumpAfter('load', (ok) => ok !== false);
})();
