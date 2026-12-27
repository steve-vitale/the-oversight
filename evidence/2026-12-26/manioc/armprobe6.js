'use strict';
// armprobe6.js (manioc: grain hooks keyed on the three manioc plant ids; raw = not detoxed, not cooked) <root> <seed> <policy> <days> <region|varied> <out>
// One run of the food-rule arms, on the checkout at <root>, through that
// checkout's own goals-probe (ARM none). Adds the exposure read the terms ask
// for first. Pure observation: wrappers record and pass through.
const path = require('path'), fs = require('fs');
const [root, seedS, policy, daysS, where, out] = process.argv.slice(2);
const seed = +seedS, days = +daysS;
process.env.SIM_LANDING = 'varied';
const SH = require(path.join(root, 'scripts', 'sim-harness.js'));
const MUST_COOK_RE = /must be cooked|must leach|never eat raw/i;
const X = { bearerAte: {}, villageAte: {}, bearerRawUnsafe: 0, bearerRawUnsafeKcal: 0, villageRawUnsafe: 0, villageRawUnsafeKcal: 0,
  playerDetox: 0, villageDetox: 0, hungryOnlyRiskyDays: 0, bearerDeaths: 0, region: null, errors: 0,
  bearerRawPlantUnits: 0, plantCooks: 0, needlessCooks: 0, bearerIllPlant: 0, bearerIllMeat: 0,
  gapUnsafeEaten: 0, gapPoisonEaten: 0, gapParasiteEaten: 0, gapMeatFirstBulk: 0, gapMeatFirstOne: 0,
  // v2 (lead 2026-12-25): what was eaten, from the game's own intake book
  // (recordHarvestIntake, accepted calls only), and the fire's ticks spent
  // cooking (consumeCookFire): time and fuel are the same ticks.
  intake: { npc: 0, npcAffected: 0, npcPlant: 0, player: 0, playerAffected: 0, playerPlant: 0 }, intakeByDay: {},
  cookTicks: 0, plantCookTicks: 0, unsafeNames: {},
  // v3 (w11 2026-12-26): what the bearer took from the pantry (pack kcal gained by its takes), and its cooks.
  takes: { calls: 0, kcal: 0, bulkCalls: 0, bulkKcal: 0, withWarned: 0, withWarnedKcal: 0, warnedHeldKcal: 0, warnedCookable: 0 }, daysAt: [],
  // v5 (w11 2026-12-26): Pearl millet and Sorghum, raw and cooked, eaten by the village and the bearer, and illness with them.
  grain: {}, bearerCooks: { calls: 0, done: 0 }, donateKcal: 0 };
