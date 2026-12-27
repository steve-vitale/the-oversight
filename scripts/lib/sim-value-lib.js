'use strict';
// sim-value-lib.js: the pure half of the sim-value evals (scripts/sim-value.js).
//
// Steve 2026-12-16 asked whether there is value in the sims we are not
// getting. These functions turn one record per run (scripts/sim-value-probe.js)
// into five standing answers:
//   coverage(rows, cat)     how often each content/system item is reached, per policy;
//                           zero-reach items listed (dead content or a bot gap)
//   pickWin(rows)           pick rate against outcome for every ability, synergy,
//                           god path and build type, with bootstrap intervals;
//                           flags broken-strong and traps
//   seedPolicy(rows)        how much of the outcome variance the seed explains
//                           against the policy (two-way decomposition on matched seeds)
//   runEnders(rows)         what ends runs, by phase, and risk/reward per wave
//   naive(rows)             how long the first-run player lasts and what ends it
// Nothing here loads the game, reads the clock or draws unseeded randomness:
// the bootstrap uses its own seeded generator, so a report is reproducible
// from its rows. scripts/test-sim-value.js proves each function on fixtures.
const fs = require('fs');
const path = require('path');

// ---------- the catalog: every item, derived from the data and the ontology ----------
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const ids = (arr) => (Array.isArray(arr) ? arr : []).map(x => x && x.id).filter(Boolean);
const keys = (o) => Object.keys(o || {}).filter(k => !k.startsWith('_'));

