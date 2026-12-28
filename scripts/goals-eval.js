#!/usr/bin/env node
// goals-eval.js: are the game's goals met, and are any slipping?
// (Steve 2026-12-15: "We need evals on entire game to ensure our goals
// aren't slipping. Do not game evals. Tests mean nothing without mutation
// proof.") Goals, their quotes and thresholds: scripts/goals.json.
// Each run is one child process of scripts/goals-probe.js (one harness per
// process); SIM_MUTANT passes through to the children, so scripts/mutation.js
// can prove each goal's measure.
//
// Usage:
//   node scripts/goals-eval.js [--goal <id>[,<id>]] [--n <seeds>] [--seeds a,b]
//        [--policies capable,playloop] [--par N] [--out <dir>] [--strict]
//        [--baseline <file>] [--write-baseline] [--from <runs.jsonl>]
//        [--confirm-baseline <file.json|runs.jsonl>] [--confirm-runs <runs.jsonl>[,..]]
//        [--no-confirm]
//        [--write-confirm-baseline --reference <what the game is>]
//        [--landing fixed|varied]
// Landing: varied by default (Steve 2026-12-18: "Sims should vary."): every
// run lands where and when its seed says (sim-harness), and the goals also
// print by start season and region. --landing fixed (or SIM_LANDING=fixed)
// lands every run on the one woodland-fall landing, for A/B and comparisons
// with older runs. Each landing has its own baselines, measured on the same
// reference game: varied scripts/goals-baseline-varied.json and
// scripts/goals-confirm-baseline-varied.json, fixed scripts/goals-baseline.json
// and scripts/goals-confirm-baseline.json. A baseline records its landing; a
// run or baseline of the other landing is never compared or reused.
// Screen 16, confirm 64 (Steve 2026-12-16, docs/godpath/STEVE-ANSWERS.md,
// "Evidence size and goal slips"): the 16 goal seeds are a screen. A goal
// (per policy) met in the baseline (same seeds, days and landing) and missed on the screen is run again, same policy and arms, on
// the 64 confirmation seeds (goals.json confirm.seeds, never used for
// tuning). It is a slip only when that run confirms it: the measure misses
// the threshold, a one-sided 90% bootstrap over the 64 seeds keeps it on the
// missed side (the goal is met in at most 10% of resamples), and the
// confirmation baseline (the same reference game as the screen baseline, same
// landing) met it. Otherwise the screen slip is
// reported "not confirmed" with both numbers. Saved confirmation runs of
// this tree are reused (--confirm-runs); --confirm-baseline may name a base
// tree's runs.jsonl on the confirmation seeds instead of the reference.
// Exit: with --strict, 0 only when every selected goal is met. Otherwise 1
// only for a confirmed slip; 2 when a screen slip cannot be judged (no
// comparable confirmation baseline, or confirmation runs failed).
// Rules (docs/EVALUATION.md, Goals): thresholds are never moved to make a
// change pass; goal seeds are never used for tuning; src never reads
// anything about this eval (scripts/test-goals.js checks).
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');

const ROOT = path.join(__dirname, '..');
const SPEC = JSON.parse(fs.readFileSync(path.join(__dirname, 'goals.json'), 'utf8'));
let args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const has = k => args.includes(k);

const GENEROUS = ['generous', 'open-handed', 'communal'];
const SELFISH = ['selfish', 'hoarder', 'stingy', 'grudging', 'secretive'];
const WORK_DAY_TICKS = 384; // three of the day's four parts
// The fewest runs a goal judged on a subset of runs may read (gardens-worth-it):
// the measurement plan's minimum pairs (balance-metrics.json, EVALUATION.md).
const MIN_RUNS = () => JSON.parse(fs.readFileSync(path.join(__dirname, 'balance-metrics.json'), 'utf8')).minimumPairs;

function sourceHash() {
  const h = crypto.createHash('sha256');
  for (const dir of ['src/js', 'src/data']) {
    const walk = d => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })
      .sort((a, b) => a.name < b.name ? -1 : 1)
      .forEach(e => { const p = d + '/' + e.name; if (e.isDirectory()) { if (e.name !== '_archive') walk(p); } else if (/\.(js|json)$/.test(e.name)) { h.update(p); h.update(fs.readFileSync(path.join(ROOT, p))); } });
    walk(dir);
  }
  h.update(fs.readFileSync(path.join(ROOT, 'index.html')));
  return h.digest('hex').slice(0, 16);
}

const mean = a => a.length ? a.reduce((t, x) => t + x, 0) / a.length : null;
const sum = a => a.reduce((t, x) => t + x, 0);
function spearman(xs, ys) {
  const rank = a => { const idx = a.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]); const r = new Array(a.length); let i = 0; while (i < idx.length) { let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++; for (let k = i; k <= j; k++) r[idx[k][1]] = (i + j) / 2 + 1; i = j + 1; } return r; };
  if (xs.length < 3) return null;
  const rx = rank(xs), ry = rank(ys), mx = mean(rx), my = mean(ry);
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < rx.length; i++) { num += (rx[i] - mx) * (ry[i] - my); dx += (rx[i] - mx) ** 2; dy += (ry[i] - my) ** 2; }
  return dx && dy ? num / Math.sqrt(dx * dy) : 0;
}
const r3 = x => x == null ? null : Math.round(x * 1000) / 1000;
const lost = r => !r || r.error ? null : (r.alive === 0 || !!r.communityLost);

// Late joiners (coordinator decision 2026-12-17: keep the 30-day cut, report
// both figures): the grew share of those present 30-49 days and of those
// present 50 or more, beside the goal's own figure. Informational only: the
// rule reads grewShare.
function lateJoiners(vs) {
  const grew = v => v.levelsGained > 0 || v.abilitiesGained > 0;
  const part = list => list.length ? r3(list.filter(grew).length / list.length) : null;
  const a = vs.filter(v => v.days < 50), b = vs.filter(v => v.days >= 50);
  return { villagers30to49: a.length, grewShare30to49: part(a), villagers50plus: b.length, grewShare50plus: part(b) };
}

