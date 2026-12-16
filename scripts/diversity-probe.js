#!/usr/bin/env node
// diversity-probe.js: did the port to the play loop trash character
// diversity? (Steve 2026-12-15: "Did we trash our character diversity in the
// port over?")
//
// Plays the same people two ways, on the shared harness, and records what
// each one did and what came of it: the play loop's own bot
// (scripts/policies/playloop.js, only what the play loop's screens offer)
// and the capable bot (the classic engine's verbs). A character's difference
// is kept when behaviour or outcome still varies with who they are; it is
// lost where the classic engine varies by character and the play loop does
// not.
//
// Who: actual offered cards only (setupGame {occupation}, docs/JOB-COHORTS.md).
// A seed whose four offered cards hold no such occupation is not played; the
// discovery pass finds, per origin, the first seeds (from 1 up) that offer it.
//
// Records per run (one JSON line): the starting person (occupation, origin,
// familiarity tier, skills, languages, items), the player's top-level verbs
// during the policy's own hooks (journeys by kind, place actions by label,
// counter verbs, classic verbs), ability/skill uses (noteAbilityUse, which
// also logs every modifier that reached an outcome), the classic ability
// bar's non-combat offers per check (activatableAbilities) and what the play
// loop offered of the same (Game.placeSkillActions, when the build has it),
// food got by the player's own gathering verbs, System abilities and skill
// levels gained by the first bearer, trust, talks, survival, and the
// villagers: temperament, sharing style, work done, tellings at the fire.
//
// Usage (driver):
//   node scripts/diversity-probe.js [--occs a,b] [--origins "A|B"] [--policies playloop,capable]
//        [--seeds 8] [--days 60] [--par 8] [--bank 600] [--out <dir>] [--narration]
// Writes <out>/discovery.json, <out>/runs.jsonl, <out>/summary.json, <out>/summary.md.
// Child (one run): node scripts/diversity-probe.js --child '<json>'  -> one JSON line on stdout.
// Discovery (one seed, one origin): node scripts/diversity-probe.js --discover <seed> '<origin>'
// One harness per process (AGENTS.md); children run in parallel.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const has = k => args.includes(k);

const DEFAULT_OCCS = ['hunting_guide', 'rancher', 'butcher', 'fisherman', 'forager', 'er_nurse', 'farmer', 'truck_driver', 'interpreter', 'soldier'];
const DEFAULT_ORIGINS = ['Columbus, Ohio', 'Berlin, Germany', 'Lagos, Nigeria'];

// The player's verbs we count (top level only, inside the policy's hooks).
const VERBS = [
  'journeyStart', 'areaDo', 'landmarkAct', 'counterDo', 'gardenDo', 'standoffStrike', 'standoffMove', 'standoffWalkOut', 'clearBlockage',
  'placeSkillDo',
  'travelTo', 'doAction', 'cellInteract', 'huntAnimal', 'examineCell', 'searchCell', 'corpseLootAll', 'corpseTakeItem', 'setTrap', 'checkTraps',
  'craft', 'cookFood', 'cleanCarcass', 'preserveFood', 'talkTo', 'convoTurn', 'giveFood', 'teachPlant', 'assignTask', 'treatVillager', 'tendVillager',
  'useAbility', 'activateAbility', 'makePlot', 'sowPlot', 'tendGarden', 'harvestGarden', 'hostFeast', 'proposeTrade', 'eat',
];
// Of those, the ones that bring food in by the player's own hands.
const GATHER = new Set(['areaDo', 'landmarkAct', 'doAction', 'cellInteract', 'huntAnimal', 'searchCell', 'corpseLootAll', 'corpseTakeItem', 'checkTraps', 'useAbility', 'activateAbility', 'placeSkillDo', 'harvestGarden']);
// Which argument names the verb's kind in the count's key.
const KEY_ARG = { journeyStart: a => a[0] && a[0].kind, areaDo: a => a[2], counterDo: a => a[0], gardenDo: a => a[0], doAction: a => a[0], useAbility: a => a[0] + '.' + a[1], activateAbility: a => a[0], placeSkillDo: a => a[0], standoffMove: a => a[0] };

