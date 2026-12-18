'use strict';
// fun-laws.js: the readings behind docs/FUN-LAWS.md. Pure functions over the
// run records scripts/fun-probe.js writes; scripts/fun-eval.js runs them and
// scripts/test-fun-laws.js proves each on prepared traces.
//
// A record: {seed, policy, days, landingMode, region, startSeason, outcome,
// arm: {stopped, branch, ...}, counters, deaths, fights, gained, reach,
// trace: [{d, span, wave, season, bearer, hp, food, water, pantry, pack,
// roster, hungry, scattered, abil, fights, deaths, bearerDeaths, losses,
// acts, dec, opts, open, nov: {content, knowledge}}], decisions, firsts}.
//
// Every band below is PROPOSED: our reading of Steve's words and of the
// published work each law cites, awaiting Steve's call. Steve sets the bands.
const path = require('path');

// ---------- small statistics ----------
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const mean = (xs) => (xs.length ? sum(xs) / xs.length : null);
const round = (x, d = 2) => (x == null || !Number.isFinite(x) ? null : Math.round(x * 10 ** d) / 10 ** d);
function quantile(xs, q) {
  if (!xs.length) return null;
  const s = xs.slice().sort((a, b) => a - b), i = (s.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i);
  return s[lo] + (s[hi] - s[lo]) * (i - lo);
}
const median = (xs) => quantile(xs, 0.5);
function counts(xs) { const c = {}; for (const x of xs) c[x] = (c[x] || 0) + 1; return c; }
// Shannon entropy in bits of a count table; effective number 2^H; evenness
// H / log2(k) over the k categories seen (1 = every category equally often).
function entropy(c) {
  const n = sum(Object.values(c));
  if (!n) return { n: 0, k: 0, bits: null, effective: null, evenness: null, top: null, topShare: null };
  let h = 0;
  for (const v of Object.values(c)) if (v > 0) { const p = v / n; h -= p * Math.log2(p); }
  const k = Object.values(c).filter(v => v > 0).length;
  const [top, tn] = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
  return { n, k, bits: round(h, 3), effective: round(2 ** h, 2), evenness: k > 1 ? round(h / Math.log2(k), 3) : 0, top, topShare: round(tn / n, 3) };
}
function jaccardDistance(a, b) {
  const A = new Set(a), B = new Set(b);
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  const uni = A.size + B.size - inter;
  return uni ? 1 - inter / uni : 0;
}
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// Paired bootstrap 90% interval of the mean difference.
function bootMean(ds, seed = 17, n = 1000) {
  if (ds.length < 2) return [null, null];
  const r = rng(seed), ms = [];
  for (let i = 0; i < n; i++) { let t = 0; for (let j = 0; j < ds.length; j++) t += ds[Math.floor(r() * ds.length)]; ms.push(t / ds.length); }
  return [round(quantile(ms, 0.05), 2), round(quantile(ms, 0.95), 2)];
}

// ---------- the run ----------
const endDay = (r) => (r.arm && r.arm.stopped) || (r.outcome && r.outcome.days) || 0;
const censored = (r) => !!(r.arm && r.arm.stopped) && !(r.outcome || {}).won && (r.outcome || {}).havenKept !== false;
// Days survived: a win counts the whole length (a win ends the run early).
const survived = (r) => ((r.outcome || {}).won ? (r.days || endDay(r)) : endDay(r));
const success = (r) => !!(r.outcome || {}).won || censored(r);
function endKey(r) {
  const o = r.outcome || {};
  if (o.won) return 'won';
  if (censored(r)) return 'alive at the cap';
  if (o.havenKept === false) return 'Haven lost: ' + (o.lostWhy || '?');
  if (o.tableResult) return 'table: ' + o.tableResult;
  return 'ended: ' + (o.runEnd || o.endReason || '?');
}
const firstBuild = (r) => { const b = Object.entries(((r.gained || {}).build) || {}).sort((x, y) => x[1] - y[1])[0]; return b ? b[0].split('/')[0] : 'no named build'; };
const phaseOf = (day) => (day <= 30 ? 'early' : day <= 90 ? 'mid' : 'late');
const PHASES = ['early', 'mid', 'late'];
const byPolicy = (rows) => { const o = {}; for (const r of rows) (o[r.policy] = o[r.policy] || []).push(r); return o; };
const span = (t) => t.span || 1;

// A day is in danger when the bearer or the Haven is visibly under threat.
const PANTRY_DAY = 2000;
const pantryDays = (t) => (t.roster > 0 ? t.pantry / (t.roster * PANTRY_DAY) : 0);
const SIGNS = { hurt: (t) => t.hp < 40, hungry: (t) => t.food < 0.25, thirsty: (t) => t.water < 25, famine: (t) => t.hungry > 0, pantryLow: (t) => pantryDays(t) < 1, fight: (t) => t.fights > 0, death: (t) => t.deaths > 0 };
const danger = (t) => Object.values(SIGNS).some(f => f(t));
// Crisis: the run is going under (hunger nights, deaths, the bearer near
// death, the Haven scattered).
const crisis = (t) => t.hungry > 0 || t.deaths > 0 || t.hp < 30 || !!t.scattered;

// ---------- the bands (all proposed) ----------
// lo/hi: the healthy band; scale: one unit of distance outside it.
const BANDS = {
  choiceMatters: { lo: 0.5, hi: 1, scale: 0.5, what: 'share of decision states where the options differ by more than the noise floor' },
  dominantShare: { lo: 0, hi: 0.8, scale: 0.2, what: 'the most often best option is best in at most this share of the states it was offered in' },
  dominatedShare: { lo: 0, hi: 0.8, scale: 0.2, what: 'no option is worst in more than this share of the states it was offered in' },
  pickEvenness: { lo: 0.5, hi: 1, scale: 0.5, what: 'evenness of the bot\'s picks at a decision type' },
  playShare: { lo: 0.3, hi: 1, scale: 0.3, what: 'share of days-survived variance the policy (play) explains' },
  skillWins: { lo: 0.8, hi: 1, scale: 0.3, what: 'share of matched seeds where the capable play outlives the first-run play' },
  diceShare: { lo: 0, hi: 0.25, scale: 0.25, what: 'share of outcome variance the dice alone decide (same world, same player)' },
  ladderStep: { lo: 10, hi: Infinity, scale: 10, what: 'median days survived gained per competence step' },
  naiveFloor: { lo: 30, hi: Infinity, scale: 20, what: 'median days a first-run player survives' },
  topCeiling: { lo: 0, hi: 0.8, scale: 0.2, what: 'share of runs the best policy wins or keeps to the cap (a ceiling left)' },
  dangerShare: { lo: 0.2, hi: 0.6, scale: 0.2, what: 'share of days with a visible threat' },
  longCalm: { lo: 0, hi: 0.25, scale: 0.25, what: 'share of runs with 14+ days in a row of no threat' },
  doomTail: { lo: 0, hi: 7, scale: 7, what: 'median days a lost run spends going under before the end' },
  fightLoss: { lo: 0.05, hi: 0.25, scale: 0.1, what: 'share of the bearer\'s fights lost (flow channel), per phase' },
  closeCalls: { lo: 1, hi: Infinity, scale: 1, what: 'close calls (bearer under 20 HP, or half their HP lost in a fight, and lived) per bearer death' },
  deadDays: { lo: 0, hi: 0.25, scale: 0.25, what: 'share of days with no event decision, no fight and no death' },
  choreShare: { lo: 0, hi: 0.5, scale: 0.25, what: 'share of deliberate actions that are not a choice among two or more options' },
  readableDeaths: { lo: 0.8, hi: 1, scale: 0.2, what: 'share of bearer deaths with a visible warning in the 3 days before' },
  readableLosses: { lo: 0.9, hi: 1, scale: 0.2, what: 'share of lost Havens with a warning showing 3+ days before' },
  endEvenness: { lo: 0.6, hi: 1, scale: 0.3, what: 'evenness of how runs end' },
  contentDistance: { lo: 0.4, hi: 1, scale: 0.2, what: 'mean pairwise Jaccard distance of the content two runs see' },
  contentShare: { lo: 0.3, hi: 1, scale: 0.2, what: 'median share of the catalogue a run sees' },
  winnerContent: { lo: 0.5, hi: 1, scale: 0.2, what: 'median share of the catalogue a successful run sees ("a majority of game content")' },
  buildTop: { lo: 0, hi: 0.4, scale: 0.2, what: 'share of successful runs on the most common build' },
  buildEffective: { lo: 3, hi: Infinity, scale: 2, what: 'effective number of builds among successful runs' },
  recovery: { lo: 0.3, hi: 0.7, scale: 0.2, what: 'share of bad turns the run comes back from' },
  lengthIn: { lo: 0.5, hi: 1, scale: 0.25, what: 'share of runs ending between day 80 and 120 ("80-120 days on average")' },
  lengthMedian: { lo: 80, hi: 120, scale: 20, what: 'median days survived' },
  lateNovelty: { lo: 0.5, hi: Infinity, scale: 0.5, what: 'new content per day in days 61-90 (median over runs alive)' },
};
function gap(id, x) {
  const b = BANDS[id];
  if (!b || x == null || !Number.isFinite(x)) return null;
  if (x < b.lo) return round((b.lo - x) / b.scale, 2);
  if (x > b.hi) return round((x - b.hi) / b.scale, 2);
  return 0;
}
const metric = (id, policy, value, extra) => Object.assign({ id, policy, value: round(value, 3), band: BANDS[id] ? [BANDS[id].lo, BANDS[id].hi] : null, gap: gap(id, value) }, extra || {});