// ---- each goal's measure: (runs by arm for one policy, goal) -> {met, metrics, note}
const MEASURE = {
  'food-limits'(R, g) {
    const t = g.threshold, none = R.none, fed = R.fed;
    const hungryShare = sum(none.map(r => r.hungry)) / Math.max(1, sum(none.map(r => r.residentDays)));
    const gain = mean(none.map((r, i) => fed[i].alive - r.alive));
    // Each pair over the same sampled days, a win held to its partner's end
    // (pairRdHeld, 2026-12-28: the cut at the first win gave a win nothing);
    // a fallen run zero people after its fall; the cut and the whole-run
    // gain beside it.
    const rd = pairRdHeld(none, fed);
    const rdGain = rd.known ? -rd.loss : null;
    const saved = none.filter((r, i) => lost(r) && !lost(fed[i])).length - none.filter((r, i) => !lost(r) && lost(fed[i])).length;
    const metrics = { hungryShare: r3(hungryShare), residentDaysGain: r3(rdGain), residentDaysGainCut: rd.known ? r3(-rd.cut) : null, residentDaysGainOld: r3(-rd.old), wonNone: none.filter(runWon).length, wonFed: fed.filter(runWon).length, windowedPairs: rd.known ? rd.windowed : null, lostSaved: saved, aliveGain: r3(gain) };
    if (!rd.known) return pending('runs without residentsByDay (recorded before 2026-12-23): a pair cannot be read over the same days', metrics);
    return { met: hungryShare >= t.hungryShareMin && (rdGain >= t.residentDaysGainMin || saved >= t.lostSavedMin), metrics };
  },
  'food-solution-power'(R, g) {
    const xs = [], ys = [], ysOld = [];
    for (const r of R.none) {
      const intake = sum(Object.entries(r.stock || {}).filter(([k]) => !/fed-arm/.test(k)).map(([, n]) => n)) / Math.max(1, r.residentDays);
      // Power per resident over those present 30 days or more, the cut
      // villagers-own-paths and lateJoiners use (coordinator 2026-12-23, under
      // Steve's "Change scoring when justified like this."): a newcomer of a
      // few days has had no time to grow and only dragged the mean down. The
      // figure over everyone ever present is beside it (spearmanOld). What
      // this cannot see: what a Haven's food did for those who joined late.
      const pw = list => list.length ? sum(list.map(v => v.levelsGained + v.abilitiesGained)) / list.length : 0;
      const vs = r.villagers || [];
      xs.push(intake); ys.push(pw(vs.filter(v => v.days >= 30))); ysOld.push(pw(vs));
    }
    const rho = spearman(xs, ys), rhoOld = spearman(xs, ysOld);
    return { met: rho != null && rho >= g.threshold.spearmanMin, metrics: { spearman: r3(rho), spearmanOld: r3(rhoOld), meanIntakePerResidentDay: r3(mean(xs)), meanPowerPerResident: r3(mean(ys)), meanPowerPerResidentOld: r3(mean(ysOld)) } };
  },
  'skills-make-or-break'(R, g) { return strip(R, g, 'skills'); },
  'abilities-make-or-break'(R, g) { return strip(R, g, 'abilities', { outcome: true }); },
  'synergies-make-or-break'(R, g) { return strip(R, g, 'synergies'); },
  'abilities-used'(R, g) {
    const t = g.threshold, defs = {};
    for (const r of R.none) Object.assign(defs, r.abilityDefs || {});
    const hasAction = id => (defs[id] || {}).actions > 0;
    const pHeld = new Set(), pUsed = new Set(), nHeld = new Set(), nUsed = new Set();
    for (const r of R.none) {
      for (const [id, d] of Object.entries(r.heldDays || {})) if (d >= t.heldDaysMin && hasAction(id)) pHeld.add(id);
      for (const [k, n] of Object.entries(r.playerUse || {})) if (n > 0) pUsed.add(k.split('.')[0]);
      for (const [id, d] of Object.entries(r.npcHeldDays || {})) if (d >= t.heldDaysMin && hasAction(id)) nHeld.add(id);
      for (const [id, n] of Object.entries(r.npcUse || {})) if (n > 0) nUsed.add(id);
    }
    const share = (held, used) => held.size ? [...held].filter(id => used.has(id)).length / held.size : null;
    const ps = share(pHeld, pUsed), ns = share(nHeld, nUsed);
    return { met: ps != null && ns != null && ps >= t.usedShareMin && ns >= t.usedShareMin,
      metrics: { playerUsedShare: r3(ps), playerHeld: pHeld.size, villagerUsedShare: r3(ns), villagerHeld: nHeld.size,
        playerNeverUsed: [...pHeld].filter(id => !pUsed.has(id)).sort(), villagerNeverUsed: [...nHeld].filter(id => !nUsed.has(id)).sort() } };
  },
  'builds-gained'(R, g) {
    const defs = {}, held = new Set();
    for (const r of R.none) {
      Object.assign(defs, r.abilityDefs || {});
      for (const id of Object.keys(r.heldDays || {})) held.add(id);
      for (const id of Object.keys(r.npcHeldDays || {})) held.add(id);
    }
    const paths = [...new Set(Object.values(defs).map(d => d.path).filter(Boolean))].sort();
    const got = new Set([...held].map(id => (defs[id] || {}).path).filter(Boolean));
    const share = paths.length ? paths.filter(p => got.has(p)).length / paths.length : null;
    return { met: share != null && share >= g.threshold.pathShareMin, metrics: { pathShare: r3(share), paths: paths.length, missing: paths.filter(p => !got.has(p)) } };
  },
  'villagers-own-paths'(R, g) {
    const vs = R.none.flatMap(r => (r.villagers || []).filter(v => v.days >= 30));
    const grew = vs.length ? vs.filter(v => v.levelsGained > 0 || v.abilitiesGained > 0).length / vs.length : null;
    const goals = {}; for (const v of vs) goals[v.goal || 'none'] = (goals[v.goal || 'none'] || 0) + 1;
    const top = Object.entries(goals).sort((a, b) => b[1] - a[1])[0] || ['none', 0];
    const topShare = vs.length ? top[1] / vs.length : null;
    return { met: grew != null && grew >= g.threshold.grewShareMin && topShare <= g.threshold.topGoalShareMax,
      metrics: { villagers: vs.length, grewShare: r3(grew), topGoal: top[0], topGoalShare: r3(topShare), ...lateJoiners(vs) } };
  },
  'selfishness-by-personality'(R, g) {
    const vs = R.none.flatMap(r => (r.villagers || []).filter(v => v.days >= 10));
    const rate = list => mean(list.map(v => v.work / v.days));
    const gen = vs.filter(v => GENEROUS.includes(v.sharing)), sel = vs.filter(v => SELFISH.includes(v.sharing));
    const ratio = gen.length && sel.length && rate(sel) > 0 ? rate(gen) / rate(sel) : null;
    const t = g.threshold;
    return { met: ratio != null && gen.length >= t.minVillagersPerGroup && sel.length >= t.minVillagersPerGroup && ratio >= t.generousOverSelfishMin,
      metrics: { generous: gen.length, selfish: sel.length, generousWorkPerDay: r3(rate(gen)), selfishWorkPerDay: r3(rate(sel)), ratio: r3(ratio) } };
  },
  // GARDENS WORTH IT FOR THE INVESTED GARDENER (Steve 2026-12-18, verbatim:
  // "Growing things without garden magic should be basically pointless.";
  // coordinator: the goal reads whether an invested gardener makes gardens
  // worth it, and a plain gardener failing it is correct). Judged on the runs
  // where garden magic was cast (player, keeper or another resident); with
  // fewer of them than balance-metrics.json minimumPairs the verdict is
  // unknown, never met. Plain-garden runs are reported beside it, never judged.
  'gardens-worth-it'(R, g) {
    const casts = r => sum(Object.values((r.garden || {}).casts || {}));
    const side = runs => {
      const gk = sum(runs.map(r => (r.garden.playerKcal || 0) + (r.garden.villagerKcal || 0)));
      const gd = sum(runs.map(r => (r.garden.keeperDays || 0) + (r.garden.playerTicks || 0) / WORK_DAY_TICKS));
      const fk = sum(runs.map(r => r.forage.kcal)), fd = sum(runs.map(r => r.forage.days));
      const gpd = gd ? gk / gd : null, fpd = fd ? fk / fd : null;
      return { gk, gd, gpd, fpd, ratio: gpd != null && fpd ? gpd / fpd : null };
    };
    const invested = R.none.filter(r => casts(r) > 0), plain = R.none.filter(r => !(casts(r) > 0));
    const minRuns = MIN_RUNS(), m = side(invested), p = side(plain);
    const enough = invested.length >= minRuns;
    const metrics = { investedRuns: invested.length, runs: R.none.length, minRuns,
      gardenKcal: Math.round(m.gk), gardenWorkDays: r3(m.gd), gardenKcalPerDay: r3(m.gpd), forageKcalPerDay: r3(m.fpd), ratio: r3(m.ratio),
      plainRuns: plain.length, plainGardenWorkDays: r3(p.gd), plainRatio: r3(p.ratio),
      harvests: sum(invested.map(r => r.garden.harvestEvents || 0)), bedsDiedToWeeds: sum(R.none.map(r => (r.garden.bedDeaths || {}).weeds || 0)),
      casts: R.none.reduce((c, r) => { for (const [k, n] of Object.entries(r.garden.casts || {})) c[k] = (c[k] || 0) + n; return c; }, {}) };
    if (!enough) return { met: false, unknown: true, note: `${invested.length} runs cast garden magic, fewer than ${minRuns}`, metrics };
    return { met: m.ratio != null && m.gd >= g.threshold.laborDaysMin && m.ratio >= g.threshold.ratioMin, metrics };
  },
  'info-both-ways'(R, g) {
    const t = g.threshold;
    // Per 10 days the run was played (sampleDays), not per 10 days of the
    // horizon: a run that wins or falls early stops hearing and telling
    // because it stopped, not because the talk dried up (2026-12-23). The
    // horizon's figure beside it (runShareOld). What this cannot see: a run
    // of a few days reads a rate from very few days.
    const per10 = (r, n, d) => r[n] / (d(r) / 10);
    const played = r => Math.max(1, r.sampleDays != null ? r.sampleDays : r.days), horizon = r => r.days;
    const share = d => R.none.length ? R.none.filter(r => per10(r, 'heard', d) >= t.perTenDaysMin && per10(r, 'told', d) >= t.perTenDaysMin).length / R.none.length : null;
    const s = share(played);
    return { met: s != null && s >= t.runShareMin, metrics: { runShare: r3(s), runShareOld: r3(share(horizon)), heardPer10: r3(mean(R.none.map(r => per10(r, 'heard', played)))), toldPer10: r3(mean(R.none.map(r => per10(r, 'told', played)))), heardPer10Old: r3(mean(R.none.map(r => per10(r, 'heard', horizon)))), toldPer10Old: r3(mean(R.none.map(r => per10(r, 'told', horizon)))) } };
  },
  // ---- THE PRESSURE GOALS (docs/PRESSURE-PROPOSAL.md F, approved by Steve
  // 2026-12-18). Each reads what the game reports (goals-probe.js
  // readPressure) and is unknown, never met, while its part has not landed
  // (the game reports nothing), a band is unset (goals.json band: its
  // reasoning; set by sim on non-goal seeds, never on goal seeds) or no
  // policy plays the arm it needs.
  'waves-on-calendar'(R, g) {
    const t = g.threshold, W = [2, 3, 4, 5];
    const arr = r => ((r.pressure || {}).waves || {}).arrivals;
    const reported = R.none.filter(r => arr(r) != null);
    const metrics = { runs: R.none.length, reported: reported.length, fought: R.none.reduce((c, r) => { for (const [w, n] of Object.entries(((r.pressure || {}).waves || {}).fought || {})) c[w] = (c[w] || 0) + n; return c; }, {}) };
    if (reported.length < R.none.length) return pending(`${R.none.length - reported.length} of ${R.none.length} runs report no wave arrivals (waveArrivals, part A)`, metrics);
    for (const w of W) {
      const days = reported.map(r => arr(r)[w]).filter(d => d != null);
      metrics['wave' + w] = days.length ? { first: Math.min(...days), last: Math.max(...days), runs: days.length } : null;
    }
    if (W.some(w => !Array.isArray(t['wave' + w]))) return pending('the calendar windows are unset (goals.json band)', metrics);
    const outside = W.reduce((n, w) => n + reported.filter(r => arr(r)[w] != null && (arr(r)[w] < t['wave' + w][0] || arr(r)[w] > t['wave' + w][1])).length, 0);
    metrics.outsideWindow = outside;
    if (!R.fightaverse) return pending('no fight-averse runs (no policy plays the fightaverse arm)', metrics);
    if (R.fightaverse.some(r => arr(r) == null)) return pending('fight-averse runs report no wave arrivals', metrics);
    // A run still going at a wave's latest day: did that wave arrive by then?
    const reach = {};
    for (const w of [3, 4, 5]) {
      const by = t['wave' + w][1];
      const open = R.fightaverse.filter(r => (r.over ? r.day : r.days) >= by);
      reach[w] = open.length ? { share: r3(open.filter(r => arr(r)[w] != null && arr(r)[w] <= by).length / open.length), runs: open.length } : null;
    }
    metrics.fightAverseReach = reach;
    // The arm's own arrival days, for the reader; the reach rule judges it.
    metrics.fightAverseArrivals = Object.fromEntries(W.map(w => { const d = R.fightaverse.map(r => arr(r)[w]).filter(x => x != null); return ['wave' + w, d.length ? { first: Math.min(...d), last: Math.max(...d), runs: d.length } : null]; }));
    if (t.fightAverseReachShareMin == null) return pending('the fight-averse reach band is unset (goals.json band)', metrics);
    const judged = Object.values(reach).filter(Boolean);
    return { met: outside === 0 && judged.length > 0 && judged.every(x => x.share >= t.fightAverseReachShareMin), metrics };
  },
  'pressure-rises'(R, g) {
    const t = g.threshold, P = r => r.pressure || {};
    const metrics = { runs: R.none.length };
    if (R.none.some(r => ((P(r).waves || {}).arrivals) == null)) return pending('the game reports no wave arrivals (waveArrivals, part A): the calendar that makes pressure rise is not there', metrics);
    if (R.none.some(r => P(r).hpLostByDay == null || !(P(r).waves || {}).foughtByDay)) return pending('runs without the HP lost or the waves fought by day', metrics);
    const judged = R.none.filter(r => (r.over ? r.day : r.days) >= t.minRunDays);
    const halves = judged.map(r => {
      const D = r.over ? r.day : r.days, half = Math.floor(D / 2), hp = P(r).hpLostByDay, fw = P(r).waves.foughtByDay;
      const hpIn = (a, b) => sum(Object.entries(hp).filter(([d]) => +d >= a && +d <= b).map(([, n]) => n));
      const wIn = (a, b) => Math.max(0, ...Object.entries(fw).filter(([d]) => +d >= a && +d <= b).map(([, w]) => w));
      const e = { hp: hpIn(0, half) / Math.max(1, half), wave: wIn(0, half) }, l = { hp: hpIn(half + 1, D) / Math.max(1, D - half), wave: wIn(half + 1, D) };
      return { e, l, hpRise: l.hp > e.hp, waveRise: l.wave > e.wave };
    });
    Object.assign(metrics, { judged: judged.length, short: R.none.length - judged.length,
      riseRunShare: judged.length ? r3(halves.filter(x => x.hpRise && x.waveRise).length / judged.length) : null,
      hpRiseShare: judged.length ? r3(halves.filter(x => x.hpRise).length / judged.length) : null,
      waveRiseShare: judged.length ? r3(halves.filter(x => x.waveRise).length / judged.length) : null,
      hpPerDay: { early: r3(mean(halves.map(x => x.e.hp))), late: r3(mean(halves.map(x => x.l.hp))) },
      deadliestWave: { early: r3(mean(halves.map(x => x.e.wave))), late: r3(mean(halves.map(x => x.l.wave))) } });
    if (!judged.length) return pending('no run lasted ' + t.minRunDays + ' days', metrics);
    if (t.riseRunShareMin == null) return pending('the rise band is unset (goals.json band)', metrics);
    return { met: metrics.riseRunShare >= t.riseRunShareMin, metrics };
  },
  'dark-side-tempts'(R, g) {
    const t = g.threshold, D = r => (r.pressure || {}).dark || {};
    const metrics = { runs: R.none.length };
    if (R.none.some(r => D(r).wentDark == null || D(r).road == null || D(r).tableWalks == null)) return pending('the game reports no dark turns, run road or Table walks (wentDark, runRoad, tableWalkLog: part C)', metrics);
    metrics.wentDarkRunShare = r3(R.none.filter(r => D(r).wentDark > 0).length / Math.max(1, R.none.length));
    const darkRuns = R.none.filter(r => D(r).road === 'dark');
    metrics.darkRoadRuns = darkRuns.length;
    metrics.darkWinShare = darkRuns.length ? r3(darkRuns.filter(runWon).length / darkRuns.length) : null;
    const walks = R.none.flatMap(r => D(r).tableWalks || []);
    metrics.walks = {};
    for (const road of ['light', 'dark']) { const w = walks.filter(x => x && x.road === road); metrics.walks[road] = { walked: w.length, lost: w.filter(x => x.outcome !== 'won').length }; }
    if (t.wentDarkRunShareMin == null || t.wentDarkRunShareMax == null) return pending('the went-dark band is unset (goals.json band)', metrics);
    if (darkRuns.length < MIN_RUNS()) return pending(`${darkRuns.length} dark-road runs, fewer than ${MIN_RUNS()}`, metrics);
    if (!metrics.walks.light.walked || !metrics.walks.dark.walked) return pending('a road with no Table walk in the panel', metrics);
    if (t.judgedOnRuns != null && R.none.length < t.judgedOnRuns) return pending(`judged on ${t.judgedOnRuns} runs, ${R.none.length} here`, metrics);
    const s = metrics.wentDarkRunShare;
    return { met: s >= t.wentDarkRunShareMin && s <= t.wentDarkRunShareMax && metrics.darkWinShare >= t.darkWinShareMin && metrics.darkWinShare <= t.darkWinShareMax && metrics.walks.light.lost >= t.lostWalksMin && metrics.walks.dark.lost >= t.lostWalksMin, metrics };
  },
  'rivals-matter'(R, g) {
    const t = g.threshold, F = r => ((r.pressure || {}).rivals || {}).firsts;
    const metrics = { runs: R.none.length };
    if (R.none.some(r => F(r) == null)) return pending('the game reports no rival firsts (rivalFirsts, part B)', metrics);
    const firstRuns = R.none.filter(r => F(r).length > 0);
    metrics.rivalFirstRunShare = r3(firstRuns.length / Math.max(1, R.none.length));
    metrics.byWhat = R.none.reduce((c, r) => { for (const x of F(r)) c[x.what] = (c[x.what] || 0) + 1; return c; }, {});
    if (t.rivalFirstRunShareMin == null || t.rivalFirstRunShareMax == null) return pending('the rival band is unset (goals.json band)', metrics);
    return { met: metrics.rivalFirstRunShare >= t.rivalFirstRunShareMin && metrics.rivalFirstRunShare <= t.rivalFirstRunShareMax, metrics };
  },
  'food-decisions-matter'(R, g) {
    const t = g.threshold, none = R.none, off = R.nofood;
    if (!off) return pending('no runs without food decisions (no policy plays the nofood arm, part D)', { runs: none.length });
    const hs = runs => sum(runs.map(r => r.hungry)) / Math.max(1, sum(runs.map(r => r.residentDays)));
    const lostMore = none.filter((r, i) => !lost(r) && lost(off[i])).length - none.filter((r, i) => lost(r) && !lost(off[i])).length;
    const starve = runs => sum(runs.map(r => (r.deathCauses || {}).starvation || 0));
    const metrics = { runs: none.length, lostMore, hungryShareGain: r3(hs(off) - hs(none)), lostWith: none.filter(lost).length, lostWithout: off.filter(lost).length, starvationWith: starve(none), starvationWithout: starve(off) };
    // The arm is only what it says if each of its runs reports that no food
    // decision was answered; a run that does not say counts as not proven.
    const unproven = off.filter(r => r.foodAnswers !== 0).length;
    if (unproven) return pending(`${unproven} of ${off.length} nofood runs do not report zero food decisions answered`, metrics);
    if (t.lostMoreMin == null) return pending('the band is unset (goals.json band)', metrics);
    metrics.lostMoreNeeded = r3(t.lostMoreMin * none.length / t.perRuns);
    return { met: lostMore >= metrics.lostMoreNeeded || (t.hungryShareGainMin != null && metrics.hungryShareGain >= t.hungryShareGainMin), metrics };
  },
  'run-length'(R, g) {
    const ends = R.none.map(r => r.over ? r.day : r.days);
    const m = mean(ends);
    return { met: m != null && m >= g.threshold.meanMin && m <= g.threshold.meanMax, metrics: { meanEndDay: r3(m), ended: R.none.filter(r => r.over).length, runs: R.none.length, capped: R.none.filter(r => !r.over).length } };
  },
};
// Does this policy play this arm? (goals-probe.js honorsArm: the probe's own
// arms always, a policy arm when the policy lists it in honorsArms.)
function armPlayed(pol, arm) {
  const P = require('./goals-probe.js');
  if (!P.POLICY_ARMS.includes(arm)) return true;
  const pmod = require(path.join(__dirname, 'policies', pol + '.js'));
  return P.honorsArm(pmod[pol] || pmod, arm);
}
// A run is won when the game says so (the probe's won is Game.won), or, for
// runs recorded before 2026-12-18, when it ended at the Table, won: the
// probe read state.won then, which nothing writes, so every won read false.
const runWon = r => !!r.won || /^table-won/.test(r.runEnd || '');
// Unknown, never met: why, and what was seen.
function pending(note, metrics) { return { met: false, unknown: true, note, metrics }; }
// RESIDENT-DAYS OF A PAIR (Steve 2026-12-23, verbatim: "Change scoring when
// justified like this."). A run stops when the game is over, won or lost.
// Summed over whole runs, a run that wins early counts the days it never
// played as resident-days lost (playloop 80001: won on game day 111 with 38
// people, its stripped twin still going with 27 and 15 deaths, read as
// abilities 17% worse). So each pair is read over the same window, in
// sampled days (residentsByDay, one count a sampled day; one sampled day can
// cover more than one game day):
//   - a won run is cut at its win: the window ends at the first win of the
//     pair;
//   - a fallen run (over, not won) counts zero people after its fall: losing
//     the Haven early is exactly the loss being measured, so it is not cut;
//   - with no win in the pair, the window is the whole run.
// What this cannot see: a run that wins early gets no credit for winning,
// only for the people it kept up to that day (the lost-run count beside it
// does not count a win either); and the twin's days after the window are
// never read. docs/EVALUATION.md (Goals: resident-days of a pair) says the
// same. A run without residentsByDay (recorded before 2026-12-23) cannot be
// windowed: the goal is unknown, with the whole-run figure shown.
const runFell = r => !!r.over && !runWon(r);
function pairWindow(a, b) {
  const end = r => runWon(r) ? r.residentsByDay.length : runFell(r) ? r.days : r.residentsByDay.length;
  return Math.min(end(a), end(b));
}
const windowRd = (r, T) => sum(r.residentsByDay.slice(0, T));
// A WIN HOLDS (2026-12-28, lead's call on evidence/2026-12-28/c15-why): the
// cut above gives a win nothing, so stripping System abilities read as no
// effect while it cost 10 of 11 Table wins. For the make-or-break goals and
// food-limits (the fed arm against none) a
// won run counts as surviving to its partner's end, keeping the people it
// had at the win: when one run of a pair wins and the other does not, the
// window is the other run's (a fallen run's to its last day, zero people
// after its fall), and the won run holds its last count over the days it
// never had to play. Both won: cut at the first win, as before.
function pairWindowHeld(a, b) {
  const wa = runWon(a), wb = runWon(b);
  if (wa && wb) return pairWindow(a, b);
  const end = r => runFell(r) ? r.days : r.residentsByDay.length;
  if (wa) return end(b);
  if (wb) return end(a);
  return pairWindow(a, b);
}
const heldRd = (r, T) => {
  const xs = r.residentsByDay, n = xs.length;
  if (!runWon(r) || T <= n) return windowRd(r, T);
  return sum(xs) + (T - n) * (n ? xs[n - 1] : 0);
};
// Pooled resident-days of the second arm against the first, each pair over
// its window: 1 - sum(b) / sum(a). Old: the same over whole runs.
function pairRd(as, bs) {
  const old = 1 - sum(bs.map(r => r.residentDays)) / Math.max(1, sum(as.map(r => r.residentDays)));
  if (as.concat(bs).some(r => !Array.isArray(r.residentsByDay))) return { known: false, old };
  let sa = 0, sb = 0, windowed = 0;
  as.forEach((a, i) => { const T = pairWindow(a, bs[i]); sa += windowRd(a, T); sb += windowRd(bs[i], T); if (T < Math.max(a.residentsByDay.length, bs[i].residentsByDay.length)) windowed++; });
  return { known: true, old, loss: 1 - sb / Math.max(1, sa), windowed };
}
// The same pair read with a win held (pairWindowHeld): the make-or-break
// goals' measure. cut is the 2026-12-23 reading (pairRd), shown beside it.
function pairRdHeld(as, bs) {
  const base = pairRd(as, bs);
  if (!base.known) return base;
  let sa = 0, sb = 0;
  as.forEach((a, i) => { const T = pairWindowHeld(a, bs[i]); sa += heldRd(a, T); sb += heldRd(bs[i], T); });
  return { known: true, old: base.old, cut: base.loss, loss: 1 - sb / Math.max(1, sa), windowed: base.windowed };
}
// THE OUTCOME COUNTS TOO (2026-12-28, Steve's pick in the question UI, C15:
// "Count the outcome too (the Table won or lost). The pass mark and seeds
// stay; old and new scores are shown."): for abilities-make-or-break a pair
// is also read by the run's end. tableMore: pairs the full arm won at the
// Table and the stripped arm did not, minus the reverse, held to the same
// mark as Havens lost (lostMoreMin). No new number. metPeople is the verdict
// on people kept alone, the reading before this, printed beside it.
function strip(R, g, arm, o) {
  o = o || {};
  const t = g.threshold, none = R.none, cut = R[arm];
  const loss = mean(none.map((r, i) => r.alive - cut[i].alive));
  const rd = pairRdHeld(none, cut);
  const more = none.filter((r, i) => !lost(r) && lost(cut[i])).length - none.filter((r, i) => lost(r) && !lost(cut[i])).length;
  const metrics = { residentDaysLoss: rd.known ? r3(rd.loss) : null, residentDaysLossCut: rd.known ? r3(rd.cut) : null, residentDaysLossOld: r3(rd.old), wonNone: none.filter(runWon).length, wonCut: cut.filter(runWon).length, windowedPairs: rd.known ? rd.windowed : null, lostMore: more, aliveLoss: r3(loss), lostNone: none.filter(lost).length, lostCut: cut.filter(lost).length };
  if (o.outcome) metrics.tableMore = none.filter((r, i) => runWon(r) && !runWon(cut[i])).length - none.filter((r, i) => !runWon(r) && runWon(cut[i])).length;
  if (!rd.known) return pending('runs without residentsByDay (recorded before 2026-12-23): a pair cannot be read over the same days', metrics);
  const metPeople = rd.loss >= t.residentDaysLossMin || more >= t.lostMoreMin;
  if (!o.outcome) return { met: metPeople, metrics };
  metrics.metPeople = metPeople;
  return { met: metPeople || metrics.tableMore >= t.lostMoreMin, metrics };
}

