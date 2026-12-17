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
const { capable, chooseOffers, scoreTableOption, capableTalk, heldReadsWinning } = require('./capable');
const { priceReady: tablePriceReady } = require('./table-judgment');
const FB = require('../lib/fight-choice-bot');
const { counterPlay, workWater } = require('./competent');
const CT = require('./commons-talk');
const SC = require('./scatter-seek');

// The play loop's own choices: nothing else is reached on Game.
const SURFACE = [
  'journeyKinds', 'journeyStart', 'journeyWalk', 'journeyAtHome', 'journeyPlanned', 'journeyStay', 'journeyEnd',
  'areaActions', 'areaPrepare', 'areaDo', 'counterOptions', 'counterDo', 'fireEvening', 'gardenChoices', 'gardenDo',
  'standoffRead', 'standoffGoPlan', 'standoffWalkOut', 'standoffMove', 'standoffStrike',
  'landmarkHereActions', 'landmarkAct', 'clearBlockage', 'contestChoose', 'startCombat',
  'eat', 'drinkWater', 'status', 'inCombat', 'playerMonster', 'placeYield', 'placeRisk',
  'feedTonight', 'feedDawn', 'feedCount', 'playLines', 'playShow', 'villageCard', 'villageCardAction',
  'scatterActive', 'scatterOutlook',
  'placeSkillActions', 'placeSkillDo', 'heldHereActions', 'heldAct', 'heldRouteNote', 'fieldRead', 'fieldChoices', 'fieldDo',
  'feedGate', 'feedOptions', 'feedIt', 'hardSeasonAhead',
  'fightInPlace', 'fightChoices', 'fightChoose',
  // Haven's life in the evening form (havenLife.js, C12/C13), the field's
  // snares and stashes (fieldStores.js, C8), the Table's own screen.
  'havenAsks', 'havenAnswer', 'havenPeople', 'havenPersonDo', 'havenTalkState', 'havenTalkReply', 'havenTalkEnd',
  'havenGatherings', 'havenGatherDo', 'havenLifeLog', 'fieldStoreActions', 'fieldStoreBuryOptions', 'fieldStoreDo',
  'snaresOnMap', 'snareLedger', 'lootLedger', 'tablePreview', 'tableState', 'chooseTableOption',
];
// The presses after which the screen draws the action's last three lines
// (playloop.js act -> markLog, then the place or Haven line): the bot marks
// and shows them the same way, so systemFeed.js counts the System's lines a
// player would have read. The fire is not one: the night draws no log line,
// it takes the day's unseen System lines (feedTonight).
const SHOWN_AFTER = {
  journeyWalk: 'place', areaDo: 'place', standoffWalkOut: 'place', standoffMove: 'place', standoffStrike: 'place',
  landmarkAct: 'place', heldAct: 'place', villageCardAction: 'place', fieldStoreDo: 'place', havenAnswer: 'haven', havenPersonDo: 'haven', havenGatherDo: 'haven', clearBlockage: 'place', placeSkillDo: 'place', contestChoose: 'place', counterDo: 'haven', gardenDo: 'haven', journeyStay: 'haven',
  fieldDo: 'place',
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
  P.part = () => Game.dayPart || 0;
  P.over = () => !!Game.over;
  // What the player reads and sees, for answering a village (commons-talk):
  // the log lines, the places they know, the village card, the pantry.
  P.view = { get log() { return Game.log; }, get state() { return Game.state; }, villageCard: id => Game.villageCard(id), pantryKcal: () => Game.pantryKcal() };
  // Where the log stands before a press (the screen's markLog).
  P.logMark = () => { const log = Game.log || []; return { at: log.length ? log[log.length - 1] : null }; };
  // The Table screen's read, as a player reads the price at the door and
  // the prompt: capable's own judgment and scoring (table-judgment.js).
  P.tableJudge = () => tablePriceReady(Game);
  P.tableScore = (o, T, prompt, ctx) => scoreTableOption(Game, o, T, prompt, ctx);
  P.inTableFight = () => !!(Game.tbfight && !Game.tbfight.over);
  // The scattering clock the pantry warning reads (empty nights left).
  P.reserve = () => (typeof Game.pantryReserveStatus === 'function' ? Game.pantryReserveStatus() : null);
  return P;
}

