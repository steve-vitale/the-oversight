#!/usr/bin/env node
// census-endgame-r335-epilogue.js — Q6/Q7 census (lane B r335).
// Q6: SAY lines after the "You won" Oversight coda per transcript,
// classified. Q7: verbatim-shared vs seed-specific lines in the
// table section (from first ◈ ABILITY / SYSTEM SIT line to coda end).
// Read-only over evidence transcripts; prints JSON + summary.
const fs = require('fs'), path = require('path');
const DIR = process.env.ANALYZEDIR || path.join(__dirname, '..', 'evidence', '2026-12-05', 'perseed-endgame-r335');
const files = fs.readdirSync(DIR).filter(f => /-transcript\.txt$/.test(f)).sort();
const CODA_END = /^The village will tell your story/;
const classify = (s) =>
  /body is stripped|You take .* from |Taken:|trauma\)|bloating remains/.test(s) ? 'corpse-loot' :
  /accept .* food|kcal on the road/.test(s) ? 'food-accept' :
  /Hunger|pack is full|STARVING/.test(s) ? 'hunger-pack' :
  /Recipe:/.test(s) ? 'recipe-learn' :
  /You hold /.test(s) ? 'keepsake-hold' : 'other';
const out = [];
const tableSections = {};
for (const f of files) {
  const lines = fs.readFileSync(path.join(DIR, f), 'utf8').split('\n');
  const wonIdx = lines.findIndex(l => l.startsWith('You won. Say it plainly'));
  const codaIdx = lines.findIndex((l, i) => i > wonIdx && CODA_END.test(l));
  const after = wonIdx >= 0 ? lines.slice((codaIdx >= 0 ? codaIdx : wonIdx) + 1).filter(l => l.trim()) : [];
  const kinds = {};
  for (const l of after) kinds[classify(l)] = (kinds[classify(l)] || 0) + 1;
  const tStart = lines.findIndex(l => /EVERYONE\. SIT\. WATCH|◈ ABILITY —/.test(l));
  tableSections[f] = (tStart >= 0 && codaIdx >= 0) ? lines.slice(tStart, codaIdx + 1) : [];
  out.push({ file: f, won: wonIdx >= 0, transcriptLines: lines.length,
    postCodaLines: after.length, kinds, after: after.slice(0, 20) });
}
// Q7: lines present verbatim in every table section vs total distinct
const secs = Object.values(tableSections).filter(s => s.length);
let shared = 0, distinct = 0;
if (secs.length > 1) {
  const sets = secs.map(s => new Set(s));
  const all = new Set([].concat(...secs));
  distinct = all.size;
  for (const l of all) if (sets.every(s => s.has(l))) shared++;
}
console.log(JSON.stringify({ seeds: out, tableConvergence: {
  sections: secs.length, sectionLengths: secs.map(s => s.length),
  distinctLines: distinct, sharedVerbatimAllSeeds: shared } }, null, 1));
