#!/usr/bin/env node
/* Content gate: validates every JSON file in src/data/ against src/data/schemas.json.
   Fails loudly on: missing/unknown fields, type mismatches, out-of-range numbers,
   duplicate ids, dangling cross-references. Run: node scripts/validate-data.js */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DATA = path.join(ROOT, 'src', 'data');
const errors = [];
const err = (file, msg) => errors.push(`[${file}] ${msg}`);

// file -> schema key
const FILES = {
  'plants.json': 'plant', 'monsters.json': 'monster', 'abilities.json': 'ability',
  'villagers.json': 'villager', 'items.json': 'item', 'events.json': 'gameEvent',
  'systemMessages.json': 'systemMessage', 'shop.json': 'shopItem',
  'trials.json': 'trial', 'biomes.json': 'biome',
  'relicEnhancements.json': 'relicEnhancement',
  'background_survivors.json': 'background_survivor',
  'animals.json': 'animal',
  'recipes.json': 'recipe',
  'books.json': 'book',
  'synergies.json': 'synergy',
  'locations.json': 'location',
};
// Schemas exist for these but no data file is authored yet — absence is expected, not an error.
const MISSING_OK = new Set(['events.json', 'systemMessages.json', 'shop.json', 'trials.json']);

function checkType(val, spec, where) {
  // A nested shape inside a shape ({ k: spec }): an object whose present
  // fields each pass their own spec (an array spec is an enum). It used to
  // reach spec.endsWith and crash the whole gate.
  if (spec && typeof spec === 'object' && !Array.isArray(spec)) {
    if (val === undefined || val === null) return true;
    if (typeof val !== 'object' || Array.isArray(val)) return false;
    return Object.entries(spec).every(([k, ks]) => val[k] === undefined || val[k] === null ||
      (Array.isArray(ks) ? ks.includes(val[k]) : checkType(val[k], ks, where)));
  }
  if (spec.endsWith('?') && (val === undefined || val === null)) return true;
  const s = spec.replace(/\?$/, '');
  // A union ("number|string"): the value passes if it passes any part.
  if (s.includes('|')) return s.split('|').some(part => checkType(val, part, where));
  if (s === 'number[]') return Array.isArray(val) && val.every(v => typeof v === 'number');
  if (s === 'object[]') return Array.isArray(val) && val.every(v => v && typeof v === 'object' && !Array.isArray(v));
  if (s === 'string[][]') return Array.isArray(val) && val.every(v => Array.isArray(v) && v.every(x => typeof x === 'string'));
  if (s === 'string') return typeof val === 'string';
  if (s === 'number') return typeof val === 'number' && !Number.isNaN(val);
  if (s === 'boolean') return typeof val === 'boolean';
  if (s === 'object') return val && typeof val === 'object' && !Array.isArray(val);
  if (s === 'string[]') return Array.isArray(val) && val.every(v => typeof v === 'string');
  if (s === 'string[5..5]') return Array.isArray(val) && val.length === 5 && val.every(v => typeof v === 'string');
  if (s === 'string[3..3]') return Array.isArray(val) && val.length === 3 && val.every(v => typeof v === 'string');
  const arr = s.match(/^string\[\]$/); if (arr) return Array.isArray(val);
  const tup2 = s.match(/^number\[2\.\.2\]$/);
  if (tup2) return Array.isArray(val) && val.length === 2 && val.every(v => typeof v === 'number');
  const rng = s.match(/^number\[(\d+)\.\.(\d+)\]$/);
  if (rng) return typeof val === 'number' && val >= +rng[1] && val <= +rng[2];
  if (Array.isArray(spec)) return false; // handled as enum below
  return true;
}

// A schema may allow one entry's out-of-range value by name, with its reason:
// exceptions: { <id>: { "<field>.<key>": { value, why } } }. Only that exact
// value on that entry is allowed; the cap stays for everyone else.
function excused(schema, entry, fieldPath, val) {
  const ex = schema.exceptions && entry && entry.id && schema.exceptions[entry.id];
  const rule = ex && ex[fieldPath];
  return !!(rule && typeof rule.why === 'string' && rule.why && rule.value === val);
}

