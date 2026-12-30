// policies/playloop.js — a bot that plays the converted game (C1 in
// docs/conversion/ledger.json). Steve 2026-12-15: "Thresholds need to be
// determined by good simulation. Have you ported over all our simulation
// work? Don't let that go to waste."
//
// Every other policy drives the engine's verbs directly. This one chooses
// only what the play loop's screens offer, through the same engine calls the
// screens make (journeys.js: journeyKinds, journeyStart, journeyWalk,
// areaActions, areaPrepare, areaDo, counterOptions, counterDo, fireEvening;
// standoff.js: standoffRead, standoffGoPlan, standoffWalkOut, standoffMove,
// standoffStrike; placeLore/landmarks: landmarkHereActions, landmarkAct;
// the self bar's Eat). The whole surface is SURFACE below; a test
// (scripts/test-playloop-policy.js) fails if the policy reaches past it.
//
// Fights the place scene plays (Game.fightInPlace: the families at strategy
// parity, away from Haven) are fought through the fight's choices only, by
// the same choice-only player scripts/fight-parity.js measured
// (scripts/lib/fight-choice-bot.js). What the classic view still owns (Haven
// fights, the contest card's choices) is played by the capable bot's own
// handlers, as a player would open the classic grid.
//
// A day, as a player plays it:
//   dawn   pick what the day is for by need (food first: Steve 2026-12-15,
//          "Food should be one of the biggest limiters"), take the best
//          known route (sometimes the second), set out
//   place  walk leg by leg; at the target do what the place offers for that
//          kind of day until it gives nothing or it is time to turn back;
//          water when low; a monster on the place: back off and leave, or
//          strike first when unseen and strong enough
//   home   the counter: clean, sort, cook, smoke, put away; the garden:
//          harvest, tend, sow what you hold, a first bed; eat when hungry; the fire
//   always drink at water when thirsty, fill bottles before setting out and
//          when low, drink from the pack when thirsty and nothing to drink
//          is here (the pack sheet's Drink)
// Randomness: global.__policyRandom only (seeded per run by the harness).
'use strict';
const { capable, chooseOffers, scoreTableOption, watchBeatRules, capableTalk, heldReadsWinning, wearKeepsakes, kcalFiled } = require('./capable');
const { priceReady: tablePriceReady } = require('./table-judgment');
const FB = require('../lib/fight-choice-bot');
const { counterPlay, workWater, releaseAsks, havenTakeKcal, foodAskGain, readsAskCard } = require('./competent');
const CT = require('./commons-talk');
const SC = require('./scatter-seek');
const KS = require('./knack-sheet');
const { answerDepth } = require('./depth-choice');
const AMMO = require('./ammo-stock');
const FA = require('./fuel-ahead');

// The play loop's own choices: nothing else is reached on Game.
const SURFACE = [
  'journeyKinds', 'journeyStart', 'journeyWalk', 'journeyAtHome', 'journeyPlanned', 'journeyStay', 'journeyEnd',
  'areaActions', 'areaPrepare', 'areaDo', 'counterOptions', 'counterDo', 'fireEvening', 'gardenChoices', 'gardenDo',
  'standoffRead', 'standoffGoPlan', 'standoffWalkOut', 'standoffMove', 'standoffStrike',
  'landmarkHereActions', 'landmarkAct', 'clearBlockage', 'woodCount', 'blockCrossing', 'journeyNoWayHome', 'contestChoose', 'startCombat',
  'eat', 'drinkWater', 'status', 'inCombat', 'playerMonster', 'placeYield', 'placeRisk', 'placeAccounts', 'placeGains', 'nearFire',
  'feedTonight', 'feedDawn', 'feedCount', 'playLines', 'playShow', 'villageCard', 'villageCardAction',
  'scatterActive', 'scatterOutlook',
  'placeSkillActions', 'placeSkillDo', 'heldHereActions', 'heldAct', 'heldRouteNote', 'fieldRead', 'fieldChoices', 'fieldDo',
  'feedGate', 'feedOptions', 'feedIt', 'hardSeasonAhead', 'feedHeadroomKcal',
  // The home screen's stores line ("wood for ...", havenStoresDays): read only.
  'havenStoresDays',
  'fightInPlace', 'fightChoices', 'fightChoose',
  // A night out (journeys.js nightOutRead/nightOutDo: Sleep here / by the
  // fire / in the tent) and trouble that will not go around (troubleRead /
  // troubleDo: the trouble card's Face it / Let the watch drive it off).
  'nightOutRead', 'nightOutDo', 'troubleRead', 'troubleDo',
  // Haven's life in the evening form (havenLife.js, C12/C13), the field's
  // snares and stashes (fieldStores.js, C8), the Table's own screen.
  'havenAsks', 'havenAnswer', 'havenPeople', 'havenPersonDo', 'havenTalkState', 'havenTalkReply', 'havenTalkEnd',
  'havenGatherings', 'havenGatherDo', 'havenLifeLog', 'fieldStoreActions', 'fieldStoreBuryOptions', 'fieldStoreDo',
  'snaresOnMap', 'snareLedger', 'lootLedger', 'tablePreview', 'tableState', 'chooseTableOption',
  // The pack sheet's Equip / Wear buttons (app.js invSheet: equip, the
  // accessory Wear: equipAccessory), its Drop ("Left for the woods") and,
  // in the hall, a material's Stash (donateMaterial).
  'equip', 'equipAccessory', 'dropItem', 'donateMaterial',
  // The pack sheet's Craft row (app.js craftButtonHTML: the known recipes)
  // and the Haven panel's stash Take (data-stash-take, 5 at a time):
  // ammo before the bow (ammo-stock.js).
  'craft', 'takeMaterial',
  // The classic pantry sheet's Pack (reached from "Everyone at Haven":
  // people, stores, plans): food and the well's water into the pack.
  'takeFromPantryBulk',
  // The first-knack sheet (app.js knackSheet, opened when Game.knackDue).
  'knackDue', 'liveKnackChoices', 'chooseKnack',
  // The dawn screen's first-light lines and a walk beside someone who means
  // to bury their dead (nightWord.js, burial.js; playloop.js data-pl-word).
  'nightWord', 'burialGoWith', 'journeyPlanTo',
  // The depth choice: the evolve sheet's cards and the You page's (app.js
  // evolutionOffer, evolveSheet).
  'chooseEvolution',
];
// The presses after which the screen draws the action's last three lines
// (playloop.js act -> markLog, then the place or Haven line): the bot marks
// and shows them the same way, so systemFeed.js counts the System's lines a
// player would have read. The fire is not one: the night draws no log line,
// it takes the day's unseen System lines (feedTonight).
const SHOWN_AFTER = {
  journeyWalk: 'place', areaDo: 'place', standoffWalkOut: 'place', standoffMove: 'place', standoffStrike: 'place',
  landmarkAct: 'place', heldAct: 'place', villageCardAction: 'place', fieldStoreDo: 'place', havenAnswer: 'haven', havenPersonDo: 'haven', havenGatherDo: 'haven', clearBlockage: 'place', placeSkillDo: 'place', contestChoose: 'place', counterDo: 'haven', gardenDo: 'haven', journeyStay: 'haven',
  fieldDo: 'place', nightOutDo: 'place', troubleDo: 'place',
};
function surface(Game) {
  const P = {};
  for (const k of SURFACE) {
    const call = (...a) => (typeof Game[k] === 'function' ? Game[k](...a) : undefined);
    P[k] = SHOWN_AFTER[k] && typeof Game.playLines === 'function'
      ? (...a) => {
        const log = Game.log || [];
        const mark = { at: log.length ? log[log.length - 1] : null };
        const r = call(...a);
        Game.playShow(Game.playLines(mark).slice(-3), SHOWN_AFTER[k]);
        return r;
      }
      : call;
  }
  // Read-only views the screens draw from. The screens read the full
  // status; sims slim status() for speed and keep the full one aside.
  P.status = () => (Game._fullStatus || Game.status).call(Game);
  P.st = () => Game.state;
  // Read-only: the pack sheet's ammo count and the stash panel's rows
  // (ammo-stock.js reads them; it presses only through this surface).
  P.game = Game;
  // The bearer's weapons as the player knows them (fight-choice-bot.js
  // handSwap): what is in hand, whether it can strike now (its ammo), how
  // hard it hits, and each weapon the fight's swap can take up.
  P.weapons = () => {
    const items = (Game.data && Game.data.items) || [];
    const wOf = id => { const d = items.find(i => i.id === id); return (d && d.weapon) || {}; };
    const h = Game.equippedWeapon();
    const held = { ready: !h.ammo || Game.ammoCount(h.ammo) > 0, unarmed: !!h.unarmed, bonus: h.unarmed ? 0 : (h.bonus || 0), type: h.unarmed ? 'melee' : (h.type || 'melee') };
    const s = Game.state.scholar || {}, eq = s.equipped || {};
    const choices = (Game.weaponChoices() || []).filter(c => !c.held).map(c => {
      if (c.key === 'hands') return { key: 'hands', ready: true, bonus: 0, type: 'melee' };
      const id = c.from === 'pack' ? ((s.inventory || [])[c.idx] || {}).itemId : (eq[c.slot] || {}).itemId;
      const w = wOf(id);
      return { key: c.key, ready: !!c.ready, bonus: w.bonus || 0, type: w.type || 'melee' };
    });
    return { held, choices };
  };
  // A pack weapon's ammo and how much of it the pack holds (playloop's
  // readyUsable): null when it needs none.
  P.packAmmo = (idx) => {
    const it = ((Game.state.scholar || {}).inventory || [])[idx];
    const d = it && ((Game.data && Game.data.items) || []).find(i => i.id === it.itemId);
    const am = d && d.weapon && d.weapon.ammo;
    return am ? { ammo: am, have: Game.ammoCount(am) || 0 } : null;
  };
  P.part = () => Game.dayPart || 0;
  P.over = () => !!Game.over;
  // What the player reads and sees, for answering a village (commons-talk):
  // the marks the game keeps of what it said, the village card, the pantry
  // (never the log: sims silence it, lead 2026-12-18).
  P.view = { get state() { return Game.state; }, villageCard: id => Game.villageCard(id), pantryKcal: () => Game.pantryKcal() };
  // Where the log stands before a press (the screen's markLog): what the
  // screens show after a press, never a decision read.
  P.logMark = () => { const log = Game.log || []; return { at: log.length ? log[log.length - 1] : null }; };
  // The Table screen's read, as a player reads the price at the door and
  // the prompt: capable's own judgment and scoring (table-judgment.js),
  // without its day-125 sit (a player sits on the price, not the calendar).
  P.tableJudge = () => tablePriceReady(Game, { lateSit: false });
  // The same judgment with the walk home set aside: would the bot sit if it
  // stood in the hall (table-judgment.js seenReady awayOk)?
  P.tableJudgeAway = () => tablePriceReady(Game, { lateSit: false, awayOk: true });
  // Capable's scoring without its coin (review 2026-12-17: the door was a
  // near tie broken by a 0-2 jitter; Steve 2026-12-17, "very few things in
  // this should be 'dice' driven"): the door that fits what this run earned
  // (its printed price, the reads it meets, the bar, the path's strength,
  // the branch) wins, and a true tie goes to the first door on the screen.
  P.tableScore = (o, T, prompt, ctx) => {
    const coin = global.__policyRandom;
    global.__policyRandom = () => 0;
    try { return scoreTableOption(Game, o, T, prompt, ctx); } finally { global.__policyRandom = coin; }
  };
  P.inTableFight = () => !!(Game.tbfight && !Game.tbfight.over);
  // The scattering clock the pantry warning reads (empty nights left).
  P.reserve = () => (typeof Game.pantryReserveStatus === 'function' ? Game.pantryReserveStatus() : null);
  // The pack sheet's item rows: what each thing is (its data entry) and the
  // slot its Equip/Wear button routes it to (equipment.js, the same calls
  // the sheet makes); who the bearer is (their temperament weighs gear the
  // way equipment.js autoEquip weighs it for every villager).
  P.itemDef = (it) => (Game.data.items || []).find(d => d.id === (it && (it.itemId || it.id))) || null;
  P.itemDefs = () => Game.data.items || [];
  P.equipment = () => (globalThis.Scattering && globalThis.Scattering.equipment) || null;
  P.personality = () => { try { const p = Game.getPerson(Game.villagerId); return (p && p.personality) || {}; } catch (e) { return {}; } };
  P.wearKeepsakes = (ctx) => wearKeepsakes(Game, ctx);
  // The ability sheet a player reads (abilities.json: what an action does,
  // whom it targets) and the game's own build read (villager-build.js
  // buildScore, the one scoring function for the player's bots and every
  // villager): how far an ability belongs to the build the bearer holds.
  P.abilityAct = (aid, act) => { const a = (Game.data.abilities || []).find(x => x.id === aid); return a ? ((a.actions || []).find(x => x.id === act) || null) : null; };
  P.buildScore = (aid) => { try { return typeof Game.buildScore === 'function' ? (Game.buildScore('player', aid) || 0) : 0; } catch (e) { return 0; } };
  return P;
}

// No coin is drawn anywhere in this policy (2026-12-18): every choice is
// read off the screen and the state a player sees.
function bump(ctx, k, n) { ctx[k] = (ctx[k] || 0) + (n == null ? 1 : n); }
function note(ctx, msg) { (ctx.plErrors = ctx.plErrors || []).push(msg); if (ctx.plErrors.length > 50) ctx.plErrors.shift(); }

// Fish comes before Search: a Search loop that reaches the turn-back hour
// ends the place's work, so fishing listed after it was never reached (1
// cast in 32 runs, review 2026-12-17). Where the place offers a cast (water
// here and a line in the pack, fieldChoices.js), a day out fishes it.
const FOOD_ACTS = { forage: ['Forage', 'Fish', 'Search'], hunt: ['Stalk', 'Hunt', 'Fish', 'Forage'], explore: ['Search', 'Fish', 'Forage'], visit: [], tend: [] };
const PACK_ROAD_KCAL = 2000; // under a day of road food in the pack
const MAX_TRIES = 4;     // the same action at one place before moving on
const TURN_BACK = 1;     // turn home once the day reaches midday (day part 1), as the screen's "back by" plans it

// The branch arm of the fun laws (scripts/fun-eval.js, docs/FUN-LAWS.md,
// "Meaningful choice"): PLAYLOOP_FORCE_KIND=<day>:<kind> takes that kind of
// day, and PLAYLOOP_FORCE_STANDOFF=<day>:strike|leave that answer to a
// monster, at the first such choice on or after <day>, once. The day it
// applied is left in ctx (fun-probe reads it from the counters); a kind the
// screen does not offer is left in ctx as missing. Unset, nothing changes.
function forcedOnce(P, ctx, env) {
  const v = process.env[env];
  if (!v) return null;
  const [d, what] = v.split(':');
  const day = (P.st().scholar || {}).day || 0;
  if (ctx['forced_' + env] || day < Number(d)) return null;
  ctx['forced_' + env] = day;
  return what;
}

// What the last day out gave: the place's own lore (placeLore.js), the
// food the bearer brought in from that place that day (units of food, or a
// carcass's weight). null when there is nothing to read.
function outFed(P, out) {
  if (!out || !out.target || out.target.x == null) return null;
  return (P.placeGains(out.target.x, out.target.y) || []).some(a => a && a.who === 'you' && a.day === out.day && ((a.units || 0) > 0 || (a.kg || 0) > 0));
}
// Food: foraging is the safe day (combat is the risky choice); a hunt is
// the day after a forage day that brought nothing home, and a hunt day is
// followed by foraging again. (Round 4's first read, "the kind that fed
// stays", made hunting sticky: 893 hunt days against 573 and more bearers
// lost on 61001-61032.)
function foodOrder(P, ctx) {
  const f = ctx.plForageOut;
  if (!f || ctx.plFoodOut !== f) return ['forage', 'hunt'];
  return outFed(P, f) ? ['forage', 'hunt'] : ['hunt', 'forage'];
}
// What the day is for, from what the bearer knows (no coin; Steve
// 2026-12-17, "very few things in this should be 'dice' driven"):
// - under three days in the pantry, food (foodOrder), else the map;
// - with three days or more, a day not spent on food follows only a day
//   that was (the pantry is eaten from every day: a run of map days drained
//   it, round 4's first measure lost 8 of 32 villages against 2);
//   after a food day, a spot found and not yet worked (explore's first plan
//   names it) is gone to; with six days or more, a neighbour is visited
//   when none has been for VISIT_GAP days (the longest unvisited first),
//   else the map is explored.
const VISIT_GAP = 7;
const FOOD_KINDS = { forage: 1, hunt: 1 };
// A found spot whose last visit showed nothing the bot could do there (a
// lair with something already in it, no choice it could press) is not gone
// back to until something it can see from here changes (w9 2026-12-25, the
// lead: "until something it could see changes (the thing there leaves, it
// has what it lacked, or news of it)"): what the dawn row says of the
// place's risk, whether the spot is only heard of, and the gear it has
// taken up (the pack sheet's Equip and Wear). The trace that found it: 77108 cand walked to
// one occupied lair 42 times, alternate days, once Haven was fed.
const SPOT_PENDING = '?';
function spotSight(P, t) {
  let risk = '';
  // The words, not the level: the level fades as accounts age (7 and 21
  // days), which is no news; the words change when someone tells of
  // something new there.
  try { const r = P.placeRisk(t.x, t.y, 'light') || {}; risk = r.say || ''; } catch (e) { risk = 'err'; }
  // What it has taken up (the pack sheet's Equip and Wear), not what it
  // carries: sticks, stones and fibre come and go with every forage.
  const eq = ((P.st() || {}).scholar || {}).equipped || {};
  const kit = Object.keys(eq).sort().map(k => { const v = eq[k]; return k + ':' + (v && typeof v === 'object' ? (v.itemId || v.id || v.name || '') : (v || '')); }).join(',');
  return [risk, t.spotHeard ? 'heard' : 'seen', kit].join('#');
}
function spotNothing(P, ctx, plan) {
  const t = plan && plan.target;
  if (!t || !t.landmark) return false;
  const m = ctx.plSpotNothing || {}, k = t.x + ',' + t.y, was = m[k];
  if (!was) return false;
  // Read at the first dawn after the visit, once its own telling (the
  // keeper met, the fight) is in: the bot's own visit is not news.
  if (was === SPOT_PENDING) { m[k] = spotSight(P, t); return true; }
  return was === spotSight(P, t);
}
// At the day's spot: what it showed. Nothing pressable (or the bot backed
// off from what was there) is remembered with what it could see; a choice
// pressed forgets it.
function spotSeen(P, ctx, today, pressed) {
  const t = today && today.target;
  if (!t || !t.landmark) return;
  const m = ctx.plSpotNothing || (ctx.plSpotNothing = {}), k = t.x + ',' + t.y;
  if (pressed) { delete m[k]; return; }
  m[k] = SPOT_PENDING;
  bump(ctx, 'plSpotEmpty');
}
function chooseKind(P, ctx, st) {
  const days = st.pantryDays == null ? 0 : st.pantryDays;
  const kinds = (P.journeyKinds() || []).map(k => k.id === 'explore' ? Object.assign({}, k, { plans: (k.plans || []).filter(p => { const no = spotNothing(P, ctx, p); if (no) bump(ctx, 'plSpotSkipped'); return !no; }) }) : k);
  const has = id => { const k = kinds.find(x => x.id === id); return k && k.plans.length ? k : null; };
  const today = (P.st().scholar || {}).day || 0;
  const forced = forcedOnce(P, ctx, 'PLAYLOOP_FORCE_KIND');
  if (forced) { const fk = has(forced); if (fk) return fk; ctx.forcedMissing = 1; }
  let order;
  // Haven broke (scatter.js): the day is for reaching a haven that may take
  // the party in (scatter-seek.js); with no way there known, food.
  const seek = SC.seekPlan(P, ctx);
  if (seek) return seek;
  // A village has said something about the shared ground: go and answer it
  // at their fire, unless the pantry is nearly bare (C7).
  const grievance = days >= 2 ? CT.wanted(P.view, ctx) : [];
  if (grievance.length) {
    const vk = has('visit');
    const plan = vk && vk.plans.find(p => p.target && grievance.includes(p.target.village));
    if (plan) { bump(ctx, 'ct_journeys'); return { id: 'visit', plans: [plan] }; }
  }
  const food = foodOrder(P, ctx);
  const ek = has('explore');
  // A found spot: a landmark, or a ruin to scavenge (journeys explore, C10).
  const spot = ek && ek.plans[0].target && (ek.plans[0].target.landmark || ek.plans[0].target.ruin) ? ek : null;
  const fedLast = FOOD_KINDS[ctx.plDawnKind];
  if (days < 3 || !fedLast) order = food.concat(['explore']);
  else if (spot) { bump(ctx, 'plKindSpot'); return spot; }
  else if (days < 6) order = food.concat(['explore']);
  else {
    const vk = has('visit');
    const seen = ctx.plVisitDay || {};
    const lastVisit = Math.max(-99, ...Object.values(seen));
    const due = vk && today - lastVisit >= VISIT_GAP && vk.plans.filter(p => p.target && p.target.village)
      .sort((a, b) => (seen[a.target.village] ?? -99) - (seen[b.target.village] ?? -99))[0];
    if (due) { bump(ctx, 'plKindVisitDue'); return { id: 'visit', plans: [due] }; }
    order = ['explore'].concat(food);
  }
  for (const id of order) { const k = has(id); if (k) return k; }
  return null;
}
// The day's outing, kept for the next choice: its kind and place, read
// back from the place's lore (outFed).
function rememberOut(P, ctx, kind, target, dusk) {
  const day = (P.st().scholar || {}).day || 0;
  const out = { day, kind, target: target || null };
  ctx.plOut = out;
  if (!dusk) ctx.plDawnKind = kind;
  if (kind === 'forage' || kind === 'hunt') ctx.plFoodOut = out;
  if (kind === 'forage') ctx.plForageOut = out;
  if (kind === 'visit' && target && target.village) (ctx.plVisitDay || (ctx.plVisitDay = {}))[target.village] = day;
}
// The dawn's plan: the game ranks the routes; the first is taken, unless it
// is the very place that gave nothing on the last day of this kind.
function pickPlan(P, ctx, k) {
  const p0 = k.plans[0], last = ctx.plFoodOut;
  if (k.plans.length > 1 && last && last.kind === k.id && p0.target && last.target
    && p0.target.x === last.target.x && p0.target.y === last.target.y && outFed(P, last) === false) { bump(ctx, 'plPlanSwapped'); return k.plans[1]; }
  return p0;
}

