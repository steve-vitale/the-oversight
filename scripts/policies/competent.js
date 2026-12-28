// policies/competent.js — plays like an aware, experienced player (Steve 2026-10-09).
// Heuristics, not optimal. Genuinely trying to win: learns plants, teaches,
// cooks everything, avoids disease vectors, fights only with advantage,
// keeps the takes/gives ledger honest. This is the skill-ceiling seed.
'use strict';
const idle = require('./idle');
const { answerDepth } = require('./depth-choice');
const {chooseConversationChoice}=require('./conversation-pages');
const {readMoot}=require('./moot-wait');
const { vinebank } = require('./vinebank'); // materials-banking arm (VINEBANK=1, default OFF)
const snareteach = require('./snareteach'); // teach-drive arm (SNARETEACH=1, default OFF)
const {answerNearbyRequest}=require('./village-requests');

// COMPETENT_WARM (journey social r39 2026-10-21): warm acts (donations,
// promise-keeping, comfort, answering begs) are part of the competent base.
// Setting COMPETENT_WARM=0 strips them so a driver can play a competent but
// socially distant player. Default ON — every other consumer of this policy
// is byte-identical.
const COMPETENT_WARM = process.env.COMPETENT_WARM !== '0';

// DAWNREFUSE (refusal-spam fix 2026-10-15): per-dawn refusal-voice flags.
// When the scholar's hands can't reach the pantry, every iteration of the
// guard loop in competentEat would voice the engine's honest refusal
// ("The pantry is in the hall. Your hands are not.") — ~40-50 identical
// beats per dawn. The flag records the last scholar-day each Game object
// was refused on, so the voice fires once per dawn; a WeakMap keyed on the
// Game object keeps sequential seeds in one process from leaking flags.
const _dawnRefusedDays = new WeakMap();

// NOTHINGEDIBLE (nothing-edible guard-loop spam fix 2026-10-17, finding #473):
// per-day pack-eat voice flags. When the scholar's pack holds no edible food,
// every competentEat re-attempt voices the engine's full-inventory
// "Nothing edible. (<list> — not food yet: <prep hint>.)" beat byte-identical
// again — up to 105 in a single day (feastvoice census 2026-10-17). The flag
// records the last scholar-day each Game object heard it plus the pack state
// at that moment; a re-attempt with an unchanged pack is skipped (the engine
// would voice the same beat and move no state — same voice-only doctrine as
// DAWNREFUSE). A changed pack (forage haul, pantry take, aid parcel)
// re-attempts honestly. Env kill: NOTHINGEDIBLE_GATE='0' restores the old
// path (default ON). WeakMap keyed on the Game object so sequential seeds in
// one process don't leak flags.
const _packNothingDays = new WeakMap();

// Cultivated food uses the same raw/unknown/shelling contract as wild food.
// These guards change controller decisions only; never rewrite physical food.
function gardenFoodReady(Game, it) {
  if (!it?.gardenShares) return true;
  return it.edible !== false && !it.needsCooking && it.safe !== false &&
    !it.diseaseRisk && !it.poisonRisk && !it.parasiteRisk && !Game.isSpoiled(it);
}
function gardenActorGuard(Game, allowEncounter=false) {
  const state=Game.state,scholar=state.scholar,id=Game.villagerId,x=Game.map.px,y=Game.map.py;
  return ()=>Game.state===state&&Game.state.scholar===scholar&&Game.villagerId===id&&
    !Game.over&&(allowEncounter||(!Game.inCombat()&&!Game.pendingEncounter))&&Game.map.px===x&&Game.map.py===y;
}
function prepareGardenFood(Game,ctx) {
  const active=gardenActorGuard(Game);let prepared=0,attempts=0;
  for(const item of (Game.state.scholar.inventory||[]).slice()) {
    if(!active()||attempts>=6)break;
    if(!item.gardenShares||Game.isSpoiled(item))continue;
    const shell=item.foodKind==='nut'&&item.foodState==='in_shell';
    const cook=item.needsCooking&&item.diseaseRisk&&Game.nearFire();
    if(!shell&&!cook)continue; // unknown crops and unresolved risks stay unavailable
    const index=Game.state.scholar.inventory.indexOf(item);if(index<0)continue;
    const before=JSON.stringify(item);attempts++;
    if(shell)Game.shellNuts(index);else Game.cookFood(index);
    if(JSON.stringify(item)!==before)prepared++;
  }
  ctx.gardenPrepAttempts=(ctx.gardenPrepAttempts||0)+attempts;
  ctx.gardenPreparations=(ctx.gardenPreparations||0)+prepared;
  return prepared;
}
// Bulk Eat consumes risky ready plants too. If any such garden food is held,
// select real safe portions instead; a lack of fire must never make it edible.
function eatAroundUnpreparedGarden(Game) {
  if(!(Game.state.scholar.inventory||[]).some(it=>it.gardenShares&&!gardenFoodReady(Game,it)))return false;
  const active=gardenActorGuard(Game,true);
  for(let n=0;n<64&&active()&&Game.state.scholar.kcal<Game.kcalCap();n++) {
    const inv=Game.state.scholar.inventory;
    const candidates=inv.map((it,index)=>({it,index})).filter(({it})=>it.units>0&&it.kcalEach>0&&it.edible!==false&&gardenFoodReady(Game,it)&&!Game.isSpoiled(it));
    candidates.sort((a,b)=>(a.it.spoilDay??99999)-(b.it.spoilDay??99999));
    if(!candidates.length)break;
    const {it,index}=candidates[0],units=it.units,kcal=Game.state.scholar.kcal;
    Game.eatOne(index);
    if(active()&&it.units===units&&Game.state.scholar.kcal===kcal)break;
  }
  return true;
}

// Pack fingerprint: name|units|kcalEach|foodState|edible-flag per stack, in
// pack order. Recomputed AFTER the attempt so the engine's spoil-purge is
// part of the recorded state.
function _packStateKey(Game) {
  try {
    const inv = ((Game.state || {}).scholar || {}).inventory || [];
    return inv.map(i => [i && i.name, (i && i.units) || 0, (i && i.kcalEach) || 0,
      (i && i.foodState) || '', i && i.edible === false ? '0' : '1'].join('|')).join(';');
  } catch (e) { return ''; }
}
function _packHasEdibleFood(Game) {
  try {
    const inv = ((Game.state || {}).scholar || {}).inventory || [];
    return inv.some(i => i && (i.kcalEach || 0) > 0 && (i.units || 0) > 0 && i.edible !== false);
  } catch (e) { return false; }
}
// VOICE ONLY. Gate the policy's pack-eat re-attempt on what the last attempt
// established: if it left a pack with nothing edible and the pack is
// unchanged, the engine's beat would be identical — skip the call. Any pack
// change (or a new day) re-arms the attempt.
function packEatOnce(Game) {
  if(eatAroundUnpreparedGarden(Game))return;
  if (process.env.NOTHINGEDIBLE_GATE === '0') { try { Game.eat(); } catch (e) {} return; }
  let day = 0;
  try { day = (Game.state && Game.state.scholar && Game.state.scholar.day) || 0; } catch (e) {}
  const key = _packStateKey(Game);
  const rec = _packNothingDays.get(Game);
  if (rec && rec.day === day && rec.key === key) return; // already heard it today on this pack
  try { Game.eat(); } catch (e) {}
  try {
    if (!_packHasEdibleFood(Game)) _packNothingDays.set(Game, { day, key: _packStateKey(Game) });
  } catch (e) {}
}

// HAVEN TAKE (w9 2026-12-24, the coordinator's call; Steve: abilities
// "were always meant to be powered by food"): how much a bearer takes from
// Haven's stores to eat. The coming day and night come first: up to the
// bar's fed line (fullLine). A bank above it (deep_reserves and the furnace
// line raise kcalCap to five times a day) fills from Haven only out of the
// stores' plenty, what sits above the plenty line (Game.feedHeadroomKcal,
// the "Feed it: the stores' plenty" row); otherwise only from the bearer's
// own pack and catches. Without a bank (kcalCap = fullLine) this is the
// old take. The play loop's bedtime reads the same rule. The old bots
// filled the whole bank from the pantry (evidence/2026-12-24/bedtime-bank).
function havenTakeKcal(kcal, cap, fed, headroom) {
  cap = cap || 2400; fed = Math.min(cap, fed || cap);
  const need = Math.max(0, fed - kcal);
  const room = Math.max(0, cap - Math.max(kcal, fed));
  return need + Math.min(room, room > 0 ? Math.max(0, headroom || 0) : 0);
}
function gameHavenTakeKcal(Game, kcal) {
  const cap = Game.kcalCap(), fed = Game.fullLine ? Game.fullLine() : cap;
  let headroom = 0;
  if (cap > fed && Game.feedHeadroomKcal) { try { headroom = Game.feedHeadroomKcal() || 0; } catch (e) { console.error('competent feedHeadroomKcal: ' + (e && e.message)); headroom = 0; } }
  return havenTakeKcal(kcal, cap, fed, headroom);
}

// Eat like someone who knows the disease roster (DISEASES.md): cooked/safe
// food first, never human meat (trembles — cooking doesn't kill prions),
// never raw meat (trichinosis/gutrot). Re-scans each take since indices shift.
// HAVEN PUT-DOWN (w9 2026-12-24): at home, a pack full of the haul refused
// every pantry take ("Too heavy"), and the bearer starved on the night meal
// beside full stores (capable-answers, seed 79402: 32 of 32 kg of hides, horns,
// knives, helms, teeth). A player puts the haul down at home first: weapons
// and armor in the armory, tools and materials in the stash, and only what no
// Haven store takes is left behind, heaviest first, until the food fits.
// Never put down: food, medicine, bonded gear or keepsakes, unopened
// packages, trophies or keys. Worn and equipped things are not in the pack.
// Inside the hall only. COMPETENT_NOPUTDOWN=1 is the old bot.
const _putDownLog = new WeakMap();
// putDownTotals: the same counts for the whole process (one run per process
// in the sims), read by measurement hooks.
const putDownTotals = { refused: 0, stashed: {}, dropped: {}, kept: 0 };
function putDownLog(Game) { let l = _putDownLog.get(Game); if (!l) { l = { refused: 0, stashed: {}, dropped: {}, kept: 0 }; _putDownLog.set(Game, l); } return new Proxy(l, { get: (t, k) => t[k], set: (t, k, val) => { if (typeof val === 'number' && typeof putDownTotals[k] === 'number') putDownTotals[k] += val - (t[k] || 0); t[k] = val; return true; } }); }
function packKg(Game) {
  const inv = (Game.state.scholar || {}).inventory || [];
  return inv.reduce((t, i) => t + (i.kg || 0) * (i.units || 1), 0) + (Game.waterWeight ? Game.waterWeight() : 0);
}
// By use (the lead, 2026-12-24): ammunition stays while the bearer carries
// the weapon that fires it (the pack or worn); food still to be prepared
// (a trapped animal, a carcass) goes to the kitchen counter, the way the game
// already stages it, and neither is ever dropped.
function itemDef(Game, it) { const id = it && (it.itemId || it.id); return id ? ((Game.data || {}).items || []).find(d => d.id === id) : null; }
function ammoKey(it) { return it && (it.material || it.itemId || it.id); }
function carriedAmmoKeys(Game) {
  const s = Game.state.scholar || {}, keys = new Set();
  const carried = (s.inventory || []).concat(Object.values(s.equipped || {}).filter(Boolean));
  for (const w of carried) { const d = itemDef(Game, w); if (d && d.weapon && d.weapon.ammo) keys.add(d.weapon.ammo); }
  return keys;
}
// Ammunition by what it feeds (the lead, 2026-12-24: "Keep by what the item
// feeds, not by its class name"): anything some weapon fires (its def's
// weapon.ammo, the key the game's ammoCount reads). A Fusion cell is a
// 'material' that the fusion weapons fire; Heartseeker Arrows are class
// 'ammo' that no weapon fires.
function feedsAWeapon(Game, it) {
  const keys = new Set();
  for (const d of ((Game.data || {}).items || [])) if (d && d.weapon && d.weapon.ammo) keys.add(d.weapon.ammo);
  return keys.has(ammoKey(it));
}
function isAmmo(Game, it) { return feedsAWeapon(Game, it); }
function toPrep(Game, it) { try { return !!(Game.isUnprocessed && Game.isUnprocessed(it)); } catch (e) { console.warn('[competent] unprocessed', e && e.message); return false; } }
function neverDrop(Game, it) { return isAmmo(Game, it) || toPrep(Game, it); }
function keepInPack(Game, it) {
  if (!it) return true;
  if (carriedAmmoKeys(Game).has(ammoKey(it))) return true;
  if ((it.kcalEach || 0) > 0 || it.edible) return true;
  if (it.bonded || (Game.isKeepsake && Game.isKeepsake(it))) return true;
  if (it.unopened) return true;
  if (Game.isMedicine && Game.isMedicine(it)) return true;
  const nm = ((it.id || '') + ' ' + (it.itemId || '') + ' ' + (it.name || '')).toLowerCase();
  if (/trophy|necklace|skull|mask|\bkey\b|_key\b/.test(nm) || it.trophy || it.key) return true;
  return false;
}
function havenPutDown(Game, needKg) {
  const log = putDownLog(Game);
  if (process.env.COMPETENT_NOPUTDOWN === '1') return 0;
  // Where the stores can be reached is where the haul can go: inside the
  // hall, or from anywhere at Full Integration ('remote', System
  // requisition: the same access the take itself uses; most capable takes
  // are remote). Dropping is for home only: on the Haven tile, never in the
  // field, where the haul would be lost.
  let access = 'none', atHome = false;
  try {
    access = Game.havenStoresAccess ? Game.havenStoresAccess() : 'none';
    const t = Game.playerTile ? Game.playerTile() : null;
    atHome = access === 'inside' || !!(t && t.type === 'haven');
  } catch (e) { console.warn('[competent] put down access', e && e.message); return 0; }
  if (access !== 'inside' && access !== 'remote') return 0;
  const cap = Game.carryCapacity ? Game.carryCapacity() : 20;
  let moved = 0;
  const away = new Set(); // away from home: what could not be stashed stays
  for (let pass = 0; pass < 40 && packKg(Game) + needKg > cap; pass++) {
    const inv = Game.state.scholar.inventory || [];
    const rows = inv.map((it, i) => ({ it, i, w: (it.kg || 0) * (it.units || 1) })).filter(x => x.w > 0 && !keepInPack(Game, x.it) && !away.has(x.it)).sort((a, b) => b.w - a.w || b.i - a.i);
    if (!rows.length) { log.kept++; break; }
    const { it, i } = rows[0], name = it.name || it.id || '?', k0 = packKg(Game);
    const tries = [];
    if (Game.isStashableWeapon && Game.isStashableWeapon(it)) tries.push(() => Game.donateWeapon(i));
    if (Game.isStashableArmor && Game.isStashableArmor(it)) tries.push(() => Game.donateArmor(i));
    const def = ((Game.data || {}).items || []).find(d => d.id === (it.itemId || it.id));
    if (def && (def.class === 'tool' || (def.tool && (def.tool.woodcut || def.tool.pry)))) tries.push(() => Game.donateTool(i));
    const mat = it.material || it.itemId || it.id;
    if (mat && Game.materialCount && Game.materialCount(mat) > 0) tries.push(() => Game.donateMaterial(mat, Game.materialCount(mat)));
    if (atHome && toPrep(Game, it) && Game.stageForPrep) tries.push(() => Game.stageForPrep());
    let stored = false;
    for (const t of tries) { try { t(); } catch (e) { console.warn('[competent] put down', e && e.message); } if (packKg(Game) < k0) { stored = true; break; } }
    if (stored) { log.stashed[name] = (log.stashed[name] || 0) + 1; putDownTotals.stashed[name] = (putDownTotals.stashed[name] || 0) + 1; }
    else if (!atHome || neverDrop(Game, it)) { away.add(it); continue; }
    else {
      try { Game.dropItem(i); } catch (e) { console.warn('[competent] drop', e && e.message); }
      if (packKg(Game) < k0) { log.dropped[name] = (log.dropped[name] || 0) + 1; putDownTotals.dropped[name] = (putDownTotals.dropped[name] || 0) + 1; }
      else { log.kept++; break; }
    }
    moved++;
  }
  return moved;
}
function competentEat(Game) {
  const s = Game.state.scholar, vv = Game.state.village;
  const active=gardenActorGuard(Game,true);
  // EAT_FRAC (journey landing r10 2026-10-13): policy variants can lower the
  // eat trigger (e.g. EAT_FRAC=0.10 for a distracted player who forgets to
  // eat) to probe starvation pathways. Default 0.85 = unchanged behavior.
  const trig = Math.min(0.95, Math.max(0.02, parseFloat(process.env.EAT_FRAC || '0.85') || 0.85));
  try {
    if (s.kcal >= Game.kcalCap() * trig) return;
    // HONEST EATING (bal-survival 2026-10-10): eat from the PACK first
    // (your foraged food), pantry second. The old code took from the pantry
    // even with a full pack — making the player a net drain.
    // NOTHINGEDIBLE (2026-10-17): once the day's pack-eat has heard
    // "nothing edible" on an unchanged pack, don't re-attempt — the engine
    // would voice the identical beat again. Game-code eat verb untouched.
    packEatOnce(Game);
    if(!active())return;
    if (s.kcal >= Game.kcalCap() * trig) return;
    // DAWNREFUSE (2026-10-15, refusal-spam fix): VOICE ONLY. When the hands
    // can't reach the pantry (havenStoresAccess()==='none') every take in
    // the guard loop below would be refused anyway — the engine voices
    // honestly, returns null, changes no state. So refuse ONCE per dawn
    // and skip the loop. Game-code take verbs are untouched; the take
    // behavior (refused draws) is unchanged. Re-checked every upkeep call,
    // so a scholar who steps inside mid-dawn takes normally.
    if (process.env.DAWNREFUSE_GATE !== '0') {
      let handsBlocked = false;
      try { handsBlocked = !!(Game.havenStoresAccess && Game.havenStoresAccess() === 'none'); } catch (e) {}
      if (handsBlocked) {
        const day = (Game.state && Game.state.scholar && Game.state.scholar.day) || 0;
        if (_dawnRefusedDays.get(Game) !== day) {
          _dawnRefusedDays.set(Game, day);
          try { Game.say('The pantry is in the hall. Your hands are not.'); } catch (e) {}
        }
        return;
      }
    }

    let guard = 0;
    // COMPETENT_BANKALL=1 is the old take (the whole bank from the pantry).
    const k0 = s.kcal || 0, budget = process.env.COMPETENT_BANKALL ? Infinity : gameHavenTakeKcal(Game, k0);
    while (s.kcal < Game.kcalCap() * 0.95 && (s.kcal || 0) - k0 < budget && guard++ < 20) {
      const pantry = vv.pantry || [];
      let best = -1, bestScore = -99;
      for (let i = 0; i < pantry.length; i++) {
        const it = pantry[i];
        if (!it || (it.kcalEach || 0) <= 0 || !gardenFoodReady(Game,it)) continue;
        if (it.plantId === 'meat_human') continue; // trembles: no cure, ever
        let score = 1;
        const fs = it.foodState || '';
        if (fs === 'cooked' || fs === 'smoked' || fs === 'preserved' || fs === 'rendered') score = 10;
        else if (it.foodKind === 'meat' && it.diseaseRisk) score = -10; // the row says it is raw
        else if (fs === 'raw') score = (it.plantId || '').startsWith('meat_') ? -10 : 2;
        if (score > bestScore) { bestScore = score; best = i; }
      }
      if (best < 0 || bestScore < 0) break;
      {
        const unitKg = pantry[best].kg || 0.1, cap = Game.carryCapacity ? Game.carryCapacity() : 20;
        if (packKg(Game) + unitKg > cap) { putDownLog(Game).refused++; havenPutDown(Game, unitKg); }
      }
      try { Game.takeFromPantry(best); } catch (e) { break; }
      if(!active())break;
      // NOTHINGEDIBLE (2026-10-17): same gate — a take that added nothing to
      // the pack leaves the "nothing edible" verdict standing; a successful
      // take changes the pack key and re-arms the attempt honestly.
      try { packEatOnce(Game); } catch (e) { break; }
      if(!active())break;
    }
  } catch (e) {}
}

// ANSWER THE FIRE NETWORK (longsim food r4 2026-10-12): the aid instrument
// is the coalition's only non-national-gated food layer and it works
// end-to-end (offer -> inbound -> pantry; beg -> their pantry + trust) — but
// no competent-derived policy ever answered it, so every loop's sims measured
// a coalition food economy with the pipes shut. A competent player:
//   - ACCEPTS an aid offer. It only fires when Haven is genuinely struggling
//     and a rich neighbor noticed; there is no cost to saying yes.
//   - GIVES to a begging neighbor when the pantry can carry it (3x the ask,
//     1.5x when they once fed Haven — refusing a creditor costs double trust
//     and the ledger remembers). Refuses honestly otherwise.
function answerAidBeats(Game, ctx) {
  if (process.env.COMPETENT_AID === '0') return; // before/after harness gate
  const st = Game.state || {};
  const pantryKcal = () => {
    try { return ((Game.state.village || {}).pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0); } catch (e) { return 0; }
  };
  try {
    if (st.pendingAidOffer && Game.answerAidOffer) {
      Game.answerAidOffer('accept');
      ctx.aidOffersAccepted = (ctx.aidOffersAccepted || 0) + 1;
    }
  } catch (e) {}
  try {
    const beg = st.pendingAidBeg;
    if (beg && Game.answerAidBeg) {
      const ask = beg.amount || 1500;
      const pk = pantryKcal();
      let creditor = false;
      try {
        const led = Game.aidLedger ? Game.aidLedger(beg.villageId) : null;
        creditor = led && (led.receivedKcal || 0) > (led.givenKcal || 0);
      } catch (e) {}
      const give = pk > ask * (creditor ? 1.5 : 3);
      const r = Game.answerAidBeg(give ? 'give' : 'refuse');
      if (r === 'gave') ctx.aidGivenKcal = (ctx.aidGivenKcal || 0) + ask;
      else ctx.aidRefused = (ctx.aidRefused || 0) + 1;
    }
  } catch (e) {}
}

// Loot the dead: an experienced player strips corpses — one decision per
// corpse (corpseLootAll), not one per item stack. Never human meat
// (trembles). Range-checked inside the verb. LOOT_ALL=0 restores the old
// per-item path (sweep baseline control); default is batch.
function lootCorpses(Game, ctx) {
  try {
    if (!Game.corpses) return 0;
    const batch = Game.corpseLootAll && process.env.LOOT_ALL !== '0';
    const skipHuman = (it) => it.plantId === 'meat_human'; // trembles
    let units = 0; // batch: corpses cleared; per-item fallback: items taken
    for (const c of Game.corpses()) {
      if (!c || c.looted || c.buried) continue;
      // RANGE PRE-CHECK (batch-loot 2026-10-13): the old loop fired the verb
      // on every corpse on the map — 97% failed "Too far" (measured
      // competent/s11/30d: 176/182). A human doesn't tap loot on a body
      // three tiles away; skip out-of-range corpses before spending a
      // deliberate verb. Quiet: no "Too far" narration spam.
      try {
        if (Game._corpseCheckRange && Game._corpseCheckRange(c, true) === false) continue;
      } catch (e) {}
      const items = c.items || [];
      // only fire a deliberate verb when something takeable remains
      let takeable = 0;
      for (const it of items) {
        if (!it || (it.units == null ? 1 : it.units) <= 0) continue;
        if (it._left) continue;
        if (skipHuman(it)) continue;
        takeable++;
      }
      if (!takeable) continue;
      try {
        if (batch) {
          const r = Game.corpseLootAll(c.id, skipHuman);
          if (r && r.taken && r.taken.length > 0) { units++; ctx.looted = (ctx.looted || 0) + r.taken.length; }
        } else {
          for (let i = items.length - 1; i >= 0; i--) {
            const it = items[i];
            if (!it || (it.units == null ? 1 : it.units) <= 0) continue;
            if (skipHuman(it)) continue; // trembles
            try {
              const r = Game.corpseTakeItem(c.id, i);
              if (r) { units++; ctx.looted = (ctx.looted || 0) + 1; }
            } catch (e) {}
          }
        }
      } catch (e) {}
      if (units >= 12) break; // don't spend the whole day-part
    }
    return units;
  } catch (e) { return 0; }
}

function nearFire(Game) {
  try { return Game.nearFire(); } catch (e) { return false; }
}

// Cook every raw item in the pack when a fire is near. Raw = disease risk.
// sitAtTable: take the seat the day tablePreview() says it is ready, then
// answer the Table's choices the way a player reading the screen would:
// the strongest earned path (light branch preferred), never a volunteered
// trial by combat, never a build option whose stated stake ("(needs X N+)")
// the run does not meet. Deterministic: ties go to the first option.
const SIT_POLICIES = new Set((process.env.COMPETENT_SIT_POLICIES != null ? process.env.COMPETENT_SIT_POLICIES
  : 'competent,risk-aware,kind,deed-seeking,larceny-leaning,socialite,winseek').split(',').filter(Boolean));
// READ THE SCREEN (2026-11-14), FROM THE STATE (2026-12-28): the Table
// shows, per earned door, which way this run's price leans and whether the
// run has each fact the door reads; each beat says how far the main meter is
// from the bar, and a read option says whether the run has what it needs.
// Those are words now, never counts, so the bot reads the values the words
// come from (Game.tablePrice, tableDoorReads, tableBar, an option's met),
// never the prose.
const TABLE_BOLD_WORDS = /kill|lean|keep|name|real|freely|own|hunt|song|cold|public|truth|grain|no one|tear|twice|probe|deepen|refuse/i;
function tableDoorState(Game, pid) {
  const d = { price: 0, met: 0, reads: 0 };
  if (typeof Game.tableDoorLine !== 'function' || !Game.tableDoorLine(pid)) return null;
  d.price = (Game.tablePrice(pid) || {}).open | 0;
  const br = (Game.tableBranch && Game.tableBranch(pid)) || {};
  for (const r of (Game.tableDoorReads(pid, br.branch) || [])) { d.reads++; if (r.met) d.met++; }
  return d;
}
function tableStakesState(Game, T) {
  const b = (T && typeof Game.tableBar === 'function') ? Game.tableBar(T) : null;
  return b ? { have: b.have, bar: b.bar } : { bar: null, have: null };
}
function tableOptionScore(Game, o, T, prompt) {
  const id = String(o.id || ''), label = String(o.label || '');
  if (/trial/i.test(id) || /TRIAL BY COMBAT/i.test(label)) return -100;
  if (id.indexOf('path:') === 0 || id.indexOf('downgrade:') === 0) {
    // The door that fits what the run earned: its printed price and how many
    // of its reads the run meets; standing and the light branch break ties.
    const pid = id.slice(id.indexOf(':') + 1);
    let sc = 0;
    try {
      const d = id.indexOf('path:') === 0 ? tableDoorState(Game, pid) : null;
      if (d) sc += d.price * 2 + d.met * 3;
      const ep = (Game.tableEarnedPaths() || []).find(p => p.id === pid);
      sc += ((ep && ep.strength) || 0) / 50;
      const br = Game.tableBranch(pid);
      if (br && br.branch === 'light') sc += 1;
    } catch (e) { console.warn('[competent] table path score', e && e.message); }
    return sc;
  }
  const st = tableStakesState(Game, T);
  if (typeof o.met === 'boolean') {
    // 'ALSO' options are extra plays that do not spend the beat: first.
    return !o.met ? -50 : (/^ALSO:/.test(label) ? 12 : 6);
  }
  // Under the bar, the bolder-sounding option; otherwise the first one.
  if (st.bar != null && st.have < st.bar && TABLE_BOLD_WORDS.test(label)) return 2;
  return 0;
}
const { priceReady: tablePriceReady } = require('./table-judgment');
function sitAtTable(Game, ctx) {
  try {
    const pg = Game.progState ? Game.progState() : {};
    if (!pg.tableDone && Game.tablePreview && Game.tableTakeSeat) {
      const pv = Game.tablePreview();
      if (pv && pv.ready && !tablePriceReady(Game)) { ctx.priceWaits = (ctx.priceWaits || 0) + 1; }
      else if (pv && pv.ready) {
        // The Haven panel offers the capstone delivery; press it when the
        // capstone is the only thing the full seat still wants.
        let seatKind = pv.seat;
        const missing = String(pv.fullShortfall || '').replace(/^[^:]*:\s*/, '').replace(/\.$/, '').split(';').map(x => x.trim()).filter(Boolean);
        if (!pv.fullReady && missing.length && missing.every(x => /capstone/.test(x)) && Game.ladderCapstoneReady && Game.ladderDeliverCapstone) {
          for (const kind of ['feast_embassy', 'trade_charter', 'military_tribute']) {
            const rd = Game.ladderCapstoneReady(kind);
            if (!rd || !rd.ready) continue;
            const dr = Game.ladderDeliverCapstone(kind);
            if (dr && dr.ok) { ctx.capstoneDelivered = kind; seatKind = (Game.tablePreview() || pv).seat; break; }
          }
        }
        const r = Game.tableTakeSeat();
        if (r && r.ok) { ctx.seatTaken = (ctx.seatTaken || 0) + 1; ctx.seatDay = (Game.state.scholar || {}).day; ctx.seatKind = seatKind; }
      }
    }
    let n = 0, lastSig = null, stall = 0;
    while (!Game.over && n < 30) {
      if (Game.tbfight && !Game.tbfight.over) break; // a trial fight: the driver plays it
      const tc = (Game.state.scholar || {}).tableChoices;
      if (!tc || !tc.options || !tc.options.length || !Game.chooseTableOption) break;
      const sig = tc.frame + '|' + tc.options.map(o => o.id).join(',');
      if (sig === lastSig && ++stall >= 2) break;
      lastSig = sig;
      let T = {};
      try { T = Game.tableState ? Game.tableState() : {}; } catch (e) { T = {}; }
      let best = null;
      for (const o of tc.options) { const sc = tableOptionScore(Game, o, T, tc.prompt); if (!best || sc > best.sc) best = { o, sc }; }
      Game.chooseTableOption(best.o.id);
      n++;
      ctx.tableAnswers = (ctx.tableAnswers || 0) + 1;
    }
  } catch (e) {
    ctx.tableErrors = (ctx.tableErrors || 0) + 1;
    console.warn('[competent] sitAtTable', e && e.message);
  }
}
function cookPack(Game, ctx) {
  const active=gardenActorGuard(Game,true),encounterBefore=Game.inCombat()||Game.pendingEncounter;
  const gardenPrepared=prepareGardenFood(Game,ctx);
  if(!active()||(!encounterBefore&&(Game.inCombat()||Game.pendingEncounter)))return gardenPrepared;
  if (!nearFire(Game)) return 0;
  let cooked = 0;
  try {
    const inv = Game.state.scholar.inventory || [];
    for (let i = inv.length - 1; i >= 0&&active(); i--) {
      const it = inv[i];
      if (it && it.foodState === 'raw' && it.kcalEach > 0) {
        try { Game.cookFood(i); cooked++; } catch (e) {}
        if (cooked >= 6) break; // don't burn the whole day-part
      }
    }
  } catch (e) {}
  if (cooked) ctx.cooked = (ctx.cooked || 0) + cooked;
  return cooked;
}

// A fire to boil on (w6 r6, Haven's hearth, w11 2026-12-21): Haven's hearth
// only while it burns (nearFire skips a cold hearth), a lit tent fire, or
// beard moss. Without one the Boil press is refused ("Need a fire to boil
// water."), so it is not pressed. COMPETENT_BOIL_BLIND=1 is the old bot.
function canBoilHere(Game) {
  if (process.env.COMPETENT_BOIL_BLIND === '1') return true;
  try { return !!(Game.nearFire() || (Game.tentFireLit && Game.tentFireLit()) || (Game.hasAbility && Game.hasAbility('beard_moss'))); }
  catch (e) { console.warn('[competent] canBoilHere', e && e.message); return false; }
}
// Safe water: fill when near a source, boil first (needs fire or beard_moss),
// then drink. An experienced player never drinks risky water raw.
function drinkSafe(Game, ctx) {
  try {
    const s = Game.state.scholar;
    // fill a bottle when the tile offers water
    try {
      const t = Game.playerTile ? Game.playerTile() : null;
      const atHaven = (() => { try { return Game.playerAtHaven(); } catch (e) { return false; } })();
      if ((t && /creek|well|spring|river|pond|haven/i.test(t.type || '') || atHaven) && (s.water || []).length < 3) {
        try { Game.fillWater(); } catch (e) {}
      }
    } catch (e) {}
    if ((s.hydration || 0) >= 70) return;
    if (!(s.water || []).length) return;
    if (canBoilHere(Game)) { try { Game.boilWater(); } catch (e) { console.warn('[competent] boil', e && e.message); } }
    else ctx.boilNoFire = (ctx.boilNoFire || 0) + 1;
    try { Game.doAction('drink'); ctx.drank = (ctx.drank || 0) + 1; } catch (e) {}
  } catch (e) {}
}

// Ticks: check after wilderness time; remove cleanly only when skilled.
// Blind yanks botch into wound_fever — an experienced player knows that.
function checkTicks(Game, ctx) {
  try {
    const list = Game.seList ? Game.seList('scholar') : [];
    const tick = (list || []).find(e => e.id === 'tick_attached');
    if (!tick) return;
    const knows = !!((Game.state.codex || {}).techniques || {}).tick_removal ||
      (Game.hasAbility && (Game.hasAbility('triage') || Game.hasAbility('field_medicine') || Game.hasAbility('herbal_remedy')));
    if (knows) {
      try { Game.removeTick(); ctx.ticksRemoved = (ctx.ticksRemoved || 0) + 1; } catch (e) {}
    } else {
      ctx.ticksIgnored = (ctx.ticksIgnored || 0) + 1;
    }
  } catch (e) {}
}

// Teach: pass known plants to villagers who don't know them.
// Knowledge → food → power starts with someone knowing the plants.
function teachRound(Game, ctx) {
  try {
    const known = Object.keys((Game.state.codex || {}).plants || {});
    if (!known.length) return;
    const vv = Game.state.village;
    const roster = (vv.roster || []).filter(id => id !== Game.villagerId);
    if (!roster.length) return;
    let taught = 0;
    for (const pid of known.slice(0, 3)) { // a few per day, not a lecture marathon
      // REDUNDANT-TEACHING STOP SIGNAL (longsim tedium 2026-10-13): every pid
      // in `known` is a plant the scholar already knows — offering the lesson
      // anyway just burns a deliberate verb on a no-op. Check before offering,
      // not after failing. (The villager filter below is also inverted — it
      // asks non-knowers to teach — so this loop could never teach anything
      // new as written; fixing that direction is a separate lever.)
      if (Game.plantKnown && Game.plantKnown(pid)) continue;
      for (const vid of roster) {
        let vk = [];
        try { vk = (vv.plantKnowledge && vv.plantKnowledge[vid]) || []; } catch (e) {}
        if (!vk.includes(pid)) {
          try { if (Game.teachPlant(vid, pid)) { taught++; break; } } catch (e) {}
        }
      }
      if (taught >= 2) break;
    }
    if (taught) ctx.taught = (ctx.taught || 0) + taught;
  } catch (e) {}
}

// TRAUMA RELIEF (longsim combat r7 2026-10-12): keepsake channeling is the
// fastest trauma relief in the game (−6/channel vs −2/night sleep), and the
// button already renames itself "Hold it (steady yourself)" at trauma >= 8.
// A competent player who feels the shaking steadies themselves at dawn —
// the policy never did this before (baseline: 0 policy-driven channels in
// 24 runs; the only channels were the System's one-time demo). Gate:
// COMPETENT_TRAUMA_RELIEF=0 restores the legacy path for before/after
// measurement.
function sootheTrauma(Game, ctx) {
  try {
    if (process.env.COMPETENT_TRAUMA_RELIEF === '0') return;
    const s = Game.state.scholar || {};
    if ((s.trauma || 0) < 8) return; // below the game's own relief threshold
    if (!Game.sentimentTaught || !Game.sentimentTaught()) return;
    if (!Game.channelReadyKeepsakes || !Game.channelSentiment) return;
    const ready = Game.channelReadyKeepsakes();
    if (!ready || !ready.length) return;
    Game.channelSentiment(ready[0]);
    ctx.soothed = (ctx.soothed || 0) + 1;
  } catch (e) {}
}

// ---------- THE FEAST ROAD (food r7 2026-10-12) ----------
// Env gate COMPETENT_FEAST=0 restores the exact old behavior for
// identical-seed before/after. Default ON.
//
// The feast chain (the Arc-IV gate's feast deed): (1) the village hosts
// real feasts — a real pantry cost, guests, the game's quality formula;
// an unarmed feast is still the village's social engine (trust, bonds,
// gossip); (2) the devotion lane arms via keepsake channeling
// (channelSentiment: 3×L3 abilities OR surgeResonance>=35); (3) an armed
// feast grants the FEASTED buff (2-dawn window); (4) real combat use
// inside the window marks feastSurgeUsed (noteFeastedCombatUse). The base
// policy never hosts feasts and its only channel is trauma-routed — the
// chain never starts. Measured 12 seeds × 200d: 0 feast calls on 648
// affordable days, 0 arms though surgeResonance crossed 35 on 9/12 runs.
// A competent player who knows the conversion hosts the feast and warms
// the blades.
function feastOn() { return process.env.COMPETENT_FEAST !== '0'; }

// DEVOTION CHANNEL (food r7): once a day, when the trauma is quiet, hold
// a keepsake and practice — channelSentiment's focused-practice branch
// feeds surgeResonance (+1 per gainAbilityXP call, +5 per level-up) until
// the devotion lane arms (3×L3 OR resonance>=35). Trauma >= 8 stays the
// soothe channel's business: sootheTrauma already ran today, and the
// game's own branch order would soothe anyway. Never steals the soothe.
function channelDevotion(Game, ctx) {
  if (!feastOn()) return; // before/after harness gate
  try {
    const s = Game.state.scholar || {}, day = s.day || 0;
    if (ctx._devChanDay === day) return; // one devotion channel a day
    if ((s.trauma || 0) >= 8) return; // the soothe channel owns high-trauma days
    if (!Game.sentimentTaught || !Game.sentimentTaught()) return;
    if (!Game.channelReadyKeepsakes || !Game.channelSentiment) return;
    const ready = Game.channelReadyKeepsakes();
    if (!ready || !ready.length) return;
    Game.channelSentiment(ready[0]);
    ctx._devChanDay = day;
    ctx.devotionChannels = (ctx.devotionChannels || 0) + 1;
  } catch (e) {}
}

// THE EVENING FEAST (food r7): at dusk, at the haven, when the pantry can
// honestly afford it. An ARMED feast is the conversion — the devotion
// rides the fire and the 2-dawn window covers the night's fights. An
// unarmed feast is the social engine (trust, bonds, gossip) — worth
// doing, but less often. Cadence: armed every 7+ days (the buff window
// is 2 dawns — re-feasting sooner just refreshes), unarmed every 14+
// days. Affordability: have >= cost*1.5 — winseek's honest-buffer rule,
// never feast the pantry into famine. EAT FIRST, FEAST SECOND: the feast
// spends the commons' food — the scholar must have contributed this week
// (recentGives, lifetime-metric bug in winseek's road fixed).
function eveningFeast(Game, ctx) {
  if (!feastOn()) return; // before/after harness gate
  try {
    if (Game.dayPart !== 2) return; // dusk — the buff rides into the night's fights
    const s = Game.state.scholar || {}, day = s.day || 0;
    if (s.feastDay === day) return; // the game allows one feast a day
    if (!Game.playerAtHaven || !Game.playerAtHaven()) return;
    const armed = !!(s.prog && s.prog.feastSurge);
    // FUSION REACTOR CEILING (Steve 2026-10-12): an online reactor crowds
    // out the feast's fire — the grant is honestly refused every time
    // (measured seed 222: 6 refused armed feasts). A competent player who
    // has heard the refusal doesn't waste the pantry on an armed feast;
    // the social engine (unarmed cadence) still runs.
    let armedForFeast = armed;
    try {
      if (armed && Game.fusionReactorOnline && Game.fusionReactorOnline()) armedForFeast = false;
    } catch (e) {}
    const cadence = armedForFeast ? 7 : 14;
    if (ctx._lastFeastDay && (day - ctx._lastFeastDay) < cadence) return;
    // EAT FIRST, FEAST SECOND (winseek's road, lifetime-metric BUG FIXED):
    // winseek checked lifetime (takes - gives) > 3000 — but takes/gives
    // are RUN-CUMULATIVE, so any scholar who ever eats from the pantry
    // crosses 3000 by day ~3 and the check blocks feasting forever
    // (measured seed 22: 86/141 armed days drain-blocked). The honest
    // check is RECENT contribution: the scholar put food IN this week
    // (>= 1500 kcal given in the last 7 days — about one real haul's
    // donation). The feast spends the commons' food — contribute first.
    if (recentGives(Game, ctx, 7) < 1500) return;
    let plan = null;
    try { plan = Game.feastPlan ? Game.feastPlan() : null; } catch (e) {}
    if (!plan || !plan.ok) return;
    if (plan.have < plan.cost * 1.5) return; // honest buffer — never feast into famine
    let rep = null;
    try { rep = Game.hostFeast(); } catch (e) {}
    if (rep && rep.ok) {
      ctx._lastFeastDay = day;
      ctx.feasts = (ctx.feasts || 0) + 1;
      if (armedForFeast) ctx.armedFeasts = (ctx.armedFeasts || 0) + 1;
    } else if (rep && /Nobody came/.test(rep.why || '')) {
      // the village is in no shape to feast (all abed or unwilling) — a
      // competent host reads the room and doesn't re-light the fire
      // tomorrow. (Seed 222: three straight empty-fire attempts.)
      ctx._lastFeastDay = day;
    }
  } catch (e) {}
}

// FEAST-FIGHT COORDINATION (food r7): the buff is a window, not a trophy.
// A fresh ARMED feast draws a scavenger to the haven's edge (feastDraw —
// guaranteed, but fought): face it WHILE FEASTED so the deed marks.
// Otherwise patrol while the window is live — a dusk feast buys the
// night plus the full next day (2 dawns). Patrol budget 3 sweeps/day:
// the buff is the point, a single sweep is a coin flip. (Pattern proven
// in winseek's feastFight/feastDrawRoad.)
function feastFightRoad(Game, ctx) {
  if (process.env.COMPETENT_SEEK_FIGHTS === '0') return; // targeted livelihoods choose the public drive-off response
  if (!feastOn()) return; // before/after harness gate
  try {
    const s = Game.state.scholar || {}, day = s.day || 0;
    if (Game.over || Game.tbfight) return;
    if (!Game.feastedActive || !Game.feastedActive()) { ctx._feastFightDay = 0; return; }
    const b = s.feastBuff || null;
    if (b && b.used) { ctx._feastFightDay = 0; return; } // marked — nothing to gain
    // THE DRAW: a beast circles the haven's edge. Face it while feasted.
    try {
      if (Game.feastDrawPending && Game.feastDrawPending()) {
        if (Game.faceFeastDraw) Game.faceFeastDraw();
        ctx.facedDraw = (ctx.facedDraw || 0) + 1;
        return;
      }
    } catch (e) {}
    // no draw — patrol while feasted (the night + next day are live)
    if (ctx._feastFightDay === day && (ctx._feastFightSweeps || 0) >= 3) return;
    const hx = Game.map.px, hy = Game.map.py;
    const cands = [];
    try {
      for (const tt of (Game.travelTargets() || [])) {
        const t = Game.tileAt(tt.x, tt.y);
        if (!t || t.type === 'haven') continue;
        let blocked = false;
        try { blocked = !!Game.travelBlockage(tt.x, tt.y); } catch (e) {}
        if (blocked) continue;
        cands.push({ x: tt.x, y: tt.y, d: tt.d });
      }
    } catch (e) {}
    cands.sort((a, b) => b.d - a.d); // far tiles — monsters live out there
    let sweeps = 0;
    while (!Game.over && !Game.tbfight && Game.feastedActive && Game.feastedActive() && sweeps < 3) {
      sweeps++;
      for (const c of cands.slice(0, 4)) {
        if (Game.over || Game.tbfight) break;
        if (!Game.feastedActive || !Game.feastedActive()) break;
        try { Game.travelTo(c.x, c.y); } catch (e) { break; }
        if (Game.over || Game.tbfight) break;
        if (Game.map.px !== c.x || Game.map.py !== c.y) continue;
        try { Game.doAction('forage', {}); } catch (e) {}
        if (Game.over || Game.tbfight) break;
      }
    }
    if (!Game.tbfight) { ctx.tripHomeDetours = (ctx.tripHomeDetours || 0) + walkHome(Game, hx, hy); }
    if (ctx._feastFightDay === day) ctx._feastFightSweeps = (ctx._feastFightSweeps || 0) + sweeps;
    else { ctx._feastFightDay = day; ctx._feastFightSweeps = sweeps; }
  } catch (e) {}
}

// RECENT GIVES (food r7): kcal the scholar donated to the pantry over the
// last `days` days. takes/gives are lifetime counters — a lifetime net is
// not a freeload test (every scholar who eats from the pantry crosses it
// by day ~3; measured seed 22: 86/141 armed days drain-blocked). One
// snapshot per day in ctx._givesHist (upkeep runs 3×/day; the day key
// keeps it honest).
function recentGives(Game, ctx, days) {
  try {
    const vv = Game.state.village || {};
    const me = Game.villagerId;
    const g = (vv.gives || {})[me] || 0;
    const day = (Game.state.scholar || {}).day || 0;
    ctx._givesHist = ctx._givesHist || [];
    const last = ctx._givesHist[ctx._givesHist.length - 1];
    if (!last || last.day !== day) ctx._givesHist.push({ day, g });
    // AGE TRIM: the window is the last `days` days — drop the oldest
    // snapshot only while the NEXT one is still at/before the window start,
    // so the latest pre-window snapshot survives as the baseline. (Trimming
    // on hist[0] alone ate the baseline and returned 0 — caught by A3b.)
    while (ctx._givesHist.length > 1 && ctx._givesHist[1].day <= day - days) ctx._givesHist.shift();
    while (ctx._givesHist.length > days + 1) ctx._givesHist.shift();
    const old = ctx._givesHist[0];
    return g - (old ? old.g : 0);
  } catch (e) { return 0; }
}

// ---------- THE SURPLUS FEAST (blitz simpolicy 2026-10-13) ----------
// Env gate COMPETENT_SURPLUS_FEAST=1 enables; default OFF — the baseline
// stays byte-identical for before/after on identical seeds.
//
// The parent's rule, distinct from the food-r7 contribution rule above
// (eveningFeast: "the scholar must have given >=1500 kcal this week") and
// the r13 tribute rule (feastscale.js: tribute/tend count as giving):
// feast when the COMMONS can carry it — the pantry holds a surplus and
// nobody is going hungry. A competent player who sees a fat pantry and
// full bellies lights the fire. The feast is the village's social engine
// (trust, bonds, gossip) and, when the devotion is armed, the feastburn
// conversion the food-deed chain needs. All the honest gates stay: dusk,
// at haven, one feast/day, affordability (have >= cost*1.5 — never feast
// into famine), the fusion-reactor ceiling, cadence (armed 7d / unarmed
// 14d — the buff window is 2 dawns, re-feasting sooner just refreshes).
//
// Design call (documented, Steve can overrule): "surplus" = after the
// feast the pantry still holds a full day of village food
// (mouths * 2000 kcal — BALANCING.md's 2,000 kcal/day target); "villagers
// are fed" = the engine's own starvingVillage() is false (no starvation
// death in a week, fewer than a third of the roster deep in hunger).
// This is the "village can carry it" rule; the r7 "you carried it" rule
// is untouched and still runs alongside (the engine caps at 1 feast/day).
function surplusFeastOn() { return process.env.COMPETENT_SURPLUS_FEAST === '1'; }

function surplusFeast(Game, ctx) {
  if (!surplusFeastOn()) return; // before/after harness gate
  try {
    if (Game.dayPart !== 2) return; // dusk — the feast rides into the night
    const s = Game.state.scholar || {}, day = s.day || 0;
    if (s.feastDay === day) return; // the game allows one feast a day
    if (!Game.playerAtHaven || !Game.playerAtHaven()) return;
    const armed = !!((s.prog || {}).feastSurge);
    // FUSION REACTOR CEILING (Steve 2026-10-12): an online reactor crowds
    // out the feast's fire — the grant is honestly refused every time. A
    // competent host doesn't waste the pantry on an armed feast; the
    // social engine (unarmed cadence) still runs.
    let armedForFeast = armed;
    try {
      if (armed && Game.fusionReactorOnline && Game.fusionReactorOnline()) armedForFeast = false;
    } catch (e) {}
    const cadence = armedForFeast ? 7 : 14;
    if (ctx._sfLastFeastDay && (day - ctx._sfLastFeastDay) < cadence) return;
    let plan = null;
    try { plan = Game.feastPlan ? Game.feastPlan() : null; } catch (e) {}
    if (!plan || !plan.ok) return;
    if (plan.have < plan.cost * 1.5) return; // honest buffer — never feast into famine
    // SURPLUS: after the feast, a full day of village food remains.
    const vv = Game.state.village || {};
    let mouths = 0;
    try {
      for (const id of (vv.roster || [])) {
        if (!id || id === Game.villagerId) continue;
        let dead = false;
        try { const p = Game.getPerson(id); dead = !p || !!p.dead; } catch (e) {}
        if (!dead) mouths++;
      }
    } catch (e) {}
    if (mouths < 1) mouths = 1;
    if (plan.have - plan.cost < mouths * 2000) return; // no surplus, no feast
    // VILLAGERS FED: the engine's own starvation check.
    try { if (Game.starvingVillage && Game.starvingVillage()) return; } catch (e) {}
    let rep = null;
    try { rep = Game.hostFeast(); } catch (e) {}
    if (rep && rep.ok) {
      ctx._sfLastFeastDay = day;
      ctx.surplusFeasts = (ctx.surplusFeasts || 0) + 1;
      if (armedForFeast) ctx.surplusArmedFeasts = (ctx.surplusArmedFeasts || 0) + 1;
    } else if (rep && /Nobody came/.test(rep.why || '')) {
      // the village is in no shape to feast — read the room, don't
      // re-light the fire tomorrow
      ctx._sfLastFeastDay = day;
    }
  } catch (e) {}
}

// ---------- THE FEAST BUNDLE VERB (sim-feastverb-a 2026-12-19) ----------
// Env gate FEASTVERB=1 enables; default OFF (off = env check only,
// zero Game reads, zero ctx writes, exact old behavior).
//
// Census (sim-bundle-a): feast bundle supply-exists-never-assembled
// 7/8 — pantry could fill >=6/12 slots 229 seed-days, draw sheet
// complete 2/780d, served sheet 3 state facts + 1 food slot,
// buy-out 0 attempts despite pantry >=8,000 kcal on 641 seed-days
// (feastBundleBuyOut had no policy caller; app.js Haven button
// only), hostFeast 0 in 5/8 seeds. A competent player who knows
// the bundle road attempts assembly with the real verbs:
// (1) SERVED FIRST: feastPlan's bundle preview complete + honest
// buffer (have >= cost*1.5, eveningFeast's rule) -> hostFeast,
// seizing the rare draw-complete table instead of paying 8,000.
// (2) ELSE BUY-OUT: ladder stage >=3 (the flag makes feast_embassy
// ready immediately), at Haven, not exiled/over, pantry >=16,000
// kcal (2x the 8,000 cost — leaves >=8,000 behind, never buy into
// famine), not starvingVillage() -> feastBundleBuyOut().
// Only the FIRST assembly: once a bundle flag stands in feastLog
// the capstone road is open; per-stage +4 farming is a separate
// blank. Prereg: evidence/2026-12-19/sim-feastverb-a-prereg.md.
function feastVerbOn() { return process.env.FEASTVERB === '1'; }
const FEASTVERB_BUYOUT_PANTRY_MIN = 16000;

// ---------- DEED-AWARE FEAST TIMING (sim-feasttiming-a 2026-12-19) ----------
// FEASTVERB=1 assembled 8/8 at first stage>=3 surplus (d18-41) but
// wins/sat halved (4 vs 8, paired 285101-108) — TIMING-DEAD.
// FEASTTIMING=1 layered on FEASTVERB=1 gates BOTH assembly branches
// (served-first host and buy-out) until wave deeds are banked:
// w4 deed met (deedGateReady().w4 >= 3, the full seat's w4 bar) OR
// lesser/full seat priced (tableSeat().seat). Absent/=0/other:
// gate never evaluated, feastVerb is exact FEASTVERB=1 behavior.
// Prereg: evidence/2026-12-19/sim-feasttiming-a-prereg.md.
function feastTimingOn() { return process.env.FEASTTIMING === '1'; }
const FEASTTIMING_W4_BAR = 3;
function feastTimingGate(Game) {
  let w4 = 0, seat = 'none';
  try { const d = (typeof Game.deedGateReady === 'function') ? Game.deedGateReady() : null; w4 = (d && d.w4) | 0; } catch (e) {}
  try { const t = (typeof Game.tableSeat === 'function') ? Game.tableSeat() : null; seat = (t && t.seat) || 'none'; } catch (e) {}
  const w4Met = w4 >= FEASTTIMING_W4_BAR;
  const seatPriced = seat === 'lesser' || seat === 'full';
  return { open: w4Met || seatPriced, via: w4Met && seatPriced ? 'both' : (w4Met ? 'w4' : (seatPriced ? 'seat' : null)), w4, seat };
}

// ---------- CLIMB-GATED FEAST ASSEMBLY (sim-feastgate-a 2026-12-19) ----------
// FEASTTIMING's lesser-priced seat fallback opened d33-59 in 7/8 seeds,
// preceded and suppressed the national climb (bundle 8/8, wins/sat
// rescued, national-ever 5 vs 7 breach). FEASTGATE removes the seat
// fallback and gates BOTH assembly branches on the climb itself:
//   FEASTGATE=w4  -> deedGateReady().w4 >= 3 only (no seat term)
//   FEASTGATE=nat -> scaleRank() national|global only (no seat/w4 term)
// Layered on FEASTVERB=1; valid FEASTGATE takes precedence over
// FEASTTIMING. Absent/=0/other: gate never evaluated, exact current
// behavior (FEASTTIMING gate if set, else early FEASTVERB=1).
// Prereg: evidence/2026-12-19/sim-feastgate-a-prereg.md.
function feastGateMode() {
  const v = process.env.FEASTGATE;
  return (v === 'w4' || v === 'nat') ? v : null;
}
function feastGateGate(Game, mode) {
  if (mode === 'w4') {
    let w4 = 0;
    try { const d = (typeof Game.deedGateReady === 'function') ? Game.deedGateReady() : null; w4 = (d && d.w4) | 0; } catch (e) {}
    const open = w4 >= FEASTTIMING_W4_BAR;
    return { open, via: open ? 'w4' : null, w4, rank: null };
  }
  let rank = null;
  try { rank = (typeof Game.scaleRank === 'function') ? Game.scaleRank() : null; } catch (e) {}
  const open = rank === 'national' || rank === 'global';
  return { open, via: open ? 'nat' : null, w4: null, rank };
}

function feastVerb(Game, ctx) {
  if (!feastVerbOn()) return null; // zero reads when off
  ctx = ctx || {};
  try {
    if (Game.over) return null;
    const s = (Game.state || {}).scholar || {};
    if (s.exiled) return null;
    const log = (Game.state || {}).feastLog || [];
    if (log.some(f => f && f.bundle === true)) return null; // assembled already
    if (!Game.playerAtHaven || !Game.playerAtHaven()) return null;
    // DEED/CLIMB GATE: FEASTGATE=w4|nat (no seat fallback) takes
    // precedence; else FEASTTIMING=1 deed gate; else early assembly.
    let _gate = null;
    const _gateMode = feastGateMode();
    if (_gateMode) {
      _gate = feastGateGate(Game, _gateMode);
      if (!_gate.open) { ctx.feastgateBlocked = (ctx.feastgateBlocked || 0) + 1; return null; }
    } else if (feastTimingOn()) {
      _gate = feastTimingGate(Game);
      if (!_gate.open) { ctx.feasttimingBlocked = (ctx.feasttimingBlocked || 0) + 1; return null; }
    }
    const _stampGate = () => {
      if (!_gate) return;
      try {
        if (_gateMode) {
          ctx.feastgateMode = _gateMode;
          ctx.feastgateGateDay = s.day || null;
          ctx.feastgateVia = _gate.via;
          ctx.feastgateW4 = _gate.w4;
          ctx.feastgateRank = _gate.rank;
        } else {
          ctx.feasttimingGateDay = s.day || null;
          ctx.feasttimingVia = _gate.via;
          ctx.feasttimingW4 = _gate.w4;
          ctx.feasttimingSeat = _gate.seat;
        }
      } catch (e) {}
    };
    // SERVED FIRST: a draw-complete table tonight beats paying.
    let plan = null;
    try { plan = Game.feastPlan ? Game.feastPlan() : null; } catch (e) {}
    if (plan && plan.ok && plan.bundle && plan.bundle.complete &&
        plan.have >= plan.cost * 1.5 && typeof Game.hostFeast === 'function') {
      const rep = Game.hostFeast();
      ctx.feastverbHostAttempts = (ctx.feastverbHostAttempts || 0) + 1;
      if (rep && rep.ok) {
        ctx.feastverbHosts = (ctx.feastverbHosts || 0) + 1;
        if (rep.bundle && rep.bundle.complete) {
          ctx.feastverbServedBundle = 1;
          _stampGate();
          try { ctx.feastverbDay = s.day || null; } catch (e) {}
          return 'served';
        }
        return 'hosted-incomplete';
      }
      ctx.feastverbHostFailed = (ctx.feastverbHostFailed || 0) + 1;
      return null; // honest refusal stands this upkeep
    }
    // BUY-OUT: stage>=3 so the flag opens the embassy road at once.
    const stage = (typeof Game.ladderStage === 'function') ? (Game.ladderStage() | 0) : 0;
    if (stage < 3) return null;
    if (typeof Game.feastBundleBuyOut !== 'function') return null;
    let have = 0;
    try { have = Game.pantryKcalLive ? Game.pantryKcalLive(Game.state.village) : 0; } catch (e) {}
    if (have < FEASTVERB_BUYOUT_PANTRY_MIN) return null;
    try { if (Game.starvingVillage && Game.starvingVillage()) return null; } catch (e) {}
    const r = Game.feastBundleBuyOut();
    ctx.feastverbBuyoutAttempts = (ctx.feastverbBuyoutAttempts || 0) + 1;
    if (r && r.ok) {
      ctx.feastverbBuyouts = (ctx.feastverbBuyouts || 0) + 1;
      ctx.feastverbSpent = (ctx.feastverbSpent || 0) + (r.spent | 0);
      _stampGate();
      try { ctx.feastverbDay = s.day || null; } catch (e) {}
      return 'buyout';
    }
    ctx.feastverbBuyoutFailed = (ctx.feastverbBuyoutFailed || 0) + 1;
    return null;
  } catch (e) { ctx.feastverbErr = String(e && e.message).slice(0, 80); return null; }
}

// Talk: one real conversation a day. Relationships are the other economy.
function talkRound(Game, ctx) {
  try {
    const vv = Game.state.village;
    const roster = (vv.roster || []).filter(id => id !== Game.villagerId);
    if (!roster.length || !Game.talkTo) return;
    const vid = roster[Math.floor((global.__policyRandom || Math.random)() * roster.length)];
    try {
      Game.talkTo(vid);
      try { Game.endConvo(vid, 'left'); } catch (e2) {} // don't leave modal state open
      ctx.talked = (ctx.talked || 0) + 1;
    } catch (e) {}
  } catch (e) {}
}

// ---------- HELD CONVERSATIONS (blitz simpolicy 2026-10-13) ----------
// Default ON since sim-talkflip-b (2026-12-11): linktalk-b proved
// held conversations + raiser seating convert raises (second link
// 16/16, national 15/16 vs flags-off 0/16, 0/16), so the competent
// scholar sits down by default. COMPETENT_TALK=0 is the explicit
// opt-out (exact old behavior); =1 also on. Mirror counterAnswerOn.
//
// talkRound opens a conversation and walks straight out (endConvo 'left',
// zero exchanges): the trust stipend without the talk. The driverless
// player holds no real conversations — the whole dialogue engine (wants,
// grief, teaching, gossip, the canon questions) is unreachable BY
// CONSTRUCTION for it. A competent player who knows relationships are the
// other economy SITS DOWN: up to two held conversations a day, a few real
// turns each, then an honest goodbye.
//
// Target picking is meaning-first:
//   1. someone with an unresolved want (they want something — engage it),
//   2. the grieving or the scared (comfort is a competent kindness),
//   3. the stranger (lowest bond with the player),
//   4. the least-talked-to.
// Choice picking mirrors the engine's own courtesy: answer their question
// first (ans:* — the menu builder's rule: "it's rude to ignore it"), then
// teach (knowledge is the food economy), then the canon questions (gq:*),
// then ask on. Never 'leave'/'deflect' mid-conversation — the sitting ends
// by its own winddown, the 5-turn cap, or the honest goodbye.
//
// Hang safety: this stays on the shipped open/close verbs (talkTo +
// endConvo('left') in a finally — the talkRound-proven close path). The
// journey-endgame r8 convo-in-daily wedge used a different driver shape
// (a separate probe driver, endConvo 'done'); the pilot watches run timing
// for any recurrence.
function talkOn() { return process.env.COMPETENT_TALK !== '0'; }

// ---------- RAISER SEAT (sim-raiserseat-a 2026-11-10, re-applied 2026-11-28) ----------
// Default ON since sim-talkflip-b (2026-12-11, with talkOn above;
// linktalk-b evidence). RAISER_SEAT=0 is the explicit opt-out
// (exact old behavior); =1 also on. A villager with a pending link raise is
// carrying an undelivered ask the village knows about (it appears in the
// talk menu when the scholar sits with them) with a 3-day life; on seed
// 150206 twenty-eight such asks expired unanswered while the scholar
// held 1,251 conversation turns, because talkScore's stranger and
// least-talked-to rewards rank the most trusted, most-talked-to villager
// out of the two daily seats. The signal only prioritizes TALKING to the
// raiser; it never decides the link (the accept/decline picker is
// untouched). +35: above the whole stranger/count spread (max 30), so a
// raiser outranks any stranger even from a zero base; below grief (+50)
// and an unresolved want (+100), so comfort and direct wants keep their
// priority. Sized from a scratch probe of the failing seed 150206: the
// best raiser needed at most +21 to make the top-2 on any pending-raise
// day (median +6); +35 covers the whole field with margin. Gated on
// answerability: with no shared language (commLevel 'none') the ask
// never appears in the menu, so no seat is spent on it (fail-open if
// commLevel is missing, matching bondChoices).
// Round-2 note (2026-11-28): this signal was built + NO-GO'd 2026-11-10
// (second links 6/8 vs 7/8 — the counter wall, not the seating, blocked
// it) and reverted; it is re-applied here for a re-test on current master
// (comparison R) and with COUNTER_ANSWER on both legs (comparison S),
// now that counterconfirm-a GO'd. See evidence/2026-11-28/sim-raiserseat-a-prereg.md.
function raiserSeatOn() { return process.env.RAISER_SEAT !== '0'; }
const RAISER_SEAT_BONUS = 35;

// ---------- COUNTER ANSWER (sim-counterclose-a 2026-11-10) ----------
// Default ON since sim-counterflip-a (2026-12-04 enriched flip
// re-judge FLIP-GO: gate 5 counters incl 3/3 known-stall, pending
// days 715->6, second links 12->16/16, starvation rate flat,
// deaths/100d down, panel community loss unchanged; evidence
// evidence/2026-12-04/sim-counterflip-a.md). COUNTER_ANSWER=0 is
// the explicit opt-out; =1 also on. A staged counter is
// the table waiting for an answer: pendingCounter never expires and
// proposeLink refuses every new propose while one sits, so one early
// counter (raiserseat-a: day 6 / day 10, the seed's first propose)
// stalls the whole raise pipeline — 28 blocked re-knocks on 150204,
// 26 on 150206, zero links. The only answer UI is DOM buttons on the
// village card (app.js data-counter-*), which the node policy never
// touches. A competent player answers the table: sweeten it (1,500
// kcal, keep Haven's terms) when the pantry can carry it, walk away
// when it can't — never 'accept' on the raise path, where the counter
// asks Haven to bow at 5,000 kcal/week (a subordinate link does not
// build Haven's polity, and a competent player who asked them to bow
// does not bow for the asking). Called once daily at the top of
// daily(), before any conversation can re-knock: a counter staged
// during day N's talks is answered at the start of day N+1.
function counterAnswerOn() { return process.env.COUNTER_ANSWER !== '0'; }
const COUNTER_SWEETEN_PANTRY_MIN = 12000; // same bar as courting a subordinate link
const COUNTER_SWEETEN_KCAL = 1500; // the engine's sweetener price (hierarchy.js answerCounter)

function pantryKcalTotal(Game) {
  try { return ((Game.state.village || {}).pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0); } catch (e) { return 0; }
}

function answerPendingCounter(Game, ctx) {
  if (!counterAnswerOn()) return;
  ctx = ctx || {};
  try {
    const c = (Game.state || {}).pendingCounter;
    if (!c || !Game.answerCounter) return;
    const pk = pantryKcalTotal(Game);
    if (pk >= COUNTER_SWEETEN_PANTRY_MIN) {
      const r = Game.answerCounter('sweeten');
      ctx.counterSweetened = (ctx.counterSweetened || 0) + 1;
      ctx.counterSweetenKcal = (ctx.counterSweetenKcal || 0) + COUNTER_SWEETEN_KCAL;
      if (r && typeof r === 'object') ctx.counterSweetenFormed = (ctx.counterSweetenFormed || 0) + 1;
      else if (r === 'counter') ctx.counterSweetenHeld = (ctx.counterSweetenHeld || 0) + 1; // pantry fell short at the verb — table still waits
      else ctx.counterSweetenFailed = (ctx.counterSweetenFailed || 0) + 1;
    } else {
      Game.answerCounter('walk');
      ctx.counterWalked = (ctx.counterWalked || 0) + 1;
    }
  } catch (e) { ctx.counterAnswerErr = String(e && e.message).slice(0, 80); }
}

// ---------- COURT ANSWER (sim-courtmail-a 2026-12-05) ----------
// Default ON (COURT_ANSWER=0 opts out — flip note below). A staged
// national beat (pendingNational) never expires
// while its polity holds and has no reminder: tributebar census staged
// the First Court on 5/8 seeds, pending 73-88d, answers 0, because the
// only answer UI is DOM buttons (app.js data-national) this policy never
// touches and _answermailDriveDaily explicitly never answers national
// beats. A competent player answers the court: shape-mapped generous
// answer (Nov 14 answercourt map), never refuse/walk, unknown shape not
// answered. Called once daily at the top of daily(), right after the
// counter answer: a beat staged at day N's boundary is answered at the
// start of day N+1's policy daily. DEFAULT ON since sim-courtshape-a
// (2026-12-05, frozen flip rule fired at 16 seeds: gate 14/16 staged,
// shaped answered 14/14, national census/feast/shaped 0/14/14, deaths
// shaped-vs-census -2.67/100d, starvation -0.042/100d, panel community
// loss no regression). COURT_ANSWER=0 is the opt-out (mirror
// counterAnswerOn); census legs must pin =0 explicitly.
function courtAnswerOn() { return process.env.COURT_ANSWER !== '0'; }
const COURT_ANSWERS = { lead: 'feast', conquest: 'mercy', belong: 'swear', covenant: 'pact', trade: 'sign' };
// Shaped First Court answer (sim-courtshape-a): HOST is the default lead
// answer — speaker loaned 7d, trust +6, no kcal — instead of feast
// (-5,000 kcal, trust +10). Courtconfirm feast breached the deaths
// guardrail (+3.11/100d vs +2.0 bar); courtshape host passed every
// frozen bar on a fresh band (feast also passed there at -2.12/100d —
// see evidence; the flip follows the pre-registered rule, not a claim
// host is proven cheaper than feast). COURT_SHAPE=feast restores the
// feast lead; any other/unset value = host. Only the lead shape moves.
function courtShape() { return process.env.COURT_SHAPE === 'feast' ? 'feast' : 'host'; }

function answerPendingCourt(Game, ctx) {
  if (!courtAnswerOn()) return null;
  ctx = ctx || {};
  try {
    const pn = (Game.state || {}).pendingNational;
    if (!pn || !Game.answerNationalChoice) return null;
    const how = (pn.shape === 'lead' && courtShape() === 'host') ? 'host' : COURT_ANSWERS[pn.shape];
    if (!how) { ctx.courtUnknownShape = (ctx.courtUnknownShape || 0) + 1; return 'unknown-shape'; }
    const r = Game.answerNationalChoice(how);
    ctx.courtAnswered = (ctx.courtAnswered || 0) + 1;
    ctx.courtAnswerShape = pn.shape;
    ctx.courtAnswerHow = how;
    return how;
  } catch (e) { ctx.courtAnswerErr = String(e && e.message).slice(0, 80); return null; }
}

// ---------- RE-TEND (sim-retend-a 2026-12-05) ----------
// RETEND=1 armed, default OFF (off = zero reads, no ctx writes).
// Seasoning census (sim-seasoning-a DIAG-GO): both non-stagers
// were trust-window misses — subordinate trust peaked >=40
// while young, decayed below 40 before age-30 seasoning
// completed, and nobody ever re-tended (villager
// winPlanBondsTick stops when plan-holders/pantryDays gates
// fail; competent had no link-tending verb). A competent
// player clicks the links panel's Send grain button
// (app.js data-link-tend -> Game.tendLink, 1,500 kcal ->
// +8 trust, once/week/link) on bonds going cold: trust<40,
// age>=21 (early villager tending has had its chance; catch
// the crossing before/at age 30), not conquered/mourning/
// already-tended-this-week. Priority age>=30, then trust
// descending (closest to seasoning first). Cap 2/dawn.
// Floors re-read per tend: pantry>=4,500 (never take it below
// 3,000), living>=3 (never send grain from a dying fire).
// Reads are the player's own link rows (trust/formed day as
// the panel shows them). Prereg:
// evidence/2026-12-05/sim-retend-a-prereg.md.
function retendOn() { return process.env.RETEND === '1'; }
const RETEND_TRUST_BAR = 40;
const RETEND_MIN_AGE = 21;
const RETEND_MAX_PER_DAWN = 2;
const RETEND_PANTRY_MIN = 4500;
const RETEND_LIVING_MIN = 3;

// RETEND2 (sim-retend2-a 2026-12-05): same candidates /
// priority / cap / verb as RETEND, ONE variable changed —
// the pantry floor. RETEND's flat 4,500 starved seed 154103
// (6 tends, 9,000 kcal from a thinning pantry; ~0.3 gross
// days for a mid roster). RETEND2 sends grain only from
// genuine surplus: pantry >= 1,500 + 2,000 x living, i.e.
// after paying the tend price one full gross adult-day
// (2,000 kcal/person/day: BALANCING villager need, code
// kcalPerDay default, pantryDaysEstimate roster fallback)
// remains for every living mouth, zero inflow assumed.
// Gross roster-days, deliberately NOT pantryDaysEstimate
// (net burn reads thin pantries as many days while inflow
// lasts — the 154103 shape). Default OFF; both envs off =
// zero reads / zero ctx writes. RETEND=1 alone unchanged.
// Both set (never in judged legs): RETEND2 floor wins.
// Flip priced sim-retendflip-a (2026-12-05): pilot NO-GO
// killed-at-pilot on current substrate (trust-short pool
// 6/8 seeds win-truncated, fired 2, starvation +2) —
// default-ON reverted, opt-in RETEND2=1 settled. See
// evidence/2026-12-05/sim-retendflip-a.md.
// Prereg: evidence/2026-12-05/sim-retend2-a-prereg.md.
function retend2On() { return process.env.RETEND2 === '1'; }
const RETEND2_TEND_KCAL = 1500;
const RETEND2_KCAL_PER_MOUTH = 2000;
function retend2PantryMin(living) {
  return RETEND2_TEND_KCAL + RETEND2_KCAL_PER_MOUTH * living;
}

function retendLinks(Game, ctx) {
  if (!retendOn() && !retend2On()) return null; // zero reads when off
  ctx = ctx || {};
  try {
    ctx.retendChecks = (ctx.retendChecks || 0) + 1;
    if (!Game.tendLink || !Game.hierarchyState) return null;
    const day = ((Game.state || {}).scholar || {}).day | 0;
    const week = Game._week ? Game._week() : Math.floor(day / 7);
    const links = Game.hierarchyState() || [];
    const cands = [];
    for (const l of links) {
      if (!l || l.status !== 'active' || l.primary !== 'haven') continue;
      const age = day - (l.day || 0);
      if ((l.trust || 0) >= RETEND_TRUST_BAR || age < RETEND_MIN_AGE) continue;
      if (l.conquered) { ctx.retendSkippedConquered = (ctx.retendSkippedConquered || 0) + 1; continue; }
      if (l.mourningUntil && day < l.mourningUntil) { ctx.retendSkippedMourning = (ctx.retendSkippedMourning || 0) + 1; continue; }
      if (l.tendedWeek === week) { ctx.retendSkippedWeek = (ctx.retendSkippedWeek || 0) + 1; continue; }
      cands.push({ l, age });
    }
    ctx.retendCandidates = (ctx.retendCandidates || 0) + cands.length;
    if (!cands.length) return 0;
    cands.sort((x, y) =>
      ((y.age >= 30) - (x.age >= 30)) ||
      ((y.l.trust || 0) - (x.l.trust || 0)) ||
      (y.age - x.age));
    let fired = 0;
    for (const c of cands) {
      if (fired >= RETEND_MAX_PER_DAWN) { ctx.retendSkippedCap = (ctx.retendSkippedCap || 0) + 1; continue; }
      const living = waitFullLiving(Game);
      if (living != null && living < RETEND_LIVING_MIN) { ctx.retendSkippedLiving = (ctx.retendSkippedLiving || 0) + 1; break; }
      const pantryBefore = pantryKcalTotal(Game);
      let floorMin = RETEND_PANTRY_MIN;
      if (retend2On()) {
        // Roster floor needs the roster: unreadable living
        // refuses rather than falling back to the flat floor.
        if (living == null) { ctx.retendSkippedLiving = (ctx.retendSkippedLiving || 0) + 1; break; }
        floorMin = retend2PantryMin(living);
      }
      if (pantryBefore < floorMin) { ctx.retendSkippedPantry = (ctx.retendSkippedPantry || 0) + 1; break; }
      const trustBefore = c.l.trust || 0;
      const paid = Game.tendLink(c.l.id) || 0;
      const trustAfter = c.l.trust || 0;
      if (paid > 0) {
        fired++;
        ctx.retendFired = (ctx.retendFired || 0) + 1;
        ctx.retendPaidKcal = (ctx.retendPaidKcal || 0) + paid;
        ctx.retendTrustGain = (ctx.retendTrustGain || 0) + (trustAfter - trustBefore);
        const entry = {
          day, linkId: c.l.id, other: c.l.subordinate || null,
          age: c.age, trustBefore, trustAfter, paid,
        };
        if (retend2On()) { entry.pantryBefore = pantryBefore; entry.living = living; entry.floorMin = floorMin; }
        (ctx.retendLog = ctx.retendLog || []).push(entry);
      } else {
        ctx.retendRefused = (ctx.retendRefused || 0) + 1;
      }
    }
    return fired;
  } catch (e) { ctx.retendErr = String(e && e.message).slice(0, 80); return null; }
}


// ---------- TRADE PEER (journey-scale r337 2026-12-06) ----------
// TRADEPEER=1 armed, default OFF (off = zero reads, no ctx
// writes, exact old). Capstone census: charter road dead in
// ordinary play (0 trade links 16/16) because proposeTrade is
// a player button this policy never pressed. A competent
// player who can see a known village thinks well of Haven
// (opinion shown; 10+ is the game's own courtship
// prerequisite) proposes the charter: pooled routes, tariff
// 1,000 kcal/week, no mutual defense. The policy never reads
// the hidden judge score — opinion>=10 is the visible,
// designed ask point; a counter is the played negotiation and
// the existing COUNTER_ANSWER verb answers it (sweeten to
// 1,000 terms when pantry carries it, walk when it cannot).
// Gates mirror the CHARTERVOICE eligibility: regional+,
// <3 trade bonds, capstone undelivered, not over/exiled/
// joined, no pendingCounter, known peer (knowsVillage),
// opinion>=10, no active link of any kind. Throttle >=7d
// between proposals; a declined or walked-counter peer is
// not re-asked for 28 days (cold-ask -5 honesty; ctx memory
// plus the engine courtshipDeclined stamp). Best peer =
// highest opinion, tie by id. Prereg:
// evidence/2026-12-06/journey-scale-r337-prereg.md.
// capable's capstone work (capable.js workCapstone) turns it on for a run
// whose full seat wants only the capstone and whose closer one is the
// trade charter (ctx.capCapstoneWork).
function tradePeerOn(ctx) { return process.env.TRADEPEER === '1' || !!(ctx && ctx.capCapstoneWork === 'trade_charter'); }
// CHARTERCOURT=1 (sim-chartercourt-b 2026-12-12, opt-in,
// default OFF): early third-fire courtship. TRADEPEER's
// regional+ gate opens d29-35, after the lead road has
// linked every warm peer as a subordinate (d7-13;
// sim-tradepeer-b: 0 proposals, 0 eligible days 8/8).
// proposeTrade itself has no regional gate. With
// CHARTERCOURT=1 (and TRADEPEER=1) eligibility may open
// below regional once >=2 Haven-primary links are secured
// — the lead road's first two links are never cannibalized,
// the charter courts the next fire before absorption.
// Unset/!=1: zero extra reads, exact old behavior.
// Prereg: evidence/2026-12-12/sim-chartercourt-b-prereg.md.
function charterCourtOn() { return process.env.CHARTERCOURT === '1'; }
const CHARTERCOURT_LEAD_LINKS_MIN = 2;
// ASKATWARM=1 (sim-askwarm-b 2026-12-18, opt-in, default OFF):
// charterready census: 7/7 warm fires warmed BEFORE the
// leadLinks>=2 ask gate opened, 5/7 lead-absorbed 2-5d after
// warming. When a fire the scholar has courted (arrived
// courtWarm trip) is known + opinion>=10 + unlinked, the trade
// ask may fire then, waiving the lead floor for that fire only.
// Non-courted warm fires still wait. Off: zero extra reads.
// LEADRESTRAINT=1 (same arm, opt-in, default OFF): while trade
// bonds<3, restrain lead conversion (talk picker link:decline
// over link:accept) for a KNOWN fire when leadLinks>=2 (cap;
// first two lead links never cap-restrained) or the fire is
// courted/warm (opinion>=10); never restrains a fire the
// scholar has not perceived. Courtship caps raised only under
// this flag (arrived 12, attempts 24) for sequential courtship
// of up to three fires. Prereg:
// evidence/2026-12-18/sim-askwarm-b-prereg.md.
function askAtWarmOn() { return process.env.ASKATWARM === '1'; }
function leadRestraintOn() { return process.env.LEADRESTRAINT === '1'; }
const LEADRESTRAINT_MAX_TRIPS = 12;
const LEADRESTRAINT_MAX_ATTEMPTS = 24;
// RESTRAINTRELEASE=target|expiry|bonds2 (sim-restraintrelease-b
// 2026-12-19, opt-in, default absent/=0 = exact askwarm AB):
// askwarm AB primary PASS but national 6->2 — courted memory
// never expires and the lead-cap term restrains every known
// fire while bonds<3, so the lead polity never forms. Each
// mode narrows the protection set only; ASKATWARM, caps, and
// the known/bonds gates are unchanged. target: only the
// currently targeted courted fire (pending, else most recent
// arrived) is protected. expiry: only a fire arrived at
// within 14d (pending = age 0). bonds2: old protection only
// while bonds<2. A known fire old AB would restrain but the
// mode releases is logged once per fire to
// ctx.restraintReleaseLog with its release reason; unknown
// fires are never restrained or release-logged. Inert
// without LEADRESTRAINT=1. Prereg:
// evidence/2026-12-19/sim-restraintrelease-b-prereg.md.
function restraintReleaseMode() {
  const m = process.env.RESTRAINTRELEASE;
  return (m === 'target' || m === 'expiry' || m === 'bonds2') ? m : null;
}
const RESTRAINTRELEASE_EXPIRY_DAYS = 14;
function courtedFireIds(ctx) {
  const ids = new Set();
  if (!ctx) return ids;
  for (const e of (ctx.courtWarmLog || []))
    if (e && e.arrived && e.id) ids.add(e.id);
  if (ctx.courtWarmPendingId) ids.add(ctx.courtWarmPendingId);
  return ids;
}
function currentCourtTargetId(ctx) {
  if (!ctx) return null;
  if (ctx.courtWarmPendingId) return ctx.courtWarmPendingId;
  let id = null;
  for (const e of (ctx.courtWarmLog || []))
    if (e && e.arrived && e.id) id = e.id;
  return id;
}
function lastCourtedDay(ctx, id) {
  let day = null;
  if (!ctx) return day;
  for (const e of (ctx.courtWarmLog || []))
    if (e && e.arrived && e.id === id && e.day != null) day = e.day;
  return day;
}

// SHAPECOMMIT=commit|urgency|early (sim-shapecommit-b
// 2026-12-19, opt-in, default absent/=0 = exact AB
// substrate ASKATWARM+LEADRESTRAINT): restraintrelease
// pool preservation converts but national 7->2 — finite
// 3-7 fire pool split lead/trade, mixed portfolio = no
// polity, third bond lands too late to season. commit:
// latch trade at bonds>=2 / lead at leadLinks>=2&&
// bonds<2. early: latch trade at first bond before
// leadLinks>=2 / lead at leadLinks>=2&&bonds<2.
// Trade-committed restrains ANY known fire's lead raise
// while bonds<3 (pool held for third bond);
// lead-committed stops courting/asking and lifts
// restraint so the lead polity forms. urgency: no
// commit; only while bonds==2, court caps 18/36,
// spacing 1d, court opinion floor -20 (known fires
// only), ask throttle 2d (ask opinion floor stays 10:
// hierarchy refuses peer proposals below 10). Commit
// reads Haven's own links only — never roster-fed.
// Requires ASKATWARM+LEADRESTRAINT, else fully inert.
// Prereg: evidence/2026-12-19/sim-shapecommit-b-prereg.md.
// SHAPECOMMIT=guarded|earlyguarded (sim-thirdfire-b
// 2026-12-19, opt-in): shapecommit trade-committed 0/5
// national because warm-known reach was exactly 2 on
// 6/8 seeds — commitment protected a third fire that
// never became known+warm, while lead-committed seeds
// went national 3/3. guarded = commit timing,
// earlyguarded = early timing, but trade latches ONLY
// when reachNow>=3 at the decision instant, where
// reachNow = bonds + perceived candidates (known via
// knowsVillage, unlinked, opinion>=10, not in decline
// cooldown — mirroring tradePeerEligible). Otherwise
// LEAD latches immediately (fallback logged with
// reachNow + candidateIds, perceived warm fires only;
// unknown fires contribute nothing and are never
// named). Committed behavior identical to commit/early.
// Prereg: evidence/2026-12-19/sim-thirdfire-b-prereg.md.
// SHAPECOMMIT=delayed (sim-delaythird-b 2026-12-19,
// opt-in): thirdfire's immediate fallback amputated
// the one finished charter road — its third fire
// bonded 9d AFTER a reachNow=2 commit instant.
// delayed = commit timing, but when bonds>=2 with
// reachNow<3 it does NOT latch: delay-start logs once,
// uncommitted AB behavior keeps courting/warming, and
// the latch waits until a third candidate is known+
// warm (trade, 'delayed-third-known') or the 14d
// deadline arrives (lead, 'delayed-deadline-lead').
// Third-known checked before deadline same-day.
// Committed behavior identical to commit/guarded.
// Prereg: evidence/2026-12-19/sim-delaythird-b-prereg.md.
// SHAPECOMMIT=delayed35 (sim-longdeadline-b 2026-12-19,
// opt-in): delayed's 14d clock expired 7/8 windows
// before third known+warm (control third-bond lags
// 12/15/23/36/56/76d, median 29.5). delayed35 = same
// delay semantics, 35d deadline, reasons prefixed
// delayed35-. Prereg:
// evidence/2026-12-19/sim-longdeadline-b-prereg.md.
const SHAPEDELAY_DEADLINE_DAYS = 14;
const SHAPEDELAY35_DEADLINE_DAYS = 35;
function shapeCommitMode() {
  const m = process.env.SHAPECOMMIT;
  return (m === 'commit' || m === 'urgency' || m === 'early' ||
    m === 'guarded' || m === 'earlyguarded' ||
    m === 'delayed' || m === 'delayed35') ? m : null;
}
function shapeGuardedMode(mode) {
  return mode === 'guarded' || mode === 'earlyguarded';
}
// Perceived third-fire candidates only: known + unlinked
// + warm (opinion>=10) + not decline-cooled. Never
// roster-fed; an unperceived fire is invisible here.
function shapeThirdCandidates(Game, ctx) {
  const out = [];
  try {
    const st = Game.state || {};
    const day = ((st.scholar || {}).day | 0);
    const declined = (ctx && ctx.tradePeerDeclined) || {};
    for (const ov of (st.otherVillages || [])) {
      if (!ov || ov.id === 'haven') continue;
      if ((ov.opinion || 0) < TRADEPEER_OPINION_MIN) continue;
      let known = false;
      try { known = !!Game.knowsVillage(ov, Game.playerKnowerId()); }
      catch (e) { known = false; }
      if (!known) continue;
      let linked = true;
      try { linked = !!(Game.linkWith && Game.linkWith(ov.id)); }
      catch (e) { linked = true; }
      if (linked) continue;
      if (declined[ov.id] != null &&
          day - declined[ov.id] < TRADEPEER_DECLINE_COOLDOWN) continue;
      if (ov.courtshipDeclined != null &&
          day - ov.courtshipDeclined < TRADEPEER_DECLINE_COOLDOWN) continue;
      out.push(ov.id);
    }
  } catch (e) { return out; }
  return out;
}
function shapeCommitActive() {
  return !!shapeCommitMode() && askAtWarmOn() && leadRestraintOn();
}
const SHAPECOMMIT_URGENCY_MAX_TRIPS = 18;
const SHAPECOMMIT_URGENCY_MAX_ATTEMPTS = 36;
const SHAPECOMMIT_URGENCY_SPACING = 1;
const SHAPECOMMIT_URGENCY_OPINION_FLOOR = -20;
const SHAPECOMMIT_URGENCY_THROTTLE_DAYS = 2;
function shapeBonds(Game) {
  try { return Game._peerLinks ? Game._peerLinks('trade').length : 0; }
  catch (e) { return 0; }
}
function shapeCommitState(Game, ctx) {
  const mode = shapeCommitMode();
  if (!mode || mode === 'urgency' || !shapeCommitActive()) return null;
  if (ctx && ctx.shapeCommit) return ctx.shapeCommit;
  const bonds = shapeBonds(Game);
  const leadLinks = charterCourtLeadLinks(Game);
  const dayNow = (((Game.state || {}).scholar || {}).day | 0);
  let shape = null, reason = null, waitedDays = null;
  let reachNow = null, candidateIds = null;
  const guardCheck = () => {
    candidateIds = shapeThirdCandidates(Game, ctx);
    reachNow = bonds + candidateIds.length;
    if (reachNow >= 3) {
      shape = 'trade'; reason = mode + '-third-known';
    } else {
      shape = 'lead'; reason = mode + '-no-third';
    }
  };
  if (mode === 'commit') {
    if (bonds >= 2) { shape = 'trade'; reason = 'bonds>=2'; }
    else if (leadLinks >= 2 && bonds < 2) { shape = 'lead'; reason = 'leadLinks>=2'; }
  } else if (mode === 'guarded') {
    if (bonds >= 2) guardCheck();
    else if (leadLinks >= 2 && bonds < 2) { shape = 'lead'; reason = 'leadLinks>=2'; }
  } else if (mode === 'earlyguarded') {
    if (bonds >= 1 && leadLinks < 2) guardCheck();
    else if (leadLinks >= 2 && bonds < 2) { shape = 'lead'; reason = 'leadLinks>=2'; }
  } else if (mode === 'delayed' || mode === 'delayed35') {
    if (bonds >= 2) {
      candidateIds = shapeThirdCandidates(Game, ctx);
      reachNow = bonds + candidateIds.length;
      const delay = ctx ? ctx.shapeDelay : null;
      if (reachNow >= 3) {
        shape = 'trade'; reason = mode + '-third-known';
        waitedDays = delay ? dayNow - delay.startDay : 0;
      } else if (delay && dayNow >= delay.deadlineDay) {
        shape = 'lead'; reason = mode + '-deadline-lead';
        waitedDays = dayNow - delay.startDay;
      } else if (!delay) {
        // No latch: keep scouting/warming uncommitted.
        const deadlineDay = dayNow + (mode === 'delayed35'
          ? SHAPEDELAY35_DEADLINE_DAYS : SHAPEDELAY_DEADLINE_DAYS);
        if (ctx) {
          ctx.shapeDelay = { startDay: dayNow, deadlineDay };
          (ctx.shapeCommitLog = ctx.shapeCommitLog || []).push(
            { day: dayNow, mode, type: 'delay-start', bonds,
              leadLinks, reachNow, candidateIds, deadlineDay });
        }
        return null;
      } else {
        return null; // still waiting, third not warm yet
      }
    }
    else if (leadLinks >= 2 && bonds < 2) { shape = 'lead'; reason = 'leadLinks>=2'; }
  } else { // early
    if (bonds >= 1 && leadLinks < 2) { shape = 'trade'; reason = 'early-bond'; }
    else if (leadLinks >= 2 && bonds < 2) { shape = 'lead'; reason = 'leadLinks>=2'; }
  }
  if (!shape) return null;
  const day = (((Game.state || {}).scholar || {}).day | 0);
  const st = { shape, day, bonds, leadLinks, mode, reason };
  const entry = { day, mode, type: 'commit', shape, bonds, leadLinks, reason };
  if (shapeGuardedMode(mode) || mode === 'delayed' ||
      mode === 'delayed35') {
    // Every guarded/delayed commit entry is auditable,
    // including leadLinks-lead (reach read at latch,
    // perceived only).
    if (reachNow == null) {
      candidateIds = shapeThirdCandidates(Game, ctx);
      reachNow = bonds + candidateIds.length;
    }
    st.reachNow = reachNow; st.candidateIds = candidateIds;
    entry.reachNow = reachNow; entry.candidateIds = candidateIds;
    if (waitedDays != null) {
      st.waitedDays = waitedDays; entry.waitedDays = waitedDays;
    }
  }
  if (ctx) {
    ctx.shapeCommit = st;
    (ctx.shapeCommitLog = ctx.shapeCommitLog || []).push(entry);
  }
  return st;
}
function shapeCommitSuppress(Game, ctx, verb) {
  if (!ctx) return;
  ctx.shapeCommitSuppressed = ctx.shapeCommitSuppressed || {};
  ctx.shapeCommitSuppressed[verb] = (ctx.shapeCommitSuppressed[verb] || 0) + 1;
  if (ctx.shapeCommitSuppressed[verb] === 1) {
    const day = (((Game.state || {}).scholar || {}).day | 0);
    (ctx.shapeCommitLog = ctx.shapeCommitLog || []).push(
      { day, mode: shapeCommitMode(), type: 'suppress-' + verb,
        shape: 'lead', bonds: shapeBonds(Game),
        leadLinks: charterCourtLeadLinks(Game) });
  }
}
function shapeUrgencyOn(Game) {
  return shapeCommitActive() && shapeCommitMode() === 'urgency' &&
    shapeBonds(Game) === 2;
}

function leadRestraintDecision(Game, ctx, vid) {
  if (!leadRestraintOn()) return null; // zero reads when off
  try {
    const pending = Game.pendingLinkRaise ? Game.pendingLinkRaise(vid) : null;
    if (!pending || !pending.villageId) return null;
    let bonds = 0;
    try { bonds = Game._peerLinks ? Game._peerLinks('trade').length : 0; }
    catch (e) { return null; }
    if (bonds >= TRADEPEER_BONDS_MAX) return null;
    const ov = ((Game.state || {}).otherVillages || [])
      .find(o => o && o.id === pending.villageId);
    if (!ov) return null;
    let known = false;
    try { known = !!Game.knowsVillage(ov, Game.playerKnowerId()); }
    catch (e) { known = false; }
    if (!known) return null; // never block an unperceived fire
    const courted = courtedFireIds(ctx).has(ov.id);
    if (shapeCommitActive() && shapeCommitMode() !== 'urgency') {
      const sc = shapeCommitState(Game, ctx);
      if (sc && sc.shape === 'lead') return null; // restraint lifts
      if (sc && sc.shape === 'trade') {
        return { villageId: ov.id, name: ov.name || ov.id, known: true,
          opinion: ov.opinion || 0, courted,
          warm: (ov.opinion || 0) >= TRADEPEER_OPINION_MIN,
          leadLinks: charterCourtLeadLinks(Game), bonds,
          mode: shapeCommitMode(), shape: 'trade',
          reason: 'shape-commit-trade' };
      }
    }
    const opinion = ov.opinion || 0;
    const warm = opinion >= TRADEPEER_OPINION_MIN;
    const leadLinks = charterCourtLeadLinks(Game);
    const mode = restraintReleaseMode();
    if (!mode) { // absent/=0: exact askwarm AB shape
      if (leadLinks < CHARTERCOURT_LEAD_LINKS_MIN && !courted && !warm)
        return null;
      return { villageId: ov.id, name: ov.name || ov.id, known: true,
        opinion, courted, warm, leadLinks, bonds,
        reason: courted ? 'courted' : warm ? 'warm' : 'lead-cap' };
    }
    const day = (((Game.state || {}).scholar || {}).day | 0);
    const targetId = currentCourtTargetId(ctx);
    const lastDay = lastCourtedDay(ctx, ov.id);
    const courtedAge = (ctx && ctx.courtWarmPendingId === ov.id) ? 0
      : (lastDay != null ? day - lastDay : null);
    const oldTerm = leadLinks >= CHARTERCOURT_LEAD_LINKS_MIN || courted || warm;
    let isProtected = false;
    if (mode === 'target')
      isProtected = targetId != null && ov.id === targetId;
    else if (mode === 'expiry')
      isProtected = courtedAge != null &&
        courtedAge <= RESTRAINTRELEASE_EXPIRY_DAYS;
    else // bonds2
      isProtected = bonds < 2 && oldTerm;
    if (isProtected) {
      const d = { villageId: ov.id, name: ov.name || ov.id, known: true,
        opinion, courted, warm, leadLinks, bonds, mode,
        reason: courted ? 'courted' : warm ? 'warm' : 'lead-cap' };
      if (mode === 'target') d.targetId = targetId;
      if (mode === 'expiry') d.courtedAge = courtedAge;
      return d;
    }
    // Released: log once per fire, only when old AB would
    // have restrained this known fire (bonds<3 already held).
    if (oldTerm && ctx) {
      ctx._restraintReleaseSeen = ctx._restraintReleaseSeen || {};
      if (!ctx._restraintReleaseSeen[ov.id]) {
        ctx._restraintReleaseSeen[ov.id] = 1;
        const entry = { day, villageId: ov.id, name: ov.name || ov.id,
          known: true, opinion, courted, warm, leadLinks, bonds, mode,
          reason: mode === 'target' ? 'not-current-target'
            : mode === 'bonds2' ? 'bonds>=2'
            : courtedAge == null ? 'not-recently-courted'
            : 'courted-expired' };
        if (mode === 'target') entry.targetId = targetId;
        if (mode === 'expiry') entry.courtedAge = courtedAge;
        (ctx.restraintReleaseLog = ctx.restraintReleaseLog || []).push(entry);
      }
    }
    return null;
  } catch (e) { return null; }
}
function charterCourtLeadLinks(Game) {
  try {
    const links = Game.hierarchyState ? Game.hierarchyState() : [];
    return links.filter(l => l && l.status === 'active' &&
      l.primary === 'haven').length;
  } catch (e) { return 0; }
}
const TRADEPEER_OPINION_MIN = 10;
const TRADEPEER_THROTTLE_DAYS = 7;
const TRADEPEER_DECLINE_COOLDOWN = 28;
const TRADEPEER_BONDS_MAX = 3;

function tradePeerEligible(Game, ctx) {
  // Returns {bonds, peers:[{id,name,opinion}]} or null when a
  // village-level gate closes the road. Reads only what the
  // player can see: rank, own links, known villages, opinion.
  const st = Game.state || {};
  if (Game.over || Game.won || Game.villageLost) return null;
  const scholar = st.scholar || {};
  if (scholar.exiled || scholar.joinedVillage) return null;
  if (st.pendingCounter) return null;
  let rank = null;
  try { rank = Game.scaleRank(); } catch (e) { rank = null; }
  const regionalPlus = rank === 'regional' || rank === 'national' || rank === 'global';
  let leadLinks = null, early = false, askAtWarmWaiver = false;
  if (!regionalPlus) {
    if (!charterCourtOn()) return null; // exact old gate
    leadLinks = charterCourtLeadLinks(Game);
    if (leadLinks < CHARTERCOURT_LEAD_LINKS_MIN) {
      if (!askAtWarmOn()) return null; // exact old floor
      askAtWarmWaiver = true; // courted peers only, filtered below
    }
    early = true;
  }
  let bonds = 0;
  try { bonds = Game._peerLinks ? Game._peerLinks('trade').length : 0; } catch (e) { return null; }
  if (bonds >= TRADEPEER_BONDS_MAX) return null;
  let delivered = null;
  try { delivered = Game.ladderCapstoneDelivered ? Game.ladderCapstoneDelivered() : null; } catch (e) {}
  if (delivered) return null;
  const day = scholar.day | 0;
  const declined = (ctx && ctx.tradePeerDeclined) || {};
  const peers = [];
  for (const ov of (st.otherVillages || [])) {
    if (!ov || ov.id === 'haven') continue;
    if ((ov.opinion || 0) < TRADEPEER_OPINION_MIN) continue;
    let known = false;
    try { known = !!Game.knowsVillage(ov, Game.playerKnowerId()); } catch (e) { known = false; }
    if (!known) continue;
    let linked = false;
    try { linked = !!(Game.linkWith && Game.linkWith(ov.id)); } catch (e) { linked = true; }
    if (linked) continue;
    if (declined[ov.id] != null && day - declined[ov.id] < TRADEPEER_DECLINE_COOLDOWN) continue;
    if (ov.courtshipDeclined != null && day - ov.courtshipDeclined < TRADEPEER_DECLINE_COOLDOWN) continue;
    const peer = { id: ov.id, name: ov.name || ov.id, opinion: ov.opinion || 0 };
    if (askAtWarmOn()) peer.courted = courtedFireIds(ctx).has(ov.id);
    peers.push(peer);
  }
  const askPeers = askAtWarmWaiver ? peers.filter(p2 => p2.courted) : peers;
  askPeers.sort((a, b) => (b.opinion - a.opinion) || (a.id < b.id ? -1 : 1));
  return { bonds, peers: askPeers, rank, leadLinks, early,
    askAtWarmWaiver };
}

function tradePeerVerb(Game, ctx) {
  if (!tradePeerOn(ctx)) return null; // zero reads when off
  ctx = ctx || {};
  try {
    ctx.tradePeerChecks = (ctx.tradePeerChecks || 0) + 1;
    if (!Game.proposeTrade) return null;
    const day = ((Game.state || {}).scholar || {}).day | 0;
    // A counter staged by our last proposal and then walked by
    // COUNTER_ANSWER (pantry thin) counts as a decline: the
    // peer named terms and Haven left the table.
    if (ctx.tradePeerPendingCounter) {
      const pc = ctx.tradePeerPendingCounter;
      const still = (Game.state || {}).pendingCounter;
      if (!still || still.targetId !== pc.id) {
        const linked = Game.linkWith ? Game.linkWith(pc.id) : null;
        if (!(linked && linked.kind === 'trade')) {
          ctx.tradePeerDeclined = ctx.tradePeerDeclined || {};
          if (ctx.tradePeerDeclined[pc.id] == null) {
            ctx.tradePeerDeclined[pc.id] = day;
            ctx.tradePeerWalked = (ctx.tradePeerWalked || 0) + 1;
          }
        }
        ctx.tradePeerPendingCounter = null;
      }
    }
    if (shapeCommitActive() && shapeCommitMode() !== 'urgency') {
      const sc = shapeCommitState(Game, ctx);
      if (sc && sc.shape === 'lead') {
        shapeCommitSuppress(Game, ctx, 'ask'); return 0;
      }
    }
    const throttleDays = shapeUrgencyOn(Game)
      ? SHAPECOMMIT_URGENCY_THROTTLE_DAYS : TRADEPEER_THROTTLE_DAYS;
    if (ctx.tradePeerLastDay != null &&
        day - ctx.tradePeerLastDay < throttleDays) {
      ctx.tradePeerThrottled = (ctx.tradePeerThrottled || 0) + 1;
      return 0;
    }
    const elig = tradePeerEligible(Game, ctx);
    if (!elig || !elig.peers.length) return 0;
    const peer = elig.peers[0];
    ctx.tradePeerLastDay = day;
    ctx.tradePeerProposals = (ctx.tradePeerProposals || 0) + 1;
    const r = Game.proposeTrade(peer.id);
    const outcome = (r && typeof r === 'object') ? 'link'
      : (r === 'counter' ? 'counter' : 'declined');
    (ctx.tradePeerLog = ctx.tradePeerLog || []).push(
      { day, id: peer.id, name: peer.name, opinion: peer.opinion,
        bonds: elig.bonds, outcome, rank: elig.rank || null,
        leadLinks: elig.leadLinks != null ? elig.leadLinks : null,
        early: !!elig.early, askAtWarm: !!elig.askAtWarmWaiver,
        courted: !!peer.courted });
    if (shapeUrgencyOn(Game) || (shapeCommitActive() &&
        shapeCommitMode() === 'urgency' && elig.bonds === 2))
      (ctx.shapeCommitLog = ctx.shapeCommitLog || []).push(
        { day, mode: 'urgency', type: 'urgency-ask', bonds: 2,
          id: peer.id, name: peer.name, opinion: peer.opinion, outcome });
    if (outcome === 'link') ctx.tradePeerFormed = (ctx.tradePeerFormed || 0) + 1;
    else if (outcome === 'counter') {
      ctx.tradePeerCountered = (ctx.tradePeerCountered || 0) + 1;
      ctx.tradePeerPendingCounter = { id: peer.id, day };
    } else {
      ctx.tradePeerDeclinedCount = (ctx.tradePeerDeclinedCount || 0) + 1;
      ctx.tradePeerDeclined = ctx.tradePeerDeclined || {};
      ctx.tradePeerDeclined[peer.id] = day;
    }
    return outcome;
  } catch (e) { ctx.tradePeerErr = String(e && e.message).slice(0, 80); return null; }
}

// ---------- COURTWARM (sim-courtwarm-b 2026-12-12, opt-in) ----------
// COURTWARM=1, default OFF (off = zero reads, exact old).
// sim-chartercourt-b: the early charter ask gate opened
// 112 census days but max opinion in-window was 0-4 —
// opinion supply binds, not ask timing. Audit of existing
// opinion verbs for an UNLINKED known fire: studyVillageCodex
// +3 once at their fire (UI trust>=10); villageTalk /
// villageShareFood raise ov.trust, NOT opinion (they unlock
// the study and read as courtship, they do not warm the
// charter currency); broadcast contest wins +2 each to
// villages that know Haven (a visit traces that mirror
// lore); alliance/guestMeal need opinion>=10 already;
// join +5 ends Haven standing. So the honest courtship
// trip is: walk to a perceived (known), unlinked fire,
// sit and talk, share a day's food from the pack when it
// can spare it, study their book once trust allows —
// then let the region hear Haven's wins. Caps keep it
// courtship, not spam or starvation: <=3 trips/run,
// >=7d apart, one trip per fire, share <=700/trip and
// only from a pack >=1,400, scholar fed/watered/whole.
// Target: known + unlinked + opinion in [-10,10) + book
// unstudied; warmest first, then farthest (the lead road
// absorbs near fires first — the far fire is the one
// still askable when the warming lands). Pre-national
// only; TRADEPEER+CHARTERCOURT own the ask itself.
// Prereg: evidence/2026-12-12/sim-courtwarm-b-prereg.md.
function courtWarmOn() { return process.env.COURTWARM === '1'; }
const COURTWARM_MAX_TRIPS = 3;
const COURTWARM_TRIP_SPACING = 7;
const COURTWARM_SHARE_KCAL = 700;
const COURTWARM_PACK_MIN = 1400;
const COURTWARM_DAY_MIN = 4;
const COURTWARM_MAX_ATTEMPTS = 6;
// OPINIONWARM overlay (sim-opinionwarm-b 2026-12-18, opt-in,
// off = exact courtwarm): the src/js talk/share opinion verb
// only reaches >=10 if the chosen fire is courted REPEATEDLY
// before lead absorption (~d12-13), so trips may revisit the
// same fire: spacing >=2d, <=6 arrived, <=12 attempts.
// Warmest-first targeting sticks to the chosen fire until
// opinion>=10 excludes it. Prereg:
// evidence/2026-12-18/sim-opinionwarm-b-prereg.md.
function opinionWarmOn() { return process.env.OPINIONWARM === '1'; }
const OPINIONWARM_MAX_TRIPS = 6;
const OPINIONWARM_TRIP_SPACING = 2;
const OPINIONWARM_MAX_ATTEMPTS = 12;
// THIRDSUPPLY=1 (sim-thirdsupply-b 2026-12-19, opt-in,
// default OFF): third-fire warming reach. Audit of the
// thirdfire/delaythird/longdeadline control corpora:
// at bond 2, 8/14 seeds had a known-but-cold unlinked
// third fire and 0 had a warm one; 19/32 seeds burned
// court attempts on walks refused at a blockage
// (272 failed attempts, 8/32 exhausting the 24 cap),
// because walkTo stops at the first refused hop and
// the pending target retries daily. Armed, a court
// trip ONLY (outbound to the perceived target's edge
// + same-day walk home) may route around a refused
// hop via routeAround (engine travelBlockage steps;
// a human taps "Go around"). Scoped flag, reset after
// each leg; no other walkTo caller gains detour.
// Target choice/caps/spacing/floor unchanged; unknown
// fires still never targeted. Detour steps logged per
// trip. Off: zero extra reads, exact old, no new ctx
// fields. Prereg: evidence/2026-12-19/
// sim-thirdsupply-b-prereg.md.
function thirdSupplyOn() { return process.env.THIRDSUPPLY === '1'; }
let courtSupplyDetour = false;
let courtSupplyDetourSteps = 0;
function courtSupplyWalk(Game, hx, hy, ctx, entry) {
  if (!thirdSupplyOn()) { walkTo(Game, hx, hy); return 0; }
  courtSupplyDetour = true; courtSupplyDetourSteps = 0;
  try { walkTo(Game, hx, hy); }
  finally { courtSupplyDetour = false; }
  const steps = courtSupplyDetourSteps;
  if (entry) entry.detourSteps = (entry.detourSteps || 0) + steps;
  if (ctx) ctx.thirdSupplyDetours =
    (ctx.thirdSupplyDetours || 0) + steps;
  return steps;
}

function courtWarmTarget(Game, ctx) {
  const st = Game.state || {};
  const day = ((st.scholar || {}).day | 0);
  const done = (ctx && ctx.courtWarmDone) || {};
  const px = (Game.map && Game.map.px) || 0, py = (Game.map && Game.map.py) || 0;
  const cands = [];
  const opinionFloor = shapeUrgencyOn(Game)
    ? SHAPECOMMIT_URGENCY_OPINION_FLOOR : -10;
  for (const ov of (st.otherVillages || [])) {
    if (!ov || ov.id === 'haven' || (done[ov.id] && !opinionWarmOn())) continue;
    if (ov.x == null || ov.y == null) continue;
    const opinion = ov.opinion || 0;
    if (opinion >= TRADEPEER_OPINION_MIN || opinion < opinionFloor) continue;
    if (ov._codexOpinionGiven && !opinionWarmOn()) continue; // book honored (revisits allowed under OPINIONWARM)
    let known = false;
    try { known = !!Game.knowsVillage(ov, Game.playerKnowerId()); } catch (e) { known = false; }
    if (!known) continue; // perception gate: never roster-fed
    let linked = true;
    try { linked = !!(Game.linkWith && Game.linkWith(ov.id)); } catch (e) { linked = true; }
    if (linked) continue;
    cands.push({ id: ov.id, name: ov.name || ov.id, x: ov.x, y: ov.y,
      opinion, trust: ov.trust || 0,
      dist: Math.abs(ov.x - px) + Math.abs(ov.y - py) });
  }
  cands.sort((a, b) => (b.opinion - a.opinion) || (b.dist - a.dist) ||
    (a.id < b.id ? -1 : 1));
  return cands.length ? cands[0] : null;
}

function courtWarmVerb(Game, ctx) {
  if (!courtWarmOn()) return null; // zero reads when off
  ctx = ctx || {};
  try {
    ctx.courtWarmChecks = (ctx.courtWarmChecks || 0) + 1;
    const st = Game.state || {};
    const s = st.scholar || {};
    const day = s.day | 0;
    if (Game.over || Game.won || Game.villageLost) return 0;
    if (s.exiled || s.joinedVillage) return 0;
    if (day < COURTWARM_DAY_MIN) return 0;
    if (st.pendingCounter) return 0;
    if (shapeCommitActive() && shapeCommitMode() !== 'urgency') {
      const sc = shapeCommitState(Game, ctx);
      if (sc && sc.shape === 'lead') {
        shapeCommitSuppress(Game, ctx, 'court'); return 0;
      }
    }
    const urgency = shapeUrgencyOn(Game);
    const maxTrips = urgency ? SHAPECOMMIT_URGENCY_MAX_TRIPS
      : leadRestraintOn() ? LEADRESTRAINT_MAX_TRIPS
      : opinionWarmOn() ? OPINIONWARM_MAX_TRIPS : COURTWARM_MAX_TRIPS;
    const maxAttempts = urgency ? SHAPECOMMIT_URGENCY_MAX_ATTEMPTS
      : leadRestraintOn() ? LEADRESTRAINT_MAX_ATTEMPTS
      : opinionWarmOn() ? OPINIONWARM_MAX_ATTEMPTS : COURTWARM_MAX_ATTEMPTS;
    const spacing = urgency ? SHAPECOMMIT_URGENCY_SPACING
      : opinionWarmOn() ? OPINIONWARM_TRIP_SPACING : COURTWARM_TRIP_SPACING;
    if ((ctx.courtWarmTrips || 0) >= maxTrips) return 0;
    if ((ctx.courtWarmAttempts || 0) >= maxAttempts) return 0;
    const continuing = ctx.courtWarmPendingId != null;
    if (!continuing && ctx.courtWarmLastDay != null &&
        day - ctx.courtWarmLastDay < spacing) return 0;
    let rank = null;
    try { rank = Game.scaleRank(); } catch (e) { rank = null; }
    if (rank === 'national' || rank === 'global') return 0;
    let bonds = 0;
    try { bonds = Game._peerLinks ? Game._peerLinks('trade').length : 0; } catch (e) { return 0; }
    if (bonds >= TRADEPEER_BONDS_MAX) return 0;
    let delivered = null;
    try { delivered = Game.ladderCapstoneDelivered ? Game.ladderCapstoneDelivered() : null; } catch (e) {}
    if (delivered) return 0;
    // A courting scholar is fed, watered, and whole — the
    // trip never starves Haven or the walker.
    if ((s.kcal || 0) < 800 || (s.hydration || 0) < 30) return 0;
    if (s.hp != null && s.maxHp && s.hp < s.maxHp * 0.5) return 0;
    let target = courtWarmTarget(Game, ctx);
    if (continuing) {
      // A journey interrupted (blockage/fight/day roll)
      // continues next dawn to the same fire if it is
      // still known, unlinked, and unstudied.
      const pend = (st.otherVillages || []).find(o => o && o.id === ctx.courtWarmPendingId);
      let still = false;
      try { still = !!pend && (opinionWarmOn() || !pend._codexOpinionGiven) &&
        (pend.opinion || 0) < TRADEPEER_OPINION_MIN &&
        !!Game.knowsVillage(pend, Game.playerKnowerId()) &&
        !(Game.linkWith && Game.linkWith(pend.id)); } catch (e) { still = false; }
      if (still) target = { id: pend.id, name: pend.name || pend.id,
        x: pend.x, y: pend.y, opinion: pend.opinion || 0,
        trust: pend.trust || 0,
        dist: Math.abs(pend.x - ((Game.map && Game.map.px) || 0)) +
          Math.abs(pend.y - ((Game.map && Game.map.py) || 0)) };
      else ctx.courtWarmPendingId = null;
    }
    if (!target) { ctx.courtWarmPendingId = null; return 0; }
    const ov = (st.otherVillages || []).find(o => o && o.id === target.id);
    if (!ov) return 0;
    ctx.courtWarmDone = ctx.courtWarmDone || {};
    ctx.courtWarmAttempts = (ctx.courtWarmAttempts || 0) + 1;
    ctx.courtWarmLastDay = day;
    const entry = { day, id: target.id, name: target.name,
      opinionBefore: target.opinion, trustBefore: target.trust,
      dist: target.dist, rank: rank || null,
      leadLinks: charterCourtLeadLinks(Game),
      arrived: false, talked: false, giftKcal: 0, studied: false,
      trustAtStudy: null,
      opinionAfter: target.opinion, trustAfter: target.trust };
    // Walk to the fire's edge (adjacent tile nearest the
    // scholar), not onto the village tile itself.
    const spx = (Game.map && Game.map.px) || 0, spy = (Game.map && Game.map.py) || 0;
    const edge = [[1,0],[-1,0],[0,1],[0,-1]]
      .map(d => [target.x + d[0], target.y + d[1]])
      .filter(t => t[0] >= 0 && t[0] <= 8 && t[1] >= 0 && t[1] <= 8)
      .sort((a, b) => (Math.abs(a[0]-spx)+Math.abs(a[1]-spy)) -
                      (Math.abs(b[0]-spx)+Math.abs(b[1]-spy)))[0];
    if (edge) courtSupplyWalk(Game, edge[0], edge[1], ctx, entry);
    const adist = Math.abs(target.x - ((Game.map && Game.map.px) || 0)) +
      Math.abs(target.y - ((Game.map && Game.map.py) || 0));
    if (adist <= 1 && !Game.tbfight && !Game.over) {
      entry.arrived = true;
      try { entry.talked = !!Game.villageTalk(target.id); } catch (e) {}
      let pack = 0;
      try { pack = Game.playerPackKcal ? Game.playerPackKcal() : 0; } catch (e) {}
      entry.packBefore = pack;
      if (pack >= COURTWARM_PACK_MIN && Game.villageShareFood) {
        const pantryBefore = ov.pantryKcal || 0;
        try {
          if (Game.villageShareFood(target.id, { giftKcal: COURTWARM_SHARE_KCAL }))
            entry.giftKcal = Math.max(0, (ov.pantryKcal || 0) - pantryBefore);
        } catch (e) {}
      }
      // The book opens at trust>=10 (the card's own gate);
      // below it a player is not offered the study.
      if ((ov.trust || 0) >= 10 && !ov._codexOpinionGiven && Game.studyVillageCodex) {
        // sim-opinionrejudge-b: record trust at the moment of
        // study. trustAfter (post-study tick + walk home) can
        // crater by an exact -10 during/after the study —
        // auditing it failed sim-opinionwarm-b pooled SENSE
        // in both legs although this gate held (METRIC-BROKEN).
        entry.trustAtStudy = ov.trust || 0;
        try {
          const r = Game.studyVillageCodex(target.id);
          entry.studied = !!ov._codexOpinionGiven;
          entry.studyReply = typeof r === 'string' ? r.slice(0, 120) : null;
        } catch (e) {}
      }
    }
    if (!entry.arrived)
      entry.blockedReason = Game.tbfight ? 'fight' :
        ('still-traveling dist ' + adist);
    if (entry.arrived) {
      ctx.courtWarmDone[target.id] = day;
      ctx.courtWarmTrips = (ctx.courtWarmTrips || 0) + 1;
      ctx.courtWarmPendingId = null;
    } else {
      ctx.courtWarmPendingId = target.id;
    }
    entry.opinionAfter = ov.opinion || 0;
    entry.trustAfter = ov.trust || 0;
    (ctx.courtWarmLog = ctx.courtWarmLog || []).push(entry);
    if (urgency)
      (ctx.shapeCommitLog = ctx.shapeCommitLog || []).push(
        { day, mode: 'urgency', type: 'urgency-court', bonds: 2,
          id: target.id, name: target.name,
          opinionBefore: target.opinion, arrived: entry.arrived });
    if (entry.giftKcal) ctx.courtWarmGiftKcal = (ctx.courtWarmGiftKcal || 0) + entry.giftKcal;
    if (entry.studied) ctx.courtWarmStudied = (ctx.courtWarmStudied || 0) + 1;
    // Come home the same day; the courtship is a visit,
    // not a relocation.
    const v = st.village || {};
    if (!Game.tbfight && !Game.over) {
      if (thirdSupplyOn())
        courtSupplyWalk(Game, v.px != null ? v.px : 4,
          v.py != null ? v.py : 4, ctx, entry);
      else walkHome(Game, v.px != null ? v.px : 4,
        v.py != null ? v.py : 4);
    }
    return entry;
  } catch (e) { ctx.courtWarmErr = String(e && e.message).slice(0, 80); return null; }
}

// THIRDPACE=1 (sim-thirdpace-b 2026-12-19, opt-in,
// default OFF, layered on THIRDSUPPLY=1): wave-5
// pacing for the trade road. thirdsupply audit: both
// converted seeds sat national with wave 5 never
// UNLOCKED — raw standing 227/377, gated pinned 199
// by the defer5 readiness hold, rd5 short =
// ['veterans'] only (living wave-4 killers 0/0 vs
// demand 2); courting had ended 40-65d before sit,
// so pausing courting after seasoned3 is near-noop
// (courtWarm already stops at bonds>=3/national).
// Armed, once trade-committed (or bonds>=3) the
// scholar deliberately seeks the next draft: while
// unlockedWave==4 and living wave-4 veterans <2, or
// unlockedWave==5 and distinct wave-5 faced <2, a
// hunt every >=2d (healthy/fed/watered) travels to
// revealed monster-country nodes and engages a
// visible wave-4+ (uw4) / wave-5 (uw5) monster on
// the detail grid — wave5reach-proven honest verbs,
// re-implemented here in the court-trip region.
// ctx._w5Commit holds while live (existing fight
// read: wave-4+ walk-away overridden at hp>=50%,
// 35% eject unchanged), cleared when not live.
// Absent/=0/bogus, or THIRDSUPPLY!=1: zero reads
// beyond env, exact identity, no new ctx fields.
// Prereg: evidence/2026-12-19/sim-thirdpace-b-prereg.md.
function thirdPaceOn() {
  return process.env.THIRDPACE === '1' && thirdSupplyOn();
}
const THIRDPACE_SPACING = 2;
const THIRDPACE_MAX_LEGS = 2;
function thirdPaceVeterans(Game) {
  try {
    const rd = Game.waveCombatReadiness
      ? Game.waveCombatReadiness(5) : null;
    if (rd && rd.veterans != null) return rd.veterans | 0;
  } catch (e) {}
  try {
    return Game.livingVeteranIds
      ? Game.livingVeteranIds(5).length : null;
  } catch (e) { return null; }
}
function thirdPaceFaced5(Game) {
  try {
    const faced = ((Game.deedState ? Game.deedState() : {})
      .wavesFaced) || {};
    let n = 0;
    for (const id of Object.keys(faced))
      if ((faced[id] | 0) === 5) n++;
    return n;
  } catch (e) { return null; }
}
function thirdPaceEngage(Game, ctx, minWave) {
  try {
    if (Game.over || Game.tbfight) return false;
    const wm = Game.monsterAt &&
      Game.monsterAt(Game.map.px, Game.map.py);
    if (!wm || !wm.id) return false;
    const def = ((Game.data || {}).monsters || [])
      .find(d => d && d.id === wm.id);
    if (((def && def.wave) || 1) < minWave) return false;
    let steps = 0;
    while (!Game.over && !Game.tbfight && steps++ < 12) {
      const cur = Game.monsterAt(Game.map.px, Game.map.py);
      if (!cur || cur.id !== wm.id) break;
      const s = Game.state.scholar || {};
      const sx = s.mx != null ? s.mx : 4, sy = s.my != null ? s.my : 4;
      const cx = cur.mx != null ? cur.mx : 4, cy = cur.my != null ? cur.my : 4;
      const dx = Math.sign(cx - sx), dy = Math.sign(cy - sy);
      if (!dx && !dy) break;
      let ok = false;
      try { ok = Game.pathStep(sx + dx, sy + dy); } catch (e) { ok = false; }
      if (!ok && dx && dy) {
        try { ok = Game.pathStep(sx + dx, sy); } catch (e) { ok = false; }
      }
      if (!ok) break;
      ctx.thirdPaceSteps = (ctx.thirdPaceSteps || 0) + 1;
    }
    if (Game.tbfight) {
      ctx.thirdPaceEngaged = (ctx.thirdPaceEngaged || 0) + 1;
      return true;
    }
    return false;
  } catch (e) { return false; }
}
function thirdPaceVerb(Game, ctx) {
  if (!thirdPaceOn()) return null; // zero reads when off
  ctx = ctx || {};
  try {
    const st = Game.state || {};
    const s = st.scholar || {};
    const day = s.day | 0;
    let uw = 1;
    try { uw = (Game.unlockedWave ? Game.unlockedWave() : 1) | 0; }
    catch (e) { uw = 1; }
    const veterans = uw === 4 ? thirdPaceVeterans(Game) : null;
    const faced5 = uw === 5 ? thirdPaceFaced5(Game) : null;
    let bonds = 0;
    try { bonds = Game._peerLinks ? Game._peerLinks('trade').length : 0; }
    catch (e) { bonds = 0; }
    const committed = !!((ctx.shapeCommit &&
      ctx.shapeCommit.shape === 'trade') || bonds >= 3);
    const live = committed && !Game.over && !Game.won &&
      !Game.villageLost && !s.exiled && !s.joinedVillage &&
      !st.pendingCounter &&
      ((uw === 4 && veterans != null && veterans < 2) ||
       (uw === 5 && faced5 != null && faced5 < 2));
    ctx._w5Commit = !!live;
    if (!live) return 0;
    if (Game.tbfight) return 0;
    if ((s.kcal || 0) < 800 || (s.hydration || 0) < 30) return 0;
    const maxHp = s.maxHp || (Game.maxHealth ? Game.maxHealth() : 100);
    const hp = s.hp != null ? s.hp : s.health;
    if (hp != null && maxHp && hp < maxHp * 0.6) return 0;
    if (ctx.thirdPaceLastDay != null &&
        day - ctx.thirdPaceLastDay < THIRDPACE_SPACING) return 0;
    const cands = [];
    for (const tt of (Game.travelTargets ? Game.travelTargets() : [])) {
      let t = null;
      try { t = Game.tileAt(tt.x, tt.y); } catch (e) {}
      if (!t || !t.revealed) continue;
      if (t.type !== 'thicket' && t.type !== 'ruin' &&
          t.type !== 'forest' && t.type !== 'grove') continue;
      cands.push({ x: tt.x, y: tt.y, d: tt.d || 0, type: t.type });
    }
    if (!cands.length) return 0;
    cands.sort((a, b) =>
      ((a.type === 'thicket' ? 0 : 1) - (b.type === 'thicket' ? 0 : 1)) ||
      (a.d - b.d));
    ctx.thirdPaceLastDay = day;
    ctx.thirdPaceHunts = (ctx.thirdPaceHunts || 0) + 1;
    const home = { x: Game.map.px, y: Game.map.py };
    const entry = { day, uw, veterans, faced5, bonds,
      committed: true, legs: 0, engaged: false };
    for (const leg of cands.slice(0, THIRDPACE_MAX_LEGS)) {
      if (Game.over || Game.tbfight) break;
      try { Game.travelTo(leg.x, leg.y); } catch (e) { break; }
      entry.legs++;
      ctx.thirdPaceLegs = (ctx.thirdPaceLegs || 0) + 1;
      if (Game.over || Game.tbfight) break;
      if (thirdPaceEngage(Game, ctx, uw === 5 ? 5 : 4)) {
        entry.engaged = true; break;
      }
    }
    if (Game.tbfight) entry.engaged = true;
    (ctx.thirdPaceLog = ctx.thirdPaceLog || []).push(entry);
    if (!Game.over && !Game.tbfight &&
        (Game.map.px !== home.x || Game.map.py !== home.y)) {
      try { Game.travelTo(home.x, home.y); } catch (e) {}
    }
    return entry;
  } catch (e) {
    ctx.thirdPaceErr = String(e && e.message).slice(0, 80);
    return null;
  }
}

// ---------- TAKE-SEAT VERB (sim-sitverb-a 2026-12-05) ----------
// Default ON since sim-sitflip-a (2026-12-05, coordinator executive
// flip — see evidence/2026-12-05/sim-sitflip-a.md; the sitverb arm
// verdict stands NO-GO metric-broken, this flip is not a re-score).
// SITVERB=0 opts out (mirror counterAnswerOn/courtAnswerOn);
// census legs that must not sit pin =0 explicitly. Deedgate
// diagnosis: national
// 14/16, lesser seat 16/16, offer announced 16/16, preview-ready
// 408 national-seed-days, tableTakeSeat calls 0, sat/wins 0/16 —
// competent had no take-seat / capstone-deliver / door verb, so
// wins were unmeasurable on this policy. Armed, once per dawn
// after the counter/court answers: drain any pending table modal,
// then on the first preview-ready dawn deliver a payable capstone
// first when the deed gate is already ok (full seat = deed ok +
// ladder peak>=3 + delivered capstone; 9/14 deedgate nationals
// were blocked only by the missing delivery), re-read the
// preview, sit via the real tableTakeSeat(), and play the doors.
// Door rule frozen in the prereg: first presented option, except
// conscript:* never accepted, beat:trial never taken, seat:*
// picks the player character. Never waits for a better seat.
// SITVERB=0 returns before any Game read — exact pre-flip off
// behavior (zero reads, no ctx writes; proof test-sim-sitflip-a).
function sitVerbOn() { return process.env.SITVERB !== '0'; }
const SITVERB_CAPSTONES = ['military_tribute', 'trade_charter', 'feast_embassy'];

// ---------- DOOR CHOICE (sim-doorchoice-a 2026-12-05) ----------
// DOORCHOICE=1 armed, default OFF (off = tc.prompt never read,
// no doorchoice* ctx, byte-identical first-option drain).
// First-option always walks Feared (registers first) though
// 5-6 earned doors are offered, so playstyle balance (§13)
// is unmeasurable. Armed, at a path:*/downgrade:* offer the
// pick is the offered door with the highest standing PRINTED
// in tc.prompt — the exact modal text the player sees
// (tableOfferPaths: "◈ the Feared — <why> (standing: N)";
// downgrade: "weakened terms (standing N)"). No ledger raw
// numbers, no endingFrame internals, no hidden state. Ties
// break by presented order (stated: a cap tie still favors
// Feared — no variety forced against the earned frame).
// Parse failure falls back to first-option, counted.
// Conscript/seat/trial carve-outs unchanged, precedence
// unchanged. Prereg: evidence/2026-12-05/
// sim-doorchoice-a-prereg.md.
function doorChoiceOn() { return process.env.DOORCHOICE === '1'; }
const DOORCHOICE_NAMES = { 'the feared': 'feared', 'the indispensable': 'indispensable',
  'the beloved': 'beloved', 'the witness': 'witness', 'the assimilated': 'assimilated',
  'the defiant': 'defiant', 'the relay': 'relay' };
// Parse printed standings from the paths/downgrade prompt.
// Returns { id: standing } for earned lines only (◇ unearned
// lines carry no standing in the paths prompt; downgrade
// lines are ◇ with weakened standing — both parsed, the
// caller intersects with offered option ids).
// Since 2026-12-28 the screen says standing in words ("a fair claim"), so
// with Game given the standings are read from the state the words come
// from: tableEarnedPaths strength, and a smaller door's weakened standing
// (table.js tableFail: max(5, strength - 25 x weakened)). The prompt parse
// stays for a caller without Game (the sim-doorchoice-a fixtures).
function doorChoiceStandings(prompt, Game) {
  const out = {};
  if (Game && typeof Game.tableEarnedPaths === 'function') {
    try {
      const down = /weakened terms/.test(String(prompt || ''));
      const T = typeof Game.tableState === 'function' ? (Game.tableState() || {}) : {};
      for (const p of (Game.tableEarnedPaths() || [])) {
        if (down) out[p.id] = Math.max(5, (p.strength | 0) - 25 * (T.weakened | 0));
        else if (p.earned && p.strength) out[p.id] = p.strength | 0;
      }
    } catch (e) { console.warn('[competent] door standings', e && e.message); }
    return out;
  }
  if (typeof prompt !== 'string' || !prompt) return out;
  for (const chunk of prompt.split('<p>')) {
    const m = chunk.match(/<b>[◈◇]\s*(the [^<]+)<\/b>/i);
    if (!m) continue;
    const id = DOORCHOICE_NAMES[m[1].trim().toLowerCase()];
    if (!id) continue;
    const s = chunk.match(/\(standing:?\s*(\d+)\)/i);
    if (s) out[id] = parseInt(s[1], 10);
  }
  return out;
}
// ---------- DOOR TIE-BREAK (sim-doortie-a 2026-12-05) ----------
// DOORTIE=1 armed, default OFF, effective only inside
// DOORCHOICE=1 (off = byte-identical doorchoice behavior,
// no doortie* ctx). Printed standing saturates at cap
// (feared=beloved tied-max 8/8, sim-doorchoice-a), so
// presentation order decided every door. Armed, among
// tied-max printed-standing doors ONLY (never overrides a
// strictly-highest door), the pick is the door whose
// why-line in tc.prompt cites the largest sum of printed
// counts (feared distinct monsters, beloved viewership +
// fan favor, witness exposures, indispensable food-truth
// shares, defiant defiance, relay stage + sysbond,
// assimilated none = 0), standing parenthetical excluded.
// Player-visible prompt text only; no weights, no door
// preference list, no reverse order. Signal ties and
// downgrade offers (no why count printed) break by
// presented order. Prereg: evidence/2026-12-05/
// sim-doortie-a-prereg.md.
function doorTieOn() { return process.env.DOORTIE === '1'; }
// Parse why-line count sums per door from the paths prompt.
// Returns { id: signal } for every named door line; the
// caller intersects with the tied-max offered pool.
// Since 2026-12-28 the why-lines print no counts (the Table screen says
// no numbers), so this player-visible signal is 0 for every door and the
// tie breaks by presented order: the experiment's premise (printed counts)
// is gone, and reading hidden state instead would change what it measured.
function doorTieSignals(prompt) {
  const out = {};
  if (typeof prompt !== 'string' || !prompt) return out;
  for (const chunk of prompt.split('<p>')) {
    const m = chunk.match(/<b>[◈◇]\s*(the [^<]+)<\/b>/i);
    if (!m) continue;
    const id = DOORCHOICE_NAMES[m[1].trim().toLowerCase()];
    if (!id) continue;
    const why = chunk.replace(/\(standing:?\s*\d+\)/i, '');
    let sum = 0;
    const nums = why.match(/\d+/g) || [];
    for (const n of nums) sum += parseInt(n, 10);
    out[id] = sum;
  }
  return out;
}
// ---------- DOOR BY PERSON (sim-doorperson-a 2026-12-05) ----------
// DOORPERSON=1 armed, default OFF, effective only inside
// DOORCHOICE=1 (off/=0 = byte-identical prior behavior incl.
// doortie, no doorperson* ctx, scholar identity never read).
// Printed standing saturates and every deterministic GLOBAL
// ranking crowns its own door (presentation order -> Feared
// 16/16, why-count -> Beloved 15/16). Armed, among tied-max
// printed-standing doors ONLY (never overrides a strictly-
// highest door), the sitting scholar's temperament decides:
// doors equally earned, the person chooses. Temperament read
// via Game.getPerson(Game.villagerId).personality (the seat-
// taker is the player character); missing/unknown temperament
// falls back to presented order inside the tied pool, counted.
// Affinity = full 7-door ranking per temperament, grounded in
// docs/TABLE.md path characters + the game's temperament
// assessment lines. No seed/name hash. Takes precedence over
// DOORTIE if both =1. Prereg: evidence/2026-12-05/
// sim-doorperson-a-prereg.md.
function doorPersonOn() { return process.env.DOORPERSON === '1'; }
const DOORPERSON_RANK = {
  steady: ['indispensable', 'beloved', 'witness', 'feared', 'assimilated', 'relay', 'defiant'],
  bold: ['feared', 'defiant', 'beloved', 'witness', 'indispensable', 'relay', 'assimilated'],
  cautious: ['witness', 'assimilated', 'indispensable', 'beloved', 'relay', 'feared', 'defiant'],
  warm: ['beloved', 'indispensable', 'witness', 'assimilated', 'relay', 'feared', 'defiant'],
  prickly: ['defiant', 'feared', 'witness', 'relay', 'indispensable', 'assimilated', 'beloved'],
  restless: ['defiant', 'relay', 'feared', 'beloved', 'witness', 'indispensable', 'assimilated'],
  dry: ['witness', 'defiant', 'feared', 'relay', 'indispensable', 'beloved', 'assimilated'],
  gentle: ['beloved', 'indispensable', 'assimilated', 'witness', 'relay', 'defiant', 'feared'],
  intense: ['feared', 'relay', 'witness', 'defiant', 'beloved', 'indispensable', 'assimilated'],
  withdrawn: ['relay', 'witness', 'assimilated', 'indispensable', 'defiant', 'feared', 'beloved'],
  anxious: ['assimilated', 'witness', 'indispensable', 'beloved', 'feared', 'relay', 'defiant'],
  sardonic: ['witness', 'defiant', 'beloved', 'feared', 'relay', 'indispensable', 'assimilated'],
  earnest: ['beloved', 'witness', 'indispensable', 'defiant', 'feared', 'assimilated', 'relay'],
  fidgety: ['indispensable', 'relay', 'beloved', 'defiant', 'feared', 'witness', 'assimilated'],
  stoic: ['feared', 'indispensable', 'defiant', 'witness', 'assimilated', 'relay', 'beloved'],
  mischievous: ['beloved', 'defiant', 'relay', 'feared', 'witness', 'indispensable', 'assimilated'],
};
function doorPersonIdentity(Game) {
  // Returns {temperament, sharing, curiosity, occupation, name}
  // with temperament null when unreadable/unknown. Only called
  // when DOORPERSON=1.
  const out = { temperament: null, sharing: null, curiosity: null, occupation: null, name: null };
  try {
    const p = (Game && typeof Game.getPerson === 'function' && Game.villagerId)
      ? Game.getPerson(Game.villagerId) : null;
    if (!p) return out;
    const pers = p.personality || {};
    const t = typeof pers.temperament === 'string' ? pers.temperament.toLowerCase() : null;
    out.temperament = (t && DOORPERSON_RANK[t]) ? t : null;
    out.rawTemperament = t;
    out.sharing = pers.sharing || null;
    out.curiosity = pers.curiosity || null;
    out.occupation = p.formerOccupation || null;
    out.name = p.name || null;
  } catch (e) { /* unreadable identity = honest fallback */ }
  return out;
}
function doorChoicePick(tc, opts, ctx, Game) {
  // opts: offered path:*/downgrade:* options in presented order.
  const kind = String(opts[0].id).indexOf('downgrade:') === 0 ? 'downgrade' : 'path';
  const ids = opts.map(o => String(o.id).slice(kind.length + 1));
  if (ctx) {
    if (kind === 'path') {
      ctx.doorchoiceOffers = (ctx.doorchoiceOffers || 0) + 1;
      ctx.doorchoiceOffered = ids.join(',');
    } else ctx.doorchoiceDowngradeOffers = (ctx.doorchoiceDowngradeOffers || 0) + 1;
  }
  const prompt = tc && tc.prompt;
  const standings = doorChoiceStandings(prompt, Game);
  const parsed = {};
  let best = null, bestStanding = -1, allParsed = true;
  for (let i = 0; i < opts.length; i++) {
    const st = standings[ids[i]];
    if (st == null) { allParsed = false; continue; }
    parsed[ids[i]] = st;
    if (st > bestStanding) { bestStanding = st; best = opts[i]; }
  }
  if (ctx && kind === 'path') {
    ctx.doorchoiceStandings = JSON.stringify(parsed);
    if (allParsed) ctx.doorchoiceParsedAll = (ctx.doorchoiceParsedAll || 0) + 1;
  }
  if (!best) {
    if (ctx) ctx.doorchoiceParseFail = (ctx.doorchoiceParseFail || 0) + 1;
    return null; // caller falls back to first-option rule
  }
  if (doorPersonOn()) {
    // Tied-max pool in presented order; best is its first member.
    // The scholar's temperament ranking picks inside the pool only.
    const tiedIdx = [];
    for (let i = 0; i < opts.length; i++) {
      if (parsed[ids[i]] === bestStanding) tiedIdx.push(i);
    }
    const ident = doorPersonIdentity(Game);
    const rank = ident.temperament ? DOORPERSON_RANK[ident.temperament] : null;
    let pickIdx = tiedIdx[0], pickRank = null;
    if (rank) {
      for (const i of tiedIdx) {
        const r = rank.indexOf(ids[i]);
        if (r >= 0 && (pickRank == null || r < pickRank)) { pickRank = r; pickIdx = i; }
      }
    }
    if (ctx) {
      if (kind === 'path') {
        ctx.doorpersonEvaluated = (ctx.doorpersonEvaluated || 0) + 1;
        ctx.doorpersonTiedPool = tiedIdx.length;
        ctx.doorpersonTiedSet = tiedIdx.map(i => ids[i]).join(',');
        ctx.doorpersonTemperament = ident.temperament || ident.rawTemperament || 'missing';
        ctx.doorpersonSharing = ident.sharing || 'missing';
        ctx.doorpersonCuriosity = ident.curiosity || 'missing';
        ctx.doorpersonOccupation = ident.occupation || 'missing';
        ctx.doorpersonName = ident.name || 'missing';
        ctx.doorpersonChosen = ids[pickIdx];
        ctx.doorpersonRank = pickRank == null ? -1 : pickRank;
        ctx.doorpersonChanged = pickIdx !== tiedIdx[0] ? 1 : 0;
        if (!rank) ctx.doorpersonFallback = (ctx.doorpersonFallback || 0) + 1;
      } else {
        ctx.doorpersonDowngradeEvaluated = (ctx.doorpersonDowngradeEvaluated || 0) + 1;
        ctx.doorpersonDowngradeTiedPool = tiedIdx.length;
        ctx.doorpersonDowngradeChosen = ids[pickIdx];
        ctx.doorpersonDowngradeTemperament = ident.temperament || ident.rawTemperament || 'missing';
        if (!rank) ctx.doorpersonFallback = (ctx.doorpersonFallback || 0) + 1;
      }
    }
    best = opts[pickIdx];
  } else if (doorTieOn()) {
    // Tied-max pool in presented order; best is its first member.
    const tiedIdx = [];
    for (let i = 0; i < opts.length; i++) {
      if (parsed[ids[i]] === bestStanding) tiedIdx.push(i);
    }
    const signals = doorTieSignals(prompt);
    const tiedSignals = {};
    let pickIdx = tiedIdx[0], pickSignal = -1;
    for (const i of tiedIdx) {
      const sig = signals[ids[i]] != null ? signals[ids[i]] : 0;
      tiedSignals[ids[i]] = sig;
      if (sig > pickSignal) { pickSignal = sig; pickIdx = i; }
    }
    if (ctx) {
      if (kind === 'path') {
        ctx.doortieEvaluated = (ctx.doortieEvaluated || 0) + 1;
        ctx.doortieTiedPool = tiedIdx.length;
        ctx.doortieTiedSet = tiedIdx.map(i => ids[i]).join(',');
        ctx.doortieSignals = JSON.stringify(tiedSignals);
        ctx.doortieChosen = ids[pickIdx];
        ctx.doortieSignal = pickSignal;
        ctx.doortieChanged = pickIdx !== tiedIdx[0] ? 1 : 0;
      } else {
        ctx.doortieDowngradeEvaluated = (ctx.doortieDowngradeEvaluated || 0) + 1;
        ctx.doortieDowngradeTiedPool = tiedIdx.length;
        ctx.doortieDowngradeChosen = ids[pickIdx];
      }
    }
    best = opts[pickIdx];
  }
  if (ctx) {
    if (kind === 'path') {
      ctx.doorchoicePicks = (ctx.doorchoicePicks || 0) + 1;
      ctx.doorchoicePath = String(best.id).slice(5);
      ctx.doorchoiceStanding = bestStanding;
    } else {
      ctx.doorchoiceDowngradePicks = (ctx.doorchoiceDowngradePicks || 0) + 1;
      ctx.doorchoiceDowngradePath = String(best.id).slice(10);
      ctx.doorchoiceDowngradeStanding = bestStanding;
    }
  }
  return best;
}

function sitVerbPickOption(tc, Game, ctx) {
  try {
    const opts = (tc && Array.isArray(tc.options)) ? tc.options : [];
    if (!opts.length) return null;
    if (opts.some(o => o && typeof o.id === 'string' && o.id.indexOf('conscript:') === 0)) {
      return opts.find(o => o && o.id === 'conscript:no') || null;
    }
    const seatOpts = opts.filter(o => o && typeof o.id === 'string' && o.id.indexOf('seat:') === 0);
    if (seatOpts.length) return seatOpts.find(o => o.id === 'seat:' + Game.villagerId) || seatOpts[0];
    if (doorChoiceOn()) {
      const doorOpts = opts.filter(o => o && typeof o.id === 'string' &&
        (o.id.indexOf('path:') === 0 || o.id.indexOf('downgrade:') === 0));
      if (doorOpts.length) {
        const pick = doorChoicePick(tc, doorOpts, ctx || null, Game);
        if (pick) return pick;
      }
    }
    const nonTrial = opts.filter(o => !(o && o.id === 'beat:trial'));
    if (nonTrial.length < opts.length) return nonTrial[0] || null;
    return opts[0];
  } catch (e) { return null; }
}

function sitVerbDrain(Game, ctx) {
  let n = 0, lastSig = null, stall = 0;
  for (;;) {
    if (Game.over || n >= 30) break;
    if (Game.tbfight && !Game.tbfight.over) break;
    const tc = ((Game.state || {}).scholar || {}).tableChoices;
    if (!tc || !tc.options || !tc.options.length || !Game.chooseTableOption) break;
    const sig = tc.frame + '|' + tc.options.map(o => o.id).join(',');
    if (sig === lastSig && ++stall >= 2) break;
    lastSig = sig;
    const opt = sitVerbPickOption(tc, Game, ctx);
    if (!opt) { ctx.sitverbDrainBlocked = (ctx.sitverbDrainBlocked || 0) + 1; break; }
    Game.chooseTableOption(opt.id);
    n++;
    ctx.sitverbAnswers = (ctx.sitverbAnswers || 0) + 1;
    if (String(opt.id).indexOf('path:') === 0) ctx.sitverbPath = opt.id.slice(5);
  }
  return n;
}

function sitVerbDeliverFirst(Game, ctx) {
  // Only when the deed gate is already ok: delivery then prices
  // the full seat this same dawn. Deliverable = ready AND, for
  // the tribute, payable >= 2 (readiness counts the scholar,
  // delivery pays 2 non-scholar veterans — scholarcount split).
  try {
    if (typeof Game.deedGateReady !== 'function' || typeof Game.ladderDeliverCapstone !== 'function') return null;
    const g = Game.deedGateReady();
    if (!g || !g.ok) return null;
    if (typeof Game.ladderCapstoneDelivered === 'function' && Game.ladderCapstoneDelivered()) return null;
    for (const kind of SITVERB_CAPSTONES) {
      let read = null;
      try { read = Game.ladderCapstoneReady ? Game.ladderCapstoneReady(kind) : null; } catch (e) { read = null; }
      if (!read || !read.ready) continue;
      if (kind === 'military_tribute' && (read.payable | 0) < 2) continue;
      const r = Game.ladderDeliverCapstone(kind);
      ctx.sitverbDeliverAttempts = (ctx.sitverbDeliverAttempts || 0) + 1;
      if (r && r.ok) { ctx.sitverbDelivered = kind; return kind; }
      ctx.sitverbDeliverFailed = (ctx.sitverbDeliverFailed || 0) + 1;
      return null; // one attempt per dawn, honest refusal stands
    }
  } catch (e) { ctx.sitverbErr = String(e && e.message).slice(0, 80); }
  return null;
}

// ---------- WAIT-FOR-FULL (sim-waitfull-a 2026-12-05) ----------
// WAITFULL=1 armed, default OFF (off = zero extra reads, exact
// sit-first behavior). Sit-first forecloses the deed gate
// (sitverb: 14/15 lesser, deedOkDays 0 on 14 seeds). Armed, a
// lesser-ready dawn waits while the full seat is plausibly
// closable: distance D <= 3 over player-visible reads
// (deedGateReady breakdown, preview ladder, capstone ready
// reads; roster/pantry/scholar hp = own village). Bound 42
// waited dawns (overtime cap tier 6), hard stop day 140,
// deterioration guard sits lesser at once. Deliver-first
// above still runs first every dawn, so a closed deed gate
// delivers + sits full the dawn it closes. Waiting is
// canon-priced (overtime tiers, docs/TABLE.md). No other
// competent behavior changes. Prereg:
// evidence/2026-12-05/sim-waitfull-a-prereg.md.
function waitFullOn() { return process.env.WAITFULL === '1'; }
const WAITFULL_MAX_DAWNS = 42;
const WAITFULL_HARD_STOP_DAY = 140;
const WAITFULL_MAX_DISTANCE = 3;

function waitFullDistance(Game, pv) {
  // null when the deed breakdown cannot be read (sit, honest).
  try {
    if (typeof Game.deedGateReady !== 'function') return null;
    const g = Game.deedGateReady();
    if (!g) return null;
    const bars = [5, 5, 4, 3, 2];
    let d = 0;
    for (let w = 1; w <= 5; w++) d += Math.max(0, bars[w - 1] - (g['w' + w] | 0));
    d += Math.max(0, 3 - (g.contestsN | 0));
    d += Math.max(0, 3 - (g.crisesN | 0));
    if (!g.scale) d += 1;
    if (!g.stageOk) d += 1;
    if (!g.foodDeeds) d += 1;
    const lad = (pv && pv.ladder) || null;
    if (lad && (lad.peakStage | 0) < 3) d += (lad.counted | 0) >= 32 ? 1 : 2;
    let cap = 1;
    try {
      if (typeof Game.ladderCapstoneDelivered === 'function' && Game.ladderCapstoneDelivered()) cap = 0;
      else if (lad && lad.capstone) cap = 0;
      else {
        for (const kind of SITVERB_CAPSTONES) {
          let read = null;
          try { read = Game.ladderCapstoneReady ? Game.ladderCapstoneReady(kind) : null; } catch (e) { read = null; }
          if (read && read.ready && !(kind === 'military_tribute' && (read.payable | 0) < 2)) { cap = 0; break; }
        }
      }
    } catch (e) { cap = 1; }
    return d + cap;
  } catch (e) { return null; }
}

function waitFullLiving(Game) {
  try {
    const roster = ((Game.state || {}).village || {}).roster || [];
    let n = 0;
    for (const id of roster) {
      if (id === Game.villagerId) { n++; continue; }
      try { const p = Game.getPerson ? Game.getPerson(id) : null; if (p && !p.dead) n++; }
      catch (e) { n++; }
    }
    return n;
  } catch (e) { return null; }
}

// Returns 'waiting' to defer sitting this dawn, or null to sit
// (recording why the wait ended). Caller: lesser-ready, no
// capstone just delivered.
function waitFullDecision(Game, ctx, pv) {
  if (!waitFullOn()) return null; // zero reads when off
  try {
    const day = ((Game.state || {}).scholar || {}).day | 0;
    if (ctx.waitfullStartDay == null) {
      ctx.waitfullStartDay = day;
      const liv0 = waitFullLiving(Game);
      if (liv0 != null) ctx.waitfullStartLiving = liv0;
    }
    const dist = waitFullDistance(Game, pv);
    if (dist != null) {
      ctx.waitfullLastDistance = dist;
      if (ctx.waitfullStartDistance == null) ctx.waitfullStartDistance = dist;
    }
    const end = why => { if (!ctx.waitfullEndReason) ctx.waitfullEndReason = why; return null; };
    if (day >= WAITFULL_HARD_STOP_DAY) return end('hard-stop');
    if ((ctx.waitfullWaitDawns | 0) >= WAITFULL_MAX_DAWNS) return end('bound');
    if (dist == null || dist > WAITFULL_MAX_DISTANCE) return end('hopeless');
    const living = waitFullLiving(Game);
    if (living != null && living <= 4) return end('deterioration-living-floor');
    if (living != null && ctx.waitfullStartLiving != null &&
        living <= ctx.waitfullStartLiving - 3) return end('deterioration-living-drop');
    if (pantryKcalTotal(Game) <= 0) return end('deterioration-pantry');
    const sch = (Game.state || {}).scholar || {};
    if (sch.hp != null && sch.maxHp && sch.hp <= sch.maxHp * 0.25)
      return end('deterioration-scholar-hp');
    ctx.waitfullWaitDawns = (ctx.waitfullWaitDawns | 0) + 1;
    return 'waiting';
  } catch (e) { ctx.waitfullErr = String(e && e.message).slice(0, 80); return null; }
}

// ---------- CAPSTONE-FIRST (sim-capfirst-a 2026-12-05) ----------
// CAPFIRST=1 armed, default OFF (off = zero extra Game reads,
// zero ctx writes, byte-identical WAITFULL behavior). Passive
// waiting (WAITFULL) banks wave deeds while bleeding the
// veteran roster the tribute needs: deed closed yet tribute
// payable 0/1 (scholar-count split). The payable window opens
// DURING the wait and closes again unused, because
// sitVerbDeliverFirst only delivers once the deed gate is ok.
// ladderDeliverCapstone does not require deed-ok: delivery
// records permanently and opens the mercy window
// (tableActive from delivery — ambient villager pressure
// suspended) while scholar tile travel still rolls encounters,
// so distinct wave-5 contact stays reachable. Armed, on a
// dawn waitFullDecision returns 'waiting' (closable, bound and
// deterioration guards passed — never deliver on a dawn about
// to sit lesser), deliver the first payable capstone
// (tribute payable>=2; charter/embassy ready) and keep
// waiting. The deterioration living-drop baseline is
// decremented by the price paid so the guard measures deaths,
// not the payment. Prereg:
// evidence/2026-12-05/sim-capfirst-a-prereg.md.
function capFirstOn() { return process.env.CAPFIRST === '1'; }
const CAPFIRST_PRICE = { military_tribute: 2, trade_charter: 0, feast_embassy: 0 };

function capFirstDeliver(Game, ctx) {
  // Caller: lesser-ready, deliver-first delivered nothing,
  // waitFullDecision said 'waiting' this dawn.
  try {
    if (typeof Game.ladderDeliverCapstone !== 'function') return null;
    if (typeof Game.ladderCapstoneDelivered === 'function' && Game.ladderCapstoneDelivered()) return null;
    for (const kind of SITVERB_CAPSTONES) {
      let read = null;
      try { read = Game.ladderCapstoneReady ? Game.ladderCapstoneReady(kind) : null; } catch (e) { read = null; }
      if (!read || !read.ready) continue;
      if (kind === 'military_tribute' && (read.payable | 0) < 2) continue;
      const r = Game.ladderDeliverCapstone(kind);
      ctx.capfirstAttempts = (ctx.capfirstAttempts || 0) + 1;
      if (r && r.ok) {
        ctx.capfirstDelivered = kind;
        try { ctx.capfirstDay = ((Game.state || {}).scholar || {}).day || null; } catch (e) {}
        const price = CAPFIRST_PRICE[kind] | 0;
        if (price && ctx.waitfullStartLiving != null)
          ctx.waitfullStartLiving -= price;
        return kind;
      }
      ctx.capfirstFailed = (ctx.capfirstFailed || 0) + 1;
      return null; // one attempt per dawn, honest refusal stands
    }
  } catch (e) { ctx.capfirstErr = String(e && e.message).slice(0, 80); }
  return null;
}

// ---------- CAPSTONE DELIVERY ACTOR (sim-capdeliver-a 2026-12-11) ----------
// CAPDELIVER=1 armed, default OFF (off = env check only, zero Game
// reads, zero ctx writes, exact old sit-first behavior). Census
// (sim-capstone-a): 7/15 lesser sitters held a deliverable capstone
// 4-41 days in the offer->sit window with zero delivery attempts,
// because sitVerbDeliverFirst delivers only on a deed-ok dawn and
// deed-ok never occurred in a lesser window; CAPVOICE voices the
// deed in-world but delivery stayed human-button-only. Armed, on
// any dawn of the lesser-offer floor-wait (tableSeat lesser, the
// CAPVOICE window) holding a deliverable capstone, deliver it then
// — not gated on deed-ok. ladderDeliverCapstone voices truthfully
// itself (who leaves / what road / honest seat clause + mercy
// line), records permanently, opens the mercy window. The open
// question is the drain: tribute pays 2 living wave-4 veterans
// away early. Price/who-pays untouched (scholar-split steve-call).
// Prereg: evidence/2026-12-11/sim-capdeliver-a-prereg.md.
function capDeliverOn() { return process.env.CAPDELIVER === '1'; }

function capDeliverVerb(Game, ctx) {
  if (!capDeliverOn()) return null; // zero reads when off
  ctx = ctx || {};
  try {
    if (Game.over) return null;
    if (typeof Game.tableSeat !== 'function' || typeof Game.ladderDeliverCapstone !== 'function') return null;
    const pg = Game.progState ? Game.progState() : null;
    if (pg && pg.tableDone) return null;
    const seat = Game.tableSeat();
    if (!seat || seat.seat !== 'lesser') return null;
    if (typeof Game.ladderCapstoneDelivered === 'function' && Game.ladderCapstoneDelivered()) return null;
    for (const kind of SITVERB_CAPSTONES) {
      let read = null;
      try { read = Game.ladderCapstoneReady ? Game.ladderCapstoneReady(kind) : null; } catch (e) { read = null; }
      if (!read || !read.ready) continue;
      if (kind === 'military_tribute' && (read.payable | 0) < 2) continue;
      const r = Game.ladderDeliverCapstone(kind);
      ctx.capdeliverAttempts = (ctx.capdeliverAttempts || 0) + 1;
      if (r && r.ok) {
        ctx.capdeliverDelivered = kind;
        try { ctx.capdeliverDay = ((Game.state || {}).scholar || {}).day || null; } catch (e) {}
        return kind;
      }
      ctx.capdeliverFailed = (ctx.capdeliverFailed || 0) + 1;
      return null; // one attempt per dawn, honest refusal stands
    }
  } catch (e) { ctx.capdeliverErr = String(e && e.message).slice(0, 80); }
  return null;
}

// ---------- SOLE-SHORTFALL DELIVERY (sim-soleshort-a 2026-12-11) ----------
// SOLESHORT=1 armed, default OFF (off = env check only, zero Game
// reads, zero ctx writes, exact old behavior). CAPDELIVER
// (deliver-as-soon-as-deliverable in floor-wait) was NO-GO
// killed-at-pilot: full 0 vs 2, wave-5 faced 2 vs 8 — mercy window
// + veteran drain starved unbanked wave deeds. This actor delivers
// only when the capstone is the sole remaining shortfall, or sole
// plus scale: seat lesser, preview not ready (floor-wait, in
// practice day < 90 — control never delivers there; a preview-ready
// lesser dawn sits lesser same dawn, so delivering then is waste),
// ladder peak >= 3, and deed terms waves/contests/crises/stageOk/
// foodDeeds all met (scale free, recorded). Wave deed incl. w5>=2
// is banked before delivery, so the costs cannot un-bank it; mercy
// then guards roster/scale to the floor and paperwork is done at
// the sit dawn. Price/who-pays untouched (scholar-split steve-call).
// Prereg: evidence/2026-12-11/sim-soleshort-a-prereg.md.
function soleShortOn() { return process.env.SOLESHORT === '1'; }

// Window read: null outside the sole-shortfall window, else
// { scale: bool } (scale true = strict sole, false = capstone+scale).
function soleShortWindow(Game) {
  try {
    if (Game.over) return null;
    if (typeof Game.tableSeat !== 'function' ||
        typeof Game.deedGateReady !== 'function') return null;
    const pg = Game.progState ? Game.progState() : null;
    if (pg && pg.tableDone) return null;
    const seat = Game.tableSeat();
    if (!seat || seat.seat !== 'lesser') return null;
    const peak = seat.detail ? (seat.detail.ladderPeakStage | 0) : 0;
    if (peak < 3) return null;
    let pv = null;
    try { pv = Game.tablePreview ? Game.tablePreview() : null; } catch (e) { pv = null; }
    if (pv && pv.ready) return null; // sit dawn: control's territory
    const g = Game.deedGateReady();
    if (!g || !g.waves || !g.contests || !g.crises || !g.stageOk || !g.foodDeeds)
      return null;
    if (typeof Game.ladderCapstoneDelivered === 'function' &&
        Game.ladderCapstoneDelivered()) return null;
    return { scale: !!g.scale, peak };
  } catch (e) { return null; }
}

function soleShortVerb(Game, ctx) {
  if (!soleShortOn()) return null; // zero reads when off
  ctx = ctx || {};
  try {
    if (typeof Game.ladderDeliverCapstone !== 'function') return null;
    const win = soleShortWindow(Game);
    if (!win) return null;
    for (const kind of SITVERB_CAPSTONES) {
      let read = null;
      try { read = Game.ladderCapstoneReady ? Game.ladderCapstoneReady(kind) : null; } catch (e) { read = null; }
      if (!read || !read.ready) continue;
      if (kind === 'military_tribute' && (read.payable | 0) < 2) continue;
      const r = Game.ladderDeliverCapstone(kind);
      ctx.soleshortAttempts = (ctx.soleshortAttempts || 0) + 1;
      if (r && r.ok) {
        ctx.soleshortDelivered = kind;
        ctx.soleshortScaleAtDelivery = win.scale ? 1 : 0;
        try { ctx.soleshortDay = ((Game.state || {}).scholar || {}).day || null; } catch (e) {}
        return kind;
      }
      ctx.soleshortFailed = (ctx.soleshortFailed || 0) + 1;
      return null; // one attempt per dawn, honest refusal stands
    }
  } catch (e) { ctx.soleshortErr = String(e && e.message).slice(0, 80); }
  return null;
}

function takeSeatVerb(Game, ctx) {
  if (!sitVerbOn()) return null;
  ctx = ctx || {};
  try {
    sitVerbDrain(Game, ctx); // a modal left from a prior dawn first
    if (Game.over) return null;
    const pg = Game.progState ? Game.progState() : {};
    if (pg.tableDone) return null;
    if (typeof Game.tablePreview !== 'function' || typeof Game.tableTakeSeat !== 'function') return null;
    let pv = Game.tablePreview();
    if (!pv || !pv.ready) return null;
    if (pv.seat === 'lesser') {
      const delivered = sitVerbDeliverFirst(Game, ctx);
      if (delivered) { pv = Game.tablePreview() || pv; if (!pv.ready) return null; }
      else if (waitFullDecision(Game, ctx, pv) === 'waiting') {
        if (capFirstOn()) capFirstDeliver(Game, ctx);
        return 'waiting';
      }
    }
    // TABLE JUDGMENT (integration 2026-11-16, canonical): the bot sits on
    // a strong price, like a player reading the door
    // (table-judgment.js) — the same gate sitAtTable and capable's
    // tableRoad apply. A capstone delivered above still counts.
    if (!tablePriceReady(Game)) {
      ctx.sitverbPriceWaits = (ctx.sitverbPriceWaits || 0) + 1;
      return 'waiting';
    }
    if ((ctx.waitfullWaitDawns | 0) > 0 && !ctx.waitfullEndReason)
      ctx.waitfullEndReason = pv.seat === 'full' ? 'converted-full' : 'sat-after-wait';
    const r = Game.tableTakeSeat();
    ctx.sitverbSeatAttempts = (ctx.sitverbSeatAttempts || 0) + 1;
    if (r && r.ok) {
      ctx.sitverbSat = (ctx.sitverbSat || 0) + 1;
      ctx.sitverbSeatKind = pv.seat || null;
      try { ctx.sitverbSeatDay = ((Game.state || {}).scholar || {}).day || null; } catch (e) {}
      sitVerbDrain(Game, ctx);
      return pv.seat || 'sat';
    }
    ctx.sitverbSeatFailed = (ctx.sitverbSeatFailed || 0) + 1;
    return null;
  } catch (e) { ctx.sitverbErr = String(e && e.message).slice(0, 80); return null; }
}

// Structural menu ids: never picked mid-conversation. 'goon' ("go on") is
// structural here too — the 5-turn cap owns continuation, not the menu.
const TALK_STRUCTURAL = { leave: 1, goon: 1, subject: 1, 'dlg:subject': 1, 'menu:more':1, deflect_q: 1, honest_pass: 1 };

// ---------- TURNPICK (sim-turnpick-b 2026-12-11) ----------
// DEFAULT-ON (TURNPICK!=='0', flipped sim-acceptration-b pooled GO
// 2026-12-12; =0 exact old): pilot NO-GO killed-at-pilot — filler share
// 35.3% vs 39.9% control, extension bar (<=30% and -8pp) missed;
// recap/silence are mostly the only unseen choices left late in a
// 5-turn sitting, so ranking alone can't fix share (evidence
// sim-turnpick-b.md). Default = exact old picker + exact old paging.
// talkflip-b residual: recap+silence+menu:more = 41.1% of convoTurns —
// the old picker fell through to live[0] (whatever the menu listed
// first) and conversation-pages paged every menu before choosing. A
// person answers the question in front of them, engages the thread,
// and only recaps or sits silent when nothing substantive is offered.
// Ranking below; deterministic hash rotation among near-top substantive
// candidates (salt in seen.__salt) so the same menu on different days
// doesn't produce the same scholar. NO RNG draws. link:accept and
// ans:* are never rotated away — raise answering is the conversion
// channel talkflip proved, variety must not starve it.
function turnpickOn() { return process.env.TURNPICK !== '0'; }
function talkChoiceScore(id) {
  const s = String(id || '');
  if (s === 'link:accept') return 100; // answer the raise — conversion
  if (s.indexOf('ans:') === 0) return 90; // answer their question
  if (s === 'dlg:comfort' || s === 'dlg:help' || s === 'dlg:heed' || s === 'dlg:stay') return 82;
  if (s === 'teach') return 78; // knowledge is the food economy
  if (s.indexOf('gq') === 0) return 72; // the canon questions
  if (s === 'ask' || s.indexOf('ask:') === 0) return 68;
  if (s.indexOf('agency:ask') === 0) return 64;
  if (s === 'dlg:more' || s === 'dlg:react' || s === 'dlg:theorize' ||
      s === 'dlg:doubt' || s === 'dlg:invite') return 60; // engage the thread
  if (s === 'recap') return 6; // "what were we talking about?" — last resort
  if (s === 'silence' || s.indexOf('nv:') === 0) return 4; // sit silent — last resort
  if (s === 'betrayal:accept' || s === 'dlg:commit' || s === 'secret:promise' ||
      s === 'trade_yes' || s === 'hawker_yes') return 34; // consequential accepts: deliberate, not fallthrough
  // TRADEPRICE initiation (sim-tradeprice-b, prereg S2): deliberate
  // 62 — above engage 60, below agency:ask 64 / ask 68 / teach 78.
  // Gate off = unknown 50 exactly as before.
  if ((s === 'trade' || s === 'hawker') && tradepriceOn()) return 62;
  if (s.indexOf('party_role') === 0 || s === 'party_name') return 30; // role talk is real, not every sitting
  if (s.indexOf('dlg:') === 0) return 52;
  return 50; // unknown substantive id — the engine offered it for a reason
}
function talkHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
// ---------- ACCEPTFLOOR (sim-acceptfloor-b 2026-12-12) ----------
// DEFAULT-ON (ACCEPTFLOOR!=='0', flipped sim-acceptration-b pooled
// GO 2026-12-12; =0 exact combo picker).
// combofill-b pooled: filler 9.9% vs 42.3%, entropy +0.388, but
// consequential accepts dlg:commit/betrayal:accept/secret:promise
// 574 -> 0 while betrayal:decline 0 -> 199 — ranking scores
// accepts 34, decline/deflect ~50-52, rotation floor 40 excludes
// accepts, sitting ends before reaching them. A person sometimes
// commits/promises/goes along, sometimes declines — never always,
// never never. So: when the TURNPICK base pick scores <=60
// (decline/deflect/engage tier; never displaces link:accept 100,
// ans:* 90, comfort/help 82, teach 78, ask 68) and an eligible
// accept is live on the same menu, a deterministic per-sitting
// hash (salt who@day#sitting + accept id, NO RNG) promotes it:
// commit/promise 1/3 of sittings, betrayal:accept 1/4 (plot
// invitation, ambush-adjacent — the dangerous accept, braver
// fraction refused). trade_yes/hawker_yes excluded: price-bearing
// economic accepts, picker sees no price/pantry/need — blind
// sometimes-buy is not deliberate. =0 = exact combo picker.
function acceptfloorOn() { return process.env.ACCEPTFLOOR !== '0'; }
function isConsequentialAccept(id) {
  const s = String(id || '');
  return s === 'dlg:commit' || s === 'betrayal:accept' || s === 'secret:promise';
}
// ---------- ACCEPTRATION (sim-acceptration-b 2026-12-12) ----------
// DEFAULT-ON (ACCEPTRATION!=='0', flipped on pooled GO 2026-12-12,
// evidence sim-acceptration-b.md; =0 exact ACCEPTFLOOR). acceptfloor pilot: accepts 118 restored but raise
// accepted 21 vs 27 (-6, bar >=-3) killed it — commits mint
// obligations, betrayal invitations eat raiser sittings/calendar.
// Ration, both halves frozen: (a) no accept promotion in a sitting
// where a link raise is pending for that villager
// (holdConversation stamps seen.__pendingRaise each turn from
// Game.pendingLinkRaise; absent/throwing = flag false = promotion
// proceeds, fail-open to exact ACCEPTFLOOR); (b) commit fraction
// 1/3 -> 1/6 (obligation-minting kind, 72 of 118 accepts; hash%6
// subset of hash%3), betrayal 1/4 and promise 1/3 unchanged.
// =0 = exact ACCEPTFLOOR behavior. No RNG.
function acceptrationOn() { return process.env.ACCEPTRATION !== '0'; }
function acceptfloorPromote(live, basePick, seen) {
  if (!basePick || talkChoiceScore(basePick.id) > 60) return basePick;
  const ration = acceptrationOn();
  if (ration && seen && seen.__pendingRaise) return basePick;
  const salt = (seen && seen.__salt) || '';
  for (const c of live) {
    if (!isConsequentialAccept(c.id)) continue;
    let mod = String(c.id) === 'betrayal:accept' ? 4 : 3;
    if (ration && String(c.id) === 'dlg:commit') mod = 6;
    if (talkHash(salt + '|' + c.id) % mod === 0) return c;
  }
  return basePick;
}
// ---------- TRADEPRICE (sim-tradeprice-b 2026-12-12) ----------
// OPT-IN (TRADEPRICE=1; unset/=0/other = exact old picker:
// trade_yes/hawker_yes 34 vs trade_no/hawker_no unknown 50, so
// the focused [yes, no, leave] menus always decline, and
// initiation trade/hawker scores unknown 50). Prereg
// evidence/2026-12-12/sim-tradeprice-b-prereg.md. ACCEPTFLOOR
// excluded price-bearing accepts because the picker saw no
// price/pantry/need; this gate stamps perceivable offer facts
// (holdConversation refreshes seen.__tradePrice every turn, the
// __pendingRaise pattern) and decides deliberately: a person
// buys when they can afford it and need it, declines when
// hungry/poor. Frozen rules (prereg S2): trust price accept if
// plant level <3; food price (300 scholar kcal) accept iff
// level <3, scholar kcal >=1100, gross pantryDays >=1.0;
// knowledge price accept iff level <3 and teachable surplus
// >=1; hawker accept iff not already carrying it, finished
// pack food >= price, price <= 1/3 of finished pack food, and
// need/value (food ware value >=1.15x price, or tool with
// pantryDays >=0.75 and scholar kcal >=800). Initiation scores
// 62 under the gate (talkChoiceScore). Knowledge-gating: the
// stamp reads only what the scholar could perceive — quoted
// price/ware, own pantry/body/pack/codex, own tradeSavvy —
// and never the ware's hidden-truth fields; a steep price is
// declined because it is steep for its perceivable value.
// Absent/throwing reads fail open to exact old behavior. No
// RNG draws. Inert without TURNPICK (acceptfloor precedent).
function tradepriceOn() { return process.env.TRADEPRICE === '1'; }
function tradepriceContext(Game, vid) {
  try {
    const c = Game.convoGet ? Game.convoGet(vid) : null;
    if (!c) return null;
    const st = Game.state || {};
    const vil = st.village || {};
    const sch = st.scholar || {};
    const pantryKcal = pantryKcalTotal(Game);
    let living = 0;
    for (const id of (vil.roster || [])) {
      try { const p = Game.getPerson ? Game.getPerson(id) : null;
        if (!p || !p.dead) living++; } catch (e) { living++; }
    }
    if (!living) living = Math.max(1, (vil.roster || []).length);
    let finishedKcal = 0;
    for (const it of (sch.inventory || [])) {
      try {
        if (!it || (it.kcalEach || 0) <= 0 || (it.units || 0) <= 0) continue;
        if (Game.isFinishedFood && !Game.isFinishedFood(it)) continue;
        finishedKcal += (it.kcalEach || 0) * (it.units || 1);
      } catch (e) {}
    }
    let cap = 0;
    try { cap = Game.kcalCap ? Game.kcalCap() : 0; } catch (e) { cap = 0; }
    const base = {
      kind: null, priceKind: null, priceKcal: 0, pid: null,
      plantLevel: 0, teachableSurplus: 0,
      pantryKcal, pantryDays: pantryKcal / (2000 * living), living,
      scholarKcal: sch.kcal || 0, scholarCap: cap || null,
      finishedKcal, wareName: null, wareKind: null,
      warePriceKcal: 0, wareValueKcal: 0, alreadyCarries: false,
      savvy: 0,
    };
    try { base.savvy = Game.tradeSavvy ? Game.tradeSavvy() : 0; } catch (e) {}
    if (c.pendingTrade) {
      const pt = c.pendingTrade;
      base.kind = 'trade';
      base.pid = pt.pid || null;
      base.priceKind = pt.price || null;
      base.priceKcal = pt.price === 'food' ? 300 : 0;
      const entry = ((st.codex || {}).plants || {})[pt.pid];
      base.plantLevel = entry ? (entry.level || 0) : 0;
      try {
        const cxp = (st.codex || {}).plants || {};
        const theyKnow = Game.plantsKnownBy ? Game.plantsKnownBy(vid) : [];
        base.teachableSurplus = Object.keys(cxp).filter(k =>
          k !== pt.pid && !(cxp[k] || {}).wrongAs &&
          Game.plantKnown && Game.plantKnown(k) &&
          theyKnow.indexOf(k) === -1).length;
      } catch (e) { base.teachableSurplus = 0; }
      return base;
    }
    if (c.pendingHawk) {
      const ware = ((vil.hawkerStock || {})[vid]) || null;
      if (!ware || ware.sold) return base;
      base.kind = 'hawker';
      base.wareName = ware.name || null;
      base.wareKind = ware.kind || null;
      let price = ware.price || 0;
      try { if (Game.goodsTradePrice) price = Game.goodsTradePrice(ware.price); } catch (e) {}
      base.warePriceKcal = price;
      base.priceKcal = price;
      base.wareValueKcal = ware.kind === 'food'
        ? (ware.units || 1) * (ware.kcalEach || 0) : 0;
      base.alreadyCarries = (sch.inventory || []).some(it =>
        it && (it.itemId || it.id) === ware.itemId);
      return base;
    }
    return base;
  } catch (e) { return null; }
}
function tradepriceAccepts(tp) {
  if (!tp || !tp.kind) return false;
  if (tp.kind === 'trade') {
    if (tp.plantLevel >= 3) return false;
    if (tp.priceKind === 'trust') return true;
    if (tp.priceKind === 'food')
      return tp.scholarKcal >= 1100 && tp.pantryDays >= 1.0;
    if (tp.priceKind === 'knowledge')
      return tp.teachableSurplus >= 1;
    return false;
  }
  if (tp.kind === 'hawker') {
    if (tp.alreadyCarries) return false;
    if (!(tp.warePriceKcal > 0)) return false;
    if (tp.finishedKcal < tp.warePriceKcal) return false;
    if (tp.warePriceKcal > tp.finishedKcal / 3) return false;
    if (tp.wareKind === 'food')
      return tp.wareValueKcal >= tp.warePriceKcal * 1.15;
    return tp.pantryDays >= 0.75 && tp.scholarKcal >= 800;
  }
  return false;
}
function tradepricePick(live, seen) {
  try {
    const yes = live.find(c => c.id === 'trade_yes' || c.id === 'hawker_yes');
    if (!yes) return null;
    const noId = yes.id === 'trade_yes' ? 'trade_no' : 'hawker_no';
    const no = live.find(c => c.id === noId);
    if (!no) return null;
    // A price/live request owns its menu, but never displace a
    // raise answer, question answer, comfort, teach, ask, or
    // agency ask if one is somehow live beside the pair.
    for (const c of live) {
      if (c !== yes && c !== no && talkChoiceScore(c.id) > 60) return null;
    }
    const tp = seen && seen.__tradePrice;
    const wantKind = yes.id === 'trade_yes' ? 'trade' : 'hawker';
    if (!tp || tp.kind !== wantKind) return null; // fail open: old picker
    return tradepriceAccepts(tp) ? yes : no;
  } catch (e) { return null; }
}
// ---------- ROLEPICK (sim-rolepick-b 2026-12-11) ----------
// OPT-IN (ROLEPICK=1) at build; prereg evidence
// sim-rolepick-b-prereg.md: pooled GO flips default-ON
// (!== '0'), NO-GO stays opt-in. Field corpora: party_rolepick is
// 100% scout (endfiller 282/282 + 332/332, turnpick treatment 447)
// — the default picker falls through to live[0], and the role
// sub-menu splices scout first among rolepicks, so every person
// the scholar staffs becomes the scout, hundreds of times. A
// person staffing a party varies the promise. So: when the base
// picker would take a party_rolepick:* choice anyway and >=2
// rolepicks are live, rotate deterministically among the offered
// roles (hash of who+day+sitting salt + rolepicks already taken
// this sitting + offered ids; NO RNG draws). Pure rotation,
// stated plainly: the picker gets only (choices, seen), no
// Game/party context, so no person-fit rule is available here;
// the one staffing rule that is available is inherent — seen
// excludes roles already picked this sitting, so rotation never
// duplicates a role within a sitting. Non-rolepick picks are
// returned untouched (ans/teach/link:accept priorities never
// displaced). Unset/=0 = exact old picker. party-formal.js menu
// order untouched — policy monotony, not menu design.
function rolepickOn() { return process.env.ROLEPICK === '1'; }
function isRolepickChoice(id) {
  return String(id || '').indexOf('party_rolepick:') === 0;
}
function pickTalkChoiceBase(choices, seen) {
  try {
    // NO REPEATS (blitz simpolicy 2026-10-13): teaching three plants in a
    // row reads as a lecture, not a conversation (pilot transcripts: the
    // triple-teach + the engine's "lost my train of thought" stutter). A
    // choice id fires once per sitting; the next turn picks the next-best.
    const live = (choices || []).filter(c =>
      c && c.id && !TALK_STRUCTURAL[String(c.id)] && !(seen && seen[String(c.id)]));
    if (!live.length) return null;
    if (!turnpickOn()) {
      // TURNPICK=0: exact old picker.
      const ans = live.find(c => String(c.id).indexOf('ans:') === 0);
      if (ans) return ans;
      const teach = live.find(c => String(c.id) === 'teach');
      if (teach) return teach;
      const gq = live.find(c => String(c.id).indexOf('gq') === 0);
      if (gq) return gq;
      const ask = live.find(c => String(c.id) === 'ask');
      if (ask) return ask;
      return live[0];
    }
    // TRADEPRICE: deliberate price-aware yes/no (see above).
    // No stamp = exact old picker below.
    if (tradepriceOn()) {
      const tpPick = tradepricePick(live, seen);
      if (tpPick) return tpPick;
    }
    let best = -1;
    for (const c of live) best = Math.max(best, talkChoiceScore(c.id));
    let basePick;
    // Never rotate away a raise answer or a question answer.
    if (best >= 90) basePick = live.find(c => talkChoiceScore(c.id) === best);
    else {
      // Rotate among near-top substantive candidates (within 12 of best,
      // floor 40 so filler/consequential never rotates in over substance).
      const band = live.filter(c => {
        const sc = talkChoiceScore(c.id);
        return sc >= best - 12 && sc >= 40;
      });
      if (band.length <= 1) basePick = live.find(c => talkChoiceScore(c.id) === best);
      else {
        const salt = (seen && seen.__salt) || '';
        basePick = band[talkHash(salt + '|' + band.map(c => c.id).join(',')) % band.length];
      }
    }
    // ACCEPTFLOOR: deliberate sometimes-accept (see above).
    if (acceptfloorOn()) return acceptfloorPromote(live, basePick, seen);
    return basePick;
  } catch (e) { return null; }
}
// ---------- ROLEFIT (sim-rolefit-b 2026-12-12) ----------
// DEFAULT-ON (ROLEFIT!=='0', flipped sim-stackflip-b pooled
// GO 2026-12-12, band 213101-213116 on the ROLETRIM-default
// substrate, evidence sim-stackflip-b.md; =0 exact old).
// Built OPT-IN (ROLEFIT=1); sim-roletrim-b pooled GO deferred
// the stack, sim-stackflip-b judged it as shipped by default:
// healer 17.7%, medical conversion 115/115, coherence 91.4%,
// deaths 1341=1341 vs point-monoculture control. Successor to ROLEPICK pure rotation (pilot
// NO-GO: variety real but wins 6/8 vs 8/8, lost 2 vs 0, healer
// 4% — roulette, not staffing judgement; picker had no person
// context). ROLEFIT=1 SUPERSEDES ROLEPICK rotation when both set
// (frozen). holdConversation stashes seen.__fit (rolefitContext:
// occupationLabel — knowledge-gated, non-null here because party
// unlock requires System arrival; villagerCompetence tasks — the
// assignment-UI staffing signal; village health/sick — party
// panel visible; npcTemper — observed; partyRoles held map —
// printed on the role menu itself). When the base picker would
// take a party_rolepick:* anyway and >=2 are live, score offered
// roles by person-fit (competence + occupation + health + temper
// + promise continuity/handover cost), near-top band 6pts broken
// by per-person stable hash (vid|role — NOT day/sitting, so the
// same person keeps their fitting role across days). No RNG.
// No __fit (outside held sitting) = base pick as-is. =0 =
// exact old behavior (ROLEPICK rotation if =1, else base pick).
function rolefitOn() { return process.env.ROLEFIT !== '0'; }
// ---------- ROLEVACANCY (sim-rolevacancy-b 2026-12-12) ----------
// DEFAULT-ON (ROLEVACANCY!=='0', flipped with ROLEFIT on
// sim-stackflip-b pooled GO 2026-12-12, evidence
// sim-stackflip-b.md; =0 exact ROLEFIT scores). Built OPT-IN
// layered on ROLEFIT; ROLEPICK gate untouched. ROLEFIT pilot: varied/coherent (5
// distinct, max 40.2%, coherence 73.6%, guardrails held) but
// healer 2.9% vs 8% — medical persons 9.6% of rolepicks, only
// 8/30 got healer; continuity +18 / handover -18 locks the first
// assignment, healer rarely first, no vacancy term. So: when
// healer is UNHELD (held map has no healer) and the person is
// medical (occupation in the +30 healer list — the only channel
// that sees pharmacist/dentist, tend 1.0 — OR tend competence
// >= 1.3, catching practiced tenders / tend-1.4 first responders
// while excluding the tend-1.2 teacher/social-worker tier) and
// not hurt/sick (hp >= 50, not sick — the healer promise carries
// the wounded; vacancy must not conscript someone who needs
// care), healer gets +60, overriding the continuity lock.
// Healer held by another: no override, no steal (-18 stands).
// Held by self: continuity already, no double term. Healer-only
// vacancy: the other four roles already staff (talker 40.2%,
// scout 24.4%, point 19.0%, carrier 13.5% predecessor pilot).
// Inert without ROLEFIT (fit branch + __fit stash require
// rolefitOn; ROLEFIT=0 spelling). =0 = exact ROLEFIT scores.
// No RNG.
function rolevacancyOn() { return process.env.ROLEVACANCY !== '0'; }
function rolefitMedical(fit) {
  const occ = String((fit && fit.occ) || '');
  const c = (fit && fit.comp) || {};
  if ((c.tend || 1) >= 1.3) return true;
  return ['nurse', 'medic', 'doctor', 'midwife', 'veterinarian',
    'paramedic', 'pharmacist', 'dentist', 'physical therapy']
    .some(w => occ.indexOf(w) !== -1);
}
function rolefitContext(Game, vid) {
  try {
    const vil = (Game.state || {}).village || {};
    const comp = {};
    for (const t of ['tend', 'patrol', 'hunt', 'scout', 'forage', 'teach', 'wood', 'stone']) {
      try { comp[t] = Game.villagerCompetence ? Game.villagerCompetence(vid, t) : 1; }
      catch (e) { comp[t] = 1; }
    }
    let occ = '';
    try { occ = String((Game.occupationLabel ? Game.occupationLabel(vid) : '') || '').toLowerCase(); } catch (e) {}
    const held = {};
    const roles = vil.partyRoles || {};
    for (const id of Object.keys(roles)) if (roles[id]) held[roles[id]] = id;
    const hpRaw = (vil.health || {})[vid];
    return {
      vid: String(vid), occ, comp,
      hp: hpRaw == null ? 100 : hpRaw,
      sick: !!((vil.sick || {})[vid]),
      temper: (Game.npcTemper ? Game.npcTemper(vid) : 'steady') || 'steady',
      held,
    };
  } catch (e) { return null; }
}
function rolefitScores(fit) {
  const c = (fit && fit.comp) || {};
  const occ = String((fit && fit.occ) || '');
  const has = words => words.some(w => occ.indexOf(w) !== -1);
  const hp = fit && fit.hp != null ? fit.hp : 100;
  const sick = !!(fit && fit.sick);
  const temper = (fit && fit.temper) || 'steady';
  const sc = {
    healer: ((c.tend || 1) - 1) * 40,
    point: ((c.patrol || 1) - 1) * 40 + ((c.hunt || 1) - 1) * 15,
    carrier: ((c.wood || 1) - 1) * 20 + ((c.stone || 1) - 1) * 15,
    scout: ((c.scout || 1) - 1) * 40 + ((c.forage || 1) - 1) * 15,
    talker: ((c.teach || 1) - 1) * 25,
  };
  if (has(['nurse', 'medic', 'doctor', 'midwife', 'veterinarian', 'paramedic', 'pharmacist', 'dentist', 'physical therapy'])) sc.healer += 30;
  else if (has(['social worker', 'firefighter'])) sc.healer += 10;
  if (has(['infantry', 'soldier', 'police', 'firefighter', 'security guard', 'lifeguard'])) sc.point += 30;
  else if (has(['hunting guide'])) sc.point += 15;
  else if (has(['dockworker', 'rancher'])) sc.point += 10;
  if (has(['dockworker', 'truck driver', 'postal worker', 'farmer', 'rancher', 'mason', 'carpenter', 'roofer', 'bus driver', 'rail conductor'])) sc.carrier += 25;
  else if (has(['firefighter'])) sc.carrier += 10;
  if (has(['hunting guide', 'fishing guide', 'trail crew', 'bush pilot', 'zookeeper', 'arborist', 'wild food forager', 'fisherman', 'sailor'])) sc.scout += 30;
  else if (has(['journalist'])) sc.scout += 15;
  if (has(['interpreter', 'esl teacher', 'social worker', 'lawyer', 'journalist', 'bartender', 'radio dj', 'musician', 'teacher', 'emergency dispatcher', 'barber', 'street artist'])) sc.talker += 30;
  else if (has(['librarian', 'postal worker'])) sc.talker += 10;
  if (hp >= 90) { sc.point += 5; sc.carrier += 5; }
  if (hp <= 20) { sc.point -= 60; sc.carrier -= 40; sc.scout -= 25; }
  else if (hp < 50) { sc.point -= 25; sc.carrier -= 15; sc.scout -= 10; }
  if (sick) { sc.point -= 20; sc.carrier -= 20; }
  const temperAdj = {
    bold: { point: 8, scout: 5 }, cautious: { healer: 5, carrier: 5, point: -5 },
    warm: { talker: 8, healer: 5 }, gentle: { healer: 8, talker: 5 },
    restless: { scout: 8 }, steady: { carrier: 5, healer: 3 },
    prickly: { talker: -8 }, withdrawn: { talker: -8, scout: 5 },
    intense: { point: 5 }, dry: { talker: 3 },
  }[temper] || {};
  for (const k of Object.keys(temperAdj)) sc[k] += temperAdj[k];
  const held = (fit && fit.held) || {};
  for (const role of Object.keys(sc)) {
    if (held[role] === String(fit && fit.vid)) sc[role] += 18;
    else if (held[role]) sc[role] -= 18;
  }
  // ROLEVACANCY: unheld healer + medical person + not hurt/sick
  // => +60 healer, overriding the continuity lock (see above).
  if (rolevacancyOn() && !held.healer && hp >= 50 && !sick &&
      rolefitMedical(fit)) sc.healer += 60;
  return sc;
}
function pickTalkChoice(choices, seen) {
  // LEADRESTRAINT: a restrained raise is answered with the
  // engine's own decline, never silently ignored. Stamp is
  // set only under the flag (holdConversation); absent = exact
  // old picker.
  try {
    if (seen && seen.__leadRestraint) {
      const live = (choices || []).filter(c =>
        c && c.id && !TALK_STRUCTURAL[String(c.id)] && !seen[String(c.id)]);
      const decline = live.find(c => String(c.id) === 'link:decline');
      const accept = live.find(c => String(c.id) === 'link:accept');
      if (decline && accept) return decline;
    }
  } catch (e) {}
  const pick = pickTalkChoiceBase(choices, seen);
  try {
    if (rolefitOn() && pick && isRolepickChoice(pick.id)) {
      const fit = seen && seen.__fit;
      if (!fit) return pick;
      const roles = (choices || []).filter(c =>
        c && c.id && isRolepickChoice(c.id) && !(seen && seen[String(c.id)]));
      if (roles.length < 2) return pick;
      const scores = rolefitScores(fit);
      const roleOf = c => String(c.id).split(':')[1];
      let top = -Infinity;
      for (const c of roles) top = Math.max(top, scores[roleOf(c)] != null ? scores[roleOf(c)] : 0);
      const band = roles.filter(c => (scores[roleOf(c)] != null ? scores[roleOf(c)] : 0) >= top - 6);
      if (band.length <= 1) return band[0] || pick;
      // avalanche finalizer: raw FNV suffix hashes correlate
      // (flat-person proof: only point/carrier ever won the band)
      const mix = h => { h ^= h >>> 16; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; };
      band.sort((a, b) => mix(talkHash(String(fit.vid) + '|rolefit|' + roleOf(a))) -
        mix(talkHash(String(fit.vid) + '|rolefit|' + roleOf(b))));
      return band[0];
    }
    if (!rolepickOn() || !pick || !isRolepickChoice(pick.id)) return pick;
    const roles = (choices || []).filter(c =>
      c && c.id && isRolepickChoice(c.id) && !(seen && seen[String(c.id)]));
    if (roles.length < 2) return pick;
    const taken = Object.keys(seen || {}).filter(k => isRolepickChoice(k)).length;
    const salt = (seen && seen.__salt) || '';
    return roles[talkHash(salt + '|rolepick#' + taken + '|' +
      roles.map(c => c.id).join(',')) % roles.length];
  } catch (e) { return pick; }
}

function talkScore(Game, ctx, vid) {
  // higher = talk to them first. Deterministic — no RNG draws (the sort
  // below is stable), so identical seeds stay identical.
  let score = 0;
  try {
    const c = Game.convoGet ? Game.convoGet(vid) : null;
    const want = c && c.want;
    if (want && want.id && !want.resolution) score += 100; // they want something
    const cnt = (c && c.count) || 0;
    score += Math.max(0, 10 - cnt); // the least-talked-to
  } catch (e) {}
  try {
    if (Game.npcMood) {
      const m = Game.npcMood(vid);
      if (m === 'grieving' || m === 'scared') score += 50; // comfort
    }
  } catch (e) {}
  try {
    if (Game.bondGet) {
      const b = Game.bondGet(Game.villagerId, vid);
      const v = b ? (b.v || 0) : 0;
      score += Math.max(0, Math.min(30, 20 - v)); // the stranger first
    }
  } catch (e) {}
  try {
    // Pending-raise signal (sim-raiserseat-a): a raiser with an
    // undelivered, answerable link ask outranks a stranger. Gate is
    // default ON (RAISER_SEAT=0 opts out); see raiserSeatOn above.
    if (raiserSeatOn() && Game.pendingLinkRaise) {
      const pending = Game.pendingLinkRaise(vid);
      if (pending) {
        let answerable = true;
        try {
          const comm = Game.commLevel ? Game.commLevel(vid) : null;
          if (comm && comm.level === 'none') answerable = false;
        } catch (e) { answerable = true; }
        if (answerable) score += RAISER_SEAT_BONUS;
      }
    }
  } catch (e) {}
  return score;
}

function pickTalkTargets(Game, ctx, alive) {
  try {
    return alive.slice().sort((a, b) => talkScore(Game, ctx, b) - talkScore(Game, ctx, a));
  } catch (e) { return alive.slice(); }
}

// ---------- ENDFILLER (sim-endfiller-b 2026-12-11) ----------
// DEFAULT-ON (ENDFILLER!=='0', flipped sim-acceptration-b pooled GO
// 2026-12-12; =0 exact old sitting). turnpick-b proved recap/silence are menu exhaustion in a
// fixed 5-turn sitting, not pick order (share 35.3% vs 39.9% control,
// killed-at-pilot). Canon (CONVERSATIONS.md): an exhausted topic
// offers a pivot or exit rather than filler; silence and leaving are
// options; short real beats long loop. So: when the full unseen menu
// (all pages — paging itself unchanged, hidden substantive choices
// are seen before deciding) offers only recap/silence, leave instead
// of taking the filler turn. NEVER end while a link raise is pending
// for this villager (conversion must not starve; any doubt/error
// fails open to the old sitting). Nonverbal nv:* gestures are the
// conversation where no language is shared — never filler here.
// No RNG draws. Unset/=0 = exact old sitting.
function endfillerOn() { return process.env.ENDFILLER !== '0'; }
function isFillerTalkChoice(id) {
  const s = String(id || '');
  return s === 'recap' || s === 'silence';
}
function fillerOnlyMenu(choices, seen) {
  const live = (choices || []).filter(c =>
    c && c.id && !TALK_STRUCTURAL[String(c.id)] && !(seen && seen[String(c.id)]));
  return live.length > 0 && live.every(c => isFillerTalkChoice(c.id));
}

// One held sitting: open, take up to 5 real turns, close honestly. The
// engine may wind the conversation down sooner (natural end) — the loop
// respects it. endConvo('left') always runs (finally) so modal state never
// leaks into the day loop.
function holdConversation(Game, ctx, vid) {
  try {
    Game.talkTo(vid);
    ctx.deepConvos = (ctx.deepConvos || 0) + 1;
    const seen = {}; // choice ids already taken this sitting — no repeats
    // TURNPICK rotation salt: who + which day + which sitting. Pure
    // reads, no RNG; TURNPICK=0 ignores it (exact old picker).
    try {
      const day = ((Game.state || {}).scholar || {}).day || 0;
      seen.__salt = String(vid) + '@' + day + '#' + ctx.deepConvos;
    } catch (e) { seen.__salt = String(vid); }
    // ROLEFIT person context (sim-rolefit-b): pure reads, only when
    // the gate is on — exact old sitting otherwise.
    if (rolefitOn()) { try { seen.__fit = rolefitContext(Game, vid); } catch (e) {} }
    // ACCEPTRATION pending-raise flag (sim-acceptration-b): refreshed
    // every turn below; only stamped when the gate is on. Absent/
    // throwing pendingLinkRaise leaves it false — fail-open to exact
    // ACCEPTFLOOR promotion (prereg).
    if (acceptrationOn()) seen.__pendingRaise = false;
    if (leadRestraintOn()) seen.__leadRestraint = null;
    // TRADEPRICE offer stamp (sim-tradeprice-b): refreshed every
    // turn below; only stamped when the gate is on. Absent/
    // throwing reads leave it null — fail-open to exact old
    // picker (prereg).
    if (tradepriceOn()) seen.__tradePrice = null;
    try {
      for (let turn = 0; turn < 5; turn++) {
        let c = null;
        try { c = Game.convoGet ? Game.convoGet(vid) : null; } catch (e) {}
        if (!c || !c.active) break;
        if (acceptrationOn()) {
          try { seen.__pendingRaise = !!(Game.pendingLinkRaise && Game.pendingLinkRaise(vid)); }
          catch (e) { seen.__pendingRaise = false; }
        }
        if (leadRestraintOn()) {
          seen.__leadRestraint = leadRestraintDecision(Game, ctx, vid);
        }
        if (tradepriceOn()) {
          try { seen.__tradePrice = tradepriceContext(Game, vid); }
          catch (e) { seen.__tradePrice = null; }
        }
        // TURNPICK paging shortcut: a person doesn't flip through the
        // whole menu when a strong choice is already in front of them.
        // Page one strong pick (score >= ask tier) is taken directly —
        // UNLESS a link raise is pending for this villager, when the
        // exact old full paging runs so link:accept is never hidden
        // behind a page. Any doubt/error fails open to full paging.
        let pick = null;
        if (turnpickOn()) {
          try {
            const pending = Game.pendingLinkRaise ? Game.pendingLinkRaise(vid) : null;
            if (!pending && Game.convoChoices) {
              const page1 = readMoot(Game, Game.convoChoices(vid) || [], ctx);
              const p1 = pickTalkChoice(page1, seen);
              if (p1 && talkChoiceScore(p1.id) >= 68) {
                pick = p1;
                ctx.turnpickShortcut = (ctx.turnpickShortcut || 0) + 1;
              }
            }
          } catch (e) { pick = null; }
        }
        let capturedMenu = null;
        if (!pick) pick = chooseConversationChoice(Game,vid,choices=>{ capturedMenu = readMoot(Game, choices, ctx); return pickTalkChoice(capturedMenu,seen); },ctx);
        if (!pick) break;
        // ENDFILLER: only filler remains on the full unseen menu —
        // leave instead of recapping / sitting silent. Pending-raise
        // guard: never end while a raise is pending/acceptable for
        // this villager; error/doubt fails open to the old sitting.
        if (endfillerOn() && capturedMenu && fillerOnlyMenu(capturedMenu, seen)) {
          let pending = null, pendingKnown = true;
          try { pending = Game.pendingLinkRaise ? Game.pendingLinkRaise(vid) : null; }
          catch (e) { pendingKnown = false; }
          if (pendingKnown && !pending) {
            ctx.endfillerEnds = (ctx.endfillerEnds || 0) + 1;
            break;
          }
          if (pending) ctx.endfillerGuarded = (ctx.endfillerGuarded || 0) + 1;
        }
        seen[String(pick.id)] = 1;
        if (leadRestraintOn() && String(pick.id) === 'link:decline' &&
            seen.__leadRestraint && !seen.__leadRestraintLogged) {
          seen.__leadRestraintLogged = 1;
          ctx.leadRestraintDeclines = (ctx.leadRestraintDeclines || 0) + 1;
          (ctx.leadRestraintLog = ctx.leadRestraintLog || []).push(
            Object.assign({ day: ((Game.state || {}).scholar || {}).day | 0,
              vid }, seen.__leadRestraint));
        }
        let result;
        try { result=Game.convoTurn(vid, pick.id); } catch (e) { console.warn('[policy/conversation]',e.message); break; }
        if(result&&!result.ignored&&!result.navigation)ctx.deepTurns = (ctx.deepTurns || 0) + 1;
        else ctx.convoActionRefused=(ctx.convoActionRefused||0)+1;
        try {
          const c2 = Game.convoGet ? Game.convoGet(vid) : null;
          if (!c2 || !c2.active || c2.over) break;
        } catch (e) { break; }
      }
    } finally {
      try { if (Game.endConvo) Game.endConvo(vid, 'left'); } catch (e) {}
    }
  } catch (e) {}
}

function deepTalk(Game, ctx) {
  if (!talkOn()) return; // before/after harness gate
  try {
    const vv = Game.state.village || {};
    const me = Game.villagerId;
    const alive = (vv.roster || []).filter(id => {
      if (!id || id === me) return false;
      try { const p = Game.getPerson(id); return p && !p.dead; } catch (e) { return true; }
    });
    if (!alive.length || !Game.talkTo) return;
    // two held sittings a day — a social life, not a filibuster
    const targets = pickTalkTargets(Game, ctx, alive).slice(0, 2);
    for (const vid of targets) {
      if (Game.over) break;
      holdConversation(Game, ctx, vid);
    }
  } catch (e) {}
}

// KEEP YOUR WORD (journey landing r20 2026-10-17): the policy accepted
// favors and broke every one (r19: favorKept 0, favorBroken 5; r20
// baseline seeds 70-73: 0/5 kept, -15 trust each). A competent player
// who makes a promise keeps it. Each morning, scan open promises and
// work the per-person kinds with real acts. Broadcast kinds
// (fight/task/travel) keep through the policy's normal daily acts
// (fights, resolveAssignments, travel) and need no extra move — they're
// counted, not chased. Nearest deadline first: favor obligations rot in
// 1-3 days, not the 7-day promise window.
function promiseDaysLeft(Game, p, today) {
  if (!p) return 99;
  if (p.favorDeadline != null) return p.favorDeadline - today;
  return 7 - (today - (p.day || 0)); // the 7-day promise window
}
function keepPromiseFood(Game, ctx, vid) {
  // Don't starve yourself keeping your word — but a thin pack isn't an
  // excuse when you manage the pantry. A competent leader draws from the
  // store to feed someone they promised: the food is real and the take is
  // tracked like any other.
  const countUnits = () => {
    let u = 0;
    const inv = (Game.state.scholar || {}).inventory || [];
    for (const it of inv) {
      if ((it.kcalEach || 0) > 0 && (it.units || 0) > 0 && !it.bonded) u += it.units;
    }
    return u;
  };
  try {
    const s = Game.state.scholar || {};
    if (countUnits() < 3) {
      // Thin pack? Step inside and draw from the pantry you manage — the
      // promise is to share food, and the store is real food. Enter and
      // exit in one move so the rest of the day never sees the inside
      // state; both verbs are engine-guarded (no mid-fight use, haven node
      // only, honest refusals). The take is tracked like any other: the
      // village may notice the draw (-2), but keeping your word (+15) is
      // the bigger truth — a competent leader does that math.
      try {
        const v = Game.state.village || {};
        ctx.promiseDrawGuard = { atHaven: !!Game.playerAtHaven(), inside: !!((Game.state.scholar || {}).insideHaven) };
        let entered = false;
        if (Game.playerAtHaven() && !Game.state.scholar.insideHaven &&
            !Game.inCombat() && !Game.over) {
          entered = !!Game.enterBuilding();
        }
        if (entered) {
          const pantry = v.pantry || [];
          let took = 0;
          // Two passes: prepared food first, raw only if that's all there is.
          for (let pass = 0; pass < 2 && took < 3; pass++) {
            for (let i = pantry.length - 1; i >= 0 && took < 3; i--) {
              const it = pantry[i];
              if (!it || (it.kcalEach || 0) <= 0 || (it.units || 0) <= 0) continue;
              if (pass === 0 && (it.foodState === 'raw' || (it.foodKind === 'meat' && it.diseaseRisk))) continue;
              try { Game.takeFromPantry(i); took++; } catch (e) { break; }
            }
          }
          if (took) ctx.promisePantryDraws = (ctx.promisePantryDraws || 0) + took;
          try { Game.exitBuilding(); } catch (e) {}
        }
      } catch (e) {}
    }
    const units = countUnits();
    if (units < 2) { ctx.promiseFoodSkipped = (ctx.promiseFoodSkipped || 0) + 1; ctx.promiseFoodSkipUnits = units; ctx.promiseFoodSkipKcal = Math.round(s.kcal || 0); return; } // keep one for yourself
    if ((s.kcal || 0) < 500) { ctx.promiseFoodSkipped = (ctx.promiseFoodSkipped || 0) + 1; ctx.promiseFoodSkipUnits = units; ctx.promiseFoodSkipKcal = Math.round(s.kcal || 0); return; }
    const r = Game.giveFood(vid, 'meal'); // 'meal' is the honest default
    if (r) ctx.promiseFoodKept = (ctx.promiseFoodKept || 0) + 1;
  } catch (e) { ctx.keepPromiseErr = String(e && e.message).slice(0, 80); }
}
function keepPromiseSocial(Game, ctx, vid) {
  // A real conversation (substantive, 3+ exchanges) keeps belong/
  // understand promises — the engine's bar, not a hello-goodbye.
  // pickTalkChoice never takes commit choices, so this can't mint new
  // promises while keeping old ones.
  try {
    holdConversation(Game, ctx, vid);
    ctx.promiseSocialTried = (ctx.promiseSocialTried || 0) + 1;
  } catch (e) { ctx.keepPromiseErr = String(e && e.message).slice(0, 80); }
}
function keepPromiseHeal(Game, ctx, vid) {
  // Ladder: real medicine when able, tending when they're sick or wounded
  // (wound care is a real deed since r20), words (through the honest 40
  // talk cap) when there's nothing to treat.
  try {
    const v = Game.state.village || {};
    const sick = !!((v.sick || {})[vid]);
    let wounded = false;
    try {
      const vh = ((Game.state.village || {}).health || {});
      const hp = (vh[vid] !== undefined) ? vh[vid] : 100;
      wounded = !sick && hp < 70;
    } catch (e) {}
    const s = Game.state.scholar || {};
    const healAb = ['herbal_remedy', 'field_medicine', 'triage'].find(a => {
      try { return Game.hasAbility(a) && Game.abilityLevel(a) >= 2; } catch (e) { return false; }
    });
    if (sick && healAb && (s.kcal || 0) >= 150) {
      Game.treatVillager(vid, healAb);
      ctx.promiseHealTreated = (ctx.promiseHealTreated || 0) + 1;
    } else if (sick || wounded) {
      Game.tendVillager(vid); // 32 ticks of real care (sick or wound)
      ctx.promiseHealTended = (ctx.promiseHealTended || 0) + 1;
    } else if (Game.comfort) {
      Game.comfort(vid, 'silent'); // words-keep: presence, capped like all words
      ctx.promiseHealComforted = (ctx.promiseHealComforted || 0) + 1;
    }
  } catch (e) { ctx.keepPromiseErr = String(e && e.message).slice(0, 80); }
}
function keepPromises(Game, ctx) {
  try {
    const v = Game.state.village || {};
    const promises = v.promises || {};
    const today = (Game.state.scholar || {}).day || 0;
    const open = [];
    for (const [vid, p] of Object.entries(promises)) {
      if (!p || p.kept === true || p.kept === 'broken' || p.kept === 'released') continue;
      let alive = true;
      try { const per = Game.getPerson(vid); alive = !!(per && !per.dead); } catch (e) {}
      if (!alive) continue;
      const kind = (Game.promiseKeepKind && p.goal) ? Game.promiseKeepKind(p.goal) : null;
      if (!kind) continue;
      open.push({ vid, kind, left: promiseDaysLeft(Game, p, today) });
    }
    if (!open.length) return;
    open.sort((a, b) => a.left - b.left);
    for (const o of open) {
      if (Game.over) break;
      try {
        if (o.kind === 'food') keepPromiseFood(Game, ctx, o.vid);
        else if (o.kind === 'social') keepPromiseSocial(Game, ctx, o.vid);
        else if (o.kind === 'heal') keepPromiseHeal(Game, ctx, o.vid);
        else ctx['promiseOpen_' + o.kind] = (ctx['promiseOpen_' + o.kind] || 0) + 1;
      } catch (e) { ctx.keepPromiseErr = String(e && e.message).slice(0, 80); }
    }
    ctx.promiseScans = (ctx.promiseScans || 0) + 1;
  } catch (e) { ctx.keepPromisesErr = String(e && e.message).slice(0, 80); }
}

// Forage as a matter of course: a competent citizen works the land daily,
// not just when the ledger screams. The old gate (pantry < 25000) meant the
// player never foraged while the starting pantry looked fine — living off
// the commons, giving nothing, and getting exiled for freeloading by day 17
// (journey-scale r3 2026-10-11: 4/4 seeds exiled before the courtship began,
// all scale verbs blocked). Contribution is daily, not emergency-only.
function needTrip(Game, ctx) {
  try {
    const pantry = ((Game.state.village || {}).pantry || [])
      .reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0);
    const s = Game.state.scholar;
    if (pantry < 25000 || s.kcal < Game.kcalCap() * 0.5) return true;
    // CONTRIBUTION MAINTENANCE: if we haven't given to the pantry in 3 days,
    // we're taking without giving — forage. The village notices.
    if (ctx) {
      const day = (s && s.day) || 0;
      const lastGive = ctx._lastGiveDay || 0;
      if (day - lastGive >= 3) return true;
    }
    return false;
  } catch (e) { return false; }
}

// RELEASE A STANDING ASK (lead 2026-12-18, from w13's standing asks: an
// ask is the person's work each day until the player changes it). The
// leader asked for hands while a need was open; once the need is met the
// extra hands are sent back to their own day with "You should rest."
// (assignTask 'rest', the same ask card), least able at the work first.
// Read from state only: the same pantry, pile and cistern numbers that
// opened the ask. COMPETENT_KEEP_ASKS=1 is the old keep-them-forever arm.
function releaseAsks(Game, task, keep, ctx) {
  if (process.env.COMPETENT_KEEP_ASKS === '1') return 0;
  const v = Game.state.village || {};
  const asg = v.assignments || {};
  const on = Object.keys(asg).filter(id => asg[id] && asg[id].task === task);
  if (on.length <= keep) return 0;
  const comp = (id) => {
    try { return Game.villagerCompetence ? (Game.villagerCompetence(id, task) || 0) : 0; }
    catch (e) { if (ctx) { ctx.askReleaseErr = (ctx.askReleaseErr || 0) + 1; ctx.askReleaseErrLast = String(e && e.message); } return 0; }
  };
  const order = on.map((id, i) => ({ id, i, c: comp(id) })).sort((a, b) => a.c - b.c || a.i - b.i);
  let n = 0;
  for (const o of order.slice(0, on.length - keep)) {
    try { Game.assignTask(o.id, 'rest', { via: 'in-person' }); }
    catch (e) { if (ctx) { ctx.askReleaseErr = (ctx.askReleaseErr || 0) + 1; ctx.askReleaseErrLast = String(e && e.message); } }
    const a = (Game.state.village.assignments || {})[o.id];
    if (!(a && a.task === task)) { n++; if (ctx) { ctx.askReleased = (ctx.askReleased || 0) + 1; ctx['askReleased_' + task] = (ctx['askReleased_' + task] || 0) + 1; } }
  }
  return n;
}

// WORK THE WATER (food-early 2026-10-09): a competent leader keeps the
// cistern filled. Villagers drink 2L/day each; nobody fetches water
// autonomously, so without assignments the village dies of thirst while
// food is still on the table — 11/49 baseline deaths. Runs in upkeep (per
// part); the already-assigned guard keeps it to one worker per need.
// Assign in person (assignTask refuses remote).
// THE HEARTH'S WOOD (w6 2026-12-18, w7's depth audit): the hearth boils
// creek water at 6 L a log (hearthBoil), and the hall's cup pours only the
// clean side. When the clean side is short (under a day's 2 L a mouth) and
// the cistern holds more creek water than the pile can boil, one woodcutter
// is not the answer: two are asked (HEARTH_WOOD_HANDS). The cistern low
// (under 4 L a mouth): the people's own water runs need free hands, so the
// deadfall crew (sticks, not water) goes back to its day and no new one is
// asked (staffDeadfallDuty), and the cook goes back when nothing is at risk
// (counterPlay). Read from state: the cistern, the pile, the asks.
// COMPETENT_HEARTH=0 is the old one-cutter arm.
const HEARTH_WOOD_HANDS = 2, CISTERN_LOW_PER_MOUTH = 4, CLEAN_DAY_PER_MOUTH = 2;
function cisternLow(Game) {
  const v = Game.state.village || {}, vw = v.water || {};
  return ((vw.clean || 0) + (vw.dirty || 0)) < (v.roster || []).length * CISTERN_LOW_PER_MOUTH;
}
function hearthShort(Game) {
  const v = Game.state.village || {}, vw = v.water || {};
  return (vw.clean || 0) < (v.roster || []).length * CLEAN_DAY_PER_MOUTH && (vw.dirty || 0) > (v.wood || 0) * 6;
}
const WATER_RELEASE_PER_MOUTH = 8, WOOD_RELEASE = 16;
function workWater(Game, ctx) {
  try {
    if (!Game.playerAtHaven || !Game.playerAtHaven()) return;
    const v = Game.state.village || {};
    const vw = v.water || { clean: 0, dirty: 0 };
    const stored = (vw.clean || 0) + (vw.dirty || 0);
    const mouths = (v.roster || []).length;
    const asg = v.assignments || {};
    const onTask = (t) => Object.values(asg).some(a => a && a.task === t);
    const countOn = (t) => Object.values(asg).filter(a => a && a.task === t).length;
    const hearthOn = process.env.COMPETENT_HEARTH !== '0';
    // The cistern low: the deadfall crew goes back to its day, to the
    // water runs a free person makes on their own.
    if (hearthOn && stored < mouths * CISTERN_LOW_PER_MOUTH && onTask('deadfall')) releaseAsks(Game, 'deadfall', 0, ctx);
    const free = (v.roster || []).filter(id => {
      if (id === Game.villagerId) return false;
      if (asg[id] || v.gardenKeeper === id) return false;
      try { const p = Game.getPerson(id); return p && !p.dead; } catch (e) { return true; }
    });
    let fi = 0;
    const assignOne = (task) => {
      if (fi >= free.length) return false;
      try { Game.assignTask(free[fi++], task, { via: 'in-person' }); return true; }
      catch (e) { return false; }
    };
    if (stored < mouths * CISTERN_LOW_PER_MOUTH && !onTask('water')) assignOne('water');
    const short = hearthOn && hearthShort(Game);
    const woodWant = short ? HEARTH_WOOD_HANDS : (v.wood || 0) < 8 ? 1 : 0;
    for (let i = countOn('wood'); i < woodWant; i++) {
      if (!assignOne('wood')) break;
      if (short && ctx) ctx.hearthWoodAsk = (ctx.hearthWoodAsk || 0) + 1;
    }
    // The cistern full again (twice the line that opened the ask) and the
    // woodpile likewise: the fetcher and the cutter go back to their day.
    if (stored >= mouths * WATER_RELEASE_PER_MOUTH) releaseAsks(Game, 'water', 0, ctx);
    if ((v.wood || 0) >= WOOD_RELEASE && !short) releaseAsks(Game, 'wood', 0, ctx);
  } catch (e) {}
}

// COUNTER-PLAY (bal-survival 2026-10-10): an honest player in the depletion
// build doesn't just forage harder — they build the second food leg. When
// the near grounds thin: break garden ground at haven, put a green-handed
// villager on garden duty (they sow from village seed stock), and put a
// fisher on the creek. Traps: set one when holding a trap tool on wild
// ground. All best-effort, in-person, obedience-gated like any leadership.
function groundsThinning(Game) {
  try {
    let stocked = 0, thin = 0;
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
      if (x === 4 && y === 4) continue;
      const dist = Math.abs(x - 4) + Math.abs(y - 4);
      if (dist < 1 || dist > 2) continue;
      const t = Game.tileAt(x, y);
      if (!t || t.type === 'ruin' || (t.stock || 0) <= 0) continue;
      stocked++;
      if (Game.depletionLevel(t) !== 'lush') thin++;
    }
    return stocked >= 3 && thin / stocked > 0.5;
  } catch (e) { return false; }
}

// SEED-FIRST (bal-survival 2026-10-10): sowing is the player's call, and
// seed is 2 units of a known gardenable plant from the PACK — not the
// pantry (the pantry never holds seed stock; stockPantry makes generic
// items). An honest player sows from the fresh haul BEFORE donating it,
// or the village eats the seed. Returns true when something was sown.
// The garden lies at home (Game.gardenHome, w8 2026-12-16): an adopted
// neighbour's fire is not tile (4,4). A root without gardenHome keeps (4,4),
// so the same controller runs unchanged against an older game.
function gardenAt(Game) {
  const h = Game.gardenHome ? Game.gardenHome() : null;
  return Game.map.px === (h ? h.x : 4) && Game.map.py === (h ? h.y : 4);
}
function trySow(Game, ctx) {
  if(Game.over||Game.pendingEncounter||Game.inCombat())return false;
  if (!Game.gardenPlots || !Game.sowOptions || !Game.sowPlot || !gardenAt(Game)) return false;
  const plots=Game.gardenPlots(),plot=plots.find(p=>!p.pid&&!p.dead);
  if(!plot)return false;
  // ctx.maxSowDays (2026-11-18): a layered policy may refuse seed that cannot
  // ripen in a run (the screen prints the days); unset, competent sows as before.
  // Garden revamp (2026-12-15): the sow line now says when a crop ripens and,
  // known, what a bed gives; a player passes over one marked a long wait and
  // reaches for the most food per bed-day. Older games without those fields
  // keep the quickest-first order.
  const opts=(Game.sowOptions()||[]).filter(o=>!ctx.maxSowDays||!(o.growthDays>ctx.maxSowDays)).filter(o=>!o.longWait&&!o.notFood).sort((a,b)=>((b.perDay??-1)-(a.perDay??-1))||a.growthDays-b.growthDays||(b.kcalEach||0)-(a.kcalEach||0));
  if(!opts.length)return false;
  const inside=Game.state.scholar.insideHaven,active=gardenActorGuard(Game);
  try {
    if(inside&&Game.exitBuilding()!==true)return false;
    Game.sowPlot(opts[0].pid);
    if(!active()||plot.pid!==opts[0].pid||plot.dead)return false;
    ctx.sown=(ctx.sown||0)+1;return true;
  } catch(e){console.warn('[policy] sow',e.message);return false;}
  finally{if(inside&&active()&&!Game.state.scholar.insideHaven)Game.enterBuilding();}
}

// Public-action gardening. The same current controller runs against both
// roots; absent baseline APIs remain unavailable, never simulated by edits.
function workGarden(Game,ctx) {
  if(!gardenAt(Game)||Game.inCombat()||Game.pendingEncounter||Game.over)return;
  const inside=Game.state.scholar.insideHaven,active=gardenActorGuard(Game);
  let cropWork=false;
  const harvest=()=>{
    const collect=active()&&Game.gardenGate('harvest').ok;
    if(collect)Game.harvestGarden();
    const prepared=active()?prepareGardenFood(Game,ctx):0;
    cropWork=cropWork||collect||prepared>0;
    if(active()&&(collect||prepared))competentEat(Game);
  };
  try{
    if(inside&&Game.exitBuilding()!==true)return;
    if(!active())return;
    harvest();if(!active())return;
    // Appoint while residents are still at Haven. makePlot ticks move the
    // rest of the roster off-tile; gardenKeeperReady then empties and the
    // standing caretaker is never reserved. DUTY already honors an appointed
    // gardenKeeper, so appointing first keeps them present through bed prep.
    const v=Game.state.village;
    if(Game.setGardenKeeper && !Game.gardenKeeperReady(v.gardenKeeper)){
      const candidates=(v.roster||[]).filter(id=>Game.gardenKeeperReady(id)&&!v.assignments?.[id]);
      const score=id=>(Game.villagerKnowsPlants(id)||[]).length+(Game.gardenMagicPlan(id)?10:0);
      candidates.sort((a,b)=>score(b)-score(a));
      if(candidates.length)Game.setGardenKeeper(candidates[0]);
    }
    if(!active())return;
    const target=Math.min(4,Game.gardenCapacity?Game.gardenCapacity():6);
    while(active()&&Game.gardenPlots().length<target){const n=Game.gardenPlots().length;Game.makePlot();if(Game.gardenPlots().length<=n)break;}
    if(!active())return;
    if(Game.reclaimGarden&&Game.gardenPlots().some(p=>p.dead)&&Game.state.scholar.kcal>=800)Game.reclaimGarden();
    if(!active())return;
    trySow(Game,ctx);
    if(!active())return;
    if(Game.cultivateGarden&&Game.state.scholar.kcal>=1000&&Game.gardenMagicGate().ok)Game.cultivateGarden();
    if(!active())return;
    harvest();if(!active())return;
    if(!v.gardenKeeper){
      const hasGarden=Object.values(v.assignments||{}).some(a=>a?.task==='garden');
      if(!hasGarden)assignBest(Game,'garden',['farmer','gardener','botanist','herbalist','forager']);
    }
  }catch(e){console.warn('[policy] garden',e.message);}
  finally{if(inside&&active()&&!Game.state.scholar.insideHaven)Game.enterBuilding();}
  if(cropWork&&active()&&Game.state.scholar.insideHaven)donateHaul(Game,ctx);
}

// THE KNIFE IN THE PACK (longsim food r6 2026-10-12): sim scholars start
// knifeless and stone never meets vine in the pack — the trapline's catches
// rot uncleaned (r5: 56 catches, ~1 cleaned). This is a materials-gathering
// BEHAVIOR blank, not a game bug: a real player prioritizing the line
// gathers the stone. The competent policy now does too:
//
//   - knifeNeeded: the trigger — uncleaned carcasses in the pack, trap
//     materials held (with the snare known), or actively traplining.
//   - keepKnife (camp ritual, before workTrapline): knap the universal
//     stone knife FIRST (everyone's L3 — the game's own knifeless message
//     points at it: stone + vine, 85%, durable), so the knife wins the
//     pack's vine before snare crafts eat it. Once knapped the knife is
//     held durably — this fires ~once per life.
//   - the trip: when the knife is needed and stone is the missing half, a
//     rubble-choked path is roadwork, not a detour — clear it (a day-part,
//     40 kcal, 1-3 real stone), then walk in. When vine is the missing
//     half, prefer revealed vine-rich ground (thickets).
// Env gate COMPETENT_KEEP_KNIFE=0 restores the exact old behavior for
// identical-seed before/after.
function packMat(Game, m) {
  try {
    return ((Game.state.scholar || {}).inventory || [])
      .filter(i => i && i.material === m).reduce((t, i) => t + (i.units || 0), 0);
  } catch (e) { return 0; }
}
function knifeNeeded(Game, ctx) {
  try {
    if (Game.hasCuttingTool && Game.hasCuttingTool()) return false;
    const inv = (Game.state.scholar || {}).inventory || [];
    if (inv.some(i => i && i.foodState === 'carcass')) return true; // uncleaned carcasses
    const snareKnown = (((Game.state.codex || {}).recipes || {}).snare || {}).level >= 1;
    if (snareKnown && (packMat(Game, 'vine') >= 1 || packMat(Game, 'stick') >= 1)) return true; // holds trap materials
    if ((ctx.trapsCrafted || 0) > 0 || (ctx.trapsSet || 0) > 0 || (ctx.trapsWireSet || 0) > 0) return true; // actively traplining
    return false;
  } catch (e) { return false; }
}
function knifeWantsStone(Game, ctx) {
  return knifeNeeded(Game, ctx) && packMat(Game, 'stone') < 1;
}
function knifeWantsVine(Game, ctx) {
  return knifeNeeded(Game, ctx) && packMat(Game, 'stone') >= 1 && packMat(Game, 'vine') < 1;
}
// ARMOR-VINE SEEK (journey-deepening r48, 2026-10-25): once the knife is
// owned, the policy's only vine-seeking (knifeWantsVine / vinebank) turns
// OFF — and vine stalls: r47's 42003 banked exactly 1 vine from day 17 to
// day 100 with zero thicket forage calls, while bark>=3 sat in the pack.
// A real player who wants bark armor walks to the thickets for the vine
// half, the same way a knifeless player does for the knife half. This
// extends the existing trip preference to the armor need: bark armor
// (bark 3 + vine 2) or hide armor (hide 2 + vine 1), gated on the recipe
// being seen enough to attempt (level >= 1, matching the journey driver's
// daily craft attempts) and on the bulk mat already banked, so the trip
// has a purpose. Env-gated COMPETENT_ARMOR_VINE_SEEK=1, default OFF —
// every other competent user is byte-identical.
function armorWantsVine(Game, ctx) {
  if (process.env.COMPETENT_ARMOR_VINE_SEEK !== '1') return false;
  try {
    const s = Game.state.scholar;
    if (!s) return false;
    const recipes = ((Game.state.codex || {}).recipes || {});
    const barkLvl = (recipes.bark_armor || {}).level || 0;
    const hideLvl = (recipes.hide_armor || {}).level || 0;
    if (barkLvl >= 1 && packMat(Game, 'bark') >= 3 && packMat(Game, 'vine') < 2) return true;
    if (hideLvl >= 1 && packMat(Game, 'hide') >= 2 && packMat(Game, 'vine') < 1) return true;
    return false;
  } catch (e) { return false; }
}
// hop-by-hop honest walk toward (hx,hy): one travelTo per hop, no force,
// bounded. travelTargets only reaches d<=3, so a single travelTo can't
// cross the map — walk it like a player would.
function walkTo(Game, hx, hy) {
  try {
    let guard = 0;
    while ((Game.map.px !== hx || Game.map.py !== hy) && guard++ < 10 && !Game.over && !Game.tbfight) {
      let best = null, bd = 1e9;
      for (const tt of (Game.travelTargets() || [])) {
        const d = Math.abs(tt.x - hx) + Math.abs(tt.y - hy);
        if (d < bd) { bd = d; best = tt; }
      }
      if (!best) break;
      const px0 = Game.map.px, py0 = Game.map.py;
      try { Game.travelTo(best.x, best.y); } catch (e) { break; }
      if (Game.map.px === px0 && Game.map.py === py0) {
        // refused: stay put, safely — or (opt-in) go around, as the
        // blockage card's own "Go around" button offers a human.
        // (tripHomeDetour: Arm B return legs detour without the global flag.)
        if ((routeAroundOn() || tripHomeDetour || courtSupplyDetour) && routeAround(Game, hx, hy)) {
          if (tripHomeDetour) tripHomeDetourSteps++;
          if (courtSupplyDetour) courtSupplyDetourSteps++;
          continue;
        }
        break;
      }
    }
  } catch (e) {}
}
// ROUTE AROUND (tuning 2026-10-15, opt-in COMPETENT_ROUTE_AROUND=1, set by
// capable): walkTo stopped dead at the first refused step. A fallen tree
// guarding the haven's approach side left the bearer one tile from home for
// days, out of water and food, until dehydration killed them (seed 42 day
// 27; 18 of 64 baseline runs had a dehydration death). A human taps "Go
// around". BFS over orthogonal steps the engine's own travelBlockage allows,
// then walk the first step. Returns true when it moved.
function routeAroundOn() { return process.env.COMPETENT_ROUTE_AROUND === '1'; }
function routeAround(Game, hx, hy) {
  try {
    const N = (Game.map && Game.map.worldSize) || 9;
    const sx = Game.map.px, sy = Game.map.py;
    const key = (x, y) => x + ',' + y;
    const prev = {}; prev[key(sx, sy)] = null;
    const q = [[sx, sy]];
    while (q.length) {
      const [x, y] = q.shift();
      if (x === hx && y === hy) break;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= N || ny >= N || key(nx, ny) in prev) continue;
        let blocked = true;
        try { blocked = !!Game.travelBlockage(nx, ny, x, y); } catch (e) { blocked = true; }
        if (blocked) continue;
        prev[key(nx, ny)] = [x, y];
        q.push([nx, ny]);
      }
    }
    if (!(key(hx, hy) in prev)) return false;
    let cur = [hx, hy];
    while (prev[key(cur[0], cur[1])] && !(prev[key(cur[0], cur[1])][0] === sx && prev[key(cur[0], cur[1])][1] === sy)) cur = prev[key(cur[0], cur[1])];
    try { Game.travelTo(cur[0], cur[1]); } catch (e) { return false; }
    return Game.map.px !== sx || Game.map.py !== sy;
  } catch (e) { return false; }
}
// TRIP-HOME DETOUR (creekpath Arm B, gate COMPETENT_TRIPHOME_ROUTE_AROUND=1,
// default off): trip return legs walk home via walkTo with route-around
// enabled ONLY for that leg. Arm A proved walkTo legs alone don't fix the
// strand — forageTripSeedFirst's final return used a direct travelTo that
// never tried the detour. walkHome confines the detour to the return: the
// flag is set, walkTo runs, the flag clears, and the count of route-around
// steps actually taken is returned (callers bank it in ctx.tripHomeDetours
// for the census). No other walkTo caller gains route-around from this
// gate. Perception-lawful: own tile, home haven, engine-offered steps only.
let tripHomeDetour = false;
let tripHomeDetourSteps = 0;
function tripHomeRouteAroundOn() { return process.env.COMPETENT_TRIPHOME_ROUTE_AROUND === '1'; }
function walkHome(Game, hx, hy) {
  try {
    if (!tripHomeRouteAroundOn()) { walkTo(Game, hx, hy); return 0; }
    tripHomeDetour = true; tripHomeDetourSteps = 0;
    try { walkTo(Game, hx, hy); } finally { tripHomeDetour = false; }
    return tripHomeDetourSteps;
  } catch (e) { tripHomeDetour = false; return 0; }
}
// THIRST WALK HOME (water-guard arrival 2026-11-01; landing r84 mechanism):
// a thirsty scholar's walk home must not die on a blocked path. walkTo
// stops dead at the first refused step, and the old THIRST HOME then went
// on with the day while the scholar stayed wild and thirsty — the r84
// panel caught the same failure in the outing guard (a fallen_tree at
// (3,3) refused the homeward jump, hydration skipped 6x, arrival 0/4,
// scholar Jude dying of dehydration next to a full cistern). For thirst
// ONLY — no other walkTo leg gains this — honor the refusal, in order:
//   1. DETOUR: one routeAround BFS step (the engine's own blockage check,
//      node travel is free, the tree stays standing for later), then walk
//      again. Detour first because it costs nothing.
//   2. CLEAR: when no detour exists, name the blockage from travelTo's own
//      return ({kind:'blockage', blockType, x, y}) and clear it when the
//      scholar can afford it (fallen_tree 60 kcal, rubble 40, washed_out
//      80 or a 4-wood bridge — never below the cost), then walk again.
//      Clearing is permanent, so a repeat skip on later days cannot recur.
//   3. DRINK IN PLACE: the caller's drinkSafe after this runs (bottle or
//      creek water buys time); if still wild, ctx.thirstHomeBlockedType
//      names the block — never a silent skip-and-assume-arrival.
// Bounded (24 rounds); every round moves, clears, or breaks. A creek
// blockage is never "cleared" by hand here: it is not affordable by the
// rule above (clearBlockage itself refuses it), so the walk records it
// blocked and stops honestly.
function thirstWalkHome(Game, ctx) {
  try {
    const hx = DIR_FLEE_HAVEN.x, hy = DIR_FLEE_HAVEN.y;
    const atHome = () => Game.map.px === hx && Game.map.py === hy;
    walkTo(Game, hx, hy);
    let guard = 0;
    while (!atHome() && guard++ < 24 && !Game.over && !Game.tbfight) {
      // 1. DETOUR (thirst-only: routeAround called directly, NOT via the
      // global COMPETENT_ROUTE_AROUND gate, so no other leg changes).
      let moved = false;
      try { moved = routeAround(Game, hx, hy); } catch (e) { moved = false; }
      if (moved) {
        ctx.thirstHomeDetours = (ctx.thirstHomeDetours || 0) + 1;
        walkTo(Game, hx, hy);
        continue;
      }
      // 2. CLEAR: the homeward hop's refusal names the blocking tile.
      let block = null;
      try {
        let best = null, bd = 1e9;
        for (const tt of (Game.travelTargets() || [])) {
          const d = Math.abs(tt.x - hx) + Math.abs(tt.y - hy);
          if (d < bd) { bd = d; best = tt; }
        }
        if (best) {
          const ret = Game.travelTo(best.x, best.y);
          if (ret && (ret.kind === 'blockage' || ret.blockType)) block = ret;
        }
      } catch (e) { block = null; }
      if (atHome()) break;
      if (!block) {
        ctx.thirstHomeBlockedN = (ctx.thirstHomeBlockedN || 0) + 1;
        ctx.thirstHomeBlockedType = 'unnamed-refusal';
        break;
      }
      // The return names the tile; the tile names the type. (Worldgen
      // always sets blockFrom.type, but read it from the tile rather than
      // trusting the return to carry it.)
      if (!block.blockType) {
        try { block.blockType = (Game.tileAt(block.x, block.y) || {}).blockFrom?.type || null; } catch (e) {}
      }
      const s = Game.state.scholar || {};
      const kcal = s.kcal || 0;
      let wood = 0;
      try { wood = (Game.woodCount ? Game.woodCount() : 0) || 0; } catch (e) { wood = 0; }
      const affordable = (block.blockType === 'fallen_tree' && kcal > 60)
        || (block.blockType === 'rubble' && kcal > 40)
        || (block.blockType === 'washed_out' && (wood >= 4 || kcal > 80));
      if (!affordable) {
        ctx.thirstHomeBlockedN = (ctx.thirstHomeBlockedN || 0) + 1;
        ctx.thirstHomeBlockedType = block.blockType || 'unknown';
        break;
      }
      let cleared = false;
      try { cleared = !!Game.clearBlockage(block.x, block.y); } catch (e) { cleared = false; }
      if (!cleared) {
        ctx.thirstHomeBlockedN = (ctx.thirstHomeBlockedN || 0) + 1;
        ctx.thirstHomeBlockedType = block.blockType || 'unknown';
        break;
      }
      ctx.thirstHomeClears = (ctx.thirstHomeClears || 0) + 1;
      walkTo(Game, hx, hy);
    }
    if (!atHome() && !ctx.thirstHomeBlockedType) {
      ctx.thirstHomeBlockedN = (ctx.thirstHomeBlockedN || 0) + 1;
      ctx.thirstHomeBlockedType = 'walk-ended-wild';
    }
  } catch (e) { ctx.thirstHomeErr = String(e && e.message).slice(0, 80); }
}
// STANDING GO-HOME (creekpath Arm C retry, gate COMPETENT_STANDING_HOME=1,
// default off): Arm B proved trips home detour, but the policy had NO
// standing "go home" rule — a villager who ends the day away (no trip
// fired, trip returned to an away origin, trip return failed) simply stays
// away, even starving with a clear hop home (10772 day 11). This step runs
// at the END of daily(): still away from haven -> walk home via walkHome
// (Arm B's detour HOW, this step's WHEN). Guards: already home (TILE
// CHECK ALONE) -> skip; game over / combat -> skip; inside a tent (a
// deliberate camp) -> skip; haven tile not on this board (player traveled
// to another node) -> skip. ADJACENT-TILE FIX (sim-adjacenttile-b): the
// old guard ALSO skipped when Game.playerAtHaven() was true, but that is
// a narration-presence gate (Manhattan distance <= 1 counts as "at
// haven") — a villager standing one tile from home was never walked in
// (10772 days 10-11, starved on the spot). The tile check alone is the
// already-home guard now; playerAtHaven is NOT consulted here (and is
// NOT changed in src/js). Perception-lawful: own tile, home haven
// (lived in), engine-offered adjacent steps only. Banks ctx counters the
// census reads (standingHomeDays, standingHomeDetours).
function standingHomeOn() { return process.env.COMPETENT_STANDING_HOME === '1'; }
function goHomeStanding(Game, ctx) {
  try {
    if (!standingHomeOn()) return 0;
    if (!Game || Game.over || Game.tbfight) return 0;
    const v = (Game.state || {}).village || {};
    const hx = (v.px === undefined ? 4 : v.px), hy = (v.py === undefined ? 4 : v.py);
    if (Game.map && Game.map.px === hx && Game.map.py === hy) return 0;
    const s = (Game.state || {}).scholar || {};
    if (s.insideTent) return 0;
    let ht = null;
    try { ht = Game.tileAt(hx, hy); } catch (e) { return 0; }
    if (!ht || ht.type !== 'haven') return 0;
    const d = walkHome(Game, hx, hy);
    if (ctx) { ctx.standingHomeDays = (ctx.standingHomeDays || 0) + 1; ctx.standingHomeDetours = (ctx.standingHomeDetours || 0) + d; }
    return d;
  } catch (e) { return 0; }
}
// nearest rubble-choked path in travel reach (from the player's tile)
function nearestRubble(Game) {
  let best = null;
  try {
    for (const tt of (Game.travelTargets() || [])) {
      let b = null;
      try { b = Game.travelBlockage(tt.x, tt.y); } catch (e) {}
      if (!b || b.blockType !== 'rubble') continue;
      if (!best || tt.d < best.d) best = { x: tt.x, y: tt.y, d: tt.d };
    }
  } catch (e) {}
  return best;
}
// nearest unrevealed tile on the map (the expedition's frontier)
function nearestUnknown(Game) {
  try {
    const px = Game.map.px, py = Game.map.py;
    let ux = -1, uy = -1, ud = 1e9;
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
      if (x === px && y === py) continue;
      const t = Game.tileAt(x, y);
      if (!t || t.revealed) continue;
      const d = Math.abs(x - px) + Math.abs(y - py);
      if (d < ud) { ud = d; ux = x; uy = y; }
    }
    return ux < 0 ? null : { x: ux, y: uy };
  } catch (e) { return null; }
}
// Walk to the rubble's guarded side and clear it — the blockage card's own
// honest path (a day-part, 40 kcal, 1-3 stone into the pack). The guarded
// side is (bx+bf.dx, by+bf.dy): blockFrom.dx/dy is the direction you'd be
// coming FROM to enter the tile. Returns true when the rubble was cleared.
function clearRubbleForStone(Game, ctx, bx, by) {
  try {
    const t = Game.tileAt(bx, by);
    const bf = t && t.blockFrom;
    if (!bf || bf.type !== 'rubble') return false;
    const sx = bx + (bf.dx || 0), sy = by + (bf.dy || 0);
    if (sx < 0 || sy < 0 || sx > 8 || sy > 8) return false;
    if (Game.map.px !== sx || Game.map.py !== sy) {
      try { Game.travelTo(sx, sy); } catch (e) { return false; } // honest walk, no force
      if (Game.over || Game.tbfight) return false;
      if (Game.map.px !== sx || Game.map.py !== sy) return false;
    }
    const before = packMat(Game, 'stone');
    try { Game.clearBlockage(bx, by); } catch (e) { return false; }
    const gained = packMat(Game, 'stone') - before;
    ctx.rubbleCleared = (ctx.rubbleCleared || 0) + 1;
    if (gained > 0) ctx.stoneFromRubble = (ctx.stoneFromRubble || 0) + gained;
    return true;
  } catch (e) { return false; }
}
function keepKnife(Game, ctx) {
  if (process.env.COMPETENT_KEEP_KNIFE === '0') return; // before/after harness gate
  try {
    if (!knifeNeeded(Game, ctx)) return;
    // VINEBANK (materials-banking 2026-10-14): while the trapper is banking
    // vine+stick for the blind band, the bank has first claim — the knife
    // waits. Counted in ctx for the pilot's telemetry.
    const defer = vinebank.defersCraft(Game, 'stone_knife');
    if (defer) { ctx.vinebankDeferred = (ctx.vinebankDeferred || 0) + 1; ctx.vinebankDeferKnife = (ctx.vinebankDeferKnife || 0) + 1; return; }
    // KNAP FIRST: stone + vine → the universal stone knife. Runs before
    // workTrapline's snare crafts in daily() so the durable knife wins the
    // vine race. The 15% fail is real: materials already consumed by craft().
    if (packMat(Game, 'stone') >= 1 && packMat(Game, 'vine') >= 1) {
      try {
        if (Game.craft('stone_knife')) ctx.knivesKnapped = (ctx.knivesKnapped || 0) + 1;
        else ctx.knapFailed = (ctx.knapFailed || 0) + 1;
      } catch (e) {}
    }
  } catch (e) {}
}
// ARM UP (longsim combat r1 2026-10-12): a competent player arms BEFORE
// fighting. The r1 baseline measured bare-handed fighters: the day-12 player
// had no weapon and an empty pack, and 83% of player deaths were combat —
// mostly wave-1 wild ambushes they couldn't out-DPS (~2/round vs 11-30
// incoming). stone_knife is universal L3 knowledge and a bonus-12 weapon;
// knap one when stone+vine are on hand. gearUp (upkeep) equips it, and
// hasCuttingTool counts an equipped knife — no butchering regression.
function armUp(Game, ctx) {
  try {
    const w = (Game.equippedWeapon && Game.equippedWeapon()) || {};
    if (!w.unarmed) return; // already holding a real weapon
    if (packMat(Game, 'stone') >= 1 && packMat(Game, 'vine') >= 1) {
      // VINEBANK (materials-banking 2026-10-14): the weapon knife waits for
      // the blind band too — the bank has first claim while it is not full.
      const defer = vinebank.defersCraft(Game, 'stone_knife');
      if (defer) { ctx.vinebankDeferred = (ctx.vinebankDeferred || 0) + 1; ctx.vinebankDeferArm = (ctx.vinebankDeferArm || 0) + 1; return; }
      if (Game.craft('stone_knife')) ctx.armedKnife = (ctx.armedKnife || 0) + 1;
      else ctx.armFailed = (ctx.armFailed || 0) + 1;
    }
  } catch (e) {}
}
// STONE RUN (food r6): when the knife needs its stone half, a competent
// trapper makes a DELIBERATE detour to the nearest rubble-choked path —
// roadwork, not luck. (The forage trip's opportunistic clearing only fires
// when a blocked tile surfaces in the trip rotation, which ~never happens:
// 12-seed probe showed rubble=0 everywhere. A real player prioritizing the
// line walks to the rubble on purpose.) Scans travel reach for rubble,
// clears the nearest (a day-part, 40 kcal, 1-3 real stone), walks home.
// Fires at most until stone≥1 — then knifeWantsStone goes false.
function stoneRun(Game, ctx) {
  if (process.env.COMPETENT_KEEP_KNIFE === '0') return; // before/after harness gate
  try {
    if (!knifeWantsStone(Game, ctx)) return;
    const hx = Game.map.px, hy = Game.map.py;
    // 1. known roads first
    let best = nearestRubble(Game);
    // 2. EXPEDITION (food r6): rubble is ~8% of wild tiles and the player
    //    only knows the roads they've walked — the scan above is fog-honest
    //    but blind on most seeds (seed 11: 2 rubble tiles, both far from
    //    haven; the forage trips map the whole neighborhood by day 5). A
    //    real player needing stone walks the unknown: push the frontier
    //    (walkTo hops there honestly, real travel costs and encounter risk),
    //    re-scan at each new ground. Up to 3 pushes/day.
    let pushes = 0;
    while (!best && pushes < 3 && !Game.over && !Game.tbfight) {
      const U = nearestUnknown(Game);
      if (!U) break;
      walkTo(Game, U.x, U.y);
      pushes++;
      ctx.fogSteps = (ctx.fogSteps || 0) + 1;
      if (!Game.over && !Game.tbfight) best = nearestRubble(Game);
    }
    if (Game.over || Game.tbfight) { walkTo(Game, hx, hy); return; }
    if (best) {
      if (clearRubbleForStone(Game, ctx, best.x, best.y))
        ctx.stoneRuns = (ctx.stoneRuns || 0) + 1;
    }
    // walk home whether or not stone was found — never strand the expedition
    walkTo(Game, hx, hy);
  } catch (e) {}
}

// Forage trip that feeds the garden: travel out, forage, travel home. The
// haul comes home as unidentified lumps (prepStash) — sorting, sowing, and
// donating happen as separate honest steps in daily(), not hidden in the trip.
function forageTripSeedFirst(Game, ctx) {
  const s = Game.state.scholar;
  const keepKnifeOn = process.env.COMPETENT_KEEP_KNIFE !== '0';
  try {
    const cands = [];
    for (const tt of (Game.travelTargets() || [])) {
      const t = Game.tileAt(tt.x, tt.y);
      if (!t || t.type === 'haven' || t.type === 'ruin' || (t.stock || 0) <= 0) continue;
      let blocked = false, blockType = null;
      try { const b = Game.travelBlockage(tt.x, tt.y); blocked = !!b; blockType = b && b.blockType; } catch (e) {}
      cands.push({ x: tt.x, y: tt.y, d: tt.d, blocked, blockType, type: t.type, revealed: !!t.revealed });
    }
    // VINE-RICH GROUND (food r6): when vine is the knife's missing half, a
    // competent player heads for the thickets — bushes grow in thickets, and
    // that's player-visible world knowledge (revealed tiles only; the fog
    // keeps its secrets). A vine-rich tile counts as one step nearer.
    const wantVine = keepKnifeOn && knifeWantsVine(Game, ctx);
    // ARMOR-VINE SEEK (journey-deepening r48): the armor need wants the
    // same thicket ground the knife wants. Counted for the run's telemetry
    // (driver ctx IS policy ctx); the trip preference itself is unchanged.
    const armorVine = armorWantsVine(Game, ctx);
    if (armorVine) ctx.armorVineSeekTrips = (ctx.armorVineSeekTrips || 0) + 1;
    // VINEBANK (materials-banking 2026-10-14): a trapper banking vine+stick
    // for the blind band wants the same ground the knife wants — thickets
    // for vine (bush harvests), groves for stick (tree harvests).
    const vbBoost = vinebank.tripBoost(Game);
    const vbWantVine = vbBoost.vine, vbWantStick = vbBoost.stick;
    // STONE-FIRST SORT (food r6): when the knife needs its stone half, a
    // rubble-choked tile IS the destination — route to it deliberately
    // instead of sorting it last. The trip's clearing branch does the work.
    const wantStone = keepKnifeOn && knifeWantsStone(Game, ctx);
    const wantVineBank = wantVine || vbWantVine || armorVine; // the bank wants thickets too, and so does the armor need (r48)
    const deff = (c) => c.d - ((wantVineBank && c.revealed && (c.type === 'thicket' || c.type === 'grove')) ? 1 : 0)
                             - ((vbWantStick && c.revealed && c.type === 'grove') ? 1 : 0);
    cands.sort((a, b) =>
      ((wantStone && a.blockType === 'rubble' ? 0 : 1) - (wantStone && b.blockType === 'rubble' ? 0 : 1)) ||
      (a.blocked - b.blocked) || (deff(a) - deff(b)));
    if (!cands.length) return 0;
    const hx = Game.map.px, hy = Game.map.py;
    // WORKED-OUT PATCH (longsim combat r2 2026-10-11): the nearest stocked
    // tile is usually the one we picked clean yesterday (detail regrows in
    // ~2 days) — the old code foraged it anyway and the trip failed every
    // day, so the policy never gathered wild food OR crafting materials. A
    // competent player steps to another green patch when the forage comes
    // back empty, like the game's own failure line says. Try up to 3.
    let foraged = 0;
    for (const pick of cands.slice(0, 3)) {
      // FIGHT-ASSESS MAP DECLINE (longsim scale-wall r3): the scholar can
      // SEE the monster on the tile (perception) — walk around an unwinnable
      // fight instead of into it. Decline engagement at the map level.
      if (fightAssessOn() && fightAssessSkipTile(Game, ctx, pick.x, pick.y)) continue;
      // W2-DISENGAGE MAP DECLINE (longsim scale-wall r16 arm B, gate
      // COMPETENT_W2DISENGAGE=1): skip visible unarmored top-4 tiles.
      if (w2disengageOn() && w2disengageSkipTile(Game, ctx, pick.x, pick.y)) continue;
      // HONEST TRAVEL (food r6): the old form passed pick.blocked as
      // travelTo's FORCE arg — a blocked path was crossed for free (no
      // 40 kcal, no stone, no card). A real player goes around or does the
      // roadwork. Never force.
      const res = keepKnifeOn
        ? Game.travelTo(pick.x, pick.y)
        : Game.travelTo(pick.x, pick.y, pick.blocked); // legacy: gate-off behavior
      if (Game.over || Game.tbfight) { ctx.tripHomeDetours = (ctx.tripHomeDetours || 0) + walkHome(Game, hx, hy); return 0; }
      if (Game.map.px !== pick.x || Game.map.py !== pick.y) {
        // STONE RUN (food r6): rubble on the path and the knife needs its
        // stone half — do the roadwork (clearRubbleForStone: a day-part,
        // 40 kcal, 1-3 real stone), then walk in. The rubble's stone is why
        // a competent trapper clears paths.
        if (keepKnifeOn && res && res.blockType === 'rubble' && knifeWantsStone(Game, ctx)) {
          if (clearRubbleForStone(Game, ctx, res.x, res.y)) {
            const res2 = Game.travelTo(pick.x, pick.y);
            if (Game.over || Game.tbfight) { ctx.tripHomeDetours = (ctx.tripHomeDetours || 0) + walkHome(Game, hx, hy); return 0; }
            if (Game.map.px !== pick.x || Game.map.py !== pick.y) continue;
          } else continue;
        } else continue;
      }
      let ok = null;
      try { ok = Game.doAction('forage', {}); ctx.forageTrips = (ctx.forageTrips || 0) + 1; } catch (e) {}
      if (ok) { foraged = 1; workTraplineSet(Game, ctx); break; }
    }
    ctx.tripHomeDetours = (ctx.tripHomeDetours || 0) + walkHome(Game, hx, hy);
    return foraged;
  } catch (e) { try { Game.travelTo(Game.map.px, Game.map.py); } catch (e2) {} return 0; }
}

// Donate the haul: identified edible inventory food goes to the pantry.
// (The seed was already sown by trySow; the player keeps a 1-day buffer.)
function donationFoodReady(Game,it) {
  return !!it&&Number.isFinite(it.kcalEach)&&it.kcalEach>0&&
    Number.isFinite(it.units??1)&&(it.units??1)>0&&!it.bonded&&it.edible!==false&&
    it.safe!==false&&!it.needsCooking&&it.foodState!=='in_shell'&&
    !it.diseaseRisk&&!it.poisonRisk&&!it.parasiteRisk&&!Game.isSpoiled(it);
}
// Both donation decisions use physically moved units AND the gift ledger.
// null is the public action's result on success as well as refusal.
function donateSurplus(Game,ctx,options={}) {
  let transferred=0;
  try {
    if(Game.havenStoresAccess&&Game.havenStoresAccess()==='none')return 0;
    const s=Game.state.scholar,inv=s.inventory||[],active=gardenActorGuard(Game,true);
    const cap=Game.kcalCap?Game.kcalCap():2400;
    const keep=options.keepKcal??(process.env.COMPETENT_TRADE_RESERVE==='1'?cap*3:cap);
    const max=options.maxTransfers??Infinity;
    if(!Number.isFinite(keep)||keep<0)return 0;
    for(let i=inv.length-1;i>=0&&transferred<max&&active();i--){
      const it=inv[i];if(!donationFoodReady(Game,it))continue;
      const have=it.units??1;
      const available=inv.reduce((n,item)=>n+(donationFoodReady(Game,item)?item.kcalEach*(item.units??1):0),0);
      const room=Game.pantryCapKcal()-Game.pantryKcal();
      if(!Number.isFinite(room))continue;
      let amount=have;
      if(typeof Game.pantryDonationOptions==='function'){
        const choice=Game.pantryDonationOptions(i);if(!choice.ok)continue;
        amount=Math.min(have,choice.maxUnits,Math.floor(Math.max(0,available-keep)/it.kcalEach));
        if(!Number.isSafeInteger(amount)||amount<=0)continue;
      }else if(available-have*it.kcalEach<keep||room<have*it.kcalEach)continue;
      const kcal=it.kcalEach*amount;
      const vid=Game.villagerId,before=(Game.state.village.gives||{})[vid]||0;
      ctx.donationAttempts=(ctx.donationAttempts||0)+1;
      Game.donateToPantry(i,amount);
      const credited=((Game.state.village.gives||{})[vid]||0)-before;
      const moved=have-(inv.includes(it)?it.units??1:0);
      if(moved===amount&&Math.abs(credited-kcal)<1e-6){
        transferred++;ctx.donated=(ctx.donated||0)+1;
        ctx.donatedKcal=(ctx.donatedKcal||0)+credited;
        ctx._lastGiveDay=s.day||0;
      }else if(moved===0&&credited===0)ctx.donationRefusals=(ctx.donationRefusals||0)+1;
      else throw Error('Donation removal and gift credit disagree');
    }
  }catch(e){
    ctx.donationErrors=(ctx.donationErrors||0)+1;
    (ctx.notes||(ctx.notes=[])).push('donateSurplus: '+e.message);
    console.warn('[policy] donateSurplus: '+e.message);
  }
  return transferred;
}
function donateHaul(Game,ctx) {
  return donateSurplus(Game,ctx);
}

// SORT THE HAUL (bal-survival 2026-10-10): foraging yields unknowns, period —
// identification happens at the camp ritual. An honest player sorts the bag
// at haven after a trip: known plants (and field-clicked ones) become real
// food that can be eaten, sown, or donated. Without this the haul is lumps.
// A villager who KNOWS the plants sorts with you — watching a knower teaches
// (faster than solo field-clicks); solo is the fallback.
function sortHaul(Game, ctx) {
  try {
    if (!Game.atCamp || !Game.atCamp()) return 0;
    const stash = (Game.state.scholar || {}).prepStash || [];
    const hasLumps = stash.some(l => l && l.lump && Object.keys(l.lump).length);
    if (!hasLumps) return 0;
    // best sorter: the roster villager who knows the most plants (background
    // knowledge breaks the chicken-and-egg); solo if nobody knows anything.
    let bestVid = null, bestKnown = 0;
    try {
      const v = Game.state.village || {};
      for (const rid of (v.roster || [])) {
        if (rid === Game.villagerId) continue;
        const known = Game.villagerKnowsPlants ? (Game.villagerKnowsPlants(rid) || []).length : 0;
        if (known > bestKnown) { bestKnown = known; bestVid = rid; }
      }
    } catch (e) {}
    let sorted = 0;
    for (let i = stash.length - 1; i >= 0 && sorted < 3; i--) {
      if (stash[i] && stash[i].lump && Object.keys(stash[i].lump).length) {
        try { Game.sortBag(bestVid, i); sorted++; } catch (e) {}
      }
    }
    if (sorted) ctx.sorted = (ctx.sorted || 0) + sorted;
    return sorted;
  } catch (e) { return 0; }
}

function freeVillagers(Game) {
  try {
    const v = Game.state.village || {};
    const asg = v.assignments || {};
    return (v.roster || []).filter(id => {
      if (id === Game.villagerId) return false;
      if (asg[id]) return false;
      try { const p = Game.getPerson(id); return p && !p.dead; } catch (e) { return true; }
    });
  } catch (e) { return []; }
}

function assignBest(Game, task, occWords) {
  try {
    const v = Game.state.village || {};
    const asg = v.assignments || {};
    if (Object.values(asg).some(a => a && a.task === task)) return false;
    const free = freeVillagers(Game);
    if (!free.length) return false;
    const score = (id) => {
      let s = 0;
      try {
        const p = Game.getPerson(id) || {};
        const occ = (p.formerOccupation || '').toLowerCase();
        if (occWords.some(w => occ.includes(w))) s += 2;
        if (Game.villagerCompetence) s += Game.villagerCompetence(id, task);
      } catch (e) {}
      return s;
    };
    free.sort((a, b) => score(b) - score(a));
    try { Game.assignTask(free[0], task, { via: 'in-person' }); return true; }
    catch (e) { return false; }
  } catch (e) { return false; }
}

// assignAnother: like assignBest but allows MULTIPLE villagers on the same
// task (the creek crew, not a lone fisher).
// FISH STAFFING FALLBACK (longsim food 2026-10-26, sim-fishfallback-b):
// the old code asked ONLY the top scorer and reported success even when
// they refused (assignTask's {ok:false} was never checked), so one
// refuser — e.g. Rosa Mendez on the trust gate — absorbed every creek
// ask while the creek stayed thin, and ctx.fishStaffed counted refusals
// as staffed slots. Mirror the landed cook fallback (commit 908ad0f12):
// walk down the scored list until someone accepts; a refusal, a null,
// or an exception moves to the next candidate; if nobody accepts, return
// false (no fisher staffed — honest, not forced) and the fish loop breaks
// for that day's remaining slots (same free pool, same answer). Slots
// staffed by a non-top candidate count ctx.fishStaffFallback, mirroring
// ctx.cookStaffFallback. Ties keep roster order (stable sort), as before.
function assignAnother(Game, task, occWords, ctx) {
  try {
    const v = Game.state.village || {};
    const free = freeVillagers(Game);
    if (!free.length) return false;
    const score = (id) => {
      let s = 0;
      try {
        const p = Game.getPerson(id) || {};
        const occ = (p.formerOccupation || '').toLowerCase();
        if (occWords.some(w => occ.includes(w))) s += 2;
        if (Game.villagerCompetence) s += Game.villagerCompetence(id, task);
      } catch (e) {}
      return s;
    };
    free.sort((a, b) => score(b) - score(a));
    for (let ci = 0; ci < free.length; ci++) {
      let res = null;
      try { res = Game.assignTask(free[ci], task, { via: 'in-person' }); }
      catch (e) { res = null; }
      if (res && res.ok) {
        if (ctx && ci > 0 && task === 'fish') ctx.fishStaffFallback = (ctx.fishStaffFallback || 0) + 1;
        return true;
      }
    }
    return false;
  } catch (e) { return false; }
}

// STAFF DEADFALL (gap-batch 14, 2026-11-03): the competent policy never
// assigned the 'deadfall' duty (journey-scale r61-r73: 0 duty lines on
// every seed), so the communal stick/fiber pile only grew by accident
// while arrow and fletching work starved. The duty itself already exists
// in game code (delegateTasks + resolveOneAssignment, stone-duty shape)
// and the sim-deadfall-b layer already proved the staffing shape; this
// ports that shape into the base policy, following the fish crew in
// counterPlay exactly: the same assignAnother walk-down (a refusal moves
// to the next candidate, never forced), the same free-villagers-only
// pool, the same in-person verb. Thresholds are deadfall-b's, unchanged
// (no retune): top up to 2 workers while the communal pile holds fewer
// than 6 sticks. Called after fish and cook in counterPlay, so it takes
// only leftover hands — fish and cook staffing are untouched.
const DEADFALL_PILE_WANT = 6;
const DEADFALL_WANT = 2;
function staffDeadfallDuty(Game, ctx) {
  try {
    if (!Game.playerAtHaven || !Game.playerAtHaven()) return 0;
    const v = Game.state.village || {};
    const have = Object.values(v.assignments || {}).filter(a => a && a.task === 'deadfall').length;
    let sticks = 0;
    try { const st = Game.stashState ? Game.stashState() : null; sticks = (st && st.materials && st.materials.stick) || 0; } catch (e) {}
    // The pile is stocked: the deadfall crew goes back to its day.
    if (sticks >= DEADFALL_PILE_WANT) { if (have) releaseAsks(Game, 'deadfall', 0, ctx); return 0; }
    // The cistern low: free hands are for the water runs (workWater).
    if (process.env.COMPETENT_HEARTH !== '0' && cisternLow(Game)) { if (have) releaseAsks(Game, 'deadfall', 0, ctx); return 0; }
    if (have >= DEADFALL_WANT) return 0;
    let staffed = 0;
    for (let i = have; i < DEADFALL_WANT; i++) {
      if (assignAnother(Game, 'deadfall', ['forager', 'lumberjack', 'carpenter', 'handyman', 'builder', 'farmer', 'gardener'], ctx)) {
        staffed++;
        if (ctx) ctx.deadfallStaffed = (ctx.deadfallStaffed || 0) + 1;
      } else break;
    }
    return staffed;
  } catch (e) { return 0; }
}

// ASK BY WHAT IT BRINGS (w5 2026-12-24, the lead's order): the food hands
// this leader wants (by the pantry, as the creek crew always was) are asked
// for the work the ask card says pays best over what that person brings left
// to themselves (foodStore.js askFoodRead, ownDayRead: the card's own
// figures, nothing else), moved when the card says other work pays them
// better, and sent back to their own day when none does. Work nobody has done
// yet is tried by one person at a time. With no figure for a person's own day
// yet, one tries. Figures are compared as the card prints them, to the
// hundred. The bot reads the card before it asks, as a player would (the lead
// 2026-12-24); COMPETENT_ASK_READ=0 is the old fixed crew at the creek, which
// is also how it plays a version that has no card.
const FOOD_ASKS = ['fish', 'forage', 'hunt'];
const readsAskCard = Game => process.env.COMPETENT_ASK_READ !== '0' && !!Game.askFoodRead;
function foodAskGain(Game, vid, task) {
  const own = Game.ownDayRead(vid), r = Game.askFoodRead(vid, task);
  if (!r || !own || (r.kcal == null && !r.none)) return null; // not known
  const shown = k => Math.round(k / 100);
  return shown(r.none ? 0 : r.kcal) - shown(own.kcal); // none: no fish in the water
}
// opts.keepExtra: people asked beyond the crew are not sent home here (the
// play-loop bot also asks in the evening, playloop.js people()).
function staffFoodByRead(Game, want, ctx, opts) {
  const v = Game.state.village || {};
  const asked = () => Object.keys(v.assignments || {}).filter(id => FOOD_ASKS.includes((v.assignments[id] || {}).task));
  for (const id of asked()) {
    const task = v.assignments[id].task, g = foodAskGain(Game, id, task);
    const best = FOOD_ASKS.map(t => ({ t, g: foodAskGain(Game, id, t) })).filter(x => x.g != null).sort((a, b) => b.g - a.g)[0];
    if (g != null && best.g > g && best.g > 0) {
      const r = Game.assignTask(id, best.t, { via: 'in-person' });
      if (r && r.ok) { ctx.foodAskMoved = (ctx.foodAskMoved || 0) + 1; continue; }
    }
    if (g != null && g < 0) { Game.assignTask(id, 'rest', { via: 'in-person' }); ctx.foodAskDropped = (ctx.foodAskDropped || 0) + 1; }
  }
  const extra = asked().map(id => ({ id, g: foodAskGain(Game, id, v.assignments[id].task) || 0 })).sort((a, b) => b.g - a.g).slice(want);
  if (!(opts && opts.keepExtra)) for (const x of extra) Game.assignTask(x.id, 'rest', { via: 'in-person' });
  const picks = [];
  for (const id of freeVillagers(Game)) for (const task of FOOD_ASKS) {
    const g = foodAskGain(Game, id, task);
    if (g != null && g > 0) picks.push({ id, task, g });
  }
  picks.sort((a, b) => b.g - a.g);
  const done = new Set();
  for (const p of picks) {
    if (asked().length >= want) return;
    if (done.has(p.id)) continue;
    const r = Game.assignTask(p.id, p.task, { via: 'in-person' });
    if (r && r.ok) { done.add(p.id); ctx.foodAskByRead = (ctx.foodAskByRead || 0) + 1; }
  }
  // Nobody has a figure for the creek yet: one person tries it.
  const some = (v.roster || []).find(id => id !== Game.villagerId), creek = some && Game.askFoodRead(some, 'fish');
  if (asked().length < want && creek && creek.kcal == null && !creek.none && !asked().some(id => v.assignments[id].task === 'fish')) {
    if (assignAnother(Game, 'fish', ['fisherman', 'fishing guide', 'sailor', 'hunter', 'cook'], ctx)) ctx.foodAskTried = (ctx.foodAskTried || 0) + 1;
  }
}

// opts.noGarden: staff the duties without working the beds (the play-loop
// bot gardens through its own screen, playloop.js garden()).
// COOK_ASK_KCAL: fresh food within 3 days of spoiling that opens a cook ask.
const COOK_ASK_KCAL = 1500;
function counterPlay(Game, ctx, opts) {
  try {
    if (!Game.playerAtHaven || !Game.playerAtHaven()) return;
    const day = (Game.state.scholar || {}).day || 0;
    if ((ctx._cpDay || 0) === day) return;
    ctx._cpDay = day;
    if (!(opts && opts.noGarden)) workGarden(Game,ctx);
    // fishing: the creek crew. Two fishers from day one — the early deficit
    // kills before the garden matures. Three when the pantry is critical.
    // (Three from day one was tried: more exposure killed more than the
    // extra fish saved. Two is the sweet spot.)
    try {
      const v = Game.state.village || {};
      const pantryKcal = ((v.pantry || [])).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0);
      const fishers = Object.values(v.assignments || {}).filter(a => a && a.task === 'fish').length;
      const day = (Game.state.scholar || {}).day || 0;
      const wantFishers = pantryKcal < 15000 ? 3 : (pantryKcal < 30000 || day <= 5) ? 2 : 1;
      const byRead = readsAskCard(Game);
      if (byRead) staffFoodByRead(Game, wantFishers, ctx, opts);
      for (let i = fishers; !byRead && i < wantFishers; i++) {
        if (assignAnother(Game, 'fish', ['fisherman', 'fishing guide', 'sailor', 'hunter', 'cook'], ctx))
          ctx.fishStaffed = (ctx.fishStaffed || 0) + 1;
        else break;
      }
      // The pantry recovered: the crew shrinks back to what it now calls for.
      if (!byRead && fishers > wantFishers) releaseAsks(Game, 'fish', wantFishers, ctx);
    } catch (e) {}
    // STAFF THE SMOKE RACKS (longsim food 2026-10-11): a competent leader
    // puts a cook on duty when fresh food is about to rot. Anyone can work
    // the racks (rough job: 0.80x, 15d); a real preserver
    // (chef/fisherman/farmer/smoker) is preferred and does it properly.
    // Only free villagers: pulling a fisher off the creek to smoke is the
    // player's call, not the bot's.
    // FOOD R8 (longsim food r8 2026-10-12): a second-cook scale-up was tried
    // here (staff 2 when freshKcal > 12000) and KILLED at pilot — 54 cook
    // assignments fired but trajectories were byte-identical (rot 98/76/91/
    // 99% both arms). The bottleneck is game-side (cook 4,000 kcal/day
    // budget + racksFull guard), not staffing. Single cook stands.
    try {
      const v = Game.state.village || {};
      const day = (Game.state.scholar || {}).day || 0;
      const asg = v.assignments || {};
      const hasCook = Object.values(asg).some(a => a && a.task === 'cook');
      let freshKcal = 0;
      for (const it of (v.pantry || [])) {
        const sd = it.spoilDay == null ? 99999 : it.spoilDay;
        if ((it.kcalEach || 0) > 0 && (it.units || 0) > 0 && sd - day <= 3 && sd - day >= 0 && it.foodState !== 'preserved')
          freshKcal += (it.kcalEach || 0) * (it.units || 1);
      }
      // Nothing left at risk (under a third of the line that opened the
      // ask): the cook goes back to their day ("You should rest.", w6
      // 2026-12-18; w13: the bots never released a cook). releaseAsks'
      // COMPETENT_KEEP_ASKS=1 keeps the old cook-forever arm.
      if (hasCook && freshKcal < COOK_ASK_KCAL / 3) releaseAsks(Game, 'cook', 0, ctx);
      if (!hasCook) {
        if (freshKcal > COOK_ASK_KCAL) {
          // STAFFING FALLBACK (longsim food 2026-10-25, sim-stafffallback-b):
          // the old code picked the single highest-preserver free villager
          // and never fell through: on seed 9754 the widening made Rosa
          // Mendez (skill 2) the permanent pick, and she refuses cook duty
          // every time (cook gates at trust 20), so no cook was ever
          // staffed and nothing was ever smoked. Try down the skill list
          // until someone says yes; a refusal moves to the next candidate,
          // and if nobody accepts no cook is staffed (honest, not forced).
          // Ties keep roster order (stable sort), as the old strict-> pick did.
          const cands = freeVillagers(Game).map((id) => {
            let sk = 0;
            try { sk = Game.specialistSkill ? Game.specialistSkill(Game.getPerson(id) || {}, 'preserver') : 0; }
            catch (e) {}
            return { id, sk };
          }).sort((a, b) => b.sk - a.sk);
          for (let ci = 0; ci < cands.length; ci++) {
            let res = null;
            try { res = Game.assignTask(cands[ci].id, 'cook', { via: 'in-person' }); }
            catch (e) { res = null; }
            if (res && res.ok) {
              ctx.cookStaffed = (ctx.cookStaffed || 0) + 1;
              if (ci > 0) ctx.cookStaffFallback = (ctx.cookStaffFallback || 0) + 1;
              break;
            }
          }
        }
      }
    } catch (e) {}
    // STAFF DEADFALL (gap-batch 14): after fish + cook, top up the
    // deadfall crew from leftover free hands (see staffDeadfallDuty).
    try { staffDeadfallDuty(Game, ctx); } catch (e) {}
    // (trap setting now lives in workTrapline, called from daily)
  } catch (e) {}
}

// WORK THE TRAPLINE (longsim combat r2 2026-10-11): traps sat at 0/0 across
// every measured run — the policy "crafts nothing and invents nothing," so
// the whole craft->set->dawn-check trapline (ecology, shyness, uses, rot,
// carcasses) never ran in a 200-day sim. A competent player who knows the
// snare keeps a small trapline: craft what they know (L2+ reliably; L1 blind
// only when materials are plentiful — 35% odds, materials at real risk), set
// it on wild ground, and the dawn check does the rest. Cap: 2 held traps —
// traps are consumed on set and wear out, so this maintains a working line,
// not a stockpile. The old every-3-days setter in counterPlay is folded in
// here (one place, one cadence).
const TRAPLINE_IDS = ['snare', 'deadfall', 'box_trap', 'spring_snare', 'minnow_trap', 'pit_trap'];
// CLEAN THE CATCH (longsim food r5 2026-10-12): trapped carcasses rot in
// ~2 days ("clean it quickly (knife). It rots fast") and the policy never
// cleaned them — seed 11: 31 catches, 0 cleaned, the meat lost (rotted or
// dropped on player death). A competent player with a cutting tool cleans
// the catch at camp (8 ticks each, first rung of the preservation ladder);
// without a knife the carcass sits, honestly.
function cleanCatch(Game, ctx) {
  if (process.env.COMPETENT_CLEAN_CATCH === '0') return; // before/after harness gate
  try {
    const s = Game.state.scholar; if (!s) return;
    const inv = s.inventory || [];
    let stash = [];
    try { stash = (Game.prepStash && Game.prepStash()) || []; } catch (e) {}
    const nInv = inv.filter(i => i && i.foodState === 'carcass').length;
    const nStash = stash.filter(i => i && i.foodState === 'carcass').length;
    if (!nInv && !nStash) return;
    // KNAP FIRST: the dawn catch says "clean it quickly (knife)" and the
    // knifeless message points at the universal stone-knife recipe (L3 for
    // everyone) — a competent trapper holding stone + vine knaps the edge
    // instead of watching dinner rot. Durable craft, lives in the pack.
    if (!Game.hasCuttingTool || !Game.hasCuttingTool()) {
      const have = (m) => inv.filter(i => i && i.material === m).reduce((t, i) => t + (i.units || 0), 0);
      if (have('stone') >= 1 && have('vine') >= 1) {
        try { if (Game.craft('stone_knife')) ctx.knappedKnife = (ctx.knappedKnife || 0) + 1; } catch (e) {}
      }
    }
    if (!Game.hasCuttingTool || !Game.hasCuttingTool()) return; // still knifeless: the carcass sits, honestly
    // THE KITCHEN COUNTER (food r6 2026-10-12): the homecoming pooling moves
    // unprocessed hauls — carcasses included — from the pack to the prep
    // stash. The r5 policy only swept the pack, so trapped carcasses rotted
    // on the counter untouched (53 catches, 0 cleaned on identical seeds).
    // A competent trapper cleans the counter too — same action, same knife.
    try { Game.cleanCarcass(); ctx.cleanedCarcasses = (ctx.cleanedCarcasses || 0) + nInv; } catch (e) {}
    try {
      const m = stash.filter(i => i && i.foodState === 'carcass').length;
      if (m) {
        Game.cleanCarcass(undefined, stash);
        ctx.cleanedCarcasses = (ctx.cleanedCarcasses || 0) + m;
        ctx.cleanedStash = (ctx.cleanedStash || 0) + m;
      }
    } catch (e) {}
  } catch (e) {}
}

// SET THE LINE WHERE YOU STAND (longsim food r5 2026-10-12): the SET half
// of workTrapline never fired — it ran at day-end, when the player is back
// at haven, and setTrap refuses haven tiles. The traps were crafted and
// never set (2 crafts / 0 sets across 200-day sims). A real player sets the
// trap while OUT on the wild tile, right after working it — the dawn check
// visits every tile's traps, so the line works while you sleep elsewhere.
// This is called from forageTripSeedFirst on the foraged tile, one trap per
// outing (the 2-held cap keeps it a working line, not a stockpile).
// Wire fallback: snare wire in hand sets an improvised 2-use snare with no
// recipe knowledge needed (setTrap's honest-tackle path) — a competent
// player finding wire sets it.
function workTraplineSet(Game, ctx) {
  if (process.env.COMPETENT_TRAPLINE_SET === '0') return; // before/after harness gate
  try {
    const s = Game.state.scholar; if (!s) return;
    const pt = Game.playerTile ? Game.playerTile() : null;
    if (!pt || pt.type === 'haven' || pt.type === 'ruin') return;
    const tools = s.tools || [];
    const trap = tools.find(t => t && TRAPLINE_IDS.includes(t.recipeId));
    if (trap) {
      try { const r = Game.setTrap(trap.recipeId); if (r) ctx.trapsSet = (ctx.trapsSet || 0) + 1; } catch (e) {}
      return;
    }
    // no held trap, but wire in the pack? improvise.
    try {
      if (Game.hasItem && Game.hasItem('snare_wire')) {
        const r = Game.setTrap('snare');
        if (r) ctx.trapsWireSet = (ctx.trapsWireSet || 0) + 1;
      }
    } catch (e) {}
  } catch (e) {}
}

function workTrapline(Game, ctx) {
  try {
    const s = Game.state.scholar; if (!s) return;
    const day = s.day || 0;
    if ((ctx._trapDay || 0) === day) return;
    ctx._trapDay = day;
    // CRAFT: restock the line at day-end (in haven). Setting now happens
    // out on the wild tile via workTraplineSet (food r5 fix — see above).
    try {
      const level = (((Game.state.codex || {}).recipes || {}).snare || {}).level || 0;
      if (level >= 1) {
        const tools = s.tools || [];
        const held = tools.filter(t => t && TRAPLINE_IDS.includes(t.recipeId)).length;
        if (held < 2) {
          const inv = s.inventory || [];
          const have = (m) => inv.filter(i => i && i.material === m).reduce((t, i) => t + (i.units || 0), 0);
          const vine = have('vine'), stick = have('stick');
          const matsOk = level >= 2 ? (vine >= 1 && stick >= 1) : (vine >= 3 && stick >= 3); // blind craft: gamble only what you can lose
          if (matsOk) {
            try { const r = Game.craft('snare'); if (r) ctx.trapsCrafted = (ctx.trapsCrafted || 0) + 1; } catch (e) {}
          }
        }
      }
    } catch (e) {}
  } catch (e) {}
}

// GEAR UP (longsim combat lever 2026-10-11): a competent player equips the
// best weapon and armor they own. The sim policy never equipped anything —
// every measured fight was bare-fisted and unarmored, which made the combat
// death share measure naked-fighter lethality instead of the game's curve.
// This only equips what the world already gave (loot, gifts, finds); it
// crafts nothing and invents nothing.
function gearUp(Game, ctx) {
  try {
    const s = Game.state.scholar;
    if (!s) return;
    const eq = s.equipped || {};
    let inv = s.inventory || [];
    const defOf = (it) => (Game.data.items || []).find(d => d.id === (it.itemId || it.id));
    // AMMO AWARENESS (journey-scale r3 2026-10-11): a ranged weapon with no
    // ammo is a stick you hold wrong — the scale harness watched a player
    // strike a Highbeam Deer 34 rounds for 0 damage ("No arrow left" every
    // round) and die. Never equip a dry ranged weapon while a usable one
    // exists; craft arrows when the best weapon is dry; unequip a dry
    // ranged weapon rather than posing with it.
    const ammoOk = (w) => {
      try { if (!w || !w.ammo) return true; return Game.ammoCount(w.ammo) > 0; }
      catch (e) { return true; }
    };
    // WEAPON SLOT ROUTING (fix 2026-10-12): route exactly like the inventory
    // UI (app.js data-equip-w) — isRangedWeapon (range > 1, which INCLUDES
    // spears), not the def's flavor type. The old `w.type === 'ranged'` check
    // sent every spear to 'melee', where equip() refuses it ("That goes on
    // your ranged") — so the policy silently fought bare-fisted with spears
    // in the pack, and ctx.geared counted the failed equip as success.
    const weaponSlot = (def, w) => {
      try {
        const g = typeof globalThis !== 'undefined' ? globalThis : {};
        const Seq = (g.Scattering && g.Scattering.equipment) || (g.S && g.S.equipment);
        if (Seq && typeof Seq.isRangedWeapon === 'function' && Seq.isRangedWeapon(def)) return 'ranged';
      } catch (e) {}
      return (w && w.type === 'ranged') ? 'ranged' : 'melee';
    };
    // Compare the whole owned kit, including what is already worn. Otherwise
    // a weak packed knife both blocks ammo crafting and displaces a better bow.
    const weapons = () => {
      const out = [];
      const add = (it, fromSlot) => {
        const def = it && defOf(it);
        // WEAPON PROFILE, NOT CLASS LABEL (gap audit 2026-11-02, leg 7):
        // same widening as equipment.js equipScore — a tool-class machete
        // carrying a weapon profile counts as a weapon here too.
        if (!def || !def.weapon || (it.units == null ? 1 : it.units) <= 0) return;
        const w = def.weapon || {};
        out.push({ it, fromSlot, w, bonus: w.bonus || 0, slot: weaponSlot(def, w), id: it.itemId || it.id });
      };
      for (const slot of ['melee', 'ranged', 'weapon']) add((s.equipped || {})[slot], slot);
      for (const it of s.inventory || []) add(it, null);
      return out.sort((a, b) => b.bonus - a.bonus);
    };
    let owned = weapons(), best = owned.find(c => ammoOk(c.w));
    const fundedRecipe = c => {
      const recipe = (Game.data.recipes || []).find(r => r.id === c.w.ammo);
      const level = ((((Game.state.codex || {}).recipes || {})[c.w.ammo] || {}).level || 0);
      return recipe && level >= 1 && Object.entries(recipe.materials || {}).every(([m, n]) =>
        (s.inventory || []).filter(it => m === 'bait' ? (it.kcalEach || 0) > 0 : it.material === m)
          .reduce((sum, it) => sum + (it.units || 0), 0) >= n) ? recipe : null;
    };
    const upgrade = owned.find(c => !ammoOk(c.w) && (!best || c.bonus > best.bonus) && fundedRecipe(c));
    if (upgrade && !Game.over && !(Game.inCombat && Game.inCombat())) {
      const bearer = Game.villagerId, recipe = fundedRecipe(upgrade);
      // Preserve the current trap-material banking policy.
      const defer = vinebank.defersCraft(Game, recipe.id);
      if (defer) {
        ctx.vinebankDeferred = (ctx.vinebankDeferred || 0) + 1;
        if (recipe.id === 'arrow') ctx.vinebankDeferArrow = (ctx.vinebankDeferArrow || 0) + 1;
      } else {
        const made = Game.craft(recipe.id);
        if (Game.over || bearer !== Game.villagerId) return;
        if (made) { ctx.ammoCrafts = (ctx.ammoCrafts || 0) + 1; if (recipe.id === 'arrow') ctx.arrowCraft = (ctx.arrowCraft || 0) + 1; }
        owned = weapons(); best = owned.find(c => ammoOk(c.w));
      }
    }
    if (best) {
      let activeSlot = best.fromSlot;
      if (!activeSlot) {
        const index = (s.inventory || []).findIndex(it => it === best.it);
        if (index >= 0) {
          Game.equip(index, best.slot);
          if (((s.equipped || {})[best.slot] || {}).itemId === best.id) {
            ctx.geared = (ctx.geared || 0) + 1; activeSlot = best.slot;
          }
        }
      }
      // The game's public weapon reader uses melee first. Take off the
      // weaker blocker through the same public Take off action as players.
      if (activeSlot === 'ranged' && (s.equipped || {}).melee) Game.unequip('melee');
      if (activeSlot === 'weapon') for (const slot of ['melee', 'ranged']) if ((s.equipped || {})[slot]) Game.unequip(slot);
    } else {
      if (owned.some(c => c.w.ammo)) ctx.dryWeaponDays = (ctx.dryWeaponDays || 0) + 1;
      for (const c of owned) if (c.fromSlot && c.w.ammo && !ammoOk(c.w)) {
        Game.unequip(c.fromSlot); ctx.unarmedDry = (ctx.unarmedDry || 0) + 1;
      }
    }
    inv = s.inventory || [];
    // ARMOR (longsim combat r6 2026-10-12): wear the BEST armor owned, and
    // craft bark armor when the recipe is known. Two blanks closed:
    // (1) the old code equipped the FIRST armor-def item in inventory order
    // only when every armor slot was empty — sims showed a P=2 garment worn
    // over a P=10 bark armor sitting in the pack, never upgrading;
    // (2) the policy never crafted the universally-craftable bark armor
    // (bark 3 + vine 2, no knowledge requirement on the recipe itself —
    // craft() enforces the L1+ knowledge gate, blind L1 attempts are honest
    // 35% fails with materials at risk), so 2/3 sampled seeds fought wave-3
    // — which the design anchors at P=64 — with P~2.
    // Env gate COMPETENT_CRAFT_ARMOR=0 restores the old first-found behavior
    // for before/after measurement.
    const armorCraftOn = process.env.COMPETENT_CRAFT_ARMOR !== '0';
    const protOf = (it) => {
      const def = defOf(it);
      return (def && def.armor) ? (def.armor.protection || 0) : 0;
    };
    const armorSlotFor = (it) => {
      try {
        const def = defOf(it);
        const g = typeof globalThis !== 'undefined' ? globalThis : {};
        const Seq = (g.Scattering && g.Scattering.equipment) || (g.S && g.S.equipment);
        if (Seq && typeof Seq.slotForItem === 'function') {
          const want = Seq.slotForItem(def);
          if (want) return want;
        }
      } catch (e) {}
      return 'armor';
    };
    if (!armorCraftOn) {
      // LEGACY PATH (pre-r6): first armor-def item in inventory order, only
      // when every armor slot is empty. Preserved verbatim for before/after
      // measurement via COMPETENT_CRAFT_ARMOR=0.
      const hasArmor = ['torso', 'armor', 'head', 'body'].some(sl => eq[sl]);
      if (!hasArmor) {
        for (let i = 0; i < inv.length; i++) {
          const def = defOf(inv[i]);
          if (def && def.armor) {
            try { Game.equip(i, 'armor'); ctx.geared = (ctx.geared || 0) + 1; } catch (e) {}
            break;
          }
        }
      }
    } else {
    let wornMax = 0;
    for (const sl of ['torso', 'armor', 'head', 'body']) {
      const cur = eq[sl];
      if (cur) wornMax = Math.max(wornMax, protOf(cur));
    }
    let abestI = -1, abestP = -1;
    for (let i = 0; i < inv.length; i++) {
      const p = protOf(inv[i]);
      if (p > 0 && p > abestP) { abestP = p; abestI = i; }
    }
    if (armorCraftOn && abestP < 20 && wornMax < 20) {
      // HIDE ARMOR (gap-hidecraft 2026-11-03): the armor section only ever
      // crafted bark, and only when nothing decent was worn or owned — so
      // a player who learned hide_armor (handling a hide teaches L1), carried
      // 2 hide + 1 vine in the pack, and already wore bark (P=10) or owned
      // any armor never attempted hide on any day. Hide (P=20) beats anything
      // below 20, so attempt it first, from pack materials only, through the
      // engine's own craft() gates (L1+ knowledge, blind 35% at L1 with
      // materials at risk, a successful blind craft teaching L2). Once per
      // day — blind attempts 3x/day would machine-gun scarce hides — and
      // never on a day the hide layer already tried. Never when hide armor
      // is already owned or worn, and never against the vine bank's claim
      // (VINEBANK=1: hide joins bark as a vine competitor).
      try {
        const sH = Game.state.scholar;
        const day = (sH.day || 0);
        const ownedHide = (sH.inventory || []).concat(Object.values(sH.equipped || {}))
          .some(it => it && ((it.itemId || it.id) === 'hide_armor'));
        const rk = ((Game.state.codex || {}).recipes || {}).hide_armor || {};
        if (!ownedHide && (rk.level || 0) >= 1 && ctx._competentHideCraftDay !== day && ctx.hideCraftDay !== day && !Game.over) {
          const have = (m) => (sH.inventory || []).filter(it => it && it.material === m)
            .reduce((t, it) => t + (it.units || 0), 0);
          const vbDefer = vinebank.defersCraft(Game, 'hide_armor');
          if (vbDefer) { ctx.vinebankDeferred = (ctx.vinebankDeferred || 0) + 1; ctx.vinebankDeferHide = (ctx.vinebankDeferHide || 0) + 1; }
          else if (have('hide') >= 2 && have('vine') >= 1 && Game.craft) {
            ctx._competentHideCraftDay = day;
            ctx.hideArmorCraftAttempts = (ctx.hideArmorCraftAttempts || 0) + 1;
            const made = Game.craft('hide_armor');
            if (made) {
              ctx.hideArmorCrafted = (ctx.hideArmorCrafted || 0) + 1;
              // re-scan: craft() replaced scholar.inventory with a new
              // filtered array — rebind the local before indexing into it.
              inv = Game.state.scholar.inventory || [];
              abestI = -1; abestP = -1;
              for (let i = 0; i < inv.length; i++) {
                const p = protOf(inv[i]);
                if (p > 0 && p > abestP) { abestP = p; abestI = i; }
              }
            }
          }
        }
      } catch (e) {}
    }
    if (armorCraftOn && abestI < 0 && wornMax < 10) {
      // Nothing owned and nothing decent worn: craft bark armor when the
      // recipe is known (handling a villager's bark armor teaches L1) and
      // the materials are on hand. craft() enforces every gate itself.
      try {
        const rk = ((Game.state.codex || {}).recipes || {}).bark_armor || {};
        if ((rk.level || 0) >= 1) {
          const have = (m) => inv.filter(it => it && it.material === m)
            .reduce((t, it) => t + (it.units || 0), 0);
          // VINEBANK (materials-banking 2026-10-14): bark armor eats the whole
          // vine bank (vine 2) — it waits while the trapper is banking.
          const vbDefer = vinebank.defersCraft(Game, 'bark_armor');
          if (vbDefer) { ctx.vinebankDeferred = (ctx.vinebankDeferred || 0) + 1; ctx.vinebankDeferArmor = (ctx.vinebankDeferArmor || 0) + 1; }
          else if (have('bark') >= 3 && have('vine') >= 2 && Game.craft) {
            const made = Game.craft('bark_armor');
            if (made) {
              ctx.barkArmorCrafted = (ctx.barkArmorCrafted || 0) + 1;
              // re-scan: craft() replaced scholar.inventory with a new
              // filtered array — rebind the local before indexing into it.
              inv = Game.state.scholar.inventory || [];
              abestI = -1; abestP = -1;
              for (let i = 0; i < inv.length; i++) {
                const p = protOf(inv[i]);
                if (p > 0 && p > abestP) { abestP = p; abestI = i; }
              }
            }
          }
        }
      } catch (e) {}
    }
    if (abestI >= 0 && abestP > wornMax) {
      try {
        Game.equip(abestI, armorSlotFor(inv[abestI]));
        ctx.geared = (ctx.geared || 0) + 1;
      } catch (e) {}
    }
    } // end armorCraftOn branch
  } catch (e) {}
}

// BEAST TRICKS (longsim combat r5 2026-10-12): the competent policy PLAYS
// monster counters tactically — the Undertale half of the fight. Blank from
// sim-combat-r2: "counters discovered 91–103; policy still doesn't play
// them tactically."
//
// KNOWLEDGE-GATED (Steve: "If you don't know, it doesn't show"): a trick is
// attempted only for a monster type the village has actually learned — fully
// discovered (state.monsterCounters, via trick or beasttricks teaching), or
// hint-revealed in the Monster Codex (slaying a type surfaces counter.hint;
// the player read the carcass entry). Blind types get no tricks.
//
// One attempt per monster per fight; setup-dependent tricks (windup,
// sidestep, recovery) wait for their setup while the policy fights normally
// in between. After the trick fires or proves unavailable, normal fighting
// resumes. Each kind maps to the tb* action checkMonsterCounter observes
// (game.js) — shout / offer_food / wait / move / strike / round_end — so the
// action actually fires the observation.
function beastMidOf(m) { try { return m.monsterId || (m.mdef || {}).id || null; } catch (e) { return null; } }
function beastCounterOf(Game, mid) {
  try {
    const def = ((Game.data || {}).monsters || []).find(d => d && d.id === mid);
    return (def && def.counter) || null;
  } catch (e) { return null; }
}
function beastTrickKnown(Game, mid) {
  // Full discovery (trick performed or taught at haven): nothing to learn,
  // so no trick is wasted.
  try { return !!((Game.state.monsterCounters || {})[mid]); } catch (e) { return false; }
}
function beastHintKnown(Game, mid) {
  // The codex hint IS knowledge: a slain type shows counter.hint (app.js
  // renders it at codex stage 'slain'), and the player read it.
  try {
    if (beastTrickKnown(Game, mid)) return true;
    const e = ((Game.state.codex || {}).monsters || {})[mid];
    return !!(e && e.stage === 'slain');
  } catch (e) { return false; }
}
// Interior free tiles (1..7): grid edges are the flee-by-barrier (by design)
// — stepping on them can end the fight mid-trick.
function beastFreeTiles(Game, f, px, py) {
  const out = [];
  try {
    const occupied = new Set(
      ((f.fighters || []).filter(x => x && x.alive && x.key !== 'p')).map(x => x.mx + ',' + x.my));
    for (let tx = 1; tx <= 7; tx++) for (let ty = 1; ty <= 7; ty++) {
      if (tx === px && ty === py) continue;
      if (occupied.has(tx + ',' + ty)) continue;
      out.push([tx, ty]);
    }
  } catch (e) {}
  return out;
}
// Dodge-step with fallback (journey-landing r128): try every free tile,
// nearest first, skipping the avoid set, and
// accept only a real position change (position check, not the return value
// — tbPlayerMove returns true without moving under the moderator's verb
// block). Returns 'moved' | 'stuck' | 'none': 'none' means no free tile
// outside the avoid set exists at all (the caller continues to the next
// monster's trick, as today); 'stuck' means candidates existed but none
// moved (the caller records it and ends the turn WITHOUT counting the
// trick — the trick didn't happen, so it must not be counted as performed).
// DOOR TILE (journey-landing r145, 2026-11-18): stepping on a door tile
// in combat escapes the fight (game.js FLEE BY DOOR, Steve 2026-10-05) —
// a designed exit, not a move. Fight steps (approach, dodge) must never
// take one by accident: the panel's seed-1234 d9 fight ended 'fled' with
// 4 allies behind because a dodge step landed on the hall door at (4,6).
// Fail-open: a Game without genDetail has no doors to skip.
function isDoorTile(Game, x, y) {
  try {
    if (typeof Game.genDetail !== 'function' || !Game.map) return false;
    const detail = Game.genDetail(Game.map.px, Game.map.py);
    return !!(detail && detail[y] && detail[y][x] === 'door');
  } catch (e) { return false; }
}
// FLEDBAD-PROBE (journey-landing r146, 2026-11-18): sample the
// legacy-outmatched increment site so the run can NAME the firing fight
// (matched to the census fights81 record by day + monster HP). Record-only;
// never throws, never writes game state.
function fledBadSample(ctx, Game, monsters, totalMhp, maxWave, hpPct, pmax) {
  try {
    (ctx.fledBadLog = ctx.fledBadLog || []).push({
      day: (Game.state && Game.state.scholar && Game.state.scholar.day) || null,
      totalMhp: totalMhp, maxWave: maxWave,
      hpPct: Math.round(hpPct * 100) / 100, pmax: pmax,
      mons: (monsters || []).map(function (m) { return { id: m.monsterId || null, hp: m.hp || 0, maxHp: m.maxHp || m.hp || 0 }; }),
    });
  } catch (e) {}
}
// Reachability pre-check (journey-landing r149, 2026-11-20): can the
// scholar actually step onto (cx, cy) this turn? True only when the game
// would accept the move — a path exists and its full terrain cost fits
// inside moveLeft (game.js tbPlayerMove prices the whole path up front
// and refuses "Too far" past it). Fail-open: a Game without findPath /
// tbTerrainCost cannot price the step, so the candidate is attempted as
// today (the r128 stub path).
function beastDodgeReachable(Game, p, cx, cy) {
  try {
    if (typeof Game.findPath !== 'function') return true;
    const path = Game.findPath(p.mx, p.my, cx, cy);
    if (!path || !path.length) return false;
    if (typeof Game.tbTerrainCost !== 'function') return true;
    let cost = 0;
    for (const [tx, ty] of path) cost += Game.tbTerrainCost(tx, ty);
    return cost <= p.moveLeft;
  } catch (e) { return true; }
}
function beastDodgeMove(Game, f, p, px, py, avoid) {
  const cands = beastFreeTiles(Game, f, px, py);
  cands.sort((a, b) =>
    (Math.max(Math.abs(a[0] - px), Math.abs(a[1] - py)) - Math.max(Math.abs(b[0] - px), Math.abs(b[1] - py))) ||
    (a[0] - b[0]) || (a[1] - b[1]));
  let any = false;
  for (const c of cands) {
    if (avoid && avoid.has(c[0] + ',' + c[1])) continue;
    // DOOR-SKIP (r145): a dodge step onto a door tile escapes the fight.
    // Skip before `any` so a doors-only board reads as 'none' (no valid
    // tile), not 'stuck'.
    if (isDoorTile(Game, c[0], c[1])) continue;
    any = true;
    // REACHABILITY (journey-landing r149, 2026-11-20): the panel's
    // seed-1277 d21 fight burned 33 refused moves in one turn — the
    // scholar at (8,8) with 3 squares left tried every free tile 5+
    // away, each refused ("Too far — 3 squares left.", mostly deduped
    // silent). This was the only fight-step helper without the R140
    // budget stop and without a reachability check — closeStep and
    // beastStrikeTarget already carry both. Skip a candidate the
    // scholar cannot reach WITHOUT calling tbPlayerMove, and stop the
    // scan at once when the budget is spent. A hopeless candidate is
    // never attempted, so it is never a refused turn.
    if (p.moveLeft <= 0) break;
    if (!beastDodgeReachable(Game, p, c[0], c[1])) continue;
    if (Game.tbIsPlayerTurn && !Game.tbIsPlayerTurn()) break;
    try {
      const ox = p.mx, oy = p.my;
      Game.tbPlayerMove(c[0], c[1]);
      if (p.mx !== ox || p.my !== oy) return 'moved';
    } catch (e) {}
  }
  return any ? 'stuck' : 'none';
}
// Legacy flee walk + stuck resolution (journey-landing r128).
// The old walk passed the FAR edge tile in one call — tbPlayerMove refuses
// it ("Too far") and the result was ignored, so the scholar stepped nowhere
// for three turns running (fresh-band scan 1208 d29: three identical "Too
// far" steps to (0,4) from (4,4); 1205 d20: two silent self-tile steps at
// (8,0)). Step ONE tile toward the chosen edge, then the two diagonal
// one-steps; accept only a real position change. A moved walk resets the
// stuck count. A turn where no tile is reachable records a stuck turn; at
// 3 consecutive no-progress flee turns on this fight, mark it unfleeable
// and return 'unfleeable' — the caller returns false WITHOUT ending the
// turn, so fight() falls through to tricks/strikes in the same turn (the
// r37 gated-resolution shape, ungated for the legacy path; a real player
// reads the room and fights). Already on the edge, the walk has nowhere
// to step (dx 0) — that is a stuck turn too, not a silent no-op.
// Returns 'moved' | 'stuck' | 'unfleeable'.
function legacyFleeWalk(Game, f, ctx, p, px, py) {
  if (ctx._fleeBlockedFor === f.id) return 'unfleeable';
  const tx = px <= 4 ? 0 : 8;
  const dx = tx > px ? 1 : tx < px ? -1 : 0;
  const gridBefore = (p.mx != null ? p.mx : px) + ',' + (p.my != null ? p.my : py);
  let mapBefore = null;
  try { mapBefore = Game.map.px + ',' + Game.map.py; } catch (e) {}
  const cands = [];
  if (dx) {
    cands.push([px + dx, py]);
    cands.push([px + dx, py + 1]);
    cands.push([px + dx, py - 1]);
  }
  let moved = false;
  for (const [cx, cy] of cands) {
    if (cx < 0 || cx > 8 || cy < 0 || cy > 8) continue;
    if (Game.tbIsPlayerTurn && !Game.tbIsPlayerTurn()) break;
    try {
      const ox = p.mx, oy = p.my;
      Game.tbPlayerMove(cx, cy);
      if (p.mx !== ox || p.my !== oy) { moved = true; break; }
    } catch (e) {}
  }
  if (moved) {
    if (ctx._fleeWalkStuck && ctx._fleeWalkStuck.for === f.id) ctx._fleeWalkStuck.turns = 0;
    return 'moved';
  }
  // No progress: grid AND map unchanged, fight still live. (A door step
  // moves the map — that is progress, not a stuck turn.)
  let gridNow = null, mapNow = null;
  try { gridNow = (p.mx != null ? p.mx : px) + ',' + (p.my != null ? p.my : py); } catch (e) {}
  try { mapNow = Game.map.px + ',' + Game.map.py; } catch (e) {}
  const noProgress = gridNow === gridBefore && mapNow === mapBefore &&
    Game.tbfight && !Game.tbfight.over;
  if (!noProgress) return 'stuck';
  let fst = ctx._fleeWalkStuck;
  if (!fst || fst.for !== f.id) fst = ctx._fleeWalkStuck = { for: f.id, turns: 0 };
  fst.turns += 1;
  ctx.fleeStuckTurns = (ctx.fleeStuckTurns || 0) + 1;
  ctx._fleeWalkStuckAt = { from: [px, py], target: [tx, py] };
  if (fst.turns >= 3) {
    ctx._fleeBlockedFor = f.id;
    ctx.fleeBlocked = (ctx.fleeBlocked || 0) + 1;
    return 'unfleeable';
  }
  return 'stuck';
}
// Close-step with fallback (journey-landing r128): try every tile adjacent
// to the target, nearest first, stepping as far as moveLeft pays (the r6
// rule), accepting only a real position change. This is fight()'s inline
// close path — the generic approach used when no trick fires — which the
// r127 strike fix did NOT cover (that fix was beastStrikeTarget, called
// only from the strike tricks). The probe (stack trace on seed 1209 d13)
// proved the live 4-identical-failed-steps case comes from HERE, not from
// a dodge: the old code picked ONE best adjacent tile, called
// tbPlayerMove once, IGNORED the result, and counted ctx.closed. Returns
// 'moved' | 'stuck' | 'none' (no adjacent tile exists at all).
function closeStep(Game, f, ctx, p, px, py, tmx, tmy) {
  const occupied = new Set(
    f.fighters.filter(x => x.alive && x.key !== 'p').map(x => x.mx + ',' + x.my));
  // DOOR-SKIP (journey-landing r145, 2026-11-18): stepping on a door tile
  // in combat escapes the fight (game.js FLEE BY DOOR, Steve 2026-10-05)
  // — a designed exit, not a move. An approach step must never take it
  // by accident: the panel's seed-1234 d9 fight ended 'fled' with 4 allies
  // behind because the nearest tile adjacent to the monster was the hall
  // door at (4,6) (the step before it, (3,6), failed "No path there.").
  // Skip door tiles when closing; if none remain, 'stuck' lets the caller
  // wait for the monster to come through instead of fleeing by mistake.
  // (The dodge twin of this defect lives in beastDodgeMove — the gallow-
  // deer's move_windup dodge, not the approach, fired the panel's (4,6)
  // step. Both read the shared isDoorTile helper. Fail-open: a Game
  // without genDetail behaves exactly as before.)
  const isDoor = (x, y) => isDoorTile(Game, x, y);
  const cands = [];
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
    if (!dx && !dy) continue;
    const cx = tmx + dx, cy = tmy + dy;
    if (cx < 0 || cx > 8 || cy < 0 || cy > 8) continue;
    if (occupied.has(cx + ',' + cy)) continue;
    cands.push({ cx: cx, cy: cy, dd: Math.max(Math.abs(cx - px), Math.abs(cy - py)) });
  }
  cands.sort((a, b) => a.dd - b.dd);
  if (!cands.length) return 'none';
  for (const c of cands) {
    if (Game.tbIsPlayerTurn && !Game.tbIsPlayerTurn()) break;
    // R140 BUDGET STOP (journey-landing r140): a spent movement budget
    // refuses every tile ("No movement left this turn") — stop trying
    // tiles at once instead of spamming one refusal per candidate (the
    // r139 1168-d20 flag: 42 failed moves). A move that fails for another
    // reason (no path, too far) still tries the next tile.
    if ((p.moveLeft || 0) <= 0) break;
    try {
      // STEP, DON'T TELEPORT (journey-endgame r6 2026-10-12): tbPlayerMove
      // refuses destinations beyond moveLeft ("Too far"). Step as far
      // toward the target as this turn allows instead.
      let dx = c.cx, dy = c.cy;
      const ml = (p.moveLeft || 0);
      if (ml > 0 && typeof Game.findPath === 'function') {
        const path = Game.findPath(px, py, c.cx, c.cy);
        // R149 NO-PATH SKIP (journey-landing r149, 2026-11-20): a
        // candidate with no path at all is refused ("No path there.") —
        // never attempt it. The panel's seed-1277 d25 fight burned 14
        // refused approach steps in two rounds from the walled-in corner
        // (8,8), where findPath returns null for every tile adjacent to
        // the monster. (The dodge twin of this defect was fixed in
        // beastDodgeMove above.)
        if (!path || !path.length) continue;
        if (path.length > ml) {
          const step = path[ml - 1];
          dx = step[0]; dy = step[1];
        }
      }
      // DOOR-SKIP: the step itself may cross a door even when the
      // destination is not one (findPath routes through the hall doors)
      // — check the tile actually stepped on, not just the candidate.
      if (isDoor(dx, dy)) continue;
      const ox = p.mx, oy = p.my;
      Game.tbPlayerMove(dx, dy);
      if (p.mx !== ox || p.my !== oy) return 'moved';
    } catch (e) {}
  }
  return 'stuck';
}
// Strike a chosen target: close the distance first (interior tiles only),
// then strike. Returns 'moved', 'struck', or 'stuck'.
function beastStrikeTarget(Game, f, ctx, p, px, py, tgt, endTurn) {
  try {
    const w = (Game.equippedWeapon && Game.equippedWeapon()) || { range: 1 };
    const tmx = tgt.mx != null ? tgt.mx : 4, tmy = tgt.my != null ? tgt.my : 4;
    const d0 = Math.max(Math.abs(tmx - px), Math.abs(tmy - py));
    if (d0 > (w.range || 1)) {
      const occupied = new Set(
        ((f.fighters || []).filter(x => x && x.alive && x.key !== 'p')).map(x => x.mx + ',' + x.my));
      // FALLBACK (journey-landing r127 2026-11-12): the old code picked ONE
      // best adjacent tile, called tbPlayerMove, and IGNORED the result —
      // a refused move (no path / too far for this turn's movement /
      // destination blocked) still ended the turn as 'moved' and still
      // counted ctx.closed. Next round the positions were unchanged, so
      // the same tile was picked again: seed 1151 d28 vs The Focus Group,
      // three identical failed steps to (6,6), zero strikes while the ally
      // did all the damage. Try EVERY adjacent tile, nearest first, and
      // accept a move only when the scholar's position actually changes
      // (position check, not the return value — tbPlayerMove returns true
      // without moving under the moderator's verb block). A failed move
      // counts nothing; a turn where no tile is reachable is honestly
      // 'stuck', recorded for the analyzer.
      const cands = [];
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
        if (!dx && !dy) continue;
        const cx = tmx + dx, cy = tmy + dy;
        if (cx < 1 || cx > 7 || cy < 1 || cy > 7) continue;
        if (occupied.has(cx + ',' + cy)) continue;
        cands.push([cx, cy, Math.max(Math.abs(cx - px), Math.abs(cy - py))]);
      }
      cands.sort((a, b) => (a[2] - b[2]) || (a[0] - b[0]) || (a[1] - b[1]));
      let moved = false;
      for (const [bx, by] of cands) {
        // Existence-guarded (house pattern, cf. :3816): a harness/fake
        // without tbIsPlayerTurn is NOT "not the player's turn" — break
        // only when the engine says so. (r127 gate: the unguarded form
        // broke the loop before the first move in test-capable-bot's stub
        // Game, which has no tbIsPlayerTurn.)
        if (Game.tbIsPlayerTurn && !Game.tbIsPlayerTurn()) break;
        // R140 BUDGET STOP (journey-landing r140): same shape as
        // closeStep above — a spent budget refuses every tile, so stop
        // at once instead of spamming one refusal per candidate.
        if ((p.moveLeft || 0) <= 0) break;
        // STEP, DON'T TELEPORT (capable bot 2026-10-14): the main strike
        // path got this fix in r6, this one didn't — tbPlayerMove refuses a
        // destination past this turn's movement ("Too far"), so a far trick
        // target was a no-op every turn. Walk as far as moveLeft pays for
        // (terrain priced like tbPlayerMove prices it).
        try {
          let dx = bx, dy = by;
          if (typeof Game.findPath === 'function') {
            const path = Game.findPath(px, py, bx, by);
            // R149 NO-PATH SKIP (journey-landing r149): same defect as
            // closeStep — a candidate with no path is refused ("No path
            // there."); never attempt it. (No panel evidence for this
            // helper yet — the Spool fight's 14 refusals came from
            // closeStep — but the code shape is identical, and the same
            // walled-in corner would scan the same way through a strike
            // trick.)
            if (!path || !path.length) continue;
            if (path.length) {
              let cost = 0, idx = -1;
              for (let i = 0; i < path.length; i++) {
                let c = 1;
                try { c = Game.tbTerrainCost ? Game.tbTerrainCost(path[i][0], path[i][1]) : 1; } catch (e) { c = 1; }
                if (cost + c > (p.moveLeft || 0)) break;
                cost += c; idx = i;
              }
              if (idx >= 0) { dx = path[idx][0]; dy = path[idx][1]; }
            }
          }
          // DOOR-SKIP (r146): the step itself may be a door even when
          // the destination is not one (findPath routes through the hall
          // doors) — check the tile actually stepped on, not just the
          // candidate. tbPlayerMove flees only when the move ENDS on a
          // door tile (game.js FLEE BY DOOR reads the final cell), so
          // the stepped tile is the tile that matters. Mirror of the
          // r145 closeStep guard.
          if (isDoorTile(Game, dx, dy)) continue;
          const ox = p.mx, oy = p.my;
          Game.tbPlayerMove(dx, dy);
          if (p.mx !== ox || p.my !== oy) { moved = true; break; }
        } catch (e) {}
      }
      if (moved) ctx.closed = (ctx.closed || 0) + 1;
      else {
        ctx.stuckTurns = (ctx.stuckTurns || 0) + 1;
        ctx._strikeStuck = { from: [px, py], target: [tmx, tmy] };
      }
      endTurn();
      return moved ? 'moved' : 'stuck';
    }
  } catch (e) {}
  try { Game.tbPlayerStrike(tgt.key); ctx.struck = (ctx.struck || 0) + 1; } catch (e) {}
  if (ctx._dpsRace) ctx._dpsRace.strikes++; // DPS-race assessment (scale-wall r1): count real strikes
  endTurn();
  return 'struck';
}
// Attempt one combat-ability press this turn (gap audit 2026-11-02, leg 1).
// The competent policy used to press only garden buttons: fight() never
// called useAbility, so held combat abilities sat at 0 calls across long
// runs. This cascade presses a held combat button when its condition holds
// and the food cost passes the dinner test (200 kcal kept back for dinner).
// At most one turn-costing press per turn; a refused press costs nothing
// and falls through to tricks/strikes. A spent turn is never followed by a
// second endTurn (double-advance hazard): after a press we end the turn
// ONLY if it is still the player's turn. Turn accounting reads engine
// state, not the press return value — a fizzled press still spent the turn,
// so nothing strikes after it.
function abilityPressPlay(Game, f, ctx, p, endTurn, opts) {
  try {
    if (ctx._abFight !== f) { ctx._abFight = f; ctx._abPressed = {}; }
    const pressed = ctx._abPressed;
    // onlyLosing (build-smallfixes 2026-11-05): run ONLY the losing-control
    // branch (step 4) — used for the pre-eject attempt in fight(), so a held
    // losing-window control gets its window before the 35% flee check fires.
    const live = (f.fighters || []).filter(x => x && x.kind === 'monster' && (x.hp || 0) > 0 && !x.fled);
    if (!live.length) return false;
    const hpPct = (p.hp || 0) / Math.max(1, p.maxHp || p.hp || 1);
    const losing = hpPct < 0.5;
    const totalMaxHp = live.reduce((s, m) => s + (m.maxHp || m.hp || 0), 0);
    const nontrivial = totalMaxHp >= 40 || live.length >= 2 || losing;
    const scholar = (Game.state || {}).scholar || {};
    const DINNER_RESERVE = 200;
    const tryPress = (aid, act) => {
      try {
        if (!Game.hasAbility(aid)) return false;
        const def = ((Game.data || {}).abilities || []).find(a => a.id === aid);
        const action = def && (def.actions || []).find(a => a.id === act);
        if (!action) return false;
        const avail = Game._actionAvailable(aid, action);
        if (!avail || !avail.ok) return false;
        if ((scholar.kcal || 0) - ((action.cost || {}).kcal || 0) < DINNER_RESERVE) return false;
        const ok = Game.useAbility(aid, act);
        const pf = Game.tbFighter ? Game.tbFighter('p') : p;
        if (pf && pf.acted) {
          if (ok) { ctx.abilityPresses = ctx.abilityPresses || {}; ctx.abilityPresses[aid] = (ctx.abilityPresses[aid] || 0) + 1; }
          if (Game.tbfight && !Game.tbfight.over && Game.tbIsPlayerTurn()) endTurn();
          return true;
        }
        if (!Game.tbfight || Game.tbfight.over || !Game.tbIsPlayerTurn()) return true;
        return false;
      } catch (e) { return false; }
    };
    const onlyLosing = !!(opts && opts.onlyLosing);
    // 0. Worn keepsake actions (2026-11-14; kinfirst 2026-11-11: useAbility
    // ran 1,019 times, 0 with a keepsake, because tryPress only knows held
    // abilities). Each is once per fight; press one when the game's own
    // plain-sense test says this is the moment (Game.keepsakeActionWanted,
    // the test villagers use on their turn). Same dinner reserve.
    try {
      const kacts = (Game.keepsakeActivatables ? Game.keepsakeActivatables() : []) || [];
      for (const ka of kacts) {
        if (!ka || !ka.available || !Game.keepsakeActionWanted || !Game.keepsakeActionWanted(ka.actionId, p)) continue;
        if ((scholar.kcal || 0) - ((ka.cost || {}).kcal || 0) < DINNER_RESERVE) continue;
        const ok = Game.useAbility('keepsake', ka.actionId);
        const pf = Game.tbFighter ? Game.tbFighter('p') : p;
        if (ok) { ctx.abilityPresses = ctx.abilityPresses || {}; ctx.abilityPresses['keepsake.' + ka.actionId] = (ctx.abilityPresses['keepsake.' + ka.actionId] || 0) + 1; }
        if (pf && pf.acted) {
          if (Game.tbfight && !Game.tbfight.over && Game.tbIsPlayerTurn()) endTurn();
          return true;
        }
        if (!Game.tbfight || Game.tbfight.over || !Game.tbIsPlayerTurn()) return true;
      }
    } catch (e) { ctx.policyErrors = (ctx.policyErrors || 0) + 1; }
    // 1. Turncoat: split a multi-monster fight before anything else.
    if (!onlyLosing && live.length >= 2 && tryPress('turncoat', 'persuade')) return true;
    // 2. Losing: rally first.
    if (!onlyLosing && losing && tryPress('war_cry', 'bellow')) return true;
    // 3. Bird strike once per fight, on non-trivial fights only — never
    // spend 60 kcal of birds on a lone hummice.
    if (!onlyLosing && !pressed.bird_strike && nontrivial && tryPress('bird_strike', 'call')) { pressed.bird_strike = 1; return true; }
    // 4. Losing: buy space with a control action, first available.
    // pocket_sand is once per fight (build-smallfixes 2026-11-05): one press
    // buys the 2-round blind; later losing turns must strike, move, or flee
    // — no sand-spam loop (the rage-loop failure shape, trickcensus).
    if (losing) {
      if (!pressed.pocket_sand && tryPress('pocket_sand', 'throw_sand')) { pressed.pocket_sand = 1; return true; }
      if (tryPress('freeze_tag', 'tag')) return true;
      if (tryPress('fear_aura', 'loom')) return true;
    }
    // 5. Winning and non-trivial: press the advantage.
    if (!onlyLosing && !losing && nontrivial && tryPress('rage', 'unleash_rage')) return true;
    return false;
  } catch (e) { return false; }
}
// Attempt one beast trick this turn. Returns true when the turn is consumed.
function beastTrickPlay(Game, f, ctx, p, endTurn) {
  try {
    if (ctx._btFight !== f) { ctx._btFight = f; ctx._btTried = {}; ctx._btSeq = {}; }
    const tried = ctx._btTried, seq = ctx._btSeq;
    const px = p.mx != null ? p.mx : 4, py = p.my != null ? p.my : 4;
    const live = (f.fighters || []).filter(x => x && x.kind === 'monster' && (x.hp || 0) > 0 && !x.fled);
    const markTypeTried = (mid) => { for (const x of live) { if (beastMidOf(x) === mid) tried[x.key] = 1; } };
    for (const m of live) {
      const mid = beastMidOf(m);
      if (!mid || tried[m.key]) continue;
      const ctr = beastCounterOf(Game, mid);
      if (!ctr || !ctr.kind) { tried[m.key] = 1; continue; }
      // Knowledge gate: the trick is attempted for KNOWN counters — fully
      // discovered (state.monsterCounters) OR hint-revealed (codex 'slain':
      // the player read the carcass entry). Fully-known tricks still pay
      // mechanically (the shout scatters, the sidestep dodges) — a competent
      // player USES a known trick, not just discovers it. Blind types get
      // no tricks.
      if (!beastHintKnown(Game, mid)) continue;
      const kind = ctr.kind;
      const trickDone = () => { ctx.beastTricks = (ctx.beastTricks || 0) + 1; };
      // --- instant tricks: no setup, one action ---
      if (kind === 'shout') {
        // hummice / belltoad: the bellow IS the trick (scatters the choir).
        tried[m.key] = 1;
        try { Game.tbPlayerShout(); } catch (e) {}
        trickDone();
        return true;
      }
      if (kind === 'offer_food') {
        // lockpick_raccoon: buy it off. One bribe per raccoon.
        const inv = (((Game.state || {}).scholar || {}).inventory) || [];
        const hasFood = inv.some(i => i && (i.units || 0) > 0 && (i.kcalEach || 0) > 0);
        tried[m.key] = 1;
        if (hasFood) { try { Game.tbPlayerOfferFood(); } catch (e) {} trickDone(); }
        return true;
      }
      if (kind === 'wait') {
        // heckler / moderator: silence is the verb it can't moderate.
        // tbPlayerWait auto-advances — never endTurn after it.
        tried[m.key] = 1;
        try { Game.tbPlayerWait(); } catch (e) {}
        trickDone();
        return true;
      }
      // --- move tricks ---
      if (kind === 'move_windup') {
        // MOVE while it winds up, don't stare. The windup is the setup.
        if (!m.telegraph) continue;
        const cells = (m.telegraph && Array.isArray(m.telegraph.cells)) ? m.telegraph.cells : [];
        const avoid = new Set(cells.map(c => c.cx + ',' + c.cy));
        // R128 DODGE-FALLBACK: the old code picked ONE tile and ignored the
        // move result — the scan shows the same dodge refused four turns
        // running (1209 d13: (8,0)->(5,3) "No path there." x3 + silent).
        // Try every free tile, nearest first; count the trick only when the
        // scholar actually moves.
        const dm = beastDodgeMove(Game, f, p, px, py, avoid);
        if (dm === 'none') { tried[m.key] = 1; continue; }
        tried[m.key] = 1;
        if (dm === 'moved') trickDone();
        else { ctx.dodgeStuckTurns = (ctx.dodgeStuckTurns || 0) + 1; ctx._dodgeStuck = { kind: 'move_windup', from: [px, py], monster: m.key }; }
        endTurn();
        return true;
      }
      if (kind === 'move_x2') {
        // Dodge on two consecutive rounds — the sequence IS the trick.
        // ctr.vary (review_drone): never the same net direction twice.
        // ctr.tiles (warranty_caller): cover N tiles this turn.
        const need = (ctr.tiles | 0) || 1;
        const st = seq[m.key] || (seq[m.key] = { n: 0, dir: null, round: -1 });
        if (st.n > 0 && f.round !== st.round + 1) { st.n = 0; st.dir = null; } // sequence broken
        const cands = beastFreeTiles(Game, f, px, py);
        // deterministic: farthest from the beast first, then low coords
        cands.sort((a, b) =>
          (Math.max(Math.abs(b[0] - m.mx), Math.abs(b[1] - m.my)) -
           Math.max(Math.abs(a[0] - m.mx), Math.abs(a[1] - m.my))) ||
          (a[0] - b[0]) || (a[1] - b[1]));
        let pick = null;
        for (const c of cands) {
          // DOOR-SKIP (journey-landing r146, 2026-11-18): the trick move
          // ends ON the picked tile — a door tile would flee the fight
          // (game.js FLEE BY DOOR). Skip door-tile picks outright (same
          // class as the r145 closeStep/beastDodgeMove fix).
          if (isDoorTile(Game, c[0], c[1])) continue;
          let path = null;
          try { path = Game.findPath(px, py, c[0], c[1]) || []; } catch (e) { continue; }
          if (path.length < need) continue;
          let cost = 0;
          try { cost = path.reduce((s, t) => s + Game.tbTerrainCost(t[0], t[1]), 0); } catch (e) { continue; }
          if (cost <= 0 || cost > (p.moveLeft || 0)) continue;
          const dir = Math.sign(c[0] - px) + ',' + Math.sign(c[1] - py);
          if (ctr.vary && st.dir && dir === st.dir) continue;
          pick = [c[0], c[1], dir]; break;
        }
        if (!pick) { tried[m.key] = 1; delete seq[m.key]; continue; }
        try { Game.tbPlayerMove(pick[0], pick[1]); } catch (e) {}
        st.n += 1; st.dir = pick[2]; st.round = f.round;
        trickDone();
        if (st.n >= 2) { tried[m.key] = 1; delete seq[m.key]; }
        endTurn();
        return true;
      }
      if (kind === 'sidestep') {
        // Step OFF the lane: must be IN it to leave it. The telegraph is
        // the setup; without one, fight normally and check again later.
        const tg = m.telegraph;
        const cells = tg && Array.isArray(tg.cells) ? tg.cells : null;
        if (!cells || !cells.length) continue;
        if (!cells.some(c => c.cx === px && c.cy === py)) continue;
        const lane = new Set(cells.map(c => c.cx + ',' + c.cy));
        // R128 DODGE-FALLBACK: same shape as move_windup — try every free
        // tile outside the lane, count the trick only on a real move.
        const dm = beastDodgeMove(Game, f, p, px, py, lane);
        if (dm === 'none') { tried[m.key] = 1; continue; }
        tried[m.key] = 1;
        if (dm === 'moved') trickDone();
        else { ctx.dodgeStuckTurns = (ctx.dodgeStuckTurns || 0) + 1; ctx._dodgeStuck = { kind: 'sidestep', from: [px, py], monster: m.key }; }
        endTurn();
        return true;
      }
      if (kind === 'keep_distance') {
        // End the turn AT the trick's distance — no farther. The DISENGAGE
        // rule (game.js tbEndCheck) ends fights vs non-chasers beyond their
        // reach, and it runs BEFORE the round_end counter observation: backing
        // off to the far corner "works" but the trick never registers. The
        // honest play is exactly `need` tiles out.
        // (Engine tension, documented in evidence: bright_idea needs 3 but
        // disengages past 2 — the trick is still the right survival play, it
        // just can't discover via round_end while disengage fires first.)
        const need = (ctr.tiles | 0) || 3;
        const d = Math.max(Math.abs(m.mx - px), Math.abs(m.my - py));
        tried[m.key] = 1;
        let kdMoved = (d === need); // already at the trick's distance: no move needed
        if (d !== need) {
          const cands = beastFreeTiles(Game, f, px, py);
          // prefer exactly `need` tiles out; fall back to closest to it
          cands.sort((a, b) => {
            const da = Math.abs(Math.max(Math.abs(a[0] - m.mx), Math.abs(a[1] - m.my)) - need);
            const db = Math.abs(Math.max(Math.abs(b[0] - m.mx), Math.abs(b[1] - m.my)) - need);
            return (da - db) || (a[0] - b[0]) || (a[1] - b[1]);
          });
          // R128 DODGE-FALLBACK: the old loop broke after the FIRST
          // affordable candidate's move attempt regardless of result — a
          // refused move still counted the trick. Break only on a real
          // position change; try the next candidate otherwise.
          for (const c of cands) {
            // DOOR-SKIP (journey-landing r146, 2026-11-18): the
            // keep-distance move ends ON the picked tile — a door tile
            // would flee the fight (game.js FLEE BY DOOR). Skip
            // door-tile picks outright (same class as the r145
            // closeStep/beastDodgeMove fix).
            if (isDoorTile(Game, c[0], c[1])) continue;
            let path = null;
            try { path = Game.findPath(px, py, c[0], c[1]) || []; } catch (e) { continue; }
            if (!path.length) continue;
            let cost = 0;
            try { cost = path.reduce((s, t) => s + Game.tbTerrainCost(t[0], t[1]), 0); } catch (e) { continue; }
            if (cost <= 0 || cost > (p.moveLeft || 0)) continue;
            if (Game.tbIsPlayerTurn && !Game.tbIsPlayerTurn()) break;
            try {
              const ox = p.mx, oy = p.my;
              Game.tbPlayerMove(c[0], c[1]);
              if (p.mx !== ox || p.my !== oy) { kdMoved = true; break; }
            } catch (e) {}
          }
          if (!kdMoved) { ctx.dodgeStuckTurns = (ctx.dodgeStuckTurns || 0) + 1; ctx._dodgeStuck = { kind: 'keep_distance', from: [px, py], monster: m.key }; }
        }
        if (kdMoved) trickDone();
        endTurn();
        return true;
      }
      // --- strike tricks: the strike itself is the observation ---
      if (kind === 'strike_lead' || kind === 'strike_windup' || kind === 'strike_recovery' ||
          kind === 'strike_first' || kind === 'strike_nonhead' || kind === 'fresh_weapon') {
        let tgt = m;
        if (kind === 'strike_lead') {
          // the lead is the first-spawned of its type (counterIsLead logic)
          const same = live.filter(x => beastMidOf(x) === mid);
          tgt = same[0];
          let li = (f.fighters || []).indexOf(tgt);
          for (const x of same) {
            const xi = (f.fighters || []).indexOf(x);
            if (xi < li) { tgt = x; li = xi; }
          }
        } else if (kind === 'strike_windup') {
          if (!m.telegraph) continue; // hit it WHILE it folds
        } else if (kind === 'strike_recovery') {
          // the window: discharged and no new windup yet
          if (!m._counterDischarged || m.telegraph) continue;
        } else if (kind === 'strike_first') {
          if (((f._counterStrikes | 0) !== 0)) { tried[m.key] = 1; continue; }
          if (m.urWalkout) { tried[m.key] = 1; continue; } // behind the picket line: untargetable
        } else if (kind === 'strike_nonhead') {
          const same = live.filter(x => beastMidOf(x) === mid);
          tgt = same.find(x => ((x.segmentIndex | 0) > 0)) || m;
        } else if (kind === 'fresh_weapon') {
          // the understudy must have SEEN a weapon already: the trick is
          // the mid-fight SWITCH, not the opener. usSeen is keyed by the
          // strike-time weapon name (def.name — equip() writes that).
          const seen = (m.usSeen && Object.keys(m.usSeen)) || [];
          if (!seen.length) { tried[m.key] = 1; continue; }
          let cur = 'your hands';
          try { cur = (Game.equippedWeapon() || {}).name || cur; } catch (e) {}
          if (seen.indexOf(cur) >= 0) {
            const inv = (((Game.state || {}).scholar || {}).inventory) || [];
            const defs = ((Game.data || {}).items || []);
            let sw = -1, swSlot = null, wantName = null;
            for (let i = 0; i < inv.length; i++) {
              const it = inv[i]; if (!it) continue;
              const def = defs.find(d => d && d.id === (it.itemId || it.id));
              if (!def || def.class !== 'weapon') continue;
              const nm = def.name || 'weapon';
              if (seen.indexOf(nm) >= 0) continue;
              const wr = def.weapon || {};
              // weapon_split (equipment.js): range > 1 -> ranged slot.
              // equippedWeapon() reads melee first, so a ranged switch needs
              // the melee slot cleared or the strike still uses the old one.
              swSlot = (((wr.range || 1) > 1 || wr.type === 'ranged') ? 'ranged' : 'melee');
              sw = i; wantName = nm; break;
            }
            if (sw < 0) { tried[m.key] = 1; continue; } // no fresh weapon: unavailable
            try { if (swSlot === 'ranged') Game.unequip('melee'); } catch (e) {}
            try { Game.equip(sw, swSlot); } catch (e) {}
            let after = cur;
            try { after = (Game.equippedWeapon() || {}).name || after; } catch (e) {}
            if (after !== wantName) { tried[m.key] = 1; continue; } // switch failed: unavailable
          }
          // else: the current weapon is already fresh to it — strike as-is
        }
        const r = beastStrikeTarget(Game, f, ctx, p, px, py, tgt, endTurn);
        if (r === 'struck') { markTypeTried(mid); trickDone(); }
        return true;
      }
      // Unknown kind: never loop on it.
      tried[m.key] = 1;
    }
  } catch (e) {}
  return false;
}

// ---------- DPS-RACE FIGHT ASSESSMENT (longsim scale-wall r1 2026-10-13) ----------
// A competent player gauges the DAMAGE RACE after a couple of exchanges —
// not the HP pool, the race. The old logic fled only at HP thresholds (35%
// mid-fight, 50% at fight start): the raccoon replay (sim-combat-r1) showed
// 11 rounds at ~1 dealt/round vs 13–16 taken, flee firing at <30% HP = death
// mid-retreat. The fight was unwinnable from round 1 but the policy never
// evaluated the race.
//
// MEASURED, not card-read: every 2 player-turns (windows at turns 3,5,7,9)
// the policy compares strike-normalized dealt damage against the player-HP
// drop over the window and projects rounds-to-kill vs rounds-to-die. Two
// consecutive lost-race windows = conviction = disengage WHILE HP IS HIGH,
// walking to the edge (flee-by-barrier) while the walk is still survivable.
// Strike-normalized so beast-trick turns don't dilute the offense read;
// healing reads as less-taken (a deliberate stay-bias: a player with
// answers stays). Skipped when the player isn't striking (flyers circling
// overhead), when incoming damage is gentle, or when the fight is nearly
// over — the assessment decides fights early, never mid-grind.
// Env gate COMPETENT_DPS_RACE=1 opts IN (default OFF — killed at pilot
// 2026-10-13, see evidence/2026-10-13/sim-scale-wall-r1.md). Kept as a
// documented experiment: the assessment instrument is sound and the
// barrier push is the engine-honest exit, but the combination is harmful
// (median 69→28d) — fleeing must be DIRECTIONAL (toward haven/safety),
// not just "nearest edge". Future work can re-arm this gate.
function dpsRaceOn() { return process.env.COMPETENT_DPS_RACE === '1'; }
function dpsRaceInit(ctx) {
  ctx._dpsRace = { turn: 0, snapTurn: 0, strikes: 0, snapStrikes: 0, snapDealt: 0, snapPhp: 0, lostStreak: 0 };
}
// Cumulative damage dealt to fighters still in the fight (fled excluded).
function dpsRaceDealt(Game, f) {
  let dealt = 0;
  try {
    for (const x of (f.fighters || [])) {
      if (!x || x.kind !== 'monster' || x.fled) continue;
      dealt += Math.max(0, (x.maxHp || x.hp || 0) - (x.hp || 0));
    }
  } catch (e) {}
  return dealt;
}
function dpsRaceRemaining(Game, f) {
  let hp = 0;
  try {
    for (const x of (f.fighters || [])) {
      if (!x || x.kind !== 'monster' || x.fled || (x.hp || 0) <= 0) continue;
      hp += x.hp;
    }
  } catch (e) {}
  return hp;
}
// Returns flee()'s value when the race is lost with conviction, null
// otherwise. `flee` is the policy's own flee closure (edge walk + end turn).
function dpsRaceAssess(Game, f, ctx, p, flee) {
  if (!dpsRaceOn()) return null;
  const st = ctx._dpsRace;
  if (!st) return null;
  st.turn += 1;
  if (st.turn === 1) { // baseline snapshot at fight start
    st.snapDealt = dpsRaceDealt(Game, f);
    st.snapPhp = p.hp || 0;
    st.snapStrikes = st.strikes;
    st.snapTurn = 1;
    return null;
  }
  if (st.turn !== 3 && st.turn !== 5 && st.turn !== 7 && st.turn !== 9) return null;
  const dealtNow = dpsRaceDealt(Game, f);
  const phpNow = p.hp || 0;
  const dealtDelta = Math.max(0, dealtNow - st.snapDealt);
  const strikesDelta = st.strikes - st.snapStrikes;
  const takenDelta = Math.max(0, st.snapPhp - phpNow);
  const turnsDelta = Math.max(1, st.turn - st.snapTurn);
  st.snapDealt = dealtNow; st.snapPhp = phpNow;
  st.snapStrikes = st.strikes; st.snapTurn = st.turn;
  ctx.dpsWindows = (ctx.dpsWindows || 0) + 1;
  if (strikesDelta < 1) return null; // not engaging (flyers overhead) — unmeasured
  const takenPerTurn = takenDelta / turnsDelta;
  if (takenPerTurn < 3) { st.lostStreak = 0; return null; } // gentle incoming — no conviction either way
  const dealtPerStrike = dealtDelta / strikesDelta;
  const remaining = dpsRaceRemaining(Game, f);
  const roundsToKill = remaining / Math.max(0.5, dealtPerStrike);
  const roundsToDie = phpNow / Math.max(0.5, takenPerTurn);
  if (roundsToKill <= 4) return null; // nearly over — finish it
  if (roundsToDie < roundsToKill * 1.3) {
    st.lostStreak += 1;
    if (st.lostStreak >= 2) {
      ctx.dpsFled = (ctx.dpsFled || 0) + 1;
      ctx.dpsFledDetail = {
        turn: st.turn,
        dealtPerStrike: +dealtPerStrike.toFixed(1),
        takenPerTurn: +takenPerTurn.toFixed(1),
        roundsToKill: +roundsToKill.toFixed(1),
        roundsToDie: +roundsToDie.toFixed(1),
        php: Math.round(phpNow),
      };
      if (!ctx.dpsFledFirstDetail) ctx.dpsFledFirstDetail = Object.assign({}, ctx.dpsFledDetail);
      return flee();
    }
    return null;
  }
  st.lostStreak = 0;
  return null;
}

//
// DIRECTIONAL FLEE (longsim scale-wall r2 2026-10-13): fleeing must be
// DIRECTIONAL — toward haven/safety, judging the destination — not "nearest
// edge". r1's barrier push extracted scholars from fights (player combat
// deaths 34→14) but pushed through the NEAREST edge, stranding hurt, hungry
// scholars on unknown nodes (monster deaths 16→25, starvation 9→13; the
// seed-44 trace: a day-25 scholar pushed (4,4)→(3,4)→(2,4) AWAY from haven
// and starved the same day). Standing ground near haven beats pushing
// outward.
//
// Env gate COMPETENT_DIRECTIONAL_FLEE=1 opts IN (default OFF). Orthogonal
// to COMPETENT_DPS_RACE: with only this gate on, the disengage triggers are
// the new-fight outmatched assessment and the legacy 35%-HP threshold —
// both funnel through flee(), which now picks the havenward exit. The DPS
// instrument stays inert unless its own gate is also set.
//
function dirFleeOn() { return process.env.COMPETENT_DIRECTIONAL_FLEE === '1'; }
// CONSUMED-PUSH VERIFICATION (journey deepening r16 -> shared port r36):
// tbBarrierExit returns TRUE for pushes CONSUMED without exiting (sealed
// barrier holds, world edge, stasis). Gate off = legacy block, byte-identical.
// Gate on = only count a push as a flee when it actually exits the fight;
// on a consumed push, mark the fight unfleeable so the policy fights it
// out instead of hammering the barrier and spamming barrier say-lines.
function exitVerifiedFleeOn() { return process.env.COMPETENT_EXIT_VERIFIED_FLEE === '1'; }
// FLEE REPAIR (longsim scale-onramp 2026-11-04, arm sim-fleerepair-a):
// repairs the DIRECTIONAL branch only (the legacy branch is untouched):
// (1) a barrier push consumed without exiting marks the fight unfleeable,
// (2) a flee step that moves nowhere falls through to a strike when a
// monster is in range instead of ending the turn, (3) 3 consecutive
// zero-progress flee turns mark the fight unfleeable (the legacy stuck
// resolution, extended to the branch that actually runs). Gate off =
// directional branch byte-identical to before.
function fleeRepairOn() { return process.env.COMPETENT_FLEE_REPAIR === '1'; }
// IN-FIGHT RECOVERY (winnability staying 2026-11-05, arm sim-stayrecover-a):
// a hurt fighter eats from the day ration they carry (Game.tbEatRations:
// 250 kcal -> +25 HP, costs the action). Gate off = the eat block below
// never runs (byte-identical). Gate on = eat when hurt (<50% HP), a
// monster is in weapon range, the weakest living monster is not one
// strike from death (>50 HP), and the pack holds >= 100 kcal. Flee
// (incl. the <35% eject and the DPS race) and ability/trick play still
// outrank eating — a fighter who can flee, flees.
function recoverOn() { return process.env.COMPETENT_RECOVER === '1'; }
// APPROACH FALLBACK (longsim scale-onramp 2026-11-04, arm sim-approachfall-b):
// mirrors the flee repair for the CLOSE THE DISTANCE path, which has no
// blocked-step fallback today — a step whose path is blocked ("No path
// there.") re-issues identically every turn until the fighter dies
// without a blow (fleerepair confirm: 5 fights, 34 turns). Gate on:
// (1) 3 consecutive zero-movement approach steps mark the fight
// approach-blocked, (2) a blocked fight first re-picks a different
// adjacent tile with a real findPath route, (3) with no reachable
// adjacent tile it WAITS (tbPlayerWait auto-advances; never endTurn
// after it) so the monster's turn can change the geometry, re-probing
// the step after 5 frozen waits. Strike-anyway is NOT a fallback:
// striking out of range is a documented no-op (see CLOSE THE DISTANCE).
// A monster-geometry change resets the state (fresh geometry = fresh
// attempts). Gate off = approach block byte-identical to before.
function approachFallbackOn() { return process.env.COMPETENT_APPROACH_FALLBACK === '1'; }
// Monster-geometry signature for the approach fallback: positions of
// live monsters in the fight. A change means the blocked geometry may
// have opened, so the fallback state resets and approach is retried.
function approachMonsterSig(f) {
  try {
    return (f.fighters || []).filter(function (x) { return x && x.kind === 'monster' && x.alive; })
      .map(function (x) { return (x.key || '?') + ':' + x.mx + ',' + x.my; }).sort().join('|');
  } catch (e) { return ''; }
}

// Haven sits at the 9x9 center (game.js: hx=4, hy=4).
const DIR_FLEE_HAVEN = { x: 4, y: 4 };

// Score one exit direction from node (mpx,mpy). Returns null when the push
// would leave the known world (the engine refuses those — "The known world
// ends here" — and burns the turn). Higher is better:
//   +10 push lands ON haven (engine: HAVEN IS SAFE — even the relentless
//       give up at the gate; the chase ends, the fight ends)
//   +4  havenward (destination strictly closer to haven)
//   +1  lateral (same distance from haven)
//   -2  away from haven (the r1 failure mode)
//   +2  destination known (visited or shared — fog-of-war honest)
//   -6  destination monster-active (don't trade one fight for another;
//       a world monster is sitting on that node right now)
function fleeDirScore(Game, mpx, mpy, dx, dy) {
  const nx = mpx + dx, ny = mpy + dy;
  if (nx < 0 || nx > 8 || ny < 0 || ny > 8) return null;
  const dNow = Math.abs(mpx - DIR_FLEE_HAVEN.x) + Math.abs(mpy - DIR_FLEE_HAVEN.y);
  const dNew = Math.abs(nx - DIR_FLEE_HAVEN.x) + Math.abs(ny - DIR_FLEE_HAVEN.y);
  let haven = false;
  try {
    const t = Game.tileAt(nx, ny);
    haven = !!(t && (t.type === 'haven' || t.isHaven));
  } catch (e) {}
  let known = false, danger = false;
  try { known = !!Game.mapSeen(nx, ny); } catch (e) {}
  try { danger = !!Game.monsterAt(nx, ny); } catch (e) {}
  let score = 0;
  if (haven) score += 10;
  else if (dNew < dNow) score += 4;
  else if (dNew === dNow) score += 1;
  else score -= 2;
  if (known) score += 2;
  if (danger) score -= 6;
  return { dx, dy, nx, ny, score, haven, known, danger, havenward: dNew < dNow };
}

// Pick the best exit direction, or null when the scholar should HOLD:
// at the haven node there is no havenward push — every exit leads away
// from safety, so standing ground (with the pantry and the village)
// beats pushing outward (the r1 lesson, stated as code).
//
// Destination judgment: when a safe (non-monster-active) havenward exit
// exists — haven is within reach — monster-active exits are off the table
// entirely. Never trade one fight for another on the way home. When no
// safe way home exists, take the least-bad scored exit.
function chooseFleeDir(Game, mpx, mpy) {
  if (mpx === DIR_FLEE_HAVEN.x && mpy === DIR_FLEE_HAVEN.y) return null; // at haven: hold
  const cands = [];
  for (const dd of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    const s = fleeDirScore(Game, mpx, mpy, dd[0], dd[1]);
    if (s) cands.push(s);
  }
  if (!cands.length) return null;
  const safeHome = cands.filter(c => (c.haven || c.havenward) && !c.danger);
  const pool = safeHome.length ? cands.filter(c => !c.danger) : cands;
  pool.sort((a, b) => (b.score - a.score) ||
    ((a.danger ? 1 : 0) - (b.danger ? 1 : 0)) ||
    ((b.havenward ? 1 : 0) - (a.havenward ? 1 : 0)) ||
    (a.dx - b.dx) || (a.dy - b.dy));
  return pool[0];
}

// RECOVER-AND-RETURN (scale-wall r2): after a directional push the scholar
// is hurt and displaced. For a bounded window they head back to haven to
// eat/rest instead of resuming outward exploration — r1's pushed scholars
// wandered on the new node and starved. Window: 2 days, or until fed and
// healed at haven (whichever comes first).
function markRecover(Game, ctx) {
  try {
    const day = (Game.state.scholar && Game.state.scholar.day) || 0;
    ctx._recoverUntilDay = day + 2;
    ctx.recoverMarks = (ctx.recoverMarks || 0) + 1;
  } catch (e) {}
}
function recovering(Game, ctx) {
  if (!dirFleeOn()) return false;
  const until = ctx._recoverUntilDay || 0;
  if (!until) return false;
  const day = (Game.state.scholar && Game.state.scholar.day) || 0;
  if (day > until) { ctx._recoverUntilDay = 0; return false; }
  // early out: fed and healed at haven — back to work
  try {
    const s = Game.state.scholar;
    const atHaven = Game.map.px === DIR_FLEE_HAVEN.x && Game.map.py === DIR_FLEE_HAVEN.y;
    if (atHaven && s.kcal > Game.kcalCap() * 0.6 && (s.hp || 0) > (s.maxHp || 100) * 0.6) {
      ctx._recoverUntilDay = 0; return false;
    }
  } catch (e) {}
  return true;
}
// One haven-bound recovery day: walk home honestly, eat, drink. The caller
// skips outward trips while recovering() is true.
function recoverStep(Game, ctx) {
  try {
    ctx.recoverDays = (ctx.recoverDays || 0) + 1;
    if (Game.map.px !== DIR_FLEE_HAVEN.x || Game.map.py !== DIR_FLEE_HAVEN.y) {
      walkTo(Game, DIR_FLEE_HAVEN.x, DIR_FLEE_HAVEN.y);
    }
    competentEat(Game);
    drinkSafe(Game, ctx);
  } catch (e) {}
}

// ---------- FIGHT-ASSESS: PRE-FIGHT DAMAGE-RACE ASSESSMENT (longsim scale-wall r3 2026-10-13) ----------
// Policy-side fight SELECTION: assess the damage race BEFORE engaging — at
// fight start (turn 1, full HP: proactive disengage) and at the map level
// (forage trips decline monster-active tiles they can't beat) — instead of
// the legacy mid-fight flee-on-HP-threshold. r1's DPS-race assessment was
// inert in practice (0 fires in 50 windows: fights run 3–4 player turns,
// conviction needs 5+); r2's directional flee fired 2× in 8 runs. Both were
// mid-fight instruments. This one decides BEFORE the first strike.
//
// Knowledge gating (the policy only ever uses what its scholar learned):
//   codex entry (stage observed/slain, or patterns) -> the species' real
//       attack damage from the monster def
//   own-fight lore (ctx._fightLore)                -> observed per-monster
//       damage per player-turn, learned the hard way
//   unknown species                                -> pessimistic prior 20/round
// A known counter (beastHintKnown) discounts monster DPR ×0.7 — the policy
// knows it has an answer. Player DPR = 13 + weapon bonus (tbPlayerStrike:
// roll([10,16]) + w.bonus; the policy knows its own weapon).
// Decline when roundsToDie < roundsToKill × 1.3 (lost race with margin), or
// monsterDPR ≥ p.hp/2 (dead in ≤2 rounds). The disengage is the policy's
// normal flee() — walk to the edge while survivable; the r1/r2 barrier-push
// gates stay off, so no push, no abandon-the-node.
//
// Env gate COMPETENT_FIGHT_ASSESS=1 opts IN (default OFF). Orthogonal to
// COMPETENT_DPS_RACE and COMPETENT_DIRECTIONAL_FLEE — both unset in the
// before/after arms. Gate off = legacy HP-ratio block, byte-identical.
function fightAssessOn() { return process.env.COMPETENT_FIGHT_ASSESS === '1'; }
const FIGHT_ASSESS_UNKNOWN_DPR = 20; // pessimistic prior for unidentified species
const FIGHT_ASSESS_COUNTER_DISC = 0.7; // known counter: the policy has an answer
const FIGHT_ASSESS_RACE_MARGIN = 1.3;

function fightAssessMidOf(m) {
  try { return m.monsterId || (m.mdef || {}).id || m.id || null; } catch (e) { return null; }
}
function fightAssessCodexKnown(Game, mid) {
  try {
    const e = (((Game.state || {}).codex || {}).monsters || {})[mid];
    return !!(e && (e.stage || (e.patterns && Object.keys(e.patterns).length)));
  } catch (e) { return false; }
}
function fightAssessMonsterDef(Game, mid) {
  try { return (((Game.data || {}).monsters || []).find(d => d && d.id === mid)) || null; } catch (e) { return null; }
}
// Per-monster expected damage/round from policy-legitimate knowledge.
function fightAssessDPR(Game, ctx, mid) {
  // 1. Codex knowledge: the scholar has examined/survived/slain this species.
  if (mid && fightAssessCodexKnown(Game, mid)) {
    const def = fightAssessMonsterDef(Game, mid);
    const dmg = def && def.attack && def.attack.damage;
    if (dmg && dmg.length >= 2) return (dmg[0] + dmg[1]) / 2;
  }
  // 2. Own-fight lore: observed per-monster damage per player-turn.
  try {
    const lore = (ctx._fightLore || {})[mid];
    if (lore && lore.samples > 0) return lore.taken / lore.samples;
  } catch (e) {}
  // 3. Unknown: pessimistic prior — assume it hits hard until proven otherwise.
  return FIGHT_ASSESS_UNKNOWN_DPR;
}
// Worst single-round damage from policy-legitimate knowledge: a codex-known
// species' def max damage; otherwise the average (a lower bound — lore and
// the prior are averages, and inflating them would invent a max).
function fightAssessBurst(Game, ctx, mid, dpr) {
  if (mid && fightAssessCodexKnown(Game, mid)) {
    const def = fightAssessMonsterDef(Game, mid);
    const dmg = def && def.attack && def.attack.damage;
    if (dmg && dmg.length >= 2) return dmg[1];
  }
  return dpr;
}
// The damage race for a monster list. Returns {decline, detail}.
function fightAssessRace(Game, ctx, mons, p) {
  let bonus = 0;
  try { const w = Game.equippedWeapon && Game.equippedWeapon(); if (w && w.bonus) bonus += w.bonus; } catch (e) {}
  const playerDPR = 13 + bonus; // roll([10,16]) avg + weapon bonus
  let totalMhp = 0, monsterDPR = 0, burstDPR = 0;
  const per = [];
  for (const m of mons) {
    const mid = fightAssessMidOf(m);
    const hp = Math.max(1, m.hp || m.maxHp || 100);
    totalMhp += hp;
    let dpr = fightAssessDPR(Game, ctx, mid);
    let disc = 1;
    if (mid && typeof beastHintKnown === 'function' && beastHintKnown(Game, mid)) disc = FIGHT_ASSESS_COUNTER_DISC;
    monsterDPR += dpr * disc;
    // BURST TERM (gap-phase2 W1, line 353 — raidassess modal death: 4 hits /
    // 103 dmg, counter known 94%). A single-round max-vs-HP term would be
    // redundant on current defs (def max/average <= ~1.33, so it never fires
    // without deadInTwo firing first), so the term prices the whole kill
    // window at max rolls, UNDISCOUNTED: the modal death is a scholar who
    // knew the counter, traded blows, and ate max-roll hits for the rounds
    // the kill took. Knowing a counter does not shrink the beam — it tells
    // you to move, and a trading race must not assume you did.
    const burst = fightAssessBurst(Game, ctx, mid, dpr);
    burstDPR += burst;
    per.push({ mid, hp: Math.round(hp), dpr: +dpr.toFixed(1), disc, burst });
  }
  const php = (p && (p.hp || p.health)) || 1;
  const roundsToKill = totalMhp / Math.max(1, playerDPR);
  const roundsToDie = php / Math.max(0.5, monsterDPR);
  const lostRace = roundsToDie < roundsToKill * FIGHT_ASSESS_RACE_MARGIN;
  const deadInTwo = monsterDPR >= php / 2;
  const burstWindow = roundsToKill * Math.max(0.5, burstDPR);
  const burstKill = burstWindow >= php;
  return {
    decline: (lostRace || deadInTwo || burstKill) && mons.length > 0,
    detail: {
      n: mons.length, playerDPR, monsterDPR: +monsterDPR.toFixed(1),
      totalMhp: Math.round(totalMhp), php: Math.round(php),
      roundsToKill: +roundsToKill.toFixed(1), roundsToDie: +roundsToDie.toFixed(1),
      lostRace, deadInTwo, per,
      burstDPR: +burstDPR.toFixed(1), burstWindow: +burstWindow.toFixed(1), burstKill,
    },
  };
}
// Lore: attribute this fight() tick's scholar-HP drop across the monsters
// present at the previous tick (per-head; crude but it converges on the
// scholar's own experience). Bookkeeping only — the before arm never calls it.
function fightAssessLore(Game, ctx, f, p, mons) {
  try {
    const prev = ctx._faLorePrev;
    ctx._faLorePrev = { f, php: (p && (p.hp || p.health)) || 0, mids: mons.map(m => fightAssessMidOf(m)).filter(Boolean) };
    if (!prev || prev.f !== f || !prev.mids.length) return;
    const delta = (prev.php || 0) - (((p && (p.hp || p.health))) || 0);
    if (!(delta > 0)) return;
    ctx._fightLore = ctx._fightLore || {};
    const per = delta / prev.mids.length;
    for (const mid of prev.mids) {
      const l = ctx._fightLore[mid] = ctx._fightLore[mid] || { taken: 0, samples: 0 };
      l.taken += per; l.samples += 1;
    }
  } catch (e) {}
}
// Fight-start hook (replaces the legacy HP-ratio block under the gate):
// assess the race at turn 1, full HP, and proactively disengage a lost race
// through the policy's normal flee() — walk to the edge while survivable.
// Returns true when it disengaged.
function fightAssessHook(Game, f, ctx, p, flee) {
  const mons = (f.fighters || []).filter(x => x && x.kind === 'monster' && (x.hp || 0) > 0 && !x.fled);
  const race = fightAssessRace(Game, ctx, mons, p);
  ctx.faChecks = (ctx.faChecks || 0) + 1;
  if (!race.decline) return false;
  ctx.faDeclined = (ctx.faDeclined || 0) + 1;
  ctx.faDeclineDetail = race.detail;
  if (!ctx.faFirstDetail) { try { ctx.faFirstDetail = JSON.parse(JSON.stringify(race.detail)); } catch (e) {} }
  return flee();
}
// Map-level decline (forage trips): the scholar can SEE the monster on the
// tile (perception via Game.monsterAt) — walk around an unwinnable fight
// instead of into it. Returns true when the destination should be skipped.
function fightAssessSkipTile(Game, ctx, x, y) {
  try {
    const wm = Game.monsterAt && Game.monsterAt(x, y);
    if (!wm) return false;
    const s = (Game.state || {}).scholar || {};
    let maxHp = 100;
    try { maxHp = Game.maxHealth ? Game.maxHealth() : 100; } catch (e) {}
    const p = { hp: s.hp || s.health || 100, maxHp };
    const race = fightAssessRace(Game, ctx, [wm], p);
    if (race.decline) {
      ctx.faSkipped = (ctx.faSkipped || 0) + 1;
      return true;
    }
  } catch (e) {}
  return false;
}

// ---------------------------------------------------------------------------
// W2-DISENGAGE (longsim scale-wall r16 arm B): unarmored wave-2-top-end
// disengage. The r14 static audit flagged review_drone / bright_idea /
// mirror_stag / moderator as ~3-hit kills on an unarmored scholar; armor
// P>=20 (craftable hide) takes them to ~6 hits — the "slow" in Steve's
// "slow and risky". This lever declines THOSE FOUR matchups when the
// scholar is unarmored (P<20) and the damage race is lost, at the MAP
// level (walk around the tile — engine-honest, no fight ever starts).
// Forced fights (a wanderer walked into the scholar) keep the legacy
// behavior — the policy's legacy outmatched block already flees those.
//
// Knowledge: codex observed+ stage -> own-fight lore DPR -> pessimistic
// prior — the same codex→lore→prior convention as fightAssessDPR.
// Decline fires on race.decline (roundsToDie < roundsToKill*1.3 or
// dead-in-two), same margin as r3. Never touches monster stats (Steve's
// law: the Highbeam Deer benchmark is untouched; so is everything else).
//
// Env gate COMPETENT_W2DISENGAGE=1 opts IN (default OFF). Orthogonal to
// COMPETENT_FIGHT_ASSESS (r3, killed at pilot — do not combine).
function w2disengageOn() { return process.env.COMPETENT_W2DISENGAGE === '1'; }
const W2_DISENGAGE_TOP4 = ['review_drone', 'bright_idea', 'mirror_stag', 'moderator'];
const W2_DISENGAGE_ARMOR_GATE = 20; // P>=20 = the r14 "slow" answer; below it, decline

function w2disengageArmorP(Game) {
  try { return (typeof Game.armorBonus === 'function' ? Game.armorBonus() : 0) || 0; } catch (e) { return 0; }
}

// Map-level decline: the scholar can SEE the monster on the tile
// (Game.monsterAt) — walk around an unarmored top-4 matchup instead of
// into it. Returns true when the destination should be skipped.
function w2disengageSkipTile(Game, ctx, x, y) {
  try {
    const wm = Game.monsterAt && Game.monsterAt(x, y);
    if (!wm) return false;
    const mid = fightAssessMidOf(wm);
    if (!W2_DISENGAGE_TOP4.includes(mid)) return false;
    if (w2disengageArmorP(Game) >= W2_DISENGAGE_ARMOR_GATE) return false; // armored: fight
    const s = (Game.state || {}).scholar || {};
    let maxHp = 100;
    try { maxHp = Game.maxHealth ? Game.maxHealth() : 100; } catch (e) {}
    const p = { hp: s.hp || s.health || 100, maxHp };
    const race = fightAssessRace(Game, ctx, [wm], p);
    if (race.decline) {
      ctx.w2dSkipped = (ctx.w2dSkipped || 0) + 1;
      if (!ctx.w2dFirst) { try { ctx.w2dFirst = JSON.parse(JSON.stringify(race.detail)); } catch (e) {} }
      return true;
    }
  } catch (e) {}
  return false;
}
// HAVEN-DOORSTEP (gap-batch 15, 2026-11-03): ports journey-landing r88's
// driver-only HAVEN-DOORSTEP step into the policy, and extends it to
// non-scholars. r88 proved the scholar trap: a scholar standing at the
// Haven node but OUTSIDE the hall, hungry or thirsty, with a full pantry,
// starved because competentEat's hands are blocked outside the hall
// (havenStoresAccess() === 'none') and no step ever walked them inside.
// The r88 driver step rescued scholars (31 of 32 triggered steps ate) by
// stepping inside and eating/drinking before sleep. That step only ever
// looked at the scholar, so a starving villager at Haven had no
// classifier and no rescue at all. This step is ONE step with two
// branches sharing the same enter-hall + pantry-take path (no second,
// parallel rescue system):
//   SCHOLAR branch — r88's thresholds, unchanged: at Haven, outside the
//   hall (not in a tent), kcal < 50% of cap or hydration < 25 -> step
//   inside, eat (competentEat: pack, then pantry takes to 95% cap),
//   drink (drinkSafe). Runs at the end of daily(), i.e. before sleep,
//   exactly where the r88 driver ran it.
//   VILLAGER branch — the classifier for non-scholars: a living
//   villager who is AT Haven with the scholar (not away, not dead, not
//   the scholar — people the scholar can actually see and hand food to;
//   away villagers are excluded on purpose, even though giveFood would
//   accept them: handing food to someone miles away would be a
//   roster-fed shortcut, not a sensed one) and visibly hungry
//   (npcNeeds hunger >= 70, the engine's own hungry threshold — the
//   "watching the cookpot" state) is doorstep-needy when food is at
//   hand. The scholar shares a meal through the existing giveFood
//   'meal' verb (the same verb keepPromiseFood uses), drawing ready
//   pantry food into the pack first when the pack is thin, exactly as
//   keepPromiseFood already does. The scholar eats first: villagers are
//   fed only when the scholar holds at least 500 kcal after their own
//   branch (keepPromiseFood's floor, not a new threshold), so the leader
//   never starves themself to feed the village. A "fed" villager is one
//   whose hunger fell after giveFood; a triggered step that gains
//   nothing counts as noGain, the same honesty rule as r88's ate/noGain
//   split. Counts live on ctx (doorstep*) and nowhere else.
const DOORSTEP_HUNGER = 70;
const DOORSTEP_SCHOLAR_FLOOR = 500;
function doorstepPackUnits(Game) {
  try {
    const inv = ((Game.state || {}).scholar || {}).inventory || [];
    let n = 0;
    for (const it of inv) {
      if (!it || (it.kcalEach || 0) <= 0 || (it.units || 0) <= 0 || it.edible === false || it.bonded) continue;
      try { if (Game.isSpoiled && Game.isSpoiled(it)) continue; } catch (e) {}
      n += it.units;
    }
    return n;
  } catch (e) { return 0; }
}
function doorstepStep(Game, ctx) {
  try {
    if (Game.over) return;
    try { if (Game.inCombat && Game.inCombat()) return; } catch (e) {}
    if (!Game.playerAtHaven || !Game.playerAtHaven()) return;
    const s = Game.state.scholar || {};
    if (ctx) ctx.doorstepChecks = (ctx.doorstepChecks || 0) + 1;
    // SCHOLAR branch (r88, in-policy).
    const cap = (Game.kcalCap ? Game.kcalCap() : 2000) || 2000;
    const needEat = (s.kcal || 0) < cap * 0.5;
    const needDrink = (s.hydration || 0) < 25;
    if (!s.insideHaven && !s.insideTent && (needEat || needDrink)) {
      const kcalBefore = s.kcal || 0, hydBefore = s.hydration || 0;
      try { Game.enterBuilding(); } catch (e) {}
      try { if (needEat) competentEat(Game); } catch (e) {}
      try { if (needDrink) drinkSafe(Game, ctx); } catch (e) {}
      if (ctx) {
        ctx.doorstepScholarTrig = (ctx.doorstepScholarTrig || 0) + 1;
        if (((Game.state.scholar || {}).kcal || 0) > kcalBefore) ctx.doorstepScholarAte = (ctx.doorstepScholarAte || 0) + 1;
        else if (needEat) ctx.doorstepScholarNoGain = (ctx.doorstepScholarNoGain || 0) + 1;
        if (((Game.state.scholar || {}).hydration || 0) > hydBefore) ctx.doorstepScholarDrank = (ctx.doorstepScholarDrank || 0) + 1;
      }
    }
    // VILLAGER branch (the non-scholar classifier + rescue, same step).
    try {
      const v = Game.state.village || {};
      const s2 = Game.state.scholar || {};
      if ((s2.kcal || 0) < DOORSTEP_SCHOLAR_FLOOR) {
        if (ctx) ctx.doorstepVillagerSkippedLeader = (ctx.doorstepVillagerSkippedLeader || 0) + 1;
        return;
      }
      const inside = !!s2.insideHaven;
      for (const vid of (v.roster || [])) {
        if (vid === Game.villagerId) continue;
        let person = null;
        try { person = Game.getPerson(vid); } catch (e) {}
        if (!person || person.dead) continue;
        if (v.away && v.away[vid]) continue; // not here: cannot see or hand food to them
        let hunger = 0;
        try { hunger = (Game.npcNeeds(vid) || {}).hunger || 0; } catch (e) {}
        if (hunger < DOORSTEP_HUNGER) continue;
        let packUnits = doorstepPackUnits(Game);
        if (packUnits < 3 && inside) {
          let guard = 0;
          while (packUnits < 3 && guard++ < 20) {
            const pantry = v.pantry || [];
            let bi = -1;
            for (let i = 0; i < pantry.length; i++) {
              const it = pantry[i];
              if (it && (it.kcalEach || 0) > 0 && (it.units || 0) > 0 && it.plantId !== 'meat_human' && gardenFoodReady(Game, it)) { bi = i; break; }
            }
            if (bi < 0) break;
            try { Game.takeFromPantry(bi); } catch (e) { break; }
            packUnits = doorstepPackUnits(Game);
          }
        }
        if (packUnits < 1) { if (ctx) ctx.doorstepVillagerNoFood = (ctx.doorstepVillagerNoFood || 0) + 1; continue; }
        const before = hunger;
        try { Game.giveFood(vid, 'meal'); } catch (e) {}
        let after = before;
        try { after = (Game.npcNeeds(vid) || {}).hunger || 0; } catch (e) {}
        if (ctx) {
          ctx.doorstepVillagerTrig = (ctx.doorstepVillagerTrig || 0) + 1;
          if (after < before) ctx.doorstepVillagerFed = (ctx.doorstepVillagerFed || 0) + 1;
          else ctx.doorstepVillagerNoGain = (ctx.doorstepVillagerNoGain || 0) + 1;
        }
      }
    } catch (e) {}
  } catch (e) {}
}

// ---------------------------------------------------------------------------

const competent = {
  id: 'competent',
  desc: 'aware experienced player: learns, teaches, cooks, avoids vectors, fights with advantage',
  setup(Game, ctx) {
    ctx.knownAtStart = Object.keys((Game.state.codex || {}).plants || {}).length;
  },
  // CONTESTS (plan Phase 4, 2026-11-14): the harness default was "always
  // option 0". Contests are judged on meters now, so the policy reads the
  // stakes and requirements on the options and plans the phases ahead
  // (scripts/policies/contest-play.js). Crisis and event choice beats ride
  // the same modal and are answered by the same reader.
  contest(Game, ctx) {
    try { return require('./contest-play').playContest(Game, ctx); }
    catch (e) { if (ctx && ctx.notes) ctx.notes.push('competent contest: ' + e.message); return false; }
  },
  upkeep(Game, ctx) {
    cookPack(Game, ctx);
    competentEat(Game);
    drinkSafe(Game, ctx);
    checkTicks(Game, ctx);
    workWater(Game, ctx);
    gearUp(Game, ctx); // equip best weapon/armor owned (longsim combat 2026-10-11)
    feastVerb(Game, ctx); // FEASTVERB=1 only (sim-feastverb-a); off = zero reads
    eveningFeast(Game, ctx); // host the feast at dusk when honestly affordable (food r7)
    feastFightRoad(Game, ctx); // face the feast's draw / fight while feasted (food r7)
    surplusFeast(Game, ctx); // feast on surplus when nobody starves (blitz simpolicy 2026-10-13, COMPETENT_SURPLUS_FEAST=1)
  },
  daily(Game, ctx) {
    answerNearbyRequest(Game,ctx);
    // ANSWER THE TABLE (sim-counterclose-a 2026-11-10): a pending
    // counter blocks every new propose until answered — first, before
    // keepPromises' sittings or deepTalk can re-knock on it.
    answerPendingCounter(Game, ctx);
    answerPendingCourt(Game, ctx); // COURT_ANSWER=1 only (sim-courtmail-a)
    retendLinks(Game, ctx); // RETEND/RETEND2=1 only (sim-retend-a/-retend2-a; flip NO-GO sim-retendflip-a); off = zero reads
    tradePeerVerb(Game, ctx); // TRADEPEER=1 only (journey-scale r337); off = zero reads
    courtWarmVerb(Game, ctx); // COURTWARM=1 only (sim-courtwarm-b); off = zero reads
    thirdPaceVerb(Game, ctx); // THIRDPACE=1+THIRDSUPPLY=1 only (sim-thirdpace-b); off = zero reads
    capDeliverVerb(Game, ctx); // CAPDELIVER=1 only (sim-capdeliver-a); off = zero reads
    soleShortVerb(Game, ctx); // SOLESHORT=1 only (sim-soleshort-a); off = zero reads
    // A policy that plays the Table itself (capable sets ctx.tableOwner) keeps
    // sole ownership of the seat (integration); the verb runs for the rest.
    if (!ctx.tableOwner) takeSeatVerb(Game, ctx); // default ON (sim-sitflip-a); SITVERB=0 = no reads
    // steady yourself at dawn: channel a keepsake when the trauma is up
    // (longsim combat r7 2026-10-12)
    sootheTrauma(Game, ctx);
    channelDevotion(Game, ctx); // calm days: practice a keepsake toward the devotion lane (food r7)
    // RECOVER-AND-RETURN (longsim scale-wall r2): after a directional flee
    // the scholar heads home to eat/rest — no outward exploration today.
    // Outward legs (stoneRun's frontier pushes, forage trips, counterPlay,
    // workTrapline) are skipped while recovering() is true; haven chores
    // below (sort, donate, teach, talk) still run.
    // THIRST HOME (tuning 2026-10-15; r18 2026-10-16: ungated from
    // COMPETENT_ROUTE_AROUND): no water carried and hydration low -> drink
    // if the tile offers water, else walk home and drink before anything
    // else. The bot used to sit on a trail tile for days at hydration 0
    // while the cistern held clean water (seeds 2026, 43; r18 seed 58 died
    // of dehydration on day 11 the same way): recovering() only reads kcal
    // and hp. The game says "DEHYDRATED: find and treat water today." — a
    // human listens. Gating this behind the experimental routing flag meant
    // every non-flagged run could die of thirst; the walk itself is safe
    // without routeAround (walkTo just stops at blockages) — EXCEPT the
    // walk home itself: landing r84 proved a blocked walk home kills
    // (fallen_tree at (3,3), 0/4 arrivals, death next to a full cistern).
    // So the thirst walk, and only the thirst walk, honors refusals via
    // thirstWalkHome (detour, then clear-if-affordable, then drink in
    // place) instead of stopping dead at the first refused step.
    try {
      const s = Game.state.scholar;
      if ((s.hydration || 0) < 45 && !(s.water || []).length && !Game.playerAtHaven()) {
        drinkSafe(Game, ctx); // this tile may offer water — drink before walking
        const s2 = Game.state.scholar;
        if ((s2.hydration || 0) < 45 && !(s2.water || []).length) {
          thirstWalkHome(Game, ctx);
          drinkSafe(Game, ctx);
        }
        ctx.thirstHome = (ctx.thirstHome || 0) + 1;
      }
    } catch (e) { ctx.thirstHomeErr = String(e && e.message).slice(0, 80); }
    // KEEP YOUR WORD (journey landing r20): obligations before outings —
    // a competent player handles their promises first, from the morning
    // buffer, before the day's travel scatters everyone. COMPETENT_WARM=0:
    // the cold player makes no promises worth keeping and keeps none.
    if (COMPETENT_WARM) keepPromises(Game, ctx);
    const rec = recovering(Game, ctx);
    if (rec) recoverStep(Game, ctx);
    // the honest food run: forage, sort the haul at camp, sow seed first,
    // donate the rest. (Foraging yields unknowns — an honest player sorts.)
    if (!rec) stoneRun(Game, ctx); // deliberate rubble detour when the knife needs stone (food r6)
    if (!rec && needTrip(Game, ctx)) forageTripSeedFirst(Game, ctx);
    sortHaul(Game, ctx); // identify the haul at camp — unknowns become food
    answerNearbyRequest(Game,ctx); // offer requested food before donating it
    armUp(Game, ctx); // knap a weapon BEFORE any fighting (combat r1) — runs
    // BEFORE keepKnife deliberately: the fighting knife and the butchering
    // knife are the same object, and the weapon gets priority.
    keepKnife(Game, ctx); // knap the stone knife FIRST (food r6: wins the vine race)
    cleanCatch(Game, ctx); // clean the trapline's catch before it rots (food r5)
    trySow(Game, ctx); // sow from identified pack plants when plots wait
    // COMPETENT_WARM=0: the cold player keeps their own haul — no donations.
    if (COMPETENT_WARM) donateHaul(Game, ctx); // the rest feeds the village
    if (!rec) counterPlay(Game, ctx); // gardens / fishing / traps when the land thins
    // VINEBANK (materials-banking 2026-10-14): spend the bank through the
    // 2+2 blind band — one honest attempt per day, below the base 3+3 band.
    // Runs BEFORE workTrapline deliberately: workTrapline's craft consumes
    // materials first, so a layer reading after it can't tell a 3+3 day
    // (base owns it) from a 2+2 day (the layer owns it) — and double-fires.
    if (!rec) vinebank.blindBand(Game, ctx);
    if (!rec) workTrapline(Game, ctx); // craft + set the snare line when known (longsim combat r2)
    // donate surplus beyond a 2-day personal buffer (hall-gated: see donateHaul)
    // COMPETENT_WARM=0: the cold player keeps the surplus too.
    if (COMPETENT_WARM) try {
      const hallGated = Game.havenStoresAccess && Game.havenStoresAccess() === 'none';
      if (!hallGated) {
        const s = Game.state.scholar;
        const cap = Game.kcalCap();
        if (s.kcal > cap * 1.5) {
          donateSurplus(Game,ctx,{keepKcal:cap*2,maxTransfers:1});
        }
      }
    } catch (e) {}
    teachRound(Game, ctx);
    // SNARETEACH (teach-drive 2026-10-19): court the trapper — gifts + the
    // wire lesson steer the scholar toward the existing teach channel.
    // Env-gated; gate-off returns null with no side effects.
    snareteach.courtTrapper(Game, ctx);
    // LEARN FIRST: knowledge is the food economy. Until we know 5 plants,
    // triple the conversations — gratitude teaches, and taught plants feed.
    try {
      const known = Object.keys((Game.state.codex || {}).plants || {}).length;
      if (known < 5) { talkRound(Game, ctx); talkRound(Game, ctx); }
    } catch (e) {}
    talkRound(Game, ctx);
    deepTalk(Game, ctx); // hold real conversations (default ON, COMPETENT_TALK=0 opts out)
    lootCorpses(Game, ctx); // strip the dead after fights
    // the fire network: accept offers, answer begs. COMPETENT_WARM=0: the
    // cold player walks past the fire network — no answering begs.
    if (COMPETENT_WARM) answerAidBeats(Game, ctx);
    // ASK ABOUT BEAST TRICKS (longsim combat 2026-11): a curious player asks
    // when the village knows something. counterTeachable() gates the topic.
    try {
      if (Game.counterTeachable && Game.askAbout) {
        const teachable = Game.counterTeachable();
        if (teachable) {
          const vv = Game.state.village || {};
          const roster = (vv.roster || []).filter(id => id !== Game.villagerId);
          if (roster.length) {
            const vid = roster[Math.floor((global.__policyRandom || Math.random)() * roster.length)];
            const r = Game.askAbout(vid, 'beasttricks');
            if (r && r.taught) ctx.beastTricks = (ctx.beastTricks || 0) + 1;
          }
        }
      }
    } catch (e) {}
    // The depth choice, by what the cards say (depth-choice.js).
    try { answerDepth(Game, ctx, ctx.depthStyle || 'competent'); } catch (e) { ctx.depthErr = String(e && e.message).slice(0, 80); }
    // TAKE THE SYSTEM'S OFFER (coverage 2026-10-09): an experienced player
    // chooses an ability when offered — the sim never did, so ability_granted
    // never fired. Pick the first offer (a competent player takes the gift).
    try {
      const ch = (Game.state.scholar || {}).abilityChoices;
      // ctx.offerGuard: a layer above owns every pick (ambition.js
      // guardSheet, the no-god-path arms of paths-win.js). Unset otherwise.
      if (ch && ch.length && typeof ctx.offerGuard === 'function') ctx.offerGuard(Game);
      else if (ch && ch.length && Game.chooseAbility) {
        // THE REAL DRAFT (2026-11-14): a level-up sheet with FULL slots asks
        // what the pick replaces; the bare chooseAbility(first) below was
        // refused there and the sheet sat open for the rest of the run,
        // blocking every later level-up. Answer it with the game's own swap
        // rule (buildDecide, the villagers' brain): swap when an offer beats
        // the weakest held ability, otherwise — with food comfortably above
        // reserve (half the stomach, at least 1200 kcal left after paying)
        // — pay for ONE reroll and judge the fresh sheet, then keep.
        const sc = Game.state.scholar || {};
        const lvlUp = !!(Game.isLevelUpSheet && Game.isLevelUpSheet());
        const full = (sc.abilities || []).length >= (Game.abilitySlots ? Game.abilitySlots() : 6);
        if (lvlUp && full && typeof Game.buildDecide === 'function' && Game.keepAbilities) {
          let d = Game.buildDecide('player', ch.map(c => c.id));
          if (d.keep && Game.rerollOffers && Game.draftStatus) {
            const st = Game.draftStatus().reroll;
            const reserve = Math.max(1200, (Game.kcalCap ? Game.kcalCap() : 3000) * 0.5);
            if (st.ok && (sc.kcal || 0) - st.kcal >= reserve && Game.rerollOffers()) {
              ctx.rerolledOffers = (ctx.rerolledOffers || 0) + 1;
              d = Game.buildDecide('player', (sc.abilityChoices || []).map(c => c.id));
            }
          }
          if (d.pick && d.replace) { Game.chooseAbility(d.pick, d.replace); ctx.replacedAbility = (ctx.replacedAbility || 0) + 1; }
          else { Game.keepAbilities(); ctx.keptAbilities = (ctx.keptAbilities || 0) + 1; }
        } else {
          Game.chooseAbility(ch[0].id);
        }
        ctx.choseAbility = (ctx.choseAbility || 0) + 1;
      }
    } catch (e) { ctx.notes && ctx.notes.push('competent offer: ' + e.message); }
    // ANSWER THE RELIC SHEET (2026-11-14; kinfirst 2026-11-11: 20 keepsakes
    // reached L3, 0 offers). One pending enhancement sheet blocks every
    // later offer, and this policy never answered the first one (a tool at
    // bond 10, about day 10) — so no keepsake evolution was ever offered.
    // A competent player answers it: the unnamed option when there is one
    // (nobody passes on that), else the first.
    try {
      const rc = (Game.state.scholar || {}).relicChoices;
      if (rc && rc.options && rc.options.length && Game.chooseRelicEnhancement) {
        const pick = rc.options.find(o => o && o.secret) || rc.options[0];
        Game.chooseRelicEnhancement(pick.id);
        ctx.choseRelic = (ctx.choseRelic || 0) + 1;
      }
    } catch (e) { ctx.policyErrors = (ctx.policyErrors || 0) + 1; }
    const known = Object.keys((Game.state.codex || {}).plants || {}).length;
    ctx.knownPlants = known;
    // KEEP YOUR WORD, EVENING PASS (journey landing r20): promises made
    // during the day's conversations are first visible now — a 1-day
    // favor deadline means tonight, not tomorrow morning. keepPromises is
    // idempotent: kept promises are skipped, open ones retried; the pack
    // holds the day's haul for food promises the morning buffer couldn't
    // cover, and a villager who was away all morning may be back.
    // COMPETENT_WARM=0: the cold player keeps nothing.
    if (COMPETENT_WARM) keepPromises(Game, ctx);
    // EAT THE DAY'S HAUL (longsim food r2 2026-10-11): daily forages AFTER
    // the last upkeep, so the upkeep's competentEat never sees the fresh
    // haul — the player was sleeping (and starving) on foraged food still
    // in the pack. Eat after the day's work, before the harness sleeps.
    competentEat(Game);
    // STANDING GO-HOME (creekpath Arm C retry, gate COMPETENT_STANDING_HOME=1):
    // end the day away -> walk home now, not never. Covers no-trip days,
    // away-origin trip returns, and failed trip returns alike: the
    // villager is away at day's end and home is known.
    goHomeStanding(Game, ctx);
    // HAVEN-DOORSTEP (gap-batch 15): end-of-day step inside + eat/drink
    // for the scholar, and a shared meal for hungry villagers at Haven —
    // the r88 driver step, in-policy, before the harness sleeps.
    try { doorstepStep(Game, ctx); } catch (e) {}
    // TAKE THE SEAT: the Table is the only win, and an experienced player
    // sits when invited. Only the general-purpose bots sit here (SIT_POLICIES);
    // policies with their own Table play (capable sets ctx.tableOwner, the
    // seat/door experiment variants are simply not listed) are untouched.
    // COMPETENT_SIT_POLICIES= (empty) restores the old never-sits bots.
    if (!ctx.tableOwner && SIT_POLICIES.has(ctx.policyId)) sitAtTable(Game, ctx);
  },
  // Fight only with advantage: assess at fight START and walk away from bad
  // ones (an experienced player doesn't take 3:1 fights). Below 35% HP,
  // walk to the edge (flee-by-barrier). Otherwise strike the weakest.
  // BEAST TRICKS (longsim combat r5 2026-10-12) play before the generic
  // strike-the-weakest: the policy fights monster counters tactically.
  fight(Game, ctx) {
    try {
      const f = Game.tbfight;
      if (!f || f.over || !Game.tbIsPlayerTurn()) return false;
      const p = Game.tbFighter('p');
      const hpPct = (p.hp || 0) / Math.max(1, p.maxHp || p.hp || 1);
      const endTurn = () => {
        try {
          const q = Game.tbFighter('p');
          q.moveLeft = 0; q.acted = true;
          Game.tbAfterPlayerAction();
        } catch (e) {}
      };
      // FLEE = PUSH THROUGH THE BARRIER (longsim scale-wall r1 2026-10-13):
      // the engine's exit is tbBarrierExit(dx,dy) — a deliberate push THROUGH
      // the grid edge onto the next node. Walking to / along the edge does
      // NOT exit (canon, game.js: "only a deliberate exit attempt"), and the
      // old walk-to-edge-only flee stood at the edge pressing "flee" as a
      // no-op while chasers killed the scholar — seed 44: a 21000-turn
      // belltoad where dpsFled fired at turn 7 and the scholar still died at
      // turn 20, ten no-op "flees" from the same edge tile. Chasers with
      // pursuit stamina follow across (the chase plays out honestly; the
      // relentless hushwolf only stops at Haven or death); non-chasers give
      // up at the barrier. Sealed fights hold — the engine says so.
      const flee = () => {
        // DIRECTIONAL FLEE (longsim scale-wall r2, gate COMPETENT_DIRECTIONAL_FLEE=1):
        // pick the havenward exit and judge the destination — never the
        // nearest edge. At the haven node: HOLD (no push leads toward
        // safety) — return false so fight() falls through to normal combat.
        if (dirFleeOn()) {
          // FLEE REPAIR (sim-fleerepair-a): a fight already marked
          // unfleeable (consumed push, or 3 stuck turns) fights it out —
          // return false BEFORE endTurn so fight() falls through.
          if (fleeRepairOn() && ctx._fleeBlockedFor === f.id) {
            ctx.fleeBlocked = (ctx.fleeBlocked || 0) + 1;
            return false;
          }
          try {
            const px = p.mx != null ? p.mx : 4, py = p.my != null ? p.my : 4;
            const mpx = Game.map.px, mpy = Game.map.py;
            const dir = chooseFleeDir(Game, mpx, mpy);
            if (!dir) { ctx.fledHeld = (ctx.fledHeld || 0) + 1; return false; } // hold ground
            const tx = dir.dx < 0 ? 0 : dir.dx > 0 ? 8 : px;
            const ty = dir.dy < 0 ? 0 : dir.dy > 0 ? 8 : py;
            if (px === tx && py === ty) {
              // On the chosen edge: push THROUGH toward the judged destination.
              const bx = Game.map.px, by = Game.map.py;
              Game.tbBarrierExit(dir.dx, dir.dy);
              ctx.barrierPushes = (ctx.barrierPushes || 0) + 1;
              ctx.dirPushes = (ctx.dirPushes || 0) + 1;
              ctx.dirPushDetail = { from: [bx, by], to: [Game.map.px, Game.map.py], dir: [dir.dx, dir.dy], haven: dir.haven, known: dir.known, danger: dir.danger, score: dir.score };
              if (!ctx.dirPushFirst) ctx.dirPushFirst = Object.assign({}, ctx.dirPushDetail);
              // The push moved us or ended the fight: recover-and-return.
              // (Sealed fights and blocked far sides consume the push without
              // moving — no recovery window for a push that went nowhere.)
              if (Game.map.px !== bx || Game.map.py !== by || !Game.tbfight || Game.tbfight.over) {
                markRecover(Game, ctx);
              } else if (fleeRepairOn() && (dir.dx || dir.dy)) {
                // FLEE REPAIR (1): push consumed WITHOUT exiting (sealed,
                // blocked far side, stasis). Mark unfleeable now; the next
                // flee() call fights it out instead of hammering the
                // barrier. The push spent this turn, so end it below.
                ctx._fleeBlockedFor = f.id;
                ctx.fleeBlocked = (ctx.fleeBlocked || 0) + 1;
                ctx.fleeRepairConsumedPush = (ctx.fleeRepairConsumedPush || 0) + 1;
              }
            } else {
              // Not on the chosen edge yet: step toward it one tile (the
              // full edge walk can exceed this turn's movement budget —
              // tbPlayerMove refuses paths longer than moveLeft); the push
              // lands on a later turn once the edge is reached.
              try { Game.tbPlayerMove(px + dir.dx, py + dir.dy); } catch (e) {}
              ctx.dirWalks = (ctx.dirWalks || 0) + 1;
              if (fleeRepairOn()) {
                const nx = p.mx != null ? p.mx : 4, ny = p.my != null ? p.my : 4;
                if (nx === px && ny === py) {
                  // FLEE REPAIR (2)+(3): the step moved NOWHERE — the
                  // directional equivalent of the legacy "No path there"
                  // loop. Count the stuck turn; fall through to a strike
                  // when a monster is in range (the turn is still the
                  // player's — do NOT end it); at 3 stuck turns, mark
                  // unfleeable and fight it out from now on.
                  let fst = ctx._fleeStuckDir;
                  if (!fst || fst.for !== f.id) fst = ctx._fleeStuckDir = { for: f.id, turns: 0 };
                  fst.turns += 1;
                  ctx.fleeRepairStuckTurns = (ctx.fleeRepairStuckTurns || 0) + 1;
                  let inRange = false;
                  try {
                    const w = (Game.equippedWeapon && Game.equippedWeapon()) || { range: 1 };
                    const range = w.range || 1;
                    const alive = (f.fighters || []).filter(function (x) { return x && x.kind === 'monster' && (x.hp || 0) > 0; });
                    for (const m of alive) {
                      let d = null;
                      try { if (typeof Game.fighterDistTo === 'function') d = Game.fighterDistTo(m, nx, ny); } catch (e2) {}
                      if (d == null) d = Math.max(Math.abs((m.mx != null ? m.mx : 4) - nx), Math.abs((m.my != null ? m.my : 4) - ny));
                      if (d != null && d <= range) { inRange = true; break; }
                    }
                  } catch (e2) {}
                  if (inRange) {
                    ctx.fleeRepairFallthrough = (ctx.fleeRepairFallthrough || 0) + 1;
                    return false;
                  }
                  if (fst.turns >= 3) {
                    ctx._fleeBlockedFor = f.id;
                    ctx.fleeBlocked = (ctx.fleeBlocked || 0) + 1;
                    return false;
                  }
                } else if (ctx._fleeStuckDir && ctx._fleeStuckDir.for === f.id) {
                  ctx._fleeStuckDir.turns = 0;
                }
              }
            }
            ctx.fled = (ctx.fled || 0) + 1;
          } catch (e) {}
          endTurn();
          return true;
        }
        try {
          const px = p.mx != null ? p.mx : 4, py = p.my != null ? p.my : 4;
          if (exitVerifiedFleeOn() && ctx._fleeBlockedFor === f.id) {
            // This fight is already marked unfleeable (consumed push, or
            // stuck flee-walk): a real player reads the message once and
            // fights it out. Return false so fight() falls through to
            // beast-trick play and strikes. Checked BEFORE the edge/pick
            // logic so it fires mid-grid too, not just on an edge.
            ctx.fleeBlocked = (ctx.fleeBlocked || 0) + 1;
            return false;
          }
          // STUCK-FLEE SNAPSHOT (journey deepening r37, gate COMPETENT_EXIT_VERIFIED_FLEE=1):
          // a flee turn that moves the player NOWHERE (walk path fails with
          // "No path there.", push silently fails) is a wasted turn a real
          // player wouldn't repeat — the d63 moderator ran 25 such rounds
          // and the scholar died without striking. Gate off: snapshots stay
          // null and nothing below runs (legacy byte-identical).
          const fleeGridBefore = exitVerifiedFleeOn()
            ? (px + ',' + py) : null;
          const fleeMapBefore = exitVerifiedFleeOn()
            ? (Game.map.px + ',' + Game.map.py) : null;
          let pushed = false;
          try {
            const mpx = Game.map.px, mpy = Game.map.py;
            const cands = [];
            if (px === 0) cands.push([-1, 0]); else if (px === 8) cands.push([1, 0]);
            if (py === 0) cands.push([0, -1]); else if (py === 8) cands.push([0, 1]);
            // World bounds: pushing off the 9x9 world is a spent turn ("The
            // known world ends here") — prefer an exit that leads somewhere.
            const viable = cands.filter((dd) =>
              mpx + dd[0] >= 0 && mpx + dd[0] <= 8 && mpy + dd[1] >= 0 && mpy + dd[1] <= 8);
            const pick = viable[0] || cands[0];
            if (pick && dpsRaceOn()) {
              const mapBefore = exitVerifiedFleeOn()
                ? (Game.map.px + ',' + Game.map.py) : null;
              const pushResult = Game.tbBarrierExit(pick[0], pick[1]);
              if (!exitVerifiedFleeOn()) {
                pushed = true;
                ctx.barrierPushes = (ctx.barrierPushes || 0) + 1;
              } else if (pushResult) {
                const exited = !!(!Game.tbfight || Game.tbfight.over ||
                  (Game.map.px + ',' + Game.map.py) !== mapBefore);
                if (exited) {
                  pushed = true;
                  ctx.barrierPushes = (ctx.barrierPushes || 0) + 1;
                } else {
                  // Truthy push consumed WITHOUT exiting (barrier holds,
                  // world edge, stasis). Mark this fight unfleeable; the
                  // push spent the turn (the message was said), so fall
                  // through to endTurn below with pushed=true.
                  ctx._fleeBlockedFor = f.id;
                  ctx.fleeBlocked = (ctx.fleeBlocked || 0) + 1;
                  pushed = true;
                }
              }
            }
          } catch (e) {}
          if (!pushed) {
            // Not on an edge yet (or lever gated off — legacy path): walk to
            // the nearest x-edge; the push happens on a later turn.
            // R128 FLEE-FALLBACK (journey-landing r128): the old code passed
            // the FAR edge tile in one call — tbPlayerMove refuses it ("Too
            // far") and the result was ignored, so the scholar stepped
            // nowhere for three turns running (fresh-band scan 1208 d29:
            // three identical "Too far" steps to (0,4); 1205 d20: two silent
            // self-tile steps at (8,0)). legacyFleeWalk steps one tile
            // toward the edge, tries alternates, accepts only a real
            // position change; at 3 stuck turns it returns 'unfleeable' and
            // this branch returns false WITHOUT ending the turn, so fight()
            // falls through to tricks/strikes in the same turn.
            const wres = legacyFleeWalk(Game, f, ctx, p, px, py);
            if (wres === 'unfleeable') return false;
          }
          if (exitVerifiedFleeOn()) {
            // STUCK-FLEE RESOLUTION (journey deepening r37): the flee turn
            // moved the player NOWHERE (walk path failed, push silently
            // failed) and the fight didn't end. Track consecutive
            // zero-progress flee turns on this fight; at 3, mark it
            // unfleeable and fight it out. A real player reads the room and
            // fights — the d63 moderator looped 25 rounds of "No path there."
            // before the scholar went down without striking once.
            const gridNow = ((p.mx != null ? p.mx : 4) + ',' + (p.my != null ? p.my : 4));
            const mapNow = Game.map.px + ',' + Game.map.py;
            const noProgress = gridNow === fleeGridBefore && mapNow === fleeMapBefore &&
              Game.tbfight && !Game.tbfight.over && ctx._fleeBlockedFor !== f.id;
            let fst = ctx._fleeStuck;
            if (noProgress) {
              if (!fst || fst.for !== f.id) fst = ctx._fleeStuck = { for: f.id, turns: 0 };
              fst.turns += 1;
              if (fst.turns >= 3) {
                // Return false BEFORE endTurn: the failed walk spent nothing,
                // so this turn is still the player's — fight() falls through
                // to beast-trick play and strikes.
                ctx._fleeBlockedFor = f.id;
                ctx.fleeBlocked = (ctx.fleeBlocked || 0) + 1;
                return false;
              }
            } else if (fst && fst.for === f.id) {
              fst.turns = 0;
            }
          }
          ctx.fled = (ctx.fled || 0) + 1;
        } catch (e) {}
        endTurn();
        return true;
      };
      // FIGHT-ASSESS LORE (longsim scale-wall r3): learn each species'
      // damage from the scholar's own fights — bookkeeping only, gate on.
      if (fightAssessOn()) {
        try {
          const _mons = f.fighters.filter(x => x && x.kind === 'monster' && (x.hp || 0) > 0 && !x.fled);
          fightAssessLore(Game, ctx, f, p, _mons);
        } catch (e) {}
      }
      // NEW-FIGHT ASSESSMENT: don't start fights you can't win.
      if (ctx._fightObj !== f) {
        ctx._fightObj = f;
        dpsRaceInit(ctx); // DPS-race assessment (scale-wall r1): snapshot the race baseline
        // FIGHT-ASSESS (longsim scale-wall r3, gate COMPETENT_FIGHT_ASSESS=1):
        // knowledge-gated damage-race assessment at turn 1, full HP —
        // proactive disengage of a lost race, instead of the legacy
        // HP-ratio heuristic below. Gate off = legacy block, byte-identical.
        if (fightAssessOn()) {
          try {
            if (fightAssessHook(Game, f, ctx, p, flee)) return true;
          } catch (e) {}
        } else try {
          const monsters = f.fighters.filter(x => x.kind === 'monster' && (x.hp || 0) > 0);
          let totalMhp = 0, maxWave = 1;
          for (const m of monsters) {
            totalMhp += m.maxHp || m.hp || 0;
            const md = ((Game.data || {}).monsters || []).find(d => d.id === m.monsterId);
            if (md && md.wave) maxWave = Math.max(maxWave, md.wave);
          }
          const pmax = p.maxHp || 100;
          // COURTKILL (scale-wall r18 arm 1, via ctx._huntCommit — set only by
          // the courtkill wrapper when COURTKILL=1, wave-3 unlocked, rung
          // unmet): a committed wave-3 hunt overrides the start-of-fight
          // walk-away. The ledger needs these kills and the r16 dmgmath
          // finding says wave-3 fights are winnable attrition (4-6 rounds at
          // mid build), not burst deaths. The <50% HP guard stays: starting
          // a wave-3 fight badly hurt is suicide, not a hunt. Gate off =
          // the block below, byte-identical.
          const huntCommitted = !!(ctx._huntCommit && maxWave === 3 && hpPct >= 0.5);
          // WAVE5REACH (scale-onramp wave-5 lever 2026-10-15, via ctx._w5Commit
          // — set only by the wave5reach wrapper when WAVE5REACH=1, wave-4
          // unlocked, wave-5 not yet, scholar >= 50% HP): a committed
          // wave-4+ facing overrides the start-of-fight walk-away, exactly
          // like _huntCommit does for wave-3. DESIGN CALL (see
          // evidence/2026-10-15/sim-wave5reach.md): the mid-fight 35% eject
          // below is UNCHANGED — wave-4 attrition is bloodier than wave-3,
          // so the hunt holds to 12% only via _huntCommit; a losing wave-4+
          // race still retreats at 35%. Gate off = the block below,
          // byte-identical.
          const wave5Committed = !!(ctx._w5Commit && maxWave >= 4 && hpPct >= 0.5);
          const outmatched = !(huntCommitted || wave5Committed) && (
            totalMhp > 2.5 * pmax ||
            (maxWave >= 2 && hpPct < 0.7) ||
            hpPct < 0.5);
          if (outmatched && monsters.length) {
            ctx.fledBad = (ctx.fledBad || 0) + 1;
            // FLEDBAD-PROBE (r146): sample the increment site (see
            // fledBadSample above) so the run can name the firing fight.
            try { fledBadSample(ctx, Game, monsters, totalMhp, maxWave, hpPct, pmax); } catch (e) {}
            const fr = flee();
            if (fr) return true;
            // directional-flee hold (at haven): no exit leads toward safety —
            // fall through to tricks/strikes below instead of pushing outward
          }
        } catch (e) {}
      }
      // LOSING-CONTROL FIRST (build-smallfixes 2026-11-05, trickcensus):
      // a held losing-window control (pocket_sand et al.) gets its window
      // BEFORE the 35% eject — the eject otherwise pre-empts the 35–50%
      // window entirely (a fighter jumping 58% → 31% in one round never
      // reaches the press). Only presses when losing and a control is held
      // and pressable; otherwise falls through to the eject unchanged.
      try { if (abilityPressPlay(Game, f, ctx, p, endTurn, { onlyLosing: true })) return true; } catch (e) {}
      // COURTKILL (scale-wall r18 arm 1, via ctx._huntCommit): committed wave-3
      // hunts hold to 12% — the r16 finding says these are winnable
      // attritions and cheat-death usually holds (103/104); fleeing at 35%
      // abandons winnable ledger kills mid-race. Gate off = 0.35, unchanged.
      if (hpPct < (ctx._huntCommit ? 0.12 : 0.35)) {
        // retreat toward the havenward edge — the barrier ends pursuit honestly
        const fr = flee();
        if (fr) return true;
        // directional-flee hold (at haven): fall through to tricks/strikes
      }
      // DPS-RACE ASSESSMENT (longsim scale-wall r1 2026-10-13): gauge the
      // damage race after a couple of exchanges; disengage a lost race while
      // HP is still high. Outranks trick play — a trick that isn't winning
      // the race doesn't save the fight.
      try {
        const _dpsVerdict = dpsRaceAssess(Game, f, ctx, p, flee);
        if (_dpsVerdict) return _dpsVerdict;
      } catch (e) {}
      // COMBAT BUTTONS (gap audit 2026-11-02, leg 1): press a held combat
      // ability when its condition holds, before trick play. A spent turn
      // returns handled; a refusal falls through to tricks/strikes.
      try { if (abilityPressPlay(Game, f, ctx, p, endTurn)) return true; } catch (e) {}
      // BEAST TRICKS (longsim combat r5 2026-10-12): play known monster
      // counters tactically before the generic strike-the-weakest. Never
      // overrides the walk-away assessment above.
      try { if (beastTrickPlay(Game, f, ctx, p, endTurn)) return true; } catch (e) {}
      // IN-FIGHT RECOVERY (stayrecover 2026-11-05, gate COMPETENT_RECOVER=1):
      // eat from the pack when hurt, instead of striking — the fighter
      // trades one strike for ~25 HP and the rounds to land more strikes.
      // Flee/ability/trick already had their chance above; this sits
      // before close/strike so a hurt fighter eats instead of walking
      // into range to die. Never eats instead of a killing blow (weakest
      // monster <= 50 HP: strike), never eats out of range (the
      // alternative there is closing, not striking — eat only where the
      // tradeoff is strike-vs-heal). The engine verb refuses honestly
      // (short pack, full HP, already acted) and spends nothing then.
      if (recoverOn() && hpPct < 0.50 && typeof Game.tbEatRations === 'function') {
        try {
          const w0 = (Game.equippedWeapon && Game.equippedWeapon()) || { range: 1 };
          const range0 = w0.range || 1;
          const px0 = p.mx != null ? p.mx : 4, py0 = p.my != null ? p.my : 4;
          const mons0 = (f.fighters || []).filter(function (x) { return x && (x.kind === 'monster' || x.kind === 'hostile') && (x.hp || 0) > 0 && !x.fled; });
          let weakestHp = null, inRange = false;
          for (const m of mons0) {
            const d = (typeof Game.fighterDistTo === 'function')
              ? Game.fighterDistTo(m, px0, py0)
              : Math.max(Math.abs((m.mx != null ? m.mx : 4) - px0), Math.abs((m.my != null ? m.my : 4) - py0));
            if (d != null && d <= range0) inRange = true;
            if (weakestHp == null || (m.hp || 0) < weakestHp) weakestHp = m.hp || 0;
          }
          if (inRange && weakestHp != null && weakestHp > 50) {
            const hpBefore = p.hp || 0;
            let packBefore = 0;
            try { packBefore = (Game.packKcal && Game.packKcal(Game.villagerId)) || 0; } catch (e2) {}
            if (packBefore >= 100) {
              const ate = Game.tbEatRations();
              if (ate) {
                ctx.recoverEats = (ctx.recoverEats || 0) + 1;
                let packAfter = packBefore;
                try { packAfter = (Game.packKcal && Game.packKcal(Game.villagerId)) || 0; } catch (e2) {}
                ctx.recoverKcal = (ctx.recoverKcal || 0) + Math.max(0, Math.round(packBefore - packAfter));
                ctx.recoverHp = (ctx.recoverHp || 0) + Math.max(0, (p.hp || 0) - hpBefore);
                // END TURN only if the eat did not already advance it
                // (tbEatRations advances when moveLeft is already 0 — e.g.
                // after a failed flee step; endTurn after that would
                // advance a second time and the monsters would act twice).
                if (Game.tbIsPlayerTurn && Game.tbIsPlayerTurn()) endTurn();
                return true;
              }
            }
          }
        } catch (e) { ctx.recoverErrors = (ctx.recoverErrors || 0) + 1; }
      }
      // MODERATOR MUTE (journey-landing r148): the moderator announces its
      // muted verb plainly and the suppression field is grid-visible — the
      // player always knows what is muted, and the coaching says it
      // outright (MOVE muted: "STRIKE or WAIT to flip the mute, then
      // move"; STRIKE muted: "Step OUT of the purple field, or vary your
      // verbs"). The old policy ignored the live mute and re-issued the
      // muted verb every round (1271 d25: two MOVE violations, +3/+6 to
      // Notices, 0 strikes while allies killed a 245-HP moderator — the
      // panel's only B-shape fight). The 'wait' trick in beastTrickPlay
      // covers this only when the counter is KNOWN; the mute itself is
      // live perception (announced + visible), so the guard reads it
      // directly and needs no knowledge gate. When the muted verb is the
      // one this turn would use and the scholar stands in the field, use
      // the other verb instead: MOVE muted + out of strike range -> WAIT
      // (silence flips the mute; tbPlayerWait auto-advances, never
      // endTurn after it); STRIKE muted + in range -> step to an adjacent
      // tile outside the field if one exists, else WAIT. Reads only live
      // engine state; fail-open when the engine lacks it. Never fires
      // outside the field (the mute binds only inside it) or when the
      // turn would not use the muted verb anyway.
      try {
        const _mod = (typeof Game.modLive === 'function') ? Game.modLive() : null;
        if (_mod && Array.isArray(_mod.modMuted) && _mod.modMuted.length &&
            typeof Game.modPlayerInField === 'function' && Game.modPlayerInField(_mod)) {
          const _muted = _mod.modMuted;
          const _live = (f.fighters || []).filter(function (x) { return x && x.kind === 'monster' && (x.hp || 0) > 0 && !x.fled; });
          if (_live.length) {
            _live.sort(function (a, b) { return (a.hp || 0) - (b.hp || 0); });
            const _tgt = _live[0];
            const _w0 = (Game.equippedWeapon && Game.equippedWeapon()) || { range: 1 };
            const _px0 = p.mx != null ? p.mx : 4, _py0 = p.my != null ? p.my : 4;
            const _tmx0 = _tgt.mx != null ? _tgt.mx : 4, _tmy0 = _tgt.my != null ? _tgt.my : 4;
            const _d0 = Math.max(Math.abs(_tmx0 - _px0), Math.abs(_tmy0 - _py0));
            const _inRange = _d0 <= (_w0.range || 1);
            if (_muted.indexOf('move') >= 0 && !_inRange) {
              // MOVE muted + out of strike range: any close step is a
              // violation. WAIT to dilute the verb window and flip the
              // mute; the monster's turn changes the geometry meanwhile.
              ctx.modMuteWaits = (ctx.modMuteWaits || 0) + 1;
              if (typeof Game.tbPlayerWait === 'function') { try { Game.tbPlayerWait(); } catch (e) {} }
              else if (Game.tbIsPlayerTurn && Game.tbIsPlayerTurn()) endTurn();
              return true;
            }
            if (_muted.indexOf('strike') >= 0 && _inRange) {
              // STRIKE muted + in range: a strike is a violation. Step
              // to an adjacent tile outside the field if one exists,
              // else WAIT to flip the mute.
              const _field = Array.isArray(_mod.modField) ? new Set(_mod.modField) : null;
              let _stepped = false;
              if (_field) {
                const _cands = [];
                for (let _dx = -1; _dx <= 1; _dx++) for (let _dy = -1; _dy <= 1; _dy++) {
                  if (!_dx && !_dy) continue;
                  const _cx = _px0 + _dx, _cy = _py0 + _dy;
                  if (_cx < 0 || _cx > 8 || _cy < 0 || _cy > 8) continue;
                  if (_field.has(_cx + ',' + _cy)) continue;
                  _cands.push([_cx, _cy]);
                }
                for (const _c of _cands) {
                  if (Game.tbIsPlayerTurn && !Game.tbIsPlayerTurn()) break;
                  const _ox = p.mx, _oy = p.my;
                  try { Game.tbPlayerMove(_c[0], _c[1]); } catch (e) {}
                  if (p.mx !== _ox || p.my !== _oy) { _stepped = true; break; }
                }
              }
              if (_stepped) {
                ctx.modMuteStepsOut = (ctx.modMuteStepsOut || 0) + 1;
                if (Game.tbIsPlayerTurn && Game.tbIsPlayerTurn()) endTurn();
              } else {
                ctx.modMuteWaits = (ctx.modMuteWaits || 0) + 1;
                if (typeof Game.tbPlayerWait === 'function') { try { Game.tbPlayerWait(); } catch (e) {} }
                else if (Game.tbIsPlayerTurn && Game.tbIsPlayerTurn()) endTurn();
              }
              return true;
            }
          }
        }
      } catch (e) {}
      const alive = f.fighters.filter(x => x.kind === 'monster' && (x.hp || 0) > 0);
      if (!alive.length) return false;
      alive.sort((a, b) => (a.hp || 0) - (b.hp || 0));
      const tgt = alive[0];
      const px = p.mx != null ? p.mx : 4, py = p.my != null ? p.my : 4;
      const tmx = tgt.mx != null ? tgt.mx : 4, tmy = tgt.my != null ? tgt.my : 4;
      // CLOSE THE DISTANCE (coverage 2026-10-09): striking out of range is a
      // no-op that never advances the turn. Move adjacent first, then strike.
      // (Grid is 0..8; skip off-grid and monster-occupied tiles.)
      try {
        const w = (Game.equippedWeapon && Game.equippedWeapon()) || { range: 1 };
        const d0 = Math.max(Math.abs(tmx - px), Math.abs(tmy - py));
        if (d0 > (w.range || 1)) {
          // APPROACH FALLBACK (sim-approachfall-b, gate on only): a fight
          // already marked approach-blocked does NOT re-issue the failed
          // step. Re-pick a reachable adjacent tile first; with none,
          // WAIT so the monster's turn can change the geometry.
          if (approachFallbackOn()) {
            const sig = approachMonsterSig(f);
            if (ctx._approachSig !== sig) {
              ctx._approachSig = sig;
              ctx._approachStuck = null;
              ctx._approachBlockedFor = null;
              ctx._approachWaits = 0;
              ctx._approachFailedTiles = {};
            }
            if (ctx._approachBlockedFor === f.id) {
              let alt = null;
              if (typeof Game.findPath === 'function') {
                const occ2 = new Set(
                  f.fighters.filter(x => x.alive && x.key !== 'p').map(x => x.mx + ',' + x.my));
                const cands = [];
                for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
                  if (!dx && !dy) continue;
                  const cx = tmx + dx, cy = tmy + dy;
                  if (cx < 0 || cx > 8 || cy < 0 || cy > 8) continue;
                  if (occ2.has(cx + ',' + cy)) continue;
                  // Skip tiles a step already failed on this geometry
                  // (the "Too far" case: findPath succeeds but the step
                  // still moves nowhere — re-picking it would loop).
                  if (ctx._approachFailedTiles && ctx._approachFailedTiles[cx + ',' + cy]) continue;
                  cands.push({ cx: cx, cy: cy, dd: Math.max(Math.abs(cx - px), Math.abs(cy - py)) });
                }
                cands.sort(function (a, b) { return a.dd - b.dd; });
                for (const c of cands) {
                  try {
                    const rp = Game.findPath(px, py, c.cx, c.cy);
                    if (rp && rp.length) { alt = c; break; }
                  } catch (e) {}
                }
              }
              if (alt) {
                // Same STEP-DON'T-TELEPORT rule as the live path below.
                try {
                  let dx = alt.cx, dy = alt.cy;
                  const ml = (p.moveLeft || 0);
                  if (ml > 0 && typeof Game.findPath === 'function') {
                    const path = Game.findPath(px, py, alt.cx, alt.cy);
                    if (path && path.length > ml) {
                      const step = path[ml - 1];
                      dx = step[0]; dy = step[1];
                    }
                  }
                  Game.tbPlayerMove(dx, dy);
                } catch (e) {}
                ctx.closed = (ctx.closed || 0) + 1;
                let moved = false;
                try { const pa = Game.tbFighter('p'); moved = !!(pa && (pa.mx !== px || pa.my !== py)); } catch (e) {}
                if (moved) {
                  ctx._approachBlockedFor = null;
                  ctx._approachStuck = null;
                  ctx._approachWaits = 0;
                  ctx.approachRepickSteps = (ctx.approachRepickSteps || 0) + 1;
                } else {
                  // Re-pick step failed too: blacklist this tile for this
                  // geometry so the next blocked turn tries another tile
                  // or waits instead of re-issuing the same failed step.
                  if (!ctx._approachFailedTiles) ctx._approachFailedTiles = {};
                  ctx._approachFailedTiles[alt.cx + ',' + alt.cy] = 1;
                }
                endTurn();
                return true;
              }
              // No reachable adjacent tile: WAIT (auto-advances; never
              // endTurn after it). After 5 frozen waits, re-probe the
              // step next turn in case a wall expired.
              if (typeof Game.tbPlayerWait === 'function') {
                try { Game.tbPlayerWait(); } catch (e) {}
                ctx.approachFallbackWaits = (ctx.approachFallbackWaits || 0) + 1;
              } else { endTurn(); }
              ctx._approachWaits = (ctx._approachWaits || 0) + 1;
              if (ctx._approachWaits >= 5) { ctx._approachBlockedFor = null; ctx._approachWaits = 0; }
              return true;
            }
          }
          const occupied = new Set(
            f.fighters.filter(x => x.alive && x.key !== 'p').map(x => x.mx + ',' + x.my));
          let bx = null, by = null, bd = 1e9;
          for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
            if (!dx && !dy) continue;
            const cx = tmx + dx, cy = tmy + dy;
            if (cx < 0 || cx > 8 || cy < 0 || cy > 8) continue;
            if (occupied.has(cx + ',' + cy)) continue;
            const dd = Math.max(Math.abs(cx - px), Math.abs(cy - py));
            if (dd < bd) { bd = dd; bx = cx; by = cy; }
          }
          if (bx != null) {
            // R128 CLOSE-FALLBACK (journey-landing r128): the old code
            // stepped toward the single best tile (bx,by) above, called
            // tbPlayerMove once, IGNORED the result, and counted
            // ctx.closed. The probe proved the live 4-identical-failed-
            // steps case (scan 1209 d13: (8,0)->(5,3) "No path there." x4)
            // comes from THIS path, not from a dodge. closeStep tries
            // every adjacent tile, nearest first, and counts closed only
            // on a real move. (bx,by) is kept for the gated approach-
            // fallback bookkeeping below, which blacklists it on failure.
            const cr = closeStep(Game, f, ctx, p, px, py, tmx, tmy);
            if (cr === 'moved') ctx.closed = (ctx.closed || 0) + 1;
            else if (cr === 'stuck') {
              ctx.closeStuckTurns = (ctx.closeStuckTurns || 0) + 1;
              ctx._closeStuck = { from: [px, py], target: [tmx, tmy] };
            }
            // APPROACH FALLBACK bookkeeping (gate on only): a step that
            // moves nowhere counts toward the 3-stuck-turn mark; a step
            // that moves clears the state. Turns with no step attempt
            // (bx == null) are not counted — the analyzer's failed-step
            // definition needs a move action to read.
            if (approachFallbackOn()) {
              let moved = false;
              try { const pa = Game.tbFighter('p'); moved = !!(pa && (pa.mx !== px || pa.my !== py)); } catch (e) {}
              if (moved) {
                ctx._approachStuck = null;
                ctx._approachBlockedFor = null;
                ctx._approachWaits = 0;
              } else {
                let st = ctx._approachStuck;
                if (!st || st.for !== f.id) st = ctx._approachStuck = { for: f.id, turns: 0 };
                st.turns++;
                ctx.approachStuckTurns = (ctx.approachStuckTurns || 0) + 1;
                // Blacklist the failed tile for this geometry so the
                // blocked branch's re-pick does not re-choose it.
                if (!ctx._approachFailedTiles) ctx._approachFailedTiles = {};
                ctx._approachFailedTiles[bx + ',' + by] = 1;
                if (st.turns >= 3 && ctx._approachBlockedFor !== f.id) {
                  ctx._approachBlockedFor = f.id;
                  ctx.approachFallbackMarks = (ctx.approachFallbackMarks || 0) + 1;
                }
              }
            }
          }
          endTurn();
          return true;
        }
      } catch (e) {}
      // STRIKE THEN END TURN (coverage 2026-10-09): tbPlayerStrike leaves
      // moveLeft > 0, so the turn never auto-advances — the policy spun on
      // "Already acted" forever, freezing the game clock. End explicitly.
      try { Game.tbPlayerStrike(tgt.key); ctx.struck = (ctx.struck || 0) + 1; } catch (e) {}
      if (ctx._dpsRace) ctx._dpsRace.strikes++; // DPS-race assessment (scale-wall r1): count real strikes
      endTurn();
      return true;
    } catch (e) { return false; }
  },
};

module.exports = { competent, competentEat, havenPutDown, putDownLog, putDownTotals, keepInPack, havenTakeKcal, gameHavenTakeKcal, packEatOnce, beastStrikeTarget, beastTrickPlay, legacyFleeWalk, beastDodgeMove, closeStep, fledBadSample, walkTo, walkHome, thirstWalkHome, goHomeStanding, standingHomeOn, workTrapline, workTraplineSet, forageTripSeedFirst, sortHaul, donateHaul, needTrip, keepKnife, armUp, gearUp, stoneRun, clearRubbleForStone, sootheTrauma, channelDevotion, eveningFeast, feastFightRoad, feastOn, recentGives, surplusFeast, surplusFeastOn, talkRound, deepTalk, talkOn, raiserSeatOn, RAISER_SEAT_BONUS, counterAnswerOn, answerPendingCounter, courtAnswerOn, answerPendingCourt, COURT_ANSWERS, courtShape, retendOn, retendLinks, RETEND_TRUST_BAR, RETEND_MIN_AGE, RETEND_MAX_PER_DAWN, RETEND_PANTRY_MIN, RETEND_LIVING_MIN, sitVerbOn, takeSeatVerb, sitVerbPickOption, sitVerbDrain, sitVerbDeliverFirst, SITVERB_CAPSTONES, doorChoiceOn, doorChoiceStandings, doorChoicePick, doorTieOn, doorTieSignals, doorPersonOn, DOORPERSON_RANK, doorPersonIdentity, waitFullOn, waitFullDistance, waitFullLiving, waitFullDecision, capFirstOn, capFirstDeliver, CAPFIRST_PRICE, capDeliverOn, capDeliverVerb, soleShortOn, soleShortWindow, soleShortVerb, WAITFULL_MAX_DAWNS, WAITFULL_HARD_STOP_DAY, WAITFULL_MAX_DISTANCE, pantryKcalTotal, COUNTER_SWEETEN_PANTRY_MIN, COUNTER_SWEETEN_KCAL, pickTalkTargets, pickTalkChoice, holdConversation, talkScore, turnpickOn, talkChoiceScore, acceptfloorOn, acceptrationOn, tradepriceOn, tradepriceContext, tradepriceAccepts, tradepricePick, isConsequentialAccept, endfillerOn, isFillerTalkChoice, fillerOnlyMenu, rolepickOn, isRolepickChoice, rolefitOn, rolefitContext, rolefitScores, rolevacancyOn, rolefitMedical, keepPromises, dpsRaceAssess, dpsRaceInit, dpsRaceOn, dirFleeOn, fleeRepairOn, recoverOn, approachFallbackOn, approachMonsterSig, chooseFleeDir, fleeDirScore, markRecover, recovering, recoverStep, DIR_FLEE_HAVEN, fightAssessOn, fightAssessRace, fightAssessDPR, fightAssessHook, fightAssessSkipTile, fightAssessLore, w2disengageOn, w2disengageSkipTile, W2_DISENGAGE_TOP4, W2_DISENGAGE_ARMOR_GATE, armorWantsVine, retend2On, retend2PantryMin, RETEND2_TEND_KCAL, RETEND2_KCAL_PER_MOUTH, tradePeerOn, tradePeerVerb, tradePeerEligible, TRADEPEER_OPINION_MIN, TRADEPEER_THROTTLE_DAYS, TRADEPEER_DECLINE_COOLDOWN, TRADEPEER_BONDS_MAX, charterCourtOn, charterCourtLeadLinks, CHARTERCOURT_LEAD_LINKS_MIN, feastVerb, feastVerbOn, FEASTVERB_BUYOUT_PANTRY_MIN, feastTimingOn, feastTimingGate, FEASTTIMING_W4_BAR, feastGateMode, feastGateGate, courtWarmOn, courtWarmVerb, courtWarmTarget, COURTWARM_MAX_TRIPS, COURTWARM_TRIP_SPACING, COURTWARM_SHARE_KCAL, COURTWARM_PACK_MIN, COURTWARM_DAY_MIN, COURTWARM_MAX_ATTEMPTS, opinionWarmOn, thirdSupplyOn, thirdPaceOn, thirdPaceVerb, THIRDPACE_SPACING, OPINIONWARM_MAX_TRIPS, OPINIONWARM_TRIP_SPACING, OPINIONWARM_MAX_ATTEMPTS, askAtWarmOn, leadRestraintOn, leadRestraintDecision, courtedFireIds, LEADRESTRAINT_MAX_TRIPS, LEADRESTRAINT_MAX_ATTEMPTS, restraintReleaseMode, currentCourtTargetId, RESTRAINTRELEASE_EXPIRY_DAYS, shapeCommitMode, shapeCommitActive, shapeCommitState, shapeUrgencyOn, shapeThirdCandidates, shapeGuardedMode, SHAPEDELAY_DEADLINE_DAYS, SHAPEDELAY35_DEADLINE_DAYS, SHAPECOMMIT_URGENCY_MAX_TRIPS, SHAPECOMMIT_URGENCY_MAX_ATTEMPTS, SHAPECOMMIT_URGENCY_SPACING, SHAPECOMMIT_URGENCY_OPINION_FLOOR, SHAPECOMMIT_URGENCY_THROTTLE_DAYS };


// The public shared gearing routine, also used by prepared policy proofs.
module.exports.gearUp = gearUp;
module.exports.canBoilHere = canBoilHere;
module.exports.drinkSafe = drinkSafe;
module.exports.sitAtTable = sitAtTable;
module.exports.tableOptionScore = tableOptionScore;
module.exports.tableDoorState = tableDoorState;
module.exports.tableStakesState = tableStakesState;

module.exports.workGarden = workGarden;
module.exports.staffDeadfallDuty = staffDeadfallDuty;
module.exports.doorstepStep = doorstepStep;
module.exports.DEADFALL_PILE_WANT = DEADFALL_PILE_WANT;
module.exports.DEADFALL_WANT = DEADFALL_WANT;
module.exports.DOORSTEP_HUNGER = DOORSTEP_HUNGER;
module.exports.donateSurplus = donateSurplus;
module.exports.counterPlay = counterPlay; // playloop.js staffHaven
module.exports.workWater = workWater; // playloop.js staffHaven
module.exports.hearthShort = hearthShort;
module.exports.cisternLow = cisternLow;
module.exports._tradePeerOn = tradePeerOn; // test-capable-capstone-work.js
module.exports.HEARTH_WOOD_HANDS = HEARTH_WOOD_HANDS;
module.exports.COOK_ASK_KCAL = COOK_ASK_KCAL;
module.exports.assignAnother = assignAnother;
module.exports.staffFoodByRead = staffFoodByRead; // test-ask-says-food.js
module.exports.foodAskGain = foodAskGain; // playloop.js people()
module.exports.readsAskCard = readsAskCard;
module.exports.releaseAsks = releaseAsks; // sim-fishfallback-b proof test
module.exports.abilityPressPlay = abilityPressPlay; // test-keepsake-payoffs (2026-11-14)