function validateEntry(entry, schema, file, idx) {
  const where = `${file}#${idx} (${entry.id || 'no-id'})`;
  for (const f of schema.required || []) {
    if (entry[f] === undefined || entry[f] === null) err(file, `${where}: missing required field '${f}'`);
  }
  // requireOneOf: [[a, b]] means at least one of a or b must be present.
  for (const group of schema.requireOneOf || []) {
    if (!group.some(f => entry[f] !== undefined && entry[f] !== null))
      err(file, `${where}: needs one of ${group.map(f => `'${f}'`).join(' or ')}`);
  }
  for (const [field, spec] of Object.entries(schema.types || {})) {
    const val = entry[field];
    if (val === undefined || val === null) continue;
    if (Array.isArray(spec)) { // enum OR array-of-shape
      if (spec.length === 1 && typeof spec[0] === 'object' && spec[0] !== null) {
        // array-of-shape: [{...}] means "array of objects shaped like spec[0]"
        if (!Array.isArray(val)) { err(file, `${where}: field '${field}' must be an array`); continue; }
        const shape = spec[0];
        val.forEach((el, ei) => {
          // $oneOf: [a, b] inside a shape means each element needs a or b.
          if (Array.isArray(shape.$oneOf) && !shape.$oneOf.some(k => el && el[k] !== undefined && el[k] !== null))
            err(file, `${where}: '${field}[${ei}]' needs one of ${shape.$oneOf.map(k => `'${k}'`).join(' or ')}`);
          for (const [k, ks] of Object.entries(shape)) {
            if (Array.isArray(ks)) { // nested enum inside shape
              if (el[k] !== undefined && !ks.includes(el[k]))
                err(file, `${where}: '${field}[${ei}].${k}' not in enum ${JSON.stringify(ks)}`);
            } else if (!checkType(el[k], ks, where)) {
              err(file, `${where}: '${field}[${ei}].${k}' type/range mismatch (spec ${ks})`);
            }
          }
        });
        continue;
      }
      const ok = Array.isArray(val) ? val.every(v => spec.includes(v)) : spec.includes(val);
      if (!ok) err(file, `${where}: field '${field}' value not in enum ${JSON.stringify(spec)}`);
      continue;
    }
    if (typeof spec === 'object' && !Array.isArray(spec)) { // nested object schema
      if (field === 'attack' || field === 'edible') {
        if (field === 'edible' && typeof val === 'boolean') {
          // edible:true = wholly edible, no note needed (e.g. joke/snake monsters)
        } else {
          for (const [k, ks] of Object.entries(spec)) {
            if (!checkType(val[k], ks, where) && !excused(schema, entry, `${field}.${k}`, val[k])) err(file, `${where}: '${field}.${k}' type/range mismatch (spec ${ks})`);
          }
        }
      } else if (field === 'codexStages') {
        for (const k of ['unknown', 'observed', 'slain'])
          if (typeof val[k] !== 'string') err(file, `${where}: codexStages.${k} must be string`);
      } else if (field === 'unlock') {
        // The allowed unlock types are the schema's own enum (they used to be
        // a second, shorter list here that disagreed with the schema).
        const types = Array.isArray(spec.type) ? spec.type : [];
        if (!types.includes(val.type))
          err(file, `${where}: unlock.type invalid`);
      } else if (field === 'effect') {
        for (const [k, ks] of Object.entries(spec)) {
          if (Array.isArray(ks)) {
            if (val[k] !== undefined && !ks.includes(val[k]))
              err(file, `${where}: 'effect.${k}' not in enum ${JSON.stringify(ks)}`);
          } else if (!checkType(val[k], ks, where)) err(file, `${where}: 'effect.${k}' type/range mismatch (spec ${ks})`);
        }
      } else {
        // generic nested object: enforce each subfield (enum when Array, else type w/ ? support)
        if (val && typeof val === 'object' && !Array.isArray(val)) {
          for (const [k, ks] of Object.entries(spec)) {
            const sv = val[k];
            if (sv === undefined || sv === null) continue;
            if (Array.isArray(ks)) {
              if (!ks.includes(sv)) err(file, `${where}: '${field}.${k}' not in enum ${JSON.stringify(ks)}`);
            } else if (!checkType(sv, ks, where)) {
              err(file, `${where}: '${field}.${k}' type/range mismatch (spec ${ks})`);
            }
          }
        } else {
          err(file, `${where}: field '${field}' must be an object`);
        }
      }
      continue;
    }
    if (!checkType(val, spec, where)) err(file, `${where}: field '${field}' type/range mismatch (spec ${spec})`);
  }
  const allowed = new Set(Object.keys(schema.types || {}));
  for (const k of Object.keys(entry)) {
    if (k.startsWith('$')) continue;
    if (!allowed.has(k)) err(file, `${where}: unknown field '${k}' (typo?)`);
  }
}

