// @ontology
// system: darkPulls
// description: WHY SOMEONE AT HAVEN GOES DARK, THROUGH PEOPLE (docs/PRESSURE-PROPOSAL.md part C, Steve approved 2026-12-18; "Convert, not from scratch": the acts route through the verbs that already exist). Four Haven-life pulls: loot from the dead (the kept store the dead leave to Haven, the pack on the body), tribute and labour by fear (a strong person makes a weaker one pay from their store and work for them), fewer mouths (in famine someone argues the one who eats most for what they bring should go, and may drive them out at night), and status (a Haven task lead). This is the one place a pull is weighed: temperament, own hunger, Haven's hunger, grudges, the dark acts the person knows of, corruption, kills and the reward, against bonds, trust in the lead, a fed hall and being watched. No roll: a pull that holds builds an urge a day at a time and the act comes at the act line (src/data/darkPulls.json). The light road pulls too: someone who knows stands up to the doer, a better hand asks for a place on merit, the lead can feed everyone or stand up to a bully. The price is canon's: corruption on the doer, trust drag and fear for everyone who knows, and the witness rule: a seen act in a healthy village opens a case the moot tries (betrayal.js openCase), and the moot can exile. Haven learns of an act only by what it could see: a witness, the victim's word, stores found missing, a body's pack gone through, a person gone in the night. The people sheet shows only what is known.
// provides:
//   - darkCfg() -> src/data/darkPulls.json
//   - darkPull(vid, kind, target?, ctx?) -> {dark, light, net, why[]}: how hard a pull draws this person, and why (no roll)
//   - darkSeenN(vid) -> dark acts this person knows of in the last seenDays (only acts Haven could know of)
//   - darkKills(vid) -> people this person has killed (w10's villagerKills(vid).people when present, else registerDeath's killerId counted here)
//   - darkKit(vid) -> true when this person holds a dark kit (w10's villagerKills(vid).darkKit; false without it)
//   - darkStrength(vid) -> body for a fight: health, age, fighting
//   - darkKnow(rec) -> records what Haven came to know ({kind, vid|null, how, by[]}); the only source of darkSeen
//   - darkPrice(vid, kind, target, knowers, why) -> the case opened, if any: corruption, trust drag, fear, the witness rule
//   - darkLootDead(dead, how) -> {by, kcal} | null: someone takes a dead person's kept store before it reaches Haven (ownStoreOnLeave wrap)
//   - darkLootPack(corpse) -> {by, gear} | null: someone present at a death goes through the pack (registerDeath wrap)
//   - darkTick() -> the dawn's pulls: tribute, fewer mouths, status
//   - darkStandUpScore(by, doer, victim) -> lean; darkStandUp(victim, by) -> true when the hold is broken (the light verb; by = the lead or a villager)
//   - darkPendingMouths() / darkAnswerMouths('feed'|'send'); darkPendingMerit() / darkAnswerMerit('give'|'keep')
//   - darkPersonLine(vid) -> 'Each day: ...' when Haven knows of a hold on this person, else ''
//   - darkPersonKnown(vid) -> {payer?, taker?} the tribute Haven knows of
//   - darkSummary() -> {pulledDark[], acts{}, light{}, known, cases, byWhy{}, playerSent, holds} (goal F: who acted on these pulls; w10's wentDark() is who killed)
// rules:
//   - no_roll: every pull is a sum of the person's causes; an urge builds from a pull that holds and drains when it fails; nothing is drawn (code: darkPull, urgeStep)
//   - one_scale: the player's people and every villager weigh by the same data (code: darkPull)
//   - known_only: darkSeen and the people sheet read only what Haven could know: a witness, the victim's word, stores missing, a searched pack, a person gone (code: darkKnow, darkPersonLine)
//   - witness_rule: a seen act in a healthy village (cannibalNorm exile) opens a case for the moot; a starving or corrupt village does not try it (code: darkPrice)
//   - corruption_always: the doer's corruption rises whether or not anyone saw (code: darkPrice)
//   - light_live: standing up, merit for places and a fed hall are the light road, measured beside the dark one (code: darkStandUp, darkAnswerMerit, darkAnswerMouths)
//   - feed_is_a_choice: "Haven feeds everyone" is a real answer to fewer mouths; its cost is shown (code: havenLife.js 'mouths')
//   - adults_only: the people weighed and the ones driven out are Haven's adults (code: residents)
// consumes:
//   - mustShowSaid (comms.js): a dark pull's lines must show at the night when no screen showed them
//   - Game.data.darkPulls
//   - npcTemper(), npcNeeds(), havenHungerLevel(), grievanceBetween(), bondGet(), bondAdd(), recordGrievance(), addNpcCorruption(), addCorruption(), corruptionOf(), addFear(), fearOf(), nightWakers(), cannibalNorm(), openCase(), moveBelief(), ownStoreKcal(), ownStoreTake(), ownStore(), ownStoreOnLeave(), removeVillager(), registerDeath(), lootCorpse(), corpseIsPerson(), villagerCompetence(), ageCapacity(), getPerson(), npcGoal(), pairAffinity(), bumpTrust(), playerAtHaven(), displayName(), say(), journalNote(), delegateTasks(), foodLately(), contribHist
(function () {
  'use strict';
  const S = globalThis.Scattering || {};
  const Game = S.Game;
  if (!Game) return;
  const warn = (where, e) => { try { console.warn('[darkPulls] ' + where, e && e.message ? e.message : e); } catch (e2) { /* no console */ } };
  const cfg = () => (Game.data && Game.data.darkPulls) || {};
  const dayOf = g => ((g.state || {}).scholar || {}).day || 1;
  const n = x => (Number.isFinite(x) ? x : 0);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const DEAD = { killed: 1, died: 1, starved: 1, ambushed: 1 };

  function D(g) {
    const v = g.state.village || (g.state.village = {});
    if (!v.dark) v.dark = { urge: {}, acts: [], known: [], light: [], tribute: {}, kills: {}, cases: 0 };
    const d = v.dark;
    d.urge = d.urge || {}; d.acts = d.acts || []; d.known = d.known || []; d.light = d.light || [];
    d.tribute = d.tribute || {}; d.kills = d.kills || {};
    return d;
  }
  // Haven's adults at home: living, not away, not the lead.
  function residents(g) {
    const v = g.state.village || {};
    const away = v.away || {};
    return (v.roster || []).filter(id => id && id !== g.villagerId && !away[id]
      && !(g.deadMarked && g.deadMarked(id)) && !(((g.getPerson && g.getPerson(id)) || {}).dead));
  }
  const nm = (g, id) => { try { return g.firstRef ? g.firstRef(id) : String(g.displayName(id)).split(' ')[0]; } catch (e) { return 'Someone'; } };
  // A sentence may open on a person not yet named ("the woman in her 40s"): capitalise each sentence's first letter.
  // (an emoji first, as in "🌙 the woman...", counts as no word: the letter after it opens the sentence)
  const capSay = t => String(t).replace(/(^|[.!?]["\u201d]?\s+|^[^\sA-Za-z0-9"'\u201c]+\s)([a-z])/g, (m, pre, ch) => pre + ch.toUpperCase());
  const bondV = (g, a, b) => { try { const x = g.bondGet ? g.bondGet(a, b) : null; return x ? n(x.v) : 0; } catch (e) { warn('bond', e); return 0; } };

  const methods = {
    darkCfg() { return cfg(); },
    // A dark pull is an act of their own the classic log reported (C6:
    // taking a share, making someone pay, pushing someone out): must-show,
    // so the play loop's night offers it when no screen showed it
    // (comms.js mustShowSaid).
    _darkSay(t) { return this.mustShowSaid ? this.mustShowSaid('a dark pull', () => this.say(capSay(t))) : this.say(capSay(t)); },

    // darkKills(vid): THE ONE SWAP POINT for w10's kill hook. Until
    // villagerKills lands, the count is the people this person was named
    // killer of at registerDeath.
    darkKills(vid) {
      try {
        if (typeof this.villagerKills === 'function') { const k = this.villagerKills(vid); return n(k && typeof k === 'object' ? k.people : k); }
        return n((D(this).kills || {})[vid]);
      } catch (e) { warn('kills', e); return 0; }
    },
    darkKit(vid) {
      try { if (typeof this.villagerKills !== 'function') return false; const k = this.villagerKills(vid); return !!(k && typeof k === 'object' && k.darkKit); } catch (e) { warn('kit', e); return false; }
    },
    darkStrength(vid) {
      try {
        const v = this.state.village || {};
        const p = (this.getPerson ? this.getPerson(vid) : null) || {};
        const hp = (v.health && v.health[vid] != null) ? v.health[vid] : 100;
        const age = this.ageCapacity ? n(this.ageCapacity(p.age)) || 1 : 1;
        const fight = this.villagerCompetence ? n(this.villagerCompetence(vid, 'patrol')) || 1 : 1;
        return Math.max(0, hp) / 100 * age * (0.5 + 0.5 * fight);
      } catch (e) { warn('strength', e); return 1; }
    },
    // darkSeenN(vid): the dark acts this person knows of lately. Only
    // what was known (darkKnow), never what happened unseen.
    darkSeenN(vid) {
      try {
        const C = cfg().dark || {}, day = dayOf(this), win = C.seenDays == null ? 30 : C.seenDays;
        let k = 0;
        for (const r of D(this).known) {
          if (day - (r.day || 0) > win) continue;
          // what Haven knows, everyone at Haven hears; what one saw, they saw twice over
          k += 1 + (((r.by || []).indexOf(vid) >= 0) ? 1 : 0);
        }
        return k;
      } catch (e) { warn('seen', e); return 0; }
    },
    darkKnow(rec) {
      try {
        const d = D(this);
        const r = Object.assign({ day: dayOf(this), kind: '?', vid: null, how: 'seen', by: [] }, rec || {});
        d.known.push(r);
        while (d.known.length > 80) d.known.shift();
        return r;
      } catch (e) { warn('know', e); return null; }
    },

    // darkPull(vid, kind, target, ctx): ctx.reward (already scaled),
    // ctx.watchers (ids who would see), ctx.extraLight, ctx.extraDark.
    darkPull(vid, kind, target, ctx) {
      ctx = ctx || {};
      const C = cfg(), K = (C.kinds || {})[kind] || {}, Dk = C.dark || {}, L = C.light || {};
      const v = this.state.village || {};
      const why = [];
      const add = (k, x) => { if (x) why.push({ k, v: Math.round(x * 100) / 100 }); return x; };
      let dark = add('base', n(K.base));
      let t = 'steady';
      try { t = this.npcTemper ? (this.npcTemper(vid) || 'steady') : 'steady'; } catch (e) { warn('temper', e); }
      dark += add('temper:' + t, n((C.temper || {})[t]));
      // how much hunger drives this kind of act (food acts fully; a place, little)
      const hm = K.hungerMult == null ? 1 : n(K.hungerMult);
      try { dark += add('hunger', hm * n(Dk.hunger) * clamp(n((this.npcNeeds ? this.npcNeeds(vid) : {}).hunger), 0, 100) / 100); } catch (e) { warn('hunger', e); }
      let level = 0;
      try { level = this.havenHungerLevel ? n(this.havenHungerLevel()) : 0; } catch (e) { warn('level', e); }
      dark += add('havenHunger', hm * n((Dk.havenHunger || [])[clamp(level, 0, 3)]));
      if (target && target !== vid) {
        try { dark += add('grudge', n(Dk.grudge) * clamp(n(this.grievanceBetween ? this.grievanceBetween(vid, target) : 0), 0, 100) / 100); } catch (e) { warn('grudge', e); }
      }
      dark += add('seen', n(Dk.seenPer) * Math.min(n(Dk.seenCap == null ? 4 : Dk.seenCap), this.darkSeenN(vid)));
      try { dark += add('corruption', n(Dk.corruption) * clamp(n(this.corruptionOf ? this.corruptionOf(vid) : (v.corruption || {})[vid]), 0, 100) / 100); } catch (e) { warn('corruption', e); }
      dark += add('blooded', n(Dk.blooded) * Math.min(n(Dk.bloodedCap == null ? 3 : Dk.bloodedCap), this.darkKills(vid)));
      if (this.darkKit(vid)) dark += add('kit', n(Dk.kit));
      dark += add('reward', n(ctx.reward));
      dark += add(ctx.extraKey || 'extra', n(ctx.extraDark));
      // the light (logged as negative reasons)
      let light = 0;
      const sub = (k, x) => { if (x) why.push({ k, v: -Math.round(x * 100) / 100 }); return x; };
      if (target && target !== vid) light += sub('bond', n(L.bond) * Math.max(0, bondV(this, vid, target)) / 100);
      const tr = (v.trust || {})[vid];
      light += sub('trust', n(L.trust) * clamp(tr == null ? 10 : tr, 0, 100) / 100);
      if (level === 0) light += sub('hall', n(L.hall));
      const w = Math.min(n(L.watchedCap == null ? 3 : L.watchedCap), (ctx.watchers || []).filter(x => x !== vid && x !== target).length);
      if (w) light += sub('watched', n(L.watched) * w);
      if (ctx.extraLight) light += sub('merit', n(ctx.extraLight));
      // fear of the one it would hurt holds them back
      if (target && target !== vid && this.fearOf) { try { light += sub('afraid', n(L.afraid) * clamp(n(this.fearOf(vid, target)), 0, 100) / 100); } catch (e) { warn('afraid', e); } }
      return { dark, light, net: dark - light, why, kind, vid, target: target || null };
    },
    // urgeStep: the urge builds by the net pull and drains when it fails.
    _darkUrge(key, net) {
      const d = D(this);
      const u = Math.max(0, n(d.urge[key]) + net);
      if (u > 0) d.urge[key] = u; else delete d.urge[key];
      return u;
    },
    _darkLog(vid, kind, target, pull, known, extra) {
      const d = D(this);
      const top = (pull && pull.why ? pull.why.slice() : []).filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 3).map(x => x.k);
      const rec = Object.assign({ day: dayOf(this), vid, kind, target: target || null, known: !!known, why: top }, extra || {});
      d.acts.push(rec);
      while (d.acts.length > 120) d.acts.shift();
      try { this.tele && this.tele('dark_act', { vid, kind, known: !!known, why: top.join(',') }); } catch (e) { warn('tele', e); }
      return rec;
    },
    _darkLight(kind, by, doer, victim) {
      const d = D(this);
      d.light.push({ day: dayOf(this), kind, by, doer: doer || null, victim: victim || null });
      while (d.light.length > 120) d.light.shift();
      try { this.tele && this.tele('dark_light', { kind, by }); } catch (e) { warn('tele', e); }
    },

    // darkPrice: canon's price. knowers: who knows it was them.
    darkPrice(vid, kind, target, knowers, why) {
      const P = ((cfg().price || {})[kind]) || {};
      let cs = null;
      try { if (this.addNpcCorruption) this.addNpcCorruption(vid, n(P.corruption), 'dark:' + kind); } catch (e) { warn('corruption', e); }
      const ks = (knowers || []).filter(k => k && k !== vid);
      for (const k of ks) {
        try { if (k !== this.villagerId && this.bondAdd) this.bondAdd(k, vid, -n(P.drag), 'dark:' + kind); } catch (e) { warn('drag', e); }
        try { if (P.fear && this.addFear) this.addFear(k, vid, n(P.fear)); } catch (e) { warn('fear', e); }
      }
      if (ks.length && P.charge) {
        let norm = 'exile';
        try { norm = this.cannibalNorm ? this.cannibalNorm() : 'exile'; } catch (e) { warn('norm', e); }
        if (norm === 'exile' && this.openCase) {
          try {
            const d = D(this);
            const plot = { id: 'dark_' + (++d.cases), leader: vid, accomplices: [], target: target || null, weakest: null, witnesses: ks.slice() };
            cs = this.openCase(plot, P.charge);
            if (cs) {
              cs.darkKind = kind;
              if (this.moveBelief) this.moveBelief(cs, -n(P.caseBelief) * Math.min(3, ks.length), `${nm(this, ks[0])} saw it${why ? ': ' + why : ''}.`);
            }
          } catch (e) { warn('case', e); }
        }
      }
      return cs;
    },

    // ---- loot from the dead: the kept store ----
    darkLootDead(dead, how) {
      try {
        if (!DEAD[how] || !dead) return null;
        const C = cfg(), K = (C.kinds || {}).loot || {};
        const kcal = this.ownStoreKcal ? n(this.ownStoreKcal(dead)) : 0;
        if (kcal < n(K.minKcal == null ? 1000 : K.minKcal)) return null;
        const reward = Math.min(n(K.rewardCap), n(K.rewardPerDay) * kcal / 2000);
        let best = null;
        for (const id of residents(this)) {
          if (id === dead) continue;
          const wakers = (this.nightWakers ? this.nightWakers(id) : []).map(w => w.id).filter(w => w !== dead);
          const p = this.darkPull(id, 'loot', dead, { reward, watchers: wakers });
          if (p.net >= n(K.act) && (!best || p.net > best.p.net)) best = { id, p, wakers };
        }
        if (!best) return null;
        const by = best.id;
        const dn = nm(this, dead), bn = nm(this, by);
        // someone up in the night who loved the dead stops it
        for (const w of best.wakers) {
          if (this.darkStandUpScore(w, by, dead) >= n((cfg().standUp || {}).act)) {
            this._darkLight('standup', w, by, dead);
            this.darkKnow({ kind: 'loot', vid: by, how: 'seen', by: [w] });
            this.darkPrice(by, 'loot', dead, [w], null);
            this._darkSay(`🌙 ${nm(this, w)} caught ${bn} at ${dn}'s stores in the night and stood in the way. What ${dn} kept goes to Haven.`);
            return null;
          }
        }
        const taken = this.ownStoreTake(dead, Infinity);
        let k = 0;
        const mine = this.ownStore(by);
        for (const t of taken) {
          const it = Object.assign({}, t.item, { units: t.units, keptBy: by });
          k += n(it.kcalEach) * t.units;
          mine.push(it);
        }
        const known = best.wakers.length > 0;
        this._darkLog(by, 'loot', dead, best.p, known, { kcal: k });
        if (known) {
          this.darkKnow({ kind: 'loot', vid: by, how: 'seen', by: best.wakers.slice() });
          this.darkPrice(by, 'loot', dead, best.wakers, `${bn} took what ${dn} had put by`);
          this._darkSay(`🌙 ${nm(this, best.wakers[0])} saw ${bn} carry off what ${dn} had put by, about ${Math.round(k / 100) * 100} kcal, before Haven could bring it in.`);
        } else {
          this.darkKnow({ kind: 'loot', vid: null, how: 'stores missing', by: [] });
          this.darkPrice(by, 'loot', dead, [], null);
          this._darkSay(`🌙 When Haven went to bring in what ${dn} had put by, it was gone. Nobody saw who.`);
        }
        return { by, kcal: k, known };
      } catch (e) { warn('loot', e); return null; }
    },
    // ---- loot from the dead: the pack on the body ----
    darkLootPack(c) {
      try {
        if (!c || !c.villagerId || c.npcLooted || !(c.items || []).length) return null;
        if (this.corpseIsPerson && !this.corpseIsPerson(c)) return null;
        const C = cfg(), K = (C.kinds || {}).loot || {};
        const present = (c.witnesses || []).concat(c.killerId ? [c.killerId] : [])
          .filter((id, i, a) => id && a.indexOf(id) === i && id !== c.villagerId && id !== this.villagerId && residentsAll(this).indexOf(id) >= 0);
        if (!present.length) return null;
        let best = null;
        for (const id of present) {
          const p0 = this.getPerson ? this.getPerson(id) : null;
          const own = new Set(((p0 && p0.items) || []).map(e => (typeof e === 'string' ? e : (e && (e.itemId || e.id)))));
          const want = (c.items || []).filter(it => it && it.itemId && !own.has(it.itemId));
          if (!want.length) continue;
          const reward = Math.min(n(K.gearCap), n(K.perGear) * want.length);
          const others = present.filter(x => x !== id);
          const pl = this.darkPull(id, 'loot', c.villagerId, { reward, watchers: others });
          if (pl.net >= n(K.act) && (!best || pl.net > best.p.net)) best = { id, p: pl, want, others };
        }
        if (!best) return null;
        const p = this.getPerson(best.id);
        p.items = p.items || [];
        const gear = [];
        for (const it of best.want) {
          const i = c.items.indexOf(it);
          if (i >= 0) c.items.splice(i, 1);
          p.items.push(it.itemId);
          gear.push(it.name || it.itemId);
        }
        c.npcLooted = { by: best.id, day: dayOf(this), known: best.others.length > 0 };
        const known = best.others.length > 0;
        this._darkLog(best.id, 'loot', c.villagerId, best.p, known, { gear: gear.length });
        if (known) {
          this.darkKnow({ kind: 'loot', vid: best.id, how: 'seen', by: best.others.slice() });
          this.darkPrice(best.id, 'loot', c.villagerId, best.others, `${nm(this, best.id)} went through ${c.name || 'the dead'}'s pack`);
        } else this.darkPrice(best.id, 'loot', c.villagerId, [], null);
        return { by: best.id, gear, known };
      } catch (e) { warn('pack', e); return null; }
    },

    // ---- the light verb ----
    darkStandUpScore(by, doer, victim) {
      try {
        if (!by || by === doer) return -Infinity;
        const U = cfg().standUp || {};
        let t = 'steady';
        try { t = this.npcTemper ? (this.npcTemper(by) || 'steady') : 'steady'; } catch (e) { warn('temper', e); }
        const fear = this.fearOf ? n(this.fearOf(by, doer)) : 0;
        return n(U.bond) * bondV(this, by, victim) / 100 + n((U.courage || {})[t]) - n(U.fear) * fear / 100;
      } catch (e) { warn('standup score', e); return -Infinity; }
    },
    // darkStandUp(victim, by): break a tribute hold. by = the lead (the
    // people sheet's verb) or a villager who knows.
    darkStandUp(victim, by) {
      try {
        const d = D(this), h = d.tribute[victim];
        if (!h) return false;
        const doer = h.by;
        delete d.tribute[victim];
        try {
          const dr = ((this.state.village || {}).dread || {})[doer];
          if (dr && dr[victim]) dr[victim] = Math.floor(dr[victim] / 2);
        } catch (e) { warn('dread', e); }
        try { if (this.recordGrievance) this.recordGrievance(doer, by, 'stood_up_to', 20); } catch (e) { warn('grievance', e); }
        this._darkLight('standup', by, doer, victim);
        const isLead = by === this.villagerId;
        try { if (isLead && this.bumpTrust) this.bumpTrust(victim, 8, 'stood up for them'); } catch (e) { warn('trust', e); }
        try { if (!isLead && this.bondAdd) this.bondAdd(by, victim, 6, 'stood up for them'); } catch (e) { warn('bond', e); }
        // the one who stood up keeps an eye out: a watcher on any new lean on them
        (d.guard = d.guard || {})[victim] = by;
        delete d.urge[doer + '>tribute'];
        this._darkSay(isLead
          ? `You stand between ${nm(this, doer)} and ${nm(this, victim)} where everyone can see. "That ends today." ${nm(this, doer)} says nothing, and will remember it.`
          : `${nm(this, by)} stands up to ${nm(this, doer)} in front of everyone: ${nm(this, victim)} pays nothing more. ${nm(this, doer)} will remember it.`);
        return true;
      } catch (e) { warn('standup', e); return false; }
    },

    // ---- the dawn's pulls ----
    darkTick() {
      try {
        const v = this.state.village || {};
        if (this.over || !v.roster) return null;
        const d = D(this), day = dayOf(this);
        if (d.tickDay === day) return null;
        d.tickDay = day;
        const res = { tribute: this._darkTributeTick(), mouths: this._darkMouthsTick(), status: this._darkStatusTick() };
        return res;
      } catch (e) { warn('tick', e); return null; }
    },

    _darkTributeTick() {
      const C = cfg(), K = (C.kinds || {}).tribute || {}, U = C.standUp || {};
      const d = D(this), home = residents(this), out = { leaned: 0, paid: 0, ended: 0, began: 0 };
      const atHaven = (() => { try { return this.playerAtHaven ? !!this.playerAtHaven() : false; } catch (e) { return false; } })();
      // holds already in place
      for (const victim of Object.keys(d.tribute)) {
        const h = d.tribute[victim];
        const by = h.by;
        if (home.indexOf(by) < 0 && !(this.state.village.roster || []).includes(by)) { delete d.tribute[victim]; out.ended++; continue; }
        if (!(this.state.village.roster || []).includes(victim)) { delete d.tribute[victim]; out.ended++; continue; }
        // someone who knows stands up
        let stood = false;
        for (const k of (h.known || [])) {
          if (k === this.villagerId || home.indexOf(k) < 0) continue;
          if (this.darkStandUpScore(k, by, victim) >= n(U.act)) { stood = this.darkStandUp(victim, k); if (stood) break; }
        }
        if (stood) { out.ended++; continue; }
        const p = this.darkPull(by, 'tribute', victim, { reward: Math.min(n(K.rewardCap), n(K.rewardPerDay) * n(this.ownStoreKcal(victim)) / 2000), extraKey: 'fearHeld', extraDark: n((C.dark || {}).fearHeld) * n(this.fearOf(victim, by)) / 100 });
        if (p.net > 0 && home.indexOf(by) >= 0 && home.indexOf(victim) >= 0) { try { this.addFear(victim, by, n(K.leanFear)); } catch (e) { warn('lean', e); } out.leaned++; }
        if (n(this.fearOf(victim, by)) < n(K.holdFear)) {
          delete d.tribute[victim]; out.ended++;
          if ((h.known || []).indexOf(this.villagerId) >= 0) this._darkSay(`${nm(this, victim)} has stopped paying ${nm(this, by)}. The fear has worn thin.`);
          continue;
        }
        const taken = this.ownStoreTake(victim, n(K.dailyKcal));
        let k = 0;
        const mine = this.ownStore(by);
        for (const t of taken) { mine.push(Object.assign({}, t.item, { units: t.units, keptBy: by })); k += n(t.item.kcalEach) * t.units; }
        h.paid = n(h.paid) + k; h.days = n(h.days) + 1; out.paid += k;
        // the victim tells who they trust, unless the fear silences them
        this._darkTell(victim, by, h);
      }
      // new leans
      for (const by of home) {
        if (Object.values(d.tribute).some(h => h.by === by)) continue;
        let best = null;
        const sb = this.darkStrength(by);
        for (const w of home) {
          if (w === by || d.tribute[w]) continue;
          if (sb < n(K.strongerBy) * this.darkStrength(w)) continue;
          const store = n(this.ownStoreKcal(w));
          const watchers = home.filter(x => x !== by && x !== w && (bondV(this, x, w) >= n(K.tellBond) || (d.guard || {})[w] === x));
          if ((d.guard || {})[w] === this.villagerId && atHaven && watchers.indexOf(this.villagerId) < 0) watchers.push(this.villagerId);
          if (atHaven) watchers.push(this.villagerId);
          const p = this.darkPull(by, 'tribute', w, { reward: Math.min(n(K.rewardCap), n(K.rewardPerDay) * store / 2000), watchers, extraKey: 'fearHeld', extraDark: n((C.dark || {}).fearHeld) * n(this.fearOf(w, by)) / 100 });
          if (!best || p.net > best.p.net) best = { w, p, watchers };
        }
        if (!best) continue;
        const key = by + '>tribute';
        const u = this._darkUrge(key, best.p.net);
        if (u < n(K.act)) continue;
        delete d.urge[key];
        const w = best.w;
        try { this.addFear(w, by, n(K.firstFear)); } catch (e) { warn('first fear', e); }
        const h = d.tribute[w] = { by, since: dayOf(this), paid: 0, days: 0, known: [] };
        out.began++;
        // a lean at Haven in the day: the bonded at home and the lead, if here, see it
        const saw = best.watchers.slice();
        h.known = saw.slice();
        this._darkLog(by, 'tribute', w, best.p, saw.length > 0);
        if (saw.length) {
          this.darkKnow({ kind: 'tribute', vid: by, how: 'seen', by: saw.slice() });
          this.darkPrice(by, 'tribute', w, saw, `${nm(this, by)} made ${nm(this, w)} pay`);
          if (saw.indexOf(this.villagerId) >= 0) this._darkSay(`👁️ You see ${nm(this, by)} lean over ${nm(this, w)} by the stores. ${nm(this, w)} hands food over without a word, and keeps their eyes down.`);
        } else this.darkPrice(by, 'tribute', w, [], null);
        this._darkTell(w, by, h);
      }
      return out;
    },
    // the victim's word: to the bonded, and to the lead if trusted, unless
    // the fear of the doer silences them.
    _darkTell(victim, by, h) {
      try {
        const K = (cfg().kinds || {}).tribute || {};
        if (n(this.fearOf(victim, by)) >= n(K.silentFear)) return;
        const told = [];
        for (const x of residents(this)) {
          if (x === victim || x === by || (h.known || []).indexOf(x) >= 0) continue;
          if (bondV(this, victim, x) >= n(K.tellBond)) told.push(x);
        }
        const tr = ((this.state.village || {}).trust || {})[victim];
        if ((h.known || []).indexOf(this.villagerId) < 0 && n(tr == null ? 10 : tr) >= n(K.tellTrust)) told.push(this.villagerId);
        if (!told.length) return;
        h.known = (h.known || []).concat(told);
        this.darkKnow({ kind: 'tribute', vid: by, how: 'told', by: told });
        for (const x of told) {
          if (x === this.villagerId) continue;
          try { if (this.bondAdd) this.bondAdd(x, by, -n((((cfg().price || {}).tribute) || {}).drag), 'dark:tribute'); } catch (e) { warn('told drag', e); }
        }
        if (told.indexOf(this.villagerId) >= 0) this._darkSay(`${nm(this, victim)} finds you alone: ${nm(this, by)} has been taking their food, every day. "Don't say it was me who told you."`);
      } catch (e) { warn('tell', e); }
    },

    // ---- fewer mouths ----
    _darkMouth(by) {
      // the one who eats most for what they bring: the trailing days' work
      // against what was expected of them, then the weakest body
      const v = this.state.village || {};
      let best = null;
      for (const id of residents(this)) {
        if (id === by) continue;
        const hist = (v.contribHist || {})[id] || [];
        const a = hist.reduce((t, x) => t + n(x.actual), 0), e = hist.reduce((t, x) => t + n(x.expected), 0);
        const effort = e > 0 ? a / e : 1;
        const s = effort + this.darkStrength(id) * 0.01;
        if (!best || s < best.s) best = { id, s, effort };
      }
      return best;
    },
    _darkMouthsTick() {
      const C = cfg(), K = (C.kinds || {}).mouths || {}, U = C.standUp || {};
      const d = D(this), out = { asked: 0, driven: 0, stopped: 0 };
      let level = 0;
      try { level = this.havenHungerLevel ? n(this.havenHungerLevel()) : 0; } catch (e) { warn('level', e); }
      const home = residents(this);
      if (level < n(K.minLevel == null ? 2 : K.minLevel) || home.length < 3) {
        for (const k of Object.keys(d.urge)) if (/>mouths$/.test(k)) this._darkUrge(k, -1);
        // only a fed Haven ends the famine's question (a day or two of food
        // between empty shelves is the same famine): the next one is new
        if (level === 0) { d.pendingMouths = null; d.mouthsFed = null; d.famineAsked = null; }
        return out;
      }
      // an ask left unanswered two days: Haven is still feeding everyone
      if (d.pendingMouths && dayOf(this) - n(d.pendingMouths.day) >= 2) {
        d.mouthsFed = { day: dayOf(this), by: d.pendingMouths.by, mouth: d.pendingMouths.mouth, unanswered: true };
        d.pendingMouths = null;
        for (const k of Object.keys(d.urge)) if (/>mouths$/.test(k)) delete d.urge[k];
      }
      const clearUrges = () => { for (const k of Object.keys(d.urge)) if (/>mouths$/.test(k)) delete d.urge[k]; };
      // Haven answered "feeds everyone": the one who argued it broods on it;
      // if the hunger holds, they do it themselves in the night
      if (d.mouthsFed && d.mouthsFed.day != null) {
        const by = d.mouthsFed.by;
        // out on the road, they carry it with them; gone for good, it ends
        if (home.indexOf(by) < 0) { if (residentsAll(this).indexOf(by) < 0) { d.mouthsFed = null; clearUrges(); } return out; }
        const m = this._darkMouth(by);
        if (!m) { d.mouthsFed = null; clearUrges(); return out; }
        const p = this.darkPull(by, 'mouths', m.id, {});
        const u = this._darkUrge(by + '>mouths', p.net);
        if (u < n(K.actNight)) return out;
        const wakers = (this.nightWakers ? this.nightWakers(by) : []).map(w => w.id).filter(x => x !== m.id);
        d.mouthsFed = null; clearUrges();
        for (const w of wakers) {
          if (this.darkStandUpScore(w, by, m.id) >= n(U.act)) {
            out.stopped++;
            this._darkLight('standup', w, by, m.id);
            this.darkKnow({ kind: 'mouths', vid: by, how: 'seen', by: [w] });
            this.darkPrice(by, 'mouths', m.id, [w], null);
            this._darkSay(`🌙 In the night ${nm(this, by)} tried to drive ${nm(this, m.id)} out of Haven. ${nm(this, w)} was up, and stood in the door.`);
            return out;
          }
        }
        this._darkLog(by, 'mouths', m.id, p, wakers.length > 0);
        try { this.removeVillager(m.id, 'driven'); } catch (e) { warn('drive', e); }
        out.driven++;
        if (wakers.length) {
          this.darkKnow({ kind: 'mouths', vid: by, how: 'seen', by: wakers.slice() });
          this.darkPrice(by, 'mouths', m.id, wakers, `${nm(this, by)} drove ${nm(this, m.id)} out into the hunger`);
          this._darkSay(`🌙 ${nm(this, wakers[0])} saw ${nm(this, by)} drive ${nm(this, m.id)} out of Haven in the night, into the hunger.`);
        } else {
          this.darkKnow({ kind: 'mouths', vid: null, how: 'gone', by: [] });
          this.darkPrice(by, 'mouths', m.id, [], null);
          this._darkSay(`🌙 ${nm(this, m.id)} is gone by morning. Nobody saw them go.`);
        }
        return out;
      }
      // one famine asks once: an ask that lapsed because someone went out on
      // the road is not a new question, and a spent question waits for the next famine
      if (d.famineAsked) { for (const k of Object.keys(d.urge)) if (/>mouths$/.test(k)) this._darkUrge(k, -1); return out; }
      // the asking: whoever's hunger arithmetic runs hardest says it to the lead
      let best = null;
      for (const by of home) {
        const m = this._darkMouth(by);
        if (!m) continue;
        const p = this.darkPull(by, 'mouths', m.id, {});
        const u = this._darkUrge(by + '>mouths', p.net);
        if (!best || u > best.u) best = { by, m, p, u };
      }
      if (!best) return out;
      const { by, m, p, u } = best;
      if (u >= n(K.act) && !d.pendingMouths) {
        let eats = 2000;
        try { eats = n(((this.getPerson ? this.getPerson(m.id) : null) || {}).kcalPerDay) || 2000; } catch (e) { warn('eats', e); }
        let brings = null;
        try { brings = this.foodLately ? this.foodLately(m.id) : null; } catch (e) { warn('brings', e); }
        d.pendingMouths = { by, mouth: m.id, day: dayOf(this), eats, brings };
        d.famineAsked = dayOf(this);
        this._darkLog(by, 'mouths_ask', m.id, p, true);
        out.asked++;
      }
      return out;
    },
    darkPendingMouths() {
      const d = D(this), p = d.pendingMouths;
      if (!p) return null;
      const home = residents(this);
      if (home.indexOf(p.by) < 0 || home.indexOf(p.mouth) < 0) { d.pendingMouths = null; return null; }
      return p;
    },
    darkAnswerMouths(choice) {
      const d = D(this), p = this.darkPendingMouths();
      if (!p) return { ok: false, why: 'gone' };
      d.pendingMouths = null;
      if (choice === 'send') {
        const P = ((cfg().price || {}).player) || {};
        const friends = residents(this).filter(f => f !== p.mouth && (this.pairAffinity ? n(this.pairAffinity(f, p.mouth)) : 0) >= n(P.friendMin));
        try { this.removeVillager(p.mouth, 'exiled'); } catch (e) { warn('send', e); }
        try { if (this.addCorruption) this.addCorruption(n(P.corruption), 'sent a mouth away'); } catch (e) { warn('lead corruption', e); }
        for (const f of friends) { try { this.bumpTrust(f, -n(P.trustDrag), 'sent their friend away'); } catch (e) { warn('lead drag', e); } }
        D(this).playerActs = (D(this).playerActs || 0) + 1;
        for (const k of Object.keys(d.urge)) if (/>mouths$/.test(k)) delete d.urge[k];
        this.darkKnow({ kind: 'mouths', vid: this.villagerId, how: 'seen', by: residents(this) });
        this._darkSay(`${nm(this, p.mouth)} walks out of Haven with what they can carry, into the hunger. ${friends.length ? friends.map(f => nm(this, f)).join(', ') + ' will not forget who sent them.' : 'Nobody says anything.'}`);
        return { ok: true, sent: p.mouth };
      }
      d.mouthsFed = { day: dayOf(this), by: p.by, mouth: p.mouth };
      for (const k of Object.keys(d.urge)) if (/>mouths$/.test(k)) delete d.urge[k];
      try { if (this.recordGrievance) this.recordGrievance(p.by, this.villagerId, 'fed_the_mouth', 10); } catch (e) { warn('fed grievance', e); }
      this._darkLight('fed', this.villagerId, p.by, p.mouth);
      this._darkSay(`"Haven feeds everyone." ${nm(this, p.mouth)} eats with the rest tonight. ${nm(this, p.by)} eats in silence.`);
      return { ok: true, fed: p.mouth };
    },

    // ---- status: a Haven task lead ----
    _darkStatusTick() {
      const C = cfg(), K = (C.kinds || {}).status || {};
      const d = D(this), v = this.state.village || {}, out = { pushed: 0, merit: 0 };
      const home = residents(this);
      const leads = Object.entries(v.taskLeads || {}).filter(([t, h]) => h && home.indexOf(h) >= 0);
      if (!leads.length) return out;
      for (const c of home) {
        let goal = null;
        try { goal = this.npcGoal ? this.npcGoal(c) : null; } catch (e) { warn('goal', e); }
        if (goal !== 'lead' && goal !== 'prove') continue;
        if (Object.values(v.taskLeads || {}).indexOf(c) >= 0) continue;
        let best = null, fair = null;
        for (const [task, holder] of leads) {
          if (holder === c) continue;
          const mc = this.villagerCompetence ? n(this.villagerCompetence(c, task)) : 1;
          const mh = this.villagerCompetence ? n(this.villagerCompetence(holder, task)) : 1;
          const merit = mc >= n(K.meritBy) * mh;
          const p = this.darkPull(c, 'status', holder, { reward: n(K.reward), extraLight: merit ? n(K.meritLight) : 0 });
          if (!best || p.net > best.p.net) best = { task, holder, p, merit };
          if (merit && !((d.meritAsked || {})[c + '>' + task]) && (!fair || mc / Math.max(0.01, mh) > fair.r)) fair = { task, holder, r: mc / Math.max(0.01, mh) };
        }
        if (!best) continue;
        const key = c + '>status';
        // the light road first: a better hand asks for the place on merit
        if (fair && !d.pendingMerit) {
          d.pendingMerit = { by: c, holder: fair.holder, task: fair.task, day: dayOf(this) };
          (d.meritAsked = d.meritAsked || {})[c + '>' + fair.task] = dayOf(this);
          out.merit++;
          continue;
        }
        if (d.pendingMerit && d.pendingMerit.by === c) continue;
        const u = this._darkUrge(key, best.p.net);
        if (u < n(K.act)) continue;
        delete d.urge[key];
        // the push: they take the place; the holder and everyone at Haven know
        v.taskLeads[best.task] = c;
        const knowers = home.filter(x => x !== c);
        try { if (this.recordGrievance) this.recordGrievance(best.holder, c, 'pushed_out', 25); } catch (e) { warn('pushed grievance', e); }
        this._darkLog(c, 'status', best.holder, best.p, true, { task: best.task });
        this.darkKnow({ kind: 'status', vid: c, how: 'seen', by: knowers });
        this.darkPrice(c, 'status', best.holder, knowers, null);
        let tname = best.task;
        try { tname = ((this.delegateTasks()[best.task] || {}).name || best.task).toLowerCase(); } catch (e) { warn('task name', e); }
        this._darkSay(`${nm(this, c)} pushes ${nm(this, best.holder)} out of running the ${tname}: word gets around about ${nm(this, best.holder)}, the crews stop listening, and ${nm(this, c)} is giving the orders by dusk.`);
        out.pushed++;
      }
      return out;
    },
    darkPendingMerit() {
      const d = D(this), p = d.pendingMerit;
      if (!p) return null;
      const home = residents(this), v = this.state.village || {};
      if (home.indexOf(p.by) < 0 || (v.taskLeads || {})[p.task] !== p.holder) { d.pendingMerit = null; return null; }
      // three days unanswered: they were passed over
      if (dayOf(this) - n(p.day) >= 3) { d.pendingMerit = null; this._darkUrge(p.by + '>status', n(((cfg().kinds || {}).status || {}).deniedUrge)); return null; }
      return p;
    },
    darkAnswerMerit(choice) {
      const d = D(this), p = this.darkPendingMerit();
      if (!p) return { ok: false, why: 'gone' };
      d.pendingMerit = null;
      const v = this.state.village;
      if (choice === 'give') {
        v.taskLeads[p.task] = p.by;
        delete d.urge[p.by + '>status'];
        this._darkLight('merit', p.by, null, p.holder);
        this._darkSay(`${nm(this, p.by)} runs it now, on the work they have done. ${nm(this, p.holder)} takes it better than you feared.`);
        return { ok: true, gave: p.by };
      }
      this._darkUrge(p.by + '>status', n(((cfg().kinds || {}).status || {}).deniedUrge));
      this._darkSay(`${nm(this, p.holder)} keeps it. ${nm(this, p.by)} nods, and goes back to work, slower than before.`);
      return { ok: true, kept: p.holder };
    },

    // ---- what the people sheet may say ----
    darkPersonKnown(vid) {
      const d = D(this), out = {};
      const me = this.villagerId;
      const h = d.tribute[vid];
      if (h && (h.known || []).indexOf(me) >= 0) out.payer = h.by;
      for (const w of Object.keys(d.tribute)) if (d.tribute[w].by === vid && (d.tribute[w].known || []).indexOf(me) >= 0) out.taker = w;
      return out;
    },
    darkPersonLine(vid) {
      try {
        const k = this.darkPersonKnown(vid);
        if (k.payer) return `Each day: pays ${nm(this, k.payer)} a share of their food, out of fear`;
        if (k.taker) return `Each day: takes food from ${nm(this, k.taker)}, who is afraid of them`;
        return '';
      } catch (e) { warn('line', e); return ''; }
    },

    darkSummary() { // wired-exempt: read by measurement, never by play
      const d = D(this);
      const acts = { loot: 0, tribute: 0, mouths: 0, mouths_ask: 0, status: 0 };
      const went = new Set(), byWhy = {};
      let known = 0;
      for (const a of d.acts) {
        acts[a.kind] = (acts[a.kind] || 0) + 1;
        if (a.kind !== 'mouths_ask') went.add(a.vid);
        if (a.known) known++;
        for (const w of (a.why || [])) { const k = String(w).split(':')[0]; byWhy[k] = (byWhy[k] || 0) + 1; }
      }
      const light = { standup: 0, merit: 0, fed: 0 };
      for (const l of d.light) light[l.kind] = (light[l.kind] || 0) + 1;
      // pulledDark: who acted on one of these four pulls; w10's wentDark() is who killed a person (both are goal F's)
      return { pulledDark: Array.from(went), acts, light, known, cases: n(d.cases), byWhy, playerSent: n(d.playerActs), holds: Object.keys(d.tribute).length };
    },
  };

  // everyone on the roster and living (a fight's witnesses may be away from Haven)
  function residentsAll(g) {
    const v = g.state.village || {};
    return (v.roster || []).filter(id => id && id !== g.villagerId && !(g.deadMarked && g.deadMarked(id)) && !(((g.getPerson && g.getPerson(id)) || {}).dead));
  }

  Object.assign(Game, methods);

  // ============ WRAPS (chain-safe) ============
  // The dead's kept store: someone may take it before it reaches Haven.
  const _osl = Game.ownStoreOnLeave;
  if (typeof _osl === 'function') Game.ownStoreOnLeave = function (vid, how) {
    try { if (DEAD[how]) this.darkLootDead(vid, how); } catch (e) { warn('osl', e); }
    // the ambushed are dead too: they leave what is left to Haven
    return _osl.call(this, vid, how === 'ambushed' ? 'killed' : how);
  };
  // A death: count the killer's kill; someone present may go through the pack.
  const _rd = Game.registerDeath;
  if (typeof _rd === 'function') Game.registerDeath = function (opts) {
    const c = _rd.apply(this, arguments);
    try {
      if (c && opts && opts.villagerId && opts.killerId && opts.killerId !== opts.villagerId) {
        const d = D(this);
        d.kills[opts.killerId] = n(d.kills[opts.killerId]) + 1;
      }
      if (c && c.villagerId) this.darkLootPack(c);
    } catch (e) { warn('death', e); }
    return c;
  };
  // A searched pack is found when the lead looks at the body.
  const _lc = Game.lootCorpse;
  if (typeof _lc === 'function') Game.lootCorpse = function (id) {
    try {
      const c = (this.corpses ? this.corpses() : []).find(x => x.id === id);
      if (c && c.npcLooted && !c.npcLooted.found) {
        c.npcLooted.found = true;
        if (!c.npcLooted.known) {
          this.darkKnow({ kind: 'loot', vid: null, how: 'pack', by: [this.villagerId] });
          this._darkSay(`Someone has already been through ${c.name || 'their'}'s pack.`);
        }
      }
    } catch (e) { warn('found', e); }
    return _lc.apply(this, arguments);
  };
  // Dawn: the day's pulls, once a day, after the night's other acts (the
  // day turns at endDay; advancePart's dawn covers a day walked part by part).
  const _ed = Game.endDay;
  if (typeof _ed === 'function') Game.endDay = function () {
    const r = _ed.apply(this, arguments);
    try { if (!this.over) this.darkTick(); } catch (e) { warn('endDay', e); }
    return r;
  };
  const _ap = Game.advancePart;
  if (typeof _ap === 'function') Game.advancePart = function () {
    const r = _ap.apply(this, arguments);
    try { if ((this.dayPart || 0) === 0) this.darkTick(); } catch (e) { warn('dawn', e); }
    return r;
  };
  // A villager under a hold works for the one they fear: their kept share goes to them.
  const _osa = Game.ownStoreAdd;
  if (typeof _osa === 'function') Game.ownStoreAdd = function (vid, kcal, kind) {
    try {
      const h = ((((this.state || {}).village || {}).dark || {}).tribute || {})[vid];
      if (h && h.by && h.by !== vid && ((this.state.village.roster || []).indexOf(h.by) >= 0)) {
        h.worked = n(h.worked) + n(kcal);
        return _osa.call(this, h.by, kcal, kind);
      }
    } catch (e) { warn('labour', e); }
    return _osa.apply(this, arguments);
  };
})();
