#!/usr/bin/env node
'use strict';
// fun-tension.js: the tension curve (docs/EVALUATION.md, "Fun or tedious",
// tool 2; Steve 2027-01-01 chose "Tension curve (Recommended)": "margin-to-
// trouble through the day and season"). Early survival should be easier but
// not boring, and progressively harder; this reads whether a run is ever
// near trouble, always near it, or rises and releases.
//
// One seeded run per process (the shared harness, the policy as it plays).
// A read-only sample at each turn of the day part (Game.advancePart) and at
// each dawn (Game.endDay), so a trip's own drain shows before the night
// settles it:
//   food    the bearer's belly over the cap        trouble at a quarter
//   water   the bearer's hydration                 trouble at 25
//   hp      the bearer's health                    trouble at 40
//   stores  Haven's nights of food at its measured burn (villageFoodDays)
//                                                  trouble under 1
//   winter  what is put by (preserved) over what a hard season needs
//           (leanReserveDays of what Haven eats), only while a hard season
//           is ahead or here; Game.winterStores is read instead when the
//           game has it (the early-stakes lane's winter line)
//   threat  a fight this part is trouble, a creature in sight half way
// The margin is the nearest lane to trouble (scripts/lib/fun-tools.js
// margins), 0 in trouble, 1 as far as it reads. The shape stats per run:
// flat share (far from trouble), pinned share (near it), rise/release
// cycles. The readers never write the game or draw its dice:
// scripts/test-fun-tools.js proves the whole saved state is unchanged.
//
//   node scripts/fun-tension.js run --seed N --policy playloop --days 30 --out DIR [--root R] [--tag T] [--landing varied]
//   node scripts/fun-tension.js panel --seeds 92001-92016 --policies playloop,capable --roots lead=.,cand=D:/x --days 30 --par 6 --out DIR
//   node scripts/fun-tension.js analyze DIR [--svg DIR] [--json F]
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const FT = require('./lib/fun-tools');
const HERE = path.resolve(__dirname, '..');
const warn = (where, e) => console.warn('[fun-tension] ' + where + ': ' + (e && e.message || e));

// read(G, tel): one sample. Reads only.
function read(G, telFrom) {
  const S = G.state || {}, s = S.scholar || {}, v = S.village || {};
  let cap = 2400;
  try { if (G.kcalCap) cap = G.kcalCap() || 2400; } catch (e) { warn('kcalCap', e); }
  let havenDays = null;
  try { if (G.villageFoodDays && !v.scattered) havenDays = Math.round(100 * G.villageFoodDays()) / 100; } catch (e) { warn('villageFoodDays', e); }
  let winterHave = null, winterNeed = null, winterIn = null, winterSrc = null;
  try {
    if (typeof G.winterStores === 'function') {
      const w = G.winterStores();
      if (w && typeof w === 'object') {
        winterHave = [w.have, w.nightsPut, w.put, w.nights].find(x => typeof x === 'number');
        winterNeed = [w.need, w.nightsNeed, w.needed].find(x => typeof x === 'number');
        winterIn = typeof w.inDays === 'number' ? w.inDays : null; winterSrc = 'winterStores';
      }
    } else if (G.hardSeasonAhead && G.pantryPreservedKcal) {
      const hs = G.hardSeasonAhead();
      if (hs) {
        const eaten = (v.eatHistory || []).filter(x => x > 0).slice(-3);
        const perDay = eaten.length ? eaten.reduce((a, b) => a + b, 0) / eaten.length : ((v.roster || []).length || 12) * 2000;
        const F = (((G.data || {}).tracks || {}).feed) || {};
        winterHave = Math.round(G.pantryPreservedKcal()); winterNeed = Math.round((F.leanReserveDays || 20) * perDay); winterIn = hs.inDays; winterSrc = 'putBy';
      }
    }
  } catch (e) { warn('winter', e); }
  const tel = S.telemetry || [];
  let fight = false;
  for (let i = telFrom; i < tel.length; i++) { const e = tel[i]; if (e && (e.type === 'combat_start' || e.type === 'fight_finish')) fight = true; }
  let inFight = false;
  try { inFight = !!(G.inCombat && G.inCombat()); } catch (e) { warn('inCombat', e); }
  let home = null;
  try { home = G.journeyAtHome ? !!G.journeyAtHome() : null; } catch (e) { warn('journeyAtHome', e); }
  return {
    day: s.day || 0, part: G.dayPart || 0,
    food: Math.round(1000 * (s.kcal || 0) / cap) / 1000, water: Math.round(s.hydration == null ? 100 : s.hydration), hp: Math.round(s.health == null ? 100 : s.health),
    havenDays, winterHave, winterNeed, winterIn, winterSrc,
    fight: fight || inFight, creature: !!(s.monster || G.pendingMonsterId || G.pendingEncounter), home,
    people: (v.roster || []).length, scattered: !!v.scattered,
  };
}