async function child(spec) {
  const R = require('./sim-harness.js');
  const pmod = require(path.join(__dirname, 'policies', spec.policy + '.js'));
  const policy = pmod[spec.policy] || pmod;
  const { Game: G } = await R.loadGame({ seed: spec.seed, narration: !!spec.narration });
  const sel = await R.quietLog(() => R.setupGame(G, spec.origin, undefined, { occupation: spec.occ }));
  const base = { seed: spec.seed, origin: spec.origin, occ: spec.occ, policy: spec.policy, days: spec.days, narration: !!spec.narration };
  if (!sel || sel.status !== 'played') return Object.assign(base, { status: 'excluded', reason: sel && sel.reason, offered: sel && sel.offered });
  const s0 = G.state.scholar;
  const startBearer = G.villagerId;
  const occDef = G.data.characterGen.occupations.find(o => o.id === spec.occ) || {};
  const skillsOf = () => { const k = ((G.state.codex || {}).skills) || {}; const o = {}; for (const [id, e] of Object.entries(k)) o[id] = (e && e.level) || 0; return o; };
  const startSkills = skillsOf();
  const start = {
    bearer: startBearer, famTier: s0.famTier || null, stats: Object.assign({}, s0.stats || {}),
    skills: startSkills, languages: Object.assign({}, s0.languages || {}),
    items: (s0.inventory || []).map(i => i.itemId || i.name), granted: occDef.granted || [],
    knowsSnare: !!occDef.knowsSnare, knowsPit: !!occDef.knowsPit, huntTier: occDef.huntTier || null, kcalPerDay: occDef.kcalPerDay || null,
  };

  // ---- the player's verbs, top level, inside the policy's hooks ----
  const A = { verbs: {}, food: 0, foodBy: {}, uses: {}, usesBy: {}, offerClassic: {}, offerPlay: {}, offerChecks: 0, ate: 0, talked: {}, firstBearerEnd: null };
  let inHook = 0, depth = 0;
  const foodHeld = () => {
    let t = 0;
    const add = (list) => { for (const i of (list || [])) { if (!i) continue; const u = i.units == null ? 1 : i.units; t += ((i.kcalEach || 0) || (i.rawKcal || 0)) * u; } };
    add(G.state.scholar.inventory);
    try { add(G.prepStash ? G.prepStash() : []); } catch (e) { console.warn('[diversity] stash', e.message); }
    return t;
  };
  for (const v of VERBS) {
    const orig = G[v];
    if (typeof orig !== 'function') continue;
    G[v] = function () {
      const top = inHook > 0 && depth === 0;
      const fightNow = top && !!(G.inCombat && G.inCombat());
      depth++;
      const f0 = top && GATHER.has(v) ? foodHeld() : 0;
      try { return orig.apply(this, arguments); }
      finally {
        depth--;
        if (top) {
          let k = v;
          try { const kf = KEY_ARG[v]; const sub = kf ? kf(arguments) : null; if (sub != null) k = v + (fightNow ? '@fight' : '') + ':' + String(sub).replace(/\s*[←-⇿]\s*$/, '').slice(0, 40); } catch (e) { console.warn('[diversity] key', e.message); }
          A.verbs[k] = (A.verbs[k] || 0) + 1;
          if (v === 'talkTo' && arguments[0] != null) A.talked[arguments[0]] = 1;
          if (GATHER.has(v)) { const d = foodHeld() - f0; if (d > 0) { A.food += d; A.foodBy[k] = (A.foodBy[k] || 0) + d; } }
        }
      }
    };
  }
  // A skill or ability reached play (its own use, or a modifier that applied).
  const nau = G.noteAbilityUse;
  G.noteAbilityUse = function (id, c) {
    // Only what the bearer holds: some callers note a use without asking.
    let held = false;
    try { held = !!G.hasAbility(id); } catch (e) { console.warn('[diversity] hasAbility', e.message); }
    if (held && G.villagerId === startBearer) { A.uses[id] = (A.uses[id] || 0) + 1; if (inHook) A.usesBy[id] = (A.usesBy[id] || 0) + 1; }
    return nau.apply(this, arguments);
  };
  // What the screens offer of the character's own actions out of a fight.
  const offers = () => {
    if (G.over || (G.inCombat && G.inCombat())) return;
    A.offerChecks++;
    try {
      for (const a of (G.activatableAbilities() || [])) if (!a.combat) { const id = a.id; A.offerClassic[id] = (A.offerClassic[id] || 0) + 1; }
    } catch (e) { console.warn('[diversity] activatable', e.message); }
    try {
      if (typeof G.placeSkillActions === 'function') for (const a of (G.placeSkillActions() || [])) A.offerPlay[a.id] = (A.offerPlay[a.id] || 0) + 1;
    } catch (e) { console.warn('[diversity] placeSkillActions', e.message); }
  };
  // Villagers: who works for Haven, who tells at the fire.
  const V = { work: {}, told: {}, shown: [], voiced: 0, shownLines: 0 };
  const rec = G.recordWorkHist;
  if (rec) G.recordWorkHist = function (vid, kcal) { V.work[vid] = (V.work[vid] || 0) + (Math.round(kcal) || 0); return rec.apply(this, arguments); };
  const hf = G.placeLoreHearFire;
  if (hf) G.placeLoreHearFire = function () { const r = hf.apply(this, arguments); for (const a of (r || [])) if (a && a.who && a.who !== 'you') V.told[a.who] = (V.told[a.who] || 0) + 1; return r; };
  // Fire tellings as the play loop's fire hears them (journeys fireEvening):
  // in a tongue the bearer shares, or in the teller's own.
  const F = { tellings: 0, foreign: 0, seen: new WeakSet() };
  const fe = G.fireEvening;
  if (fe) G.fireEvening = function () { const r = fe.apply(this, arguments); for (const h of (r || [])) { if (!h || h.who === 'you' || F.seen.has(h)) continue; F.seen.add(h); F.tellings++; if (h.voice && h.voice.shared === false) F.foreign++; } return r; };
  const ps = G.playShow;
  if (ps) G.playShow = function (items) { for (const it of (items || [])) { V.shownLines++; if (V.shown.length < 4000) V.shown.push(String(it && it.text || '')); } return ps.apply(this, arguments); };
  // With narration on: every line the classic log would show (say), to
  // compare with what the play loop's screens show (playShow).
  const said = [];
  if (spec.narration) {
    const sy = G.say;
    G.say = function () { if (said.length < 20000) said.push(Array.prototype.slice.call(arguments).join(' ')); return sy.apply(this, arguments); };
  }
  const eatTele = G.tele;
  G.tele = function (type, data) { if (type === 'eat' && data && G.villagerId === startBearer) A.ate += data.ateKcal || 0; return eatTele.apply(this, arguments); };

  const wrap = (fn) => function () { inHook++; try { return fn.apply(this, arguments); } finally { inHook--; } };
  const wrapped = Object.assign({}, policy);
  for (const k of ['upkeep', 'daily', 'fight', 'contest']) if (typeof policy[k] === 'function') wrapped[k] = wrap(policy[k].bind(policy));
  const up = wrapped.upkeep;
  wrapped.upkeep = function (Gm, ctx) { offers(); return up ? up.apply(this, arguments) : undefined; };
  const dl = wrapped.daily;
  wrapped.daily = function (Gm, ctx) {
    const r = dl ? dl.apply(this, arguments) : undefined;
    if (!A.firstBearerEnd && G.villagerId !== startBearer) A.firstBearerEnd = { day: G.state.scholar.day, skills: A._lastSkills || null, abilities: A._lastAb || [] };
    if (G.villagerId === startBearer) { A._lastSkills = skillsOf(); A._lastAb = (G.state.scholar.abilities || []).map(a => a && (a.id || a)); }
    return r;
  };
  if (policy.setup) wrapped.setup = wrap(policy.setup.bind(policy));
  const res = await R.quietLog(() => R.runDays(G, wrapped, { days: spec.days }));

  const sameBearer = G.villagerId === startBearer;
  const endSkills = sameBearer ? skillsOf() : (A.firstBearerEnd && A.firstBearerEnd.skills) || A._lastSkills || {};
  const endAb = sameBearer ? (G.state.scholar.abilities || []).map(a => a && (a.id || a)) : ((A.firstBearerEnd && A.firstBearerEnd.abilities) || []);
  let skillGain = 0, skillsNew = 0;
  for (const [id, lv] of Object.entries(endSkills)) { const b = startSkills[id] || 0; if (lv > b) { skillGain += lv - b; if (!b) skillsNew++; } }
  const v = G.state.village || {};
  const trust = Object.values(v.trust || {});
  const lin = G.lineage ? G.lineage() : [];
  const residents = (v.roster || []).filter(id => { const p = G.getPerson && G.getPerson(id); return p && !p.dead && id !== G.villagerId; });
  const comm = {};
  const vill = Object.keys(Object.assign({}, V.work, V.told)).concat(residents).filter((x, i, a) => a.indexOf(x) === i).map(vid => {
    const p = G.getPerson ? G.getPerson(vid) : null; const pers = (p && p.personality) || {};
    let cl = null; try { cl = G.commLevel ? G.commLevel(vid).level : null; } catch (e) { cl = null; }
    if (cl) comm[cl] = (comm[cl] || 0) + 1;
    return { vid, temper: pers.temperament || null, sharing: pers.sharing || null, work: V.work[vid] || 0, told: V.told[vid] || 0, alive: !!(p && !p.dead), comm: cl, name: p && p.name || null };
  });
  // Shown lines (play loop) that are a villager's own words in their temperament.
  const tt = G.data.characterGen.temperamentTalk || {};
  const voicedSet = new Map();
  for (const [temp, lines] of Object.entries(tt)) for (const l of lines) voicedSet.set(String(l).replace(/^"|"$/g, '').slice(0, 30), temp);
  const voicedIn = (lines) => { let n = 0; for (const line of lines) for (const k of voicedSet.keys()) if (line.includes(k)) { n++; break; } return n; };
  const voicedShown = voicedIn(V.shown);
  const voicedSaid = voicedIn(said);
  const deaths = (G.state.telemetry || []).filter(e => e.type === 'death' && (e.player || e.kind === 'villager' || e.kind === 'person' || e.kind === 'player')).length;
  return Object.assign(base, {
    status: 'played', start, endReason: res.endReason || null, dayEnd: G.state.scholar.day, over: !!G.over,
    bearerDays: (sameBearer ? G.state.scholar.day : (A.firstBearerEnd ? A.firstBearerEnd.day : G.state.scholar.day)) - 1,
    successions: Math.max(0, lin.length - 1), villageLost: !!G.villageLost || !!(G.state.runEnd && G.state.runEnd.reason === 'village-lost'),
    residents: residents.length, humanDeaths: deaths, pantryEnd: Math.round(G.pantryKcal ? G.pantryKcal() : 0),
    verbs: A.verbs, food: Math.round(A.food), foodBy: A.foodBy, ate: Math.round(A.ate),
    uses: A.uses, usesInHook: A.usesBy, offerClassic: A.offerClassic, offerPlay: A.offerPlay, offerChecks: A.offerChecks,
    skillGain, skillsNew, abilitiesEnd: endAb,
    trustMean: trust.length ? +(trust.reduce((a, b) => a + b, 0) / trust.length).toFixed(1) : null, talkedTo: Object.keys(A.talked).length,
    villagers: vill, commAtEnd: comm, shownLines: V.shownLines, voicedShown, saidLines: said.length, voicedSaid,
    fireTellings: F.tellings, fireForeign: F.foreign, langExposure: Object.assign({}, G.state.scholar.langExposure || {}),
    languagesEnd: Object.assign({}, G.state.scholar.languages || {}),
  });
}

