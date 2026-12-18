// lib/build-space.js: the build space for the broken-build search
// (Steve 2026-12-17: "i want to hear aout all the cool builds that break game
// in ways i never onssidered."). Everything here is read from src/data, never
// from a hand-picked list: god paths and their subclasses (godpaths.json),
// abilities and the draft pool (abilities.json), synergies (synergies.json),
// occupations (characterGen.json), regions (regions.json), wearable gear
// (items.json). A build plan ("genome") is one point in that space; the
// policy (policies/buildseek.js) plays it and the search
// (scripts/buildseek-search.js) moves through it.
//
// A plan:
//   path, subclass   the god path the draft leans to ('none': the default draft)
//   splash           up to two off-path abilities taken first when offered
//   synergy          a synergy whose two abilities are put at the head of the draft
//   occupation       the old job (only when the roster offers it; else the first card)
//   region           the landing region (the season comes from the seed's landing)
//   feed             what the evening's Feed row deepens: 'ability' (cheapest
//                    ability step), 'build' (the plan's own abilities only), 'none'
//   focus            {kind, w}: the day kind this build leans to and how hard
//   strike           {p, hp}: first strike on an unaware monster at hp% or more
//   held             held ground: 'default' | 'leave'
//   eatAt            eat when the belly is under this share of its cap
//   gear             'wear' (wear what the pack sheet offers) | 'path' (the
//                    path's relevant gear first) | 'none'
//   press            place skills: 'when' (the play loop's reasons) | 'all'
//                    (every available one, once per place visit)
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const read = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', f), 'utf8'));
const arr = x => Array.isArray(x) ? x : (x && (x.abilities || x.items || x.regions)) || [];

const FEED = ['ability', 'build', 'none'];
const KINDS = ['forage', 'hunt', 'explore', 'visit'];
const FOCUS_W = [0, 0.35, 0.7];
const STRIKE_P = [0, 0.25, 0.6, 1];
const STRIKE_HP = [40, 70, 90];
const HELD = ['default', 'leave'];
const EAT_AT = [0.3, 0.6, 0.85];
const GEAR = ['wear', 'path', 'none'];
const PRESS = ['when', 'all'];

function load() {
  const gp = read('godpaths.json');
  const abilities = arr(read('abilities.json'));
  const synergies = arr(read('synergies.json'));
  const occupations = read('characterGen.json').occupations.map(o => o.id);
  const regions = arr(read('regions.json')).map(r => r.id);
  const items = arr(read('items.json'));
  const paths = {};
  for (const [id, p] of Object.entries(gp.paths)) {
    paths[id] = {
      subclasses: Object.fromEntries(Object.entries(p.subclasses || {}).map(([s, v]) => [s, [v.payoff, ...(v.enablers || []), v.tie].filter(Boolean)])),
      abilities: abilities.filter(a => a.lane === 'magic' && (a.path === id || a.alsoPath === id)).map(a => a.id),
      relevantGear: p.relevantGear || [],
      god: p.god && p.god.id,
    };
  }
  // The draft pool: magic abilities a sheet can offer (never skills, never
  // the god-final ascension ones).
  const draft = abilities.filter(a => a.lane === 'magic' && a.unlock && a.unlock.type !== 'ascension').map(a => a.id);
  // Synergies a draft can assemble: every required ability is in the pool.
  const reqs = s => s.requires || (s.requires_any ? s.requires_any[0] : []);
  const syn = synergies.filter(s => reqs(s).length && reqs(s).every(id => draft.includes(id))).map(s => ({ id: s.id, requires: reqs(s) }));
  const wearable = items.filter(i => i.class === 'weapon' || i.armor || /^acc/.test(i.slot || '')).map(i => ({ id: i.id, slot: i.slot || (i.class === 'weapon' ? ((i.weapon || {}).type === 'ranged' ? 'ranged' : 'melee') : 'armor') }));
  return { paths, draft, synergies: syn, allSynergies: synergies.length, occupations, regions, wearable, abilities };
}
let SPACE = null;
const space = () => SPACE || (SPACE = load());

