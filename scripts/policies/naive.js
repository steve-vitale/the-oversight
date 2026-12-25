// policies/naive.js: a first-run player (sim-value eval 5, docs/EVALUATION.md).
//
// Steve 2026-12-16 asked what the sims are not telling us. Every other bot
// knows the game: which kind of day feeds the Haven, when a monster is worth
// fighting, which offer builds toward what. This one plays the play loop the
// way a newcomer does: it sees only what the screens show (the choices, their
// labels, the hunger, thirst and health bars) and takes plausible-looking
// choices with no game-specific heuristics.
//
//   offer card      taps one of the offered powers at random; slots full: lets
//                   one go at random half the time, else keeps what it has
//   dawn            any kind of day the screen lists, its first (best) route
//   a place         presses what the place offers, a few times, at random
//                   (drinks and fills bottles only when thirsty)
//   an animal       presses the hunt's choices at random, a handful of times
//   a monster       a coin flip: strike first, or walk away
//   a fight         the top choice most of the time, otherwise any choice;
//                   the Haven's classic grid fights by tapping the monster
//                   (the harness's default strike)
//   contest card    any choice that is not locked, at random
//   home            the counter's top button, the garden's first open choice,
//                   eats when the hunger bar is under half, then the fire
// It reaches the game only through the play loop's surface (playloop.js
// SURFACE) plus the offer card and the contest card (EXTRA below);
// scripts/test-sim-value.js fails if it reaches past them.
// Randomness: global.__policyRandom only (seeded per run by the harness).
'use strict';
const { field } = require('./playloop');

const { answerDepth } = require('./depth-choice');

const EXTRA = ['chooseAbility', 'keepAbilities', 'contestChoose'];
function naiveSurface(Game) {
  const P = field.surface(Game);
  for (const k of EXTRA) P[k] = (...a) => (typeof Game[k] === 'function' ? Game[k](...a) : undefined);
  return P;
}
function rnd() {
  if (typeof global.__policyRandom === 'function') return global.__policyRandom();
  throw new Error('naive policy needs the harness RNG (global.__policyRandom)');
}
const any = (xs) => (xs && xs.length ? xs[Math.floor(rnd() * xs.length)] : null);
function bump(ctx, k, n) { ctx[k] = (ctx[k] || 0) + (n == null ? 1 : n); }
function note(ctx, msg) { (ctx.nvErrors = ctx.nvErrors || []).push(msg); if (ctx.nvErrors.length > 50) ctx.nvErrors.shift(); }

// The offer card: what it shows, one tap.
function answerOffer(P, ctx) {
  const s = P.st().scholar;
  const ch = s.abilityChoices;
  if (!ch || !ch.length) return;
  const sig = ch.map(c => c.id).join(',') + '@' + s.day;
  if (ctx.nvOfferSig === sig) return; // could not take it today; the card waits
  const pick = any(ch);
  P.chooseAbility(pick.id);
  if (P.st().scholar.abilityChoices && P.st().scholar.abilityChoices.length) {
    const held = (s.abilities || []).map(a => (a && a.id) || a).filter(id => id !== 'fusion_reactor');
    if (rnd() < 0.5 && held.length) P.chooseAbility(pick.id, any(held));
    if (P.st().scholar.abilityChoices && P.st().scholar.abilityChoices.length) P.keepAbilities();
  }
  if (P.st().scholar.abilityChoices && P.st().scholar.abilityChoices.length) ctx.nvOfferSig = sig;
  else bump(ctx, 'nvOffersAnswered');
}

// The depth choice: no lean of its own, so its days decide, else the seed.
function answerGrowth(P, ctx) {
  answerDepth({ state: P.st(), status: P.status, inCombat: P.inCombat, chooseEvolution: P.chooseEvolution }, ctx, 'naive');
}

function bars(P) { const s = P.st().scholar; return { hp: s.health ?? 100, water: s.hydration ?? 100 }; }
function eatIfLow(P, ctx) {
  const st = P.status();
  if (st.kcal != null && st.kcalCap && st.kcal < st.kcalCap * 0.5) { P.eat(); bump(ctx, 'nvMeals'); }
}
function thirst(P, ctx) {
  if (P.inCombat() || P.over()) return;
  const s = P.st().scholar;
  if (bars(P).water >= 50) return;
  const d = (P.areaActions() || []).find(x => x.label === 'Drink');
  if (d && P.areaPrepare(d.cx, d.cy)) { P.areaDo(d.cx, d.cy, d.raw || d.label); bump(ctx, 'nvDrinks'); return; }
  const w = (P.areaActions() || []).find(x => /^Fill water/.test(x.label));
  if (w && (s.water || []).length < 2 && P.areaPrepare(w.cx, w.cy)) { P.areaDo(w.cx, w.cy, w.raw || w.label); bump(ctx, 'nvFills'); }
  if (bars(P).water < 40 && (s.water || []).length) { P.drinkWater(); bump(ctx, 'nvBottle'); }
}

