// @ontology
// system: landmarks
// description: Seeded points of interest on the home map (Steve 2026-11-15: "Random people and random locations should help this."). Each run places four or five landmarks on different tiles: always one den with a sleeping wave 1-2 guardian and a fixed hoard, plus a draw of wreck, buried cache, hidden spring, hermit's hut and old fire tower. They are found by walking onto the tile, or heard of from people (wayfarers, the hermit); once known they show on the map. Every landmark is a decision with a printed cost, never a passive hazard: the guardian sleeps until the bearer chooses to rouse it.
// provides:
//   - ensureLandmarks()
//   - landmarkAt(x, y)
//   - landmarkArrive(x, y)
//   - landmarkReveal(n, source, preferKind)
//   - landmarkChoices(id)
//   - landmarkAct(id, choiceId)
//   - landmarkHereActions()
//   - landmarkBadgeHTML(x, y)
//   - landmarkMapMarks() -> [{x, y, heard}]: the landmarks the bearer knows of and has not finished, for the dawn map (heard: told of, not yet seen); a finished one and one nobody told them of are left off
//   - landmarkCardText(x, y)
//   - landmarkRowWords(x, y) -> {say, idle} | null: what the dawn row says of a known landmark, only as the bearer knows it, and whether, as far as they know, it offers nothing today (a den with something else at its mouth when they were last there)
// rules:
//   - seeded_by_world: placement, kinds, guardian and hermit are pure functions of the world seed (varietyRand), never Math.random; the map generator's own stream is untouched (code: landmarks.js — ensureLandmarks)
//   - if_you_dont_know_it_doesnt_show: a landmark shows on the map only once found or told of; the den's guardian is unnamed until roused (code: landmarks.js — landmarkBadgeHTML, landmarkCardText)
//   - guardian_by_choice: the den's guardian is spawned only by the bearer's Rouse choice, on the bearer's tile, and keeps to its den (no wandering) (code: landmarks.js — landmarkAct 'rouse'; game.js wanderWorldMonsters skips lairOf)
//   - fixed_reward: each landmark's reward is authored in early-variety.json and paid once (code: landmarks.js — _lmGive)
//   - den_row_is_what_you_saw: the den's dawn row says only what the bearer has heard or seen ("something lives there" if only heard; what was at its mouth on the day they were last there); a den they last saw taken by something else goes behind places that offer something, and never leaves the list (code: landmarks.js — _lmSeeDen, landmarkRowWords; journeys.js explore)
//   - hoard_after_guardian: the hoard opens only when no monster bound to that den is alive (code: landmarks.js — landmarkChoices 'claim')
// consumes:
//   - state.pois, state.scholar.inventory, state.otherVillages
//   - Game.map.tiles, Game.map.worldSeed, Game.map.px, Game.map.py
//   - varietyRand(), wayfarerPerson(), wayfarerJoin(), markSeen(), spawnWorldMonster(), worldMonsters(), monsterAt(), addMaterial(), marketDeliveryEntry(), tickAction(), _evTakePlayerFoodKcal()
//   - travelTo() (wrapped: arrival discovers the landmark underfoot, and sees what is at a den's mouth)
//   - progDaily() (wrapped: landmarks placed on the first evening)
(function () {
  const S = globalThis.Scattering || {};
  const Game = S.Game;
  if (!Game) return;
  const esc = x => String(x == null ? '' : x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fill = (tpl, o) => String(tpl || '').replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));
  const DIRS = (dx, dy) => {
    const ns = dy < 0 ? 'north' : dy > 0 ? 'south' : '';
    const ew = dx < 0 ? 'west' : dx > 0 ? 'east' : '';
    return (ns + ew) || 'here';
  };
  const BAD_GUARDS = /catfish|heron|mosquito|tick|hummice|ducks|turtle|moth|glasswing/;

  const methods = {
    _lmData() { return ((this.data && this.data.earlyVariety) || {}).landmarks || null; },
    _lmKind(id) { return ((this._lmData() || {}).kinds || []).find(k => k.id === id) || null; },

    // ensureLandmarks: place this world's landmarks once (lazy, idempotent).
    ensureLandmarks() {
      const D = this._lmData();
      if (!D || !this.map || !this.map.tiles || !this.state) return [];
      const seed = (this.map.worldSeed >>> 0) || 1;
      if (Array.isArray(this.state.pois) && this.state.poisSeed === seed) return this.state.pois;
      const tiles = this.map.tiles;
      const busy = {};
      for (const ov of (this.state.otherVillages || [])) if (ov && ov.x != null) busy[ov.x + ',' + ov.y] = 1;
      const cand = [];
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
        const t = tiles[y] && tiles[y][x];
        const d = Math.abs(x - 4) + Math.abs(y - 4);
        if (!t || d < (D.minDist || 2) || d > (D.maxDist || 4)) continue;
        if (/haven|ruin|creek/.test(t.type) || busy[x + ',' + y]) continue;
        cand.push({ x, y, d, r: this.varietyRand('lmtile:' + x + ',' + y) });
      }
      cand.sort((a, b) => a.r - b.r);
      const kinds = (D.kinds || []).slice();
      const always = kinds.filter(k => k.always);
      const rest = kinds.filter(k => !k.always).map(k => ({ k, r: this.varietyRand('lmkind:' + k.id) })).sort((a, b) => a.r - b.r).map(o => o.k);
      const c = D.count || [4, 5];
      const n = c[0] + Math.floor(this.varietyRand('lmcount') * (c[1] - c[0] + 1));
      const chosen = always.concat(rest).slice(0, Math.max(n, always.length));
      const pois = [];
      const taken = {};
      for (const k of chosen) {
        const minD = k.id === 'lair' ? (D.lairMinDist || 3) : 0;
        const spot = cand.find(p => !taken[p.x + ',' + p.y] && p.d >= minD &&
          !pois.some(q => Math.max(Math.abs(q.x - p.x), Math.abs(q.y - p.y)) < 2));
        const pick = spot || cand.find(p => !taken[p.x + ',' + p.y] && p.d >= minD);
        if (!pick) continue;
        taken[pick.x + ',' + pick.y] = 1;
        const poi = { id: 'lm_' + k.id + '_' + pick.x + '_' + pick.y, kind: k.id, x: pick.x, y: pick.y, known: false, discoveredDay: null, done: false };
        if (k.id === 'lair') poi.guardian = this._lmPickGuardian(k);
        if (k.id === 'hermit' && this.wayfarerPerson) poi.person = this.wayfarerPerson('hermit');
        pois.push(poi);
      }
      this.state.pois = pois;
      this.state.poisSeed = seed;
      return pois;
    },

    _lmPickGuardian(k) {
      const waves = k.guardianWaves || [1, 2];
      const all = (this.data.monsters || []).filter(m => m && waves.indexOf(m.wave || 1) >= 0 && (m.size || 1) === 1 &&
        Array.isArray(m.hp) && m.hp[0] >= 40 && !BAD_GUARDS.test(m.id));
      let biome = null;
      try { biome = (this.biome() || {}).id; } catch (e) { console.warn('[landmarks] biome', e && e.message); }
      const local = all.filter(m => !m.biomes || !m.biomes.length || m.biomes.indexOf(biome) >= 0);
      const pool = local.length ? local : all;
      if (!pool.length) return null;
      return pool[Math.floor(this.varietyRand('lmguard') * pool.length)].id;
    },

    landmarkAt(x, y) {
      const pois = this.ensureLandmarks();
      return pois.find(p => p.x === x && p.y === y) || null;
    },

    landmarkArrive(x, y) {
      const p = this.landmarkAt(x, y);
      if (!p || p.discoveredDay) return null;
      const k = this._lmKind(p.kind) || {};
      p.known = true;
      p.discoveredDay = ((this.state.scholar || {}).day) || 1;
      let found = k.found || 'Something here is worth a second look.';
      if (p.kind === 'hermit' && p.person) found += ` A voice from the doorway: "${p.person.name.split(' ')[0]}. And you're standing on my beans."`;
      this.say('📍 ' + found);
      try { if (this.journalNote) this.journalNote('place', p.id, `Found ${k.name || 'a landmark'}, ${DIRS(x - 4, y - 4)} of Haven.`); } catch (e) { console.warn('[landmarks] journal', e && e.message); }
      return p;
    },

    // landmarkReveal(n, source, preferKind): someone tells you where things are.
    landmarkReveal(n, source, preferKind) {
      const pois = this.ensureLandmarks().filter(p => !p.known);
      if (!pois.length) return 0;
      pois.sort((a, b) => ((b.kind === preferKind) - (a.kind === preferKind)) || (this.varietyRand('lmrev:' + a.id) - this.varietyRand('lmrev:' + b.id)));
      let told = 0;
      for (const p of pois.slice(0, n)) {
        const k = this._lmKind(p.kind) || {};
        p.known = true; p.rumorDay = ((this.state.scholar || {}).day) || 1; p.rumorBy = source || null;
        try { if (this.markSeen) this.markSeen(p.x, p.y, 'shared', source || null); } catch (e) { console.warn('[landmarks] markSeen', e && e.message); }
        const d = Math.abs(p.x - 4) + Math.abs(p.y - 4);
        this.say(`🗺️ ${source || 'Someone'} tells you about ${k.name || 'a place'} ${DIRS(p.x - 4, p.y - 4)} of Haven, ${d} tile${d === 1 ? '' : 's'} out.${p.kind === 'lair' ? ' "Whatever bit me sleeps there. Don\'t wake it unless you mean it."' : ''} (Marked on your map.)`);
        told++;
      }
      return told;
    },

    landmarkChoices(id) {
      const p = (this.ensureLandmarks() || []).find(q => q.id === id);
      if (!p || !p.discoveredDay) return [];
      const k = this._lmKind(p.kind) || {};
      const out = [];
      if (p.done) return out;
      if (p.kind === 'wreck' || p.kind === 'cache') out.push({ id: 'search', label: `🔎 Search ${k.name} (${this.timeWords(128)})`, ok: true });
      else if (p.kind === 'spring') out.push({ id: 'clear', label: `💧 Clear the spring basin (${this.timeWords(128)})`, ok: true });
      else if (p.kind === 'watchtower') out.push({ id: 'climb', label: `🗼 Climb the tower and map the land (${this.timeWords(128)})`, ok: true });
      else if (p.kind === 'hermit') {
        if (!p.talked) out.push({ id: 'talk', label: `🍲 Share food with ${p.person ? p.person.name.split(' ')[0] : 'the hermit'} (~${k.meal || 200} kcal from your pack)`, ok: true });
        if (!p.asked && p.person) {
          const room = this._wfRoom ? this._wfRoom() : 0;
          out.push({ id: 'invite', label: 'Invite them to Haven', ok: room >= 1, why: room >= 1 ? '' : 'No roof to spare at Haven. Build a shelter first.' });
        }
      } else if (p.kind === 'lair') {
        const alive = this.worldMonsters().some(m => m.lairOf === p.id);
        if (!p.roused) out.push({ id: 'rouse', label: '⚔️ Rouse what sleeps in the den (a fight)', ok: !this.monsterAt(p.x, p.y), why: 'Something else is already here.' });
        else if (!alive) out.push({ id: 'claim', label: '🦴 Take the hoard', ok: true });
      }
      return out;
    },

    landmarkHereActions() {
      try {
        if (!this.map) return [];
        const p = this.landmarkAt(this.map.px, this.map.py);
        if (!p) return [];
        return this.landmarkChoices(p.id).map(c => Object.assign({ poi: p.id }, c));
      } catch (e) { console.warn('[landmarks] here', e && e.message); return []; }
    },

    _lmGive(rw, label) {
      const s = this.state.scholar;
      s.inventory = s.inventory || [];
      const got = [];
      if (rw.food) {
        const units = Math.max(1, Math.round(rw.food / 300));
        s.inventory.push({ name: label || 'Cached food', units, kcalEach: 300, kg: 0.15, spoilDay: (s.day || 1) + 30,
          safe: true, edible: true, unit: 'ration', foodKind: 'meat', foodState: 'preserved', fromLandmark: true });
        got.push(`${units * 300} kcal of preserved food`);
      }
      for (const id of (rw.items || [])) {
        const e = this.marketDeliveryEntry ? this.marketDeliveryEntry(id) : null;
        if (!e) continue;
        delete e.marketBought; e.fromLandmark = true;
        s.inventory.push(e);
        got.push(e.name);
      }
      for (const [mat, n] of Object.entries(rw.materials || {})) {
        try { if (this.addMaterial && this.addMaterial(mat, n) > 0) got.push(`${n} ${mat}`); } catch (e) { console.warn('[landmarks] material', e && e.message); }
      }
      return got;
    },

    landmarkAct(id, choiceId) {
      const p = (this.ensureLandmarks() || []).find(q => q.id === id);
      if (!p) return null;
      if (!this.map || this.map.px !== p.x || this.map.py !== p.y) { this.say('You have to be there.'); return { ok: false, why: 'away' }; }
      const c = this.landmarkChoices(id).find(x => x.id === choiceId);
      if (!c) return null;
      if (!c.ok) { this.say(c.why || 'Not now.'); return { ok: false, why: c.why }; }
      const k = this._lmKind(p.kind) || {};
      const day = ((this.state.scholar || {}).day) || 1;
      const tick = () => { try { this.tickAction(128); } catch (e) { console.warn('[landmarks] tick', e && e.message); } };
      if (choiceId === 'search') {
        tick();
        const got = this._lmGive(k.reward || {}, 'Salvage');
        this.say(`${k.rewardText || 'You search it.'} (${got.join(', ') || 'nothing usable'}.)`);
        p.done = true; p.doneDay = day;
        return { ok: true, got };
      }
      if (choiceId === 'clear') {
        tick();
        const t = this.map.tiles[p.y][p.x];
        const st = ((k.spring || {}).stock) || 3;
        t.maxStock = Math.max(t.maxStock || 1, st); t.stock = Math.max(t.stock || 0, st); t.spring = true;
        this.say(k.rewardText || 'The spring runs clear.');
        p.done = true; p.doneDay = day;
        return { ok: true };
      }
      if (choiceId === 'climb') {
        tick();
        let n = 0;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          const x = p.x + dx, y = p.y + dy;
          if (x < 0 || y < 0 || x > 8 || y > 8) continue;
          const seen = ((this.state.scholar.seenTiles || {})[x + ',' + y]);
          if (!seen) { try { this.markSeen(x, y, 'shared', 'the fire tower'); n++; } catch (e) { console.warn('[landmarks] tower', e && e.message); } }
        }
        let near = 0;
        for (const q of this.state.pois) {
          if (!q.known && Math.max(Math.abs(q.x - p.x), Math.abs(q.y - p.y)) <= 2) { q.known = true; q.rumorDay = day; q.rumorBy = 'the fire tower'; near++; }
        }
        this.say(`${k.rewardText || 'You climb.'} (${n} new tile${n === 1 ? '' : 's'} on your map${near ? `; you spot ${near} landmark${near === 1 ? '' : 's'} from up here` : ''}.)`);
        p.done = true; p.doneDay = day;
        return { ok: true, mapped: n, spotted: near };
      }
      if (choiceId === 'talk') {
        const want = k.meal || 200;
        const paid = this._evTakePlayerFoodKcal ? this._evTakePlayerFoodKcal(want) : 0;
        p.talked = true;
        const nm = p.person ? p.person.name.split(' ')[0] : 'The hermit';
        if (paid >= want) {
          this.say(fill(k.talkText || '{name} talks.', { name: nm }));
          const told = this.landmarkReveal(3, nm, null);
          if (!told) this.say(`"You've already found everything I know of," ${nm} says, almost impressed.`);
        } else {
          this.say(`You have ${paid} kcal to offer. ${nm} takes it, and tells you one thing: where to look.`);
          this.landmarkReveal(1, nm, null);
        }
        return { ok: true, paid };
      }
      if (choiceId === 'invite') {
        p.asked = true;
        const yes = p.talked && this.varietyRand('lmhermit:' + p.id) < 0.6;
        const nm = p.person.name.split(' ')[0];
        if (yes) {
          this.say(fill(k.inviteYes || '{name} comes.', { name: nm }));
          const joined = this.wayfarerJoin ? this.wayfarerJoin([p.person]) : 0;
          p.done = true; p.doneDay = day;
          return { ok: true, joined };
        }
        this.say(p.talked ? fill(k.inviteNo || '{name} stays.', { name: nm }) : `${nm} squints at you. "I don't know you. Sit and eat with me first, then ask."`);
        if (!p.talked) p.asked = false; // they want to know you first; the ask stays open
        return { ok: true, joined: 0 };
      }
      if (choiceId === 'rouse') {
        const def = (this.data.monsters || []).find(m => m.id === p.guardian);
        if (!def) { this.say('The den is empty — whatever lived here is long gone.'); p.roused = true; return { ok: true, empty: true }; }
        p.roused = true; p.rousedDay = day;
        const mon = this.spawnWorldMonster(def, p.x, p.y, { lairOf: p.id, wave: def.wave || 1 });
        const nm = this._lmGuardName(def.id);
        this.say(`You kick a stone into the dark. The breathing stops. Then ${nm} comes out of the den, and it is awake, and it is between you and the hoard.`);
        return { ok: true, monster: mon && mon.id };
      }
      if (choiceId === 'claim') {
        const got = this._lmGive(k.hoard || {}, 'Den-cached meat');
        this.say(`${k.hoardText || 'You take the hoard.'} (${got.join(', ')}.)`);
        p.done = true; p.doneDay = day;
        return { ok: true, got };
      }
      return null;
    },

    // _lmGuardName(mid, cap): a den's guardian as a noun inside a sentence,
    // as the bearer knows it: its name, "the toad like a war drum", or
    // "something" when its descriptor is a sentence of its own ("a single
    // eye in the dark. it has been watching for a while." made "Then a
    // single eye in the dark. it has been watching for a while. comes out of
    // the den"). monsterNoun + articlePhrase, the game's sentence-safe pair.
    _lmGuardName(mid, cap) {
      let nm = 'something';
      try {
        const n = this.monsterNoun ? this.monsterNoun(mid) : 'something';
        nm = /^something\b/i.test(n) ? n : (this.articlePhrase ? this.articlePhrase(n) : n);
      } catch (e) { console.warn('[landmarks] name', e && e.message); }
      return cap ? nm.charAt(0).toUpperCase() + nm.slice(1) : nm;
    },

    // The dawn map's marks (playloop.js mapSVG): only what the bearer knows
    // of, and only while it still offers something (a finished one is done).
    landmarkMapMarks() {
      const pois = (this.state && this.state.pois) || [];
      return pois.filter(p => p && p.known && !p.done).map(p => ({ x: p.x, y: p.y, heard: !p.discoveredDay }));
    },

    landmarkBadgeHTML(x, y) {
      const pois = (this.state && this.state.pois) || [];
      const p = pois.find(q => q.x === x && q.y === y);
      if (!p || !p.known) return '';
      const k = this._lmKind(p.kind) || {};
      const g = p.discoveredDay ? (p.done ? '✓' : (k.glyph || '❖')) : '?';
      return `<span class="lm-badge" title="${esc(this.landmarkCardText(x, y))}" style="position:absolute;right:2px;top:1px;font-size:12px;line-height:1;pointer-events:none;${p.done ? 'opacity:.55' : ''}">${g}</span>`;
    },

    landmarkCardText(x, y) {
      const pois = (this.state && this.state.pois) || [];
      const p = pois.find(q => q.x === x && q.y === y);
      if (!p || !p.known) return '';
      const k = this._lmKind(p.kind) || {};
      if (!p.discoveredDay) return `Heard of: ${k.name || 'something'} here${p.rumorBy ? ` (from ${p.rumorBy})` : ''}. Walk there to see it.`;
      if (p.done) return `${this.capFirst ? this.capFirst(k.name || 'a landmark') : k.name}: done.`;
      if (p.kind === 'lair') {
        if (!p.roused) return 'A den. Something big sleeps there.';
        const alive = (this.worldMonsters() || []).some(m => m.lairOf === p.id);
        return alive ? `A den. ${this._lmGuardName(p.guardian, true)} guards it.` : 'A den. Its guardian is gone; the hoard is there for the taking.';
      }
      if (p.kind === 'hermit' && p.person) return `${p.person.name}'s hut.`;
      return this.capFirst ? this.capFirst(k.name || 'a landmark') + '.' : (k.name || '');
    },

    // What the bearer saw at a den on arriving there: something other than
    // its own sleeper at its mouth (Rouse refused), or the mouth clear. Kept
    // until they are there again; nobody tells them when it moves on.
    _lmSeeDen(x, y) {
      const p = this.landmarkAt(x, y);
      if (!p || p.kind !== 'lair' || !p.discoveredDay || p.done || p.roused) return;
      const m = this.monsterAt ? this.monsterAt(x, y) : null;
      if (m && m.lairOf !== p.id) p.blockSeen = { day: ((this.state.scholar || {}).day) || 1, mon: m.id };
      else delete p.blockSeen;
    },

    // landmarkRowWords(x, y): the dawn row's words for a known landmark, as
    // the bearer knows it ("If you don't know, it doesn't show"), and idle:
    // true when what they last saw there means it offers nothing today.
    landmarkRowWords(x, y) {
      const p = this.landmarkAt(x, y);
      if (!p || !p.known || p.done) return null;
      const k = this._lmKind(p.kind) || {};
      const nm = k.name || 'something you found';
      if (!p.discoveredDay) return { say: p.kind === 'lair' ? `${nm}, heard of: something lives there` : `${nm}, heard of`, idle: false };
      if (p.kind !== 'lair') return { say: `${nm}, not yet worked`, idle: false };
      if (!p.roused && p.blockSeen) {
        const who = this._lmGuardName(p.blockSeen.mon);
        return { say: `${nm}: ${who} was at its mouth, day ${p.blockSeen.day}`, idle: true };
      }
      if (!p.roused) return { say: `${nm}: something big sleeps there`, idle: false };
      const card = this.landmarkCardText(x, y).replace(/^A den\. /, '').replace(/^(Its|The|Something) /, (m, w) => w.toLowerCase() + ' ');
      return { say: `${nm}: ${card.replace(/\.$/, '')}`, idle: false };
    },
  };

  Object.assign(Game, methods);

  // Place the world's landmarks on the first evening, so the hermit's
  // identity is settled before the road starts handing out names.
  try {
    const _progDaily = Game.progDaily;
    Game.progDaily = function () {
      try { this.ensureLandmarks(); } catch (e) { console.warn('[landmarks] ensure', e && e.message); }
      return _progDaily ? _progDaily.apply(this, arguments) : undefined;
    };
  } catch (e) { console.warn('[landmarks] wrap progDaily', e && e.message); }

  // Arrival discovers what's underfoot. Same arrival-only rule as party.js.
  try {
    const _travelTo = Game.travelTo;
    Game.travelTo = function (x, y) {
      const r = _travelTo.apply(this, arguments);
      try { if (this.map && this.map.px === x && this.map.py === y && !this.over) { this.landmarkArrive(x, y); this._lmSeeDen(x, y); } } catch (e) { console.warn('[landmarks] arrive', e && e.message); }
      return r;
    };
  } catch (e) { console.warn('[landmarks] wrap travelTo', e && e.message); }
})();
