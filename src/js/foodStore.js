// @ontology
// system: foodStore
// description: Food a villager keeps, and food spent on power. Every villager pursues their own path "to varying degree of selfishness depending on personality" (Steve 2026-12-15): their sharing style and temperament (characterGen.json sharingPot.keep, temperKeep) set how much of the day's surplus they keep. What they keep is real food in their own store at Haven, dried for keeping, eaten when their own day falls short, and spent on their own growth; nothing kept back vanishes. Pot food keeps its kind (a hunter's catch is meat, a fisher's fish, a forager's greens), so tastes and cook credit come up. FEED IT (agent decision on parked Q29, 2026-12-16): at Haven, stored food deepens one held ability or skill a step (tracks.json feed); the Haven's pantry feeds only from its surplus above the plenty line, a keeper's own store feeds only its owner. "Places that find a great food solution gain quite a bit of power" (Steve 2026-12-15), and "does this let you skip dinner?" stays no: a hungry haven or a hungry eater cannot feed.
// provides:
//   - selfishness(personOrVid) -> 0..1 share of a surplus this person keeps (data: sharingPot.keep + temperKeep)
//   - catchKind(person, vid, v) -> {kind, name, foodKind}: what this villager's day brings in
//   - ownStore(vid), ownStoreKcal(vid), ownStoreAdd(vid, kcal, kind) -> kcal not kept, ownStoreDraw(vid, want) -> kcal eaten, ownStoreRot(vid)
//   - keepSplit(person, trustFactor, kcal) -> {haven, own}; keepHaul(vid, kcal, kind) -> kcal kept of a haul carried home
//   - feedPrice(who, target), feedOptions(who), feedGate(who), feedIt(who, targetId), feedHeadroomKcal()
//   - hardSeasonAhead() -> {inDays, food, from} | null; pantryPreservedKcal()
//   - winterPutByOpen() -> bool: a hard season is near and less than leanReserveDays is put by
//   - villageFeedTick() -> feedings made tonight by residents (after the meal)
//   - deedForHaven(who) -> 0..1 of a deed's work that served Haven (the pulling-weight ledger)
//   - havenHungerLevel() -> 0 fed, 1 low, 2 nearly bare, 3 the scattering night
//   - hungerShareTick() -> {level, toPantry, toFriends, slipped, givers}: keepers share a hungry Haven by who they are
//   - ownStoreTake(vid, want) -> [{item, units}]; pantryTakeIn(taken) -> kcal; ownStoreOnLeave(vid, how) -> kcal left to Haven
// rules:
//   - kept_not_vanished: a villager's kept share is stored as real dried items; a full store sends the rest to the pantry (code: keepSplit, ownStoreAdd; game.js villagerMealDay, villageLives ambient haul)
//   - personality_data: how much is kept comes only from sharing style and temperament data, never a flat number (code: selfishness)
//   - kinds_kept: pot, surplus and duty food carries its kind and taste axis (code: catchKind; game.js stockSurplus, resolveOneAssignment)
//   - feed_from_stores: feeding draws stored food (pantry or own store), never the eater's body (code: feedIt)
//   - feed_surplus_only: the pantry feeds only above the plenty line, and never under a hunger stretch (code: feedHeadroomKcal, prodThrottleEngaged)
//   - winter_first: while a hard season is here or ahead, the pantry feeds no growth until preserved food covers leanReserveDays (code: feedHeadroomKcal, hardSeasonAhead)
//   - feed_one_a_day: one feeding per person per day, at Haven (code: feedGate)
//   - own_store_owner_only: a keeper's store feeds its owner's meals and growth only, and growth only while Haven is fed (code: ownStoreDraw, villageFeedTick, feedGate)
//   - hungry_haven_share: when the shared stores run low, keepers bring out kept food by selfishness (early and fully, at the bare shelf with a reserve, or only on the scattering night, part, bonded friends first); an unbonded hoarder may leave with it; the dead leave theirs to Haven (code: hungerShareTick, ownStoreOnLeave; game.js villageEats; betrayal.js removeVillager)
//   - haven_work_ledger: on Haven duty a deed is all Haven's; on their own pursuit only the share they give Haven is pulling weight (code: deedForHaven; tracks.js creditDeed)
// consumes:
//   - Game.data.characterGen.sharingPot, Game.data.tracks.feed
//   - pantryDraw(), pantryFreshKcal(), pantryFreshDays(), prodThrottleEngaged(), specialistSkill(), villagerCalling(), villagerNeedTrack(), gainTrackXP(), learnSkill(), stageEvolution(), abilityLevelBonus(), abilityDef(), sharesThePot(), vbrainCommit(), tele(), pairAffinity(), npcNeeds(), famineGraceDays(), removeVillager(), firstRef(), journalNote()
(function () {
  'use strict';
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;
  const warn = (where, e) => { try { console.warn('[foodStore] ' + where, e); } catch (e2) { /* no console */ } };
  const pot = () => (((Game.data || {}).characterGen || {}).sharingPot) || {};
  const feedCfg = () => (((Game.data || {}).tracks || {}).feed) || {};
  const dayOf = (g) => ((g.state || {}).scholar || {}).day || 0;
  const UNIT = 200; // kcal per kept unit before drying, as the pot's units

  // What a day's catch is, by what the villager did and who they are.
  const KINDS = {
    meat: { kind: 'meat', name: 'Fresh meat', foodKind: 'meat', dried: 'Dried meat' },
    fish: { kind: 'fish', name: 'Fresh fish', foodKind: 'meat', dried: 'Smoked fish' },
    greens: { kind: 'greens', name: 'Foraged greens', foodKind: 'plant', dried: 'Dried greens' },
  };

  const methods = {
    // selfishness(person): the share of a surplus this person keeps for
    // themself. Sharing style sets it, temperament nudges it (data).
    selfishness(personOrVid) {
      try {
        const p = typeof personOrVid === 'string' ? (this.getPerson ? this.getPerson(personOrVid) : null) : personOrVid;
        const pers = (p && p.personality) || {};
        const keep = pot().keep || {}, nudge = pot().temperKeep || {};
        const base = typeof keep[pers.sharing] === 'number' ? keep[pers.sharing] : (typeof keep._default === 'number' ? keep._default : 0.25);
        const t = typeof nudge[pers.temperament] === 'number' ? nudge[pers.temperament] : 0;
        return Math.max(0, Math.min(1, base + t));
      } catch (e) { warn('selfishness', e); return 0.25; }
    },

    // catchKind: today's duty first (a hunt brings meat, the creek fish, a
    // forage or the garden greens), then the path they are growing into,
    // then the work they did before. Everyone else gathers greens.
    catchKind(person, vid, v) {
      try {
        const vv = v || (this.state && this.state.village) || {};
        const a = (vv.assignments || {})[vid];
        const task = a && a.task;
        if (task === 'hunt' || task === 'deadfall') return KINDS.meat;
        if (task === 'fish') return KINDS.fish;
        if (task === 'forage' || task === 'garden') return KINDS.greens;
        const occ = String((person && (person.formerOccupation || person.occupation)) || '').toLowerCase();
        if (/fisherman|fishing guide|sailor|fishmonger/.test(occ)) return KINDS.fish;
        let path = null;
        try { const c = this.villagerCalling ? this.villagerCalling(vid) : null; path = c && c.path; } catch (e) { warn('calling', e); }
        if (path === 'hunter') return KINDS.meat;
        if (path === 'forager') return KINDS.greens;
        if (/hunting guide|butcher|rancher|trapper|hunter/.test(occ)) return KINDS.meat;
        return KINDS.greens;
      } catch (e) { warn('catchKind', e); return KINDS.greens; }
    },

    catchKindNamed(k) { return KINDS[k] || KINDS.greens; },

    ownStore(vid) {
      const v = this.state.village || (this.state.village = {});
      v.ownStores = v.ownStores || {};
      return (v.ownStores[vid] = v.ownStores[vid] || []);
    },
    ownStoreKcal(vid) {
      try {
        const st = ((this.state.village || {}).ownStores || {})[vid] || [];
        return st.reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 0), 0);
      } catch (e) { warn('ownStoreKcal', e); return 0; }
    },
    // ownStoreRot: kept food spoils like any other; what turned is thrown out.
    ownStoreRot(vid) {
      try {
        const st = ((this.state.village || {}).ownStores || {})[vid];
        if (!st || !st.length) return 0;
        const day = dayOf(this);
        let lost = 0;
        for (let i = st.length - 1; i >= 0; i--) {
          const it = st[i];
          if (!it || (it.units || 0) <= 0 || (it.spoilDay != null && it.spoilDay <= day)) {
            if (it) lost += (it.kcalEach || 0) * Math.max(0, it.units || 0);
            st.splice(i, 1);
          }
        }
        return lost;
      } catch (e) { warn('ownStoreRot', e); return 0; }
    },
    // ownStoreAdd(vid, kcal, kind): keep kcal of the day's catch. It is dried
    // at home for keeping (a preserver does it better), in whole units; the
    // sub-unit rest waits for the next day's keep. Returns the kcal (before
    // drying) the store could not take: the caller sends it to the pantry.
    ownStoreAdd(vid, kcal, kind) {
      try {
        if (!(kcal > 0) || !vid) return 0;
        const v = this.state.village;
        const S = pot().store || {};
        const cap = S.capKcal || 6000;
        const k = kind || KINDS.greens;
        let skill = 0;
        try { skill = this.specialistSkill ? this.specialistSkill(this.getPerson(vid) || {}, 'preserver') : 0; } catch (e) { warn('preserver skill', e); }
        const mult = skill > 0 ? Math.min(1, 0.95 + 0.02 * skill) : (S.dryMult || 0.8);
        const shelf = skill > 0 ? 30 + 5 * skill : (S.shelfDays || 15);
        v.ownRemainder = v.ownRemainder || {};
        const total = (Number(v.ownRemainder[vid]) || 0) + kcal;
        let units = Math.floor(total / UNIT);
        const room = Math.max(0, cap - this.ownStoreKcal(vid));
        const per = Math.max(1, Math.round(UNIT * mult));
        const fit = Math.floor(room / per);
        let over = 0;
        // a store that cannot take it all sends everything it did not take
        if (units > fit) { units = fit; over = total - units * UNIT; }
        v.ownRemainder[vid] = total - (units * UNIT) - over;
        if (units > 0) {
          const st = this.ownStore(vid);
          const day = dayOf(this);
          const item = { name: k.dried, kcalEach: per, units, foodKind: k.foodKind, foodState: 'preserved',
            spoilDay: day + shelf, safe: true, edible: true, kg: Math.round(per * 0.3) / 1000, keptBy: vid };
          const same = st.find(i => i.name === item.name && i.kcalEach === item.kcalEach && i.spoilDay === item.spoilDay);
          if (same) same.units += units; else st.push(item);
        }
        return over;
      } catch (e) { warn('ownStoreAdd', e); return kcal; }
    },
    // ownStoreDraw(vid, want): the owner eats from their own store, the
    // soonest to turn first. Returns kcal eaten.
    ownStoreDraw(vid, want) {
      try {
        if (!(want > 0)) return 0;
        this.ownStoreRot(vid);
        const st = ((this.state.village || {}).ownStores || {})[vid];
        if (!st || !st.length) return 0;
        st.sort((a, b) => (a.spoilDay || 0) - (b.spoilDay || 0));
        let got = 0;
        for (const it of st) {
          if (got >= want) break;
          const per = it.kcalEach || 0;
          if (per <= 0) continue;
          const n = Math.min(it.units || 0, Math.max(1, Math.floor((want - got) / per)));
          if (n <= 0) continue;
          if (got > 0 && got + n * per > want + per / 2) break;
          it.units -= n; got += n * per;
        }
        for (let i = st.length - 1; i >= 0; i--) if ((st[i].units || 0) <= 0) st.splice(i, 1);
        return got;
      } catch (e) { warn('ownStoreDraw', e); return 0; }
    },
    // keepSplit(person, trustFactor, kcal): a surplus, split by who they are.
    // Haven gets what trust and temperament give; the rest is kept.
    keepSplit(person, trustFactor, kcal) {
      const s = this.selfishness(person);
      const t = trustFactor == null ? 1 : Math.max(0, Math.min(1, trustFactor));
      const haven = kcal * t * (1 - s);
      return { haven, own: Math.max(0, kcal - haven), s };
    },

    // keepHaul(vid, kcal, kind): a haul they carried home, split by who
    // they are: their share into their own store, the rest for Haven.
    // Returns the kcal they kept (a full store's overflow goes to Haven).
    keepHaul(vid, kcal, kind) {
      try {
        if (!(kcal > 0) || !vid) return 0;
        const sp = this.keepSplit(this.getPerson ? this.getPerson(vid) : null, 1, kcal);
        if (!(sp.own > 0)) return 0;
        return Math.max(0, sp.own - this.ownStoreAdd(vid, sp.own, kind));
      } catch (e) { warn('keepHaul', e); return 0; }
    },

    // deedForHaven(who): how much of a deed's work was for Haven. On a
    // Haven duty (a standing order, a duty or chore they took up), all of
    // it. On their own pursuit, the share of its fruit they give Haven.
    deedForHaven(who) {
      try {
        if (!who || who === 'player' || (this.villagerId && who === this.villagerId)) return 1;
        const v = this.state.village || {};
        const a = (v.assignments || {})[who];
        if (a && a.task && a.task !== 'rest') return 1;
        let c = null;
        try { c = this.vbrainCommit ? this.vbrainCommit(who) : null; } catch (e) { warn('commit', e); }
        if (c && c.day === dayOf(this) && /^(DUTY|ASSIGN|HAVEN_CHORE|GUARD|WATER)$/.test(String(c.kind || ''))) return 1;
        return 1 - this.selfishness(who);
      } catch (e) { warn('deedForHaven', e); return 1; }
    },

    // ---------- A HUNGRY HAVEN: KEEPERS SHARE ----------
    // Agent decision 2026-12-16 (coordinator's direction, not Steve's words;
    // Steve 2026-12-15: "To varying degree of selfishness depending on
    // personality."). When Haven's shared stores run out, the people who
    // kept food back decide what to do with it, each as who they are:
    // the least selfish bring it out early and fully, the middle ones once
    // the shelves are about to go bare (keeping a few days back), the most
    // selfish only on the night Haven would scatter, part of it, and to
    // the people they are bonded to first. A hoarder bonded to no one may
    // slip away with it instead (the leaving path, removeVillager 'left').
    // Numbers: characterGen.json sharingPot.hungerShare.
    //
    // havenHungerLevel() -> 0 fed, 1 low, 2 nearly bare, 3 the scattering
    // night (the pantry empty and one more empty night ends Haven).
    havenHungerLevel() {
      try {
        const v = this.state.village || {}, H = pot().hungerShare || {};
        const pk = (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 0), 0);
        const hist = (v.eatHistory || []).filter(x => x > 0).slice(-3);
        const perDay = hist.length ? hist.reduce((a, b) => a + b, 0) / hist.length : Math.max(1, (v.roster || []).length) * 2000;
        let limit = 3;
        try { if (this.famineGraceDays) limit = this.famineGraceDays(); } catch (e) { warn('famine grace', e); }
        if (pk <= 0 && (v.hungryDays || 0) + 1 >= limit) return 3;
        if (pk < (H.emptyDays == null ? 0.5 : H.emptyDays) * perDay) return 2;
        if (pk < (H.lowDays == null ? 2 : H.lowDays) * perDay) return 1;
        return 0;
      } catch (e) { warn('havenHungerLevel', e); return 0; }
    },
    // ownStoreTake(vid, want): take up to want kcal of real items out of a
    // keeper's store, the soonest to turn first. -> [{item, units}]
    ownStoreTake(vid, want) {
      const out = [];
      try {
        this.ownStoreRot(vid);
        const st = ((this.state.village || {}).ownStores || {})[vid];
        if (!st || !(want > 0)) return out;
        st.sort((a, b) => (a.spoilDay || 0) - (b.spoilDay || 0));
        let got = 0;
        for (const it of st) {
          if (got >= want) break;
          const per = it.kcalEach || 0;
          if (per <= 0) continue;
          const n = Math.min(it.units || 0, Math.ceil((want - got) / per));
          if (n <= 0) continue;
          it.units -= n; got += n * per;
          out.push({ item: it, units: n });
        }
        for (let i = st.length - 1; i >= 0; i--) if ((st[i].units || 0) <= 0) st.splice(i, 1);
      } catch (e) { warn('ownStoreTake', e); }
      return out;
    },
    // pantryTakeIn(taken): kept items join Haven's pantry as they are
    // (their kind, their keeping, their spoil day). -> kcal added
    pantryTakeIn(taken) {
      let k = 0;
      try {
        const v = this.state.village; v.pantry = v.pantry || [];
        for (const t of taken || []) {
          const it = t.item;
          const row = { name: it.name, kcalEach: it.kcalEach, units: t.units, spoilDay: it.spoilDay, safe: true, edible: true,
            kg: it.kg, foodState: it.foodState || 'preserved', ...(it.foodKind ? { foodKind: it.foodKind } : {}) };
          const same = this.stacksMatch ? v.pantry.find(p => this.stacksMatch(p, row)) : null;
          if (same) same.units += row.units; else v.pantry.push(row);
          k += (it.kcalEach || 0) * t.units;
        }
      } catch (e) { warn('pantryTakeIn', e); }
      return k;
    },
    // ownStoreOnLeave(vid, how): a keeper leaving Haven. The dead leave
    // their kept food to Haven; anyone who walks away takes it with them.
    ownStoreOnLeave(vid, how) {
      try {
        const v = this.state.village || {};
        if (!v.ownStores || !v.ownStores[vid]) return 0;
        let k = 0;
        if (how === 'killed' || how === 'died' || how === 'starved') {
          k = this.pantryTakeIn(this.ownStoreTake(vid, Infinity));
        }
        delete v.ownStores[vid];
        if (v.ownRemainder) delete v.ownRemainder[vid];
        return k;
      } catch (e) { warn('ownStoreOnLeave', e); return 0; }
    },
    // hungerShareTick(): after the evening meal, before the empty-pantry
    // count. -> {level, toPantry, toFriends, slipped, givers}
    hungerShareTick() {
      const res = { level: 0, toPantry: 0, toFriends: 0, slipped: 0, givers: [] };
      try {
        const v = this.state.village || {}, H = pot().hungerShare || {};
        if (this.over || !v.ownStores) return res;
        const level = res.level = this.havenHungerLevel();
        if (level <= 0) return res;
        const away = v.away || {};
        const name = (id) => { try { return this.firstRef ? this.firstRef(id) : String(this.displayName(id)).split(' ')[0]; } catch (e) { warn('name', e); return 'Someone'; } };
        const keepers = (v.roster || []).filter(id => id && id !== this.villagerId && !away[id] && this.ownStoreKcal(id) > 0)
          .map(id => ({ id, s: this.selfishness(id), p: this.getPerson ? this.getPerson(id) : null }))
          .sort((a, b) => a.s - b.s);
        const bondMin = H.bondMin == null ? 20 : H.bondMin;
        const bondedTo = (id) => (v.roster || []).filter(r => r !== id && r !== this.villagerId && !away[r] &&
          (this.pairAffinity ? this.pairAffinity(id, r) : 0) >= bondMin);
        // a hoarder bonded to no one may slip away with what they kept
        if (level >= 2) {
          const slip = keepers.filter(k => k.s >= (H.slipKeepMin == null ? 0.7 : H.slipKeepMin) &&
            this.ownStoreKcal(k.id) >= ((k.p && k.p.kcalPerDay) || 2000) && !bondedTo(k.id).length);
          if (slip.length && Math.random() < (H.slipChance == null ? 0.25 : H.slipChance)) {
            const k = slip[slip.length - 1];
            const kept = this.ownStoreKcal(k.id), nm = name(k.id);
            this.say(`🎒 ${nm} is gone by morning, and so is everything ${nm} had put by: about ${Math.round(kept / 100) * 100} kcal of dried food that was never Haven's.`);
            try { if (this.journalNote) this.journalNote('village', 'left', `${nm} left a hungry Haven with their own stores.`); } catch (e) { warn('journal', e); }
            try { this.removeVillager(k.id, 'left'); } catch (e) { warn('slip leave', e); }
            res.slipped = 1;
            try { this.tele('food_hoard_left', { who: k.id, kcal: Math.round(kept) }); } catch (e) { warn('tele', e); }
          }
        }
        const early = H.earlyBelowKeep == null ? 0.3 : H.earlyBelowKeep;
        const mid = H.emptyBelowKeep == null ? 0.6 : H.emptyBelowKeep;
        const friendsLine = [];
        for (const k of keepers) {
          if ((v.roster || []).indexOf(k.id) < 0) continue;
          const needLevel = k.s < early ? 1 : k.s < mid ? 2 : 3;
          if (level < needLevel) continue;
          const perDay = (k.p && k.p.kcalPerDay) || 2000;
          const reserve = (H.reserveDaysPerKeep == null ? 4 : H.reserveDaysPerKeep) * k.s * perDay;
          let spare = Math.max(0, this.ownStoreKcal(k.id) - reserve);
          if (needLevel >= 3) spare *= (H.partShareAtLast == null ? 0.5 : H.partShareAtLast);
          if (spare < 100) continue;
          // the selfish feed the people they are bonded to first
          if (k.s >= (H.bondFirstKeep == null ? 0.5 : H.bondFirstKeep)) {
            const fed = [];
            for (const r of bondedTo(k.id)) {
              if (spare < 100) break;
              const n = this.npcNeeds ? this.npcNeeds(r) : null;
              if (!n || (n.hunger || 0) < (H.friendHungerMin == null ? 40 : H.friendHungerMin)) continue;
              const rp = this.getPerson ? this.getPerson(r) : null, need = (rp && rp.kcalPerDay) || 2000;
              const got = this.ownStoreDraw(k.id, Math.min(spare, need * 0.5));
              if (got <= 0) continue;
              n.hunger = Math.max(0, n.hunger - Math.round((got / need) * 70));
              spare -= got; res.toFriends += got; fed.push(name(r));
            }
            if (fed.length) friendsLine.push(`${name(k.id)} feeds ${fed.join(' and ')} from what ${name(k.id)} kept, and no one else`);
          }
          if (spare < 100) continue;
          const added = this.pantryTakeIn(this.ownStoreTake(k.id, spare));
          if (added > 0) { res.toPantry += added; res.givers.push({ id: k.id, kcal: added, s: k.s }); }
        }
        if (res.givers.length) {
          const names = res.givers.map(g => name(g.id));
          const who = names.length === 1 ? names[0] : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
          const when = level >= 3 ? 'With Haven one empty night from breaking,' : level >= 2 ? 'With the shelves going bare,' : 'With the stores running low,';
          this.say(`🍲 ${when} ${who} ${names.length === 1 ? 'brings' : 'bring'} out what they had put by: about ${Math.round(res.toPantry / 100) * 100} kcal for everyone.`);
        }
        if (friendsLine.length) this.say(`🤝 ${friendsLine.join('. ')}.`);
        if (res.toPantry || res.toFriends) { try { this.tele('food_hunger_share', { level, toPantry: Math.round(res.toPantry), toFriends: Math.round(res.toFriends), givers: res.givers.length }); } catch (e) { warn('tele', e); } }
      } catch (e) { warn('hungerShareTick', e); }
      return res;
    },

    // ---------- FEED IT ----------
    // The pantry's feedable surplus: fresh food above the plenty line
    // (tracks.json feed.plentyDays fresh days at what Haven eats a day, and only
    // once prodThrottleEngaged reports plenty).
    // WINTER FIRST: while a hard season is here or coming, the stores feed
    // no growth until what is put by (preserved) covers leanReserveDays.
    feedHeadroomKcal() {
      try {
        if (!this.prodThrottleEngaged || !this.prodThrottleEngaged()) return 0;
        const F = feedCfg();
        const fk = this.pantryFreshKcal(), fd = this.pantryFreshDays();
        if (!(fd > 0)) return 0;
        const perDay = fk / fd;
        const line = (F.plentyDays || 4) * perDay;
        if (this.hardSeasonAhead()) {
          const kept = this.pantryPreservedKcal();
          if (kept < (F.leanReserveDays || 20) * perDay) return 0;
        }
        return Math.max(0, Math.floor(fk - line));
      } catch (e) { warn('feedHeadroomKcal', e); return 0; }
    },
    // pantryPreservedKcal(): food put by for keeping (smoked, dried,
    // rendered, pemmican), not yet spoiled.
    pantryPreservedKcal() {
      let t = 0;
      try {
        for (const it of ((this.state.village || {}).pantry || [])) {
          if (!it) continue;
          if (!(it.foodState === 'preserved' || it.foodState === 'rendered' || (it.foodKind || '') === 'pemmican')) continue;
          if (this.isSpoiled && this.isSpoiled(it)) continue;
          t += (it.kcalEach || 0) * (it.units || 1);
        }
      } catch (e) { warn('pantryPreservedKcal', e); }
      return t;
    },
    // hardSeasonAhead(): the land is about to give clearly less (or already
    // does): a lean season, or the season's food falling by seasonDrop
    // within seasonLookDays. Public knowledge: anyone who has lived a year
    // here knows winter comes. -> {inDays, food, from} | null
    // WINTER PUT-BY (agent decision 2026-12-16, for the coordinator's famine
    // fix; Steve: "Food should be one of the biggest limiters to success and
    // survival of a haven."): a hard season is here or coming and what is put
    // by (preserved) covers less than leanReserveDays of what Haven eats. While
    // it is open nobody eases off food work (prodThrottleEngaged) and every
    // rack is used (the cook's racks-full guard stands down).
    winterPutByOpen() {
      try {
        if (!this.hardSeasonAhead()) return false;
        const v = this.state.village || {};
        const eaten = (v.eatHistory || []).filter(x => x > 0).slice(-3);
        const perDay = eaten.length ? eaten.reduce((a, b) => a + b, 0) / eaten.length : ((v.roster || []).length || 12) * 2000;
        return this.pantryPreservedKcal() < (feedCfg().leanReserveDays || 20) * perDay;
      } catch (e) { warn('winterPutByOpen', e); return false; }
    },

    hardSeasonAhead() {
      try {
        if (!this.seasonFoodFactor) return null;
        const F = feedCfg(), d = dayOf(this);
        const now = this.seasonFoodFactor(d);
        if (this.isLeanSeason && this.isLeanSeason(d)) return { inDays: 0, food: now, from: now };
        const look = F.seasonLookDays || 14, drop = F.seasonDrop || 0.2;
        for (let i = 1; i <= look; i++) {
          const f = this.seasonFoodFactor(d + i);
          if (f <= now * (1 - drop) || (this.isLeanSeason && this.isLeanSeason(d + i))) return { inDays: i, food: f, from: now };
        }
        return null;
      } catch (e) { warn('hardSeasonAhead', e); return null; }
    },
    // feedPrice(who, target): the food one step costs. target {kind:
    // 'ability'|'skill'|'track', level}.
    feedPrice(who, target) {
      const F = feedCfg();
      if (!target) return Infinity;
      if (target.kind === 'track') return F.trackStepKcal || 1500;
      const steps = F.abilityStepKcal || {};
      return steps[String(target.level || 1)] || Infinity;
    },
    // feedOptions(who): what this person could deepen tonight. The bearer:
    // held System abilities and human skills under level 3. A villager: the
    // track their build needs (their human growth: skills and System sheets
    // come from its levels; villagers hold abilities without levels).
    feedOptions(who) {
      const out = [];
      try {
        const player = !who || who === 'player' || (this.villagerId && who === this.villagerId);
        if (player) {
          const s = this.state.scholar || {};
          for (const ab of (s.abilities || [])) {
            if (!ab || !ab.id || ab.latent || (ab.level || 1) >= 3 || s.pendingEvolution === ab.id) continue;
            const t = { kind: 'ability', id: ab.id, name: ab.name || ab.id, level: ab.level || 1 };
            t.kcal = this.feedPrice('player', t); out.push(t);
          }
          for (const e of (this.skillLaneEntries ? this.skillLaneEntries() : [])) {
            if ((e.level || 1) >= 3) continue;
            const t = { kind: 'skill', id: e.id, skillId: e.skillId, name: e.name || e.id, level: e.level || 1 };
            t.kcal = this.feedPrice('player', t); out.push(t);
          }
        } else {
          let track = null;
          try { track = this.villagerNeedTrack ? this.villagerNeedTrack(who) : null; } catch (e) { warn('need track', e); }
          const T = this.trackData ? this.trackData() : {};
          if (!track || (T.tracks || []).indexOf(track) < 0) {
            const x = this.npcXp ? this.npcXp(who) : {};
            track = (T.tracks || ['field']).filter(k => k !== 'strange').sort((a, b) => (x[b] || 0) - (x[a] || 0))[0] || 'field';
          }
          const t = { kind: 'track', id: track, name: track, level: 0 };
          t.kcal = this.feedPrice(who, t); out.push(t);
        }
      } catch (e) { warn('feedOptions', e); }
      return out;
    },
    // feedGate(who): may this person be fed tonight, and from what?
    // -> {ok, from: 'pantry'|'own', reason, room}
    feedGate(who) {
      try {
        if (this.over) return { ok: false, reason: 'the run is over' };
        const v = this.state.village;
        if (!v) return { ok: false, reason: 'no Haven' };
        const player = !who || who === 'player' || (this.villagerId && who === this.villagerId);
        const id = player ? 'player' : who;
        const day = dayOf(this);
        v.fedDay = v.fedDay || {};
        if (v.fedDay[id] === day) return { ok: false, reason: 'already fed today' };
        if (player) {
          if (!this.playerAtHaven || !this.playerAtHaven()) return { ok: false, reason: 'only at Haven' };
          if ((this.state.scholar.kcal || 0) < 500) return { ok: false, reason: 'eat first' };
          const room = this.feedHeadroomKcal();
          if (room <= 0) return { ok: false, reason: 'the stores are not plentiful', room: 0 };
          return { ok: true, from: 'pantry', room };
        }
        const p = this.getPerson ? this.getPerson(who) : null;
        if (!p || p.dead) return { ok: false, reason: 'not here' };
        if (v.away && v.away[who]) return { ok: false, reason: 'away' };
        const n = this.npcNeeds ? (this.npcNeeds(who) || {}) : {};
        if ((n.hunger || 0) >= 60) return { ok: false, reason: 'hungry' };
        // A keeper's own plenty line: ownKeepDays of their own meals stay in
        // the store, and with a hard season ahead they hold all of it.
        const F = feedCfg();
        const ownLine = (F.ownKeepDays == null ? 2 : F.ownKeepDays) * (p.kcalPerDay || 2000);
        // While Haven goes hungry, kept food is for sharing or eating, not
        // for growth (hungerShareTick decides what is shared).
        // A keeper grows from their own store only in a Haven of plenty (its
        // pantry above the plenty line): places with a great food solution
        // gain power, not hoards (agent decision 2026-12-16; food-solution-power).
        const own = (this.hardSeasonAhead() || this.havenHungerLevel() > 0 || !(this.feedHeadroomKcal() > 0)) ? 0 : Math.max(0, Math.floor(this.ownStoreKcal(who) - ownLine));
        const trust = ((v.trust || {})[who]) || 0;
        const sharer = this.sharesThePot ? this.sharesThePot(p, trust) : false;
        if (!sharer) return own > 0 ? { ok: true, from: 'own', room: own } : { ok: false, reason: 'keeps nothing to spare', room: 0 };
        const room = this.feedHeadroomKcal();
        if (own > 0 && own >= room) return { ok: true, from: 'own', room: own };
        if (room <= 0) return { ok: false, reason: 'the stores are not plentiful', room: 0 };
        return { ok: true, from: 'pantry', room };
      } catch (e) { warn('feedGate', e); return { ok: false, reason: 'error' }; }
    },
    // feedIt(who, targetId): spend stored food to deepen one held ability
    // or skill a step. -> {ok, kcal, target, from, reason}
    feedIt(who, targetId) {
      try {
        const gate = this.feedGate(who);
        if (!gate.ok) return { ok: false, reason: gate.reason };
        const opts = this.feedOptions(who);
        const t = targetId ? opts.find(o => o.id === targetId) : opts[0];
        if (!t) return { ok: false, reason: 'nothing to deepen' };
        if (!(t.kcal > 0) || t.kcal > gate.room) return { ok: false, reason: gate.from === 'own' ? 'not enough kept' : 'not enough to spare', kcal: t.kcal };
        const v = this.state.village;
        const player = !who || who === 'player' || (this.villagerId && who === this.villagerId);
        // the food, from the stores: never the eater's own body
        let paid = 0;
        if (gate.from === 'own') paid = this.ownStoreDraw(who, t.kcal);
        else { const d = this.pantryDraw(v, t.kcal, {}); paid = d.taken; }
        if (paid < t.kcal * 0.9) return { ok: false, reason: 'not enough to spare', kcal: paid };
        v.fedDay[player ? 'player' : who] = dayOf(this);
        let done = false;
        if (t.kind === 'ability') {
          const s = this.state.scholar;
          const ab = (s.abilities || []).find(a => a && a.id === t.id);
          if (ab && (ab.level || 1) < 3) {
            ab.level = (ab.level || 1) + 1; ab.xp = 0; done = true;
            if (ab.level >= 3 && !ab.evolution && this.stageEvolution) this.stageEvolution(ab);
            else this.say(`🍲 You feed it. ${ab.name || ab.id} deepens. ${this.abilityLevelBonus ? this.abilityLevelBonus(ab.id, ab.level) : ''}`.trim());
          }
        } else if (t.kind === 'skill') {
          done = !!(this.learnSkill && this.learnSkill(t.skillId, (t.level || 1) + 1, 'fed'));
          if (done) { try { this.recomputeActiveSynergies && this.recomputeActiveSynergies(); } catch (e) { warn('synergies', e); } }
        } else if (t.kind === 'track') {
          const n = feedCfg().trackStepXp || 6;
          this.gainTrackXP(who, t.id, n, 'fed');
          done = true;
        }
        try { this.tele('food_fed', { who: player ? 'player' : who, target: t.id, kind: t.kind, kcal: Math.round(paid), from: gate.from }); } catch (e) { warn('tele', e); }
        return { ok: done, kcal: Math.round(paid), target: t, from: gate.from };
      } catch (e) { warn('feedIt', e); return { ok: false, reason: 'error' }; }
    },
    // villageFeedTick(): after the evening meal, residents at Haven feed
    // their own growth. Keepers spend their own store; sharers spend the
    // pantry's surplus above the plenty line, those who have grown least
    // first. One feeding per person per day.
    villageFeedTick() {
      let n = 0;
      try {
        const v = this.state.village;
        if (!v || this.over || v.scattered) return 0;
        const ids = (v.roster || []).filter(id => id !== this.villagerId && !((this.getPerson(id) || {}).dead));
        for (const id of ids) this.ownStoreRot(id);
        // The season turning is said at the fire once, ahead of it: what is
        // put by now is what Haven eats after (Q34, the cliff stays).
        const hs = this.hardSeasonAhead();
        if (hs && hs.inDays > 0 && !(v.hardSeasonSaid >= dayOf(this) - 30)) {
          v.hardSeasonSaid = dayOf(this);
          const line = `🍂 The ones who know this country watch the light change. In about ${hs.inDays} days the land will give much less. What is smoked and dried by then is what Haven eats after.`;
          if (this.sayHavenNews) this.sayHavenNews(line, 'season'); else this.say(line);
        }
        const T = this.trackData ? this.trackData() : { tracks: [] };
        const grown = id => { const x = this.npcXp ? this.npcXp(id) : {}; return (T.tracks || []).reduce((t, k) => t + (x[k] || 0), 0); };
        ids.sort((a, b) => (grown(a) - grown(b)) || (a < b ? -1 : 1));
        // Haven's pantry feeds at most pantryPerNight residents a night (the
        // least grown first); keepers' own stores feed their owners.
        let fromPantry = 0;
        const perNight = Math.max(0, Number(feedCfg().pantryPerNight == null ? 1 : feedCfg().pantryPerNight));
        for (const id of ids) {
          const g = this.feedGate(id);
          if (!g.ok) continue;
          if (g.from === 'pantry' && fromPantry >= perNight) continue;
          const opt = this.feedOptions(id)[0];
          if (!opt || opt.kcal > g.room) continue;
          const r = this.feedIt(id, opt.id);
          if (r && r.ok) { n++; if (r.from === 'pantry') fromPantry++; }
        }
        if (n > 0 && this.scholarAtHaven && this.scholarAtHaven()) {
          const lines = feedCfg().lines || [];
          if (lines.length) this.say('🍲 ' + lines[dayOf(this) % lines.length]);
        }
      } catch (e) { warn('villageFeedTick', e); }
      return n;
    },
  };
  Object.assign(Game, methods);
})();