function discover(seed, origin) {
  return (async () => {
    const R = require('./sim-harness.js');
    const { Game: G } = await R.loadGame({ seed });
    await R.quietLog(() => G.genRoster(origin));
    return { seed, origin, offered: G.generatedRoster.filter(p => p.candidate !== false).map(p => p.occupationId) };
  })();
}

// ---------- driver ----------
function runChild(argv, timeoutMs) {
  return new Promise((resolve) => {
    const p = spawn(process.execPath, [__filename].concat(argv), { stdio: ['ignore', 'pipe', 'pipe'], env: process.env });
    let out = '', err = '';
    const t = setTimeout(() => { p.kill(); err += '\n[timeout]'; }, timeoutMs);
    p.stdout.on('data', d => { out += d; });
    p.stderr.on('data', d => { err += d; });
    p.on('close', code => { clearTimeout(t); resolve({ code, out, err }); });
  });
}
async function pool(jobs, par, fn) {
  let i = 0; const res = new Array(jobs.length);
  await Promise.all(Array.from({ length: par }, async () => { while (i < jobs.length) { const k = i++; res[k] = await fn(jobs[k], k); } }));
  return res;
}

const mean = a => a.length ? a.reduce((t, x) => t + x, 0) / a.length : 0;
// Share of a metric's variance that lies between occupations (eta squared),
// within one origin, averaged over origins (weighted by runs).
function eta2(rows, f) {
  let between = 0, total = 0;
  const byOrigin = {};
  for (const r of rows) (byOrigin[r.origin] = byOrigin[r.origin] || []).push(r);
  for (const list of Object.values(byOrigin)) {
    const vals = list.map(f), m = mean(vals);
    total += vals.reduce((t, x) => t + (x - m) ** 2, 0);
    const byOcc = {};
    list.forEach((r, i) => (byOcc[r.occ] = byOcc[r.occ] || []).push(vals[i]));
    for (const g of Object.values(byOcc)) between += g.length * (mean(g) - m) ** 2;
  }
  return total > 0 ? between / total : 0;
}
// Distance between two verb profiles (Jensen-Shannon, base 2, 0..1).
function jsd(p, q) {
  const keys = new Set(Object.keys(p).concat(Object.keys(q)));
  const sp = Object.values(p).reduce((a, b) => a + b, 0) || 1, sq = Object.values(q).reduce((a, b) => a + b, 0) || 1;
  let d = 0;
  for (const k of keys) {
    const a = (p[k] || 0) / sp, b = (q[k] || 0) / sq, m = (a + b) / 2;
    if (a > 0) d += 0.5 * a * Math.log2(a / m);
    if (b > 0) d += 0.5 * b * Math.log2(b / m);
  }
  return d;
}
function sumProfiles(list) { const o = {}; for (const r of list) for (const [k, n] of Object.entries(r)) o[k] = (o[k] || 0) + n; return o; }
// Between-occupation profile distance against the seed-to-seed floor:
// mean JSD between occupation profiles (each pooled over half its seeds)
// minus mean JSD between the two halves of the same occupation.
function profileSpread(rows, get) {
  const byOcc = {};
  for (const r of rows) (byOcc[r.occ + '|' + r.origin] = byOcc[r.occ + '|' + r.origin] || []).push(r);
  const halves = {};
  for (const [k, list] of Object.entries(byOcc)) {
    const a = list.filter((_, i) => i % 2 === 0), b = list.filter((_, i) => i % 2 === 1);
    halves[k] = [sumProfiles(a.map(get)), sumProfiles(b.map(get))];
  }
  const keys = Object.keys(halves);
  let within = [], between = [];
  for (const k of keys) within.push(jsd(halves[k][0], halves[k][1]));
  for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) {
    if (keys[i].split('|')[1] !== keys[j].split('|')[1]) continue;
    between.push(jsd(halves[keys[i]][0], halves[keys[j]][1]), jsd(halves[keys[i]][1], halves[keys[j]][0]));
  }
  return { between: +mean(between).toFixed(3), within: +mean(within).toFixed(3), excess: +(mean(between) - mean(within)).toFixed(3) };
}
const nonCombatUses = r => Object.entries(r.verbs || {}).filter(([k]) => /^(placeSkillDo|activateAbility|useAbility):/.test(k)).reduce((t, [, n]) => t + n, 0);
// The person's own know-how from before: occupation grants and the skills
// they started with.
const ownSkillUses = r => [...new Set((r.start.granted || []).concat(Object.keys(r.start.skills || {})))].reduce((t, id) => t + ((r.uses || {})[id] || 0), 0);
const offeredOwn = (r, key) => Object.keys(r[key] || {}).length;