// A monster where you stand: strike or walk, a coin flip.
function monster(P, ctx) {
  const sd = P.standoffRead();
  if (!sd) return 'none';
  bump(ctx, 'nvMonsters');
  if (rnd() < 0.5) { bump(ctx, 'nvStrikeFirst'); P.standoffStrike(); return 'fight'; }
  const go = P.standoffGoPlan();
  if (go && go.kind === 'walk') { P.standoffWalkOut(); } else P.standoffMove('back');
  if (P.inCombat()) { bump(ctx, 'nvCaught'); return 'fight'; }
  return 'leave';
}

// A place: press what it offers, a few times.
function workPlace(P, ctx) {
  const presses = 2 + Math.floor(rnd() * 4);
  for (let i = 0; i < presses && !P.over() && !P.inCombat() && !P.standoffRead(); i++) {
    if (P.st().scholar.animal && rnd() < 0.6) { hunt(P, ctx); continue; }
    const fc = (P.fieldChoices() || []).filter(c => c.group === 'forage' || c.group === 'fish');
    const acts = (P.areaActions() || []).filter(a => !/^(Drink|Fill water)/.test(a.label));
    if (fc.length && rnd() < 0.5) { const c = any(fc); const r = P.fieldDo(c.id); bump(ctx, 'nvField'); if (!r || !r.ok) break; continue; }
    const a = any(acts);
    if (!a || !P.areaPrepare(a.cx, a.cy)) break;
    const r = P.areaDo(a.cx, a.cy, a.raw || a.label);
    bump(ctx, 'nvPlaceActs');
    if (!r || !r.ok) break;
  }
  try {
    const lm = any((P.landmarkHereActions() || []).filter(c => c.ok !== false));
    if (lm && rnd() < 0.5) { P.landmarkAct(lm.poi, lm.id); bump(ctx, 'nvLandmarks'); }
  } catch (e) { note(ctx, 'landmark: ' + e.message); }
  thirst(P, ctx);
}
function hunt(P, ctx) {
  for (let i = 0; i < 6 && !P.over() && !P.inCombat() && P.st().scholar.animal; i++) {
    const c = any((P.fieldChoices() || []).filter(x => x.group !== 'forage' && x.group !== 'fish'));
    if (!c) break;
    const r = P.fieldDo(c.id);
    bump(ctx, 'nvHuntPresses');
    if (!r || !r.ok) break;
  }
}

function dayOut(P, ctx) {
  const kinds = (P.journeyKinds() || []).filter(k => k.plans && k.plans.length);
  const k = any(kinds);
  if (!k) { P.journeyStay(); bump(ctx, 'nvStayed'); return; }
  bump(ctx, 'nvJourneys'); bump(ctx, 'nvKind_' + k.id);
  P.journeyStart(k.plans[0]);
  ctx.nvToday = { worked: false };
  continueDay(P, ctx);
}
function continueDay(P, ctx) {
  const today = ctx.nvToday;
  if (!today) return;
  for (let guard = 0; guard < 40 && !P.over(); guard++) {
    if (P.inCombat()) return;
    const j = P.st().journey;
    if (!j) { home(P, ctx); return; }
    if (monster(P, ctx) === 'fight') return;
    thirst(P, ctx);
    const atTarget = j.kind !== 'home' && j.at >= j.path.length;
    if (atTarget && !today.worked) { today.worked = true; workPlace(P, ctx); if (P.inCombat()) return; }
    const r = P.journeyWalk(j.kind === 'home' || atTarget || P.part() >= 2);
    if (r.stop === 'home') { home(P, ctx); return; }
    if (r.stop === 'blocked') { if (!today.cleared) { today.cleared = true; const b = r.blocked || {}; P.clearBlockage(b.x ?? b.tx, b.y ?? b.ty); continue; } P.journeyWalk(true); continue; }
    if (r.stop === 'interrupted') { if (r.interrupted === 'combat') return; if (r.interrupted === 'lost') { P.journeyWalk(true); continue; } return; }
    if (r.stop === 'contest' || r.stop === 'encounter') return;
  }
}