// A monster on the place: the standoff's own choices, read off what the
// place screen draws (whole-game review 2026-12-17, the bot findings).
// - A lurker the screen does not draw (standoffRead().shown false) is not
//   there for a player: nothing is done about it. It may still spring its
//   ambush; that is the game's, not a choice.
// - Drawn and it has not seen you ("Hasn't seen you", "Can't see you"):
//   strike first when you are fit and it is a kind your side has beaten
//   before (the last fight with its kind ended with it gone, nobody lost and
//   the bearer above half health: the player's own memory, plKinds, which
//   outlives the bearer). The old test compared the label with 0 and never
//   fired (0 first strikes in 32 runs). The first fix struck at anything
//   unseen with someone beside you or a kind ever stood against: 1,279
//   first strikes in 32 runs, and Haven lost 12 villages and ended with 477
//   people against the old bot's 8 and 807 (no first strike: 6 and 665;
//   seeds 61001-61032). PL_STRIKE_WIDE=1 keeps that read for an A/B.
// - At the day's own place, when it is not on you (unseen, afraid, or
//   keeping to its ground) and the pantry is short, the place is worked
//   beside it: the risk a player takes for food (Steve 2026-12-14: the
//   non-fight option on a place with a monster "should risk stating the
//   fight right away"). Its attention rising stops the work.
// - Otherwise back off and leave.
// No coin decides any of it (Steve 2026-12-17: "very few things ... should
// be dice driven"). PL_FIRSTSTRIKE=0 / PL_WORKNEAR=0 are the A/B arms.
const STRIKE_HP = 70;        // fit enough to open a fight
const WORK_HP = 50;          // fit enough to risk the place beside it
const WORK_NEED_DAYS = 3;    // the pantry short enough to take the risk
const UNSEEN = { unaware: 1, lost: 1 };
const NOT_ON_YOU = { unaware: 1, lost: 1, fearful: 1, wary: 1 };
function shownMonster(P) { const sd = P.standoffRead(); return sd && sd.shown ? sd : null; }
// A drawn monster whose attention is on you: work stops.
function monsterOnYou(P) { const sd = shownMonster(P); return !!sd && !NOT_ON_YOU[sd.aware]; }
function standsAgainstBefore(P, mid) {
  const e = (((P.st().codex || {}).monsters) || {})[mid];
  return !!(e && (e.roundsSeen || 0) > 0);
}
// The fight-averse arm (goals-probe.js POLICY_ARMS, docs/EVALUATION.md;
// docs/PRESSURE-PROPOSAL.md F: "Avoiding fights doesn't win"): the probe
// passes ctx.arm, and in this arm the player avoids every fight it can.
// It never strikes first or works beside a monster, never fights or creeps
// past held ground (a beaten holder's prize is still taken), never answers
// a raid with a fight, posts no patrol, never calls a wave early, and runs
// from a fight by the card's clear way out when one is drawn (capable's
// shouldFlee does the same in the classic fight). Hunting animals for food
// goes on: prey is not a fight. A fight it cannot leave is fought.
function averse(ctx) { return !!(ctx && ctx.arm === 'fightaverse'); }
function strikeFirstReads(P, sd, ctx) {
  if (averse(ctx)) return false; // never the first blow
  const s = P.st().scholar || {}, v = P.st().village || {};
  if (!UNSEEN[sd.aware] || (s.health || 0) < STRIKE_HP) return false;
  if (process.env.PL_STRIKE_WIDE === '1') return (v.party || []).length >= 1 || standsAgainstBefore(P, sd.mid);
  return ((ctx && ctx.plKinds) || {})[sd.mid] === 'beaten';
}
// How the last fight with a kind went, as the player saw it: begun at the
// standoff (struck or caught), read when the fight is over. Beaten: it is
// not on the place any more, the bearer lives above half health and the
// village has everyone it had. Anything else: hurt.
const KIND_HURT = 0.5;
function rosterNow(P) { return ((P.st().village || {}).roster || []).length; }
function kindBegan(P, ctx, mid) {
  const s = P.st().scholar || {};
  ctx.plKindFight = { mid, vid: s.villagerId, hp0: s.health || 0, roster: rosterNow(P) };
}
function kindOver(P, ctx) {
  const k = ctx.plKindFight;
  if (!k || P.inCombat()) return null;
  ctx.plKindFight = null;
  const s = P.st().scholar || {};
  let here = null;
  try { here = P.playerMonster ? P.playerMonster() : null; } catch (e) { note(ctx, 'kind here: ' + e.message); }
  const died = s.villagerId !== k.vid || P.over();
  const good = !died && rosterNow(P) >= k.roster && !(here && here.id === k.mid) && (s.health || 0) >= 100 * KIND_HURT;
  (ctx.plKinds || (ctx.plKinds = {}))[k.mid] = good ? 'beaten' : 'hurt';
  bump(ctx, good ? 'plKindBeaten' : 'plKindHurt');
  return good ? 'beaten' : 'hurt';
}
function workBesideReads(P, ctx, sd) {
  if (averse(ctx)) return false; // not beside a monster
  const t = ctx.plToday, j = P.st().journey;
  if (!t || t.worked || !j || j.kind === 'home' || j.at < j.path.length) return false;
  if (!NOT_ON_YOU[sd.aware] || (P.st().scholar.health || 0) < WORK_HP) return false;
  const st = P.status();
  return (st.pantryDays == null ? 0 : st.pantryDays) < WORK_NEED_DAYS;
}
function handleMonster(P, ctx) {
  const sd = P.standoffRead();
  if (!sd) return 'none';
  if (!sd.shown) { bump(ctx, 'plMonsterHidden'); return 'none'; }
  bump(ctx, 'plMonsterMet');
  bump(ctx, 'plMonsterMet_p' + P.part());
  // A stranger is a person: the screen offers to call out to them first
  // (standoff.js talk). A player tries words before the edge.
  if (sd.mid === 'stranger' && (sd.moves || []).some(m => m && m.id === 'talk')) {
    bump(ctx, 'plStrangerTalk');
    const t = P.standoffMove('talk');
    if (P.inCombat()) return 'fight';
    if (t && t.stop === 'gone') { bump(ctx, 'plStrangerTalkedAway'); bump(ctx, 'plMonsterLeft'); return 'leave'; }
  }
  // The fun laws' branch arm (PLAYLOOP_FORCE_STANDOFF, forcedOnce) still
  // forces strike or leave once; no roll is drawn either way.
  const forced = forcedOnce(P, ctx, 'PLAYLOOP_FORCE_STANDOFF');
  if (averse(ctx)) bump(ctx, 'plAverseStandoff');
  kindOver(P, ctx);
  if (forced === 'strike' || (!forced && process.env.PL_FIRSTSTRIKE !== '0' && strikeFirstReads(P, sd, ctx))) { bump(ctx, 'plFirstStrikes'); kindBegan(P, ctx, sd.mid); P.standoffStrike(); return 'fight'; }
  if (!forced && process.env.PL_WORKNEAR !== '0' && workBesideReads(P, ctx, sd)) { bump(ctx, 'plWorkNear'); return 'work'; }
  if (!goesClear(P.standoffGoPlan())) {
    const s = slipOut(P, ctx);
    if (s === 'fight') { bump(ctx, 'plCaught'); kindBegan(P, ctx, sd.mid); return 'fight'; }
    if (s === 'stuck') return 'stuck';
  }
  bump(ctx, 'plMonsterLeft');
  return 'leave';
}

// Leaving under its eye (standoff.js goOf): walk to the edge it shows, and
// where the screen says "Close enough to cut you off" (or the walk is
// stopped, or no edge is open) take one of the moves the place draws, then
// read the way out again: into cover first (out of its sight the leave is
// clean), lie low, back off. Only a drawn move is pressed. Before
// 2026-12-18 the bot pressed Back off whether or not it was drawn: at a
// Herald watching from 3 paces with only Into cover and Close in drawn,
// Back off did nothing, the walk home asked to leave, the titan fight was
// refused (titans.js no_solo_titans) and the bearer stood there four
// presses a day until thirst killed them (seed 34004, days 132-138).
const SLIP_ORDER = ['cover', 'low', 'back'];
const SLIP_TRIES = 3;
function goesClear(go) { return !go || (go.ok && go.kind !== 'walk'); }
function slipOut(P, ctx) {
  for (let i = 0; i < SLIP_TRIES; i++) {
    const go = P.standoffGoPlan();
    if (goesClear(go)) return 'clear';
    if (go.kind === 'walk') {
      const r = P.standoffWalkOut();
      if (P.inCombat()) return 'fight';
      if (r && r.ok) continue;
    }
    const sd = shownMonster(P);
    if (!sd) return 'clear';
    const have = (sd.moves || []).map(m => m && m.id);
    const id = SLIP_ORDER.find(x => have.includes(x));
    if (!id) {
      if (shedLoad(P, ctx)) continue;
      bump(ctx, 'plSlipNone'); return 'stuck';
    }
    bump(ctx, 'plSlip'); bump(ctx, 'plSlip_' + id);
    const b = P.standoffMove(id);
    if (P.inCombat()) return 'fight';
    if (!b || !b.ok) return 'stuck';
  }
  if (goesClear(P.standoffGoPlan())) return 'clear';
  bump(ctx, 'plSlipStill');
  return 'stuck';
}
// Cut off with nothing drawn to take, and the pack chip near full: a heavy
// pack is what slows you (engine/calories.js burdenTier: past three
// quarters of what you carry, your speed drops, and a faster monster's reach
// at the edge grows; standoff.js reachOf). The woods' own pickings (sticks,
// branches, bark, vine, fibre: the pack's materials, no food, no gear) are
// left for the woods with the pack sheet's Drop, heaviest first, until the
// chip reads under three quarters. In seed 35007 a bearer straining under
// 27 of 28 kg (about 16 kg of sticks and branches) stood cut off by a Herald
// at 3 paces for five days; at a light pack the same edge reads "Slip out".
const SHED_FRAC = 0.75;
function shedLoad(P, ctx) {
  const st = P.status() || {};
  let kg = st.packKg || 0;
  const cap = st.packCap || 0;
  if (!cap || kg < cap * SHED_FRAC) return false;
  const inv = (P.st().scholar || {}).inventory || [];
  const left = inv.map((it, i) => ({ it, i, w: (it && it.material && !it.bonded) ? (it.kg || 0.1) * (it.units || 1) : 0 }))
    .filter(x => x.w > 0).sort((a, b) => b.w - a.w || b.i - a.i);
  if (!left.length) return false;
  const drop = [];
  for (const x of left) { if (kg < cap * SHED_FRAC) break; drop.push(x); kg -= x.w; }
  // Highest index first, so each Drop still names the row it means.
  drop.sort((a, b) => b.i - a.i);
  for (const x of drop) P.dropItem(x.i);
  bump(ctx, 'plShed'); ctx.plShedItems = (ctx.plShedItems || 0) + drop.length;
  return drop.length > 0;
}

// Held ground (C10, heldPlaces.js): the place screen's own choices, read
// off what they say. A beaten holder's prize is taken; a holder is fought
// only when the fight choice reads as winning (party and build, capable's
// heldReadsWinning); otherwise crept past for part of the prize when the
// price is known and fair (at most 0.4; unknown, about a third of the time
// when fit), or left;
// the next stop is scouted when the dawn gave a reason (scoutReason).
// Once per place per day.
// A/B gates: PLAYLOOP_HELD=0 leaves held ground alone (no take, creep, fight
// or scout; held plans still passed by); PLAYLOOP_HELD_TAKE=0 and
// PLAYLOOP_HELD_SCOUT=0 turn off only the take or the scout.
// What the bearer could tell of a take here: the kcal the place's lore
// filed today (capable.js kcalFiled; read from state, not the narration).
function heldKcalP(P) {
  const st = P.status() || {};
  return kcalFiled(P.placeGains(st.px, st.py), (P.st().scholar || {}).day || 0);
}
const CREEP_NEED_DAYS = 3;
function handleHeld(P, ctx) {
  if (process.env.PLAYLOOP_HELD === '0') return null;
  let acts = [];
  try { acts = P.heldHereActions() || []; } catch (e) { note(ctx, 'held: ' + e.message); return null; }
  if (!acts.length) return null;
  const s = P.st().scholar;
  const done = ctx.plHeldDone || (ctx.plHeldDone = {});
  const take = acts.find(a => a.id === 'take' && a.ok);
  const fight = acts.find(a => a.id === 'fight');
  const creep = acts.find(a => a.id === 'creep' && a.ok);
  const scout = acts.find(a => a.id === 'scout');
  const key = s.day + ':' + ((take || fight || creep || {}).held || '-');
  if (!done[key]) {
    if (take && process.env.PLAYLOOP_HELD_TAKE !== '0') {
      done[key] = 1;
      const k0 = heldKcalP(P);
      const r = P.heldAct(take.held, 'take');
      if (r && r.ok) {
        bump(ctx, 'plHeldTakes'); bump(ctx, 'plHeldTakeKcal', r.kcal || 0);
        // What the take told: "(About N kcal.)" only for food you can read;
        // the place's lore keeps it (capable.js heldKcalRead).
        (ctx.plHeldFood || (ctx.plHeldFood = {}))[take.held] = heldKcalP(P) > k0;
      }
      return 'took';
    }
    if (averse(ctx) && (fight || creep)) { done[key] = 1; bump(ctx, 'plAverseHeldPassed'); }
    else if (fight && heldReadsWinning(fight, (s.health || 0) / 100)) {
      done[key] = 1; bump(ctx, 'plHeldFights');
      P.heldAct(fight.held, 'fight');
      return 'fight';
    }
    // Unpriced (the holder's alertness unread), the bearer creeps for food
    // only when fit and the pantry is short: the risk is worth the need.
    else if (creep && (creep.priced ? creep.alert <= 0.4 : (s.health || 0) >= 85 && (P.status().pantryDays || 0) < CREEP_NEED_DAYS)) {
      done[key] = 1; bump(ctx, 'plHeldCreeps');
      const r = P.heldAct(creep.held, 'creep');
      if (r && r.alerted) { bump(ctx, 'plHeldCreepAlerts'); return 'fight'; }
      if (r && r.ok) bump(ctx, 'plHeldCreepKcal', r.kcal || 0);
      return 'crept';
    }
  }
  if (scout && process.env.PLAYLOOP_HELD_SCOUT !== '0') {
    const sk = 'scout:' + s.day + ':' + scout.x + ',' + scout.y;
    if (!done[sk]) {
      done[sk] = 1;
      if (scoutReason(ctx, scout)) { const r = P.heldAct('scout', 'scout'); if (r && r.ok) { bump(ctx, 'plHeldScouts'); if (r.state === 'held') bump(ctx, 'plHeldScoutFound'); } }
      else bump(ctx, 'plHeldScoutPassed');
    }
  }
  return null;
}
// A scout costs a while and some kcal; a phone player spends it when the
// dawn gave a reason: the next stop is the day's own unknown end (the
// place you came to work), or the dawn screen showed held ground on the
// way ("..., held" or "Held on the way"). Otherwise the way is walked.
function scoutReason(ctx, scout) {
  const t = ctx.plToday;
  if (!t || !scout) return false;
  if (t.heldSign) return true;
  return !!(t.target && t.target.x === scout.x && t.target.y === scout.y);
}

// The bearer's own actions (placeSkillActions: their trade's skills, skills
// learned since, System abilities), pressed when what the screen shows makes
// them worth it: an animal here for a hunter's reads, a carcass in the pack
// for a butcher's dressing, hurt for medicine, sick for a remedy, poisoned
// for purifying, thirsty with no water here for dowsing. Once per place per
// visit. Whatever else a person can do stays unpressed (no reason drawn on
// the screen says it would help).
const SKILL_WHEN = {
  'game_sense.read_sign': (s) => !!s.animal,
  'tracker.track': (s) => !!s.animal,
  'animal_ken.read_beast': (s) => !!s.animal,
  'blood_trail.follow_blood': (s) => !!s.animal,
  'patient_aim.clean_shot': (s) => !!s.animal,
  'stalk.stalk_prey': (s) => !!s.animal,
  'ambush.lay_wait': (s, kind) => kind === 'hunt' && !s.animal,
  'green_thumb.ask': (s, kind) => kind === 'forage',
  'field_dressing.dress_game': () => true,
  field_medicine: (s) => (s.health ?? 100) < 60,
  herbal_remedy: () => true,
  purify: () => true,
  dowsing: (s, kind, P) => (s.hydration ?? 100) < 50 && !(P.areaActions() || []).some(a => a.label === 'Drink'),
  // System abilities offered on the same screens (2026-12-16, ledger C15:
  // the play-loop bot held them and never pressed one out of a fight). Each
  // is pressed when what the screen shows makes it worth its price: deep
  // water under you for a dive; untested or raw food in the pack before a
  // meal for the iron gut; a hungry camp at Haven and a full belly for Long
  // Table; badly hurt at Haven for Molt (it costs the gear you wear); a day
  // out hunting for the trophy mark.
  'water_breathing.dive_deep': () => true,
  'iron_stomach.push_through': (s) => (s.kcal || 0) < (s.kcalCap || 3000) * 0.6 && (s.inventory || []).some(i => i && (i.unknown || i.foodState === 'raw' || i.untested)),
  'long_table.share_pot': (s, kind, P) => kind === 'home' && (s.kcal || 0) > 1500 && campHungry(P),
  'molt.shed_skin': (s, kind) => kind === 'home' && (s.health ?? 100) < 30,
  'trophy_room.mark': (s, kind) => kind === 'hunt',
  // The three vile abilities, by need (vile-need.js; VILENEED=1, off by default).
  'thief.steal_pantry': (s, kind, P) => VN.want(P.game, 'thief.steal_pantry'),
  'grave_robber.rob_grave': (s, kind, P) => VN.want(P.game, 'grave_robber.rob_grave'),
  'scarecrow.stage_injury': (s, kind, P) => VN.want(P.game, 'scarecrow.stage_injury'),
};
// Half the camp at 40 hunger or more (the Haven screen shows who is hungry).
function campHungry(P) {
  const v = P.st().village || {}, needs = v.needs || {}, me = P.st().villagerId;
  const camp = (v.roster || []).filter(id => id !== me && !(v.away || {})[id]);
  return camp.length >= 2 && camp.filter(id => ((needs[id] || {}).hunger || 0) >= 40).length * 2 >= camp.length;
}
const VN = require('./vile-need');
function useSkills(P, ctx, kind) {
  const s = P.st().scholar;
  const done = ctx.plSkillHere || (ctx.plSkillHere = {});
  let n = 0;
  for (let i = 0; i < 3 && !P.over() && !P.inCombat(); i++) {
    const a = (P.placeSkillActions() || []).find(x => x.available && !done[x.id] && SKILL_WHEN[x.id] && SKILL_WHEN[x.id](s, kind, P));
    if (!a) break;
    done[a.id] = 1;
    const r = P.placeSkillDo(a.id);
    if (r && r.ok) { n++; bump(ctx, 'plSkill'); bump(ctx, 'plSkill_' + a.id.replace(/\W+/g, '_')); }
  }
  return n;
}

// Work the place for what the day is for.
// COURTING (w10 2026-12-25, the lead's courting bot; PL_COURT=1): one habit
// on top of the play-loop bot. At a neighbour's fire it tends regard by
// the card's ordinary means. While they are wary (the card offers no
// codex: trust under 10) it shares a day's food when the pantry holds
// AFFORD_DAYS. Once the card offers their codex it sits with it, then
// comes back to it no sooner than a week later (the game warms regard for
// a return to their fire a week or more apart; the bot remembers only the
// day it last sat there). Read off the card, the pantry line and the day.
const COURT = () => process.env.PL_COURT === '1';
const COURT_RETURN_DAYS = 7;
function courtAtFire(P, ctx, tv) {
  let n = 0;
  const card = () => { try { return P.villageCard(tv) || { actions: [] }; } catch (e) { return { actions: [] }; } };
  const has = (c, id) => (c.actions || []).some(a => a.id === id);
  let c = card();
  const days = (P.status() || {}).pantryDays;
  const share = (c.actions || []).find(a => a.id === 'sharefood' && (a.giftKcal || 0) <= 700);
  if (!has(c, 'study') && share && (days == null ? 0 : days) >= AFFORD_DAYS) {
    P.villageCardAction(tv, 'sharefood', { giftKcal: share.giftKcal });
    bump(ctx, 'plCourtShare'); bump(ctx, 'plCourtShareKcal', share.giftKcal || 0); n++; c = card();
  }
  const day = ((P.st ? P.st() : {}).scholar || {}).day || 0;
  const sat = (ctx.plCourtSat = ctx.plCourtSat || {});
  if (has(c, 'study') && (sat[tv] == null || day - sat[tv] >= COURT_RETURN_DAYS)) {
    P.villageCardAction(tv, 'study', {}); sat[tv] = day; bump(ctx, 'plCourtStudy'); n++;
  }
  bump(ctx, 'plCourtVisits');
  return n;
}
function workPlace(P, ctx, kind) {
  const want = FOOD_ACTS[kind] || [];
  const turn = (ctx.plToday && ctx.plToday.dusk) ? 3 : TURN_BACK + 1;
  if (P.st().scholar.animal) bump(ctx, 'plAnimalSeen_p' + P.part());
  const s = P.st().scholar;
  let acted = 0;
  // At another village's fire: its card's choices (commons-talk).
  const tv = ctx.plToday && ctx.plToday.target && ctx.plToday.target.village;
  if (kind === 'visit' && tv && P.scatterActive()) {
    try { if (SC.askHere(P, ctx, tv)) return acted + 1; } catch (e) { note(ctx, 'scatter ask: ' + e.message); }
  }
  if (kind === 'visit' && tv) {
    try { CT.atFire(P.view, ctx, tv, id => P.villageCardAction(tv, id, {})); acted++; }
    catch (e) { note(ctx, 'village card: ' + e.message); }
    if (COURT()) { try { acted += courtAtFire(P, ctx, tv); } catch (e) { note(ctx, 'court: ' + e.message); } }
  }
  ctx.plSkillHere = {};
  acted += useSkills(P, ctx, kind);
  // A found spot (a cache, a wreck) is worked when you stand at it.
  try {
    const lm = (P.landmarkHereActions() || []).find(c => c.ok !== false);
    if (lm) { P.landmarkAct(lm.poi, lm.id); bump(ctx, 'plLandmarks'); acted++; }
    spotSeen(P, ctx, ctx.plToday, !!lm);
  } catch (e) { note(ctx, 'landmark: ' + e.message); }
  acted += fieldStores(P, ctx);
  const field = !process.env.PL_NOFIELD;
  let hunted = false;
  for (const label of want) {
    // The place's hunting, fishing and foraging choices (fieldChoices.js):
    // the grid's decisions, played as the screen offers them.
    if (field && (label === 'Hunt' || label === 'Stalk')) { if (!hunted) { hunted = true; acted += fieldHunt(P, ctx, turn); } continue; }
    if (field && label === 'Forage') { acted += fieldForage(P, ctx, turn); continue; }
    if (field && label === 'Fish') { acted += fieldFish(P, ctx, turn); continue; }
    for (let t = 0; t < MAX_TRIES; t++) {
      if (P.over() || P.inCombat() || P.part() >= turn) return acted;
      if (monsterOnYou(P)) return acted;
      const a = (P.areaActions() || []).find(x => x.label === label);
      if (!a) break;
      const inv0 = (s.inventory || []).length, kg0 = packKg(s);
      if (!P.areaPrepare(a.cx, a.cy)) break;
      const r = P.areaDo(a.cx, a.cy, a.raw || a.label);
      if (!r || !r.ok) break;
      acted++; bump(ctx, 'plActions'); bump(ctx, 'plAct_' + label.replace(/\W+/g, ''));
      const got = (s.inventory || []).length !== inv0 || packKg(s) !== kg0;
      if (label === 'Hunt' || label === 'Stalk') { bump(ctx, 'plHuntTry_p' + P.part()); if (got) bump(ctx, 'plHuntGot_p' + P.part()); }
      useSkills(P, ctx, kind); // what the action turned up (an animal bolting, a kill in the pack)
      if (!got) { bump(ctx, 'plEmptyTries'); break; }
      if (label === 'Search' || label === 'Fish') break;
    }
  }
  acted += hearthWood(P, ctx, turn);
  water(P, ctx);
  return acted;
}
// FIREWOOD FOR THE HEARTH (w9 2026-12-27, the lead's order: fuel before a
// freezing night; fuel-ahead.js). The home screen's stores line reads under
// two nights of wood (the game's own hearth warning comes at two): a cold
// hall is coming on the next night that freezes. Out at a place with trees,
// the bearer presses Gather fallen ("Firewood") a few times before turning
// home, and at home the branches and logs go in the stash, where the hearth
// burns them (stashHearthWood). PL_NOFIREWOOD=1 is the old bot.
function hearthWood(P, ctx, turn) {
  if (process.env.PL_NOFIREWOOD || !FA.hearthShort(P)) return 0;
  const st = FA.store(ctx), s = P.st().scholar;
  const branches = () => (s.inventory || []).filter(i => i && i.material === 'branch').reduce((t, i) => t + (i.units || 0), 0);
  let n = 0;
  for (let t = 0; t < FA.OUT_GATHERS; t++) {
    if (P.over() || P.inCombat() || P.part() >= turn || monsterOnYou(P)) break;
    const a = (P.areaActions() || []).find(x => x.label === 'Gather fallen');
    if (!a) { if (!t) bump(ctx, 'plFirewoodNoTree'); break; }
    const b0 = branches();
    if (!P.areaPrepare(a.cx, a.cy)) break;
    const r = P.areaDo(a.cx, a.cy, a.raw || a.label);
    if (!r || !r.ok) break;
    const got = branches() - b0;
    if (!(got > 0)) break;
    n++; st.outGathers++; st.outBranches += got;
  }
  if (n) bump(ctx, 'plFirewoodPlaces');
  return n;
}
function stashHearthWood(P, ctx) {
  if (process.env.PL_NOFIREWOOD || !FA.hearthShort(P) || P.over() || P.inCombat() || !P.journeyAtHome()) return 0;
  const st = FA.store(ctx), s = P.st().scholar;
  st.hearthShort++;
  const keep = process.env.AMMO_STOCK === '0' ? {} : ammoKeep(P);
  const count = (mat) => (s.inventory || []).filter(i => i && (i.material === mat || i.itemId === mat || i.id === mat)).reduce((t, i) => t + (i.units || 0), 0);
  let n = 0;
  for (const mat of ['wood', 'branch']) {
    const have = count(mat), give = have - (keep[mat] || 0);
    if (!(give > 0)) continue;
    P.donateMaterial(mat, give);
    const gone = have - count(mat);
    if (gone > 0) { n++; st.stashed++; if (mat === 'wood') st.stashedLogs += gone; else st.stashedBranches += gone; }
  }
  return n;
}
// A hunt, played move by move from the place's choices: read what the
// animal is doing and answer it as a hunter would on the grid. Calm and in
// reach: strike. Calm and out of reach: get downwind if it can smell you,
// else creep. Watching: hold, then creep. It knows you: strike anyway when
// it can be run down (it bolts, you chase it till it is spent), else back
// off. Running: run it down; spent: strike. Under the water: wait. Too much
// animal for bare hands: a blade from the pack in hand, else leave it.
const HUNT_PRESSES = 14;
// A Ready that would leave nothing to strike with (a sling and no stones, a
// bow and no arrows) is not pressed (w6 r6, w10's sling question: the card's
// Ready puts it in hand and stows the blade, and the hunt and the next fight
// are then fought with an empty sling). The player knows what the pack holds.
// PL_READY_BLIND=1 is the old bot.
function readyUsable(P, ctx, c) {
  if (!c || process.env.PL_READY_BLIND === '1') return c;
  const m = /^ready:(\d+):/.exec(c.id);
  if (!m) return c;
  let am = null;
  try { am = P.packAmmo(+m[1]); } catch (e) { note(ctx, 'ready ammo: ' + e.message); return c; }
  if (am && am.have <= 0) { bump(ctx, 'plReadyNoAmmo'); return null; }
  return c;
}
function fieldHunt(P, ctx, turn) {
  const s = P.st().scholar;
  let acted = 0, holds = 0;
  if (!s.animal) return 0;
  bump(ctx, 'plHuntTry_p' + P.part());
  const kg0 = packKg(s);
  for (let i = 0; i < HUNT_PRESSES; i++) {
    if (P.over() || P.inCombat() || P.part() >= turn || monsterOnYou(P) || !s.animal) break;
    const r = (P.fieldRead() || {}).animal;
    if (!r) break;
    const ch = P.fieldChoices() || [];
    const by = id => ch.find(c => c.id === id || c.id.split(':')[0] === id);
    const strike = by('strike');
    const ready = () => ch.filter(c => c.id.split(':')[0] === 'ready').map(c => readyUsable(P, ctx, c)).find(Boolean) || null;
    let pick = null;
    // Too much animal for bare hands: take a blade in hand if the pack has one, else leave it.
    if (strike && /bare hands/.test(strike.promise)) { pick = ready(); if (!pick) break; }
    else if (r.mood === 'hidden') pick = holds++ < 4 ? by('hold') : null;
    else if (r.mood === 'spent') pick = strike || by('chase') || by('walk');
    else if (r.mood === 'running') pick = by('chase') || strike || by('hold');
    else if (r.mood === 'calm') pick = strike || (/smell you/.test((P.fieldRead().wind || {}).word || '') && by('downwind')) || ready() || by('unready') || by('creep') || by('walk');
    else if (r.mood === 'watching') pick = strike || (holds++ < 1 ? by('hold') : null) || by('creep');
    else pick = strike || by('creep') || by('back');
    if (!pick) break;
    const res = P.fieldDo(pick.id);
    bump(ctx, 'plField_' + pick.id.split(':')[0]);
    if (!res || !res.ok) break;
    acted++; bump(ctx, 'plActions');
  }
  acted += carryKill(P, ctx);
  if (packKg(s) > kg0) bump(ctx, 'plHuntGot_p' + P.part());
  return acted;
}
// Forage: stay and work the ground when the place offers it (one choice:
// how long, until the bot's turn home; the sweeps run until then or until
// the safe green is gone,
// decisions-not-grind 2026-12-17); otherwise the patch the place's choices
// put first (named plants you know before unfamiliar green), until it gives
// nothing or the day turns.
function fieldForage(P, ctx, turn) {
  const s = P.st().scholar;
  let acted = 0;
  if (!(P.over() || P.inCombat() || P.part() >= turn || P.standoffRead())) {
    // stay until the bot's own turn home: the length that ends there
    const want = Math.min(2, turn - P.part());
    const ws = (P.fieldChoices() || []).filter(c => /^work:/.test(c.id));
    const w = ws.find(c => c.id === 'work:' + want) || ws.find(c => c.id === 'work:1');
    if (w) {
      const r = P.fieldDo(w.id);
      bump(ctx, 'plField_work');
      if (r && r.ok) { acted++; bump(ctx, 'plActions'); bump(ctx, 'plAct_Forage'); bump(ctx, 'plWorkSweeps', r.sweeps || 0); }
      // the stay was the decision: what it left is ground to avoid, or no time
      return acted;
    }
  }
  for (let t = 0; t < MAX_TRIES; t++) {
    if (P.over() || P.inCombat() || P.part() >= turn || monsterOnYou(P)) break;
    const pc = (P.fieldChoices() || []).find(c => c.group === 'forage' && /^patch:/.test(c.id) && !c.risky)
      || (P.fieldChoices() || []).find(c => c.group === 'forage' && /^patch:/.test(c.id));
    if (!pc) break;
    const inv0 = (s.inventory || []).length, kg0 = packKg(s);
    const r = P.fieldDo(pc.id);
    bump(ctx, 'plField_patch');
    if (!r || !r.ok) break;
    acted++; bump(ctx, 'plActions'); bump(ctx, 'plAct_Forage');
    if ((s.inventory || []).length === inv0 && packKg(s) === kg0) { bump(ctx, 'plEmptyTries'); break; }
  }
  return acted;
}
// Fishing: cast while the water gives (a cast that brings nothing ends it)
// or until the day turns.
function fieldFish(P, ctx, turn) {
  const s = P.st().scholar;
  let n = 0;
  for (let t = 0; t < MAX_TRIES; t++) {
    if (P.over() || P.inCombat() || P.part() >= turn || monsterOnYou(P)) break;
    const c = (P.fieldChoices() || []).find(x => x.group === 'fish' && /^cast:/.test(x.id));
    if (!c) break;
    const kg0 = packKg(s);
    const r = P.fieldDo(c.id);
    bump(ctx, 'plField_cast');
    if (!r || !r.ok) break;
    n++; bump(ctx, 'plActions'); bump(ctx, 'plAct_Fish');
    // a fish too big for the pack lies on the bank: carry what fits, and go
    if ((P.fieldChoices() || []).some(x => /^kill:/.test(x.id))) { bump(ctx, 'plFishGot'); n += carryKill(P, ctx); break; }
    if (packKg(s) === kg0) { bump(ctx, 'plEmptyTries'); break; }
    bump(ctx, 'plFishGot');
  }
  return n;
}
// A kill too big to carry lies here (killCarry.js): put down what is worth
// less than the meat, take what fits, and mean to tell Haven of the rest. The
// card's own rows, as a player reads them; on a game without the card nothing
// is offered and nothing happens.
function carryKill(P, ctx) {
  let n = 0;
  const row = id => (P.fieldChoices() || []).find(c => c.id === id && c.ok !== false);
  for (const id of ['kill:drop', 'kill:drop', 'kill:take', 'kill:tell']) {
    if (P.over() || P.inCombat() || monsterOnYou(P)) break;
    if (!row(id)) continue;
    const r = P.fieldDo(id);
    bump(ctx, 'plKill_' + id.split(':')[1]);
    if (r && r.ok) { n++; bump(ctx, 'plActions'); }
  }
  return n;
}
function packKg(s) { let k = 0; for (const i of (s.inventory || [])) k += (i && (i.kg || 0) * (i.units || 1)) || 0; return Math.round(k * 10) / 10; }