let G = null;
const origLoad = SH.loadGame, origSetup = SH.setupGame;
SH.loadGame = async function (o) { const r = await origLoad.apply(this, arguments); G = r.Game; return r; };
SH.setupGame = async function (Game) {
  if (where !== 'varied') Game.debugRegion = where;
  const r = await origSetup.apply(this, arguments);
  install(Game); return r;
};
function install(Game) {
  const plants = {}; for (const p of Game.data.plants || []) plants[p.id] = p;
  const C = Game.data.cooking || {}, fm = { shoots: 'greens', berries: 'fruit', roots: 'tuber', nuts: 'nut' };
  const cls = pid => (C.plantClasses || {})[pid] || fm[(plants[pid] || {}).form] || 'greens';
  const unsafe = pid => { const p = plants[pid]; return !!p && (!!p.detox || p.edibility === 'cook' || MUST_COOK_RE.test(p.preparation || '')); };
  const affected = pid => !!plants[pid] && (unsafe(pid) || !['greens', 'fruit'].includes(cls(pid)));
  const rawLike = it => it && it.foodState !== 'cooked' && !it.detoxed && it.foodState !== 'preserved';
  const add = (o, pid, k) => { o[pid] = (o[pid] || 0) + k; };
  const MAN = new Set(['bitter_cassava', 'sweet_cassava', 'cassava']); const GRAIN = { test: n => false }; const isM = it => !!(it && MAN.has(it.plantId));
  const gr = n => X.grain[n] || (X.grain[n] = { villageRawUnits: 0, villageCookedUnits: 0, villageMealsRaw: 0, villageMealsCooked: 0, villageSickWithIt: 0, bearerRawUnits: 0, bearerCookedUnits: 0, bearerHarmed: 0, bearerCommunalHarmed: 0 });
  const tme = Game.trackMealExposure;
  if (typeof tme === 'function') Game.trackMealExposure = function (exposure, item, cooked) {
    const r = tme.apply(this, arguments);
    try { if (exposure && item && isM(item) && item.diseaseRisk && !item.detoxed && !(cooked && !item.diseaseRisk.detox)) (exposure._grain = exposure._grain || new Set()).add(item.plantId); } catch (e) { X.errors++; }
    return r;
  };
  const vfp = Game.villagerFoodPoisoning;
  if (typeof vfp === 'function') Game.villagerFoodPoisoning = function (v, vid, exposure) {
    const r = vfp.apply(this, arguments);
    try { if (r && exposure && exposure._grain) for (const n of exposure._grain) gr(n).villageSickWithIt++; } catch (e) { X.errors++; }
    return r;
  };
  const eo = Game.eatOne;
  if (typeof eo === 'function') Game.eatOne = function (idx) {
    const it = (this.state.scholar.inventory || [])[idx]; const g = isM(it) ? it.plantId : null;
    const raw = g && !it.detoxed && it.foodState !== 'cooked', u0 = it ? it.units : 0, h0 = this.state.scholar.health;
    const r = eo.apply(this, arguments);
    try { if (g) { const eaten = u0 - (it.units || 0) || (this.state.scholar.inventory.includes(it) ? 0 : u0); if (eaten > 0) { gr(g)[raw ? 'bearerRawUnits' : 'bearerCookedUnits'] += eaten; if (this.state.scholar.health < h0) gr(g).bearerHarmed++; } } } catch (e) { X.errors++; }
    return r;
  };
  const eso = Game.eatStashOne;
  if (typeof eso === 'function') Game.eatStashOne = function (idx) {
    const st = this.state.scholar.prepStash || []; const it = st[idx]; const g = isM(it) ? it.plantId : null;
    const raw = g && !it.detoxed && it.foodState !== 'cooked', u0 = it ? it.units : 0, h0 = this.state.scholar.health;
    const r = eso.apply(this, arguments);
    try { if (g) { const eaten = u0 - (it.units || 0) || (st.includes(it) ? 0 : u0); if (eaten > 0) { gr(g)[raw ? 'bearerRawUnits' : 'bearerCookedUnits'] += eaten; gr(g).bearerStashUnits = (gr(g).bearerStashUnits || 0) + eaten; if (this.state.scholar.health < h0) gr(g).bearerHarmed++; } } } catch (e) { X.errors++; }
    return r;
  };
  const pmc = Game.playerMealConsequences;
  if (typeof pmc === 'function') Game.playerMealConsequences = function (items) {
    const h0 = this.state.scholar.health; const r = pmc.apply(this, arguments);
    try { const gs = (items || []).filter(e => e && e.item && isM(e.item)); for (const e of gs) gr(e.item.plantId)[this.fireCooked(e.item, e.cooked) ? 'bearerCookedUnits' : 'bearerRawUnits'] += e.units || 0; if (gs.length && this.state.scholar.health < h0) gr(gs[0].item.plantId).bearerCommunalHarmed++; } catch (e) { X.errors++; }
    return r;
  };
  const pd = Game.pantryDraw;
  Game.pantryDraw = function (v, want, opts) {
    const r = pd.apply(this, arguments);
    try {
      if (v === this.state.village) for (const x of r.items || []) {
        const it = x.item, pid = it && it.plantId, k = (x.units || 0) * (x.effectiveKcal || 0);
        if (isM(it)) { const c = !!it.detoxed || this.fireCooked(it, x.cooked, !!(opts && opts.cook)); const G2 = gr(it.plantId); G2[c ? 'villageCookedUnits' : 'villageRawUnits'] += x.units || 0; G2[c ? 'villageMealsCooked' : 'villageMealsRaw']++; }
        if (!affected(pid)) continue;
        add(X.villageAte, pid, k);
        const cookedHere = this.fireCooked ? this.fireCooked(it, x.cooked, !!(opts && opts.cook)) : x.cooked;
        if (unsafe(pid) && rawLike(it)) {
          if (plants[pid].detox && opts && opts.cook && x.cooked) X.villageDetox++;
          else if (!cookedHere || plants[pid].detox) { X.villageRawUnsafe++; X.villageRawUnsafeKcal += k; }
        }
      }
    } catch (e) { X.errors++; }
    return r;
  };
  let inEat = 0;
  const say0 = Game.say;
  Game.say = function (m) {
    try {
      const t = String(m), mm = inEat && /The (.+) was (.+)\. Fever by nightfall/.exec(t);
      if (mm) { if (/raw meat/.test(mm[2])) X.bearerIllMeat++; else X.bearerIllPlant++; }
    } catch (e) { X.errors++; }
    return say0.apply(this, arguments);
  };
  const isPlantItem = it => it && plants[it.plantId] && (it.foodKind === 'plant' || it.foodKind === 'nut');
  const cookWatch = (fn) => {
    const f = Game[fn]; if (typeof f !== 'function') return;
    Game[fn] = function () {
      const conts = [this.state.scholar.inventory || [], this.state.scholar.prepStash || []];
      const snap = []; for (const c of conts) for (const it of c) if (isPlantItem(it) && it.foodState !== 'cooked') snap.push(it);
      const plantHere = fn === 'cookAll' ? snap.length > 0 : (() => { try { const it = (this.state.scholar.inventory || [])[arguments[0]]; return isPlantItem(it); } catch (e) { X.errors++; return false; } })();
      if (plantHere) cookingPlant++;
      let r; try { r = f.apply(this, arguments); } finally { if (plantHere) cookingPlant--; }
      try { for (const it of snap) if (it.foodState === 'cooked') { X.plantCooks++; if (!unsafe(it.plantId)) X.needlessCooks++; } } catch (e) { X.errors++; }
      return r;
    };
  };
  cookWatch('cookFood'); cookWatch('cookAll');
  const rhi = Game.recordHarvestIntake;
  if (typeof rhi === 'function') Game.recordHarvestIntake = function (eater, portions, route) {
    const ok = rhi.apply(this, arguments);
    try {
      if (ok) {
        const fr = typeof eater === 'string' ? { who: eater, role: eater === this.villagerId ? 'player' : 'npc', day: this.state.scholar.day } : eater;
        const role = fr && fr.role === 'player' ? 'player' : 'npc', d = fr && fr.day != null ? fr.day : this.state.scholar.day;
        const row = X.intakeByDay[d] || (X.intakeByDay[d] = [0, 0, 0, 0]);
        for (const p of portions || []) {
          if (!(Number.isFinite(p.kcal) && p.kcal > 0)) continue;
          const pid = p.item && p.item.plantId, aff = affected(pid), pl = !!plants[pid];
          X.intake[role] += p.kcal; if (aff) X.intake[role + 'Affected'] += p.kcal; if (pl) X.intake[role + 'Plant'] += p.kcal;
          const o = role === 'player' ? 2 : 0; row[o] += p.kcal; if (aff) row[o + 1] += p.kcal;
        }
      }
    } catch (e) { X.errors++; }
    return ok;
  };
  let cookingPlant = 0;

  const WARN = /risky|needs cooking|worms|cook it/i;
  const warnedRows = () => ((Game.state.scholar || {}).inventory || []).filter(i => i && (i.kcalEach || 0) > 0 && i.edible !== false && (i.units || 0) > 0 && !i.bonded && WARN.test(String(Game.foodMarker(i) || '')) && !Game.isSpoiled(i));
  const packK = () => ((Game.state.scholar || {}).inventory || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 0), 0);
  for (const [fn, c, k] of [['takeFromPantry', 'calls', 'kcal'], ['takeFromPantryBulk', 'bulkCalls', 'bulkKcal']]) {
    const f0 = Game[fn]; if (typeof f0 !== 'function') continue;
    Game[fn] = function () { try { const w = warnedRows(); if (w.length) { X.takes.withWarned++; X.takes.warnedHeldKcal += w.reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 0), 0); if (Game.nearFire() && w.some(i => i.rawKcal || (i.foodKind === 'meat' && i.foodState === 'cleaned') || (i.needsCooking && i.diseaseRisk))) X.takes.warnedCookable++; } } catch (e) { X.errors++; }
      const a = packK(); const r = f0.apply(this, arguments); try { X.takes[c]++; X.takes[k] += Math.max(0, packK() - a); } catch (e) { X.errors++; } return r; };
  }
  const cf0 = Game.cookFood;
  if (typeof cf0 === 'function') Game.cookFood = function (idx) { const it = (Game.state.scholar.inventory || [])[idx]; const b = it && it.rawKcal; const r = cf0.apply(this, arguments); try { X.bearerCooks.calls++; if (b && !it.rawKcal) X.bearerCooks.done++; } catch (e) { X.errors++; } return r; };
  const ccf = Game.consumeCookFire;
  if (typeof ccf === 'function') Game.consumeCookFire = function (ticks) {
    try { if (Number.isFinite(ticks) && ticks > 0) { X.cookTicks += ticks; if (cookingPlant) X.plantCookTicks += ticks; } } catch (e) { X.errors++; }
    return ccf.apply(this, arguments);
  };
  for (const fn of ['eat', 'eatOne', 'eatPortions', 'eatAt', 'eatStashOne']) {
    const f = Game[fn]; if (typeof f !== 'function') continue;
    Game[fn] = function () {
      const inv = fn === 'eatStashOne' ? (this.state.scholar.prepStash || []) : (this.state.scholar.inventory || []);
      const ap = (this.state.codex || {}).animalPrep || {};
      const snap = inv.map(it => [it, it.units || 0, it.kcalEach || 0, rawLike(it), !!(it && String(it.plantId || '').startsWith('meat_') && !(ap[String(it.plantId).slice(5)] || {}).prepKnown)]);
      inEat++;
      let r; try { r = f.apply(this, arguments); } finally { inEat--; }
      try {
        const now = fn === 'eatStashOne' ? (this.state.scholar.prepStash || []) : (this.state.scholar.inventory || []);
        for (const [it, u, k, raw, meatFirst] of snap) {
          const left = now.indexOf(it) < 0 ? 0 : (it.units || 0), pid = it.plantId;
          if (!(u > left)) continue;
          const n = u - left;
          if (it.safe === false) { X.gapUnsafeEaten += n; const nm = String(it.name || it.plantId || '?') + ' | ' + (it.plantId || '') + ' | ' + (it.foodKind || '') + '/' + (it.foodState || '') + ' | k' + k + ' | ' + fn; X.unsafeNames[nm] = (X.unsafeNames[nm] || 0) + n; }
          if (it.poisonRisk) X.gapPoisonEaten += n;
          if (it.parasiteRisk && (it.foodState !== 'cooked' || it.undercooked)) X.gapParasiteEaten += n;
          if (meatFirst) { if (fn === 'eat') X.gapMeatFirstBulk++; else X.gapMeatFirstOne++; }
          if (isPlantItem(it) && raw) X.bearerRawPlantUnits += n;
          if (!affected(pid)) continue;
          add(X.bearerAte, pid, (u - left) * k);
          if (unsafe(pid) && raw) { X.bearerRawUnsafe += (u - left); X.bearerRawUnsafeKcal += (u - left) * k; }
        }
      } catch (e) { X.errors++; }
      return r;
    };
  }
  const dx = Game.detoxFood;
  if (typeof dx === 'function') Game.detoxFood = function () { const r = dx.apply(this, arguments); if (r) X.playerDetox++; return r; };
  // Bot days hungry holding only food the bulk Eat now leaves (arm A on).
  const ed = Game.endDay;
  if (typeof ed === 'function') Game.endDay = function () {
    try { const m = Game.map || {}, home = Game.havenTile ? Game.havenTile() : null; X.daysAt.push([Game.state.scholar.day, m.px, m.py, (Game.journeyAtHome ? !!Game.journeyAtHome() : null), Game.villagerId]); } catch (e) { X.errors++; }
    try {
      const s = this.state.scholar, cap = this.kcalCap ? this.kcalCap() : 2400;
      const food = (s.inventory || []).filter(i => (i.kcalEach || 0) > 0 && (i.units || 0) > 0 && i.edible !== false);
      if (s.kcal < cap * 0.5 && food.length && this.bearerLeavesRaw && food.every(i => this.bearerLeavesRaw(i))) X.hungryOnlyRiskyDays++;
    } catch (e) { X.errors++; }
    return ed.apply(this, arguments);
  };
}
(async () => {
  const GP = require(path.join(root, 'scripts', 'goals-probe.js'));
  const r = await GP.probe({ seed, policyName: policy, days, arm: 'none' });
  try { X.region = G.state.region; try { const C = G.state.codex.plants || {}; X.mKnown = {}; for (const id of ['bitter_cassava', 'sweet_cassava', 'cassava']) X.mKnown[id] = C[id] ? { level: C[id].level || 0, harm: !!C[id].rawHarmKnown } : null; } catch (e) { X.errors++; } X.bearerDeaths = (G.state.telemetry || []).filter(e => e.type === 'death' && e.player).length; } catch (e) { X.errors++; }
  const keep = ['seed', 'policy', 'day', 'over', 'won', 'alive', 'communityLost', 'famineLost', 'runEnd', 'humanDeaths', 'deathCauses', 'hungry', 'residentDays', 'residentsByDay', 'sampleDays', 'start', 'maxHungryDays', 'fedKcal'];
  const row = {}; for (const k of keep) row[k] = r[k];
  if (process.env.ARMPROBE_FULL) row.full = r;
  row.where = where; row.exposure = X;
  fs.writeFileSync(out, JSON.stringify(row));
  console.log('DONE ' + out);
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