// ---------- 1. meaningful choice ----------
// The value of a state at the horizon, in plain units: one living person 1,
// a week of food for one 0.5, the bearer's full health 1, each bearer death
// -1, the Haven scattered -10. Proposed weights, the same for every option.
function valueAt(rows, day) {
  if (!rows || !rows.length) return null;
  let t = rows.find(x => x.d >= day);
  const ended = !t;
  if (!t) t = rows[rows.length - 1];
  const bearerDeaths = sum(rows.filter(x => x.d <= t.d).map(x => x.bearerDeaths || 0));
  return { day: t.d, ended, v: round(t.roster + 0.5 * (t.pantry + t.pack) / (PANTRY_DAY * 7) + t.hp / 100 - bearerDeaths - (t.scattered ? 10 : 0), 3) };
}
// The first decision of a type on or after day D in a run: [day, pick].
function decisionDay(row, type, D) {
  const f = ((row.firsts || {})[type] || []).find(x => x[0] >= D);
  return f ? { day: f[0], pick: f[1] } : null;
}
// Branch runs are named <policy>-<seed>-D<day>-<what>. A state is (policy,
// seed, D, type); its options are the forced runs where the forced choice
// was actually taken; own is the panel run's choice; noise is the run that
// keeps the policy's own choices with fresh dice from D.
function branchName(name) {
  const m = /^(.+)-(\d+)-D(\d+)-(noise|offer-rank(\d)|day-(\w+)|standoff-(\w+))$/.exec(name || '');
  if (!m) return null;
  const out = { policy: m[1], seed: Number(m[2]), D: Number(m[3]) };
  if (m[4] === 'noise') return Object.assign(out, { type: 'noise' });
  return Object.assign(out, { type: m[5] != null ? 'offer' : m[6] ? 'day' : 'standoff', want: m[5] != null ? 'rank' + m[5] : (m[6] || m[7]) });
}
function branchStates(branch, panel, horizon) {
  // The panel run of the same policy, seed and landing is the own choice.
  const fixed = {};
  for (const r of panel) fixed[r.policy + ':' + r.seed + ':' + (r.landingMode || 'fixed')] = r;
  const S = {}, noise = {};
  for (const b of branch) {
    const n = branchName(b._name);
    if (!n) continue;
    const { policy, seed, D, type, want } = n;
    const key = policy + ':' + seed + ':' + D;
    if (type === 'noise') { noise[key] = b; continue; }
    const dd = decisionDay(b, type, Number(D));
    // a forced walk-away that the screen turns into a step back is still leaving
    const took = dd && (dd.pick === want || (type === 'standoff' && want === 'leave' && dd.pick === 'move'));
    const lm = b.landingMode || 'fixed';
    const st = S[key + ':' + type + ':' + lm] || (S[key + ':' + type + ':' + lm] = { policy, seed: Number(seed), D: Number(D), type, landingMode: lm, options: {}, invalid: {} });
    if (!dd || !took) { st.invalid[want] = dd ? 'took ' + dd.pick : 'no decision'; continue; }
    const v = valueAt(b.trace, dd.day + horizon);
    // a run that stopped short of the horizon without an ending has no value there
    if (!v || (v.ended && v.day < dd.day + horizon && (b.outcome || {}).havenKept !== false && !(b.outcome || {}).over)) { st.invalid[want] = 'short'; continue; }
    st.options[want] = { v: v.v, day: dd.day };
  }
  const out = [];
  for (const st of Object.values(S)) {
    const own = fixed[st.policy + ':' + st.seed + ':' + (st.landingMode || 'fixed')];
    const dd = own && decisionDay(own, st.type, st.D);
    if (dd) {
      st.own = dd.pick === 'move' ? 'leave' : dd.pick;
      const v = valueAt(own.trace, dd.day + horizon);
      st.ownValue = v ? v.v : null;
      // the forced run of the policy's own choice must reproduce the panel run
      if (st.options[st.own] && st.ownValue != null) st.reproduced = Math.abs(st.options[st.own].v - st.ownValue) < 1e-6;
    }
    const nz = noise[st.policy + ':' + st.seed + ':' + st.D];
    const nd = nz && decisionDay(nz, st.type, st.D);
    if (nd && st.ownValue != null) { const v = valueAt(nz.trace, nd.day + horizon); if (v) st.noise = round(Math.abs(v.v - st.ownValue), 3); }
    out.push(st);
  }
  return out;
}
// Per decision type: does the choice matter beyond the noise, is any option
// (nearly) always best or always worst, and the policy's regret.
function meaningfulChoice(states, opts = {}) {
  const noises = states.map(s => s.noise).filter(x => x != null);
  const tol = opts.tol != null ? opts.tol : (noises.length ? Math.max(0.05, median(noises)) : 0.25);
  const out = { tol: round(tol, 3), noiseStates: noises.length, noiseMedian: round(median(noises), 3), noiseMean: round(mean(noises), 3), types: {} };
  const byType = {};
  for (const s of states) (byType[s.policy + ' ' + s.type] = byType[s.policy + ' ' + s.type] || []).push(s);
  for (const [k, list] of Object.entries(byType)) {
    const usable = list.filter(s => Object.keys(s.options).length >= 2);
    const best = {}, worst = {}, offered = {};
    let matters = 0;
    const regrets = [];
    for (const s of usable) {
      const vs = Object.entries(s.options).map(([o, x]) => [o, x.v]);
      const hi = Math.max(...vs.map(x => x[1])), lo = Math.min(...vs.map(x => x[1]));
      for (const [o] of vs) offered[o] = (offered[o] || 0) + 1;
      if (hi - lo > tol) {
        matters++;
        for (const [o, v] of vs) { if (v >= hi - tol / 2) best[o] = (best[o] || 0) + 1; if (v <= lo + tol / 2) worst[o] = (worst[o] || 0) + 1; }
      }
      if (s.own && s.options[s.own]) regrets.push(hi - s.options[s.own].v);
    }
    const share = (c, o) => (offered[o] ? round((c[o] || 0) / offered[o], 3) : null);
    const dom = Object.keys(offered).map(o => ({ o, best: share(best, o), worst: share(worst, o), offered: offered[o] }));
    // only options offered in 3+ usable states can be called always best or worst
    const eligible = dom.filter(d => d.offered >= 3);
    const topBest = eligible.slice().sort((a, b) => b.best - a.best)[0] || null;
    const topWorst = eligible.slice().sort((a, b) => b.worst - a.worst)[0] || null;
    const reproducible = list.filter(s => s.reproduced != null);
    out.types[k] = {
      states: list.length, usable: usable.length, options: round(mean(usable.map(s => Object.keys(s.options).length)), 2),
      matters: usable.length ? round(matters / usable.length, 3) : null,
      bestOption: topBest && { option: topBest.o, share: topBest.best }, worstOption: topWorst && { option: topWorst.o, share: topWorst.worst },
      byOption: Object.fromEntries(dom.map(d => [d.o, { offered: d.offered, best: d.best, worst: d.worst }])),
      regretMean: round(mean(regrets), 3), regretInNoise: tol ? round(mean(regrets) / tol, 2) : null,
      reproduced: reproducible.length ? reproducible.filter(s => s.reproduced).length + '/' + reproducible.length : null,
      invalid: list.reduce((n, s) => n + Object.keys(s.invalid).length, 0),
    };
  }
  return out;
}
// The bot's own spread of picks at each decision type (it describes the bot
// as much as the game): evenness, options always or never taken when offered.
function choiceSpread(rows) {
  const out = {};
  for (const [p, rs] of Object.entries(byPolicy(rows))) {
    const T = {};
    for (const r of rs) for (const [t, d] of Object.entries(r.decisions || {})) {
      const x = T[t] || (T[t] = { n: 0, two: 0, options: 0, picks: {}, avail: {} });
      x.n += d.n; x.two += d.two; x.options += d.options;
      for (const [o, n] of Object.entries(d.picks || {})) x.picks[o] = (x.picks[o] || 0) + n;
      for (const [o, n] of Object.entries(d.avail || {})) x.avail[o] = (x.avail[o] || 0) + n;
    }
    out[p] = {};
    for (const [t, x] of Object.entries(T)) {
      if (!x.two) { out[p][t] = { presses: x.n, decisions: 0 }; continue; }
      const e = entropy(x.picks);
      const always = Object.entries(x.avail).filter(([o, n]) => n >= 10 && (x.picks[o] || 0) / n >= 0.95).map(([o]) => o);
      const never = Object.entries(x.avail).filter(([o, n]) => n >= 10 && !(x.picks[o] || 0)).map(([o]) => o);
      out[p][t] = { presses: x.n, decisions: x.two, optionsMean: round(x.options / x.two, 2), evenness: e.evenness, top: e.top, topShare: e.topShare, alwaysTaken: always, neverTaken: never };
    }
  }
  return out;
}

