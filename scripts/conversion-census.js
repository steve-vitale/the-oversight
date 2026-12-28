#!/usr/bin/env node
// conversion-census.js: where every system of the game stands in the
// conversion to the play loop (Steve 2026-12-15: "We are converting the game,
// it's not from scratch" ... "Pay special attention to creating a
// maintainable game that's guiding system survives between sessions").
//
// Reads each src/js file's @ontology header (system + provides) and finds who
// calls each provided function:
//   play-loop : called from the play loop's own files (PLAYLOOP below)
//   classic   : called from app.js (the classic screens) but not the play loop
//   engine    : called only from other game code (runs whatever the screen;
//               what it says reaches the play loop only as a message line)
//   unwired   : nothing in src/ calls it
// A system's reach is the best reach of any of its functions; a module with
// none of its own that wraps Game methods (keeps the original, then sets
// Game.X = function) reaches as far as the calls to what it wraps. This is a
// census by call sites, not proof that the player meets the system: the
// decisions about each system live in docs/conversion/ledger.json.
//
// Two more inventories, so nothing in the game goes unmapped:
//   areas   : game.js is one system but ~50k lines; each of its
//             "// ==== NAME ====" sections is an area, its methods reached
//             by the same rules as above
//   content : every src/data/*.json file, the data key it loads into and
//             the files that read that key
//
// Usage:
//   node scripts/conversion-census.js          write docs/conversion/census.json and census.md
//   node scripts/conversion-census.js --check  fail if either is stale (read-only)
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const JS = path.join(ROOT, 'src', 'js');
const OUT_DIR = path.join(ROOT, 'docs', 'conversion');
// The play loop's own files: the screens and the layers they drive.
const PLAYLOOP_FILES = ['playloop.js', 'journeys.js', 'standoff.js', 'placeLore.js', 'intuitions.js', 'havenLife.js', 'fieldStores.js', 'fightChoices.js'];
// Every playloop-*.js screen file is the play loop's too (merge hygiene: new
// play-loop screens go in new files).
const PLAYLOOP = { includes: f => PLAYLOOP_FILES.includes(f) || /^playloop-[\w-]+\.js$/.test(f) };
const CLASSIC = ['app.js'];

function listJs(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...listJs(p));
    else if (e.name.endsWith('.js')) out.push(p);
  }
  return out.sort();
}

function header(content) {
  const h = { system: null, provides: [] };
  let inBlock = false, sec = null;
  for (const line of content.split('\n')) {
    const t = line.trim();
    if (t === '// @ontology') { inBlock = true; continue; }
    if (!inBlock) continue;
    if (!t.startsWith('//')) break;
    const x = t.slice(2).trim();
    if (x.startsWith('system:')) { h.system = x.slice(7).trim(); sec = null; }
    else if (x === 'provides:') sec = 'provides';
    else if (x === 'rules:' || x === 'consumes:' || x.startsWith('description:')) sec = null;
    else if (sec === 'provides' && x.startsWith('- ')) {
      const m = x.slice(2).match(/^(?:Game\.|G\.|Scattering\.)?([A-Za-z_$][\w$]*)/);
      if (m) h.provides.push(m[1]);
    }
  }
  return inBlock && h.system ? h : null;
}

function stripHeader(content) {
  const lines = content.split('\n');
  let s = -1, e = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim() === '// @ontology') { s = i; continue; }
    if (s !== -1 && e === -1 && !lines[i].trim().startsWith('//')) { e = i; break; }
  }
  if (s === -1) return content;
  return lines.slice(0, s).join('\n') + '\n' + lines.slice(e === -1 ? lines.length : e).join('\n');
}

const RANK = { 'play-loop': 3, classic: 2, engine: 1, unwired: 0 };