// Held ground on the dawn screen (C10): a plan whose end is known held
// ground ("..., held") or whose route note says "Held on the way" is the
// risky choice. Taken only fit and with someone beside you (the place's
// own fight read decides there); otherwise the other plans of the day,
// or another kind of day.
function readsHeldRisky(P, plan) {
  try {
    const t = plan && plan.target;
    if (t && t.held && /, held$/.test(String(t.spot || ''))) return true;
    return /^Held on the way/.test(P.heldRouteNote(plan) || '');
  } catch (e) { return false; }
}
function heldReady(P) {
  const s = P.st().scholar || {}, v = P.st().village || {};
  return (s.health || 0) >= 85 && (v.party || []).length >= 1;
}
// Food first: a held prize whose take said no kcal (food you cannot read)
// feeds nobody at the fire; with the pantry short, only a held prize known
// to be food is worth the day.
function heldFoodPlan(P, ctx, pl, short) {
  const t = pl && pl.target;
  if (!t || !t.held) return true;
  const known = (ctx.plHeldFood || {})[t.held];
  return short ? known === true : known !== false;
}
// Where one of ours fell (w9 2026-12-24, from w8's 79906 and 79915: six
// bearers in a row, fed and whole, hunted the same ground one step from
// Haven and died to the same big cat, out with 4, 6 and 7 companions, so a
// bigger party was no answer). A hunt does not cross or end on ground whose
// newest known story is a death. It opens again when a kill of what killed
// them is known since, or someone has since walked it and come home with
// nothing to tell. Time alone does not open it. Like the route's own risk
// reading (the dawn row's worst over the path), every tile of the way counts,
// and no other tile. A fall to the body's own wants (hunger, thirst,
// sickness, the night) says nothing about the ground.
// Only what the player is shown (the lead, 2026-12-24):
//   - the fall: the fallen card (place, day, and what killed them: the
//     lineage cause, game.state.lastFall);
//   - a bearer brought home: "That night, they bring X home" (recoverBearer;
//     its 'body' account, bearer true). A body found on a walk is not drawn
//     by the play loop, so it is not read;
//   - met, fought or hurt there since: the encounter's own card, as it
//     happened (placeAccounts);
//   - walked it since and came home: the bearer's own day out (the place's
//     record lastDay, read, never opened);
//   - the killer taken there since: the hunt's own haul, or a hunter's
//     telling at the fire (placeGains, heard). The village's kill log
//     (waveKillLog) is telemetry the play loop never shows, so it is not
//     read.
// PL_FALLHUNT=1 is the old bot, for the A/B.
const BODY_CAUSE = /starv|dehydrat|thirst|sick|night|wound|bleed|cold|heat|freez|poison|old age|exhaust/i;
const DANGER = { met: 1, fought: 1, hurt: 1 };
function noteFall(P, ctx) {
  const lf = P.st().lastFall;
  if (!lf) return;
  const falls = ctx.plFalls || (ctx.plFalls = []);
  if (falls.some(f => f.n === lf.n)) return;
  let cause = '';
  try { const lin = P.game.lineage ? P.game.lineage() : []; cause = String((lin[lin.length - 1] || {}).cause || ''); } catch (e) { console.warn('[playloop] fall cause', e && e.message); }
  falls.push({ n: lf.n, x: lf.x, y: lf.y, day: lf.day, cause });
}
const beastName = s => String(s || '').toLowerCase().replace(/^(the|an?)\s+/, '').replace(/\.+$/, '').trim();
// Is this tile closed? The newest thing Haven knows of it decides.
function groundClosed(P, ctx, x, y) {
  const st = P.st();
  const deaths = (ctx.plFalls || []).filter(f => f.x === x && f.y === y && f.cause && !BODY_CAUSE.test(f.cause)).map(f => ({ day: f.day, killer: beastName(f.cause) }));
  let acc = [];
  try { acc = P.placeAccounts(x, y) || []; } catch (e) { console.warn('[playloop] fall accounts', e && e.message); }
  for (const a of acc) if (a.kind === 'body' && a.bearer) deaths.push({ day: a.day || 0, killer: '' });
  if (!deaths.length) return false;
  const last = deaths.reduce((m, d) => d.day > m.day || (d.day === m.day && d.killer && !m.killer) ? d : m);
  const killer = last.killer || (deaths.filter(d => d.killer).sort((p, q) => q.day - p.day)[0] || {}).killer || '';
  // A kill of what killed them, known since: a hunt on that ground that
  // brought one home, the bearer's own or told and heard at the fire.
  if (killer) {
    let gains = [];
    try { gains = P.placeGains(x, y) || []; } catch (e) { console.warn('[playloop] fall gains', e && e.message); }
    if (gains.some(g => g.act === 'hunt' && (g.day || 0) >= last.day && g.heard !== false && Object.keys(g.items || {}).some(n => beastName(n).includes(killer)))) return false;
  }
  // Someone walked it since and came home with nothing to tell.
  const r = (st.places || {})[x + ',' + y];
  const back = r && r.lastDay != null ? r.lastDay : null;
  if (back == null || back <= last.day) return true;
  return acc.some(a => DANGER[a.kind] && (a.day || 0) > last.day && (a.day || 0) >= back);
}
function fellThere(P, ctx, plan) {
  if (process.env.PL_FALLHUNT === '1') return false;
  if (!plan) return false;
  noteFall(P, ctx);
  const tiles = (plan.path || []).slice();
  const t = plan.target;
  if (t && t.x != null && !tiles.some(p => p.x === t.x && p.y === t.y)) tiles.push(t);
  return tiles.some(p => groundClosed(P, ctx, p.x, p.y));
}
function safeKind(P, ctx, k) {
  if (!k) return k;
  const st = P.status();
  const short = st.pantryDays == null || st.pantryDays < 3;
  const ready = heldReady(P);
  const fallOk = (kid, pl) => {
    if (kid !== 'hunt' || !fellThere(P, ctx, pl)) return true;
    bump(ctx, 'plFallHuntPassed');
    return false;
  };
  const keepFor = kid => pl => heldFoodPlan(P, ctx, pl, short) && (ready || !readsHeldRisky(P, pl)) && fallOk(kid, pl);
  const keep = keepFor(k.id);
  const plans = k.plans.filter(keep);
  if (plans.length === k.plans.length) return k;
  bump(ctx, 'plHeldPlansPassed', k.plans.length - plans.length);
  if (plans.length) return Object.assign({}, k, { plans });
  for (const id of ['forage', 'hunt', 'explore']) {
    const o = (P.journeyKinds() || []).find(x => x.id === id && x.id !== k.id && x.plans.length);
    const op = o ? o.plans.filter(keepFor(o.id)) : [];
    if (op.length) return Object.assign({}, o, { plans: op });
  }
  return null;
}

// The day out: dawn to home.
// Hurt at dawn (the dawn screen's Health meter, status().health of 100): a
// player rests at Haven rather than walk out, unless the pantry is empty
// (under a day's food) and someone has to go. Before this only the dusk
// outing read health; a guide caught twice was walked out at 20 HP on day 7
// and died (w6, 2026-12-17). REST_HP is set by sim on non-goal seeds
// (evidence/2026-12-17/playloop-rest): on 64 holdouts 40 left the village as
// it was (25 lost of 64 vs 24 never resting), 70 rested too often (33 lost).
// PL_REST_HP overrides it, 0 = never rest.
const REST_HP = 40;
function restAtDawn(P, st) {
  const h = process.env.PL_REST_HP != null ? Number(process.env.PL_REST_HP) : REST_HP;
  const hp = st.health == null ? 100 : st.health;
  const days = st.pantryDays == null ? 0 : st.pantryDays;
  return hp < h && days >= 1;
}
// The quiet woods (game.js evQuietWoods: "Investigate and the morning is
// gone ... Bar the door and you learn nothing. Your call."; w13 offers it as
// the place action "Investigate the quiet woods", "A day-part"). The choice
// is weighed on the flame (lead 2026-12-18: worth it with flame, else bar
// the door): with a fire burning where the bearer stands (nearFire, drawn
// on the board) the pack flinches from it and the bearer learns it
// (investigateQuietWoods' fire branch); without one the pack rushes out of
// the treeline, so the door is barred (the action is not pressed). The
// morning is spent only when the pantry can spare it. PL_QUIET_ANY=1 is the
// old read (fit, fire or not) for an A/B; PL_NOQUIET=1 never investigates.
const QUIET_HP = 70, QUIET_DAYS = 2;
function quietWoods(P, ctx, st) {
  if (process.env.PL_NOQUIET) return false;
  const a = (P.areaActions() || []).find(x => x.label === 'Investigate the quiet woods');
  if (!a) return false;
  bump(ctx, 'plQuietSeen');
  const hp = st.health == null ? 100 : st.health;
  const flame = !!(P.nearFire && P.nearFire());
  const worth = process.env.PL_QUIET_ANY === '1' ? hp >= QUIET_HP : flame;
  if (!worth || (st.pantryDays == null ? 0 : st.pantryDays) < QUIET_DAYS) { bump(ctx, 'plQuietBarred'); if (!flame) bump(ctx, 'plQuietNoFlame'); return false; }
  if (!P.areaPrepare(a.cx, a.cy)) return false;
  const r = P.areaDo(a.cx, a.cy, a.raw || a.label);
  if (r && r.ok) bump(ctx, 'plQuietInvestigated');
  return true;
}
// BURIAL (w9 2026-12-26, the bot's plain rule): someone who said at the
// fire that they would bury their dead, on ground the row called deadly,
// is waiting at the door; the bot goes with them (eveningAsks said so).
function buryWith(P, ctx) {
  const w = (P.nightWord() || []).find(x => x.go && x.go.kind === 'bury');
  if (!w) return false;
  const b = P.burialGoWith(w.go.vid);
  if (!b || !b.ok) return false;
  const plan = P.journeyPlanTo('explore', w.go.target);
  if (!plan) { bump(ctx, 'plBuryNoPlan'); return false; }
  bump(ctx, 'plBuryWith'); bump(ctx, 'plJourneys');
  P.journeyStart(plan);
  ctx.plToday = { kind: 'explore', target: plan.target, heldSign: false };
  continueDay(P, ctx);
  return true;
}
function dayOut(P, ctx) {
  const st = P.status();
  if (restAtDawn(P, st)) { P.journeyStay(); bump(ctx, 'plStayed'); bump(ctx, 'plRestHurt'); return; }
  if (buryWith(P, ctx)) return;
  if (quietWoods(P, ctx, st)) return;
  const k = safeKind(P, ctx, chooseKind(P, ctx, st));
  if (!k) { P.journeyStay(); bump(ctx, 'plStayed'); return; }
  const plan = pickPlan(P, ctx, k);
  bump(ctx, 'plJourneys'); bump(ctx, 'plKind_' + k.id);
  rememberOut(P, ctx, k.id, plan.target);
  P.journeyStart(plan);
  ctx.plToday = { kind: k.id, target: plan.target, heldSign: readsHeldRisky(P, plan) };
  continueDay(P, ctx);
}

// Out at dusk (C4): the evening's "Out after dark", when the pantry is
// short, the bearer is fit and the day's food outing came home empty (one
// whose place gave something is enough for one day; a day spent on the map
// or a visit is not made up in the dark); the night has its own game (and
// monsters).
function duskOut(P, ctx) {
  const st = P.status();
  const days = st.pantryDays == null ? 0 : st.pantryDays;
  if (days >= 3 || (P.st().scholar.health || 0) < 60) return false;
  const out = ctx.plOut, today = (P.st().scholar || {}).day || 0;
  if (!(out && out.day === today && (out.kind === 'forage' || out.kind === 'hunt'))) { bump(ctx, 'plDuskNoFoodDay'); return false; }
  if (outFed(P, out)) { bump(ctx, 'plDuskFed'); return false; }
  const kinds = P.journeyKinds() || [];
  const k = ['hunt', 'forage'].map(id => kinds.find(x => x.id === id && x.plans.length)).find(Boolean);
  if (!k) return false;
  const plan = k.plans[0];
  bump(ctx, 'plDusk'); bump(ctx, 'plDuskKind_' + k.id);
  rememberOut(P, ctx, k.id, plan.target, true);
  P.journeyStart(plan);
  ctx.plToday = { kind: k.id, target: plan.target, dusk: true, heldSign: readsHeldRisky(P, plan) };
  continueDay(P, ctx);
  return true;
}

function continueDay(P, ctx) {
  const today = ctx.plToday;
  if (!today) return;
  let guard = 0;
  while (guard++ < 40 && !P.over()) {
    if (P.inCombat()) { ctx.plLastStop = 'combat'; return; } // the harness plays the fight, then calls us again
    const j = P.st().journey;
    // NO WAY HOME (w13 2026-12-24, AB3 playloop 75903): with no way home
    // the game ends the outward journey and says so. Away with no journey
    // is not home: press "Turn for home" once (the screen's own button,
    // which plans over what hands can cross); if the game still says there
    // is no way, stop pressing and wait where you are. PL_NOWAYHOME=0 is
    // the old reading (no journey = home).
    if (!j && process.env.PL_NOWAYHOME !== '0' && !P.journeyAtHome()) {
      const r0 = P.journeyWalk(true) || {};
      if (r0.stop === 'nohome' || !P.st().journey) {
        if (r0.stop === 'home' || P.journeyAtHome()) { ctx.plLastStop = 'home'; bump(ctx, 'plHome'); finishAtHome(P, ctx); return; }
        bump(ctx, 'plNoWayHome'); ctx.plLastStop = 'nohome'; return;
      }
      continue;
    }
    if (!j) { ctx.plLastStop = 'home'; finishAtHome(P, ctx); return; }
    const h = handleHeld(P, ctx);
    if (h === 'fight' || P.inCombat()) { ctx.plLastStop = 'held-' + h; return; }
    const m = handleMonster(P, ctx);
    if (m === 'fight') { ctx.plLastStop = 'monster-fight'; return; }
    if (m === 'none' || m === 'work') water(P, ctx);
    const atTarget = j.kind !== 'home' && j.at >= j.path.length;
    // Backed off from a drawn monster at the day's place: the place is left
    // unworked (its work is risked only when workBesideReads says so).
    if (m === 'leave' && atTarget && !today.worked) { today.worked = true; bump(ctx, 'plLeftUnworked'); spotSeen(P, ctx, today, false); }
    if (atTarget && !today.worked) {
      today.worked = true;
      workPlace(P, ctx, today.kind);
      if (P.inCombat()) { ctx.plLastStop = 'work-fight'; return; }
    }
    const home = j.kind === 'home' || atTarget || P.part() >= (today.dusk ? 3 : TURN_BACK + 1);
    if (home && sleepOut(P, ctx, j, atTarget)) { ctx.plLastStop = 'slept-out'; return; }
    const r = P.journeyWalk(home);
    if (r.stop === 'home') { ctx.plLastStop = 'home'; bump(ctx, 'plHome'); finishAtHome(P, ctx); return; }
    if (r.stop === 'nohome') { bump(ctx, 'plNoWayHome'); ctx.plLastStop = 'nohome'; return; }
    if (r.stop === 'blocked') {
      const b = r.blocked || {};
      bump(ctx, 'plBlocked'); bump(ctx, 'plBlocked_' + String(b.blockType || 'unknown'));
      // The block card (playloop.js blockCard): "Clear it / Bridge it /
      // Scramble across" only where it draws one (blockOffered), and "Turn
      // for home". What it offers is pressed once (a fallen tree, then the
      // next); a block it offers nothing for (a fast creek, no wood, no
      // swimmer) is turned from at once. Turn for home keeps a home path
      // already walked (journeys.js journeyWalk does not re-plan a home
      // journey; reported 2026-12-18), so a home path into a creek is
      // pressed twice and then the turn ends rather than spinning.
      const bk = (b.x ?? b.tx) + ',' + (b.y ?? b.ty), cl = (today.cleared = today.cleared || {});
      const offered = blockOffered(P, b);
      if (offered && !cl[bk]) { cl[bk] = 1; P.clearBlockage(b.x ?? b.tx, b.y ?? b.ty); continue; }
      if (!offered && !cl[bk]) bump(ctx, 'plBlockNoOffer');
      cl[bk] = cl[bk] || 1;
      if (cl[bk]++ < 3) { P.journeyWalk(true); continue; }
      bump(ctx, 'plStuckBlocked'); bump(ctx, 'plStuckBlocked_' + String(b.blockType || 'unknown') + (j.kind === 'home' ? '_home' : ''));
      ctx.plLastStop = 'blocked'; return;
    }
    if (r.stop === 'interrupted') {
      // Caught turning to go, and no fight came of it: a titan's fight is
      // refused without a muster (titans.js no_solo_titans), so it stands
      // there cutting you off. Counted; reported 2026-12-18.
      if (r.interrupted === 'combat') { if (!P.inCombat()) bump(ctx, 'plCaughtNoFight'); ctx.plLastStop = 'walk-combat'; return; }
      bump(ctx, 'plInterrupted'); bump(ctx, 'plInt_' + String(r.interrupted || 'none').replace(/\W+/g, ''));
      if (r.interrupted === 'lost') { P.journeyWalk(true); continue; }
      // Watched and the way out blocked ("Reach the edge first", "No way
      // out from here"): the place's own moves, as a player would, before
      // anything passes time beside it. At most AWAY_TRIES here.
      if (r.interrupted === 'watched') {
        const aw = today.away || (today.away = {});
        const key = P.st().scholar.day + ':' + P.part() + ':' + j.at;
        aw[key] = (aw[key] || 0) + 1;
        if (aw[key] <= AWAY_TRIES && getAway(P, ctx)) { if (P.inCombat()) return; continue; }
        bump(ctx, 'plWatchedStuck');
      }
      ctx.plLastStop = 'interrupted-' + r.interrupted;
      return;
    }
    if (r.stop === 'encounter') bump(ctx, 'plEncounterStop');
    if (r.stop === 'encounter' && meetTrouble(P, ctx)) { ctx.plLastStop = 'trouble'; return; }
    if (r.stop === 'contest' || r.stop === 'encounter') { ctx.plLastStop = r.stop; return; } // the harness answers it
    if (r.stop === 'monster') continue;
  }
  ctx.plLastStop = 'guard';
}

