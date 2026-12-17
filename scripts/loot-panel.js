#!/usr/bin/env node
// loot-panel.js: ledger C9. Steve 2026-12-15: "Yes some loot items should
// refill, others are first come first serve is my instinct but might need to
// be simulated." Per loot class (rooms of a ruin or building, found caches
// and wrecks, a den's hoard), refilling against first come, first served, on
// matched seeds per main policy.
//
// Arms (applied to the loaded copy of early-variety.json "loot"):
//   off            nobody else takes anything, nothing refills (the game
//                  before C9: a reference, not a candidate)
//   first          every class first come, first served
//   refill_rooms   rooms refill, the rest first come
//   refill_caches  caches and wrecks refill, the rest first come
//   refill_hoard   a den's hoard refills, the rest first come
//
// Decision rule (written before the run, evidence/2026-12-16/loot-panel/
// README.md): a class refills when, against `first` on the same seeds, on
// BOTH policies, its refill arm
//   1. costs no survival or community: runs lost (the bearer dead or Haven
//      fallen) no more than 1 seed worse of 16, days played no shorter by
//      more than 5 on average, residents alive at the end no lower by more
//      than 0.5 on average;
//   2. costs no resources: pantry days at the end no lower by more than 1;
//   3. is played: the bearer takes a refilled spot of that class again in at
//      least 4 of 16 seeds (a refill no one comes back to changes nothing);
//   4. is not a chore: no single spot of that class is taken 3 or more times
//      by the bearer in more than 4 of 16 seeds ("Decisions, not chores").
// Otherwise the class stays first come, first served.
//
// Usage:
//   node scripts/loot-panel.js probe SEED POLICY DAYS ARM      (one run, JSON on stdout)
//   node scripts/loot-panel.js run [--days 60] [--par 2] [--out DIR]
//   node scripts/loot-panel.js judge DIR                       (apply the rule to a run's results)
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ARMS = ['off', 'first', 'refill_rooms', 'refill_caches', 'refill_hoard'];
const CLASSES = ['rooms', 'caches', 'hoard'];
const POLICIES = ['playloop', 'capable'];
// Matched non-goal seeds (the goals eval owns 5001-5016).
const SEEDS = Array.from({ length: 16 }, (_, i) => 31101 + i);

function armRules(arm) {
  const first = { mode: 'first' };
  const c = { rooms: Object.assign({}, first), caches: Object.assign({}, first), hoard: Object.assign({}, first) };
  if (arm === 'off') for (const k of CLASSES) c[k] = { mode: 'first', takeRate: 0 };
  const m = /^refill_(\w+)$/.exec(arm);
  if (m) c[m[1]] = { mode: 'refill' };
  return { classes: c };
}

