#!/usr/bin/env node
'use strict';
// fun-branch.js: decision branching (docs/EVALUATION.md, "Fun or tedious",
// tool 1; Steve 2027-01-01 chose "Decision branching (Recommended)": "plays
// each option forward from every choice and counts real decisions per day
// against chores and fakes"). It tests "Decisions, not chores."
//
// What a decision is: the fun laws' own reading (scripts/fun-probe.js
// observeFun): a screen menu with two or more options, answered by a press
// the policy made. This tool adds a layer over the observer that counts
// those decisions in order and, in a branch run, answers decision k with
// another option.
//
// How a state is snapshotted: it is not. The harness is deterministic (the
// seeded game stream, the policy's own stream, the frozen clock), so the
// run up to decision k is the same run every time; each branch is a fresh
// process that replays the seed with the same policy to decision k, takes
// option X there, and plays N more days. The game's own save cannot be the
// snapshot: the seeded Math.random, the policy's stream, the clock counter
// and the policy's memory live outside Game.state, so a load would continue
// a different run. Replay costs more time and is right by construction; the
// identity check proves it (the policy's own option, forced, must end
// exactly where the unforced run ended: --verify).
//
// The noise floor: the policy's own option with one game draw burned right
// after the press (the same choice, other dice). A difference smaller than
// the noise is not the decision's.
//
// Classification (scripts/lib/fun-tools.js classifyDecision), N days on:
//   chore  every option ends within the threshold on every measure
//   fake   one option is at least as good on every measure
//   real   the options split with a tradeoff
//   unknown fewer than two options were played (an option this tool cannot
//          press, a press the game refused, a run that ended)
//
// Usage:
//   node scripts/fun-branch.js run --seed 91001 --policy playloop --out D:/owtmp/fun/branch \
//        [--root <frozen root>] [--tag lead] [--days 10] [--horizon 3] [--per 1000 (all)] [--par 3] [--verify 2] [--landing varied]
//   node scripts/fun-branch.js analyze <dir> [<dir> ...] [--json out.json]
//   node scripts/fun-branch.js __child '<json spec>'      (one replay; internal)
// Runs never write into the repository. Heavy panels go through the SIM-QUEUE.
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const FT = require('./lib/fun-tools');
const HERE = path.resolve(__dirname, '..');
const warn = (where, e) => console.warn('[fun-branch] ' + where + ': ' + (e && e.message || e));

// ------------------------------------------------------------ the outcome vector
function vector(G) {
  const S = G.state || {}, s = S.scholar || {}, v = S.village || {};
  let cap = 2400;
  try { if (G.kcalCap) cap = G.kcalCap() || 2400; } catch (e) { warn('kcalCap', e); }
  const roster = v.roster || [];
  const trust = roster.map(id => (v.trust || {})[id]).filter(x => typeof x === 'number');
  const C = S.codex || {};
  let know = 0;
  for (const g of ['plants', 'skills', 'techniques', 'animals', 'recipes']) know += Object.keys(C[g] || {}).length;
  let bearerDeaths = 0;
  for (const e of (S.telemetry || [])) if (e && e.type === 'death' && e.kind !== 'monster' && e.player) bearerDeaths++;
  return {
    day: s.day || 0,
    havenUp: v.scattered ? 0 : 1,
    people: roster.length,
    bearerAlive: -bearerDeaths,
    food: Math.round(1000 * (s.kcal || 0) / cap) / 1000,
    water: Math.round(s.hydration == null ? 100 : s.hydration),
    hp: Math.round(s.health == null ? 100 : s.health),
    pantry: Math.round((v.pantry || []).reduce((t, i) => t + ((i && i.kcalEach) || 0) * ((i && i.units) || 1), 0)),
    prog: (s.abilities || []).length + know,
    rel: trust.length ? Math.round(10 * trust.reduce((a, b) => a + b, 0) / trust.length) / 10 : 0,
    over: !!G.over, won: !!G.won,
  };
}