function summarise(rows) {
  const played = rows.filter(r => r.status === 'played');
  const pols = [...new Set(played.map(r => r.policy))];
  const METRICS = {
    'food got by own hands (kcal)': r => r.food,
    'own occupation skills reaching play (uses)': ownSkillUses,
    'all skill/ability uses (first bearer)': r => Object.values(r.uses || {}).reduce((a, b) => a + b, 0),
    'non-combat skill/ability actions taken': nonCombatUses,
    'character actions offered (distinct, classic bar)': r => offeredOwn(r, 'offerClassic'),
    'character actions offered (distinct, play loop)': r => offeredOwn(r, 'offerPlay'),
    'skill levels gained (first bearer)': r => r.skillGain,
    'System abilities held at end (first bearer)': r => (r.abilitiesEnd || []).length,
    'trust mean at end': r => r.trustMean || 0,
    'people talked to': r => r.talkedTo,
    'days as bearer': r => r.bearerDays,
    'residents alive at end': r => r.residents,
  };
  const out = { policies: {}, byOcc: {}, counts: {} };
  for (const p of pols) {
    const R = played.filter(r => r.policy === p);
    out.counts[p] = R.length;
    out.policies[p] = { eta2: {}, mean: {}, profile: profileSpread(R, r => r.verbs || {}), useProfile: profileSpread(R, r => r.uses || {}) };
    for (const [name, f] of Object.entries(METRICS)) { out.policies[p].eta2[name] = +eta2(R, f).toFixed(3); out.policies[p].mean[name] = +mean(R.map(f)).toFixed(1); }
    out.byOcc[p] = {};
    const occs = [...new Set(R.map(r => r.occ))];
    for (const o of occs) {
      const L = R.filter(r => r.occ === o);
      const verbTop = Object.entries(sumProfiles(L.map(r => r.verbs || {}))).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => k + ' ' + (n / L.length).toFixed(1));
      const useTop = Object.entries(sumProfiles(L.map(r => r.uses || {}))).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => k + ' ' + (n / L.length).toFixed(1));
      out.byOcc[p][o] = { n: L.length, food: Math.round(mean(L.map(r => r.food))), ownSkill: +mean(L.map(ownSkillUses)).toFixed(1), nonCombat: +mean(L.map(nonCombatUses)).toFixed(1),
        offeredClassic: +mean(L.map(r => offeredOwn(r, 'offerClassic'))).toFixed(1), offeredPlay: +mean(L.map(r => offeredOwn(r, 'offerPlay'))).toFixed(1),
        skillGain: +mean(L.map(r => r.skillGain)).toFixed(1), abilities: +mean(L.map(r => (r.abilitiesEnd || []).length)).toFixed(1),
        trust: +mean(L.map(r => r.trustMean || 0)).toFixed(1), bearerDays: +mean(L.map(r => r.bearerDays)).toFixed(1), lost: L.filter(r => r.villageLost).length,
        verbTop, useTop };
    }
    // Villagers: work and fire tellings by sharing style and temperament.
    const vs = [].concat(...R.map(r => (r.villagers || []).map(v => Object.assign({ run: r.seed + r.origin + r.occ }, v))));
    const group = (k) => { const g = {}; for (const v of vs) { const key = v[k] || '?'; (g[key] = g[key] || []).push(v); } const o = {}; for (const [key, L] of Object.entries(g)) o[key] = { n: L.length, work: Math.round(mean(L.map(v => v.work))), told: +mean(L.map(v => v.told)).toFixed(1) }; return o; };
    out.policies[p].villagers = { bySharing: group('sharing'), byTemper: group('temper'), byComm: group('comm'),
      eta2WorkBySharing: +eta2(vs.map(v => Object.assign({}, v, { occ: v.sharing, origin: 'all' })), v => v.work).toFixed(3),
      eta2ToldBySharing: +eta2(vs.map(v => Object.assign({}, v, { occ: v.sharing, origin: 'all' })), v => v.told).toFixed(3),
      eta2WorkByTemper: +eta2(vs.map(v => Object.assign({}, v, { occ: v.temper, origin: 'all' })), v => v.work).toFixed(3),
      eta2ToldByTemper: +eta2(vs.map(v => Object.assign({}, v, { occ: v.temper, origin: 'all' })), v => v.told).toFixed(3),
      shownLines: R.reduce((t, r) => t + (r.shownLines || 0), 0), voicedShown: R.reduce((t, r) => t + (r.voicedShown || 0), 0),
      fireTellings: R.reduce((t, r) => t + (r.fireTellings || 0), 0), fireForeign: R.reduce((t, r) => t + (r.fireForeign || 0), 0),
      langExposureMean: +mean(R.map(r => Object.values(r.langExposure || {}).reduce((a, b) => a + b, 0))).toFixed(2),
      runsLearning: R.filter(r => Object.values(r.langExposure || {}).some(x => x > 0)).length, runs: R.length };
  }
  return out;
}