// A night out (C4; lead 2026-12-28: the bot never played the night). Past
// dusk with home still two legs or more away, a sensible player sleeps where
// they stand rather than walk the dark: the place's own "Sleep here / by the
// fire / in the tent" (journeys.js nightOutRead, nightOutDo), read first as
// the row reads. Not on a freezing night without a fire or a tent, not
// running on empty, not hurt below SLEEPOUT_HP, not with a monster shown;
// "eat and drink first" is done first (the self bar's Eat, the pack's
// Drink). Morning: the journey home goes on. PL_NOSLEEPOUT=1 is the A/B arm.
const SLEEPOUT_LEGS = 2, SLEEPOUT_HP = 40;
function legsHome(P, j, atTarget) {
  if (!j || !j.path) return 0;
  if (j.kind === 'home') return Math.max(0, j.path.length - (j.at || 0));
  return atTarget ? j.path.length : (j.at || 0);
}
function sleepOut(P, ctx, j, atTarget) {
  if (process.env.PL_NOSLEEPOUT || P.part() < 3) return false;
  bump(ctx, 'plOutAtDusk'); // opportunity: deciding the way home past dusk, away
  if (shownMonster(P)) return false;
  let r = P.nightOutRead();
  if (!r || !r.ok) return false;
  bump(ctx, 'plNightOutSeen');
  if (legsHome(P, j, atTarget) < SLEEPOUT_LEGS) { bump(ctx, 'plNightOutNear'); return false; }
  if ((P.st().scholar.health || 0) < SLEEPOUT_HP) { bump(ctx, 'plNightOutHurt'); return false; }
  if (/eat and drink first|running on empty/.test(r.warnShort || '')) { eatIfHungry(P, ctx); water(P, ctx); r = P.nightOutRead(); if (!r || !r.ok) return false; }
  const warm = /fire|tent/i.test(String(r.name || ''));
  if (/running on empty/.test(r.warnShort || '') || (/freezing/.test(r.warnShort || '') && !warm)) { bump(ctx, 'plNightOutRefused'); return false; }
  const d = P.nightOutDo();
  if (!d || !d.ok) { bump(ctx, 'plNightOutFailed'); return false; }
  bump(ctx, 'plNightOut'); bump(ctx, 'plNightOut_' + (warm ? (/tent/i.test(r.name) ? 'tent' : 'fire') : 'rough'));
  return true;
}
// Trouble that will not go around (journeys.js troubleRead/troubleDo): the
// trouble card's choices. A feast's scavenger is left to the watch (the
// feast stays in you); anything else is faced, as the card's only choice.
// PL_NOTROUBLE=1 leaves it to the harness, as before.
function meetTrouble(P, ctx) {
  if (process.env.PL_NOTROUBLE) return false;
  const t = P.troubleRead();
  if (!t) return false;
  const pick = t.choices.find(c => c.id === 'driveoff') || t.choices.find(c => c.id === 'face');
  if (!pick) return false;
  bump(ctx, 'plTrouble'); bump(ctx, 'plTrouble_' + t.kind + '_' + pick.id);
  const r = P.troubleDo(pick.id);
  return !!(r && r.ok);
}

// Watched and unable to leave (C10 round 5): before this the bot ended its
// turn there, and the harness's waits passed the rest of the day in the
// monster's sight (on held ground the holder then attacked, and the day ran
// into the night out there: 3.4 such stops a run with held ground, 2.1
// without; evidence/2026-12-16/held-places round 5). The place screen offers
// its own moves (standoff.js): into cover, lie low, back off. A player takes
// one; so does the bot, in that order, then walks on.
// PLAYLOOP_GETAWAY=0 turns it off (the A/B arm).
const AWAY_TRIES = 3;
function getAway(P, ctx) {
  if (process.env.PLAYLOOP_GETAWAY === '0') return false;
  const sd = shownMonster(P);
  if (!sd) return false;
  const have = (sd.moves || []).map(m => m && m.id);
  const id = ['cover', 'low', 'back'].find(x => have.includes(x));
  if (!id) return false;
  bump(ctx, 'plGetAway'); bump(ctx, 'plGetAway_' + id);
  P.standoffMove(id);
  if (P.inCombat()) bump(ctx, 'plGetAwayFight');
  return true;
}

// Found gear (review 2026-12-17: about 5.6 weapons and pieces of armour
// lay unworn in the pack at a run's end; the pack sheet's Equip and Wear
// were never pressed). Pressed as a person uses them: a weapon or a piece
// of armour goes on when its slot is empty or it is the better piece for
// this person (equipment.js equipScore with the bearer's own temperament,
// the rule autoEquip uses for every villager); an accessory into a free
// accessory slot; keepsakes as capable wears them (bond grows only while
// worn). PL_NOGEAR=1 is the A/B arm.
function wearGear(P, ctx) {
  if (process.env.PL_NOGEAR || P.over() || P.inCombat()) return 0;
  const E = P.equipment();
  if (!E) return 0;
  const s = P.st().scholar, defs = P.itemDefs(), pers = P.personality();
  let n = 0;
  for (let guard = 0; guard < 8; guard++) {
    const eq = s.equipped || {};
    let best = null;
    (s.inventory || []).forEach((it, idx) => {
      const def = P.itemDef(it);
      if (!def || (it.units || 1) <= 0) return;
      if (def.class === 'weapon' && def.weapon || def.armor) {
        const slot = E.slotForItem(def);
        if (!slot) return;
        // A bow with no arrows (a sling with no stones) is not taken up,
        // and one in hand gives way to anything that strikes (the pack
        // sheet counts the ammo; ammo-stock.js). PL_GEAR_BLIND=1: old bot.
        const blind = process.env.PL_GEAR_BLIND === '1';
        if (!blind && def.weapon && !AMMO.loaded(P.game, def.weapon)) return;
        const sc = E.equipScore(def.id, slot, pers, defs);
        const cur = eq[slot];
        const curDef = cur && P.itemDef(cur);
        const was = !cur ? 0 : (!blind && curDef && curDef.weapon && !AMMO.loaded(P.game, curDef.weapon)) ? 0 : E.equipScore(cur.itemId, slot, pers, defs);
        if (sc > 0 && sc > was && (!best || sc - was > best.gain)) best = { idx, slot, gain: sc - was, acc: false };
      } else if (/^acc[1-4]?$/.test(def.slot || '') && ['acc1', 'acc2', 'acc3', 'acc4'].some(k => !eq[k]) && !best) best = { idx, acc: true, gain: 0 };
    });
    if (!best) break;
    const before = JSON.stringify(s.equipped || {});
    if (best.acc) P.equipAccessory(best.idx); else P.equip(best.idx, best.slot);
    if (JSON.stringify(s.equipped || {}) === before) { bump(ctx, 'plGearRefused'); break; }
    n++; bump(ctx, 'plGearWorn');
  }
  try { P.wearKeepsakes(ctx); } catch (e) { note(ctx, 'keepsakes: ' + e.message); }
  return n;
}

// Home: the counter, a meal, the fire.
// What the block card offers besides Turn for home (src/js/playloop.js
// blockCard): clearing a fallen tree or rubble, scrambling across a washed-
// out bank, or bridging a creek with four wood in the pack.
// The card reads game.js blockCrossing (w13 2026-12-24), so the bot reads
// the same: what it says can be crossed is what the card offers.
const CLEARABLE = { fallen_tree: 1, rubble: 1, washed_out: 1 };
const BRIDGE_WOOD = 4;
function blockOffered(P, b) {
  if (!b) return false;
  if (P.blockCrossing && P.game && typeof P.game.blockCrossing === 'function') {
    const c = P.blockCrossing(b.x ?? b.tx, b.y ?? b.ty, undefined, undefined, { anySide: true });
    return !!(c && c.can);
  }
  if (CLEARABLE[b.blockType]) return true;
  return b.blockType === 'creek' && (P.woodCount ? P.woodCount() : 0) >= BRIDGE_WOOD;
}
function finishAtHome(P, ctx) {
  ctx.plToday = null;
  ctx.plSkillHere = {};
  wearGear(P, ctx);
  useSkills(P, ctx, 'home');
  counterHome(P, ctx);
  stashHome(P, ctx);
  stashHearthWood(P, ctx);
}
// Home with the pack chip past half: the pack's materials (sticks,
// branches, bark, vine, fibre) go into the hall's stash with the pack
// sheet's Stash, heaviest first, until it reads under half. Before
// 2026-12-18 the bot never stashed them: a forager's pickings piled up
// until the bearer strained under 27 of 28 kg (seed 35007), every walk
// cost double, and a Herald could cut them off at a place's edge.
const STASH_FRAC = 0.5;
function stashHome(P, ctx) {
  const st = P.status() || {};
  let kg = st.packKg || 0;
  const cap = st.packCap || 0;
  if (!cap || kg < cap * STASH_FRAC) return 0;
  const inv = (P.st().scholar || {}).inventory || [];
  // The rounds for a weapon in the pack stay in the pack (ammo-stock.js):
  // the sling's stones, and for a bow or crossbow whose recipe names its
  // materials, the stick, stone and fiber the next arrows are made from.
  const keep = process.env.AMMO_STOCK === '0' ? {} : ammoKeep(P);
  // One Stash per material: the stash counts a material across the pack.
  const by = {};
  for (const it of inv) {
    if (!it || !it.material || it.bonded) continue;
    const x = by[it.material] || (by[it.material] = { mat: it.material, units: 0, w: 0 });
    x.units += it.units || 1; x.w += (it.kg || 0.1) * (it.units || 1);
  }
  // Only the surplus over what is kept back is offered.
  for (const x of Object.values(by)) {
    const k = Math.min(keep[x.mat] || 0, x.units);
    if (!k) continue;
    bump(ctx, 'plStashKeptAmmo');
    x.w *= (x.units - k) / x.units; x.units -= k;
    if (x.units <= 0) delete by[x.mat];
  }
  const rows = Object.values(by).sort((a, b) => b.w - a.w);
  let n = 0;
  for (const x of rows) {
    if (kg < cap * STASH_FRAC) break;
    // A material the Stash refused once (bone: the stash keeps no place
    // for it, w13's audit, 120 presses) is not offered again (plStashSkip).
    // PL_STASH_REPRESS=1 is the old bot.
    const refused = ctx.plStashNo || (ctx.plStashNo = {});
    if (refused[x.mat] && process.env.PL_STASH_REPRESS !== '1') { bump(ctx, 'plStashSkip'); continue; }
    const k0 = (P.status() || {}).packKg || 0;
    P.donateMaterial(x.mat, x.units);
    const k1 = (P.status() || {}).packKg || 0;
    if (k1 >= k0) { bump(ctx, 'plStashRefused'); refused[x.mat] = 1; continue; }
    kg = k1; n++;
  }
  if (n) { bump(ctx, 'plStashHome'); ctx.plStashRows = (ctx.plStashRows || 0) + n; }
  return n;
}
// The materials kept back from the Stash for the weapons' ammo: two
// fights' worth of stones, or two makes' worth of a known recipe's materials.
function ammoKeep(P) {
  const keep = {}, G = P.game;
  if (!G || !G.state) return keep; // a surface with no game behind it holds no weapons to keep for
  for (const am of AMMO.ammoNeeds(G)) {
    const r = ((G.data && G.data.recipes) || []).find(x => x.id === am);
    if (!r) keep[am] = Math.max(keep[am] || 0, 2 * AMMO.AMMO_WANT);
    else if (((((G.state.codex || {}).recipes || {})[am]) || {}).level >= 2) for (const [m, n] of Object.entries(r.materials || {})) keep[m] = Math.max(keep[m] || 0, 2 * n);
  }
  return keep;
}
// At home, before the day and after it: the pack's ranged weapons get their
// ammo from the stash or the Craft row (ammo-stock.js), then the hand is
// worn again so an empty bow does not stay in it.
function homeAmmo(Game, P, ctx) {
  if (process.env.AMMO_STOCK === '0' || P.over() || P.inCombat()) return 0;
  let n = 0;
  try { n = AMMO.stockAmmo(Game, ctx, P); } catch (e) { note(ctx, 'ammo: ' + e.message); }
  if (n) bump(ctx, 'plAmmoStocked');
  wearGear(P, ctx);
  return n;
}
// The counter, by what the village needs (w13, 2026-12-17: 79% of home
// picks were "Into the pantry", most of them pressed again after the
// pantry refused it; w6 probe, 32 runs: 16,361 counter presses, 11,363 of
// them put-aways, and only 5,556 changed the counter or pantry): raw food is made food first; unknown monster flesh is
// tested when the pantry is short (food Haven may need); finished food goes
// to the pantry, and when the pantry will not take it the bearer packs
// road food if the pack is light. A press that changes nothing is not
// pressed again: the bot moves on, as a player does.
function counterHome(P, ctx) {
  const H = havenView(P);
  const day = (P.st().scholar || {}).day || 0;
  for (let i = 0; i < 16 && !P.over(); i++) {
    const c = P.counterOptions();
    if (!c) break;
    // A blocked choice is shown with its reason but cannot be pressed (the
    // screen disables it), so the bot never picks one.
    const open = (c.options || []).filter(o => !o.blocked);
    const by = v => open.find(o => o.verb === v);
    // Q34 (agent decision 2026-12-16): with the season about to turn (the
    // dawn and the fire say so), meat is smoked for keeping, not cooked.
    const winter = !!P.hardSeasonAhead();
    const refused = ctx.putawayRefusedDay === day;
    const packKcal = ((P.st().scholar || {}).inventory || []).reduce((t, it) => t + (it && !it.needsCooking && (it.kcalEach || 0) > 0 ? (it.kcalEach || 0) * (it.units || 1) : 0), 0);
    const road = refused && packKcal < PACK_ROAD_KCAL ? (c.batch || []).find(o => o.verb === 'packfood') : null;
    const own = NOFOODCALLS('counter'); // the neglectful player's own hands only
    const pick = by('clean') || (!own && by('askclean')) || (!own && winter && (by('smoke') || by('asksmoke'))) || by('cook') || by('shell') || (!own && by('sortask')) || by('sort') || by('test')
      || (H.days < AFFORD_DAYS && by('meattest')) || (!refused && c.putAway) || road;
    if (!pick) break;
    if (pick.blocked) bump(ctx, 'plCounterBlocked');
    const before = JSON.stringify(c.options.map(o => o.verb)) + c.idx + (c.more || 0);
    const stash0 = stashKey(P);
    P.counterDo(pick.verb, pick.idx, pick.vid);
    bump(ctx, 'plCounter'); bump(ctx, 'plCounter_' + pick.verb);
    const changed = stashKey(P) !== stash0;
    if (changed) bump(ctx, 'plCounterChanged');
    if (pick.verb === 'putaway' && !changed) { ctx.putawayRefusedDay = day; bump(ctx, 'plPutawayRefused'); continue; }
    const after = P.counterOptions();
    if (!changed && after && JSON.stringify(after.options.map(o => o.verb)) + after.idx + (after.more || 0) === before) break;
  }
}

// What is on the counter and in the pantry, to tell a press that did
// something from one that did nothing.
function stashKey(P) {
  const st = P.st(), v = st.village || {};
  return JSON.stringify([((st.scholar && st.scholar.prepStash) || []).map(i => [i.name, i.units, i.foodState]), (v.pantry || []).length]);
}

// Thirst: drink here if this place has water, else from a bottle; top up
// the bottles wherever there is water.
const DRY_WELL_BOTTLES = 6;
function water(P, ctx) {
  const s = P.st().scholar;
  if (P.inCombat() || P.over()) return;
  const acts = () => P.areaActions() || [];
  if ((s.hydration ?? 100) < 75) {
    const d = acts().find(x => x.label === 'Drink');
    if (d && P.areaPrepare(d.cx, d.cy)) { P.areaDo(d.cx, d.cy, d.raw || d.label); bump(ctx, 'plDrinks'); }
    else if ((s.hydration ?? 100) < 55 && (s.water || []).length) { P.drinkWater(); bump(ctx, 'plBottleDrinks'); }
  }
  // THIRSTY AT HAVEN BY DAY (w12 2026-12-26, the lead's check): the
  // cistern's unboiled creek water, by the bedtime rule's own mark (Water
  // under 30, no bottles left), whenever the stores' row offers it, not only
  // at bedtime: a sensible player does not wait for dark at 0. PL_NOCREEK=1
  // is the arm without creek water at all; PL_NODAYCREEK=1 keeps it to bedtime.
  if (!process.env.PL_NOCREEK && !process.env.PL_NODAYCREEK && (s.hydration ?? 100) < 30 && !(s.water || []).length) {
    let row = null;
    try { row = (P.havenGatherings() || []).find(x => x.id === 'creekdrink' && x.ok !== false); } catch (e) { console.warn('[playloop bot] day creek row', e && e.message); }
    if (row) { const r = P.havenGatherDo('creekdrink'); bump(ctx, r && r.ok ? 'plDayCreekDrinks' : 'plCreekRefused'); }
  }
  // Haven's well dry (the header's days of water: the cistern's clean side
  // under a day's cup a mouth), the bottles are the bearer's water at home
  // too: fill DRY_WELL_BOTTLES (w6 2026-12-18; the play loop has no Boil, so
  // the creek's risky water is drunk at bedtime when the meter is near empty).
  const vv = P.st().village || {};
  const dry = ((vv.water || {}).clean || 0) < (vv.roster || []).length * 2;
  const want = dry && !process.env.PL_NODRYFILL ? DRY_WELL_BOTTLES : 3;
  for (let i = 0; i < want && (s.water || []).length < want; i++) {
    const w = acts().find(x => x.label === 'Fill water (1L)');
    const n0 = (s.water || []).length;
    if (!w || !P.areaPrepare(w.cx, w.cy)) break;
    P.areaDo(w.cx, w.cy, w.raw || w.label);
    if ((s.water || []).length === n0) break;
    bump(ctx, 'plWater');
  }
}

// The garden card: harvest, cast, tend, sow, and beds: two to start, then
// as many as Haven allows once a harvest has come in (the garden has paid).
// Whether the beds need anything (read from the status, which the card
// shows inside or out): ripe, untended, empty with seed, or room for a bed.
const bedTarget = (gs, ctx) => Math.min((ctx && ctx.plGarden_harvest) ? gs.capacity : 2, gs.capacity);
// A seed the card itself names as worth sowing with garden magic (sowMagic,
// its Sow note "Best: <seed>, ... with <who> magic"), though its plain
// growth is a long wait: under a light in the cold, magic is how it grows.
// The note is on the card outside; inside, sowMagic alone is reason to step
// out (gardenWork). The old bot (PL_NOGLAZE=1) sowed only seeds with no long wait.
const magicSeed = gc => {
  if (process.env.PL_NOGLAZE || !gc.sowMagic) return null;
  const note = ((gc.choices || []).find(c => c.id === 'sow') || {}).note || '';
  const m = /^Best: (.+?), a harvest worth/.exec(note);
  return m ? (gc.seeds.find(o => !o.notFood && o.name === m[1]) || null) : null;
};
const sowable = gc => gc.seeds.find(o => !o.notFood && !o.longWait) || magicSeed(gc);
// THE LIGHT (field lane, 2026-12-29): in the cold the card's own line says
// "Glaze a light first" when garden magic is known and no bed is under glass
// (gardenOutlook). A player who reads it gives the day's work to the light
// (the build step's Glaze option, one press: a resident finishes it, and
// while they do, or once it stands, the card offers no light to press).
// PL_NOGLAZE=1 is the old bot, which never pressed it.
const glazeWanted = gc => !process.env.PL_NOGLAZE && !!(gc && gc.outlook && /Glaze a light first/.test(gc.outlook.say || ''));
function gardenWork(P, ctx) {
  const gc = P.gardenChoices(), s = P.st().scholar;
  if (!gc) return false;
  const gs = gc.status;
  return !!(gs.ripe || gs.needsTend || (gs.empty && (sowable(gc) || (!process.env.PL_NOGLAZE && gc.sowMagic))) || (gs.dead && (s.kcal || 0) > 400) || (gs.count < bedTarget(gs, ctx) && (s.kcal || 0) > 900)
    || gc.choices.some(c => c.id === 'cultivate' && c.ok) || glazeWanted(gc));
}

function garden(P, ctx) {
  let wentOut = false;
  for (let i = 0; i < 6 && !P.over(); i++) {
    const gc = P.gardenChoices();
    if (!gc) break;
    // The new bed is built from the garden's build step (gardenBuildStep):
    // its own row when the bed is all there is to build, else an option.
    const build = gc.choices.find(c => c.id === 'build');
    const ok = id => gc.choices.find(c => c.id === id && c.ok) || (build && (build.options || []).find(c => c.id === id && c.ok));
    const s = P.st().scholar;
    let did = null;
    if (ok('outside')) {
      // Only step out when there is garden work to do out there.
      if (!gardenWork(P, ctx)) break;
      P.gardenDo('outside'); wentOut = true; continue;
    }
    if (ok('harvest')) did = P.gardenDo('harvest') !== undefined && 'harvest';
    else if (ok('cultivate')) did = P.gardenDo('cultivate') && 'cultivate';
    else if (ok('tend')) did = (P.gardenDo('tend'), 'tend');
    else if (ok('sow') && sowable(gc)) did = (P.gardenDo('seed', sowable(gc).pid), 'sow');
    else if (ok('reclaim') && (s.kcal || 0) > 400) did = (P.gardenDo('reclaim'), 'reclaim');
    else if (ok('make') && gc.status.count < bedTarget(gc.status, ctx) && (s.kcal || 0) > 900) did = (P.gardenDo(build ? 'build' : 'make', build ? 'make' : undefined), 'make');
    else if (ok('glaze') && glazeWanted(gc)) did = P.gardenDo(build ? 'build' : 'glaze', build ? 'glaze' : undefined) && 'glaze';
    if (!did) break;
    bump(ctx, 'plGarden'); bump(ctx, 'plGarden_' + did);
  }
  // A crop outlives days away only with a caretaker: ask the one who knows
  // the most plants, once there is a bed and none keeps it.
  const gk = P.gardenChoices();
  if (!process.env.PL_NOKEEPER && !NOFOODCALLS('keeper') && gk && gk.status.count && !gk.keeper && (gk.keepers || []).length) {
    if (P.gardenDo('keeper', gk.keepers[0].vid)) bump(ctx, 'plGardenKeeper');
  }
  // The garden card's close walks back into the hall (the pantry is there).
  if (wentOut && !P.st().scholar.insideHaven) { P.gardenDo('inside'); bump(ctx, 'plGardenBackIn'); }
}

// "Something changed in you": the System's offer card is drawn over every
// screen, the play loop's included, until one is taken. Capable's scoring
// chooses, as it does the contest cards (the offers lean on who the person
// is: their old trade's paths). Without this the bot never held a System
// ability (evidence/2026-12-15/diversity).
// The first-knack sheet: modal at the start, so a player names one before
// anything else (knack-sheet.js reads what the sheet shows). PL_NOKNACK=1 is
// the old bot, which never answered it (measured, evidence/2026-12-23/bots).
function answerKnack(P, ctx) {
  if (process.env.PL_NOKNACK || !P.knackDue()) return;
  const c = KS.pickKnack(P.liveKnackChoices());
  if (!c) return;
  P.chooseKnack(c.id);
  if (P.st().scholar.knackChosen) bump(ctx, 'plKnackChosen');
}
// The depth choice, by what the cards say and what the days have been
// (depth-choice.js). The fight-averse arm takes the quieter card.
function answerGrowth(P, ctx) {
  answerDepth({ state: P.st(), status: P.status, inCombat: P.inCombat, chooseEvolution: P.chooseEvolution }, ctx, averse(ctx) ? 'fightaverse' : 'playloop');
}
function answerOffer(Game, P, ctx) {
  const ch = P.st().scholar.abilityChoices;
  if (!ch || !ch.length) return;
  bump(ctx, 'plOffersSeen');
  chooseOffers(Game, ctx);
  if (!P.st().scholar.abilityChoices) bump(ctx, 'plOffersTaken');
}

