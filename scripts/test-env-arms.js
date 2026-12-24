#!/usr/bin/env node
// test-env-arms.js — every process.env name the game source reads is listed
// in docs/conversion/arms.md (lead 2026-12-23). A new env read needs its row:
// where it is read, what it does, its evidence and whether a decision was
// recorded. Reads no game state; scans src/js and the table.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }

const read = new Map();
const text = new Map(); // name -> every source line that reads it
const indirect = [];
const dir = path.join(ROOT, 'src', 'js');
for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.js')).sort()) {
  const lines = fs.readFileSync(path.join(dir, f), 'utf8').split('\n');
  lines.forEach((ln, i) => {
    for (const m of ln.matchAll(/process\.env\.([A-Za-z0-9_]+)|process\.env\[\s*['"]([A-Za-z0-9_]+)['"]\s*\]/g)) {
      const n = m[1] || m[2];
      if (!read.has(n)) read.set(n, f + ':' + (i + 1));
      text.set(n, (text.get(n) || '') + '\n' + ln);
    }
    if (/process\.env\[\s*[^'"\s]/.test(ln)) indirect.push(f + ':' + (i + 1));
  });
}

const table = fs.readFileSync(path.join(ROOT, 'docs', 'conversion', 'arms.md'), 'utf8');
const listed = new Map();
const rows = [];
let section = '';
for (const ln of table.split('\n')) {
  const h = /^## ([ABC])\./.exec(ln);
  if (h) section = h[1];
  const m = /^\|\s*([A-Z][A-Z0-9_]*)\s*\|/.exec(ln);
  if (m) {
    listed.set(m[1], (listed.get(m[1]) || 0) + 1);
    const cells = ln.split('|').map(c => c.trim());
    rows.push({ name: m[1], section, browser: cells[3] || '' });
  }
}

const missing = [...read.keys()].filter(n => !listed.has(n)).sort();
ok(read.size > 0, 'src/js reads ' + read.size + ' env names');
ok(missing.length === 0, 'every env name src/js reads has a row in docs/conversion/arms.md' +
  (missing.length ? ': missing ' + missing.map(n => n + ' (' + read.get(n) + ')').join(', ') : ''));
ok(indirect.length === 0, 'no env read by a computed name (the table could not see it)' + (indirect.length ? ': ' + indirect.join(', ') : ''));
// Rows nothing reads: allowed (an arm removed on another branch keeps its
// row until that branch lands), but printed so a stale row gets noticed.
const unread = [...listed.keys()].filter(n => !read.has(n)).sort();
if (unread.length) console.log('  note listed but read by nothing in src/js (' + unread.length + '): ' + unread.join(', '));
const dup = [...listed.entries()].filter(([, c]) => c > 1).map(([n]) => n);
ok(dup.length === 0, 'each name has one row' + (dup.length ? ': ' + dup.join(', ') : ''));

// The browser column states what turns the arm on or off; check it against
// the code, so a default flipped in src (as w14 did for BOWKNOW) cannot leave
// the table saying the opposite. Section A is OFF for players, B is ON.
const wrong = [];
const esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
for (const r of rows) {
  const src = text.get(r.name);
  if (!src) continue; // listed but no longer read (e.g. removed on another branch)
  const m = /`=([^`]+)` turns (it|them) (on|off)/.exec(r.browser);
  let good;
  if (m) {
    const vals = [m[1]].concat([...r.browser.matchAll(/or `=([^`]+)`/g)].map(x => x[1]));
    good = vals.every(v => new RegExp(esc(r.name) + "\\)?\\s*(===|!==|==|!=)\\s*'" + esc(v) + "'").test(src));
    const on = m[3] === 'on';
    if (on && r.section === 'B') good = false;
    if (!on && r.section !== 'B') good = false;
  } else if (r.browser === 'number') {
    good = new RegExp('parse(Int|Float)\\(process\\.env\\.' + esc(r.name) + '|' + esc(r.name) + ' != null').test(src);
  } else good = false;
  if (!good) wrong.push(r.name + ' (' + r.section + ': ' + r.browser + ')');
}
ok(wrong.length === 0, "each row's browser default matches the code" + (wrong.length ? ': ' + wrong.join(', ') : ''));

console.log(`\nenv-arms: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
