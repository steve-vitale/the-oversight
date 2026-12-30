// @ontology
// system: food
// description: Food reality system. Food must be known-edible AND in edible state. Processing changes net calories.
// provides:
//   - fireBlockWhy() -> why there is no fire to cook on: 'the hearth is cold' at a cold Haven (havenWork.js havenHearthLit), else 'needs fire'
//   - rawFlesh() -> {foodKind, foodState, diseaseRisk}: what cleaned, uncooked meat or fish is, whoever took it (stockPantry's raw option)
//   - blendHarvestShares(parts) / mergeHarvestShares(target, incoming, units)
//   - blendGardenShares(parts) / recordGardenIntake(eater, portions)
//   - harvestOrigin(id) / captureIntakeEater(id)
//   - recordHarvestIntake(eater, portions, route) / recordHarvestDraw(eater, draw, route, nourishment, share)
//   - queueHarvestMeal(eater, draw, route, nourishment)
//   - foodMarker()
//   - cleanCarcass()
//   - preyBoltPreview(a) -> {x, y, dir, edge} | {boxed} | {scatter} | {water} | {spent} | {stuck}: where a struck animal would bolt from where you stand now, by preyReaction's own rule (Track reads it: sense review 2026-12-17 #14)
//   - carcassToMeat()
//   - cookFood()
//   - detoxOf(it) / needsDetox(it) / detoxFood(idx, container): a plant whose data names a detox (bitter manioc, cassava) is unprocessed until it is grated and fermented, then pressed and roasted (blind study 1, H)
//   - renderFat()
//   - pemmicanSets()
//   - pemmicanPlan()     (per-set picks + honest bar counts, no consumption)
//   - pemmicanPreview()  (honest {sets, bars} for the UI label)
//   - makePemmican()
//   - cookTransform()
//   - cookClassFor()
//   - cookOutcome()
//   - consumeCookFire()
//   - downgradeOutcome()
//   - stacksMatch()       (fungibility gate for stack merging)
//   - spoilBonusDays()    (preservation_instinct shelf-life bonus)
//   - isSpoiled()         (bonus-aware spoilage boundary)
//   - asRot(it), buryRot(t), fedMore(t, n), rotCarriers(), villagerFeedsGround(vid, t)  (Compost King: rot is weight and no food; the ground it goes into gives a tenth more)
//   - spoilSlowOf(who)    (preserve_food spoil_slow: shelf-life multiplier in a person's keeping)
//   - slowSpoilage()      (dawn: food in a preserver's keeping ages slower)
//   - isPrepMaterial(it) / takePrepMaterial(idx, units) (actual counter stock into the pack)
//   - takePrepFood(idx, units) (finished personal counter food into the pack)
//   - testCautiouslyTicks(lump, rush) -> the most ticks a cautious test can take (the counter's label says it)
//   - experimentWith()    (nibble: calorie/sickness knowledge without ID; bridges testCautiously)
//   - bellyAfter(next)    (belly after an intake or cost: held to the cap; a belly a fallen cap left above it keeps what it holds and no intake raises it)
// rules:
//   - prey_flinch_is_a_line: a struck animal bolts when its fleeP passes 0.5 and holds otherwise, never a coin; preyReaction(a, true) reads it dry (Steve 2026-12-17 "Very few things dice-driven.") (code: food.js)
//   - raw_penalty: true (code: food.js)
//   - processing_required: true (code: food.js)
//   - experiment_bridges: true (code: food.js — nibbles grant calSense/riskSense on the L0 entry, never identify; testCautiously reads entry.experiments)
//   - no_creation: true (code: food.js — processing never nets kcal; specialist preserve capped at 1.00x)
// consumes:
//   - scholar.inventory
//   - state.codex.plants
/* FOOD REALITY SYSTEM
 *
 * Steve's design: the foraging loop felt like "wander out there and grab
 * unlimited free food." Now food is a system to learn, not a number to grab:
 *
 * 1. KNOWLEDGE-GATED RECOGNITION — an unfamiliar plant isn't food until you
 *    know it's edible (identify it, be taught, read about it). Unknown hauls
 *    sit in your pack as "unfamiliar plant," uncounted and uneaten.
 * 2. FOOD STATES — raw < cleaned < cooked < preserved. Each step costs time,
 *    tools, knowledge; each step changes net calories and disease risk.
 *    - nuts: in-shell (not food) -> shelled (net < gross; shells weigh)
 *    - game: carcass (not food, spoils fast) -> cleaned raw (60% kcal by ordinary hands, risky,
 *      portions capped ~500 kcal — no 30k slabs) -> cooked (100%, safe)
 *      -> preserved (90%, keeps ~a month)
 *    - fat: raw slabs (inedible) -> rendered tallow (90%, keeps ~3 months)
 *    - pemmican: dried meat + rendered fat + berries -> 600-kcal bars,
 *      keeps ~4 months. The top preservation tier — the long road pays best.
 *    PRESERVATION TIERS (Steve 2026-10-09): longer/more-involved = better.
 *    cleaned 2d < cooked 5d < smoked 30d < rendered fat 90d < pemmican 120d.
 * 3. TECHNIQUE KNOWLEDGE — cleaning/cooking/preserving require knowing how.
 *    Backgrounds grant it; specialists teach by example (watch twice, learn);
 *    attempting blind works but messy — and teaches.
 * 4. SPECIALIST ECONOMY — villagers hone what they're good at (occupation ->
 *    specialty). Haul everything to the pantry; let the butcher clean, the
 *    cook cook, the preserver smoke. They do it better than you.
 * 5. PREY FLEES — turkey/deer/rabbit react to approach (graze -> wary ->
 *    bolt) and to the strike itself. Hunting is stalking, not statues.
 * 6. PANTRY CAPACITY — the pantry and water store have real caps, expandable
 *    with materials + labor. Storage is a goal, not a given.
 *
 * Self-attaching module: attaches methods to Game, wraps a few. Game.js
 * gets only tiny surgical hooks (marked FOOD REALITY).
 */
