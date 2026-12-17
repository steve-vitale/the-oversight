#!/usr/bin/env node
// buildseek-search.js: the broken-build search (w14, 2026-12-17). Steve:
// "i want to hear aout all the cool builds that break game in ways i never
// onssidered." A quality-diversity search (MAP-Elites) over build plans
// (lib/build-space.js), each plan played by policies/buildseek.js on the
// play loop, one seed per child process (scripts/buildseek-probe.js), at
// most 3 at a time (the machine is shared). The exploit detector
// (lib/exploit-detector.js) runs on every run.
//
//   archive    one elite per cell: god path x style (fighter, gatherer,
//              social), the plan with the best power score in it
//   power      win, class and godhood (and how early), fight dominance
//              (damage dealt per HP lost, fights won without a scratch),
//              kcal independence (food made against food eaten and burned
//              on abilities), Haven kept, pantry trend
//   loop       reference first (the play-loop bot's own choices), then one
//              plan per god path, then: pick a random elite, mutate one or
//              two genes, play it on the screen seeds, keep it if it beats
//              its cell's elite
//   confirm    --confirm N: the N most powerful elites and the most flagged
//              plans again on --confirm-seeds, beside the reference plan and
//              the reference bots (playloop, capable) on the same seeds
//
// Usage: node scripts/buildseek-search.js [--budget 60] [--days 70]
//   [--seeds 9401,9402] [--par 3] [--out D:/owtmp/w14/search] [--rng 1]
//   [--confirm 6 --confirm-seeds 9411,9412,9413,9414] [--budget 0 to confirm only]
// Raw runs go to --out (outside the repo). Never the goal seeds 5001-5016
// or the confirmation seeds 50101-50164.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const BS = require('./lib/build-space');

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const FORBIDDEN = s => (s >= 5001 && s <= 5016) || (s >= 50101 && s <= 50164);

function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const mean = a => a.length ? a.reduce((t, x) => t + x, 0) / a.length : 0;
const r2 = x => Math.round(x * 100) / 100;

// ---- one plan's power, over its runs ----
function power(runs) {
  const ok = runs.filter(r => r && !r.error);
  if (!ok.length) return null;
  const m = f => mean(ok.map(f));
  const days = m(r => r.days);
  const win = m(r => r.won ? 1 : 0);
  const cls = m(r => r.class ? 1 : 0);
  const god = m(r => r.gods && r.gods.length ? 1 : 0);
  const early = m(r => r.classDay != null ? Math.max(0, 1 - (r.classDay - 10) / Math.max(1, days)) : 0);
  const dom = m(r => r.fights.dealt / Math.max(10, r.fights.taken));
  const clean = m(r => r.detector.fights ? r.detector.fightsNoLoss / r.detector.fights : 0);
  const skip = m(r => r.food.made / Math.max(200, r.food.eaten + r.food.abilityKcal));
  const fed = m(r => r.detector.days ? 1 - r.detector.lowBellyDays / r.detector.days : 0);
  const haven = m(r => !r.villageLost && r.roster >= Math.max(1, r.roster0 * 0.75) ? 1 : 0);
  const alive = m(r => r.playerDead ? 0 : 1);
  const pantry = m(r => Math.max(-1, Math.min(1, (r.pantryEnd - r.pantry0) / Math.max(5000, r.pantry0))));
  const score = 40 * win + 12 * cls + 25 * god + 6 * early + 8 * Math.min(1, dom / 4) + 4 * clean + 8 * Math.min(1, skip) + 4 * fed + 10 * haven + 6 * alive + 3 * pantry;
  const flags = {};
  for (const r of ok) for (const f of r.detector.flags) { const k = f.kind + ':' + f.key; flags[k] = (flags[k] || 0) + 1; }
  return { score: r2(score), n: ok.length, win: r2(win), cls: r2(cls), god: r2(god), early: r2(early), dom: r2(dom), clean: r2(clean), skip: r2(skip), fed: r2(fed), haven: r2(haven), alive: r2(alive), pantry: r2(pantry), flags };
}

