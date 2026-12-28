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
//   - anything in the game (system, game.js area, data file, classic screen)
//     is not mapped as keep, convert or retire, or a retire does not say what
//     replaced it, where its content lives and what must be done first
//   - AGENTS.md stops sending sessions to docs/CONVERSION.md
//   - a reach gap (content no sim run reaches, scripts/sim-value.js) lacks
//     its kind, why, check-wired result or work item, names content the
//     catalog no longer has, or an unwired one is not on the wire-it item
//   - a system lost by accident on 2026-10-07 (ledger `lost`) lacks its state,
//     recommendation, reason or old file, or is not in the canon inventory
//     (docs/DEPTH-PLAN.md section 1) with the same recommendation
// Read-only: writes nothing.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { census, areas, content } = require('./conversion-census');

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8').replace(/\r\n/g, '\n');

const live = census();
const saved = JSON.parse(read('docs/conversion/census.json'));
const liveAreas = areas(), liveContent = content();
ok('the census is fresh (run node scripts/conversion-census.js)', JSON.stringify(saved.systems) === JSON.stringify(live) && JSON.stringify(saved.areas) === JSON.stringify(liveAreas) && JSON.stringify(saved.content) === JSON.stringify(liveContent));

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

// Keep, convert or retire: everything is mapped (Steve 2026-12-15: "Get
// everything mapped as keep, convert, or retire").
const DISP = Object.keys(ledger.dispositions || {});
const mapProbs = [];
const app = read('src/js/app.js');
function mapped(kind, names, table) {
  table = table || {};
  for (const n of names) if (!table[n]) mapProbs.push(`${kind} ${n}: not mapped`);
  for (const n of Object.keys(table)) if (!names.includes(n)) mapProbs.push(`${kind} ${n}: no longer exists`);
  for (const [n, e] of Object.entries(table)) {
    if (!DISP.includes(e.disposition)) mapProbs.push(`${kind} ${n}: disposition ${e.disposition}`);
    if (!e.why) mapProbs.push(`${kind} ${n}: no why`);
    if (e.work && !workIds.has(e.work)) mapProbs.push(`${kind} ${n}: work ${e.work} does not exist`);
    if (e.disposition === 'convert' && !e.work) mapProbs.push(`${kind} ${n}: convert without a work item`);
    if (e.disposition === 'retire') {
      if (!e.replacedBy || !e.contentKept) mapProbs.push(`${kind} ${n}: retire must say what replaced it and where its content lives`);
      if (!Array.isArray(e.retireWhen) || !e.retireWhen.length || e.retireWhen.some(id => !workIds.has(id))) mapProbs.push(`${kind} ${n}: retire needs retireWhen work items that exist`);
    }
  }
}
ok('the ledger defines keep, convert and retire', ['keep', 'convert', 'retire'].every(d => DISP.includes(d)));
mapped('system', names, ledger.systems);
mapped('area', liveAreas.map(a => a.area), ledger.areas);
mapped('data', liveContent.map(c => c.file), ledger.content);
for (const [n, e] of Object.entries(ledger.screens || {})) if (!e.marker || !app.includes(e.marker)) mapProbs.push(`screen ${n}: marker "${e.marker}" not in app.js`);
mapped('screen', Object.keys(ledger.screens || {}), ledger.screens);
ok('every system, game.js area, data file and classic screen is mapped keep, convert or retire', !mapProbs.length, mapProbs.slice(0, 12).join('; '));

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

// Reach gaps (Steve 2026-11-16: "We need our sims playing the whole game."):
// every item no sim run reaches says why, with a check-wired result.
const RG = ledger.reachGaps || {};
const rgProbs = [];
const rgKinds = Object.keys(RG.kinds || {});
const SV = require('./lib/sim-value-lib');
const svCat = SV.catalog(ROOT);
if (!['bot', 'gate', 'unwired', 'sim-blind'].every(k => rgKinds.includes(k))) rgProbs.push('kinds must define bot, gate, unwired and sim-blind');
if (!workIds.has(RG.wireWork)) rgProbs.push('wireWork ' + RG.wireWork + ' is not a work item');
if (!RG.evidence || !fs.existsSync(path.join(ROOT, RG.evidence))) rgProbs.push('evidence missing ' + RG.evidence);
for (const [key, e] of Object.entries(RG.items || {})) {
  const [group, ...rest] = key.split(':'), id = rest.join(':');
  if (!SV.GROUPS[group] || !(svCat.groups[group] || []).includes(id)) rgProbs.push(key + ': not in the sim-value catalog');
  if (!rgKinds.includes(e.kind)) rgProbs.push(key + ': kind ' + e.kind);
  if (!e.why) rgProbs.push(key + ': no why');
  if (!e.wired || !/check-wired/.test(e.wired)) rgProbs.push(key + ': no check-wired result');
  if (!workIds.has(e.work)) rgProbs.push(key + ': work ' + e.work + ' does not exist');
  if (e.kind === 'unwired' && e.work !== RG.wireWork) rgProbs.push(key + ': unwired but not on the wire-it item ' + RG.wireWork);
}
ok('every reach gap says why (bot, gate, unwired, sim-blind) with a check-wired result and a work item', Object.keys(RG.items || {}).length > 0 && !rgProbs.length, rgProbs.slice(0, 12).join('; '));

