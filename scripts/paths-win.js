#!/usr/bin/env node
// paths-win.js: is the game winnable from every path? (Steve 2026-12-15:
// "Is game winnable from all potential paths?")
//
// One case per path a player can commit to, each played by the reference bot
// (scripts/policies/reference.js, every R rule plus the ambition layer) on
// the same seeds, one child process per case/seed (the harness never runs
// twice in one process):
//   <god path>   the ten god paths of src/data/godpaths.json; the bot's god
//                intent is forced to that path from day one (ambition.js
//                AMBITION_PATH) and kept even when the game names another
//                class. A magic build.
//   none         no god path: magic is taken, but never a pick that lets the
//                game name a class (AMBITION_PATH=none).
//   physical     no magic at all; human skills only (AMBITION_PATH=physical).
//   road:<p>     the Table's ending roads as the existing policies play them,
//                god intent unforced: road:reference (the cooperative realm),
//                road:league, road:chaos, road:dark. League and dark run with
//                ROAD_HOLD=1: they decline a neighbour's raised realm link and
//                (dark) court no realm, or their roads never open (see those
//                policies' setup; without it 0/16 runs took either road).
//
// A case counts only when the run actually took its path, read off the world
// each dawn (pure reads):
//   god path  the game named the bearer's class on that path on some day
//   none      the first bearer was never named a class and never ascended
//   physical  the first bearer never held a magic ability (nor ascended)
//             (none/physical read per bearer since 2026-12-16, like the god
//             paths: a successor arrives with their own build; "won as the
//             path" asks the same of the bearer at the end)
//   road      the road the policy plays led Haven's roads on some day
//             (havenRoads().lead: coop for reference/league, chaos, dom for
//             dark); league also needs an active covenant or trade link.
// A run that never took its path is EXCLUDED (listed, never counted as a win
// or a loss). A second, stricter reading: "won as the path", the run ended
// (won) still on it: the bearer at the end named on the god path, or the
// road still leading. A successor arrives with their own build, so a run
// that took a path can end on another. A win is Game.won (the Table's door walked to its end), the
// same read as scorecard.js/sweep-compare.js.
//
// Usage:
//   node scripts/paths-win.js [--cases all|<id>,<id>] [--seeds 27001-27016]
//        [--days 250] [--par 10] [--out <dir>] [--require-win <id>,..|all]
//        [--require-taken <id>,..|all] [--require-win-as <id>,..|all]
//        [--require-door <id>=<door>,..] [--timeout <s>]
// --out writes README.md (the table and the exact command), runs.jsonl and
// summary.json into <dir>; without it nothing is written. --require-win
// exits 1 when a named case has no counted win; --require-taken exits 1 when
// a named case has no run that took its path; --require-win-as exits 1 when
// a named case has no win that ended on its path; --require-door exits 1
// when a case has no counted win through the named Table door, e.g.
// road:chaos=storm (the mutation checks use them).
// SIM_MUTANT passes through to every child (scripts/mutation.js).
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, execSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const GODPATHS = Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/godpaths.json'), 'utf8')).paths);
// ROAD_HOLD=1: league and dark decline a neighbour's raised realm link
// (their own roads need unbound neighbours; see those policies' setup).
const ROADS = { 'road:reference': { policy: 'reference', lead: 'coop' }, 'road:league': { policy: 'reference-league', lead: 'coop', link: true, env: { ROAD_HOLD: '1' } },
  'road:chaos': { policy: 'reference-chaos', lead: 'chaos' }, 'road:dark': { policy: 'reference-dark', lead: 'dom', env: { ROAD_HOLD: '1' } } };