// Haven's duties: the play loop's own people card is where a player asks
// someone to fish, cook, work the deadfalls or fetch water (havenLife.js
// havenPersonActs 'ask', "Ask for help", with the trust line a player meets:
// "I don't take orders from strangers"). Competent's counterPlay (without
// the beds, which the play loop works itself) and workWater choose who and
// what; every one of their asks goes through that card (askThroughCard),
// not the engine's assignTask. PL_STAFF_DIRECT=1 is the old direct route,
// kept to measure the fold (evidence/2026-12-17/staff-ask). Without
// it the play-loop village stood on wood/water/stone and starved: villages
// lost by day 90 on non-goal seeds 9101-9116, 13/16 without and 6/16 with
// (with w12's Haven evening; evidence/2026-12-16/playloop-staffing).
// PL_NOSTAFF=1 is the counterfactual arm.
// PL_NOFOODCALLS=1 (pressure D, 2026-12-18): the neglectful player. Haven's
// food is left to its people: no food asks (fish, cook, deadfalls), no
// rations when the bins are empty, no bigger bins. Water and everything else
// stay. The paired panel against the default asks whether the player's food
// decisions move Haven's famine losses (PRESSURE-PROPOSAL.md D, F).
// 2026-12-24 (lead's ruling: the arm answers no food decision at all): it
// also endures every relief card plain (triage spends 800 kcal of Haven's
// food), asks nobody in the evening or at the counter to get, clean or keep
// food, smokes nothing for the lean weeks, appoints no garden caretaker,
// shares no meal, calls no feast, takes no offered food, asks no link or
// league for any, calls in no food debt, and sends nobody away for eating.
// What it still does: its own work with its own hands (its trips, its beds,
// its cooking, its own Feed row), and every card with no food in it.
// Haven's food asked for from outside is a food decision too (lead,
// 2026-12-24): a beg, a tribute, a demand at the treeline, the System's
// favor, a debt paid in food and an errand for food lapse unanswered
// (plFoodLapse_*), and it promises nobody food. What follows is part of not
// deciding: a tribute that lapses feeds that village's resolve to raid.
// PL_FOODOFF=give,feast (measurement only) switches off one kind at a time,
// by the names passed to NOFOODCALLS below.
// goals-probe.js watchFood counts every food decision answered (foodAnswers).
// PL_PUTBY_NO=1 (measurement only): the attentive player who answers the
// season's put-by with "Hands to other work" and nothing else changed.
// The goals probe's nofood arm (part D, goal food-decisions-matter) is this
// player: the policy plays it (honorsArms) and hears it on ctx.arm.
const NOFOODCALLS = (kind) => !!process.env.PL_NOFOODCALLS || ((playloop.lastCtx || {}).arm === 'nofood')
  || (!!process.env.PL_FOODOFF && !!kind && process.env.PL_FOODOFF.split(',').includes(kind));
// Cards that ask for Haven's food, and the favours that are food.
const FOOD_ASKED = ['beg', 'aidbeg', 'favor', 'tribute', 'tributeweek', 'raiddef', 'justice'];
const FOOD_FAVORS = ['food_share', 'forage_help'];
const foodLapse = (ctx, kind) => { bump(ctx, 'plFoodLapse_' + kind); return null; };
// A person's open favour is about food: the arm neither promises nor does it.
function foodFavorHeld(G, vid) {
  if (!NOFOODCALLS('promise')) return false;
  const c = G && G.convoGet ? G.convoGet(vid) : null;
  return FOOD_FAVORS.includes((((c || {}).want || {}).favor || {}).kind);
}
const { readMoot } = require('./moot-wait');
const foodPromise = id => id === 'dlg:commit' || id === 'dlg:favor_action';
function staffHaven(Game, P, ctx) {
  if (process.env.PL_NOSTAFF || P.over() || P.inCombat()) return;
  if (NOFOODCALLS('staff')) { try { workWater(askThroughCard(Game, P, ctx), ctx); } catch (e) { note(ctx, 'staff water: ' + e.message); } return; }
  const k = () => (ctx.cookStaffed || 0) + (ctx.fishStaffed || 0);
  const b = k();
  const G = process.env.PL_STAFF_DIRECT ? Game : askThroughCard(Game, P, ctx);
  // With the ask card's food figures (w5 2026-12-25, the lead's order) this bot
  // reads them too: who is asked, moved or sent back is competent's
  // staffFoodByRead. The evening's extra hands stay until the stores hold
  // twice FOOD_ASK_DAYS, then the crew is the size competent wants. A version
  // with no card (or COMPETENT_ASK_READ=0) is staffed as before.
  const reads = readsAskCard(Game);
  const full = () => { const d = P.status().pantryDays; return d != null && d >= FOOD_ASK_DAYS * 2; };
  try { counterPlay(G, ctx, { noGarden: true, keepExtra: reads && !full() }); if (!reads) releaseFoodAsks(G, P, ctx); workWater(G, ctx); } catch (e) { note(ctx, 'staff: ' + e.message); }
  bump(ctx, 'plStaffed', k() - b);
}
// The evening's food asks (people(): "Could you go forage?" or "Could you
// hunt for us?" while the stores hold under FOOD_ASK_DAYS) stand until
// changed (w13). Once the stores hold twice that, the person goes back to
// their own day, water runs included: "You should rest." on their card
// (competent releaseAsks through askThroughCard; COMPETENT_KEEP_ASKS=1
// keeps them forever, the old bot). Read from the meter the screen shows,
// status().pantryDays.
const FOOD_ASK_DAYS = 3;
function releaseFoodAsks(G, P, ctx) {
  const days = P.status().pantryDays;
  if (days == null || days < FOOD_ASK_DAYS * 2) return;
  releaseAsks(G, 'forage', 0, ctx);
  releaseAsks(G, 'hunt', 0, ctx);
}

// The Game the staffing rules see: the real one, except that an ask is a press
// of "Ask for help" on that person's card (P.havenPersonDo), refused when the
// card refuses it. The rules read the result as they read assignTask's.
// Refusals are read, not re-pressed (w13's busy-work audit: 272 asks the
// card refused for trust, deadfall 135, cook 64, fish 45). The Ask row shows
// "I don't take orders from strangers." while trust is under 20: a closed row
// is not pressed (plAskRowClosed). A person who said no to a task is not
// asked it again until their trust has moved (plAskRefusedSkip): the bot
// remembers the trust it was refused at (ctx.plAskNo). PL_ASK_REPRESS=1 is
// the old bot, which pressed every time.
function askThroughCard(Game, P, ctx) {
  const G = Object.create(Game);
  const repress = process.env.PL_ASK_REPRESS === '1';
  let rows = null;
  const row = (vid) => {
    if (!rows) { rows = {}; for (const p of (P.havenPeople() || [])) rows[p.vid] = (p.acts || []).find(a => a.id === 'ask') || null; }
    return rows[vid];
  };
  const trustOf = (vid) => (((P.st().village || {}).trust || {})[vid]);
  const no = ctx.plAskNo || (ctx.plAskNo = {});
  G.assignTask = (vid, task) => {
    if ((task === 'fish' || task === 'cook') && NOFOODCALLS(task)) return { ok: false, refused: true };
    if (!repress) {
      const ask = row(vid);
      if (ask && ask.ok === false) { bump(ctx, 'plAskRowClosed'); return { ok: false, refused: true, why: ask.why }; }
      // A held ask (w11 r7, havenLife.js: under a muster with the monster in
      // the yard's reach the card shows the yard choices blocked, with why):
      // not pressed while the card holds it, and not remembered as a no,
      // since the hold lifts when the monster moves off and the card reads
      // open again (plAskHeld).
      const opt = ask && (ask.opts || []).find(o => o && String(o.id) === String(task));
      // The task they already do (w13 r4, havenLife.js "Doing it each day",
      // now: true) is a state, not a press: the ask is already met, so it is
      // not pressed, not counted held, and the staffing moves on (w6 r6,
      // against w11's real card).
      if (opt && opt.now && process.env.PL_ASK_STANDING_HELD !== '1') { bump(ctx, 'plAskStanding'); return { ok: true, standing: true }; }
      if (opt && opt.ok === false) { bump(ctx, 'plAskHeld'); return { ok: false, held: true, why: opt.why }; }
      const k = vid + ':' + task;
      if (k in no && no[k] === trustOf(vid)) { bump(ctx, 'plAskRefusedSkip'); return { ok: false, refused: true }; }
    }
    bump(ctx, 'plStaffAsk');
    const r = P.havenPersonDo(vid, 'ask', task);
    if (r && r.ok) { bump(ctx, 'plStaffAskOk'); delete no[vid + ':' + task]; return { ok: true }; }
    if (r && r.held) { bump(ctx, 'plAskHeldPressed'); return { ok: false, held: true, why: r.why }; }
    if (task !== 'rest') no[vid + ':' + task] = trustOf(vid);
    return { ok: false, refused: true, why: r && r.why };
  };
  return G;
}

// Send them home when their card offers it (w12 2026-12-26, send-home
// rebuild, party.js sendHome): someone travelling with you whose card shows
// "Send them home to help" (only when their work really goes undone) is sent
// home from that card, if the stores read under 3 days to the player (the
// status line's pantryDays). The old game has no such row: nothing is
// pressed and plSendHomeNoRow counts companions on a low evening.
function sendHomeWhenOffered(P, ctx) {
  try {
    const pd = (P.status() || {}).pantryDays;
    if (pd != null && pd >= 3) return;
    const people = P.havenPeople() || [];
    const st2 = P.st().village || {};
    const withYou = new Set([...(st2.party || []), ...(st2.followers || [])]);
    if (!withYou.size) return;
    let any = false;
    for (const p of people) {
      if (!withYou.has(p.vid)) continue;
      if (typeof P.havenPersonDo !== 'function') { bump(ctx, 'plSendHomeNoRow'); continue; }
      const row = (p.acts || []).find(a => a.id === 'sendhome');
      if (!row) continue;
      const r = P.havenPersonDo(p.vid, 'sendhome');
      any = true;
      bump(ctx, r && r.ok ? 'plSendHome' : 'plSendHomeFailed');
    }
    if (any) bump(ctx, 'plSendHomeEvenings');
  } catch (e) { note(ctx, 'send home: ' + e.message); }
}

// Feed it (playloop-feed.js, the evening's row): when the stores can spare
// it, deepen what the bearer holds, an ability first, the cheapest step.
function feed(P, ctx) {
  const g = P.feedGate('player');
  if (!g || !g.ok) return;
  const opts = (P.feedOptions('player') || []).filter(o => o.kcal <= g.room)
    .sort((a, b) => ((a.kind === 'ability' ? 0 : 1) - (b.kind === 'ability' ? 0 : 1)) || (a.kcal - b.kcal));
  if (!opts.length) return;
  const r = P.feedIt('player', opts[0].id);
  if (r && r.ok) bump(ctx, 'plFed');
}

// The people at Haven: "Everyone at Haven" opens the classic panel, where a
// player sits and talks with whoever needs it most (playloop.js
// classic_reachable: conversations open in the classic view). Capable's
// held conversations choose, as they do the fight grid and contest cards;
// without them the bot never talked (3 conversation deeds in a 60-day run,
// 158 for capable, evidence/2026-12-16/playloop-goals), and the villagers'
// social growth that talk brings never happened. PL_NOTALK=1 is the
// counterfactual arm.
function talkAtHaven(Game, P, ctx) {
  if (process.env.PL_NOTALK || P.over() || P.inCombat()) return;
  const before = ctx.capConvos || 0;
  // The no-food arm holds the same conversations with the food promise taken
  // off the menu; everything else passes straight through to the Game.
  const G = !NOFOODCALLS('promise') ? Game : new Proxy(Game, { get: (t, k) => (k !== 'convoChoices' ? t[k]
    : (vid, ...a) => { const l = t.convoChoices(vid, ...a); return Array.isArray(l) && foodFavorHeld(t, vid) ? l.filter(c => !foodPromise(c.id)) : l; }) });
  capableTalk(G, ctx);
  bump(ctx, 'plTalks', (ctx.capConvos || 0) - before);
}

// The build's fight kit (w7, 2026-12-17: a juggernaut almost never pressed
// rage, trade of blows or unbreakable: the choice bot scored abilities by
// the grid player's fixed plan, where a general verb or a plain blow
// outranks them). Each ability action on the card is read from the ability
// sheet (what it does) and ranked by the game's buildScore (how far it
// belongs to the build held), and used where its sheet says it pays: a
// blow-loader ("your next strikes deal ...") with a blow in reach against a
// foe that still looks strong, once a fight; a cash-in once the fight has
// cost a quarter of your health; a guard when a blow lands next; a mend when
// under half. A plan verb the build ranks higher keeps its turn. PL_NOBUILDKIT=1 is the
// A/B arm (the plan alone).
const KIT = [
  { kind: 'load', re: /next (?:\w+ )?(?:strikes?|attacks?|blows?|hits?)|double damage|\+\d+% damage/i },
  { kind: 'cash', re: /cash in|bonus damage equal/i },
  { kind: 'guard', re: /incoming damage|reduce (?:the )?next/i },
  { kind: 'mend', re: /\bheal|\bmend|restore \d+/i },
];
const KIT_STRONG = 0.4, KIT_CASH = 0.25, KIT_MEND = 0.5;
function buildKit(P, ctx) {
  if (process.env.PL_NOBUILDKIT) return null;
  return (v, st, plan, strikesNow) => {
    const sc = v.scene || {}, you = sc.you || {};
    const kcal = you.kcal || 0;
    if (kcal < 500) return null; // the hunger gate refuses every ability
    const hpf = you.maxHp ? you.hp / you.maxHp : 1;
    const look = { unhurt: 1, hurt: 0.82, 'badly hurt': 0.55, staggering: 0.27, 'nearly down': 0.07 };
    const foeHp = Math.max(0, ...(sc.foes || []).map(f => (f.hp != null ? f.hp : (look[f.look] != null ? look[f.look] : 1))));
    const lands = (sc.foes || []).some(f => f.tell && f.tell.landsNext);
    const taken = Math.max(0, (st.hp0 || you.hp || 0) - (you.hp || 0)) / Math.max(1, you.maxHp || 100);
    const done = (st.kit = st.kit || {});
    let best = null;
    for (const c of (v.choices || []).filter(x => /^act:ability:/.test(x.id))) {
      const key = c.id.slice('act:ability:'.length).split(':')[0];
      if (st.used['refused:' + key]) continue;
      const [aid, act] = key.split('.');
      const a = P.abilityAct(aid, act);
      if (!a) continue;
      const k = KIT.find(x => x.re.test(String(a.effect || '')));
      if (!k) continue;
      const kc = (c.cost && c.cost.kcal) || 0;
      if (kc && kcal < 500 + kc + 50) continue;
      let go = false;
      if (k.kind === 'load') go = !done[key] && !st.loaded && strikesNow.length > 0 && foeHp >= KIT_STRONG && !(/take \d+ damage/i.test(a.effect) && hpf < 0.6);
      else if (k.kind === 'cash') go = !done[key] && strikesNow.length > 0 && taken >= KIT_CASH;
      else if (k.kind === 'guard') go = lands && done[key] !== st.turn;
      else if (k.kind === 'mend') go = !done[key] && hpf < KIT_MEND;
      if (!go) continue;
      const bs = P.buildScore(aid);
      if (!best || bs > best.bs) best = { c, key, bs, kind: k.kind };
    }
    if (!best) return null;
    if (plan && P.buildScore(plan.key.split('.')[0]) > best.bs) return null;
    st.kit[best.key] = best.kind === 'guard' ? st.turn : 1;
    st.kitWant = { id: best.c.id, key: best.key };
    return { c: best.c, key: best.key, sc: 5, loads: best.kind === 'load' };
  };
}
// One press of the fight's choices (the place scene's buttons). A press
// that changes nothing ends the turn the way the screen's Hold/Stay does.
// An army beside you (a titan muster) is a fight you chose to stand in.
function choiceFight(P, ctx) {
  const v = P.fightChoices();
  if (!v || !v.mine) return false;
  if (!ctx.plFight || ctx.plFight.id !== v.fight) {
    const army = ((v.scene && v.scene.allies) || []).some(a => a.kind === 'ally');
    ctx.plFight = { id: v.fight, st: FB.state({ committed: army, build: buildKit(P, ctx), weapons: P.weapons }) };
    bump(ctx, 'plChoiceFights');
    strangerMet(P, ctx, v);
  }
  if (strangerRun(P, ctx, v)) return true;
  if (averseRun(P, ctx, v)) return true;
  if (packInFight(P, ctx, v)) return true;
  const look = (x) => JSON.stringify(x && x.mine ? [x.round, x.moveLeft, x.acted, x.scene && x.scene.you.x, x.scene && x.scene.you.y] : null);
  const before = look(v);
  try { FB.turn(P, ctx.plFight.st); } catch (e) { note(ctx, 'choice turn: ' + e.message); }
  // The kit's verb counts once it is on the card's log (pressed, not just named).
  const fst = ctx.plFight.st;
  if (fst.kitWant && fst.log[fst.log.length - 1] === fst.kitWant.id) { bump(ctx, 'plKitUsed'); bump(ctx, 'plKit_' + fst.kitWant.key); }
  fst.kitWant = null;
  bump(ctx, 'plChoicePresses');
  const w = P.fightChoices();
  if (!w || !w.mine || look(w) !== before) return true;
  if (FB.pressedFree(ctx.plFight.st)) return true;
  const end = (w.choices || []).find(c => c.id === 'end:done' || c.id === 'end:hold');
  if (!end) return false;
  P.fightChoose(end.id);
  return true;
}

// The pack in a fight (lead 2026-12-28): the card's "Use from your pack"
// and its own verbs on carried things. Below PACK_HEAL_AT of health with the
// action still free, a healing item from the pack (the most it heals),
// else a ration (Eat a ration); two foes or more within reach and a gravity
// well carried: the well, once a fight. PL_NOPACKFIGHT=1 is the A/B arm.
const PACK_HEAL_AT = 0.4;
function packInFight(P, ctx, v) {
  if (process.env.PL_NOPACKFIGHT || !v || !v.mine || v.acted) return false;
  const you = (v.scene && v.scene.you) || {}, C = v.choices || [];
  // One try a turn for each: a press the card refuses (no ration left, the
  // action spent elsewhere) is not pressed again that turn.
  const tried = (ctx.plFight = ctx.plFight || {}).packTried || (ctx.plFight.packTried = {});
  const press = (c, k) => {
    const key = (v.round || 0) + ':' + k;
    if (tried[key]) return false;
    tried[key] = true;
    bump(ctx, 'plPackFight'); bump(ctx, 'plPackFight_' + k); P.fightChoose(c.id);
    // The one pack path in a fight (C15): a heal from the pack counts as
    // plPackUsed, and the press is on the fight's log like the bot's own.
    if (k === 'heal') bump(ctx, 'plPackUsed');
    if (ctx.plFight.st && Array.isArray(ctx.plFight.st.log)) ctx.plFight.st.log.push(c.id);
    return true;
  };
  if (you.maxHp && you.hp / you.maxHp < PACK_HEAL_AT) {
    if (!tried[(v.round || 0) + ':low']) { tried[(v.round || 0) + ':low'] = true; bump(ctx, 'plPackFightLow'); } // opportunity: hurt with the action free
    const heals = C.filter(c => /^act:use:/.test(c.id)).map(c => ({ c, n: +((/Heals up to (\d+)/.exec(c.promise || '') || [])[1] || 0) })).filter(x => x.n > 0).sort((a, b) => b.n - a.n);
    if (heals.length && press(heals[0].c, 'heal')) return true;
    const eat = C.find(c => c.id === 'act:eat');
    if (eat && press(eat, 'eat')) return true;
  }
  const well = C.find(c => c.id === 'act:well');
  const near = ((v.scene && v.scene.foes) || []).filter(f => f && f.dist != null && f.dist <= 1).length;
  if (well && near >= 2 && !ctx.plFight.well) { ctx.plFight.well = true; return press(well, 'well'); }
  return false;
}

// Strangers (review 2026-12-17, item 9: strangers killed the play-loop
// bearer 18 times in 15 runs, 48 fights). The card names one only as a
// "Stranger" and its feel reads like any beast, so a first meeting is
// fought as the card reads. A player remembers how it went: once a stranger
// has killed a bearer or left one under half their health, every stranger
// after is run from on sight, by the clear way out with the fewest blows
// (the card's own escape check), before closing in. The memory is the
// player's, so it outlives the bearer (ctx). PL_NOSTRANGER=1 is the A/B arm.
const STRANGER_HURT = 0.5;
function strangerIn(v) { return (((v && v.scene) || {}).foes || []).some(f => /stranger/i.test(String(f.name || ''))); }
function strangerMet(P, ctx, v) {
  strangerOver(P, ctx); // the last one ended out of the bot's hands (a death on the enemy's turn)
  if (!strangerIn(v)) { ctx.plStranger = null; return; }
  const s = P.st().scholar || {};
  ctx.plStranger = { vid: s.villagerId, hp0: s.health || 0, max: (v.scene && v.scene.you && v.scene.you.maxHp) || 100 };
  bump(ctx, 'plStrangerFights');
}
// Running as you stand would finish you, and the card says so: step out of its
// reach first, where there is no free blow, and run from there.
function stepOut(P, ctx, v) {
  const back = (v.choices || []).some(c => c.check && c.check.finishes) && FB.outOfReach(v.choices);
  if (!back) return false;
  P.fightChoose(back.id);
  bump(ctx, 'plSteppedOutFirst');
  return true;
}
function strangerRun(P, ctx, v) {
  if (process.env.PL_NOSTRANGER || !ctx.plStrangerFeared || !strangerIn(v)) return false;
  const run = FB.waysOut(v.choices)[0];
  if (!run) return stepOut(P, ctx, v);
  P.fightChoose(run.id);
  bump(ctx, 'plStrangerRan');
  return true;
}
// The fight-averse arm runs from every fight by the clear way out with the
// fewest blows, as strangerRun does from a feared stranger; with none drawn
// it fights on (FB.turn).
function averseRun(P, ctx, v) {
  if (!averse(ctx)) return false;
  const run = FB.waysOut(v.choices)[0];
  if (!run && stepOut(P, ctx, v)) return true;
  if (!run) { bump(ctx, 'plAverseNoWayOut'); return false; }
  P.fightChoose(run.id);
  bump(ctx, 'plAverseRan');
  return true;
}
function strangerOver(P, ctx) {
  const m = ctx.plStranger;
  if (!m) return;
  ctx.plStranger = null;
  const s = P.st().scholar || {};
  const died = s.villagerId !== m.vid || P.over();
  if (died || (m.hp0 - (s.health || 0)) >= m.max * STRANGER_HURT) { ctx.plStrangerFeared = true; bump(ctx, died ? 'plStrangerKilled' : 'plStrangerHurt'); }
}

// A fight's end puts the place screen back, and nothing passes time until
// the player presses something there (leave, the next choice, the walk
// home). The harness waits for the part as soon as the fight is over, so on
// a day out the bot takes that turn first, as a player would, instead of
// standing beside whatever it just fled or held off (held ground's holder
// stays on its place; a wait beside it is a second fight nobody chose).
// At most AFTER_FIGHT_TURNS times a part of the day: a flight takes no
// time, so walking on from it into the same holder could repeat without
// end (seed 290051 did, 153k times in one morning, with no cap); past the
// cap the part passes as the harness waits. One turn was too few: a second
// fight on the same walk (another holder or beast on the way) left the
// bearer standing beside it for the rest of the part (round 5 time
// attribution: 4.5 such waits a run with held ground on, 1.7 off).
const AFTER_FIGHT_TURNS = 3;
function afterFight(P, ctx) {
  try {
    if (P.over() || P.inCombat() || !ctx.plToday) return;
    const key = P.st().scholar.day + ':' + P.part();
    if (ctx.plAfterFightAt !== key) { ctx.plAfterFightAt = key; ctx.plAfterFightN = 0; }
    if (ctx.plAfterFightN >= AFTER_FIGHT_TURNS) return;
    ctx.plAfterFightN++;
    bump(ctx, 'plAfterFightTurns');
    continueDay(P, ctx);
  } catch (e) { note(ctx, 'after fight: ' + e.message); }
}