// Home: the counter's top button, the garden's first open choice, a meal.
function home(P, ctx) {
  ctx.nvToday = null;
  for (let i = 0; i < 8 && !P.over(); i++) {
    const c = P.counterOptions();
    if (!c) break;
    const open = (c.options || []).filter(o => !o.blocked);
    const pick = open[0] || c.putAway;
    if (!pick) break;
    const before = JSON.stringify(c.options.map(o => o.verb)) + c.idx;
    P.counterDo(pick.verb, pick.idx, pick.vid);
    bump(ctx, 'nvCounter');
    const after = P.counterOptions();
    if (after && JSON.stringify(after.options.map(o => o.verb)) + after.idx === before) break;
  }
  let out = false;
  for (let i = 0; i < 4 && !P.over(); i++) {
    const gc = P.gardenChoices();
    if (!gc) break;
    const c = (gc.choices || []).find(x => x.ok && !/^(keeper|inside)$/.test(x.id));
    if (!c) break;
    if (c.id === 'outside') out = true;
    if (c.id === 'seed' || c.id === 'sow') { const sd = (gc.seeds || [])[0]; if (!sd) break; P.gardenDo('seed', sd.pid); }
    else P.gardenDo(c.id);
    bump(ctx, 'nvGarden');
  }
  if (out && !P.st().scholar.insideHaven) P.gardenDo('inside');
  eatIfLow(P, ctx);
}

// A fight in the place scene: the top choice mostly, any choice sometimes.
function choiceFight(P, ctx) {
  const v = P.fightChoices();
  if (!v || !v.mine) return false;
  const look = (x) => JSON.stringify(x && x.mine ? [x.round, x.moveLeft, x.acted, x.scene && x.scene.you.x, x.scene && x.scene.you.y] : null);
  const before = look(v);
  const C = (v.choices || []).filter(c => !/^end:/.test(c.id));
  const c = C.length ? (rnd() < 0.6 ? C[0] : any(C)) : null;
  if (c) { P.fightChoose(c.id); bump(ctx, 'nvFightPresses'); }
  const w = P.fightChoices();
  if (!w || !w.mine || look(w) !== before) return true;
  const end = (w.choices || []).find(x => x.id === 'end:done' || x.id === 'end:hold');
  if (!end) return false;
  P.fightChoose(end.id);
  return true;
}

const naive = {
  id: 'naive',
  desc: 'a first-run player on the play loop: random plausible choices from what the screens show, no game-specific heuristics',
  EXTRA,
  upkeep(Game, ctx) {
    const P = naiveSurface(Game);
    try {
      if (P.over() || P.inCombat()) return;
      answerOffer(P, ctx);
      answerGrowth(P, ctx);
      eatIfLow(P, ctx);
      if (ctx.nvToday) { continueDay(P, ctx); return; }
      if (P.journeyAtHome() && P.part() === 0 && !P.journeyPlanned()) { P.feedDawn(); dayOut(P, ctx); }
    } catch (e) { note(ctx, 'upkeep: ' + e.message); }
  },
  daily(Game, ctx) {
    const P = naiveSurface(Game);
    try {
      if (!P.inCombat()) { answerOffer(P, ctx); answerGrowth(P, ctx); }
      if (ctx.nvToday) continueDay(P, ctx);
      if (P.journeyAtHome() && !P.st().journey) { home(P, ctx); P.fireEvening(); bump(ctx, 'nvFires'); }
      P.feedTonight();
    } catch (e) { note(ctx, 'daily: ' + e.message); }
  },
  fight(Game, ctx) {
    const P = naiveSurface(Game);
    try { if (!P.fightInPlace()) return false; return choiceFight(P, ctx); } catch (e) { note(ctx, 'fight: ' + e.message); return false; }
  },
  contest(Game, ctx) {
    const P = naiveSurface(Game);
    try {
      const ac = P.st().activeContest;
      if (!ac || ac.phase === 'done' || P.inCombat()) return false;
      const phase = (ac.phases || [])[ac.phaseIdx || 0];
      const open = ((phase && phase.choices) || []).map((c, i) => ({ c, i })).filter(x => x.c && !x.c.locked);
      for (let t = 0; t < 3 && open.length; t++) {
        const k = Math.floor(rnd() * open.length);
        const r = P.contestChoose(open[k].i);
        if (r && r.blocked) { open.splice(k, 1); continue; }
        bump(ctx, 'nvContestChoices');
        return true;
      }
      return false;
    } catch (e) { note(ctx, 'contest: ' + e.message); return false; }
  },
};
function naiveSummary(ctx) {
  const out = {};
  for (const [k, v] of Object.entries(ctx || {})) if (/^nv[A-Z]/.test(k) && typeof v === 'number') out[k] = v;
  return out;
}

module.exports = { naive, naiveSummary, naiveSurface, EXTRA, answerOffer, choiceFight };