const CASES = {};
for (const p of GODPATHS) CASES[p] = { id: p, kind: 'god', policy: 'reference', env: { AMBITION_PATH: p }, build: 'magic' };
CASES.none = { id: 'none', kind: 'none', policy: 'reference', env: { AMBITION_PATH: 'none' }, build: 'magic, no class' };
CASES.physical = { id: 'physical', kind: 'physical', policy: 'reference', env: { AMBITION_PATH: 'physical' }, build: 'physical' };
for (const [id, r] of Object.entries(ROADS)) CASES[id] = { id, kind: 'road', policy: r.policy, env: r.env || {}, lead: r.lead, link: !!r.link, build: 'unforced' };
// door:<path> (2026-12-17, policies/doorseek.js): the reference bot that takes that
// Table door when offered, without reading the bar, so the doors the reference
// bots rarely close are measured. Counted when the run closed that door.
for (const door of ['relay', 'storm', 'defiant', 'assimilated']) CASES['door:' + door] = { id: 'door:' + door, kind: 'door', policy: 'doorseek', env: { DOORSEEK_DOOR: door }, door, build: 'unforced' };

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };

function parseSeeds(text) {
  const out = [];
  for (const part of String(text).split(',').map(s => s.trim()).filter(Boolean)) {
    const m = /^(\d+)-(\d+)$/.exec(part);
    if (m) { for (let s = +m[1]; s <= +m[2]; s++) out.push(s); }
    else if (/^\d+$/.test(part)) out.push(+part);
    else throw Error('bad seed spec ' + part);
  }
  if (!out.length || new Set(out).size !== out.length) throw Error('empty or duplicate seeds');
  return out;
}
function pickCases(text) {
  if (!text || text === 'all') return Object.keys(CASES);
  const ids = text.split(',').map(s => s.trim()).filter(Boolean);
  for (const id of ids) if (!CASES[id]) throw Error('unknown case ' + id + ' (cases: ' + Object.keys(CASES).join(', ') + ')');
  return ids;
}