// ---------- 2. agency and 3. dice ----------
const OUTS = {
  days: (r) => survived(r),
  havenKept: (r) => ((r.outcome || {}).havenKept === false ? 0 : 1),
  day30People: (r) => { const t = (r.trace || []).find(x => x.d >= 30); return t ? t.roster : 0; },
  day30Food: (r) => { const t = (r.trace || []).find(x => x.d >= 30); return t ? round((t.pantry + t.pack) / PANTRY_DAY, 1) : 0; },
  bearerDeaths: (r) => (r.deaths || []).filter(d => d.bearer).length,
};
// Nested sums of squares over (policy > seed > dice stream): the play
// (policy means), the world (seed means inside a policy) and the dice
// (streams inside a seed). The three add up to the total.
function nested(rows, f) {
  const cells = {};
  for (const r of rows) { const P = cells[r.policy] || (cells[r.policy] = {}); (P[r.seed] = P[r.seed] || []).push(f(r)); }
  const all = rows.map(f), gm = mean(all);
  let ssPlay = 0, ssWorld = 0, ssDice = 0;
  for (const seeds of Object.values(cells)) {
    const pv = [].concat(...Object.values(seeds)), pm = mean(pv);
    ssPlay += pv.length * (pm - gm) ** 2;
    for (const ys of Object.values(seeds)) { const sm = mean(ys); ssWorld += ys.length * (sm - pm) ** 2; for (const y of ys) ssDice += (y - sm) ** 2; }
  }
  const ss = ssPlay + ssWorld + ssDice;
  return { runs: all.length, play: ss ? round(ssPlay / ss, 3) : null, world: ss ? round(ssWorld / ss, 3) : null, dice: ss ? round(ssDice / ss, 3) : null, mean: round(gm, 2) };
}
// The dice arm: the panel's run of the same seed and landing is stream 0.
function diceShare(panel, dice) {
  const lk = r => r.policy + ':' + r.seed + ':' + (r.landingMode || 'fixed');
  const seeds = new Set(dice.map(lk));
  const rows = panel.filter(r => seeds.has(lk(r))).concat(dice);
  const out = { runs: rows.length, all: {}, perPolicy: {}, divergeDay: {} };
  for (const [k, f] of Object.entries(OUTS)) out.all[k] = nested(rows, f);
  for (const [p, rs] of Object.entries(byPolicy(rows))) {
    out.perPolicy[p] = {};
    for (const [k, f] of Object.entries(OUTS)) { const n = nested(rs, f); out.perPolicy[p][k] = { world: n.world, dice: n.dice }; }
    // how soon the dice take over: the first day the people or the pantry
    // differ from stream 0
    const days = [];
    for (const r of rs.filter(x => x.arm && x.arm.diceBurn)) {
      const base = rs.find(x => x.seed === r.seed && !(x.arm && x.arm.diceBurn));
      if (!base) continue;
      const bt = {};
      for (const t of base.trace || []) bt[t.d] = t;
      const t = (r.trace || []).find(x => bt[x.d] && (bt[x.d].roster !== x.roster || Math.abs(bt[x.d].pantry - x.pantry) > 1));
      days.push(t ? t.d : survived(r));
    }
    out.divergeDay[p] = round(median(days), 1);
  }
  return out;
}
function agency(panel, opts = {}) {
  const out = { landings: {}, skill: {} };
  for (const lm of ['fixed', 'varied']) {
    const rows = panel.filter(r => (r.landingMode || 'fixed') === lm);
    if (!rows.length) continue;
    out.landings[lm] = {};
    for (const k of ['days', 'havenKept']) {
      // one run per cell: the seed's share holds its dice too
      const n = nested(rows, OUTS[k]);
      const seedShare = n.play == null ? null : round(1 - n.play - nestedResidual(rows, OUTS[k]), 3);
      out.landings[lm][k] = { play: n.play, seed: seedShare, rest: round(nestedResidual(rows, OUTS[k]), 3), runs: n.runs };
    }
    // capable (or the given top) against the first-run player, seed by seed
    const hi = opts.top || 'capable', lo = opts.floor || 'naive';
    const A = {}, B = {};
    for (const r of rows) { if (r.policy === hi) A[r.seed] = r; if (r.policy === lo) B[r.seed] = r; }
    const ds = Object.keys(A).filter(s => B[s]).map(s => survived(A[s]) - survived(B[s]));
    out.skill[lm] = { top: hi, floor: lo, seeds: ds.length, wins: ds.length ? round(ds.filter(d => d > 0).length / ds.length, 3) : null, daysGap: round(mean(ds), 1), ci90: bootMean(ds) };
  }
  return out;
}
// Two-way (seed x policy, one run each): the seed main effect and the rest
// (seed-by-policy and noise). Returns the rest's share of the total.
function nestedResidual(rows, f) {
  const seeds = [...new Set(rows.map(r => r.seed))], pols = [...new Set(rows.map(r => r.policy))];
  const y = {};
  for (const r of rows) y[r.seed + '|' + r.policy] = f(r);
  const all = Object.values(y), gm = mean(all);
  const sm = {}, pm = {};
  for (const s of seeds) sm[s] = mean(pols.map(p => y[s + '|' + p]).filter(v => v != null));
  for (const p of pols) pm[p] = mean(seeds.map(s => y[s + '|' + p]).filter(v => v != null));
  let ssT = 0, ssR = 0;
  for (const [k, v] of Object.entries(y)) { const [s, p] = k.split('|'); ssT += (v - gm) ** 2; ssR += (v - sm[s] - pm[p] + gm) ** 2; }
  return ssT ? ssR / ssT : 0;
}

