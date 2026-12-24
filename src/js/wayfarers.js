// @ontology
// system: wayfarers
// description: Random people on the road and a varied early calendar (Steve 2026-11-15: "keep the early game from feeling boring and repetitive. Random people and random locations should help this."). Real people from the background-survivor pool turn up at Haven from day 2 on a seeded schedule: hungry strangers, refugee pairs, a wounded hunter, a pack trader, a smooth talker, a news runner. Each is a decision (take in, share, tend, trade, let stay, turn away) with a consequence. Joins walk in through membership's own arrival path, so a wayfarer who stays is an ordinary villager. Events with a dayWindow in events.json land on a seeded day inside it.
// provides:
//   - varietyRand(key)
//   - eventDayFor(def)
//   - wayfarerState()
//   - wayfarerDaily()
//   - spawnWayfarer(archId, opts)
//   - wayfarerChoices(wfId)
//   - wayfarerChoose(wfId, choiceId)
//   - wayfarerHtml()
//   - wayfarerPerson(salt)
//   - wayfarerJoin(people)
// rules:
//   - seeded_by_world: every wayfarer, offer and calendar roll is a pure function of the run's world seed and a key (code: wayfarers.js — varietyRand); Math.random is never drawn, so one shareable seed is one road and one calendar
//   - real_people: wayfarers are named background survivors not on any roster, application, arrival or death list (code: wayfarers.js — wayfarerPerson)
//   - village_parity: a wayfarer taken in enters mshipState().arrivals and walks in through arrivalTick, the same path as an accepted application (code: wayfarers.js — wayfarerJoin)
//   - cap_respected: take-in needs roof for everyone in the group: growthStatus().room minus pending arrivals (code: wayfarers.js — _wfRoom)
//   - decisions_not_chores: each wayfarer offers two to three choices with costs printed on the button; ignoring them is a choice too (they move on) (code: wayfarers.js — wayfarerChoices, wayfarerDaily)
//   - if_you_dont_know_it_doesnt_show: a smooth talker's tell shows only to a bearer who can read lies (lie_detector or social.lie_detect) (code: wayfarers.js — _wfTell)
//   - calendar_windows: an events.json event with dayWindow [lo, hi] lands on a seeded day inside it; one with chance < 1 may not come this run (code: wayfarers.js — eventDayFor; game.js scheduleSystemEvents)
// consumes:
//   - state.village.roster, state.village.mship
//   - state.scholar.day, state.scholar.inventory
//   - growthStatus(), mshipState(), arrivalTick(), foodSupports()
//   - _evTakePantryKcal(), _evTakePlayerFoodKcal(), _evTrustAll(), stockPantry()
//   - marketDeliveryEntry(), raidPillage(), tickAction()
//   - progDaily() (wrapped: daily road tick)
//   - evStranger() (wrapped: the day's stranger is a real wayfarer)
(function () {
  const S = globalThis.Scattering || {};
  const Game = S.Game;
  if (!Game) return;

  // FNV-1a over the key, mixed with the world seed, then one mulberry32
  // draw. Deterministic per (seed, key): no stream to save, no draw order.
  function hashKey(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return h >>> 0;
  }
  function mulberryOnce(a) {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const pickIn = (r, lo, hi) => lo + Math.floor(r * (hi - lo + 1));
  const fill = (tpl, o) => String(tpl || '').replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));

  const methods = {
    varietyRand(key) {
      let seed = 1;
      try { seed = ((this.map && this.map.worldSeed) || (this.state && this.state.runSeed) || 1) >>> 0; } catch (e) { console.warn('[variety] seed', e && e.message); }
      return mulberryOnce((hashKey(String(key)) ^ seed) >>> 0);
    },

    // eventDayFor(def): the day this run's copy of an event lands, or null
    // when its chance says it does not come this run.
    eventDayFor(def) {
      if (!def) return null;
      if (!Array.isArray(def.dayWindow) || def.dayWindow.length !== 2) return def.scheduledDay;
      if (typeof def.chance === 'number' && def.chance < 1 && this.varietyRand('evchance:' + def.id) >= def.chance) return null;
      let d = pickIn(this.varietyRand('evday:' + def.id), def.dayWindow[0], def.dayWindow[1]);
      const today = ((this.state && this.state.scholar) || {}).day || 0;
      if (d <= today) d = today + 1;
      return d;
    },

    wayfarerState() {
      const st = this.state;
      st.wayfarers = st.wayfarers || { next: null, active: [], met: [], seq: 0, last: null };
      st.wayfarers.active = st.wayfarers.active || [];
      st.wayfarers.met = st.wayfarers.met || [];
      return st.wayfarers;
    },
    _wfData() { return ((this.data && this.data.earlyVariety) || {}).wayfarers || null; },
    _wfDay() { return ((this.state && this.state.scholar) || {}).day || 1; },

    // wayfarerPerson(salt): a named survivor nobody has claimed.
    wayfarerPerson(salt) {
      const v = this.state.village || {};
      const used = {};
      for (const id of (v.roster || [])) used[id] = 1;
      try {
        const m = this.mshipState();
        for (const a of (m.applications || [])) used[a.id] = used[a.charId] = 1;
        for (const a of (m.arrivals || [])) used[a.id] = used[a.charId] = 1;
      } catch (e) { console.warn('[variety] mship', e && e.message); }
      const ws = this.wayfarerState();
      for (const w of ws.active) for (const p of (w.people || [])) used[p.id] = 1;
      for (const w of ws.met) for (const id of (w.ids || [])) used[id] = 1;
      for (const p of (this.state.pois || [])) if (p.person) used[p.person.id] = 1;
      for (const x of (this.data.villagers || [])) if (x && x.dead) used[x.id] = 1;
      const pool = (this.data.background_survivors || []).filter(c => c && c.id && !used[c.id] && !c.dead &&
        !(this.deadMarked && this.deadMarked(c.id)));
      if (!pool.length) return null;
      const c = pool[Math.floor(this.varietyRand('wfperson:' + salt) * pool.length)];
      return { id: c.id, name: c.name, occ: c.formerOccupation || 'drifter', origin: c.origin || null };
    },

    _wfPickArchetype(day, seq) {
      const D = this._wfData();
      if (!D) return null;
      const last = this.wayfarerState().last;
      const pool = (D.archetypes || []).filter(a => (a.minDay || 0) <= day && a.id !== last);
      const total = pool.reduce((t, a) => t + (a.weight || 1), 0);
      if (!total) return null;
      let r = this.varietyRand('wfarch:' + seq) * total;
      for (const a of pool) { r -= (a.weight || 1); if (r < 0) return a; }
      return pool[pool.length - 1];
    },

    // wayfarerDaily: the road. Departures first, then maybe someone new.
    wayfarerDaily() {
      const D = this._wfData();
      if (!D || this.over) return;
      const ws = this.wayfarerState();
      const day = this._wfDay();
      for (const wf of ws.active.slice()) if ((wf.leavesDay || 0) <= day) this._wfLeave(wf);
      if (this.state.scholar.exiled) return;
      if (ws.next == null) {
        const f = D.firstDay || [2, 4];
        ws.next = pickIn(this.varietyRand('wffirst'), f[0], f[1]);
      }
      if (day < ws.next) return;
      if (ws.active.length) { ws.next = day + 1; return; }
      const arch = this._wfPickArchetype(day, ws.seq);
      if (arch) this.spawnWayfarer(arch.id);
      const late = day >= (D.lateAfterDay || 40);
      const g = (late ? D.lateGapDays : D.gapDays) || [3, 5];
      ws.next = day + pickIn(this.varietyRand('wfgap:' + ws.seq), g[0], g[1]);
    },

    spawnWayfarer(archId, opts) {
      opts = opts || {};
      const D = this._wfData();
      if (!D) return null;
      const arch = (D.archetypes || []).find(a => a.id === archId);
      if (!arch) return null;
      const ws = this.wayfarerState();
      const day = this._wfDay();
      const seq = ws.seq = (ws.seq || 0) + 1;
      const n = Math.max(1, arch.joinable || 1);
      const people = [];
      for (let i = 0; i < n; i++) {
        const p = this.wayfarerPerson(seq + ':' + i);
        if (p) people.push(p);
      }
      if (!people.length) return null; // nobody left on the road
      let village = 'downriver';
      try {
        const ovs = (this.state.otherVillages || []).filter(o => o && o.name);
        if (ovs.length) village = ovs[Math.floor(this.varietyRand('wfvillage:' + seq) * ovs.length)].name;
      } catch (e) { console.warn('[variety] village', e && e.message); }
      const wf = {
        id: 'wf_' + day + '_' + seq, arch: arch.id, label: arch.label, day,
        leavesDay: day + (arch.stay || 1), people, village, choice: null,
      };
      if (arch.offers && arch.offers.length) wf.offer = arch.offers[Math.floor(this.varietyRand('wfoffer:' + seq) * arch.offers.length)];
      if (arch.stealChance != null) {
        wf.thief = this.varietyRand('wfthief:' + seq) < arch.stealChance;
        if (wf.thief && arch.steal) wf.stealKcal = pickIn(this.varietyRand('wfsteal:' + seq), arch.steal[0], arch.steal[1]);
      }
      ws.active.push(wf);
      ws.last = arch.id;
      const lines = arch.arrive || [];
      const tpl = lines[Math.floor(this.varietyRand('wfline:' + seq) * lines.length)] || '{name} arrives.';
      if (!opts.quiet) this.say('🚶 ' + fill(tpl, { name: people[0].name, name2: (people[1] || {}).name || 'a friend', occ: people[0].occ, village }));
      try { if (this.journalNote) this.journalNote('village', wf.id, `${people.map(p => p.name).join(' and ')} came up the road (${arch.label}).`); } catch (e) { console.warn('[variety] journal', e && e.message); }
      return wf;
    },

    _wfArch(wf) { const D = this._wfData() || {}; return (D.archetypes || []).find(a => a.id === wf.arch) || {}; },
    _wfRoom() {
      try {
        const g = this.growthStatus();
        const m = this.mshipState();
        return (g.room || 0) - ((m.arrivals || []).length);
      } catch (e) { console.warn('[variety] room', e && e.message); return 0; }
    },
    _wfFoodAvail() {
      const sum = items => (items || []).reduce((t, i) => t + ((i && i.kcalEach > 0 && i.units > 0 && !i.bonded) ? i.kcalEach * i.units : 0), 0);
      return Math.round(sum((this.state.village || {}).pantry) + sum(this.state.scholar.inventory));
    },
    _wfPay(kcal) {
      const a = this._evTakePantryKcal ? this._evTakePantryKcal(kcal) : 0;
      const b = a < kcal && this._evTakePlayerFoodKcal ? this._evTakePlayerFoodKcal(kcal - a) : 0;
      return a + b;
    },
    _wfWood() {
      const v = this.state.village || {};
      let w = v.wood || 0;
      try { w += ((this.stashState().materials || {}).wood || 0); } catch (e) { console.warn('[variety] wood', e && e.message); }
      return w;
    },
    _wfTakeWood(n) {
      const v = this.state.village || {};
      const a = Math.min(n, v.wood || 0);
      v.wood = (v.wood || 0) - a;
      let rest = n - a;
      if (rest > 0) { try { const m = this.stashState().materials; const b = Math.min(rest, m.wood || 0); m.wood -= b; rest -= b; } catch (e) { console.warn('[variety] take wood', e && e.message); } }
      return n - rest;
    },
    // _wfTell: who can see the lie. Only a bearer who reads lies.
    _wfTell(wf) {
      if (!wf.thief) return '';
      let reads = false;
      try { reads = (this.hasAbility && this.hasAbility('lie_detector')) || (this.modTarget && this.modTarget('social.lie_detect', 0) > 0); } catch (e) { console.warn('[variety] tell', e && e.message); }
      if (!reads) return '';
      const arch = this._wfArch(wf);
      return fill(arch.tell || '', { teller: 'You', name: wf.people[0].name }).replace('You watches', 'You watch').replace('" You says', '" you think');
    },

    wayfarerChoices(wfId) {
      const ws = this.wayfarerState();
      const wf = ws.active.find(w => w.id === wfId);
      if (!wf || wf.choice) return [];
      const arch = this._wfArch(wf);
      const out = [];
      const room = this._wfRoom();
      const n = wf.people.length;
      // The Haven panel's own food line (membership foodSupports), printed
      // on the button: another mouth is a cost, and the player sees it.
      let fed = true;
      try { fed = !this.foodSupports || !!this.foodSupports(n).ok; } catch (e) { console.warn('[variety] foodSupports', e && e.message); }
      // PEOPLE ARE FINITE (Steve 2026-11-17): a wayfarer belongs to another
      // village and stays only by leaving it (membership takeMigrant, on
      // arrival). Only a world with no one left in it makes them pass on.
      let spare = 0;
      const onRoad = this._wfFromRoad ? this._wfFromRoad(wf) : false;
      try {
        if (onRoad) spare = (this._roads ? this._roads().nomads : 0) | 0;
        else for (const src of (this.migrantSources ? this.migrantSources() : [])) spare += src.people;
      } catch (e) { console.warn('[variety] migrantSources', e && e.message); }
      const roofOk = room >= n, peopleOk = spare >= n;
      const takein = () => out.push({ id: 'takein', label: (n > 1 ? `Take them both in` : 'Take them in') + (fed ? ' (the pantry can carry them)' : ' (the pantry cannot carry more mouths)'),
        fed, ok: roofOk && peopleOk, why: !roofOk ? (n > 1 ? `No roof for ${n} — Haven has room for ${Math.max(0, room)}. Build a shelter first.` : 'No roof to spare. Build a shelter first.')
          : (!peopleOk ? 'There is no one left where they came from. They are only passing through.' : '') });
      if (arch.id === 'hungry_stranger' || arch.id === 'refugee_pair') {
        out.push({ id: 'meal', label: `Share a meal (~${arch.meal} kcal)`, ok: true });
        takein();
        out.push({ id: 'away', label: 'Turn them away', ok: true });
      } else if (arch.id === 'wounded_hunter') {
        out.push({ id: 'tend', label: `Tend the wound (~${arch.tendKcal} kcal, a day-part)`, ok: true });
        takein();
        out.push({ id: 'away', label: 'Turn them away', ok: true });
      } else if (arch.id === 'pack_trader' && wf.offer) {
        const o = wf.offer;
        const can = o.giveWood ? this._wfWood() >= o.giveWood : this._wfFoodAvail() >= (o.give || 0);
        out.push({ id: 'trade', label: o.giveWood ? `Trade ${o.giveWood} wood for ${o.line}` : `Trade ${o.give} kcal of food for ${o.line}`,
          ok: can, why: can ? '' : (o.giveWood ? 'Not enough wood in the pile.' : 'The stores can\'t meet the price.') });
        out.push({ id: 'away', label: 'Send them on', ok: true });
      } else if (arch.id === 'smooth_talker') {
        out.push({ id: 'stay', label: 'Let them sleep by the fire', ok: true });
        out.push({ id: 'feed', label: `Feed them and send them on (~${arch.sendOffKcal} kcal)`, ok: true });
        out.push({ id: 'away', label: 'Turn them away', ok: true });
      } else if (arch.id === 'news_runner') {
        out.push({ id: 'meal', label: `Feed them for the news (~${arch.meal} kcal)`, ok: true });
        out.push({ id: 'away', label: 'Send them on', ok: true });
      } else {
        out.push({ id: 'away', label: 'Send them on', ok: true });
      }
      return out;
    },

    // _wfFromRoad(wf): NOMADS (Steve 2026-11-18) — wayfarers of the road
    // archetypes (migration.json roads.wayfarerArchetypes) live on the road,
    // not in any village.
    _wfFromRoad(wf) {
      const rd = ((this.data || {}).migration || {}).roads || {};
      return !!(wf && (rd.wayfarerArchetypes || []).indexOf(wf.arch) >= 0);
    },
    // wayfarerJoin(people, wf): the canonical arrival path (membership.js).
    wayfarerJoin(people, wf) {
      const m = this.mshipState();
      const day = this._wfDay();
      const road = this._wfFromRoad(wf);
      for (const p of people) {
        m.arrivals.push({ id: p.id, charId: p.id, name: p.name, formerOccupation: p.occ, day, arriveDay: day, status: 'accepted', via: 'wayfarer', road });
      }
      try { m.intakesThisWeek = (this._weekIntakes ? this._weekIntakes() : (m.intakesThisWeek || 0)) + people.length; } catch (e) { console.warn('[variety] intake', e && e.message); }
      this.arrivalTick();
      return people.filter(p => (this.state.village.roster || []).indexOf(p.id) >= 0).length;
    },

    wayfarerChoose(wfId, choiceId) {
      const ws = this.wayfarerState();
      const wf = ws.active.find(w => w.id === wfId);
      if (!wf) { this.say('They\'re gone — back on the road.'); return null; }
      if (wf.choice) { this.say('You already gave your answer.'); return null; }
      const c = this.wayfarerChoices(wfId).find(x => x.id === choiceId);
      if (!c) return null;
      if (!c.ok) { this.say(c.why || 'Not possible.'); return { ok: false, why: c.why }; }
      const arch = this._wfArch(wf);
      const who = wf.people.map(p => p.name).join(' and ');
      const first = wf.people[0].name.split(' ')[0];
      let res = { ok: true, choice: choiceId };
      if (choiceId === 'meal') {
        const paid = this._wfPay(arch.meal || 200);
        const full = paid >= (arch.meal || 200);
        this._evTrustAll(full ? 2 : 1);
        this.say(full ? `You feed ${who}. They eat slowly, like people who aren't sure it's real. (Village trust +2.)`
          : `You find ${paid} kcal — not much, but honest. ${who} thank you for it. (Village trust +1.)`);
        const k = arch.mealNews || 0;
        if (k && this.landmarkReveal) {
          const got = this.landmarkReveal(full ? k : 1, first, null);
          if (!got) this.say(`${first} has no news you don't already have — but they tell you about the road, and it helps to hear it.`);
        }
        wf.choice = 'meal'; wf.leavesDay = this._wfDay() + 1;
        res.paid = paid;
      } else if (choiceId === 'tend') {
        const paid = this._wfPay(arch.tendKcal || 200);
        try { this.tickAction(128); } catch (e) { console.warn('[variety] tend tick', e && e.message); }
        this._evTrustAll(2);
        this.say(`You clean and bind ${first}'s leg and feed them while the fever breaks. (A day-part; ${paid} kcal. Village trust +2.)`);
        if (this.landmarkReveal) this.landmarkReveal(1, first, arch.tendNews || null);
        wf.tended = true; wf.leavesDay = this._wfDay() + 1;
        res.paid = paid;
        // Tended, they may still be taken in before they go.
        return res;
      } else if (choiceId === 'takein') {
        const joined = this.wayfarerJoin(wf.people, wf);
        res.joined = joined;
        ws.met.push({ arch: wf.arch, day: wf.day, ids: wf.people.map(p => p.id), joined });
        ws.active = ws.active.filter(w => w !== wf);
        return res;
      } else if (choiceId === 'trade') {
        const o = wf.offer || {};
        // Goods from the frame pack, into yours: paid in logs or in food.
        const hand = () => {
          const entry = this.marketDeliveryEntry ? this.marketDeliveryEntry(o.item) : null;
          if (!entry) return;
          delete entry.marketBought; entry.fromWayfarer = true; entry.units = o.units || 1;
          (this.state.scholar.inventory = this.state.scholar.inventory || []).push(entry);
        };
        if (o.giveWood && o.item) {
          this._wfTakeWood(o.giveWood);
          hand();
          this.say(`🤝 ${o.giveWood} logs for ${o.line}. ${first} lashes the wood onto the frame, and it is yours to carry.`);
          res.item = o.item;
        } else if (o.giveWood) {
          this._wfTakeWood(o.giveWood);
          this.stockPantry(o.food || 400, 'Dried meat (trader)', { pieceKcal: 300 });
          try { const day = this._wfDay(); for (const it of this.state.village.pantry) if (it.name === 'Dried meat (trader)') { it.spoilDay = Math.max(it.spoilDay || 0, day + 30); it.foodState = 'preserved'; it.foodKind = 'meat'; } } catch (e) { console.warn('[variety] dried meat', e && e.message); }
          this.say(`${first} loads ${o.giveWood} logs onto the frame and leaves a sack of dried meat in the stores (${o.food} kcal, keeps a month).`);
        } else {
          const paid = this._wfPay(o.give || 0);
          hand();
          this.say(`🤝 ${paid} kcal of food for ${o.line}. ${first} shoulders the pack and is gone before you've finished looking at it.`);
          res.item = o.item;
        }
        wf.choice = 'trade';
      } else if (choiceId === 'stay') {
        wf.choice = 'stay'; wf.leavesDay = this._wfDay() + 1;
        this.say(`${first} beds down by the fire with a sigh of thanks and a joke for whoever's on watch.`);
        return res; // the night decides the rest (_wfLeave)
      } else if (choiceId === 'feed') {
        const paid = this._wfPay(arch.sendOffKcal || 150);
        this._evTrustAll(1);
        this.say(`You hand ${first} a parcel of food (${paid} kcal) and walk them to the path. Polite, warm, and gone. (Village trust +1.)`);
        wf.choice = 'feed';
      } else if (choiceId === 'away') {
        const t = arch.turnAwayTrust || 0;
        if (t) this._evTrustAll(t);
        this.say(`You turn ${who} away.${t ? ` People watched you do it. (Village trust ${t}.)` : ' The road takes them.'}`);
        wf.choice = 'away';
      }
      ws.met.push({ arch: wf.arch, day: wf.day, ids: wf.people.map(p => p.id), choice: wf.choice });
      if (wf.choice !== 'meal') ws.active = ws.active.filter(w => w !== wf);
      return res;
    },

    // _wfLeave: whoever's leaving goes now; a fireside guest's night resolves.
    _wfLeave(wf) {
      const ws = this.wayfarerState();
      ws.active = ws.active.filter(w => w !== wf);
      const arch = this._wfArch(wf);
      const first = wf.people[0].name.split(' ')[0];
      if (wf.choice === 'stay') {
        if (wf.thief) {
          let taken = 0;
          try { taken = this.raidPillage ? this.raidPillage(this.state.village, wf.stealKcal || 500) : 0; } catch (e) { console.warn('[variety] steal', e && e.message); }
          this.say(`🌙 Morning. ${first}'s bedroll is empty — and so is a corner of the stores. ${taken} kcal of food walked off in the night.`);
          wf.outcome = 'stole'; wf.stolen = taken;
        } else {
          this.stockPantry(arch.honestGift || 200, 'Gift from a guest', { pieceKcal: 300 });
          this._evTrustAll(1);
          this.say(`${first} is up before dawn and gone at first light, as promised — and leaves a gift of food by the fire (${arch.honestGift || 200} kcal). (Village trust +1.)`);
          wf.outcome = 'honest';
        }
        ws.met.push({ arch: wf.arch, day: wf.day, ids: wf.people.map(p => p.id), choice: 'stay', outcome: wf.outcome });
      } else if (wf.choice === 'meal' || wf.tended) {
        this.say(`${first} moves on down the road with a full belly${wf.tended ? ' and a clean bandage' : ''}. People remember a fire like yours.`);
        if (!ws.met.some(m => m.ids && m.ids[0] === wf.people[0].id)) ws.met.push({ arch: wf.arch, day: wf.day, ids: wf.people.map(p => p.id), choice: wf.choice || 'tend' });
      } else {
        this.say(`${first} waits a while at the edge of the firelight, then moves on.`);
        ws.met.push({ arch: wf.arch, day: wf.day, ids: wf.people.map(p => p.id), choice: 'ignored' });
      }
    },

    wayfarerHtml() {
      const ws = this.state && this.state.wayfarers;
      if (!ws || !(ws.active || []).length) return '';
      const esc = x => String(x == null ? '' : x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      return ws.active.map(wf => {
        const who = wf.people.map(p => `${esc(p.name)} <span style="opacity:.8">(${esc(p.occ)})</span>`).join(' and ');
        const tell = this._wfTell(wf);
        const btns = this.wayfarerChoices(wf.id).map(c =>
          `<button class="btn sm${c.ok ? '' : ' ghost'}" data-wayfarer="${esc(wf.id)}" data-wfc="${esc(c.id)}"${c.why ? ` title="${esc(c.why)}"` : ''}>${esc(c.label)}</button>`).join(' ');
        const status = wf.choice === 'stay' ? ' — sleeping by the fire' : wf.choice === 'meal' ? ' — fed, leaving in the morning' : '';
        return `<p class="small" style="margin-top:8px"><b>🚶 ${esc(this.capFirst ? this.capFirst(wf.label) : wf.label)}:</b> ${who}${status}${tell ? `<br><i>${esc(tell)}</i>` : ''}${btns ? '<br>' + btns : ''}</p>`;
      }).join('');
    },
  };

  Object.assign(Game, methods);

  // Daily road tick, beside the Haven-growth tick (progDaily runs from endDay).
  try {
    const _progDaily = Game.progDaily;
    Game.progDaily = function () {
      const r = _progDaily ? _progDaily.apply(this, arguments) : undefined;
      try { this.wayfarerDaily(); } catch (e) { console.warn('[variety] wayfarerDaily', e && e.message); }
      return r;
    };
  } catch (e) { console.warn('[variety] wrap progDaily', e && e.message); }

  // The day's stranger (events.json "stranger") is a real person now: the
  // narration stays, and a hungry stranger with a name waits for an answer.
  try {
    const _evStranger = Game.evStranger;
    if (typeof _evStranger === 'function') {
      Game.evStranger = function (ev) {
        const r = _evStranger.apply(this, arguments);
        try {
          const wf = this.spawnWayfarer('hungry_stranger', { quiet: true });
          if (wf) this.say(`(${wf.people[0].name}, ${wf.people[0].occ} before all this. They're waiting at the fire for your answer.)`);
        } catch (e) { console.warn('[variety] stranger', e && e.message); }
        return r;
      };
    }
  } catch (e) { console.warn('[variety] wrap evStranger', e && e.message); }
})();
