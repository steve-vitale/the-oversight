// Round 5: where the play loop's food goes, held ground on vs off, from two
// diag.js panels on the same seeds (the kcal ledger: every traced call's own
// change to the pantry P and the bearer's pack Q, net of traced calls inside).
// Usage: node food-sum.js on.json off.json
const [A, B] = process.argv.slice(2).map(f => require(require('path').resolve(f)));
const by = x => Object.fromEntries(x.runs.map(r => [r.seed, r]));
const RA = by(A), RB = by(B), seeds = A.seeds.filter(s => RB[s]);
const n = seeds.length;
const mean = (R, f) => seeds.reduce((t, s) => t + (f(R[s]) || 0), 0) / n;
const med = v => { v = [...v].sort((x, y) => x - y); return v.length ? v[v.length >> 1] : 0; };
const fmt = x => (Math.abs(x) >= 100 ? Math.round(x) : +x.toFixed(2));
const row = (label, f) => { const a = mean(RA, f), b = mean(RB, f); console.log(`${label.padEnd(46)} ${String(fmt(a)).padStart(10)} ${String(fmt(b)).padStart(10)} ${String(fmt(a - b)).padStart(10)}`); };
const e = r => r.extra || {};
const sumKeys = (r, re) => Object.entries(e(r)).filter(([k]) => re.test(k)).reduce((t, [, v]) => t + v, 0);