// ---------- 4. learnability and mastery ----------
// The play loop's bots (naive, playloop) and the classic bot (capable) play
// different surfaces: a step between surfaces is reported, never read as a
// competence step.
const SURFACE = { naive: 'playloop', playloop: 'playloop', capable: 'classic' };
function ladder(panel, order = ['naive', 'playloop', 'capable'], surfaces = SURFACE) {
  const out = { order, rungs: {}, steps: [] };
  const P = byPolicy(panel);
  for (const p of order) {
    const rs = P[p] || [];
    if (!rs.length) continue;
    const d = rs.map(survived);
    // learning inside the run: new knowledge per day by phase
    const kn = {};
    for (const ph of PHASES) {
      const per = rs.map(r => { const ts = (r.trace || []).filter(t => phaseOf(t.d) === ph); const days = sum(ts.map(span)); return days ? sum(ts.map(t => (t.nov || {}).knowledge || 0)) / days : null; }).filter(x => x != null);
      kn[ph] = round(median(per), 2);
    }
    out.rungs[p] = { runs: rs.length, daysMedian: round(median(d), 1), havenKept: round(rs.filter(r => (r.outcome || {}).havenKept !== false).length / rs.length, 3), won: rs.filter(r => (r.outcome || {}).won).length, success: round(rs.filter(success).length / rs.length, 3), knowledgePerDay: kn };
  }
  const present = order.filter(p => out.rungs[p]);
  for (let i = 1; i < present.length; i++) {
    const a = P[present[i - 1]], b = P[present[i]];
    const key = (r) => r.seed + ':' + (r.landingMode || 'fixed');
    const A = {};
    for (const r of a) A[key(r)] = r;
    const ds = b.filter(r => A[key(r)]).map(r => survived(r) - survived(A[key(r)]));
    out.steps.push({ from: present[i - 1], to: present[i], crossSurface: (surfaces[present[i - 1]] || '?') !== (surfaces[present[i]] || '?'), pairs: ds.length, medianDays: round(out.rungs[present[i]].daysMedian - out.rungs[present[i - 1]].daysMedian, 1), meanPaired: round(mean(ds), 1), ci90: bootMean(ds) });
  }
  return out;
}

// ---------- 5. tension and flow ----------
function longestRun(ts, pred) {
  let best = 0, cur = 0;
  for (const t of ts) { if (pred(t)) { cur += span(t); best = Math.max(best, cur); } else cur = 0; }
  return best;
}
function trailing(ts, pred) { let n = 0; for (let i = ts.length - 1; i >= 0 && pred(ts[i]); i--) n += span(ts[i]); return n; }
// A close call: the bearer under 20 HP, and the same bearer still standing
// three days on with no bearer death between.
// Daily samples miss a bad hour inside a day, so a fight the bearer lived
// through after losing half their HP or more also counts.
function closeCalls(r) {
  const ts = r.trace || [];
  let calls = (r.fights || []).filter(f => (f.hpLost || 0) >= 50 && !f.bearerDied && f.result !== 'lost').length;
  for (let i = 0; i < ts.length; i++) {
    const t = ts[i];
    if (!(t.hp < 20)) continue;
    const later = ts.filter(x => x.d > t.d && x.d <= t.d + 3);
    if (later.length && later.every(x => x.bearer === t.bearer && !x.bearerDeaths)) { calls++; i += later.length; }
  }
  return calls;
}
function tension(panel) {
  const out = {};
  for (const [p, rs] of Object.entries(byPolicy(panel))) {
    const dshare = {}, fights = {};
    for (const ph of PHASES) {
      const ts = [].concat(...rs.map(r => (r.trace || []).filter(t => phaseOf(t.d) === ph)));
      const days = sum(ts.map(span));
      dshare[ph] = days ? round(sum(ts.filter(danger).map(span)) / days, 3) : null;
      const fs = [].concat(...rs.map(r => (r.fights || []).filter(f => phaseOf(f.day) === ph && f.result !== 'unfinished')));
      fights[ph] = { fights: fs.length, lost: fs.length ? round(fs.filter(f => f.result === 'lost' || f.bearerDied).length / fs.length, 3) : null, hpLost: round(mean(fs.map(f => f.hpLost || 0)), 1) };
    }
    const allT = [].concat(...rs.map(r => r.trace || []));
    const calm = rs.map(r => longestRun(r.trace || [], t => !danger(t)));
    const lost = rs.filter(r => (r.outcome || {}).havenKept === false);
    const tails = lost.map(r => trailing(r.trace || [], crisis));
    const bearerDeaths = sum(rs.map(r => (r.deaths || []).filter(d => d.bearer).length));
    const calls = sum(rs.map(closeCalls));
    const days = sum(allT.map(span));
    out[p] = {
      runs: rs.length, dangerShare: days ? round(sum(allT.filter(danger).map(span)) / days, 3) : null, dangerByPhase: dshare,
      dangerSigns: Object.fromEntries(Object.entries(SIGNS).map(([k, f]) => [k, days ? round(sum(allT.filter(f).map(span)) / days, 3) : null])),
      longestCalmMedian: round(median(calm), 1), longCalmShare: rs.length ? round(calm.filter(c => c >= 14).length / rs.length, 3) : null,
      doomTailMedian: round(median(tails), 1), doomTailLong: tails.length ? round(tails.filter(x => x > 14).length / tails.length, 3) : null, lostRuns: lost.length,
      starvingShare: days ? round(sum(allT.filter(t => t.hungry > 0 || t.food < 0.2).map(span)) / days, 3) : null,
      closeCalls: calls, bearerDeaths, closeCallsPerDeath: bearerDeaths ? round(calls / bearerDeaths, 2) : null,
      fightsByPhase: fights,
      abilitiesByPhase: Object.fromEntries(PHASES.map(ph => [ph, round(mean([].concat(...rs.map(r => (r.trace || []).filter(t => phaseOf(t.d) === ph).map(t => t.abil || 0)))), 1)])),
      waveByPhase: Object.fromEntries(PHASES.map(ph => [ph, round(mean([].concat(...rs.map(r => (r.trace || []).filter(t => phaseOf(t.d) === ph).map(t => t.wave || 1)))), 2)])),
    };
  }
  return out;
}

// ---------- 6. dead time ----------
const EVENT = ['standoff', 'offer', 'contest', 'haven', 'held', 'landmark', 'fight', 'talk', 'table', 'feed'];
const ROUTINE = ['day', 'place', 'home'];
// A day with a decision a routine does not make: an event decision, a
// fight, a death. The lenient reading also counts anything new that day
// (a new item in the pack counts, so it is generous).
const eventDecision = (t) => EVENT.some(k => (t.dec || {})[k] || (t.open || {})[k]) || t.fights > 0 || t.deaths > 0;
const eventful = (t) => eventDecision(t) || ((t.nov || {}).content || 0) > 0;
function deadTime(panel) {
  const out = {};
  for (const [p, rs] of Object.entries(byPolicy(panel))) {
    const ts = [].concat(...rs.map(r => r.trace || []));
    const days = sum(ts.map(span));
    const acts = sum(ts.map(t => t.acts || 0));
    const dec = sum(ts.map(t => sum(Object.values(t.dec || {}))));
    const open = sum(ts.map(t => sum(Object.values(t.open || {}))));
    const routine = sum(ts.map(t => sum(ROUTINE.map(k => (t.dec || {})[k] || 0))));
    // the same routine pick as the time before (the bot's repeat rate)
    let rep = 0, seq = 0;
    for (const r of rs) for (const k of ROUTINE) { const f = (r.firsts || {})[k] || []; for (let i = 1; i < f.length; i++) { seq++; if (f[i][1] === f[i - 1][1]) rep++; } }
    out[p] = {
      days, deadShare: days ? round(sum(ts.filter(t => !eventDecision(t)).map(span)) / days, 3) : null,
      deadShareWithNovelty: days ? round(sum(ts.filter(t => !eventful(t)).map(span)) / days, 3) : null,
      actsPerDay: days ? round(acts / days, 1) : null, decisionsPerDay: days ? round(dec / days, 2) : null, openPerDay: days ? round(open / days, 2) : null,
      choreShare: acts ? round(1 - Math.min(1, (dec + open) / acts), 3) : null, choreShareMenusOnly: acts ? round(1 - Math.min(1, dec / acts), 3) : null,
      routineShare: dec ? round(routine / dec, 3) : null, routineRepeat: seq ? round(rep / seq, 3) : null,
    };
  }
  return out;
}