// Lost by accident (Steve 2026-12-14: "You keep dropping essential concepts."):
// what commit ab148efc5b overwrote stays on both lists until Steve answers.
const LOST = ledger.lost || {}, lostProbs = [];
const canon = read('docs/DEPTH-PLAN.md').split('\n## 1. Canon inventory')[1].split('\n## 2.')[0].split('\n');
const RECWORDS = { 'bring-back': 'Bring back.', 'bring-back-part': 'Bring back in part.', covered: 'Nothing to do.', 'leave-out': 'Leave out.', 'ask-steve': 'Ask Steve.' };
if (!LOST.evidence || !fs.existsSync(path.join(ROOT, LOST.evidence))) lostProbs.push('evidence missing ' + LOST.evidence);
for (const [id, e] of Object.entries(LOST.items || {})) {
  for (const f of ['title', 'gave', 'wiredBefore', 'today', 'why']) if (!e[f]) lostProbs.push(id + ': no ' + f);
  if (!(LOST.states || {})[e.state]) lostProbs.push(id + ': state ' + e.state);
  if (!(LOST.recommendations || {})[e.recommend]) lostProbs.push(id + ': recommend ' + e.recommend);
  if (!workIds.has(e.work)) lostProbs.push(id + ': work ' + e.work + ' does not exist');
  if (!Object.keys(e.old || {}).length) lostProbs.push(id + ': no old file to look at');
  if (e.steve && !answers.includes(String(e.steve).replace(/\s+/g, ' '))) lostProbs.push(id + ': quote not found verbatim in STEVE-ANSWERS.md');
  const row = canon.find(r => r.startsWith('| ' + e.title + ' |'));
  if (!row) lostProbs.push(id + ': not in the canon inventory (docs/DEPTH-PLAN.md section 1)');
  else if (!e.steve && !row.includes('| ' + RECWORDS[e.recommend])) lostProbs.push(id + ': the canon inventory gives another recommendation');
}
ok('everything lost by accident on 2026-10-07 is on the ledger and in the canon inventory, with a state, a reason and where to look', Object.keys(LOST.items || {}).length >= 21 && !lostProbs.length, lostProbs.slice(0, 12).join('; '));

// The goal (Steve 2026-12-28: "It's the new version, simpler than the original
// to access and play, but without losing and of the depth below the surface."):
// what the play loop cannot reach may only shrink, and goal.now stays true.
const GOAL = ledger.goal || {}, goalProbs = [];
const count = s => Object.values(ledger.systems || {}).filter(v => v.status === s).length;
const actual = { 'classic-only': count('classic-only'), partial: count('partial'), unwired: count('unwired'), openWork: (ledger.work || []).filter(w => w.status !== 'done').length };
for (const k of Object.keys(actual)) {
  if (!GOAL.start || !GOAL.now || !GOAL.done || !(k in GOAL.start)) { goalProbs.push('goal lacks start/now/done for ' + k); continue; }
  if (GOAL.now[k] !== actual[k]) goalProbs.push(`goal.now.${k} is ${GOAL.now[k]}, the ledger has ${actual[k]}`);
  // partial may grow only from systems that came up out of classic-only or unwired.
  if (k !== 'partial' && actual[k] > GOAL.start[k]) goalProbs.push(`${k} rose to ${actual[k]} from ${GOAL.start[k]}: the play loop lost reach`);
}
const OUT = ['classic-only', 'partial', 'unwired'], outNow = OUT.reduce((a, k) => a + actual[k], 0), outStart = OUT.reduce((a, k) => a + ((GOAL.start || {})[k] || 0), 0);
if (outNow > outStart) goalProbs.push(`classic-only + partial + unwired rose to ${outNow} from ${outStart}: the play loop lost reach`);
if (GOAL._about && !answers.includes("It's the new version, simpler than the original to access and play")) goalProbs.push('the goal quotes Steve with words not in STEVE-ANSWERS.md');
ok('the goal stays true: what the play loop cannot reach only shrinks', !goalProbs.length, goalProbs.join('; '));
console.log(`goal: ${Object.entries(actual).map(([k, v]) => `${k} ${v} (start ${(GOAL.start || {})[k]}, done at ${(GOAL.done || {})[k]})`).join(', ')}`);

const agents = read('AGENTS.md');
ok('AGENTS.md sends every session to docs/CONVERSION.md', agents.includes('docs/CONVERSION.md'));
const guide = read('docs/CONVERSION.md');
ok('the guide points at the ledger and the census', guide.includes('docs/conversion/ledger.json') && guide.includes('scripts/conversion-census.js'));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