console.log(`${n} seeds, ${A.days} days, policy ${A.policies}`);
console.log(`${'per run (mean)'.padEnd(46)} ${'on'.padStart(10)} ${'off'.padStart(10)} ${'on-off'.padStart(10)}`);
console.log('-- how runs end');
const ends = R => { const c = {}; for (const s of seeds) { const x = R[s].endReason; c[x] = (c[x] || 0) + 1; } return JSON.stringify(c); };
console.log('end reasons on', ends(RA), ' off', ends(RB));
const why = R => { const c = {}; for (const s of seeds) for (const k of Object.keys(e(R[s]))) if (/^dEnd_/.test(k)) c[k.slice(5)] = (c[k.slice(5)] || 0) + 1; return JSON.stringify(c); };
console.log('runEnd why on', why(RA), ' off', why(RB));
let onOnly = 0, offOnly = 0, both = 0;
for (const s of seeds) { const x = RA[s].endReason === 'village-lost', y = RB[s].endReason === 'village-lost'; if (x && y) both++; else if (x) onOnly++; else if (y) offOnly++; }
console.log(`village lost: both ${both}, on only ${onOnly}, off only ${offOnly}`);
row('days', r => r.days);
row('nights counted (endDay)', r => e(r).dPantryDays);
console.log('-- the pantry');
row('pantry at end (0 when the village is lost)', r => e(r).pantryKcalEnd);
console.log(`${'  median at end'.padEnd(46)} ${String(med(seeds.map(s => e(RA[s]).pantryKcalEnd || 0))).padStart(10)} ${String(med(seeds.map(s => e(RB[s]).pantryKcalEnd || 0))).padStart(10)}`);
row('pantry, mean over nights', r => (e(r).dPantrySum || 0) / Math.max(1, e(r).dPantryDays || 0));
for (const d of [15, 30, 45]) {
  const both = seeds.filter(s => e(RA[s])['dPantryD' + d] != null && e(RB[s])['dPantryD' + d] != null);
  const a = both.reduce((t, s) => t + e(RA[s])['dPantryD' + d], 0) / Math.max(1, both.length), b = both.reduce((t, s) => t + e(RB[s])['dPantryD' + d], 0) / Math.max(1, both.length);
  console.log(`${('  on day ' + d + ' (both alive, ' + both.length + ' seeds)').padEnd(46)} ${String(Math.round(a)).padStart(10)} ${String(Math.round(b)).padStart(10)} ${String(Math.round(a - b)).padStart(10)}`);
}
console.log('-- the village (per night)');
row('residents', r => (e(r).dResidentDays || 0) / Math.max(1, e(r).dPantryDays || 0));
row('resident-days', r => e(r).dResidentDays);
row('villager health (mean)', r => (e(r).dVillHealthSum || 0) / Math.max(1, e(r).dResidentDays || 0));
row('villager trust (mean)', r => (e(r).dVillTrustSum || 0) / Math.max(1, e(r).dResidentDays || 0));
row('production per resident-day', r => (e(r).dProdSum || 0) / Math.max(1, e(r).dProdCalls || 0));
row('production, run total', r => e(r).dProdSum);
console.log('-- the ledger, kcal per run (P = pantry, Q = bearer pack)');
const groups = [
  ['P in: villagers\' surplus (villagerMealDay)', /^dFPin_.*villagerMealDay>stockSurplus$/],
  ['P in: villagers\' work, other', /^dFPin_.*(villageLives|task_|membershipDaily|stageBeatsTick)/],
  ['P in: the bearer\'s pack put away', /^dFPin_.*(counterDo|putAway)/],
  ['P in: time passing (advancePart)', /^dFPin_.*advancePart/],
  ['P in: everything else', null],
  ['P out: villagers\' meals', /^dFPout_draw@endDay>(villageEats|villageMeal|villageFeedTick)/],
  ['P out: spoiled', /^dFPout_.*sweepSpoiled/],
  ['P out: draws at the top (harness, policy)', /^dFPout_draw@(top|pol_|do_)/],
  ['P out: raids and theft', /^dFPout_.*(raid|theft)/i],
  ['P out: everything else', null],
];
const used = new Set();
for (const [label, re] of groups) {
  if (!re) continue;
  for (const s of seeds) for (const r of [RA[s], RB[s]]) for (const k of Object.keys(e(r))) if (re.test(k)) used.add(k);
}
for (const [label, re] of groups) {
  if (re) row(label, r => sumKeys(r, re));
  else { const dir = /in:/.test(label) ? /^dFPin_/ : /^dFPout_/; row(label, r => Object.entries(e(r)).filter(([k]) => dir.test(k) && !used.has(k)).reduce((t, [, v]) => t + v, 0)); }
}
row('P net of top-level frames', r => e(r).dFPtop);
row('Q in: forage/hunt/field (bearer)', r => sumKeys(r, /^dFQin_(do_|fieldDo|areaDo|placeSkillDo|landmarkAct|journey|gardenDo)/));
row('Q in: held takes and creeps', r => sumKeys(r, /^dFQin_heldAct/));
row('Q out: eaten (policy eat)', r => sumKeys(r, /^dFQout_.*eat$/));
row('Q out: spoiled', r => sumKeys(r, /^dFQout_.*sweepSpoiled/));
row('Q out: lost in fights/flights', r => sumKeys(r, /^dFQout_(startCombat|tbEnd|standoff|pol_fight)/));
console.log('-- the bearer');
row('nights out', r => e(r).dNightsOut);
row('journeys', r => e(r).plJourneys);
for (const k of ['forage', 'hunt', 'explore', 'visit', 'tend']) row('  kind ' + k, r => e(r)['plKind_' + k]);
row('monsters met', r => e(r).plMonsterMet);
row('  on held ground / wild', r => e(r).dMeetHeld);
row('  wild', r => e(r).dMeetWild);
row('caught leaving', r => e(r).plCaught);
row('fights with a holder', r => e(r).dFightHeld);
row('fights with a wanderer', r => e(r).dFightWild);
row('  wanderer fights lost or fled', r => (e(r).dFightWild_fled || 0) + (e(r).dFightWild_lost || 0) + (e(r).dFightWild_dead || 0));
row('held plans passed', r => e(r).plHeldPlansPassed);
row('held takes (kcal)', r => e(r).plHeldTakeKcal);
row('rest days hurt', r => e(r).plRestHurt);
row('villagers meeting a wanderer', r => e(r).dVillMeetWild);
row('villagers meeting a holder', r => e(r).dVillMeetHeld);
row('roster at end', r => e(r).roster);
console.log('-- time: game nights per bot day, and the press each night fell in');
row('game nights per bot day', r => (e(r).dPantryDays || 0) / Math.max(1, r.days || 0));
row('watched stops (journey refused, in its sight)', r => e(r).plInt_watched);
row('  got away (cover / lie low / back off)', r => e(r).plGetAway);
row('  still stuck after the moves', r => e(r).plWatchedStuck);
row('harness waits mid-journey', r => e(r).dWaitMidJourney);
row('harness waits on held ground', r => e(r).dWaitOnHeld);
row('holder fights started outside a press', r => e(r).dFightHeldVia_other);
{
  const keys = new Set();
  for (const s of seeds) for (const r of [RA[s], RB[s]]) for (const k of Object.keys(e(r))) if (/^dNightIn_/.test(k)) keys.add(k);
  const top = [...keys].map(k => [k, mean(RA, r => e(r)[k]), mean(RB, r => e(r)[k])]).sort((a, b) => Math.abs(b[1] - b[2]) - Math.abs(a[1] - a[2])).slice(0, 10);
  for (const [k, a, b] of top) console.log(`${('  night in ' + k.slice(9)).slice(0, 46).padEnd(46)} ${String(fmt(a)).padStart(10)} ${String(fmt(b)).padStart(10)} ${String(fmt(a - b)).padStart(10)}`);
}
console.log('-- pantry at equal game days (seeds alive in both arms that day)');
for (let d = 10; d <= 85; d += 5) {
  const both = seeds.filter(s => e(RA[s])['dPantryG' + d] != null && e(RB[s])['dPantryG' + d] != null);
  if (both.length < 8) continue;
  const a = both.reduce((t, s) => t + e(RA[s])['dPantryG' + d], 0) / both.length, b = both.reduce((t, s) => t + e(RB[s])['dPantryG' + d], 0) / both.length;
  console.log(`${('  game day ' + d + ' (' + both.length + ' seeds)').padEnd(46)} ${String(Math.round(a)).padStart(10)} ${String(Math.round(b)).padStart(10)} ${String(Math.round(a - b)).padStart(10)}`);
}