// ---------------- child: one case, one seed ----------------
// observe(Game, obs): what the bearer and Haven are, read without changing
// anything (no lazy state creation: the roads read waits for its records).
function observe(Game, obs) {
  const s = (Game.state && Game.state.scholar) || {};
  const d = s.day || 0;
  // tenure: one row per bearer in turn (a successor is a new row), what that
  // bearer held while they bore Haven's System: most magic, a class, gods.
  const who = Game.villagerId || '?';
  let ten = obs.tenure[obs.tenure.length - 1];
  if (!ten || ten.who !== who) { const prev = ten; ten = { who, from: d, magic: 0, cls: false, gods: [], heirsFree: prev ? prev.free : null, heirTrust: prev ? prev.topTrust : null, heirFreeTrust: prev ? prev.freeTrust : null }; obs.tenure.push(ten); }
  // physical heirs (2026-12-17, tracks.json systemRefusal): how many living
  // villagers hold no magic, so a successor could be physical. heirsFree on a
  // row is the count the day before that bearer took the System.
  try {
    const v = (Game.state && Game.state.village) || {};
    // topTrust / freeTrust: the most any villager, and any magic-free one,
    // trusts the bearer (the village hands the System to the top one).
    let free = 0, topTrust = null, freeTrust = null;
    for (const id of (Game.npcIds ? Game.npcIds() : [])) {
      if (id === who) continue;
      const t = (v.trust || {})[id] || 0;
      if (topTrust == null || t > topTrust) topTrust = t;
      const held = (v.npcAbilities || {})[id] || [];
      if (!held.some(a => { const def = Game.abilityDef ? Game.abilityDef((a && (a.evolvedFrom || a.id)) || a) : null; return def && def.lane === 'magic'; })) { free++; if (freeTrust == null || t > freeTrust) freeTrust = t; }
    }
    ten.free = free; ten.topTrust = topTrust; ten.freeTrust = freeTrust;
  } catch (e) { obs.errors.push('heirs: ' + e.message); }
  try {
    const cls = Game.godpathClass ? Game.godpathClass('player') : null;
    obs.endClass = (cls && !cls.lapsed && cls.path) ? cls.path + ':' + (cls.subclass || '-') : null;
    if (cls && !cls.lapsed && cls.path) {
      const k = cls.path + ':' + (cls.subclass || '-');
      if (obs.classes[k] == null) obs.classes[k] = d;
      ten.cls = true;
      obs.classDays[cls.path] = (obs.classDays[cls.path] || 0) + 1;
    }
  } catch (e) { obs.errors.push('class: ' + e.message); }
  try {
    for (const g of ((s.godhood || {}).active || [])) { const id = (g && g.id) || g; if (id && obs.gods[id] == null) obs.gods[id] = d; if (id && !ten.gods.includes(id)) ten.gods.push(id); }
  } catch (e) { obs.errors.push('gods: ' + e.message); }
  try {
    let magic = 0;
    if (obs.bearers[who] == null) obs.bearers[who] = d;
    for (const e of (s.abilities || [])) {
      const id = (e && (e.evolvedFrom || e.id)) || e; const def = Game.abilityDef ? Game.abilityDef(id) : null;
      if (def && def.lane === 'magic') { magic++; const k = who + ':' + id; if (obs.magicFirst[k] == null) obs.magicFirst[k] = d; }
    }
    obs.maxMagic = Math.max(obs.maxMagic, magic);
    ten.magic = Math.max(ten.magic, magic);
    obs.endMagic = magic;
  } catch (e) { obs.errors.push('magic: ' + e.message); }
  // The Table's close records (table.js tableClose: the door, its main read,
  // have and bar), so a lost door can be explained; read where it lives,
  // never created.
  try {
    const T = (s.prog && s.prog.table) || null;
    if (T && Array.isArray(T.closes) && T.closes.length) obs.closes = T.closes.map(c => ({ path: c.path, branch: c.branch, main: c.main, have: c.have, bar: c.bar, open: c.open, day: c.day }));
  } catch (e) { obs.errors.push('closes: ' + e.message); }
  // Duo synergies (src/data/synergies.json flags duo): the first day each
  // was found, and by whom (the bearer, or a villager).
  try {
    const duo = obs._duoIds || (obs._duoIds = new Set(((Game.data && Game.data.synergies) || []).filter(x => (x.flags || []).includes('duo')).map(x => x.id)));
    for (const id of (s.synergies || [])) if (duo.has(id) && obs.duos[id] == null) obs.duos[id] = { who: 'bearer', day: d };
    const ns = ((Game.state.village || {}).npcSynergies) || {};
    for (const vid of Object.keys(ns)) for (const id of ns[vid] || []) if (duo.has(id) && obs.duos[id + '@' + vid] == null) obs.duos[id + '@' + vid] = { who: vid, day: d };
  } catch (e) { obs.errors.push('duos: ' + e.message); }
  try {
    const v = Game.state.village || {}, roads = Game.state.threeRoads;
    if (Game.havenRoads && Array.isArray(v.mship && v.mship.links) && roads && Array.isArray(roads.chaosLog) && Array.isArray(roads.feuds)) {
      const r = Game.havenRoads();
      if (r && r.lead && r.lead !== 'none') obs.leads[r.lead] = (obs.leads[r.lead] || 0) + 1;
      obs.endLead = (r && r.lead) || null;
      if ((v.mship.links || []).some(l => l && l.status === 'active' && (l.kind === 'covenant' || l.kind === 'trade'))) obs.leagueLinkDays++;
    }
  } catch (e) { obs.errors.push('roads: ' + e.message); }
}

