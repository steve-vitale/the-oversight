// @ontology
// system: killCarry
// description: What a kill weighs and who carries it. A deer, a moose or a
//   30 kg fish used to go whole into a pack that holds 20 kg (played on
//   89355: 243 kg of fish in one pack). A kill that does not fit now lies
//   where it fell, as an ordinary body (corpses.js): you take what fits,
//   the people with you carry their own share, the rest stays and rots at
//   its own rate, and Haven's people may fetch it (villager-mapmem.js).
//   Agent decision under the lead, 2026-12-24 (docs/OPEN-QUESTIONS.md).
// provides:
//   - landKill(item, animal, at) -> {where:'pack'|'counter'|'ground', body}: the one way a carcass reaches the bearer (hunt, trap, net, line, another village's snare, held water)
//   - leaveKill(vid, animal, gross, x, y, how) -> body | null: what a villager could not carry stays where it fell, and they remember it
//   - carryCapacityOf(vid), carryRoomOf(vid) -> kg: one weight rule for everyone (the bearer's own carryCapacity; a villager's 20 kg by their health, older age, pack and gifts, less their gear)
//   - carryRoomKcal(vid) -> the same as kcal of meat
//   - killRead() -> the body here and what can be done with it, for the card | null
//   - killTake() -> {ok, kg, leftKg, line}: cut it up and take what fits, each their own share
//   - killPutDown() -> {ok, line}: leave the least useful thing in the pack beside it, for more meat
//   - killTell(on) -> remembered on the body: tell Haven when you are back, or keep it to yourself
//   - killSharesHome(): companions' shares onto the counter, and Haven told, on coming home
//   - bodyMeatKcal(corpse) -> kcal somebody fetching it would bring home if they took it all
//   - takeBodyMeat(corpse, roomKg, who) -> {kcal, kg, unknown, leftKcal}: a hauler's cut by their own cleaning (butcherYieldFrac), as much as they can carry
//   - haulNote(vid, o, kg, left) -> what came of an errand, for the fire; haulNews() -> what the fire has to tell tonight
// rules:
//   - what_fits: nothing enters a pack past its capacity at the kill; a pack already over it keeps all it holds (code: landKill, canCarry)
//   - one_card: one decision at the body (take, put something down, tell Haven); no repeated trips by hand (code: fieldChoices.js killChoices)
//   - one_weight_rule: a villager's catch is held by the same kilos as yours, by their own body (code: carryCapacityOf, foodStore.js takeGameNear)
//   - nothing_doubles: what is taken comes off the body, in the same share of its gross (code: takeBodyMeat)
//   - hunters_tell: a hunter home for the evening tells whoever is there what they left lying; one who hoards keeps it to themselves (code: huntersTell)
//   - only_what_haven_knows: the errand's news says who went, for what, and what came back or was left (code: haulNote)
// consumes:
//   - Game.registerDeath, corpses, cleanCarcass, hasCuttingTool, butcherYieldFrac, canCarry, packWeight, packCapacity, stacksMatch, prepStash, isSafeTile, isSpoiled, travelingWith, npcNode, havenBody, ageCapacity, magicLoad, mapmemRemember, selfishness, workFoodCfg, displayName, returnToVillage (wrapped), registerDeath (wrapped), endDay (wrapped)
//   - state.corpses, state.village.killShares, state.village.haulNews, data.items, data.animals
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S || !S.Game) return;
  const G = S.Game;
  const warn = (where, e) => console.warn('[killCarry] ' + where, e);
  const today = () => ((G.state && G.state.scholar) || {}).day || 0;
  const units = it => (it.units == null ? 1 : it.units);
  const kg1 = n => Math.round(n * 10) / 10;
  const kgWord = n => (n >= 10 ? Math.round(n) : kg1(n)) + ' kg';
  // What a hauler's cutting keeps (C20, one rule for everyone): food.js
  // butcherYieldFrac with the hauler's id; an ordinary person's share
  // (cleanBase) when no one is named.
  const haulYield = (c, it, who) => G.butcherYieldFrac ? G.butcherYieldFrac(it.how, c.animalId, who || '') : 0.6;
  const ordinaryYield = () => G.cleanBase ? G.cleanBase() : 0.6;
  const BLADE = /knife|machete|sharpened|blade/i;
  const cfg = () => { const c = G.workFoodCfg ? G.workFoodCfg() : {}; return c.carry || {}; };
  const kcalPerKg = () => Number(cfg().kcalPerKg) || 1000;
  const defOf = id => (G.data.items || []).find(d => d && d.id === id) || null;
  const itemId = it => (it && typeof it === 'object') ? (it.itemId || it.id) : it;
  const shares = () => { const v = G.state.village; return v.killShares || (v.killShares = []); };
  const bare = n => String(n || 'the kill').replace(/\s*\(.*\)\s*$/, '').toLowerCase();
  const raw = it => !!it && it.foodKind === 'meat' && (it.foodState === 'carcass' || it.foodState === 'cleaned') && units(it) > 0;
  const fresh = it => { try { return !G.isSpoiled(it); } catch (e) { warn('fresh', e); return true; } };
  const food = it => raw(it) || (!!it && it.foodKind === 'fat' && units(it) > 0);

  // ---------- what a person can carry ----------
  function gearOf(vid) {
    const p = (G.getPerson ? G.getPerson(vid) : null) || {};
    const worn = new Set(Object.values(p.equipped || {}).map(itemId).filter(Boolean));
    const all = (p.items || []).map(itemId).filter(Boolean);
    return { p, worn, all, held: all.filter(id => !worn.has(id)) };
  }
  function capacityOf(vid) {
    if (!vid || vid === G.villagerId) return G.packCapacity();
    const g = gearOf(vid);
    let kg = Number(cfg().kg) || 20;
    try {
      kg *= G.havenBody ? G.havenBody(vid) : 1;
      if ((g.p.age || 0) > 50 && G.ageCapacity) kg *= G.ageCapacity(g.p.age);
      const bags = new Set([...g.worn, ...g.held]);
      for (const id of bags) { const d = defOf(id); if (d && d.carryBonus) kg += d.carryBonus; }
      if (G.magicLoad) kg = G.magicLoad(vid, kg);
    } catch (e) { warn('capacity', e); }
    return kg;
  }
  function loadOf(vid) {
    if (!vid || vid === G.villagerId) return G.packWeight();
    let kg = 0;
    for (const id of gearOf(vid).held) { const d = defOf(id); kg += (d && Number(d.kg)) || 0; }
    for (const q of shares()) if (q.vid === vid) kg += (q.item.kg || 0) * units(q.item);
    return kg;
  }
  const roomOf = vid => Math.max(0, capacityOf(vid) - loadOf(vid));

  // ---------- where a kill goes ----------
  function bodyHere(x, y, animalId) {
    return G.corpses().find(c => c && c.kill && !c.buried && c.node.x === x && c.node.y === y && c.animalId === animalId && c.dayDied === today()) || null;
  }
  // A second fish off the same bank lies with the first: one body, one card.
  function onGround(item, animal, x, y, killer) {
    const old = bodyHere(x, y, animal.id);
    if (old) { old.items.push(item); old.looted = false; return old; }
    const c = G.registerDeath({ kind: 'animal', name: animal.name, node: { x, y }, cause: item.how || 'hunted', killerId: killer || null, items: [item], witnesses: [killer || G.villagerId].filter(Boolean) });
    if (!c) return null;
    c.animalId = animal.id;
    c.kill = true;
    return c;
  }
  // Too heavy for anyone's empty pack, or only for what is in yours today.
  function tooMuch(item, animal, where) {
    const n = bare(animal && animal.name);
    return (item.kg || 0) * units(item) > capacityOf(G.villagerId)
      ? `The ${n} is ${kgWord(item.kg)}, more than you can lift whole. ${where}`
      : `Your pack has no room for the ${n} (${kgWord(item.kg)}). ${where}`;
  }
  function landKill(item, animal, at) {
    const s = G.state.scholar;
    const x = at && at.x != null ? at.x : G.map.px, y = at && at.y != null ? at.y : G.map.py;
    if (G.canCarry((item.kg || 0) * units(item))) { s.inventory.push(item); return { where: 'pack', body: null }; }
    // Haven's own ground: the counter is steps away and there are hands.
    if (G.isSafeTile(x, y)) { G.prepStash().push(item); G.say(tooMuch(item, animal, 'It goes to the counter.')); return { where: 'counter', body: null }; }
    const body = onGround(item, animal || { id: String(item.plantId || '').replace(/^meat_/, ''), name: item.name }, x, y, G.villagerId);
    if (!body) { warn('land', new Error('no body')); return { where: 'none', body: null }; }
    if (x === G.map.px && y === G.map.py) {
      const n = body.items.filter(raw).length;
      G.say(n > 1 ? `The ${bare(animal && animal.name)} goes down beside the others.` : tooMuch(item, animal, 'It lies where it fell.'));
    } else G.say(`The ${bare(animal && animal.name)} is too heavy to bring in whole. It lies where it was taken.`);
    return { where: 'ground', body };
  }
  function leaveKill(vid, animal, gross, x, y, how) {
    if (!animal || !(gross >= 1000) || x == null || y == null) return null;
    const item = G.foodCarcass(animal, Math.round(gross), today(), how || 'hunted');
    const c = onGround(item, animal, x, y, vid);
    if (c && G.mapmemRemember) G.mapmemRemember(vid, c);
    return c;
  }

  // ---------- the body in front of you ----------
  function present() {
    let ids = [];
    try { ids = G.travelingWith ? G.travelingWith() : []; } catch (e) { warn('with you', e); }
    return ids.filter(id => {
      const p = G.getPerson && G.getPerson(id);
      if (!p || p.dead) return false;
      try { const n = G.npcNode(id); return !n || (n.nx === G.map.px && n.ny === G.map.py); } catch (e) { warn('present', e); return false; }
    });
  }
  function bladeHere(ids) {
    if (G.hasCuttingTool()) return G.villagerId || 'you';
    for (const id of ids) {
      const g = gearOf(id);
      if ([...g.held, ...g.worn].some(i => { const d = defOf(i); return d && (d.class === 'weapon' || d.class === 'tool') && BLADE.test(d.name + ' ' + d.id); })) return id;
    }
    return null;
  }
  function killHere() {
    const px = G.map.px, py = G.map.py;
    return G.corpses().filter(c => c && c.kill && !c.buried && c.node && c.node.x === px && c.node.y === py && (c.items || []).some(it => food(it) && fresh(it)))
      .sort((a, b) => b.dayDied - a.dayDied)[0] || null;
  }
  // Its weight once cut, by the bearer's own cutting (food.js butcherYieldFrac).
  const cutKg = (c, it) => {
    if (it.foodState !== 'carcass') return (it.kg || 0) * units(it);
    const an = (G.data.animals || []).find(a => a.id === c.animalId);
    const fat = !it.charred && an && (an.butcher || {}).fat > 0 ? (it.hiddenKcal || 0) * 0.2 / 900 : 0;
    return (it.hiddenKcal || 0) * G.butcherYieldFrac(it.how, c.animalId) / 1000 + fat;
  };
  // What the meat is worth beside what is in the pack: only loose stuff
  // (materials, food) is offered to be put down, never gear or a keepsake.
  function leastUseful() {
    let best = null;
    (G.state.scholar.inventory || []).forEach((it, idx) => {
      if (!it || it.bonded || it.keepsake || it.itemId || it.recipeId || it.reserved || food(it) || !(it.material || it.foodKind || it.plantId)) return;
      const kg = (it.kg || 0) * units(it);
      if (kg < 0.5) return;
      const per = it.foodKind || it.plantId ? ((it.kcalEach || 0) / Math.max(0.01, it.kg || 0.1)) : 0;
      if (per >= kcalPerKg()) return; // richer than the meat: nothing gained
      if (!best || per < best.per || (per === best.per && kg > best.kg)) best = { idx, it, kg, per };
    });
    return best;
  }
  function killRead() {
    const c = killHere();
    if (!c) return null;
    const mates = present(), blade = bladeHere(mates);
    const items = c.items.filter(it => food(it) && fresh(it));
    const whole = items.filter(it => it.foodState === 'carcass');
    const total = items.reduce((n, it) => n + cutKg(c, it), 0);
    const mine = roomOf(null), theirs = mates.map(vid => ({ vid, kg: roomOf(vid) })).filter(m => m.kg >= 0.5);
    let can = Math.min(total, mine + theirs.reduce((n, m) => n + m.kg, 0));
    if (whole.length && !blade) can = items.filter(it => it.foodState !== 'carcass' || (it.kg || 0) <= Math.max(mine, ...theirs.map(m => m.kg), 0)).reduce((n, it) => n + (it.kg || 0) * units(it), 0);
    if (can < 0.5 && total - can >= 0.5) can = 0; // less than a portion: that is a full pack, not a job
    const own = Math.min(can, mine), left = Math.max(0, total - can);
    const turns = Math.min(...items.map(it => it.spoilDay == null ? 9999 : it.spoilDay)) - today();
    const least = left >= 0.5 ? leastUseful() : null;
    return { body: c, id: c.id, name: bare(c.name), count: Math.max(1, whole.length), whole: whole.length, blade, mates: theirs,
      totalKg: kg1(total), canKg: kg1(can), ownKg: kg1(own), leftKg: kg1(left), roomKg: kg1(mine), turns,
      ticks: whole.length ? 8 : 0, putDown: least ? { name: least.it.name, units: units(least.it), kg: kg1(least.kg) } : null, tell: !!c.tellHaven };
  }

  // One stack, as much as this person can carry of it.
  function carry(vid, c, it) {
    const each = it.kg || 0.1, n = Math.min(units(it), Math.floor(roomOf(vid) / each + 1e-9));
    if (n <= 0) return 0;
    const got = Object.assign({}, it, { units: n });
    it.units = units(it) - n;
    if (!vid || vid === G.villagerId) {
      const inv = G.state.scholar.inventory;
      const same = inv.find(q => G.stacksMatch && G.stacksMatch(q, got));
      if (same) same.units = units(same) + n; else inv.push(got);
    } else shares().push({ vid, item: got, day: today() });
    return n * each;
  }
  function killTake() {
    const r = killRead();
    if (!r) return { ok: false, line: 'There is nothing here to carry.' };
    const c = r.body, crew = [G.villagerId || null, ...r.mates.map(m => m.vid)];
    let mine = 0, theirs = 0;
    const load = () => {
      // the meat the card promised first, then hide and bone if there is room
      const list = c.items.filter(it => it && units(it) > 0 && (it.material || (food(it) && fresh(it) && (it.foodState !== 'carcass' || !r.blade))));
      list.sort((a, b) => (a.material ? 1 : 0) - (b.material ? 1 : 0));
      for (const it of list) for (const who of crew) {
        if (units(it) <= 0) break;
        const kg = carry(who, c, it);
        if (who === crew[0]) mine += kg; else theirs += kg;
      }
    };
    load();
    // Cut one at a time, only while somebody can still carry a portion.
    for (let guard = 0; r.blade && guard < 40; guard++) {
      if (!crew.some(who => roomOf(who) >= 0.5) || G.over || (G.inCombat && G.inCombat())) break;
      const i = c.items.findIndex(it => raw(it) && it.foodState === 'carcass' && fresh(it));
      if (i < 0) break;
      G.cleanCarcass(i, c.items, { blade: true });
      if (G.over || (G.inCombat && G.inCombat())) break; // it smelled of blood: something came
      load();
    }
    const left = c.items.filter(it => food(it) && fresh(it)).reduce((n, it) => n + cutKg(c, it), 0);
    c.items = c.items.filter(it => units(it) > 0);
    c.bearerCut = true;
    if (!c.items.length) c.looted = true;
    if (left >= 0.5) for (const id of present()) { try { G.mapmemRemember(id, c); } catch (e) { warn('mates remember', e); } }
    const all = mine + theirs;
    const line = !(all > 0) ? (r.blade ? 'Nobody here can carry any more.' : `Nobody here has a blade for this.`)
      : `You take ${kgWord(mine)} of the ${r.name}.` + (theirs > 0 ? ` The people with you carry ${kgWord(theirs)}.` : '') + (left >= 0.5 ? ` About ${kgWord(left)} stays where it lies.` : ' Nothing is left behind.');
    G.say(line);
    try { G.tele('kill_carry', { id: c.animalId, mine: kg1(mine), theirs: kg1(theirs), left: kg1(left) }); } catch (e) { warn('tele', e); }
    return { ok: all > 0, kg: kg1(all), mineKg: kg1(mine), theirsKg: kg1(theirs), leftKg: kg1(left), line };
  }
  function killPutDown() {
    const r = killRead(), least = r && leastUseful();
    if (!least) return { ok: false, line: 'There is nothing in your pack worth less than the meat.' };
    G.state.scholar.inventory.splice(least.idx, 1);
    r.body.items.push(least.it);
    const line = `You put down the ${String(least.it.name).toLowerCase()}, ${kgWord(least.kg)}. It stays with the ${r.name}.`;
    G.say(line);
    return { ok: true, line };
  }
  function killTell(on) {
    const c = killHere();
    if (!c) return { ok: false };
    c.tellHaven = !!on;
    const line = on ? `You will tell Haven where the ${bare(c.name)} lies when you are back.` : 'You keep it to yourself.';
    G.say(line);
    return { ok: true, line };
  }

  // ---------- coming home ----------
  function atHavenNow() {
    const v = G.state.village || {}, hx = v.px ?? 4, hy = v.py ?? 4;
    return (v.roster || []).filter(id => {
      if (id === G.villagerId) return false;
      const p = G.getPerson && G.getPerson(id);
      if (!p || p.dead) return false;
      const n = G.npcNode && G.npcNode(id);
      return !!(n && n.nx === hx && n.ny === hy);
    });
  }
  function killSharesHome() {
    const v = G.state.village;
    if (!v) return;
    const bearerHome = !!(G.isSafeTile && G.isSafeTile(G.map.px, G.map.py));
    if ((v.killShares || []).length) {
      const home = new Set(atHavenNow());
      if (bearerHome) for (const id of present()) home.add(id);
      const keep = [], got = {};
      for (const q of v.killShares) {
        if (!(v.roster || []).includes(q.vid)) continue; // gone from Haven, and their share with them
        if (!home.has(q.vid)) { keep.push(q); continue; }
        G.prepStash().push(q.item);
        got[q.vid] = (got[q.vid] || 0) + (q.item.kg || 0) * units(q.item);
      }
      v.killShares = keep;
      const who = Object.keys(got);
      if (who.length && bearerHome) G.say(`${who.map(id => G.displayName(id)).join(' and ')} ${who.length > 1 ? 'put' : 'puts'} ${kgWord(who.reduce((n, id) => n + got[id], 0))} on the counter from the kill.`);
    }
    if (!bearerHome) return;
    // what you took off a body, those at home who knew of it now know
    for (const c of G.corpses()) if (c && c.bearerCut) { c.bearerCut = false; haulTold(c.id, bodyMeatKcal(c), null); }
    for (const c of G.corpses()) {
      if (!c || !c.kill || !c.tellHaven || c.toldHaven) continue;
      c.toldHaven = today();
      const kcal = bodyMeatKcal(c);
      if (!(kcal > 0)) continue;
      const here = atHavenNow();
      for (const id of here) {
        const site = G.mapmemRemember(id, c);
        if (site && site.seenDay === today() && !site.toldBy) { site.secondhand = true; site.toldBy = G.villagerId; }
      }
      if (here.length) G.say(`You tell them where the ${bare(c.name)} lies: ${kgWord(kcal / kcalPerKg())} of meat still on it.`);
    }
  }

  // The evening at Haven: a hunter back from the hunt says what they had to
  // leave lying, to whoever is home. It costs them nothing, since it turns
  // before they could eat it alone. Only someone who hoards (selfishness at
  // workFood.carry.quietKeep or over) keeps it to themselves and may go back
  // for it alone.
  function huntersTell() {
    const v = G.state.village;
    if (!v) return;
    const home = atHavenNow();
    for (const c of G.corpses()) {
      if (!c || !c.kill || c.buried || c.toldHaven || !c.killerId || c.killerId === G.villagerId || !home.includes(c.killerId)) continue;
      if (!(bodyMeatKcal(c) > 0)) continue;
      if (G.selfishness(c.killerId) >= (Number(cfg().quietKeep) || 0.6)) continue;
      const own = G.mapmemOf(c.killerId).sites.find(q => q.ref === c.id);
      if (!own) continue;
      c.toldHaven = today();
      for (const id of home) {
        if (id === c.killerId || G.mapmemOf(id).sites.some(q => q.ref === c.id)) continue; // they were there, or have heard
        const site = G.mapmemRemember(id, c);
        if (site) { site.secondhand = true; site.toldBy = c.killerId; site.estKcal = own.estKcal; }
      }
    }
  }

  // ---------- the errand ----------
  function bodyMeatKcal(c) {
    if (!c || c.buried) return 0;
    let n = 0;
    for (const it of (c.items || [])) {
      if (!raw(it) || !fresh(it)) continue;
      n += it.foodState === 'carcass' ? (it.hiddenKcal || 0) * ordinaryYield() : (it.kcalEach || 0) * units(it);
    }
    return Math.round(n);
  }
  function takeBodyMeat(c, roomKg, who) {
    const out = { kcal: 0, kg: 0, unknown: [], leftKcal: 0 };
    let room = Math.max(0, roomKg);
    for (const it of (c.items || [])) {
      if (!raw(it) || !fresh(it) || room <= 0) continue;
      const mid = String(it.plantId || '').replace(/^meat_/, '');
      let known = c.kind === 'animal';
      if (!known) known = !!(G.monsterFoodSafe && ((mid && G.monsterFoodSafe(mid)) || (c.monsterId && G.monsterFoodSafe(c.monsterId))));
      if (it.foodState === 'cleaned') {
        if (!known) continue;
        const n = Math.min(units(it), Math.floor(room / Math.max(0.01, it.kg || 0.1) + 1e-9));
        out.kcal += n * (it.kcalEach || 0); out.kg += n * (it.kg || 0); room -= n * (it.kg || 0);
        it.units = units(it) - n;
        continue;
      }
      const gross = it.hiddenKcal || 0, HAUL_YIELD = haulYield(c, it, who);
      const net = known ? gross * HAUL_YIELD / kcalPerKg() : (Number(it.kg) || 0.5) * HAUL_YIELD;
      let part = net > 0 ? Math.min(1, room / net) : 1;
      if ((1 - part) * gross < 200) part = 1; // scraps are not a second trip
      if (known) out.kcal += Math.round(gross * part * HAUL_YIELD);
      else {
        // PANTRY ATOM LAW (villager-mapmem r16): ceil, never over 500 a unit
        const n = Math.max(1, Math.ceil(Math.round(gross * part * HAUL_YIELD) / 500));
        out.unknown.push({ name: 'Unknown flesh', foodKind: 'meat', foodState: 'cleaned', plantId: mid ? 'meat_' + mid : 'meat_unknown', edible: false, kcalEach: 0, hiddenKcal: Math.round(gross * part),
          units: n, unit: 'portion', kg: Math.max(0.01, (Number(it.kg) || 0.5) * HAUL_YIELD * part), spoilDay: today() + 2,
          prep: '⚠️ Unknown flesh. You have no idea if this is food or poison. Test it cautiously, or ask someone who knows.', diseaseRisk: 'rawMeat' });
      }
      out.kg += net * part; room -= net * part;
      if (part >= 1) it.units = 0;
      else { it.hiddenKcal = Math.round(gross * (1 - part)); it.kg = Math.max(0.5, (Number(it.kg) || 0.5) * (1 - part)); }
    }
    if (!(c.items || []).some(it => units(it) > 0)) c.looted = true;
    out.kg = kg1(out.kg);
    out.leftKcal = bodyMeatKcal(c);
    return out;
  }
  // Back from a body, they say what is left on it, and whoever is home and had
  // heard of it knows that much: nothing left, and it is no longer a place to go.
  function haulTold(ref, leftKcal, vid) {
    if (!ref) return;
    for (const id of atHavenNow().concat(vid && vid !== G.villagerId ? [vid] : [])) {
      const mem = G.mapmemOf(id);
      if (!(leftKcal > 0)) mem.sites = mem.sites.filter(q => q.ref !== ref);
      else for (const q of mem.sites) if (q.ref === ref) q.estKcal = leftKcal;
    }
  }
  function haulNote(vid, o, kg, leftKcal) {
    const v = G.state.village, site = (o && o.haulSite) || {};
    const news = (v.haulNews || []).filter(n => today() - n.day <= 1);
    news.push({ day: today(), vid, x: o && o.tx, y: o && o.ty, what: bare((o && o.haulLabel) || 'carcass'), kg: kg1(kg || 0), left: kg1((leftKcal || 0) / kcalPerKg()), why: o && o.haulWhy || null, gone: o && o.haulGone || null, told: site.toldBy === G.villagerId });
    v.haulNews = news.slice(-8);
    haulTold(o && o.targetRef, o && o.haulGone ? 0 : leftKcal || 0, vid);
  }
  function haulNews() {
    return ((G.state.village || {}).haulNews || []).filter(n => n.day === today()).map(n => {
      const who = G.placeLoreWho ? G.placeLoreWho(n.vid) : G.displayName(n.vid);
      const thing = G.articlePhrase ? G.articlePhrase(n.what) : 'the ' + n.what;
      const why = n.told ? ', as you told it' : n.why === 'food' ? ', with food short' : n.why === 'strange' ? ', to learn what it is' : '';
      return Object.assign({}, n, { text: `${who} went for ${thing}${why}: ` + (n.kg > 0 ? `${kgWord(n.kg)} home` + (n.left >= 0.5 ? `, ${kgWord(n.left)} left lying` : ', nothing left') : n.gone === 'turned' ? 'it had turned' : n.gone === 'gone' ? 'there was nothing left of it' : 'nothing worth bringing back') });
    });
  }

  Object.assign(G, {
    landKill, leaveKill, killRead, killTake, killPutDown, killTell, killSharesHome,
    carryCapacityOf: capacityOf, carryRoomOf: roomOf, carryRoomKcal: vid => roomOf(vid) * kcalPerKg(),
    bodyMeatKcal, takeBodyMeat, haulNote, haulNews,
  });

  const _home = G.returnToVillage;
  G.returnToVillage = function () {
    const r = _home.apply(this, arguments);
    try { killSharesHome(); } catch (e) { warn('home', e); }
    return r;
  };
  const _end = G.endDay;
  G.endDay = function () {
    try { huntersTell(); } catch (e) { warn('hunters tell', e); }
    const r = _end.apply(this, arguments);
    try { killSharesHome(); } catch (e) { warn('dawn', e); }
    return r;
  };
  // Whoever falls with a share of the kill on them, falls with it.
  const _death = G.registerDeath;
  G.registerDeath = function (opts) {
    const c = _death.apply(this, arguments);
    try {
      const vid = opts && opts.villagerId, v = G.state.village;
      if (c && vid && (v.killShares || []).some(q => q.vid === vid)) {
        for (const q of v.killShares) if (q.vid === vid) c.items.push(q.item);
        v.killShares = v.killShares.filter(q => q.vid !== vid);
      }
    } catch (e) { warn('fallen', e); }
    return c;
  };
})();