async function probe(seed, policyName, days, arm) {
  const { loadGame, setupGame, quietLog, runDays } = require('./sim-harness.js');
  const pmod = require(path.join(__dirname, 'policies', policyName + '.js'));
  const policy = pmod[policyName] || pmod;
  const { Game: G } = await loadGame({ seed });
  G.data.earlyVariety = Object.assign({}, G.data.earlyVariety || {}, { loot: armRules(arm) });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const day0 = G.state.scholar.day;
  await quietLog(() => runDays(G, policy, { days }));
  const L = G.lootLedger();
  const s = G.state.scholar, v = G.state.village || {};
  const alive = (v.roster || []).filter(id => id !== G.villagerId && !((G.getPerson && G.getPerson(id)) || {}).dead && !(G.deadMarked && G.deadMarked(id))).length;
  let pantryDays = null;
  try { pantryDays = (G._fullStatus || G.status).call(G).pantryDays; } catch (e) { pantryDays = null; }
  const got = {}, gotTimes = {}, taken = {}, refilled = {};
  for (const k of CLASSES) { got[k] = 0; taken[k] = 0; refilled[k] = 0; gotTimes[k] = {}; }
  for (const g of L.got) {
    const k = g.cls === 'rooms' ? 'rooms' : g.cls;
    if (!got.hasOwnProperty(k)) continue;
    got[k]++;
    // A room is keyed by tile and room; a spot is the tile.
    const spot = k === 'rooms' ? String(g.id).split(',').slice(0, 2).join(',') : g.id;
    gotTimes[k][spot] = (gotTimes[k][spot] || 0) + 1;
  }
  for (const t of L.taken) if (taken.hasOwnProperty(t.cls)) taken[t.cls]++;
  for (const r of L.refilled) if (refilled.hasOwnProperty(r.cls)) refilled[r.cls]++;
  // Re-got: the bearer took again a spot of that class (a landmark's refill,
  // a room searched twice).
  const reGot = {}, maxSpot = {};
  for (const k of CLASSES) {
    const counts = Object.values(gotTimes[k]);
    maxSpot[k] = counts.length ? Math.max(...counts) : 0;
    reGot[k] = k === 'rooms'
      ? (() => { const seen = {}; let n = 0; for (const g of L.got.filter(x => x.cls === 'rooms')) { if (seen[g.id]) n++; seen[g.id] = 1; } return n; })()
      : counts.reduce((a, c) => a + Math.max(0, c - 1), 0);
  }
  let abilities = 0;
  try { abilities = Object.keys(s.abilities || {}).length; } catch (e) { abilities = 0; }
  return {
    seed, policy: policyName, arm, days,
    dayEnd: s.day, daysPlayed: s.day - day0, dead: (!!G.over && !G.won) || (s.health || 0) <= 0, villageLost: !!G.villageLost, won: !!G.won,
    residentsAlive: alive, pantryDays, pantryKcal: G.pantryKcal ? Math.round(G.pantryKcal()) : null,
    otherPantry: Math.round((G.state.otherVillages || []).reduce((a, o) => a + (o.pantryKcal || 0), 0)),
    abilities, got, taken, refilled, reGot, maxSpot,
  };
}

