#!/usr/bin/env node
// field-depth-trial.js — hunting, fishing and foraging: the classic grid's
// decisions against the play loop's place choices, on matched seeds.
// Steve 2026-12-16: "I like the place scene, but we need to find a way to
// give that scene the same amount of character and strategy as the old
// grid fights have. Same for all content, hunting, fishing, foraging etc."
//
// One seed and one arm per process (one harness per process, AGENTS.md):
//   node scripts/field-depth-trial.js <seed> <arm> [days]
// prints one JSON line. arm:
//   grid   the classic grid player, engine verbs only: walk to the nearest
//          green and forage it; stalk the animal into reach and strike,
//          follow it when it runs and strike again (reference.js
//          huntOnSight plus the chase the grid allowed); walk to the water
//          and fish.
//   place  the play-loop bot's field play (policies/playloop.js
//          fieldHunt/fieldForage/fieldFish): only Game.fieldChoices/fieldDo.
//   old    the play loop before field choices: areaActions' Hunt, Forage,
//          Fish through areaPrepare + areaDo (the old bot's path).
// Driver (sequential, parallel at most PAR processes):
//   node scripts/field-depth-trial.js --drive [SEEDS=a,b,..] [DAYS=n] [ARMS=grid,place] [OUT=file]
// Each day the bearer arrives fed and whole at the day's place (the same
// rotation of the four nearest wild places for every arm), the place's own
// arrival spawn runs (checkAnimals), and the session is: hunt what is here,
// forage, fish. Measured per day: food gathered (kcal, true value incl.
// unknown plants and carcasses), HP lost, kinds caught, ticks and kcal
// spent in the field. Writes nothing into the repo unless OUT names a file.
'use strict';
const path = require('path');
const fs = require('fs');
const { spawnSync, spawn } = require('child_process');

if (process.argv[2] === '--drive') { drive(); }
else { trial(Number(process.argv[2] || 7), process.argv[3] || 'place', Number(process.argv[4] || 12)).catch(e => { console.error(e); process.exit(1); }); }

function valueOf(G, it) {
  if (!it) return 0;
  if (it.lump) {
    let k = 0;
    for (const [pid, e] of Object.entries(it.lump)) { const p = (G.data.plants || []).find(x => x.id === pid); k += (p ? p.caloriesPerUnit : 0) * ((e && e.units) || 0); }
    return k;
  }
  if (it.foodState === 'carcass') return it.hiddenKcal || 0;
  if (it.foodKind || it.plantId) return (it.units || 1) * ((it.kcalEach || 0) || (it.hiddenKcal || 0));
  return 0;
}
function packValue(G) { return (G.state.scholar.inventory || []).reduce((t, it) => t + valueOf(G, it), 0); }
function kindsIn(G) {
  const out = new Set();
  for (const it of (G.state.scholar.inventory || [])) {
    if (!it) continue;
    if (it.lump) for (const pid of Object.keys(it.lump)) out.add('plant:' + pid);
    else if (it.plantId) out.add((/^meat_/.test(it.plantId) ? 'animal:' : 'plant:') + it.plantId.replace(/^meat_/, ''));
  }
  return out;
}