function census() {
  const files = listJs(JS);
  const code = {};
  for (const f of files) code[path.relative(JS, f).replace(/\\/g, '/')] = stripHeader(fs.readFileSync(f, 'utf8'));
  const systems = [];
  for (const f of files) {
    const rel = path.relative(JS, f).replace(/\\/g, '/');
    const h = header(fs.readFileSync(f, 'utf8'));
    if (!h) continue;
    const fns = [...new Set(h.provides)];
    const reachOf = {};
    for (const fn of fns) {
      const re = new RegExp('(?:\\.|\\b)' + fn.replace(/\$/g, '\\$') + '\\s*\\(|[\'"]' + fn.replace(/\$/g, '\\$') + '[\'"]');
      let r = 'unwired';
      for (const [other, src] of Object.entries(code)) {
        if (other === rel) continue;
        if (!re.test(src)) continue;
        const kind = PLAYLOOP.includes(other) ? 'play-loop' : CLASSIC.includes(other) ? 'classic' : 'engine';
        if (RANK[kind] > RANK[r]) r = kind;
      }
      // Calls from inside the system's own file still run it in the engine.
      if (r === 'unwired' && new RegExp('(?:this|G|Game|self)\\.' + fn + '\\s*\\(').test(code[rel])) r = 'engine';
      reachOf[fn] = r;
    }
    let reach = 'unwired';
    for (const r of Object.values(reachOf)) if (RANK[r] > RANK[reach]) reach = r;
    if (PLAYLOOP.includes(rel)) reach = 'play-loop';
    if (CLASSIC.includes(rel)) reach = 'classic';
    systems.push({ system: h.system, file: rel, reach, functions: fns.length,
      playLoop: fns.filter(f => reachOf[f] === 'play-loop').length,
      classicOnly: fns.filter(f => reachOf[f] === 'classic').length });
  }
  // A Table path module provides no functions of its own: it hands its
  // definition to Game.tableRegisterPath at load, and table.js plays every
  // registered path. It is reached wherever table.js is reached.
  const table = systems.find(s => s.file === 'table.js');
  for (const s of systems) {
    if (!table || s.functions || s === table) continue;
    if (/\bGame\.tableRegisterPath\s*\(/.test(code[s.file])) { s.reach = table.reach; s.via = 'table.js (tableRegisterPath)'; }
  }
  // A module that provides nothing of its own but wraps Game methods (it keeps
  // the original, `const orig = Game.X;`, and sets `Game.X = function`) runs
  // wherever those methods are called: its reach is the furthest reach of a
  // call to a wrapped method from another file (exposure.js: endDay and
  // npcGossipAbout; party-formal.js: startCombat, convoTurn and the rest).
  for (const s of systems) {
    if (s.functions || s.via || s.reach !== 'unwired') continue;
    const src = code[s.file];
    const kept = new Set([...src.matchAll(/(?:const|let|var)\s+[\w$]+\s*=\s*Game\.([\w$]+)\s*;/g)].map(m => m[1]));
    const wrapped = [...new Set([...src.matchAll(/\bGame\.([\w$]+)\s*=\s*function\b/g)].map(m => m[1]))].filter(x => kept.has(x));
    let reach = 'unwired';
    for (const fn of wrapped) {
      const re = new RegExp('\\.' + fn.replace(/\$/g, '\\$') + '\\s*\\(');
      for (const [other, osrc] of Object.entries(code)) {
        if (other === s.file || !re.test(osrc)) continue;
        const kind = PLAYLOOP.includes(other) ? 'play-loop' : CLASSIC.includes(other) ? 'classic' : 'engine';
        if (RANK[kind] > RANK[reach]) reach = kind;
      }
    }
    if (reach !== 'unwired') { s.reach = reach; s.via = 'wraps ' + wrapped.join(', '); }
  }
  systems.sort((a, b) => a.system.localeCompare(b.system));
  return systems;
}

// The methods game.js defines at the top level of its Game object, by the
// section header above them.
function areas() {
  const files = listJs(JS);
  const code = {};
  for (const f of files) code[path.relative(JS, f).replace(/\\/g, '/')] = fs.readFileSync(f, 'utf8');
  const lines = code['game.js'].split('\n');
  const out = [];
  let cur = null;
  const open = (name, line) => { cur = { area: name, line, methods: [] }; out.push(cur); };
  open('(before the first section)', 1);
  lines.forEach((l, i) => {
    const h = l.match(/^\s*\/\/ ={3,}\s*(.*?)\s*=*\s*$/);
    if (h && h[1]) { open(h[1].replace(/\s*\(.*$/, '').replace(/[:.,]+$/, '').trim().slice(0, 60), i + 1); return; }
    const m = l.match(/^    (?:async )?([a-zA-Z_$][\w$]*)\s*\([^)]*\)\s*\{\s*$/);
    if (m && !['if', 'for', 'while', 'switch', 'catch', 'function'].includes(m[1])) cur.methods.push(m[1]);
  });
  const others = Object.entries(code).filter(([f]) => f !== 'game.js');
  const reachOf = (fn) => {
    const re = new RegExp('\\.' + fn.replace(/\$/g, '\\$') + '\\s*\\(|[\'"]' + fn.replace(/\$/g, '\\$') + '[\'"]');
    let r = new RegExp('this\\.' + fn.replace(/\$/g, '\\$') + '\\s*\\(').test(code['game.js']) ? 'engine' : 'unwired';
    for (const [f, src] of others) {
      if (!re.test(src)) continue;
      const k = PLAYLOOP.includes(f) ? 'play-loop' : CLASSIC.includes(f) ? 'classic' : 'engine';
      if (RANK[k] > RANK[r]) r = k;
    }
    return r;
  };
  // Section names repeat in places (two "BATCH 3"s): number the repeats.
  const seen = {};
  return out.filter(a => a.methods.length).map(a => {
    seen[a.area] = (seen[a.area] || 0) + 1;
    const name = seen[a.area] > 1 ? `${a.area} (${seen[a.area]})` : a.area;
    const rs = a.methods.map(reachOf);
    let reach = 'unwired';
    for (const r of rs) if (RANK[r] > RANK[reach]) reach = r;
    return { area: name, line: a.line, reach, methods: a.methods.length,
      playLoop: rs.filter(r => r === 'play-loop').length, classicOnly: rs.filter(r => r === 'classic').length };
  });
}

// Every data file: what key it loads into and which files read that key.
function content() {
  const files = listJs(JS);
  const code = {};
  for (const f of files) code[path.relative(JS, f).replace(/\\/g, '/')] = fs.readFileSync(f, 'utf8');
  const all = Object.values(code).join('\n');
  // Game.init loads most files in one destructured Promise.all: pair the
  // names with the files.
  const bulk = [];
  const pm = code['game.js'].match(/const \[([^\]]+)\] = await Promise\.all\(\s*\[([^\]]+)\]\.map\(get\)\)/);
  if (pm) {
    const ks = pm[1].split(',').map(x => x.trim()), fs2 = pm[2].split(',').map(x => x.trim().replace(/^['"]|['"]$/g, ''));
    ks.forEach((k, i) => bulk.push([k, fs2[i]]));
  }
  const DATA = path.join(ROOT, 'src', 'data');
  const out = [];
  for (const name of fs.readdirSync(DATA).filter(n => n.endsWith('.json')).sort()) {
    const keys = new Set();
    const re = new RegExp('data\\.([A-Za-z_$][\\w$]*)\\s*=\\s*(?:await\\s+)?\\w+\\(\\s*[\'"]' + name.replace(/[.]/g, '\\.') + '[\'"]', 'g');
    let m;
    while ((m = re.exec(all))) keys.add(m[1]);
    for (const [k, f] of bulk) if (f === name) keys.add(k);
    const named = new RegExp('[\'"/]' + name.replace(/[.]/g, '\\.') + '[\'"?]');
    const readers = [];
    for (const [f, src] of Object.entries(code)) {
      const uses = [...keys].some(k => new RegExp('data\\.' + k + '\\b').test(src)) || named.test(src);
      if (uses) readers.push(f);
    }
    let reach = 'unread';
    if (readers.some(f => PLAYLOOP.includes(f))) reach = 'play-loop';
    else if (readers.some(f => CLASSIC.includes(f))) reach = 'classic';
    else if (readers.length) reach = 'engine';
    out.push({ file: name, keys: [...keys].sort(), reach, readers: readers.sort() });
  }
  return out;
}

function render(systems, ar, ct) {
  const n = k => systems.filter(s => s.reach === k).length;
  const rows = systems.map(s => `| ${s.system} | \`${s.file}\` | ${s.reach} | ${s.playLoop}/${s.functions} | ${s.classicOnly} |`);
  return [
    '# Conversion census (generated)',
    '',
    'Generated by `node scripts/conversion-census.js`. Do not edit by hand.',
    'What each column means is in that script\'s header. The decisions are in',
    '`ledger.json`; how to use both is in `docs/CONVERSION.md`.',
    '',
    `Systems: ${systems.length}. Reached from the play loop: ${n('play-loop')}. Classic screens only: ${n('classic')}. Engine only: ${n('engine')}. Unwired: ${n('unwired')}.`,
    '',
    '| System | File | Reach | Functions the play loop calls | Functions only the classic screens call |',
    '|---|---|---|---|---|',
    ...rows,
    '',
    '## game.js areas',
    '',
    'Each `// ==== NAME ====` section of game.js, by where its methods are called from.',
    '',
    '| Area | Line | Reach | Methods the play loop calls | Methods only the classic screens call | Methods |',
    '|---|---|---|---|---|---|',
    ...ar.map(a => `| ${a.area} | ${a.line} | ${a.reach} | ${a.playLoop} | ${a.classicOnly} | ${a.methods} |`),
    '',
    '## Content (src/data)',
    '',
    '| File | Loads into | Reach | Read by |',
    '|---|---|---|---|',
    ...ct.map(c => `| ${c.file} | ${c.keys.join(', ') || '(by name)'} | ${c.reach} | ${c.readers.join(', ')} |`),
    '',
  ].join('\n');
}

function main() {
  const check = process.argv.includes('--check');
  const systems = census(), ar = areas(), ct = content();
  const json = JSON.stringify({ playLoopFiles: PLAYLOOP_FILES.concat(['playloop-*.js']), systems, areas: ar, content: ct }, null, 1) + '\n';
  const md = render(systems, ar, ct);
  const jp = path.join(OUT_DIR, 'census.json'), mp = path.join(OUT_DIR, 'census.md');
  if (check) {
    const stale = [];
    if (!fs.existsSync(jp) || fs.readFileSync(jp, 'utf8').replace(/\r\n/g, '\n') !== json) stale.push('census.json');
    if (!fs.existsSync(mp) || fs.readFileSync(mp, 'utf8').replace(/\r\n/g, '\n') !== md) stale.push('census.md');
    if (stale.length) { console.log('conversion census is stale: ' + stale.join(', ') + ' (run node scripts/conversion-census.js)'); process.exit(1); }
    console.log(`conversion census fresh: ${systems.length} systems`);
    return;
  }
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(jp, json);
  fs.writeFileSync(mp, md);
  const n = k => systems.filter(s => s.reach === k).length;
  console.log(`conversion census: ${systems.length} systems · play-loop ${n('play-loop')} · classic ${n('classic')} · engine ${n('engine')} · unwired ${n('unwired')}; ${ar.length} game.js areas; ${ct.length} data files (${ct.filter(c => c.reach === 'unread').length} unread)`);
}

if (require.main === module) main();
module.exports = { census, areas, content, PLAYLOOP };