function runOne(args) {
  return new Promise((resolve) => {
    const p = spawn(process.execPath, [__filename, 'probe', ...args.map(String)], { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '', err = '';
    p.stdout.on('data', d => { out += d; });
    p.stderr.on('data', d => { err += d; });
    p.on('close', code => {
      const line = out.trim().split('\n').filter(l => l.startsWith('{')).pop();
      try { resolve(JSON.parse(line)); } catch (e) { resolve({ error: 'exit ' + code + ': ' + err.slice(-300), args }); }
    });
  });
}

async function run(opts) {
  const days = opts.days || 60, par = Math.min(2, opts.par || 2), out = opts.out;
  fs.mkdirSync(out, { recursive: true });
  const file = path.join(out, 'results.jsonl');
  const done = new Set();
  if (fs.existsSync(file)) for (const l of fs.readFileSync(file, 'utf8').split('\n').filter(Boolean)) { const r = JSON.parse(l); if (!r.error) done.add([r.seed, r.policy, r.arm].join('|')); }
  const jobs = [];
  for (const pol of POLICIES) for (const seed of SEEDS) for (const arm of ARMS) if (!done.has([seed, pol, arm].join('|'))) jobs.push([seed, pol, days, arm]);
  console.log(`${jobs.length} runs to do (${done.size} done), par ${par}`);
  let i = 0, n = 0;
  async function worker() {
    while (i < jobs.length) {
      const j = jobs[i++];
      const r = await runOne(j);
      fs.appendFileSync(file, JSON.stringify(r) + '\n');
      n++;
      if (n % 10 === 0 || r.error) console.log(`${n}/${jobs.length}` + (r.error ? ' ERROR ' + r.error : ''));
    }
  }
  await Promise.all(Array.from({ length: par }, worker));
  console.log(JSON.stringify(judge(out), null, 1));
}

function judge(dir) {
  const plain = path.join(dir, 'results.jsonl');
  const text = fs.existsSync(plain) ? fs.readFileSync(plain, 'utf8')
    : require('zlib').gunzipSync(fs.readFileSync(plain + '.gz')).toString('utf8');
  const rows = text.split('\n').filter(Boolean).map(l => JSON.parse(l)).filter(r => !r.error);
  const by = (pol, arm) => rows.filter(r => r.policy === pol && r.arm === arm);
  const mean = (xs, f) => xs.length ? xs.reduce((a, r) => a + (f(r) || 0), 0) / xs.length : null;
  const r2 = x => x == null ? null : Math.round(x * 100) / 100;
  const summary = {}, verdict = {};
  for (const pol of POLICIES) {
    summary[pol] = {};
    for (const arm of ARMS) {
      const xs = by(pol, arm);
      summary[pol][arm] = {
        n: xs.length, deaths: xs.filter(r => r.dead).length, villageLost: xs.filter(r => r.villageLost).length, daysPlayed: r2(mean(xs, r => r.daysPlayed)), residentsAlive: r2(mean(xs, r => r.residentsAlive)),
        pantryDays: r2(mean(xs, r => r.pantryDays)), abilities: r2(mean(xs, r => r.abilities)), otherPantry: Math.round(mean(xs, r => r.otherPantry) || 0),
        got: Object.fromEntries(CLASSES.map(k => [k, r2(mean(xs, r => r.got[k]))])),
        takenByOthers: Object.fromEntries(CLASSES.map(k => [k, r2(mean(xs, r => r.taken[k]))])),
        refilled: Object.fromEntries(CLASSES.map(k => [k, r2(mean(xs, r => r.refilled[k]))])),
        reGotSeeds: Object.fromEntries(CLASSES.map(k => [k, xs.filter(r => r.reGot[k] > 0).length])),
        choreSeeds: Object.fromEntries(CLASSES.map(k => [k, xs.filter(r => r.maxSpot[k] >= 3).length])),
      };
    }
  }
  for (const k of CLASSES) {
    const arm = 'refill_' + k, why = [];
    let ok = true;
    for (const pol of POLICIES) {
      const a = summary[pol][arm], b = summary[pol].first;
      if (!a.n || !b.n) { ok = false; why.push(pol + ': missing runs'); continue; }
      if (a.deaths - b.deaths > 1) { ok = false; why.push(`${pol}: runs lost ${b.deaths}->${a.deaths}`); }
      if (b.daysPlayed - a.daysPlayed > 5) { ok = false; why.push(`${pol}: days played ${b.daysPlayed}->${a.daysPlayed}`); }
      if ((b.residentsAlive - a.residentsAlive) > 0.5) { ok = false; why.push(`${pol}: residents ${b.residentsAlive}->${a.residentsAlive}`); }
      if ((b.pantryDays - a.pantryDays) > 1) { ok = false; why.push(`${pol}: pantry days ${b.pantryDays}->${a.pantryDays}`); }
      if (a.reGotSeeds[k] < 4) { ok = false; why.push(`${pol}: refilled ${k} taken again in ${a.reGotSeeds[k]}/16 seeds (needs 4)`); }
      if (a.choreSeeds[k] > 4) { ok = false; why.push(`${pol}: one ${k} spot taken 3+ times in ${a.choreSeeds[k]}/16 seeds (a chore)`); }
    }
    verdict[k] = { mode: ok ? 'refill' : 'first', why: why.length ? why : ['passes all four tests on both policies'] };
  }
  return { summary, verdict };
}

if (require.main === module) {
  const [cmd, ...rest] = process.argv.slice(2);
  if (cmd === 'probe') {
    const [seed, pol, days, arm] = rest;
    if (!ARMS.includes(arm)) throw Error('unknown arm ' + arm);
    probe(+seed, pol, +days, arm).then(r => process.stdout.write(JSON.stringify(r) + '\n')).catch(e => { console.error(e); process.exit(1); });
  } else if (cmd === 'run') {
    const o = {};
    for (let i = 0; i < rest.length; i += 2) o[rest[i].replace(/^--/, '')] = rest[i + 1];
    run({ days: +(o.days || 60), par: +(o.par || 2), out: o.out || path.join(__dirname, '..', 'evidence', '2026-12-16', 'loot-panel') });
  } else if (cmd === 'judge') {
    console.log(JSON.stringify(judge(rest[0]), null, 1));
  } else {
    console.log('usage: loot-panel.js probe SEED POLICY DAYS ARM | run [--days N] [--par 2] [--out DIR] | judge DIR');
  }
}
module.exports = { ARMS, CLASSES, SEEDS, POLICIES, armRules, judge };
