// @ontology
// system: held-places
// description: Some places start held by a resident monster (Steve 2026-12-16:
//   "Some places need to basically be unlocked by defeating monsters, then
//   replaced by the usual probability of spawn on that place. This allows
//   scouting  or intel mechanics to have a real use. And just because you
//   find a monster at a place doesn't mean there aren't ways to stealth
//   around it, but sometimes you alert it to your presence and it aggro a
//   you."). Built from what the world has: the den guardian's "keeps to its
//   den" and "hoard after guardian" (landmarks.js), monsters.json's
//   territorial residents, their activity hours and stealth profile
//   (fieldFights.js awareness), the place's own forage plant, fish and ruin
//   salvage, the standoff's moves (standoff.js), survivor accounts
//   (journeys.js) and the fire's tellings (placeLore.js). A held place's
//   best yield (its prize: the old stand, the deep pool, the sealed cellar)
//   opens only once its holder is beaten, by you, a villager, or another
//   haven; after that the place's ordinary spawn chance applies.
// provides:
//   - heldEnsure() -> [place]: this world's held places, placed once from the world seed
//   - heldPlaceAt(x, y) -> place | null (engine truth; never drawn from directly)
//   - heldKnown(x, y) -> null | {state:'held'|'clear'|'open', mid, name, prize, how, who, day}: what the player knows of it
//   - heldHereActions() -> [{held, id, label, why, ok, risky, alert}]: the choices this held place offers (creep in, fight for it, take, scout the next stop)
//   - heldAct(heldId, choiceId) -> {ok, ...}: creep | fight | take | scout
//   - heldAlert(mode) -> {p, priced, word}: the chance the holder here hears you ('creep' in, or 'slip' past)
//   - heldScout(x, y) -> {ok, state}: look over a neighbouring place from here
//   - heldRouteNote(plan) -> text | '': what you know of held ground on a route
//   - heldMapMarks() -> [{x, y, state, name}]: known held and cleared places, for the map
//   - heldHearFire() -> [{who, x, y, kind}]: villagers home at the fire tell what held ground they met
//   - heldReport() -> {places, cleared, by, intel, stealth, scouts, takes}: measurement read
// rules:
//   - holders_keep_their_ground: a holder is a world monster only while someone (the bearer, a villager) stands on its place; otherwise it rests in state.held, never wandering, never drafted into raids, never counted against the roaming cap, never following the bearer off its ground (code: materialize/rest around travelTo and villagerMonsterTick; settle)
//   - beaten_opens_it: the prize is taken whole only once the holder is beaten (tbEnd 'won', a villager's vKill, another haven's kill); a flee or a loss puts the holder back with its wounds (startCombat worldOrigin, as titans hold their ground)
//   - ordinary_after: once cleared the place's holder never comes back; checkEncounter's own spawn chance applies there again
//   - if_you_dont_know_it_doesnt_show: whether a place is held, and by what, is known only from seeing it, scouting it, a villager home at the fire, or a neighbour's word; heldKnown reads state.held.intel only (code: heldKnown, heldMapMarks, heldRouteNote)
//   - stealth_is_a_real_roll: creeping in or slipping past rolls the existing stealth profile (fieldFights awareness: speed, notice range, size, behaviour) against the bearer's quiet (Soft Step, Stalk), tracking and the holder's hours; alerted, it attacks through startCombat
//   - priced_once_known: the alert chance is shown as a number only after you have survived this kind of monster (a fought or met account anywhere); before that the choice says only that it may hear you
//   - learned_reward: a take is a placeLore account like any haul (placeTellYield)
// consumes:
//   - Game.data.earlyVariety.held (src/data/early-variety.json)
//   - varietyRand, ensureLandmarks, spawnWorldMonster, removeWorldMonster, worldMonsters, monsterAt, worldMonsterCap (wrapped), travelTo (wrapped), villagerMonsterTick (wrapped), resolveWildMonsterEncounter (wrapped), startCombat (wrapped), tbEnd (wrapped), standoffTryLeave/standoffRead/standoffGoPlan (wrapped), placeLoreHearFire/sleep (wrapped), endDay (wrapped), journeyKinds (wrapped), landmarkAct (wrapped: the fire tower)
//   - standoffRead, standoffLeave, startCombat, genDetail, cellProps, npcsOnNode, getPerson, displayName, monsterDisplayName, monsterNoun, markSeen, mapSeen, tickAction, modTarget, abilityLevel, agencyOf, isNight, bountyFor, regionFish, foodForageItem, foodCarcass, plantKnown, _lmGive, placeTellYield, fieldFight, knowsVillage, journeyPlanTo, journeyPlaceName, isSafeTile, tileAt
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S || !S.Game) return;
  const G = S.Game;
  const warn = (where, e) => console.warn('[held] ' + where, e);
  // The standoff's own read, before this file prices it (no recursion).
  let rawRead = null;
  const readSd = () => { try { return (rawRead || G.standoffRead).call(G); } catch (e) { warn('standoff', e); return null; } };

  const BAD = /glasswing|mosquito|tick|hummice|catfish/;
  const FALLBACK = {
    count: [3, 4], minDist: 2, maxDist: 5, spacing: 2, waves: [1, 2], behaviors: ['territorial'],
    creepShare: 0.4, havenTry: 0.08, havenReach: 2,
    stealth: { base: 0.35, slip: 0.15, offHours: 0.15, cover: 0.15, min: 0.05, max: 0.95 },
    scout: { ticks: 32, kcal: 40 }, creep: { ticks: 32, kcal: 60 }, take: { ticks: 64 },
    kinds: [],
  };
  function cfg() {
    const c = ((G.data && G.data.earlyVariety) || {}).held;
    return c ? Object.assign({}, FALLBACK, c, { stealth: Object.assign({}, FALLBACK.stealth, c.stealth || {}) }) : null;
  }
  function day() { return (G.state && G.state.scholar && G.state.scholar.day) || 0; }
  function st() {
    const s = G.state;
    if (!s.held) s.held = { seed: null, places: [], intel: {}, tells: [], log: { creeps: 0, creepAlerts: 0, slips: 0, slipAlerts: 0, scouts: 0, takes: 0, takeKcal: 0, creepKcal: 0 } };
    return s.held;
  }
  const kindOf = (p) => ((cfg() || {}).kinds || []).find(k => k.id === p.kind) || {};
  const mdefOf = (id) => (G.data.monsters || []).find(m => m.id === id) || null;
  const cap = (t) => { t = String(t || ''); return t.charAt(0).toUpperCase() + t.slice(1); };
  const home = () => { const v = G.state.village || {}; return { x: v.px ?? 4, y: v.py ?? 4 }; };

  // ---------- placing the world's held places (seeded, once) ----------
  function pickHolder(k, used) {
    const C = cfg();
    let biome = null;
    try { biome = (G.biome() || {}).id; } catch (e) { warn('biome', e); }
    const all = (G.data.monsters || []).filter(m => m && (C.waves || [1]).indexOf(m.wave || 1) >= 0 && (m.size || 1) <= 2 &&
      Array.isArray(m.hp) && m.hp[0] >= 40 && !BAD.test(m.id) && !m.titan && !m.campaign &&
      (C.behaviors || ['territorial']).indexOf(m.behavior) >= 0);
    const local = all.filter(m => !m.biomes || !m.biomes.length || m.biomes.indexOf(biome) >= 0);
    let pool = local.length ? local : all;
    // Fit to the place: a pool is held by something that lives by water.
    if (k.water) { const wet = pool.filter(m => m.waterAffinity === 'near' || m.waterAffinity === 'in'); if (wet.length) pool = wet; }
    else { const dry = pool.filter(m => !m.waterAffinity); if (dry.length) pool = dry; }
    const fresh = pool.filter(m => !used[m.id]);
    if (fresh.length) pool = fresh;
    if (!pool.length) return null;
    return pool[Math.floor(G.varietyRand('heldguard:' + k.id) * pool.length)];
  }

  function heldEnsure() {
    const C = cfg();
    if (!C || !G.map || !G.map.tiles || !G.state) return [];
    const H = st();
    const seed = (G.map.worldSeed >>> 0) || 1;
    if (H.seed === seed) return H.places;
    const tiles = G.map.tiles, h = home();
    const busy = {};
    for (const ov of (G.state.otherVillages || [])) if (ov && ov.x != null) busy[ov.x + ',' + ov.y] = 1;
    try { for (const p of (G.ensureLandmarks ? G.ensureLandmarks() : [])) busy[p.x + ',' + p.y] = 1; } catch (e) { warn('landmarks', e); }
    const cand = [];
    for (let y = 0; y < tiles.length; y++) for (let x = 0; x < (tiles[y] || []).length; x++) {
      const t = tiles[y][x];
      const d = Math.abs(x - h.x) + Math.abs(y - h.y);
      if (!t || d < C.minDist || d > C.maxDist || busy[x + ',' + y]) continue;
      if (G.isSafeTile && G.isSafeTile(x, y)) continue;
      cand.push({ x, y, d, type: t.type, r: G.varietyRand('heldtile:' + x + ',' + y) });
    }
    cand.sort((a, b) => a.r - b.r);
    const kinds = (C.kinds || []).map(k => ({ k, r: G.varietyRand('heldkind:' + k.id) })).sort((a, b) => a.r - b.r).map(o => o.k);
    const n = C.count[0] + Math.floor(G.varietyRand('heldcount') * (C.count[1] - C.count[0] + 1));
    const places = [], used = {};
    for (let i = 0; places.length < n && i < kinds.length * 2; i++) {
      const k = kinds[i % kinds.length];
      const spot = cand.find(c => (k.types || []).indexOf(c.type) >= 0 && !places.some(q => Math.max(Math.abs(q.x - c.x), Math.abs(q.y - c.y)) < C.spacing));
      if (!spot) continue;
      const def = pickHolder(k, used);
      if (!def) continue;
      used[def.id] = 1;
      const hp = def.hp[0] + Math.floor(G.varietyRand('heldhp:' + spot.x + ',' + spot.y) * (def.hp[1] - def.hp[0] + 1));
      const mx = 2 + Math.floor(G.varietyRand('heldmx:' + spot.x + ',' + spot.y) * 5);
      const my = 2 + Math.floor(G.varietyRand('heldmy:' + spot.x + ',' + spot.y) * 5);
      places.push({
        id: 'held_' + k.id + '_' + spot.x + '_' + spot.y, kind: k.id, x: spot.x, y: spot.y,
        holder: { id: def.id, hp, maxHp: hp, mx, my, wave: def.wave || 1 },
        prize: { left: 1, takenDay: null }, cleared: null, met: 0,
      });
    }
    H.places = places; H.seed = seed;
    return places;
  }
  const placeAt = (x, y) => heldEnsure().find(p => p.x === x && p.y === y) || null;
  const byId = (id) => heldEnsure().find(p => p.id === id) || null;
  const liveHolder = (p) => p && !p.cleared ? (G.worldMonsters().find(m => m.holds === p.id) || null) : null;

  // ---------- the holder keeps its ground ----------
  // Put the holder on its place (someone is there to meet it).
  function materialize(p) {
    if (!p || p.cleared) return null;
    const have = liveHolder(p);
    if (have) return have;
    if (G.tbfight && !G.tbfight.over && G.tbfight.worldOrigin && G.tbfight.worldOrigin.holds === p.id) return null; // in a fight now
    const other = G.monsterAt(p.x, p.y);
    if (other) return null; // something else is on its ground right now; it waits
    const def = mdefOf(p.holder.id);
    if (!def) return null;
    return G.spawnWorldMonster(def, p.x, p.y, {
      mx: p.holder.mx, my: p.holder.my, hp: p.holder.hp, maxHp: p.holder.maxHp, wave: p.holder.wave,
      holds: p.id, lairOf: p.id,
    });
  }
  // Nobody there: the holder rests on its ground, out of the roaming world.
  function rest(p, m) {
    m = m || liveHolder(p);
    if (!m) return;
    p.holder.hp = Math.max(1, Math.round(m.hp || p.holder.hp));
    G.removeWorldMonster(m);
  }
  function occupied(p) {
    if (G.map.px === p.x && G.map.py === p.y) return true;
    try { if ((G.npcsOnNode(p.x, p.y) || []).length) return true; } catch (e) { warn('npcsOnNode', e); }
    return false;
  }
  function settle() {
    try {
      const fight = G.tbfight && !G.tbfight.over;
      for (const p of heldEnsure()) {
        const m = liveHolder(p);
        if (m && !occupied(p) && !fight) rest(p, m);
      }
    } catch (e) { warn('settle', e); }
  }
  function clearPlace(p, by, how, who) {
    if (!p || p.cleared) return;
    p.cleared = { day: day(), by: by || null, how, who: who || null };
    const m = liveHolder(p);
    if (m) G.removeWorldMonster(m);
  }

  // ---------- what the player knows ----------
  function intel() { return st().intel; }
  function learn(p, state, how, who) {
    const I = intel();
    const prev = I[p.id];
    I[p.id] = { state, mid: state === 'open' ? null : p.holder.id, how, who: who || null, day: day(), x: p.x, y: p.y };
    return !prev || prev.state !== state;
  }
  function learnOpen(x, y, how) {
    // Scouted or seen ground that nobody holds: known open.
    const I = intel(), k = 'open_' + x + '_' + y;
    I[k] = { state: 'open', mid: null, how, day: day(), x, y };
  }
  function prizeName(p) { return kindOf(p).name || 'the best of it'; }
  function heldKnown(x, y) {
    const I = intel();
    let best = null;
    for (const k of Object.keys(I)) { const r = I[k]; if (r.x === x && r.y === y && (!best || r.day >= best.day)) best = r; }
    if (!best) return null;
    const p = best.state === 'open' ? null : placeAt(x, y);
    const name = best.mid ? String((G.monsterDisplayName && G.monsterDisplayName(best.mid)) || 'something').replace(/\.+$/, '') : null;
    return { state: best.state, mid: best.mid, name, prize: p ? prizeName(p) : null, how: best.how, who: best.who, day: best.day, id: p ? p.id : null };
  }
  // You have lived through this kind of monster somewhere: its ears are known.
  function priced(mid) {
    const all = G.state.placeAccounts || {};
    for (const k of Object.keys(all)) for (const a of (all[k] || [])) if (a && a.id === mid && (a.kind === 'fought' || a.kind === 'met')) return true;
    return false;
  }

  // ---------- stealth ----------
  // The awareness check fieldFights.js runs for villagers (speed, notice
  // range, size, behaviour against tracking), for the bearer: quiet (Soft
  // Step, Stalk), tracking, the holder's off hours, and cover.
  function heldAlert(mode) {
    const C = cfg();
    const m = G.playerMonster && G.playerMonster();
    if (!C || !m || !m.holds) return null;
    const mdef = mdefOf(m.id) || {};
    const T = C.stealth;
    let tracking = 0;
    try { tracking = (((G.agencyOf && G.agencyOf(G.villagerId)) || {}).xp || {})[G.villagerId]?.tracking || 0; } catch (e) { warn('tracking', e); }
    try { tracking += 10 * ((G.abilityLevel && G.abilityLevel('tracker')) || 0); } catch (e) { warn('tracker', e); }
    const beh = { ambush: -0.15, pack: -0.10, swarm: -0.05, snake: -0.05, territorial: 0.05, curious: 0.05, drifter: 0.10 }[mdef.behavior || 'territorial'] || 0;
    const notice = (mdef.encounter && mdef.encounter.noticeRange) || 5;
    let evade = T.base + Math.min(0.30, tracking * 0.01) + beh - 0.02 * (mdef.speed || 3) - 0.03 * notice + 0.05 * (mdef.size || 1);
    let quiet = 0;
    try { quiet = Math.max(0, 1 - G.modTarget('travel.encounter_chance', 1)) + G.modTarget('stealth.move_silent', 0, {}); } catch (e) { warn('quiet', e); }
    evade += 0.5 * Math.max(0, Math.min(0.9, quiet));
    try { evade += G.modTarget('monster.detect_chance', 0); } catch (e) { warn('detect', e); }
    // Its hours: a day creature at night, a night creature by day, dozes.
    const part = G.dayPart || 0, act = mdef.activity || 'diurnal';
    const off = (act === 'diurnal' && part === 3) || (act === 'nocturnal' && part <= 1) || (act === 'crepuscular' && (part === 1 || part === 3));
    if (off) evade += T.offHours;
    let aware = null;
    const sd0 = readSd();
    aware = sd0 ? sd0.aware : null;
    if (aware === 'lost') evade += T.cover;
    if (mode === 'slip') evade += T.slip;
    const p = Math.max(T.min, Math.min(T.max, 1 - evade));
    const known = priced(m.id);
    const n = Math.max(2, Math.round(1 / p));
    const word = !known ? 'It may hear you' : p >= 0.6 ? `Likely heard · ${Math.round(p * 10)} in 10` : p >= 0.4 ? `Even odds it hears you` : `1 in ${n} it hears you`;
    return { p, priced: known, word, off, aware };
  }
  function roll() { return Math.random(); }
  // The two are close when it hears you: creeping in, you are at its side;
  // slipping away, it crosses its ground to you. (A holder does not chase
  // off its ground, so a fight opened across the clearing would end before
  // it began: the fight's own disengage rule.)
  function closeIn(fromX, fromY, toX, toY) {
    let best = null, bd = 1e9;
    try {
      const detail = G.genDetail(G.map.px, G.map.py);
      for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const nx = toX + dx, ny = toY + dy;
        if (nx < 0 || ny < 0 || !detail[ny] || detail[ny][nx] == null) continue;
        if (G.cellProps(detail[ny][nx]).blocks) continue;
        const d = Math.max(Math.abs(nx - fromX), Math.abs(ny - fromY));
        if (d < bd) { bd = d; best = { x: nx, y: ny }; }
      }
    } catch (e) { warn('close in', e); }
    return best;
  }
  function alerted(m, mode) {
    const noun = (G.monsterNoun && G.monsterNoun(m.id)) || 'it';
    const nn = /^something\b/i.test(noun) ? noun : 'the ' + noun.replace(/^the\s+/i, '');
    G.say(mode === 'slip' ? `A stick cracks under you. ${cap(nn)} turns — and comes for you.` : `You get too close. ${cap(nn)} hears you, and comes for you.`);
    try { m.stance = 'territorial'; m.warned = true; m.noticed = true; } catch (e) { warn('stance', e); }
    const s = G.state.scholar;
    if (s.mx != null && m.mx != null) {
      if (mode === 'slip') { const c = closeIn(m.mx, m.my, s.mx, s.my); if (c) { m.mx = c.x; m.my = c.y; } }
      else { const c = closeIn(s.mx, s.my, m.mx, m.my); if (c) { s.mx = c.x; s.my = c.y; } }
    }
    G.startCombat(m.id);
  }

  // ---------- the prize ----------
  function prizeKcal(k) {
    const L = (G.data.placeLore && G.data.placeLore.levels && G.data.placeLore.levels.forage) || [308, 630, 1260];
    return Math.round((k.prize && k.prize.rich ? k.prize.rich : 2) * L[2]);
  }
  function refill(p) {
    const k = kindOf(p);
    if (p.prize.left < 1 && k.refillDays > 0 && p.prize.takenDay != null && day() - p.prize.takenDay >= k.refillDays) p.prize.left = 1;
  }
  // Give a share of the prize into the pack: real items, as a forage, a
  // catch or a search would bring them. kcal is the truth (for measuring);
  // seen is what the bearer can tell of it ("If you don't know, it doesn't
  // show": unknown plants are handfuls, a carcass is its weight).
  function give(p, share) {
    const k = kindOf(p), s = G.state.scholar, d = day();
    s.inventory = s.inventory || [];
    const pz = k.prize || {};
    const out = { kcal: 0, items: {}, seen: '', lore: { kcal: 0 } };
    if (pz.kind === 'plant') {
      let pid = null;
      try { const b = G.bountyFor && G.bountyFor(p.x, p.y); pid = b && b.favored; } catch (e) { warn('bounty', e); }
      let plant = (G.data.plants || []).find(q => q.id === pid);
      if (!plant || !(plant.caloriesPerUnit > 0)) {
        const fl = (G.regionFlora && G.regionFlora()) || {};
        plant = (G.data.plants || []).find(q => q.id === (fl.bushes || [])[0]) || (G.data.plants || []).find(q => q.caloriesPerUnit > 0);
      }
      if (!plant) return out;
      const units = Math.max(1, Math.round(prizeKcal(k) * share / plant.caloriesPerUnit));
      const isKnown = G.plantKnown ? !!G.plantKnown(plant.id) : true;
      const item = G.foodForageItem(plant, isKnown, units, units * plant.caloriesPerUnit, d);
      s.inventory.push(item);
      out.items[item.name] = units;
      out.kcal = units * plant.caloriesPerUnit;
      if (item.edible && item.kcalEach > 0) { out.lore = { kcal: out.kcal }; out.seen = `about ${Math.round(out.kcal / 10) * 10} kcal`; }
      else { out.lore = { units }; const unit = String(plant.unit || 'handful'); out.seen = `${units} ${units === 1 ? unit : unit.replace(/^(\w+)/, w => /s$/.test(w) ? w : w + 's')}, ${String(item.name || 'something you cannot name')}`; }
    } else if (pz.kind === 'fish') {
      const fish = (G.regionFish ? G.regionFish() : ['bluegill']).map(id => (G.data.animals || []).find(a => a.id === id)).filter(Boolean);
      if (!fish.length) return out;
      const want = Math.round(prizeKcal(k) * share);
      let kg = 0, n = 0;
      for (let i = 0; out.kcal < want && i < 40; i++) {
        const adef = fish[i % fish.length];
        const c = adef.calories || 200;
        const it = G.foodCarcass(adef, c, d, 'fished');
        s.inventory.push(it);
        out.kcal += c; kg += it.kg || 0; n++;
        out.items[it.name] = (out.items[it.name] || 0) + 1;
      }
      kg = Math.round(kg * 10) / 10;
      out.lore = { kg };
      out.seen = `${n} fish, about ${kg} kg to clean`;
    } else if (pz.kind === 'cache') {
      const rw = share >= 1 ? pz : { food: Math.round((pz.food || 0) * share) };
      const got = G._lmGive ? G._lmGive(rw, 'Cellar stores') : [];
      out.kcal = rw.food || 0;
      out.lore = { kcal: out.kcal };
      for (const gtxt of got) out.items[gtxt] = 1;
      out.seen = got.join(', ');
    }
    return out;
  }
  function file(p, r, spent) {
    const k = kindOf(p), pz = k.prize || {};
    const act = pz.kind === 'fish' ? 'fish' : pz.kind === 'cache' ? 'salvage' : 'forage';
    const rec = Object.assign({ items: r.items, empty: !(r.kcal > 0), spent: !!spent }, r.lore);
    try { if (G.placeTellYield) G.placeTellYield(act, p.x, p.y, rec); } catch (e) { warn('lore', e); }
  }

  // ---------- choices at a held place ----------
  function nextStop() {
    const j = G.state.journey;
    return j && j.at < j.path.length ? j.path[j.at] : null;
  }
  function scoutable(x, y) {
    if (x == null || (G.isSafeTile && G.isSafeTile(x, y))) return false;
    if ((G.state.otherVillages || []).some(v => v.x === x && v.y === y && v.generated)) return false;
    if (Math.abs(x - G.map.px) + Math.abs(y - G.map.py) !== 1) return false;
    const r = G.state.places && G.state.places[x + ',' + y];
    if (r && r.visits > 0) return false;
    return !heldKnown(x, y);
  }
  function heldHereActions() {
    const C = cfg();
    if (!C || !G.map || (G.inCombat && G.inCombat())) return [];
    const out = [];
    try {
      const p = placeAt(G.map.px, G.map.py);
      if (p) {
        refill(p);
        const m = liveHolder(p);
        const pn = prizeName(p);
        if (m) {
          const sd = readSd();
          const hidden = sd && (sd.aware === 'unaware' || sd.aware === 'lost');
          const a = heldAlert('creep');
          if (p.prize.left > 0) out.push({ held: p.id, id: 'creep', label: `Creep in for ${pn}`, why: hidden ? a.word : 'It is watching you. Get out of its sight first', ok: !!hidden, risky: true, alert: a.p, priced: a.priced });
          out.push({ held: p.id, id: 'fight', label: `Fight it for ${pn}`, why: hidden ? 'You strike first' : 'It knows you are here', ok: true, risky: true });
        } else if (p.cleared && p.prize.left > 0) {
          out.push({ held: p.id, id: 'take', label: kindOf(p).takeLabel || `Take ${pn}`, why: 'Nothing holds it now · a while', ok: true, risky: false });
        }
      }
      const nx = nextStop();
      if (nx && scoutable(nx.x, nx.y)) {
        const name = G.journeyPlaceName ? G.journeyPlaceName(nx.x, nx.y) : 'the next place';
        out.push({ held: 'scout', id: 'scout', x: nx.x, y: nx.y, label: `Scout ${String(name).toLowerCase() === 'unknown ground' ? 'the ground ahead' : String(name).charAt(0).toLowerCase() + String(name).slice(1)}`, why: `Look it over first · a while`, ok: true, risky: false });
      }
    } catch (e) { warn('actions', e); }
    return out;
  }
  function heldScout(x, y) {
    const C = cfg();
    if (!C || !scoutable(x, y)) return { ok: false };
    const s = G.state.scholar;
    const glass = G.hasItem && G.hasItem('binoculars');
    G.tickAction(glass ? Math.round(C.scout.ticks / 2) : C.scout.ticks);
    s.kcal = Math.max(0, (s.kcal || 0) - C.scout.kcal);
    st().log.scouts++;
    try { G.markSeen(x, y, 'shared', 'you'); } catch (e) { warn('markSeen', e); }
    const p = placeAt(x, y);
    const name = G.journeyPlaceName ? G.journeyPlaceName(x, y) : 'that ground';
    if (p && !p.cleared) {
      learn(p, 'held', 'scouted', 'you');
      const nm = String(G.monsterDisplayName(p.holder.id) || 'something').replace(/\.+$/, '');
      G.say(`You keep low at the edge and look ${name === 'Unknown ground' ? 'over the ground ahead' : 'over ' + name}${glass ? ' through the binoculars' : ''}. Something holds it: ${nm}. Behind it, ${prizeName(p)}.`);
      return { ok: true, state: 'held', mid: p.holder.id };
    }
    if (p && p.cleared) { learn(p, 'clear', 'scouted', 'you'); G.say(`You look ${name} over. Whatever held it is gone; ${prizeName(p)} is there.`); return { ok: true, state: 'clear' }; }
    learnOpen(x, y, 'scouted');
    G.say(`You look ${name === 'Unknown ground' ? 'over the ground ahead' : name + ' over'}. Nothing holds it that you can see.`);
    return { ok: true, state: 'open' };
  }
  function heldAct(id, choice) {
    const C = cfg();
    if (!C) return { ok: false };
    if (id === 'scout' || choice === 'scout') { const n = nextStop(); return n ? heldScout(n.x, n.y) : { ok: false }; }
    const p = byId(id);
    if (!p || G.map.px !== p.x || G.map.py !== p.y) return { ok: false, why: 'away' };
    const c = heldHereActions().find(a => a.held === id && a.id === choice);
    if (!c) return { ok: false, why: 'not offered' };
    if (!c.ok) { G.say(c.why + '.'); return { ok: false, why: c.why }; }
    const H = st(), s = G.state.scholar;
    if (choice === 'fight') {
      learn(p, 'held', 'seen', 'you');
      // You go to it: the fight opens at its side (it will not cross its
      // ground to a fight you started from the edge). Unseen, you strike
      // first (the standoff's first strike: it hesitates a turn).
      const m = liveHolder(p);
      const sd = readSd();
      const first = !!(sd && (sd.aware === 'unaware' || sd.aware === 'lost'));
      if (m && s.mx != null && m.mx != null) { const c = closeIn(s.mx, s.my, m.mx, m.my); if (c) { s.mx = c.x; s.my = c.y; } }
      if (first) G.say(sd.aware === 'lost' ? 'You come at it from cover.' : "You close the distance while it isn't looking.");
      G.startCombat(p.holder.id, first ? { unaware: true } : undefined);
      return { ok: true, fight: true, first };
    }
    if (choice === 'creep') {
      const m = liveHolder(p);
      const a = heldAlert('creep');
      const u = roll(); // drawn as you start in: its senses against your approach
      H.log.creeps++;
      G.tickAction(C.creep.ticks);
      s.kcal = Math.max(0, (s.kcal || 0) - C.creep.kcal);
      if (!m || G.over) return { ok: false };
      if (G.inCombat && G.inCombat()) return { ok: true, alerted: true };
      if (u < a.p) { H.log.creepAlerts++; alerted(m, 'creep'); return { ok: true, alerted: true, p: a.p }; }
      const share = Math.min(p.prize.left, C.creepShare);
      const r = give(p, share);
      p.prize.left = Math.max(0, p.prize.left - share);
      p.prize.takenDay = day();
      H.log.creepKcal += r.kcal;
      file(p, r, false);
      G.say(`You keep to the cover and inch in behind it. It never turns. You come away with part of ${prizeName(p)}${r.seen ? ': ' + r.seen : ''}.`);
      return { ok: true, alerted: false, kcal: r.kcal, p: a.p };
    }
    if (choice === 'take') {
      G.tickAction(C.take.ticks);
      const r = give(p, p.prize.left);
      const k = kindOf(p);
      p.prize.left = 0; p.prize.takenDay = day();
      H.log.takes++; H.log.takeKcal += r.kcal;
      file(p, r, !(k.refillDays > 0));
      G.say(`${k.takeText || 'You take it.'}${r.seen ? ` (${cap(r.seen)}.)` : ''}`);
      return { ok: true, kcal: r.kcal };
    }
    return { ok: false };
  }

  // ---------- routes and the map ----------
  function heldMapMarks() {
    const out = [];
    for (const p of heldEnsure()) {
      const k = heldKnown(p.x, p.y);
      if (k && k.state !== 'open') out.push({ x: p.x, y: p.y, state: k.state, name: k.name });
    }
    return out;
  }
  function heldRouteNote(plan) {
    if (!plan || !plan.path) return '';
    // Held ground passed on the way (the far end already says it is held).
    const t = plan.target || {};
    for (const q of plan.path) {
      if (q.x === t.x && q.y === t.y) continue;
      const k = heldKnown(q.x, q.y);
      if (k && k.state === 'held') return `Held on the way: ${G.journeyPlaceName ? G.journeyPlaceName(q.x, q.y) : 'a place'}`;
    }
    return '';
  }

  // ---------- villagers and other havens ----------
  function tellQueue(p, who, kind) {
    st().tells.push({ id: p.id, who, kind, day: day(), heard: false });
    if (st().tells.length > 40) st().tells.splice(0, st().tells.length - 40);
  }
  function heldHearFire() {
    const v = G.state.village || {}, h = home(), out = [];
    if (G.map.px !== h.x || G.map.py !== h.y) return out;
    for (const t of st().tells) {
      if (t.heard) continue;
      const pr = G.getPerson ? G.getPerson(t.who) : null;
      if (!pr || pr.dead || (v.roster || []).indexOf(t.who) < 0) { t.heard = true; continue; }
      if ((v.away || {})[t.who]) continue; // not home yet
      const n = G.npcNode ? G.npcNode(t.who) : null;
      if (n && (n.nx !== h.x || n.ny !== h.y)) continue;
      const p = byId(t.id);
      t.heard = true;
      if (!p) continue;
      const nm = G.placeLoreWho ? G.placeLoreWho(t.who) : 'Someone';
      const place = G.journeyPlaceName ? G.journeyPlaceName(p.x, p.y) : 'out there';
      const beast = String(G.monsterDisplayName(p.holder.id) || 'something').replace(/\.+$/, '');
      if (t.kind === 'cleared') {
        learn(p, 'clear', 'told', t.who);
        G.say(`${nm} is back from ${place}: ${beast} that held it is dead, and ${prizeName(p)} is there for whoever goes.`);
      } else {
        learn(p, 'held', 'told', t.who);
        G.say(`${nm} is back from ${place}, shaken: ${beast} holds it, and ${prizeName(p)} with it.`);
      }
      out.push({ who: t.who, x: p.x, y: p.y, kind: t.kind });
    }
    return out;
  }
  // Another haven near a held place goes after it now and then: a real
  // blow-by-blow fight with their people (fieldFight, aid fighters).
  function havensTry() {
    const C = cfg();
    if (!C) return;
    for (const p of heldEnsure()) {
      if (p.cleared) continue;
      if (G.map.px === p.x && G.map.py === p.y) continue; // your fight is yours
      const vs = (G.state.otherVillages || []).filter(v => v && v.generated && v.x != null && !v.dead && !v.gone &&
        Math.max(Math.abs(v.x - p.x), Math.abs(v.y - p.y)) <= C.havenReach);
      for (const v of vs) {
        if (p.cleared) break;
        if (Math.random() >= C.havenTry) continue;
        const def = mdefOf(p.holder.id);
        if (!def) continue;
        const m = { id: def.id, hp: p.holder.hp, maxHp: p.holder.maxHp, tx: p.x, ty: p.y, mx: p.holder.mx, my: p.holder.my, holds: p.id };
        const lead = 'aid:' + v.id + ':0';
        const allyVids = ['aid:' + v.id + ':1', 'aid:' + v.id + ':2'];
        const foreignAllies = {};
        for (const a of allyVids) foreignAllies[a] = { villageId: v.id, name: (v.name || 'their people') };
        let rec = null;
        try { rec = G.fieldFight(lead, def, m, { allies: 2, allyVids, foreignAllies, allyFromStart: true }); } catch (e) { warn('haven fight', e); continue; }
        if (!rec) continue;
        p.met = (p.met || 0) + 1;
        const H = st();
        H.log.havenTries = (H.log.havenTries || 0) + 1;
        if (rec.outcome === 'vKill') {
          clearPlace(p, 'haven:' + v.id, 'haven', v.name || null);
          H.log.havenClears = (H.log.havenClears || 0) + 1;
          // Taken by those who won it: first come, first served.
          if (!(kindOf(p).refillDays > 0)) p.prize.left = 0;
          // The word reaches you if you know them (the rumour road).
          try {
            const known = G.knowsVillage ? G.knowsVillage(v, G.playerKnowerId ? G.playerKnowerId() : undefined) : false;
            if (known) {
              const s = G.state.scholar;
              s.rumors = s.rumors || [];
              const place = G.journeyPlaceName ? G.journeyPlaceName(p.x, p.y) : 'a place near them';
              s.rumors.push({ type: 'village_event', kind: 'held', villageId: v.id, heldId: p.id, text: `Word from ${v.name || 'the next haven'}: their people killed the beast that held ${place}.`, day: day(), deliverDay: day() + 1 + Math.floor(Math.random() * 2), wrong: false, delivered: false });
            }
          } catch (e) { warn('haven rumour', e); }
        } else if (rec.mHpLeft != null && rec.mHpLeft > 0) {
          p.holder.hp = Math.max(1, Math.round(rec.mHpLeft));
        }
      }
    }
  }
  // A neighbour's word: rumours of their clearing, delivered, are known.
  function hearRumours() {
    const s = G.state.scholar || {};
    for (const ru of (s.rumors || [])) {
      if (!ru || !ru.heldId || !ru.delivered || ru.heldApplied) continue;
      ru.heldApplied = true;
      const p = byId(ru.heldId);
      const v = (G.state.otherVillages || []).find(o => o.id === ru.villageId);
      if (p) learn(p, p.cleared ? 'clear' : 'held', 'neighbour', (v && v.name) || null);
    }
  }
  // Sitting at their fire, a haven warns you of held ground near them.
  function neighbourWord(x, y) {
    const v = (G.state.otherVillages || []).find(o => o.x === x && o.y === y && o.generated);
    if (!v) return;
    const C = cfg();
    for (const p of heldEnsure()) {
      if (Math.max(Math.abs(v.x - p.x), Math.abs(v.y - p.y)) > C.havenReach + 1) continue;
      const k = heldKnown(p.x, p.y);
      const state = p.cleared ? 'clear' : 'held';
      if (k && k.state === state) continue;
      learn(p, state, 'neighbour', v.name || null);
      const place = G.journeyPlaceName ? G.journeyPlaceName(p.x, p.y) : 'the ground near them';
      const beast = String(G.monsterDisplayName(p.holder.id) || 'something').replace(/\.+$/, '');
      G.say(state === 'held' ? `${v.name || 'They'} warn you off ${place}: ${beast} holds it, and ${prizeName(p)} with it.` : `${v.name || 'They'} tell you ${place} is open again. ${cap(beast)} that held it is dead.`);
    }
  }

  Object.assign(G, {
    heldEnsure, heldPlaceAt: placeAt, heldKnown, heldHereActions, heldAct, heldAlert, heldScout, heldRouteNote, heldMapMarks, heldHearFire,
    heldReport() { // wired-exempt: measurement read (scripts/test-held-places.js, the held-places sim driver); no game behaviour reads it
      const H = st(), places = heldEnsure();
      const by = {};
      for (const p of places) if (p.cleared) by[p.cleared.how] = (by[p.cleared.how] || 0) + 1;
      return {
        places: places.length, cleared: places.filter(p => p.cleared).length, by,
        intel: Object.values(H.intel).filter(r => r.state !== 'open').length,
        intelHow: Object.values(H.intel).filter(r => r.state !== 'open').reduce((o, r) => (o[r.how] = (o[r.how] || 0) + 1, o), {}),
        log: Object.assign({}, H.log),
      };
    },
  });

  // ---------- wraps (originals always called) ----------
  // The roaming cap is the roaming world's: a holder on its ground is not a
  // wanderer, so it never crowds one out.
  const _cap = G.worldMonsterCap;
  if (typeof _cap === 'function') G.worldMonsterCap = function () {
    if (!cfg()) return _cap.apply(this, arguments); // no held ground in the data: pass through
    const c = _cap.apply(this, arguments);
    let n = 0;
    try { n = this.worldMonsters().filter(m => m && m.holds).length; } catch (e) { warn('cap', e); }
    return c + n;
  };
  // Arriving: the holder is on its ground before the arrival pipeline runs
  // (so the place's own spawn roll never fires on held ground). Leaving: it
  // stays (it never follows you off its ground).
  const _tt = G.travelTo;
  if (typeof _tt === 'function') G.travelTo = function (x, y) {
    if (!cfg()) return _tt.apply(this, arguments); // no held ground in the data: pass through
    let from = null;
    try {
      from = { x: G.map.px, y: G.map.py };
      const pf = placeAt(from.x, from.y);
      if (pf && (from.x !== x || from.y !== y)) {
        const m = liveHolder(pf);
        if (m && !(G.inCombat && G.inCombat())) {
          const others = (G.npcsOnNode(pf.x, pf.y) || []).length;
          if (!others) rest(pf, m);
        }
      }
      const pt = placeAt(x, y);
      if (pt) materialize(pt);
    } catch (e) { warn('travel in', e); }
    const r = _tt.apply(this, arguments);
    try {
      if (G.map.px === x && G.map.py === y) {
        const p = placeAt(x, y);
        if (p) {
          const m = liveHolder(p);
          const sd = m ? readSd() : null;
          if (m && sd && sd.shown) { learn(p, 'held', 'seen', 'you'); p.met = (p.met || 0) + 1; }
          else if (p.cleared) { learn(p, 'clear', 'seen', 'you'); refill(p); if (!(p.prize.left > 0)) p.prize.seenEmpty = day(); }
        } else if (from && (from.x !== x || from.y !== y)) {
          const t = G.tileAt(x, y);
          if (t && !(G.isSafeTile && G.isSafeTile(x, y))) learnOpen(x, y, 'seen');
        }
        neighbourWord(x, y);
      } else {
        const pt = placeAt(x, y);
        if (pt && !occupied(pt)) rest(pt);
      }
      settle();
    } catch (e) { warn('travel out', e); }
    return r;
  };
  // Villagers on held ground meet the holder through the world's own tick.
  const _vmt = G.villagerMonsterTick;
  if (typeof _vmt === 'function') G.villagerMonsterTick = function () {
    if (!cfg()) return _vmt.apply(this, arguments); // no held ground in the data: pass through
    const up = [];
    try {
      for (const p of heldEnsure()) {
        if (p.cleared || (G.map.px === p.x && G.map.py === p.y)) continue;
        let n = [];
        try { n = G.npcsOnNode(p.x, p.y) || []; } catch (e) { warn('npcs', e); }
        if (n.length) { const m = materialize(p); if (m) up.push(p); }
      }
    } catch (e) { warn('villagers in', e); }
    const r = _vmt.apply(this, arguments);
    try { for (const p of up) { if (!p.cleared && !occupied(p)) rest(p); } settle(); } catch (e) { warn('villagers out', e); }
    return r;
  };
  const _rwm = G.resolveWildMonsterEncounter;
  if (typeof _rwm === 'function') G.resolveWildMonsterEncounter = function (vid, m) {
    if (!cfg()) return _rwm.apply(this, arguments); // no held ground in the data: pass through
    const p = m && m.holds ? byId(m.holds) : null;
    const r = _rwm.apply(this, arguments);
    try {
      if (p && !p.cleared) {
        p.met = (p.met || 0) + 1;
        const gone = G.worldMonsters().indexOf(m) < 0;
        if (gone) { // the world removes a wild monster only when it dies (vKill, alreadyDead)
          clearPlace(p, vid, 'villager', vid);
          tellQueue(p, vid, 'cleared');
        } else {
          p.holder.hp = Math.max(1, Math.round(m.hp || p.holder.hp));
          tellQueue(p, vid, 'met');
        }
      }
    } catch (e) { warn('villager met', e); }
    return r;
  };
  // A fight with the holder: lifted off the map for the fight (startCombat),
  // put back with its wounds if it is not beaten (tbEnd's worldOrigin, the
  // way titans hold their ground).
  const _sc = G.startCombat;
  if (typeof _sc === 'function') G.startCombat = function () {
    if (!cfg()) return _sc.apply(this, arguments); // no held ground in the data: pass through
    const m0 = G.playerMonster && G.playerMonster();
    const r = _sc.apply(this, arguments);
    try {
      if (m0 && m0.holds && G.tbfight && !G.tbfight.worldOrigin && G.worldMonsters().indexOf(m0) < 0) {
        const ids = (G.tbfight.fighters || []).filter(f => f && f.kind === 'monster').map(f => (f.mdef && f.mdef.id) || f.monsterId || f.id);
        if (ids.indexOf(m0.id) >= 0) { G.tbfight.worldOrigin = m0; G.tbfight._held = m0.holds; }
      }
    } catch (e) { warn('fight start', e); }
    return r;
  };
  const _te = G.tbEnd;
  if (typeof _te === 'function') G.tbEnd = function (result) {
    if (!cfg()) return _te.apply(this, arguments); // no held ground in the data: pass through
    const f = G.tbfight;
    const hid = f && !f.over ? f._held : null;
    const r = _te.apply(this, arguments);
    try {
      if (hid) {
        const p = byId(hid);
        const back = G.worldMonsters().find(m => m.holds === hid);
        if (p && result === 'won' && !back) {
          clearPlace(p, G.villagerId || 'you', 'you', 'you');
          learn(p, 'clear', 'seen', 'you');
          G.say(`${cap(prizeName(p))} is yours to take now.`);
        } else if (p && back) p.holder.hp = Math.max(1, Math.round(back.hp || p.holder.hp));
      }
    } catch (e) { warn('fight end', e); }
    return r;
  };
  // Slipping past: leaving while it has not seen you can still alert it.
  const _tl = G.standoffTryLeave;
  if (typeof _tl === 'function') G.standoffTryLeave = function () {
    if (!cfg()) return _tl.apply(this, arguments); // no held ground in the data: pass through
    try {
      const m = G.playerMonster && G.playerMonster();
      if (m && m.holds) {
        const v = G.standoffLeave ? G.standoffLeave() : null;
        const sd = readSd();
        if (v && v.ok && v.kind === 'clean' && sd && (sd.aware === 'unaware' || sd.aware === 'lost')) {
          const a = heldAlert('slip');
          const H = st();
          H.log.slips++;
          if (a && roll() < a.p) {
            H.log.slipAlerts++;
            alerted(m, 'slip');
            return { ok: false, caught: true };
          }
        }
      }
    } catch (e) { warn('slip', e); }
    return _tl.apply(this, arguments);
  };
  // The leaving choice says its price (the go button shows go.why).
  function priceGo(go) {
    try {
      const m = G.playerMonster && G.playerMonster();
      if (!go || !m || !m.holds || go.kind !== 'clean') return go;
      const sd = G.standoffLeave ? G.standoffLeave() : null;
      if (!sd || sd.kind !== 'clean' || /keeps to its ground/i.test(go.why || '')) return go;
      const a = heldAlert('slip');
      if (a) go.why = (go.why ? go.why + ' · ' : '') + a.word;
    } catch (e) { warn('go price', e); }
    return go;
  }
  const _gp = G.standoffGoPlan;
  if (typeof _gp === 'function') G.standoffGoPlan = function () { return priceGo(_gp.apply(this, arguments)); };
  const _sr = G.standoffRead;
  rawRead = _sr || null;
  if (typeof _sr === 'function') G.standoffRead = function () {
    if (!cfg()) return _sr.apply(this, arguments); // no held ground in the data: pass through
    const r = _sr.apply(this, arguments);
    try {
      if (r && r.go) {
        const m = G.playerMonster && G.playerMonster();
        if (m && m.holds && (r.aware === 'unaware' || r.aware === 'lost')) r.go = priceGo(Object.assign({}, r.go));
        if (m && m.holds) r.holds = m.holds;
      }
    } catch (e) { warn('read', e); }
    return r;
  };
  // The fire: villagers home tell what held ground they met.
  const _hf = G.placeLoreHearFire;
  if (typeof _hf === 'function') G.placeLoreHearFire = function () {
    if (!cfg()) return _hf.apply(this, arguments); // no held ground in the data: pass through
    const r = _hf.apply(this, arguments);
    try { heldHearFire(); hearRumours(); } catch (e) { warn('fire', e); }
    return r;
  };
  const _sl = G.sleep;
  if (typeof _sl === 'function') G.sleep = function () {
    if (!cfg()) return _sl.apply(this, arguments); // no held ground in the data: pass through
    try { heldHearFire(); hearRumours(); } catch (e) { warn('sleep', e); }
    return _sl.apply(this, arguments);
  };
  // Each day: the world's held places are placed, other havens try them,
  // the neighbours' word is heard, and holders nobody stands with rest.
  const _ed = G.endDay;
  if (typeof _ed === 'function') G.endDay = function () {
    if (!cfg()) return _ed.apply(this, arguments); // no held ground in the data: pass through
    const r = _ed.apply(this, arguments);
    try { heldEnsure(); havensTry(); hearRumours(); settle(); for (const p of heldEnsure()) refill(p); } catch (e) { warn('day', e); }
    return r;
  };
  // The fire tower shows held ground within its view.
  const _la = G.landmarkAct;
  if (typeof _la === 'function') G.landmarkAct = function (id, choice) {
    if (!cfg()) return _la.apply(this, arguments); // no held ground in the data: pass through
    const r = _la.apply(this, arguments);
    try {
      if (choice === 'climb' && r && r.ok) {
        const lm = (G.state.pois || []).find(q => q.id === id);
        if (lm) for (const p of heldEnsure()) {
          if (Math.max(Math.abs(p.x - lm.x), Math.abs(p.y - lm.y)) > 2) continue;
          learn(p, p.cleared ? 'clear' : 'held', 'scouted', 'the fire tower');
          if (!p.cleared) G.say(`From the top you see something on ${G.journeyPlaceName ? G.journeyPlaceName(p.x, p.y) : 'the ground below'} that does not move like an animal. It holds that ground.`);
        }
      }
    } catch (e) { warn('tower', e); }
    return r;
  };
  // Journeys: held ground you know is somewhere to go. A prize that is open
  // is offered first for a day of foraging; a held place you know of, for
  // a day out (explore), like a found spot.
  const _jk = G.journeyKinds;
  if (typeof _jk === 'function') G.journeyKinds = function () {
    if (!cfg()) return _jk.apply(this, arguments); // no held ground in the data: pass through
    const kinds = _jk.apply(this, arguments);
    try {
      if (!cfg() || !G.journeyPlanTo) return kinds;
      const from = { x: G.map.px, y: G.map.py };
      for (const p of heldEnsure()) {
        if (p.x === from.x && p.y === from.y) continue;
        const k = heldKnown(p.x, p.y);
        if (!k || k.state === 'open') continue;
        refill(p);
        // Offered while you have no reason to think it spent: you emptied it
        // yourself (takenDay) or saw it empty (seenEmpty), and it has not
        // grown back. Emptied by others, you find out by going.
        if (!(p.prize.left > 0) && (p.prize.takenDay != null || p.prize.seenEmpty != null)) continue;
        const kindId = k.state === 'clear' ? 'forage' : 'explore';
        const kk = kinds.find(q => q.id === kindId);
        if (!kk || kk.plans.some(q => q.target && q.target.x === p.x && q.target.y === p.y)) continue;
        const pl = G.journeyPlanTo(kindId, { x: p.x, y: p.y, held: p.id, spot: k.state === 'clear' ? prizeName(p) : `${prizeName(p)}, held`, spotHeard: k.how !== 'seen' });
        if (pl) { kk.plans.unshift(pl); if (kk.plans.length > 3) kk.plans.length = 3; }
      }
    } catch (e) { warn('journeys', e); }
    return kinds;
  };
})();