// ------------------------------------------------------------ the force layer
// The presses a decision can be answered through, the menu they answer, and
// how to press option X instead (the raw menu gives the arguments).
const cleanLabel = (x) => String(x || '').replace(/[\d(].*$/, '').trim().toLowerCase();
function installForce(G, FP, F, spec, rec, hooks) {
  const RAW = {};
  const inner = {};
  const mine = () => F.inPolicy > 0 && F.nest === 0 && !F.quiet;
  const day = () => ((G.state && G.state.scholar) || {}).day || 0;
  const uniq = (a) => [...new Set(a)];
  for (const fn of Object.keys(FP.MENUS)) {
    const orig = G[fn];
    if (typeof orig !== 'function') continue;
    G[fn] = function () { const r = orig.apply(this, arguments); if (mine()) RAW[fn] = r; return r; };
  }
  // predict(fn, a): {type, options, own} when this press answers a decision
  // the observer will count (the same gates as observeFun), else null.
  const PR = FP.PRESSES;
  const predict = (fn, a) => {
    if (PR[fn]) {
      const P = PR[fn], m = F.menus[P.menu];
      if (!m || !m.fresh) return null;
      const keys = uniq(P.extra ? m.keys.concat([P.extra]) : m.keys);
      if (keys.length < 2) return null;
      const raw = P.pick(a);
      const own = (m.map && m.map[String(raw)]) || (P.type === 'place' ? cleanLabel(raw) : String(raw));
      return { type: P.type, options: keys, own };
    }
    if (fn === 'havenAnswer') {
      const m = F.menus.havenAsks, opts = m && m.sub && m.sub[String(a[0])];
      if (!opts || (m.done || {})[a[0]] || uniq(opts).length < 2) return null;
      return { type: 'haven', options: uniq(opts), own: String(a[1]), kind: (m.kind || {})[String(a[0])] };
    }
    if (fn === 'chooseAbility' || fn === 'keepAbilities') {
      const ch = (((G.state || {}).scholar || {}).abilityChoices || []).map(c => (c && (c.id || c)));
      if (!ch.length) return null;
      const rank = fn === 'keepAbilities' ? 'keep' : (ch.indexOf(a[0]) >= 0 ? 'rank' + ch.indexOf(a[0]) : 'other');
      return { type: 'offer', options: ch.map((_, i) => 'rank' + i).concat(['keep']), own: rank, ch };
    }
    if (fn === 'contestChoose') {
      const ac = (G.state || {}).activeContest, ph = ac && (ac.phases || [])[ac.phaseIdx || 0];
      const all = (ph && ph.choices) || [];
      const key = (c, i) => String((c && (c.kind || c.stat || c.id)) || 'c' + i);
      const open = uniq(all.filter(c => c && !c.locked).map(key));
      if (open.length < 2) return null;
      return { type: 'contest', options: open, own: all[a[0]] ? key(all[a[0]], a[0]) : 'other', all, key };
    }
    return null;
  };
  // press(fn, a, X, info): answer with option X. -> {r, applied, why}
  const press = (fn, a, X, info, self) => {
    const call = (f, args) => inner[f].apply(self, args);
    const find = (list, key) => (list || []).find(key);
    switch (fn) {
      case 'journeyStart': {
        if (X === 'stay') return { r: call('journeyStay', []), applied: true };
        const k = find(RAW.journeyKinds, x => x && x.id === X && x.plans && x.plans.length);
        if (!k) return { applied: false, why: 'no plan for ' + X };
        hooks.trapToday(X, k.plans[0].target);
        return { r: call('journeyStart', [k.plans[0]].concat([].slice.call(a, 1))), applied: true };
      }
      case 'journeyStay': return { applied: false, why: 'a stay cannot be turned into a trip mid-hook' };
      case 'standoffStrike': case 'standoffWalkOut': case 'standoffMove':
        if (X === 'strike') return { r: call('standoffStrike', []), applied: true };
        if (X === 'leave') return { r: call('standoffWalkOut', []), applied: true };
        return { applied: false, why: 'standoff ' + X };
      case 'fightChoose': {
        const c = find((RAW.fightChoices || {}).choices, x => String(x.group || x.id).split(':')[0] === X);
        return c ? { r: call(fn, [c.id].concat([].slice.call(a, 1))), applied: true } : { applied: false, why: 'fight ' + X };
      }
      case 'areaDo': {
        const c = find(RAW.areaActions, x => cleanLabel(x.label) === X);
        if (!c) return { applied: false, why: 'area ' + X };
        const b = [].slice.call(a); b[2] = c.raw || c.label; return { r: call(fn, b), applied: true };
      }
      case 'fieldDo': {
        const c = find(RAW.fieldChoices, x => String(x.group || x.id) === X);
        return c ? { r: call(fn, [c.id]), applied: true } : { applied: false, why: 'field ' + X };
      }
      case 'counterDo': {
        const r0 = RAW.counterOptions || {};
        if (X === 'putaway') return r0.putAway ? { r: call(fn, ['putaway', -1]), applied: true } : { applied: false, why: 'no putaway' };
        const c = find(r0.options, x => !x.blocked && String(x.verb) === X);
        return c ? { r: call(fn, [c.verb, c.idx, c.vid]), applied: true } : { applied: false, why: 'counter ' + X };
      }
      case 'gardenDo': return { r: call(fn, [X]), applied: true };
      case 'havenGatherDo': {
        const list = Array.isArray(RAW.havenGatherings) ? RAW.havenGatherings : ((RAW.havenGatherings || {}).list || []);
        const c = find(list, g => String(g.kind || g.id) === X);
        return c ? { r: call(fn, [c.id || c.kind]), applied: true } : { applied: false, why: 'gather ' + X };
      }
      case 'landmarkAct': case 'heldAct': { const b = [].slice.call(a); b[1] = X; return { r: call(fn, b), applied: true }; }
      case 'feedIt': {
        const list = Array.isArray(RAW.feedOptions) ? RAW.feedOptions : ((RAW.feedOptions || {}).options || []);
        const c = find(list, o => String(o.kind || o.id) === X);
        if (!c) return { applied: false, why: 'feed ' + X };
        const b = [].slice.call(a); b[1] = c.id || c.kind; return { r: call(fn, b), applied: true };
      }
      case 'havenAnswer': return { r: call(fn, [a[0], X]), applied: true };
      case 'chooseAbility': case 'keepAbilities': {
        if (X === 'keep') return { r: call('keepAbilities', []), applied: true };
        const i = Number(String(X).replace('rank', ''));
        return info.ch[i] != null ? { r: call('chooseAbility', [info.ch[i]].concat(fn === 'chooseAbility' ? [].slice.call(a, 1) : [])), applied: true } : { applied: false, why: 'offer ' + X };
      }
      case 'contestChoose': {
        const i = info.all.findIndex((c, j) => c && !c.locked && info.key(c, j) === X);
        return i >= 0 ? { r: call(fn, [i]), applied: true } : { applied: false, why: 'contest ' + X };
      }
    }
    return { applied: false, why: 'no press for ' + fn };
  };
  const refused = (r) => r === false || (r && typeof r === 'object' && r.ok === false);
  const fns = Object.keys(PR).concat(['havenAnswer', 'chooseAbility', 'keepAbilities', 'contestChoose']);
  for (const fn of fns) {
    const orig = G[fn];
    if (typeof orig !== 'function') continue;
    inner[fn] = orig;
  }
  for (const fn of Object.keys(inner)) {
    G[fn] = function () {
      const a = arguments;
      if (!mine()) return inner[fn].apply(this, a);
      let info = null;
      try { info = predict(fn, a); } catch (e) { warn('predict ' + fn, e); }
      if (!info) return inner[fn].apply(this, a);
      const k = rec.count++;
      const d = day();
      if (spec.mode === 'enum') rec.list.push({ k, day: d, type: info.type, fn, options: info.options, own: info.own, kind: info.kind || null });
      const T = spec.target;
      if (!T || k !== T.k) return inner[fn].apply(this, a);
      rec.at = { k, day: d, type: info.type, fn, options: info.options, own: info.own, match: d === T.day && info.type === T.type && info.own === T.own };
      let out;
      if (T.noise || T.option === info.own) {
        out = { r: inner[fn].apply(this, a), applied: true };
        if (T.noise) Math.random();
      } else {
        try { out = press(fn, a, T.option, info, this); } catch (e) { out = { applied: false, why: 'threw ' + e.message }; }
        if (!out.applied) out.r = inner[fn].apply(this, a);
      }
      // what the observer recorded as taken at this decision (the proof the
      // option was pressed, not only asked for)
      const fl = F.firsts[info.type];
      rec.taken = fl && fl.length ? String(fl[fl.length - 1][1]) : null;
      rec.applied = !!out.applied && !refused(out.r);
      rec.why = out.why || (refused(out.r) ? 'refused' : null);
      rec.stopDay = d + spec.horizon;
      return out.r;
    };
  }
  return { RAW };
}

// ------------------------------------------------------------ one replay (a child process)
async function child(spec) {
  const root = path.resolve(spec.root || HERE);
  if (spec.landing) process.env.SIM_LANDING = spec.landing;
  const H = require(path.join(root, 'scripts', 'sim-harness.js'));
  const FP = require(path.join(root, 'scripts', 'fun-probe.js'));
  const SV = require(path.join(root, 'scripts', 'sim-value-probe.js'));
  const L = require(path.join(root, 'scripts', 'lib', 'sim-value-lib.js'));
  const cat = L.catalog(root);
  const base = SV.policyFor(spec.policy);
  const { Game: G } = await H.loadGame({ seed: spec.seed, fullTelemetry: true });
  await H.quietLog(() => H.setupGame(G, spec.origin || null));
  const fo = FP.observeFun(G, cat);
  const rec = { count: 0, list: [], at: null, applied: null, why: null, stopDay: null };
  let ctxNow = null, trap = null;
  const hooks = {
    // the play-loop bot notes what today is for after it sets out; a forced
    // trip is noted as the trip it is (the bot works the place as that kind)
    trapToday(kind, target) { trap = { kind, target }; },
  };
  installForce(G, FP, fo.F, spec, rec, hooks);
  // The reading is taken at each dawn (the moment endDay has settled the
  // night), so every option is read at the same moment of the same day.
  const samples = [];
  let end = null, stop = false;
  const endDay = G.endDay;
  G.endDay = function () {
    const r = endDay.apply(this, arguments);
    try {
      const v = vector(G);
      if (spec.mode === 'enum') samples.push(v);
      if (rec.stopDay != null && v.day >= rec.stopDay && end == null) { end = v; stop = true; }
    } catch (e) { warn('dawn read', e); }
    return r;
  };
  const policy = FP.wrapPolicy(base, fo.F, () => { if (stop) G.over = true; });
  // keep the live ctx for the trap; disarm after each hook
  for (const h of ['setup', 'upkeep', 'daily', 'fight', 'contest', 'pending']) {
    if (typeof policy[h] !== 'function') continue;
    const f = policy[h];
    policy[h] = function (Gm, ctx) {
      ctxNow = ctx;
      if (ctx && !ctx.__funTrap) {
        let val = ctx.plToday;
        Object.defineProperty(ctx, '__funTrap', { value: true, enumerable: false });
        Object.defineProperty(ctx, 'plToday', { configurable: true, enumerable: true, get() { return val; }, set(x) { if (trap && x && typeof x === 'object') { x = Object.assign({}, x, { kind: trap.kind, target: trap.target }); trap = null; } val = x; } });
      }
      try { return f.apply(this, arguments); } finally { trap = null; if (stop) G.over = true; }
    };
  }
  const days = spec.mode === 'enum' ? spec.days + spec.horizon + 2 : (spec.target.day + spec.horizon + 3);
  await H.quietLog(() => H.runDays(G, policy, { days }));
  if (spec.mode === 'enum') return { decisions: rec.list, samples, final: vector(G) };
  return { at: rec.at, applied: rec.applied, taken: rec.taken, why: rec.why, end: end || Object.assign(vector(G), { ended: true }), ctxKeys: ctxNow ? Object.keys(ctxNow).length : 0 };
}

// ------------------------------------------------------------ the runner
function spawnChild(spec) {
  return new Promise((resolve) => {
    const p = spawn(process.execPath, [__filename, '__child', JSON.stringify(spec)], { cwd: path.resolve(spec.root || HERE), stdio: ['ignore', 'pipe', 'pipe'], env: process.env });
    let out = '', err = '';
    p.stdout.on('data', c => { out += c; });
    p.stderr.on('data', c => { err += c; });
    p.on('close', (code) => {
      const line = out.split('\n').filter(l => l.startsWith('{"fun-branch":')).pop();
      if (code !== 0 || !line) { resolve({ error: 'exit ' + code + ': ' + err.slice(-400) }); return; }
      try { resolve(JSON.parse(line)['fun-branch']); } catch (e) { resolve({ error: 'bad json ' + e.message }); }
    });
  });
}
async function pool(jobs, par, fn) {
  const out = new Array(jobs.length);
  let i = 0;
  const worker = async () => { while (i < jobs.length) { const j = i++; out[j] = await fn(jobs[j], j); } };
  await Promise.all(Array.from({ length: Math.max(1, par) }, worker));
  return out;
}
// ownAt(samples, day): the unforced run's vector at the first dawn on or
// after the day (what a branch run stops on), or its last one.
function ownAt(samples, final, d) { return samples.find(s => s.day >= d) || Object.assign({}, final, { ended: true }); }

// pick(decisions, days, per, types): which decisions to branch: days 1..days,
// at most `per` of each type on each day (the first ones), types filter.
function pick(decisions, o) {
  const n = {};
  return decisions.filter(d => {
    if (d.day > o.days) return false;
    if (o.types && !o.types.includes(d.type)) return false;
    const k = d.day + '|' + d.type;
    n[k] = (n[k] || 0) + 1;
    return n[k] <= o.per;
  });
}
async function run(o) {
  const root = path.resolve(o.root || HERE);
  const base = { root, seed: o.seed, policy: o.policy, horizon: o.horizon, landing: o.landing || null, origin: o.origin || null };
  const t0 = Date.now();
  const en = await spawnChild(Object.assign({}, base, { mode: 'enum', days: o.days }));
  if (en.error) throw Error('enumeration failed: ' + en.error);
  const chosen = pick(en.decisions, o);
  const jobs = [];
  for (const d of chosen) {
    for (const X of d.options) if (X !== d.own) jobs.push({ d, option: X });
    jobs.push({ d, option: d.own, noise: true });
  }
  const ver = chosen.slice(0, o.verify || 0).map(d => ({ d, option: d.own, verify: true }));
  const all = jobs.concat(ver);
  const res = await pool(all, o.par, (j) => spawnChild(Object.assign({}, base, { mode: 'branch', target: { k: d2k(j.d), day: j.d.day, type: j.d.type, own: j.d.own, option: j.option, noise: !!j.noise } })));
  function d2k(d) { return d.k; }
  const out = [];
  const identity = [];
  for (const d of chosen) {
    const own = ownAt(en.samples, en.final, d.day + o.horizon);
    const results = { [d.own]: own }, played = { [d.own]: 'own' };
    let noise = null;
    all.forEach((j, i) => {
      if (j.d !== d) return;
      const r = res[i];
      if (j.verify) { identity.push({ k: d.k, same: !!(r && r.end) && JSON.stringify(strip(r.end)) === JSON.stringify(strip(own)), match: r && r.at && r.at.match }); return; }
      if (!r || r.error || !r.at || !r.at.match || !r.applied || (r.taken != null && r.taken !== j.option)) { if (!j.noise) played[j.option] = r && r.error ? 'error' : (!r || !r.at ? 'not reached' : !r.at.match ? 'replay diverged' : !r.applied ? (r.why || 'not applied') : 'taken ' + r.taken); return; }
      if (j.noise) noise = r.end; else { results[j.option] = r.end; played[j.option] = 'played'; }
    });
    out.push({ k: d.k, day: d.day, type: d.type, fn: d.fn, kind: d.kind, own: d.own, options: d.options, results, played, noise });
  }
  return { tool: 'fun-branch', seed: o.seed, policy: o.policy, tag: o.tag || null, root, horizon: o.horizon, days: o.days, per: o.per, landing: o.landing || 'fixed',
    decisionsSeen: en.decisions.length, decisionsInDays: en.decisions.filter(d => d.day <= o.days).length, branched: out.length, runs: all.length, identity, ms: Date.now() - t0, decisions: out };
}
const strip = (v) => { const c = Object.assign({}, v); delete c.ended; return c; };

// ------------------------------------------------------------ analysis
function analyze(files) {
  const groups = {};
  for (const f of files) {
    const r = JSON.parse(fs.readFileSync(f, 'utf8'));
    const g = (r.tag || path.basename(r.root)) + ' ' + r.policy;
    (groups[g] = groups[g] || { runs: [], decisions: [] }).runs.push(r);
    for (const d of r.decisions) groups[g].decisions.push(Object.assign({ seed: r.seed }, d));
  }
  const out = {};
  for (const [g, G] of Object.entries(groups)) {
    const rep = FT.branchReport(G.decisions);
    const id = [].concat(...G.runs.map(r => r.identity || []));
    const why = {};
    for (const d of G.decisions) for (const [x, p] of Object.entries(d.played || {})) if (p !== 'own' && p !== 'played') why[p] = (why[p] || 0) + 1;
    out[g] = { seeds: G.runs.map(r => r.seed), horizon: G.runs[0].horizon, decisionsSeen: G.runs.reduce((a, r) => a + r.decisionsInDays, 0), branched: G.decisions.length,
      identity: { checked: id.length, same: id.filter(x => x.same).length }, notPlayed: why, thr: rep.thr, all: rep.all, perDay: rep.perDay, perType: rep.perType, top: rep.top };
  }
  return out;
}
function printReport(rep) {
  const lines = [];
  for (const [g, r] of Object.entries(rep)) {
    lines.push(`== ${g}: ${r.seeds.length} seeds, horizon ${r.horizon} days, ${r.branched} of ${r.decisionsSeen} decisions branched; identity ${r.identity.same}/${r.identity.checked}`);
    lines.push(`   all: real ${r.all.real}, fake ${r.all.fake}, chore ${r.all.chore}, unknown ${r.all.unknown}; real share ${r.all.realShare}`);
    lines.push('   by day: ' + Object.entries(r.perDay).map(([d, t]) => `${d}:${t.realShare == null ? '?' : t.realShare}(${t.n})`).join(' '));
    for (const [t, x] of Object.entries(r.perType)) lines.push(`   ${t}: n ${x.n} real ${x.real} fake ${x.fake} chore ${x.chore} unknown ${x.unknown}` + (r.top[t].fakes.length ? ' | fakes ' + r.top[t].fakes.slice(0, 3).map(f => f.what + ' x' + f.n).join('; ') : '') + (r.top[t].chores.length ? ' | chores ' + r.top[t].chores.slice(0, 3).map(f => f.what + ' x' + f.n).join('; ') : ''));
    if (Object.keys(r.notPlayed).length) lines.push('   not played: ' + JSON.stringify(r.notPlayed));
  }
  return lines.join('\n');
}

// ------------------------------------------------------------ command line
const argv = process.argv.slice(2);
const flag = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
if (require.main === module) {
  (async () => {
    if (argv[0] === '__child') {
      const out = await child(JSON.parse(argv[1]));
      process.stdout.write('\n' + JSON.stringify({ 'fun-branch': out }) + '\n');
      return;
    }
    if (argv[0] === 'run') {
      const o = { seed: Number(flag('seed', 91001)), policy: flag('policy', 'playloop'), root: flag('root', null), tag: flag('tag', null), days: Number(flag('days', 10)), horizon: Number(flag('horizon', 3)), per: Number(flag('per', 1000)), par: Math.min(6, Number(flag('par', 3))), verify: Number(flag('verify', 2)), landing: flag('landing', null), types: flag('types', null) ? flag('types').split(',') : null };
      if (require('./fun-tension').FORBIDDEN(o.seed)) throw Error('refused: goal or confirmation seed');
      const outDir = flag('out', null);
      if (!outDir) throw Error('--out <dir outside the repo> is required');
      if (path.resolve(outDir).startsWith(HERE)) throw Error('--out must be outside the repository');
      fs.mkdirSync(outDir, { recursive: true });
      const r = await run(o);
      const f = path.join(outDir, `${o.tag || 'run'}-${o.policy}-${o.seed}.json`);
      fs.writeFileSync(f, JSON.stringify(r));
      console.log(`${f}: ${r.branched} decisions branched (${r.runs} replays, ${Math.round(r.ms / 1000)}s); identity ${r.identity.filter(x => x.same).length}/${r.identity.length}`);
      return;
    }
    if (argv[0] === 'analyze') {
      const files = [];
      for (const a of argv.slice(1)) { if (a.startsWith('--')) break; const st = fs.statSync(a); if (st.isDirectory()) for (const f of fs.readdirSync(a)) { if (f.endsWith('.json')) files.push(path.join(a, f)); } else files.push(a); }
      const rep = analyze(files.filter(f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')).tool === 'fun-branch'; } catch (e) { warn('skip ' + f, e); return false; } }));
      console.log(printReport(rep));
      const j = flag('json', null);
      if (j) fs.writeFileSync(j, JSON.stringify(rep, null, 1));
      return;
    }
    console.log('usage: fun-branch.js run --seed N --policy P --out DIR [...] | analyze DIR... [--json F]');
  })().catch(e => { console.error(e && e.stack || e); process.exit(1); });
}
module.exports = { vector, installForce, child, run, analyze, pick, ownAt, printReport };
