// policies/buildseek.js: a build-committed player on the play loop (w14,
// 2026-12-17). Steve: "i want to hear aout all the cool builds that break game
// in ways i never onssidered." and "I love the broken builds component of
// roguelites."
//
// It is the play-loop bot (playloop.js) with a build plan (lib/build-space.js)
// deciding the choices a build-committed player decides differently: what to
// take when the System offers, what to deepen with the stores' plenty, which
// day kind to lean to, when to strike an unaware monster first, when to eat,
// what to wear off the pack sheet, and which place abilities to press. Every
// other choice is the play-loop bot's own. The plan acts only as a filter on
// what the screens offer (it hides a choice the build would not take, or
// presses one the screen shows); it never reads hidden state and never
// grants anything. Its own reach is SURFACE plus playloop's SURFACE; a test
// (scripts/test-buildseek.js) checks it.
//
// Plan: ctx.buildPlan, else process.env.BUILD_PLAN (JSON). With no plan it
// plays build-space REFERENCE (the play-loop bot's own choices) except for
// the first strike, which playloop never makes (its strength check compares
// the standoff's aware word with 0, which a word never equals).
'use strict';
const PL = require('./playloop');
const { playloop } = PL;
const BS = require('../lib/build-space');

// What this policy itself presses or reads beyond the play loop's surface:
// the pack sheet's Equip / Wear / Wear (accessory) buttons and the checks
// that draw them (app.js pack rows), and its own reads of what the place
// shows (standoffRead, placeSkillActions, status).
const SURFACE = ['_fullStatus', 'isWeapon', 'isArmor', 'isKeepsake', 'equip', 'equipAccessory', 'status', 'standoffRead', 'standoffStrike', 'standoffGoPlan', 'standoffWalkOut',
  'placeSkillActions', 'placeSkillDo', 'journeyKinds', 'feedOptions', 'eat', 'inCombat'];

function rnd() {
  if (typeof global.__policyRandom === 'function') return global.__policyRandom();
  throw new Error('buildseek policy needs the harness RNG (global.__policyRandom)');
}
function bump(ctx, k, n) { ctx[k] = (ctx[k] || 0) + (n == null ? 1 : n); }
function note(ctx, msg) { (ctx.bsErrors = ctx.bsErrors || []).push(msg); if (ctx.bsErrors.length > 50) ctx.bsErrors.shift(); }

function planOf(ctx) {
  if (ctx.buildPlan) return ctx.buildPlan;
  if (process.env.BUILD_PLAN) { try { return (ctx.buildPlan = JSON.parse(process.env.BUILD_PLAN)); } catch (e) { note(ctx, 'plan: ' + e.message); } }
  return (ctx.buildPlan = JSON.parse(JSON.stringify(BS.REFERENCE)));
}
const day = Game => (Game.state && Game.state.scholar && Game.state.scholar.day) || 0;
// The screens read the full status; sims slim Game.status() to a few fields
// and keep the full builder as Game._fullStatus (sim-harness), as playloop's
// P.status reads it.
const fullStatus = Game => (Game._fullStatus || Game.status).call(Game) || {};