// ---------- the day budget (decisions, not chores) ----------
// Every press the policy made, from fun-probe's ledger (place|function|verb|
// class), per game day survived. A press is a decision when it answered a
// fresh menu of two or more options with a pick that is not near-certain
// (taken under 90% of the times it was offered, or offered under 20 times),
// or an open event (a fight turn, a talk, the Table). Everything else is a
// chore: a plain action, a one-option menu, a menu already answered, or the
// obvious pick. Food work is named by its verb.
const FOOD_VERB = /eat|drink|water|cook|clean|smoke|putaway|pantry|forage|gather|pick|dig|fish|hunt|harvest|sow|tend|render|shell|sort|test|nibble|packfood|stage|feed|meal|snare|trap|berr|root|nut|seed|garden|plant|butcher|carcass|skin/i;
const PRESS_TYPE = { journeyStart: 'day', journeyStay: 'day', standoffStrike: 'standoff', standoffWalkOut: 'standoff', standoffMove: 'standoff', fightChoose: 'fight', areaDo: 'place', fieldDo: 'place', counterDo: 'home', gardenDo: 'home', havenGatherDo: 'haven', landmarkAct: 'landmark', heldAct: 'held', feedIt: 'feed', havenAnswer: 'haven', chooseAbility: 'offer', keepAbilities: 'offer', contestChoose: 'contest' };
function obviousPick(r, fn, verb) {
  const T = (r.decisions || {})[PRESS_TYPE[fn]];
  if (!T || !verb) return null;
  const avail = (T.avail || {})[verb] || 0, picks = (T.picks || {})[verb] || 0;
  return avail >= 20 ? picks / avail : null;
}
function dayBudget(panel, opts = {}) {
  const sure = opts.sure || 0.9;
  const out = {};
  for (const [p, rs] of Object.entries(byPolicy(panel))) {
    const rows = {}; let days = 0, liveDays = 0;
    for (const r of rs.filter(x => x.ledger)) {
      const d = sum((r.trace || []).map(span)); days += d;
      const obvious = {};
      for (const [k, n] of Object.entries(r.ledger)) {
        const [where, fn, verb, cls0] = k.split('|');
        let cls = cls0;
        if (cls0 === 'decision') { const o = obviousPick(r, fn, verb); if (o != null && o >= sure) { cls = 'obvious'; obvious[k] = 1; } }
        const key = [where, fn, verb, cls].join('|');
        const x = rows[key] || (rows[key] = { where, fn, verb, cls, presses: 0, runs: 0 });
        x.presses += n; x.runs++;
      }
      // a live day holds at least one real decision (not obvious, not a chore)
      for (const [dd, L] of Object.entries(r.ledgerDays || {})) if (Object.keys(L).some(k => { const c = k.split('|')[3]; return (c === 'decision' && !obvious[k]) || c === 'open'; })) liveDays++;
    }
    if (!days) continue;
    const isDecision = (x) => x.cls === 'decision' || x.cls === 'open';
    const list = Object.values(rows).map(x => Object.assign(x, { perDay: round(x.presses / days, 2), decision: isDecision(x), food: FOOD_VERB.test(x.fn + ' ' + x.verb) }));
    list.sort((a, b) => b.presses - a.presses);
    const tot = (f) => round(sum(list.filter(f).map(x => x.presses)) / days, 2);
    const all = tot(() => true);
    out[p] = {
      runs: rs.filter(x => x.ledger).length, days,
      pressesPerDay: all, decisionsPerDay: tot(isDecision), choresPerDay: tot(x => !isDecision(x)),
      choreShare: all ? round(tot(x => !isDecision(x)) / all, 3) : null,
      foodChoresPerDay: tot(x => !isDecision(x) && x.food), foodChoreShare: tot(x => !isDecision(x)) ? round(tot(x => !isDecision(x) && x.food) / tot(x => !isDecision(x)), 3) : null,
      byWhere: Object.fromEntries(['haven', 'away', 'fight'].map(w => [w, { presses: tot(x => x.where === w), decisions: tot(x => x.where === w && isDecision(x)), chores: tot(x => x.where === w && !isDecision(x)) }])),
      byClass: Object.fromEntries(['decision', 'open', 'obvious', 'single', 'repeat', 'action', 'nomenu'].map(c => [c, tot(x => x.cls === c)])),
      liveDayShare: round(liveDays / days, 3),
      top: list.slice(0, opts.top || 25).map(x => ({ where: x.where, fn: x.fn, verb: x.verb, cls: x.cls, perDay: x.perDay, food: x.food })),
      topChores: list.filter(x => !isDecision(x)).slice(0, opts.top || 25).map(x => ({ where: x.where, fn: x.fn, verb: x.verb, cls: x.cls, perDay: x.perDay, food: x.food })),
    };
  }
  return out;
}

// ---------- 7. readable failure ----------
function havenWarning(r, t) {
  if (t.hungry > 0 || t.scattered) return true;
  const week = (r.trace || []).filter(x => x.d < t.d && x.d >= t.d - 7);
  const peak = Math.max(t.roster, ...week.map(x => x.roster));
  return peak - t.roster >= Math.max(2, 0.2 * peak);
}
const KNOWN = (c) => !!c && !/^(\?|unknown|undefined|null|)$/i.test(String(c).trim());
// What the bearer's own bars showed in the 3 days before their death (hurt,
// hungry, thirsty), or a fight they stood in that day or the day before.
function warned(r, day, bearer) {
  const ts = (r.trace || []).filter(t => t.d >= day - 3 && t.d < day && (bearer == null || t.bearer === bearer));
  const signs = [];
  for (const t of ts) {
    if (t.hp < 50) signs.push('hurt');
    if (t.food < 0.25) signs.push('hungry');
    if (t.water < 30) signs.push('thirsty');
  }
  if ((r.fights || []).some(f => f.day >= day - 1 && f.day <= day)) signs.push('fight');
  return { seen: ts.length, signs: [...new Set(signs)] };
}
function readable(panel) {
  const out = {};
  for (const [p, rs] of Object.entries(byPolicy(panel))) {
    let deaths = 0, readableD = 0, causeKnown = 0, unseen = 0;
    const blue = {}, byCause = {};
    for (const r of rs) {
      for (const d of (r.deaths || []).filter(x => x.bearer)) {
        // the bearer who died is the trace's bearer the sample before
        const before = (r.trace || []).filter(t => t.d < d.day).slice(-1)[0];
        const w = warned(r, d.day, before ? before.bearer : null);
        if (!w.seen && !w.signs.length) { unseen++; continue; }
        deaths++;
        const c = String(d.cause || '?');
        const k = byCause[c] || (byCause[c] = { deaths: 0, warned: 0 });
        k.deaths++;
        if (KNOWN(d.cause)) causeKnown++;
        if (w.signs.length) { readableD++; k.warned++; } else blue[c] = (blue[c] || 0) + 1;
      }
    }
    // a lost Haven: how many days before the end its warning first showed
    // (within the last 30 days): hunger nights (the pantry warning the
    // screen shows), or a fifth of the people gone within a week
    const lost = rs.filter(r => (r.outcome || {}).havenKept === false);
    let lossesWarned = 0;
    const lossLead = [];
    for (const r of lost) {
      const end = endDay(r);
      const first = (r.trace || []).find(t => t.d >= end - 30 && havenWarning(r, t));
      const lead = first ? end - first.d : 0;
      lossLead.push(lead);
      if (lead >= 3) lossesWarned++;
    }
    out[p] = {
      bearerDeaths: deaths, readable: deaths ? round(readableD / deaths, 3) : null, causeNamed: deaths ? round(causeKnown / deaths, 3) : null, unseenDeaths: unseen,
      outOfTheBlue: Object.entries(blue).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([c, n]) => ({ cause: c, n })),
      byCause: Object.fromEntries(Object.entries(byCause).sort((a, b) => b[1].deaths - a[1].deaths).slice(0, 10).map(([c, x]) => [c, { deaths: x.deaths, warned: round(x.warned / x.deaths, 2) }])),
      lostHavens: lost.length, lossesWarned: lost.length ? round(lossesWarned / lost.length, 3) : null, lossLeadMedian: round(median(lossLead), 1),
    };
  }
  return out;
}