async function child() {
  const id = opt('--child'), seed = Number(opt('--seed')), days = Number(opt('--days')), out = opt('--out-file');
  const C = CASES[id];
  if (!C || !Number.isSafeInteger(seed) || !(days > 0) || !out) throw Error('child needs --child <case> --seed --days --out-file');
  for (const [k, v] of Object.entries(C.env)) if (process.env[k] !== v) throw Error('child env ' + k + ' is not ' + v);
  const { runComparison, POLICY_REGISTRY } = require('./sweep-compare');
  const { collect } = require('./scorecard');
  const base = POLICY_REGISTRY[C.policy];
  if (!base) throw Error('no policy ' + C.policy);
  const obs = { classes: {}, classDays: {}, gods: {}, duos: {}, bearers: {}, magicFirst: {}, tenure: [], closes: [], maxMagic: 0, endMagic: null, endClass: null, leads: {}, endLead: null, leagueLinkDays: 0, errors: [] };
  POLICY_REGISTRY[C.policy] = Object.assign({}, base, {
    daily(G, ctx) { obs._ctx = ctx; const r = base.daily ? base.daily(G, ctx) : undefined; observe(G, obs); return r; },
  });
  const t0 = process.hrtime.bigint(); // the harness freezes Date
  const rep = await runComparison({ label: 'paths-win:' + id, seeds: [seed], policies: [C.policy], days, extraMetrics: (Game) => { observe(Game, obs); return collect(Game); } });
  const row = rep.runs[0];
  if (!row) throw Error('no run row (excluded start?)');
  delete obs._duoIds;
  // The Table's door, read against its bar (capable.js doorBarTerm): the
  // presses where reading the bar changed the door, and from what to what.
  obs.barChanged = ((obs._ctx || {}).capBarChangedDoor) || 0;
  obs.barPicks = ((obs._ctx || {}).capBarPicks || []).slice(0, 6);
  delete obs._ctx;
  fs.writeFileSync(out, JSON.stringify({ row, obs, ms: Number((process.hrtime.bigint() - t0) / 1000000n) }));
}

// ---------------- parent ----------------
function taken(C, obs) {
  // atEnd: the run ended (won, if it was won) still on its path: the bearer
  // at the end named on the god path / the policy's road leading Haven's
  // roads. none and physical are read at the end already.
  if (C.kind === 'god') return { taken: !!obs.classDays[C.id], atEnd: !!obs.endClass && obs.endClass.split(':')[0] === C.id, why: obs.classDays[C.id] ? `class on ${C.id} ${obs.classDays[C.id]} days` : 'never named on ' + C.id + (Object.keys(obs.classes).length ? ' (named ' + Object.keys(obs.classes).join(', ') + ')' : ' (no class)') };
  // none / physical, read as the god paths are (2026-12-16): the run took
  // the path when its first bearer played it through their whole tenure (no
  // class / no magic, and no god); a successor arrives with their own build
  // (no verb sheds an ability), so atEnd asks the same of the bearer at the
  // end (the one who won, if it was won). pure: every bearer, every day.
  // Runs without tenure rows (older observers) keep the whole-run reading.
  const gods = Object.keys(obs.gods);
  const T0 = (obs.tenure || [])[0], TL = (obs.tenure || [])[(obs.tenure || []).length - 1];
  if (T0 && C.kind === 'none') {
    const ok = !T0.cls && !T0.gods.length, end = !obs.endClass && !TL.gods.length;
    return { taken: ok, atEnd: ok && end, pure: ok && obs.tenure.every(x => !x.cls && !x.gods.length),
      why: ok ? (end ? 'no class, first bearer and at the end' : `first bearer without a class; ended as ${obs.endClass || 'a god ' + TL.gods.join(', ')}`) : (T0.gods.length ? 'first bearer ascended ' + T0.gods.join(', ') : 'first bearer was named a class') };
  }
  if (T0 && C.kind === 'physical') {
    const ok = T0.magic === 0 && !T0.gods.length, end = obs.endMagic === 0 && !TL.gods.length;
    return { taken: ok, atEnd: ok && end, pure: ok && obs.tenure.every(x => x.magic === 0 && !x.gods.length),
      why: ok ? (end ? 'no magic, first bearer and at the end' : `first bearer held no magic; a successor ended holding ${obs.endMagic} magic${TL.gods.length ? ' and god ' + TL.gods.join(', ') : ''}`) : (T0.gods.length ? 'first bearer ascended ' + T0.gods.join(', ') : `first bearer held up to ${T0.magic} magic`) };
  }
  if (C.kind === 'none') { const ok = !gods.length && !obs.endClass; return { taken: ok, atEnd: ok, pure: ok && !Object.keys(obs.classes).length, why: gods.length ? 'god ascended ' + gods.join(', ') : obs.endClass ? 'ended as ' + obs.endClass : (Object.keys(obs.classes).length ? 'no class at the end (named earlier: ' + Object.keys(obs.classes).join(', ') + ')' : 'never a class') }; }
  if (C.kind === 'physical') { const ok = !gods.length && obs.endMagic === 0; return { taken: ok, atEnd: ok, pure: ok && obs.maxMagic === 0, why: gods.length ? 'god ascended ' + gods.join(', ') : obs.endMagic ? `ended holding ${obs.endMagic} magic` : (obs.maxMagic ? `no magic at the end (held up to ${obs.maxMagic} earlier)` : 'never magic') }; }
  if (C.kind === 'door') {
    const cl = (obs.closes || []).filter(c => c.path === C.door), last = (obs.closes || [])[(obs.closes || []).length - 1];
    return { taken: cl.length > 0, atEnd: !!last && last.path === C.door, why: cl.length ? `closed ${C.door} ${cl.map(c => c.have + '/' + c.bar).join(', ')}` : `never closed ${C.door} (closed ${(obs.closes || []).map(c => c.path).join(', ') || 'none'})` };
  }
  const lead = obs.leads[C.lead] || 0, ok = lead > 0 && (!C.link || obs.leagueLinkDays > 0);
  return { taken: ok, atEnd: ok && obs.endLead === C.lead, why: ok ? `${C.lead} led ${lead} days` : `${C.lead} never led (${JSON.stringify(obs.leads)}${C.link ? ', league link days ' + obs.leagueLinkDays : ''})` };
}

