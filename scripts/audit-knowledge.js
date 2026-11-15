#!/usr/bin/env node
// scripts/audit-knowledge.js — read-only census of the knowledge system.
//
// "Knowledge is the pity system." (Steve) A skill that promises an effect
// nothing reads is a lie on a card. This prints, for src/data/knowledge.json:
//   - dead unlocks:    an `unlock` id no code asks about (hasKnowledgeUnlock('id'))
//   - unmapped keys:   a `mechanical` key missing from KNOWLEDGE_MOD_MAP
//                      (engine/modifiers.js) — it would be silently dropped
//   - unread targets:  a target the map emits that no modTarget / knowTarget /
//                      villageKnowTarget / resolve call names
//   - dead techniques: an abilitySynergies entry with no `mechanic`, or whose
//                      mechanic has neither a read rule (techniqueActive('id'))
//                      nor modifiers on read targets
//
//   node scripts/audit-knowledge.js          # print the census, exit 1 if anything is dead
//   node scripts/audit-knowledge.js --json   # machine-readable
//
// It writes nothing. scripts/godpath/test-knowledge-wired.js runs the same
// audit() as the regression guard (with a failing control).
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const MOD_FILE = path.join('src', 'js', 'engine', 'modifiers.js');

// Anything deliberately left without a reader goes here, with the reason.
// Empty on 2026-11-14: every key has a reader. A stale entry (one that names
// something that HAS a reader, or no longer exists) is itself reported.
const ALLOW = {
  unlocks: {},     // id -> reason
  keys: {},        // mechanical key -> reason
  targets: {},     // modifier target -> reason
  techniques: {},  // technique name -> reason
};

// A target read through a variable (`const target = cond ? 'a' : 'b';
// modTarget(target, …)`) cannot be seen by the one-line reader pattern.
// Each such reader is named here and VERIFIED: the file must still hold the
// quoted target on a code line and a modTarget( call, or the entry fails.
const INDIRECT_READERS = {
  'fishing.yield': 'src/js/food.js', // butcherYieldFrac picks hunt.meat_yield / fishing.yield into `target`
};

function walk(dir, out) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, out);
    else if (ent.name.endsWith('.js')) out.push(p);
  }
  return out;
}

// Everything under src/js except the map's own file: a target named only in
// the table that emits it has no reader.
function readSources() {
  const files = walk(path.join(ROOT, 'src', 'js'), []);
  const modAbs = path.join(ROOT, MOD_FILE);
  return files.filter(f => f !== modAbs).map(f => ({ file: path.relative(ROOT, f).replace(/\\/g, '/'), text: fs.readFileSync(f, 'utf8') }));
}

function loadKnowledge() {
  return JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'knowledge.json'), 'utf8'));
}

// Evaluate engine/modifiers.js alone in a sandbox and take the real table.
function loadModMap() {
  const sandbox = {};
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, MOD_FILE), 'utf8'), sandbox, { filename: MOD_FILE });
  const S = sandbox.Scattering || {};
  if (!S.knowledgeModMap) throw new Error('engine/modifiers.js no longer exposes Scattering.knowledgeModMap');
  return S.knowledgeModMap;
}

function esc(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

function whereRead(sources, re) {
  const hits = [];
  for (const s of sources) {
    const lines = s.text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) if (re.test(lines[i])) hits.push(`${s.file}:${i + 1}`);
  }
  return hits;
}
const unlockRe = id => new RegExp(`hasKnowledgeUnlock\\(\\s*['"]${esc(id)}['"]`);
const targetRe = t => new RegExp(`(?:modTarget|knowTarget|villageKnowTarget|resolve)\\([^\\n]*?['"]${esc(t)}['"]`);
const techniqueRe = id => new RegExp(`techniqueActive\\(\\s*['"]${esc(id)}['"]`);