// The Game the play-loop bot sees: the real one, with the plan's filter on
// a few of its choices. Reads and writes go to the real Game; only the named
// calls are wrapped.
function view(Game, ctx) {
  const plan = planOf(ctx);
  const own = {
    // The day's kinds: on a focus day only the build's kind (when it has a
    // way and the pantry is not bare, or the kind is food).
    journeyKinds(...a) {
      const kinds = Game.journeyKinds(...a) || [];
      if (!plan.focus || !plan.focus.w) return kinds;
      const fd = ctx.bsFocus || (ctx.bsFocus = {});
      const d = day(Game);
      if (!(d in fd)) fd[d] = rnd() < plan.focus.w;
      if (!fd[d]) return kinds;
      const k = kinds.find(x => x.id === plan.focus.kind && x.plans && x.plans.length);
      if (!k) return kinds;
      let st = {}; try { st = fullStatus(Game); } catch (e) { note(ctx, 'status: ' + e.message); }
      const food = plan.focus.kind === 'forage' || plan.focus.kind === 'hunt';
      if (!food && (st.pantryDays == null || st.pantryDays < 1)) return kinds;
      bump(ctx, 'bsFocusDays');
      return [k];
    },
    // The Feed row: 'none' shows nothing, 'build' only the plan's abilities.
    feedOptions(who) {
      const opts = Game.feedOptions(who) || [];
      if (plan.feed === 'none') return [];
      if (plan.feed === 'build') { const pr = BS.priority(plan); return opts.filter(o => o.kind === 'ability' && pr.includes(o.id)); }
      return opts;
    },
    // A meal only under the plan's line (the bot's own eat is at 0.6).
    eat(...a) {
      let st = {}; try { st = fullStatus(Game); } catch (e) { note(ctx, 'status: ' + e.message); }
      if (st.kcal != null && st.kcalCap && st.kcal >= st.kcalCap * plan.eatAt) { bump(ctx, 'bsMealsSkipped'); return false; }
      return Game.eat(...a);
    },
    // The standoff: the plan decides the first strike (once per monster per
    // day part); the bot's own coin is never reached (it reads "aware").
    standoffRead() {
      const sd = Game.standoffRead();
      if (!sd) return sd;
      const key = day(Game) + ':' + (Game.dayPart || 0) + ':' + sd.mid;
      const dec = ctx.bsStrike || (ctx.bsStrike = {});
      if (!(key in dec)) {
        const hp = (Game.state.scholar || {}).health || 0;
        const unseen = sd.aware === 'unaware' || sd.aware === 'lost';
        dec[key] = unseen && hp >= plan.strike.hp && rnd() < plan.strike.p;
        ctx.bsStrikeKey = key;
        if (Object.keys(dec).length > 200) for (const k of Object.keys(dec).slice(0, 100)) delete dec[k];
      }
      ctx.bsStrikeNow = dec[key];
      return Object.assign({}, sd, { aware: 1 });
    },
    standoffGoPlan() {
      if (ctx.bsStrikeNow) return { kind: 'walk', strike: true };
      return Game.standoffGoPlan();
    },
    standoffWalkOut() {
      if (ctx.bsStrikeNow) {
        ctx.bsStrikeNow = false;
        if (ctx.bsStrikeKey) ctx.bsStrike[ctx.bsStrikeKey] = false;
        bump(ctx, 'bsFirstStrikes');
        const r = Game.standoffStrike();
        return r && r.ok ? r : Game.standoffWalkOut();
      }
      return Game.standoffWalkOut();
    },
  };
  // A layer that builds on the view (playloop's askThroughCard makes
  // Object.create(view) and sets its own assignTask) keeps its writes and
  // its this: they land on that layer, never on the real Game.
  const proxy = new Proxy(Game, {
    get(t, k, rcv) {
      if (Object.prototype.hasOwnProperty.call(own, k)) return own[k];
      const v = Reflect.get(t, k, t);
      return typeof v === 'function' ? v.bind(rcv === proxy ? t : rcv) : v;
    },
    set(t, k, v, rcv) {
      if (rcv !== proxy) return Reflect.defineProperty(rcv, k, { value: v, writable: true, enumerable: true, configurable: true });
      return Reflect.set(t, k, v, t);
    },
    has(t, k) { return k in t; },
  });
  return proxy;
}

// The pack sheet: what the build wears. 'wear' fills an empty slot from the
// pack; 'path' also takes the path's relevant gear first. Equip/Wear are
// the sheet's own buttons (app.js data-equip-w / data-equip-a / data-wear-acc).
function wear(Game, ctx, plan) {
  if (plan.gear === 'none' || Game.inCombat()) return;
  const s = Game.state.scholar, eq = s.equipped || {};
  const rel = ((BS.space().paths[plan.path] || {}).relevantGear) || [];
  const items = Game.data.items || [];
  const inv = (s.inventory || []).map((it, idx) => ({ it, idx, def: it && items.find(d => d.id === (it.itemId || it.id)) }))
    .filter(x => x.it && x.def && !x.it.bonded);
  const score = x => (plan.gear === 'path' && rel.some(r => String(x.def.id).includes(r)) ? 100 : 0) + (((x.def.weapon || {}).bonus) || 0) + (((x.def.armor || {}).protection) || 0);
  inv.sort((a, b) => score(b) - score(a));
  for (const x of inv.slice(0, 12)) {
    try {
      if (Game.isWeapon(x.it)) {
        const slot = ((x.def.weapon || {}).type === 'ranged' || (x.def.weapon || {}).range > 1) ? 'ranged' : 'melee';
        if (!eq[slot] || (plan.gear === 'path' && score(x) >= 100)) { if (Game.equip(x.idx, slot)) { bump(ctx, 'bsWorn'); return; } }
      } else if (Game.isArmor(x.it)) {
        const slot = x.def.slot || 'armor';
        if (!eq[slot]) { if (Game.equip(x.idx, slot)) { bump(ctx, 'bsWorn'); return; } }
      } else if (/^acc[1-4]?$/.test(x.def.slot || '') || (Game.isKeepsake && Game.isKeepsake(x.it))) {
        const free = ['acc1', 'acc2', 'acc3', 'acc4'].some(k => !eq[k]);
        if (free && Game.equipAccessory(x.idx)) { bump(ctx, 'bsWorn'); return; }
      }
    } catch (e) { note(ctx, 'wear: ' + e.message); }
  }
}