const seenMarker = new Set();
function runChild(job, tmp, days, timeoutS) {
  return new Promise(resolve => {
    const C = CASES[job.id];
    const file = path.join(tmp, job.id.replace(/[^a-z0-9]/gi, '_') + '-' + job.seed + '.json');
    const env = Object.assign({}, process.env, C.env);
    for (const k of ['AMBITION_PATH', 'AMBITION_SUB', 'ROAD_HOLD', 'DOORSEEK_DOOR']) if (!(k in C.env)) delete env[k];
    const child = spawn(process.execPath, [__filename, '--child', job.id, '--seed', String(job.seed), '--days', String(days), '--out-file', file], { cwd: ROOT, env, stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    child.stderr.on('data', d => { err += d; if (err.length > 200000) err = err.slice(-100000); });
    const timer = setTimeout(() => { try { child.kill(); } catch (e) { console.warn('[paths-win] kill: ' + e.message); } }, timeoutS * 1000);
    child.on('close', (code, signal) => {
      clearTimeout(timer);
      for (const line of err.split(/\r?\n/)) if (/^\[mutant\] (applied|INVALID)/.test(line) && !seenMarker.has(line)) { seenMarker.add(line); process.stderr.write(line + '\n'); }
      if (code === 97) process.exit(97);
      if (code !== 0 || !fs.existsSync(file)) return resolve({ ...job, error: (signal ? 'timeout ' : 'exit ' + code + ': ') + err.split(/\r?\n/).filter(Boolean).slice(-3).join(' | ').slice(0, 400) });
      resolve(Object.assign({ ...job }, JSON.parse(fs.readFileSync(file, 'utf8'))));
    });
  });
}

function compact(r) {
  const C = CASES[r.id];
  if (r.error) return { case: r.id, seed: r.seed, error: r.error };
  const row = r.row, x = row.extra || {}, t = taken(C, r.obs), amb = ((row.policyDiagnostics || {}).ambition) || {};
  return {
    case: r.id, policy: C.policy, seed: r.seed, taken: t.taken, atEnd: !!t.atEnd, pure: t.pure == null ? null : t.pure, takenWhy: t.why, endClass: r.obs.endClass, endMagic: r.obs.endMagic, won: !!row.won, day: row.gameDays || row.days,
    endReason: row.endReason, runEnd: x.runEnd || null, lossKind: x.lossKind || null, tableResult: x.tableResult || null,
    tablePath: x.tablePath || null, tableBranch: x.tableBranch || null, seatKind: x.seatKind || null, winTier: x.winTier || null,
    table: row.table, entered: row.entered, waveReach: row.waveReach, rank: row.maxRank,
    classes: r.obs.classes, classDays: r.obs.classDays, gods: r.obs.gods, tenure: r.obs.tenure || null, closes: r.obs.closes || [], barChanged: r.obs.barChanged || 0, bearerDeaths: Object.fromEntries(Object.entries(row.deaths || {}).filter(([k]) => k.indexOf('player:') === 0).map(([k, v]) => [k.slice(7), v])), barPicks: r.obs.barPicks || [], duos: r.obs.duos || {}, bearers: r.obs.bearers || {}, magicFirst: r.obs.magicFirst || {}, maxMagic: r.obs.maxMagic, leads: r.obs.leads, leagueLinkDays: r.obs.leagueLinkDays,
    ambPath: amb.ambPath || null, guard: Object.fromEntries(Object.entries(amb).filter(([k]) => k.startsWith('ambGuard')).map(([k, v]) => [k.slice(8), v])), rerolls: amb.ambDraftRerolls || 0,
    road: x.road || null, nationalShape: x.nationalShape || null, abilities: x.abilities || null,
    errors: [...(r.obs.errors || []), ...((x.errors) || [])].slice(0, 6), policyErrors: ((row.policyDiagnostics || {}).errors || []).slice(0, 6), ms: r.ms,
  };
}

function summarize(ids, runs) {
  const out = {};
  for (const id of ids) {
    const rs = runs.filter(r => r.case === id);
    const ok = rs.filter(r => !r.error), counted = ok.filter(r => r.taken), wins = counted.filter(r => r.won);
    const reasons = {};
    for (const r of counted) { const k = r.won ? 'won' : (r.runEnd || r.endReason || '?'); reasons[k] = (reasons[k] || 0) + 1; }
    const doors = {};
    for (const r of wins) { const k = [r.tablePath, r.tableBranch, r.seatKind].map(v => v || '?').join('/'); doors[k] = (doors[k] || 0) + 1; }
    const subs = {};
    if (CASES[id].kind === 'god') for (const r of counted) for (const k of Object.keys(r.classes || {})) if (k.startsWith(id + ':')) subs[k.split(':')[1]] = (subs[k.split(':')[1]] || 0) + 1;
    const gods = {};
    for (const r of counted) for (const g of Object.keys(r.gods || {})) gods[g] = (gods[g] || 0) + 1;
    const lostDoors = {};
    for (const r of counted) for (const c of r.closes || []) if (c.have < c.bar) { const k = c.path + '/' + c.branch + ' (' + c.main + ')'; lostDoors[k] = lostDoors[k] || []; lostDoors[k].push(c.have + '/' + c.bar); }
    const duos = {};
    for (const r of ok) for (const k of Object.keys(r.duos || {})) { const sid = k.split('@')[0]; const who = (r.duos[k] || {}).who === 'bearer' ? 'bearer' : 'villager'; duos[sid] = duos[sid] || { bearer: 0, villager: 0 }; duos[sid][who]++; }
    out[id] = {
      duos, lostDoors,
      runs: rs.length, failed: rs.length - ok.length, excluded: ok.length - counted.length, counted: counted.length, wins: wins.length,
      excludedWins: ok.filter(r => !r.taken && r.won).length, atEnd: counted.filter(r => r.atEnd).length, winsAs: wins.filter(r => r.atEnd).length, pure: counted.filter(r => r.pure).length, pureWins: wins.filter(r => r.pure).length,
      meanWinDay: wins.length ? Math.round(wins.reduce((t, r) => t + r.day, 0) / wins.length) : null,
      reasons, doors, subclasses: subs, gods,
      excludedWhy: ok.filter(r => !r.taken).map(r => `${r.seed}: ${r.takenWhy}`),
    };
  }
  return out;
}

function table(ids, sum, seeds) {
  const L = ['| path | build | policy | counted/' + seeds.length + ' | wins/counted | won as the path (ended on it) | mean win day | run ends (counted runs) | doors won (path/branch/seat) | excluded (of them won) | pure counted (won) | failed |', '|---|---|---|---|---|---|---|---|---|---|---|---|'];
  for (const id of ids) {
    const s = sum[id], C = CASES[id];
    L.push(`| ${id} | ${C.build} | ${C.policy}${Object.entries(C.env).map(([k, v]) => ' ' + k + '=' + v).join('')} | ${s.counted} | **${s.wins}/${s.counted}** | ${s.winsAs}/${s.atEnd} | ${s.meanWinDay == null ? '-' : s.meanWinDay} | ${Object.entries(s.reasons).map(([k, v]) => k + ' ' + v).join(', ') || '-'} | ${Object.entries(s.doors).map(([k, v]) => k + ' ' + v).join(', ') || '-'} | ${s.excluded} (${s.excludedWins}) | ${C.kind === 'none' || C.kind === 'physical' ? s.pure + ' (' + s.pureWins + ')' : '-'} | ${s.failed} |`);
  }
  return L.join('\n');
}

async function main() {
  if (opt('--child')) return child();
  const ids = pickCases(opt('--cases', 'all'));
  const seeds = parseSeeds(opt('--seeds', '27001-27016'));
  const days = Number(opt('--days', 250));
  const par = Math.max(1, Math.min(10, Number(opt('--par', Math.max(1, Math.min(10, os.cpus().length - 1))))));
  const timeoutS = Number(opt('--timeout', 3600));
  const outDir = opt('--out', null);
  const reqWin = opt('--require-win', null), reqTaken = opt('--require-taken', null), reqWinAs = opt('--require-win-as', null), reqDoor = opt('--require-door', null);
  const jobs = [];
  for (const id of ids) for (const seed of seeds) jobs.push({ id, seed });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'paths-win-'));
  const t0 = Date.now();
  console.log(`paths-win: ${ids.length} cases x ${seeds.length} seeds x ${days} days = ${jobs.length} runs, par ${par}${process.env.SIM_MUTANT ? ', mutant ' + process.env.SIM_MUTANT : ''}`);
  const results = new Array(jobs.length);
  let next = 0, done = 0;
  async function worker() {
    while (next < jobs.length) {
      const i = next++;
      results[i] = await runChild(jobs[i], tmp, days, timeoutS);
      done++;
      const r = results[i];
      console.log(`  [${done}/${jobs.length}] ${r.id} ${r.seed}: ${r.error ? 'FAILED ' + r.error.slice(0, 160) : `won=${!!r.row.won} day=${r.row.gameDays} end=${(r.row.extra || {}).runEnd || r.row.endReason} taken=${taken(CASES[r.id], r.obs).taken}`}`);
    }
  }
  await Promise.all(Array.from({ length: Math.min(par, jobs.length) }, worker));
  fs.rmSync(tmp, { recursive: true, force: true });
  const runs = results.map(compact);
  const sum = summarize(ids, runs);
  const command = 'node scripts/paths-win.js ' + args.join(' ');
  console.log('\n' + table(ids, sum, seeds));
  if (outDir) {
    const dir = path.resolve(ROOT, outDir);
    fs.mkdirSync(dir, { recursive: true });
    let commit = 'unknown';
    try { commit = execSync('git rev-parse HEAD', { cwd: ROOT }).toString().trim(); } catch (e) { console.warn('[paths-win] git: ' + e.message); }
    fs.writeFileSync(path.join(dir, 'runs.jsonl'), runs.map(r => JSON.stringify(r)).join('\n') + '\n');
    fs.writeFileSync(path.join(dir, 'summary.json'), JSON.stringify({ generated: new Date().toISOString(), commit, node: process.version, command, seeds, days, cases: ids.map(id => CASES[id]), summary: sum, minutes: +((Date.now() - t0) / 60000).toFixed(1) }, null, 1));
    const ex = ids.filter(id => sum[id].excluded).map(id => `- **${id}**: ${sum[id].excludedWhy.join('; ')}`).join('\n');
    const subs = ids.filter(id => CASES[id].kind === 'god').map(id => `- ${id}: subclasses named ${JSON.stringify(sum[id].subclasses)}, gods ascended ${JSON.stringify(sum[id].gods)}`).join('\n');
    fs.writeFileSync(path.join(dir, 'README.md'), [
      '# Is the game winnable from every path? (paths-win.js)', '',
      `Generated ${new Date().toISOString().slice(0, 16)}Z from commit ${commit.slice(0, 10)} (plus the working tree it ran on), Node ${process.version}, ${((Date.now() - t0) / 60000).toFixed(0)} minutes.`, '',
      'Exact command:', '', '```', command, '```', '',
      table(ids, sum, seeds), '',
      'A win is `Game.won` (a Table door walked to its end). Counted runs are those that took their path (see the header of `scripts/paths-win.js`); run ends list counted runs only: `won`, the engine\'s run-end reason, or `survived` (still playing at the day cap: censored, not a loss).', '',
      'Columns: *counted* = runs that took the path (god path: the game named the bearer\'s class on it on some day; road: it led Haven\'s roads on some day; none / physical: the first bearer never held a class / any magic and never ascended, through their whole tenure). *won as the path* = wins whose run ended still on the path, over counted runs that ended on it (the bearer at the end named on that god path; the road still leading; none / physical: the bearer at the end without class / magic and god). *excluded (of them won)* = runs that never took the path, and how many of those still won. *pure* (none / physical) = counted runs where no bearer ever held a class / any magic.', '',
      '## Excluded runs (the path was never taken)', '', ex || 'None.', '',
      '## Classes and gods on the god-path arms', '', subs, '',
      '## Doors lost at the Table (counted runs: the door, its main read, have/bar)', '', ids.map(id => `- ${id}: ${Object.entries(sum[id].lostDoors).map(([k, v]) => `${k} ${v.join(', ')}`).join('; ') || 'none'}`).join('\n'), '',
      '## Duo synergies found (runs where the bearer / a villager found each)', '', ids.map(id => `- ${id}: ${Object.entries(sum[id].duos).map(([k, v]) => `${k} ${v.bearer}/${v.villager}`).join(', ') || 'none'}`).join('\n'), '',
    ].join('\n'));
    console.log('wrote ' + path.relative(ROOT, dir));
  }
  let code = runs.some(r => r.error) ? 1 : 0;
  const need = (spec) => spec === 'all' ? ids : spec.split(',');
  if (reqWin) for (const id of need(reqWin)) if (!sum[id] || !sum[id].wins) { console.log(`REQUIRE-WIN: ${id} has no counted win`); code = 1; }
  if (reqWinAs) for (const id of need(reqWinAs)) if (!sum[id] || !sum[id].winsAs) { console.log(`REQUIRE-WIN-AS: ${id} has no win that ended on its path`); code = 1; }
  if (reqDoor) for (const pair of reqDoor.split(',')) {
    const cut = pair.lastIndexOf('='), id = pair.slice(0, cut), door = pair.slice(cut + 1);
    const through = runs.filter(r => r.case === id && r.taken && r.won && r.tablePath === door).length;
    if (cut < 1 || !through) { console.log(`REQUIRE-DOOR: ${id} has no counted win through the ${door} door`); code = 1; }
  }
  if (reqTaken) for (const id of need(reqTaken)) if (!sum[id] || !sum[id].counted) { console.log(`REQUIRE-TAKEN: ${id} never took its path`); code = 1; }
  return code;
}

if (require.main === module) main().then(c => { process.exitCode = c || 0; }, e => { console.error(e); process.exitCode = 2; });
module.exports = { CASES, taken, summarize };
