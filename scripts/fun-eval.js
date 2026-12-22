#!/usr/bin/env node
'use strict';
// fun-eval.js: the laws of fun and replayability, read off whole runs
// (docs/FUN-LAWS.md). Steve 2026-12-17: "i want us to get to the point where
// youu are polishing the game almost entirel via sim and math bassedd on some
// empirial laws of fun and replayability."
//
// Three arms, each a fixed list of (policy, seed, setting) runs, one run per
// process (scripts/fun-probe.js), at most 3 at once:
//   panel   SEEDS x POLICIES x LANDINGS (default varied: Steve 2026-12-18,
//           "Sims should vary."; LANDINGS=fixed,varied for both), to game day DAYS
//           (a harness day can be two game days on the play loop). Every
//           law is read off these runs; the observer never changes them.
//   dice    DICE_SEEDS x POLICIES x DICE_STREAMS, at the first of LANDINGS: the same
//           world and the same player, with the dice drawn differently
//           after the start (DICE_BURN). With the panel's own run as stream
//           0, the spread inside a seed is what the dice alone decide.
//   branch  BRANCH_SEEDS x BRANCH_DAYS, at the first of LANDINGS: at the first decision
//           of a type on or after the day, each option in turn (the kind of
//           day and the answer to a monster for the play loop, the System
//           offer for both bots), HORIZON days on; plus one run that keeps
//           the policy's own choices with fresh dice from that day (the noise
//           floor). Is any option always best, or always worst?
//
//   OUT=D:/owtmp/<fresh> node scripts/fun-eval.js [--arms panel,dice,branch]
//   node scripts/fun-eval.js --analyze <dir>       (re-read a finished run)
// Raw runs go to <OUT>/raw/<arm>/; a run already on disk is reused, so an
// interrupted eval resumes. <OUT>/summary.json holds every law's reading and
// <OUT>/report.txt the plain report. Raw output stays outside the repo.
// The goal seeds (5001-5016) and confirmation seeds (50101-50164) are
// refused: never tune on them.
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const FL = require('./lib/fun-laws');
const { parseSeeds } = require('./scorecard');

const HOLDOUT = (s) => (s >= 5001 && s <= 5016) || (s >= 50101 && s <= 50164);
const MAX_JOBS = 3;

function config(env = process.env) {
  const list = (v, d) => String(v || d).split(',').map(x => x.trim()).filter(Boolean);
  const c = {
    seeds: parseSeeds(env.SEEDS || '33001-33016'),
    policies: list(env.POLICIES, 'capable,playloop,naive'),
    landings: list(env.LANDINGS, 'varied'),
    days: Number(env.DAYS || 150),
    diceSeeds: parseSeeds(env.DICE_SEEDS || '33001-33008'),
    diceStreams: Number(env.DICE_STREAMS || 2),
    branchSeeds: parseSeeds(env.BRANCH_SEEDS || '33001-33006'),
    branchDays: list(env.BRANCH_DAYS, '10,35').map(Number),
    horizon: Number(env.HORIZON || 10),
    branchPolicies: list(env.BRANCH_POLICIES, 'playloop,capable'),
    jobs: Math.min(MAX_JOBS, Number(env.JOBS || MAX_JOBS)),
    timeout: Number(env.CASE_TIMEOUT_SECONDS || 1800),
  };
  const bad = [].concat(c.seeds, c.diceSeeds, c.branchSeeds).filter(HOLDOUT);
  if (bad.length) throw Error('goal and confirmation seeds are holdouts, never tuned on: ' + [...new Set(bad)].join(','));
  for (const s of c.diceSeeds.concat(c.branchSeeds)) if (!c.seeds.includes(s)) throw Error('dice and branch seeds must be panel seeds (the panel run is their stream 0 and own choice): ' + s);
  for (const l of c.landings) if (l !== 'fixed' && l !== 'varied') throw Error('LANDINGS are fixed and/or varied: ' + l);
  // The dice and branch arms land as the first panel landing: the panel run
  // of that seed and landing is their stream 0 and own choice.
  c.armLanding = c.landings[0];
  return c;
}