// sourceSystems(srcDir): [{id, file, fns}] from every module's own @ontology
// header (system: and the provides: list), the ontology's source of truth
// (docs/ONTOLOGY.md is generated from these and drops some lists).
function sourceSystems(srcDir) {
  const out = [];
  const files = [];
  for (const f of fs.readdirSync(srcDir)) {
    const full = path.join(srcDir, f);
    if (f.endsWith('.js')) files.push([f, full]);
    else if (fs.statSync(full).isDirectory()) for (const g of fs.readdirSync(full)) if (g.endsWith('.js')) files.push([f + '/' + g, path.join(full, g)]);
  }
  for (const [rel, full] of files.sort()) {
    const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/);
    const at = lines.findIndex(l => /^\/\/\s*@ontology/.test(l));
    if (at < 0) continue;
    let id = null, inProv = false;
    const names = new Set();
    for (let i = at + 1; i < lines.length && /^\/\//.test(lines[i]); i++) {
      const l = lines[i].replace(/^\/\/\s?/, '');
      const sy = /^system:\s*(\S+)/.exec(l);
      if (sy) { id = sy[1]; continue; }
      if (/^[a-z_]+:/i.test(l)) { inProv = /^provides:/.test(l); continue; }
      if (!inProv) continue;
      const item = /^\s*-\s*(.*)$/.exec(l);
      if (!item) continue;
      const head = item[1].split('->')[0];
      const re = /(?:^|[\s,(/])(?:Game\.)?([A-Za-z_$][\w$]*)\s*\(/g;
      let m;
      while ((m = re.exec(' ' + head))) names.add(m[1]);
    }
    if (id) out.push({ id, file: rel, fns: [...names] });
  }
  return out;
}

// ontologySystems(md): [{id, file, fns}] from docs/ONTOLOGY.md's generated
// "### name (`file`)" sections and their "**Provides:**" line.
function ontologySystems(md) {
  const out = [];
  let cur = null;
  for (const line of String(md).split(/\r?\n/)) {
    const h = /^### (\S+) \(`([^`]+)`\)/.exec(line);
    if (h) { cur = { id: h[1], file: h[2], fns: [] }; out.push(cur); continue; }
    const p = /^\*\*Provides:\*\*\s*(.*)$/.exec(line);
    if (p && cur) {
      const names = new Set();
      const re = /(?:^|[\s,(/])(?:Game\.)?([A-Za-z_$][\w$]*)\s*\(/g;
      let m;
      while ((m = re.exec(p[1]))) names.add(m[1]);
      cur.fns = [...names];
    }
  }
  return out;
}

// teleTypes(srcDir): every telemetry type a source file emits by name.
function teleTypes(srcDir) {
  const out = new Set();
  for (const f of fs.readdirSync(srcDir)) {
    if (!f.endsWith('.js')) continue;
    const src = fs.readFileSync(path.join(srcDir, f), 'utf8');
    const re = /\b(?:tele|teleMilestone)\(\s*'([a-z0-9_]+)'/g;
    let m;
    while ((m = re.exec(src))) out.add(m[1]);
  }
  return [...out].sort();
}

// The groups the census reports, each with the measures a run records for
// it (reach[group][measure] = {id: count}) and the measure that decides
// whether an item was reached at all.
const GROUPS = {
  monsters: { measures: ['met', 'fought', 'killed', 'killedPeople'], primary: 'met', what: 'monsters.json' },
  titans: { measures: ['omen', 'mustered', 'fought', 'slain'], primary: 'omen', what: 'titans.json' },
  abilities: { measures: ['held', 'playerHeld', 'offered', 'picked', 'used', 'applied'], primary: 'held', what: 'abilities.json' },
  synergies: { measures: ['active', 'villager', 'track', 'coheld'], primary: 'active', what: 'synergies.json' },
  paths: { measures: ['recognized', 'playerRecognized'], primary: 'recognized', what: 'godpaths.json paths' },
  subclasses: { measures: ['recognized', 'playerRecognized'], primary: 'recognized', what: 'godpaths.json subclasses' },
  gods: { measures: ['active', 'verbUsed', 'deed'], primary: 'active', what: 'godpaths.json gods' },
  contests: { measures: ['fired', 'won'], primary: 'fired', what: 'contests.json' },
  events: { measures: ['fired'], primary: 'fired', what: 'events.json' },
  crises: { measures: ['opened', 'answered'], primary: 'answered', what: 'challenge-options.json crises' },
  stages: { measures: ['reached'], primary: 'reached', what: 'stage-beats.json stages' },
  doors: { measures: ['earned', 'chosen', 'won'], primary: 'earned', what: 'table-beats.json paths' },
  codas: { measures: ['ending'], primary: 'ending', what: 'table-endings.json codas' },
  landmarks: { measures: ['known', 'worked'], primary: 'known', what: 'early-variety.json landmarks' },
  wayfarers: { measures: ['met', 'answered'], primary: 'met', what: 'early-variety.json wayfarers' },
  beats: { measures: ['spoken'], primary: 'spoken', what: 'convo-beats.js BEAT_TAGS' },
  items: { measures: ['held', 'dropped'], primary: 'held', what: 'items.json' },
  foods: { measures: ['held'], primary: 'held', what: 'plants.json, meat_ and fat_ of animals.json, meat_ of edible monsters.json, class food in items.json' },
  signals: { measures: ['emitted'], primary: 'emitted', what: 'tele() types in src/js' },
  systems: { measures: ['called'], primary: 'called', what: '@ontology provides in src/js' },
};

// legacyActivatable(jsDir): the legacy pressable abilities, read from
// abilityActions.js _legacyActivatables (each is offered behind
// hasAb('<id>')). They have no data actions and are pressed through
// Game.activateAbility: activatable, not passives (w10 2026-12-27).
function legacyActivatable(jsDir) {
  const src = fs.readFileSync(path.join(jsDir, 'abilityActions.js'), 'utf8');
  const at = src.indexOf('_legacyActivatables: function');
  if (at < 0) throw Error('abilityActions.js has no _legacyActivatables');
  const end = src.indexOf('\n    },', at);
  const body = src.slice(at, end < 0 ? undefined : end);
  return [...new Set([...body.matchAll(/hasAb\('([a-z_]+)'\)/g)].map(m => m[1]))].sort();
}

function catalog(root) {
  const D = (f) => readJson(path.join(root, 'src/data', f + '.json'));
  const gp = D('godpaths');
  const titans = D('titans');
  const ev = D('early-variety');
  const beatSrc = fs.readFileSync(path.join(root, 'src/js/convo-beats.js'), 'utf8');
  const bm = /BEAT_TAGS\s*=\s*\[([^\]]*)\]/.exec(beatSrc);
  const systems = sourceSystems(path.join(root, 'src/js'));
  const monsters = D('monsters');
  const subclasses = [], gods = [], subPath = {}, godPath = {}, godDeed = {};
  for (const pid of keys(gp.paths)) {
    for (const sid of Object.keys(gp.paths[pid].subclasses || {})) { subclasses.push(sid); subPath[sid] = pid; }
    const g = gp.paths[pid].god;
    if (g && g.id) { gods.push(g.id); godPath[g.id] = pid; if (g.deed && g.deed.event) godDeed[g.deed.event] = g.id; }
  }
  const abilityPath = {}, activatable = [], godFinal = {}, actionOwner = {};
  const legacy = legacyActivatable(path.join(root, 'src/js'));
  for (const a of D('abilities')) {
    if (a && a.id && a.path) abilityPath[a.id] = a.path;
    if (a && a.id && ((a.actions || []).length || legacy.includes(a.id))) activatable.push(a.id);
    // actionOwner: an action id that belongs to exactly one ability. A
    // villager's combat cast is told by its action (game.js offers
    // 'settle_debt' for trade_of_blows), so the census credits the ability.
    for (const x of (a && a.actions) || []) if (x && x.id) actionOwner[x.id] = actionOwner[x.id] === undefined ? a.id : null;
    if (a && a.id && a.unlock && a.unlock.type === 'ascension' && a.unlock.god) godFinal[a.id] = a.unlock.god;
  }
  const monsterName = {};
  for (const m of monsters) if (m && m.id && m.name) monsterName[String(m.name).toLowerCase()] = m.id;
  // Food in the pack is keyed by plantId: a plants.json id, meat_<animal or
  // monster> or fat_<animal> (food.js foodCarcass, game.js monster carcass,
  // butchering). Items carry itemId. A row with neither is matched by name.
  const items = D('items'), plants = D('plants'), animals = D('animals');
  const foodIds = new Set(ids(plants));
  for (const a of animals) if (a && a.id) { foodIds.add('meat_' + a.id); if (((a.butcher || {}).fat || 0) > 0) foodIds.add('fat_' + a.id); }
  for (const m of monsters) if (m && m.id && m.edible) foodIds.add('meat_' + m.id);
  for (const it of items) if (it && it.id && it.class === 'food') foodIds.add(it.id);
  const byName = {};
  const nameKey = (n) => String(n || '').toLowerCase().replace(/\s*\([^)]*\)\s*/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
  for (const it of items) if (it && it.id && it.name && byName[nameKey(it.name)] == null) byName[nameKey(it.name)] = it.id;
  for (const p of plants) if (p && p.id && p.name && byName[nameKey(p.name)] == null) byName[nameKey(p.name)] = p.id;
  return {
    groups: {
      monsters: ids(monsters),
      titans: keys(titans).filter(k => titans[k] && typeof titans[k] === 'object' && titans[k].monster),
      abilities: ids(D('abilities')),
      synergies: ids(D('synergies')),
      paths: keys(gp.paths),
      subclasses, gods,
      contests: ids(D('contests')),
      events: ids((D('events') || {}).events),
      crises: keys(D('challenge-options').crises),
      stages: keys(D('stage-beats').stages),
      doors: keys(D('table-beats').paths),
      codas: keys(D('table-endings').codas),
      landmarks: ids(((ev || {}).landmarks || {}).kinds),
      wayfarers: ids(((ev || {}).wayfarers || {}).archetypes),
      beats: bm ? (bm[1].match(/'([a-z]+)'/g) || []).map(s => s.slice(1, -1)) : [],
      items: ids(items),
      foods: [...foodIds].sort(),
      signals: teleTypes(path.join(root, 'src/js')),
      systems: systems.map(s => s.id),
    },
    systems, subPath, godPath, godDeed, abilityPath, activatable, actionOwner, godFinal, monsterName, byName, nameKey,
    titanMonster: Object.fromEntries(keys(titans).filter(k => titans[k] && titans[k].monster).map(k => [k, titans[k].monster])),
  };
}

// canonicalItem(row, cat): the catalog id of one pack, stash or gear row,
// never its display name or instance id. {group: 'items'|'foods'|'other', id}.
//   itemId                       -> items (or foods for class food)
//   plantId (food row, or a plants/meat/fat id) -> foods
//   id with an instance suffix (alien_boots_mgpspi31_977) -> items, base id
//   name only                    -> whichever catalog the name matches,
//                                   else 'name:<display name>' so the gap shows
// Materials and trophies (material, kcal 0, no food fields) are 'other'.
const INSTANCE = /_[a-z0-9]{6,10}_\d+$/;
function canonicalItem(row, cat) {
  if (row == null) return null;
  const foods = cat._foodSet || (cat._foodSet = new Set(cat.groups.foods || []));
  const itemSet = cat._itemSet || (cat._itemSet = new Set(cat.groups.items || []));
  // A class-food item is in both catalogs; it counts as food (the probe also
  // counts it under items, being an items.json id).
  const as = (id) => (foods.has(id) ? { group: 'foods', id } : itemSet.has(id) ? { group: 'items', id } : null);
  if (typeof row !== 'object') { const id = String(row); return as(id) || { group: 'items', id }; }
  if (row.itemId) return as(row.itemId) || { group: 'items', id: String(row.itemId) };
  const isFood = !!(row.foodKind || row.foodState || (row.kcalEach || 0) > 0 || (row.hiddenKcal || 0) > 0 || row.edible != null);
  if (row.plantId) {
    const id = String(row.plantId);
    if (foods.has(id) || isFood) return { group: 'foods', id };
    return as(id) || (row.material && as(String(row.material))) || { group: 'other', id: row.material ? String(row.material) : id.replace(/_\d+$/, '') };
  }
  // A material whose id is an items.json id (fiber) is that item.
  if (row.material && !isFood) return as(String(row.material)) || { group: 'other', id: String(row.material) };
  if (typeof row.id === 'string') {
    const base = row.id.replace(INSTANCE, '');
    const hit = as(base) || as(row.id);
    if (hit) return hit;
  }
  const named = cat.byName && cat.nameKey && row.name ? cat.byName[cat.nameKey(row.name)] : null;
  // Food never takes a non-food item's id because the names agree (the
  // starting pack's "Trail mix" is food; items.json trail_mix is a tool).
  if (named && (!isFood || foods.has(named))) return as(named) || { group: 'items', id: named };
  if (row.name) return { group: isFood ? 'foods' : 'other', id: 'name:' + row.name };
  return typeof row.id === 'string' ? { group: 'items', id: row.id.replace(INSTANCE, '') } : null;
}

// ---------- small statistics, seeded ----------
function rng(seed) {
  let a = (seed >>> 0) || 1;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
function quantile(sorted, q) {
  if (!sorted.length) return null;
  const i = (sorted.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo);
}
// wilson(k, n): 95% interval for a proportion.
function wilson(k, n) {
  if (!n) return [null, null];
  const z = 1.96, p = k / n, d = 1 + z * z / n;
  const c = p + z * z / (2 * n), r = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n));
  return [Math.max(0, (c - r) / d), Math.min(1, (c + r) / d)];
}
const round = (x, d = 3) => (x == null || !Number.isFinite(x) ? null : Math.round(x * 10 ** d) / 10 ** d);

// The outcomes every comparison reports. days = days survived (the end day,
// capped at the run's length; a run that reached an ending at the Table, won
// or not, survived its whole length: a win ends the run early and must not
// read as a shorter life); havenKept = the Haven was not lost.
const OUTCOMES = ['won', 'havenKept', 'days'];
const survived = (r) => ((r.outcome.won || r.outcome.tableResult) ? (r.days || r.outcome.days || 0) : (r.outcome.days || 0));
const outcomeOf = (r, k) => (k === 'days' ? survived(r) : (r.outcome[k] ? 1 : 0));

// stratDiff(groups): the policy-stratified difference in mean outcome between
// "with" and "without" runs. groups: {policy: {with: [y], without: [y]}}.
// Each policy where both sides exist contributes its own difference, weighted
// by nW*nO/(nW+nO): a policy that takes everything says nothing about taking.
function stratDiff(groups) {
  let num = 0, den = 0;
  for (const g of Object.values(groups)) {
    const a = g.with, b = g.without;
    if (!a.length || !b.length) continue;
    const w = a.length * b.length / (a.length + b.length);
    num += w * (mean(a) - mean(b)); den += w;
  }
  return den ? num / den : null;
}
// bootDiff(groups, seed, B): 95% bootstrap interval of stratDiff, resampling
// runs within each policy and side.
function bootDiff(groups, seed, B = 1000, level = 0.95) {
  const R = rng(seed), est = [];
  const pick = (xs) => { const o = new Array(xs.length); for (let i = 0; i < xs.length; i++) o[i] = xs[Math.floor(R() * xs.length)]; return o; };
  for (let b = 0; b < B; b++) {
    const g2 = {};
    for (const [p, g] of Object.entries(groups)) g2[p] = { with: pick(g.with), without: pick(g.without) };
    const d = stratDiff(g2);
    if (d != null) est.push(d);
  }
  est.sort((x, y) => x - y);
  const a = (1 - level) / 2;
  return [quantile(est, a), quantile(est, 1 - a)];
}

// permP(groups, seed, K): two-sided permutation p-value of stratDiff: the
// with/without labels shuffled within each policy. Exact under "no effect"
// however small or lopsided the groups (a group whose outcomes are all the
// same gives p = 1, where a bootstrap would look certain).
function permP(groups, seed, K = PERMS) {
  const d0 = stratDiff(groups);
  if (d0 == null) return null;
  const R = rng(seed), strata = Object.values(groups).filter(g => g.with.length && g.without.length).map(g => ({ all: g.with.concat(g.without), nW: g.with.length }));
  let hits = 0;
  for (let k = 0; k < K; k++) {
    const g2 = {};
    strata.forEach((st, i) => {
      const a = st.all.slice();
      for (let j = a.length - 1; j > 0; j--) { const r = Math.floor(R() * (j + 1)); const t = a[j]; a[j] = a[r]; a[r] = t; }
      g2[i] = { with: a.slice(0, st.nW), without: a.slice(st.nW) };
    });
    if (Math.abs(stratDiff(g2)) >= Math.abs(d0) - 1e-12) hits++;
  }
  return (hits + 1) / (K + 1);
}

// ---------- 1. coverage ----------
// coverage(rows, cat): for every group, measure and catalog item, the runs
// that reached it (overall and per policy) and the total count; zero-reach
// items, and ids the runs reached that the catalog does not list.
function coverage(rows, cat) {
  const policies = [...new Set(rows.map(r => r.policy))].sort();
  const out = { runs: rows.length, policies, groups: {} };
  // Systems: only those with a provided function on Game can be counted;
  // the rest (DOM, engine helpers, data modules) are listed apart.
  const obs = new Set();
  for (const r of rows) for (const id of (r.observableSystems || [])) obs.add(id);
  out.unobservableSystems = obs.size ? (cat.groups.systems || []).filter(id => !obs.has(id)) : [];
  for (const [g, spec] of Object.entries(GROUPS)) {
    const items = (g === 'systems' && obs.size) ? (cat.groups[g] || []).filter(id => obs.has(id)) : (cat.groups[g] || []);
    const set = new Set(items);
    const G = { what: spec.what, items: items.length, primary: spec.primary, measures: {}, zero: [], partial: [], uncatalogued: [] };
    const extra = new Set();
    for (const m of spec.measures) {
      const per = {};
      for (const id of items) per[id] = { runs: 0, count: 0, byPolicy: {} };
      for (const r of rows) {
        const box = ((r.reach || {})[g] || {})[m] || {};
        for (const [id, n] of Object.entries(box)) {
          if (!n) continue;
          if (!set.has(id)) { extra.add(id); continue; }
          per[id].runs++; per[id].count += n;
          per[id].byPolicy[r.policy] = (per[id].byPolicy[r.policy] || 0) + 1;
        }
      }
      const reached = items.filter(id => per[id].runs > 0).length;
      G.measures[m] = { reached, share: items.length ? round(reached / items.length) : null, per };
    }
    const prim = G.measures[spec.primary].per;
    for (const id of items) {
      const by = prim[id].byPolicy;
      if (!prim[id].runs) G.zero.push(id);
      else {
        const missing = policies.filter(p => !by[p]);
        if (missing.length) G.partial.push({ id, reachedBy: Object.keys(by).sort(), notBy: missing });
      }
    }
    G.uncatalogued = [...extra].sort();
    out.groups[g] = G;
  }
  // Abilities held but never used by anyone, in any run.
  const ab = out.groups.abilities;
  // Only abilities with actions (or a legacy press) can be pressed; a
  // passive shows as used when its trigger fires or one of its modifiers
  // changes a player value (applied), so passives are listed apart.
  if (ab) {
    const act = new Set(cat.activatable || []);
    const runsOf = (m, id) => ((ab.measures[m] || {}).per || {})[id] ? ab.measures[m].per[id].runs : 0;
    const idle = (cat.groups.abilities || []).filter(id => runsOf('held', id) > 0 && !runsOf('used', id));
    ab.heldNeverUsed = idle.filter(id => act.has(id));
    ab.passiveHeldNeverTriggered = idle.filter(id => !act.has(id) && !runsOf('applied', id));
  }
  return out;
}

// ---------- 2. pick rate against outcome ----------
// For offered things (System ability offers) the comparison is among runs
// that were offered the item: picked against offered-and-passed (Slay the
// Spire's read, and it sidesteps "long runs see more offers"). For things
// that are gained, not picked (synergies, paths, subclasses, gods, build
// type), a landmark comparison: the item's median first day L; runs still
// going at L that had it by L against runs still going at L that did not.
// Every difference is stratified by policy (stratDiff) with a bootstrap
// interval. Flags: broken-strong when an interval sits wholly above zero on
// won or havenKept, or on days by more than MIN_DAYS; trap when wholly below.
// The flags read a within-policy permutation test at p < 0.01 (the 95%
// bootstrap interval is shown beside it): a panel compares a few hundred
// items on three outcomes, so at 0.05 a dozen flags would be noise. pickWin
// reports how many flags chance alone would give (tests x 3 x 1%).
const MIN_N = 5, MIN_DAYS = 5, ALPHA = 0.01, PERMS = 2000;
function compare(rows, has, seed) {
  // has(r) -> true (with) | false (without) | null (not in the cohort)
  const res = {}, groups = {};
  let nW = 0, nO = 0;
  for (const k of OUTCOMES) groups[k] = {};
  for (const r of rows) {
    const h = has(r);
    if (h == null) continue;
    if (h) nW++; else nO++;
    for (const k of OUTCOMES) {
      const g = groups[k][r.policy] || (groups[k][r.policy] = { with: [], without: [] });
      (h ? g.with : g.without).push(outcomeOf(r, k));
    }
  }
  res.nAllWith = nW; res.nAllWithout = nO;
  // A policy counts only when it has at least two runs on each side: one run
  // resampled is no spread at all, and the interval would look certain.
  for (const k of OUTCOMES) for (const [pol, g] of Object.entries(groups[k])) if (g.with.length < 2 || g.without.length < 2) delete groups[k][pol];
  res.nWith = 0; res.nWithout = 0;
  for (const g of Object.values(groups.days)) { res.nWith += g.with.length; res.nWithout += g.without.length; }
  res.policies = Object.keys(groups.days).length;
  for (const k of OUTCOMES) {
    const allW = [], allO = [];
    for (const g of Object.values(groups[k])) { allW.push(...g.with); allO.push(...g.without); }
    const d = stratDiff(groups[k]);
    const ci = d == null ? [null, null] : bootDiff(groups[k], seed + k.length);
    const pv = d == null ? null : permP(groups[k], seed + 7 * k.length);
    res[k] = { with: round(mean(allW)), without: round(mean(allO)), diff: round(d), ci: ci.map(x => round(x)), p: round(pv, 4) };
  }
  res.flag = flagOf(res);
  return res;
}
function flagOf(res) {
  if (res.nWith < MIN_N || res.nWithout < MIN_N) return 'too-few';
  const sig = (k) => res[k].p != null && res[k].p < ALPHA;
  const up = (k, min) => sig(k) && res[k].diff > (min || 0);
  const down = (k, min) => sig(k) && res[k].diff < -(min || 0);
  if (up('won') || up('havenKept') || up('days', MIN_DAYS)) return (down('won') || down('havenKept') || down('days', MIN_DAYS)) ? 'mixed' : 'broken-strong';
  if (down('won') || down('havenKept') || down('days', MIN_DAYS)) return 'trap';
  return 'no-clear-effect';
}
function firstDays(rows, field) {
  // field(r) -> {id: firstDay}
  const all = {};
  for (const r of rows) for (const [id, d] of Object.entries(field(r) || {})) (all[id] = all[id] || []).push(d);
  return all;
}
function pickWin(rows, opts = {}) {
  const seed = opts.seed || 1;
  const out = { method: 'offered: picked vs passed; gained: landmark at the median first day; both within policy (policies with 2+ runs on each side); flags at a permutation p < 0.01; 95% bootstrap intervals shown', abilities: {}, gained: {} };
  // Offers: r.picks = {offered: {id: firstDay}, picked: {id: firstDay}}
  const offeredIds = new Set();
  for (const r of rows) for (const id of Object.keys(((r.picks || {}).offered) || {})) offeredIds.add(id);
  for (const id of [...offeredIds].sort()) {
    const offered = rows.filter(r => r.picks && r.picks.offered && r.picks.offered[id] != null);
    const picked = offered.filter(r => r.picks.picked && r.picks.picked[id] != null);
    const c = compare(rows, r => (r.picks && r.picks.offered && r.picks.offered[id] != null) ? !!(r.picks.picked && r.picks.picked[id] != null) : null, seed + hash(id));
    out.abilities[id] = { offeredRuns: offered.length, pickedRuns: picked.length, pickRate: round(offered.length ? picked.length / offered.length : null), pickRateCI: wilson(picked.length, offered.length).map(x => round(x)), ...c };
  }
  // Gained: r.gained = {synergy:{id:day}, path:{id:day}, subclass:{}, god:{}, build:{id:day}, ability:{}}
  for (const kind of ['ability', 'synergy', 'path', 'subclass', 'god', 'build']) {
    const fd = firstDays(rows, r => (r.gained || {})[kind]);
    const box = out.gained[kind] = {};
    for (const [id, days] of Object.entries(fd).sort()) {
      const s = days.slice().sort((a, b) => a - b);
      const L = Math.max(1, Math.round(quantile(s, 0.5)));
      const c = compare(rows, r => {
        if (survived(r) < L) return null; // ended before the landmark
        const d = ((r.gained || {})[kind] || {})[id];
        return d != null && d <= L;
      }, seed + hash(kind + id));
      box[id] = { runsWith: days.length, landmark: L, ...c };
    }
  }
  const flagged = (box) => Object.entries(box).filter(([, v]) => v.flag === 'broken-strong' || v.flag === 'trap' || v.flag === 'mixed').map(([id, v]) => ({ id, flag: v.flag, won: v.won.diff, havenKept: v.havenKept.diff, days: v.days.diff, n: [v.nWith, v.nWithout] }));
  out.flags = { abilities: flagged(out.abilities) };
  for (const k of Object.keys(out.gained)) out.flags[k] = flagged(out.gained[k]);
  // How many flags chance would give: each tested item reads three outcomes,
  // each with a 1% chance of an interval clear of zero under no effect.
  let tested = 0, flaggedN = 0;
  const all = [out.abilities, ...Object.values(out.gained)];
  for (const box of all) for (const v of Object.values(box)) if (v.flag !== 'too-few') tested++;
  for (const list of Object.values(out.flags)) flaggedN += list.length;
  out.chance = { tested, flagged: flaggedN, expectedByChance: round(tested * OUTCOMES.length * ALPHA, 1) };
  return out;
}
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

// ---------- 3. seed against choice ----------
// decompose(matrix): matrix[seed][policy] = y. Uses the seeds every policy
// ran. Two-way decomposition without replication: SS_total = SS_seed +
// SS_policy + SS_rest (the seed-by-policy interaction plus noise). Shares
// are of SS_total.
function decompose(matrix, policies) {
  const seeds = Object.keys(matrix).filter(s => policies.every(p => matrix[s][p] != null));
  const S = seeds.length, P = policies.length;
  if (S < 2 || P < 2) return { seeds: S, policies: P, total: null };
  const all = [];
  for (const s of seeds) for (const p of policies) all.push(matrix[s][p]);
  const gm = mean(all);
  const sm = Object.fromEntries(seeds.map(s => [s, mean(policies.map(p => matrix[s][p]))]));
  const pm = Object.fromEntries(policies.map(p => [p, mean(seeds.map(s => matrix[s][p]))]));
  let ssT = 0, ssS = 0, ssP = 0;
  for (const y of all) ssT += (y - gm) ** 2;
  for (const s of seeds) ssS += P * (sm[s] - gm) ** 2;
  for (const p of policies) ssP += S * (pm[p] - gm) ** 2;
  const ssR = Math.max(0, ssT - ssS - ssP);
  const share = (x) => (ssT > 0 ? round(x / ssT) : null);
  return { seeds: S, policies: P, grandMean: round(gm), total: round(ssT), seed: share(ssS), policy: share(ssP), interaction: share(ssR), policyMeans: Object.fromEntries(Object.entries(pm).map(([k, v]) => [k, round(v)])) };
}
function seedPolicy(rows, opts = {}) {
  const policies = (opts.policies || [...new Set(rows.map(r => r.policy))]).slice().sort();
  const out = { policies, outcomes: {}, withinPolicy: {}, byLanding: {} };
  for (const k of OUTCOMES) {
    const M = {};
    for (const r of rows) if (policies.includes(r.policy)) (M[r.seed] = M[r.seed] || {})[r.policy] = outcomeOf(r, k);
    out.outcomes[k] = decompose(M, policies);
  }
  // Same policy across its seeds: spread of days survived and outcome rates.
  for (const p of [...new Set(rows.map(r => r.policy))].sort()) {
    const rs = rows.filter(r => r.policy === p);
    const d = rs.map(survived).sort((a, b) => a - b);
    out.withinPolicy[p] = { runs: rs.length, daysMedian: round(quantile(d, 0.5), 1), daysP10: round(quantile(d, 0.1), 1), daysP90: round(quantile(d, 0.9), 1), won: rs.filter(r => r.outcome.won).length, havenKept: rs.filter(r => r.outcome.havenKept).length };
  }
  // What part of the seed: the landing region (the seed's most visible draw).
  // The share of the seed means' variance that landing explains (one-way).
  const M = {};
  for (const r of rows) if (policies.includes(r.policy)) (M[r.seed] = M[r.seed] || { land: r.landing || '?', ys: [] }).ys.push(outcomeOf(r, 'days'));
  const sm = Object.values(M).map(x => ({ land: x.land, y: mean(x.ys) }));
  const gm = mean(sm.map(x => x.y));
  const byL = {};
  for (const x of sm) (byL[x.land] = byL[x.land] || []).push(x.y);
  let ssT = 0, ssB = 0;
  for (const x of sm) ssT += (x.y - gm) ** 2;
  for (const ys of Object.values(byL)) ssB += ys.length * (mean(ys) - gm) ** 2;
  out.byLanding = { seeds: sm.length, landings: Object.keys(byL).length, shareOfSeedVariance: ssT > 0 ? round(ssB / ssT) : null, meanDays: Object.fromEntries(Object.entries(byL).map(([k, ys]) => [k, { seeds: ys.length, days: round(mean(ys), 1) }])) };
  return out;
}

// ---------- 4. what ends runs ----------
// Phases by game day: early 1-30, mid 31-90, late 91+.
const phaseOf = (day) => (day <= 30 ? 'early' : day <= 90 ? 'mid' : 'late');
function endKind(r) {
  const o = r.outcome;
  if (o.won) return 'won';
  if (o.tableResult) return 'table:' + o.tableResult;
  if (o.runEnd) return String(o.runEnd);
  if (o.over) return 'over:' + (o.endReason || '?');
  return 'alive at the cap';
}
// The words the game gives a bearer killed in a fight (game.js
// tbFightDeathCause). The death is recorded after combat_end, so a bearer
// death with one of these causes belongs to that day's last fight (the last
// one not won, if any).
const FIGHT_CAUSES = new Set(['the wild', 'a stranger', 'the arena', 'betrayal', 'the table trial', 'the coalition arena']);
function fightsWithBearerDeaths(r) {
  const fights = (r.fights || []).map(f => Object.assign({}, f, { bearerDied: false }));
  for (const d of (r.deaths || [])) {
    if (!d.bearer || !FIGHT_CAUSES.has(d.cause)) continue;
    const same = fights.filter(f => f.day === d.day);
    const f = same.filter(x => x.result !== 'won').pop() || same.pop();
    if (f) f.bearerDied = true;
  }
  return fights;
}
function top(counts, n = 6) { return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => ({ cause: k, n: v })); }
function runEnders(rows) {
  const out = { phases: {}, ends: {}, waves: {}, policies: {} };
  for (const ph of ['early', 'mid', 'late']) out.phases[ph] = { runsEnded: 0, ends: {}, havenLost: 0, havenLostWhy: {}, havenLostLastDeaths: {}, humanDeaths: 0, causes: {}, bearerDeaths: 0, bearerCauses: {} };
  for (const r of rows) {
    const k = endKind(r);
    out.ends[k] = (out.ends[k] || 0) + 1;
    const pol = out.policies[r.policy] || (out.policies[r.policy] = { runs: 0, ends: {}, medianDay: null, days: [] });
    pol.runs++; pol.ends[k] = (pol.ends[k] || 0) + 1; pol.days.push(r.outcome.days || 0);
    if (k !== 'alive at the cap') {
      const ph = out.phases[phaseOf(r.outcome.days || 0)];
      ph.runsEnded++; ph.ends[k] = (ph.ends[k] || 0) + 1;
      if (!r.outcome.havenKept) {
        ph.havenLost++;
        const why = r.outcome.lostWhy || '?';
        ph.havenLostWhy[why] = (ph.havenLostWhy[why] || 0) + 1;
        for (const c of (r.outcome.lastDeaths || [])) ph.havenLostLastDeaths[c] = (ph.havenLostLastDeaths[c] || 0) + 1;
      }
    }
    for (const d of (r.deaths || [])) {
      const ph = out.phases[phaseOf(d.day || 0)];
      ph.humanDeaths++; ph.causes[d.cause] = (ph.causes[d.cause] || 0) + 1;
      if (d.bearer) { ph.bearerDeaths++; ph.bearerCauses[d.cause] = (ph.bearerCauses[d.cause] || 0) + 1; }
    }
    // Risk and reward per wave: every fight the bearer stood in.
    for (const f of fightsWithBearerDeaths(r)) {
      const w = out.waves[f.wave] || (out.waves[f.wave] = { fights: 0, runs: new Set(), won: 0, routed: 0, calmed: 0, lost: 0, fled: 0, other: 0, hpLost: 0, deaths: 0, bearerDeaths: 0, kills: 0, lootTier: 0, lootItems: 0 });
      w.fights++; w.runs.add(r.policy + ':' + r.seed);
      tallyResult(w, f.result);
      w.hpLost += f.hpLost || 0; w.deaths += f.deaths || 0; w.bearerDeaths += f.bearerDied ? 1 : 0;
      w.kills += f.kills || 0; w.lootTier += f.lootTier || 0; w.lootItems += f.loot || 0;
    }
  }
  for (const ph of Object.values(out.phases)) {
    ph.topCauses = top(ph.causes); ph.topBearerCauses = top(ph.bearerCauses); ph.topLastDeaths = top(ph.havenLostLastDeaths);
    delete ph.causes; delete ph.bearerCauses; delete ph.havenLostLastDeaths;
  }
  for (const p of Object.values(out.policies)) { p.days.sort((a, b) => a - b); p.medianDay = quantile(p.days, 0.5); delete p.days; }
  for (const [wv, w] of Object.entries(out.waves)) {
    const n = w.fights;
    out.waves[wv] = {
      fights: n, runs: w.runs.size,
      results: resultShares(w, n),
      risk: { lossRate: round(w.lost / n), fledRate: round(w.fled / n), meanHpLost: round(w.hpLost / n, 1), deathsPerFight: round(w.deaths / n), bearerDeathRate: round(w.bearerDeaths / n), lossCI: wilson(w.lost, n).map(x => round(x)) },
      reward: { winRate: round(w.won / n), droveOffRate: round(w.routed / n), killsPerFight: round(w.kills / n), lootTierPerFight: round(w.lootTier / n), lootItemsPerFight: round(w.lootItems / n), lootTierPerWin: w.won ? round(w.lootTier / w.won) : null },
    };
  }
  // Villagers' own field fights, per wave (the fights the bearer does not stand in).
  out.fieldWaves = {};
  for (const r of rows) for (const f of (r.fieldFights || [])) {
    const w = out.fieldWaves[f.wave] || (out.fieldWaves[f.wave] = { fights: 0, won: 0, villagerDown: 0 });
    w.fights++; if (f.won) w.won++; if (f.down) w.villagerDown++;
  }
  for (const w of Object.values(out.fieldWaves)) { w.winRate = round(w.won / w.fights); w.downRate = round(w.villagerDown / w.fights); }
  // High-risk high-reward at each wave: risk and reward both above wave 1's.
  const w1 = out.waves[1] || out.waves['1'];
  for (const [wv, w] of Object.entries(out.waves)) {
    if (!w1) { w.verdict = 'no wave-1 baseline'; continue; }
    if (String(wv) === '1') { w.verdict = 'the baseline'; continue; }
    // Risk: lost or fled (forced off with nothing), deaths, bearer deaths.
    // Driving the monsters off (routed) and calming them are not risk.
    const risk = (x) => x.risk.lossRate + x.risk.fledRate + x.risk.deathsPerFight + x.risk.bearerDeathRate;
    const riskUp = risk(w) >= risk(w1);
    const rewardUp = (w.reward.lootTierPerFight || 0) >= (w1.reward.lootTierPerFight || 0);
    w.verdict = riskUp && rewardUp ? 'high risk, high reward' : riskUp ? 'risk without reward' : rewardUp ? 'reward without risk' : 'low risk, low reward';
  }
  return out;
}

// A fight's result, as the game ends it (game.js tbEnd): won = every monster
// dead; routed = the monsters fled, the bearer drove them off (no meat, no
// trophy); calmed = a peaceful end; fled = the bearer escaped; lost = the
// bearer's side fell. Only 'lost' is a loss.
const RESULTS = ['won', 'routed', 'calmed', 'fled', 'lost'];
function tallyResult(w, res) { if (RESULTS.includes(res)) w[res] = (w[res] || 0) + 1; else w.other = (w.other || 0) + 1; }
function resultShares(w, n) { const o = {}; for (const k of RESULTS) o[k] = round((w[k] || 0) / n); o.other = round((w.other || 0) / n); return o; }

// fightContext(rows, minWave): the bearer's fights from minWave on, split by
// what they brought (the build the System had named at the fight's start,
// the abilities they held, the allies beside them) and by how the run ended.
// Answers "is combat risky unless your build and party are strong?" with
// numbers: per cell, fights, runs, each result's share, bearer deaths, loot
// tier per fight, and a 95% interval on the loss and win shares.
const abilityBand = (n) => (n == null ? '?' : n <= 2 ? '0-2' : n <= 5 ? '3-5' : '6+');
const allyBand = (n) => (n == null ? '?' : n === 0 ? 'alone' : n === 1 ? '1 ally' : '2+ allies');
function fightContext(rows, minWave = 3) {
  const cuts = { build: {}, path: {}, abilities: {}, allies: {}, buildAndAllies: {}, runOutcome: {}, policy: {} };
  const add = (cut, key, r, f) => {
    const c = cuts[cut][key] || (cuts[cut][key] = { fights: 0, runs: new Set(), bearerDeaths: 0, lootTier: 0, hpLost: 0 });
    c.fights++; c.runs.add(r.policy + ':' + r.seed); tallyResult(c, f.result);
    c.bearerDeaths += f.bearerDied ? 1 : 0; c.lootTier += f.lootTier || 0; c.hpLost += f.hpLost || 0;
  };
  let seen = 0, withCtx = 0;
  for (const r of rows) for (const f of fightsWithBearerDeaths(r)) {
    if (!(Number(f.wave) >= minWave)) continue;
    seen++;
    if (f.allies === undefined) continue; // recorded before the probe read fight context
    withCtx++;
    const named = f.build ? 'named build' : 'no build';
    add('build', named, r, f);
    add('path', f.build ? String(f.build).split('/')[0] : 'no build', r, f);
    add('abilities', abilityBand(f.abilities), r, f);
    add('allies', allyBand(f.allies), r, f);
    add('buildAndAllies', named + ', ' + (f.allies > 0 ? 'with allies' : 'alone'), r, f);
    add('runOutcome', r.outcome.won ? 'run won' : r.outcome.havenKept ? 'Haven kept, not won' : 'Haven lost', r, f);
    add('policy', r.policy, r, f);
  }
  const out = { minWave, fights: seen, withContext: withCtx, cuts: {} };
  for (const [cut, cells] of Object.entries(cuts)) {
    out.cuts[cut] = {};
    for (const [k, c] of Object.entries(cells)) {
      const n = c.fights;
      out.cuts[cut][k] = { fights: n, runs: c.runs.size, results: resultShares(c, n), lostCI: wilson(c.lost || 0, n).map(x => round(x)), wonCI: wilson(c.won || 0, n).map(x => round(x)), bearerDeathRate: round(c.bearerDeaths / n), lootTierPerFight: round(c.lootTier / n), meanHpLost: round(c.hpLost / n, 1) };
    }
  }
  return out;
}

// ---------- 5. the first-run player ----------
function naive(rows, policy = 'naive') {
  const rs = rows.filter(r => r.policy === policy);
  if (!rs.length) return null;
  const d = rs.map(survived).sort((a, b) => a - b);
  const killers = {}, ends = {}, firstBearer = {};
  for (const r of rs) {
    const k = endKind(r); ends[k] = (ends[k] || 0) + 1;
    for (const x of (r.deaths || [])) if (x.bearer) killers[x.cause] = (killers[x.cause] || 0) + 1;
    const fb = (r.deaths || []).find(x => x.bearer);
    const ph = fb ? phaseOf(fb.day) : 'never';
    firstBearer[ph] = (firstBearer[ph] || 0) + 1;
  }
  return {
    runs: rs.length, daysMedian: round(quantile(d, 0.5), 1), daysP10: round(quantile(d, 0.1), 1), daysP90: round(quantile(d, 0.9), 1),
    havenKept: rs.filter(r => r.outcome.havenKept).length, won: rs.filter(r => r.outcome.won).length,
    ends, bearerKillers: top(killers, 8), firstBearerDeath: firstBearer,
    fights: rs.reduce((t, r) => t + (r.fights || []).length, 0) / rs.length,
  };
}

// ---------- 6. landing, endings and run length ----------
// (2026-12-17 whole-game review.) Every sim used to land on Oct 14 in the
// eastern woodland, so no run met a lean season; the commonest ending had
// no name; run length followed the bots' own Table sits. Per policy and
// variant (landing mode, and an arm label such as bot sits switched off):
// the win rate against Steve's band, Havens kept and lost, the ending mix,
// how long ended runs lasted, lean days, and the same cut by start season
// and by start region.
const WIN_BAND = [0.35, 0.60]; // runs won, for the strong reference bot (STEVE-ANSWERS 2026-11-16)
const variantOf = (r) => [((r.start || {}).mode && r.start.mode !== 'fixed') ? r.start.mode : null, r.arm || null].filter(Boolean).join('/') || 'fixed';
function endDayOf(r) { const o = r.outcome || {}; return o.gameDay != null ? o.gameDay : o.days; }
function arcCell(rs) {
  const n = rs.length;
  const won = rs.filter(r => r.outcome.won).length;
  const lost = rs.filter(r => !r.outcome.havenKept).length;
  const ended = rs.filter(r => r.outcome.over);
  const len = ended.map(endDayOf).filter(Number.isFinite).sort((a, b) => a - b);
  const ends = {};
  for (const r of rs) { const k = endKind(r); ends[k] = (ends[k] || 0) + 1; }
  const lean = rs.filter(r => r.lean && r.lean.days > 0);
  return {
    runs: n, won, winRate: n ? round(won / n) : null, winCI: wilson(won, n).map(x => round(x)),
    havenKept: n - lost, havenLost: lost, alive: n - ended.length, ends,
    endedRuns: len.length, endDayMedian: round(quantile(len, 0.5), 1), endDayMean: round(mean(len), 1),
    endDayP10: round(quantile(len, 0.1), 1), endDayP90: round(quantile(len, 0.9), 1),
    endedDays124to128: len.filter(d => d >= 124 && d <= 128).length,
    leanRuns: lean.length, leanDaysMean: n ? round(mean(rs.map(r => (r.lean && r.lean.days) || 0)), 1) : null,
    lastChanceRuns: rs.filter(r => ((r.counters || {}).plTableLastChance || 0) > 0).length,
  };
}
function arcs(rows) {
  const out = { band: WIN_BAND, groups: {} };
  const by = {};
  for (const r of rows) {
    if (!r.outcome) continue;
    const k = (r.basePolicy || r.policy) + ' | ' + variantOf(r);
    (by[k] = by[k] || []).push(r);
  }
  for (const [k, rs] of Object.entries(by).sort()) {
    const [policy, variant] = k.split(' | ');
    const g = Object.assign({ policy, variant }, arcCell(rs));
    g.band = g.runs ? (g.winCI[1] < WIN_BAND[0] ? 'below' : g.winCI[0] > WIN_BAND[1] ? 'above' : 'within or unclear') : null;
    const cut = (key) => {
      const m = {};
      for (const r of rs) { const v = ((r.start || {})[key]) || '?'; (m[v] = m[v] || []).push(r); }
      return Object.fromEntries(Object.entries(m).sort((a, b) => b[1].length - a[1].length).map(([v, xs]) => { const c = arcCell(xs); return [v, { runs: c.runs, won: c.won, havenKept: c.havenKept, havenLost: c.havenLost, endDayMedian: c.endDayMedian, leanRuns: c.leanRuns, leanDaysMean: c.leanDaysMean }]; }));
    };
    g.bySeason = cut('season');
    g.byRegion = cut('region');
    out.groups[k] = g;
  }
  return out;
}

module.exports = { legacyActivatable, WIN_BAND, arcs, variantOf, RESULTS, fightContext, canonicalItem, survived, fightsWithBearerDeaths, FIGHT_CAUSES, permP, GROUPS, OUTCOMES, catalog, sourceSystems, ontologySystems, teleTypes, coverage, pickWin, compare, flagOf, seedPolicy, decompose, runEnders, naive, phaseOf, endKind, wilson, stratDiff, bootDiff, rng, quantile, MIN_N, MIN_DAYS };