// ---- the child processes ----
function runProbe(plan, seed, days, outDir, policyName) {
  return new Promise(resolve => {
    const file = path.join(outDir, 'runs', `${policyName ? 'policy-' + policyName : BS.planId(plan)}-${seed}-${days}.json`);
    if (fs.existsSync(file)) { try { return resolve(JSON.parse(fs.readFileSync(file, 'utf8'))); } catch (e) { console.warn('cached run unreadable, rerunning: ' + file); } }
    const env = Object.assign({}, process.env, { SEED: String(seed), DAYS: String(days), PLAN: JSON.stringify(plan), OUT: file, POLICY: policyName || 'buildseek' });
    const child = spawn(process.execPath, [path.join(__dirname, 'buildseek-probe.js')], { cwd: path.join(__dirname, '..'), env, stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    child.stderr.on('data', d => { err += d; if (err.length > 20000) err = err.slice(-10000); });
    child.on('close', code => {
      if (code !== 0 || !fs.existsSync(file)) return resolve({ error: 'exit ' + code + ': ' + err.split(/\r?\n/).filter(l => l && !/^\[/.test(l)).slice(-2).join(' | '), seed, plan });
      try { resolve(JSON.parse(fs.readFileSync(file, 'utf8'))); } catch (e) { resolve({ error: 'unreadable: ' + e.message, seed, plan }); }
    });
  });
}
function pool(par) {
  let active = 0; const queue = [];
  const next = () => { while (active < par && queue.length) { const { fn, res } = queue.shift(); active++; fn().then(v => { active--; res(v); next(); }); } };
  return fn => new Promise(res => { queue.push({ fn, res }); next(); });
}

async function main() {
  const budget = Number(opt('--budget', 60));
  const days = Number(opt('--days', 70));
  const seeds = String(opt('--seeds', '9401,9402')).split(',').map(Number);
  const par = Math.min(3, Math.max(1, Number(opt('--par', 3))));
  const outDir = path.resolve(opt('--out', path.join(os.tmpdir(), 'buildseek-search')));
  const rng = mulberry32(Number(opt('--rng', 1)));
  const confirmN = Number(opt('--confirm', 0));
  const cseeds = String(opt('--confirm-seeds', '9411,9412,9413,9414')).split(',').map(Number);
  if (seeds.concat(cseeds).some(FORBIDDEN)) { console.error('goal and confirmation seeds are never used here'); return 2; }
  fs.mkdirSync(path.join(outDir, 'runs'), { recursive: true });
  const run = pool(par);
  const evalsFile = path.join(outDir, 'evals.jsonl');
  const evals = fs.existsSync(evalsFile) ? fs.readFileSync(evalsFile, 'utf8').trim().split(/\r?\n/).filter(Boolean).map(l => JSON.parse(l)) : [];
  const archive = {};
  const consider = e => {
    if (!e.power || !e.plan) return;
    const c = e.cell, cur = archive[c];
    if (!cur || e.power.score > cur.power.score) archive[c] = e;
  };
  evals.forEach(consider);
  const seen = new Set(evals.map(e => e.planId + '|' + e.seeds.join(',') + '|' + e.days));
  let spent = evals.reduce((t, e) => t + e.seeds.length, 0);
  console.log(`build space: ${JSON.stringify(BS.size().dims)}; genome ${BS.size().genome.toExponential(2)} plans`);
  console.log(`search: budget ${budget} runs, ${days} days, seeds ${seeds.join(',')}, par ${par}, out ${outDir}; ${evals.length} evals resumed`);

  async function evaluate(plan, tag, useSeeds, policyName) {
    useSeeds = useSeeds || seeds;
    const id = policyName ? 'policy-' + policyName : BS.planId(plan), k = id + '|' + useSeeds.join(',') + '|' + days;
    if (seen.has(k)) return evals.find(e => e.planId + '|' + e.seeds.join(',') + '|' + e.days === k);
    seen.add(k);
    const runs = await Promise.all(useSeeds.map(s => run(() => runProbe(plan, s, days, outDir, policyName))));
    spent += useSeeds.length;
    const e = { planId: id, tag, cell: policyName ? 'reference/' + policyName : BS.cell(plan), plan: policyName ? null : plan, recipe: policyName ? 'the ' + policyName + ' bot (reference policy)' : BS.recipe(plan), seeds: useSeeds, days, power: power(runs),
      errors: runs.filter(r => r.error).map(r => r.seed + ': ' + r.error),
      perSeed: runs.filter(r => !r.error).map(r => ({ seed: r.seed, won: r.won, day: r.day, over: r.over, runEnd: r.runEnd, class: r.class, classDay: r.classDay, gods: r.gods, godDay: r.godDay,
        fights: r.fights, fightN: r.detector.fights, noLoss: r.detector.fightsNoLoss, food: r.food, lowBellyDays: r.detector.lowBellyDays, roster: r.roster, roster0: r.roster0, villageLost: r.villageLost,
        pantry0: r.pantry0, pantryEnd: r.pantryEnd, abilities: r.abilities.map(a => a.id + (a.level > 1 ? '@' + a.level : '')), synergies: r.synergies, landing: r.landing,
        flags: r.detector.flags, topActions: r.detector.actions.slice(0, 6), sameTickMax: r.detector.sameTickMax, playerDead: r.playerDead, deathCauses: r.deathCauses, errors: r.errors })) };
    fs.appendFileSync(evalsFile, JSON.stringify(e) + '\n');
    evals.push(e);
    consider(e);
    const p = e.power;
    console.log(`[${spent}/${budget}] ${tag} ${id} ${e.cell}: ${p ? `score ${p.score} win ${p.win} class ${p.cls} god ${p.god} dom ${p.dom} skip ${p.skip} haven ${p.haven} flags ${Object.keys(p.flags).length}` : 'failed ' + e.errors.join('; ')}`);
    return e;
  }

  // Phase 0 and 1: the reference, then one plan per god path (in parallel,
  // three runs at a time).
  const first = [evaluate(BS.REFERENCE, 'reference')];
  for (const p of ['none', ...Object.keys(BS.space().paths)]) first.push(evaluate(BS.randomPlan(rng, { path: p }), 'seed'));
  await Promise.all(first);
  // Phase 2: mutate elites until the budget is spent.
  const inflight = new Set();
  while (spent + inflight.size * seeds.length < budget) {
    const cells = Object.keys(archive);
    const parent = archive[cells[Math.floor(rng() * cells.length)]];
    const child = rng() < 0.15 ? BS.randomPlan(rng) : BS.mutate(rng, parent.plan);
    const pr = evaluate(child, 'mutant').finally(() => inflight.delete(pr));
    inflight.add(pr);
    if (inflight.size >= Math.max(1, Math.floor(par / seeds.length) + 1)) await Promise.race(inflight);
  }
  await Promise.all(inflight);

  // Confirmation: the strongest elites and the most flagged plans, on fresh
  // seeds, beside the reference.
  if (confirmN > 0) {
    const ranked = Object.values(archive).sort((a, b) => b.power.score - a.power.score).slice(0, confirmN);
    const flagged = evals.filter(e => e.power && Object.keys(e.power.flags).some(k => !/^irrelevant_water/.test(k)))
      .sort((a, b) => Object.keys(b.power.flags).length - Object.keys(a.power.flags).length).slice(0, Math.ceil(confirmN / 2));
    const pick = [BS.REFERENCE, ...ranked.map(e => e.plan), ...flagged.map(e => e.plan)];
    const uniq = [...new Map(pick.map(p => [BS.planId(p), p])).values()];
    console.log(`confirming ${uniq.length} plans on ${cseeds.join(',')}`);
    await Promise.all(uniq.map(p => evaluate(p, BS.planId(p) === BS.planId(BS.REFERENCE) ? 'reference-confirm' : 'confirm', cseeds))
      .concat(['playloop', 'capable'].map(pol => evaluate(BS.REFERENCE, 'reference-policy', cseeds, pol))));
  }
  fs.writeFileSync(path.join(outDir, 'archive.json'), JSON.stringify(Object.values(archive).sort((a, b) => b.power.score - a.power.score), null, 1));
  console.log(`done: ${evals.length} evals, ${Object.keys(archive).length} cells; ${path.join(outDir, 'archive.json')}`);
  return 0;
}

if (require.main === module) main().then(c => process.exit(c), e => { console.error(e && e.stack || e); process.exit(2); });
module.exports = { power, main };