function eatIfHungry(P, ctx) {
  const st = P.status();
  if (st.kcal != null && st.kcalCap && st.kcal < st.kcalCap * 0.6) { P.eat(); bump(ctx, 'plMeals'); }
}

// STRANDINGS (w13 2026-12-24, the lead's call after AB3 playloop 75903): a
// day that ends with the bearer away from Haven, on the same tile as the
// day before and the day before that, and hungry (Food under 60% of the
// meter, the bot's own eating mark) is a stranding day. Counted in every
// panel (plStrandedDays, plStrandings: runs of three or more), with where
// and when (plStrandLog, at most 20). Read-only: it presses nothing.
function strandWatch(P, ctx) {
  try {
    const s = P.st().scholar || {}, m = P.game.map || {}, st = P.status() || {};
    const away = !P.journeyAtHome();
    const hungry = st.kcal != null && st.kcalCap && st.kcal < st.kcalCap * 0.6;
    const w = ctx.plStrand || (ctx.plStrand = { x: null, y: null, day: null, n: 0 });
    if (w.day === s.day) return;
    const same = away && hungry && w.x === m.px && w.y === m.py && w.day != null && s.day === w.day + 1;
    w.n = same ? w.n + 1 : (away && hungry ? 1 : 0);
    w.x = m.px; w.y = m.py; w.day = s.day;
    if (w.n >= 3) {
      bump(ctx, 'plStrandedDays');
      if (w.n === 3) {
        bump(ctx, 'plStrandings');
        const log = ctx.plStrandLog || (ctx.plStrandLog = []);
        if (log.length < 20) log.push({ day: s.day, x: m.px, y: m.py, who: P.game.villagerId || null });
      }
    }
  } catch (e) { note(ctx, 'strandWatch: ' + e.message); }
}

// Stranded outside the gate (review 2026-12-17, item 10, trace of seed
// 61003): a bearer left one step from Haven with no journey (a fight's
// flight, a walk cut short) is "at Haven" to the village but not in the
// hall, so the meal and the pantry are out of reach; the bot only set out
// from home and only did its evening at home, so it stood there doing
// nothing until it starved (two bearers in a row, 117k kcal in the stores).
// The place screen offers "Head home" (journeyWalk(true)); the bot presses
// it, and the walk goes on through continueDay if anything stops it.
function strandedHome(P, ctx) {
  if (process.env.PL_NOSTRANDED || P.over() || P.inCombat() || P.journeyAtHome() || P.st().journey) return false;
  bump(ctx, 'plStrandedHome');
  const r = P.journeyWalk(true) || {};
  if (r.stop === 'nohome') { bump(ctx, 'plNoWayHome'); return true; }
  if (P.st().journey && !P.inCombat()) ctx.plToday = { kind: 'home', worked: true, target: null, stranded: true };
  else if (r.stop === 'home' || P.journeyAtHome()) finishAtHome(P, ctx);
  return true;
}

// Before sleep at Haven (review 2026-12-17, item 10: bearers starved and
// died of thirst in the hall beside full stores, 7 in 15 runs). The night
// takes a day's food and over half the Water meter before the morning meal,
// and a newcomer's meal is a half ration; the bot drank only at a place's
// water and ate only from its pack, so a bearer resting at home with bottles
// in the pack went to bed at Water 22% and woke dead. A player reads the
// Food and Water meters at the fire: drinks from the pack's bottles (clean
// first; the creek's risky water only when the meter is near empty), and
// when Food is low and the pack holds nothing, takes food from Haven's
// stores (the pantry under "Everyone at Haven", the classic pantry sheet's
// Pack) and eats it: what spoils first, enough to fill the meter. Bottles
// run low: two refilled from the well when the cistern has water to spare.
// The marks are the sleep warning's own ("the night drinks ~58-64
// hydration", "burns ~2200 kcal"): Water to 90 and Food to near full, so the
// night ends above empty instead of taking health (traces 61001/61010).
// PL_NOBEDTIME=1 is the A/B arm.
// THE BANK AT BEDTIME (w9 2026-12-24, the coordinator's call; Steve:
// abilities "were always meant to be powered by food"): from Haven's stores
// the bearer takes the coming night, up to the bar's fed line
// (status().fullLine), and no more. A bank above it (deep_reserves and the
// furnace line raise kcalCap to five times a day) is filled from Haven only
// out of the stores' plenty, what sits above the plenty line (
// feedHeadroomKcal, the "Feed it: the stores' plenty" row), and otherwise
// from the bearer's own pack and catches (eat() eats the pack). The old bot
// filled the whole bank from the pantry: one night of 10,529 kcal on
// development seed 76106, Haven empty and scattered on day 17 (evidence/
// 2026-12-24/bedtime-bank). PL_BANKALL=1 is the old bot.
const BED_WATER = 90, BED_FOOD = 0.95, WELL_SPARE = 10;
function bedtimeTakeKcal(P, st, kcal) {
  const cap = st.kcalCap || 2400;
  if (process.env.PL_BANKALL) return Math.max(0, cap - kcal);
  const fed = Math.min(cap, st.fullLine || 2400);
  // The same reader capable eats by (competent.js havenTakeKcal).
  const spare = cap > Math.max(kcal, fed) && P.feedHeadroomKcal ? P.feedHeadroomKcal() : 0;
  return havenTakeKcal(kcal, cap, fed, spare);
}
function bedtime(P, ctx) {
  if (process.env.PL_NOBEDTIME || P.over() || P.inCombat()) return;
  const s = P.st().scholar, v = P.st().village || {};
  for (let i = 0; i < 4 && (s.hydration ?? 100) < BED_WATER; i++) {
    const w = s.water || [];
    const clean = w.some(b => b.quality === 'clean');
    if (!w.length || (!clean && (s.hydration ?? 100) >= 30)) break;
    const n0 = w.length;
    P.drinkWater();
    if ((s.water || []).length === n0) break;
    bump(ctx, 'plBedDrinks');
  }
  // CREEK WATER IN THE CISTERN (w8 2026-12-24, the lead's call): with no
  // clean water at Haven and the bottles gone, a sensible player drinks the
  // cistern's unboiled creek water when thirst is the greater danger, by the
  // same mark as the creek's risky bottles above (Water under 30), from the
  // stores' own row. PL_NOCREEK=1 is the arm without it.
  if (!process.env.PL_NOCREEK && (s.hydration ?? 100) < 30 && !(s.water || []).length) {
    let row = null;
    try { row = (P.havenGatherings() || []).find(x => x.id === 'creekdrink' && x.ok !== false); } catch (e) { console.warn('[playloop bot] creek row', e && e.message); }
    if (row) { const r = P.havenGatherDo('creekdrink'); bump(ctx, r && r.ok ? 'plCreekDrinks' : 'plCreekRefused'); }
  }
  const bst = P.status() || {}, cap = bst.kcalCap || 2400;
  if ((s.kcal || 0) < cap * BED_FOOD) {
    const food = (i) => i && (i.kcalEach || 0) > 0 && (i.units || 0) > 0 && i.edible !== false && !(i.spoilDay != null && i.spoilDay <= (s.day || 0));
    if (!(s.inventory || []).some(food)) {
      let gap = bedtimeTakeKcal(P, bst, s.kcal || 0), selKcal = 0;
      const sel = {};
      const rows = (v.pantry || []).map((it, idx) => ({ it, idx })).filter(r => food(r.it) && !r.it.needsCooking && r.it.foodState !== 'raw' && !(r.it.foodKind === 'meat' && r.it.diseaseRisk))
        .sort((a, b) => (a.it.spoilDay ?? 99999) - (b.it.spoilDay ?? 99999));
      for (const r of rows) {
        if (gap <= 0) break;
        const q = Math.min(r.it.units, Math.max(1, Math.ceil(gap / r.it.kcalEach)));
        sel[r.idx] = q; gap -= q * r.it.kcalEach; selKcal += q * r.it.kcalEach;
      }
      if (Object.keys(sel).length) { P.takeFromPantryBulk(sel); bump(ctx, 'plBedTakes'); bump(ctx, 'plBedTakeKcal', selKcal); }
    }
    const k0 = s.kcal || 0;
    P.eat();
    if ((s.kcal || 0) > k0) bump(ctx, 'plBedMeals');
  }
  if ((s.water || []).length < 2 && ((v.water || {}).clean || 0) >= WELL_SPARE) { P.takeFromPantryBulk({ water: 2 - (s.water || []).length }); bump(ctx, 'plWellFills'); }
}

// ---- The place's snares and stashes (fieldStores.js, C8) ----
// Dig up a stash you stand on; set a snare on wild ground while you hold
// fewer than three; take the catch from another haven's held snare only
// when the pantry is short (hunger, not habit); bury a little when the
// pantry is deep and fewer than STASH_KEEP stashes of yours lie out there
// (a stash is found again only by standing on it). No coin (2026-12-18).
const ROB_NEED_DAYS = 3, BURY_DAYS = 6, STASH_KEEP = 2;
function fieldStores(P, ctx) {
  let n = 0;
  try {
    const acts = P.fieldStoreActions() || [];
    for (const a of acts.filter(x => /^dig:/.test(x.id) && x.ok !== false)) {
      if (P.fieldStoreDo(a.id).ok) { n++; bump(ctx, 'plStashDug'); }
    }
    const days = P.status().pantryDays || 0;
    // Another haven's line walker met on this ground (fieldStores.js
    // metOnLine): speak with them, as a person would with someone they know
    // (one talk a day, the village card's own talk). Food for their fire
    // only when Haven itself is well stocked, once a week a haven.
    // PL_NOLINEMEET=1 is the A/B arm.
    if (!process.env.PL_NOLINEMEET) {
      const today = (P.st().scholar || {}).day || 0, gave = (ctx.lineGiftDay = ctx.lineGiftDay || {});
      for (const m of acts.filter(x => /^meet:/.test(x.id) && x.ok !== false)) {
        bump(ctx, 'plLineMeetSeen');
        if ((P.fieldStoreDo(m.id) || {}).ok) { n++; bump(ctx, 'plLineMeet'); }
      }
      for (const g of acts.filter(x => /^meetgift:/.test(x.id) && x.ok !== false)) {
        const ov = g.id.slice(9);
        if (days < AFFORD_DAYS * 2 || (gave[ov] != null && today - gave[ov] < 7)) continue;
        if ((P.fieldStoreDo(g.id) || {}).ok) { n++; gave[ov] = today; bump(ctx, 'plLineGift'); }
      }
    }
    const rob = acts.find(x => /^rob:/.test(x.id) && x.ok !== false);
    if (rob) { bump(ctx, 'plSnareRobSeen'); if (days < ROB_NEED_DAYS && P.fieldStoreDo(rob.id).ok) { n++; bump(ctx, 'plSnareRobbed'); } }
    const onMap = P.snaresOnMap() || [];
    const mine = onMap.filter(m => m.mine && !m.stash).length;
    const stashes = onMap.filter(m => m.mine && m.stash).length;
    const set = acts.find(x => /^set:/.test(x.id) && x.ok !== false) || acts.find(x => /^make:/.test(x.id) && x.ok !== false);
    if (set) bump(ctx, 'plSnareSetSeen');
    if (set && mine < 3) { if (P.fieldStoreDo(set.id).ok) { n++; bump(ctx, 'plSnareSet'); } }
    if (acts.some(x => x.id === 'bury') && days >= BURY_DAYS && stashes < STASH_KEEP) {
      const opts = P.fieldStoreBuryOptions() || [];
      const o = opts.find(x => /^bury:material:/.test(x.id)) || opts.find(x => /^bury:food:/.test(x.id));
      if (o && P.fieldStoreDo(o.id).ok) { n++; bump(ctx, 'plStashBuried'); }
    }
  } catch (e) { note(ctx, 'field stores: ' + e.message); }
  return n;
}