// audit({knowledge, sources, modMap, allow}) -> report. Every input is
// injectable so the test can prove the audit fails when a reader is removed.
function audit(opts) {
  opts = opts || {};
  const knowledge = opts.knowledge || loadKnowledge();
  const sources = opts.sources || readSources();
  const modMap = opts.modMap || loadModMap();
  const allow = opts.allow || ALLOW;

  const unlocks = {}, keys = {}, techniques = [];
  for (const k of knowledge) {
    for (const [lvl, mech] of Object.entries(k.mechanical || {})) {
      for (const [key, val] of Object.entries(mech || {})) {
        if (key === 'unlock') (unlocks[val] = unlocks[val] || []).push(`${k.id}:L${lvl}`);
        else (keys[key] = keys[key] || []).push(`${k.id}:L${lvl}=${val}`);
      }
    }
    for (const syn of (k.abilitySynergies || [])) techniques.push({ skill: k.id, syn });
  }

  const rep = {
    counts: { skills: knowledge.length, unlocks: Object.keys(unlocks).length, keys: Object.keys(keys).length, targets: 0, techniques: techniques.length },
    unlocks: {}, keys: {}, targets: {}, techniques: {},
    deadUnlocks: [], unmappedKeys: [], unreadTargets: [], deadTechniques: [], staleAllow: [],
  };

  for (const id of Object.keys(unlocks).sort()) {
    const readers = whereRead(sources, unlockRe(id));
    rep.unlocks[id] = { from: unlocks[id], readers };
    if (!readers.length && !allow.unlocks[id]) rep.deadUnlocks.push(id);
    if (readers.length && allow.unlocks[id]) rep.staleAllow.push(`unlock ${id}`);
  }

  const targetFrom = {};
  for (const key of Object.keys(keys).sort()) {
    const mapper = modMap[key];
    let targets = [];
    if (typeof mapper === 'function') targets = (mapper(1) || []).map(m => m.target);
    rep.keys[key] = { from: keys[key], targets };
    if (!targets.length && !allow.keys[key]) rep.unmappedKeys.push(key);
    if (targets.length && allow.keys[key]) rep.staleAllow.push(`key ${key}`);
    for (const t of targets) (targetFrom[t] = targetFrom[t] || []).push(key);
  }
  const readTarget = {};
  const indirect = t => {
    const file = INDIRECT_READERS[t];
    const src = file && sources.find(s => s.file === file);
    if (!src || !/modTarget\(/.test(src.text)) return [];
    const lines = src.text.split(/\r?\n/);
    const lit = new RegExp(`['"]${esc(t)}['"]`);
    for (let i = 0; i < lines.length; i++) if (lit.test(lines[i]) && !/^\s*\/\//.test(lines[i])) return [`${file}:${i + 1} (indirect)`];
    return [];
  };
  const targetReaders = t => {
    if (!readTarget[t]) { const direct = whereRead(sources, targetRe(t)); readTarget[t] = direct.length ? direct : indirect(t); }
    return readTarget[t];
  };
  for (const t of Object.keys(targetFrom).sort()) {
    const readers = targetReaders(t);
    rep.targets[t] = { from: targetFrom[t], readers };
    if (!readers.length && !allow.targets[t]) rep.unreadTargets.push(t);
    if (readers.length && allow.targets[t]) rep.staleAllow.push(`target ${t}`);
  }
  rep.counts.targets = Object.keys(targetFrom).length;

  for (const { skill, syn } of techniques) {
    const name = syn.technique;
    const m = syn.mechanic;
    const row = { skill, ability: syn.ability, mechanic: m ? m.id : null, rule: [], modifiers: [], why: null };
    if (!m || !m.id || !m.text) row.why = 'no mechanic {id, text} beside the technique in data';
    else {
      row.rule = whereRead(sources, techniqueRe(m.id));
      const mods = m.modifiers || [];
      const unread = mods.filter(x => !targetReaders(x.target).length).map(x => x.target);
      row.modifiers = mods.map(x => `${x.target} ${x.op} ${x.value}`);
      if (unread.length) row.why = 'modifier target nothing reads: ' + unread.join(', ');
      else if (!row.rule.length && !mods.length) row.why = `no techniqueActive('${m.id}') reader and no modifiers`;
    }
    rep.techniques[name] = row;
    if (row.why && !allow.techniques[name]) rep.deadTechniques.push(name);
    if (!row.why && allow.techniques[name]) rep.staleAllow.push(`technique ${name}`);
  }
  for (const id of Object.keys(allow.unlocks)) if (!unlocks[id]) rep.staleAllow.push(`unlock ${id} (not in data)`);
  for (const id of Object.keys(allow.keys)) if (!keys[id]) rep.staleAllow.push(`key ${id} (not in data)`);

  rep.clean = !(rep.deadUnlocks.length || rep.unmappedKeys.length || rep.unreadTargets.length || rep.deadTechniques.length || rep.staleAllow.length);
  return rep;
}

function print(rep) {
  const c = rep.counts;
  console.log(`knowledge audit: ${c.skills} skills, ${c.unlocks} unlocks, ${c.keys} mechanical keys -> ${c.targets} targets, ${c.techniques} techniques\n`);
  console.log('UNLOCKS (id <- skill : readers)');
  for (const [id, r] of Object.entries(rep.unlocks)) console.log(`  ${r.readers.length ? 'ok  ' : 'DEAD'} ${id} <- ${r.from.join(', ')} : ${r.readers.join(', ') || '(none)'}`);
  console.log('\nMECHANICAL KEYS (key -> targets)');
  for (const [k, r] of Object.entries(rep.keys)) console.log(`  ${r.targets.length ? 'ok  ' : 'DROP'} ${k} -> ${r.targets.join(', ') || '(unmapped)'}   [${r.from.join(' ')}]`);
  console.log('\nTARGETS (target <- keys : readers)');
  for (const [t, r] of Object.entries(rep.targets)) console.log(`  ${r.readers.length ? 'ok  ' : 'DEAD'} ${t} <- ${r.from.join(', ')} : ${r.readers.slice(0, 4).join(', ') || '(none)'}${r.readers.length > 4 ? ` +${r.readers.length - 4}` : ''}`);
  console.log('\nTECHNIQUES (name [skill + ability] : rule readers | modifiers)');
  for (const [n, r] of Object.entries(rep.techniques)) console.log(`  ${r.why ? 'DEAD' : 'ok  '} ${n} [${r.skill} + ${r.ability}] : ${r.rule.join(', ') || '-'} | ${r.modifiers.join('; ') || '-'}${r.why ? '   <- ' + r.why : ''}`);
  console.log(`\ndead unlocks: ${rep.deadUnlocks.length ? rep.deadUnlocks.join(', ') : 'none'}`);
  console.log(`unmapped keys: ${rep.unmappedKeys.length ? rep.unmappedKeys.join(', ') : 'none'}`);
  console.log(`unread targets: ${rep.unreadTargets.length ? rep.unreadTargets.join(', ') : 'none'}`);
  console.log(`dead techniques: ${rep.deadTechniques.length ? rep.deadTechniques.join(', ') : 'none'}`);
  if (rep.staleAllow.length) console.log(`stale allowlist entries: ${rep.staleAllow.join(', ')}`);
}

module.exports = { audit, ALLOW, readSources, loadKnowledge, loadModMap };

if (require.main === module) {
  const rep = audit();
  if (process.argv.includes('--json')) console.log(JSON.stringify(rep, null, 2));
  else print(rep);
  process.exitCode = rep.clean ? 0 : 1;
}