(function () {
  'use strict';
  const G = (typeof globalThis !== 'undefined' && globalThis.Scattering && globalThis.Scattering.Game)
    ? globalThis.Scattering.Game
    : (typeof Game !== 'undefined' ? Game : null);
  if (!G) return;
  // Processing has physical results even before the flesh is identified.
  // Keep those results private; learning may reveal them, never recalculate
  // the butcher's yield, fire outcome or actual portions.
  const hasUnrevealedMeat = it => Number.isFinite(it?.unrevealedMeat?.kcalEach) && it.unrevealedMeat.kcalEach >= 0;
  const meatCookInput = it => hasUnrevealedMeat(it) ? { ...it, kcalEach: it.unrevealedMeat.kcalEach } : it;
  const hideMeatResult = (it, kcalEach, safe, prep) => {
    it.unrevealedMeat = { kcalEach, safe, prep };
    it.kcalEach = 0; it.edible = false; it.safe = false;
    it.prep = '⚠️ Prepared, but still unknown flesh. Test it cautiously before trusting it.';
  };
  const meatOptions = (game, it, options) => {
    const mid = String(it.plantId || '').replace(/^meat_/, '');
    if (it.foodKind !== 'meat' || !game.monsterMeatGated(mid) || game.monsterFoodSafe(mid)) return options;
    return options.filter(o => o.id !== 'raw').map(o => ({ ...o, detail: o.detail
      .replace(/~?[\d,]+(?: kcal|\/portion)/g, 'yield unknown until tested')
      .replace(/\bsafe\b/g, 'edibility still unknown') }));
  };
  // Private meal identities bind the original living eater to this run.
  // No lookup here hydrates a person or consumes game randomness.
  const intakeFrames = new WeakMap();
  const knownPerson = (game, id) => (game.data.villagers || []).find(p => p.id === id)
    || game.state.village?.rosterChars?.[id]
    || (game.data.background_survivors || []).find(p => p.id === id);

  // ---------- data ----------

  // Nuts: detected from preparation text (crack/shell) + explicit ids.
  const NUT_IDS = { hickory_nut: 1, acorn_white_oak: 1 };
  const NUT_RE = /crack|shell|husk/i;
  // Plants that MUST be cooked (raw is a gamble).
  const MUST_COOK_RE = /must be cooked|must leach|never eat raw/i;
  // Honest placeholder when preparation is not yet known (L1). refreshItemPrep
  // replaces it once prepKnown/L2 is earned. (break-it knowledge 2026-10-10)
  const PREP_UNKNOWN = 'Identified — preparation unknown. Eat it or reach L2 to learn.';

  // Occupation -> food specialties. Emergent, not classes: your old life is
  // what you know. skill 1 = competent, 2 = good, 3 = master.
  const SPECIALTIES = {
    // (establishment r35 2026-10-24: same ghost class r31 fixed for
    // preserver — 'line cook / hunter', 'veterinary tech', 'sushi chef',
    // 'park ranger', 'cafeteria manager' matched no real occupation, while
    // the real food trades were unmapped. Butcher now covers the
    // field-to-table trades; cook adds butcher, mirroring the
    // villagerCompetence cook list. 'hunter' STAYS at 3: it looked like a
    // ghost in the JSON pool, but drifters arrive as hunters (membership.js
    // genApplicant) — removing it regressed a live hunter on seed 124, and
    // the r35 census caught it. Ghost removal alone changes nothing
    // in-game (those rows matched nobody); the additions are the fix.)
    butcher: [ // cleaning/gutting game
      { m: 'hunter', s: 3 }, { m: 'hunting guide', s: 3 }, { m: 'veterinarian', s: 3 }, { m: 'butcher', s: 3 },
      { m: 'fisherman', s: 2 }, { m: 'fishing guide', s: 2 }, { m: 'chef', s: 2 },
      { m: 'farmer', s: 2 }, { m: 'line cook', s: 2 }, { m: 'rancher', s: 2 }, { m: 'sailor', s: 2 },
    ],
    cook: [ // cooking: more kcal, safer
      { m: 'chef', s: 3 }, { m: 'cook', s: 2 }, { m: 'baker', s: 2 }, { m: 'butcher', s: 2 },
    ],
    preserver: [ // smoking/drying/salting: keeps longer
      // (establishment r31 2026-10-24: the old table matched almost nobody in
      // the real 79-occupation pool — 'park ranger' never existed, and the
      // food occupations 'hunting guide'/'fishing guide'/'sailor'/'butcher'/
      // 'line cook'/'rancher'/'beekeeper'/'mushroom grower' were unmapped, so
      // 47/48 villagers across 4 seeds read preserver 0 and every rack ran
      // blind. Jerky is the hunter tradition; salt fish the sailor's.)
      { m: 'fisherman', s: 3 },
      { m: 'fishing guide', s: 2 }, { m: 'hunting guide', s: 2 },
      { m: 'sailor', s: 2 }, { m: 'chef', s: 2 }, { m: 'line cook', s: 2 },
      { m: 'butcher', s: 2 }, { m: 'farmer', s: 2 }, { m: 'rancher', s: 2 },
      { m: 'beekeeper', s: 1 }, { m: 'mushroom grower', s: 1 },
    ],
    spotter: [ // plant identification help (future: faster ID)
      // (r35: 'botanist'/'hiker'/'park ranger'/'herbalist' were ghosts; the
      // real plant trades are the forager, the arborist, the florist, and
      // the mushroom grower. Wild food forager is the master here.)
      { m: 'wild food forager', s: 3 }, { m: 'gardener', s: 2 }, { m: 'farmer', s: 2 },
      { m: 'arborist', s: 2 }, { m: 'florist', s: 2 }, { m: 'mushroom grower', s: 1 },
    ],
    builder: [ // pantry/storage upgrades: cheaper, faster
      // (r35: 'construction worker'/'engineer' were ghosts; the real
      // building trades in the pool are carpenter, mason, roofer, mechanic.
      // This widens WHO counts as a builder, not the palisade mechanism —
      // r32: the wall is stockpile-gated, and builder skill never fed it.)
      { m: 'carpenter', s: 3 }, { m: 'mason', s: 2 }, { m: 'roofer', s: 2 }, { m: 'mechanic', s: 1 },
    ],
  };

  // Occupation -> processing techniques the PLAYER starts knowing.
  const TECHNIQUE_GRANTS = {
    // (r35: clean/cook grants mirror the widened SPECIALTIES tables above —
    // a player and a villager with the same occupation now agree on who
    // knows cleaning and cooking. The dropped 'camper'/'scout'/'hiker'
    // camp-cooking intent has no real-occupation equivalent in the pool.)
    clean: ['hunter', 'veterinarian', 'fisherman', 'fishing guide', 'hunting guide', 'chef', 'line cook', 'farmer', 'rancher', 'sailor', 'butcher'],
    cook: ['chef', 'cook', 'baker', 'butcher'],
    preserve: ['chef', 'fisherman', 'fishing guide', 'hunting guide', 'sailor', 'line cook', 'butcher', 'farmer', 'rancher', 'beekeeper'],
    // (r31 2026-10-24: 'smoker' matched no real occupation; aligned with the
    // widened SPECIALTIES.preserver — a sailor-player and a sailor-villager
    // now agree on who knows preservation.)
    shell: null, // everyone knows: crack and pick. Obvious.
  };

  const TECHNIQUE_NAMES = { clean: 'cleaning game', cook: 'cooking', preserve: 'preserving food', shell: 'shelling nuts', render: 'rendering fat' };

  // Disease profiles.
  const RISK = {
    rawMeat: { p: 0.35, dmg: 12, note: 'raw meat' },
    mustCook: { p: 0.25, dmg: 8, note: 'raw (it needed cooking)' },
    acornRaw: { p: 0.10, dmg: 5, note: 'raw acorn (white oak is mildest — red oak would be worse)' },
    // UNDETOXED (w11 2026-12-26, the lead's call; agent decision, not Steve's
    // words): a plant whose data names a detox (bitter manioc, cassava)
    // carries its raw danger until the detox is done; the fire alone does
    // not clear it. The same shape as mustCook. The numbers are B's
    // candidate, judged by the manioc 16 (evidence/2026-12-26/manioc).
    undetoxed: { p: 0.35, dmg: 12, note: 'not detoxed (cyanide)', detox: true },
  };
  const RISK_SFX = ' \u26A0\uFE0F Risky raw — cook it.';
  const DETOX_SFX = ' \u26A0\uFE0F Risky raw, and cooking alone will not make it safe: it needs its detox.';
  // applyRawRisk(item, plant): the raw danger an identified plant carries.
  // A detox in the data (bitter manioc, cassava) is the undetoxed risk; no
  // needsCooking, because the fire does not clear it (only detoxFood does).
  // "dangerShows": "learned" in the detox (bitter manioc, which looks
  // exactly like the sweet kind) keeps the danger off the item until the
  // eater has learned it (rawDangerKnown): "If you don't know, it doesn't
  // show." Otherwise prose that says it must be cooked is the mustCook
  // risk, as before. -> true when a risk was set.
  function applyRawRisk(item, plant) {
    if (!plant) return false;
    if (plant.detox) {
      item.diseaseRisk = Object.assign({}, RISK.undetoxed, plant.detox.dangerShows === 'learned' ? { learned: true } : {});
      if (!item.diseaseRisk.learned) item.prep = (item.prep || '') + DETOX_SFX;
      return true;
    }
    if (MUST_COOK_RE.test(plant.preparation || '')) {
      item.needsCooking = true;
      item.diseaseRisk = Object.assign({}, RISK.mustCook);
      item.prep = (item.prep || '') + RISK_SFX;
      return true;
    }
    return false;
  }

  // Lump forms: one opaque stack per form. The field bag, honestly lumped.
  const LUMP_FORMS = {
    shoots: { name: 'unknown shoots', unit: 'handful' },
    berries: { name: 'unknown berries', unit: 'handful' },
    roots: { name: 'unknown roots', unit: 'piece' },
    nuts: { name: 'unknown nuts', unit: 'handful' },
  };

  const methods = {

    // ---------- technique knowledge ----------

    foodTechniqueName(id) { return TECHNIQUE_NAMES[id] || null; },

    techniques() {
      const c = this.state.codex;
      if (!c.techniques) {
        c.techniques = { clean: false, cook: false, preserve: false, shell: true, render: false };
        // background grants: your old life taught you.
        const v = (this.data.villagers || []).find(x => x.id === this.villagerId);
        const occ = String((v && v.formerOccupation) || '').toLowerCase();
        for (const t of ['clean', 'cook', 'preserve']) {
          const grants = TECHNIQUE_GRANTS[t] || [];
          if (grants.some(g => occ.includes(g))) c.techniques[t] = true;
        }
      }
      return c.techniques;
    },

    knowsTechnique(t) {
      // KNOWLEDGE (2026-11-14): Food Preservation L1 (unlock preserve) IS
      // knowing the smoke — the solid job without the rough first try.
      if (t === 'preserve' && this.hasKnowledgeUnlock && this.hasKnowledgeUnlock('preserve')) return true;
      return !!this.techniques()[t];
    },

    learnTechnique(t, source) {
      const tech = this.techniques();
      if (tech[t]) return false;
      tech[t] = true;
      const how = source === 'watched' ? 'You\'ve watched it done twice now — your hands know the motions.'
        : source === 'trial' ? 'Messy, but it worked. Next time will be cleaner.'
        : 'You learn ' + (TECHNIQUE_NAMES[t] || t) + '.';
      this.say(`\u2605 Learned: ${TECHNIQUE_NAMES[t] || t}. ${how}`);
      return true;
    },

    // ---------- prep-text honesty ----------
    //
    // PREP LADDER (break-it knowledge 2026-10-10): preparation text is
    // prepKnown-track knowledge (earned by the first bite) or L2+ — the codex
    // L1 card withholds it ("Prep: unknown — eat it or reach L2 to learn"),
    // so items must not print what the codex withholds. Identification (L1)
    // names the item; the HOW comes later. Risk warnings ("Risky raw — cook
    // it") are safety, not prep mastery — those stay visible.
    itemPrepFor(pid) {
      const p = (this.data.plants || []).find(x => x.id === pid);
      if (!p) return '';
      const e = (this.state.codex.plants || {})[pid] || {};
      if (e.prepKnown || (e.level || 0) >= 2) return p.preparation || 'Edible. The Codex knows it now.';
      return PREP_UNKNOWN;
    },
    // refreshItemPrep(pid): preparation knowledge just landed (first bite, L2
    // harvests, deep grant) — items of this plant in your containers learn
    // how they're prepared. Only touches items still carrying the honest
    // placeholder (earned/custom prep — cautious-test verdicts, cooking
    // results — is left alone). Companion to refreshItemNames (which names).
    refreshItemPrep(pid) {
      const p = (this.data.plants || []).find(x => x.id === pid);
      if (!p) return;
      const e = (this.state.codex.plants || {})[pid] || {};
      if (!(e.prepKnown || (e.level || 0) >= 2)) return; // nothing earned — stay honest
      const full = p.preparation || 'Edible. The Codex knows it now.';
      const isNut = NUT_IDS[pid] || NUT_RE.test(p.preparation || '');
      const pantry = (this.state.village || {}).pantry;
      for (const cont of [this.state.scholar.inventory, this.state.scholar.prepStash, pantry]) {
        for (const it of (cont || [])) {
          if (!it || it.plantId !== pid || it.lump || it.foodKind === 'nut') continue;
          const cur = String(it.prep || '');
          if (cur.indexOf(PREP_UNKNOWN) !== 0) continue; // earned or custom — hands off
          const detoxRisk = !isNut && it.diseaseRisk && it.diseaseRisk.detox && !it.detoxed;
          const hadRisk = !isNut && !p.detox && (cur.endsWith(RISK_SFX) || MUST_COOK_RE.test(p.preparation || ''));
          it.prep = full + (detoxRisk ? DETOX_SFX : hadRisk ? RISK_SFX : '');
        }
      }
    },

    // ---------- item construction ----------

    // Provenance is a weighted share, never extra food or inferred old work.
    blendHarvestShares(parts) {
      const out = Object.create(null); let total = 0;
      for (const p of parts || []) {
        const weight = p.weight;
        if (!Number.isFinite(weight) || weight <= 0) continue;
        total += weight;
        const entries = Object.entries(p.item?.harvestShares || {}).filter(([,n]) => Number.isFinite(n) && n > 0 && n <= 1);
        const sum = entries.reduce((n,[,x]) => n+x, 0);
        for (const [id,n] of entries) out[id] = (out[id] || 0) + weight*n/Math.max(1,sum);
      }
      if (total > 0) for (const id of Object.keys(out)) out[id] /= total;
      return out;
    },
    mergeHarvestShares(target, incoming, units) {
      const garden = this.blendGardenShares([{item:target,weight:target.units || 0},
        {item:incoming,weight:units == null ? incoming.units || 0 : units}]);
      const shares = this.blendHarvestShares([{item:target,weight:target.units || 0},
        {item:incoming,weight:units == null ? incoming.units || 0 : units}]);
      if (Object.keys(shares).length) target.harvestShares = shares;
      else delete target.harvestShares;
      if (Object.keys(garden).length) target.gardenShares = garden;
      else delete target.gardenShares;
    },
    // Cultivated origin is separate from producer identity. Unknown food keeps
    // its weight in the denominator; names and current ability holdings cannot
    // identify a past crop. These four classes describe the harvested cycle.
    blendGardenShares(parts) {
      const out = Object.create(null); let total = 0;
      for (const p of parts || []) {
        if (!Number.isFinite(p.weight) || p.weight <= 0) continue;
        total += p.weight;
        const entries = ['ordinary','assisted','legacy','legacyAssisted']
          .map(key=>[key,p.item?.gardenShares?.[key]])
          .filter(([,n])=>Number.isFinite(n)&&n>0&&n<=1);
        const sum = entries.reduce((n,[,x])=>n+x,0);
        for (const [key,n] of entries) out[key]=(out[key] || 0)+p.weight*n/Math.max(1,sum);
      }
      if (total>0) for (const key of Object.keys(out)) out[key]/=total;
      return out;
    },
    recordGardenIntake(eater, portions) {
      if (!eater || intakeFrames.get(eater)!==this.state) return false;
      const accepted=(portions || []).filter(p=>Number.isFinite(p.kcal)&&p.kcal>0&&
        (p.nourishment==null || Number.isFinite(p.nourishment)&&p.nourishment>=0));
      if (!accepted.length) return false;
      const v=this.state.village;
      if (v.gardenIntakeTotals && v.gardenIntakeTotals.version!==1) {
        console.warn('[food] unsupported garden intake totals version'); return false;
      }
      const bucket=()=>({kcal:0,nourishment:0,origins:{},unclassified:{kcal:0,nourishment:0}});
      const totals=v.gardenIntakeTotals || (v.gardenIntakeTotals={version:1,startedDay:eater.day,records:0,...bucket(),roles:{}});
      const role=totals.roles[eater.role] || (totals.roles[eater.role]=bucket());
      for (const p of accepted) {
        const n=p.nourishment==null?p.kcal:p.nourishment,shares=this.blendGardenShares([{item:p.item || {},weight:1}]);
        const missing=Math.max(0,1-Object.values(shares).reduce((sum,x)=>sum+x,0));
        for (const book of [totals,role]) {
          book.kcal+=p.kcal;book.nourishment+=n;
          book.unclassified.kcal+=missing*p.kcal;book.unclassified.nourishment+=missing*n;
          for (const [key,share] of Object.entries(shares)) {
            const origin=book.origins[key] || (book.origins[key]={kcal:0,nourishment:0});
            origin.kcal+=share*p.kcal;origin.nourishment+=share*n;
          }
        }
      }
      totals.records++;return true;
    },
    harvestOrigin(id) {
      const person = id && knownPerson(this,id);
      return person?.id === id && !person.dead ? {[id]:1} : {};
    },
    captureIntakeEater(id) {
      const s=this.state?.scholar,v=this.state?.village,person=id&&knownPerson(this,id);
      if (!s || !v || person?.id !== id || person.dead ||
          (id===this.villagerId ? !(s.health>0) : (v.health?.[id] ?? 100)<=0)) return null;
      const frame=Object.freeze({who:id,day:s.day || 0,role:id===this.villagerId?'player':'npc'});
      intakeFrames.set(frame,this.state);return frame;
    },
    // Physical intake is recorded only at consumption. Day records are bounded;
    // lifetime totals prevent a time skip or delayed observation losing meals.
    recordHarvestIntake(eater, portions, route) {
      const frame=typeof eater==='string'?this.captureIntakeEater(eater):eater;
      if (!frame || intakeFrames.get(frame)!==this.state || typeof route!=='string' || !route) return false;
      const accepted=(portions || []).filter(p=>Number.isFinite(p.kcal)&&p.kcal>0&&
        (p.nourishment==null || (Number.isFinite(p.nourishment)&&p.nourishment>=0)));
      if (!accepted.length) return false;
      const v=this.state.village,day=frame.day,who=frame.who;
      if (v.harvestIntakeTotals && v.harvestIntakeTotals.version!==1) {
        console.warn('[food] unsupported intake totals version'); return false;
      }
      const book=v.harvestIntake || (v.harvestIntake={});
      for (const d of Object.keys(book)) if (Number(d)<day-7) delete book[d];
      const today=book[day] || (book[day]={});
      const rec=today[who] || (today[who]={kcal:0,nourishment:0,harvestKcal:{},harvestNourishment:{},routes:{}});
      const totals=v.harvestIntakeTotals || (v.harvestIntakeTotals={version:1,startedDay:day,records:0,kcal:0,nourishment:0,roles:{},actors:{},routes:{}});
      const actor=totals.actors[who] || (totals.actors[who]={kcal:0,nourishment:0});
      const role=totals.roles[frame.role] || (totals.roles[frame.role]={kcal:0,nourishment:0});
      const r=rec.routes[route] || (rec.routes[route]={kcal:0,nourishment:0});
      const lifetimeRoute=totals.routes[route] || (totals.routes[route]={kcal:0,nourishment:0});
      for (const p of accepted) {
        const n=p.nourishment == null ? p.kcal : p.nourishment;
        for (const sum of [rec,totals,actor,role,r,lifetimeRoute]) { sum.kcal+=p.kcal;sum.nourishment+=n; }
        for (const [owner,share] of Object.entries(this.blendHarvestShares([{item:p.item || {},weight:1}]))) {
          if (knownPerson(this,owner)?.id!==owner) continue;
          rec.harvestKcal[owner]=(rec.harvestKcal[owner] || 0)+share*p.kcal;
          rec.harvestNourishment[owner]=(rec.harvestNourishment[owner] || 0)+share*n;
        }
      }
      totals.records++;this.recordGardenIntake(frame,accepted);return true;
    },
    recordHarvestDraw(eater, draw, route, nourishment, share=1) {
      if (!Number.isFinite(share) || share<=0 || share>1) return false;
      const portions=(draw.items || []).map(p=>({item:p.item || {},kcal:(p.units || 0)*(p.effectiveKcal || 0)*share}));
      const total=portions.reduce((n,p)=>n+p.kcal,0);
      const usable=nourishment==null?total:nourishment;
      return this.recordHarvestIntake(eater,portions.map(p=>({...p,nourishment:total>0?p.kcal*usable/total:0})),route);
    },
    queueHarvestMeal(eater, draw, route, nourishment) {
      if (!this._harvestMealDeferred) return this.recordHarvestDraw(eater,draw,route,nourishment);
      this._harvestPantryMeal={eater,route,nourishment,draw:{taken:draw.taken,items:(draw.items || []).map(p=>({
        units:p.units,effectiveKcal:p.effectiveKcal,cooked:p.cooked,item:{harvestShares:p.item?.harvestShares,gardenShares:p.item?.gardenShares,spoilDay:p.item?.spoilDay,
          safe:p.item?.safe,diseaseRisk:p.item?.diseaseRisk,poisonRisk:p.item?.poisonRisk,plantId:p.item?.plantId,foodState:p.item?.foodState,
          foodKind:p.item?.foodKind,rawKcal:p.item?.rawKcal,needsCooking:p.item?.needsCooking}}))}};
    },

    // A foraged plant, knowledge-gated. Unknown plants aren't food yet.
    foodForageItem(plant, isKnown, units, kcal, day, harvestShares) {
      const isNut = NUT_IDS[plant.id] || NUT_RE.test(plant.preparation || '');
      const base = {
        plantId: plant.id, units, kg: 0.1,
        ...(harvestShares && Object.keys(harvestShares).length ? { harvestShares } : {}),
        unit: plant.unit, spoilDay: day + (plant.spoilageDays || 2),
      };
      if (!isKnown) {
        return Object.assign(base, {
          foodKind: 'plant', foodState: 'unknown', edible: false,
          kcalEach: 0, hiddenKcal: plant.caloriesPerUnit,
          name: plant.description || 'unfamiliar plant',
          prep: 'Unknown. Identify it before trusting it as food.',
        });
      }
      if (isNut) {
        return Object.assign(base, {
          foodKind: 'nut', foodState: 'in_shell', edible: false,
          kcalEach: 0, hiddenKcal: plant.caloriesPerUnit,
          // BELIEVED NAME (break-it knowledge 2026-10-10c): the item wears the
          // name the player believes — a false label is still their label.
          name: (this.plantCalledName ? this.plantCalledName(plant.id) : plant.name) + ' (in shell)',
          prep: 'Needs shelling — crack and pick the nutmeats. (Shell action)',
        });
      }
      const item = Object.assign(base, {
        foodKind: 'plant', foodState: 'ready', edible: true,
        kcalEach: plant.caloriesPerUnit,
        // BELIEVED NAME (break-it knowledge 2026-10-10c): see the nut branch.
        name: this.plantCalledName ? this.plantCalledName(plant.id) : plant.name,
      });
      // PREP LADDER (break-it knowledge 2026-10-10): preparation text is
      // prepKnown/L2+ knowledge — a fresh-foraged L1 plant gets the honest
      // placeholder until the first bite or L2 teaches it (refreshItemPrep).
      item.prep = this.itemPrepFor(plant.id);
      applyRawRisk(item, plant);
      if (plant.id === 'acorn_white_oak') {
        // shelled acorn still carries a whisper of tannin risk for the unknowing
        item.diseaseRisk = Object.assign({}, RISK.acornRaw);
      }
      return item;
    },

    // rawFlesh(): what cleaned, uncooked meat or fish is, whoever took it: the
    // same state and danger as a carcass you clean yourself (cleanCarcass).
    rawFlesh() { return { foodKind: 'meat', foodState: 'cleaned', diseaseRisk: Object.assign({}, RISK.rawMeat) }; },
    // A killed animal: carcass, not food. Clean it quickly — it spoils fast.
    foodCarcass(animal, kcal, day, how) {
      // POISON: belltoad throat sac is toxic. Eating it poisons you.
      // (Purify cures it — every problem needs an answer.)
      const isToad = animal.id === 'belltoad';
      const charred = how === 'charred';
      return {
        plantId: 'meat_' + animal.id, foodKind: 'meat', foodState: 'carcass',
        edible: false, units: 1, kcalEach: 0, hiddenKcal: kcal,
        spoilDay: day + 2, unit: 'carcass', how: how || 'hunted',
        ...(charred ? { charred: true } : {}),
        name: animal.name + (how === 'trapped' ? ' (trapped)' : charred ? ' (charred remains)' : ' (carcass)'),
        prep: isToad
          ? 'Gut it carefully — the throat sac is POISON. Do not eat the throat sac.'
          : 'Gut it quickly — clean with a knife. Spoils in ~2 days.',
        kg: Math.max(0.5, kcal / 1000),
        ...(isToad ? { poisonRisk: { p: 0.5, note: 'throat sac toxin' } } : {}),
      };
    },

    hasCuttingTool() {
      const s = this.state.scholar || {};
      const inv = (s.inventory || []).concat(s.tools || []);
      const re = /knife|machete|sharpened|blade/i;
      // BONDED RELICS (food r6 2026-10-12): the starting five are identity
      // objects, not tools — a bonded "Knife roll" is a roll that HOLDS
      // knives, not a blade. Seed-44 probe: the roll matched /knife/i and
      // the game believed the scholar was armed for 105 days — zero knap,
      // zero carcasses cleaned. Bonded items only count when their item def
      // is a real blade (class weapon/tool): a bonded Chef's knife still
      // cuts — it's a knife. A Knife roll doesn't.
      const bladeDef = (id) => {
        try {
          const def = (this.data.items || []).find(d => d && d.id === id) || {};
          return (def.class === 'weapon' || def.class === 'tool') &&
            re.test(String(def.name || '') + ' ' + String(def.id || ''));
        } catch (e) { return false; }
      };
      const hit = (i) => {
        if (!i) return false;
        if (!re.test(String(i.name || '') + ' ' + String(i.recipeId || '') + ' ' + String(i.itemId || ''))) return false;
        if (i.bonded) return bladeDef(i.itemId);
        return true;
      };
      if (inv.some(hit)) return true;
      // EQUIPPED (food r6 2026-10-12): a knife worn as a weapon is still a
      // held cutting tool. The old form only checked pack+tools, so knapping
      // a knife and equipping it as melee (the competent policy gears up for
      // the wild) made the game forget the scholar was holding it — sim
      // seed 11: 27 trap catches, 0 cleaned, the Stone knife equipped the
      // whole catch season. A held blade cuts meat whether it's in the pack
      // or in the hand.
      try {
        const eq = s.equipped || {};
        for (const k of Object.keys(eq)) { if (hit(eq[k])) return true; }
      } catch (e) {}
      return false;
    },

    // ---------- lumped unknowns ----------
    //
    // Steve's rule: unknown forageables do NOT split into per-species piles.
    // Same-form unknowns lump into ONE stack ("unknown shoots ×12"), like
    // reality. The stack secretly tracks its true species composition; the
    // player can't see through it in the field. Identification happens back
    // at camp, by people with knowledge — emptying the bag is a ritual.

    // One stack per form. The field bag is honest: you don't know what's what.
    // (Form comes from plants.json; falls back to shoots.)

    lumpFormOf(plant) {
      const f = plant && plant.form;
      return (f && LUMP_FORMS[f]) ? f : 'shoots';
    },

    lumpFormName(plant) {
      const f = this.lumpFormOf(plant);
      return (LUMP_FORMS[f] && LUMP_FORMS[f].name) || 'unfamiliar shoots';
    },

    findLump(container, form) {
      return (container || []).find(it => it && it.foodState === 'unknown' && it.lump && it.lumpForm === form) || null;
    },

    // addUnknownToLump: the game never loses track of what is what, even
    // though the player sees one opaque stack.
    addUnknownToLump(plant, units, day, container, harvestShares, gardenShares) {
      const cont = container || this.state.scholar.inventory;
      const form = this.lumpFormOf(plant);
      const F = LUMP_FORMS[form];
      let lump = this.findLump(cont, form);
      if (!lump) {
        lump = {
          plantId: null, lumpForm: form, name: F.name,
          units: 0, unit: F.unit, foodKind: 'plant', foodState: 'unknown',
          edible: false, kcalEach: 0, kg: 0.1,
          spoilDay: day + (plant.spoilageDays || 2),
          lump: {},
          prep: 'Lumped together the way you gathered them. No telling what\'s what out here — sort it at camp with someone who knows plants.',
        };
        cont.push(lump);
      }
      const comp = lump.lump;
      const e = comp[plant.id] || { units: 0, day };
      this.mergeHarvestShares(e, { harvestShares, gardenShares }, units);
      e.units += units;
      e.day = Math.min(e.day, day);
      comp[plant.id] = e;
      lump.units += units;
      lump.spoilDay = Math.min(lump.spoilDay, day + (plant.spoilageDays || 2));
      // LUMP WEIGHT FIX (forager loop 2026-10-06, re-fixed 2026-10-07): kg is
      // PER-UNIT everywhere (packWeight sums units*kg). Storing the total
      // (units*0.1) here makes the lump weigh 0.1*N^2 kg — regressed via a
      // stale-tree revert; restored to per-unit 0.1.
      lump.kg = 0.1;
      return lump;
    },

    // splitLumpOut: a species is identified — pull its units out of the lump
    // as a real item. The remainder stays lumped, composition updated.
    splitLumpOut(lump, pid, container) {
      if (!lump || !lump.lump) return null;
      const comp = lump.lump;
      const e = comp[pid];
      if (!e || e.units <= 0) return null;
      const p = (this.data.plants || []).find(x => x.id === pid);
      if (!p) return null;
      const cont = container || this.state.scholar.inventory;
      const isNut = NUT_IDS[pid] || NUT_RE.test(p.preparation || '');
      const notFood = (p.edibility || 'safe') === 'avoid';
      const item = {
        plantId: pid, units: e.units, kg: 0.1, unit: p.unit,
        ...(e.harvestShares ? { harvestShares: e.harvestShares } : {}),
        ...(e.gardenShares ? { gardenShares: e.gardenShares } : {}),
        spoilDay: e.day + (p.spoilageDays || 2),
        foodKind: isNut ? 'nut' : 'plant',
        foodState: isNut ? 'in_shell' : 'ready',
        edible: !isNut && !notFood,
        kcalEach: (isNut || notFood) ? 0 : p.caloriesPerUnit,
        hiddenKcal: isNut ? p.caloriesPerUnit : null,
        // BELIEVED NAME (break-it knowledge 2026-10-10c): split happens at
        // identification; a taught-wrong plant is already L1 (identifyPlant
        // no-ops), so the item must wear the false believed name.
        name: isNut ? (this.plantCalledName ? this.plantCalledName(pid) : p.name) + ' (in shell)'
              : (this.plantCalledName ? this.plantCalledName(pid) : p.name),
        prep: notFood
          ? (p.preparation || 'Identified — not food. But nothing is trash; the Codex knows its uses.')
          : isNut ? 'Needs shelling — crack and pick the nutmeats.'
          : this.itemPrepFor(pid),
      };
      if (!isNut && !notFood) applyRawRisk(item, p);
      delete comp[pid];
      lump.units -= e.units;
      let minSpoil = Infinity;
      for (const cpid of Object.keys(comp)) {
        const cp = (this.data.plants || []).find(x => x.id === cpid);
        if (cp && comp[cpid]) minSpoil = Math.min(minSpoil, comp[cpid].day + (cp.spoilageDays || 2));
      }
      lump.spoilDay = isFinite(minSpoil) ? minSpoil : this.state.scholar.day;
      // (forager loop 2026-10-06, re-fixed 2026-10-07): kg is per-unit — see addUnknownToLump.
      lump.kg = 0.1;
      cont.push(item);
      if (lump.units <= 0) {
        const ix = cont.indexOf(lump);
        if (ix >= 0) cont.splice(ix, 1);
      }
      return item;
    },

    // migrateLumps: old saves have per-species "unfamiliar plant" piles.
    // Fold them into lumps once.
    migrateLumps() {
      const s = this.state.scholar;
      if (!s || s._lumpsMigrated) return;
      s._lumpsMigrated = true;
      const inv = s.inventory || [];
      const olds = inv.filter(it => it && it.foodState === 'unknown' && !it.lump && it.plantId);
      for (const it of olds) {
        const p = (this.data.plants || []).find(x => x.id === it.plantId);
        if (!p) continue;
        const ix = inv.indexOf(it);
        if (ix >= 0) inv.splice(ix, 1);
        const lump = this.addUnknownToLump(p, it.units || 1, s.day, inv, it.harvestShares, it.gardenShares);
        if (it.spoilDay) lump.spoilDay = Math.min(lump.spoilDay, it.spoilDay);
      }
    },

    // ---------- processing ----------

    // SHELL: hands or a stone. Net < gross — shells weigh.
    // opts.hands: a resident at Haven does it as their own work (journeys.js
    // counterHandsTurn): the same shelling, none of your time, said by them.
    shellNuts(idx, container, opts) {
      const inv = container || this.state.scholar.inventory;
      const hands = !!(opts && opts.hands);
      const targets = (idx === undefined ? inv.map((it, i) => i) : [idx])
        .filter(i => inv[i] && inv[i].foodKind === 'nut' && inv[i].foodState === 'in_shell');
      if (!targets.length) { if (!hands) this.say('No unshelled nuts.'); return null; }
      let n = 0;
      for (const i of targets) {
        const it = inv[i];
        const net = Math.round((it.hiddenKcal || it.kcalEach || 0) * 0.75);
        it.kcalEach = net; it.hiddenKcal = null;
        it.foodState = 'shelled'; it.edible = true;
        it.name = it.name.replace(' (in shell)', '');
        it.prep = 'Shelled nutmeats. Ready to eat.';
        // acorn keeps its tannin whisper even shelled
        if (it.plantId === 'acorn_white_oak') it.diseaseRisk = Object.assign({}, RISK.acornRaw);
        n++;
      }
      if (hands) return n;
      this.tickAction(4);
      this.say(`You crack and pick ${n} lot${n > 1 ? 's' : ''} of nuts. Shells everywhere — the net is less than the gross looked. (4 ticks)`);
      return null;
    },

    // CARCASS CONVERSION (shared pipeline): one carcass -> cleaned meat +
    // byproducts. cleanCarcass AND Field Dress (ability) share this — one
    // set of yields, one set of risks. The ability skips the knife check
    // (that is its value); everything else — spoilage refusal upstream,
    // yield fractions, portion law, disease, trichinosis, fat, parts — is
    // identical. Returns the butchering-yields list for the caller's say.
    // (hunter break-it 2026-10-09: dress_game used to convert carcasses to
    // instant safe kcal — no knife, no cooking, no trichinosis, rot accepted.
    // The card promised "usable meat plus hide, sinew, bone"; the engine
    // delivered neither meat nor parts. Now the card is the engine.)
    // BUTCHER YIELD (hunter break-it 2026-10-10): skill is waste reduction,
    // not energy creation. hunt.meat_yield / fishing.yield used to multiply
    // the carcass GROSS at the kill — Field Dressing L3 (1.3^3=2.197) x Clean
    // Kill (x1.5) printed 3.3x an animal's chemical energy (a 20,000-kcal
    // deer became a 65,910-kcal carcass). The cards promise "less waste" and
    // "full yield" — both capped at the gross. The carcass keeps the
    // species' real gross; skill raises the cleaning yield toward it, capped
    // at 0.95. Shared by carcassToMeat, the kill-line footer, and the
    // delegation label — one number everywhere, no copy drift.
    // FAT-AWARE (hunter break-it 2026-10-10): ~20% of a fat animal's gross
    // lives in the separable fat (canon BEAR.md) — carved OUT of the gross,
    // not added on top. The meat ceiling for bear/boar/javelina is 0.75, so
    // meat + fat never exceeds 0.95 of the species-honest gross — the same
    // energy-creation class as the 3.3x kill-inflation bug (a 30,000-kcal
    // bear was paying 28,500 meat + 6,000 fat = 115% of gross).
    // CLEANING A KILL: ONE RULE FOR EVERYONE (Steve 2026-12-28, C20: "One
    // rule for everyone: 60% base, more with skill and gifts."). Whoever
    // killed or fetched it, bearer or villager, hunter, hauler or the
    // butcher asked: an ordinary person keeps workFood.hunt.meatShare (0.60)
    // of the gross; each rung of their butchering skill (specialistSkill:
    // trade and practice, 0-3) keeps the butcher's +0.04 more; their gifts
    // multiply it (the bearer's modTarget, a villager's own magicTarget:
    // Field Dressing's hunt.meat_yield x1.3 for either). Capped as before.
    // who: a villager id, or omitted for the bearer (this.villagerId's body);
    // skill: their butchering rung when the caller already read it (a
    // specialist's spec.skill, specialistSkill on the same person).
    // This replaced the bearer's 0.30/0.40, the villager's 0.60 and 0.50
    // (killCarry HAUL_YIELD) and the butcher's 0.40 + 0.04 x skill.
    cleanBase() { return Number(((this.workFoodCfg ? this.workFoodCfg() : {}).hunt || {}).meatShare) || 0.6; },
    butcherYieldFrac(how, animalId, who, skill) {
      const me = who == null || who === 'p' || who === this.villagerId;
      const id = me ? this.villagerId : who;
      let rung = Number(skill) > 0 ? Number(skill) : 0;
      if (skill == null) try { const p = id && this.getPerson(id); if (p) rung = this.specialistSkill(p, 'butcher'); } catch (e) { console.warn('[food] clean skill', e); }
      const target = (how === 'netted' || how === 'fished') ? 'fishing.yield' : 'hunt.meat_yield';
      let y = 1;
      try { y = me ? this.modTarget(target, 1) : (this.magicTarget ? this.magicTarget(who, target, 1) : 1); } catch (e) { console.warn('[food] clean gifts', e); }
      // Field Dressing is a human skill for a villager (npcHasAbility through
      // npcKnowsSkill), not a held card magicTarget reads: its own card value.
      try {
        if (!me && target === 'hunt.meat_yield' && this.npcHasAbility && this.npcHasAbility(who, 'field_dressing') && !(this.magicBy ? this.magicBy(who, target) : []).includes('field_dressing')) {
          const fd = (this.data.abilities || []).find(a => a.id === 'field_dressing'), m = ((fd && fd.modifiers) || []).find(q => q.target === target && q.op === 'multiply');
          y *= m ? Number(m.value) || 1 : 1;
        }
      } catch (e) { console.warn('[food] clean field dressing', e); }
      let cap = 0.95;
      try {
        const ad = animalId && (this.data.animals || []).find(a => a.id === animalId);
        if (ad && (ad.butcher || {}).fat > 0) cap = 0.75;
      } catch (e) { console.warn('[food] clean cap', e); }
      return Math.min(cap, (this.cleanBase() + 0.04 * rung) * y);
    },

    carcassToMeat(inv, i, knows) {
      const it = inv[i];
      const gross = it.hiddenKcal || 0;
      const got = [];
      // yield: one rule for everyone (C20): 60% by ordinary hands, more by skill
      // (butcherYieldFrac), never above it. Fat-aware: the helper caps meat
      // at 0.75 for fat animals so meat + separated fat <= 0.95 of gross.
      // PORTION LAW (Steve 2026-10-09, bear rework): no 30k-kcal slabs.
      // Portions cap at ~500 kcal — a 2000-kcal day takes four 500s. Big
      // game becomes many honest pieces, not one lump. (Engine-wide: deer,
      // elk, moose, bison all chunk the same way.)
      const yfrac = this.butcherYieldFrac(it.how, (it.plantId || '').replace(/^meat_/, ''));
      const net = Math.round(gross * yfrac);
      // PANTRY ATOM LAW (Steve 2026-10-08; journey-establishment r16
      // 2026-10-18): no unit over 500 kcal. ceil, not round — round() minted
      // 560s (net in 251..749 -> 1 unit) and the r15 guardrail tripped.
      const units = Math.max(1, Math.ceil(net / 500));
      const per = Math.round(net / units);
      // MONSTER MEAT (Steve 2026-10-05): if you don't know it's safe, it doesn't show.
      // Weight is honest (kg always visible). Edibility and calories stay hidden
      // until you've learned this creature is food — via cautious testing,
      // a villager's word, or the Codex. No free knowledge from the UI.
      // monsterMeatGated also covers part ids (belltoad legs).
      const meatId = (it.plantId || '').replace(/^meat_/, '');
      const isMonsterMeat = this.monsterMeatGated(meatId);
      const foodSafe = !isMonsterMeat || this.monsterFoodSafe(meatId);
      it.foodKind = 'meat'; it.foodState = 'cleaned';
      it.edible = foodSafe;
      it.units = units; it.unit = 'portion';
      // Calories hidden until known-safe. The gross is remembered for when you learn.
      it.kcalEach = foodSafe ? per : 0;
      it.hiddenKcal = gross; // full gross remembered for cooking
      if (!foodSafe) it.unrevealedMeat = { kcalEach: per, ...(it.safe === undefined ? {} : { safe: it.safe }),
        prep: '⚠️ Risky: raw meat. Cook it, or preserve it. Spoils in ~2 days.' };
      if (!foodSafe) {
        it.prep = '⚠️ Unknown flesh. You have no idea if this is food or poison. Test it cautiously, or ask someone who knows.';
      }
      it.diseaseRisk = Object.assign({}, RISK.rawMeat);
      // TRICHINOSIS (disease rework 2026-10-09): bear and boar carry it.
      // Only cooking through (foodState 'cooked') kills it — smoking won't.
      // `from` rides along so later transforms (pemmican) and the pack
      // marker can name the vector knowledge-gated (hunter break-it r3).
      // REGIONS: which meats carry it is the landing region's
      // fauna.parasites (regions.json); eastern woodlands = bear/boar/javelina.
      { const pr = this.regionParasiteRisk(meatId); if (pr) it.parasiteRisk = pr; }
      // TICKS (Steve 2026-10-09): deer carry them — but these are the tiny
      // ambient kind, not the alien monster. One may latch on (the attached-
      // tick system: narrated, removable, mild fever at worst). Lemons is
      // alien now — the alien tick MONSTER's bite only. Never from a deer.
      if (meatId === 'white_tailed_deer' && Math.random() < 0.15 &&
          !this.hasStatus('scholar', 'tick_attached')) {
        this.say('Something tiny and dark was in the hide \u2014 a tick, buried in. It\u2019s on you now, latched at the wrist.');
        this.applyStatus('scholar', 'tick_attached', { source: 'the deer hide' });
      }
      it.spoilDay = this.state.scholar.day + 2;
      it.name = it.name.replace(' (carcass)', '').replace(' (trapped)', '').replace(' (charred remains)', '') + ' (cleaned)';
      // unknown flesh keeps its warning — the generic risky-raw prep would
      // bury the honest "you don't know if this is food" state.
      if (foodSafe) it.prep = '\u26A0\uFE0F Risky: raw meat. Cook it, or preserve it. Spoils in ~2 days.';
      it.kg = Math.max(0.02, (net / 1000) / units); // KG PER-UNIT (break-it food r4 2026-10-10): packWeight/canCarry/UI all sum kg*units — storing the stack total here made one deer weigh units x too much and bricked the pack. ~1000 kcal/kg meat.
      // BUTCHERING YIELDS (Steve 2026-10-05): hide, bones, feathers, antlers,
      // shell — the parts the knowledge text promises. Charred remains give
      // nothing but the meat (the beam unmade the rest).
      if (!it.charred) {
        const aid = (it.plantId || '').replace(/^meat_/, '');
        const adef = (this.data.animals || []).find(x => x.id === aid) || {};
        const by = adef.butcher || {};
        const matName = { hide: 'Hide', bone: 'Bone', feather: 'Feather', antler: 'Antler', shell: 'Shell', quill: 'Quill', tusk: 'Tusk' };
        const matKg = { hide: 0.8, bone: 0.2, feather: 0.05, antler: 0.4, shell: 1.0, quill: 0.02, tusk: 0.3 };
        // FAT (Steve 2026-10-09, bear rework): fat is food, not a material.
        // Raw slabs — rich calories, but inedible until rendered over fire.
        // ~20% of the gross lives in the fat. Knowledge-gated: the prep is
        // honest-blind until you know rendering.
        if ((by.fat || 0) > 0) {
          const fatUnits = by.fat;
          const fatKcal = Math.max(1, Math.round(gross * 0.20 / fatUnits));
          const knowRender = this.knowsTechnique('render');
          inv.push({
            plantId: 'fat_' + aid, foodKind: 'fat', foodState: 'raw',
            edible: false, units: fatUnits, unit: 'slab',
            kcalEach: 0, hiddenKcal: fatKcal,
            spoilDay: this.state.scholar.day + 3,
            kg: Math.max(0.02, fatKcal / 900), // KG PER-UNIT (break-it food r4 2026-10-10): fatKcal is per-slab; the old *fatUnits total bricked the pack.
            name: (adef.name || 'Animal') + ' fat (raw)',
            prep: knowRender
              ? 'Thick white slabs. Render low and slow over fire — liquid gold, and it keeps.'
              : 'Thick white slabs of fat. Rich calories locked inside — if you knew how to render it.',
          });
          got.push(fatUnits + ' slabs of raw fat');
        }
        for (const mk of Object.keys(by)) {
          if (mk === 'fat') continue; // handled above — fat is food
          const n2 = by[mk] || 0;
          if (n2 <= 0) continue;
          // ROUTING (hunter break-it 2026-10-09): the hide/bones go where
          // the carcass came from (inv), not silently into the cleaner's
          // pack. Cleaning the village stash's carcass used to teleport
          // its hide into your pockets — theft should be a deliberate take,
          // not a side effect of labor.
          // HIDE-HANDLING BEAT (armor L1 2026-10-16): butchering is the primary
          // hide path — your hands on the raw hide teaches hide_armor L1
          // (seen), same beat as corpse loot. Fires once (L0 only).
          const matItem = {
            material: mk, units: n2, name: (matName[mk] || mk) + (n2 > 1 ? 's' : ''),
            kcalEach: 0, spoilDay: 9999, kg: (matKg[mk] || 0.3), // KG PER-UNIT (break-it food r4 2026-10-10): matKg is per-item; the old *n2 total bricked the pack.
          };
          inv.push(matItem);
          // R44 (journey-deepening): the beat fires for the scholar's own
          // prep counter too — butchering at your counter IS holding the
          // hide, and prep-stash butchering is the dominant hide path
          // (hides pile up on the counter while the pack stays empty).
          // prepStash is scholar-only, so this stays scholar-only; the
          // communal village stash still never fires the beat.
          try { if (mk === 'hide' && (inv === this.state.scholar.inventory || inv === this.state.scholar.prepStash) && this.noteHideHandled) this.noteHideHandled(matItem); }
          catch (e) { console.warn('[food] butcher hide handling', e); }
          got.push(n2 + ' ' + (matName[mk] || mk).toLowerCase() + (n2 > 1 ? 's' : ''));
        }
        if (got.length) this.say('Butchering yields: ' + got.join(', ') + '.');
      }
      return got;
    },

    // CLEAN: gutting. Needs a knife + knowing how. Blind attempts are messy but teach.
    cleanCarcass(idx, container, opts) {
      const inv = container || this.state.scholar.inventory;
      const day = this.state.scholar.day;
      // SPOILAGE BOUNDARY: one boundary everywhere (isSpoiled, bonus-aware).
      const rotten = (it) => this.isSpoiled(it);
      // SPOILAGE (hunter loop, Steve 2026-10-05): rot is past saving. A
      // neglected kill is lost — honestly and visibly — never cleaned back
      // into food. Silent rot that could be scrubbed into dinner made the
      // whole spoilage clock a lie.
      const dropRotten = (i) => {
        this.say(`The ${inv[i].name} went bad — maggots, smell, the whole sad story. Beyond cleaning. You leave it for the flies.`);
        inv.splice(i, 1);
      };
      if (idx !== undefined) {
        const it = inv[idx];
        if (!it || it.foodState !== 'carcass') { this.say('No carcasses to clean.'); return null; }
        if (rotten(it)) { dropRotten(idx); return null; }
      } else {
        for (let i = inv.length - 1; i >= 0; i--) {
          if (inv[i] && inv[i].foodState === 'carcass' && rotten(inv[i])) dropRotten(i);
        }
      }
      const targets = (idx === undefined ? inv.map((it, i) => i) : [idx])
        .filter(i => inv[i] && inv[i].foodState === 'carcass');
      if (!targets.length) { this.say('No carcasses to clean.'); return null; }
      if (!(opts && opts.blade) && !this.hasCuttingTool()) { // opts.blade: somebody with you has one (killCarry.js)
        // HONEST PATH (hunter loop 2026-10-05): the knifeless message used to
        // be a dead end — no recipe existed for any knife. Now it points at
        // the stone knife recipe everyone knows.
        const knifeKnown = ((this.state.codex.recipes || {}).stone_knife || {}).level >= 3;
        this.say(knifeKnown
          ? 'You need a knife to clean game — knap a Stone knife (stone + vine) from Craft in your pack.'
          : 'You need a knife (or a sharp edge) to clean game.');
        return null;
      }
      const knows = this.knowsTechnique('clean');
      let n = 0;
      let firstHow = null;
      for (const i of targets) {
        if (firstHow == null) firstHow = inv[i].how;
        this.carcassToMeat(inv, i, knows);
        n++;
        // PRACTICE (C20): the bearer's hands learn from each carcass, as a
        // villager's do from each kill (grantFoodXpCredit 'butcher').
        try { const body = this.getPerson(this.villagerId); if (body && this.grantFoodXpCredit) this.grantFoodXpCredit(body, 'butcher', 1); } catch (eP) { console.warn('[food] clean practice', eP); }
        const it = inv[i];
        if (!knows) {
          it._messyCleans = (it._messyCleans || 0) + 1;
          if (it._messyCleans >= 1) this.learnTechnique('clean', 'trial');
        }
      }
      this.tickAction(8 * n);
      // YIELD HONESTY (hunter break-it 2026-10-10): the skill bonus lives at
      // the cleaning now, not the kill — name it here, with the kept share,
      // so the bigger haul is explained, not mysterious.
      let yieldNote = '';
      try {
        const firstIt = (targets.length && inv[targets[0]]) || {};
        const firstAid = (firstIt.plantId || '').replace(/^meat_/, '');
        const yf = this.butcherYieldFrac(firstHow, firstAid);
        if (yf > this.cleanBase() + 0.005) yieldNote = ` (Less waste: kept ~${Math.round(yf * 100)}%.)`;
      } catch (e) {}
      this.say(knows
        ? `Cleaned ${this.pluralize(n, 'carcass', 'carcasses')} — quick, practiced cuts. Honest portions, ~500 kcal each.${yieldNote} (${this.pluralize(8 * n, 'tick')})`
        : `You hack at it clumsily — it takes a while. But it worked, and your hands learned.${yieldNote} (${this.pluralize(8 * n, 'tick')})`);
      // AUDIO (Steve 2026-10-06): the butcher's beat — wet work, done.
      try { this.audioEvent('animalButcher'); } catch (e) {}
      this.noteToolUse && this.noteToolUse();
      return null;
    },

    // A reviewed meal repeats the native bite, including its risks, learning,
    // intake ledger and one-tick cost. Never continue into another body,
    // a full stomach, a pending encounter or a new combat turn.
    eatPortions(idx, quantity) {
      const state=this.state,s=state.scholar,item=s.inventory[idx];
      if(!Number.isSafeInteger(quantity)||quantity<1||!item||quantity>item.units)
        return {ok:false,why:'Choose a whole number of carried portions.'};
      if(this.over||this.inCombat()||this.pendingEncounter)
        return {ok:false,why:'Finish the encounter first. In combat, eat one portion per action.'};
      if(!(item.kcalEach>0)||item.edible===false||item.bonded||item.lump||this.isSpoiled(item))
        return {ok:false,why:'This is not ready to eat.'};
      let eaten=0;
      for(let n=0;n<quantity;n++){
        if(this.state!==state||state.scholar!==s||this.over||this.inCombat()||this.pendingEncounter||s.health<=0||s.kcal>=this.kcalCap())break;
        const at=s.inventory.indexOf(item);if(at<0)break;
        const units=item.units;
        this.eatOne(at);
        const consumed=units-(s.inventory.includes(item)?item.units:0);
        if(consumed!==1)break;
        eaten++;
      }
      if(eaten)this.say(`Meal: ate ${eaten} portion${eaten===1?'':'s'} of ${this.itemDisplayName(item)}. ${quantity-eaten?`${quantity-eaten} requested portion${quantity-eaten===1?'':'s'} left uneaten.`:'Selected portions finished.'}`);
      return {ok:eaten>0,eaten,why:eaten?null:'No portions eaten. You may be full or unable to continue.'};
    },

    // PRESERVE: smoking/drying. Needs fire + knowing how. ~a month of safety.
    preserveFood(idx, container) {
      if (!this.nearFire()) { this.say(this.fireBlockWhy() === 'needs fire' ? 'Need a fire to smoke meat.' : 'The hearth is cold: nothing smokes at Haven until there is wood.'); return null; }
      const inv = container || this.state.scholar.inventory;
      const day = this.state.scholar.day;
      // SPOILAGE: rot can't be smoked back into food. Discard honestly.
      const dropRotten = (i) => {
        this.say(`The ${inv[i].name} went bad — smoking won't save it. You leave it for the flies.`);
        inv.splice(i, 1);
      };
      if (idx !== undefined) {
        const it = inv[idx];
        if (it && it.foodKind === 'meat' && (it.foodState === 'cleaned' || it.foodState === 'cooked')
            && this.isSpoiled(it)) { dropRotten(idx); return null; }
      } else {
        for (let i = inv.length - 1; i >= 0; i--) {
          const it = inv[i];
          if (it && it.foodKind === 'meat' && (it.foodState === 'cleaned' || it.foodState === 'cooked')
              && this.isSpoiled(it)) dropRotten(i);
        }
      }
      const targets = (idx === undefined ? inv.map((it, i) => i) : [idx])
        .filter(i => inv[i] && inv[i].foodKind === 'meat' && (inv[i].foodState === 'cleaned' || inv[i].foodState === 'cooked'));
      if (!targets.length) { this.say('Nothing to preserve (cleaned or cooked meat).'); return null; }
      const knows = this.knowsTechnique('preserve');
      // FUEL (forager break-it 2026-10-10): a smoke press is one fire
      // session — it burns 16 ticks of fuel. A fire that dies mid-smoke
      // drops the batch to the rough job (blind values: 0.80x, 15d), the
      // same fiction as cookAll's batch path. Nothing burns on an empty
      // press; untracked map hearths stay free (established).
      const fuelDied = this.consumeCookFire(16) === 'died';
      // EVOLUTION (craft__smoke_prophet, 2026-10-11): the smoke obeys — always the solid job.
      const solid = knows && (!fuelDied || this.hasEvoFlag('smoke_never_fails'));
      let n = 0;
      for (const i of targets) {
        const it = inv[i];
        const wasCooked = it.foodState === 'cooked';
        const eff = solid ? 0.95 : 0.80;
        const hidden = it.edible === false && hasUnrevealedMeat(it);
        const kept = Math.round((hidden ? it.unrevealedMeat.kcalEach : it.kcalEach) * eff);
        it.kcalEach = Math.round(it.kcalEach * eff);
        it.foodState = 'preserved';
        it.diseaseRisk = null; it.safe = true;
        // TRICHINOSIS HONESTY (break-it disease r10): smoking never kills the
        // worms — but it must not resurrect them either. Properly cooked meat
        // had them deleted at the fire; make sure smoking can't bring back a
        // stale parasiteRisk from a pre-fix cook.
        if (wasCooked && !it.undercooked) { delete it.parasiteRisk; }
        it.spoilDay = this.state.scholar.day + (solid ? 30 : 15);
        it.name = it.name.replace(' (cleaned)', '').replace(' (cooked)', '') + ' (smoked)';
        // HONESTY (break-it food 2026-10-09 layer 2): the old prep always
        // said "Keeps ~a month" even when the unskilled smoke only earned
        // 15 days (spoilDay = day+15 above). The decision UI already said
        // ~15d honestly; the item copy lied. The rough job says so now.
        // A died fire earns the rough job too (forager break-it 2026-10-10)
        // — the copy names the dead fire, not the smoker's hands.
        it.prep = solid ? 'Smoked. Keeps ~a month. The pantry\'s future.'
          : fuelDied ? 'Smoked (rough job). The fire died halfway — uneven, damp in spots. Keeps ~two weeks.'
          : 'Smoked (rough job). Keeps ~two weeks — a real preserver could do better.';
        if (hidden) hideMeatResult(it, kept, true, it.prep);
        n++;
        // SELF-TRIAL TEACHES (2026-10-13, fleshout-a): the attempt teaches the
        // technique; the sting is one-time (canon: docs/PRESERVATION.md). The
        // old per-item counter (it._messyPreserves >= 2) was unreachable: an
        // item becomes 'preserved' after ONE smoke and can never be smoked
        // again, so the counter could never reach 2 — every self-trial smoke
        // stayed 0.80x/15d forever. This attempt is itself the rough job
        // (eff 0.80 above); the NEXT smoke goes solid. Same one-line-class
        // pattern as renderFat below. learnTechnique is idempotent: the first
        // item in a batch teaches, the rest no-op.
        if (!knows) this.learnTechnique('preserve', 'trial');
      }
      // UNIFIED TRACKS (2026-10-14): same deed as a villager's preserving (field).
      try { if (this.noteDeed) this.noteDeed('preserving'); } catch (eT) { console.warn('[tracks] preserve deed', eT); }
      // SMOKING PACE (Steve 2026-10-09): 16 ticks = 1/8 of a day-part.
      // "1/8 of a day seems about correct. That's all fine." A real job, not a spare moment.
      this.tickAction(16);
      this.say(solid
        ? `Smoked ${n} batch${n > 1 ? 'es' : ''} over the fire. Slow smoke, honest work — this keeps. (16 ticks)`
        : fuelDied
        ? `The fire died halfway through the smoke — ${n} batch${n > 1 ? 'es' : ''} came out uneven and damp in spots. A rough job, but it keeps a while. (16 ticks)`
        : `You rig a smoky fire and tend it a good while. It sort of works — drier, safer, but you know a real preserver would do better. (16 ticks)`);
      return null;
    },

    // RENDER FAT (Steve 2026-10-09, bear rework): raw fat -> rendered tallow.
    // Needs fire. Deep knowledge, honestly blind: knowing 'render' gives full
    // yield; a blind attempt scorches half of it — but your hands learn, and
    // the technique is earned. Rendered fat keeps ~3 months and is the key
    // to pemmican. Preservation tiers: cleaned (2d) < cooked (5d) < smoked
    // (30d) < rendered fat (90d) < pemmican (120d). Longer road, better payoff.
    renderFat(idx, container) {
      if (!this.nearFire()) { this.say('Need a fire to render fat.'); return null; }
      const inv = container || this.state.scholar.inventory;
      const day = this.state.scholar.day;
      const targets = (idx === undefined ? inv.map((it, i) => i) : [idx])
        .filter(i => inv[i] && inv[i].foodKind === 'fat' && inv[i].foodState === 'raw' && !this.isSpoiled(inv[i]));
      if (!targets.length) { this.say('No raw fat to render.'); return null; }
      const knows = this.knowsTechnique('render');
      // FUEL (forager break-it 2026-10-10): a render press is one 12-tick
      // fire session. A fire that dies mid-render scorches the batch
      // (blind values: 0.65x), same fiction as the smoke path above.
      const fuelDied = this.consumeCookFire(12) === 'died';
      const solid = knows && !fuelDied;
      let n = 0;
      for (const i of targets) {
        const it = inv[i];
        // BLIND PENALTY (Steve 2026-10-09): first-timers scorch some — 0.65,
        // in line with the other blind penalties (clean 0.75x, smoke 0.84x).
        // The attempt teaches; the sting is one-time, never stupid-making.
        const per = Math.max(1, Math.round((it.hiddenKcal || it.kcalEach || 0) * (solid ? 0.9 : 0.65)));
        it.foodState = 'rendered';
        it.edible = true;
        it.kcalEach = per; it.hiddenKcal = per;
        it.spoilDay = day + 90;
        it.diseaseRisk = null; it.safe = true;
        it.kg = Math.max(0.02, per / 900); // KG PER-UNIT (break-it food r4 2026-10-10): per is per-unit kcal; the old *units total bricked the pack.
        it.name = String(it.name).replace(' (raw)', '') + ' (rendered)';
        it.prep = 'Liquid gold, set firm. Keeps for months. Dried meat + berries + this is pemmican — the food that outlasts winter.';
        n++;
        if (!knows) this.learnTechnique('render', 'trial');
      }
      this.tickAction(12);
      this.say(solid
        ? `Rendered ${n} batch${n > 1 ? 'es' : ''} low and slow. Clear and golden — this keeps. (12 ticks)`
        : fuelDied
        ? `The fire died halfway through the rendering — some of it scorched, the rest uneven. Usable, barely. (12 ticks)`
        : `You work the fat over the fire by instinct. Some of it scorches — but your hands learned something real. (12 ticks)`);
      return null;
    },

    // PEMMICAN SETS: how many full pemmican batches the container supports.
    // One set = 2 preserved meat portions + 1 rendered fat + 2 berry units
    // -> 3 bars. ~97% kcal retention on the meat+fat: the reward is real.
    pemmicanSets(container) {
      const inv = container || this.state.scholar.inventory;
      const sum = (pred) => inv.reduce((a, it) => {
        const units = it ? (it.units ?? 1) : 0;
        return a + ((it && Number.isSafeInteger(units) && units > 0 && pred(it) && !this.isSpoiled(it)) ? units : 0);
      }, 0);
      const meatU = sum(i => i.foodKind === 'meat' && i.foodState === 'preserved');
      const fatU = sum(i => i.foodKind === 'fat' && i.foodState === 'rendered');
      const berryU = sum(i => i.foodKind === 'plant' && /berr/i.test(String(i.plantId || '')) && i.edible !== false);
      return Math.min(Math.floor(meatU / 2), fatU, Math.floor(berryU / 2));
    },

    // PEMMICAN PLAN: the concrete per-set picks + honest bar counts, no
    // consumption. One set = 2 preserved meat + 1 rendered fat + 2 berries.
    // PROPORTIONAL BARS (hunter break-it 2026-10-09): the old fixed 3
    // bars/set let small inputs print money — 2 smoked fish portions +
    // javelina fat (~1058 kcal in) paid a fixed 1800 out. Bars now track
    // input kcal at ~97% retention (canon): the bar COUNT rounds to whole
    // bars (full sets still pay 3), but each set's kcalEach is scaled so
    // retention is ~97% at any input size — small sets pay small bars, never
    // a free 600. Units are picked back-to-front like the old
    // takeUnits, so partial stacks split the same way.
    pemmicanPlan(container) {
      const inv = container || this.state.scholar.inventory;
      const MEAT = i => i.foodKind === 'meat' && i.foodState === 'preserved';
      const FAT = i => i.foodKind === 'fat' && i.foodState === 'rendered';
      const BERRY = i => i.foodKind === 'plant' && /berr/i.test(String(i.plantId || '')) && i.edible !== false;
      const sets = this.pemmicanSets(inv);
      const plan = [];
      const rem = inv.map(it => {
        const units = it ? (it.units ?? 1) : 0;
        return Number.isSafeInteger(units) && units > 0 ? units : 0;
      }); // shadow units, using the same real-stock rule as the batch count
      // STALE-INDEX HARDENING (forager break-it 2026-10-10): picks used to
      // carry only the ARRAY INDEX. makePemmican consumed set-by-set with
      // mid-loop splices, so a set-1 splice shifted every later set's picks:
      // set 2 ate set 1's fresh pemmican as "meat", ate berries as "fat",
      // left real fat behind (phantom kcal, destroyed items — and a
      // TypeError crash when the stale index fell off the array). Picks now
      // carry the ITEM REFERENCE; consumption resolves the live index.
      const pick = (pred, need) => {
        let left = need; const picks = [];
        for (let i = inv.length - 1; i >= 0 && left > 0; i--) {
          const it = inv[i];
          if (!it || !pred(it) || this.isSpoiled(it) || rem[i] <= 0) continue;
          const take = Math.min(rem[i], left);
          picks.push({ i, it, take, kcal: (it.kcalEach || 0) * take });
          rem[i] -= take; left -= take;
        }
        return left > 0 ? null : picks;
      };
      for (let sN = 0; sN < sets; sN++) {
        const mp = pick(MEAT, 2), fp = pick(FAT, 1), bp = pick(BERRY, 2);
        if (!mp || !fp || !bp) break;
        const inKcal = mp.concat(fp, bp).reduce((a, p) => a + p.kcal, 0);
        const bars = Math.max(1, Math.round(inKcal * 0.97 / 600));
        // HONEST RETENTION (forager break-it 2026-10-09): the old fixed
        // kcalEach=600 printed calories on small inputs — 250 kcal in paid a
        // 600-kcal bar (240%), 1058 in paid 1200 (113%). Bars stay whole for
        // the UI promise ("3 bars"), but each set's bars carry that set's
        // ~97% retention: kcalEach = inKcal*0.97/bars. Full sets still pay
        // 3x600; small sets pay honest small bars. Energy is never created.
        const kcalEach = Math.max(1, Math.round(inKcal * 0.97 / bars));
        plan.push({ picks: mp.concat(fp, bp), bars, kcalEach, inKcal });
      }
      return plan;
    },

    // PEMMICAN PREVIEW: honest {sets, bars} for the UI label — same math as
    // the make, no consumption.
    pemmicanPreview(container) {
      const plan = this.pemmicanPlan(container);
      return { sets: plan.length, bars: plan.reduce((a, p) => a + p.bars, 0) };
    },

    // PEMMICAN (Steve 2026-10-09, bear rework): the top preservation tier.
    // Dried/smoked meat + rendered fat + berries -> pemmican bars.
    // Gated on knowing rendering — the old way is earned, never dumped.
    // 120-day shelf life, ~97% kcal retention, compact and portable.
    // The ladder: raw < cooked < smoked < pemmican. Longest road, best payoff.
    makePemmican(container) {
      if (!this.knowsTechnique('render')) {
        this.say("You don't know this craft — the old way of keeping meat past winter. Someone would have to teach you, or you'd have to find it written down.");
        return null;
      }
      const inv = container || this.state.scholar.inventory;
      const day = this.state.scholar.day;
      const plan = this.pemmicanPlan(inv);
      if (!plan.length) { this.say('Pemmican needs three things: dried meat (2), rendered fat, and berries (2).'); return null; }
      let totalBars = 0;
      for (const set of plan) {
        // consume by ITEM REFERENCE (forager break-it 2026-10-10): the plan's
        // indices go stale the moment a splice shifts the array (see
        // pemmicanPlan). indexOf resolves the live position per pick, so a
        // set can never eat a later set's fresh pemmican or a neighbor stack.
        // TRICHINOSIS (hunter break-it 2026-10-10): pemmican is pounded, not
        // cooked — smoking never killed the worms and neither does this
        // (BEAR.md: only foodState 'cooked' clears it). Wormy meat in, wormy
        // bars out: the set's bars inherit the strongest input parasiteRisk.
        // Every eat path already rolls parasiteRisk on any non-'cooked'
        // state, so the bars stay honest the moment the risk rides along.
        let wormRisk = null;
        for (const p of set.picks) {
          const pr = p.it && p.it.parasiteRisk;
          if (pr && (!wormRisk || (pr.p || 0) > (wormRisk.p || 0))) wormRisk = pr;
        }
        for (const p of set.picks) {
          const it = p.it;
          const at = inv.indexOf(it);
          if (at < 0) continue; // already gone — the plan is exact, so this shouldn't happen
          it.units = (it.units ?? 1) - p.take;
          if (it.units <= 0) inv.splice(at, 1);
        }
        totalBars += set.bars;
        // One stack per set: that set's bars carry that set's ~97%
        // retention (forager break-it 2026-10-09). Full sets read 3x600.
        const barRisk = wormRisk ? { id: wormRisk.id || 'trichinosis', p: wormRisk.p || 0.25, from: wormRisk.from } : null;
        inv.push({
          itemId: 'pemmican', plantId: null, foodKind: 'meat', foodState: 'pemmican',
          harvestShares: this.blendHarvestShares(set.picks.map(p => ({ item: p.it, weight: p.kcal }))),
          gardenShares: this.blendGardenShares(set.picks.map(p => ({ item: p.it, weight: p.kcal }))),
          edible: true, units: set.bars, unit: 'bar', kcalEach: set.kcalEach,
          spoilDay: day + 120, kg: 0.3, safe: true, // KG PER-UNIT (break-it food r4 2026-10-10): 0.3 kg per bar; the old *bars total bricked the pack.
          name: 'Pemmican',
          prep: 'Dried meat pounded with rendered fat and berries. The original energy bar. Nearly indestructible.',
          ...(barRisk ? { parasiteRisk: barRisk } : {}),
        });
      }
      this.tickAction(20);
      this.say(`You pound, mix, and pack — ${this.pluralize(totalBars, 'bar')} of pemmican. This will keep till spring and beyond. (20 ticks)`);
      try { this.audioEvent('animalButcher'); } catch (e) {}
      return null;
    },

    // UI marker for an item's food state.
    foodMarker(it) {
      if (!it) return '';
      let m;
      if (it.foodState === 'unknown') {
        m = '? unknown \u2014 not food yet';
        // EXPERIMENTS (Steve 2026-10-09): nibbles teach without naming. The
        // marker shows what your body learned about the plurality species —
        // never the name.
        try {
          const comp = it.lump || {};
          let pid = null, best = -1;
          for (const c of Object.keys(comp)) { if (comp[c].units > best) { best = comp[c].units; pid = c; } }
          const en = pid && this.state.codex.plants[pid];
          if (en && (en.calSense || en.riskSense)) {
            const bits = [];
            if (en.calSense) bits.push('nibbled: ' + en.calSense + ' fuel');
            if (en.riskSense) bits.push(({ dangerous: 'DANGEROUS', 'cook-first': 'cook it first', care: 'eat with care', uncertain: 'uncertain \u2014 be careful', 'seems-safe': 'seems safe' })[en.riskSense] || en.riskSense);
            m = '? unknown \u2014 ' + bits.join(', ');
          }
        } catch (e) {}
      }
      else if (it.foodState === 'in_shell') m = 'needs shelling';
      else if (it.foodState === 'carcass') {
        if (this.isSpoiled(it)) m = 'spoiled — beyond cleaning';
        else {
          const t = this.knowsTechnique('clean');
          m = t ? (this.hasCuttingTool() ? 'needs cleaning' : 'needs cleaning (no knife)') : 'needs cleaning (you don\'t know how)';
        }
      }
      // A danger learned, not seen (bitter manioc): no word until it is known.
      else if (it.diseaseRisk && !(it.diseaseRisk.learned && !this.rawDangerKnown(it.plantId))) m = '\u26A0\uFE0F Risky: ' + (it.diseaseRisk.note || 'raw');
      else if (it.parasiteRisk && (it.foodState !== 'cooked' || it.undercooked)) {
        // TRICHINOSIS (hunter break-it 2026-10-10): smoking never kills the
        // worms (BEAR.md: only 'cooked' clears it). The old marker printed a
        // bare 'smoked \u2713' on smoked-raw bear meat while the engine rolled
        // 35% trichinosis per bite -- copy vs engine, the copy lying. Name
        // the worms only for L4 knowers (encAnimalLevel >= vectorLevel gate,
        // same as the kill line's diseaseVector); everyone else gets the
        // honest instruction with no knowledge leak.
        const _wormFrom = it.parasiteRisk.from;
        let _wormKnows = false;
        try { _wormKnows = !!(_wormFrom && this.encAnimalLevel && this.encAnimalLevel(_wormFrom) >= 4); } catch (e) {}
        m = _wormKnows ? '\u26A0\uFE0F worms \u2014 cook it through' : 'still risky \u2014 cook it through';
      }
      else if (it.foodState === 'preserved') m = 'smoked \u2713';
      else if (it.foodState === 'pemmican') m = 'pemmican \u2713';
      else if (it.foodKind === 'fat' && it.foodState === 'raw') m = 'needs rendering';
      else if (it.foodKind === 'fat' && it.foodState === 'rendered') m = 'rendered \u2713';
      else if (it.foodState === 'cooked') m = 'cooked';
      else if (it.needsCooking) m = '\uD83C\uDF73 needs cooking';
      else m = '';
      // SPOIL CLOCK (food feel 2026-10-06): food near its deadline says so —
      // the player can see WHAT to eat first. Fully spoiled (left < 0) is
      // flagged by the pack/pantry rows themselves ('⚠ spoiled' / '⚠ SPOILED'),
      // so the marker speaks only for the countdown, never doubling the flag.
      const clock = this.spoilClockShort(it);
      return clock ? (m ? m + ' · ' + clock : clock) : m;
    },

    // spoilClockShort: the visible countdown for food near its spoilDay.
    spoilClockShort(it) {
      if (!it || it.spoilDay === undefined || it.spoilDay === null || it.spoilDay >= 9999) return '';
      const left = it.spoilDay + this.spoilBonusDays() - this.state.scholar.day;
      if (left <= 0) return ''; // the UI rows flag spoiled items themselves
      // HONESTY (forager break-it 2026-10-08): at left=0 the engine already
      // calls it spoiled (isSpoiled: spoilDay <= day - the pack row shows
      // 'spoiled'), so the clock must NOT say "SPOILING TODAY" for food
      // that's already uneatable. The countdown speaks only while there's
      // still time; the row's own flag covers the dead.
      if (left === 1) return '\u26A0 spoils tomorrow';
      if (left === 2) return 'spoils in 2d';
      return '';
    },

    // ---------- specialist economy ----------

    // Everyone in the village, resolved: {id, name, formerOccupation}
    villagePeople() {
      const v = this.state.village;
      const out = [];
      for (const id of (v.roster || [])) {
        if (id === this.villagerId) continue;
        const rc = (v.rosterChars || {})[id];
        const vd = this.getPerson(id);
        const src = rc || vd;
        if (!src) continue;
        out.push({
          id,
          name: String(src.name || 'Someone').split(' ').slice(0, 2).join(' '),
          formerOccupation: src.formerOccupation || 'survivor',
          _src: src,
        });
      }
      return out;
    },

    specialistSkill(person, task) {
      const occ = String(person.formerOccupation || '').toLowerCase();
      let skill = 0;
      for (const s of (SPECIALTIES[task] || [])) {
        if (occ.includes(s.m)) skill = Math.max(skill, s.s);
      }
      // practice: they hone what they do. XP lives on the person's own
      // record (foodXp) or, for villagePeople() wrappers, on _src.foodXp —
      // both shapes are the same store (getPerson(id) === rosterChars[id]).
      // (establishment r112 2026-11-07: the raw-record read was missing,
      // so the +1 rung was invisible at game.js call sites that pass a
      // getPerson record straight in.)
      const xp = ((person._src && person._src.foodXp && person._src.foodXp[task]) || (person.foodXp && person.foodXp[task]) || 0);
      if (skill > 0 && xp >= 5) skill = Math.min(3, skill + 1);
      // SELF-TAUGHT LADDER (establishment r116 2026-11-09, PACE DIAL 2:
      // r115's +3/resolution XP cap was NO-GO — the races are banked
      // through many small resolutions, so the cap trimmed the tail, not
      // the races. The rung is the conversion from practice to mastery:
      // basics stay quick (5 XP buys skill 1 — the attempt teaches the
      // technique), journeyman takes real work (15 -> 2), mastery takes
      // a full season of steady work (30 -> 3, cap 3). A cook still
      // becomes good in six weeks; becoming the village's best takes
      // longer. Holders keep their +1 at 5 XP — they were already nearly
      // there. (r113 2026-11-07: the first rung was 10 XP and the pace
      // missed the bar — 28 cells sat at 1-9 XP after 42 days. The
      // self-taught now pay the SAME first rung as holders, not double.)
      else if (skill === 0 && xp >= 5) skill = xp >= 30 ? 3 : xp >= 15 ? 2 : 1;
      return skill;
    },

    // Specialists of a task who are HERE (same node as you).
    specialistsHere(task) {
      const here = [];
      for (const p of this.villagePeople()) {
        const skill = this.specialistSkill(p, task);
        if (skill <= 0) continue;
        let node = null;
        try { node = this.npcNode(p.id); } catch (e) {}
        if (node && (node.nx !== this.map.px || node.ny !== this.map.py)) continue;
        // NAME GATE (break-it knowledge 2026-10-10): specialist buttons name
        // them — pre-System that's a stranger descriptor, never the true name
        // (displayName funnel; "if you don't know, it doesn't show").
        here.push({ id: p.id, name: this.displayName(p.id), skill, occupation: p.formerOccupation });
      }
      here.sort((a, b) => b.skill - a.skill);
      return here;
    },

    // specOccLabel(spec): gated occupation suffix for specialist narration.
    // A stranger's former occupation is earned knowledge (occupationLabel) —
    // narration shows it only when known. (break-it knowledge 2026-10-10)
    specOccLabel(spec) {
      try {
        const ol = this.occupationLabel ? this.occupationLabel(spec.id) : null;
        return ol ? ` (${ol})` : '';
      } catch (e) { return ''; }
    },

    // Ask a specialist to process your item. They're better at it than you.
    // Costs your time (hauling, watching); watching twice teaches you.
    // opts.hands (Haven's hands at the counter, journeys.js counterHandsTurn):
    // the resident named by vid works the item at their own skill as their
    // part's work. Same transforms, no cost in your time, nothing for you to
    // watch, no narration (the hands' turn says what was done).
    // Why there is no fire to cook on: Haven's hearth gone cold (havenWork.js
    // havenHearthLit), or no fire here at all.
    fireBlockWhy() {
      try { if (this.havenHearthCold && this.playerAtHaven && this.playerAtHaven() && this.havenHearthCold()) return 'the hearth is cold'; } catch (e) { console.warn('[food] hearth', e); }
      return 'needs fire';
    },
    askSpecialist(vid, idx, container, forceTask, opts) {
      const inv = container || this.state.scholar.inventory;
      const hands = !!(opts && opts.hands);
      const say = hands ? () => {} : (m => this.say(m));
      const it = inv[idx];
      if (!it) return null;
      const task = forceTask
        || (it.foodState === 'carcass' ? 'butcher'
        : (it.foodKind === 'meat' && (it.foodState === 'cleaned' || it.foodState === 'cooked')) ? 'preserver'
        : (it.rawKcal || it.needsCooking || (it.foodKind === 'meat' && it.foodState === 'cleaned')) ? 'cook'
        : null);
      if (!task) { say('Nothing a specialist would do with that.'); return null; }
      // A COLD HEARTH (Form A 2026-12-21, havenWork.js havenHearthLit):
      // nobody cooks or smokes at Haven until there is wood.
      if ((task === 'cook' || task === 'preserver') && this.havenHearthCold && this.playerAtHaven && this.playerAtHaven() && this.havenHearthCold()) {
        say('The hearth is cold: nothing cooks or smokes at Haven until there is wood.');
        return null;
      }
      let spec = null;
      if (hands) {
        const hp = this.villagePeople().find(p => p.id === vid);
        const hs = hp ? this.specialistSkill(hp, task) : 0;
        if (hs > 0) spec = { id: hp.id, name: this.displayName(hp.id), skill: hs, occupation: hp.formerOccupation };
      } else {
        spec = this.specialistsHere(task).find(s => s.id === vid)
          || this.specialistsHere(task)[0];
      }
      if (!spec) { say('No specialist for that here.'); return null; }
      const person = this.villagePeople().find(p => p.id === spec.id);
      const src = person && person._src;
      const tech = task === 'butcher' ? 'clean' : task === 'preserver' ? 'preserve' : task; // butcher->clean, preserver->preserve
      const day = this.state.scholar.day;
      // SPOILAGE (adversarial forager 2026-10-08): the specialist won't touch
      // rot either — ANY task. Rot can't be cooked or smoked back into food
      // (the cook/preserver branches rewrote spoilDay to day+5 / day+30+ with
      // no check). Honest, visible loss — same as the butcher branch had.
      if (this.isSpoiled(it)) {
        const verb = task === 'butcher' ? 'cleaning' : task === 'cook' ? 'cooking' : 'smoking';
        say(`The ${it.name} went bad — ${spec.name}${this.specOccLabel(spec)} won't touch it. Beyond ${verb}. You leave it for the flies.`);
        inv.splice(idx, 1);
        return null;
      }
      if (task === 'butcher') {
        if (it.foodState !== 'carcass') { say('That\'s already cleaned.'); return null; }
        const gross = it.hiddenKcal || 0;
        // FAT-AWARE (hunter break-it 2026-10-10): the specialist separates
        // the same 20%-of-gross fat as self-clean — meat is capped at 0.75
        // for fat animals so meat + fat never exceeds the gross. Hard cap
        // 0.95 regardless of future skill growth (same ceiling as
        // butcherYieldFrac).
        // ONE RULE (C20): the butcher keeps what anyone with their skill
        // and gifts keeps (butcherYieldFrac with their id).
        const yfrac = this.butcherYieldFrac(it.how, (it.plantId || '').replace(/^meat_/, ''), spec.id, spec.skill);
        // PORTION LAW (Steve 2026-10-09, bear rework): same chunking as
        // self-clean — no 30k slabs from anyone's knife. ceil enforces the
        // 500-kcal pantry atom (r16 2026-10-18): round() minted 616-728s.
        const net2 = Math.round(gross * yfrac);
        const units2 = Math.max(1, Math.ceil(net2 / 500));
        const per = Math.round(net2 / units2);
        // MONSTER FOOD SAFETY: the specialist's knife doesn't grant knowledge —
        // same gate as self-clean. Unknown flesh stays unknown until tested.
        // monsterMeatGated also covers part ids (belltoad legs).
        const meatId = (it.plantId || '').replace(/^meat_/, '');
        const isMonsterMeat = this.monsterMeatGated(meatId);
        const foodSafe = !isMonsterMeat || this.monsterFoodSafe(meatId);
        it.foodKind = 'meat'; it.foodState = 'cleaned'; it.edible = foodSafe;
        it.units = units2; it.unit = 'portion';
        it.kcalEach = foodSafe ? per : 0; it.hiddenKcal = gross;
        if (!foodSafe) it.unrevealedMeat = { kcalEach: per, ...(it.safe === undefined ? {} : { safe: it.safe }),
          prep: '⚠️ Risky: raw meat. Cook it, or preserve it.' };
        it.diseaseRisk = Object.assign({}, RISK.rawMeat);
        // TRICHINOSIS (disease rework 2026-10-09): bear and boar carry it.
        // HUNTER BREAK-IT 2026-10-09: this used `aid2` — declared LATER and
        // block-scoped inside `if (!it.charred)` — so every specialist
        // butcher threw ReferenceError mid-action (half-cleaned item, no
        // yields, no trichinosis). `meatId` (same value) is already in scope.
        // `from` rides along so later transforms (pemmican) and the pack
        // marker can name the vector knowledge-gated (hunter break-it r3).
        { const pr = this.regionParasiteRisk(meatId); if (pr) it.parasiteRisk = pr; } // REGIONS: fauna.parasites
        it.spoilDay = day + 2;
        it.name = it.name.replace(' (carcass)', '').replace(' (trapped)', '').replace(' (charred remains)', '') + ' (cleaned)';
        if (foodSafe) it.prep = '\u26A0\uFE0F Risky: raw meat. Cook it, or preserve it.';
        else it.prep = '\u26A0\uFE0F Unknown flesh. You have no idea if this is food or poison. Test it cautiously, or ask someone who knows.';
          it.kg = Math.max(0.02, (net2 / 1000) / units2); // KG PER-UNIT (break-it food r4 2026-10-10): see self-butcher above — the stack total bricked the pack here too.
        if (!it.charred) {
          const aid2 = (it.plantId || '').replace(/^meat_/, '');
          const adef2 = (this.data.animals || []).find(x => x.id === aid2) || {};
          const by2 = adef2.butcher || {};
          const matName2 = { hide: 'Hide', bone: 'Bone', feather: 'Feather', antler: 'Antler', shell: 'Shell', quill: 'Quill', tusk: 'Tusk' };
          const matKg2 = { hide: 0.8, bone: 0.2, feather: 0.05, antler: 0.4, shell: 1.0, quill: 0.02, tusk: 0.3 };
          const got2 = [];
          // FAT (Steve 2026-10-09, bear rework): same separation as self-clean.
          if ((by2.fat || 0) > 0) {
            const fatUnits2 = by2.fat;
            const fatKcal2 = Math.max(1, Math.round(gross * 0.20 / fatUnits2));
            const knowRender2 = this.knowsTechnique('render');
            inv.push({
              plantId: 'fat_' + aid2, foodKind: 'fat', foodState: 'raw',
              edible: false, units: fatUnits2, unit: 'slab',
              kcalEach: 0, hiddenKcal: fatKcal2,
              spoilDay: day + 3,
              kg: Math.max(0.2, fatKcal2 / 900), // KG PER-UNIT (break-it food r4 2026-10-10): same fix as the self-butcher fat above.
              name: (adef2.name || 'Animal') + ' fat (raw)',
              prep: knowRender2
                ? 'Thick white slabs. Render low and slow over fire — liquid gold, and it keeps.'
                : 'Thick white slabs of fat. Rich calories locked inside — if you knew how to render it.',
            });
            got2.push(fatUnits2 + ' slabs of raw fat');
          }
          for (const mk of Object.keys(by2)) {
            if (mk === 'fat') continue; // handled above — fat is food
            const n3 = by2[mk] || 0;
            if (n3 <= 0) continue;
            // ROUTING (hunter break-it 2026-10-09): same container rule as
            // self-clean — the specialist's cuts leave the hide where the
            // carcass was, not in your pack.
            inv.push({
              material: mk, units: n3, name: (matName2[mk] || mk) + (n3 > 1 ? 's' : ''),
              kcalEach: 0, spoilDay: 9999, kg: (matKg2[mk] || 0.3), // KG PER-UNIT (break-it food r4 2026-10-10): same fix as above.
            });
            if (mk === 'hide' && inv === this.state.scholar.inventory && this.noteHideHandled) this.noteHideHandled(inv[inv.length - 1]);
            got2.push(n3 + ' ' + (matName2[mk] || mk).toLowerCase() + (n3 > 1 ? 's' : ''));
          }
          if (got2.length) say('Butchering yields: ' + got2.join(', ') + '.');
        }
        say(foodSafe
          ? `${spec.name}${this.specOccLabel(spec)} cleans it in minutes — neat cuts, nothing wasted. ${units2 * per} kcal in honest portions. You watch closely.`
          : `${spec.name}${this.specOccLabel(spec)} cleans it in minutes — neat cuts, nothing wasted. But they won't vouch for the flesh: "Never seen its like. Test it before you trust it."`);
        // AUDIO (Steve 2026-10-06): the specialist's knife work — same beat as self-clean.
        if (!hands) { try { this.audioEvent('animalButcher'); } catch (e) { console.warn('[food] audioEvent', e); } }
      } else if (task === 'cook') {
        if (it.rawKcal) {
          // DIGESTIBILITY: the specialist's fire uses the same honest math —
          // skill buys better outcomes, never phantom energy.
          const sR = this.cookTransform(it, { knows: true, skillMult: 1 + 0.05 * spec.skill });
          if (sR) {
            it.kcalEach = sR.kcalEach;
            if (sR.outcome.key === 'burnt') it.burnt = true;
          } else {
            it.kcalEach = Math.round(it.rawKcal * (1 + 0.05 * spec.skill));
          }
          it.rawKcal = null; it.safe = true;
        } else if (it.foodKind === 'meat' && (it.foodState === 'cleaned' || it.undercooked)) {
          // DIGESTIBILITY HONESTY (break-it food 2026-10-10): cookTransform
          // now models meat correctly — gross IS the cleaned total (the eat
          // path grants it in full, so raw digestibility is 1.0 in
          // practice); perfect is 100%, matching canon (PRESERVATION.md)
          // and the decision label. The old inline gross = cleaned/cls.raw
          // resurrected butchered-away calories (1.42x on the player's fire,
          // up to ~1.77x here with the +5%/level mult on top). One shared
          // math now: the specialist's fire runs it with a guaranteed
          // perfect outcome — skill buys reliability (never burnt, never
          // undercooked, worms dead), never phantom energy.
          // MONSTER FOOD SAFETY: the specialist's fire doesn't teach either.
          const sMeatId = (it.plantId || '').replace(/^meat_/, '');
          const sIsMonster = this.monsterMeatGated(sMeatId);
          const sFoodSafe = !sIsMonster || this.monsterFoodSafe(sMeatId);
          const units = it.units || 1;
          const sR2 = this.cookTransform(meatCookInput(it), { knows: true, outcome: { key: 'perfect', mult: 1.0 } });
          if (sR2) {
            it.kcalEach = sFoodSafe ? sR2.kcalEach : 0;
            if (sFoodSafe) it.hiddenKcal = null;
          } else if (!sFoodSafe) {
            it.kcalEach = 0;
            it.hiddenKcal = it.hiddenKcal || ((it.kcalEach || 0) * units);
          }
          // (no-class fallback: the transform refused — the meat keeps its
          // cleaned value; the fire still makes it safe below, never zero.)
          it.foodState = 'cooked'; it.diseaseRisk = null; it.safe = sFoodSafe;
          it.undercooked = false; delete it.parasiteRisk; // specialist cooks it through
          it.spoilDay = day + 5;
          it.name = it.name.replace(' (cleaned)', '') + ' (cooked)';
          it.prep = sFoodSafe ? 'Cooked through. Safe.'
            : '\u26A0\uFE0F Cooked, but still unknown flesh. Test it cautiously before trusting it.';
          if (!sFoodSafe && sR2) hideMeatResult(it, sR2.kcalEach, true, 'Cooked through. Safe.');
        } else if (it.needsCooking && it.diseaseRisk) {
          // DIGESTIBILITY HONESTY (break-it food r4): the old branch just
          // cleared the risk and left kcalEach untouched — the specialist's
          // fire granted ZERO digestibility while the copy promised "better
          // than you could do" (your own fire runs cookTransform and gains
          // real net kcal). Same honest math as the rawKcal branch above and
          // the player's fire: skill buys outcome, never phantom energy.
          const sRP = this.cookTransform(it, { knows: true, skillMult: 1 + 0.05 * spec.skill });
          if (sRP) {
            it.kcalEach = sRP.kcalEach;
            if (sRP.outcome.key === 'burnt') it.burnt = true;
          }
          if (!sRP || !sRP.outcome.riskStays) { it.diseaseRisk = null; it.safe = true; it.needsCooking = false; }
          it.foodState = 'cooked';
          it.prep = 'Cooked ' + this.cookOutcomePhrase(sRP ? sRP.outcome : { key: 'decent' }, sRP ? sRP.cls : null) + '.';
          it.spoilDay = day + 5;
        }
        it.wellMade = true; // a specialist made this — it burns hotter as fuel
        say(`${spec.name}${this.specOccLabel(spec)} takes it to the fire. It comes back transformed — better than you could do.`);
      } else if (task === 'preserver') {
        // NO-CREATION CAP (forager break-it 2026-10-09): the drying loss
        // shrinks with skill (a master wastes nothing) but smoking must never
        // PRINT calories — 0.95+0.02*skill hit 1.01 at skill 3. Energy is
        // never created (PRESERVATION.md).
        const hidden = it.edible === false && hasUnrevealedMeat(it);
        const kept = Math.round((hidden ? it.unrevealedMeat.kcalEach : it.kcalEach) * Math.min(1.0, 0.95 + 0.02 * spec.skill));
        it.kcalEach = hidden ? 0 : kept;
        // TRICHINOSIS HONESTY (break-it disease r10): smoking can't resurrect
        // worms a proper cooking already killed.
        if (it.foodState === 'cooked' && !it.undercooked) delete it.parasiteRisk;
        it.foodState = 'preserved'; it.diseaseRisk = null; it.safe = true;
        it.spoilDay = day + 30 + 5 * spec.skill;
        it.name = it.name.replace(' (cleaned)', '').replace(' (cooked)', '') + ' (smoked)';
        it.prep = 'Smoked by knowing hands. Keeps well over a month.';
        if (hidden) hideMeatResult(it, kept, true, it.prep);
        it.wellMade = true; // a specialist made this — it burns hotter as fuel
        say(`${spec.name}${this.specOccLabel(spec)} smokes it over the fire — quick work. This will keep for weeks.`);
      }
      // practice makes the specialist better; watching teaches you.
      if (src) {
        src.foodXp = src.foodXp || {};
        src.foodXp[task] = (src.foodXp[task] || 0) + 1;
      }
      if (hands) return true;
      if (src) {
        src.foodWatch = src.foodWatch || {};
        const w = (src.foodWatch[tech] || 0) + 1;
        src.foodWatch[tech] = w;
        if (w >= 2 && !this.knowsTechnique(tech)) {
          this.learnTechnique(tech, 'watched');
        } else if (w === 1 && !this.knowsTechnique(tech)) {
          say(`(Watch ${spec.name} once more and you'll pick up ${TECHNIQUE_NAMES[tech]}.)`);
        }
      }
      this.tickAction(8); // hauling, watching, learning — your time, honestly spent
      return null;
    },

    // Village-wide: does ANYONE here know this task? (coarse sim for the
    // village's own overnight cooking/processing.)
    villageHasSpecialty(task) {
      return this.villagePeople().some(p => this.specialistSkill(p, task) > 0);
    },

    // ---------- the camp ritual: sorting the bag ----------
    //
    // Steve's rule: identification happens BACK AT CAMP, by people with
    // knowledge. Emptying the bag is a ritual — a knowledgeable person picks
    // through the lump and names things. They identify what THEY know; the
    // player learns by watching (teaching, per the knowledge design).
    // Staring at the pile does nothing. Identification requires an ACTION.

    atCamp() {
      const v = this.state.village;
      if (v && this.map.px === (v.px ?? 4) && this.map.py === (v.py ?? 4)) return true;
      return this.atPlayerCamp ? this.atPlayerCamp() : false;
    },

    // villagerKnowsPlants(vid): every plant this villager knows — the UNION of
    // home-region familiarity (v.familiar, seeded in game.js newGame),
    // in-run learning (v.taught, via villagerLearnsPlant), and occupation
    // background (v.plantKnowledge, seedBackgroundPlantKnowledge in this
    // file). THE villager knowledge read.
    // (break-it knowledge 2026-10-11 r4: this read ONLY plantKnowledge while
    // conversation's plantKnownBy read only familiar/taught — so a botanist
    // could sort your bag and guide your sowing by a plant they "couldn't
    // teach you" in conversation, and a region-familiar local could teach in
    // talk but not sort or guide. One split, two contradictory villagers.)
    villagerKnowsPlants(vid) {
      const v = this.personBooks ? this.personBooks(vid) : this.state.village;
      if (!v || !vid) return [];
      const out = [];
      for (const store of [v.familiar, v.taught, v.plantKnowledge]) {
        const list = (store || {})[vid] || [];
        for (const pid of list) if (out.indexOf(pid) === -1) out.push(pid);
      }
      // a foreign person knows what their fire knows (its people's own work:
      // rivals.js three looks, genVillageKnowledgeProfile)
      if (v !== this.state.village) for (const pid of Object.keys(((v.knowledgeProfile || {}).plants) || {})) if (out.indexOf(pid) === -1) out.push(pid);
      return out;
    },

    // seedBackgroundPlantKnowledge: the 12 arrive with what they know.
    // Relevant backgrounds know local plants; anyone might know one.
    // Called once at game start. The player seeds via their codex.
    seedBackgroundPlantKnowledge() {
      const v = this.state.village;
      if (!v || v.plantKnowledge) return;
      v.plantKnowledge = {};
      const plants = this.data.plants || [];
      if (!plants.length) return;
      const pick = (n) => {
        const pool = plants.slice();
        const out = [];
        for (let i = 0; i < n && pool.length; i++) {
          out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0].id);
        }
        return out;
      };
      for (const id of (v.roster || [])) {
        if (id === this.villagerId) continue;
        let person = null;
        try { person = this.villagePeople().find(p => p.id === id); } catch (e) {}
        const occ = String((person && person.formerOccupation) || '').toLowerCase();
        let n = 0;
        if (/botanist|herbalist/.test(occ)) n = 3;
        else if (/forager|farmer|gardener|park ranger|hiker/.test(occ)) n = 2;
        else if (/chef|cook/.test(occ)) n = 1;
        else if (Math.random() < 0.15) n = 1;
        if (n > 0) v.plantKnowledge[id] = pick(n);
      }
      // the player arrives with it too, if their background warrants
      try {
        const me = this.villagePeople().find(p => p.id === this.villagerId);
        const occ = String((me && me.formerOccupation) || '').toLowerCase();
        let n = 0;
        if (/botanist|herbalist/.test(occ)) n = 3;
        else if (/forager|farmer|gardener|park ranger|hiker/.test(occ)) n = 2;
        if (n > 0) {
          const mine = pick(n);
          for (const pid of mine) {
            if (!this.plantKnown(pid)) {
              this.state.codex.plants[pid] = { identifiedDay: 0, level: 1, harvests: 0, tastings: 0, by: 'background' };
            }
          }
          const names = mine.map(pid => { const p = plants.find(x => x.id === pid); return p ? p.name : pid; });
          this.say(`You arrive knowing a few things your old life taught you: ${names.join(', ')}.`);
        }
      } catch (e) {}
    },

    // whoKnowsLump(lump): villagers HERE (camp) who know >=1 species in it.
    whoKnowsLump(lump) {
      const comp = (lump && lump.lump) || {};
      const pids = Object.keys(comp);
      const out = [];
      for (const p of this.villagePeople()) {
        const known = this.villagerKnowsPlants(p.id);
        const knows = pids.filter(pid => known.includes(pid));
        if (!knows.length) continue;
        let node = null;
        try { node = this.npcNode(p.id); } catch (e) {}
        if (node && (node.nx !== this.map.px || node.ny !== this.map.py)) continue;
        // NAME GATE (break-it knowledge 2026-10-10): the "Ask X" button names
        // the knower — descriptors until the name is earned (displayName funnel).
        out.push({ id: p.id, name: this.displayName(p.id), knows: knows.length, occupation: p.formerOccupation });
      }
      out.sort((a, b) => b.knows - a.knows);
      return out;
    },

    // plantFieldClick: have you handled this species enough that sorting it
    // at camp — in good light, unhurried — the name comes to you? Reads the
    // familiarity built by bumpPlantFamiliarity (field handling).
    plantFieldClick(pid) {
      if (this.plantKnown(pid)) return false; // already known; not a "click"
      const enc = (this.state.codex.encounters || {})[pid] || 0;
      const th = (this.state.codex.learnThreshold || {})[pid] || 3;
      return enc >= th;
    },
    // sortBag(vid, idx, container): the camp ritual. vid null = you sort alone.
    // The sorter names what THEY know; you learn by watching.
    sortBag(vid, idx, container) {
      this._packFullStreak = 0;
      const cont = container || this.state.scholar.prepStash || [];
      const lump = cont[idx];
      if (!lump || !lump.lump) { this.say('Nothing to sort there.'); return null; }
      if (!this.atCamp()) { this.say('Sorting takes a flat surface and good light — do it at camp.'); return null; }
      const comp = lump.lump;
      const pids = Object.keys(comp);
      if (!pids.length) { this.say('The bag is already empty.'); return null; }
      let sorterName, knowsFn;
      if (!vid) {
        sorterName = 'You';
        // SOLO SORTING: you name what you know — plus what your hands have
        // learned. Enough field familiarity (threshold encounters) and the
        // name clicks in good light at camp. This is the self-reliant
        // identification path: forage blind, haul home, sort, learn.
        knowsFn = (pid) => this.plantKnown(pid) || this.plantFieldClick(pid);
      } else {
        let person = null;
        try { person = this.villagePeople().find(p => p.id === vid); } catch (e) {}
        if (!person) { this.say("They're not here."); return null; }
        // NAME GATE (break-it knowledge 2026-10-10): the sort narration names
        // the sorter — pre-System, strangers are descriptors (displayName funnel).
        sorterName = this.displayName(vid);
        const known = this.villagerKnowsPlants(vid);
        knowsFn = (pid) => known.includes(pid);
      }
      const named = [], taught = [], clicked = [];
      for (const pid of pids.slice()) {
        if (knowsFn(pid)) {
          const item = this.splitLumpOut(lump, pid, cont);
          if (item) {
            named.push(pid);
            if (!this.plantKnown(pid)) {
              // field-click (solo, high familiarity) vs taught (watching a knower)
              const isClick = !vid && this.plantFieldClick(pid);
              this.identifyPlant(pid, isClick ? 'fieldwork' : 'taught');
              (isClick ? clicked : taught).push(pid);
            }
          }
        }
      }
      this.tickAction(8);
      const pName = (pid) => { const p = (this.data.plants || []).find(x => x.id === pid); return p ? p.name : pid; };
      if (!named.length) {
        const remaining = Object.keys(lump.lump || {}).length;
        // unskilled sorting: you notice the plurality, but that's all.
        let alike = '';
        if (!vid && remaining) {
          let bestPid = null, bestN = 0;
          for (const [cpid, ce] of Object.entries(lump.lump)) {
            if (ce.units > bestN) { bestN = ce.units; bestPid = cpid; }
          }
          if (bestN >= 3) alike = ` ${bestN} of the shoots look identical — probably the same plant, whatever it is.`;
        }
        this.say(`${sorterName} ${vid ? 'picks' : 'pick'} through the bag, frowning. Nothing ${vid ? 'they' : 'you'} can name with confidence.${alike} (8 ticks)`);
        return null;
      }
      const bits = named.map(pid => pName(pid) + (taught.includes(pid) ? ' \u2605' : ''));
      this.say(`${sorterName} spread${vid ? 's' : ''} the bag on a flat stone and ${vid ? 'starts' : 'start'} naming: ${bits.join(', ')}.`);
      if (taught.length) this.say(`You watch closely — ${taught.map(pName).join(', ')} ${taught.length > 1 ? 'are' : 'is'} yours now too.`);
      if (clicked.length) this.say(`Turning ${clicked.map(pName).join(', ')} over in good light — it clicks. You've handled enough of these to know them.`);
      const left = lump.units || 0;
      if (left > 0) this.say(`${left} shoot${left > 1 ? 's' : ''} still a mystery.`);
      else this.say('The bag is empty. Everything named.');
      return null;
    },

    // ---------- breaking the chicken-and-egg ----------
    //
    // Steve's rule: the specialist may not exist. Staring at the pile doesn't
    // identify it. Knowledge must ENTER the system: cautious testing (always
    // available), watching animals (a hint, not proof), arriving with it
    // (backgrounds), books. The System names but never feeds.

    // testMonsterMeat(idx, container): the cautious protocol for unknown flesh.
    // (Steve 2026-10-05): if you don't know it's safe, it doesn't show as food.
    // This is how you learn — inspect, smell, tiny taste, wait. Honest risk:
    // some monsters are poison. Costs time. Rushing is not offered; this one
    // you do right or not at all.
    testMonsterMeat(idx, container) {
      const cont = container || this.state.scholar.inventory;
      const it = cont[idx];
      if (!it || it.foodKind !== 'meat' || it.edible !== false) {
        this.say('Nothing to test there.');
        return null;
      }
      const mid = (it.plantId || '').replace(/^meat_/, '');
      const mdef = (this.data.monsters || []).find(m => m.id === mid);
      // KNOWLEDGE-GATED: the cautious test never speaks the true name — the
      // flesh is named by what the village calls it, descriptor until named.
      const mname = this.monsterNoun ? this.monsterNoun(mid) : 'something';
      // SENTENCE-SAFE (playtest deepening r18 2026-10-18, #542): monsterNoun
      // keeps village/true names' casing ("The Loud Beast") — composing "the "
      // in front doubles the article. articlePhrase normalizes both sources.
      const mflesh = (this.articlePhrase ? this.articlePhrase(mname) : 'the ' + mname) + ' flesh';
      if (this.monsterFoodSafe(mid)) {
        this.say('You already know this one is food.');
        return null;
      }
      this.say(`You set aside time with ${mflesh}. Look, smell, touch — then the smallest taste, and wait. This is how you learn without dying.`);
      this.tickAction(8);
      // Is this monster's flesh actually safe? Check the monster definition.
      // Most are edible; some (belltoad, etc.) are toxic.
      const toxic = mdef && (mdef.toxicFlesh || mid === 'belltoad');
      if (toxic) {
        // Honest failure: you learn it's poison. Small dose, bad lesson.
        const s = this.state.scholar;
        s.energy = Math.max(0, (s.energy || 100) - 30);
        this.say('Your tongue goes numb. Your stomach heaves. NOT food — the lesson is learned the hard way. (-30 energy)');
        this.say(`The Codex notes: ${mflesh} is POISON. You will not make this mistake twice.`);
        // Mark as known-poison (not safe, but known — UI can show "poison, not food").
        if (!this.state.codex.monsters) this.state.codex.monsters = {};
        const e = this.state.codex.monsters[mid] || {};
        e.foodSafe = false;
        e.foodTested = 'poison';
        this.state.codex.monsters[mid] = e;
        it.prep = '☠️ POISON. You tested it. Never eat this.';
        return null;
      }
      // Safe: the wait passes, no ill effects.
      this.tickAction(12);
      this.say('An hour passes. Your stomach is calm. Another hour. Nothing.');
      this.tickAction(12);
      this.say(`It sits fine. The ${mname} is food. You know it in your gut, literally.`);
      this.markMonsterFoodSafe(mid, 'tested');
      this.say('The Codex notes it. Your pack updates — the meat is food now.');
      return it;
    },

    // testCautiously(idx, opts): the universal edibility test, gamified.
    // Real protocol: inspect -> skin -> lips -> taste -> meal, with waits.
    // Costs an afternoon. Small honest risks; rushing raises them a lot.
    // Targets the lump's plurality species ("a few that look alike").
    // testCautiouslyTicks(lump, rush): the most ticks the test can take,
    // read the way testCautiously reads it (fieldwork 8, rushed 16, else the
    // careful protocol's waits, shortened by nibbles); it can end sooner.
    // The label says it (blind study 1, D2: Nibble said its time, the test
    // did not).
    testCautiouslyTicks(lump, rush) {
      const comp = lump && lump.lump;
      const pids = comp ? Object.keys(comp) : [];
      if (!pids.length) return 0;
      let pid = pids[0], best = -1;
      for (const c of pids) { if (comp[c].units > best) { best = comp[c].units; pid = c; } }
      let fieldwork = false;
      try {
        const ExF = (typeof globalThis !== 'undefined' && globalThis.Scattering && globalThis.Scattering.Examine) || null;
        const obsF = ExF && ExF.observationOf ? ExF.observationOf(pid) : null;
        fieldwork = !!(obsF && obsF.count >= 3);
      } catch (e) { console.warn('[food] test ticks fieldwork', e); }
      if (rush) return 16;
      if (fieldwork) return 8;
      let expN = 0;
      try { expN = ((this.state.codex.plants || {})[pid] || {}).experiments || 0; } catch (e) { console.warn('[food] test ticks nibbles', e); }
      const wMul = expN > 0 ? Math.max(0.6, 1 - 0.1 * expN) : 1;
      return [4, 12, 8, 16, 24].reduce((a, t) => a + Math.max(1, Math.round(t * wMul)), 0);
    },
    testCautiously(idx, opts, container) {
      opts = opts || {};
      this._packFullStreak = 0;
      const rush = !!opts.rush;
      const cont = container || this.state.scholar.inventory;
      const lump = cont[idx];
      if (!lump || !lump.lump) { this.say('Nothing to test there.'); return null; }
      const comp = lump.lump;
      const pids = Object.keys(comp);
      if (!pids.length) { this.say('The bag is empty.'); return null; }
      let pid = pids[0], best = -1;
      for (const c of pids) { if (comp[c].units > best) { best = comp[c].units; pid = c; } }
      const p = (this.data.plants || []).find(x => x.id === pid);
      if (!p) return null;
      if (this.plantKnown(pid)) { this.say('You already know this one — no need to test.'); return null; }
      const ed = p.edibility || 'safe';
      // FIELDWORK (Steve 2026-10-09): three good examinations of one species
      // means you know it by sight. The inspection half of the protocol is
      // already done — only the taste remains. Cheaper, safer, same-day.
      // Teaching stays instant and free; this is the earned parallel path.
      let fieldwork = false;
      try {
        const ExF = (typeof globalThis !== 'undefined' && globalThis.Scattering && globalThis.Scattering.Examine) || null;
        const obsF = ExF && ExF.observationOf ? ExF.observationOf(pid) : null;
        fieldwork = !!(obsF && obsF.count >= 3);
      } catch (e) {}
      const hint = lump.hint;
      let riskMult = fieldwork ? 0.6 : 1;
      // EXPERIMENTS (Steve 2026-10-09): nibbles bridge into the full test.
      // Each one did part of the tasting already — the body knows this
      // stranger a little. Safer (x0.85^n, floor 0.5) and the waits shrink.
      let expN = 0;
      try { expN = (this.state.codex.plants[pid] || {}).experiments || 0; } catch (e) {}
      if (expN > 0) {
        riskMult *= Math.pow(0.85, expN);
        if (riskMult < 0.5) riskMult = 0.5;
      }
      if (hint) {
        const correct = (hint.kind === 'safe' && (ed === 'safe' || ed === 'caution')) ||
                        (hint.kind === 'avoid' && (ed === 'avoid' || ed === 'cook'));
        riskMult = correct ? 0.5 : 1.6;
      }
      if (rush) riskMult *= 2.5;
      // BODY LOAD (w5 2026-12-17): the test doses your gut by what the plant
      // is and how carefully you went; no roll. A gut already strained by
      // other food sickens sooner.
      const R = (base) => this.exposeBody('scholar', 'gut', base * riskMult);

      const s = this.state.scholar;
      const queasy = (severe) => {
        // honest failure: nausea, a bad day. Not death.
        const eLoss = severe ? 40 : 20;
        s.energy = Math.max(0, (s.energy || 100) - eLoss);
        s.kcal = Math.max(0, (s.kcal || 0) - 200);
        this.say(severe
          ? 'By evening you are thoroughly, educationally sick. The lesson is learned the hard way. (-40 energy, -200 kcal)'
          : 'Your stomach knots an hour later. Not dangerous — educational. (-20 energy)');
      };
      const identifyAs = (verdict, src) => {
        // verdict: 'safe' | 'caution' | 'cook' | 'avoid'
        this.identifyPlant(pid, src || 'tested');
        const entry = this.state.codex.plants[pid];
        if (entry) entry.tested = verdict;
        const item = this.splitLumpOut(lump, pid, cont);
        if (item && verdict === 'avoid') {
          item.prep = (p.preparation || '') + ' NOT food — your body told you so. The Codex keeps it for its other uses.';
        } else if (item && verdict === 'cook') {
          item.prep = (item.prep || '') + ' Your test says: cook it, or else.';
        }
        return item;
      };

      // FIELDWORK SHORT PROTOCOL: three examinations did the inspect/skin/lips
      // work across days. One careful taste + wait settles it — the slow,
      // earned way to name a plant yourself. Costs less than the full
      // protocol because the fieldwork already happened.
      if (fieldwork && !rush) {
        this.say('You know this one by sight — three good looks. The inspection is done; only the taste remains. Small bite, then wait.');
        this.tickAction(8);
        if ((ed === 'avoid' || ed === 'cook') && R(0.3)) {
          queasy(false);
          this.say(ed === 'avoid'
            ? 'Lips tingle, wrongly. You spit it out — NOT food, and your fieldwork just saved you worse.'
            : 'Raw sits wrong. Cooked, it might be fine — your gut is fairly sure.');
          identifyAs(ed, 'fieldwork');
          return null;
        }
        this.say(`An hour, no reaction. Then the careful bite. ${ed === 'safe' ? 'It sits fine. Food — and you earned the name the slow way.' : ed === 'cook' ? 'Edible — but your gut says cook it first.' : ed === 'caution' ? 'Edible, in care.' : 'You feel off. Not food.'}`);
        identifyAs(ed === 'avoid' ? 'avoid' : ed, 'fieldwork');
        return null;
      }

      if (rush) {
        this.say('You skip the waits — impatience with a side of hubris. Straight to tasting.');
        this.tickAction(16);
        // rushed: no early warnings; straight to the dangerous part
        if (ed === 'avoid' && R(0.55)) {
          queasy(true);
          this.say('That was a mistake. But now you KNOW: not food.');
          identifyAs('avoid');
          return null;
        }
        if (ed === 'cook' && R(0.45)) {
          queasy(false);
          this.say('Raw was wrong. Cooked, it might be fine — your gut is fairly sure.');
          identifyAs('cook');
          return null;
        }
        if (ed === 'caution' && R(0.25)) { queasy(false); }
        this.say(`No disaster. ${ed === 'safe' ? 'It sits fine. Food.' : ed === 'cook' ? 'Edible — but your gut says cook it first.' : ed === 'caution' ? 'Edible, in care.' : 'You feel off. Not food.'}`);
        identifyAs(ed === 'avoid' ? 'avoid' : ed);
        return null;
      }

      // the careful protocol
      // EXPERIMENTS (Steve 2026-10-09): nibbles shorten the waits — the
      // tasting is partly done already. Honest discount, stated up front.
      const wMul = expN > 0 ? Math.max(0.6, 1 - 0.1 * expN) : 1;
      const WT = (t) => Math.max(1, Math.round(t * wMul));
      if (expN > 0) this.say(`You've nibbled this ${expN === 1 ? 'once' : expN + ' times'} — the inspection is partly done. Shorter waits, steadier stomach.`);
      this.say('You set aside an afternoon. Inspect, skin, lips, taste, meal — with waits between. This is how you learn without dying.');
      this.tickAction(WT(4));
      this.say('Inspect: color, smell, bruising. Nothing alarming. (The dangerous ones rarely announce themselves.)');
      this.tickAction(WT(12));
      if (ed === 'avoid' && R(0.3)) {
        this.say('Skin test: where you rubbed it, the skin itches and reddens. Bad sign. You stop — wisely.');
        queasy(false);
        identifyAs('avoid');
        return null;
      }
      this.say('Skin test: two hours, no reaction. So far so good.');
      this.tickAction(WT(8));
      if (ed === 'avoid' && R(0.35)) {
        this.say('Lips: numbness, spreading. You spit it out. NOT food — and now you know its name the hard way.');
        queasy(false);
        identifyAs('avoid');
        return null;
      }
      this.say('Lips: no numbness, no burn. Cautiously onward.');
      this.tickAction(WT(16));
      if ((ed === 'avoid' && R(0.4)) || (ed === 'cook' && R(0.3)) || (ed === 'caution' && R(0.15))) {
        queasy(ed === 'avoid');
        this.say(ed === 'cook'
          ? 'Taste: your stomach objects. Raw is wrong — but cooked, this might be fine. Knowledge, purchased fairly.'
          : 'Taste: no. Your body votes no.');
        identifyAs(ed === 'avoid' ? 'avoid' : ed);
        return null;
      }
      this.say('Taste: a tiny nibble, chewed slowly. Nothing happens. The hardest part is waiting.');
      this.tickAction(WT(24));
      if ((ed === 'avoid' && R(0.5)) || (ed === 'cook' && R(0.4)) || (ed === 'caution' && R(0.2))) {
        queasy(ed !== 'caution');
        this.say('The small meal disagrees with you. Lesson learned — honestly, not fatally.');
        identifyAs(ed === 'avoid' ? 'avoid' : ed);
        return null;
      }
      this.say(`The meal sits fine. ${ed === 'safe' ? 'Food. Real food, and now it has a name.' : ed === 'cook' ? 'Food — but your gut is clear: cook it.' : 'Edible, with care.'} (64 ticks, an afternoon honestly spent)`);
      identifyAs(ed);
      return null;
    },

    // experimentWith(idx, container): EXPERIMENT (Steve 2026-10-09).
    // Foraged stuff is experimentable: a nibble + a wait teaches CALORIE
    // knowledge (how filling it is) and SICKNESS knowledge (does your body
    // object) WITHOUT naming the plant. Partial knowledge, honestly earned —
    // the bridge between "mystery lump" and the full cautious test.
    //
    // Costs 8 ticks + 1 unit of the lump's plurality species. Small honest
    // risks. Never identifies: the name stays unearned until the real work
    // (test, teaching, books) is done. Each experiment counts toward the
    // cautious test (testCautiously reads entry.experiments: risk x0.85^n,
    // waits shortened) — the paths bridge instead of competing.
    experimentWith(idx, container) {
      const cont = container || this.state.scholar.inventory;
      const lump = cont[idx];
      if (!lump || !lump.lump) { this.say('Nothing to experiment with there.'); return null; }
      const comp = lump.lump;
      const pids = Object.keys(comp);
      if (!pids.length) { this.say('The bag is empty.'); return null; }
      let pid = pids[0], best = -1;
      for (const c of pids) { if (comp[c].units > best) { best = comp[c].units; pid = c; } }
      const p = (this.data.plants || []).find(x => x.id === pid);
      if (!p) return null;
      if (this.plantKnown(pid)) { this.say('You already know this one — no need to experiment.'); return null; }
      const ed = p.edibility || 'safe';
      // Level-0 entry: bookkeeping only, never a name (K0 honesty — the Codex
      // must not list it). calSense/riskSense live here, pre-identification.
      const entry = this.state.codex.plants[pid] = this.state.codex.plants[pid] || { level: 0, harvests: 0, tastings: 0 };
      const n = entry.experiments || 0;
      if (n >= 4) { this.say('Nibbling taught you everything nibbling can. Time for the full cautious test — or find someone who knows.'); return null; }
      // The nibble is real: one shoot of the plurality species, eaten.
      const e = comp[pid], intakeEater=this.captureIntakeEater(this.villagerId);
      e.units -= 1; lump.units -= 1;
      if (e.units <= 0) delete comp[pid];
      if (lump.units <= 0) cont.splice(cont.indexOf(lump), 1);
      this.say('You pick out a few shoots that look alike. A nibble, chewed slowly — then you wait, and listen to your body.');
      this.tickAction(8);
      const s = this.state.scholar;
      const R = (base) => Math.random() < base;
      // SICKNESS KNOWLEDGE first: the body votes. Small honest risks. A bad
      // roll means you spit it out — no calories, a lesson, an energy cost.
      let spat = false;
      const queasy = (sev) => {
        const eLoss = sev ? 25 : 12;
        s.energy = Math.max(0, (s.energy || 100) - eLoss);
        this.say(sev
          ? `Your stomach heaves — you spit it out. Your body votes NO. (-${eLoss} energy)`
          : `Your stomach knots a little. A warning, not a wound. (-${eLoss} energy)`);
      };
      if (ed === 'avoid' && R(0.4)) {
        queasy(true); spat = true;
        entry.riskSense = 'dangerous';
        this.say('The Codex notes it, nameless: this one is DANGEROUS. No name yet — but your gut has a file on it.');
      } else if (ed === 'cook' && R(0.3)) {
        queasy(false); spat = true;
        entry.riskSense = 'cook-first';
        this.say('Raw sits wrong. Your gut is fairly sure: cook it first. Noted — still no name.');
      } else if (ed === 'caution' && R(0.2)) {
        if (!entry.riskSense) {
          entry.riskSense = 'care';
          this.say('A faint unease, passing. Edible, probably — in care. Noted.');
        }
      } else if (!entry.riskSense) {
        // No reaction. Honest about what that proves: not much, for the
        // dangerous ones. The sense stays provisional.
        entry.riskSense = ed === 'avoid' ? 'uncertain' : 'seems-safe';
        this.say(ed === 'avoid'
          ? 'No reaction this time — lucky, maybe. Your gut still doesn\u2019t trust it. (noted: uncertain)'
          : 'An hour, no reaction. Your body files it under: probably fine. (noted)');
      }
      // CALORIE KNOWLEDGE: what you kept down fills you honestly — a quarter
      // of a unit. The sense (meager/modest/hearty/rich) is the knowledge;
      // the kcal are the lesson's tuition, paid in full.
      if (!spat) {
        const kcal = Math.max(1, Math.round((p.caloriesPerUnit || 0) * 0.25));
        const cpu = p.caloriesPerUnit || 0;
        const band = cpu < 30 ? 'meager' : cpu < 80 ? 'modest' : cpu < 150 ? 'hearty' : 'rich';
        if (!entry.calSense) {
          entry.calSense = band;
          this.say({
            meager: 'Barely anything in it — your stomach barely notices.',
            modest: 'A little warmth. Some energy here.',
            hearty: 'Surprisingly filling for a nibble — this one has real energy in it.',
            rich: 'Dense. Your body wakes up. This is serious food, if it\u2019s safe.',
          }[band] + ` (+${kcal} kcal — felt, not counted. The Codex notes the sense of it.)`);
        } else {
          this.say(`Another nibble. Same story: ${band} fuel. (+${kcal} kcal)`);
        }
        const cap=this.kcalCap ? this.kcalCap() : 3000;
        const nourishment=Math.max(0,Math.min(kcal,cap-(s.kcal || 0)));
        s.kcal = this.bellyAfter((s.kcal || 0) + kcal);
        this.recordHarvestIntake(intakeEater,[{item:e,kcal,nourishment:this.villagerId===intakeEater?.who && s.health>0?nourishment:0}],'experiment');
      }
      entry.experiments = n + 1;
      this.say(`That\u2019s experiment ${entry.experiments} on this mystery. ${entry.experiments < 4 ? 'The full cautious test will go easier now — you\u2019ve done part of the tasting already.' : 'Nibbling has taught all it can.'}`);
      return null;
    },

    // watchFauna(idx): spend time watching what the animals eat. A HINT, not
    // proof — animals tolerate things you can't. Sometimes wrong. The game
    // says so.
    watchFauna(idx, container) {
      const cont = container || this.state.scholar.inventory;
      const lump = cont[idx];
      if (!lump || !lump.lump) { this.say('Nothing to watch there.'); return null; }
      const comp = lump.lump;
      const pids = Object.keys(comp);
      if (!pids.length) { this.say('The bag is empty.'); return null; }
      let pid = pids[0], best = -1;
      for (const c of pids) { if (comp[c].units > best) { best = comp[c].units; pid = c; } }
      const p = (this.data.plants || []).find(x => x.id === pid);
      if (!p) return null;
      this.tickAction(16);
      const ed = p.edibility || 'safe';
      const trulySafe = (ed === 'safe' || ed === 'caution');
      // 80% the hint is right, 20% it's wrong. You never know which.
      const correct = Math.random() < 0.8;
      const hintKind = correct ? (trulySafe ? 'safe' : 'avoid') : (trulySafe ? 'avoid' : 'safe');
      lump.hint = { kind: hintKind, day: this.state.scholar.day };
      if (hintKind === 'safe') {
        this.say('You spend a while watching. Deer browse leaves like these; a rabbit works a patch without hesitation. Suggestive — not proof. Animals tolerate things you can\'t. (16 ticks)');
      } else {
        this.say('You spend a while watching. Nothing touches the stuff like this — not deer, not rabbits, not even the bold squirrel. Suspicious. Suggestive — not proof. (16 ticks)');
      }
      this.say('A hint upgrades your testing odds. It doesn\'t replace testing.');
      return null;
    },

    // askSystemAbout(idx): post-Day 7. The System names perfectly and feeds
    // never. Characterization, not a help system.
    askSystemAbout(idx, container) {
      if (!this.state.systemArrived) { this.say('The sky is quiet. Nothing to ask yet.'); return null; }
      const cont = container || this.state.scholar.inventory;
      const lump = cont[idx];
      if (!lump || !lump.lump) { this.say('Nothing to ask about.'); return null; }
      const comp = lump.lump;
      const pids = Object.keys(comp);
      if (!pids.length) { this.say('The bag is empty.'); return null; }
      let pid = pids[0], best = -1;
      for (const c of pids) { if (comp[c].units > best) { best = comp[c].units; pid = c; } }
      const p = (this.data.plants || []).find(x => x.id === pid);
      if (!p) return null;
      const sci = p.scientific || 'unclassified';
      const lines = [
        `SYSTEM: Oh! *${sci}*. Widespread in this biome. Fascinating vascular structure.`,
        'YOU: ...is it edible?',
        'SYSTEM: Edible? Why do you keep asking about putting things in the face-hole?',
        'SYSTEM: Have you considered fusion? ANY matter works. Rocks. Dirt. Regolith.',
        'SYSTEM: The audience finds the face-hole question ENDLESSLY funny, by the way.',
      ];
      for (const l of lines) this.say(l);
      this.tickAction(2);
      return null;
    },

    // ---------- pantry & water capacity ----------

    // pantryCapKcal(village): what a fire's stores hold: Haven's, or
    // another fire's by the same rule (simVillageDay, P2 2026-12-29).
    pantryCapKcal(village) {
      const v = village || this.state.village;
      if (!v.pantryCapKcal) v.pantryCapKcal = 120000; // ~5 days for 12. Tight, not cruel.
      return v.pantryCapKcal;
    },

    waterCapL() {
      const v = this.state.village;
      if (!v.waterCapL) v.waterCapL = 40;
      return v.waterCapL;
    },

    storageTier() {
      return this.state.village.storageTier || 0;
    },

    // EXPAND STORAGE: materials + labor. A builder halves the material cost.
    expandStorage() {
      const v = this.state.village;
      if (this.tbfight && !this.tbfight.over) {
        this.say('Finish the fight before building storage.');
        return null;
      }
      if (!this.map || this.map.px !== (v.px ?? 4) || this.map.py !== (v.py ?? 4)) {
        this.say('Return to Haven to expand its storage.');
        return null;
      }
      const tier = this.storageTier();
      const builders = this.specialistsHere('builder');
      const hasBuilder = builders.length > 0;
      // cost scales per tier
      const need = {
        branch: Math.round((10 + tier * 8) * (hasBuilder ? 0.5 : 1)),
        stone: Math.round((6 + tier * 5) * (hasBuilder ? 0.5 : 1)),
        vine: Math.round((4 + tier * 3) * (hasBuilder ? 0.5 : 1)),
      };
      const inv = this.state.scholar.inventory;
      const count = (m) => inv.filter(i => i.material === m).reduce((t, i) => t + (i.units || 0), 0);
      const missing = [];
      for (const [m, n] of Object.entries(need)) {
        if (count(m) < n) missing.push(`${n - count(m)} more ${m}`);
      }
      if (missing.length) {
        this.say(`Not enough materials: ${missing.join(', ')}. (Branches, stone, vine for lashing.${hasBuilder ? ` ${builders[0].name}${this.specOccLabel(builders[0])} halves the cost.` : ' A builder would halve the cost.'})`);
        return null;
      }
      for (const [m, n] of Object.entries(need)) {
        let left = n;
        for (const i of inv) {
          if (i.material !== m || left <= 0) continue;
          const take = Math.min(i.units || 0, left);
          i.units -= take; left -= take;
        }
      }
      this.state.scholar.inventory = inv.filter(i => (i.units || 0) > 0 || !i.material);
      v.storageTier = tier + 1;
      // x1.5 of the stored cap, once, never of the Longhouse-raised read
      // (pantryCapKcal() holds havenGrowth.js x1.25; it compounded tier on tier).
      v.pantryCapKcal = Math.round((v.pantryCapKcal || 120000) * 1.5);
      v.waterCapL = this.waterCapL() + 20;
      const ticks = hasBuilder ? 24 : 48;
      this.tickAction(ticks);
      this.say(hasBuilder
        ? `${builders[0].name} directs the build — raised racks, sealed bins, a bigger cistern. Pantry ${v.pantryCapKcal.toLocaleString()} kcal, water ${v.waterCapL}L. (${this.pluralize(ticks, 'tick')})`
        : `You lash together raised racks and seal bins with clay. Crude but roomy. Pantry ${v.pantryCapKcal.toLocaleString()} kcal, water ${v.waterCapL}L. (${this.pluralize(ticks, 'tick')})`);
      return null;
    },

    pantryKcal() {
      return (this.state.village.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 0), 0);
    },

    // ---------- prey behavior ----------

    preyWariness(adef) {
      const d = adef && adef.difficulty ? this.huntHardness(adef) : 'medium'; // deadly is as wary as hard
      return d === 'easy' ? 0.45 : d === 'hard' ? 0.75 : 0.6;
    },

    // The animal reacts to your strike. Called before the hunt resolves.
    // Returns true if it got away clean.
    // FRAMEWORK (encounters.js owns the loop): descriptor-gated, awareness-
    // based. A calm animal can be caught flat-footed; a wary one explodes.
    // Bolting moves ONE tile (the chase is real); stamina runs out.
    // dry: answer only whether it would bolt (the strike read, encounters.js encStrike); change nothing.
    preyReaction(a, dry) {
      const s = this.state.scholar;
      const label = (this.encAnimalLabel ? this.encAnimalLabel(a) : 'an animal');
      const cap = this.encWho ? this.encWho(a, label) : label; // "It" until known (encounters.js encWho)
      const px = s.mx ?? 4, py = s.my ?? 4;
      const dist = Math.max(Math.abs(a.mx - px), Math.abs(a.my - py));
      if (a.aware == null) a.aware = 0.6; // struck at unawares: at least wary
      if (a.stamina == null && this.encPreyCfg) a.stamina = this.encPreyCfg(a.id).stamina;
      if (!a.pstate) a.pstate = 'graze';
      if (a.edgeTurns == null) a.edgeTurns = 0;
      // winded prey can't explode — it's spent.
      if (a.pstate === 'winded') return false;
      // it SAW you move: no clean shot, ever.
      let fleeP = (a.aware >= 0.9) ? 1 : a.aware * 0.9;
      // KNOWLEDGE (2026-11-14): Animal Behavior L2 (hunt.prey_calm 1) — you
      // give it an escape route and read which way it leans: an animal that
      // has not fully made you is 10 points less likely to bolt per point.
      if (a.aware < 0.9) {
        try { const calm = this.modTarget('hunt.prey_calm', 0); if (calm > 0) fleeP = Math.max(0, fleeP - 0.1 * calm); }
        catch (e) { console.warn('[knowledge] prey calm', e); }
      }
      // FLEEDIFFICULTY (Steve 2026-10-08, animals-js-gaps): animals.json
      // carries fleeDifficulty (trivial..dangerous) on all 48 animals. Dead
      // data until the 2026-10-07 wiring into encPreyCfg chase tuning
      // (notice/awareRate/stamina for non-table species); this is the other
      // half — the strike flee-odds roll. A trivial animal barely registers
      // a strike; a very_hard one is already gone. "Dangerous" REDUCES the
      // bolt chance: dangerous animals stand their ground (their behaviors
      // never-bolt via encBehaviorStrikeReact before this roll; this is the
      // data backstop). Only the uncertainty band moves — a fully-aware
      // animal (>=0.9) always bolts: "it saw you move" is the stealth
      // lesson, and difficulty buys no forgiveness there.
      if (a.aware < 0.9) {
        try {
          var _adef = this.encAnimalDef ? this.encAnimalDef(a.id) : null;
          var _fd = _adef && _adef.fleeDifficulty;
          fleeP += _fd === 'trivial' ? -0.15 : _fd === 'easy' ? -0.08
                 : _fd === 'hard' ? 0.08 : _fd === 'very_hard' ? 0.15
                 : _fd === 'dangerous' ? -0.20 : 0;
        } catch (e) {}
      }
      let trackLvl = 0;
      try { trackLvl = this.abilityLevel ? this.abilityLevel('tracker') : 0; } catch (e) {}
      fleeP -= trackLvl * 0.12; // stalking skill matters
      fleeP -= this.modTarget('stealth.move_silent', 0, {}); // stalk passive (abilities.json): quiet movement in general
      // MONSTER-DIET NOISE (Steve 2026-10-08): a ribbiting gut or clanking
      // digestion is not stealth. Prey hears you coming.
      try {
        if (this.hasStatus && this.hasStatus('scholar', 'croakbelly')) fleeP += 0.15;
        if (this.hasStatus && this.hasStatus('scholar', 'shellgut')) fleeP += 0.08;
      } catch (e) {}
      const villager = (this.data.villagers || []).find(v => v.id === this.villagerId);
      if (villager && String(villager.formerOccupation || '').toLowerCase().includes('hunter')) fleeP -= 0.10;
      if (this.isNight && this.isNight()) fleeP -= 0.08; // dark hides you
      if (dist <= 1) fleeP -= 0.10; // point blank: less time to react
      // cornered: nowhere to run. Desperate, not gone.
      // same-tile strike: "away from you" is undefined — it panics past you
      // in a random direction instead of bolting in place (which burned
      // stamina and cost you 50 kcal for nothing). encBoltDir owns the
      // fiction (encounters.js); the fallback stays local if it's not loaded.
      let dx = Math.sign(a.mx - px), dy = Math.sign(a.my - py);
      let panicScatter = false;
      if (!dx && !dy) {
        panicScatter = true;
        let bd = null;
        try { bd = this.encBoltDir ? this.encBoltDir(a, px, py) : null; } catch (e) {}
        if (!bd) bd = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(Math.random() * 4)];
        dx = bd[0]; dy = bd[1];
      }
      const detail = this.genDetail(this.map.px, this.map.py);
      const BLOCKS = { wall: 1, water: 1, bigtree: 1, tree: 1, tent: 1, fire: 1 };
      const canBolt = (() => {
        // panic scatter checks the whole ring — any open tile means it runs
        const opts = panicScatter
          ? [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]
          : [[dx, dy], [-dy, dx]];
        for (const [ox, oy] of opts) {
          const nx = Math.max(0, Math.min(8, a.mx + ox)), ny = Math.max(0, Math.min(8, a.my + oy));
          const cell = detail[ny] && detail[ny][nx];
          if (!BLOCKS[cell]) return true;
        }
        return false;
      })();
      const waterPrey = this.encWaterPrey && this.encWaterPrey(a.id);
      // Water provides cover even in a one-cell pool; no land exit is required.
      if (!canBolt && !waterPrey) fleeP = Math.min(fleeP, 0.08);
      // FLINCH LINE (w13 2026-12-26; Steve 2026-12-17: "Very few things
      // dice-driven."): it bolts when its alertness, with all of the above,
      // passes the line; the chip's mood word shows the alertness before you act.
      if (dry) return fleeP > 0.5;
      if (fleeP > 0.5) {
        if (waterPrey) {
          this.encHideWaterPrey(a);
          a.boltedOnce = true; // this catch evaded a real strike
          s.kcal = Math.max(0, s.kcal - 50); // same paid strike-evasion attempt
          this.say('The lunge finds only water. (-50 kcal)');
          return true;
        }
        // NO SILENT ACTIONS (Steve 2026-10-06): the lunge costs you 50 kcal —
        // name it in the bolt text, not just in the code comment. And when it
        // saw you coming (aware ≥ 0.9 before the strike), the game coaches
        // the lesson once per encounter: strikes need a calm animal — that's
        // what the approach and the tracking skill are FOR.
        var sawItComing = (a.aware >= 0.9);
        // it bolts — one tile, framework state
        const tryMove = (nx, ny) => {
          nx = Math.max(0, Math.min(8, nx)); ny = Math.max(0, Math.min(8, ny));
          // clamped back onto its own tile (board edge) is not a move
          if (nx === a.mx && ny === a.my) return false;
          const cell = detail[ny] && detail[ny][nx];
          if (!BLOCKS[cell]) { a.mx = nx; a.my = ny; return true; }
          return false;
        };
        tryMove(a.mx + dx, a.my + dy) || tryMove(a.mx - dy, a.my + dx) || tryMove(a.mx + dx, a.my);
        if (panicScatter && a.mx === px && a.my === py) {
          // first bolt pick hit a wall — shuffled ring: it finds ANY open
          // tile rather than bolting in place. A fully surrounded animal
          // stays put, which is honest (nowhere to run).
          const ring = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
          for (let i = ring.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [ring[i], ring[j]] = [ring[j], ring[i]];
          }
          for (const [ox, oy] of ring) { if (tryMove(a.mx + ox, a.my + oy)) break; }
        }
        a.aware = 1; a.pstate = 'bolt';
        // PRACTICE DEEDS (longsim abilities r5 2026-10-12): it bolted — a
        // later kill of this animal is a blood_trail deed ("it didn't get
        // away").
        a.boltedOnce = true;
        a.stamina = Math.max(0, (a.stamina || 1) - 1);
        if (a.stamina <= 0) {
          a.pstate = 'winded';
          this.say(`${cap} explodes away — but it's winded already, sides heaving. (-50 kcal)`);
        } else {
          if (a.mx === 0 || a.mx === 8 || a.my === 0 || a.my === 8) {
            a.edgeTurns = (a.edgeTurns || 0) + 1;
            if (a.edgeTurns >= 2) { this.encReleaseAnimal(a); this.say(`${cap} melts into the treeline. Gone. (-50 kcal)`); }
            else this.say(`${cap} catches your move and explodes away! (-50 kcal)`);
          } else {
            a.edgeTurns = 0;
            this.say(`${cap} catches your move and explodes away! (-50 kcal)`);
          }
        }
        if (sawItComing && !a._strikeCoached) {
          a._strikeCoached = true;
          this.say('It saw you coming — a calm animal is a hittable animal. Stalk it close while it grazes, or run it down until it tires.');
        }
        s.kcal = Math.max(0, s.kcal - 50); // the lunge cost you
        return true;
      }
      return false;
    },

    // preyBoltPreview(a): TRACK READS THE BOLT (sense review 2026-12-17 #14).
    // Where this animal would run if your strike sent it off, from where you
    // stand now, by preyReaction's own rule: away from you, one tile, the
    // same three tries in the same order, the same blocking cells. Boxed in
    // (both of its ways out blocked) it can hardly bolt at all (preyReaction
    // caps the flee chance), which is what a tracker repositions for. A
    // strike from its own tile scatters it past you (no line to read); a
    // diver dives; a spent animal cannot run. Reads only; draws nothing.
    preyBoltPreview(a) {
      if (!a || a.mx == null) return null;
      if (a.pstate === 'winded') return { spent: true };
      if (this.encWaterPrey && this.encWaterPrey(a.id)) return { water: true };
      const s = this.state.scholar;
      const px = s.mx ?? 4, py = s.my ?? 4;
      const dx = Math.sign(a.mx - px), dy = Math.sign(a.my - py);
      if (!dx && !dy) return { scatter: true };
      const detail = this.genDetail(this.map.px, this.map.py);
      const BLOCKS = { wall: 1, water: 1, bigtree: 1, tree: 1, tent: 1, fire: 1 };
      const open = (ox, oy) => {
        const nx = Math.max(0, Math.min(8, a.mx + ox)), ny = Math.max(0, Math.min(8, a.my + oy));
        const cell = detail[ny] && detail[ny][nx];
        return !BLOCKS[cell];
      };
      if (!open(dx, dy) && !open(-dy, dx)) return { boxed: true };
      const DIRW = { '0,-1': 'north', '1,-1': 'north-east', '1,0': 'east', '1,1': 'south-east', '0,1': 'south', '-1,1': 'south-west', '-1,0': 'west', '-1,-1': 'north-west' };
      for (const [ox, oy] of [[dx, dy], [-dy, dx], [dx, 0]]) {
        const nx = Math.max(0, Math.min(8, a.mx + ox)), ny = Math.max(0, Math.min(8, a.my + oy));
        if (nx === a.mx && ny === a.my) continue;
        const cell = detail[ny] && detail[ny][nx];
        if (BLOCKS[cell]) continue;
        return { x: nx, y: ny, dir: DIRW[(nx - a.mx) + ',' + (ny - a.my)] || 'away', edge: nx === 0 || nx === 8 || ny === 0 || ny === 8 };
      }
      return { stuck: true };
    },

    // ---------- THE BANK: food is humanity's superpower ----------
    // Digesting organic matter grants mana reserves other species can't match.
    // ONE pool: your kcal bar IS the bank. The fiction is conservation of
    // energy — food in, everything else out. No second pool, no second row.
    // Baseline humans bank ~a day. Skillsets raise the CAP: extra stomachs,
    // furnace guts — the glutton-warrior is a real build. Eat well → hit
    // harder. The pipeline stays visible: the FEASTED buff says what happened.
    // (Endgame payoff: later.)

    // bankMult: skillsets that expand the bank. food.bank_mult is the live
    // target; food.eat_target_mult (extra_stomach, legacy) counts too.
    bankMult() {
      return this.modTarget('food.bank_mult', 1) * this.modTarget('food.eat_target_mult', 1);
    },

    // kcalCap: the one number. Baseline 2400 (~a day); skillsets multiply it.
    kcalCap() {
      const s = this.state.scholar || {};
      const mult = this.metabolicMult((s.abilities || []).concat(s.backgroundAbilities || []));
      return Math.round(2400 * mult * this.bankMult());
    },

    // bellyAfter(next): the belly after an intake or a cost that would leave
    // it at `next`, held to the cap. A belly a fallen cap left above it
    // (settleBodyCaps) keeps what it holds: a cost lowers it as ever, an
    // intake cannot raise it while it is over (w14 2026-12-18; Steve: "go for
    // realism without eing annoying"). Call it before writing s.kcal.
    bellyAfter(next) {
      const s = this.state.scholar || {};
      return Math.min(next, Math.max(this.kcalCap(), s.kcal || 0));
    },

    // fullLine: "fed". kcal banked above this line is the war chest.
    fullLine() {
      const s = this.state.scholar || {};
      const mult = this.metabolicMult((s.abilities || []).concat(s.backgroundAbilities || []));
      return Math.round(2400 * mult);
    },

    // banked: the stockpile above fed. The war chest — the feast draws on it.
    banked() {
      return Math.max(0, Math.round(this.state.scholar.kcal || 0) - this.fullLine());
    },

    maxBank() { return Math.max(0, this.kcalCap() - this.fullLine()); },

    // What food is worth as FUEL. Cooked > raw; specialist-made > yours.
    mealQuality(it) {
      if (!it) return 0.7;
      if (it.wellMade) return 1.3;               // a specialist made this
      if (it.burnt) return 0.45;                  // burnt is fuel, technically
      if (it.foodState === 'preserved') return 1.1;
      if (it.diseaseRisk) return 0.5;            // raw and risky
      if (it.foodKind === 'meat') return 1.0;    // cooked meat
      if (it.rawKcal) return 1.0;                // cooked (legacy)
      return 0.7;                                // safe raw plants
    },

    // blendKcalQuality(kcalAdded, q): the pool remembers what it was built
    // from. Specialist fuel burns hottest — even mixed into the bank.
    blendKcalQuality(kcalAdded, q) {
      const s = this.state.scholar;
      if (!s || !(kcalAdded > 0)) return;
      const before = Math.max(0, s.kcal || 0);
      s.kcalQ = before <= 0 ? q
        : (((s.kcalQ || 1) * before) + q * kcalAdded) / (before + kcalAdded);
    },

    feastState() {
      const b = this.banked(), mb = this.maxBank();
      if (mb <= 0 || b <= 0) return 'empty';
      if (b >= mb * 0.75) return 'gorged';
      if (b >= mb * 0.25) return 'feasting';
      return 'sated';
    },

    feastLine() {
      const st = this.feastState(), q = this.state.scholar.kcalQ || 1;
      if (st === 'gorged') return q >= 1.3
        ? 'Specialist cooking burns clean and hot. You feel dangerous.'
        : 'The furnace roars. You feel dangerous.';
      if (st === 'feasting') return 'Warmth spreads to your fingertips. Power, waiting.';
      if (st === 'sated') return 'A little extra in the tank.';
      return '';
    },

    // FEASTBURN — RETIRED (feast-surge rework, Worker B 2026-10-10).
    // The old on-strike trigger (burn banked kcal ≥300 for a damage mult) is
    // replaced by the timed buff: the feast grants FEASTED until dawn via
    // Game.grantFeastBuff (feastBuff.js), and strikes + ability resolutions
    // read the feasted multiplier through the tbDamage player-source hook.
    // This stub stays so old scripts/tests calling Game.feastBurn() get an
    // honest 0 (no burn) instead of a crash. Do not resurrect the trigger.
    feastBurn() {
      try {
        if (!this._feastBurnRetiredWarned) {
          this._feastBurnRetiredWarned = true;
          if (typeof console !== 'undefined' && console.warn)
            console.warn('[feastBuff] Game.feastBurn() is retired (feast-surge rework 2026-10-10) — returning 0, no burn.');
        }
      } catch (e) {}
      return 0;
    },

    // overnightBankBurn: the war chest leaks 20% overnight — use it or lose
    // it. The body pool below "fed" is untouched; only banked kcal burns off.
    overnightBankBurn() {
      const s = this.state.scholar;
      const b = this.banked();
      if (b <= 0) return 0;
      const lost = Math.round(b * 0.2);
      s.kcal = Math.max(0, (s.kcal || 0) - lost);
      if (lost > 0) this.say(`Overnight the bank burns −${lost} kcal. Feast again, or spend it.`);
      return lost;
    },

    // ---------- the prep stash: the kitchen counter ----------
    //
    // Steve's rule: everything unprocessed lands in the stash FIRST — the
    // lumped "unknown shoots," the carcass, unshelled nuts — each with a
    // visible spoilage clock. Only correctly identified, prepped food goes
    // to the pantry. The stash UI auto-sorts by urgency (what's rotting
    // first). This is the mission board, not a storage dump.
    //
    // Prep is three decisions, never chores:
    //   1. WHAT FIRST (triage): the stash shows spoilage urgency; you pick
    //      the order. One decision for the pile, not per-item babysitting.
    //   2. WHO (delegation): you do it (fast, worse yield, you LEARN) or
    //      "Ask {specialist}" (slower, better yield, they might be busy).
    //      Trade-off stated upfront, never forced.
    //   3. HOW FAR (depth): raw now (fast, risky, low yield) / cook (safe,
    //      full, ~5d) / smoke (90-95%, ~30d, more time + fire). Yield, time,
    //      and shelf life stated BEFORE committing.

    prepStash() {
      const s = this.state.scholar;
      if (!s.prepStash) s.prepStash = [];
      return s.prepStash;
    },

    isPrepMaterial(it) {
      const units = it && (it.units ?? 1);
      return !!(it && typeof it.material === 'string' && it.material.length &&
        Number.isSafeInteger(units) && units > 0 && !it.bonded && !it.lump &&
        !it.foodKind && !it.rawKcal && !it.needsCooking && !(it.hiddenKcal > 0) &&
        !(it.kcalEach > 0) && !(this.isKeepsake && this.isKeepsake(it)));
    },

    // The prep counter is personal stock, not the communal stash. Moving
    // a portion preserves provenance/quality instead of minting addMaterial.
    takePrepMaterial(idx, units) {
      const refuse = why => { this.say(why); return { ok: false, why, taken: 0 }; };
      const s = this.state.scholar;
      if (this.over || !s || !(s.health > 0)) return refuse('You cannot pick up materials now.');
      if ((this.inCombat && this.inCombat()) || (this.tbfight && !this.tbfight.over)) return refuse('Finish the fight before handling the counter.');
      if (this.pendingEncounter || this.state.activeContest) return refuse('Finish what is in front of you before handling the counter.');
      if (!this.atCamp() || (s.exiled && this.playerTile().type === 'haven')) return refuse('Your counter is back at camp. Your hands are not.');
      const stash = s.prepStash || [];
      if (!Array.isArray(stash) || !Array.isArray(s.inventory)) return refuse('Your counter or pack is not ready.');
      if (!Number.isSafeInteger(idx) || idx < 0 || idx >= stash.length) return refuse('That material is no longer on the counter.');
      const item = stash[idx];
      if (!this.isPrepMaterial(item)) return refuse('That is not loose crafting material.');
      if (this.isSpoiled(item)) return refuse('That material has gone bad. Taking it will not save it.');
      const have = item.units ?? 1, requested = units === undefined ? have : units;
      if (!Number.isSafeInteger(requested) || requested <= 0) return refuse('Choose a positive whole number of materials.');
      if (!Number.isFinite(item.kg) || item.kg < 0) return refuse('You cannot judge how much of that will fit in your pack.');
      const carry = this.packWeight(), cap = this.carryCapacity(), mult = this.modTarget('carry.weight_mult', 1);
      if (![carry, cap, mult].every(Number.isFinite) || carry < 0 || cap < 0 || mult < 0) return refuse('You cannot judge the space in your pack.');
      const unitWeight = (item.kg || 0.1) * mult; // same rule as packWeight, including water/body modifiers
      const desired = Math.min(have, requested);
      const fits = carry > cap ? 0 : unitWeight === 0 ? desired : Math.max(0, Math.floor((cap - carry) / unitWeight + 1e-9));
      const taken = Math.min(desired, fits);
      if (!taken) { this.sayGated('tooHeavy', 'Too heavy. Lighten your pack first.', 3); return { ok: false, why: 'Too heavy. Lighten your pack first.', taken: 0 }; }
      const moved = { ...item, units: taken };
      s.inventory.push(moved);
      if (taken === have) stash.splice(idx, 1); else item.units = have - taken;
      if (this.noteHideHandled) {
        try { this.noteHideHandled(moved); }
        catch (e) { console.warn('[food] counter hide handling failed: ' + (e && e.message)); }
      }
      const name = this.itemDisplayName ? this.itemDisplayName(moved) : moved.name || 'material';
      this.say(`You take ${taken}× ${name} from the counter and put it in your pack${taken < desired ? ' — as much as fits' : ''}.`);
      this.tickAction(2);
      return { ok: true, taken, remaining: have - taken, name, material: moved.material };
    },

    // Finished personal food can travel without becoming a communal gift.
    takePrepFood(idx, units) {
      const refuse = why => { this.say(why); return { ok: false, why, taken: 0 }; };
      const s = this.state.scholar;
      if (this.over || this.won || !s || !(s.health > 0)) return refuse('You cannot pack food now.');
      if ((this.inCombat && this.inCombat()) || (this.tbfight && !this.tbfight.over)) return refuse('Finish the fight before handling the counter.');
      if (this.pendingEncounter || this.state.activeContest) return refuse('Finish what is in front of you before handling the counter.');
      if (!this.atCamp() || (s.exiled && this.playerTile().type === 'haven')) return refuse('Your counter is back at camp. Your hands are not.');
      const stash = s.prepStash || [];
      if (!Array.isArray(stash) || !Array.isArray(s.inventory)) return refuse('Your counter or pack is not ready.');
      if (!Number.isSafeInteger(idx) || idx < 0 || idx >= stash.length) return refuse('That food is no longer on the counter.');
      const item = stash[idx];
      if (!this.isFinishedFood(item) || !Number.isFinite(item.kcalEach) || item.bonded || (this.isKeepsake && this.isKeepsake(item))) return refuse('Choose finished food from the counter.');
      const have = item.units ?? 1, requested = units === undefined ? have : units;
      if (!Number.isSafeInteger(have) || have <= 0 || !Number.isSafeInteger(requested) || requested <= 0) return refuse('Choose a positive whole number of portions.');
      const kg = item.kg == null ? 0.1 : item.kg;
      if (!Number.isFinite(kg) || kg < 0) return refuse('You cannot judge how much of that will fit in your pack.');
      const carry = this.packWeight(), cap = this.carryCapacity(), mult = this.modTarget('carry.weight_mult', 1);
      if (![carry, cap, mult].every(Number.isFinite) || carry < 0 || cap < 0 || mult < 0) return refuse('You cannot judge the space in your pack.');
      const unitWeight = (kg || 0.1) * mult, desired = Math.min(have, requested);
      const fits = carry > cap ? 0 : unitWeight === 0 ? desired : Math.max(0, Math.floor((cap - carry) / unitWeight + 1e-9));
      const taken = Math.min(desired, fits);
      if (!taken) { this.sayGated('tooHeavy', 'Too heavy. Lighten your pack first.', 3); return { ok: false, why: 'Too heavy. Lighten your pack first.', taken: 0 }; }
      const moved = { ...item, units: taken };
      s.inventory.push(moved);
      if (taken === have) stash.splice(idx, 1); else item.units = have - taken;
      const name = this.itemDisplayName ? this.itemDisplayName(moved) : moved.name || 'finished food';
      this.say(`You pack ${taken}× ${name} from the counter${taken < desired ? ' — as much as fits' : ''}. (2 ticks)`);
      this.tickAction(2);
      return { ok: true, taken, remaining: have - taken, name };
    },

    // needsDetox(it): a plant whose data names a detox (plants.json
    // "detox": bitter manioc's grate, ferment, press, roast) stays on the
    // counter until it is done (blind study 1, H: Bitter Manioc counted as
    // finished food and went into the pantry with the rest).
    detoxOf(it) {
      if (!it || it.detoxed || it.lump || !it.plantId) return null;
      const p = (this.data.plants || []).find(x => x.id === it.plantId);
      return (p && p.detox) || null;
    },
    needsDetox(it) { return !!this.detoxOf(it); },
    // rawDangerKnown(pid): the eater has learned this plant's raw danger:
    // made ill by it (noteRawHarm), or knows the plant well (codex L2+, which
    // teaching, watching and practice all raise). (w11 2026-12-26, the
    // lead's call; agent decision.)
    rawDangerKnown(pid) {
      const e = pid && ((this.state.codex || {}).plants || {})[pid];
      return !!(e && (e.rawHarmKnown || (e.level || 0) >= 2));
    },
    // noteRawHarm(it): a raw bite just made the eater ill; the body remembers.
    noteRawHarm(it) {
      try {
        if (!it || !it.plantId || !it.diseaseRisk || !it.diseaseRisk.learned) return;
        const C = this.state.codex.plants = this.state.codex.plants || {};
        (C[it.plantId] = C[it.plantId] || {}).rawHarmKnown = true;
      } catch (e) { console.warn('[food] noteRawHarm', e); }
    },
    // detoxKnown(pid): the bearer knows how this plant is prepared: codex L2
    // or prepKnown, the same bar itemPrepFor uses before it shows a
    // preparation. A resident's bar is plantKnownBy (what they can teach;
    // teaching gives the bearer L2). (w11 2026-12-26, the lead's call (b);
    // agent decision.) Below it the detox does not show ("If you don't
    // know, it doesn't show.").
    detoxKnown(pid) {
      const e = pid && ((this.state.codex || {}).plants || {})[pid];
      return !!(e && (e.prepKnown || (e.level || 0) >= 2));
    },
    // detoxStep(it, opts): THE detox step, one for the bearer and the
    // village cook alike (the lead's call (b)). Two steps from the plant's
    // data: grate and set to ferment (startTicks), then once its days have
    // passed, press and roast (finishTicks) into what keeps. The roast needs
    // a fire (opts.fire); the ferment does not. Takes no time itself: the
    // caller pays (the bearer's ticks; the village pot's night costs no
    // part). -> { step: 'start' | 'finish' | 'wait' | 'nofire' | 'none',
    // ready, dx }.
    detoxStep(it, opts) {
      opts = opts || {};
      const dx = this.detoxOf(it);
      if (!dx) return { step: 'none' };
      const day = this.state.scholar.day || 1;
      if (it.detoxFrom == null) {
        it.detoxFrom = day;
        it.spoilDay = Math.max(it.spoilDay || 0, day + (dx.days || 2) + 1);
        return { step: 'start', ready: day + (dx.days || 2), dx };
      }
      const ready = it.detoxFrom + (dx.days || 2);
      if (day < ready) return { step: 'wait', ready, dx };
      if (!opts.fire) return { step: 'nofire', ready, dx };
      it.detoxed = true;
      it.foodState = 'preserved';
      it.diseaseRisk = null; // the detox is what clears it
      if (typeof it.prep === 'string') it.prep = it.prep.replace(DETOX_SFX, '');
      it.name = dx.into || it.name;
      it.spoilDay = day + (dx.keepsDays || 30);
      return { step: 'finish', ready, dx };
    },
    // detoxFood(idx, container): the bearer works one detox step (detoxStep),
    // when they know the preparation. -> the item, or null when it cannot.
    detoxFood(idx, container) {
      const cont = container || this.prepStash();
      const it = cont[idx];
      const dx = this.detoxOf(it);
      if (!dx) { this.say('Nothing there needs that.'); return null; }
      if (!this.detoxKnown(it.plantId)) { this.say('You do not know how this is prepared.'); return null; }
      const name = (this.itemDisplayName ? this.itemDisplayName(it) : it.name) || 'It';
      const r = this.detoxStep(it, { fire: !!(this.nearFire && this.nearFire()) });
      if (r.step === 'start') {
        this.tickAction(dx.startTicks || 24);
        this.say(`You peel and grate the ${String(name).toLowerCase()}, and set the mash to ferment. It can be pressed and roasted from day ${r.ready}.`);
        return it;
      }
      if (r.step === 'wait') { this.say(`The mash is still fermenting. It can be pressed and roasted from day ${r.ready}.`); return null; }
      if (r.step === 'nofire') { this.say('The mash is ready, but roasting it needs a fire.'); return null; }
      this.tickAction(dx.finishTicks || 32);
      this.say(`You press every drop of juice out of the mash and roast it dry: ${dx.into || 'food'} that keeps for months.`);
      return it;
    },
    // villageDetox(v, cookId): the night's cook works the counter's detox
    // before the pot, the way the pot cooks (the lead's call (b); agent
    // decision): only a cook at home tonight who knows the plant
    // (plantKnownBy), through the same detoxStep as the bearer, with the
    // hearth for the roast. Ready mash is finished first, then fresh roots
    // are started. Finished food goes to the pantry for tonight's meal. No
    // work part is spent, as the pot spends none. -> { started, finished }.
    villageDetox(v, cookId) {
      const out = { started: 0, finished: 0 };
      try {
        if (!v || !cookId) return out;
        if ((v.away && v.away[cookId]) || (v.sick && v.sick[cookId])) return out;
        const person = this.getPerson ? this.getPerson(cookId) : null;
        if (!person || person.dead) return out;
        const stash = this.prepStash();
        const fire = !(this.havenHearthCold && this.havenHearthCold());
        const knows = pid => !!(this.plantKnownBy && this.plantKnownBy(cookId, pid));
        const done = [], began = [];
        for (const phase of ['finish', 'start']) {
          for (let i = stash.length - 1; i >= 0; i--) {
            const it = stash[i];
            if (!this.detoxOf(it) || !knows(it.plantId) || (it.units || 0) <= 0) continue;
            if (this.isSpoiled && this.isSpoiled(it)) continue; // rot is not food; it is not worked
            if ((phase === 'finish') !== (it.detoxFrom != null)) continue;
            const r = this.detoxStep(it, { fire });
            if (r.step === 'finish') {
              stash.splice(i, 1);
              (v.pantry = v.pantry || []).push(it);
              out.finished += it.units || 1; done.push(it.name);
            } else if (r.step === 'start') {
              out.started += it.units || 1; began.push((this.itemDisplayName ? this.itemDisplayName(it) : it.name) || 'roots');
            }
          }
        }
        const cook = this.displayName ? this.displayName(cookId) : 'The cook';
        if (began.length) this.say(`\uD83C\uDF72 ${cook} grates the ${[...new Set(began)].join(', ').toLowerCase()} and sets it to ferment.`);
        if (done.length) this.say(`\uD83C\uDF72 ${cook} presses and roasts the fermented mash: ${[...new Set(done)].join(', ')}, into the pantry.`);
        if (out.started || out.finished) {
          const c = v.detoxCount = v.detoxCount || { started: 0, finished: 0 };
          c.started += out.started; c.finished += out.finished;
        }
      } catch (e) { console.warn('[food] villageDetox', e); }
      return out;
    },
    // isUnprocessed: belongs on the counter, not in the pantry.
    isUnprocessed(it) {
      if (!it || !it.foodKind) return false;
      if (it.foodState === 'unknown') return true;
      if (this.needsDetox && this.needsDetox(it)) return true;
      if (it.foodState === 'carcass') return true;
      if (it.foodState === 'in_shell') return true;
      if (it.foodState === 'cleaned') return true; // raw meat: the how-far decision
      if (it.needsCooking) return true;
      return false;
    },

    // isFinishedFood: correctly identified, prepped — pantry-worthy.
    isFinishedFood(it) {
      if (!it || (it.kcalEach || 0) <= 0) return false;
      if (it.edible === false) return false;
      if (this.isUnprocessed(it)) return false;
      return true;
    },

    // stageForPrep: unprocessed items move pack -> prep stash. Batch.
    stageForPrep() {
      const s = this.state.scholar;
      const stash = this.prepStash();
      const inv = s.inventory || [];
      let n = 0;
      for (let i = inv.length - 1; i >= 0; i--) {
        const it = inv[i];
        if (!this.isUnprocessed(it)) continue;
        if (it.lump) {
          const target = this.findLump(stash, it.lumpForm);
          if (target) {
            for (const pid of Object.keys(it.lump)) {
              const e = it.lump[pid];
              const te = target.lump[pid] || { units: 0, day: e.day };
              this.mergeHarvestShares(te, e, e.units);
              te.units += e.units;
              te.day = Math.min(te.day, e.day);
              target.lump[pid] = te;
            }
            target.units += it.units;
            target.spoilDay = Math.min(target.spoilDay, it.spoilDay);
            // (forager loop 2026-10-06, re-fixed 2026-10-07): kg is per-unit — see addUnknownToLump.
            target.kg = 0.1;
          } else {
            stash.push(it);
          }
        } else {
          stash.push(it);
        }
        inv.splice(i, 1);
        n++;
      }
      if (n) this.say(`You lay ${n} unprocessed haul${n > 1 ? 's' : ''} on the counter — the clock is ticking on each.`);
      else this.say('Nothing unprocessed to stage.');
      return null;
    },

    // stashUrgency: the triage order — what's rotting first.
    stashUrgency() {
      const day = this.state.scholar.day;
      return this.prepStash()
        .map((it, idx) => ({ it, idx, left: (it.spoilDay ?? 9999) - day }))
        .sort((a, b) => a.left - b.left);
    },

    // prepNeeds(it): the mission-board "needs" line — short, honest.
    prepNeeds(it) {
      if (this.isPrepMaterial(it)) return this.isSpoiled(it) ? 'spoiled material' : 'take to your pack for crafting';
      const needs = [];
      if (it.lump) needs.push('identify — sort it');
      if (it.foodState === 'carcass') {
        needs.push('clean');
        if (!this.hasCuttingTool()) needs.push('a knife');
        if (!this.knowsTechnique('clean')) needs.push('know-how (or ask)');
      }
      if (it.foodState === 'in_shell') needs.push('shell');
      if (it.foodState === 'cleaned') needs.push('decide: raw / cook / smoke');
      if (it.needsCooking) needs.push('cook');
      if (!this.nearFire() && (it.foodState === 'cleaned' || it.needsCooking || it.foodState === 'carcass')) needs.push('fire nearby');
      if (it.hint) needs.push(`hint: ${it.hint.kind === 'safe' ? 'animals eat it' : 'animals avoid it'}`);
      return needs.length ? needs.join(' · ') : 'ready to put away';
    },

    // stashClock(it): the visible spoilage clock.
    // What never spoils (no spoilDay, or the 9999 "keeps" mark: shell, bone,
    // stone) shows no clock at all (w10 2026-12-23: "Shell · spoils in 9911d").
    stashClock(it) {
      if (!it || it.spoilDay == null || it.spoilDay >= 9999) return ''; // keeps: no clock
      const left = it.spoilDay + this.spoilBonusDays() - this.state.scholar.day;
      if (left <= 0) return 'spoiled'; // same honesty fix as spoilClockShort
      if (left === 1) return 'spoils tomorrow';
      return `spoils in ${left}d`;
    },

    // isSpoiled: spoilDay <= today means spoiled. Matches the UI's ⚠ spoiled
    // marker and the giftable-count exclusion — one boundary everywhere.
    // Optional bonus: preservation_instinct grants +days before it turns.
    // The bonus DEFAULTS from the player's modifiers (break-it food
    // 2026-10-08): eat()/eatOne() passed it explicitly, but the dawn sweep,
    // the stash, the processing gates, and the UI badges all compared raw
    // spoilDay — the sweep threw away food the eater would still accept,
    // and labels cried rot on good food. One boundary, everywhere.
    isSpoiled(it, bonus) {
      // Food still inside its own day is good whoever keeps it: keeping only
      // ever adds days. So nobody's keeping is worked out for it.
      if ((bonus === undefined || bonus === null) && (!it || it.spoilDay === undefined || it.spoilDay === null || it.spoilDay > this.state.scholar.day)) return false;
      if (bonus === undefined || bonus === null) bonus = this.spoilBonusDays();
      return !!it && it.spoilDay !== undefined && it.spoilDay !== null
        && (it.spoilDay + (bonus || 0)) <= this.state.scholar.day;
    },

    isRot(it) { return !!it && !it.bonded && (!!it.rot || ((it.kcalEach || 0) > 0 && this.isSpoiled(it))); },
    // rotKept(it): spoiled food somebody with Compost King keeps for the ground
    // instead of leaving for the flies.
    rotKept(it) {
      return this.isRot(it) && !!(this.hasAbility && this.hasAbility('compost_king'));
    },
    // asRot(it): what it is once it has turned: weight and a name, and no food.
    // Nothing that eats, shares, sells or counts food can mistake it for some.
    asRot(it) {
      const n = String(it.name || 'food');
      return { rot: true, name: it.rot ? n : 'Spoiled ' + n.charAt(0).toLowerCase() + n.slice(1), units: Math.max(1, Math.floor(it.units || 1)), unit: it.unit, kg: it.kg || 0.1, kcalEach: 0, edible: false, spoilDay: 9999, rotDay: it.rotDay != null ? it.rotDay : this.state.scholar.day };
    },
    // buryRot(t): one piece of the bearer's rot into this ground, if it has had
    // none. The gather does it as it goes (doAction), and the press does it by
    // hand. Returns what went in, or null.
    buryRot(t) {
      if (!t || t.compost) return null;
      const inv = this.state.scholar.inventory || [], idx = this.rotToBury();
      if (idx < 0) return null;
      // UNIT COERCION (break-it camps-4 2026-10-08): a unit-less item is one item.
      const it = inv[idx]; it.units = Math.max(1, Math.floor(it.units || 1)) - 1;
      if (it.units <= 0) inv.splice(idx, 1);
      t.compost = true;
      this.tele('compost_buried', { who: 'player' });
      return it.rot ? it.name : this.asRot(it).name;
    },
    // fedMore(t, n): what fed ground adds to a gather of n: a tenth, kept to the
    // piece, so what is left over waits in the ground for the next one.
    fedMore(t, n) {
      if (!t || !t.compost) return 0;
      const owed = (t.compostOwed || 0) + n / 10, more = Math.floor(owed + 1e-9);
      t.compostOwed = Math.max(0, owed - more);
      return more;
    },
    // rotCarriers(): the villagers with Compost King. What goes bad in Haven's
    // pantry is theirs to carry out (sweepSpoiled puts it by; nobody eats it).
    rotCarriers() {
      return ((this.state.village || {}).roster || []).filter(id => id !== this.villagerId && !(this.vpOf(id) || {}).dead && this.giftOn('compost_king', id));
    },
    // villagerFeedsGround(vid, t): one of them, gathering here, digs a piece in.
    villagerFeedsGround(vid, t) {
      const v = this.state.village || {};
      if (!t || t.compost || !(v.rotHeap > 0) || !this.giftOn('compost_king', vid)) return false;
      v.rotHeap--; t.compost = true;
      this.tele('compost_buried', { who: vid });
      if (!v.rotHeapTold && this.playerAtHaven && this.playerAtHaven()) {
        v.rotHeapTold = true;
        this.say(`${this.displayName(vid)} has been carrying Haven's spoiled food out and digging it in where they gather. That ground gives more now.`);
      }
      return true;
    },
    // rotToBury() -> the pack index of the food Compost King would bury, or -1.
    // Only ever food that has already gone bad.
    rotToBury() {
      return ((this.state.scholar || {}).inventory || []).findIndex(i => this.isRot(i));
    },

    // spoilBonusDays: preservation_instinct grants +days before food turns
    // ("you store food right"). The engine and every label read this one.
    spoilBonusDays() {
      try { return Math.round(this.modTarget('food.spoilage_days', 0)); }
      catch (e) { return 0; }
    },

    // spoilSlowOf(who): how much slower food ages in this person's keeping:
    // preserve_food's spoil_slow (knowledge.json L2 0.5, L3 0.75 -> x1.5,
    // x1.75 shelf life), read from the person's knowledge, the same rule for
    // the bearer (the Codex) and a villager. 1 = food ages a day a day.
    spoilSlowOf(who) {
      try { return Math.max(1, this.knowTarget('food.spoil_slow', 1, who)); }
      catch (e) { console.warn('[food] spoilSlowOf', e); return 1; }
    },
    // slowSpoilage (dawn, before sweepSpoiled): food kept by someone who knows
    // preserving ages 1/m of a day each night instead of a whole one. The
    // store carries the fraction it has saved; each whole day saved moves
    // every good perishable in that store a day further from turning. The
    // pack (and prep counter) by the bearer's own knowledge; Haven's pantry
    // by the one best preserver at home (villager-learning.js
    // havenPreserver), never everyone's added. preservation_instinct's
    // boundary days stay separate and are not multiplied.
    slowSpoilage() {
      const out = { pack: 0, pantry: 0 };
      const day = this.state.scholar.day;
      const bump = (cont) => {
        let n = 0;
        for (const it of cont || []) {
          if (!it || it.bonded || it.spoilDay === undefined || it.spoilDay === null || it.spoilDay >= 9000) continue;
          if (this.isKeepsake && this.isKeepsake(it)) continue;
          // only food still inside its own shelf life: the instinct's extra
          // days at the boundary are not slowed (never counted twice)
          if (it.spoilDay <= day) continue;
          it.spoilDay += 1; n++;
        }
        return n;
      };
      try {
        const s = this.state.scholar;
        const m = this._noSpoilSlow ? 1 : this.spoilSlowOf(null);
        if (m > 1) {
          s.spoilSlowAcc = (s.spoilSlowAcc || 0) + (1 - 1 / m);
          if (s.spoilSlowAcc >= 1 - 1e-9) {
            s.spoilSlowAcc -= 1;
            const conts = [s.inventory];
            try { const ps = this.prepStash(); if (ps && ps !== s.inventory) conts.push(ps); } catch (e) { console.warn('[food] slowSpoilage prep', e); }
            for (const c of conts) out.pack += bump(c);
            if (out.pack) {
              try { this.tele('skill_changed', { skill: 'preserve_food', who: 'p', kind: 'slowed' }); } catch (e) { console.warn('[food] tele slowed', e); }
              try { if (this.personSkillUse) this.personSkillUse(null, 'preserve_food', 1); } catch (e) { console.warn('[food] slow use', e); }
            }
          }
        }
      } catch (e) { console.warn('[food] slowSpoilage pack', e); }
      try {
        const v = this.state.village;
        if (v && v.pantry && v.pantry.length && this.havenPreserver) {
          const hp = this.havenPreserver();
          const m = this._noSpoilSlow ? 1 : (hp.slow || 1);
          if (hp.vid && m > 1) {
            v.pantrySlowAcc = (v.pantrySlowAcc || 0) + (1 - 1 / m);
            if (v.pantrySlowAcc >= 1 - 1e-9) {
              v.pantrySlowAcc -= 1;
              out.pantry = bump(v.pantry);
              if (out.pantry) {
                try { this.tele('skill_changed', { skill: 'preserve_food', who: hp.vid, kind: 'slowed' }); } catch (e) { console.warn('[food] tele slowed', e); }
                try { if (this.personSkillUse) this.personSkillUse(hp.vid, 'preserve_food', 1); } catch (e) { console.warn('[food] slow use', e); }
              }
            }
          }
        }
      } catch (e) { console.warn('[food] slowSpoilage pantry', e); }
      return out;
    },

    // sweepSpoiled: overnight, rotten food leaves your pack (and the prep
    // counter). Announced, never silent — the hunter sees the cost of neglect.
    // Relics and keepsakes don't rot. The VILLAGE PANTRY rots too (forager
    // loop 2026-10-06): it's the village's business, so the village sweeps it
    // — announced in the village's voice, and pantryKcal re-derived so rotten
    // spoilVoiceLine (sim-prosefix-b, #439): the pantry-spoil voicing. The
    // full smoke-rack teaching ("Should've smoked that...") fired
    // byte-identical on every spoil voicing (~989 times per sweep). Now the
    // teaching lands on the FIRST full voicing per run; repeats stay
    // condensed (the thrown-out list, no mutter). When the player already
    // knows smoking, a short mutter rotates deterministically among 3
    // variants. VOICE ONLY: the per-run ledger (v._spoilVoice) is read and
    // bumped here; no mechanic, no timing, no RNG draws.
    // SPEAKER/DAY VARIETY (beat-identity 2026-10-19, finding 2026-10-13):
    // the mutters were anonymous ("Someone") and the pre-prosefix teaching
    // fired byte-identical from a different named speaker every day. The
    // mutter now names a real villager, chosen deterministically by DAY —
    // different speakers on different days never emit the identical string —
    // while the variant keeps rotating on the per-run counter. Deliberately
    // no RNG here: spoilVoiceLine keeps its exact one-_beatCast-draw-per-call
    // discipline (findings #263/#264 det-gate).
    spoilVoiceLine(names) {
      const vv = (this.state || {}).village || {};
      const sv = (vv._spoilVoice = vv._spoilVoice || { taught: 0, mutters: 0 });
      const MUTTERS = [
        '{who} mutters about the smoke rack going cold.',
        '{who} kicks the ash pile. The smoke rack stays empty.',
        '{who} gives the smoke rack a long look, then walks off.',
      ];
      let line;
      if (this.knowsTechnique('preserve')) {
        const day = ((this.state || {}).scholar || {}).day || 1;
        const who = this._spoilMutterSpeaker(day);
        line = `The village threw out spoiled stores: ${names}. ${MUTTERS[sv.mutters % MUTTERS.length].replace('{who}', who)} (pantry)`;
        sv.mutters++;
      } else if (!sv.taught) {
        const cast = (typeof this._beatCast === 'function') ? this._beatCast(1) : [];
        const who = cast[0] ? this.displayName(cast[0]) : 'Someone';
        // FIRST full voicing: the teaching, verbatim from the original line.
        // The _beatCast draw stays on this path only (findings #263/#264:
        // moving it would change RNG draw counts and fail the det-gate).
        line = `The village threw out spoiled stores: ${names}. ${who} mutters: "Should've smoked that. Fresh stuff keeps a day or two on the shelf — the smoke rack is right there." (pantry)`;
        sv.taught = 1;
      } else {
        // repeat voicings: the teaching was delivered; the loss is named,
        // nothing more. The _beatCast draw is preserved on this path too.
        const cast = (typeof this._beatCast === 'function') ? this._beatCast(1) : [];
        line = `The village threw out spoiled stores: ${names}. (pantry)`;
      }
      return line;
    },
    // _spoilMutterSpeaker (beat-identity 2026-10-19): deterministic mutterer
    // for the knows-smoking spoil mutter. Same day -> same speaker; different
    // days -> (usually) different speakers. Mirrors _beatCast's eligibility
    // (living, non-player) but draws NO RNG — voice only, det-gate safe.
    _spoilMutterSpeaker(day) {
      try {
        const v = (this.state || {}).village || {};
        const pool = (v.roster || []).filter(id => {
          const person = this.getPerson(id);
          return id !== this.villagerId && person && person.id === id && !person.dead;
        });
        if (!pool.length) return 'Someone';
        const pick = pool[Math.abs(day || 1) % pool.length];
        return this.displayName(pick) || 'Someone';
      } catch (e) { console.warn('[food] spoil speaker', e); return 'Someone'; }
    },
    // food never counts as security. Before this, expired pantry stacks sat
    // forever and villagers ate them at full value: phantom calories.
    sweepSpoiled() {
      const lost = [];
      const lostPantry = [];
      const keptRot = [], oldRot = [];
      const conts = [this.state.scholar.inventory];
      try { const ps = this.prepStash(); if (ps && ps !== this.state.scholar.inventory) conts.push(ps); } catch (e) {}
      for (const cont of conts) {
        if (!cont) continue;
        for (let i = cont.length - 1; i >= 0; i--) {
          const it = cont[i];
          if (!it || it.bonded) continue;
          if (this.isKeepsake && this.isKeepsake(it)) continue;
          if (cont === this.state.scholar.inventory && this.rotKept(it)) { // for the ground (Compost King)
            // five days unburied and there is nothing left worth the weight
            if (it.rot) { if (this.state.scholar.day - (it.rotDay || 0) >= 5) { oldRot.push(it.name.toLowerCase()); cont.splice(i, 1); } continue; }
            keptRot.push(it.name || 'something');
            const r = this.asRot(it), same = cont.find(x => x && x.rot && x.name === r.name && x.kg === r.kg && x.rotDay === r.rotDay);
            if (same) { same.units += r.units; cont.splice(i, 1); } else cont[i] = r;
            continue;
          }
          if (this.isSpoiled(it)) { lost.push((((it.units || 1) > 1 ? it.units + ' ' : '') + (it.name || 'something'))); cont.splice(i, 1); }
        }
      }
      // the village's pantry: the village throws out its own rot, not you.
      // PANTRY COUNT (sim-pantryspoil-a, #1758): the pantry line names its
      // stacks; the count rides with the name, mirroring the pack sweep
      // (sim-sweepcount-a) — singular stacks keep their bare name. VOICE
      // ONLY: no RNG, no mechanic; spoilVoiceLine's draw discipline stands.
      try {
        const v = this.state.village;
        if (v && v.pantry) {
          const carried = this.rotCarriers().length > 0;
          for (let i = v.pantry.length - 1; i >= 0; i--) {
            const it = v.pantry[i];
            if (!it || it.bonded) continue;
            if (this.isSpoiled(it)) {
              if (carried) v.rotHeap = (v.rotHeap || 0) + Math.max(1, Math.floor(it.units || 1)); lostPantry.push((((it.units || 1) > 1 ? it.units + ' ' : '') + (it.name || 'something'))); v.pantry.splice(i, 1); }
          }
          v.pantryKcal = v.pantry.reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0);
        }
      } catch (e) {}
      if (oldRot.length) this.say(`You shake out the ${[...new Set(oldRot)].join(', ')}. There was no fresh ground for it, and there is nothing left of it now.`);
      if (keptRot.length) this.say(`Overnight, ${keptRot.join('; ')} went bad. You keep ${keptRot.length === 1 ? 'it' : 'them'}. The ground will want ${keptRot.length === 1 ? 'it' : 'them'}.`);
      if (lost.length) {
        this.say(`Overnight, ${lost.join('; ')} went bad — beyond saving. You leave ${lost.length === 1 ? 'it' : 'them'} for the flies.`);
        // LEGIBILITY (food feel 2026-10-06): the loss teaches its own fix.
        // Fresh food keeps days, not weeks — smoking is the fiction's answer,
        // and it's named once, only until the player learns it.
        if (!this.knowsTechnique('preserve')) {
          this.say('Fresh food keeps days, not weeks. Smoke it over a fire to make it last.');
        }
      }
      if (lostPantry.length) {
        // LEGIBILITY: the village names the loss in its own voice AND the fix.
        // (journey landing r2 2026-10-11: the old line hardcoded "Old Mara" —
        // the F2 fixed-cast phantom class; no Mara exists in the generated
        // 12-person roster. Beats name real villagers via _beatCast, same
        // as the F2 arrival/homecoming beats.)
        // SPOIL VOICE (sim-prosefix-b, #439): the full teaching fired
        // byte-identical on every voicing. spoilVoiceLine keeps the teaching
        // on the first full voicing per run and condenses repeats.
        const names = [...new Set(lostPantry)].join(', ');
        this.say(this.spoilVoiceLine(names));
      }
      // CORPSE ROT (Steve 2026-10-06): meat left on a body rots there.
      // Unlooted doesn't mean preserved — the clock runs on corpse
      // inventories too. If you're on the same node you notice the loss;
      // otherwise you discover it when you come back. Consequence, not lecture.
      const lostCorpse = [];
      try {
        const corpses = (this.state.corpses || []).filter(c => !c.buried);
        for (const c of corpses) {
          if (!c.items) continue;
          for (let i = c.items.length - 1; i >= 0; i--) {
            const it = c.items[i];
            if (!it || it.bonded) continue;
            // CORPSE CLOCK: raw spoilDay, no storage-skill bonus — a carcass
            // in the woods isn't "stored right". The earth doesn't grade on
            // technique. (Pack/pantry use the bonus-aware boundary.)
            if (this.isSpoiled(it, 0)) {
              const here = c.node && c.node.x === this.map.px && c.node.y === this.map.py;
              lostCorpse.push({ name: it.name || 'something', here: !!here, kind: c.kind });
              c.items.splice(i, 1);
            }
          }
        }
        const seen = lostCorpse.filter(l => l.here);
        if (seen.length) {
          const names = [...new Set(seen.map(l => l.name))].join(', ');
          this.say(`On the ${seen[0].kind === 'monster' ? 'carcass' : 'body'} nearby, ${names} went bad — maggots, smell, the whole sad story. Leaving it had a cost.`);
        }
      } catch (e) {}
      return lost.length + lostPantry.length + lostCorpse.length;
    },

    // putAwayFinished: batch — finished food goes to the pantry.
    putAwayFinished() {
      if (this.havenStoresAccess && this.havenStoresAccess() === 'none') {
        this.say('The pantry is in the hall. Your hands are not.');
        return null;
      }
      const stash = this.prepStash();
      let n = 0, kcal = 0, blocked = 0;
      for (let i = stash.length - 1; i >= 0; i--) {
        const it = stash[i];
        // SPOILAGE (adversarial forager 2026-10-08): rot isn't pantry stock.
        // The dawn sweep normally clears it, but a mid-day counter can hold
        // today's casualties — they leave for the flies, never the shelves.
        if (this.isSpoiled && this.isSpoiled(it)) {
          this.say(`The ${it.name} went bad on the counter — beyond saving. You leave it for the flies.`);
          stash.splice(i, 1);
          continue;
        }
        if (!this.isFinishedFood(it) || !Number.isSafeInteger(it.units ?? 1) || (it.units ?? 1) <= 0 || !Number.isFinite(it.kcalEach)) continue;
        if (it.bonded) {
          this.say(`That's yours. Not the village's. You can't give away your ${it.name}.`);
          blocked++;
          continue;
        }
        // PANTRY CAP (break-it food 2026-10-08): pantryAdd enforces the cap
        // and reports; a full pantry leaves the batch on the counter —
        // honestly, not silently vanished, not overfilled.
        if (!this.pantryAdd(it)) {
          this.say(`The pantry is full (${Math.round(this.pantryCapKcal()).toLocaleString()} kcal cap) — ${it.name} stays on the counter. Bigger bins would take more.`);
          blocked++;
          continue;
        }
        const transferred = it.kcalEach * (it.units ?? 1);
        kcal += transferred;
        stash.splice(i, 1);
        this._creditPantryGift(it, transferred);
        n++;
      }
      if (n) this.say(`Put away: ${n} finished batch${n > 1 ? 'es' : ''} (${this.fmtKcal ? this.fmtKcal(kcal) : kcal + ' kcal'}) → pantry. The counter breathes.`);
      else if (!blocked) this.say('Nothing finished to put away — the counter is all work-in-progress.');
      return null;
    },

    // eatStashOne: eat a single unit from the stash — the "raw now" depth
    // option. Honest risk, honest feedback, one bite.
    eatStashOne(idx) {
      const stash = this.prepStash();
      const it = stash[idx];
      const day = this.state.scholar.day;
      // SPOILAGE: the counter's rot isn't food. The dawn sweep clears it; mid-day it's refused.
      if (!it || (it.kcalEach || 0) <= 0 || it.edible === false
          || this.isSpoiled(it)) { this.say('Nothing edible there.'); return null; }
      const s = this.state.scholar;
      const eaterId = this.villagerId, intakeEater = this.captureIntakeEater(eaterId);
      // SHELLGUT (Steve 2026-10-08): armor gut — nothing ingested touches you.
      const shellgut3 = this.hasStatus && this.hasStatus('scholar', 'shellgut');
      const gutP3 = it.diseaseRisk ? this.gutRisk(it.diseaseRisk.p) : 0;
      if (it.diseaseRisk && !shellgut3 && !this.exposeBody('scholar', 'gut', gutP3)) this.gutHeld(it, gutP3);
      else if (it.diseaseRisk && !shellgut3) {
        const hpBefore = s.health == null ? 100 : s.health;
        this.addHealth(-it.diseaseRisk.dmg);
        this.noteRawHarm(it);
        const damage = Math.max(0, hpBefore - s.health);
        // THE SAME FOOD, THE SAME RESULT (w11 2026-12-26, the lead's call;
        // agent decision): the counter bite took the raw harm but never the
        // fever that the same bite from the pack gives (eatOne). It now goes
        // through the same contractDisease path; the fever's own line says
        // "Fever by nightfall".
        this.contractDisease('disease', { source: 'the ' + it.name });
        this.say(`The ${it.name} was ${it.diseaseRisk.note || 'risky'}. (-${damage} health)`);
      }
      // TRICHINOSIS / POISON (break-it food r4): the old counter bite rolled
      // diseaseRisk ONLY — eating raw bear meat off the prep counter skipped
      // the worm roll AND the poison roll that eatOne performs. Same risks,
      // same rolls; the counter is fast, not safe.
      if (it.parasiteRisk && !shellgut3 && (it.foodState !== 'cooked' || it.undercooked) && this.exposeBody('scholar', 'gut', it.parasiteRisk.p || 0.25)) {
        this.contractDisease(it.parasiteRisk.id || 'trichinosis', { source: 'the ' + it.name });
      }
      if (it.poisonRisk && !shellgut3 && this.exposeBody('scholar', 'toxin', it.poisonRisk.p)) {
        this.addHealth(-10);
        this.applyStatus('scholar', 'poison', { name: it.poisonRisk.note || 'toxin', source: 'the ' + it.name });
        this.say(`The ${it.name} was poisoned — ${it.poisonRisk.note}. Your veins burn. (-10 health, poisoned)`);
      }
      const kcal = it.kcalEach;
      if (this.blendKcalQuality) this.blendKcalQuality(kcal, this.mealQuality ? this.mealQuality(it) : 1);
      const nourishment = Math.max(0, Math.min(kcal, this.kcalCap() - (s.kcal || 0)));
      s.kcal = this.bellyAfter((s.kcal || 0) + kcal);
      this.recordHarvestIntake(intakeEater, [{item:it,kcal,
        nourishment:this.villagerId===eaterId && s.health>0 ? nourishment : 0}], 'counter');
      // L3 BENEFIT (break-it food r5): the level-up copy promises "+5 health
      // when eaten" — the counter bite is eating. Same grant as eat()/eatOne().
      // MEDICINE (break-it food r5): chewing medicinal plants heals — the
      // knowledgeable get real healing, the ignorant a whisper. Same promise
      // as the bulk path. MEAT: the animal track's deep/master +5, as eatOne.
      try {
        if (it.plantId && !String(it.plantId).startsWith('meat_')) {
          const eBite = (this.state.codex.plants || {})[it.plantId];
          if (eBite && eBite.level >= 3) this.addHealth(5);
          const _mp = (this.data.plants || []).find(pp => pp.id === it.plantId);
          if (_mp && _mp.medicinal) {
            const _mname = this.plantKnown(it.plantId) ? this.plantCalledName(it.plantId) : (_mp.description || 'bitter leaves');
            this.addHealth(2);
            this.say(this.herbKnown && this.herbKnown()
              ? `You chew the ${_mname} deliberately — the way you were taught. Bitter, working. (+2 health)`
              : 'You chew the bitter leaves. Folk say it helps — you wouldn\'t know. (+2 health, maybe)');
          }
        } else if (it.plantId) {
          const meatAid = String(it.plantId).replace(/^meat_/, '');
          const mprep = (this.state.codex.animalPrep || {})[meatAid];
          if (mprep && (mprep.masterKnown || mprep.deepKnown)) this.addHealth(5);
        }
      } catch (e) {}
      it.units -= 1;
      // HONESTY (break-it food r4): the old copy always said "You eat it raw"
      // even for cooked/smoked/pemmican bites off the counter.
      const rawBite = it.foodState === 'cleaned' || it.foodState === 'raw' || it.foodState === 'unknown';
      this.say(rawBite
        ? `You eat it raw, fast. ${kcal} kcal.${it.diseaseRisk ? ' Risky — you knew the odds.' : ''} (2 ticks)`
        : `You eat the ${it.name}. (+${kcal} kcal) (2 ticks)`);
      if (it.units <= 0) stash.splice(idx, 1);
      this.tickAction(2);
      return null;
    },

    // stacksMatch(a, b): FUNGIBILITY GATE for stack merging (Steve 2026-10-08,
    // break-it food run). Name-only merging laundered kcalEach upward — taking
    // low-quality pantry units into a high-quality pack stack created calories
    // from nothing (measured +200 kcal on a 5-unit take); donating did the
    // reverse (destroyed value); spoilDay mismatches contaminated clocks
    // (spoilage bypass); diseaseRisk silently dropped (risk laundering). Two
    // stacks merge ONLY when every value-bearing field matches — otherwise
    // they ride as separate stacks. (Precedent: the 2026-10-06 villager-surplus
    // fix already gate-kept spoilDay; this generalizes the rule.)
    stacksMatch(a, b) {
      if (!a || !b) return false;
      if ((a.name || '') !== (b.name || '')) return false;
      // DOSED MEDICINE (miser break-it 2026-10-10): a dose pool is per-bottle,
      // not per-stack — merging a 1-dose bottle into a 3-dose stack silently
      // destroyed a dose (4 real doses became a 3-dose pool for 2 bottles),
      // and a merged stack donated to the pharmacy lost whole bottles. Every
      // bottle rides alone.
      if (a.medType || b.medType) return false;
      const num = (v) => (v === undefined || v === null) ? null : Number(v);
      if (num(a.kcalEach) !== num(b.kcalEach)) return false;
      if (num(a.spoilDay) !== num(b.spoilDay)) return false;
      if (num(a.kg) !== num(b.kg)) return false;
      if (num(a.hiddenKcal) !== num(b.hiddenKcal)) return false;
      if (JSON.stringify(a.unrevealedMeat || null) !== JSON.stringify(b.unrevealedMeat || null)) return false;
      if (num(a.rawKcal) !== num(b.rawKcal)) return false;
      // safe/edible are only ever false when explicitly false.
      if ((a.safe === false) !== (b.safe === false)) return false;
      if ((a.edible === false) !== (b.edible === false)) return false;
      if ((a.foodKind || '') !== (b.foodKind || '')) return false;
      if ((a.foodState || '') !== (b.foodState || '')) return false;
      if (!!a.needsCooking !== !!b.needsCooking) return false;
      if (!!a.wellMade !== !!b.wellMade) return false;
      if ((a.plantId || '') !== (b.plantId || '')) return false;
      if ((a.unit || '') !== (b.unit || '')) return false;
      const dr = (r) => r ? `${r.p}|${r.dmg}|${r.note || ''}` : '';
      if (dr(a.diseaseRisk) !== dr(b.diseaseRisk)) return false;
      const pr = (r) => r ? `${r.p}|${r.dmg}|${r.note || ''}` : '';
      if (pr(a.poisonRisk) !== pr(b.poisonRisk)) return false;
      // TRICHINOSIS (break-it food 2026-10-10): wormy and clean never merge —
      // the merge target's fields win, so a missing comparison launders the
      // worms out of a stack (donate/take-back round trip, cache dig-up).
      const pz = (r) => r ? `${r.id || ''}|${r.p}` : '';
      if (pz(a.parasiteRisk) !== pz(b.parasiteRisk)) return false;
      return true;
    },

    // pantryAdd: one finished item into the real pantry (shared shape).
    // Enforces the pantry cap — the single choke point (break-it food
    // 2026-10-08: putAwayFinished bypassed the donateToPantry cap check and
    // overfilled the pantry). Returns false when the item doesn't fit.
    pantryAdd(item) {
      const vv = this.state.village;
      vv.pantry = vv.pantry || [];
      const kcal = (item.kcalEach || 0) * (item.units || 1);
      const cap = this.pantryCapKcal();
      if (this.pantryKcal() + kcal > cap) return false;
      // GRANARY UNWIND (forager break-it 2026-10-11): granaryDays records the
      // shelving bonus baked into spoilDay below, so takes subtract it back —
      // otherwise the deposit/take shuttle grows the clock every cycle.
      const _gb = (this.granarySpoilBonus && isFinite(item.spoilDay)) ? this.granarySpoilBonus(item.foodState) : 0;
      const _entry = {
        name: item.name || 'Finished food', plantId: item.plantId,
        kcalEach: item.kcalEach, units: item.units,
        // GRANARY (haven growth 2026-10-10): cool dark bins slow spoilage
        // (+3d fresh, +14d preserved). Immortal-clock items (spoilDay 9999)
        // are left alone. SPOILDAY HONESTY (break-it food r5): `??` not `||` —
        // a spoilDay of 0 is a real (rotten) clock, not a missing one.
        spoilDay: (item.spoilDay ?? 9999) + _gb,
        unit: item.unit,
        safe: item.safe !== false, kg: item.kg || 0.2, prep: item.prep,
        foodKind: item.foodKind, foodState: item.foodState, edible: item.edible,
        diseaseRisk: item.diseaseRisk, needsCooking: item.needsCooking,
        wellMade: item.wellMade, harvestShares: item.harvestShares, gardenShares: item.gardenShares,
        // FULL PROCESSING STATE (break-it food 2026-10-09): the old subset-push
        // silently stripped poisonRisk — toxin laundering: poisoned meat came
        // back from the pantry clean, and trackMealExposure saw nothing, so
        // villagers ate it risk-free. It also dropped hiddenKcal (broke the
        // cautious-test reveal math), rawKcal, and burnt. Same field contract
        // as takeFromPantry's takenStack.
        poisonRisk: item.poisonRisk, hiddenKcal: item.hiddenKcal, unrevealedMeat: item.unrevealedMeat,
        rawKcal: item.rawKcal, cookedKcal: item.cookedKcal, burnt: item.burnt,
        // TRICHINOSIS (break-it food 2026-10-10): parasiteRisk rides the same
        // contract — the pantry never washes worms (only a real cooking does).
        parasiteRisk: item.parasiteRisk,
      };
      if (_gb > 0) _entry.granaryDays = _gb;
      vv.pantry.push(_entry);
      vv.pantryKcal = vv.pantry.reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0);
      return true;
    },

    // howFarOptions(it): the depth decision — stated BEFORE committing.
    // Returns [{id, label, detail}] for the UI.
    howFarOptions(it) {
      const opts = [];
      const day = this.state.scholar.day;
      if (it.foodKind === 'meat' && it.foodState === 'cleaned') {
        // COOK PRESERVES (hunter loop 2026-10-08): the cleaned item's honest
        // total is kcalEach×units (the 40%-ish butcher yield). hiddenKcal is
        // the RAW gross — using it here promised 2.5× phantom calories and
        // erased the clean-technique gate (blind 30% vs skilled 40% cooked to
        // the same number). Cooking makes meat safe and keeps longer; it
        // doesn't resurrect the 60% the butchering discarded.
        const total = Math.round((it.kcalEach || 0) * (it.units || 1));
        const units = it.units || 1;
        // BLIND CEILING (break-it food 2026-10-10): cookOutcome(knows=false)
        // can never roll perfect — the best a blind cook does is decent
        // (0.8x). The old 0.85 promised more than the engine can deliver.
        const cookKcal = Math.round((this.knowsTechnique('cook') ? total : Math.round(total * 0.80)) / units);
        const smokeKcal = Math.round(cookKcal * (this.knowsTechnique('preserve') ? 0.95 : 0.80));
        // LABEL HONESTY (forager break-it 2026-10-10): the cook detail used
        // to hardcode "32 ticks" — but cookFood charges the class time
        // (monster meat: 40). The decision label must name the real cost.
        const cookTicks = (this.cookClassFor(it) || {}).time || 32;
        // HONESTY (break-it food r4): the spoil countdown is bonus-aware —
        // stashClock and isSpoiled both add spoilBonusDays()
        // (preservation_instinct). The raw spoilDay understated shelf life.
        const spoilLeft = (it.spoilDay ?? day) + this.spoilBonusDays() - day;
        opts.push({
          id: 'raw',
          label: 'Eat raw now',
          detail: `fast, no time · risky (35% sick) · ${it.kcalEach}/portion · spoils in ${spoilLeft}d`,
        });
        opts.push({
          id: 'cook',
          label: this.knowsTechnique('cook') ? 'Cook it' : 'Cook it (you\'re learning)',
          detail: `${this.nearFire() ? '' : 'NEEDS FIRE · '}${this.pluralize(cookTicks, 'tick')}${this.nearFire() ? '' : ''} · safe · ~${cookKcal}/portion · keeps ~5d`,
          blocked: !this.nearFire() ? this.fireBlockWhy() : null,
        });
        opts.push({
          id: 'smoke',
          label: this.knowsTechnique('preserve') ? 'Smoke it' : 'Smoke it (you\'re learning)',
          detail: `${this.nearFire() ? '' : 'NEEDS FIRE · '}16 ticks · safe · ~${smokeKcal}/portion · keeps ~${this.knowsTechnique('preserve') ? 30 : 15}d`,
          blocked: !this.nearFire() ? this.fireBlockWhy() : null,
        });
      } else if (it.foodKind === 'meat' && it.foodState === 'cooked') {
        const fire = this.nearFire();
        if (it.undercooked) opts.push({
          id: 'cook', label: 'Finish cooking',
          detail: `${(this.cookClassFor(it) || {}).time || 32} ticks · finish the undercooked batch; outcome depends on skill`,
          blocked: !fire ? 'needs fire' : null,
        });
        const knows = this.knowsTechnique('preserve');
        opts.push({
          id: 'smoke', label: knows ? 'Smoke it' : "Smoke it (you're learning)",
          detail: `16 ticks · ~${Math.round((it.kcalEach || 0) * (knows ? 0.95 : 0.80))}/portion · keeps ~${knows ? 30 : 15}d${it.undercooked || it.parasiteRisk ? ' · smoking does not finish cooking or kill parasites' : ''}`,
          blocked: !fire ? 'needs fire' : null,
        });
      } else if (it.needsCooking) {
        opts.push({
          id: 'raw',
          label: 'Eat raw now',
          detail: `fast · ${this.gutRisk(1) <= 0.5 ? 'your stomach can take it' : 'risky'} (${Math.round(this.gutRisk(it.diseaseRisk ? it.diseaseRisk.p : 0.25) * 100)}% sick) · ${it.kcalEach} kcal each`,
        });
        opts.push({
          id: 'cook',
          label: 'Cook it',
          detail: `${this.nearFire() ? '' : 'NEEDS FIRE · '}safe · full calories · keeps longer`,
          blocked: !this.nearFire() ? this.fireBlockWhy() : null,
        });
      }
      return meatOptions(this, it, opts);
    },

    // whoOptions(it, task): the delegation decision — stated upfront.
    // Returns [{id, label, detail}] — you vs the best specialist here.
    whoOptions(it, task) {
      const opts = [];
      const specs = this.specialistsHere(task);
      const spec = specs[0] || null;
      const TASK_VERB = { butcher: 'Clean it', cook: 'Cook it', preserver: 'Smoke it', shell: 'Shell them' };
      const verb = TASK_VERB[task] || 'Do it';
      if (task === 'butcher') {
        const gross = it.hiddenKcal || 0;
        // YIELD HONESTY (hunter break-it 2026-10-10): the label must promise
        // the same fraction the knife delivers (butcherYieldFrac) — the old
        // flat 40/30% lied once skill entered the picture. FAT-AWARE: fat
        // animals cap meat at 0.75 (fat carved out of the gross) — the label
        // and the knife agree, like the engine.
        const _wAid = (it.plantId || '').replace(/^meat_/, '');
        const youKcal = Math.round(gross * this.butcherYieldFrac(it.how, _wAid));
        const specKcal = spec ? Math.round(gross * this.butcherYieldFrac(it.how, _wAid, spec.id, spec.skill)) : 0;
        opts.push({
          id: 'you',
          label: `${verb} yourself`,
          detail: `8 ticks · ~${youKcal} kcal · ${this.knowsTechnique('clean') ? 'practiced' : 'clumsy, but you LEARN'}`,
          blocked: !this.hasCuttingTool() ? 'needs a knife' : (!this.knowsTechnique('clean') ? null : null),
        });
        if (spec) {
          opts.push({
            id: 'spec:' + spec.id,
            label: `Ask ${spec.name}`,
            detail: `8 ticks of your time · ~${specKcal} kcal · better hands${this.specOccLabel(spec)}`,
          });
        } else {
          opts.push({ id: 'nospec', label: 'Ask a specialist', detail: 'no butcher here — (find one, or do it yourself)', blocked: 'no butcher here' });
        }
      } else if (task === 'cook' || task === 'preserver') {
        const tech = task === 'preserver' ? 'preserve' : 'cook';
        // LABEL HONESTY (break-it food 2026-10-10, K3 class): the old line
        // hardcoded '32' for cook — but the engine charges the class time
        // (monster meat 40, tubers 40, grain/legume 48, fruit/greens 12).
        // Mirror cookFood's dispatch exactly; smoking is a flat 16.
        let youTicks = 16;
        if (task === 'cook') {
          const wcls = this.cookClassFor(it) || {};
          if (it.foodKind === 'meat' && (it.foodState === 'cleaned' || it.undercooked)) youTicks = wcls.time || 32;
          else if (it.needsCooking && it.diseaseRisk) youTicks = wcls.time || 16;
          else youTicks = 32; // legacy rawKcal path: the engine charges a flat 32
        }
        opts.push({
          id: 'you',
          label: `${verb} yourself`,
          detail: `${this.pluralize(youTicks, 'tick')} · ${this.knowsTechnique(tech) ? 'you know how' : 'you\'re learning — worse yield'}`,
          // HONESTY (break-it food r4): the old preserver line said 8 ticks —
          // smoking costs 16 (Steve 2026-10-09: "1/8 of a day seems about
          // correct"). These cook/preserver/shell branches are unwired from
          // the UI today (only 'butcher' renders) — the copy must be true if
          // they ever get wired.
          blocked: !this.nearFire() ? this.fireBlockWhy() : null,
        });
        if (spec) {
          opts.push({
            id: 'spec:' + spec.id,
            label: `Ask ${spec.name}`,
            detail: `8 ticks of your time · ${task === 'cook' ? 'guaranteed perfect, safer' : 'keeps longer'}${this.specOccLabel(spec)}`,
            blocked: (this.havenHearthCold && this.playerAtHaven && this.playerAtHaven() && this.havenHearthCold()) ? 'the hearth is cold' : null,
          });
        } else {
          opts.push({ id: 'nospec', label: 'Ask a specialist', detail: `no ${task === 'cook' ? 'cook' : 'preserver'} here`, blocked: 'none here' });
        }
      } else if (task === 'shell') {
        opts.push({ id: 'you', label: 'Shell them', detail: '4 ticks · net 75% of gross · everyone knows how' });
      }
      return meatOptions(this, it, opts);
    },

    // migrateReserve: one-time fold of the old separate reserve pool into the
    // single kcal bar. (2026-10-04: the reserve became the bank.)
    migrateReserve() {
      const s = this.state.scholar;
      if (!s) return;
      if ((s.reserveKcal || 0) > 0) {
        const cap = this.kcalCap();
        const add = Math.min(s.reserveKcal, Math.max(0, cap - (s.kcal || 0)));
        if (add > 0) { this.blendKcalQuality(add, s.reserveQ || 1); s.kcal = (s.kcal || 0) + add; }
      }
      delete s.reserveKcal; delete s.reserveQ;
    },
  };

  Object.assign(G, methods);

  // ---------- wrappers ----------

  // cookAll: fire is REQUIRED (was missing), meat pipeline, honest time cost.
  // Speaks once, clearly — the original's "Nothing raw to cook" is swallowed
  // when the fire actually cooked something.
  const origCookAll = G.cookAll;
  G.cookAll = function (container) {
    // BATCH SCOPE (design call 6, 2026-10-16): the container threads through
    // the whole wrapper — fuel check, spoilage sweep, meat/plant pipeline,
    // blind-cook scaling. Defaults to the pack, exactly as before.
    const inv = container || this.state.scholar.inventory || [];
    // TENT FIRE COUNTS (break-it camps-8 2026-10-09): the interior tent fire
    // is a real fire — cookInTent cooks on it. nearFire() only sees grid
    // cells; without this the tent-room Cook button (shown when the fire pan
    // is lit) charged 24 ticks then said "Need a fire to cook." two feet
    // from a flame. Same pattern as boilWater (game.js).
    const fireHere = this.nearFire() || (typeof this.tentFireLit === 'function' && this.tentFireLit());
    if (!fireHere) { this.say('Need a fire to cook.'); return null; }
    // BATCH FUEL (forager break-it 2026-10-09): batch cooking is one fire
    // session — it burns 16 ticks of fuel. Per-item cooking honors fuel via
    // consumeCookFire (and downgrades when the fire dies); the batch never
    // did, so a 1-tick fire cooked the whole harvest for free. A fire that
    // dies mid-batch downgrades every batch outcome one step, same fiction.
    // No fuel burns when there's nothing to cook.
    const knowsCook = this.knowsTechnique('cook');
    const anyCookable = inv.some(i => i && (i.rawKcal ||
      (i.foodKind === 'meat' && (i.foodState === 'cleaned' || i.undercooked)) ||
      (i.foodKind === 'plant' && i.needsCooking && i.diseaseRisk)));
    const fuelDied = anyCookable && this.consumeCookFire(16) === 'died';
    this._cookAllFuelDied = fuelDied || null; // read by game.js cookAll; cleared below
    const captured = [];
    const origSay = this.say;
    this.say = (m) => captured.push(String(m));
    // snapshot legacy raw items so messy cooking can scale what orig cooked
    const rawBefore = new Set(inv.filter(i => i.rawKcal));
    let r;
    try { r = origCookAll.call(this, container); } finally { this.say = origSay; this._cookAllFuelDied = null; }
    if (fuelDied) captured.push('The fire dies halfway through the batch — everything comes out scorched and uneven, a step worse than it should be.');
    const origCooked = captured.some(m => m.startsWith('Cooked '));
    // FOOD REALITY: cooking is a technique. Blind attempts work but uneven
    // (85%) — and teach. Specialists (askSpecialist) do it better.
    if (!knowsCook) {
      for (const item of inv) {
        if (rawBefore.has(item) && !item.rawKcal) {
          item.kcalEach = Math.round((item.kcalEach || 0) * 0.85);
        }
      }
    }
    // meat pipeline: cleaned -> cooked (safe; keeps ~5d).
    // COOK PRESERVES (hunter loop 2026-10-08): the cleaned total is
    // kcalEach×units (the honest 40%-ish butcher yield) — hiddenKcal is the
    // RAW gross, and using it here cooked every batch at 2.5× phantom
    // calories while erasing the clean-technique gate. Cooking makes meat
    // safe and keeps longer; it doesn't resurrect the butchered-away 60%.
    // UNKNOWN FLESH: the batch button must not bypass the cautious-test
    // gate — monster flesh you haven't cleared stays out of the batch, with
    // the reason said out loud. (The per-item cook path keeps it unknown
    // but never reveals it; the batch path shouldn't touch it at all.)
    let n = 0, nUnknown = 0;
    // One honest outcome per batch portion (the fire doesn't roll per
    // portion); a fire that died mid-batch downgrades it a step.
    let meatOutcome = this.cookOutcome(knowsCook);
    if (fuelDied) meatOutcome = this.downgradeOutcome(meatOutcome);
    let plantOutcome = this.cookOutcome(knowsCook);
    if (fuelDied) plantOutcome = this.downgradeOutcome(plantOutcome);
    // SPOILAGE (smoke-siblings 2026-10-14): the batch path cooked spoiled
    // cleaned meat back into 'safe' cooked food (spoilDay = day+5) — the
    // same laundering class as the duty drive's. Rot can't be cooked back
    // into food. Same voice as the per-item guard above; bonus-aware
    // boundary like every other player-side guard (cookFood, preserveFood,
    // askSpecialist). Discard honestly — "leave it for the flies".
    {
      for (let ri = inv.length - 1; ri >= 0; ri--) {
        const rit = inv[ri];
        if (rit && rit.foodKind === 'meat' && (rit.foodState === 'cleaned' || rit.undercooked)
            && this.isSpoiled && this.isSpoiled(rit)) {
          captured.push(`The ${rit.name} went bad — cooking won't save it. You leave it for the flies.`);
          inv.splice(ri, 1);
        }
      }
    }
    for (const item of inv) {
      if (item.foodKind === 'meat' && (item.foodState === 'cleaned' || item.undercooked)) {
        const mId = (item.plantId || '').replace(/^meat_/, '');
        const isMon = this.monsterMeatGated(mId);
        if (isMon && !this.monsterFoodSafe(mId)) { nUnknown++; continue; }
        // DIGESTIBILITY: batch uses the shared math \u2014 one honest outcome
        // for the batch (the fire doesn't roll per portion).
        const rB = this.cookTransform(item, { knows: knowsCook, outcome: meatOutcome });
        if (rB) {
          item.kcalEach = rB.kcalEach;
          if (rB.outcome.key === 'burnt') item.burnt = true;
          if (!rB.outcome.riskStays) item.diseaseRisk = null;
          // TRICHINOSIS HONESTY (break-it disease r10): same as cookFood —
          // undercooked keeps the worms (flagged), cooked-through deletes them.
          if (rB.outcome.riskStays) { item.undercooked = true; }
          else { item.undercooked = false; delete item.parasiteRisk; }
        }
        item.hiddenKcal = null;
        item.foodState = 'cooked'; item.safe = true;
        item.spoilDay = this.state.scholar.day + 5;
        item.name = item.name.replace(' (cleaned)', '').replace(' (cooked)', '') + ' (cooked)';
        item.prep = 'Cooked ' + (rB ? this.cookOutcomePhrase(rB.outcome, rB.cls) : 'through') + '. Better smoked for the long haul.';
        n++;
      } else if (item.needsCooking && item.diseaseRisk && item.foodKind === 'plant') {
        const rP2 = this.cookTransform(item, { knows: knowsCook, outcome: plantOutcome });
        if (rP2) {
          item.kcalEach = rP2.kcalEach;
          if (rP2.outcome.key === 'burnt') item.burnt = true;
        }
        if (!rP2 || !rP2.outcome.riskStays) { item.diseaseRisk = null; item.safe = true; item.needsCooking = false; }
        item.prep = 'Cooked. Safe.';
        n++;
      }
    }

    // (orig already cooked them; find what changed this call.)
    if (nUnknown > 0) {
      captured.push(`Left ${nUnknown} unknown flesh out of the batch — you don't know it's food yet. Test it cautiously (per-item Cook) before trusting it.`);
    }
    for (const m of captured) {
      if (n > 0 && m === 'Nothing raw to cook.') continue;
      this.say(m);
    }
    const anyCooked = n > 0 || origCooked;
    if (anyCooked) {
      this.tickAction(16); // tending the fire — honest time
      if (!knowsCook) {
        this.say(`A bit burnt in spots, underdone in others — but edible. You'll do better next time.`);
        this.learnTechnique('cook', 'trial');
      }
      if (n > 0) this.say(origCooked ? `Plus ${n} from the hunt, cooked through. (16 ticks)` : `Cooked ${n} over the fire. (16 ticks)`);
      if (this.state.scholar.week1) this.state.scholar.week1.cook++;
      // the legacy path credits its own batch; meat/plant batches never did (diagnosis 2026-10-15). Capped 1/day.
      if (n > 0) { try { if (this.noteDeed) this.noteDeed('cooking'); } catch (eT) { console.warn('[tracks] cook deed', eT); } }
    }
    this._cookAllFuelDied = null;
    return r;
  };

  // cookFood (per-item): also handles cleaned meat.
  // COOKING MODEL (Steve 2026-10-08): cooking is digestibility, not a
  // multiplier. Every food has GROSS kcal (chemical energy); net = gross x
  // digestibility(state). Raw digests worse and carries disease risk; cooked
  // digests better. Cooked can never exceed gross \u2014 energy is never created.
  // Outcomes are skill-gated: perfect / decent / undercooked (risk stays) /
  // burnt. Cooking costs fire fuel; a fire that dies mid-cook downgrades the
  // outcome. Curated cookedKcal (beans, rice) is respected as the designed
  // value, capped by gross all the same.
  G.cookClassFor = function (item) {
    const C = (this.data && this.data.cooking) || {};
    const classes = C.classes || {};
    if (!item) return null;
    if (item.foodKind === 'meat') {
      const mid = (item.plantId || '').replace(/^meat_/, '');
      const isMon = this.monsterMeatGated(mid);
      return { key: isMon ? 'monster' : 'meat', ...(classes[isMon ? 'monster' : 'meat'] || {}) };
    }
    if (item.plantId && C.plantClasses && C.plantClasses[item.plantId]) {
      const key = C.plantClasses[item.plantId];
      return { key, ...(classes[key] || {}) };
    }
    if (item.rawKcal) return { key: 'grain_legume', ...(classes.grain_legume || {}) };
    if (item.foodKind === 'plant') {
      const p = (this.data.plants || []).find(x => x.id === item.plantId) || {};
      const formMap = { shoots: 'greens', berries: 'fruit', roots: 'tuber', nuts: 'nut' };
      const key = formMap[p.form] || 'greens';
      return { key, ...(classes[key] || {}) };
    }
    return null;
  };
  G.cookOutcome = function (knows) {
    const r = Math.random();
    if (knows) {
      if (r < 0.70) return { key: 'perfect', mult: 1.0 };
      if (r < 0.95) return { key: 'decent', mult: 0.8 };
      return { key: 'burnt', mult: 0.4 };
    }
    if (r < 0.30) return { key: 'decent', mult: 0.8 };
    if (r < 0.70) return { key: 'undercooked', mult: 0.7, riskStays: true };
    return { key: 'burnt', mult: 0.4 };
  };
  G.cookOutcomePhrase = function (outcome, cls) {
    const b = (cls && cls.blurb) || '';
    switch (outcome.key) {
      case 'perfect': return 'perfect \u2014 ' + b;
      case 'decent': return 'a bit uneven, but good';
      case 'undercooked': return 'underdone in the middle \u2014 still risky';
      case 'burnt': return 'burnt at the edges \u2014 edible, technically';
      default: return 'cooked';
    }
  };
  G.consumeCookFire = function (ticks) {
    try {
      const s = this.state.scholar || {};
      const now = this._absTick();
      const px = s.insideTent ? s.insideTent.tx : (this.map || {}).px;
      const py = s.insideTent ? s.insideTent.ty : (this.map || {}).py;
      // (survivalist loop 2026-10-09): the old find required f.burn0, which
      // only tent fires set — every outdoor player fire slipped through and
      // cooking outdoors burned no fuel. All tracked player fires burn.
      // (Map fires/hearths are never tracked, so they stay free — established.)
      const cands = (this.state.fires || []).filter(f => f.tx === px && f.ty === py && f.till > now);
      if (!cands.length) return 'ok';
      // NEAREST FIRE BURNS (survivalist loop 2026-10-10): the old find() took
      // the OLDEST fire on the tile — cooking at fire B burned fire A's fuel,
      // so "the fire died under the pot" could kill a fire across the tile
      // while the pot's own fire kept burning, and "feed the fire and try
      // again" pointed at the wrong flame. Burn the fire you're actually at:
      // the tent fire when inside, else the nearest outdoor fire to your cell
      // (same nearest-fire pattern as gatherCharcoal's per-fire key).
      let f = cands[0];
      if (s.insideTent) {
        f = cands.find(c => c.inside) || f;
      } else {
        const cmx = s.mx ?? 4, cmy = s.my ?? 4;
        let bd = Infinity;
        for (const c of cands) {
          if (c.inside) continue; // the tent's fire isn't the one under your pot out here
          const d = Math.abs((c.cx ?? 4) - cmx) + Math.abs((c.cy ?? 4) - cmy);
          if (d < bd) { bd = d; f = c; }
        }
      }
      f.till -= ticks;
      return f.till <= now ? 'died' : 'ok';
    } catch (e) { return 'ok'; }
  };
  G.cookTransform = function (item, opts) {
    opts = opts || {};
    const cls = this.cookClassFor(item);
    if (!cls || !cls.raw || !cls.cooked) return null;
    const outcome = opts.outcome || this.cookOutcome(!!opts.knows);
    const units = item.units || 1;
    const rawPer = item.rawKcal || item.kcalEach || 0;
    const rawTotal = Math.round(rawPer * units);
    if (rawTotal <= 0) return null;
    // MEAT (break-it food 2026-10-10): the cleaned item's kcalEach IS the
    // chemical energy — eatOne/eatStashOne grant it in full, so raw
    // digestibility is 1.0 in practice. Deriving gross = cleaned/cls.raw
    // invented 1.67x phantom chemical energy and cooked at ~1.42x cleaned,
    // contradicting canon (PRESERVATION.md: cooked 100%), the howFarOptions
    // decision label, and the COOK PRESERVES comment. For meat, gross = the
    // cleaned total — perfect is 100%; the ladder's reward is shelf life
    // and safety, never new calories. Plants keep the raw-digestibility
    // model: their kcalEach is the RAW NET, and tubers genuinely unlock at
    // the fire (canon design).
    const gross = item.foodKind === 'meat' ? rawTotal : rawTotal / cls.raw;
    const effMult = outcome.mult * (opts.skillMult || 1) * (opts.relicMult || 1);
    let cookedTotal;
    if (item.cookedKcal) {
      cookedTotal = Math.min(gross, item.cookedKcal * units * effMult);
    } else if (item.foodKind === 'meat') {
      cookedTotal = Math.min(gross, gross * effMult);
    } else {
      cookedTotal = Math.min(gross, gross * cls.cooked * effMult);
    }
    return {
      kcalEach: Math.max(1, Math.round(cookedTotal / units)),
      outcome, cls, rawTotal, cookedTotal: Math.round(cookedTotal),
    };
  };
  G.downgradeOutcome = function (outcome) {
    const order = ['perfect', 'decent', 'undercooked', 'burnt'];
    const i = order.indexOf(outcome.key);
    if (i < 0 || i >= order.length - 1) return outcome;
    const next = order[i + 1];
    return { key: next, mult: next === 'decent' ? 0.8 : next === 'undercooked' ? 0.7 : 0.4, riskStays: next === 'undercooked' };
  };
  const origCookFood = G.cookFood;
  G.cookFood = function (idx, container) {
    const inv = container || this.state.scholar.inventory;
    const item = inv[idx];
    // SPOILAGE (adversarial forager 2026-10-08): rot can't be cooked back
    // into food. cleanCarcass/preserveFood/askSpecialist-butcher all refuse
    // rot honestly; the cook paths were missed and resurrected it (spoilDay
    // rewrite to day+5). Same voice, same loss.
    const day0 = this.state.scholar.day;
    if (item && this.isSpoiled(item)) {
      this.say(`The ${item.name} went bad — cooking won't save it. You leave it for the flies.`);
      inv.splice(idx, 1);
      return null;
    }
    // UNDERCOOKED RE-COOK (break-it disease r10): undercooked meat can go
    // back on the fire to finish the job — otherwise it's a dead-end item.
    if (item && item.foodKind === 'meat' && (item.foodState === 'cleaned' || item.undercooked)) {
      if (!this.nearFire()) { this.say(this.fireBlockWhy() === 'needs fire' ? 'Need a fire to cook.' : 'The hearth is cold: nothing cooks at Haven until there is wood.'); return null; }
      const units = item.units || 1;
      const knows = this.knowsTechnique('cook');
      // MONSTER FOOD SAFETY: cooking doesn't teach. Unknown flesh stays
      // unknown — no kcal reveal, no "Safe." claim — until tested.
      const cMeatId = (item.plantId || '').replace(/^meat_/, '');
      const cIsMonster = this.monsterMeatGated(cMeatId);
      const cFoodSafe = !cIsMonster || this.monsterFoodSafe(cMeatId);
      // DIGESTIBILITY (Steve 2026-10-08): the cleaned total is the honest
      // raw net; cooking unlocks more of the gross via the food's class \u2014
      // never more than gross. Unknown flesh (kcalEach 0) keeps its gross in
      // hiddenKcal for the later cautious-test reveal math.
      const cls = this.cookClassFor(item) || {};
      const cookTime = cls.time || 32;
      const fireState = this.consumeCookFire(cookTime);
      let outcome = this.cookOutcome(knows);
      if (fireState === 'died') outcome = this.downgradeOutcome(outcome);
      const r = this.cookTransform(meatCookInput(item), { knows, outcome });
      if (r) {
        item.kcalEach = cFoodSafe ? r.kcalEach : 0;
        if (cFoodSafe) item.hiddenKcal = null;
        if (r.outcome.key === 'burnt') item.burnt = true;
        // Undercooked: the normal parasites survive. Cooked through: dead.
        // (Monster weirdness is NOT cured by fire \u2014 that's an eat-time roll.)
        // TRICHINOSIS HONESTY (break-it disease r10): the old code set
        // foodState 'cooked' even when undercooked, so the eat-path's
        // foodState check silently skipped the worm roll — the prep text
        // said "still risky" while the engine disagreed. Undercooked meat
        // keeps parasiteRisk + an undercooked flag (the eat-path rolls on
        // it); cooked-through meat has the worms deleted outright, so a
        // later smoking can't resurrect them.
        if (!r.outcome.riskStays) item.diseaseRisk = null;
        if (r.outcome.riskStays) { item.undercooked = true; }
        else { item.undercooked = false; delete item.parasiteRisk; }
        item.foodState = 'cooked'; item.safe = cFoodSafe;
        item.spoilDay = this.state.scholar.day + 5;
        item.name = item.name.replace(' (cleaned)', '').replace(' (cooked)', '') + ' (cooked)';
        item.prep = 'Cooked ' + this.cookOutcomePhrase(r.outcome, r.cls) + '.';
        if (!cFoodSafe) hideMeatResult(item, r.kcalEach, true, item.prep);
      } else {
        item.hiddenKcal = item.hiddenKcal || Math.round(item.kcalEach * 2.5 * units);
        item.kcalEach = 0;
        item.foodState = 'cooked'; item.diseaseRisk = null; item.safe = false;
        item.spoilDay = this.state.scholar.day + 5;
        item.name = item.name.replace(' (cleaned)', '') + ' (cooked)';
        item.prep = '\u26A0\uFE0F Cooked, but still unknown flesh. Test it cautiously before trusting it.';
      }
      if (!knows) this.learnTechnique('cook', 'trial');
      // CODEX MEMORY: if this flesh taught you a weird lesson before, the
      // fire reminds you before you commit.
      let memWarn = '';
      try {
        const me = (this.state.codex.monsters || {})[cMeatId];
        if (cIsMonster && me && me.meatDisease) {
          const dz = ((this.data.cooking || {}).monsterDiseases || []).find(d => d.id === me.meatDisease);
          if (dz) memWarn = ` Last time, the ${dz.name.toLowerCase()} lasted ${this.pluralize(dz.days, 'day')}. You do it anyway.`;
        }
      } catch (e) {}
      if (cFoodSafe && r) {
        this.say(`Cooked ${item.name}: ${r.rawTotal} \u2192 ${r.cookedTotal} kcal, ${this.cookOutcomePhrase(r.outcome, r.cls)}.${fireState === 'died' ? ' The fire died halfway \u2014 it cost you.' : ''}${memWarn} (${this.pluralize(cookTime, 'tick')})`);
      } else {
        this.say(`Cooked ${item.name}. Smells like meat. Whether it IS food \u2014 you still don't know. Test it cautiously.${memWarn}`);
      }
      try { if (this.noteDeed) this.noteDeed('cooking'); } catch (eT) { console.warn('[tracks] cook deed', eT); } // craft track: this path never credited it (diagnosis 2026-10-15)
      this.tickAction(cookTime);
      return null;
    }
    if (item && item.needsCooking && item.diseaseRisk) {
      if (!this.nearFire()) { this.say(this.fireBlockWhy() === 'needs fire' ? 'Need a fire to cook.' : 'The hearth is cold: nothing cooks at Haven until there is wood.'); return null; }
      const knowsP = this.knowsTechnique('cook');
      const clsP = this.cookClassFor(item) || {};
      const timeP = clsP.time || 16;
      const fireP = this.consumeCookFire(timeP);
      let outP = this.cookOutcome(knowsP);
      if (fireP === 'died') outP = this.downgradeOutcome(outP);
      // DIGESTIBILITY: must-cook plants gain real net kcal via their class \u2014
      // tubers transform, greens barely. Undercooked keeps the risk.
      const rP = this.cookTransform(item, { knows: knowsP, outcome: outP });
      if (rP) {
        item.kcalEach = rP.kcalEach;
        if (rP.outcome.key === 'burnt') item.burnt = true;
      }
      if (!outP.riskStays) { item.diseaseRisk = null; item.safe = true; item.needsCooking = false; }
      item.foodState = 'cooked';
      item.prep = 'Cooked ' + this.cookOutcomePhrase(outP, clsP) + '.';
      item.spoilDay = this.state.scholar.day + 5;
      if (!knowsP) this.learnTechnique('cook', 'trial');
      if (rP) {
        this.say(`Cooked ${item.name}: ${rP.rawTotal} \u2192 ${rP.cookedTotal} kcal, ${this.cookOutcomePhrase(outP, clsP)}.${fireP === 'died' ? ' The fire died halfway \u2014 it cost you.' : ''}${outP.riskStays ? ' Still risky inside.' : ' Safe now.'} (${this.pluralize(timeP, 'tick')})`);
      } else {
        this.say(`Cooked ${item.name}. Safe now. (${this.pluralize(timeP, 'tick')})`);
      }
      try { if (this.noteDeed) this.noteDeed('cooking'); } catch (eT) { console.warn('[tracks] cook deed', eT); } // craft track: this path never credited it (diagnosis 2026-10-15)
      this.tickAction(timeP);
      return null;
    }
    return origCookFood.call(this, idx);
  };

  // refreshItemNames: identification flips unknown hauls into real food.
  // LUMPED UNKNOWNS: also splits identified species out of lumps (pack + stash).
  const origRefresh = G.refreshItemNames;
  G.refreshItemNames = function (pid) {
    const r = origRefresh.call(this, pid);
    const p = this.data.plants.find(x => x.id === pid);
    if (!p) return r;
    let flipped = 0, lumped = 0;
    for (const it of (this.state.scholar.inventory || [])) {
      if (it.plantId === pid && it.foodState === 'unknown') {
        const isNut = NUT_IDS[pid] || NUT_RE.test(p.preparation || '');
        it.foodState = isNut ? 'in_shell' : 'ready';
        it.edible = !isNut;
        it.kcalEach = isNut ? 0 : (it.hiddenKcal || p.caloriesPerUnit);
        // BELIEVED NAME (break-it knowledge 2026-10-10c): the base
        // refreshItemNames already renamed via plantCalledName; the nut
        // flip here must agree with it.
        if (isNut) it.name = (this.plantCalledName ? this.plantCalledName(pid) : p.name) + ' (in shell)';
        // PREP LADDER (break-it knowledge 2026-10-10): the flip names the
        // food (L1) but withholds preparation text until prepKnown/L2 —
        // itemPrepFor writes the honest placeholder.
        it.prep = isNut ? 'Needs shelling — crack and pick the nutmeats.'
          : this.itemPrepFor(pid);
        if (!isNut) applyRawRisk(it, p);
        flipped++;
      }
    }
    for (const cont of [this.state.scholar.inventory || [], this.state.scholar.prepStash || []]) {
      for (const it of cont.slice()) {
        if (it.lump && it.lump[pid]) {
          this.splitLumpOut(it, pid, cont);
          lumped++;
        }
      }
    }
    if (flipped) this.say(`Your pack's unfamiliar haul resolves into ${p.name} — food now, not mystery.`);
    if (lumped) this.say(`From the lumped bag: ${p.name} — named, and out.`);
    return r;
  };

  // huntAnimal: the strike reaction lives in the encounter framework now
  // (encounters.js huntAnimal calls preyReaction itself). No wrapper needed.

  // donateToPantry: the pantry has a real cap now.
  const origDonate = G.donateToPantry;
  G.donateToPantry = function (idx, units) {
    const item = this.state.scholar.inventory[idx];
    // SPOILAGE (adversarial forager 2026-10-08): you can't donate rot to the
    // village — no trust for garbage, and the pantry never stocks it.
    if (item && this.isSpoiled(item)) {
      this.say(`The ${item.name} went bad — you can't feed the village rot. You leave it for the flies.`);
      if (units === undefined) this.state.scholar.inventory.splice(idx, 1);
      return null;
    }
    if (item && (item.kcalEach || 0) > 0) {
      const cap = this.pantryCapKcal();
      if (this.pantryKcal() + (item.kcalEach * (units === undefined ? (item.units ?? 1) : units)) > cap) {
        this.say(units === undefined ? `The pantry is full (${Math.round(cap).toLocaleString()} kcal cap). Bigger bins would take more.` : 'That amount no longer fits in the pantry. Your food stays in your pack.');
        return null;
      }
    }
    return origDonate.call(this, idx, units);
  };

  // fillWater: haven draws come from the shared cistern (see game.js fillWater).
  // The cistern cap is enforced where water ENTERS (haulers), not where the
  // player draws — the old wrapper blocked creek fills when the cistern was
  // full, which was backwards. No wrapper needed.

  // newGame: seed background plant knowledge once the roster exists.
  // Someone arrived knowing things — the chicken-and-egg breaker.
  const origNewGame = G.newGame;
  G.newGame = function (...args) {
    const r = origNewGame.apply(this, args);
    try { this.seedBackgroundPlantKnowledge(); } catch (e) {}
    return r;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = methods;
})();
