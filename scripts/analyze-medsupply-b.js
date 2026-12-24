// analyze-medsupply-b.js — arm sim-medsupply-b analyzer
// (prereg evidence/2026-12-19/sim-medsupply-b-prereg.md).
// Paired shaped fragile 8: control MEDSUPPLY absent vs
// treatment MEDSUPPLY=1 (FRAGILEFLOOR=3 + HEALHANDS=1 both).
// Frozen bars: searches >=3 pooled on >=2 seeds; doses
// deposited >=3; conditional administration; honesty audit;
// guardrails. No-cabinet classification frozen in prereg.
// Usage: node scripts/analyze-medsupply-b.js --before <dir>
//   --after <dir> --seeds <csv> [--out <json>] | --selftest
'use strict';
const fs = require('fs');
const MG = require('./lib/maybe-gz'); // per-seed evidence may be gzipped in place
const path = require('path');
const REPO = path.join(__dirname, '..');
const LOST = ['village-lost', 'lost', 'over-lost'];
const SUBSISTENCE = ['starvation', 'thirst', 'dehydration'];
const SICKNESS = ['sickness', 'bad belly'];
function median(xs) {
  const a = xs.filter(x => typeof x === 'number' && isFinite(x)).sort((x, y) => x - y);
  if (!a.length) return null;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}
