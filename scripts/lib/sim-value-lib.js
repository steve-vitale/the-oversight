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
  abilities: { measures: ['held', 'playerHeld', 'offered', 'picked', 'used'], primary: 'held', what: 'abilities.json' },
  synergies: { measures: ['active', 'villager', 'track'], primary: 'active', what: 'synergies.json' },
  paths: { measures: ['recognized', 'playerRecognized'], primary: 'recognized', what: 'godpaths.json paths' },
  subclasses: { measures: ['recognized', 'playerRecognized'], primary: 'recognized', what: 'godpaths.json subclasses' },
  gods: { measures: ['active', 'verbUsed'], primary: 'active', what: 'godpaths.json gods' },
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
  signals: { measures: ['emitted'], primary: 'emitted', what: 'tele() types in src/js' },
  systems: { measures: ['called'], primary: 'called', what: '@ontology provides in src/js' },
};

function catalog(root) {
  const D = (f) => readJson(path.join(root, 'src/data', f + '.json'));
  const gp = D('godpaths');
  const titans = D('titans');
  const ev = D('early-variety');
  const beatSrc = fs.readFileSync(path.join(root, 'src/js/convo-beats.js'), 'utf8');
  const bm = /BEAT_TAGS\s*=\s*\[([^\]]*)\]/.exec(beatSrc);
  const systems = sourceSystems(path.join(root, 'src/js'));
  const monsters = D('monsters');
  const subclasses = [], gods = [], subPath = {}, godPath = {};
  for (const pid of keys(gp.paths)) {
    for (const sid of Object.keys(gp.paths[pid].subclasses || {})) { subclasses.push(sid); subPath[sid] = pid; }
    const g = gp.paths[pid].god;
    if (g && g.id) { gods.push(g.id); godPath[g.id] = pid; }
  }
  const abilityPath = {}, activatable = [];
  for (const a of D('abilities')) { if (a && a.id && a.path) abilityPath[a.id] = a.path; if (a && a.id && (a.actions || []).length) activatable.push(a.id); }
  const monsterName = {};
  for (const m of monsters) if (m && m.id && m.name) monsterName[String(m.name).toLowerCase()] = m.id;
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
      items: ids(D('items')),
      signals: teleTypes(path.join(root, 'src/js')),
      systems: systems.map(s => s.id),
    },
    systems, subPath, godPath, abilityPath, activatable, monsterName,
    titanMonster: Object.fromEntries(keys(titans).filter(k => titans[k] && titans[k].monster).map(k => [k, titans[k].monster])),
  };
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
  // Only abilities with actions can be pressed; a passive shows as used only
  // when its trigger fires, so passives are listed apart.
  if (ab) {
    const act = new Set(cat.activatable || []);
    const idle = (cat.groups.abilities || []).filter(id => ab.measures.held.per[id].runs > 0 && !ab.measures.used.per[id].runs);
    ab.heldNeverUsed = idle.filter(id => act.has(id));
    ab.passiveHeldNeverTriggered = idle.filter(id => !act.has(id));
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
      const w = out.waves[f.wave] || (out.waves[f.wave] = { fights: 0, runs: new Set(), won: 0, lost: 0, fled: 0, other: 0, hpLost: 0, deaths: 0, bearerDeaths: 0, kills: 0, lootTier: 0, lootItems: 0 });
      w.fights++; w.runs.add(r.policy + ':' + r.seed);
      if (f.result === 'won') w.won++; else if (f.result === 'lost') w.lost++; else if (f.result === 'fled' || f.result === 'routed') w.fled++; else w.other++;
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
      risk: { lossRate: round((w.lost + w.fled) / n), lostRate: round(w.lost / n), meanHpLost: round(w.hpLost / n, 1), deathsPerFight: round(w.deaths / n), bearerDeathRate: round(w.bearerDeaths / n), lossCI: wilson(w.lost + w.fled, n).map(x => round(x)) },
      reward: { winRate: round(w.won / n), killsPerFight: round(w.kills / n), lootTierPerFight: round(w.lootTier / n), lootItemsPerFight: round(w.lootItems / n), lootTierPerWin: w.won ? round(w.lootTier / w.won) : null },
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
    const risk = (x) => x.risk.lossRate + x.risk.deathsPerFight + x.risk.bearerDeathRate;
    const riskUp = risk(w) >= risk(w1);
    const rewardUp = (w.reward.lootTierPerFight || 0) >= (w1.reward.lootTierPerFight || 0);
    w.verdict = riskUp && rewardUp ? 'high risk, high reward' : riskUp ? 'risk without reward' : rewardUp ? 'reward without risk' : 'low risk, low reward';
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

module.exports = { survived, fightsWithBearerDeaths, FIGHT_CAUSES, permP, GROUPS, OUTCOMES, catalog, sourceSystems, ontologySystems, teleTypes, coverage, pickWin, compare, flagOf, seedPolicy, decompose, runEnders, naive, phaseOf, endKind, wilson, stratDiff, bootDiff, rng, quantile, MIN_N, MIN_DAYS };
