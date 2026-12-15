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
// A system's reach is the best reach of any of its functions. This is a
// census by call sites, not proof that the player meets the system: the
// decisions about each system live in docs/conversion/ledger.json.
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
const PLAYLOOP = ['playloop.js', 'journeys.js', 'standoff.js', 'placeLore.js', 'intuitions.js'];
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
  systems.sort((a, b) => a.system.localeCompare(b.system));
  return systems;
}

function render(systems) {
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
  ].join('\n');
}

function main() {
  const check = process.argv.includes('--check');
  const systems = census();
  const json = JSON.stringify({ playLoopFiles: PLAYLOOP, systems }, null, 1) + '\n';
  const md = render(systems);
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
  console.log(`conversion census: ${systems.length} systems · play-loop ${n('play-loop')} · classic ${n('classic')} · engine ${n('engine')} · unwired ${n('unwired')}`);
}

if (require.main === module) main();
module.exports = { census, PLAYLOOP };