function rnd() {
  if (typeof global.__policyRandom === 'function') return global.__policyRandom();
  throw new Error('playloop policy needs the harness RNG (global.__policyRandom)');
}
function bump(ctx, k, n) { ctx[k] = (ctx[k] || 0) + (n == null ? 1 : n); }
function note(ctx, msg) { (ctx.plErrors = ctx.plErrors || []).push(msg); if (ctx.plErrors.length > 50) ctx.plErrors.shift(); }

const FOOD_ACTS = { forage: ['Forage', 'Search', 'Fish'], hunt: ['Stalk', 'Hunt', 'Forage'], explore: ['Search', 'Forage'], visit: [], tend: [] };
const MAX_TRIES = 4;     // the same action at one place before moving on
const TURN_BACK = 1;     // turn home once the day reaches midday (day part 1), as the screen's "back by" plans it

// What the day is for: food first, by how many days the pantry holds.
function chooseKind(P, ctx, st) {
  const days = st.pantryDays == null ? 0 : st.pantryDays;
  const kinds = P.journeyKinds() || [];
  const has = id => { const k = kinds.find(x => x.id === id); return k && k.plans.length ? k : null; };
  const r = rnd();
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
  if (days < 3) order = r < 0.65 ? ['forage', 'hunt', 'explore'] : ['hunt', 'forage', 'explore'];
  else if (days < 6) order = r < 0.45 ? ['forage', 'hunt', 'explore'] : r < 0.7 ? ['hunt', 'forage'] : ['explore', 'forage'];
  else order = r < 0.4 ? ['explore', 'forage'] : r < 0.55 ? ['visit', 'explore', 'forage'] : r < 0.75 ? ['hunt', 'forage'] : ['forage', 'explore'];
  for (const id of order) { const k = has(id); if (k) return k; }
  return null;
}

