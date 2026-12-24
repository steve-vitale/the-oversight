'use strict';
// mutant-fs.js: SIM_MUTANT for every way a test loads the game.
// (Steve 2026-12-15: "Tests mean nothing without mutation proof.")
//
// Half the green list never touches sim-harness: those tests read src/js and
// src/data with fs.readFileSync (or require) and eval them. A mutant applied
// only inside the harness never reached them, so their kills could not be
// measured. This module edits the bytes fs hands back for the mutated file,
// in memory only, so every loader sees the same mutant: the harness, a
// test's own eval loop, require(), a fetch stub, a child node process
// started with NODE_OPTIONS=--require <this file> (scripts/mutation.js and
// scripts/mutation-standard.js set that).
//
// SIM_MUTANT is a path to a JSON file holding one mutant edit or a list:
// {id, file: 'src/js/x.js' | 'src/data/x.json' | 'src/css/x.css', find, replace}. A mutant of
// several edits repeats its id. Rules, unchanged from sim-harness:
// - `find` must occur exactly once in the file, or the process stops with
//   exit 97 and "[mutant] INVALID ...": a mutant that does not apply proves
//   nothing.
// - Line endings follow the file: a mutant written with \n edits a CRLF
//   checkout the same.
// - A mutant that stops its file parsing (a .js that no longer compiles, a
//   .json that no longer parses, a .css left empty or with unbalanced
//   braces: cssParseError) is INVALID, never a kill.
// Markers on stderr, per process:
//   [mutant] applied <id>             first time any edit of <id> applies
//   [mutant] applied <id> edit <k>/<n> first time edit k (0-based) applies
//   [mutant] unused <id> ...          at exit, an edit this process never met
// A test may load the game in a child process, so a parent's "unused" does
// not make a mutant invalid by itself: mutation.js counts a mutant as having
// run when every edit was reported applied by some process.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..', '..');
const STATE_KEY = Symbol.for('oversight.mutantFs');

