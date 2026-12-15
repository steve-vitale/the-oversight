#!/usr/bin/env node
// test-conversion-ledger.js: the conversion's guide stays true between
// sessions (Steve 2026-12-15: "Pay special attention to creating a
// maintainable game that's guiding system survives between sessions").
//
// Fails when:
//   - the census (docs/conversion/census.*) is stale against src/js
//   - a system exists without a ledger entry, or the ledger names one that
//     no longer exists
//   - a ledger status contradicts what the code does (census reach)
//   - an open system has no work item, or names one that doesn't exist
//   - a work item lacks its fields, or claims done without proof files
//   - a work item quotes Steve with words not in STEVE-ANSWERS.md
//   - AGENTS.md stops sending sessions to docs/CONVERSION.md
// Read-only: writes nothing.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { census } = require('./conversion-census');

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8').replace(/\r\n/g, '\n');

const live = census();
const saved = JSON.parse(read('docs/conversion/census.json'));
ok('the census is fresh (run node scripts/conversion-census.js)', JSON.stringify(saved.systems) === JSON.stringify(live));

const ledger = JSON.parse(read('docs/conversion/ledger.json'));
const reach = Object.fromEntries(live.map(s => [s.system, s.reach]));
const names = Object.keys(reach), inLedger = Object.keys(ledger.systems || {});
const missing = names.filter(n => !ledger.systems[n]), gone = inLedger.filter(n => !reach[n]);
ok('every system has a ledger entry', !missing.length, missing.join(', '));
ok('the ledger names no system that no longer exists', !gone.length, gone.join(', '));

const STAT = Object.keys(ledger.statuses || {});
const workIds = new Set((ledger.work || []).map(w => w.id));
const bad = [], noWork = [], badWork = [];
for (const [n, e] of Object.entries(ledger.systems)) {
  if (!reach[n]) continue;
  if (!STAT.includes(e.status)) { bad.push(n + ': unknown status ' + e.status); continue; }
  const r = reach[n];
  const agrees = {
    native: r === 'play-loop', partial: r === 'play-loop', 'classic-only': r === 'classic',
    engine: r === 'engine', unwired: r === 'unwired', 'engine-core': true, infrastructure: true,
  }[e.status];
  if (!agrees) bad.push(`${n}: ledger says ${e.status}, the code says ${r}`);
  if (!['native', 'engine-core', 'infrastructure'].includes(e.status) && !e.work) noWork.push(n);
  if (e.work && !workIds.has(e.work)) badWork.push(n + ' -> ' + e.work);
}
ok('every status agrees with what the code does (update the ledger when a port lands)', !bad.length, bad.join('; '));
ok('every open system belongs to a work item', !noWork.length, noWork.join(', '));
ok('every work item a system names exists', !badWork.length, badWork.join(', '));

// Quotes are wrapped as blockquote lines ("> ..."): read through the markers.
const answers = read('docs/godpath/STEVE-ANSWERS.md').replace(/\n>[ \t]?/g, '\n').replace(/\s+/g, ' ');
const WSTAT = ledger.workStatuses || [];
const ids = new Set(), probs = [];
for (const w of (ledger.work || [])) {
  if (ids.has(w.id)) probs.push(w.id + ': duplicate id');
  ids.add(w.id);
  for (const f of ['title', 'status', 'steve', 'today', 'doneWhen', 'sim']) if (!w[f] || (Array.isArray(w[f]) && !w[f].length)) probs.push(w.id + ': no ' + f);
  if (!WSTAT.includes(w.status)) probs.push(w.id + ': unknown status ' + w.status);
  if (w.steve && !answers.includes(String(w.steve).replace(/\s+/g, ' '))) probs.push(w.id + ': quote not found verbatim in STEVE-ANSWERS.md');
  if (w.status === 'done') {
    const proof = w.proof || [];
    if (!proof.length) probs.push(w.id + ': done without proof');
    for (const p of proof) if (!fs.existsSync(path.join(ROOT, p))) probs.push(w.id + ': proof missing ' + p);
  }
  for (const src of (w.sources || [])) if (!fs.existsSync(path.join(ROOT, src))) probs.push(w.id + ': source missing ' + src);
}
ok('work items are complete, quote Steve verbatim, and prove what is done', !probs.length, probs.join('; '));

const agents = read('AGENTS.md');
ok('AGENTS.md sends every session to docs/CONVERSION.md', agents.includes('docs/CONVERSION.md'));
const guide = read('docs/CONVERSION.md');
ok('the guide points at the ledger and the census', guide.includes('docs/conversion/ledger.json') && guide.includes('scripts/conversion-census.js'));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