async function trial(seed, arm, days) {
  const { loadGame, setupGame, mulberry32 } = require('./sim-harness');
  const { Game: G } = await loadGame({ seed });
  await setupGame(G);
  global.__policyRandom = mulberry32((seed * 7919) ^ 0x5eed);
  const PL = require('./policies/playloop.js');
  const P = PL.field.surface(G);
  const s = G.state.scholar;
  // The four nearest wild places, by world distance from Haven.
  const hx = G.map.px, hy = G.map.py;
  const wild = [];
  for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[y].length; x++) {
    const t = G.tileAt(x, y);
    if (t && /^(forest|forest_floor|grove|meadow|field|creek|wetland|pond|thicket|scrub|clearing)$/.test(t.type)) wild.push({ x, y, d: Math.max(Math.abs(x - hx), Math.abs(y - hy)), type: t.type });
  }
  wild.sort((a, b) => a.d - b.d || a.y - b.y || a.x - b.x);
  // Three land places and the nearest water, so every rotation fishes too.
  const wet = wild.find(w => /^(creek|wetland|pond)$/.test(w.type));
  const land = wild.filter(w => !/^(creek|wetland|pond)$/.test(w.type)).slice(0, 3);
  const places = wet ? [land[0], wet, land[1], land[2]].filter(Boolean) : land;
  // A line for fishing; whatever weapon the bearer started with.
  if (!G.hasItem('fishing_line')) s.inventory.push({ itemId: 'fishing_line', name: 'Fishing line', units: 1, kg: 0.1, kcalEach: 0, spoilDay: 9999 });
  // FISH_MATCH=1: every arm's cast meets the same roll (the stream is
  // reseeded at the cast), so a catch gap left is the water, not the dice.
  let castDay = 0;
  if (process.env.FISH_MATCH) { const realFish = G.fish; G.fish = function () { Math.random = mulberry32(seed * 3001 + castDay * 13); return realFish.apply(this, arguments); }; }
  const T = G.TIME;
  const clock = () => (s.day || 1) * T.TICKS_PER_DAY + (s.dayTicks || 0);
  const ctx = {};
  const tot = { foodKcal: 0, hpLost: 0, ticks: 0, kcalSpent: 0, encounters: 0, kills: 0, sessions: 0, forageGot: 0, fishCasts: 0, fishGot: 0, kinds: new Set(), animalKinds: new Set(), deaths: 0 };
  for (let d = 0; d < days && !G.over; d++) {
    const pl = places[d % places.length];
    // Matched: every arm meets the day with the same random stream.
    Math.random = mulberry32(seed * 1009 + d * 7);
    castDay = d;
    // Arrive fed and whole at first light; the place's own arrival spawn runs.
    G.map.px = pl.x; G.map.py = pl.y; s.mx = 4; s.my = 4; s.animal = null;
    s.kcal = G.kcalCap ? G.kcalCap() : 2400; s.health = 100; s.hydration = 100;
    s.inventory = (s.inventory || []).filter(it => !(it && (it.foodKind || it.lump || it.plantId)));
    // SPAWN_TRIES>1 asks the place again until an animal shows (a hunt-
    // focused trial); the same draws for every arm.
    for (let k = 0; k < Number(process.env.SPAWN_TRIES || 1) && !s.animal; k++) {
      try { G.checkAnimals(); } catch (e) { console.warn('[trial] spawn', e); }
    }
    const v0 = packValue(G), k0 = kindsIn(G), c0 = clock();
    let hp = s.health, lost = 0, kcalSpent = 0;
    const hadAnimal = !!s.animal;
    if (hadAnimal) tot.encounters++;
    const watch = () => { if (s.health < hp) lost += hp - s.health; hp = s.health; };
    // The session.
    const kcalBefore = s.kcal;
    if (arm === 'place') {
      if (s.animal) PL.field.fieldHunt(P, ctx, 3); watch();
      PL.field.fieldForage(P, ctx, 3); watch();
      const f0 = packValue(G);
      if (PL.field.fieldFish(P, ctx, 3)) { tot.fishCasts++; if (packValue(G) > f0) tot.fishGot++; }
      watch();
    } else if (arm === 'grid') {
      gridHunt(G); watch();
      gridForage(G); watch();
      const f0 = packValue(G);
      if (gridFish(G)) { tot.fishCasts++; if (packValue(G) > f0) tot.fishGot++; }
      watch();
    } else if (arm === 'old') {
      oldDo(G, ['Hunt']); watch();
      for (let i = 0; i < 4; i++) { const v = packValue(G); if (!oldDo(G, ['Forage']) || packValue(G) === v) break; }
      watch();
      const f0 = packValue(G);
      if (oldDo(G, ['Fish'])) { tot.fishCasts++; if (packValue(G) > f0) tot.fishGot++; }
      watch();
    }
    kcalSpent = Math.max(0, kcalBefore - s.kcal);
    const got = packValue(G) - v0;
    const k1 = kindsIn(G);
    for (const k of k1) if (!k0.has(k)) { tot.kinds.add(k); if (/^animal:/.test(k)) tot.animalKinds.add(k); }
    if (hadAnimal && [...k1].some(k => /^animal:/.test(k) && !k0.has(k))) tot.kills++;
    tot.foodKcal += got; tot.hpLost += lost; tot.ticks += clock() - c0; tot.kcalSpent += kcalSpent; tot.sessions++;
    if (G.over) { tot.deaths++; break; }
    // The night passes as the game passes it.
    s.health = 100;
    Math.random = mulberry32(seed * 2003 + d * 11);
    try { G.endDay(); } catch (e) { console.warn('[trial] endDay', e); }
  }
  const out = { seed, arm, days: tot.sessions, foodKcalDay: tot.foodKcal / Math.max(1, tot.sessions), hpLostDay: tot.hpLost / Math.max(1, tot.sessions),
    ticksDay: tot.ticks / Math.max(1, tot.sessions), kcalSpentDay: tot.kcalSpent / Math.max(1, tot.sessions), encounters: tot.encounters, kills: tot.kills,
    kinds: tot.kinds.size, animalKinds: tot.animalKinds.size, fishCasts: tot.fishCasts, fishGot: tot.fishGot, deaths: tot.deaths,
    field: Object.fromEntries(Object.entries(ctx).filter(([k, v]) => /^plField_/.test(k) && typeof v === 'number')) };
  process.stdout.write('TRIAL ' + JSON.stringify(out) + '\n');
}