function install() {
  if (global[STATE_KEY]) return global[STATE_KEY];
  const spec = process.env.SIM_MUTANT;
  const state = { list: [], used: new Set(), mutatedFiles: new Set(), checked: new Set(), active: false };
  global[STATE_KEY] = state;
  if (!spec) return state;
  const realRead = fs.readFileSync;
  // Markers go to stderr and, when SIM_MUTANT_LOG names a file, to that file
  // too: a test may run the game in a child whose stderr it captures and
  // never prints, and the marker must still reach scripts/mutation.js.
  const realAppend = fs.appendFileSync;
  const mark = line => {
    process.stderr.write(line + '\n');
    if (process.env.SIM_MUTANT_LOG) { try { realAppend.call(fs, process.env.SIM_MUTANT_LOG, line + '\n'); } catch (e) { process.stderr.write('[mutant] log write failed: ' + e.message + '\n'); } }
  };
  let list;
  try { list = JSON.parse(realRead.call(fs, spec, 'utf8')); }
  catch (e) { mark('[mutant] INVALID unreadable ' + spec + ': ' + e.message); process.exit(97); }
  list = Array.isArray(list) ? list : [list];
  for (const m of list) {
    if (!m || !m.id || !m.file || typeof m.find !== 'string' || typeof m.replace !== 'string' || !m.find.length) {
      mark('[mutant] INVALID malformed ' + JSON.stringify(m).slice(0, 200)); process.exit(97);
    }
    m.file = String(m.file).replace(/\\/g, '/').replace(/^\.?\//, '');
  }
  state.list = list;
  state.mark = mark;
  state.active = true;
  const files = new Set(list.map(m => m.file));
  const editsOf = id => list.map((m, i) => [m, i]).filter(([m]) => m.id === id);

  function relOf(p) {
    if (typeof p !== 'string' && !(p instanceof URL) && !Buffer.isBuffer(p)) return null;
    let s = p instanceof URL ? (p.protocol === 'file:' ? require('url').fileURLToPath(p) : null) : String(p);
    if (!s) return null;
    const rel = path.relative(ROOT, path.resolve(s)).replace(/\\/g, '/');
    return files.has(rel) ? rel : null;
  }
  function apply(rel, src) {
    const orig = src;
    list.forEach((m, i) => {
      if (m.file !== rel) return;
      const eol = src.includes('\r\n') ? '\r\n' : '\n';
      const find = m.find.replace(/\r?\n/g, eol), replace = m.replace.replace(/\r?\n/g, eol);
      const at = src.indexOf(find);
      if (at < 0 || src.indexOf(find, at + 1) >= 0) {
        mark('[mutant] INVALID ' + m.id + ': find occurs ' + (at < 0 ? 0 : '2+') + ' times in ' + rel);
        process.exit(97);
      }
      src = src.slice(0, at) + replace + src.slice(at + find.length);
      const mine = editsOf(m.id);
      if (!mine.some(([, j]) => state.used.has(j))) mark('[mutant] applied ' + m.id);
      if (!state.used.has(i)) mark('[mutant] applied ' + m.id + ' edit ' + mine.findIndex(([, j]) => j === i) + '/' + mine.length);
      state.used.add(i);
    });
    state.mutatedFiles.add(rel);
    // A mutant must change behaviour, not stop the file parsing.
    if (!state.checked.has(rel)) {
      state.checked.add(rel);
      const bad = parseError(rel, src), was = parseError(rel, orig);
      if (bad && !was) {
        const who = [...new Set(list.filter(m => m.file === rel).map(m => m.id))].join(',');
        mark('[mutant] INVALID ' + who + ': ' + rel + ' no longer parses: ' + bad);
        process.exit(97);
      }
    }
    return src;
  }
  function parseError(rel, src) {
    try {
      if (/\.json$/.test(rel)) JSON.parse(src.replace(/^﻿/, ''));
      else if (/\.js$/.test(rel)) new vm.Script(src.replace(/^#!.*/, ''), { filename: rel });
      else if (/\.css$/.test(rel)) return cssParseError(src);
      return null;
    } catch (e) { return e.message; }
  }
  function wrapResult(rel, out) {
    if (typeof out === 'string') return apply(rel, out);
    if (Buffer.isBuffer(out)) return Buffer.from(apply(rel, out.toString('utf8')), 'utf8');
    return out;
  }
  fs.readFileSync = function (p) {
    const out = realRead.apply(this, arguments);
    const rel = relOf(p);
    return rel ? wrapResult(rel, out) : out;
  };
  const realReadFile = fs.readFile;
  fs.readFile = function (p, ...rest) {
    const rel = relOf(p);
    if (!rel) return realReadFile.call(this, p, ...rest);
    const cb = rest.pop();
    return realReadFile.call(this, p, ...rest, (err, data) => {
      if (err) return cb(err);
      let out; try { out = wrapResult(rel, data); } catch (e) { return cb(e); }
      cb(null, out);
    });
  };
  const realPromRead = fs.promises.readFile;
  fs.promises.readFile = async function (p, ...rest) {
    const out = await realPromRead.call(this, p, ...rest);
    const rel = relOf(p);
    return rel ? wrapResult(rel, out) : out;
  };
  // require() of a mutated src file: the CJS loader reads through its own
  // binding in recent Node, so route .js/.json loads explicitly.
  const Module = require('module');
  for (const ext of ['.js', '.json']) {
    const real = Module._extensions[ext];
    Module._extensions[ext] = function (module, filename) {
      const rel = relOf(filename);
      if (!rel) return real.call(this, module, filename);
      const content = fs.readFileSync(filename, 'utf8');
      if (ext === '.json') { module.exports = JSON.parse(content.replace(/^﻿/, '')); return; }
      module._compile(content.replace(/^#!.*/, ''), filename);
    };
  }
  process.on('exit', () => {
    list.forEach((m, i) => {
      if (state.used.has(i)) return;
      const mine = editsOf(m.id);
      mark('[mutant] unused ' + m.id + ' edit ' + mine.findIndex(([, j]) => j === i) + '/' + mine.length + ' (' + m.file + ')');
    });
  });
  return state;
}

// cssParseError(src): a stylesheet the browser can still read as rules:
// not empty, and its braces balanced once comments and quoted strings are
// set aside. Null when it parses; the reason otherwise. (A mutant may edit
// src/css, which is game source; one that breaks a stylesheet is INVALID,
// never a kill, as for .js and .json.)
function cssParseError(src) {
  const s = String(src || '').replace(/^\uFEFF/, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '""');
  if (/\/\*/.test(s)) return 'unclosed comment';
  if (!s.trim()) return 'empty stylesheet';
  let depth = 0, line = 1;
  for (const ch of s) {
    if (ch === '\n') line++;
    else if (ch === '{') depth++;
    else if (ch === '}' && --depth < 0) return 'unbalanced } at line ' + line;
  }
  return depth ? depth + ' unclosed { at end' : null;
}

module.exports = { install, ROOT, cssParseError };
if (process.env.SIM_MUTANT) install();