function markdown(S, meta) {
  const pols = Object.keys(S.policies);
  let md = `# Diversity probe summary\n\n${meta}\n\nRuns played: ${pols.map(p => p + ' ' + S.counts[p]).join(', ')}.\n\n`;
  md += '## Share of variance between occupations (eta squared, within origin)\n\n| metric | ' + pols.join(' | ') + ' |\n|---|' + pols.map(() => '---').join('|') + '|\n';
  for (const name of Object.keys(S.policies[pols[0]].eta2)) md += `| ${name} | ${pols.map(p => S.policies[p].eta2[name] + ' (mean ' + S.policies[p].mean[name] + ')').join(' | ')} |\n`;
  md += '\n## Verb and use profiles: distance between occupations vs seed-to-seed floor (JSD)\n\n| policy | verbs between | verbs within | verbs excess | uses between | uses within | uses excess |\n|---|---|---|---|---|---|---|\n';
  for (const p of pols) { const a = S.policies[p].profile, b = S.policies[p].useProfile; md += `| ${p} | ${a.between} | ${a.within} | ${a.excess} | ${b.between} | ${b.within} | ${b.excess} |\n`; }
  for (const p of pols) {
    md += `\n## ${p}: per occupation (mean per run)\n\n| occupation | n | food | own skill uses | non-combat actions | offered classic | offered play loop | skill lv gained | abilities | trust | bearer days | lost | top verbs | top uses |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|\n`;
    for (const [o, r] of Object.entries(S.byOcc[p])) md += `| ${o} | ${r.n} | ${r.food} | ${r.ownSkill} | ${r.nonCombat} | ${r.offeredClassic} | ${r.offeredPlay} | ${r.skillGain} | ${r.abilities} | ${r.trust} | ${r.bearerDays} | ${r.lost} | ${r.verbTop.join('; ')} | ${r.useTop.join('; ')} |\n`;
  }
  for (const p of pols) {
    const V = S.policies[p].villagers;
    md += `\n## ${p}: villagers\n\nWork for Haven (kcal) and tellings at the fire, by sharing style: eta2 work ${V.eta2WorkBySharing}, told ${V.eta2ToldBySharing}; by temperament: work ${V.eta2WorkByTemper}, told ${V.eta2ToldByTemper}. Lines shown on the play loop's screens: ${V.shownLines}, of them a villager's temperament line: ${V.voicedShown}. Fire tellings heard on the play loop's fire: ${V.fireTellings || 0}, in a tongue the bearer does not share: ${V.fireForeign || 0}. Language exposure gained per run (all tongues): ${V.langExposureMean}; runs where the bearer heard a foreign tongue at all: ${V.runsLearning}/${V.runs}.\n\n| sharing | n | work | told |\n|---|---|---|---|\n`;
    for (const [k, r] of Object.entries(V.bySharing)) md += `| ${k} | ${r.n} | ${r.work} | ${r.told} |\n`;
    md += '\n| temperament | n | work | told |\n|---|---|---|---|\n';
    for (const [k, r] of Object.entries(V.byTemper)) md += `| ${k} | ${r.n} | ${r.work} | ${r.told} |\n`;
    md += '\n| shared language with the bearer | n | work | told |\n|---|---|---|---|\n';
    for (const [k, r] of Object.entries(V.byComm)) md += `| ${k} | ${r.n} | ${r.work} | ${r.told} |\n`;
  }
  return md;
}

