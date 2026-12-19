#!/usr/bin/env node
// Journey landing r375 — Q6-roster analyzer (binding bars, prereg
// evidence/2026-12-18/journey-landing-r375-prereg.md):
//  (a) unexplained roster departures = 0: every initial-roster id
//      absent from the final roster has a logged removeVillager call.
//  (b) silent departures = 0: every non-death removal (how not in
//      killed/ambushed) has a narration departure line naming the
//      departed (first name, word boundary) on the removal day, or a
//      naming line spoken during the removal call itself.
// Usage: node scripts/analyze-landing-r375-roster.js <corpusDIR>
'use strict';
const fs = require('fs');
const path = require('path');

const DEATH_HOWS = new Set(['killed', 'ambushed']);

function firstName(name) {
  return String(name || '').trim().split(/\s+/)[0] || '';
}
function namesLine(line, name) {
  const fn = firstName(name);
  if (!fn) return false;
  const esc = fn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp('\\b' + esc + '\\b').test(String(line || ''));
}

function analyzeCensus(census) {
  const ra = census.rosterAccounting || null;
  if (!ra) return { seed: census.seed, missing: true, unexplained: [], silent: [], removals: [], arrivals: [] };
  const initial = ra.initialRoster || [];
  const final = ra.finalRoster || [];
  const removals = ra.removalLog || [];
  const depLines = ra.departureLines || [];
  const finalIds = new Set(final.map(x => x.id));
  const initialIds = new Set(initial.map(x => x.id));
  const removedIds = new Set(removals.map(r => r.vid));
  const unexplained = initial.filter(x => !finalIds.has(x.id) && !removedIds.has(x.id));
  const arrivals = final.filter(x => !initialIds.has(x.id));
  const silent = [];
  for (const r of removals) {
    if (DEATH_HOWS.has(r.how)) continue;
    const voicedDuring = (r.linesDuring || []).some(l => namesLine(l, r.name));
    const voicedDay = depLines.some(d => d.day === r.day && namesLine(d.line, r.name));
    if (!voicedDuring && !voicedDay) silent.push(r);
  }
  return { seed: census.seed, missing: false, unexplained, silent, removals, arrivals,
    initialPop: initial.length, finalPop: final.length, departureLines: depLines };
}

function main() {
  const dir = process.argv[2];
  if (!dir) { console.error('usage: analyze-landing-r375-roster.js <corpusDIR>'); process.exit(2); }
  const files = fs.readdirSync(dir).filter(f => /census-\d+\.json$/.test(f)).sort();
  let totUnexplained = 0, totSilent = 0, totRemovals = 0;
  const byHow = {};
  for (const f of files) {
    const census = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    const a = analyzeCensus(census);
    if (a.missing) { console.log(`seed ${a.seed}: NO rosterAccounting (instrument missing)`); continue; }
    totUnexplained += a.unexplained.length;
    totSilent += a.silent.length;
    totRemovals += a.removals.length;
    for (const r of a.removals) byHow[r.how] = (byHow[r.how] || 0) + 1;
    console.log(`seed ${a.seed}: pop ${a.initialPop}->${a.finalPop} removals=${a.removals.length} ` +
      `arrivals=${a.arrivals.length} unexplained=${a.unexplained.length} silent=${a.silent.length}`);
    for (const r of a.removals) {
      if (!DEATH_HOWS.has(r.how)) {
        const s = a.silent.includes(r);
        console.log(`  departure d${r.day} ${r.name} how=${r.how} ${s ? 'SILENT' : 'voiced'}`);
      }
    }
    for (const u of a.unexplained) console.log(`  UNEXPLAINED ${u.name} (${u.id}) left with no removal log entry`);
  }
  console.log(`ROSTER TOTAL: seeds=${files.length} removals=${totRemovals} byHow=${JSON.stringify(byHow)} ` +
    `unexplained=${totUnexplained} silent=${totSilent}`);
  console.log(`Q6-roster (a) unexplained=0: ${totUnexplained === 0 ? 'PASS' : 'FAIL'}; ` +
    `(b) silent=0: ${totSilent === 0 ? 'PASS' : 'FAIL'}`);
}

if (require.main === module) main();
module.exports = { analyzeCensus, namesLine };