// ---------- the classic grid player (engine verbs only) ----------
function cheb(a, b, c, d) { return Math.max(Math.abs(a - c), Math.abs(b - d)); }
function stepToward(G, tx, ty) {
  const s = G.state.scholar;
  const path = G.findPath(s.mx ?? 4, s.my ?? 4, tx, ty) || [];
  if (!path.length) return false;
  const [x, y] = path[0];
  return !!G.microMove(x, y);
}
function gridHunt(G) {
  const s = G.state.scholar;
  for (let i = 0; i < 14 && s.animal && !G.over && !(G.inCombat && G.inCombat()); i++) {
    const a = s.animal;
    const reach = (G.equippedWeapon().range) || 1;
    const d = cheb(a.mx, a.my, s.mx ?? 4, s.my ?? 4);
    if (a.pstate === 'hiding' && G.encWaterPrey(a.id)) break; // nothing to hit; move on
    if (d <= reach) { if (G.huntAnimal() == null) break; continue; }
    if (a.pstate === 'bolt' || a.pstate === 'winded' || a.pstate === 'regroup' || a.pstate === 'taunt' || d > 6) {
      // follow it
      let moved = false;
      for (const [dx, dy] of [[Math.sign(a.mx - s.mx), Math.sign(a.my - s.my)], [Math.sign(a.mx - s.mx), 0], [0, Math.sign(a.my - s.my)]]) {
        if ((dx || dy) && G.microMove((s.mx ?? 4) + dx, (s.my ?? 4) + dy)) { moved = true; break; }
      }
      if (!moved) break;
      continue;
    }
    if (G.stalkAnimal() == null) { if (!stepToward(G, a.mx, a.my)) break; }
  }
}
function nearestCell(G, labels) {
  const acts = (G.areaActions() || []).filter(a => labels.includes(a.label));
  acts.sort((a, b) => a.d - b.d);
  return acts[0] || null;
}
function walkAdjacent(G, cx, cy) {
  const s = G.state.scholar;
  for (let i = 0; i < 12; i++) {
    if (cheb(cx, cy, s.mx ?? 4, s.my ?? 4) <= 1) return true;
    const det = G.genDetail(G.map.px, G.map.py);
    let best = null;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const x = cx + dx, y = cy + dy;
      if (x < 0 || y < 0 || x > 8 || y > 8 || G.cellProps(det[y][x]).blocks) continue;
      const dd = cheb(x, y, s.mx ?? 4, s.my ?? 4);
      if (!best || dd < best.d) best = { x, y, d: dd };
    }
    if (!best || !stepToward(G, best.x, best.y)) return false;
    if (G.inCombat && G.inCombat()) return false;
  }
  return cheb(cx, cy, s.mx ?? 4, s.my ?? 4) <= 1;
}
function gridForage(G) {
  for (let i = 0; i < 4 && !G.over; i++) {
    const c = nearestCell(G, ['Forage']);
    if (!c || !walkAdjacent(G, c.cx, c.cy)) return;
    const v = packValue(G);
    if (G.cellInteract(c.cx, c.cy) == null || packValue(G) === v) return;
  }
}
function gridFish(G) {
  const c = nearestCell(G, ['Fish']);
  if (!c || !walkAdjacent(G, c.cx, c.cy)) return false;
  return G.fish() != null;
}
// ---------- the play loop before field choices ----------
function oldDo(G, labels) {
  const a = (G.areaActions() || []).find(x => labels.includes(x.label));
  if (!a || !G.areaPrepare(a.cx, a.cy)) return false;
  const r = G.areaDo(a.cx, a.cy, a.raw || a.label);
  return !!(r && r.ok);
}

