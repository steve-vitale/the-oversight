// @ontology
// system: field-stores
// description: Snares, stashes and theft out in the wild (ledger C8; Steve 2026-12-15: "Idk about snare setting. Seems like snares should be wilderness only and they should be marked in the map. Anyone's snares, including other havens. Stealing is an event that can occur. Stashes should still exist, again."). Agent decision (OPEN-QUESTIONS, C8): setting stays, in the wilderness only; every haven keeps snare lines on the ground near its fire, and every snare you have seen is marked on the map, yours and theirs; a catch can be stolen out of a snare, both ways, as an event. Stashes are the classic personal caches (storage.js buryCache/digUpCache), made and dug up from the place screen. The engine rules stay the game's own: the player's snares are checkTraps (40% a day while the ground holds the animal, trap shyness), the other havens' lines roll the same odds on the same wildlife.
// provides:
//   - isWildTile(x, y) -> true for open country (not Haven, a village, a ruin, a building, a street or a plaza)
//   - fieldStoreActions() -> the place screen's choices here: check or take up your own standing trap (what it did, how worn it is; no roll), set a snare (each trap you hold), make and set one from what you carry (craft, a recipe you know), bury a stash, dig up your stash, empty another haven's snare
//   - fieldStoreBuryOptions() -> what you could bury here [{id, label, sub}]
//   - fieldStoreDo(id) -> runs the choice through the game's own call (setTrap, buryCache, digUpCache) or the snare theft; {ok, line}
//   - havenSnareDaily() -> the other havens' snare lines: set, sprung, emptied by their own people (called with checkTraps at the day's end)
//   - snaresOnMap() -> [{x, y, mine, owner, ownerName, holding}] every snare you have seen, and your stashes [{x, y, stash: true}]
//   - snareLedger() -> state.snareLog {mine, theirs, stolenFromUs, stolenByUs, seen} for sims and tests
//   - ownStoreToPack(vid) -> kcal: a villager who becomes the bearer carries what they had put by (their own store, foodStore.js) in the pack; called from mantleBecome (wrapped)
// rules:
//   - wilderness_only: setTrap refuses on Haven, a village's ground, a ruin, a building, a street or a plaza, in the game's voice (code: setTrap wrapper)
//   - same_odds_for_everyone: another haven's snare catches with the player's base odds (hunt.trap_catch base 0.4), only what the tile's wildlife holds, and each catch takes the animal off the tile and teaches it shyness (code: havenSnareDaily)
//   - theft_is_an_event: a catch stolen from your snare is said, where and whose tracks, and the food goes to the thief's pantry; one you take from theirs may be seen, and then their trust and the shared ground's tension move (commons.js state, the same fields that stage raids) (code: checkTraps wrapper, fieldStoreDo 'rob')
//   - if_you_dont_know_it_doesnt_show: another haven's snare is marked only once you have stood on its ground since it was set; yours always (code: snaresOnMap, travelTo wrapper)
//   - one_store_per_keeper: the bearer's food is the pack and the stashes; a villager's own store (foodStore.js) is for villagers, so a successor's comes into the pack whole (kind, keeping, spoil day) and the Haven store closes; nothing kept is counted twice or lost (code: ownStoreToPack, mantleBecome wrapper)
//   - numbers_from_simulation: the theft and seen rates are fallbacks marked here until a calibration replaces them; the catch odds are the engine's own (code: RATES)
// consumes:
//   - mantleBecome (wrapped), ownStoreTake, stacksMatch, stockPantry, setTrap, craft, checkTraps, _trapCatchLine, tileAt (wrapped during checkTraps), travelTo (wrapped), foodCarcass, buryCache, digUpCache, playerCaches, hasItem, materialCount, stashState
//   - state.otherVillages (x, y, name, pantryKcal, trust, commons), map.tiles[].traps/.wildlife/.trapShy
(function () {
  const S = globalThis.Scattering || {};
  const Game = S.Game;
  if (!Game) return;

  // Fallbacks (marked, not calibrated): a neighbour finds a sprung snare of
  // yours near their fire about a quarter of the time; you are seen at
  // theirs about a third of the time. Two lines per haven.
  const RATES = { theftNear: 0.25, theftReach: 6, seen: 0.35, lines: 2, lineReach: 2, trustLost: 4, tensionGained: 8 };
  // The data's own copy (early-variety.json "snares") overrides these, so a
  // panel can vary them without touching code.
  const R = () => Object.assign({}, RATES, ((Game.data || {}).earlyVariety || {}).snares || {});
  const NOT_WILD = /^(haven|village|ruin|building|street|plaza)$/;
  const day = () => ((Game.state && Game.state.scholar) || {}).day || 1;
  const dist = (a, b) => Math.abs((a.x || 0) - (b.x || 0)) + Math.abs((a.y || 0) - (b.y || 0));

  const methods = {
    snareLedger() {
      const st = this.state;
      st.snareLog = st.snareLog || { mine: 0, theirs: 0, stolenFromUs: 0, stolenByUs: 0, seen: 0, set: 0, refused: 0 };
      return st.snareLog;
    },
    _villages() { return (this.state.otherVillages || []).filter(ov => ov && ov.x != null && !ov.destroyed && !ov.dead); },
    isWildTile(x, y) {
      const t = this.tileAt ? this.tileAt(x, y) : null;
      if (!t || NOT_WILD.test(t.type)) return false;
      const hv = this.state.village || {};
      if (x === (hv.px ?? 4) && y === (hv.py ?? 4)) return false;
      if (this._villages().some(ov => ov.x === x && ov.y === y)) return false;
      return true;
    },
    _trapRecipes() { return (this.data.recipes || []).filter(r => r.catches && r.catches.length); },

    // ---- the place screen's choices ----
    fieldStoreActions() {
      const out = [];
      if (!this.map || this.over || (this.inCombat && this.inCombat())) return out;
      const x = this.map.px, y = this.map.py, s = this.state.scholar;
      const wild = this.isWildTile(x, y);
      const t = this.tileAt(x, y);
      const isWater = /creek|wetland|pond/.test(t.type);
      if (wild) {
        const held = new Set((s.tools || []).filter(tl => this._trapRecipes().some(r => r.id === tl.recipeId)).map(tl => tl.recipeId));
        if (this.hasItem && this.hasItem('snare_wire')) held.add('snare');
        for (const rid of held) {
          const r = this._trapRecipes().find(q => q.id === rid);
          if (!r) continue;
          const water = rid === 'minnow_trap' || rid === 'fish_weir';
          if (water && !isWater) continue;
          out.push({ id: 'set:' + rid, label: 'Set ' + (this.indefArt ? this.indefArt(r.name) + ' ' : 'a ') + r.name, sub: rid === 'pit_trap' ? (t => t.charAt(0).toUpperCase() + t.slice(1))(this.timeWords(96)) : 'Check it tomorrow' });
        }
        // Make one here from what you carry (the game's own craft, the
        // recipe you know), then set it: the field has no workbench screen.
        for (const r of this._trapRecipes()) {
          if (held.has(r.id)) continue;
          const water = r.id === 'minnow_trap' || r.id === 'fish_weir';
          if (water && !isWater) continue;
          const lvl = (((this.state.codex || {}).recipes || {})[r.id] || {}).level || 0;
          if (lvl < 1) continue;
          const mats = Object.entries(r.materials || {});
          if (!mats.every(([m, n]) => m === 'bait' ? (s.inventory || []).some(i => (i.kcalEach || 0) > 0 && (i.units || 0) > 0) : (this.materialCount ? this.materialCount(m) : 0) >= n)) continue;
          out.push({ id: 'make:' + r.id, label: 'Make and set ' + (this.indefArt ? this.indefArt(r.name) + ' ' : 'a ') + r.name, sub: mats.map(([m, n]) => n + ' ' + m.replace(/_/g, ' ')).join(', ') + (lvl < 2 ? '. From memory: it may come apart' : '') });
        }
      }
      // Your own trap, standing here: look at it, or take it up (blind study
      // 1, 2026-12-23: "It told me to check the snare tomorrow. It's tomorrow,
      // I'm standing in the meadow, and there's nothing about a snare").
      (t.traps || []).forEach((tr, i) => {
        if (tr.owner) return;
        const r = this._trapRecipes().find(q => q.id === tr.recipeId);
        const nm = String((r && r.name) || 'trap').toLowerCase(), ago = day() - (tr.placed || tr.setDay || day());
        out.push({ id: 'check:' + i, label: 'Check your ' + nm, now: ago > 0 && tr.checkedDay !== day(), sub: ago <= 0 ? 'Set today' : ago === 1 ? 'Set yesterday' : 'Set ' + ago + ' days ago' });
        // A pit stays where it was dug.
        if (tr.recipeId !== 'pit_trap') out.push({ id: 'lift:' + i, label: 'Take up your ' + nm, sub: 'To set somewhere else' });
      });
      // Another haven's snare with something in it, here.
      (t.traps || []).forEach((tr, i) => {
        if (!tr.owner || !tr.held) return;
        const ov = this._villages().find(v => v.id === tr.owner);
        const an = (this.data.animals || []).find(a => a.id === tr.held.id);
        out.push({ id: 'rob:' + i, label: 'Take the ' + ((an && an.name) || 'catch').toLowerCase() + ' from their snare', sub: (ov && (!this.knowsVillage || this.knowsVillage(ov)) ? ov.name + "'s line" : "Someone else's line") + '. They may see', risky: true });
      });
      for (const c of (this.playerCaches ? this.playerCaches() : [])) {
        const cn = c.node || {};
        if (cn.x === x && cn.y === y) out.push({ id: 'dig:' + c.id, label: 'Dig up your stash', sub: String(c.label || '').slice(0, 48) });
      }
      if (t.type !== 'haven' && this.fieldStoreBuryOptions().length) out.push({ id: 'bury', label: 'Bury a stash here', sub: 'Only you and your journal will know' });
      return out;
    },
    fieldStoreBuryOptions() {
      const s = this.state.scholar, out = [];
      (s.inventory || []).forEach((it, i) => {
        if (!it || !((it.kcalEach || 0) > 0) || !((it.units || 0) > 0) || it.bonded || it.keepsake) return;
        if (this.isSpoiled && this.isSpoiled(it)) return;
        out.push({ id: 'bury:food:' + i + ':' + Math.floor(it.units), label: `${Math.floor(it.units) || 1}× ${it.name}`, sub: `${Math.round((it.kcalEach || 0) * (it.units || 1))} kcal`, kcal: (it.kcalEach || 0) * (it.units || 1) });
      });
      // The stash's own material list (storage.js stashState: every MAT_DEFS id).
      let mats = [];
      try { mats = Object.keys((this.stashState && this.stashState().materials) || {}); } catch (e) { console.warn('[stashes] materials', e && e.message); }
      for (const k of mats) {
        const n = this.materialCount ? this.materialCount(k) : 0;
        const it = (s.inventory || []).find(i => i.material === k || i.id === k);
        if (n > 0) out.push({ id: 'bury:material:' + k + ':' + n, label: `${n}× ${(it && it.name) || k}`, sub: 'Materials keep' });
      }
      return out;
    },
    fieldStoreDo(id) {
      const parts = String(id || '').split(':');
      const L = this.snareLedger();
      if (parts[0] === 'set') {
        const r = this.setTrap(parts[1]);
        if (r) L.set++;
        return { ok: !!r };
      }
      if (parts[0] === 'make') {
        const had = (this.state.scholar.tools || []).filter(t => t.recipeId === parts[1]).length;
        this.craft(parts[1]);
        if ((this.state.scholar.tools || []).filter(t => t.recipeId === parts[1]).length <= had) return { ok: false };
        const r = this.setTrap(parts[1]);
        if (r) { L.set++; L.made = (L.made || 0) + 1; }
        return { ok: !!r };
      }
      if (parts[0] === 'dig') return { ok: !!this.digUpCache(parts.slice(1).join(':')) };
      if (parts[0] === 'bury' && parts.length >= 4) {
        const kind = parts[1], key = kind === 'food' ? +parts[2] : parts[2];
        return { ok: !!this.buryCache(kind, key, +parts[3]) };
      }
      if (parts[0] === 'rob') return this._robSnare(+parts[1]);
      if (parts[0] === 'check') return this._checkSnare(+parts[1]);
      if (parts[0] === 'lift') return this._liftSnare(+parts[1]);
      return { ok: false };
    },
    // What standing over your own trap tells you: what it did last night, what
    // the ground has shown you, how much is left in it. What it caught came in
    // at first light (checkTraps); nothing is drawn here.
    _checkSnare(i) {
      const t = this.playerTile(), tr = (t.traps || [])[i];
      if (!tr || tr.owner) { this.say('There is nothing of yours set here.'); return { ok: false }; }
      const r = this._trapRecipes().find(q => q.id === tr.recipeId);
      const nm = String((r && r.name) || 'trap').toLowerCase(), wire = /snare/.test(tr.recipeId);
      let line;
      if (tr.tookDay === day()) line = `Your ${nm} took its catch in the night and you set it again. There is fur on the ${wire ? 'loop' : 'edge of it'} still.`;
      else if ((tr.placed || tr.setDay) === day()) line = `Your ${nm} stands the way you left it. Give it a night.`;
      else if (((t.trapShy || {})[tr.recipeId] || {}).level >= 2) line = `Your ${nm} is empty, and the tracks go round it. This ground knows it now. Rest the ground, or move the line.`;
      else if (tr.quietTold) line = `Your ${nm} is empty. No droppings, no fresh prints. Nothing it can hold comes this way.`;
      else line = `Your ${nm} is empty. ${wire ? 'The loop hangs clean' : 'It stands ready'}, and there are fresh prints a few paces off.`;
      if (tr.uses != null && tr.uses <= 2) line += ` It is wearing: ${tr.uses === 1 ? 'one more good catch' : 'two more good catches'} in it, about.`;
      tr.checkedDay = day();
      this.say(line);
      try { this.tickAction(4); } catch (e) { console.warn('[snares] tick', e && e.message); }
      return { ok: true, line };
    },
    _liftSnare(i) {
      const t = this.playerTile(), tr = (t.traps || [])[i];
      if (!tr || tr.owner) { this.say('There is nothing of yours set here.'); return { ok: false }; }
      const r = this._trapRecipes().find(q => q.id === tr.recipeId);
      t.traps = t.traps.filter(q => q !== tr);
      const s = this.state.scholar;
      (s.tools = s.tools || []).push({ recipeId: tr.recipeId, uses: tr.uses == null ? ((r && r.uses) || 1) : tr.uses });
      const line = `You take up the ${String((r && r.name) || 'trap').toLowerCase()} and pack it. It will set again somewhere else.`;
      this.say(line);
      try { this.tickAction(8); } catch (e) { console.warn('[snares] tick', e && e.message); }
      return { ok: true, line };
    },
    _robSnare(i) {
      const t = this.playerTile(), tr = (t.traps || [])[i];
      if (!tr || !tr.owner || !tr.held) { this.say('There is nothing in it now.'); return { ok: false }; }
      const ov = this._villages().find(v => v.id === tr.owner);
      const an = (this.data.animals || []).find(a => a.id === tr.held.id);
      if (!an) { tr.held = null; return { ok: false }; }
      const item = this.foodCarcass(an, tr.held.kcal, day(), 'trapped');
      item.stolen = true;
      this.state.scholar.inventory.push(item);
      tr.held = null;
      const L = this.snareLedger();
      L.stolenByUs++;
      const known = ov && (!this.knowsVillage || this.knowsVillage(ov));
      const whose = known ? ov.name + "'s" : "somebody else's";
      if (ov && Math.random() < R().seen) {
        ov.trust = Math.max(0, (ov.trust || 0) - R().trustLost);
        ov.commons = ov.commons || { strainUs: 0, strainThem: 0, tension: 0, deal: null, depleteMult: 1, strainTiles: [], rumorStage: 0 };
        ov.commons.tension = Math.min(100, (ov.commons.tension || 0) + R().tensionGained);
        L.seen++;
        this.say(`You work the ${an.name.toLowerCase()} out of ${whose} snare, and somebody on the ridge sees you do it. They will tell it at their fire tonight. (Trust -${R().trustLost}.)`);
      } else {
        this.say(`You work the ${an.name.toLowerCase()} out of ${whose} snare and reset the wire the way you found it. Nobody saw. You think.`);
      }
      try { this.tickAction(8); } catch (e) { console.warn('[snares] tick', e && e.message); }
      return { ok: true, item };
    },

    // ---- the other havens' lines ----
    havenSnareDaily() {
      const L = this.snareLedger(), d = day();
      const tiles = (this.map && this.map.tiles) || [];
      const snare = this._trapRecipes().find(r => r.id === 'snare');
      if (!snare) return;
      for (const ov of this._villages()) {
        // Their checker walks the line: what is held comes home.
        const mine = [];
        for (let y = 0; y < tiles.length; y++) for (let x = 0; x < tiles[y].length; x++) {
          const t = tiles[y][x];
          for (const tr of (t.traps || [])) if (tr.owner === ov.id) mine.push({ t, tr, x, y });
        }
        for (const m of mine) {
          if (m.tr.held && m.tr.held.day < d) {
            ov.pantryKcal = (ov.pantryKcal || 0) + m.tr.held.kcal;
            m.tr.held = null; L.theirs++;
          }
        }
        // Set new lines until they keep their number.
        let have = mine.length;
        for (let k = 0; k < 6 && have < R().lines; k++) {
          const x = ov.x + Math.floor(Math.random() * (2 * R().lineReach + 1)) - R().lineReach;
          const y = ov.y + Math.floor(Math.random() * (2 * R().lineReach + 1)) - R().lineReach;
          if (y < 0 || y >= tiles.length || x < 0 || x >= tiles[y].length) continue;
          if (!this.isWildTile(x, y)) continue;
          const t = tiles[y][x];
          if ((t.traps || []).some(tr => tr.owner === ov.id)) continue;
          (t.traps = t.traps || []).push({ recipeId: 'snare', owner: ov.id, setDay: d, uses: snare.uses || 10, mx: 4, my: 4 });
          have++;
        }
        // Sprung: the engine's own odds on the tile's own animals.
        for (const m of mine) {
          if (m.tr.held || m.tr.setDay > d) continue;
          const wl = m.t.wildlife || (this.backfillWildlife ? this.backfillWildlife(m.t, m.x, m.y) : {});
          const elig = snare.catches.filter(sid => (wl[sid] || 0) > 0);
          if (!elig.length) continue;
          const shyMap = (m.t.trapShy = m.t.trapShy || {});
          const key = 'snare@' + ov.id;
          let shy = shyMap[key] || { level: 0, day: 0 };
          if (shy.level > 0) { const rel = Math.floor((d - (shy.day || 0)) / 3); if (rel > 0) shy = { level: Math.max(0, shy.level - rel), day: shy.day }; }
          let p = 0.4;
          if (shy.level > 0) p = Math.max(0.05, p * Math.pow(0.65, shy.level));
          if (Math.random() >= p) { shyMap[key] = shy; continue; }
          const sid = elig[Math.floor(Math.random() * elig.length)];
          wl[sid]--; if (wl[sid] <= 0) delete wl[sid];
          const an = (this.data.animals || []).find(a => a.id === sid);
          m.tr.held = { id: sid, kcal: (an && an.calories) || 600, day: d };
          shyMap[key] = { level: Math.min(3, shy.level + 1), day: d };
          m.tr.uses = (m.tr.uses || 10) - 1;
          if (m.tr.uses <= 0) m.t.traps = m.t.traps.filter(q => q !== m.tr);
        }
      }
    },

    // ---- the map ----
    snaresOnMap() {
      const out = [];
      const tiles = (this.map && this.map.tiles) || [];
      for (let y = 0; y < tiles.length; y++) for (let x = 0; x < tiles[y].length; x++) {
        for (const tr of (tiles[y][x].traps || [])) {
          if (!tr.owner) out.push({ x, y, mine: true, recipeId: tr.recipeId });
          else if (tr.seen) {
            const ov = this._villages().find(v => v.id === tr.owner);
            const known = ov && (!this.knowsVillage || this.knowsVillage(ov));
            out.push({ x, y, mine: false, owner: tr.owner, ownerName: known ? ov.name : null, holding: !!tr.held && tr.heldSeen === tr.held.day });
          }
        }
      }
      for (const c of (this.playerCaches ? this.playerCaches() : [])) if (c.node && !c.discovered) out.push({ x: c.node.x, y: c.node.y, mine: true, stash: true });
      return out;
    },

    // One store per keeper (with foodStore.js, 2026-12-17). "You become
    // that villager" (Steve 2026-10-14): a successor's own kept food is
    // theirs to carry. The bearer keeps food in the pack and in stashes, and
    // a villager's own store at Haven is for villagers (its keepers never
    // include the bearer), so it comes into the pack whole and closes. The
    // sub-unit rest not yet dried goes to the pantry: nothing kept vanishes.
    ownStoreToPack(vid) {
      const v = this.state.village || {};
      if (!vid || !v.ownStores || !v.ownStores[vid] || !this.ownStoreTake) return 0;
      const s = this.state.scholar;
      const inv = s.inventory = s.inventory || [];
      let k = 0;
      for (const t of this.ownStoreTake(vid, Infinity)) {
        const it = Object.assign({}, t.item, { units: t.units });
        delete it.keptBy;
        const ex = inv.find(e => !e.material && this.stacksMatch && this.stacksMatch(e, it));
        if (ex) ex.units = (ex.units || 0) + it.units; else inv.push(it);
        k += (it.kcalEach || 0) * it.units;
      }
      delete v.ownStores[vid];
      const rest = Math.round(Number((v.ownRemainder || {})[vid]) || 0);
      if (v.ownRemainder) delete v.ownRemainder[vid];
      if (rest > 0 && this.stockPantry) {
        try { this.stockPantry(rest, 'Left at the fire', {}); } catch (e) { console.warn('[fieldStores] remainder', e); }
      }
      if (k > 0) this.say(`What you had put by at Haven is yours to carry now: ${Math.round(k)} kcal of dried food, in your pack.`);
      return k;
    },
  };
  Object.assign(Game, methods);

  // A successor carries their own kept food (ownStoreToPack).
  try {
    const _become = Game.mantleBecome;
    if (typeof _become === 'function') {
      Game.mantleBecome = function (oldId, newId) {
        const r = _become.apply(this, arguments);
        try { this.ownStoreToPack(newId); } catch (e) { console.warn('[fieldStores] own store to pack', e); }
        return r;
      };
    }
  } catch (e) { console.warn('[fieldStores] wrap mantleBecome', e); }

  // Wilderness only.
  try {
    const _set = Game.setTrap;
    Game.setTrap = function (recipeId) {
      if (this.map && !this.isWildTile(this.map.px, this.map.py)) {
        const t = this.playerTile ? this.playerTile() : {};
        this.snareLedger().refused++;
        this.say(t.type === 'haven' || t.type === 'village'
          ? 'Not here: a trap belongs out on the game trails, not where people walk. Set it in the wild.'
          : 'Nothing runs through here but people and rubble. A trap belongs out in the wild.');
        return null;
      }
      const r = _set.apply(this, arguments);
      // The day it was set on this ground (setDay moves with every catch).
      try { const tr = r && (this.playerTile().traps || []).slice(-1)[0]; if (tr && !tr.owner) tr.placed = day(); } catch (e) { console.warn('[snares] placed', e && e.message); }
      return r;
    };
  } catch (e) { console.warn('[snares] wrap setTrap', e && e.message); }

  // The day's end: your snares as the engine checks them (others' lines set
  // aside so they are never yours), a catch near a neighbour's fire may be
  // gone before you get it; then the neighbours walk their own lines.
  try {
    const _check = Game.checkTraps;
    Game.checkTraps = function () {
      const tiles = (this.map && this.map.tiles) || [];
      const aside = [];
      for (let y = 0; y < tiles.length; y++) for (let x = 0; x < tiles[y].length; x++) {
        const t = tiles[y][x];
        if (!t.traps || !t.traps.some(tr => tr.owner)) continue;
        aside.push({ t, theirs: t.traps.filter(tr => tr.owner) });
        t.traps = t.traps.filter(tr => !tr.owner);
      }
      const L = this.snareLedger();
      const _tileAt = this.tileAt, _line = this._trapCatchLine;
      let at = null;
      const self = this;
      this.tileAt = function (x, y) { at = { x, y }; return _tileAt.apply(this, arguments); };
      this._trapCatchLine = function (recipe, dir, animalName, kcal) {
        const line = _line.apply(this, arguments);
        L.mine++;
        try {
          const spot = at || { x: self.map.px, y: self.map.py };
          let near = null, nd = Infinity;
          for (const ov of self._villages()) { const d = dist(ov, spot); if (d < nd) { nd = d; near = ov; } }
          const p = near ? R().theftNear * Math.max(0, 1 - nd / R().theftReach) : 0;
          if (near && Math.random() < p) {
            const inv = self.state.scholar.inventory;
            const last = inv[inv.length - 1];
            if (last && last.name && String(last.name).toLowerCase().indexOf(String(animalName).toLowerCase()) >= 0) inv.pop();
            else { const k = inv.map((it, j) => j).reverse().find(j => inv[j].how === 'trapped'); if (k != null) inv.splice(k, 1); }
            near.pantryKcal = (near.pantryKcal || 0) + (kcal || 0);
            near.commons = near.commons || { strainUs: 0, strainThem: 0, tension: 0, deal: null, depleteMult: 1, strainTiles: [], rumorStage: 0 };
            near.commons.strainUs = (near.commons.strainUs || 0) + 1;
            L.stolenFromUs++;
            const known = !self.knowsVillage || self.knowsVillage(near);
            return `🪤 TRAP: your ${recipe.name} ${dir} was sprung, and somebody emptied it before you came: ${String(animalName).toLowerCase()} fur on the wire, the loop reset badly, boot prints heading ${known ? 'toward ' + near.name : 'off toward somebody else\'s fire'}.`;
          }
        } catch (e) { console.warn('[snares] theft', e && e.message); }
        return line;
      };
      try { return _check.apply(this, arguments); }
      finally {
        this.tileAt = _tileAt; this._trapCatchLine = _line;
        for (const a of aside) a.t.traps = (a.t.traps || []).concat(a.theirs);
        try { this.havenSnareDaily(); } catch (e) { console.warn('[snares] havens', e && e.message); }
      }
    };
  } catch (e) { console.warn('[snares] wrap checkTraps', e && e.message); }

  // Standing on a snare's ground is how you come to know it is there (and
  // whether it holds anything today).
  try {
    const _travel = Game.travelTo;
    Game.travelTo = function (x, y) {
      const r = _travel.apply(this, arguments);
      try {
        if (this.map && this.map.px === x && this.map.py === y) {
          const t = this.tileAt(x, y);
          for (const tr of (t.traps || [])) if (tr.owner) { tr.seen = true; if (tr.held) tr.heldSeen = tr.held.day; }
        }
      } catch (e) { console.warn('[snares] seen', e && e.message); }
      return r;
    };
  } catch (e) { console.warn('[snares] wrap travelTo', e && e.message); }
})();