// observeTension(G): the sampler; -> {samples, finish()}
function observeTension(G) {
  const samples = [];
  let telAt = 0;
  const take = (why) => {
    try { const r = read(G, telAt); r.at = why; samples.push(r); telAt = ((G.state || {}).telemetry || []).length; } catch (e) { warn('sample', e); }
  };
  for (const fn of ['advancePart', 'endDay']) {
    const orig = G[fn];
    if (typeof orig !== 'function') continue;
    G[fn] = function () { const r = orig.apply(this, arguments); take(fn === 'endDay' ? 'dawn' : 'part'); return r; };
  }
  return { samples, take };
}

async function child(spec) {
  const root = path.resolve(spec.root || HERE);
  if (spec.landing) process.env.SIM_LANDING = spec.landing;
  const H = require(path.join(root, 'scripts', 'sim-harness.js'));
  const SV = require(path.join(root, 'scripts', 'sim-value-probe.js'));
  const base = SV.policyFor(spec.policy);
  const { Game: G } = await H.loadGame({ seed: spec.seed, fullTelemetry: true });
  await H.quietLog(() => H.setupGame(G, spec.origin || null));
  const O = spec.observer === false ? null : observeTension(G);
  if (O) O.take('start');
  await H.quietLog(() => H.runDays(G, base, { days: spec.days }));
  const S = G.state || {};
  const crypto = require('crypto');
  const hash = crypto.createHash('sha1').update(JSON.stringify(S, (k, v) => (k === 'pacing' ? undefined : v))).digest('hex').slice(0, 16);
  return { tool: 'fun-tension', seed: spec.seed, policy: spec.policy, tag: spec.tag || null, root, days: spec.days, landing: spec.landing || 'fixed', endDay: (S.scholar || {}).day, over: !!G.over, won: !!G.won, hash, winterSource: O ? (O.samples.find(s => s.winterSrc) || {}).winterSrc || null : null, samples: O ? O.samples : [] };
}

function spawnChild(spec, outFile) {
  return new Promise((resolve) => {
    const p = spawn(process.execPath, [__filename, '__child', JSON.stringify(spec)], { cwd: path.resolve(spec.root || HERE), stdio: ['ignore', 'pipe', 'pipe'], env: process.env });
    let out = '', err = '';
    p.stdout.on('data', c => { out += c; }); p.stderr.on('data', c => { err += c; });
    p.on('close', (code) => {
      const line = out.split('\n').filter(l => l.startsWith('{"tool":"fun-tension"')).pop();
      if (code !== 0 || !line) { resolve({ error: 'exit ' + code + ': ' + err.slice(-400) }); return; }
      if (outFile) fs.writeFileSync(outFile, line);
      resolve(JSON.parse(line));
    });
  });
}