// The size of the space, dimension by dimension (a product; the draft
// dimension counts ordered six-ability kits from the pool).
function size() {
  const S = space();
  const n = S.draft.length;
  let kits = 1; for (let i = 0; i < 6; i++) kits *= (n - i); // ordered 6-kits
  const subclassPlans = Object.values(S.paths).reduce((t, p) => t + Object.keys(p.subclasses).length, 0) + 1;
  const slots = {};
  for (const w of S.wearable) slots[w.slot] = (slots[w.slot] || 0) + 1;
  let loadouts = 1; for (const k of Object.keys(slots)) loadouts *= (slots[k] + 1);
  const dims = {
    draftPool: n, orderedKits: kits, godPathPlans: subclassPlans, synergies: S.synergies.length,
    occupations: S.occupations.length, regions: S.regions.length, seasons: 4,
    gearLoadouts: loadouts, gearStances: GEAR.length,
    feed: FEED.length, focus: KINDS.length * FOCUS_W.length, strike: STRIKE_P.length * STRIKE_HP.length,
    held: HELD.length, eatAt: EAT_AT.length, press: PRESS.length,
  };
  // The genome the search moves through (plans, not kits): every discrete
  // choice the policy takes from a plan.
  const splashPairs = n * (n - 1) / 2 + n + 1;
  const genome = subclassPlans * splashPairs * (S.synergies.length + 1) * (S.occupations.length + 1) * (S.regions.length + 1)
    * FEED.length * KINDS.length * FOCUS_W.length * STRIKE_P.length * STRIKE_HP.length * HELD.length * EAT_AT.length * GEAR.length * PRESS.length;
  const full = kits * S.occupations.length * S.regions.length * 4 * loadouts * dims.feed * dims.focus * dims.strike * dims.held * dims.eatAt * dims.press;
  return { dims, genome, full };
}

// The draft order a plan asks for: the synergy's pieces, the subclass's
// payoff, enablers and tie, the other subclass, the rest of the path, then
// the splash. Only draftable abilities.
function priority(plan) {
  const S = space();
  const out = [];
  const add = id => { if (id && S.draft.includes(id) && !out.includes(id)) out.push(id); };
  const syn = plan.synergy && S.synergies.find(s => s.id === plan.synergy);
  if (syn) syn.requires.forEach(add);
  const p = S.paths[plan.path];
  if (p) {
    (p.subclasses[plan.subclass] || []).forEach(add);
    for (const [s, list] of Object.entries(p.subclasses)) if (s !== plan.subclass) list.forEach(add);
    p.abilities.forEach(add);
  }
  (plan.splash || []).forEach(add);
  return out;
}