// 'all': every place ability the place shows as available, once per place
// visit (the play loop presses only those it has a reason for).
function pressAll(Game, ctx, plan) {
  if (plan.press !== 'all' || Game.inCombat()) return;
  const j = Game.state.journey;
  const key = day(Game) + ':' + (j ? j.at : 'home');
  const done = ctx.bsPressDone || (ctx.bsPressDone = {});
  if (done.key !== key) { done.key = key; done.ids = {}; }
  for (let i = 0; i < 4; i++) {
    let acts = [];
    try { acts = Game.placeSkillActions() || []; } catch (e) { note(ctx, 'skills: ' + e.message); return; }
    const a = acts.find(x => x.available && !done.ids[x.id]);
    if (!a) return;
    done.ids[a.id] = 1;
    try { const r = Game.placeSkillDo(a.id); if (r && r.ok) { bump(ctx, 'bsPressed'); bump(ctx, 'bsPress_' + String(a.id).replace(/\W+/g, '_')); } } catch (e) { note(ctx, 'press: ' + e.message); }
    if (Game.inCombat() || Game.over) return;
  }
}

// Eat earlier than the bot would, when the plan says so.
function eatEarly(Game, ctx, plan) {
  if (plan.eatAt <= 0.6 || Game.inCombat()) return;
  const st = fullStatus(Game);
  if (st.kcal != null && st.kcalCap && st.kcal < st.kcalCap * plan.eatAt) { Game.eat(); bump(ctx, 'bsMealsEarly'); }
}

const buildseek = {
  id: 'buildseek',
  desc: 'the play-loop bot committed to a build plan (lib/build-space.js): draft, feed, day lean, first strike, meals, gear, place abilities',
  SURFACE,
  setup(Game, ctx) {
    const plan = planOf(ctx);
    ctx.capOfferPriority = BS.priority(plan);
    if (plan.held === 'leave') process.env.PLAYLOOP_HELD = '0';
    buildseek.lastCtx = ctx;
    playloop.setup(Game, ctx);
  },
  upkeep(Game, ctx) {
    const plan = planOf(ctx);
    if (!ctx.capOfferPriority) ctx.capOfferPriority = BS.priority(plan);
    try { if (!Game.over && !Game.inCombat()) { eatEarly(Game, ctx, plan); pressAll(Game, ctx, plan); } } catch (e) { note(ctx, 'upkeep: ' + e.message); }
    return playloop.upkeep(view(Game, ctx), ctx);
  },
  daily(Game, ctx) {
    const plan = planOf(ctx);
    try { if (!Game.over && !Game.inCombat() && !Game.state.journey) wear(Game, ctx, plan); } catch (e) { note(ctx, 'daily: ' + e.message); }
    return playloop.daily(view(Game, ctx), ctx);
  },
  fight(Game, ctx) { return playloop.fight(view(Game, ctx), ctx); },
  contest(Game, ctx) { return playloop.contest(view(Game, ctx), ctx); },
};

function buildseekSummary(ctx) {
  const out = {};
  for (const [k, v] of Object.entries(ctx || {})) if (/^(bs|pl|cap)[A-Z]/.test(k) && typeof v === 'number') out[k] = v;
  return out;
}

module.exports = { buildseek, buildseekSummary, SURFACE, view, wear, pressAll };