// ---- screen, then confirm ----
const jobKey = j => `${j.policy}|${j.arm}|${j.seed}|${j.days}`;
// Screen slips: met (per policy) in the baseline, missed now.
function screenSlips(report, base) {
  const out = [];
  for (const e of report.goals) {
    const b = ((base && base.goals) || []).find(x => x.id === e.id);
    if (!b) continue;
    for (const [pol, m] of Object.entries(b.perPolicy || {})) if (m.met && e.perPolicy[pol] && !e.perPolicy[pol].met) out.push({ id: e.id, pol });
  }
  return out;
}
// The confirmation seeds: their own block (goals.json confirm.seeds), never
// the screen's, never used for tuning.
const confirmSeeds = spec => spec.confirm.seeds;
// The confirmation runs a set of screen slips needs: the same goal, policy
// and arms, on the confirmation seeds only (a long-panel goal keeps its
// policy and days).
function confirmPlan(slips, spec, days, landing) {
  const jobs = new Map();
  for (const sl of slips) {
    const g = spec.goals.find(x => x.id === sl.id);
    if (!g) continue;
    const long = g.panel === 'long';
    for (const arm of g.arms) for (const seed of confirmSeeds(spec)) {
      const job = { policy: long ? spec.long.policy : sl.pol, arm, seed, days: long ? spec.long.days : days, landing: landing || 'fixed' };
      jobs.set(jobKey(job), job);
    }
  }
  return [...jobs.values()];
}
// Bots a goal names beside the one it is judged on (goals.json `beside`):
// measured when this eval runs them, else the last recorded figure. Never
// part of the verdict or the slip check.
function besideLines(g, entry) {
  return Object.keys(g.beside || {}).filter(p => p !== 'source').map(p => {
    const m = (entry.beside || {})[p];
    const now = m && !m.unknown ? (m.met ? 'at or above' : 'below') + ' it today ' + JSON.stringify(m.metrics) : 'below it when last recorded: ' + g.beside[p];
    return `${p}: ${now}`;
  });
}
// One goal's runs by arm for a policy over seeds (null when one is missing).
// With a landing, only runs that landed that way count (a fixed run is never
// read as a varied one, nor the reverse).
function gather(results, g, pol, seeds, days, landing) {
  const R = {};
  for (const arm of g.arms) {
    R[arm] = seeds.map(s => results.find(r => r && !r.error && r.policy === pol && r.arm === arm && r.seed === s && r.days === days && (!landing || landingMode(r) === landing)) || null);
    if (R[arm].some(x => !x)) return null;
  }
  return R;
}
function seededRandom(key) {
  let seed = crypto.createHash('sha256').update(key).digest().readUInt32LE(0);
  return () => { seed += 0x6D2B79F5; let t = seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
// Share of seed resamples (with replacement, the same draw for every arm, so
// paired arms stay paired) in which the goal is met. A goal's measure is not
// a per-seed mean, so the bootstrap re-measures the whole goal; "met in at
// most 10% of resamples" is the one-sided 90% interval of the measure lying
// wholly on the missed side of its threshold (for a compound rule, of every
// way to meet it).
function bootstrapMet(g, R, samples, key) {
  const n = R[g.arms[0]].length, rnd = seededRandom(key);
  let met = 0, counted = 0;
  for (let i = 0; i < samples; i++) {
    const idx = Array.from({ length: n }, () => Math.floor(rnd() * n));
    const S = {};
    for (const arm of g.arms) S[arm] = idx.map(k => R[arm][k]);
    let m;
    try { m = MEASURE[g.id](S, g); } catch (e) { continue; }
    counted++;
    if (m.met) met++;
  }
  return counted ? met / counted : null;
}
// The verdict on one screen slip, from its confirmation runs.
function judgeSlip(g, pol, R, confirmBaseEntry, spec, key) {
  const c = spec.confirm, m = MEASURE[g.id](R, g);
  const pMet = bootstrapMet(g, R, c.bootstrapSamples, key);
  const baseMet = !!(confirmBaseEntry && confirmBaseEntry.met);
  const confirmed = baseMet && !m.met && pMet != null && pMet <= 1 - c.confidence;
  // Met first: a goal met on the confirmation seeds is not a slip whatever
  // the baseline did, and saying so is the news.
  const why = confirmed ? `missed on ${R[g.arms[0]].length} confirmation seeds; met in ${Math.round(pMet * 1000) / 10}% of resamples`
    : m.met ? 'met on the confirmation seeds' + (baseMet ? '' : ' (the confirmation baseline missed it)')
    : !baseMet ? 'missed on the confirmation seeds, as in the confirmation baseline'
    : `missed on the confirmation seeds, but met in ${Math.round(pMet * 1000) / 10}% of resamples (interval reaches the threshold)`;
  return { id: g.id, policy: pol, verdict: confirmed ? 'confirmed' : 'not confirmed', why, confirmMet: m.met, metrics: m.metrics, pMet: r3(pMet), confirmBaselineMet: baseMet, confirmBaselineMetrics: confirmBaseEntry ? confirmBaseEntry.metrics : null };
}
// A confirmation baseline measured from saved runs (a base tree's
// runs.jsonl on the confirmation seeds), in the shape of
// goals-confirm-baseline.json; a goal whose runs are not all there has no
// entry, so its slips are unjudged, never passed.
function baselineFromRuns(runs, spec, days, landing) {
  const seeds = confirmSeeds(spec), goals = [];
  for (const g of spec.goals) {
    const long = g.panel === 'long', perPolicy = {};
    for (const pol of long ? [spec.long.policy] : (g.policies || spec.policies)) {
      const R = gather(runs, g, pol, seeds, long ? spec.long.days : days, landing || 'fixed');
      if (R) perPolicy[pol] = MEASURE[g.id](R, g);
    }
    goals.push({ id: g.id, perPolicy });
  }
  return { seeds, days, landing: landing || 'fixed', source: 'measured from saved runs', goals };
}
const readRuns = f => fs.readFileSync(path.resolve(f), 'utf8').trim().split(/\r?\n/).filter(Boolean).map(l => JSON.parse(l));
// Exit for the slip check: only a confirmed slip fails.
function exitCode(verdicts) { return verdicts.some(v => v.verdict === 'confirmed') ? 1 : 0; }

// Runs a list of jobs. A job found among saved runs is reused; with --from
// (only saved runs) a missing one is an error, otherwise it is run.
async function runJobs(list, par, saved, from, t0, reuse) {
  const find = (pool, j) => pool && pool.find(r => !r.error && r.policy === j.policy && r.arm === j.arm && r.seed === j.seed && r.days === j.days && landingMode(r) === (j.landing || 'fixed'));
  const results = list.map(j => find(reuse, j) || (saved && find(saved, j)) || null);
  if (reuse) console.log(`  ${list.filter(j => find(reuse, j)).length} of ${list.length} runs reused from --confirm-runs`);
  if (saved) return results.map((r, i) => r || Object.assign({}, list[i], { error: 'not in ' + from }));
  const todo = results.map((r, i) => r ? -1 : i).filter(i => i >= 0);
  if (!todo.length) return results;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'goals-'));
  let next = 0, done = 0;
  await Promise.all(Array.from({ length: Math.min(par, todo.length) }, async () => {
    while (next < todo.length) { const i = todo[next++]; results[i] = await runProbe(list[i], tmp); if (++done % 20 === 0) console.log(`  ${done}/${todo.length} runs, ${Math.round((Date.now() - t0) / 1000)}s`); }
  }));
  fs.rmSync(tmp, { recursive: true, force: true });
  return results;
}
// A run's landing mode (runs saved before landings were read are fixed).
function landingMode(r) { return (r && r.start && r.start.mode) || 'fixed'; }
// The goals' runs by start season and by start region (arm 'none' only, one
// row per policy and seed): Havens lost, runs won, mean last day, lean days.
function byLanding(results) {
  const out = {};
  for (const r of results) {
    if (!r || r.error || r.arm !== 'none') continue;
    const P = out[r.policy] = out[r.policy] || { season: {}, region: {} };
    for (const [k, v] of [['season', (r.start || {}).season || '?'], ['region', (r.start || {}).region || '?']]) {
      const c = P[k][v] = P[k][v] || { runs: 0, lost: 0, won: 0, dayTotal: 0, leanRuns: 0 };
      c.runs++; if (r.communityLost) c.lost++; if (runWon(r)) c.won++; c.dayTotal += r.day || 0; if ((r.leanDays || 0) > 0) c.leanRuns++;
    }
  }
  for (const P of Object.values(out)) for (const k of ['season', 'region']) for (const c of Object.values(P[k])) { c.meanDay = Math.round(c.dayTotal / c.runs); delete c.dayTotal; }
  return out;
}
// A mutant of the eval itself can be judged on saved runs; one of the game
// cannot (the saved runs were made without it).
function mutantTouchesGame() {
  if (!process.env.SIM_MUTANT) return false;
  let edits;
  try { edits = [].concat(JSON.parse(fs.readFileSync(process.env.SIM_MUTANT, 'utf8'))); } catch (e) { return true; }
  return edits.some(e => !/^scripts\/goals-eval\.js$/.test(String(e.file || '').replace(/\\/g, '/')));
}

