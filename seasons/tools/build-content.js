#!/usr/bin/env node
/* Builds seasons/content.js from the game's own data (src/data) plus the
 * Seasons-only authored tables (seasons/data). Never hand-edit content.js.
 *
 *   node seasons/tools/build-content.js           write content.js, print coverage
 *   node seasons/tools/build-content.js --check   exit 1 if content.js is stale
 *
 * Coverage problems (a monster attack with no answer, an ability with no effect,
 * a path that cannot ascend) are printed and make the build fail, so missing
 * content is found here rather than in play. */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const SRC = process.env.SEASONS_SRC || path.join(ROOT, 'src', 'data');
const OWN = path.join(__dirname, '..', 'data');
const OUT = path.join(__dirname, '..', 'content.js');

const read = (dir, f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const readOwn = (f, fallback) => (fs.existsSync(path.join(OWN, f)) ? read(OWN, f) : fallback);
const problems = [];
const notes = [];

// ---------- people ----------
const jobSkills = readOwn('job-skills.json');
const lineOverrides = readOwn('line-overrides.json', { lines: {} }).lines;
const CHILD_WORDS = /\b(kids?|child|children|sons?|daughters?|bab(y|ies)|toddlers?|teens?|teenagers?|boys?|girls?|grandkids?|pupils?|nieces?|nephews?)\b/i;
const survivors = read(SRC, 'background_survivors.json')
  .filter(s => s.age >= 18) // Steve 2026-11-20: "There aren't supposed to be kids."
  .map(s => {
    const skills = jobSkills.jobs[s.formerOccupation];
    if (!skills) problems.push('job has no skills: ' + s.formerOccupation);
    return {
      id: s.id, name: s.name, age: s.age, job: s.formerOccupation, line: lineOverrides[s.id] || s.line,
      skills: skills || [], sharing: s.personality.sharing, temperament: s.personality.temperament,
      curiosity: s.personality.curiosity, origin: s.origin,
    };
  });

for (const s of survivors) if (CHILD_WORDS.test(s.line) || CHILD_WORDS.test(s.job)) problems.push('adults only: ' + s.id + ' line mentions children (add an override in seasons/data/line-overrides.json)');

// ---------- paths, gods, abilities ----------
const gp = read(SRC, 'godpaths.json');
const allAbilities = read(SRC, 'abilities.json');
const abilityById = Object.fromEntries(allAbilities.map(a => [a.id, a]));
const paths = {};
const abilityPath = {};
for (const [pid, p] of Object.entries(gp.paths)) {
  const subs = {};
  for (const [sid, sc] of Object.entries(p.subclasses)) {
    const members = [sc.payoff, ...(sc.enablers || []), sc.tie].filter(Boolean);
    subs[sid] = { id: sid, name: sc.name, fantasy: sc.fantasy, payoff: sc.payoff, members };
    for (const id of members) {
      if (!abilityById[id]) { problems.push(pid + '/' + sid + ' names a missing ability: ' + id); continue; }
      if (abilityPath[id] && abilityPath[id].path !== pid) notes.push(id + ' is in two paths: ' + abilityPath[id].path + ', ' + pid);
      abilityPath[id] = abilityPath[id] || { path: pid, sub: sid };
      if (id === sc.payoff) abilityPath[id].payoffOf = sid;
    }
  }
  // god.pool lists more of the path's abilities in some versions of the data
  for (const id of (p.god && p.god.pool) || []) if (abilityById[id] && !abilityPath[id]) abilityPath[id] = { path: pid, sub: null };
  paths[pid] = {
    id: pid, name: p.name, core: p.core,
    god: { id: p.god.id, name: p.god.name, verb: p.god.verb, desc: p.god.desc, fantasy: p.god.fantasy, weakness: p.god.weakness || p.weakness || '' },
    subclasses: subs,
  };
}
const effects = readOwn('ability-effects.json', { effects: {} }).effects;
const schema = readOwn('effects-schema.json');
function checkEffect(id, e) {
  const bad = m => problems.push('effect ' + id + ': ' + m);
  if (!e.text || e.text.length > 90) bad('text missing or over 90 characters');
  if (!e.combat && !e.field) bad('needs a combat or field op');
  if (e.combat) {
    const op = schema.combatOps[e.combat.op];
    if (!op) bad('unknown combat op ' + e.combat.op);
    if (!(e.fuel >= 1 && e.fuel <= 3)) bad('combat use needs fuel 1-3');
  }
  if (e.field && !schema.fieldOps[e.field.op]) bad('unknown field op ' + e.field.op);
  if (e.bender && !schema.benders[e.bender]) bad('unknown bender ' + e.bender);
  for (const lv of Object.keys(e.deep || {})) {
    if (!['2', '3'].includes(lv)) bad('deep level must be 2 or 3');
    const d = e.deep[lv];
    if (d.combat && d.combat.op && !schema.combatOps[d.combat.op]) bad('deep ' + lv + ' unknown combat op');
    if (d.field && d.field.op && !schema.fieldOps[d.field.op]) bad('deep ' + lv + ' unknown field op');
  }
}
for (const [id, e] of Object.entries(effects)) if (!id.startsWith('_')) checkEffect(id, e);
const abilities = {};
for (const [id, where] of Object.entries(abilityPath)) {
  const a = abilityById[id];
  if (a.lane === 'skill') { notes.push('skill in a path, left out of the alien draft: ' + id); continue; }
  abilities[id] = {
    id, name: a.name, path: where.path, sub: where.sub, payoffOf: where.payoffOf || null,
    desc: a.description, deepening: a.deepening || {}, effect: effects[id] || null,
  };
  if (!effects[id]) problems.push('ability has no authored effect: ' + id);
}

// ---------- synergies: only those the alien draft can complete ----------
const extraSyn = readOwn('synergies-extra.json', { synergies: [] }).synergies.map(x => Object.assign({ seasonsOnly: true }, x));
const synergies = read(SRC, 'synergies.json').concat(extraSyn)
  .filter(s => (s.requires || []).length && s.requires.every(r => abilities[r]))
  .map(s => ({ id: s.id, name: s.name, requires: s.requires, discovery: s.discovery, flavor: s.flavor, seasonsOnly: !!s.seasonsOnly,
    paths: [...new Set(s.requires.map(r => abilities[r].path))] }));
for (const pid of Object.keys(paths)) {
  const n = synergies.filter(s => s.requires.some(r => abilities[r].path === pid)).length;
  if (n < 2) problems.push('path ' + pid + ' has ' + n + ' completable synergies (needs 2 so every god can ascend)');
}

// ---------- monsters ----------
const answers = readOwn('answers.json', { overrides: {} });
const KIND = { sidestep: 'dodge', move_windup: 'dodge', keep_distance: 'dodge', move_x2: 'dodge', strike_windup: 'strike',
  strike_recovery: 'strike', strike_first: 'strike', strike_lead: 'strike', blindside: 'strike', strike_nonhead: 'strike',
  fresh_weapon: 'strike', wait: 'hold', face_it: 'hold', eyes: 'hold', shout: 'shout', offer_food: 'offer' };
const ANSWERS = ['strike', 'dodge', 'brace', 'hold', 'shout', 'offer', 'jab', 'setup', 'retreat'];
function tellAnswer(t) {
  t = (t || '').toLowerCase();
  if (/stand tall|don't move|do not move|stay still|hold still|be still|meet its eyes|don't look away/.test(t)) return 'hold';
  if (/do not be on the line|off the lane|step aside|line draws|ripples a round ahead/.test(t)) return 'dodge';
  if (/cannot defend|can't defend|while it holds/.test(t)) return 'strike';
  return null;
}
const monstersRaw = read(SRC, 'monsters.json');
const monsters = monstersRaw.map(x => {
  const raw = (x.attacks && x.attacks.length ? x.attacks : [x.attack]).filter(Boolean);
  const ov = answers.overrides[x.id] || {};
  const attacks = raw.map((a, i) => {
    let ans;
    const p = a.pattern || {};
    if (ov[a.name]) ans = ov[a.name];
    else if (!a.damage) ans = (a.condition && a.condition.hpBelow && /not worth|backs away|melts back|retreat|flee/i.test(a.telegraph || '')) ? 'retreat' : 'setup';
    else if (x.counter && KIND[x.counter.kind] && (i === 0 || a.name === (x.attack && x.attack.name))) ans = KIND[x.counter.kind];
    else if (tellAnswer(a.telegraph)) ans = tellAnswer(a.telegraph);
    else if (['charge', 'rush', 'lunge', 'beam', 'line'].includes(p.type)) ans = 'dodge';
    else if (p.type === 'burst') ans = 'brace';
    else if (p.type === 'ambush') ans = 'hold';
    else if (p.windup) ans = 'brace';
    else ans = 'jab';
    if (!ANSWERS.includes(ans)) problems.push(x.id + '/' + a.name + ' has an unknown answer ' + ans);
    return {
      name: a.name || 'Attack', dmg: a.damage || null, tell: a.telegraph || '', answer: ans,
      hits: p.type === 'burst' ? 'all' : 'one', weight: a.weight || 2,
      hpBelow: a.condition && a.condition.hpBelow || null, cooldown: a.condition && a.condition.cooldownTurns || 0,
    };
  });
  if (!attacks.some(a => !['jab', 'setup', 'retreat'].includes(a.answer))) problems.push('monster has no attack with a perfect answer: ' + x.id);
  const dmgAnswers = new Set(attacks.filter(a => a.dmg).map(a => a.answer));
  if (attacks.filter(a => a.dmg).length >= 2 && dmgAnswers.size < 2) problems.push('monster ' + x.id + ': its damaging attacks all share one answer (' + [...dmgAnswers] + ')');
  return {
    id: x.id, name: x.name, emoji: x.emoji || '👾', wave: x.wave || 1, designation: x.systemDesignation || '',
    hp: x.hp, biomes: x.biomes || [], fleeAt: x.flee ? (x.fleeAt || 0.3) : 0,
    hint: x.counter && x.counter.hint || '', reveal: x.counter && x.counter.reveal || '',
    weaknesses: x.weaknesses || [], vibe: x.vibe || '', attacks,
  };
});

{
  const perfect = monsters.flatMap(m => m.attacks).filter(a => a.dmg && !['jab', 'setup', 'retreat'].includes(a.answer));
  const strikes = perfect.filter(a => a.answer === 'strike').length;
  notes.push('perfect answers: ' + JSON.stringify(perfect.reduce((o, a) => (o[a.answer] = (o[a.answer] || 0) + 1, o), {})));
  if (strikes > perfect.length * 0.3) problems.push('Strike is the perfect answer on ' + strikes + '/' + perfect.length + ' attacks (limit 30%)');
}

// ---------- places ----------
const cal = readOwn('calendar.json');
const biomes = Object.fromEntries(read(SRC, 'biomes.json').map(b => [b.id, b]));
const animals = Object.fromEntries(read(SRC, 'animals.json').map(a => [a.id, a]));
const regions = read(SRC, 'regions.json').filter(r => r.status === 'playable').map(r => {
  const b = biomes[r.biome];
  const seasons = Object.entries(b.seasons).map(([id, s]) => {
    if (cal.abundance[id] == null) problems.push('no abundance for season ' + id + ' (' + r.id + ')');
    return { id, note: s.note, abundance: cal.abundance[id] };
  });
  const boss = cal.bossSeason[r.id];
  if (!seasons.some(s => s.id === boss)) problems.push(r.id + ' boss season ' + boss + ' is not in its calendar');
  const prey = ((r.fauna && r.fauna.animals) || []).filter(id => animals[id] && animals[id].calories).map(id => {
    const a = animals[id];
    return { id, name: a.name, emoji: a.emoji || '🦌', kcal: a.calories, difficulty: a.difficulty || 'medium', method: [].concat(a.method || []) };
  });
  if (prey.length < 3) problems.push(r.id + ' has only ' + prey.length + ' huntable animals');
  return {
    id: r.id, name: r.name, biome: r.biome, biomeName: b.name, hazards: b.hazards || [],
    challenge: { name: r.challenge && r.challenge.name || 'The hard season', desc: r.challenge && r.challenge.description || '' },
    seasons, bossSeason: boss, bossPressure: cal.bossPressure[r.id], prey,
  };
});
const monsterBiomes = new Set(monsters.flatMap(m => m.biomes));
for (const r of regions) if (!monsterBiomes.has(r.biome)) notes.push(r.id + ': no monster lists its biome; it draws from the global pool');

// ---------- the show ----------
const sponsors = read(SRC, 'alienPlayers.json').map(a => ({
  id: a.id, name: a.name, title: a.title, species: a.species, disposition: a.disposition, motivation: a.motivation,
  signature: a.signature, intro: (a.introLines || [])[0] || '', win: (a.victoryLines || [])[0] || '', lose: (a.defeatLines || [])[0] || '',
  taunts: (a.taunts || []).slice(0, 4),
}));
const titans = read(SRC, 'titans.json');
const finale = titans.finale ? { name: 'THE FINALE', hint: titans.finale.counter_hint, omen: titans.finale.omen1, epithet: titans.finale.epithet } : null;

const content = { builtFrom: 'src/data + seasons/data', survivors, paths, abilities, synergies, monsters, regions, sponsors, finale };
const text = '/* GENERATED by seasons/tools/build-content.js from src/data and seasons/data. Do not edit. */\n' +
  '(function (S) { S.content = ' + JSON.stringify(content) + '; })(typeof module !== "undefined" ? (module.exports = globalThis.Seasons = globalThis.Seasons || {}) : (globalThis.Seasons = globalThis.Seasons || {}));\n';

const report = [
  'survivors ' + survivors.length + ', abilities ' + Object.keys(abilities).length + ', synergies ' + synergies.length +
  ', monsters ' + monsters.length + ', regions ' + regions.length + ', sponsors ' + sponsors.length,
];
console.log(report.join('\n'));
if (notes.length) console.log('notes:\n  ' + notes.join('\n  '));
if (problems.length) { console.error('PROBLEMS (' + problems.length + '):\n  ' + problems.join('\n  ')); process.exitCode = 1; }

if (process.argv.includes('--check')) {
  const cur = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  // A Windows checkout may hold CRLF; compare content, not line endings.
  if (cur.replace(/\r\n/g, '\n') !== text.replace(/\r\n/g, '\n')) { console.error('content.js is stale: run node seasons/tools/build-content.js'); process.exitCode = 1; }
} else if (!problems.length || process.argv.includes('--force')) {
  fs.writeFileSync(OUT, text);
  console.log('wrote ' + path.relative(ROOT, OUT) + ' (' + text.length + ' bytes)');
}