function analyze(files, o) {
  o = o || {};
  const groups = {};
  for (const f of files) {
    let r;
    try { r = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { warn('skip ' + f, e); continue; }
    if (r.tool !== 'fun-tension') continue;
    const g = (r.tag || path.basename(r.root)) + ' ' + r.policy;
    (groups[g] = groups[g] || []).push(r);
  }
  const rep = {};
  for (const [g, runs] of Object.entries(groups)) {
    const x = FT.tensionReport(runs.map(r => Object.assign({}, r, { policy: g })), o)[g];
    // early (days 1-10) against later (11+): is it easier early and harder later?
    const cut = o.early || 10;
    const part = (pred) => FT.tensionReport(runs.map(r => ({ seed: r.seed, policy: g, samples: r.samples.filter(pred) })), o)[g];
    const pick = ({ flat, pinned, cycles, shapes, lanes }) => ({ flat, pinned, cycles, shapes, body: lanes.body || null });
    x.early = pick(part(s => s.day <= cut));
    x.later = pick(part(s => s.day > cut));
    // the lanes' medians at the turn into the night part (what a trip left)
    const dusk = [].concat(...runs.map(r => r.samples.filter(s => s.at === 'part' && s.part === 3)));
    x.dusk = { n: dusk.length, food: FT.median(dusk.map(s => s.food)), water: FT.median(dusk.map(s => s.water)), hp: FT.median(dusk.map(s => s.hp)), havenDays: FT.median(dusk.map(s => s.havenDays)), nearShare: dusk.length ? FT.round(dusk.filter(s => FT.margins(s).margin <= 0.25).length / dusk.length) : null };
    x.winterSource = [...new Set(runs.map(r => r.winterSource))];
    rep[g] = x;
    if (o.svg) {
      fs.mkdirSync(o.svg, { recursive: true });
      const name = g.replace(/\W+/g, '-');
      fs.writeFileSync(path.join(o.svg, 'tension-' + name + '.svg'), FT.tensionSvg(runs, { title: 'Margin to trouble, nearest lane: ' + g + ' (' + runs.length + ' runs)' }));
      fs.writeFileSync(path.join(o.svg, 'body-' + name + '.svg'), FT.tensionSvg(runs, { lane: 'body', title: 'The bearer\'s body (food, water, health): ' + g + ' (' + runs.length + ' runs)' }));
    }
  }
  return rep;
}
function print(rep) {
  const L = [];
  for (const [g, r] of Object.entries(rep)) {
    L.push(`== ${g}: ${r.runs} runs; shapes ${JSON.stringify(r.shapes)}; median flat ${r.flat} pinned ${r.pinned} cycles ${r.cycles} (${r.cyclesPerWeek}/week)`);
    L.push(`   early (d<=10): flat ${r.early.flat} pinned ${r.early.pinned} cycles ${r.early.cycles} body ${JSON.stringify(r.early.body)}; later: flat ${r.later.flat} pinned ${r.later.pinned} cycles ${r.later.cycles} body ${JSON.stringify(r.later.body)}`);
    L.push('   lanes (median flat/pinned/cycles): ' + Object.entries(r.lanes).map(([k, x]) => k + ' ' + x.flat + '/' + x.pinned + '/' + x.cycles).join('; '));
    L.push(`   binding lane: ${JSON.stringify(r.binding)}; at dusk: food ${r.dusk.food} water ${r.dusk.water} hp ${r.dusk.hp} haven days ${r.dusk.havenDays}, near trouble ${r.dusk.nearShare} of ${r.dusk.n}; winter read ${r.winterSource.join(',')}`);
  }
  return L.join('\n');
}

const argv = process.argv.slice(2);
const flag = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const seedList = (s) => [].concat(...String(s).split(',').map(p => { const [a, b] = p.split('-').map(Number); return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a]; }));
const FORBIDDEN = (n) => (n >= 5001 && n <= 5016) || (n >= 50101 && n <= 50164) || (n >= 27001 && n <= 27016);
if (require.main === module) {
  (async () => {
    if (argv[0] === '__child') { const out = await child(JSON.parse(argv[1])); process.stdout.write('\n' + JSON.stringify(out) + '\n'); return; }
    const outDir = flag('out', null);
    if ((argv[0] === 'run' || argv[0] === 'panel') && (!outDir || path.resolve(outDir).startsWith(HERE))) throw Error('--out <dir outside the repo> is required');
    if (argv[0] === 'run') {
      fs.mkdirSync(outDir, { recursive: true });
      const spec = { seed: Number(flag('seed', 92001)), policy: flag('policy', 'playloop'), days: Number(flag('days', 30)), root: flag('root', null), tag: flag('tag', null), landing: flag('landing', null) };
      const f = path.join(outDir, `${spec.tag || 'run'}-${spec.policy}-${spec.seed}.json`);
      const r = await spawnChild(spec, f);
      console.log(r.error ? 'failed: ' + r.error : f + ': ' + r.samples.length + ' samples to day ' + r.endDay);
      return;
    }
    if (argv[0] === 'panel') {
      fs.mkdirSync(outDir, { recursive: true });
      const seeds = seedList(flag('seeds', '92001-92004'));
      if (seeds.some(FORBIDDEN)) throw Error('refused: goal or confirmation seeds');
      const pols = flag('policies', 'playloop').split(',');
      const roots = flag('roots', 'lead=' + HERE).split(',').map(x => x.split('='));
      const jobs = [];
      for (const [tag, root] of roots) for (const policy of pols) for (const seed of seeds) jobs.push({ seed, policy, tag, root: path.resolve(root), days: Number(flag('days', 30)), landing: flag('landing', null) });
      const par = Math.min(6, Number(flag('par', 3)));
      let i = 0, done = 0;
      const worker = async () => { while (i < jobs.length) { const j = jobs[i++]; const f = path.join(outDir, `${j.tag}-${j.policy}-${j.seed}.json`); if (fs.existsSync(f)) { done++; continue; } const r = await spawnChild(j, f); done++; if (r.error) console.log('failed', j.tag, j.policy, j.seed, r.error.slice(0, 200)); } };
      await Promise.all(Array.from({ length: par }, worker));
      console.log(`panel: ${done} of ${jobs.length} in ${outDir}`);
      return;
    }
    if (argv[0] === 'analyze') {
      const files = [];
      for (const a of argv.slice(1)) { if (a.startsWith('--')) break; const st = fs.statSync(a); if (st.isDirectory()) for (const f of fs.readdirSync(a)) { if (f.endsWith('.json')) files.push(path.join(a, f)); } else files.push(a); }
      const rep = analyze(files, { svg: flag('svg', null) });
      console.log(print(rep));
      if (flag('json', null)) fs.writeFileSync(flag('json'), JSON.stringify(rep, null, 1));
      return;
    }
    console.log('usage: fun-tension.js run|panel|analyze ...');
  })().catch(e => { console.error(e && e.stack || e); process.exit(1); });
}
module.exports = { read, observeTension, child, analyze, print, seedList, FORBIDDEN };