// ---- The evening at Haven (havenLife.js, C12/C13) ----
// One decision at a time, as the evening card draws them: what Haven asks
// of you first, then the Table, then a person or two, then the fire.
const USE_NAMES = ['Wren', 'Flint', 'Moss', 'Sparrow', 'Ridge', 'Ash', 'Bramble', 'Lark'];
// Haven's asks, answered from what the card says and what the village has,
// as a person at the fire would (review 2026-12-17: the old pick took the
// first choice 60% of the time, else one at random, and Give or Pay is
// listed first on the beg, aid and raid asks; Steve 2026-12-17, "very few
// things in this should be 'dice' driven"). What the bot reads is what the
// evening screen shows: the card's text and choices, the pantry meter (days
// and kcal), the people at Haven (the People row) and the bearer's health.
// AFFORD_DAYS: the pantry the village keeps before it gives food away;
// GIVE_SHARE: the most of the pantry one gift may take.
const MUSTER_NIGHTS = 2; // evenings a muster is kept before people go back to work
const AFFORD_DAYS = 5, GIVE_SHARE = 0.1, LINE_PEOPLE = 6, TRUST_YIELD = 50;
// The new cards (askChoice tribute, mouths): the scattering clock's last
// nights, and the share of their food a sent mouth must bring in.
const MOUTHS_LAST_NIGHTS = 1, MOUTHS_BRINGS = 0.5;
const NEWCARDS_OLD = () => process.env.PL_NEWCARDS === 'old';
function cardKcal(a) { const m = /~?([\d,.]+)(k?)\s*kcal/.exec(String(a.text || '')); return m ? +m[1].replace(/,/g, '') * (m[2] ? 1000 : 1) : null; }
// leavesNights(text): the nights a card's words say Haven keeps after the
// answer (foodStore.js havenTakeWords): 999 when its people cover it, 0 for
// an empty shelf or under a night; null when the words say nothing.
function leavesNights(text) {
  const s = String(text || '');
  if (/bring in what it eats/.test(s)) return 999;
  if (/leaves the shelf empty/.test(s)) return 0;
  const m = /this leaves (\d+)/.exec(s); if (m) return +m[1];
  if (/this leaves under a night/.test(s)) return 0;
  const h = /has food for (\d+) night/.exec(s);
  if (h && /less than a night/.test(s)) return +h[1];
  if (/has food for under a night/.test(s)) return 0;
  const k = /keeps its (\d+) night/.exec(s); if (k) return +k[1];
  return null;
}
// CLEARING AN OLD DEBT (w8 2026-12-25, the lead): a sensible player pays
// down what Haven owes a master once the stores have been comfortable for
// some days and nobody at Haven is on short food. Comfortable: the header's
// nights at DEBT_NIGHTS or more; short food: anyone at Haven at 40 hunger
// or more (the Haven screen shows who is hungry). Counted once a day; the
// debt is paid only if what is left after it still reads comfortable.
const DEBT_NIGHTS = AFFORD_DAYS * 2, DEBT_DAYS = 5;
function debtComfort(P, ctx) {
  const s = P.st().scholar || {}, v = P.st().village || {}, needs = v.needs || {}, me = P.st().villagerId;
  if (ctx.plComfortDay === s.day) return ctx.plComfortRun || 0;
  ctx.plComfortDay = s.day;
  const H = havenView(P);
  const short = (v.roster || []).some(id => id !== me && !(v.away || {})[id] && ((needs[id] || {}).hunger || 0) >= 40);
  ctx.plComfortRun = (H.days >= DEBT_NIGHTS && !short) ? (ctx.plComfortRun || 0) + 1 : 0;
  return ctx.plComfortRun;
}
// petitionNights(H, a): the nights the stores hold with the petitioners
// in, as the card shows them: their names before the cause, each a full
// day's need added to the draw behind today's nights (the stores over the
// header's nights; heads x 2000 when the header has none).
function petitionNights(H, a) {
  if (process.env.PL_PETFOOD === 'old') return H.days;
  const m = /^(.*?)(?: \([^)]*\))?\./.exec(String(a.text || ''));
  const n = m && m[1] ? m[1].split(', ').length : 0;
  if (!(H.kcal > 0)) return 0;
  const draw = H.days > 0 ? H.kcal / H.days : Math.max(1, H.people) * 2000;
  return H.kcal / (draw + n * 2000);
}
// appFed(a): the join card's own answer. The answer field (a.fed) when the
// card has one; otherwise the card's words, which an older game wrote from
// the same foodSupports(1).ok ("Another mouth the pantry can't feed.").
function appFed(a) {
  if (a.fed != null) return a.fed !== false;
  return !/pantry can't feed/.test(String(a.text || ''));
}
function havenView(P) {
  const st = P.status() || {};
  let people = 0;
  try { people = (P.havenPeople() || []).length; } catch (e) { people = 0; }
  const kcal = (() => { try { return P.view.pantryKcal() || 0; } catch (e) { return 0; } })();
  return { days: st.pantryDays == null ? 0 : st.pantryDays, kcal, people, hp: (P.st().scholar || {}).health || 0, roster: st.rosterCount || 0 };
}
function askChoice(P, a, ctx) {
  const open = (a.choices || []).filter(c => c.ok !== false);
  if (!open.length) return null;
  const by = id => open.find(c => c.id === id);
  const re = r => open.find(c => r.test(c.id));
  const H = havenView(P);
  const ask = cardKcal(a);
  // Food that leaves the village: given when the pantry stays deep after it.
  if (FOOD_ASKED.includes(a.kind) && NOFOODCALLS('asked')) return foodLapse(ctx, a.kind);
  const spare = (n) => n != null && H.days >= AFFORD_DAYS && n <= H.kcal * GIVE_SHARE;
  switch (a.kind) {
    case 'beg': case 'aidbeg': return spare(ask) ? by('give') : by('refuse');
    case 'favor': return spare(ask) ? by('pay') : by('refuse');
    case 'raiddef':
      // Paid when the stores barely feel it; a line held when Haven has the
      // people home to stand in it; fought only by a few against a demand
      // the pantry cannot carry.
      if (spare(ask)) return by('give');
      if (H.people >= LINE_PEOPLE) return by('hold');
      if (averse(ctx)) { bump(ctx, 'plAverseRaidGive'); return by('give') || by('hold'); }
      return (H.people >= 3 && H.days < 2 && by('fight')) || by('give');
    case 'fold': return (H.days < 1 && H.roster <= 5) ? by('join') : by('hold');
    case 'aidoffer': return NOFOODCALLS('aid') ? foodLapse(ctx, 'aidoffer') : H.days < AFFORD_DAYS * 2 ? by('accept') : by('refuse');
    case 'aqoffer': if (NOFOODCALLS('asked') && /kcal|food|meat/.test(String(a.text || ''))) return foodLapse(ctx, 'aqoffer');
      return H.hp >= 60 ? by('accept') : by('refuse');
    case 'aqactive': { const m = /\((\d+)d left\)/.exec(String(a.text || '')); return (m && +m[1] <= 0) ? by('abandon') : by('handin'); }
    // The season's put-by (pressure D): a player who reads the dawn tells the
    // hall; the neglectful one (PL_NOFOODCALLS) never does.
    // Always put by (w6 r6 tried keeping the hands on wood and water with
    // under two days of either on the evening's header: its one firing in 16
    // non-goal runs, 64001, scattered at day 64 with an empty pantry where
    // putting food by lived to day 93; evidence/2026-12-22/bot-cards-hand).
    case 'putby': return (NOFOODCALLS('putby') || process.env.PL_PUTBY_NO) ? by('later') : by('putby');
    case 'relief': {
      if (NOFOODCALLS('relief')) return by('dismiss');
      const t = String(a.text || '');
      if (/the fever/.test(t) && by('triage') && H.kcal >= 800 * 4) return by('triage');
      if (/empty bins/.test(t)) return (H.people >= 3 && by('hunt')) || by('rations') || by('dismiss');
      return by('dismiss');
    }
    case 'aid': return by('signal') || by('system') || open[0];
    case 'lingerer':
      // A sortie when it is eating stores Haven cannot spare and Haven has
      // the people for it; otherwise endured.
      return (H.days < AFFORD_DAYS && H.people >= LINE_PEOPLE && re(/^sortie:/)) || by('endure');
    case 'succ': return by('stayOut') || open[open.length - 1];
    case 'pet': {
      // One question before the vote, then the vote by what the pantry can
      // carry with them in: the card's own count of them (their names),
      // each eating a full day's food on top of today's draw (the lead
      // 2026-12-24: the vote read the stores as if nobody new would eat
      // them, and whole villages came in on a few nights' food).
      // PL_PETFOOD=old is the vote on today's nights alone.
      if (re(/^vote:accept$/)) return petitionNights(H, a) >= AFFORD_DAYS ? by('vote:accept') : by('vote:reject');
      const asked = (ctx.plPetAsked = ctx.plPetAsked || {});
      if (!asked[a.id] && re(/^q:/)) { asked[a.id] = 1; return re(/^q:/); }
      return by('moot') || by('vote:reject');
    }
    case 'link': {
      if (NOFOODCALLS('asked')) {
        if (by('yes')) return foodLapse(ctx, 'link');
        if (by('gift')) return by('visit') || by('wait') || by('cold');
      }
      if (by('yes')) return spare(ask) || H.days >= AFFORD_DAYS ? by('yes') : by('no');
      if (by('send')) return H.people >= LINE_PEOPLE ? by('send') : by('refuse');
      if (by('concede')) return by('hold');
      if (by('wait')) return H.days >= AFFORD_DAYS * 2 ? by('gift') : by('wait');
      if (by('cold')) return H.days >= AFFORD_DAYS * 2 ? by('gift') : by('visit');
      return open[0];
    }
    // A bow's terms say what a week of them leaves Haven (havenLife counter,
    // w8 2026-12-25): the bot takes terms that leave its people AFFORD_DAYS
    // of food, and walks away from terms that would leave them short.
    case 'counter': {
      // A second master (tributeWeek.js secondMasterChoices): Haven pays one
      // fire, never two. The bot sends word to the first while it can, and
      // otherwise keeps to the first; it does not change masters.
      if ((a.choices || []).some(c => c.id === 'change')) { const pick = by('word') || by('refuse'); if (pick) bump(ctx, 'plSecond_' + pick.id); return pick; }
      const left = leavesNights(a.text);
      if (left != null && left < AFFORD_DAYS && by('walk')) { bump(ctx, 'plCounterWalk'); return by('walk'); }
      return by('accept');
    }
    // THE WEEK'S TRIBUTE (tributeWeek.js): answered from the card alone, by
    // what each answer says it leaves Haven: the whole week if that leaves
    // AFFORD_DAYS of food, part if part does, else the other answer (hands
    // or someone to ask for time), else nothing this week.
    case 'tributeweek': {
      if (NEWCARDS_OLD()) return by('pay') || open[0];
      const fine = c => !!c && (leavesNights(c.sub) ?? -1) >= AFFORD_DAYS;
      const debt = by('paydebt');
      if (debt && (ctx.plComfortRun || 0) >= DEBT_DAYS && (leavesNights(debt.sub) ?? -1) >= DEBT_NIGHTS) { bump(ctx, 'plTributeWeek_paydebt'); return debt; }
      const pick = (fine(by('pay')) && by('pay')) || (fine(by('part')) && by('part')) || by('hands') || by('time') || by('refuse');
      if (pick) bump(ctx, 'plTributeWeek_' + pick.id);
      return pick;
    }
    case 'warparty': return H.people >= LINE_PEOPLE ? by('strike') : by('terms');
    case 'watchers': return !NOFOODCALLS('asked') && H.days >= AFFORD_DAYS * 3 && H.kcal >= 5000 * 5 ? by('feast') : by('decline');
    case 'national': {
      const pick = ['host', 'mercy', 'pact', 'sign', 'claim'].map(by).find(Boolean);
      if (pick) return pick;
      return (!NOFOODCALLS('asked') && H.days >= AFFORD_DAYS * 2 && by('swear')) || by('serve') || open[0];
    }
    case 'relay': return re(/^appoint:/) || by('claim');
    case 'challenge': {
      // Someone you trust (the People row) is let lead the work they ask for;
      // otherwise you hold your ground.
      let who = null;
      try { who = (P.havenPeople() || []).find(p => p.name && String(a.eyebrow || '').indexOf(p.name + ' is challenging') === 0); } catch (e) { who = null; }
      const tr = who ? ((P.st().village || {}).trust || {})[who.vid] : null;
      return (tr != null && tr >= TRUST_YIELD && by('yield')) || by('stand');
    }
    case 'justice': { const owed = cardKcal({ text: (by('pay') || {}).label }); return spare(owed != null ? owed : 0) ? by('pay') : by('refuse'); }
    case 'roadvillage': return (H.hp < 60 && by('join')) || (!NOFOODCALLS('asked') && H.days >= AFFORD_DAYS && by('trade')) || by('leave') || open[0];
    case 'shelter': {
      // The muster card offers one press. The game musters Haven itself when
      // a wave-4+ monster hunts near it and lifts it when the monster goes;
      // the card is the player's early stand-down, at their risk. A player
      // takes the barred night it was called for, then lets people back to
      // work: a barred hall does no work and still eats (shelter.js), and a
      // month inside starves Haven or leaves too few outside to meet a raid
      // (seed 61024: a Haven barred 30 days broke to a raid with 22 inside).
      // Stood down early when the pantry cannot carry a barred day. A threat
      // once stood down is not called back in: a new one musters itself.
      // (The old answer pressed whatever the card showed: Haven flipped
      // barred/out every evening, 682 stand-downs and 498 musters in 32
      // runs; PL_SHELTER_PRESS=1 keeps it for an A/B.)
      if (process.env.PL_SHELTER_PRESS === '1') return open[0];
      if (!by('standdown')) return null;
      const d = (P.st().scholar || {}).day || 0;
      const m = (ctx.plMuster = ctx.plMuster || {});
      if (m.last == null || d - m.last > 1) m.from = d;
      m.last = d;
      return (H.days < AFFORD_DAYS || d - m.from >= MUSTER_NIGHTS) ? by('standdown') : null;
    }
    // THE NEW CARDS (w6 r6; they were answered by the card's first choice).
    // A rival's envoy (rivals.js): a share of Haven's food each week, or
    // their resolve to raid grows (the warned raid ladder). Paid when the
    // stores barely feel it; refused when Haven has the people home to hold
    // a line; otherwise paid only if Haven still has AFFORD_DAYS of food
    // after it. The fight-averse arm pays what it can rather than draw a
    // raid. PL_NEWCARDS=old is the first-choice bot.
    case 'tribute': {
      if (NEWCARDS_OLD()) return open[0];
      if ((a.choices || []).some(c => c.id === 'change')) { const pick = by('word') || by('refuse'); if (pick) bump(ctx, 'plSecond_' + pick.id); return pick; }
      if (spare(ask)) return by('pay') || by('refuse');
      if (averse(ctx)) return by('pay') || by('refuse');
      if (H.people >= LINE_PEOPLE) return by('refuse');
      const after = ask != null && H.kcal > 0 ? H.days * (1 - ask / H.kcal) : 0;
      return (after >= AFFORD_DAYS && by('pay')) || by('refuse');
    }
    // Fewer mouths (darkPulls.js): Haven feeds everyone; the one exception
    // is the game's own clock on the last empty night before the scattering
    // (P.reserve, the clock the card's evening shows), when the one named
    // brings in less than half of what they eat: one mouth fewer then keeps
    // the rest together. Its price (their friends' trust, the bearer's
    // corruption) is on the card.
    case 'mouths': {
      if (NOFOODCALLS('mouths')) return by('feed');
      if (NEWCARDS_OLD()) return open[0];
      const eats = cardKcal(a);
      const bm = /bring in (nothing|about ([\d,]+))/.exec(String(a.text || ''));
      const brings = !bm ? null : bm[1] === 'nothing' ? 0 : +bm[2].replace(/,/g, '');
      let rs = null;
      try { rs = P.reserve(); } catch (e) { note(ctx, 'mouths reserve: ' + e.message); }
      const lastNight = !!(rs && rs.warning && (rs.kcal || 0) <= 0 && rs.remaining <= MOUTHS_LAST_NIGHTS);
      if (lastNight && eats != null && brings != null && brings < eats * MOUTHS_BRINGS) { bump(ctx, 'plMouthsSent'); return by('send') || by('feed'); }
      return by('feed') || by('send');
    }
    // A place on merit (darkPulls.js): asked only by a better hand than the
    // one running the work. The better hand runs it; passing them over
    // feeds their urge to push the holder out.
    case 'merit': return NEWCARDS_OLD() ? open[0] : (by('give') || by('keep'));
    // Who came up the road and a visitor at Haven (havenLife.js 'wayfarer',
    // 'visitor', world lane goal C7): the reference bot's own judgments
    // (reference.js R46 meetTheRoad, R67), read off the card. Taken in when
    // the button says the pantry can carry them; a smooth talker whose tell
    // shows is sent away; fed, tended or traded with when the stores stay
    // deep; welcomed when the welcome's food is spare; otherwise turned away.
    case 'wayfarer': {
      const tin = by('takein');
      if (tin && !/cannot carry/.test(tin.label)) return tin;
      if (/smooth talker/i.test(a.eyebrow)) return (a.tell && by('away')) || by('feed') || by('away');
      if (NOFOODCALLS('asked')) return by('away') || open[0];
      return (spare(cardKcal({ text: (by('tend') || {}).label })) && by('tend')) || (spare(cardKcal({ text: (by('meal') || {}).label })) && by('meal'))
        || (H.days >= AFFORD_DAYS * 2 && by('trade')) || by('away') || open[0];
    }
    case 'visitor':
      if (by('confront')) return by('confront');
      if (by('shelve')) return by('shelve');
      return (!NOFOODCALLS('asked') && spare(500) && by('welcome')) || by('away') || open[0];
    default: return open[0]; // kin, relayscene, stage: authored choices with no stake on the card
  }
}
// The Table as a last chance (C13). The bot sits when the price at the door
// is ready (table-judgment.js), never on a calendar: the shared judgment's
// day-125 sit is off for the play loop (w5, evidence/2026-12-17/landing-
// endings: with it on, runs that would live to day 150 ended in a downgraded
// seat on days 124-128). A player who sees Haven going under takes the seat
// while it is still there, but only on the dangers the game itself shows:
// the last empty night before the scattering (the clock the game announces,
// "N more empty nights and people leave"; Havens fell that way with 38
// people and none lost the week before), or Haven down to five, a few lives
// from the last bearer (the village dies with them). The old third read (a
// pantry under two days and fewer people than a week ago) was a guess at
// danger, not the game's clock; it is gone. Sitting at the first empty bins
// was tried and lost Tables a waiting bot went on to win (evidence/2026-12-16
// /haven-life-coverage). PL_TABLE_STRICT=1 keeps the shared judgment alone.
function tableLastChance(P, ctx) {
  if (process.env.PL_TABLE_STRICT === '1') return false;
  const st = P.status() || {};
  const n = st.rosterCount || 0;
  if (n <= 0) return false;
  const rs = P.reserve() || {};
  const lastNight = !!rs.warning && (rs.kcal || 0) <= 0 && rs.remaining <= 1;
  return n <= 5 || lastNight;
}
// The muster (shelter.js): Haven barred its own door because a wave-4+
// monster hunts the treeline ("it is beyond us"). The hall's work goes on
// and the yard in pairs; the card offers a sortie, a call for a neighbour's
// help, and stand-down, and says what the village knows of the monster. A
// player keeps the door barred unless Haven cannot eat (under a day of
// food); sends for help when a neighbour is linked; sends the sortie once
// neighbours stand at the door or the village knows what works on it, and
// after a sortie that came back beaten sends another only when something
// changed (more neighbours came, the trick was found, a new muster); and
// when a threat was stood down, musters everyone back inside. (Sending the
// sortie every day help stood at the door cost 22 sorties, 134k kcal and two
// villagers a run in the census, evidence/2026-12-17/evening-deeds.) The bot used
// to press whatever the card offered: it stood the village down into the
// monster most evenings and villagers died outside
// (evidence/2026-12-17/evening-deeds). PL_SHELTER=old is that bot, for an A/B.
function shelterAnswer(P, a, ctx) {
  ctx = ctx || {};
  const by = id => (a.choices || []).find(x => x.id === id && x.ok !== false);
  if (by('muster')) return by('muster');
  const days = (P.status() || {}).pantryDays;
  if (by('standdown') && days != null && days < 1) return by('standdown');
  if (by('help')) return by('help');
  const text = String(a.text || '');
  const helpN = Number((text.match(/(\d+) party of neighbours at the door/) || [])[1] || 0);
  const trick = /what works on it:/.test(text);
  if (by('sortie') && (helpN || trick)) {
    const m = ((P.st() || {}).village || {}).shelterMustered || {};
    const key = [m.since, helpN, trick ? 1 : 0].join('|');
    if (ctx.plSortieKey === key) return null;
    ctx.plSortieKey = key;
    return by('sortie');
  }
  return null;
}
// Teeth at the door (comms.js): the aid card offers a runner, the signal
// fire, the System relay or an ability cry. A player makes one call and
// waits for it to be answered; they call again only when the call died on
// the road. The bot pressed a call every evening the card showed,
// and once the muster card could ask for help the runners it kept sending
// died on the road (19 in 8 census runs). PL_AID=old is that bot.
function aidAnswer(P, a, ctx) {
  const crisis = (P.st() || {}).aidCrisis;
  const out = ((crisis && crisis.calls) || []).some(x => x && x.result !== 'died');
  return out ? null : askChoice(P, a, ctx);
}
// Petitioners at the fire (villageAgency.js): a player asks at most one
// question, then calls the moot, and votes when the moot asks them to. The
// bot used to spend its evening answer on question after question (it took
// the first choice, a question), so petitions expired before any moot
// (review 2026-12-17: 21 merge asks, almost no votes). PL_PET=old is that bot.
// The card lists only the questions not yet asked (four when none was).
function petitionAnswer(P, a, ctx) {
  const open = (a.choices || []).filter(x => x.ok !== false);
  if (open.some(x => /^vote:accept$/.test(x.id)) && !open.some(x => x.id === 'moot')) return askChoice(P, a, ctx);
  const qs = open.filter(x => /^q:/.test(x.id));
  if (qs.length >= 4) {
    // Which question is judged from what Haven needs, not a coin (w6 r4
    // removed the bot's coins): what they bring when the stores are short,
    // otherwise why they came.
    const short = (havenView(P).days || 0) < AFFORD_DAYS;
    const q = qs.find(x => x.id === (short ? 'q:bring' : 'q:why')) || qs[0];
    const r = P.havenAnswer(a.id, q.id);
    bump(ctx, 'plPetQuestion');
    if (!(r && r.ok)) return null;
  }
  const moot = ((P.havenAsks() || []).find(x => x.id === a.id) || a).choices.find(x => x.id === 'moot' && x.ok !== false);
  if (moot) bump(ctx, 'plPetMoot');
  return moot || null;
}
// PL_ASKS=0 leaves every evening ask unanswered and PL_ASK_SKIP=kind,kind
// leaves those kinds (an A/B arm for the evening's cost to villagers' own
// paths: scripts/evening-deeds-census.js).
function eveningAsks(P, ctx) {
  if (process.env.PL_ASKS === '0') return;
  const skip = new Set(String(process.env.PL_ASK_SKIP || '').split(',').filter(Boolean));
  const seen = {};
  for (let i = 0; i < 6 && !P.over() && !P.inCombat(); i++) {
    const asks = (P.havenAsks() || []).filter(a => !seen[a.id]);
    if (!asks.length) break;
    const a = asks[0];
    seen[a.id] = 1;
    bump(ctx, 'plAskSeen'); bump(ctx, 'plAskSeen_' + a.kind);
    if (skip.has(a.kind)) { bump(ctx, 'plAskSkipped'); continue; }
    let c = null;
    if (a.kind === 'aid' && process.env.PL_AID !== 'old') {
      c = aidAnswer(P, a, ctx);
      if (!c) { bump(ctx, 'plAidHeld'); continue; }
    } else if (a.kind === 'pet' && process.env.PL_PET !== 'old') {
      c = petitionAnswer(P, a, ctx);
      if (!c) continue;
    } else if (a.kind === 'shelter' && process.env.PL_SHELTER !== 'old') {
      c = shelterAnswer(P, a, ctx);
      if (!c) { bump(ctx, 'plShelterHeld'); continue; }
    } else {
      // Someone asking to join: another mouth. Taken in when the card's
      // answer field says Haven can feed them (a.fed, membership.js
      // foodSupports, which counts their own work and the stores), turned
      // away when it says not. POLICY REVISION (w10 2026-12-25, the lead's
      // joining d): the bot's own extra rule, the pantry at AFFORD_DAYS or
      // more, is gone; the card is the game's own answer. Runs before and
      // after this are not the same player.
      // A card with no answer field (a game before the field, the package
      // holdout's base) gives its answer in its words, from the same
      // foodSupports: "Another mouth the pantry can't feed." (appFed).
      // Someone means to bury their dead: let them go, unless the row says
      // what killed them may still be out there; then go with them.
      if (a.kind === 'bury') c = a.choices.find(x => x.id === (/still be out there/.test(a.text) ? 'with' : 'say'));
      else if (a.kind === 'app') c = a.choices.find(x => x.id === (appFed(a) ? 'accept' : 'refuse'));
      else c = askChoice(P, a, ctx);
      if (c) bump(ctx, 'plAskJudged_' + a.kind);
    }
    if (!c) continue;
    const r = P.havenAnswer(a.id, c.id);
    bump(ctx, 'plAskAnswered'); bump(ctx, 'plAsk_' + a.kind);
    if (r && r.ok) bump(ctx, 'plAskOk_' + a.kind);
    if (P.st().scholar.tableChoices) tableScreen(P, ctx);
  }
}
// The Table's seat and a located titan's verbs are standing rows at the fire
// (havenLife.js havenGatherings), never an evening ask (Steve 2026-12-17). A
// player looks at them when they choose: the seat when the shared judgment
// or the last chance says sit; the titan's war council once, then Haven's
// blades and the allies' arms now and then.
function standingRows(P, ctx) {
  let gs = P.havenGatherings() || [];
  let seat = gs.find(x => x.id === 'table:seat');
  // Home to sit (the knowing lane, 2026-12-29, seed 63132): the seat row can
  // say "Return to Haven to take your seat" (table.js tableEntryBlock) at the
  // evening look, when the bearer is outside the hall with no remote reach.
  // On 63132 it said so every evening from day 125 to day 258, while the row
  // read "would hear you out", and the seat was never taken. When the sit
  // rule would sit, the bot goes in as a player does, by the routes it
  // already uses: at Haven, the hall's way back in (gardenDo 'inside',
  // enterBuilding); away with no walk under way, "Head home" (journeyWalk,
  // as strandedHome). Then it reads the row again. PL_NOSEATHOME=1 is the
  // old bot, for an A/B.
  if (seat && seat.ok === false && !process.env.PL_NOSEATHOME && /Return to Haven/.test(seat.why || '')
      && ((P.tableJudgeAway ? P.tableJudgeAway() : P.tableJudge()) || tableLastChance(P, ctx))) {
    bump(ctx, 'plTableHome');
    if (P.journeyAtHome()) {
      if (P.gardenDo('inside')) bump(ctx, 'plTableHomeIn');
    } else if (!P.st().journey && !P.inCombat()) {
      const r = P.journeyWalk(true) || {};
      bump(ctx, r.stop === 'nohome' ? 'plNoWayHome' : 'plTableHomeWalk');
      if (P.st().journey && !P.inCombat()) ctx.plToday = { kind: 'home', worked: true, target: null, stranded: true };
      else if (P.journeyAtHome() && !P.inCombat()) P.gardenDo('inside');
    }
    if (P.over() || P.inCombat()) return;
    gs = P.havenGatherings() || [];
    seat = gs.find(x => x.id === 'table:seat');
  }
  if (seat) {
    bump(ctx, 'plTableOffered');
    if (seat.ok !== false) {
      bump(ctx, 'plTableReady');
      if (!P.tableJudge() && !tableLastChance(P, ctx)) bump(ctx, 'plTableWaits');
      else {
        if (!P.tableJudge()) bump(ctx, 'plTableLastChance');
        const r = P.havenGatherDo(seat.id);
        bump(ctx, 'plTableSeat');
        if (r && r.ok) tableScreen(P, ctx);
        return;
      }
    }
  }
  const by = re => gs.find(x => re.test(x.id) && x.ok !== false);
  const sat = ctx.plTitanCouncil || {};
  const council = by(/^titan:council:/);
  let c = null;
  if (council && !sat[council.id]) { sat[council.id] = 1; ctx.plTitanCouncil = sat; c = council; }
  else {
    // Haven goes to the titan's war when it has the people and the food to
    // send; it outfits the war when only the food is there (no coin).
    const commit = by(/^titan:commit:/), outfit = by(/^titan:outfit:/);
    const H = havenView(P);
    c = (H.people >= LINE_PEOPLE && H.days >= AFFORD_DAYS && commit) || (H.days >= AFFORD_DAYS * 2 && outfit) || null;
  }
  if (!c) return;
  const r = P.havenGatherDo(c.id);
  bump(ctx, 'plTitan_' + c.id.split(':')[1]);
  // The commit asks to be pressed twice ("tap again").
  if (/^titan:commit:/.test(c.id) && r && r.ok) { const r2 = P.havenGatherDo(c.id); if (r2 && r2.ok) bump(ctx, 'plTitanCommit'); }
  if (P.st().scholar.tableChoices) tableScreen(P, ctx);
}
// The Table's own screen: the engine's prompt and options, pressed one at
// a time (chooseTableOption), chosen by capable's scoring.
function tableScreen(P, ctx) {
  let n = 0, lastSig = null, stall = 0;
  while (!P.over() && n < 30) {
    if (P.inTableFight()) break; // a trial fight: the harness plays it
    const tc = P.st().scholar.tableChoices;
    if (!tc || !tc.options || !tc.options.length) break;
    const sig = tc.frame + '|' + tc.options.map(o => o.id).join(',');
    if (sig === lastSig && ++stall >= 2) break;
    lastSig = sig;
    let T = {};
    try { T = P.tableState() || {}; } catch (e) { T = {}; }
    let best = null;
    for (const o of tc.options) { const sc = P.tableScore(o, T, tc.prompt, ctx); if (!best || sc > best.sc) best = { o, sc }; }
    P.chooseTableOption(best.o.id);
    n++; bump(ctx, 'plTableAnswers');
    if (/^path:/.test(best.o.id)) ctx.plTablePath = best.o.id.slice(5);
  }
}
// A villager's link idea (w10 2026-12-25, bot revision for the three
// answers): meet them as equals when that is offered and the pantry holds
// AFFORD_DAYS days; else bind them when the card does not say
// they'd likely refuse; else not now. Read off the answers' own words and
// the pantry line, the same in both arms.
function linkAnswer(P, ctx, ch) {
  const eq = ch.find(c => c.id === 'link:equals'), bind = ch.find(c => c.id === 'link:accept'), no = ch.find(c => c.id === 'link:decline');
  if (!eq && !bind && !no) return null;
  const days = (P.status() || {}).pantryDays;
  let pick = null;
  if (eq && (days == null ? 0 : days) >= AFFORD_DAYS) pick = eq;
  else if (bind && !/likely refuse/.test(bind.label || '')) pick = bind;
  else pick = no || bind || eq;
  if (pick) bump(ctx, 'plLink_' + pick.id.split(':')[1]);
  return pick;
}
function talk(P, ctx, vid) {
  const r = P.havenPersonDo(vid, 'talk');
  if (!r || !r.ok) { bump(ctx, 'plTalkRefused'); return; }
  bump(ctx, 'plTalks');
  for (let t = 0; t < 6; t++) {
    const ts = P.havenTalkState(vid);
    if (!ts || !ts.active) break;
    const ch = readMoot(P.game, ts.choices || [], ctx).filter(c => c.id !== 'leave' && !(foodPromise(c.id) && foodFavorHeld(P.game, vid)));
    if (!ch.length) break;
    // The conversation's own next thread: the first choice not yet taken
    // with this person (no coin; review 2026-12-17).
    const used = ((ctx.plTalkUsed = ctx.plTalkUsed || {})[vid] = ctx.plTalkUsed[vid] || {});
    const c = linkAnswer(P, ctx, ch) || ch.find(x => !used[x.id]) || ch[0];
    used[c.id] = 1;
    const rr = P.havenTalkReply(vid, c.id);
    bump(ctx, 'plTalkReplies');
    if (!rr || rr.ended) break;
  }
  const ts = P.havenTalkState(vid);
  if (ts && ts.active) P.havenTalkEnd(vid);
}
// Companions (review 2026-12-17: the bot never managed its party). A person
// asks someone along in conversation (the "invite_party" choice, offered once
// the party is known to them and the other trusts them). The bearer keeps
// PARTY_WANT beside them: asked are the people at Haven who are well, most
// trusted first. PL_NOPARTY=1 is the A/B arm.
const PARTY_WANT = 2;
function partyUp(P, ctx) {
  if (process.env.PL_NOPARTY || P.over() || P.inCombat()) return;
  const v = P.st().village || {};
  const size = () => ((P.st().village || {}).party || []).length;
  if (size() >= Math.min(PARTY_WANT, v.partyMax || 3)) return;
  const trust = v.trust || {}, hp = v.health || {}, sick = v.sick || {};
  const party = v.party || [];
  const ppl = (P.havenPeople() || []).filter(p => !party.includes(p.vid) && !sick[p.vid] && (hp[p.vid] == null ? 100 : hp[p.vid]) >= 70
    && (p.acts || []).some(a => a.id === 'talk' && a.ok !== false))
    .sort((a, b) => (trust[b.vid] || 0) - (trust[a.vid] || 0));
  for (const p of ppl.slice(0, 2)) {
    if (size() >= PARTY_WANT) break;
    const r = P.havenPersonDo(p.vid, 'talk');
    if (!r || !r.ok) continue;
    const ts = P.havenTalkState(p.vid);
    const inv = ts && (ts.choices || []).find(c => c.id === 'invite_party');
    if (inv) {
      bump(ctx, 'plInviteAsked');
      const n0 = size();
      P.havenTalkReply(p.vid, inv.id);
      if (size() > n0) bump(ctx, 'plInviteJoined');
    }
    const t2 = P.havenTalkState(p.vid);
    if (t2 && t2.active) P.havenTalkEnd(p.vid);
  }
}
// The evening's food ask. With no figures on the card, the first of forage or
// hunt it offers, as before. With them (foodStore.js askFoodRead), the work
// the card says brings most over that person's own day; none that brings more,
// nobody asked. Work with no figure yet is tried by one person at a time.
function foodAskPick(Game, P, vid, opts) {
  if (!Game || !readsAskCard(Game)) return opts.find(x => x.id === 'forage' || x.id === 'hunt') || null;
  const rows = opts.filter(x => ['forage', 'hunt', 'fish'].includes(x.id) && x.ok !== false).map(o => ({ o, g: foodAskGain(Game, vid, o.id) }));
  if (rows.some(x => x.o.now)) return null; // already on food work: the morning moves them
  const best = rows.filter(x => x.g != null).sort((a, b) => b.g - a.g)[0];
  if (best && best.g > 0) return best.o;
  const on = Object.values((P.st().village || {}).assignments || {});
  const untried = rows.find(x => x.g == null && !on.some(a => a && a.task === x.o.id));
  return untried ? untried.o : null;
}
function people(P, ctx, days, Game) {
  const ppl = P.havenPeople() || [];
  if (!ppl.length) return;
  bump(ctx, 'plPeopleSeen');
  // Who needs you first: a comfort, an amends, a request ready; then the one
  // not spoken with for longest (no coin).
  // Someone whose card says they want a word is heard first, by talking
  // (their Talk row: "They want a word with you", havenLife.js). A link
  // idea keeps two days; the rotation alone let most die unheard (the
  // national-drop diagnostic, 2026-12-28). PL_NOASKED=1 is the old bot.
  const asked = process.env.PL_NOASKED ? [] : ppl.filter(p => p.acts.some(a => a.id === 'talk' && a.ok !== false && /want a word/i.test(a.sub || ''))).slice(0, 1);
  const needs = ppl.filter(p => !asked.includes(p) && p.acts.some(a => ['comfort', 'amends', 'mediate', 'confront', 'usename'].includes(a.id) || (a.id === 'errand' && a.ok)));
  const who = asked.concat(needs.slice(0, 2));
  const seenDay = (ctx.plPersonDay = ctx.plPersonDay || {});
  const quiet = ppl.filter(p => !who.includes(p)).sort((a, b) => (seenDay[a.vid] || 0) - (seenDay[b.vid] || 0))[0];
  if (quiet) who.push(quiet);
  for (const p of who) seenDay[p.vid] = (P.st().scholar || {}).day || 0;
  // A press can change another person's card (w13's r4 audit: confronting A
  // spends a story A and B both know, and B's Confront row is gone; 112
  // presses a player could not make). Each person's rows are read again
  // from the card after any press, as the screen redraws. PL_PEOPLE_STALE=1
  // is the old bot, which acted on the first read.
  const stale = process.env.PL_PEOPLE_STALE === '1';
  let pressed = false;
  for (const p0 of who) {
    const p = (stale || !pressed) ? p0 : (P.havenPeople() || []).find(x => x.vid === p0.vid);
    if (!p) { bump(ctx, 'plPersonGone'); continue; }
    if (p !== p0) bump(ctx, 'plPersonReread');
    let acts = p.acts.filter(a => a.ok !== false);
    const has = id => acts.find(a => a.id === id);
    const reread = () => { if (stale) return; const q = (P.havenPeople() || []).find(x => x.vid === p.vid); acts = q ? q.acts.filter(a => a.ok !== false) : []; };
    const act = (id, arg) => { const r = P.havenPersonDo(p.vid, id, arg); pressed = true; bump(ctx, 'plPerson_' + id); if (r && r.ok) bump(ctx, 'plPersonOk_' + id); return r; };
    if (asked.includes(p0)) { bump(ctx, 'plHeardAsked'); talk(P, ctx, p.vid); pressed = true; }
    else if (has('comfort')) { const o = (has('comfort').opts || [])[0]; act('comfort', o && o.id); }
    else if (has('amends')) act('amends');
    else if (has('errand') && !(NOFOODCALLS('promise') && !/what you saw/.test(has('errand').label || ''))) act('errand');
    // Diplomatic Incident's row (villager-learning.js takeSides): the one of
    // them who trusts you more is in the right. PL_NOSIDES=1 never presses it.
    else if (has('sides') && !process.env.PL_NOSIDES) {
      const tr = (P.st().village || {}).trust || {}, o = (has('sides').opts || []).slice().sort((a, b) => (tr[b.id] || 0) - (tr[a.id] || 0))[0];
      act('sides', o && o.id);
    } else if (has('mediate')) act('mediate');
    else if (has('usename')) {
      const r = act('usename');
      // A name somebody here has already is refused: the next one on the list.
      const at = String(p.vid).split('').reduce((h, ch) => h + ch.charCodeAt(0), 0);
      if (r && r.naming) for (let i = 0; i < USE_NAMES.length; i++) {
        const q = act('usename', USE_NAMES[(at + i) % USE_NAMES.length]);
        if (!(q && q.result && q.result.taken)) break;
      }
    } else if (has('confront')) act('confront');
    else { talk(P, ctx, p.vid); pressed = true; }
    reread();
    // Food for someone hungry when the pantry is deep; a hand with food when
    // it is short (the People row shows who is hungry, the meter the pantry).
    const hungry = (((P.st().village || {}).needs || {})[p.vid] || {}).hunger >= 40;
    if (has('give') && !NOFOODCALLS('give') && days >= 8 && hungry) { const o = (has('give').opts || [])[0]; if (o) act('give', o.id); }
    if (has('ask') && !NOFOODCALLS('ask') && days < FOOD_ASK_DAYS) { const o = foodAskPick(Game, P, p.vid, has('ask').opts || []); if (o) act('ask', o.id); else if (Game && readsAskCard(Game)) bump(ctx, 'plFoodAskHeldBack'); }
  }
}
// The watch (w5's dice conversions, 2026-12-17: a night theft is seen only
// by someone on watch). A player asks one person on their card, "Could you
// patrol for threats?", when there is reason to: a known thief, that is a
// theft read in the last WATCH_THEFT_DAYS. Only with a village big enough to spare one (LINE_PEOPLE), and only someone
// the card calls "A natural" and not already asked for work today; card
// order among them. A refusal moves to the next, three asks at most.
// The patrol is a hunt: the game sends the patroller at the nearest roaming
// monster (game.js resolvePatrol). Posted every evening the pantry held 14
// days ("stores worth taking"), on anyone not "Not their strength", it
// took people off the day's work (w7's panel, 61001-61016, 100 days: the
// wide watch ended lower than none, w7: 1,221 resident-days and 1 village
// lost against no watch; not from deaths: the "patrol combat" death records first
// counted here, 40 on seeds 61004/61006/61013, are monsters the patrollers
// killed, resolvePatrol killCorpse kind 'monster'; no patroller was lost),
// while the watch it posts is never present when a theft is judged (game
// finding). Strangers in Haven are no reason either: a visitor's theft is
// never seen, watch or not (betrayal.js hostileVisitorTick: witnessed
// false), so that patrol is all cost. On non-goal seeds 61001-61016, with
// skills on, the watch posted for strangers and stores took Haven from
// 25,719 resident-days (no watch) to 19,076. PL_WATCH_WIDE=1 keeps the old
// reasons (theft, strangers, stores) and patrollers for an A/B; PL_NOWATCH=1
// posts none.
const WATCH_THEFT_DAYS = 7, WATCH_STORE_DAYS = 14, WATCH_ASKS = 3;
// The night's theft, as the game marks it. The game marks the night it says
// "Something went missing from the pantry in the night" or "... seen near
// the stores in the night" (corruption.js: the stage-0 theft sets the stage
// to 1); that mark is what the player was told. Who it was stays unread:
// only that a theft happened, once each. Read from state, never the
// narration (lead 2026-12-18: sims silence say, so a log reader played one
// way in the browser and another in sims).
function readNight(P, ctx) {
  const ps = ((P.st().village || {})._psychoState) || {};
  const was = ctx.plTheftStage || (ctx.plTheftStage = {});
  for (const k of Object.keys(ps)) {
    const stg = (ps[k] && ps[k].stage) || 0;
    if (stg >= 1 && !(was[k] >= 1)) {
      ctx.plTheftDay = (P.st().scholar || {}).day || 0;
      bump(ctx, 'plTheftMarked');
    }
    was[k] = stg;
  }
}
function watchReasons(P, ctx) {
  const d = (P.st().scholar || {}).day || 0, out = [];
  if (ctx.plTheftDay != null && d - ctx.plTheftDay <= WATCH_THEFT_DAYS) out.push('theft');
  if (process.env.PL_WATCH_WIDE === '1' && ((P.st().village || {}).visitors || []).length) out.push('strangers');
  if (process.env.PL_WATCH_WIDE === '1' && (P.status().pantryDays || 0) >= WATCH_STORE_DAYS) out.push('stores');
  return out;
}
function postWatch(P, ctx) {
  if (process.env.PL_NOWATCH === '1') return null;
  const why = watchReasons(P, ctx);
  if (!why.length) return null;
  const asg = (P.st().village || {}).assignments || {};
  if (averse(ctx)) { bump(ctx, 'plAverseNoPatrol'); return null; }
  if (Object.keys(asg).some(id => asg[id] && asg[id].task === 'patrol')) { bump(ctx, 'plWatchHeld'); return 'held'; }
  if ((P.status().rosterCount || 0) < LINE_PEOPLE) { bump(ctx, 'plWatchShort'); return null; }
  const natural = c => /A natural/.test(c.o.sub || '') ? 0 : 1;
  const can = (P.havenPeople() || []).map(p => {
    const ask = (p.acts || []).find(a => a.id === 'ask' && a.ok !== false);
    return { vid: p.vid, o: ask && (ask.opts || []).find(o => o.id === 'patrol') };
  }).filter(c => c.o && !asg[c.vid] && (process.env.PL_WATCH_WIDE === '1' ? !/Not their strength/.test(c.o.sub || '') : /A natural/.test(c.o.sub || '')));
  const order = can.map((c, i) => [c, i]).sort((a, b) => natural(a[0]) - natural(b[0]) || a[1] - b[1]).map(x => x[0]);
  for (const c of order.slice(0, WATCH_ASKS)) {
    bump(ctx, 'plWatchAsk');
    const r = P.havenPersonDo(c.vid, 'ask', 'patrol');
    if (r && r.ok) {
      bump(ctx, 'plWatchPosted');
      for (const w of why) bump(ctx, 'plWatchFor_' + w);
      ctx.plWatchDay = (P.st().scholar || {}).day || 0;
      ctx.plWatchWho = c.vid;
      return c.vid;
    }
  }
  return null;
}
// The early call (w7's exam calendar, Steve 2026-12-18: "A village that has
// mastered its wave can call the next one early, for bigger rewards and the
// audience"). The row ('wave:call') is shown only once the top wave is
// mastered; its line names the price ("Price: 2 new kinds (Black Bear,
// Hushwolf) hunt from tonight") before the prize. A player calls it when
// Haven can stand a harder act now: the pantry holds EARLY_CALL_DAYS, the
// bearer is fit (STRIKE_HP), Haven has its line of people (LINE_PEOPLE) and
// none of them is hurt under EARLY_CALL_HP, no muster is on, and at most
// EARLY_CALL_UNKNOWN of the kinds the price names are ones Haven does not
// know (the line names the known ones). No coin. PL_EARLY_CALL=0 never calls.
// PL_EC_DAYS, PL_EC_PEOPLE, PL_EC_BEARER, PL_EC_HP and PL_EC_UNKNOWN set the
// thresholds for a sweep (evidence/2026-12-18/early-call-sweep): on 16 matched
// non-goal seeds every setting that called lost a village the control kept
// and added bearer deaths; these values never called there.
function ecEnv(k, d) { const x = process.env[k]; return x != null && x !== '' && isFinite(+x) ? +x : d; }
const EARLY_CALL_DAYS = ecEnv('PL_EC_DAYS', 10), EARLY_CALL_HP = ecEnv('PL_EC_HP', 60), EARLY_CALL_UNKNOWN = ecEnv('PL_EC_UNKNOWN', 1);
const EARLY_CALL_PEOPLE = ecEnv('PL_EC_PEOPLE', LINE_PEOPLE), EARLY_CALL_BEARER = ecEnv('PL_EC_BEARER', STRIKE_HP);
function earlyCallPrice(sub) {
  const m = /Price: (\d+) new kinds? (?:\(([^)]*)\) )?hunts? from tonight/.exec(String(sub || ''));
  if (!m) return /the next act airs tonight/.test(String(sub || '')) ? { kinds: 0, known: 0 } : null;
  const names = m[2] ? m[2].replace(/…$/, '').split(',').map(x => x.trim()).filter(Boolean) : [];
  return { kinds: +m[1], known: names.length + (m[2] && /…$/.test(m[2]) ? 1 : 0) };
}
function earlyCallReads(P, row, days) {
  const v = P.st().village || {}, H = havenView(P);
  if (days < EARLY_CALL_DAYS) return 'stores';
  if (H.hp < EARLY_CALL_BEARER) return 'bearer';
  if (H.roster < EARLY_CALL_PEOPLE) return 'people';
  if (v.shelterMustered) return 'muster';
  const hurt = (v.roster || []).some(id => id !== P.st().villagerId && (v.health || {})[id] != null && v.health[id] < EARLY_CALL_HP);
  if (hurt) return 'hurt';
  const pr = earlyCallPrice(row.sub);
  if (!pr) return 'price-unread';
  if (pr.kinds - pr.known > EARLY_CALL_UNKNOWN) return 'unknown-kinds';
  return 'call';
}
function earlyCall(P, ctx, gs, days, go) {
  const row = gs.find(x => x.id === 'wave:call' && x.ok !== false);
  if (!row) return false;
  bump(ctx, 'plEarlyCallSeen');
  const why = process.env.PL_EARLY_CALL === '0' ? 'arm-off' : averse(ctx) ? 'fightaverse' : earlyCallReads(P, row, days);
  if (why !== 'call') { bump(ctx, 'plEarlyCallPassed_' + why); return false; }
  const r = go(row);
  if (r && r.ok) bump(ctx, 'plEarlyCall');
  return !!(r && r.ok);
}
const GRAIN_DAYS = 10, ARREARS_CALL_DAYS = 8, FORGIVE_DAYS = 16, BUYOUT_KCAL = 8000, PROPOSE_GAP = 14;
function gatherings(P, ctx, days) {
  const gs = P.havenGatherings() || [];
  const g = id => gs.find(x => x.id === id && x.ok !== false);
  const go = (x) => { const r = P.havenGatherDo(x.id); const k = x.id.split(':')[0]; bump(ctx, 'plGather_' + k); if (r && r.ok) bump(ctx, 'plGatherOk_' + k); return r; };
  earlyCall(P, ctx, gs, days, go);
  for (const x of gs.filter(y => /^respects:/.test(y.id) && y.ok !== false)) go(x);
  // The old row "Pay tribute to X" (a game before tributeWeek.js). The new
  // game's only tribute row is "Pay the rest", after a part answered on the
  // card; the bot answers the week from the card alone and leaves it.
  for (const x of gs.filter(y => /^tribute:/.test(y.id) && y.ok !== false && /^Pay tribute to /.test(y.label || ''))) { if (NOFOODCALLS('asked')) foodLapse(ctx, 'linktribute'); else go(x); }
  const last = ctx.plFeastDay == null ? -99 : ctx.plFeastDay, d = (P.st().scholar || {}).day || 0;
  if (g('feast') && !NOFOODCALLS('feast') && days >= 8 && d - last >= 10) { if ((go(g('feast')) || {}).ok) ctx.plFeastDay = d; }
  // Shelter when the card says everyone's roof is full (room for the next
  // who would join).
  const sh = g('shelter');
  if (sh) { const m = /(\d+)\/(\d+) housed/.exec(sh.sub || ''); if (m && +m[1] >= +m[2]) go(sh); }
  // Bigger bins (2026-12-17): a player builds when the pantry sits near its
  // cap; the card says how full it is and what the work costs.
  const sb = g('storage');
  if (sb && !NOFOODCALLS('storage')) { const m = /Pantry ([\d,]+) \/ ([\d,]+) kcal/.exec(sb.sub || ''); if (m && +m[1].replace(/,/g, '') >= 0.8 * +m[2].replace(/,/g, '')) go(sb); }
  // The links, the neighbours, the ladder, the relay: each read off its card
  // and the pantry, as a person at the fire would (no coin, 2026-12-18).
  const first = re => gs.find(y => re.test(y.id) && y.ok !== false);
  // Pressed at most once per gap days under one key; true when pressed.
  const once = (x, key, gap) => {
    const seen = ctx.plGatherDay || (ctx.plGatherDay = {});
    if (!x || d - (seen[key] ?? -99) < gap) return false;
    seen[key] = d;
    go(x);
    return true;
  };
  // A link kept: the grain the card offers once a week, when the pantry is deep.
  if (days >= GRAIN_DAYS && !NOFOODCALLS('asked')) for (const x of gs.filter(y => /^grain:/.test(y.id) && y.ok !== false)) go(x);
  for (const x of gs.filter(y => /^capstone:/.test(y.id) && y.ok !== false)) go(x);
  // Short: ask the links for food and draw the league's famine relief.
  if (days < 2 && !NOFOODCALLS('aid')) { const a = first(/^aidreq:.*:food$/); if (a) go(a); const p = first(/^pool:2000$/); if (p) go(p); }
  // Deep: the aid debt is repaid, a starving neighbour fed (one a week each).
  if (days >= 8 && !NOFOODCALLS('asked')) {
    const r = first(/^repay:/); if (r) go(r);
    const fam = first(/^famine:/); if (fam) once(fam, fam.id, 7);
  }
  // An old debt owed to Haven: called in while the pantry is not deep,
  // forgiven (their trust) once Haven has food to spare.
  const arr = NOFOODCALLS('aid') && days < ARREARS_CALL_DAYS ? null : first(/^arrears:/);
  if (arr && days < ARREARS_CALL_DAYS) go(arr);
  else if (arr && days >= FORGIVE_DAYS) { const fg = gs.find(y => y.id === 'forgive:' + arr.id.slice(8) && y.ok !== false); if (fg) go(fg); }
  // The feast bundle's buy-out when the pantry keeps 8 days after paying.
  const bo = g('buyout');
  if (bo && !NOFOODCALLS('asked') && days >= 12) {
    const H = havenView(P);
    const per = H.days > 0 ? H.kcal / H.days : 0;
    if (per > 0 && (H.kcal - BUYOUT_KCAL) / per >= 8) go(bo);
  }
  // Neighbours: only one that thinks well of Haven is asked (a cold ask
  // costs their regard, hierarchy.js proposeLink); an understanding first,
  // then, allies, a covenant; a trade league after a covenant came to
  // nothing; asking them to bow only when they are starving. One proposal
  // an evening, the same village at most once a fortnight.
  const warm = gs.filter(y => /^bow:/.test(y.id) && /think well of us/.test(y.sub || '')).map(y => y.id.slice(4));
  for (const vid of warm) {
    const card = re => gs.find(y => y.id === re + vid && y.ok !== false);
    const x = card('understanding:') || (gs.some(y => y.id === 'famine:' + vid) && card('askbow:'))
      || ((ctx.plCovenantTried || {})[vid] != null ? card('trade:') : card('covenant:'));
    if (!once(x, 'propose:' + vid, PROPOSE_GAP)) continue;
    if (/^covenant:/.test(x.id)) (ctx.plCovenantTried || (ctx.plCovenantTried = {}))[vid] = d;
    bump(ctx, 'plProposed');
    break;
  }
  // The relay: its log is read when its counts have moved since the last
  // read (the office's own counts, the state: the row says them in words
  // since 2026-12-28); the wires probed and the System communed with once a
  // week.
  const rl = first(/^relay:log$/);
  const swc = ((P.st && P.st()) || {}).switchboard || {};
  const rlKey = [swc.routed | 0, swc.delayed | 0, swc.edited | 0].join('|');
  if (rl && rlKey !== ctx.plRelaySeen) { ctx.plRelaySeen = rlKey; go(rl); }
  once(first(/^relay:probe$/), 'relay:probe', 7);
  once(first(/^relay:commune$/), 'relay:commune', 7);
}
function evening(P, ctx, Game) {
  try {
    const days = P.status().pantryDays || 0;
    bump(ctx, 'plEvenings');
    // Haven's head-count by day, for the Table's last chance.
    (ctx.plRosterHist = ctx.plRosterHist || {})[(P.st().scholar || {}).day || 0] = P.status().rosterCount || 0;
    eveningAsks(P, ctx);
    if (P.over() || P.inCombat()) return;
    standingRows(P, ctx);
    if (P.over() || P.inCombat()) return;
    if (P.st().scholar.tableChoices) tableScreen(P, ctx);
    people(P, ctx, days, Game);
    partyUp(P, ctx);
    gatherings(P, ctx, days);
    readNight(P, ctx);
    postWatch(P, ctx);
  } catch (e) { note(ctx, 'evening: ' + e.message); }
}