async function driver() {
  const occs = (opt('--occs', '') || DEFAULT_OCCS.join(',')).split(',').filter(Boolean);
  const origins = (opt('--origins', '') || DEFAULT_ORIGINS.join('|')).split('|').filter(Boolean);
  const policies = (opt('--policies', 'playloop,capable')).split(',');
  const nSeeds = Number(opt('--seeds', 8)), days = Number(opt('--days', 60)), par = Number(opt('--par', Math.min(8, os.cpus().length)));
  const bank = Number(opt('--bank', 600));
  const outDir = path.resolve(opt('--out', path.join(os.tmpdir(), 'diversity-probe')));
  fs.mkdirSync(outDir, { recursive: true });
  const narration = has('--narration');
  // Discovery: the first seeds per origin whose offered cards hold each occupation.
  const discFile = path.join(outDir, 'discovery.json');
  let disc = fs.existsSync(discFile) ? JSON.parse(fs.readFileSync(discFile, 'utf8')) : { rows: [] };
  const need = () => { const o = {}; for (const org of origins) for (const oc of occs) { const got = disc.rows.filter(r => r.origin === org && r.offered.includes(oc)).length; if (got < nSeeds) o[org + '|' + oc] = nSeeds - got; } return o; };
  let next = {};
  for (const org of origins) next[org] = disc.rows.filter(r => r.origin === org).reduce((m, r) => Math.max(m, r.seed), 0) + 1;
  while (Object.keys(need()).length) {
    const short = need();
    const orgs = [...new Set(Object.keys(short).map(k => k.split('|')[0]))].filter(o => next[o] <= bank);
    if (!orgs.length) break;
    const jobs = [];
    for (const org of orgs) for (let k = 0; k < par * 4 && next[org] <= bank; k++) jobs.push({ seed: next[org]++, origin: org });
    const res = await pool(jobs, par, j => runChild(['--discover', String(j.seed), j.origin], 120000));
    res.forEach((r, i) => { if (r.code === 0) disc.rows.push(JSON.parse(r.out.trim().split('\n').pop())); else console.error('discover failed', jobs[i], r.err.slice(-400)); });
    fs.writeFileSync(discFile, JSON.stringify(disc));
    process.stderr.write(`[diversity] discovered ${disc.rows.length} rosters; short: ${JSON.stringify(need())}\n`);
  }
  const short = need();
  // Runs: each occupation x origin x the first nSeeds offering seeds x policy.
  const jobs = [];
  for (const org of origins) for (const oc of occs) {
    const seeds = disc.rows.filter(r => r.origin === org && r.offered.includes(oc)).map(r => r.seed).sort((a, b) => a - b).slice(0, nSeeds);
    for (const seed of seeds) for (const policy of policies) jobs.push({ seed, origin: org, occ: oc, policy, days, narration });
  }
  const runsFile = path.join(outDir, 'runs.jsonl');
  const done = new Set();
  if (fs.existsSync(runsFile)) for (const l of fs.readFileSync(runsFile, 'utf8').split('\n')) if (l.trim()) { const r = JSON.parse(l); done.add([r.seed, r.origin, r.occ, r.policy].join('|')); }
  const todo = jobs.filter(j => !done.has([j.seed, j.origin, j.occ, j.policy].join('|')));
  let n = 0;
  await pool(todo, par, async (j) => {
    const r = await runChild(['--child', JSON.stringify(j)], 900000);
    const line = r.code === 0 ? r.out.trim().split('\n').pop() : JSON.stringify(Object.assign({}, j, { status: 'error', err: r.err.slice(-600) }));
    fs.appendFileSync(runsFile, line + '\n');
    if (++n % 20 === 0) process.stderr.write(`[diversity] ${n}/${todo.length}\n`);
  });
  const rows = fs.readFileSync(runsFile, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l))
    .filter(r => jobs.some(j => j.seed === r.seed && j.origin === r.origin && j.occ === r.occ && j.policy === r.policy));
  const S = summarise(rows);
  S.short = short; S.errors = rows.filter(r => r.status === 'error').length; S.excluded = rows.filter(r => r.status === 'excluded').length;
  fs.writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(S, null, 1));
  const meta = `Occupations: ${occs.join(', ')}. Origins: ${origins.join('; ')}. Policies: ${policies.join(', ')}. ${nSeeds} offering seeds each, ${days} days${narration ? ', narration on' : ''}. Errors: ${S.errors}. Excluded: ${S.excluded}. Short of seeds: ${JSON.stringify(short)}.`;
  fs.writeFileSync(path.join(outDir, 'summary.md'), markdown(S, meta));
  console.log(meta);
  console.log(JSON.stringify(S.policies, null, 1).slice(0, 4000));
}

if (require.main === module) {
  if (has('--child')) {
    child(JSON.parse(opt('--child'))).then(o => process.stdout.write(JSON.stringify(o) + '\n')).catch(e => { console.error(e && e.stack || e); process.exit(1); });
  } else if (has('--discover')) {
    const i = args.indexOf('--discover');
    discover(Number(args[i + 1]), args[i + 2]).then(o => process.stdout.write(JSON.stringify(o) + '\n')).catch(e => { console.error(e && e.stack || e); process.exit(1); });
  } else {
    driver().catch(e => { console.error(e && e.stack || e); process.exit(1); });
  }
}
module.exports = { child, summarise, eta2, jsd, profileSpread };
