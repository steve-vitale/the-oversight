#!/usr/bin/env node
// Evidence stays small (Steve 2026-12-16: archive the raw sim output and stop
// its growth). The repo had 32.7 GB of committed per-seed sim JSON that no
// test read; it now lives in an archive outside the repo
// (evidence/ARCHIVE.md). Sims commit a gzipped summary and a README, never
// every seed's raw output.
//
// Checks the index (works in sparse checkouts: sizes come from git objects):
//   - a raw-type file (json, jsonl, log, txt, csv, tsv, ndjson, out) over
//     RAW_FILE_MAX bytes fails; gzip it or summarise it;
//   - a .gz over GZ_FILE_MAX fails;
//   - one evidence/<date>/<topic> folder holding more than TOPIC_RAW_MAX bytes
//     of raw-type files fails (many small per-seed files add up).
// Files and folders that were already committed before the rule are listed in
// scripts/evidence-size-allow.txt and never grow the list by hand: the
// allowlist may only shrink (a listed path that is now within the limits, or
// gone, is reported so it can be dropped).
//
//   node scripts/test-evidence-size.js            # check the index
//   node scripts/test-evidence-size.js --control  # prove a big raw file fails
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const RAW_FILE_MAX = 256 * 1024;
const GZ_FILE_MAX = 8 * 1024 * 1024;
const TOPIC_RAW_MAX = 10 * 1024 * 1024;
const RAW = /\.(json|jsonl|ndjson|log|txt|csv|tsv|out)$/i;
const ALLOW_FILE = path.join(ROOT, 'scripts', 'evidence-size-allow.txt');

function indexEntries() {
  const ls = execFileSync('git', ['ls-files', '-s', '-z', '--', 'evidence'], { cwd: ROOT, maxBuffer: 1 << 28 }).toString('utf8');
  const rows = ls.split('\0').filter(Boolean).map(l => { const tab = l.indexOf('\t'); const meta = l.slice(0, tab).split(' '); return { oid: meta[1], path: l.slice(tab + 1) }; });
  if (!rows.length) return [];
  const sizes = execFileSync('git', ['cat-file', '--batch-check=%(objectname) %(objectsize)'], { cwd: ROOT, input: rows.map(r => r.oid).join('\n') + '\n', maxBuffer: 1 << 28 }).toString('utf8').trim().split('\n');
  const byOid = new Map(sizes.map(s => { const [o, n] = s.split(' '); return [o, Number(n)]; }));
  return rows.map(r => ({ path: r.path, size: byOid.get(r.oid) || 0 }));
}

function readAllow() {
  if (!fs.existsSync(ALLOW_FILE)) return new Set();
  return new Set(fs.readFileSync(ALLOW_FILE, 'utf8').split('\n').map(l => l.replace(/#.*/, '').trim()).filter(Boolean));
}

// Returns { problems: [...], stale: [...] } for a list of {path,size}.
function audit(entries, allow) {
  const problems = [], seen = new Set();
  const topic = new Map();
  for (const e of entries) {
    const parts = e.path.split('/');
    if (RAW.test(e.path)) {
      const key = parts.slice(0, 3).join('/');
      topic.set(key, (topic.get(key) || 0) + e.size);
      if (e.size > RAW_FILE_MAX) {
        if (allow.has(e.path)) seen.add(e.path);
        else problems.push(`${e.path}: ${(e.size / 1024).toFixed(0)} KB raw sim output (limit ${RAW_FILE_MAX / 1024} KB); gzip or summarise it`);
      }
    } else if (/\.gz$/i.test(e.path) && e.size > GZ_FILE_MAX) {
      if (allow.has(e.path)) seen.add(e.path);
      else problems.push(`${e.path}: ${(e.size / 1048576).toFixed(1)} MB gzip (limit ${GZ_FILE_MAX / 1048576} MB)`);
    }
  }
  for (const [key, size] of topic) {
    if (size <= TOPIC_RAW_MAX) continue;
    if (allow.has(key + '/')) { seen.add(key + '/'); continue; }
    problems.push(`${key}/: ${(size / 1048576).toFixed(1)} MB of raw sim files in one folder (limit ${TOPIC_RAW_MAX / 1048576} MB); commit a gzipped summary`);
  }
  const stale = [...allow].filter(a => !seen.has(a));
  return { problems, stale };
}

let pass = 0, fail = 0;
function check(name, ok, detail) {
  if (ok) { pass++; console.log('  ok   ' + name); }
  else { fail++; console.log('  FAIL ' + name + (detail ? '\n       ' + detail : '')); }
}

if (process.argv.includes('--control')) {
  const r = audit([{ path: 'evidence/2099-01-01/x/seed-1.json', size: RAW_FILE_MAX + 1 }], new Set());
  check('control: an oversized raw file is caught', r.problems.length === 1);
  const t = audit(Array.from({ length: 200 }, (_, i) => ({ path: `evidence/2099-01-01/y/seed-${i}.json`, size: 60 * 1024 })), new Set());
  check('control: many small raw files in one folder are caught', t.problems.length === 1);
} else {
  const allow = readAllow();
  const entries = indexEntries();
  const { problems, stale } = audit(entries, allow);
  check(`no new oversized evidence (${entries.length} files checked)`, problems.length === 0, problems.slice(0, 20).join('\n       '));
  check('the allowlist only names paths still over a limit', stale.length === 0, 'drop from scripts/evidence-size-allow.txt: ' + stale.slice(0, 20).join(', '));
}
console.log(`evidence-size: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