// ---- plans: random, mutate, describe ----
function pick(r, list) { return list[Math.floor(r() * list.length)]; }
function randomPlan(r, over) {
  const S = space();
  const pathIds = ['none', ...Object.keys(S.paths)];
  const p = (over && over.path) || pick(r, pathIds);
  const subs = S.paths[p] ? Object.keys(S.paths[p].subclasses) : [null];
  const plan = {
    path: p, subclass: pick(r, subs),
    splash: r() < 0.5 ? [] : [pick(r, S.draft)].concat(r() < 0.3 ? [pick(r, S.draft)] : []),
    synergy: r() < 0.4 ? pick(r, S.synergies).id : null,
    occupation: r() < 0.5 ? pick(r, S.occupations) : null,
    region: r() < 0.4 ? pick(r, S.regions) : null,
    feed: pick(r, FEED),
    focus: { kind: pick(r, KINDS), w: pick(r, FOCUS_W) },
    strike: { p: pick(r, STRIKE_P), hp: pick(r, STRIKE_HP) },
    held: pick(r, HELD), eatAt: pick(r, EAT_AT), gear: pick(r, GEAR), press: pick(r, PRESS),
  };
  return Object.assign(plan, over || {});
}
// One or two genes changed.
function mutate(r, plan) {
  const S = space();
  const q = JSON.parse(JSON.stringify(plan));
  const genes = ['path', 'splash', 'synergy', 'occupation', 'region', 'feed', 'focus', 'strike', 'held', 'eatAt', 'gear', 'press'];
  const n = r() < 0.6 ? 1 : 2;
  for (let i = 0; i < n; i++) {
    const g = pick(r, genes);
    if (g === 'path') { const fresh = randomPlan(r); q.path = fresh.path; q.subclass = fresh.subclass; }
    else if (g === 'splash') q.splash = r() < 0.3 ? [] : [pick(r, S.draft)].concat(q.splash.slice(0, 1));
    else if (g === 'synergy') q.synergy = r() < 0.2 ? null : pick(r, S.synergies).id;
    else if (g === 'occupation') q.occupation = r() < 0.2 ? null : pick(r, S.occupations);
    else if (g === 'region') q.region = r() < 0.2 ? null : pick(r, S.regions);
    else if (g === 'feed') q.feed = pick(r, FEED);
    else if (g === 'focus') q.focus = { kind: pick(r, KINDS), w: pick(r, FOCUS_W) };
    else if (g === 'strike') q.strike = { p: pick(r, STRIKE_P), hp: pick(r, STRIKE_HP) };
    else if (g === 'held') q.held = pick(r, HELD);
    else if (g === 'eatAt') q.eatAt = pick(r, EAT_AT);
    else if (g === 'gear') q.gear = pick(r, GEAR);
    else if (g === 'press') q.press = pick(r, PRESS);
  }
  return q;
}
// The archive cell (MAP-Elites): the god path, and a style read off the plan.
function style(plan) {
  const fight = plan.strike.p >= 0.6 || (plan.focus.kind === 'hunt' && plan.focus.w > 0);
  if (fight) return 'fighter';
  if (plan.focus.kind === 'visit' && plan.focus.w > 0) return 'social';
  return 'gatherer';
}
const cell = plan => plan.path + '/' + style(plan);
function planId(plan) {
  const h = require('crypto').createHash('sha1').update(JSON.stringify(plan)).digest('hex').slice(0, 8);
  return (plan.path === 'none' ? 'free' : plan.path + '-' + plan.subclass) + '-' + h;
}
function recipe(plan) {
  const pr = priority(plan);
  return [
    plan.path === 'none' ? 'no god path (the default draft)' : `${plan.path} / ${plan.subclass}`,
    pr.length ? 'draft ' + pr.slice(0, 8).join(' > ') : null,
    plan.synergy ? 'chase synergy ' + plan.synergy : null,
    plan.splash && plan.splash.length ? 'splash ' + plan.splash.join(', ') : null,
    plan.occupation ? 'job ' + plan.occupation : null,
    plan.region ? 'land ' + plan.region : null,
    `feed ${plan.feed}`, plan.focus.w ? `days lean ${plan.focus.kind} (${plan.focus.w})` : 'days by need',
    `strike ${plan.strike.p} at ${plan.strike.hp}%+ hp`, `held ${plan.held}`, `eat under ${plan.eatAt}`, `gear ${plan.gear}`, `press ${plan.press}`,
  ].filter(Boolean).join('; ');
}
// The plan the play-loop bot already plays: the reference point.
const REFERENCE = Object.freeze({ path: 'none', subclass: null, splash: [], synergy: null, occupation: null, region: null, feed: 'ability', focus: { kind: 'forage', w: 0 }, strike: { p: 0.25, hp: 70 }, held: 'default', eatAt: 0.6, gear: 'none', press: 'when' });

module.exports = { space, size, priority, randomPlan, mutate, style, cell, planId, recipe, REFERENCE, KINDS, FEED, GEAR };