// ---------- 8. variety and replayability ----------
const CONTENT = { monsters: ['met'], events: ['fired'], contests: ['fired'], landmarks: ['known'], wayfarers: ['met'], abilities: ['offered', 'held'], stages: ['reached'], titans: ['omen'], crises: ['opened'], items: ['held'], synergies: ['active'] };
function contentSet(r) {
  const out = new Set();
  for (const [g, ms] of Object.entries(CONTENT)) for (const m of ms) for (const id of Object.keys((((r.reach || {})[g]) || {})[m] || {})) out.add(g + ':' + id);
  return out;
}
// The mean, over the content groups, of the share of the group's catalogue
// the run reached.
function contentShare(r, catalog) {
  if (!catalog) return null;
  const shares = [];
  for (const g of Object.keys(CONTENT)) {
    const cat = new Set((catalog.groups || {})[g] || []);
    if (!cat.size) continue;
    const seen = new Set();
    for (const m of CONTENT[g]) for (const id of Object.keys((((r.reach || {})[g]) || {})[m] || {})) if (cat.has(id)) seen.add(id);
    shares.push(seen.size / cat.size);
  }
  return shares.length ? mean(shares) : null;
}
function variety(panel, catalog) {
  const out = {};
  const groups = {};
  for (const r of panel) { const k = r.policy + ' ' + (r.landingMode || 'fixed'); (groups[k] = groups[k] || []).push(r); }
  for (const [k, rs] of Object.entries(groups)) {
    const sets = rs.map(contentSet);
    const ds = [];
    for (let i = 0; i < sets.length; i++) for (let j = i + 1; j < sets.length; j++) ds.push(jaccardDistance(sets[i], sets[j]));
    const shares = rs.map(r => contentShare(r, catalog)).filter(x => x != null);
    const winShares = rs.filter(success).map(r => contentShare(r, catalog)).filter(x => x != null);
    out[k] = {
      runs: rs.length, ends: entropy(counts(rs.map(endKey))), builds: entropy(counts(rs.map(firstBuild))), regions: entropy(counts(rs.map(r => r.region || '?'))),
      seasons: entropy(counts(rs.map(r => r.startSeason || '?'))),
      bearerKillers: entropy(counts([].concat(...rs.map(r => (r.deaths || []).filter(d => d.bearer).map(d => String(d.cause || '?')))))),
      contentDistance: round(mean(ds), 3), contentSeen: round(median(sets.map(s => s.size)), 1),
      contentShare: round(median(shares), 3), successContentShare: round(median(winShares), 3), successes: winShares.length,
    };
  }
  return out;
}

// ---------- 9. build diversity among the successful ----------
function buildDiversity(panel) {
  const out = { all: null, perPolicy: {} };
  const win = panel.filter(success);
  const read = (rs) => {
    const e = entropy(counts(rs.map(firstBuild)));
    const sets = rs.map(r => Object.keys(((r.reach || {}).abilities || {}).playerHeld || {}));
    const ds = [];
    for (let i = 0; i < sets.length; i++) for (let j = i + 1; j < sets.length; j++) ds.push(jaccardDistance(sets[i], sets[j]));
    return Object.assign({ successes: rs.length, won: rs.filter(r => (r.outcome || {}).won).length, abilityDistance: round(mean(ds), 3) }, e);
  };
  out.all = read(win);
  for (const [p, rs] of Object.entries(byPolicy(win))) out.perPolicy[p] = read(rs);
  return out;
}

// ---------- 10. comeback and recovery ----------
// Bad turns: the bearer died, a famine began, a fifth of the people (at
// least 2) lost against the week's peak, the bearer fell under 20 HP. Turns
// within a week of each other are one episode.
function badTurns(r) {
  const ts = r.trace || [];
  const out = [];
  for (let i = 1; i < ts.length; i++) {
    const t = ts[i], prev = ts[i - 1];
    const recent = ts.filter(x => x.d < t.d && x.d >= t.d - 7);
    const peak = Math.max(prev.roster, ...recent.map(x => x.roster));
    const kinds = [];
    if (t.bearerDeaths > 0) kinds.push('bearer died');
    if (t.hungry > 0 && !(prev.hungry > 0)) kinds.push('famine');
    if (peak - t.roster >= Math.max(2, 0.2 * peak)) kinds.push('people lost');
    if (t.hp < 20 && !(prev.hp < 20)) kinds.push('near death');
    if (kinds.length) out.push({ d: t.d, kinds });
  }
  const ep = [];
  for (const b of out) {
    const last = ep[ep.length - 1];
    if (last && b.d - last.end <= 7) { last.kinds = [...new Set(last.kinds.concat(b.kinds))]; last.end = b.d; } else ep.push({ d: b.d, end: b.d, kinds: b.kinds.slice() });
  }
  return ep;
}
// Back: no famine, two days of food in the pantry, the bearer at half HP or
// better, the Haven standing.
const stable = (t) => !(t.hungry > 0) && pantryDays(t) >= 2 && t.hp >= 50 && !t.scattered;
function recovery(panel, window = 21) {
  const out = {};
  for (const [p, rs] of Object.entries(byPolicy(panel))) {
    let turns = 0, recovered = 0, fatal = 0, open = 0;
    const byKind = {};
    for (const r of rs) {
      const end = endDay(r), lostRun = (r.outcome || {}).havenKept === false;
      for (const e of badTurns(r)) {
        const after = (r.trace || []).filter(t => t.d > e.end && t.d <= e.end + window);
        const back = after.some(stable);
        const died = lostRun && end <= e.end + window;
        // undecided: the run stopped inside the window (the cap, the Table)
        // before it came back or went under
        if (!back && !died && end <= e.end + window && !(r.outcome || {}).won) { open++; continue; }
        turns++;
        const ok = back && !died;
        if (ok) recovered++;
        if (died) fatal++;
        for (const k of e.kinds) { const x = byKind[k] || (byKind[k] = { turns: 0, recovered: 0 }); x.turns++; if (ok) x.recovered++; }
      }
    }
    out[p] = { turns, recovered: turns ? round(recovered / turns, 3) : null, fatal: turns ? round(fatal / turns, 3) : null, undecided: open, byKind: Object.fromEntries(Object.entries(byKind).map(([k, x]) => [k, { turns: x.turns, recovered: round(x.recovered / x.turns, 3) }])) };
  }
  return out;
}

// ---------- 11. pacing ----------
function pacing(panel, cap = 150) {
  const out = {};
  for (const [p, rs] of Object.entries(byPolicy(panel))) {
    const d = rs.map(survived);
    const bins = {};
    for (let b = 0; b < cap; b += 10) {
      const per = [];
      for (const r of rs) {
        const ts = (r.trace || []).filter(t => t.d > b && t.d <= b + 10);
        const days = sum(ts.map(span));
        if (days >= 5) per.push(sum(ts.map(t => (t.nov || {}).content || 0)) / days);
      }
      if (per.length) bins[(b + 1) + '-' + (b + 10)] = { runs: per.length, content: round(median(per), 2) };
    }
    const late = [];
    for (const r of rs) { const ts = (r.trace || []).filter(t => t.d > 60 && t.d <= 90); const days = sum(ts.map(span)); if (days >= 10) late.push(sum(ts.map(t => (t.nov || {}).content || 0)) / days); }
    const half = rs.map(r => { const ts = r.trace || []; const tot = sum(ts.map(t => (t.nov || {}).content || 0)); let acc = 0; for (const t of ts) { acc += (t.nov || {}).content || 0; if (acc >= tot / 2) return t.d; } return null; }).filter(x => x != null);
    const waves = {};
    for (const w of [2, 3, 4, 5]) { const ds = rs.map(r => { const t = (r.trace || []).find(x => (x.wave || 1) >= w); return t ? t.d : null; }).filter(x => x != null); waves[w] = { runs: ds.length, day: round(median(ds), 1) }; }
    out[p] = {
      runs: rs.length, daysMedian: round(median(d), 1), daysP10: round(quantile(d, 0.1), 1), daysP90: round(quantile(d, 0.9), 1),
      in80to120: round(d.filter(x => x >= 80 && x <= 120).length / rs.length, 3), under40: round(d.filter(x => x < 40).length / rs.length, 3), atCap: round(rs.filter(censored).length / rs.length, 3),
      noveltyByTen: bins, lateNovelty: round(median(late), 2), lateRuns: late.length, noveltyHalfDay: round(median(half), 1), waveDay: waves,
    };
  }
  return out;
}