// A monster on the place: the standoff's own choices.
function handleMonster(P, ctx) {
  const sd = P.standoffRead();
  if (!sd) return 'none';
  bump(ctx, 'plMonsterMet');
  const s = P.st().scholar;
  bump(ctx, 'plMonsterMet_p' + P.part());
  const strong = (s.health || 0) >= 70 && (sd.aware || 0) === 0;
  if (strong && rnd() < 0.25) { bump(ctx, 'plFirstStrikes'); P.standoffStrike(); return 'fight'; }
  const go = P.standoffGoPlan();
  if (go && go.kind === 'walk') {
    const r = P.standoffWalkOut();
    if (P.inCombat()) { bump(ctx, 'plCaught'); return 'fight'; }
    if (!r || !r.ok) { const b = P.standoffMove('back'); if (P.inCombat()) { bump(ctx, 'plCaught'); return 'fight'; } if (!b || !b.ok) return 'stuck'; }
  } else if (go && go.kind === 'caught') {
    const b = P.standoffMove('back');
    if (P.inCombat()) { bump(ctx, 'plCaught'); return 'fight'; }
    if (!b || !b.ok) return 'stuck';
  }
  bump(ctx, 'plMonsterLeft');
  return 'leave';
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
      const r = P.heldAct(take.held, 'take');
      if (r && r.ok) {
        bump(ctx, 'plHeldTakes'); bump(ctx, 'plHeldTakeKcal', r.kcal || 0);
        // What the take said: "(About N kcal.)" only for food you can read.
        const log = P.view.log || [], last = log[log.length - 1];
        (ctx.plHeldFood || (ctx.plHeldFood = {}))[take.held] = /kcal/i.test(String((last && (last.text || last)) || ''));
      }
      return 'took';
    }
    if (fight && heldReadsWinning(fight, (s.health || 0) / 100)) {
      done[key] = 1; bump(ctx, 'plHeldFights');
      P.heldAct(fight.held, 'fight');
      return 'fight';
    }
    if (creep && (creep.priced ? creep.alert <= 0.4 : (s.health || 0) >= 85 && rnd() < 0.35)) {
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
};
// Half the camp at 40 hunger or more (the Haven screen shows who is hungry).
function campHungry(P) {
  const v = P.st().village || {}, needs = v.needs || {}, me = P.st().villagerId;
  const camp = (v.roster || []).filter(id => id !== me && !(v.away || {})[id]);
  return camp.length >= 2 && camp.filter(id => ((needs[id] || {}).hunger || 0) >= 40).length * 2 >= camp.length;
}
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
  }
  ctx.plSkillHere = {};
  acted += useSkills(P, ctx, kind);
  // A found spot (a cache, a wreck) is worked when you stand at it.
  try {
    const lm = (P.landmarkHereActions() || []).find(c => c.ok !== false);
    if (lm) { P.landmarkAct(lm.poi, lm.id); bump(ctx, 'plLandmarks'); acted++; }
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
      if (P.standoffRead()) return acted;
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
  water(P, ctx);
  return acted;
}
// A hunt, played move by move from the place's choices: read what the
// animal is doing and answer it as a hunter would on the grid. Calm and in
// reach: strike. Calm and out of reach: get downwind if it can smell you,
// else creep. Watching: hold, then creep. It knows you: strike anyway when
// it can be run down (it bolts, you chase it till it is spent), else back
// off. Running: run it down; spent: strike. Under the water: wait. Too much
// animal for bare hands: a blade from the pack in hand, else leave it.
const HUNT_PRESSES = 14;
function fieldHunt(P, ctx, turn) {
  const s = P.st().scholar;
  let acted = 0, holds = 0;
  if (!s.animal) return 0;
  bump(ctx, 'plHuntTry_p' + P.part());
  const kg0 = packKg(s);
  for (let i = 0; i < HUNT_PRESSES; i++) {
    if (P.over() || P.inCombat() || P.part() >= turn || P.standoffRead() || !s.animal) break;
    const r = (P.fieldRead() || {}).animal;
    if (!r) break;
    const ch = P.fieldChoices() || [];
    const by = id => ch.find(c => c.id === id || c.id.split(':')[0] === id);
    const strike = by('strike');
    let pick = null;
    // Too much animal for bare hands: take a blade in hand if the pack has one, else leave it.
    if (strike && /bare hands/.test(strike.promise)) { pick = by('ready'); if (!pick) break; }
    else if (r.mood === 'hidden') pick = holds++ < 4 ? by('hold') : null;
    else if (r.mood === 'spent') pick = strike || by('chase') || by('walk');
    else if (r.mood === 'running') pick = by('chase') || strike || by('hold');
    else if (r.mood === 'calm') pick = strike || (/smell you/.test((P.fieldRead().wind || {}).word || '') && by('downwind')) || by('ready') || by('unready') || by('creep') || by('walk');
    else if (r.mood === 'watching') pick = strike || (holds++ < 1 ? by('hold') : null) || by('creep');
    else pick = strike || by('creep') || by('back');
    if (!pick) break;
    const res = P.fieldDo(pick.id);
    bump(ctx, 'plField_' + pick.id.split(':')[0]);
    if (!res || !res.ok) break;
    acted++; bump(ctx, 'plActions');
  }
  if (packKg(s) > kg0) bump(ctx, 'plHuntGot_p' + P.part());
  return acted;
}
// Forage: the patch the place's choices put first (named plants you know
// before unfamiliar green), until it gives nothing or the day turns.
function fieldForage(P, ctx, turn) {
  const s = P.st().scholar;
  let acted = 0;
  for (let t = 0; t < MAX_TRIES; t++) {
    if (P.over() || P.inCombat() || P.part() >= turn || P.standoffRead()) break;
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
function fieldFish(P, ctx, turn) {
  const s = P.st().scholar;
  if (P.over() || P.inCombat() || P.part() >= turn || P.standoffRead()) return 0;
  const c = (P.fieldChoices() || []).find(x => x.group === 'fish' && /^cast:/.test(x.id));
  if (!c) return 0;
  const kg0 = packKg(s);
  const r = P.fieldDo(c.id);
  bump(ctx, 'plField_cast');
  if (!r || !r.ok) return 0;
  bump(ctx, 'plActions'); bump(ctx, 'plAct_Fish');
  if (packKg(s) === kg0) bump(ctx, 'plEmptyTries');
  return 1;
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
function safeKind(P, ctx, k) {
  if (!k) return k;
  const st = P.status();
  const short = st.pantryDays == null || st.pantryDays < 3;
  const ready = heldReady(P);
  const keep = pl => heldFoodPlan(P, ctx, pl, short) && (ready || !readsHeldRisky(P, pl));
  const plans = k.plans.filter(keep);
  if (plans.length === k.plans.length) return k;
  bump(ctx, 'plHeldPlansPassed', k.plans.length - plans.length);
  if (plans.length) return Object.assign({}, k, { plans });
  for (const id of ['forage', 'hunt', 'explore']) {
    const o = (P.journeyKinds() || []).find(x => x.id === id && x.id !== k.id && x.plans.length);
    const op = o ? o.plans.filter(keep) : [];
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
function dayOut(P, ctx) {
  const st = P.status();
  if (restAtDawn(P, st)) { P.journeyStay(); bump(ctx, 'plStayed'); bump(ctx, 'plRestHurt'); return; }
  const k = safeKind(P, ctx, chooseKind(P, ctx, st));
  if (!k) { P.journeyStay(); bump(ctx, 'plStayed'); return; }
  const plan = k.plans[k.plans.length > 1 && rnd() < 0.2 ? 1 : 0];
  bump(ctx, 'plJourneys'); bump(ctx, 'plKind_' + k.id);
  P.journeyStart(plan);
  ctx.plToday = { kind: k.id, target: plan.target, heldSign: readsHeldRisky(P, plan) };
  continueDay(P, ctx);
}

// Out at dusk (C4): the evening's "Out after dark", when the pantry is
// short and the bearer is fit; the night has its own game (and monsters).
function duskOut(P, ctx) {
  const st = P.status();
  const days = st.pantryDays == null ? 0 : st.pantryDays;
  if (days >= 3 || (P.st().scholar.health || 0) < 60 || rnd() >= 0.5) return false;
  const kinds = P.journeyKinds() || [];
  const k = ['hunt', 'forage'].map(id => kinds.find(x => x.id === id && x.plans.length)).find(Boolean);
  if (!k) return false;
  const plan = k.plans[0];
  bump(ctx, 'plDusk'); bump(ctx, 'plDuskKind_' + k.id);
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
    if (!j) { ctx.plLastStop = 'home'; finishAtHome(P, ctx); return; }
    const h = handleHeld(P, ctx);
    if (h === 'fight' || P.inCombat()) { ctx.plLastStop = 'held-' + h; return; }
    const m = handleMonster(P, ctx);
    if (m === 'fight') { ctx.plLastStop = 'monster-fight'; return; }
    if (m === 'none') water(P, ctx);
    const atTarget = j.kind !== 'home' && j.at >= j.path.length;
    if (atTarget && !today.worked) {
      today.worked = true;
      workPlace(P, ctx, today.kind);
      if (P.inCombat()) { ctx.plLastStop = 'work-fight'; return; }
    }
    const home = j.kind === 'home' || atTarget || P.part() >= (today.dusk ? 3 : TURN_BACK + 1);
    const r = P.journeyWalk(home);
    if (r.stop === 'home') { ctx.plLastStop = 'home'; bump(ctx, 'plHome'); finishAtHome(P, ctx); return; }
    if (r.stop === 'blocked') {
      const b = r.blocked || {};
      bump(ctx, 'plBlocked');
      if (!today.cleared) { today.cleared = true; P.clearBlockage(b.x ?? b.tx, b.y ?? b.ty); continue; }
      P.journeyWalk(true); continue;
    }
    if (r.stop === 'interrupted') {
      if (r.interrupted === 'combat') { ctx.plLastStop = 'walk-combat'; return; }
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
    if (r.stop === 'contest' || r.stop === 'encounter') { ctx.plLastStop = r.stop; return; } // the harness answers it
    if (r.stop === 'monster') continue;
  }
  ctx.plLastStop = 'guard';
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
  const sd = P.standoffRead();
  if (!sd) return false;
  const have = (sd.moves || []).map(m => m && m.id);
  const id = ['cover', 'low', 'back'].find(x => have.includes(x));
  if (!id) return false;
  bump(ctx, 'plGetAway'); bump(ctx, 'plGetAway_' + id);
  P.standoffMove(id);
  if (P.inCombat()) bump(ctx, 'plGetAwayFight');
  return true;
}

// Home: the counter, a meal, the fire.
function finishAtHome(P, ctx) {
  ctx.plToday = null;
  ctx.plSkillHere = {};
  useSkills(P, ctx, 'home');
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
    const pick = by('clean') || by('askclean') || (winter && (by('smoke') || by('asksmoke'))) || by('cook') || by('shell') || by('sortask') || by('sort') || by('test') || c.putAway;
    if (!pick) break;
    if (pick.blocked) bump(ctx, 'plCounterBlocked');
    const before = JSON.stringify(c.options.map(o => o.verb)) + c.idx + (c.more || 0);
    const stash0 = stashKey(P);
    P.counterDo(pick.verb, pick.idx, pick.vid);
    bump(ctx, 'plCounter'); bump(ctx, 'plCounter_' + pick.verb);
    if (stashKey(P) !== stash0) bump(ctx, 'plCounterChanged');
    const after = P.counterOptions();
    if (after && JSON.stringify(after.options.map(o => o.verb)) + after.idx + (after.more || 0) === before && pick.verb !== 'putaway') break;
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
function water(P, ctx) {
  const s = P.st().scholar;
  if (P.inCombat() || P.over()) return;
  const acts = () => P.areaActions() || [];
  if ((s.hydration ?? 100) < 75) {
    const d = acts().find(x => x.label === 'Drink');
    if (d && P.areaPrepare(d.cx, d.cy)) { P.areaDo(d.cx, d.cy, d.raw || d.label); bump(ctx, 'plDrinks'); }
    else if ((s.hydration ?? 100) < 55 && (s.water || []).length) { P.drinkWater(); bump(ctx, 'plBottleDrinks'); }
  }
  for (let i = 0; i < 3 && (s.water || []).length < 3; i++) {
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
const sowable = gc => gc.seeds.find(o => !o.notFood && !o.longWait);
function gardenWork(P, ctx) {
  const gc = P.gardenChoices(), s = P.st().scholar;
  if (!gc) return false;
  const gs = gc.status;
  return !!(gs.ripe || gs.needsTend || (gs.empty && sowable(gc)) || (gs.dead && (s.kcal || 0) > 400) || (gs.count < bedTarget(gs, ctx) && (s.kcal || 0) > 900)
    || gc.choices.some(c => c.id === 'cultivate' && c.ok));
}

function garden(P, ctx) {
  let wentOut = false;
  for (let i = 0; i < 6 && !P.over(); i++) {
    const gc = P.gardenChoices();
    if (!gc) break;
    const ok = id => gc.choices.find(c => c.id === id && c.ok);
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
    else if (ok('make') && gc.status.count < bedTarget(gc.status, ctx) && (s.kcal || 0) > 900) did = (P.gardenDo('make'), 'make');
    if (!did) break;
    bump(ctx, 'plGarden'); bump(ctx, 'plGarden_' + did);
  }
  // A crop outlives days away only with a caretaker: ask the one who knows
  // the most plants, once there is a bed and none keeps it.
  const gk = P.gardenChoices();
  if (!process.env.PL_NOKEEPER && gk && gk.status.count && !gk.keeper && (gk.keepers || []).length) {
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
function staffHaven(Game, P, ctx) {
  if (process.env.PL_NOSTAFF || P.over() || P.inCombat()) return;
  const k = () => (ctx.cookStaffed || 0) + (ctx.fishStaffed || 0);
  const b = k();
  const G = process.env.PL_STAFF_DIRECT ? Game : askThroughCard(Game, P, ctx);
  try { counterPlay(G, ctx, { noGarden: true }); workWater(G, ctx); } catch (e) { note(ctx, 'staff: ' + e.message); }
  bump(ctx, 'plStaffed', k() - b);
}

// The Game the staffing rules see: the real one, except that an ask is a press
// of "Ask for help" on that person's card (P.havenPersonDo), refused when the
// card refuses it. The rules read the result as they read assignTask's.
function askThroughCard(Game, P, ctx) {
  const G = Object.create(Game);
  G.assignTask = (vid, task) => {
    bump(ctx, 'plStaffAsk');
    const r = P.havenPersonDo(vid, 'ask', task);
    if (r && r.ok) { bump(ctx, 'plStaffAskOk'); return { ok: true }; }
    return { ok: false, refused: true, why: r && r.why };
  };
  return G;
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
  capableTalk(Game, ctx);
  bump(ctx, 'plTalks', (ctx.capConvos || 0) - before);
}

// One press of the fight's choices (the place scene's buttons). A press
// that changes nothing ends the turn the way the screen's Hold/Stay does.
// An army beside you (a titan muster) is a fight you chose to stand in.
function choiceFight(P, ctx) {
  const v = P.fightChoices();
  if (!v || !v.mine) return false;
  if (!ctx.plFight || ctx.plFight.id !== v.fight) {
    const army = ((v.scene && v.scene.allies) || []).some(a => a.kind === 'ally');
    ctx.plFight = { id: v.fight, st: FB.state({ committed: army }) };
    bump(ctx, 'plChoiceFights');
  }
  const look = (x) => JSON.stringify(x && x.mine ? [x.round, x.moveLeft, x.acted, x.scene && x.scene.you.x, x.scene && x.scene.you.y] : null);
  const before = look(v);
  try { FB.turn(P, ctx.plFight.st); } catch (e) { note(ctx, 'choice turn: ' + e.message); }
  bump(ctx, 'plChoicePresses');
  const w = P.fightChoices();
  if (!w || !w.mine || look(w) !== before) return true;
  const end = (w.choices || []).find(c => c.id === 'end:done' || c.id === 'end:hold');
  if (!end) return false;
  P.fightChoose(end.id);
  return true;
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

// ---- The place's snares and stashes (fieldStores.js, C8) ----
// Dig up a stash you stand on; set a snare on wild ground while you hold
// fewer than three; take the catch from another haven's held snare now and
// then; bury a little when the pantry is deep (a stash is found again only
// by standing on it, so the bot buries what it can spare).
function fieldStores(P, ctx) {
  let n = 0;
  try {
    const acts = P.fieldStoreActions() || [];
    for (const a of acts.filter(x => /^dig:/.test(x.id) && x.ok !== false)) {
      if (P.fieldStoreDo(a.id).ok) { n++; bump(ctx, 'plStashDug'); }
    }
    const rob = acts.find(x => /^rob:/.test(x.id) && x.ok !== false);
    if (rob) { bump(ctx, 'plSnareRobSeen'); if (rnd() < 0.35 && P.fieldStoreDo(rob.id).ok) { n++; bump(ctx, 'plSnareRobbed'); } }
    const mine = (P.snaresOnMap() || []).filter(m => m.mine && !m.stash).length;
    const set = acts.find(x => /^set:/.test(x.id) && x.ok !== false) || acts.find(x => /^make:/.test(x.id) && x.ok !== false);
    if (set) bump(ctx, 'plSnareSetSeen');
    if (set && mine < 3 && rnd() < 0.6) { if (P.fieldStoreDo(set.id).ok) { n++; bump(ctx, 'plSnareSet'); } }
    const days = P.status().pantryDays || 0;
    if (acts.some(x => x.id === 'bury') && days >= 6 && rnd() < 0.15) {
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
function pickChoice(a) {
  const open = (a.choices || []).filter(c => c.ok !== false);
  if (!open.length) return null;
  return rnd() < 0.6 ? open[0] : open[Math.floor(rnd() * open.length)];
}
// The Table as a last chance (C13). The shared judgment (table-judgment.js)
// waits for a strong door or day 125; a play-loop Haven usually falls well
// before either, so the seat it waited for is never taken. A player who sees
// Haven going under takes the seat while it is still there: on the last
// empty night before the scattering (the clock the game announces, "N more
// empty nights and people leave"; Havens fell that way with 38 people and
// none lost the week before), when the pantry is under two days and Haven has
// fewer people than a week ago, or when it is down to five. Sitting at the
// first empty bins was tried and lost Tables a waiting bot went on to win
// (evidence/2026-12-16/haven-life-coverage). PL_TABLE_STRICT=1 keeps the
// shared judgment alone (for an A/B).
function tableLastChance(P, ctx) {
  if (process.env.PL_TABLE_STRICT === '1') return false;
  const st = P.status() || {};
  const d = (P.st().scholar || {}).day || 0;
  const n = st.rosterCount || 0;
  const weekAgo = (ctx.plRosterHist || {})[d - 7];
  const days = st.pantryDays == null ? 0 : st.pantryDays;
  if (n <= 0) return false;
  const rs = P.reserve() || {};
  const lastNight = !!rs.warning && (rs.kcal || 0) <= 0 && rs.remaining <= 1;
  return n <= 5 || lastNight || (days < 2 && weekAgo != null && n < weekAgo);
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
// the road. The bot pressed a call every evening the card showed (pickChoice),
// and once the muster card could ask for help the runners it kept sending
// died on the road (19 in 8 census runs). PL_AID=old is that bot.
function aidAnswer(P, a) {
  const crisis = (P.st() || {}).aidCrisis;
  const out = ((crisis && crisis.calls) || []).some(x => x && x.result !== 'died');
  return out ? null : pickChoice(a);
}
// Petitioners at the fire (villageAgency.js): a player asks at most one
// question, then calls the moot, and votes when the moot asks them to. The
// bot used to spend its evening answer on question after question (pickChoice
// takes the first choice, a question), so petitions expired before any moot
// (review 2026-12-17: 21 merge asks, almost no votes). PL_PET=old is that bot.
// The card lists only the questions not yet asked (four when none was).
function petitionAnswer(P, a, ctx) {
  const open = (a.choices || []).filter(x => x.ok !== false);
  if (open.some(x => /^vote:accept$/.test(x.id)) && !open.some(x => x.id === 'moot')) return pickChoice(a);
  const qs = open.filter(x => /^q:/.test(x.id));
  if (qs.length >= 4) {
    const q = qs[Math.floor(rnd() * qs.length)];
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
      c = aidAnswer(P, a);
      if (!c) { bump(ctx, 'plAidHeld'); continue; }
    } else if (a.kind === 'pet' && process.env.PL_PET !== 'old') {
      c = petitionAnswer(P, a, ctx);
      if (!c) continue;
    } else if (a.kind === 'shelter' && process.env.PL_SHELTER !== 'old') {
      c = shelterAnswer(P, a, ctx);
      if (!c) { bump(ctx, 'plShelterHeld'); continue; }
    } else {
      // Something that can wait waits now and then, as a player puts it off.
      if (a.later && rnd() < 0.3) { bump(ctx, 'plAskLater'); continue; }
      // Someone asking to join: another mouth. Taken in when the pantry can
      // carry them, about half the time; turned away when it cannot.
      if (a.kind === 'app') c = a.choices.find(x => x.id === (process.env.PL_APPS !== 'refuse' && (P.status().pantryDays || 0) >= 5 && rnd() < 0.5 ? 'accept' : 'refuse'));
      else c = pickChoice(a);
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
  const gs = P.havenGatherings() || [];
  const seat = gs.find(x => x.id === 'table:seat');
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
    const commit = by(/^titan:commit:/), outfit = by(/^titan:outfit:/);
    c = (commit && rnd() < 0.5 && commit) || (outfit && rnd() < 0.3 && outfit) || null;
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
function talk(P, ctx, vid) {
  const r = P.havenPersonDo(vid, 'talk');
  if (!r || !r.ok) { bump(ctx, 'plTalkRefused'); return; }
  bump(ctx, 'plTalks');
  for (let t = 0; t < 6; t++) {
    const ts = P.havenTalkState(vid);
    if (!ts || !ts.active) break;
    const ch = (ts.choices || []).filter(c => c.id !== 'leave');
    if (!ch.length) break;
    const c = ch[Math.floor(rnd() * Math.min(3, ch.length))];
    const rr = P.havenTalkReply(vid, c.id);
    bump(ctx, 'plTalkReplies');
    if (!rr || rr.ended) break;
  }
  const ts = P.havenTalkState(vid);
  if (ts && ts.active) P.havenTalkEnd(vid);
}
function people(P, ctx, days) {
  const ppl = P.havenPeople() || [];
  if (!ppl.length) return;
  bump(ctx, 'plPeopleSeen');
  // Who needs you first: a comfort, an amends, a request ready; then one at random.
  const needs = ppl.filter(p => p.acts.some(a => ['comfort', 'amends', 'mediate', 'confront', 'usename'].includes(a.id) || (a.id === 'errand' && a.ok)));
  const who = needs.slice(0, 2);
  if (rnd() < 0.5) who.push(ppl[Math.floor(rnd() * ppl.length)]);
  for (const p of who) {
    const acts = p.acts.filter(a => a.ok !== false);
    const has = id => acts.find(a => a.id === id);
    const act = (id, arg) => { const r = P.havenPersonDo(p.vid, id, arg); bump(ctx, 'plPerson_' + id); if (r && r.ok) bump(ctx, 'plPersonOk_' + id); return r; };
    if (has('comfort')) { const o = (has('comfort').opts || [])[0]; act('comfort', o && o.id); }
    else if (has('amends')) act('amends');
    else if (has('errand')) act('errand');
    else if (has('mediate')) act('mediate');
    else if (has('usename')) {
      const r = act('usename');
      if (r && r.naming) act('usename', USE_NAMES[Math.floor(rnd() * USE_NAMES.length)]);
    } else if (has('confront') && rnd() < 0.5) act('confront');
    else if (rnd() < 0.5) talk(P, ctx, p.vid);
    else if (has('askabout')) { const o = has('askabout').opts || []; if (o.length) act('askabout', o[Math.floor(rnd() * o.length)].id); }
    if (has('give') && days >= 8 && rnd() < 0.2) { const o = (has('give').opts || [])[0]; if (o) act('give', o.id); }
    if (has('ask') && rnd() < 0.15) { const o = (has('ask').opts || []).find(x => x.id === 'forage' || x.id === 'hunt'); if (o) act('ask', o.id); }
  }
}
function gatherings(P, ctx, days) {
  const gs = P.havenGatherings() || [];
  const g = id => gs.find(x => x.id === id && x.ok !== false);
  const go = (x) => { const r = P.havenGatherDo(x.id); const k = x.id.split(':')[0]; bump(ctx, 'plGather_' + k); if (r && r.ok) bump(ctx, 'plGatherOk_' + k); return r; };
  for (const x of gs.filter(y => /^respects:/.test(y.id) && y.ok !== false)) go(x);
  for (const x of gs.filter(y => /^tribute:/.test(y.id) && y.ok !== false)) go(x);
  const last = ctx.plFeastDay == null ? -99 : ctx.plFeastDay, d = (P.st().scholar || {}).day || 0;
  if (g('feast') && days >= 8 && d - last >= 10) { if ((go(g('feast')) || {}).ok) ctx.plFeastDay = d; }
  const sh = g('shelter');
  if (sh) { const m = /(\d+)\/(\d+) housed/.exec(sh.sub || ''); if (m && +m[1] >= +m[2] && rnd() < 0.5) go(sh); }
  const grain = gs.find(y => /^grain:/.test(y.id) && y.ok !== false);
  if (grain && days >= 10 && rnd() < 0.3) go(grain);
  // The links, the neighbours, the ladder, the relay: what a player reaches
  // for when it fits the pantry (asks for aid when short, pays debts and
  // feeds a famine when deep), and a proposal now and then.
  const first = re => gs.find(y => re.test(y.id) && y.ok !== false);
  const pick = (re, p) => { const x = first(re); if (x && rnd() < p) go(x); };
  for (const x of gs.filter(y => /^capstone:/.test(y.id) && y.ok !== false)) go(x);
  if (days < 2) { pick(/^aidreq:.*:food$/, 0.7); pick(/^pool:2000$/, 0.7); }
  if (days >= 8) { pick(/^repay:/, 0.5); pick(/^famine:/, 0.3); pick(/^arrears:/, 0.3); pick(/^forgive:/, 0.1); }
  if (days >= 12) pick(/^buyout$/, 0.3);
  pick(/^understanding:/, 0.08); pick(/^covenant:/, 0.04); pick(/^trade:/, 0.04); pick(/^askbow:/, 0.02);
  pick(/^relay:commune$/, 0.4); pick(/^relay:probe$/, 0.2); pick(/^relay:log$/, 0.2);
}
function evening(P, ctx) {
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
    people(P, ctx, days);
    gatherings(P, ctx, days);
  } catch (e) { note(ctx, 'evening: ' + e.message); }
}

const playloop = {
  id: 'playloop',
  desc: 'plays only the play loop: journeys by need, place actions, standoff moves, the fight\'s choices, the counter at home, the fire (Haven fights, contest cards and talk at Haven via capable)',
  SURFACE,
  setup(Game, ctx) { playloop.lastCtx = ctx; },
  upkeep(Game, ctx) {
    const P = surface(Game);
    try {
      if (P.over() || P.inCombat()) return;
      answerOffer(Game, P, ctx);
      eatIfHungry(P, ctx);
      if (!P.standoffRead()) water(P, ctx);
      if (ctx.plToday) { continueDay(P, ctx); return; }
      if (P.journeyAtHome() && P.part() === 0 && !P.journeyPlanned()) {
        // The dawn screen takes the overnight broadcast before the day is chosen.
        const cast = P.feedDawn();
        if (cast) { bump(ctx, 'plDawnCast', cast.top.length); bump(ctx, 'plDawnListed', cast.rest.length); }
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
      if (!P.inCombat()) answerOffer(Game, P, ctx);
      if (ctx.plToday) continueDay(P, ctx);
      if (P.journeyAtHome() && !P.st().journey) {
        finishAtHome(P, ctx);
        if (!process.env.PL_NOGARDEN) garden(P, ctx);
        staffHaven(Game, P, ctx);
        talkAtHaven(Game, P, ctx);
        if (!process.env.PL_NOHAVEN) evening(P, ctx);
        eatIfHungry(P, ctx);
        feed(P, ctx);
        const told = P.fireEvening() || [];
        bump(ctx, 'plFires'); bump(ctx, 'plToldAtFire', told.length);
      }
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

module.exports = { playloop, playloopSummary, SURFACE, field: { surface, fieldHunt, fieldForage, fieldFish }, table: { tableLastChance, eveningAsks, shelterAnswer, standingRows, evening }, dawn: { restAtDawn, dayOut }, day: { continueDay, getAway, afterFight }, held: { handleHeld, scoutReason } };