function loadLeg(dir, seeds) {
  return seeds.map(seed => {
    const fp = path.join(REPO, dir, 'medsupply-b-s' + seed + '-field.json');
    if (!MG.exists(fp)) throw new Error('missing ' + fp);
    return JSON.parse(MG.readText(fp));
  });
}
function people(r) {
  return (r.deaths || []).filter(d => d && (d.kind === 'villager' || d.kind === 'person'));
}
function wall(rows) {
  const faced = r => (r.allFights || []).some(f => (f.wave || 0) >= 5);
  const sum = f => rows.reduce((a, r) => a + f(r), 0);
  return {
    seeds: rows.length,
    national: rows.filter(r => r.scaleRank === 'national' || r.scaleRank === 'global').length,
    tableSat: sum(r => ((r.sitSummary || {}).sitverbSat || 0) > 0 ? 1 : 0),
    tableFull: rows.filter(r => (r.sitSummary || {}).sitverbSeatKind === 'full').length,
    tableLesser: rows.filter(r => (r.sitSummary || {}).sitverbSeatKind === 'lesser').length,
    wins: rows.filter(r => r.won).length,
    wave4Unlock: rows.filter(r => (r.maxWave || 1) >= 4).length,
    wave5Unlock: rows.filter(r => (r.maxWave || 1) >= 5).length,
    wave5Faced: rows.filter(faced).length,
    wave5FacedOrWonEarly: rows.filter(r => faced(r) || r.won).length,
    medianSurvival: median(rows.map(r => r.days || 0)),
    lost: rows.filter(r => r.villageLost || LOST.includes(r.endReason)).length,
    peopleDeaths: sum(r => people(r).length),
    sicknessDeaths: sum(r => people(r).filter(d => SICKNESS.includes(d.cause)).length),
    subsistenceDeaths: sum(r => people(r).filter(d => SUBSISTENCE.includes(d.cause)).length),
  };
}
function supplySeed(r) {
  const st = r.medSupplyStats || null;
  const md = r.medDaily || [];
  const sickNames = {};
  let sickPD = 0;
  for (const x of md) for (const s of x.sick || []) {
    sickPD++; sickNames[s.name || '(null)'] = (sickNames[s.name || '(null)'] || 0) + 1;
  }
  const ev = st ? (st.events || []) : [];
  // searcher death on trip: people death whose who matches a
  // depart vid/name within depart..depart+3 with no return event
  let searcherDeaths = 0;
  for (const d of ev.filter(e => e.ev === 'depart')) {
    const returned = ev.some(e => (e.ev === 'deposit' || e.ev === 'return-empty') &&
      e.vid === d.vid && e.day >= d.day && e.day <= d.day + 4);
    if (returned) continue;
    const searchEv = ev.find(e => e.ev === 'search' && e.vid === d.vid && e.day >= d.day);
    const nm = searchEv && searchEv.name;
    if (people(r).some(x => (x.who === d.vid || (nm && x.who === nm)) &&
      x.day >= d.day && x.day <= d.day + 3)) searcherDeaths++;
  }
  // eligible administration window after first deposit: a day
  // >= deposit day with duty present and a sick patient whose
  // stashMatch includes a cure kind (medDaily, both legs shape)
  const dep = ev.find(e => e.ev === 'deposit');
  let eligibleWindow = false;
  if (dep) {
    eligibleWindow = md.some(x => x.day >= dep.day && x.duty &&
      (x.sick || []).some(s => (s.stashMatch || []).some(m => m.endsWith(':cure'))));
  }
  return {
    seed: r.seed, sickPersonDays: sickPD, sickNames,
    stats: st ? { notices: st.notices, picks: st.picks, departs: st.departs,
      searches: st.searches, emptySearches: st.emptySearches,
      bottlesFound: st.bottlesFound, dosesFound: st.dosesFound,
      deposits: st.deposits, dosesDeposited: st.dosesDeposited, byKind: st.byKind } : null,
    events: ev,
    medicDutyCuresEnd: r.medicDutyCuresEnd || null,
    searcherDeaths, eligibleWindow,
    depositDay: dep ? dep.day : null,
    supplyLines: (r.medLines || []).filter(l =>
      /back from the ruin|heads for the old ruin|pharmacy stores/i.test(l.line)),
  };
}
function honesty(rows) {
  const bad = [];
  for (const r of rows) {
    const st = r.medSupplyStats;
    if (!st) continue;
    const ev = st.events || [];
    const searchedSites = {};
    for (const e of ev) {
      if (e.ev === 'depart' && !(e.knownDay != null && e.knownDay <= e.day))
        bad.push(r.seed + ' depart without prior knownDay');
      if (e.ev === 'search') {
        const k = e.x + ',' + e.y;
        if (searchedSites[k]) bad.push(r.seed + ' site searched twice ' + k);
        searchedSites[k] = 1;
        const takenDoses = (e.taken || []).reduce((a, x) => a + x.doses, 0);
        if (takenDoses !== (e.lootMedDoses || 0))
          bad.push(r.seed + ' search took ' + takenDoses + ' of lootMedDoses ' + e.lootMedDoses);
        if (!(e.knownDay != null && e.knownDay <= e.day))
          bad.push(r.seed + ' search without prior knownDay');
      }
    }
    if ((st.dosesDeposited || 0) > (st.dosesFound || 0))
      bad.push(r.seed + ' deposited more than found');
    const depDoses = ev.filter(e => e.ev === 'deposit').reduce((a, e) => a + (e.doses || 0), 0);
    if (depDoses !== (st.dosesDeposited || 0))
      bad.push(r.seed + ' deposit events ' + depDoses + ' != dosesDeposited ' + st.dosesDeposited);
  }
  return bad;
}
function validity(rows, leg, seeds) {
  const bad = [];
  rows.forEach((r, i) => {
    const chk = (c, w) => { if (!c) bad.push(leg + ' seed ' + seeds[i] + ' ' + w); };
    chk(r.arm === 'medsupply-b', 'arm');
    chk(r.policy === 'competent', 'policy');
    chk((r.instrumentErrors || []).length === 0, 'instrumentErrors');
    chk(r.censusEnv === '1', 'censusEnv');
    chk(r.fragilefloorEnv === '3', 'fragilefloorEnv=3');
    chk(r.healhandsEnv === '1', 'healhandsEnv=1 both legs');
    if (leg === 'before') {
      chk(r.medsupplyEnv == null, 'medsupplyEnv absent control');
      chk(!r.medSupplyStats, 'control has no medSupplyStats (identity)');
    }
    if (leg === 'after') chk(r.medsupplyEnv === '1', 'medsupplyEnv=1 treatment');
    const sub = r.substrateEnv || {};
    for (const k of Object.keys(sub)) chk(sub[k] == null, 'substrate ' + k);
  });
  return bad;
}
function analyze(before, after, seeds) {
  const supC = before.map(supplySeed), supT = after.map(supplySeed);
  const sum = (rows, f) => rows.reduce((a, r) => a + f(r), 0);
  const pooled = {
    searches: sum(supT, r => (r.stats || {}).searches || 0),
    searchSeeds: supT.filter(r => ((r.stats || {}).searches || 0) > 0).length,
    notices: sum(supT, r => (r.stats || {}).notices || 0),
    picks: sum(supT, r => (r.stats || {}).picks || 0),
    departs: sum(supT, r => (r.stats || {}).departs || 0),
    emptySearches: sum(supT, r => (r.stats || {}).emptySearches || 0),
    bottlesFound: sum(supT, r => (r.stats || {}).bottlesFound || 0),
    dosesFound: sum(supT, r => (r.stats || {}).dosesFound || 0),
    dosesDeposited: sum(supT, r => (r.stats || {}).dosesDeposited || 0),
    medicineCuresT: sum(supT, r => (r.medicDutyCuresEnd || {}).medicine || 0),
    medicineCuresC: sum(supC, r => (r.medicDutyCuresEnd || {}).medicine || 0),
    abilityCuresT: sum(supT, r => (r.medicDutyCuresEnd || {}).ability || 0),
    abilityCuresC: sum(supC, r => (r.medicDutyCuresEnd || {}).ability || 0),
    searcherDeaths: sum(supT, r => r.searcherDeaths || 0),
    eligibleWindowSeeds: supT.filter(r => r.eligibleWindow).length,
    lootMedDosesSearched: sum(supT, r => r.events.filter(e => e.ev === 'search')
      .reduce((a, e) => a + (e.lootMedDoses || 0), 0)),
    sickPersonDaysT: sum(supT, r => r.sickPersonDays),
    sickPersonDaysC: sum(supC, r => r.sickPersonDays),
  };
  const wc = wall(before), wt = wall(after);
  const bad = validity(before, 'before', seeds).concat(validity(after, 'after', seeds));
  const hon = honesty(after);
  const bars = {
    trips: pooled.searches >= 3 && pooled.searchSeeds >= 2,
    doses: pooled.dosesDeposited >= 3,
    administration: pooled.medicineCuresT >= 1 || pooled.eligibleWindowSeeds === 0,
    honesty: hon.length === 0,
    guardrails: wt.national >= wc.national - 1 && wt.tableSat >= wc.tableSat - 1 &&
      wt.wins >= wc.wins - 1 && wt.lost <= wc.lost + 1 &&
      wt.medianSurvival >= wc.medianSurvival - 7 &&
      wt.peopleDeaths <= Math.max(wc.peopleDeaths * 1.10, wc.peopleDeaths + 6) &&
      wt.sicknessDeaths <= wc.sicknessDeaths + 2 &&
      wt.subsistenceDeaths <= wc.subsistenceDeaths + 3 &&
      pooled.searcherDeaths <= 1,
    validity: bad.length === 0,
  };
  bars.primary = bars.trips && bars.doses && bars.administration;
  let verdict;
  if (bars.primary && bars.honesty && bars.guardrails && bars.validity) verdict = 'GO';
  else if (!bars.validity || !bars.honesty) verdict = 'NO-GO VALIDITY/HONESTY';
  else if (!bars.guardrails) verdict = 'NO-GO GUARDRAIL';
  else if (bars.trips && pooled.dosesDeposited === 0 && pooled.lootMedDosesSearched === 0)
    verdict = 'NO-GO SUBSTRATE-MISSING (cabinet pool)';
  else verdict = 'NO-GO PRIMARY';
  return { seeds, pooled, bars, verdict, wall: { control: wc, treatment: wt },
    validityBad: bad, honestyBad: hon,
    perSeed: { control: supC, treatment: supT } };
}
function selftest() {
  let n = 0, fail = 0;
  const t = (name, cond) => { n++; if (!cond) { fail++; console.log('FAIL ' + name); } };
  const mk = (seed, leg, withCabinet) => ({
    seed, arm: 'medsupply-b', policy: 'competent', censusEnv: '1',
    fragilefloorEnv: '3', healhandsEnv: '1',
    medsupplyEnv: leg === 'after' ? '1' : null,
    substrateEnv: {}, instrumentErrors: [], days: 90, won: true,
    villageLost: false, endReason: 'over-other', scaleRank: 'national',
    maxWave: 4, deaths: [], allFights: [],
    sitSummary: { sitverbSat: 1, sitverbSeatKind: 'lesser' },
    medDaily: [{ day: 12, sick: [{ id: 'x', name: 'wound fever', did: 'wound_fever',
      severity: 1, daysLeft: 3, stashMatch: withCabinet ? ['antibiotics:cure'] : [],
      packMatch: [], pantryMatch: [] }],
      stash: withCabinet ? { antibiotics: 3 } : {}, pack: {}, pantry: {},
      duty: 'y', eligHaven: 1, abilityHaven: 1, occHaven: 0 }],
    medicDutyCuresEnd: { ability: 1, medicine: leg === 'after' && withCabinet ? 1 : 0 },
    medLines: [],
    medSupplyStats: leg === 'after' ? {
      notices: 2, picks: 1, departs: 1, searches: 1,
      emptySearches: withCabinet ? 0 : 1,
      bottlesFound: withCabinet ? 1 : 0, dosesFound: withCabinet ? 3 : 0,
      deposits: withCabinet ? 1 : 0, dosesDeposited: withCabinet ? 3 : 0,
      byKind: withCabinet ? { antibiotics: 3 } : {},
      events: [
        { ev: 'depart', day: 10, vid: 's1', x: 3, y: 3, knownDay: 5 },
        { ev: 'search', day: 10, vid: 's1', name: 'Sue', x: 3, y: 3, knownDay: 5,
          lootMedDoses: withCabinet ? 3 : 0,
          taken: withCabinet ? [{ itemId: 'med_antibiotics', medType: 'antibiotics', doses: 3 }] : [] },
        withCabinet ? { ev: 'deposit', day: 11, vid: 's1', name: 'Sue', doses: 3, kinds: ['antibiotics'] }
          : { ev: 'return-empty', day: 11, vid: 's1', name: 'Sue', x: 3, y: 3 },
      ],
    } : null,
  });
  const seeds = [1, 2, 3, 4, 5, 6, 7, 8];
  const go = analyze(seeds.map(s => mk(s, 'before', false)),
    seeds.map(s => mk(s, 'after', true)), seeds);
  t('cabinet every seed -> GO', go.verdict === 'GO' && go.pooled.dosesDeposited === 24);
  const dry = analyze(seeds.map(s => mk(s, 'before', false)),
    seeds.map(s => mk(s, 'after', false)), seeds);
  t('trips fire, no cabinet -> SUBSTRATE-MISSING',
    dry.verdict === 'NO-GO SUBSTRATE-MISSING (cabinet pool)' && dry.bars.trips);
  const badLabel = seeds.map(s => mk(s, 'before', false));
  badLabel[0].medsupplyEnv = '1';
  t('validity label fail',
    analyze(badLabel, seeds.map(s => mk(s, 'after', true)), seeds).validityBad.length > 0);
  const dishonest = seeds.map(s => mk(s, 'after', true));
  dishonest[0].medSupplyStats.events[0].knownDay = 99;
  t('honesty: depart before knownDay flagged',
    analyze(seeds.map(s => mk(s, 'before', false)), dishonest, seeds).honestyBad.length > 0);
  t('wall counts', go.wall.control.wins === 8 && go.wall.treatment.national === 8);
  console.log('selftest ' + (n - fail) + '/' + n);
  return fail === 0;
}
if (require.main === module) {
  const argv = process.argv.slice(2);
  const val = (k, dflt) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : dflt; };
  if (argv.includes('--selftest')) process.exit(selftest() ? 0 : 1);
  const seeds = val('--seeds', '').split(',').map(x => parseInt(x, 10)).filter(Number.isFinite);
  if (!seeds.length) { console.error('STOP: --seeds required'); process.exit(2); }
  const before = loadLeg(val('--before', 'evidence/2026-12-19/perseed-medsupply-b-before'), seeds);
  const after = loadLeg(val('--after', 'evidence/2026-12-19/perseed-medsupply-b-after'), seeds);
  const res = analyze(before, after, seeds);
  const out = val('--out', null);
  if (out) fs.writeFileSync(path.join(REPO, out), JSON.stringify(res, null, 2) + '\n');
  console.log(JSON.stringify({ verdict: res.verdict, pooled: res.pooled, bars: res.bars,
    wall: res.wall, validityBad: res.validityBad, honestyBad: res.honestyBad }, null, 2));
}
module.exports = { analyze, wall, selftest };