// ---------- the headline readings, against their bands ----------
function headline(S) {
  const L = {};
  const add = (law, m) => (L[law] = L[law] || []).push(m);
  for (const [k, t] of Object.entries((S.choice || {}).types || {})) {
    if (t.matters != null) add('meaningfulChoice', metric('choiceMatters', k, t.matters));
    if (t.bestOption) add('meaningfulChoice', metric('dominantShare', k, t.bestOption.share, { option: t.bestOption.option }));
    if (t.worstOption) add('meaningfulChoice', metric('dominatedShare', k, t.worstOption.share, { option: t.worstOption.option }));
  }
  for (const [p, T] of Object.entries(S.spread || {})) for (const t of ['day', 'standoff', 'offer']) if (T[t] && T[t].evenness != null) add('meaningfulChoice', metric('pickEvenness', p + ' ' + t, T[t].evenness, { kind: 'the bot' }));
  for (const [lm, x] of Object.entries((S.agency || {}).landings || {})) add('agency', metric('playShare', lm, x.days.play));
  for (const [lm, x] of Object.entries((S.agency || {}).skill || {})) if (x.wins != null) add('agency', metric('skillWins', lm, x.wins));
  for (const k of ['days', 'havenKept']) { const x = ((S.dice || {}).all || {})[k]; if (x && x.dice != null) add('dice', metric('diceShare', 'all ' + k, x.dice)); }
  for (const [p, x] of Object.entries((S.dice || {}).perPolicy || {})) if (x.days && x.days.dice != null) add('dice', metric('diceShare', p + ' days', x.days.dice));
  for (const st of ((S.ladder || {}).steps || [])) if (!st.crossSurface) add('learnability', metric('ladderStep', st.from + '>' + st.to, st.medianDays));
  const R = (S.ladder || {}).rungs || {};
  if (R.naive) add('learnability', metric('naiveFloor', 'naive', R.naive.daysMedian));
  const top = Object.entries(R).sort((a, b) => b[1].success - a[1].success)[0];
  if (top) add('learnability', metric('topCeiling', top[0], top[1].success));
  for (const [p, x] of Object.entries(S.tension || {})) {
    add('tension', metric('dangerShare', p, x.dangerShare));
    add('tension', metric('longCalm', p, x.longCalmShare));
    if (x.doomTailMedian != null) add('tension', metric('doomTail', p, x.doomTailMedian));
    if (x.closeCallsPerDeath != null) add('tension', metric('closeCalls', p, x.closeCallsPerDeath));
    for (const ph of PHASES) { const f = x.fightsByPhase[ph]; if (f && f.fights >= 20) add('tension', metric('fightLoss', p + ' ' + ph, f.lost)); }
  }
  for (const [p, x] of Object.entries(S.dead || {})) { add('deadTime', metric('deadDays', p, x.deadShare)); add('deadTime', metric('choreShare', p, x.choreShare)); }
  for (const [p, x] of Object.entries(S.readable || {})) { if (x.readable != null) add('readableFailure', metric('readableDeaths', p, x.readable)); if (x.lossesWarned != null) add('readableFailure', metric('readableLosses', p, x.lossesWarned)); }
  for (const [k, x] of Object.entries(S.variety || {})) {
    add('variety', metric('endEvenness', k, x.ends.evenness));
    add('variety', metric('contentDistance', k, x.contentDistance));
    if (x.contentShare != null) add('variety', metric('contentShare', k, x.contentShare));
    if (x.successContentShare != null && x.successes >= 3) add('variety', metric('winnerContent', k, x.successContentShare));
  }
  const B = (S.builds || {}).all;
  if (B && B.successes) { add('buildDiversity', metric('buildTop', 'all successful', B.topShare, { build: B.top, n: B.successes })); add('buildDiversity', metric('buildEffective', 'all successful', B.effective, { n: B.successes })); }
  for (const [p, x] of Object.entries(S.recovery || {})) if (x.recovered != null) add('comeback', metric('recovery', p, x.recovered));
  for (const [p, x] of Object.entries(S.pacing || {})) { add('pacing', metric('lengthMedian', p, x.daysMedian)); add('pacing', metric('lengthIn', p, x.in80to120)); if (x.lateNovelty != null) add('pacing', metric('lateNovelty', p, x.lateNovelty)); }
  return L;
}
// How far each law is from healthy: the mean, over its metrics, of the worst
// gap any policy shows (0 = every reading inside its proposed band).
function rank(L) {
  const out = [];
  for (const [law, ms] of Object.entries(L)) {
    const byId = {};
    for (const m of ms) if (m.gap != null) byId[m.id] = Math.max(byId[m.id] || 0, m.gap);
    const gaps = Object.values(byId);
    const worst = ms.filter(m => m.gap).sort((a, b) => b.gap - a.gap).slice(0, 3);
    out.push({ law, gap: round(mean(gaps), 2), metrics: gaps.length, outside: ms.filter(m => m.gap > 0).length, of: ms.filter(m => m.gap != null).length, worst });
  }
  return out.sort((a, b) => (b.gap || 0) - (a.gap || 0));
}

function analyze({ panel = [], dice = [], branch = [] }, opts = {}) {
  let catalog = opts.catalog;
  if (catalog === undefined) { try { catalog = require('./sim-value-lib').catalog(path.resolve(__dirname, '..', '..')); } catch (e) { console.warn('[fun-laws] catalog: ' + e.message); catalog = null; } }
  const horizon = opts.horizon || 10;
  const states = branchStates(branch, panel, horizon);
  const S = {
    runs: { panel: panel.length, dice: dice.length, branch: branch.length }, policies: [...new Set(panel.map(r => r.policy))].sort(), horizon,
    choice: meaningfulChoice(states), spread: choiceSpread(panel), states,
    agency: agency(panel), dice: dice.length ? diceShare(panel, dice) : null,
    ladder: ladder(panel), tension: tension(panel), dead: deadTime(panel), budget: dayBudget(panel), readable: readable(panel),
    variety: variety(panel, catalog), builds: buildDiversity(panel), recovery: recovery(panel), pacing: pacing(panel, opts.cap || 150),
  };
  S.laws = headline(S);
  S.ranking = rank(S.laws);
  return S;
}