function main() {
  const schemas = JSON.parse(fs.readFileSync(path.join(DATA, 'schemas.json'), 'utf8'));
  const ids = {}; // file -> Set of ids, for cross-reference checks
  for (const [file, key] of Object.entries(FILES)) {
    const p = path.join(DATA, file);
    if (!fs.existsSync(p)) { if (!MISSING_OK.has(file)) err(file, 'missing file (skipped)'); continue; }
    let arr;
    try { arr = JSON.parse(fs.readFileSync(p, 'utf8')); }
    catch (e) { err(file, `invalid JSON: ${e.message}`); continue; }
    // events.json wraps its list as {events: [...]}, which is how game.js reads it.
    if (file === 'events.json' && arr && !Array.isArray(arr) && Array.isArray(arr.events)) arr = arr.events;
    if (!Array.isArray(arr)) { err(file, 'top level must be an array'); continue; }
    ids[key] = new Set();
    arr.forEach((e, i) => {
      validateEntry(e, schemas[key], file, i);
      if (e.id) {
        if (ids[key].has(e.id)) err(file, `duplicate id '${e.id}'`);
        ids[key].add(e.id);
      }
    });
  }
  // cross-references
  const extra = schemas.refAllowlist || {}; // planned ids not yet defined in a registry file
  const has = (key, id) => (ids[key] && ids[key].has(id)) || (extra[key] || []).includes(id);
  const ref = (file, where, key, id) => { if (id && !has(key, id)) err(file, `${where}: dangling reference '${id}' -> ${key}`); };
  // A file whose top level is not an array is already reported above; the
  // cross-references skip it rather than crash the gate.
  const get = f => { const p = path.join(DATA, f); const j = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : []; return Array.isArray(j) ? j : []; };
  get('villagers.json').forEach(v => (v.items || []).forEach(id => ref('villagers.json', v.id, 'item', id)));
  get('plants.json').forEach(pl => (pl.biomes || []).forEach(b => ref('plants.json', pl.id, 'biome', b)));
  get('monsters.json').forEach(m => (m.biomes || []).forEach(b => ref('monsters.json', m.id, 'biome', b)));
  get('trials.json').forEach(t => (t.offers || []).forEach(id => ref('trials.json', t.id, 'ability', id)));
  get('items.json').forEach(it => (it.bondThresholds || []).forEach(bt => (bt.offers || []).forEach(id => ref('items.json', it.id, 'relicEnhancement', id))));
  get('events.json').forEach(e => (e.choices || []).forEach(c => (c.outcomes || []).forEach(() => {}))); // effects are freeform strings for now

  if (errors.length) {
    console.error(`\nCONTENT GATE: ${errors.length} error(s)\n` + errors.map(e => '  ✗ ' + e).join('\n') + '\n');
    process.exit(1);
  }
  const counts = Object.entries(ids).map(([k, s]) => `${k}:${s.size}`).join(' ');
  console.log(`CONTENT GATE: OK — ${counts}`);
}
main();