function runProbe(job, tmp) {
  return new Promise(resolve => {
    const out = path.join(tmp, `${job.policy}-${job.arm}-${job.seed}-${job.days}.json`);
    const env = Object.assign({}, process.env, { SEED: String(job.seed), POLICY: job.policy, DAYS: String(job.days), ARM: job.arm, OUT: out, SIM_LANDING: job.landing || process.env.SIM_LANDING || 'varied' });
    const child = spawn(process.execPath, [path.join(__dirname, 'goals-probe.js')], { cwd: ROOT, env, stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    child.stderr.on('data', d => { err += d; if (err.length > 100000) err = err.slice(-50000); });
    child.on('close', code => {
      // A mutant that never loaded proves nothing; pass the marker up for mutation.js.
      for (const line of err.split(/\r?\n/)) if (/^\[mutant\] (applied|INVALID)/.test(line) && !seenMarker.has(line)) { seenMarker.add(line); process.stderr.write(line + '\n'); }
      if (code === 97) { process.exit(97); }
      if (code !== 0 || !fs.existsSync(out)) return resolve({ ...job, error: 'probe exit ' + code + ': ' + err.split(/\r?\n/).filter(Boolean).slice(-2).join(' | ') });
      const run = Object.assign(JSON.parse(fs.readFileSync(out, 'utf8')), { job });
      // A run asked to land varied that says it landed fixed (or says nothing)
      // is not a varied run: an error, never silently counted.
      if (job.landing && landingMode(run) !== job.landing) return resolve({ ...job, error: `asked for ${job.landing} landing, the run landed ${landingMode(run)}` });
      resolve(run);
    });
  });
}
const seenMarker = new Set();

const USAGE = `Usage:
  node scripts/goals-eval.js [--goal <id>[,<id>]] [--n <seeds>] [--seeds a,b]
       [--policies capable,playloop] [--par N] [--days N] [--out <dir>] [--strict]
       [--baseline <file>] [--write-baseline] [--from <runs.jsonl>]
       [--confirm-baseline <file.json|runs.jsonl>] [--confirm-runs <runs.jsonl>[,..]]
       [--no-confirm]
       [--write-confirm-baseline --reference <what the game is>]
       [--landing fixed|varied]`;
async function main(argv) {
  if (argv) args = argv;
  const flagStop = require('./lib/cli-flags').checkFlags(args, { values: ['--goal', '--n', '--seeds', '--policies', '--par', '--days', '--out', '--baseline', '--from', '--confirm-baseline', '--confirm-runs', '--reference', '--landing'], switches: ['--strict', '--write-baseline', '--no-confirm', '--write-confirm-baseline'] }, USAGE);
  if (flagStop != null) return flagStop;
  const pick = opt('--goal', null);
  const goals = pick ? SPEC.goals.filter(g => pick.split(',').includes(g.id)) : SPEC.goals;
  if (!goals.length) { console.error('no goal ' + pick); return 2; }
  const writeConfirm = has('--write-confirm-baseline');
  if (writeConfirm && (opt('--seeds', null) || opt('--n', null) || opt('--goal', null) || opt('--policies', null))) { console.error('the confirmation baseline covers every goal and policy on the confirmation seeds'); return 2; }
  const seeds = writeConfirm ? SPEC.confirm.seeds.slice() : opt('--seeds', null) ? opt('--seeds').split(',').map(Number) : SPEC.seeds.slice(0, Number(opt('--n', SPEC.seeds.length)));
  const policies = opt('--policies', null) ? opt('--policies').split(',') : SPEC.policies;
  const par = Math.max(1, Number(opt('--par', Math.max(1, Math.min(8, os.cpus().length - 1)))));
  const days = Number(opt('--days', SPEC.days));
  // Varied by default (Steve, 2026-12-18: "Sims should vary."); --landing
  // fixed (or SIM_LANDING=fixed) for A/B against the old fixed landing.
  const landing = opt('--landing', process.env.SIM_LANDING || 'varied');
  if (!/^(fixed|varied)$/.test(landing)) { console.error('--landing must be fixed or varied'); return 2; }
  // Children inherit it (runProbe copies process.env).
  process.env.SIM_LANDING = landing;
  const longSeeds = writeConfirm ? SPEC.confirm.seeds.slice() : SPEC.seeds.slice(0, Math.min(SPEC.long.seeds, seeds.length));
  const jobs = new Map();
  for (const g of goals) {
    if (g.panel === 'long') { for (const s of longSeeds) jobs.set(`${SPEC.long.policy}|none|${s}|${SPEC.long.days}`, { policy: SPEC.long.policy, arm: 'none', seed: s, days: SPEC.long.days, landing }); continue; }
    for (const pol of [...(g.policies || policies), ...Object.keys(g.beside || {})].filter(p => policies.includes(p))) for (const arm of g.arms.filter(a => armPlayed(pol, a))) for (const s of seeds) jobs.set(`${pol}|${arm}|${s}|${days}`, { policy: pol, arm, seed: s, days, landing });
  }
  const list = [...jobs.values()];
  const t0 = Date.now();
  console.log(`goals: ${goals.length} goals, ${list.length} runs, par ${par}, ${landing} landing${process.env.SIM_MUTANT ? ', mutant ' + process.env.SIM_MUTANT : ''}`);
  // --from <runs.jsonl>: measure saved runs again (a measure change) instead
  // of running them. Never with a mutant, never to write a baseline unless
  // every run the goals need is there.
  const from = opt('--from', null);
  if ((from || opt('--confirm-runs', null)) && mutantTouchesGame()) { console.error('--from and --confirm-runs reuse saved runs; they cannot apply a mutant of the game'); return 2; }
  const saved = from ? fs.readFileSync(path.resolve(from), 'utf8').trim().split(/\r?\n/).filter(Boolean).map(l => JSON.parse(l)) : null;
  const results = await runJobs(list, par, saved, from, t0);
  const errors = results.filter(r => r.error);
  const get = (pol, arm, d) => seeds.map(s => results.find(r => !r.error && r.policy === pol && r.arm === arm && r.seed === s && r.days === d && landingMode(r) === landing) || null);
  const report = { schemaVersion: 1, source: from ? 'runs from ' + path.basename(path.dirname(path.resolve(from))) : sourceHash(), mutant: process.env.SIM_MUTANT ? path.basename(process.env.SIM_MUTANT) : null,
    seeds, days, policies, landing, node: process.version, at: new Date().toISOString(), errors: errors.map(e => `${e.policy}/${e.arm}/${e.seed}: ${e.error}`), goals: [] };
  for (const g of goals) {
    const entry = { id: g.id, steve: g.steve, thresholdBy: g.thresholdBy, ledger: g.ledger, perPolicy: {} };
    const pols = g.panel === 'long' ? [SPEC.long.policy] : (g.policies || policies).filter(p => policies.includes(p));
    for (const pol of pols) {
      const R = {};
      let missing = 0;
      for (const arm of g.arms) {
        // An arm the policy plays itself (fightaverse, nofood) and does not
        // play yet: never run, left out of R; the measure reads it unknown.
        if (!armPlayed(pol, arm)) continue;
        R[arm] = g.panel === 'long' ? longSeeds.map(s => results.find(r => !r.error && r.policy === pol && r.arm === arm && r.seed === s && r.days === SPEC.long.days && landingMode(r) === landing) || null) : get(pol, arm, days);
        missing += R[arm].filter(x => !x).length;
      }
      if (missing) { entry.perPolicy[pol] = { met: false, unknown: true, note: `${missing} runs missing (errors)` }; continue; }
      try { entry.perPolicy[pol] = MEASURE[g.id](R, g); }
      catch (e) { entry.perPolicy[pol] = { met: false, unknown: true, note: 'measure failed: ' + e.message }; }
    }
    for (const pol of Object.keys(g.beside || {}).filter(p => policies.includes(p))) {
      const R = Object.fromEntries(g.arms.map(arm => [arm, get(pol, arm, days)]));
      if (Object.values(R).some(rs => rs.some(x => !x))) continue;
      (entry.beside = entry.beside || {})[pol] = MEASURE[g.id](R, g);
    }
    entry.met = Object.values(entry.perPolicy).length > 0 && Object.values(entry.perPolicy).every(p => p.met);
    report.goals.push(entry);
  }
  // ---- print
  console.log(`\n${'goal'.padEnd(28)} ${'met'.padEnd(5)} by policy`);
  for (const e of report.goals) console.log(`${e.id.padEnd(28)} ${(e.met ? 'yes' : Object.values(e.perPolicy).length && Object.values(e.perPolicy).every(p => p.unknown) ? '?' : 'NO').padEnd(5)} ${Object.entries(e.perPolicy).map(([p, m]) => `${p}:${m.met ? 'yes' : m.unknown ? 'unknown' : 'no'} ${m.unknown && m.note ? '(' + m.note + ') ' : ''}${JSON.stringify(m.metrics || m.note)}`).join('  ')}`);
  for (const e of report.goals) { const g = goals.find(x => x.id === e.id); if (g.beside) console.log(`\n${e.id}, beside the verdict (not judged):\n  ` + besideLines(g, e).join('\n  ') + `\n  recorded from ${g.beside.source}`); }
  if (errors.length) console.log(`\n${errors.length} runs failed:\n  ` + report.errors.slice(0, 10).join('\n  '));
  report.byLanding = byLanding(results);
  if (landing === 'varied') {
    console.log('\nVaried landing, by start season and region (arm none): runs, Havens lost, won, mean last day, runs with a lean day');
    for (const [pol, P] of Object.entries(report.byLanding)) for (const k of ['season', 'region']) console.log(`  ${pol} by ${k}: ` + Object.entries(P[k]).sort((a, b) => b[1].runs - a[1].runs).map(([v, c]) => `${v} ${c.runs} (lost ${c.lost}, won ${c.won}, day ${c.meanDay}, lean ${c.leanRuns})`).join('; '));
  }
  // ---- baseline comparison: the screen
  // Each landing has its own baselines: a varied run is judged against the
  // reference measured under varied landing, a fixed one against the old
  // fixed reference (EVALUATION.md, Goals).
  const baseFile = landing === 'fixed' ? 'scripts/goals-baseline.json' : 'scripts/goals-baseline-varied.json';
  const confirmFile = landing === 'fixed' ? 'scripts/goals-confirm-baseline.json' : 'scripts/goals-confirm-baseline-varied.json';
  const basePath = path.resolve(ROOT, opt('--baseline', baseFile));
  let slipped = [], screen = [], verdicts = [], unjudged = null, confirmResults = [];
  if (!writeConfirm && fs.existsSync(basePath) && !has('--write-baseline')) {
    const base = JSON.parse(fs.readFileSync(basePath, 'utf8'));
    const comparable = JSON.stringify(base.seeds) === JSON.stringify(seeds) && base.days === days && (base.landing || 'fixed') === landing;
    if (!comparable) console.log('\nbaseline not comparable (different seeds, days or landing): no slip check');
    else screen = screenSlips(report, base);
    report.screenSlips = screen.map(x => `${x.id} (${x.pol})`);
    if (screen.length) console.log('\nMISSED on the screen, met in the baseline: ' + report.screenSlips.join(', '));
  }
  // ---- the confirmation run
  if (screen.length && !has('--no-confirm')) {
    // The confirmation baseline: the reference (goals-confirm-baseline.json),
    // or a base tree's saved runs on the confirmation seeds (a .jsonl), to
    // judge a change against its own base.
    const cbPath = path.resolve(ROOT, opt('--confirm-baseline', confirmFile));
    const cb = !fs.existsSync(cbPath) ? null : /\.jsonl$/.test(cbPath) ? baselineFromRuns(readRuns(cbPath), SPEC, days, landing) : JSON.parse(fs.readFileSync(cbPath, 'utf8'));
    // --confirm-runs <runs.jsonl>[,...]: confirmation runs already made on
    // this tree (an earlier --out, a sibling's 64-seed run) are reused.
    const reuse = opt('--confirm-runs', null) ? opt('--confirm-runs').split(',').flatMap(readRuns) : null;
    const cbOk = cb && JSON.stringify(cb.seeds) === JSON.stringify(confirmSeeds(SPEC)) && cb.days === days && (cb.landing || 'fixed') === landing;
    const plan = confirmPlan(screen, SPEC, days, landing);
    if (!cbOk) unjudged = 'no comparable confirmation baseline at ' + path.relative(ROOT, cbPath);
    else {
      console.log(`\nconfirming on ${confirmSeeds(SPEC).length} confirmation seeds: ${plan.length} runs`);
      const cres = await runJobs(plan, par, saved, from, Date.now(), reuse);
      confirmResults = cres;
      const cerr = cres.filter(r => r.error);
      if (cerr.length) { unjudged = cerr.length + ' confirmation runs failed'; report.errors.push(...cerr.map(e => `confirm ${e.policy}/${e.arm}/${e.seed}: ${e.error}`)); }
      for (const sl of screen) {
        const g = SPEC.goals.find(x => x.id === sl.id), long = g.panel === 'long';
        const R = gather(cres, g, long ? SPEC.long.policy : sl.pol, confirmSeeds(SPEC), long ? SPEC.long.days : days, landing);
        const be = ((cb.goals || []).find(x => x.id === sl.id) || { perPolicy: {} }).perPolicy[sl.pol];
        if (!R) { verdicts.push({ id: sl.id, policy: sl.pol, verdict: 'unjudged', why: 'confirmation runs missing' }); unjudged = unjudged || 'confirmation runs missing'; continue; }
        if (!be) { verdicts.push({ id: sl.id, policy: sl.pol, verdict: 'unjudged', why: 'the confirmation baseline has no measure for it' }); unjudged = unjudged || 'the confirmation baseline has no measure for ' + sl.id + ' (' + sl.pol + ')'; continue; }
        verdicts.push(judgeSlip(g, sl.pol, R, be, SPEC, `${sl.id}|${sl.pol}`));
      }
      if (has('--out')) report.confirmRuns = cres.length;
    }
    report.confirmation = { seeds: confirmSeeds(SPEC), verdicts, unjudged };
    for (const sl of screen) {
      const v = verdicts.find(x => x.id === sl.id && x.policy === sl.pol);
      const e = report.goals.find(x => x.id === sl.id);
      console.log(`  ${(sl.id + ' (' + sl.pol + ')').padEnd(38)} screen ${JSON.stringify(e.perPolicy[sl.pol].metrics || e.perPolicy[sl.pol].note)}`);
      if (v && v.metrics) console.log(`  ${''.padEnd(38)} confirm ${JSON.stringify(v.metrics)} met in ${v.pMet == null ? '?' : Math.round(v.pMet * 1000) / 10}% of resamples; confirmation baseline ${v.confirmBaselineMet ? 'met' : 'not met'}`);
      console.log(`  ${''.padEnd(38)} -> ${v ? (v.verdict === 'confirmed' ? 'SLIPPED (confirmed)' : v.verdict) + ': ' + v.why : 'unjudged: ' + unjudged}`);
    }
    slipped = verdicts.filter(v => v.verdict === 'confirmed').map(v => `${v.id} (${v.policy})`);
    if (unjudged) console.log('\nscreen slips not judged: ' + unjudged);
  } else if (screen.length) { unjudged = '--no-confirm'; }
  report.slipped = slipped;
  if (slipped.length) console.log('\nSLIPPED since the baseline (confirmed): ' + slipped.join(', '));
  const outDir = opt('--out', null);
  if (outDir) {
    fs.mkdirSync(path.resolve(outDir), { recursive: true });
    fs.writeFileSync(path.join(path.resolve(outDir), 'goals-report.json'), JSON.stringify(report, null, 1));
    fs.writeFileSync(path.join(path.resolve(outDir), 'goals-report.md'), markdown(report));
    // The raw runs, screen and confirmation, for audits that ask more than
    // the goals do and for reuse (--from, --confirm-runs).
    fs.writeFileSync(path.join(path.resolve(outDir), 'runs.jsonl'), results.concat(confirmResults).map(r => JSON.stringify(r)).join('\n') + '\n');
  }
  if (has('--write-baseline')) {
    if (process.env.SIM_MUTANT) { console.error('refusing to write a baseline under a mutant'); return 2; }
    if (errors.length) { console.error('refusing to write a baseline with failed runs'); return 2; }
    if (opt('--reference', null)) report.reference = opt('--reference');
    fs.writeFileSync(basePath, JSON.stringify(report, null, 1) + '\n');
    console.log('baseline written: ' + path.relative(ROOT, basePath));
  }
  // Written once, from the game the screen baseline came from (EVALUATION.md).
  if (writeConfirm) {
    const cbPath = path.resolve(ROOT, opt('--confirm-baseline', confirmFile));
    if (process.env.SIM_MUTANT) { console.error('refusing to write a baseline under a mutant'); return 2; }
    if (errors.length) { console.error('refusing to write a baseline with failed runs'); return 2; }
    if (fs.existsSync(cbPath)) { console.error('the confirmation baseline is written once; it exists: ' + path.relative(ROOT, cbPath)); return 2; }
    if (!opt('--reference', null)) { console.error('--reference <the game this baseline is> is required'); return 2; }
    report.reference = opt('--reference');
    report.longSeeds = longSeeds;
    fs.writeFileSync(cbPath, JSON.stringify(report, null, 1) + '\n');
    console.log('confirmation baseline written: ' + cbPath);
  }
  console.log(`\n${Math.round((Date.now() - t0) / 1000)}s`);
  if (has('--strict')) return report.goals.every(e => e.met) ? 0 : 1;
  if (unjudged && !verdicts.some(v => v.verdict === 'confirmed')) return 2;
  return exitCode(verdicts);
}

function markdown(r) {
  const rows = r.goals.map(e => `| ${e.id} | ${e.met ? 'met' : Object.values(e.perPolicy).length && Object.values(e.perPolicy).every(p => p.unknown) ? 'unknown' : '**not met**'} | ${e.thresholdBy} | ${e.ledger || ''} | ${Object.entries(e.perPolicy).map(([p, m]) => `${p}: ${m.met ? 'met' : m.unknown ? 'unknown' + (m.note ? ' (' + m.note + ')' : '') : 'not met'} ${'`'}${JSON.stringify(m.metrics || m.note)}${'`'}`).join('<br>')} |`);
  return `# Goals eval\n\nSource ${r.source}, seeds ${r.seeds.join(', ')}, ${r.days} days, ${r.landing || 'fixed'} landing, ${r.at}.\n\n| goal | verdict | threshold by | ledger | measures |\n|---|---|---|---|---|\n${rows.join('\n')}\n` + (r.errors.length ? `\nFailed runs:\n\n${r.errors.map(x => '- ' + x).join('\n')}\n` : '') + (r.screenSlips && r.screenSlips.length ? `\nMissed on the screen, met in the baseline: ${r.screenSlips.join(', ')}\n` : '') + (r.confirmation ? `\nConfirmation (${r.confirmation.seeds.length} seeds): ${r.confirmation.verdicts.map(v => `${v.id} (${v.policy}) ${v.verdict}${v.why ? ': ' + v.why : ''}`).join('; ')}${r.confirmation.unjudged ? '; not judged: ' + r.confirmation.unjudged : ''}\n` : '') + (r.slipped && r.slipped.length ? `\nSlipped since baseline (confirmed): ${r.slipped.join(', ')}\n` : '');
}

if (require.main === module) main().then(c => process.exit(c), e => { console.error(e && e.stack || e); process.exit(2); });
module.exports = { besideLines, pairWindow, pairRd, pairWindowHeld, pairRdHeld, armPlayed, byLanding, landingMode, MEASURE, spearman, sourceHash, screenSlips, confirmSeeds, confirmPlan, gather, bootstrapMet, judgeSlip, baselineFromRuns, exitCode, main };