const playloop = {
  id: 'playloop',
  desc: 'plays only the play loop: journeys by need, place actions, standoff moves, the fight\'s choices, the counter at home, the fire (Haven fights, contest cards and talk at Haven via capable)',
  SURFACE,
  // The probe arms this policy plays itself (goals-probe.js POLICY_ARMS):
  // fightaverse (averse, above) and nofood (w9), each read from ctx.arm.
  honorsArms: ['nofood', 'fightaverse'],
  setup(Game, ctx) { playloop.lastCtx = ctx; watchBeatRules(Game); },
  upkeep(Game, ctx) {
    const P = surface(Game);
    try {
      if (!P.inCombat()) { strangerOver(P, ctx); kindOver(P, ctx); }
      readNight(P, ctx);
      if (P.over() || P.inCombat()) return;
      if (meetTrouble(P, ctx)) return;
      answerKnack(P, ctx);
      answerOffer(Game, P, ctx);
      answerGrowth(P, ctx);
      eatIfHungry(P, ctx);
      if (!shownMonster(P)) water(P, ctx);
      if (ctx.plToday) { continueDay(P, ctx); return; }
      if (strandedHome(P, ctx)) return;
      // The night often falls inside the day's last wait, before the evening
      // call: the last part at home is bedtime too.
      if (P.journeyAtHome() && P.part() >= 3) bedtime(P, ctx);
      if (P.journeyAtHome() && P.part() === 0 && !P.journeyPlanned()) {
        // The dawn screen takes the overnight broadcast before the day is chosen.
        const cast = P.feedDawn();
        if (cast) { bump(ctx, 'plDawnCast', cast.top.length); bump(ctx, 'plDawnListed', cast.rest.length); }
        homeAmmo(Game, P, ctx);
        dayOut(P, ctx);
      } else if (P.journeyAtHome() && P.part() === 2 && !P.st().journey && !process.env.PL_NODUSK) {
        finishAtHome(P, ctx);
        duskOut(P, ctx);
      }
    } catch (e) { note(ctx, 'upkeep: ' + e.message); }
  },
  daily(Game, ctx) {
    const P = surface(Game);
    try {
      if (!P.inCombat()) { strangerOver(P, ctx); kindOver(P, ctx); answerKnack(P, ctx); answerOffer(Game, P, ctx); answerGrowth(P, ctx); }
      if (ctx.plToday) continueDay(P, ctx);
      else strandedHome(P, ctx);
      if (P.journeyAtHome() && !P.st().journey) {
        finishAtHome(P, ctx);
        homeAmmo(Game, P, ctx);
        if (!process.env.PL_NOGARDEN) garden(P, ctx);
        staffHaven(Game, P, ctx);
        talkAtHaven(Game, P, ctx);
        if (!process.env.PL_NOHAVEN) evening(P, ctx, Game);
        eatIfHungry(P, ctx);
        debtComfort(P, ctx);
        bedtime(P, ctx);
        feed(P, ctx);
        sendHomeWhenOffered(P, ctx);
        const told = P.fireEvening() || [];
        bump(ctx, 'plFires'); bump(ctx, 'plToldAtFire', told.length);
      }
      strandWatch(P, ctx);
      // The night screen takes the day's System lines no screen showed.
      const cast = P.feedTonight();
      if (cast) { bump(ctx, 'plCastTop', cast.top.length); bump(ctx, 'plCastListed', cast.rest.length); }
    } catch (e) { note(ctx, 'daily: ' + e.message); }
  },
  fight(Game, ctx) {
    const P = surface(Game);
    const was = P.inCombat();
    let r;
    try { r = P.fightInPlace() ? choiceFight(P, ctx) : capable.fight(Game, ctx); } catch (e) { note(ctx, 'fightInPlace: ' + e.message); r = capable.fight(Game, ctx); }
    if (was && !P.inCombat()) { strangerOver(P, ctx); kindOver(P, ctx); }
    if (was) afterFight(P, ctx); // only when this press ended a fight
    return r;
  },
  // Contest cards: capable chooses; like the card, the last two System
  // lines said since the press ride on it (playloop.js decisionCard).
  contest(Game, ctx) {
    const P = surface(Game);
    const mark = P.logMark();
    const r = capable.contest(Game, ctx);
    try {
      const said = (P.playLines(mark, true) || []).filter(it => /\u{1F4FA}/u.test(it.text)).slice(-2);
      if (said.length) { P.playShow(said, 'contest'); bump(ctx, 'plContestCommentary', said.length); }
    } catch (e) { note(ctx, 'contest commentary: ' + e.message); }
    return r;
  },
};

function playloopSummary(ctx) {
  const out = {};
  for (const [k, v] of Object.entries(ctx || {})) if (/^pl[A-Z]/.test(k) && typeof v === 'number') out[k] = v;
  return out;
}

module.exports = { playloop, playloopSummary, SURFACE, garden: { garden, gardenWork, glazeWanted }, night: { sleepOut, meetTrouble, packInFight, fieldStores, legsHome }, fuel: { hearthWood, stashHearthWood, workPlace, finishAtHome }, skills: { SKILL_WHEN, useSkills }, field: { surface, fieldHunt, fieldForage, fieldFish }, table: { tableLastChance, eveningAsks, shelterAnswer, standingRows, evening }, dawn: { restAtDawn, dayOut, safeKind, fellThere, groundClosed }, early: { earlyCall, earlyCallReads, earlyCallPrice, EARLY_CALL_DAYS }, averse: { averse, averseRun, choiceFight }, staff: { staffHaven, askThroughCard, sendHomeWhenOffered, stashHome, releaseFoodAsks, FOOD_ASK_DAYS, water, DRY_WELL_BOTTLES }, day: { continueDay, getAway, afterFight }, strand: { strandWatch, surface }, held: { handleHeld, scoutReason }, knack: { answerKnack }, links: { linkAnswer, courtAtFire }, sense: { debtComfort, DEBT_NIGHTS, DEBT_DAYS, readyUsable, readNight, watchReasons, postWatch, counterHome, buildKit, handleMonster, askChoice, wearGear, partyUp, quietWoods, talk, people, fieldFish, tableScreen, foodAskPick, eveningAsks, bedtime, strandedHome, strangerMet, strangerRun, strangerOver, kindBegan, kindOver, strikeFirstReads, FOOD_ACTS, chooseKind, foodOrder, outFed, pickPlan, rememberOut, duskOut, fieldStores, gatherings, blockOffered, spotSeen, spotNothing, workPlace } };