// ---------- the plain report ----------
const pct = (x) => (x == null ? '-' : Math.round(x * 100) + '%');
function report(S) {
  const o = [];
  const say = (s) => o.push(s);
  say(`fun laws: ${S.runs.panel} panel runs, ${S.runs.dice} dice runs, ${S.runs.branch} branch runs; policies ${S.policies.join(', ')}; every band is proposed`);
  say('\n== Ranking: how far each law is from its proposed healthy band (0 = inside) ==');
  for (const r of S.ranking) say(`  ${r.law.padEnd(17)} gap ${String(r.gap).padStart(5)}  (${r.outside}/${r.of} readings outside)  ` + r.worst.map(m => `${m.id} ${m.policy}${m.option ? ' [' + m.option + ']' : ''} = ${m.value} (band ${m.band.join('..')})`).join('; '));
  const C = S.choice;
  say(`\n== 1. Meaningful choice (branch arm, ${S.horizon} days on; noise floor ${C.tol} from ${C.noiseStates} states, mean ${C.noiseMean}) ==`);
  for (const [k, t] of Object.entries(C.types)) say(`  ${k}: ${t.usable}/${t.states} states usable, ${t.options} options; matters ${pct(t.matters)}; most often best ${t.bestOption ? t.bestOption.option + ' ' + pct(t.bestOption.share) : '-'}; most often worst ${t.worstOption ? t.worstOption.option + ' ' + pct(t.worstOption.share) : '-'}; regret ${t.regretMean} (${t.regretInNoise} noise floors); own choice reproduced ${t.reproduced}; options not taken or short ${t.invalid}\n     by option: ` + Object.entries(t.byOption).map(([x, v]) => `${x} best ${pct(v.best)} worst ${pct(v.worst)} of ${v.offered}`).join(', '));
  say('  The bots\' own spread of picks (evenness 0-1; always/never taken when offered 10+ times):');
  for (const [p, T] of Object.entries(S.spread)) for (const [t, x] of Object.entries(T)) if (x.decisions) say(`    ${p} ${t}: ${x.decisions} decisions of ${x.presses} presses, ${x.optionsMean} options, evenness ${x.evenness}, top ${x.top} ${pct(x.topShare)}${x.alwaysTaken.length ? ', always ' + x.alwaysTaken.join('/') : ''}${x.neverTaken.length ? ', never ' + x.neverTaken.slice(0, 8).join('/') : ''}`);
  say('\n== 2. Agency: play against the seed ==');
  for (const [lm, x] of Object.entries(S.agency.landings)) say(`  ${lm} landing: days survived play ${pct(x.days.play)} / seed ${pct(x.days.seed)} / rest ${pct(x.days.rest)}; Haven kept play ${pct(x.havenKept.play)} / seed ${pct(x.havenKept.seed)} / rest ${pct(x.havenKept.rest)}`);
  for (const [lm, x] of Object.entries(S.agency.skill)) say(`  ${lm}: ${x.top} outlives ${x.floor} on ${pct(x.wins)} of ${x.seeds} seeds, by ${x.daysGap} days [90% ${x.ci90.join(', ')}]`);
  if (S.dice) {
    say('\n== 3. Dice: same world, same player, other dice (nested shares of variance: play / world / dice) ==');
    for (const [k, x] of Object.entries(S.dice.all)) say(`  ${k.padEnd(13)} play ${pct(x.play)}, world ${pct(x.world)}, dice ${pct(x.dice)} (${x.runs} runs, mean ${x.mean})`);
    for (const [p, x] of Object.entries(S.dice.perPolicy)) say(`  ${p}: ` + Object.entries(x).map(([k, v]) => `${k} world ${pct(v.world)} dice ${pct(v.dice)}`).join('; ') + `; the dice change the people or the pantry by day ${S.dice.divergeDay[p]} (median)`);
  }
  say('\n== 4. Learnability and mastery: the competence ladder ==');
  for (const [p, x] of Object.entries(S.ladder.rungs)) say(`  ${p.padEnd(9)} days median ${x.daysMedian}, Haven kept ${pct(x.havenKept)}, won ${x.won}, success ${pct(x.success)}; new knowledge per day early/mid/late ${x.knowledgePerDay.early}/${x.knowledgePerDay.mid}/${x.knowledgePerDay.late}`);
  for (const st of S.ladder.steps) say(`  step ${st.from} to ${st.to}: median ${st.medianDays >= 0 ? '+' : ''}${st.medianDays} days; paired mean ${st.meanPaired} [90% ${st.ci90.join(', ')}] over ${st.pairs} seeds${st.crossSurface ? ' (different surfaces: reported, not a competence step)' : ''}`);
  say('\n== 5. Tension and flow ==');
  for (const [p, x] of Object.entries(S.tension)) {
    say(`  ${p}: danger on ${pct(x.dangerShare)} of days (early ${pct(x.dangerByPhase.early)}, mid ${pct(x.dangerByPhase.mid)}, late ${pct(x.dangerByPhase.late)}); longest calm median ${x.longestCalmMedian} days, 14+ calm days in ${pct(x.longCalmShare)} of runs; starving or famine ${pct(x.starvingShare)} of days`);
    say('     signs, share of days: ' + Object.entries(x.dangerSigns).map(([k, v]) => `${k} ${pct(v)}`).join(', '));
    say(`     lost runs ${x.lostRuns}: going under for ${x.doomTailMedian} days at the end (median), over 14 days in ${pct(x.doomTailLong)}; close calls ${x.closeCalls} against ${x.bearerDeaths} bearer deaths (${x.closeCallsPerDeath} per death)`);
    say('     fights by phase (count, lost share, HP lost): ' + PHASES.map(ph => `${ph} ${x.fightsByPhase[ph].fights} ${pct(x.fightsByPhase[ph].lost)} ${x.fightsByPhase[ph].hpLost}`).join('; ') + `; abilities held ${PHASES.map(ph => x.abilitiesByPhase[ph]).join('/')}; wave ${PHASES.map(ph => x.waveByPhase[ph]).join('/')}`);
  }
  say('\n== 6. Dead time and chores ==');
  for (const [p, x] of Object.entries(S.dead)) say(`  ${p}: dead days ${pct(x.deadShare)} (${pct(x.deadShareWithNovelty)} counting anything new as live); ${x.actsPerDay} actions, ${x.decisionsPerDay} menu decisions and ${x.openPerDay} open presses per day; chores ${pct(x.choreShare)} (menus only ${pct(x.choreShareMenusOnly)}); routine share of decisions ${pct(x.routineShare)}, same routine pick as last time ${pct(x.routineRepeat)}`);
  if (S.budget && Object.keys(S.budget).length) {
    say('  The day budget (presses per game day; a decision is a fresh menu of 2+ options with a pick under 90% certain, or an open event):');
    for (const [p, x] of Object.entries(S.budget)) {
      say(`  ${p}: ${x.pressesPerDay} presses a day: ${x.decisionsPerDay} decisions, ${x.choresPerDay} chores (${pct(x.choreShare)}; food work ${pct(x.foodChoreShare)} of the chores); days with a real decision ${pct(x.liveDayShare)}`);
      say('     where: ' + Object.entries(x.byWhere).map(([w, v]) => `${w} ${v.presses} (${v.decisions} decisions)`).join(', ') + '; by class: ' + Object.entries(x.byClass).filter(([, v]) => v).map(([c, v]) => `${c} ${v}`).join(', '));
      say('     top chores: ' + x.topChores.slice(0, 12).map(t => `${t.where} ${t.fn}${t.verb ? ':' + t.verb : ''} [${t.cls}] ${t.perDay}`).join('; '));
    }
  }
  say('\n== 7. Readable failure ==');
  for (const [p, x] of Object.entries(S.readable)) say(`  ${p}: bearer deaths ${x.bearerDeaths}, warned ${pct(x.readable)}, cause named ${pct(x.causeNamed)}; out of the blue: ${x.outOfTheBlue.map(c => c.cause + ' ' + c.n).join(', ') || 'none'}; lost Havens ${x.lostHavens}, warned 3+ days before ${pct(x.lossesWarned)} (lead median ${x.lossLeadMedian} days)`);
  say('\n== 8. Variety and replayability (per policy and landing) ==');
  for (const [k, x] of Object.entries(S.variety)) say(`  ${k}: ends ${x.ends.k} kinds, evenness ${x.ends.evenness} (top ${x.ends.top} ${pct(x.ends.topShare)}); builds ${x.builds.k} (top ${x.builds.top} ${pct(x.builds.topShare)}); regions ${x.regions.k}, seasons ${x.seasons.k}; content distance ${x.contentDistance}; content seen ${x.contentSeen} ids, catalogue share ${pct(x.contentShare)} (successful runs ${pct(x.successContentShare)} of ${x.successes})`);
  const B = S.builds;
  say('\n== 9. Build diversity among successful runs (won, or Haven kept to the cap) ==');
  say(`  all: ${B.all.successes} successful (${B.all.won} won): ${B.all.k} builds, top ${B.all.top} ${pct(B.all.topShare)}, effective ${B.all.effective}; ability-set distance ${B.all.abilityDistance}`);
  for (const [p, x] of Object.entries(B.perPolicy)) say(`  ${p}: ${x.successes} successful: ${x.k} builds, top ${x.top} ${pct(x.topShare)}, effective ${x.effective}`);
  say('\n== 10. Comeback and recovery (bad turns: bearer died, famine began, a fifth of the people lost, bearer under 20 HP) ==');
  for (const [p, x] of Object.entries(S.recovery)) say(`  ${p}: ${x.turns} bad turns, recovered ${pct(x.recovered)}, fatal within 21 days ${pct(x.fatal)}; ` + Object.entries(x.byKind).map(([k, v]) => `${k} ${v.turns} (${pct(v.recovered)})`).join(', '));
  say('\n== 11. Pacing ==');
  for (const [p, x] of Object.entries(S.pacing)) {
    say(`  ${p}: days median ${x.daysMedian} (p10 ${x.daysP10}, p90 ${x.daysP90}); in 80-120 ${pct(x.in80to120)}, under 40 ${pct(x.under40)}, alive at the cap ${pct(x.atCap)}; half of a run's new content seen by day ${x.noveltyHalfDay}; new content per day in days 61-90 ${x.lateNovelty} (${x.lateRuns} runs)`);
    say('     new content per day by ten days: ' + Object.entries(x.noveltyByTen).map(([b, v]) => `${b} ${v.content}`).join(', '));
    say('     first day of wave 2/3/4/5: ' + [2, 3, 4, 5].map(w => `${x.waveDay[w].day} (${x.waveDay[w].runs})`).join(' / '));
  }
  return o.join('\n');
}

module.exports = {
  BANDS, gap, entropy, jaccardDistance, nested, nestedResidual, valueAt, decisionDay, branchName, branchStates, meaningfulChoice, choiceSpread, agency, diceShare, ladder,
  tension, deadTime, dayBudget, readable, warned, havenWarning, variety, buildDiversity, recovery, badTurns, pacing, headline, rank, analyze, report,
  survived, success, censored, danger, crisis, closeCalls, contentSet, contentShare, endKey, firstBuild, eventful, eventDecision,
};