// ---------- the driver ----------
function drive() {
  const env = process.env;
  const seeds = (env.SEEDS || '101,202,303,404,505,606,707,808,909,1010,1111,1212,1313,1414,1515,1616').split(',').map(Number);
  const arms = (env.ARMS || 'grid,place').split(',');
  const days = Number(env.DAYS || 12);
  const par = Math.max(1, Math.min(2, Number(env.PAR || 1)));
  const jobs = [];
  for (const seed of seeds) for (const arm of arms) jobs.push({ seed, arm });
  const rows = [];
  let running = 0, i = 0;
  const next = () => {
    if (i >= jobs.length && running === 0) return finish();
    while (running < par && i < jobs.length) {
      const j = jobs[i++]; running++;
      const ch = spawn(process.execPath, [__filename, String(j.seed), j.arm, String(days)], { cwd: path.join(__dirname, '..') });
      let buf = '';
      ch.stdout.on('data', d => { buf += d; });
      ch.stderr.on('data', () => {});
      ch.on('close', () => {
        running--;
        const line = buf.split('\n').find(l => l.startsWith('TRIAL '));
        if (line) rows.push(JSON.parse(line.slice(6))); else rows.push({ seed: j.seed, arm: j.arm, error: true });
        process.stderr.write('.');
        next();
      });
    }
  };
  function finish() {
    const by = {};
    for (const r of rows) (by[r.arm] = by[r.arm] || []).push(r);
    const mean = (xs, k) => xs.length ? xs.reduce((t, r) => t + (r[k] || 0), 0) / xs.length : 0;
    const summary = {};
    for (const [arm, xs] of Object.entries(by)) {
      const ok = xs.filter(r => !r.error);
      summary[arm] = { runs: ok.length, errors: xs.length - ok.length };
      for (const k of ['foodKcalDay', 'hpLostDay', 'ticksDay', 'kcalSpentDay', 'encounters', 'kills', 'kinds', 'animalKinds', 'fishCasts', 'fishGot', 'deaths']) summary[arm][k] = Math.round(mean(ok, k) * 100) / 100;
      const enc = ok.reduce((t, r) => t + r.encounters, 0), kills = ok.reduce((t, r) => t + r.kills, 0);
      summary[arm].killRate = enc ? Math.round(1000 * kills / enc) / 1000 : 0;
    }
    // Paired by seed: the place arm against the grid arm.
    const paired = {};
    if (by.grid && by.place) {
      for (const k of ['foodKcalDay', 'hpLostDay', 'ticksDay', 'kinds']) {
        const diffs = [];
        for (const g of by.grid) { const p = by.place.find(r => r.seed === g.seed); if (p && !p.error && !g.error) diffs.push(p[k] - g[k]); }
        const m = diffs.reduce((a, b) => a + b, 0) / Math.max(1, diffs.length);
        const sd = Math.sqrt(diffs.reduce((a, b) => a + (b - m) * (b - m), 0) / Math.max(1, diffs.length - 1));
        paired[k] = { meanDiff: Math.round(m * 100) / 100, se: Math.round(100 * sd / Math.sqrt(Math.max(1, diffs.length))) / 100, placeBetter: diffs.filter(x => (k === 'hpLostDay' || k === 'ticksDay') ? x < 0 : x > 0).length, n: diffs.length };
      }
    }
    const rep = { seeds, arms, days, summary, paired, rows };
    console.log(JSON.stringify({ summary, paired }, null, 1));
    if (env.OUT) { fs.writeFileSync(env.OUT, JSON.stringify(rep, null, 1)); console.log('wrote', env.OUT); }
  }
  next();
}
