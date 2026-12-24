// @ontology
// system: loot-claims
// description: Who gets the loot (ledger C9; Steve 2026-12-15: "Yes some loot items should refill, others are first come first serve is my instinct but might need to be simulated"). Three classes of found loot already in the world: the rooms of a ruin or building (searchRoom), the found caches and wrecks (landmarks: cache, wreck) and a den's hoard (landmarks: lair, once its guardian is gone). Each class is either first come, first served (paid once, and the people of other havens and Haven's own people out working can take it before you) or refilling (it comes back some days after it was taken). Which class is which is set by the panel scripts/loot-panel.js and written to early-variety.json "loot"; the rates are marked fallbacks there.
// provides:
//   - lootRules() -> {classes: {rooms, caches, hoard}} the rules in force (early-variety.json loot)
//   - lootClassOf(kind) -> 'rooms' | 'caches' | 'hoard' | null for a landmark kind ('lair' is the hoard)
//   - lootDaily() -> the day's claims: first-come loot taken by others, refilling loot come back (called from progDaily)
//   - lootTakenHere() -> {by, day, cls} when someone else took the loot on the bearer's tile and it is not yet told
//   - lootLedger() -> state.lootClaims {taken: [...], refilled: [...], got: [...]} for sims and tests
// rules:
//   - first_come_is_real: loot another haven or Haven's own people took is gone for you; its food goes to them (the other haven's pantryKcal; one of ours carries it home as a haul, their keeper's share into their own store and the rest to Haven's pantry, never both), never into thin air (code: lootDaily, _lootGiveTaker)
//   - learned_at_the_spot: you learn it was taken when you get there (the room, the cache), in the place's own words, with whose tracks if you could know them (code: searchRoom and landmarkArrive wrappers)
//   - refill_is_the_same_loot: a refilled spot pays its own authored reward again (landmarks _lmGive, searchRoom's finds), never a new table (code: lootDaily)
//   - numbers_from_simulation: the mode per class comes from scripts/loot-panel.js; take and refill rates are fallbacks marked in the data until a calibration replaces them (code: early-variety.json loot)
// consumes:
//   - Game.data.earlyVariety.loot, state.pois (landmarks), state.searchedRooms (searchRoom), state.otherVillages, state.village
//   - searchRoom (wrapped), landmarkArrive (wrapped), progDaily (wrapped), stockPantry, keepHaul, catchKindNamed, displayName, getPerson
(function () {
  const S = globalThis.Scattering || {};
  const Game = S.Game;
  if (!Game) return;

  const DEFAULT = {
    rooms: { mode: 'first', takeRate: 0.05, refillDays: 21 },
    caches: { mode: 'first', takeRate: 0.05, refillDays: 21 },
    hoard: { mode: 'first', takeRate: 0.03, refillDays: 28 },
  };
  const day = () => ((Game.state && Game.state.scholar) || {}).day || 1;
  const dist = (a, b) => Math.abs((a.x || 0) - (b.x || 0)) + Math.abs((a.y || 0) - (b.y || 0));

  const methods = {
    lootRules() {
      const d = ((this.data && this.data.earlyVariety) || {}).loot || {};
      const classes = {};
      for (const k of Object.keys(DEFAULT)) classes[k] = Object.assign({}, DEFAULT[k], (d.classes || {})[k] || {});
      return { classes };
    },
    lootClassOf(kind) {
      if (kind === 'cache' || kind === 'wreck') return 'caches';
      if (kind === 'lair') return 'hoard';
      if (kind === 'rooms') return 'rooms';
      return null;
    },
    lootLedger() {
      const st = this.state;
      st.lootClaims = st.lootClaims || { taken: [], refilled: [], got: [], roomDay: {}, roomTaken: {} };
      const L = st.lootClaims;
      L.taken = L.taken || []; L.refilled = L.refilled || []; L.got = L.got || []; L.roomDay = L.roomDay || {}; L.roomTaken = L.roomTaken || {};
      return L;
    },
    // Who could reach a spot first: the nearest other haven (by its people
    // out on the ground) or Haven's own people out working. The search
    // falls with the walk from their fire.
    // SEARCHED, NOT ROLLED (w5 2026-12-17; Steve: "ver few things in this
    // should be 'dice3 driven"): each day a haven's people range over the
    // ground, their search of a spot adds up (the old chance a day, by the
    // walk) and the spot is theirs when it reaches 1. Haven's own count only
    // on days someone is out, and the one who takes it is the one whose
    // errand is nearest it (from Haven when the errand has no place).
    _lootTaker(spot, rate) {
      const cands = [];
      for (const ov of (this.state.otherVillages || [])) {
        if (!ov || ov.x == null || ov.destroyed || ov.dead) continue;
        cands.push({ kind: 'haven', v: ov, d: dist(ov, spot), key: 'haven:' + ov.id });
      }
      const hv = this.state.village;
      if (hv) {
        const home = { x: hv.px ?? 4, y: hv.py ?? 4 };
        let best = null;
        for (const id of Object.keys(hv.away || {}).sort()) {
          if (id === this.villagerId) continue;
          const a = hv.away[id] || {};
          const at = (a.nx != null && a.ny != null) ? { x: a.nx, y: a.ny } : home;
          const d = dist(at, spot);
          if (!best || d < best.d) best = { kind: 'ours', who: id, d, key: 'ours' };
        }
        if (best) cands.push(best);
      }
      const sk = spot.id || ((spot.x || 0) + ',' + (spot.y || 0));
      for (const c of cands) {
        const p = rate * Math.max(0.1, 1 - c.d / 8);
        if (this.tallyCause('lootTake', sk + '|' + c.key, p)) {
          const T = (this.state.causeTally || {}).lootTake || {};
          for (const k of Object.keys(T)) if (k.indexOf(sk + '|') === 0) delete T[k];
          return c;
        }
      }
      return null;
    },
    _lootGiveTaker(c, kcal) {
      if (!c || !(kcal > 0)) return;
      if (c.kind === 'haven') c.v.pantryKcal = Math.max(0, (c.v.pantryKcal || 0) + kcal);
      else if (c.kind === 'ours' && this.stockPantry) {
        // One store per keeper (foodStore.js): what one of ours finds is a
        // haul they carry home, split by who they are; their share goes into
        // their own store, the rest to Haven's pantry, never both.
        let kept = 0;
        try { kept = this.keepHaul ? this.keepHaul(c.who, kcal, this.catchKindNamed ? this.catchKindNamed('greens') : null) : 0; } catch (e) { console.warn('[loot] keep', e && e.message); kept = 0; }
        const toPantry = kcal - kept;
        if (toPantry > 0) {
          try { this.stockPantry(toPantry, 'Found by ' + (this.displayName ? this.displayName(c.who) : 'one of ours'), {}); } catch (e) { console.warn('[loot] stock', e && e.message); }
        }
      }
    },
    _lootByName(c) {
      if (!c) return null;
      if (c.kind === 'haven') return { village: c.v.id, name: c.v.name || 'another haven' };
      return { vid: c.who, name: this.displayName ? this.displayName(c.who) : 'one of ours' };
    },
    // The food in a find: loose food, and the tins and jerky among its items.
    // Whoever gets there first carries home all of it, not only the loose part.
    lootFoodKcal(rw) {
      let kcal = (rw && rw.food) || 0;
      for (const id of ((rw && rw.items) || [])) {
        const e = this.marketDeliveryEntry ? this.marketDeliveryEntry(id) : null;
        if (e && e.edible) kcal += (e.kcalEach || 0) * (e.units || 1);
      }
      return kcal;
    },
    lootDaily() {
      const R = this.lootRules().classes, L = this.lootLedger(), d = day();
      // Landmarks: the caches and wrecks, the hoard.
      for (const p of (this.state.pois || [])) {
        const cls = this.lootClassOf(p.kind);
        if (!cls) continue;
        const r = R[cls];
        if (p.done) {
          if (r.mode === 'refill' && p.doneDay != null && d - p.doneDay >= r.refillDays) {
            p.done = false; p.refills = (p.refills || 0) + 1; delete p.takenBy; delete p.takenTold;
            if (p.kind === 'lair') { p.roused = true; }
            L.refilled.push({ cls, id: p.id, day: d });
          }
          continue;
        }
        if (r.mode !== 'first') continue;
        // A hoard is only there for the taking once its guardian is gone.
        if (p.kind === 'lair') {
          const alive = (this.worldMonsters ? this.worldMonsters() : []).some(m => m.lairOf === p.id);
          if (!p.roused || alive) continue;
        }
        const c = this._lootTaker(p, r.takeRate);
        if (!c) continue;
        const k = (this._lmKind && this._lmKind(p.kind)) || {};
        const rw = p.kind === 'lair' ? (k.hoard || {}) : (k.reward || {});
        this._lootGiveTaker(c, this.lootFoodKcal(rw));
        p.done = true; p.doneDay = d; p.takenBy = this._lootByName(c);
        L.taken.push({ cls, id: p.id, day: d, by: p.takenBy.village || 'haven:' + p.takenBy.vid });
      }
      // Rooms: a building's rooms, by tile.
      const rr = R.rooms;
      if (rr.mode === 'refill') {
        const sr = this.state.searchedRooms || {};
        for (const key of Object.keys(sr)) {
          const at = L.roomDay[key];
          if (at == null) { L.roomDay[key] = d; continue; }
          if (d - at >= rr.refillDays) { delete sr[key]; delete L.roomDay[key]; L.refilled.push({ cls: 'rooms', id: key, day: d }); }
        }
        for (const key of Object.keys(L.roomTaken)) if (d - L.roomTaken[key].day >= rr.refillDays) delete L.roomTaken[key];
      } else if (rr.mode === 'first' && this.map && this.map.tiles) {
        for (let y = 0; y < this.map.tiles.length; y++) for (let x = 0; x < this.map.tiles[y].length; x++) {
          const t = this.map.tiles[y][x];
          if (!t || !/ruin|building/.test(t.type)) continue;
          const key = x + ',' + y;
          if (L.roomTaken[key]) continue;
          const c = this._lootTaker({ x, y }, rr.takeRate);
          if (!c) continue;
          // What a picked room would have given: the room search's own
          // finds, about one can of beans in two rooms.
          this._lootGiveTaker(c, 300);
          L.roomTaken[key] = Object.assign({ day: d }, this._lootByName(c));
          L.taken.push({ cls: 'rooms', id: key, day: d, by: L.roomTaken[key].village || 'haven:' + L.roomTaken[key].vid });
        }
      }
    },
    lootTakenHere() {
      if (!this.map) return null;
      const x = this.map.px, y = this.map.py;
      const p = (this.state.pois || []).find(q => q.x === x && q.y === y && q.takenBy && !q.takenTold);
      if (p) return { cls: this.lootClassOf(p.kind), by: p.takenBy, day: p.doneDay, poi: p };
      const rt = this.lootLedger().roomTaken[x + ',' + y];
      if (rt && !rt.told) return { cls: 'rooms', by: rt, day: rt.day };
      return null;
    },
    // Whose tracks: the haven's name only if you have heard of it, a
    // villager's only as Haven knows them.
    _lootTracks(by) {
      if (!by) return '';
      if (by.village) {
        const ov = (this.state.otherVillages || []).find(v => v.id === by.village);
        const known = ov && (!this.knowsVillage || this.knowsVillage(ov));
        return known ? ` The tracks lead off toward ${ov.name}.` : ' The tracks lead off toward somebody else\'s fire.';
      }
      return ` ${by.name || 'One of Haven\'s own'} came by here before you.`;
    },
  };
  Object.assign(Game, methods);

  // The day's claims ride the evening's world tick.
  try {
    const _progDaily = Game.progDaily;
    Game.progDaily = function () {
      const r = _progDaily ? _progDaily.apply(this, arguments) : undefined;
      try { this.lootDaily(); } catch (e) { console.warn('[loot] daily', e && e.message); }
      return r;
    };
  } catch (e) { console.warn('[loot] wrap progDaily', e && e.message); }

  // A room someone else went through first: nothing left, and you learn it there.
  try {
    const _search = Game.searchRoom;
    if (_search) Game.searchRoom = function (cx, cy) {
      const L = this.lootLedger(), key = this.map.px + ',' + this.map.py;
      const rt = L.roomTaken[key];
      const rkey = `${this.map.px},${this.map.py},${cx},${cy}`;
      if (rt && !((this.state.searchedRooms || {})[rkey])) {
        this.state.searchedRooms = this.state.searchedRooms || {};
        this.state.searchedRooms[rkey] = true;
        L.roomDay[rkey] = day();
        this.say(`Someone has been through these rooms before you: drawers out, cupboards bare.${rt.told ? '' : this._lootTracks(rt)}`);
        rt.told = true;
        return null;
      }
      const inv0 = (this.state.scholar.inventory || []).length;
      const r = _search.apply(this, arguments);
      if ((this.state.scholar.inventory || []).length > inv0) L.got.push({ cls: 'rooms', id: rkey, day: day() });
      if (L.roomDay[rkey] == null && (this.state.searchedRooms || {})[rkey]) L.roomDay[rkey] = day();
      return r;
    };
  } catch (e) { console.warn('[loot] wrap searchRoom', e && e.message); }

  // Arriving at a cache, a wreck or a den someone emptied: said once, there.
  try {
    const _arrive = Game.landmarkArrive;
    if (_arrive) Game.landmarkArrive = function (x, y) {
      const r = _arrive.apply(this, arguments);
      try {
        const th = (this.map && this.map.px === x && this.map.py === y) ? this.lootTakenHere() : null;
        const p = th && th.poi;
        if (p && p.discoveredDay) {
          p.takenTold = true;
          const what = p.kind === 'lair' ? 'The den is picked clean: the hoard is gone.' : p.kind === 'wreck' ? 'The wreck has been stripped: anything worth carrying is gone.' : 'The cache is dug out and empty.';
          this.say(what + ' Someone got here first.' + this._lootTracks(p.takenBy));
        }
      } catch (e) { console.warn('[loot] arrive', e && e.message); }
      return r;
    };
  } catch (e) { console.warn('[loot] wrap landmarkArrive', e && e.message); }

  // What the bearer took, for the panel: the landmark searches and claims.
  try {
    const _act = Game.landmarkAct;
    if (_act) Game.landmarkAct = function (id, choiceId) {
      const r = _act.apply(this, arguments);
      try {
        if (r && r.ok && (choiceId === 'search' || choiceId === 'claim')) {
          const p = (this.state.pois || []).find(q => q.id === id);
          this.lootLedger().got.push({ cls: p ? this.lootClassOf(p.kind) : '?', id, day: day() });
        }
      } catch (e) { console.warn('[loot] got', e && e.message); }
      return r;
    };
  } catch (e) { console.warn('[loot] wrap landmarkAct', e && e.message); }
})();
