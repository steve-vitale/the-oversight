// @ontology
// system: field-stores
// description: Snares, stashes and theft out in the wild (ledger C8; Steve 2026-12-15: "Idk about snare setting. Seems like snares should be wilderness only and they should be marked in the map. Anyone's snares, including other havens. Stealing is an event that can occur. Stashes should still exist, again."). Agent decision (OPEN-QUESTIONS, C8): setting stays, in the wilderness only; every haven keeps snare lines on the ground near its fire, and every snare you have seen is marked on the map, yours and theirs; a catch can be stolen out of a snare, both ways, as an event. Stashes are the classic personal caches (storage.js buryCache/digUpCache), made and dug up from the place screen. The engine rules stay the game's own: the player's snares are checkTraps (40% a day while the ground holds the animal, trap shyness), the other havens' lines roll the same odds on the same wildlife.
// provides:
//   - isWildTile(x, y) -> true for open country (not Haven, a village, a ruin, a building, a street or a plaza)
//   - fieldStoreActions() -> the place screen's choices here: check or take up your own standing trap (what it did, how worn it is; no roll), set a snare (each trap you hold), make and set one from what you carry (craft, a recipe you know), bury a stash, dig up your stash, empty another haven's snare
//   - fieldStoreBuryOptions() -> what you could bury here [{id, label, sub}]
//   - fieldStoreDo(id) -> runs the choice through the game's own call (setTrap, buryCache, digUpCache) or the snare theft; {ok, line}
//   - havenSnareDaily() -> the other havens' snare lines: set, sprung, emptied by their own people, whose food for the day already has it in (called with checkTraps at the day's end)
//   - trapNight(tr, chance, shy) -> true when this night closes the trap; trapTaker(recipe, wildlife) -> the animal id it takes, the most plentiful it can hold
//   - netNight(net, wildlife, ids, rare) -> [fish ids] a gill net holds this dawn, taken off that water: none until its nights come to one, then 1 to 3 by how thick the water is
//   - lineWalker(ov, day) -> {id, name, bold, giving}: whose turn it is to walk that haven's line; lineRoute(ov) -> [{x, y, part}] the ground they cross and when
//   - metOnLine(ov) -> {id, name, bold, giving} | null: that haven's line walker, met on the bearer's ground now (away from their fire); fieldStoreActions offers speaking with them and a gift for their fire (villageTalk, villageShareFood)
//   - lineSeenBy(ov, x, y, part) -> 'walker' | 'fire' | null: who of theirs has this ground in sight; lineThief(x, y, walks) -> {ov, who} | null: whose hand is on a catch of yours there
//   - trapMeet(recipe, animal) -> {dmg, causes, known, ...} | null: taking a catch that is still alive in your trap: its close defense against your guard, told and paid; null when the trap kills or the animal has no answer
//   - trapTakes(recipe) -> animal ids this trap can hold: its own list, and what else fits it by recipes.json `takes` (one rule for your traps, the neighbours' and Haven's)
//   - homeLineRows() -> [{t, tr, x, y}] every wire and pit Haven's own trappers have standing (trap rows with owner 'home', by: who set it)
//   - homeLineTrip(vid, hx, hy, maxD) -> {tx, ty, dist, parts, fresh, kcal, per} | null: the trip this trapper would make to the line, and what they expect of it a part
//   - homeLineWeight(vid, trip, pantryKcal) -> weight | null: that trip weighed as any food trip is (foodWorkPick, foodReturnExpect)
//   - homeLineNight() -> the night on Haven's line: what walks into it, what is lost off it (called with havenSnareDaily)
//   - homeLineWalk(vid, x, y) -> {kcal, pitKcal, names, set, lifted, stood, bySkill}: the trapper at the line: takes what it holds, sets what is wanting, or takes the wire up when the ground has learned it
//   - snaresOnMap() -> [{x, y, mine, owner, ownerName, holding}] every snare you have seen, and your stashes [{x, y, stash: true}]
//   - snareLedger() -> state.snareLog {mine, theirs, stolenFromUs, stolenByUs, seen} for sims and tests
//   - ownStoreToPack(vid) -> kcal: a villager who becomes the bearer carries what they had put by (their own store, foodStore.js) in the pack; called from mantleBecome (wrapped)
// rules:
//   - wilderness_only: setTrap refuses on Haven, a village's ground, a ruin, a building, a street or a plaza, in the game's voice (code: setTrap wrapper)
//   - same_nights_for_everyone: every trap, yours, a neighbour's or Haven's, closes when its nights come to one, no draw: a night adds the setter's chance (hunt.trap_catch base 0.4), less on ground that has learned it; it takes the kind there is most of, off that tile (code: trapNight, trapTaker; checkTraps, havenSnareDaily, homeLineNight)
//   - haven_line_is_real: a resident trapper's food is what their own standing wires hold when they walk them: each animal is taken off that tile and teaches it shyness, no roll; a night adds the trapper's own chance and a wire closes when that comes to one (code: homeLineNight, homeLineWalk)
//   - line_weighed_as_food_work: a trip to the line is wanted as much as its expected meat a part of the day is worth beside this person's usual food trip, by how much of its promise their walks have really found (else Haven's), and not at all when no food is wanted (code: homeLineTrip, homeLineWeight)
//   - alive_in_the_trap: a box, pit, weir, basket or trotline (recipes.json alive) holds its catch alive; one that fights back wounds you only when its threat passes your guard, read as a hunt's wound is (game.js huntDutyWoundWhy): your hunting, weapon, company, tiredness and hurts, and whether you know that trap's safe way (recipe level 3); no draw (code: trapMeet, called by checkTraps)
//   - theft_is_an_event: a catch stolen from your snare is said, where and whose tracks, and the food goes to the thief's pantry; who takes it is who walks past that ground, how hungry their haven is and who they are, no draw; one you take from theirs is seen by whoever is in sight of it at that part of the day (the place says so first), and then their trust and the shared ground's tension move (commons.js state, the same fields that stage raids) (code: checkTraps wrapper, fieldStoreDo 'rob')
//   - if_you_dont_know_it_doesnt_show: another haven's snare is marked only once you have stood on its ground since it was set; yours always (code: snaresOnMap, travelTo wrapper)
//   - one_store_per_keeper: the bearer's food is the pack and the stashes; a villager's own store (foodStore.js) is for villagers, so a successor's comes into the pack whole (kind, keeping, spoil day) and the Haven store closes; nothing kept is counted twice or lost (code: ownStoreToPack, mantleBecome wrapper)
//   - numbers_from_simulation: how far hunger pushes a hand to your catch, and how many fish fill a net, are agent numbers marked here until a calibration replaces them; the catch odds are the engine's own (code: RATES)
// consumes:
//   - mantleBecome (wrapped), ownStoreTake, stacksMatch, stockPantry, setTrap, craft, checkTraps, _trapCatchLine, tileAt (wrapped during checkTraps), travelTo (wrapped), foodCarcass, buryCache, digUpCache, takeFromCache, playerCaches, hasItem, materialCount, stashState
//   - state.otherVillages (x, y, name, pantryKcal, trust, commons), map.tiles[].traps/.wildlife/.trapShy
(function () {
  const S = globalThis.Scattering || {};
  const Game = S.Game;
  if (!Game) return;

  // Agent numbers. Two lines per haven. Theft and being seen are not rates
  // (w5 2026-12-27, the lead's order): lineThief and lineSeenBy read who is on
  // that ground. needFamine and needHungry are how far hunger pushes a hand to
  // somebody else's wire (a haven is hungry under hungryDays of food a head),
  // against what holds that person back: their giving, their caution, their
  // haven's trust in yours. theft: 0 turns it off (tests that measure traps).
  // A gill net (netNight): what a night adds, and how many fish in that water
  // send one into it (the mean haul stays near the old draw's 1.5 a good night).
  const RATES = { theft: 1, needFamine: 0.75, needHungry: 0.5, hungryDays: 1, lines: 2, lineReach: 2, trustLost: 4, tensionGained: 8, netNightly: 0.35, netFishPer: 6, netMost: 3 };
  // The data's own copy (early-variety.json "snares") overrides these, so a
  // panel can vary them without touching code.
  const R = () => Object.assign({}, RATES, ((Game.data || {}).earlyVariety || {}).snares || {});
  const HOME = 'home'; // the owner of a wire Haven's own trappers set
  const MEET_GIFT = 700; // the smallest gift villageShareFood takes (betrayal.js: "700 is the smallest gift that feeds a fire")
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
    // trapMeet(recipe, animal): the catch is alive and you are the one who
    // opens the trap. The same causes as a hunter's wound at the kill
    // (huntDutyWoundWhy, cornered), read off the bearer; the recipe's third
    // level is the safe way to it. Never a draw (w5 2026-12-27, the lead's order).
    trapMeet(recipe, animal) {
      const how = (recipe || {}).alive;
      if (!how || !animal) return null;
      const s = this.state.scholar, cfg = (((this.data.characterGen || {}).workFood || {}).huntWound) || {};
      const known = ((((this.state.codex || {}).recipes || {})[recipe.id] || {}).level || 0) >= 3;
      const gear = Math.max(0, this.weaponBonus() || 0) / 100;
      const temp = (((this.vpOf && this.vpOf(this.villagerId)) || {}).personality || {}).temperament || 'steady';
      const spent = (s.energy == null ? 100 : s.energy) < cfg.tiredEnergy, hungry = (s.kcal || 0) < cfg.bearerHungryKcal;
      const w = this.huntDutyWoundWhy({
        faced: animal.id, kcal: 1, gear, known, alone: !this.partyMembers().length, tired: spent || hungry,
        hurt: (s.health == null ? 100 : s.health) < cfg.hurtShare * this.maxHealth(),
      }, this.villagerCompetence(this.villagerId, 'hunt'), temp);
      if (!(w.threat > 0)) return null;
      const has = c => w.causes.includes(c), and = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0];
      const open = `The ${animal.name.toLowerCase()} is alive in the ${recipe.name.toLowerCase()}. ${known ? how.safe + ', like the recipe says' : how.careless}`;
      if (!w.dmg) {
        // small teeth are not worth a line every dawn
        if (w.threat >= 1) this.say(known ? open + '. It never touches you.' : `${open}. You are quick enough, this time. ${how.next}`);
        return Object.assign({ known }, w);
      }
      const you = [has('alone') && 'alone', !gear && 'unarmed', hungry && 'hungry', spent && 'worn out', has('hurt') && 'already hurt'].filter(Boolean);
      const why = (you.length ? `, ${known ? 'but you are ' : ''}${and(you)}` : '') + '.' + (has('rut') ? ' It is in rut.' : '');
      const lost = this.encHurt(w.dmg); // through addHealth: worn gear can turn it
      const venom = lost > 0 && animal.venom;
      if (venom) this.applyStatus('scholar', 'poison', { name: animal.venom, source: 'the ' + animal.name.toLowerCase() });
      this.say(open + why + ' ' + (venom ? `It strikes: ${this.encDmg(lost)}, and the venom is in. (poisoned: ${animal.venom}. Find an antidote.)` : this.encCloseHitLine(w.defense || 'bite', this.encDmg(lost)))
        + (known ? '' : ' ' + how.next));
      this.audioEvent('animalBite');
      return Object.assign({ known, lost }, w);
    },
    // trapTakes(recipe): the kinds this trap can hold. Its own list names
    // eastern woodland animals only, so in most regions no snare and no pit
    // could ever hold anything, yours or anyone's (w5 2026-12-27). Beside that
    // list, recipes.json `takes` says what else fits: animals the field data
    // itself says are taken that way (animals.json method), by size, and never
    // the region's own hunters of people (fauna.predators).
    trapTakes(recipe) {
      const list = (recipe && recipe.catches) || [], w = recipe && recipe.takes;
      if (!w) return list;
      const away = new Set((this.regionFauna ? this.regionFauna() : {}).predators || []);
      const more = (this.data.animals || []).filter(a => !list.includes(a.id) && (a.method || []).includes(w.method) && a.calories > 0
        && a.calories >= (w.minKcal || 0) && a.calories <= (w.maxKcal || Infinity) && a.waterAffinity !== 'in' && !away.has(a.id)).map(a => a.id);
      return list.concat(more);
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
          out.push({ id: 'set:' + rid, label: 'Set ' + (this.indefArt ? this.indefArt(r.name) + ' ' : 'a ') + r.name, sub: rid === 'pit_trap' ? (t => t.charAt(0).toUpperCase() + t.slice(1))(this.timeWords(96)) : 'Give it a few nights' });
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
        if (tr.owner === HOME) { // Haven's own line: nothing is stolen here
          const own = (this.data.animals || []).find(a => a.id === tr.held.id);
          out.push({ id: 'line:' + i, label: 'Take the ' + ((own && own.name) || 'catch').toLowerCase() + " off Haven's line", now: true, sub: this._lineWhose(tr) });
          return;
        }
        const ov = this._villages().find(v => v.id === tr.owner);
        const an = (this.data.animals || []).find(a => a.id === tr.held.id);
        out.push({ id: 'rob:' + i, label: 'Take the ' + ((an && an.name) || 'catch').toLowerCase() + ' from their snare', sub: (ov && (!this.knowsVillage || this.knowsVillage(ov)) ? ov.name + "'s line" : "Someone else's line") + ({ walker: '. Somebody is walking it now', fire: '. Their fire is in sight' }[this.lineSeenBy(ov, this.map.px, this.map.py, this.dayPart || 0)] || '. Nobody in sight'), risky: true });
      });
      // Another haven's person walking their line, met here (C7, world lane
      // 2026-12-28; Steve: "Right now, you can't talk to people"): the one
      // lineWalker says it is today, on the ground lineSeenBy says they cross
      // at this part. Face to face, so the village card's own talk and gift
      // (betrayal.js villageTalk, villageShareFood) run here. Only a haven
      // you know: a stranger's people are not named.
      for (const ov of this._villages()) {
        const w = this.metOnLine(ov);
        if (!w || (this.knowsVillage && !this.knowsVillage(ov))) continue;
        if (ov.lastTalkDay !== day()) out.push({ id: 'meet:' + ov.id, label: 'Speak with ' + w.name + ' of ' + ov.name, now: true, sub: 'Walking their snare line' });
        let pack = 0;
        try { pack = this.playerPackKcal ? this.playerPackKcal() : 0; } catch (e) { console.warn('[snares] pack', e && e.message); }
        if (!s.exiled && pack >= MEET_GIFT) out.push({ id: 'meetgift:' + ov.id, label: 'Give ' + w.name + ' food for ' + ov.name + "'s fire", sub: MEET_GIFT + ' kcal from your pack' });
      }
      for (const c of (this.playerCaches ? this.playerCaches() : [])) {
        const cn = c.node || {};
        if (cn.x === x && cn.y === y) {
          out.push({ id: 'dig:' + c.id, label: 'Dig up your stash', sub: String(c.label || '').slice(0, 48) });
          // Draw one thing without digging it all up (storage.js takeFromCache,
          // the classic caches panel's Take; world lane 2026-12-28).
          (c.items || []).forEach((it, i) => { if (it && (Number(it.units) || 0) > 0) out.push({ id: 'draw:' + c.id + ':' + i, label: 'Take one ' + String(it.name || 'thing').toLowerCase() + ' from it', sub: Math.floor(it.units) + ' buried here' }); });
        }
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
      if (parts[0] === 'meet' || parts[0] === 'meetgift') {
        const ov = this._villages().find(v => v.id === parts.slice(1).join(':'));
        const met = this.metOnLine(ov);
        if (!met) return { ok: false };
        return { ok: !!(parts[0] === 'meet' ? this.villageTalk(ov.id, { met }) : this.villageShareFood(ov.id, { giftKcal: MEET_GIFT, met })) };
      }
      if (parts[0] === 'draw' && parts.length >= 3) return { ok: !!this.takeFromCache(parts.slice(1, -1).join(':'), +parts[parts.length - 1], 1) };
      if (parts[0] === 'dig') return { ok: !!this.digUpCache(parts.slice(1).join(':')) };
      if (parts[0] === 'bury' && parts.length >= 4) {
        const kind = parts[1], key = kind === 'food' ? +parts[2] : parts[2];
        return { ok: !!this.buryCache(kind, key, +parts[3]) };
      }
      if (parts[0] === 'rob') return this._robSnare(+parts[1]);
      if (parts[0] === 'line') return this._takeOffLine(+parts[1]);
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
      if (!tr || !tr.owner || tr.owner === HOME || !tr.held) { this.say('There is nothing in it now.'); return { ok: false }; }
      const ov = this._villages().find(v => v.id === tr.owner);
      const an = (this.data.animals || []).find(a => a.id === tr.held.id);
      if (!an) { tr.held = null; return { ok: false }; }
      const item = this.foodCarcass(an, tr.held.kcal, day(), 'trapped');
      item.stolen = true;
      this.landKill(item, an);
      // their day's food had that meat in it, so their stores go without it
      if (ov) ov.pantryKcal = Math.max(0, (ov.pantryKcal || 0) - this._lineMeat(tr.held.kcal));
      tr.held = null;
      const L = this.snareLedger();
      L.stolenByUs++;
      const known = ov && (!this.knowsVillage || this.knowsVillage(ov));
      const whose = known ? ov.name + "'s" : "somebody else's";
      const sees = this.lineSeenBy(ov, this.map.px, this.map.py, this.dayPart || 0);
      if (sees) {
        ov.trust = Math.max(0, (ov.trust || 0) - R().trustLost);
        ov.commons = ov.commons || { strainUs: 0, strainThem: 0, tension: 0, deal: null, depleteMult: 1, strainTiles: [], rumorStage: 0 };
        ov.commons.tension = Math.min(100, (ov.commons.tension || 0) + R().tensionGained);
        L.seen++;
        this.say(`You work the ${an.name.toLowerCase()} out of ${whose} snare, and ${sees === 'walker' ? 'whoever is walking their line' : 'somebody at their fire'} sees you do it. They will tell it at their fire tonight. (Trust -${R().trustLost}.)`);
      } else {
        this.say(`You work the ${an.name.toLowerCase()} out of ${whose} snare and reset the wire the way you found it. Nobody was near.`);
      }
      try { this.tickAction(8); } catch (e) { console.warn('[snares] tick', e && e.message); }
      return { ok: true, item };
    },

    // ---- who is on that ground ----
    // The people of a haven take turns at walking its line, a day each, in
    // the order they are written down. lineWalker(ov) -> {id, name, bold,
    // giving} | null.
    lineWalker(ov, d) {
      const who = ((ov && ov.roster) || []).filter(p => p && p.alive !== false && !p.dead);
      const p = who.length ? who[(d == null ? day() : d) % who.length] : null;
      const ch = this.vaCharacter ? this.vaCharacter(p ? { id: ov.id + '|' + p.id, roster: [p] } : ov) : { bold: 0.5, giving: 0.5 };
      return { id: p ? p.id : null, name: p ? p.name : null, bold: ch.bold, giving: ch.giving };
    },
    // metOnLine(ov) -> {id, name, bold, giving} | null: the person of that
    // haven walking their line who has the bearer's ground in sight now, away
    // from their own fire (at the fire the village card speaks for them).
    metOnLine(ov) {
      if (!ov || !this.map) return null;
      const x = this.map.px, y = this.map.py;
      if (Math.abs((ov.x || 0) - x) + Math.abs((ov.y || 0) - y) <= 1) return null;
      if (this.lineSeenBy(ov, x, y, this.dayPart || 0) !== 'walker') return null;
      const w = this.lineWalker(ov);
      return w && w.name ? w : null;
    },
    // Their walk: from the fire round their own snares, nearest next, and
    // back; the first half at first light, the rest by midday.
    lineRoute(ov) {
      const left = [], tiles = (this.map && this.map.tiles) || [];
      for (let y = 0; y < tiles.length; y++) for (let x = 0; x < tiles[y].length; x++) if ((tiles[y][x].traps || []).some(tr => tr.owner === ov.id)) left.push({ x, y });
      if (!left.length) return [];
      const out = [{ x: ov.x, y: ov.y }], step = to => { let p = out[out.length - 1]; while (p.x !== to.x || p.y !== to.y) { p = { x: p.x + Math.sign(to.x - p.x), y: p.y + Math.sign(to.y - p.y) }; out.push(p); } };
      while (left.length) { const p = out[out.length - 1]; left.sort((a, b) => dist(a, p) - dist(b, p) || a.y - b.y || a.x - b.x); step(left.shift()); }
      step(ov);
      return out.map((p, i) => ({ x: p.x, y: p.y, part: i < out.length / 2 ? 0 : 1 }));
    },
    // Who of that haven has this ground in sight at this part of the day: the
    // one walking the line, on it or a tile off; those at the fire, while it
    // is light. 'walker' | 'fire' | null.
    lineSeenBy(ov, x, y, part) {
      const by = p => Math.max(Math.abs(p.x - x), Math.abs(p.y - y)) <= 1;
      if (!ov || part > 2) return null;
      if (this.lineRoute(ov).some(p => p.part === part && by(p))) return 'walker';
      return by(ov) ? 'fire' : null;
    },
    // Whose hand is on a catch of yours before you come: somebody walking
    // their own line that morning, who passes on that ground or a tile off
    // it, is hungry, and is not one to leave it be. Nobody takes it from
    // under you: not on the ground you woke on. No draw. -> {ov, who} | null.
    // walks: [{ov, route}], read before the check lifts the neighbours' wires.
    lineThief(x, y, walks) {
      const r = R();
      if (!(r.theft > 0) || (this.map.px === x && this.map.py === y)) return null;
      const near = (walks || this._villages().map(ov => ({ ov, route: this.lineRoute(ov) }))).filter(w => w.route.some(p => Math.max(Math.abs(p.x - x), Math.abs(p.y - y)) <= 1)).map(w => w.ov).sort((a, b) => dist(a, { x, y }) - dist(b, { x, y }));
      for (const ov of near) {
        if (this.isAllied && this.isAllied('haven', ov.id)) continue;
        const days = Math.max(0, ov.pantryKcal || 0) / (Math.max(1, ov.population | 0) * 2000);
        const need = ov.famine ? r.needFamine : days < r.hungryDays ? r.needHungry : 0;
        const who = this.lineWalker(ov, day() + 1), holds = (who.giving + 1 - who.bold) / 2 + (ov.trust || 0) / 100;
        if (need > holds) return { ov, who };
      }
      return null;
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
            // It is part of the food they already get: a village's day has
            // its ranging and its traps in it (game.js simVillageDay, up to
            // 60% of need), so nothing is added to their stores here (w5
            // 2026-12-27, the lead's choice; it was paid twice, whole weight).
            m.tr.held = null; L.theirs++;
          }
        }
        // Set new lines until they keep their number, on the wild ground near
        // them with the most a snare takes, where nobody else's trap stands
        // (it was a tile drawn at random).
        let have = mine.length;
        if (have < R().lines) {
          const near = [], reach = R().lineReach;
          for (let y = Math.max(0, ov.y - reach); y <= Math.min(tiles.length - 1, ov.y + reach); y++) for (let x = Math.max(0, ov.x - reach); x <= Math.min(tiles[y].length - 1, ov.x + reach); x++) {
            if (!this.isWildTile(x, y) || (tiles[y][x].traps || []).length) continue;
            near.push({ t: tiles[y][x], n: this._lineGame(tiles[y][x], x, y, snare).n, far: dist(ov, { x, y }) });
          }
          near.sort((a, b) => (b.n - a.n) || (a.far - b.far));
          for (const g of near) {
            if (have >= R().lines) break;
            (g.t.traps = g.t.traps || []).push({ recipeId: 'snare', owner: ov.id, setDay: d, uses: snare.uses || 10, mx: 4, my: 4 });
            have++;
          }
        }
        // Sprung: the same nights as yours (trapNight), on the tile's own animals.
        for (const m of mine) {
          if (m.tr.held || m.tr.setDay > d) continue;
          const wl = m.t.wildlife || (this.backfillWildlife ? this.backfillWildlife(m.t, m.x, m.y) : {});
          const sid = this.trapTaker(snare, wl);
          if (!sid) continue;
          const shyMap = (m.t.trapShy = m.t.trapShy || {});
          const key = 'snare@' + ov.id;
          let shy = shyMap[key] || { level: 0, day: 0 };
          if (shy.level > 0) { const rel = Math.floor((d - (shy.day || 0)) / 3); if (rel > 0) shy = { level: Math.max(0, shy.level - rel), day: shy.day }; }
          if (!this.trapNight(m.tr, 0.4, shy.level)) { shyMap[key] = shy; continue; }
          wl[sid]--; if (wl[sid] <= 0) delete wl[sid];
          const an = (this.data.animals || []).find(a => a.id === sid);
          m.tr.held = { id: sid, kcal: (an && an.calories) || 600, day: d };
          shyMap[key] = { level: Math.min(3, shy.level + 1), day: d };
          m.tr.uses = (m.tr.uses || 10) - 1;
          if (m.tr.uses <= 0) m.t.traps = m.t.traps.filter(q => q !== m.tr);
        }
      }
    },

    // ---- Haven's own line (w5 2026-12-27, agent decision, the lead's: "real
    // wire on real ground, no dice, animals taken off the land"; not Steve's
    // words). A resident who knew the snare used to walk out, roll once and
    // come back with 100 to 400 kcal of nothing in particular. Now the wire
    // stands on a tile, as the neighbours' does (havenSnareDaily) and yours.
    _lineCfg() { return ((((this.data || {}).characterGen || {}).workFood || {}).trapLine) || {}; },
    // Someone whose name you have not learned set "Haven's snare".
    _lineSetter(tr) { return tr.by && (this.state.systemArrived || this.nameKnown(tr.by)) ? this.npcName(tr.by) : 'Haven'; },
    _lineWhose(tr) { return this._lineSetter(tr) + "'s " + (tr.recipeId === 'pit_trap' ? 'pit' : 'snare'); },
    _lineHand(vid) { const v = this.state.village || {}; return !!vid && vid !== this.villagerId && (v.roster || []).includes(vid) && !(this.vpOf(vid) || {}).dead; },
    homeLineRows() {
      const out = [], tiles = (this.map && this.map.tiles) || [];
      for (let y = 0; y < tiles.length; y++) for (let x = 0; x < tiles[y].length; x++) for (const tr of (tiles[y][x].traps || [])) if (tr.owner === HOME) out.push({ t: tiles[y][x], tr, x, y });
      return out;
    },
    // Where this trapper's line stands: their own wire, else wire whose setter is gone.
    _lineOf(vid) {
      const mine = this.homeLineRows().filter(r => r.tr.by === vid || !this._lineHand(r.tr.by));
      const r = mine.find(q => q.tr.by === vid) || mine[0];
      return r ? { x: r.x, y: r.y, t: r.t, rows: mine.filter(q => q.x === r.x && q.y === r.y) } : null;
    },
    _lineRecipe(id) { return this._trapRecipes().find(r => r.id === id) || null; },
    _lineShy(t, recipeId) {
      const map = t.trapShy || {}, s = map[recipeId + '@' + HOME] || { level: 0, day: 0 };
      return Math.max(0, s.level - Math.floor((day() - (s.day || 0)) / 3));
    },
    // The kinds this trap takes that live on this ground, the most plentiful first
    // (a kind the recipe lists twice is taken twice as readily).
    _lineGame(t, x, y, recipe) {
      const wl = t.wildlife || (this.backfillWildlife ? this.backfillWildlife(t, x, y) : {}), n = {};
      for (const id of this.trapTakes(recipe)) if ((wl[id] || 0) > 0) n[id] = (n[id] || 0) + wl[id];
      return { wl, ids: Object.keys(n).sort((a, b) => (n[b] - n[a]) || (a < b ? -1 : 1)), n: Object.values(n).reduce((a, b) => a + b, 0) };
    },
    // One night of one trap, whoever set it (yours: checkTraps; a neighbour's:
    // havenSnareDaily; Haven's: homeLineNight). No draw: a night adds the
    // setter's own chance, less for ground that has learned the trap, and the
    // trap closes when the nights come to one. What is over carries on to the
    // next, so in the long run it takes as often as the old odds said.
    trapNight(tr, chance, shy) {
      tr.near = (tr.near || 0) + chance * Math.pow(0.65, shy || 0);
      if (tr.near < 1 - 1e-9) return false;
      tr.near = Math.max(0, tr.near - 1);
      return true;
    },
    // A gill net's night, by the same rule: [] until its nights come to one,
    // then the fish it holds, by how thick the water is with them (one for
    // each netFishPer, one at least, netMost at most), the most plentiful
    // kind first and each off that water's stock. rare: what a caller's skill
    // adds to a night (fishing.rare_chance).
    netNight(net, wl, ids, rare) {
      const r = R(), fish = () => ids.filter(id => (wl[id] || 0) > 0).sort((a, b) => (wl[b] - wl[a]) || (a < b ? -1 : 1)), n = fish().reduce((q, id) => q + wl[id], 0), out = [];
      if (!n || !this.trapNight(net, r.netNightly + (rare || 0), 0)) return out;
      const haul = Math.max(1, Math.min(r.netMost, Math.round(n / r.netFishPer), net.uses == null ? r.netMost : net.uses));
      for (let i = 0; i < haul && fish().length; i++) { const id = fish()[0]; wl[id]--; if (wl[id] <= 0) delete wl[id]; out.push(id); }
      return out;
    },
    // What walks into it: the kind there is most of on this ground, of those it takes.
    trapTaker(recipe, wl) {
      const n = {};
      for (const id of this.trapTakes(recipe)) if ((wl[id] || 0) > 0) n[id] = (n[id] || 0) + wl[id];
      return Object.keys(n).sort((a, b) => (n[b] - n[a]) || (a < b ? -1 : 1))[0] || null;
    },
    // On Haven's line (trapCatchChance, the player's base odds; a pit
    // pitNightly): What it holds is lost to the wild after
    // keepDays, and a wire that holds something takes nothing more.
    homeLineNight() {
      const C = this._lineCfg(), d = day();
      for (const m of this.homeLineRows()) {
        const tr = m.tr;
        if (tr.held) { if (d - tr.held.day >= C.keepDays) { tr.held = null; tr.lost = (tr.lost || 0) + 1; } continue; }
        if (tr.setDay > d || tr.uses <= 0) continue;
        const recipe = this._lineRecipe(tr.recipeId), g = this._lineGame(m.t, m.x, m.y, recipe);
        if (!g.ids.length) continue;
        const pit = tr.recipeId === 'pit_trap', shy = this._lineShy(m.t, tr.recipeId), less = Math.pow(0.65, shy);
        const p = pit ? C.pitNightly : this._lineHand(tr.by) ? this.trapCatchChance(tr.by) : 0.4;
        tr.plain = (tr.plain || 0) + Math.min(p, pit ? p : 0.4) * less; // the same nights with no skill in the loop
        if (!this.trapNight(tr, p, shy)) continue;
        const id = this.trapTaker(recipe, g.wl), an = (this.data.animals || []).find(a => a.id === id);
        g.wl[id]--; if (g.wl[id] <= 0) delete g.wl[id];
        tr.held = { id, kcal: (an && an.calories) || 600, day: d, bySkill: tr.plain < 1 - 1e-9 };
        tr.plain = Math.max(0, tr.plain - 1); tr.uses--;
        (m.t.trapShy = m.t.trapShy || {})[tr.recipeId + '@' + HOME] = { level: Math.min(3, shy + 1), day: d };
      }
    },
    _lineCrafts(vid) {
      const vp = this.vpOf(vid) || {};
      return { snare: !!(this.villagerKnowsSnare ? this.villagerKnowsSnare(vid) : vp.knowsSnare), pit: !!(this.pitKnowledgeOn && this.pitKnowledgeOn() && vp.knowsPit) };
    },
    homeLineTrip(vid, hx, hy, maxD) {
      const C = this._lineCfg(), k = this._lineCrafts(vid), line = this._lineOf(vid);
      if (!(C.wires > 0) || (!k.snare && !k.pit)) return null;
      let tx, ty, dist, why = null;
      if (line) { tx = line.x; ty = line.y; dist = Math.max(1, Math.abs(tx - hx), Math.abs(ty - hy)); }
      else {
        const spot = this.vbrainSpatialTarget ? this.vbrainSpatialTarget(vid, 'hunt', hx, hy, Math.max(1, Math.min(C.reach, maxD))) : null;
        if (!spot) return null;
        tx = spot.tx; ty = spot.ty; dist = Math.max(1, spot.dist || 1); why = spot.why;
      }
      // What they expect: their wires, their chance, the nights since they
      // were last there (a new line is judged at restNights, with the trip
      // back to it), and meat such as these wires take.
      const share = Number(((this.workFoodCfg() || {}).hunt || {}).meatShare) || 0.6, day0 = day();
      let kcal = 0;
      // ground that had nothing for the wire is not tried again at once
      const bare = (this.state.village.lineBare || {})[vid];
      if (!line && bare && bare.x === tx && bare.y === ty && day0 - bare.day < C.restNights) return null;
      const pool = this.regionAnimalPool ? this.regionAnimalPool() : null, lives = id => !pool || (pool.has ? pool.has(id) : pool.includes(id));
      const one = (rid, chance, nights) => {
        const ids = this.trapTakes(this._lineRecipe(rid)).filter(lives), cal = ids.map(id => ((this.data.animals || []).find(a => a.id === id) || {}).calories || 0);
        // what their own wires and pits have held, once they have held something
        const seen = Number(((this.state.village.lineMeat || {})[vid] || {})[rid]);
        const meat = seen > 0 ? seen : cal.length ? cal.reduce((a, b) => a + b, 0) / cal.length * share : 0;
        return Math.min(1, chance * nights) * meat;
      };
      const chance = this.trapCatchChance(vid);
      // and what share of a line's promise its walks have found there: their
      // own, else Haven's (_lineNotePaid), as every food trip is judged by
      // what it has brought (foodReturnExpect)
      const paid = this._linePaid(vid);
      if (line) for (const r of line.rows) kcal += one(r.tr.recipeId, r.tr.recipeId === 'pit_trap' ? C.pitNightly : chance, Math.max(0, day0 - (r.tr.walked || r.tr.setDay || day0)));
      else kcal = (k.snare ? C.wires * one('snare', chance, C.restNights) : 0) + (k.pit ? one('pit_trap', C.pitNightly, C.restNights) : 0);
      const promise = kcal;
      kcal *= paid;
      if (this.carryRoomKcal) kcal = Math.min(kcal, this.carryRoomKcal(vid));
      if (this.huntMeatUseful) kcal = this.huntMeatUseful(kcal, this.havenBringingToday ? this.havenBringingToday(vid) : []);
      const parts = line ? dist : dist + C.setParts;
      return { tx, ty, dist, why, parts, fresh: !line, promise, kcal: Math.round(kcal), per: kcal / (line ? parts : parts + dist) };
    },
    // The meat on a trapped animal of this weight, by hands with no training.
    _lineMeat(kcal) { return Math.round((kcal || 0) * (Number(((this.workFoodCfg() || {}).hunt || {}).meatShare) || 0.6)); },
    // What share of its promise a walk of the line has found: this person's
    // own walks, else what Haven's trappers have found, else all of it. Kept
    // as food trips are (noteFoodReturn): each walk counts half against the
    // person's own past, a fifth against Haven's.
    _linePaid(vid) {
      const p = this.state.village.linePaid || {};
      return p[vid] != null ? p[vid] : p._haven != null ? p._haven : 1;
    },
    _lineNotePaid(vid, found, promise) {
      if (!(promise > 0)) return;
      const p = this.state.village.linePaid = this.state.village.linePaid || {}, q = found / promise;
      p[vid] = p[vid] == null ? q : 0.5 * p[vid] + 0.5 * q;
      p._haven = p._haven == null ? q : 0.8 * p._haven + 0.2 * q;
    },
    homeLineWeight(vid, trip, pantryKcal) {
      if (!trip || !(trip.per > 0) || !this.foodWorkPick) return null;
      const pick = (this.foodWorkPick(vid, pantryKcal) || []).find(c => c.kind === 'FORAGE');
      if (!pick) return null; // no food trip is wanted of them today
      const usual = Math.max(1, Number(this.foodReturnExpect(vid)[pick.foodRole || 'gather']) || 0);
      return Math.round(pick.w * trip.per / usual * 1000) / 1000;
    },
    homeLineWalk(vid, x, y) {
      const out = { kcal: 0, pitKcal: 0, names: [], ids: [], pitIds: [], set: 0, lifted: 0, stood: 0, bySkill: 0 };
      const C = this._lineCfg(), k = this._lineCrafts(vid), d = day(), L = this.snareLedger();
      if (x == null || y == null) return out;
      const kit = ((this.state.village.lineKit = this.state.village.lineKit || {})[vid] = this.state.village.lineKit[vid] || []);
      const line = this._lineOf(vid), here = line && line.x === x && line.y === y ? line : null;
      if (here) {
        const hv = this.state.village, went = this.homeLineTrip(vid, hv.px ?? 4, hv.py ?? 4, C.reach); // what they came out for
        let found = 0;
        out.stood = here.rows.length;
        // what their cleaning keeps (C20, food.js butcherYieldFrac): one rule
        const shareOf = id => this.butcherYieldFrac ? this.butcherYieldFrac('trapped', id, vid) : (Number(((this.workFoodCfg() || {}).hunt || {}).meatShare) || 0.6);
        let room = this.carryRoomKcal ? this.carryRoomKcal(vid) : Infinity;
        for (const r of here.rows) {
          const tr = r.tr; tr.by = vid; tr.walked = d;
          if (tr.held && room >= 200) {
            const an = (this.data.animals || []).find(a => a.id === tr.held.id) || { id: tr.held.id, name: 'animal', calories: tr.held.kcal };
            const share = shareOf(an.id), whole = (found += tr.held.kcal * share, tr.held.kcal * share), got = Math.round(Math.min(whole, room)), pit = tr.recipeId === 'pit_trap';
            room -= got; out[pit ? 'pitKcal' : 'kcal'] += got; out[pit ? 'pitIds' : 'ids'].push(an.id); if (!pit) out.names.push(an.name);
            if (tr.held.bySkill) out.bySkill++;
            const LM = this.state.village.lineMeat = this.state.village.lineMeat || {}, mm = LM[vid] = LM[vid] || {};
            mm[tr.recipeId] = Math.round(mm[tr.recipeId] ? (mm[tr.recipeId] + whole) / 2 : whole);
            if (got < whole && this.leaveKill) this.leaveKill(vid, an, tr.held.kcal * (1 - got / whole), x, y, 'trapped');
            tr.held = null; L.home = (L.home || 0) + 1;
          }
          if (tr.uses <= 0 && !tr.held) r.t.traps = r.t.traps.filter(q => q !== tr);
        }
        this._lineNotePaid(vid, found, went && went.promise);
        // Ground that has learned the wire, or has nothing left for it: take
        // it up and carry it to other ground next time. A pit is filled in.
        const stale = rid => this._lineShy(here.t, rid) >= C.shyMove || !this._lineGame(here.t, x, y, this._lineRecipe(rid)).ids.length;
        if (stale('snare') && (!k.pit || stale('pit_trap'))) {
          for (const tr of here.t.traps.filter(q => q.owner === HOME && q.by === vid && !q.held)) { if (tr.recipeId === 'snare') kit.push(tr.uses); here.t.traps = here.t.traps.filter(q => q !== tr); out.lifted++; }
          return out;
        }
      } else if (line) return out; // they walked other ground; the line stands where it was
      // Set what is wanting: on their line, or for a new one on the best of
      // the ground they walked (this tile and its neighbours). The loop is a
      // vine and a stick (recipes.json snare) cut where they stand; the cost
      // is the part of the day (trapLine.setParts).
      let spot = here ? { t: here.t, x, y } : null;
      if (!spot) {
        let best = 0;
        for (const [ax, ay] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + ax, ny = y + ay, row = this.map.tiles[ny];
          if (!row || !row[nx] || !this.isWildTile(nx, ny) || this._lineShy(row[nx], 'snare') >= C.shyMove) continue;
          const n = (k.snare ? this._lineGame(row[nx], nx, ny, this._lineRecipe('snare')).n : 0) + (k.pit ? this._lineGame(row[nx], nx, ny, this._lineRecipe('pit_trap')).n : 0);
          if (n > best) { best = n; spot = { t: row[nx], x: nx, y: ny }; }
        }
      }
      if (!spot) { (this.state.village.lineBare = this.state.village.lineBare || {})[vid] = { x, y, day: d }; this._lineNotePaid(vid, 0, 1); return out; }
      const have = (spot.t.traps = spot.t.traps || []).filter(q => q.owner === HOME && q.by === vid);
      const put = (rid, uses) => { spot.t.traps.push({ recipeId: rid, owner: HOME, by: vid, setDay: d, walked: d, uses, mx: 4, my: 4 }); out.set++; };
      if (k.snare) for (let n = have.filter(q => q.recipeId === 'snare').length; n < C.wires; n++) put('snare', kit.length ? kit.shift() : (this._lineRecipe('snare') || {}).uses || 10);
      if (k.pit && !have.some(q => q.recipeId === 'pit_trap')) put('pit_trap', (this._lineRecipe('pit_trap') || {}).uses || 4);
      out.at = { x: spot.x, y: spot.y };
      return out;
    },
    // You, at Haven's line: what it holds is Haven's, and yours to bring in.
    _takeOffLine(i) {
      const tr = (this.playerTile().traps || [])[i], an = tr && tr.owner === HOME && tr.held && (this.data.animals || []).find(a => a.id === tr.held.id);
      if (!an) { this.say('There is nothing in it now.'); return { ok: false }; }
      const item = this.foodCarcass(an, tr.held.kcal, day(), 'trapped'), whose = this._lineWhose(tr);
      tr.held = null;
      this.landKill(item, an);
      this.say(`You take the ${an.name.toLowerCase()} out of ${whose} and set it again. That saves them the walk.`);
      try { this.tickAction(8); } catch (e) { console.warn('[snares] tick', e && e.message); }
      return { ok: true, item };
    },

    // ---- the map ----
    snaresOnMap() {
      const out = [];
      const tiles = (this.map && this.map.tiles) || [];
      for (let y = 0; y < tiles.length; y++) for (let x = 0; x < tiles[y].length; x++) {
        for (const tr of (tiles[y][x].traps || [])) {
          if (!tr.owner) out.push({ x, y, mine: true, recipeId: tr.recipeId });
          else if (tr.seen) {
            if (tr.owner === HOME) { // one mark for a line, however many wires stand there
              const holding = !!tr.held && tr.heldSeen === tr.held.day, one = out.find(m => m.owner === HOME && m.x === x && m.y === y);
              if (one) one.holding = one.holding || holding;
              else out.push({ x, y, mine: false, owner: HOME, ownerName: this._lineSetter(tr), holding });
              continue;
            }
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
      const aside = [], walks = this._villages().map(ov => ({ ov, route: this.lineRoute(ov) }));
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
          const thief = self.lineThief(spot.x, spot.y, walks), near = thief && thief.ov;
          if (near) {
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
        try { this.homeLineNight(); } catch (e) { console.warn('[snares] home line', e && e.message); }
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