// The cases of each arm: {arm, name, env}.
const KINDS = ['forage', 'hunt', 'explore', 'visit', 'tend'];
function cases(c, arms) {
  const out = [];
  const add = (arm, name, env) => out.push({ arm, name, env });
  if (arms.includes('panel')) for (const seed of c.seeds) for (const policy of c.policies) for (const landing of c.landings)
    add('panel', `${policy}-${landing}-${seed}`, { SEED: seed, POLICY: policy, DAYS: c.days, STOP_DAY: c.days, SIM_LANDING: landing });
  if (arms.includes('dice')) for (const seed of c.diceSeeds) for (const policy of c.policies) for (let r = 1; r <= c.diceStreams; r++)
    add('dice', `${policy}-dice${r}-${seed}`, { SEED: seed, POLICY: policy, DAYS: c.days, STOP_DAY: c.days, SIM_LANDING: c.armLanding, DICE_BURN: 1009 * r });
  if (arms.includes('branch')) for (const seed of c.branchSeeds) for (const D of c.branchDays) for (const policy of c.branchPolicies) {
    const stop = D + c.horizon + 15;
    const base = { SEED: seed, POLICY: policy, DAYS: stop, SIM_LANDING: c.armLanding, STOP_DAY: stop };
    const tag = `${policy}-${seed}-D${D}`;
    add('branch', `${tag}-noise`, Object.assign({ DICE_BURN: 997, DICE_AT: D }, base));
    for (let r = 0; r < 3; r++) add('branch', `${tag}-offer-rank${r}`, Object.assign({ BRANCH_OFFER: `${D}:${r}` }, base));
    if (policy === 'playloop') {
      for (const k of KINDS) add('branch', `${tag}-day-${k}`, Object.assign({ PLAYLOOP_FORCE_KIND: `${D}:${k}` }, base));
      for (const k of ['strike', 'leave']) add('branch', `${tag}-standoff-${k}`, Object.assign({ PLAYLOOP_FORCE_STANDOFF: `${D}:${k}` }, base));
    }
  }
  return out;
}

function runCases(list, out, c) {
  const queue = list.filter(k => !fs.existsSync(path.join(out, 'raw', k.arm, k.name + '.json')));
  let running = 0, done = 0, failed = 0;
  const total = queue.length;
  return new Promise((resolve) => {
    if (!total) return resolve({ total, failed });
    const next = () => {
      while (running < c.jobs && queue.length) {
        const job = queue.shift();
        const dir = path.join(out, 'raw', job.arm);
        fs.mkdirSync(dir, { recursive: true });
        const file = path.join(dir, job.name + '.json');
        running++;
        const env = Object.assign({}, process.env, { OUT: file + '.part' });
        for (const k of ['SIM_LANDING', 'DICE_BURN', 'DICE_AT', 'BRANCH_OFFER', 'STOP_DAY', 'PLAYLOOP_FORCE_KIND', 'PLAYLOOP_FORCE_STANDOFF']) delete env[k];
        for (const [k, v] of Object.entries(job.env)) env[k] = String(v);
        const child = cp.spawn(process.execPath, [path.join(__dirname, 'fun-probe.js')], { env, stdio: ['ignore', 'ignore', 'pipe'] });
        let err = '';
        child.stderr.on('data', d => { err = (err + d).slice(-2000); });
        const timer = setTimeout(() => child.kill(), c.timeout * 1000);
        child.on('exit', (code) => {
          clearTimeout(timer);
          running--; done++;
          if (code === 0 && fs.existsSync(file + '.part')) fs.renameSync(file + '.part', file);
          else { failed++; fs.writeFileSync(path.join(dir, job.name + '.error.txt'), 'exit ' + code + '\n' + err); }
          process.stderr.write(`[fun-eval] ${done}/${total} ${job.arm} ${job.name} ${code === 0 ? 'ok' : 'FAILED'}\n`);
          if (!queue.length && !running) resolve({ total, failed }); else next();
        });
      }
    };
    next();
  });
}

function loadArm(dir, arm) {
  const d = path.join(dir, 'raw', arm);
  if (!fs.existsSync(d)) return [];
  return fs.readdirSync(d).filter(f => /\.json$/.test(f)).sort().map(f => Object.assign(JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')), { _name: f.replace(/\.json$/, '') }));
}

async function main(argv = process.argv.slice(2)) {
  const opt = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null; };
  let dir = opt('--analyze');
  let c = null;
  if (!dir) {
    dir = process.env.OUT;
    if (!dir || /^</.test(dir)) throw Error('OUT=<fresh directory outside the repo> is required');
    c = config();
    const arms = (opt('--arms') || 'panel,dice,branch').split(',');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'config.json'), JSON.stringify(Object.assign({ arms, at: new Date().toISOString() }, c), null, 1));
    // the panel first: every law reads it, and the other arms compare against it
    for (const arm of ['panel', 'dice', 'branch'].filter(a => arms.includes(a))) {
      const r = await runCases(cases(c, [arm]), dir, c);
      if (r.failed) console.error(`[fun-eval] ${arm}: ${r.failed} of ${r.total} runs failed; see ${path.join(dir, 'raw', arm)}/*.error.txt`);
    }
  }
  const cfg = fs.existsSync(path.join(dir, 'config.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'config.json'), 'utf8')) : {};
  const S = FL.analyze({ panel: loadArm(dir, 'panel'), dice: loadArm(dir, 'dice'), branch: loadArm(dir, 'branch') }, { horizon: cfg.horizon || 10 });
  S.config = cfg;
  fs.writeFileSync(path.join(dir, 'summary.json'), JSON.stringify(S));
  const text = FL.report(S);
  fs.writeFileSync(path.join(dir, 'report.txt'), text + '\n');
  console.log(text);
}

module.exports = { config, cases, HOLDOUT };
if (require.main === module) main().catch(e => { console.error(e && e.stack || e); process.exitCode = 1; });
