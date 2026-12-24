// analyze-meddedup-b.js — arm sim-meddedup-b analyzer
// (prereg evidence/2026-12-19/sim-meddedup-b-prereg.md).
// Paired shaped deposit-rich band (reused medadminconfirm
// 16, sanctioned): MEDSUPPLY+MEDDEPART+CABINETPOOL both
// legs post-dedup-fix, control MEDADMIN absent vs
// treatment =1. Declared changes vs analyze-medadmin-
// confirm-b.js: labels; honesty checked on BOTH legs;
// dedup bar (zero double-site searches either leg, and
// pooled: exactly 1 search/leg on 288231/288239/288344);
// wave5-faced guardrail clause; selftest extended.
// Usage: node scripts/analyze-meddedup-b.js --before <dir>
//   --after <dir> --seeds <csv> [--out <json>] | --selftest
'use strict';
const fs = require('fs');
const MG = require('./lib/maybe-gz'); // per-seed evidence may be gzipped in place
const path = require('path');
const REPO = path.join(__dirname, '..');
const LOST = ['village-lost', 'lost', 'over-lost'];
const SUBSISTENCE = ['starvation', 'thirst', 'dehydration'];
const SICKNESS_OLD = ['sickness', 'bad belly'];
const SICKNESS = ['sickness', 'bad belly', 'wound_fever', 'gutrot', 'disease',
  'radiation_sickness', 'lockjaw', 'trembles', 'trichinosis'];
const isSicknessCause = c => SICKNESS.includes(c) ||
  /food poisoning|bad belly|spoiled gut|poisoned/i.test(String(c || ''));
function median(xs) {
  const a = xs.filter(x => typeof x === 'number' && isFinite(x)).sort((x, y) => x - y);
  if (!a.length) return null;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}
function loadLeg(dir, seeds) {
  return seeds.map(seed => {
    const fp = path.join(REPO, dir, 'meddedup-b-s' + seed + '-field.json');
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
    sicknessDeaths: sum(r => people(r).filter(d => isSicknessCause(d.cause)).length),
    sicknessDeathsOldTaxonomy: sum(r => people(r).filter(d => SICKNESS_OLD.includes(d.cause)).length),
    subsistenceDeaths: sum(r => people(r).filter(d => SUBSISTENCE.includes(d.cause)).length),
  };
}
function supplySeed(r) {
  const st = r.medSupplyStats || null;
  const dt = r.medDepartStats || null;
  const md = r.medDaily || [];
  const sickNames = {};
  let sickPD = 0;
  for (const x of md) for (const s of x.sick || []) {
    sickPD++; sickNames[s.name || '(null)'] = (sickNames[s.name || '(null)'] || 0) + 1;
  }
  const ev = st ? (st.events || []) : [];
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
  return {
    seed: r.seed, sickPersonDays: sickPD, sickNames,
    stats: st ? { notices: st.notices, picks: st.picks, departs: st.departs,
      searches: st.searches, emptySearches: st.emptySearches,
      bottlesFound: st.bottlesFound, dosesFound: st.dosesFound,
      deposits: st.deposits, dosesDeposited: st.dosesDeposited, byKind: st.byKind } : null,
    depart: dt ? { picks: dt.picks, fates: dt.fates, byGate: dt.byGate,
      alignProtected: dt.alignProtected, retries: dt.retries,
      deferVoices: dt.deferVoices } : null,
    unresolved: r.medUnresolvedPicks || [],
    census: r.cabinetCensus || null,
    events: ev,
    medicDutyCuresEnd: r.medicDutyCuresEnd || null,
    medAdminStats: r.medAdminStats || null,
    stashMatchPD: md.reduce((a, x) => a + (x.sick || []).filter(y => (y.stashMatch || []).length).length, 0),
    stashMatchCurePD: md.reduce((a, x) => a + (x.sick || []).filter(y => (y.stashMatch || []).some(m => /:cure$/.test(m))).length, 0),
    endStashDoses: (() => { const last = md[md.length - 1]; if (!last) return 0;
      return Object.values(last.stash || {}).reduce((a, x) => a + x, 0); })(),
    dutyDays: md.filter(x => x.duty).length,
    searcherDeaths,
    supplyLines: (r.medLines || []).filter(l =>
      /back from the ruin|heads for the old ruin|pharmacy stores|reads the label|rests easier|stays from the medicine errand/i.test(l.line)),
  };
}
function honesty(rows) {
  const bad = [];
  for (const r of rows) {
    const st = r.medSupplyStats;
    if (st) {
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
      if (r.cabinetCensus && (st.dosesFound || 0) > (r.cabinetCensus.doses || 0))
        bad.push(r.seed + ' doses found ' + st.dosesFound + ' > census doses ' + r.cabinetCensus.doses);
      const depDoses = ev.filter(e => e.ev === 'deposit').reduce((a, e) => a + (e.doses || 0), 0);
      if (depDoses !== (st.dosesDeposited || 0))
        bad.push(r.seed + ' deposit events ' + depDoses + ' != dosesDeposited ' + st.dosesDeposited);
    }
    const ma = r.medAdminStats;
    if (ma) {
      const evs = ma.events || [];
      if (evs.length !== (ma.administrations || 0))
        bad.push(r.seed + ' medadmin events ' + evs.length + ' != administrations ' + ma.administrations);
      if ((ma.cures || 0) + (ma.eases || 0) !== (ma.administrations || 0))
        bad.push(r.seed + ' medadmin cures+eases != administrations');
      for (const e of evs) {
        if (e.eff !== 'cure' && e.eff !== 'ease')
          bad.push(r.seed + ' medadmin event eff ' + e.eff);
        if (!e.kind || !e.did || !e.admin || !e.patient)
          bad.push(r.seed + ' medadmin event missing kind/did/admin/patient');
        if (e.admin === e.patient)
          bad.push(r.seed + ' medadmin self-administration');
      }
      const dep = (r.medSupplyStats || {}).dosesDeposited || 0;
      if ((ma.administrations || 0) > dep)
        bad.push(r.seed + ' administrations ' + ma.administrations + ' > doses deposited ' + dep);
    }
    const dt = r.medDepartStats;
    if (dt) {
      const ids = {};
      for (const f of dt.fates || []) {
        if (ids[f.pickId]) bad.push(r.seed + ' duplicate fate pickId ' + f.pickId);
        ids[f.pickId] = 1;
        if (f.gate !== 'departed' && f.gate !== 'expedition' && f.gate !== 'repick' &&
            f.gate !== 'dead' && !f.voice)
          bad.push(r.seed + ' deferral fate without voice pickId ' + f.pickId + ' gate ' + f.gate);
        if (f.voice && !/sick in the hall/.test(f.voice))
          bad.push(r.seed + ' deferral voice missing sick-hall truth pickId ' + f.pickId);
      }
    }
  }
  return bad;
}
function validity(rows, leg, seeds) {
  const bad = [];
  rows.forEach((r, i) => {
    const chk = (c, w) => { if (!c) bad.push(leg + ' seed ' + seeds[i] + ' ' + w); };
    chk(r.arm === 'meddedup-b', 'arm');
    chk(r.policy === 'competent', 'policy');
    chk((r.instrumentErrors || []).length === 0, 'instrumentErrors');
    chk(r.censusEnv === '1', 'censusEnv');
    chk(r.fragilefloorEnv === '3', 'fragilefloorEnv=3');
    chk(r.healhandsEnv === '1', 'healhandsEnv=1 both legs');
    chk(r.medsupplyEnv === '1', 'medsupplyEnv=1 both legs');
    chk(r.meddepartEnv === '1', 'meddepartEnv=1 both legs');
    chk(!!r.cabinetCensus, 'cabinetCensus present');
    chk(r.cabinetpoolEnv === '1', 'cabinetpoolEnv=1 both legs');
    if (leg === 'before') chk(r.medadminEnv == null, 'medadminEnv absent control');
    if (leg === 'after') chk(r.medadminEnv === '1', 'medadminEnv=1 treatment');
    const sub = r.substrateEnv || {};
    for (const k of Object.keys(sub)) chk(sub[k] == null, 'substrate ' + k);
  });
  return bad;
}
function analyze(before, after, seeds) {
  const supC = before.map(supplySeed), supT = after.map(supplySeed);
  const sum = (rows, f) => rows.reduce((a, r) => a + f(r), 0);
  const byGate = {};
  for (const r of supT) for (const k of Object.keys((r.depart || {}).byGate || {}))
    byGate[k] = (byGate[k] || 0) + r.depart.byGate[k];
  const pooled = {
    noticesT: sum(supT, r => (r.stats || {}).notices || 0),
    picksT: sum(supT, r => (r.stats || {}).picks || 0),
    departsT: sum(supT, r => (r.stats || {}).departs || 0),
    searchesT: sum(supT, r => (r.stats || {}).searches || 0),
    searchSeedsT: supT.filter(r => ((r.stats || {}).searches || 0) > 0).length,
    emptySearchesT: sum(supT, r => (r.stats || {}).emptySearches || 0),
    bottlesFoundT: sum(supT, r => (r.stats || {}).bottlesFound || 0),
    dosesFoundT: sum(supT, r => (r.stats || {}).dosesFound || 0),
    dosesDepositedT: sum(supT, r => (r.stats || {}).dosesDeposited || 0),
    noticesC: sum(supC, r => (r.stats || {}).notices || 0),
    picksC: sum(supC, r => (r.stats || {}).picks || 0),
    departsC: sum(supC, r => (r.stats || {}).departs || 0),
    searchesC: sum(supC, r => (r.stats || {}).searches || 0),
    dosesDepositedC: sum(supC, r => (r.stats || {}).dosesDeposited || 0),
    conversionT: null, conversionC: null,
    fatePicksT: sum(supT, r => (r.depart || {}).picks || 0),
    fatesT: sum(supT, r => ((r.depart || {}).fates || []).length),
    unresolvedT: sum(supT, r => (r.unresolved || []).length),
    byGate,
    alignProtectedT: sum(supT, r => (r.depart || {}).alignProtected || 0),
    retriesT: sum(supT, r => (r.depart || {}).retries || 0),
    deferVoicesT: sum(supT, r => (r.depart || {}).deferVoices || 0),
    medicineCuresT: sum(supT, r => (r.medicDutyCuresEnd || {}).medicine || 0),
    medicineCuresC: sum(supC, r => (r.medicDutyCuresEnd || {}).medicine || 0),
    abilityCuresT: sum(supT, r => (r.medicDutyCuresEnd || {}).ability || 0),
    abilityCuresC: sum(supC, r => (r.medicDutyCuresEnd || {}).ability || 0),
    searcherDeathsT: sum(supT, r => r.searcherDeaths || 0),
    searcherDeathsC: sum(supC, r => r.searcherDeaths || 0),
    lootMedDosesSearchedT: sum(supT, r => r.events.filter(e => e.ev === 'search')
      .reduce((a, e) => a + (e.lootMedDoses || 0), 0)),
    sickPersonDaysT: sum(supT, r => r.sickPersonDays),
    sickPersonDaysC: sum(supC, r => r.sickPersonDays),
    censusBottlesT: sum(supT, r => (r.census || {}).bottles || 0),
    censusBottlesC: sum(supC, r => (r.census || {}).bottles || 0),
    censusDosesT: sum(supT, r => (r.census || {}).doses || 0),
    censusDosesC: sum(supC, r => (r.census || {}).doses || 0),
    censusSeedsT: supT.filter(r => ((r.census || {}).bottles || 0) > 0).length,
    depositSeedsT: supT.filter(r => ((r.stats || {}).dosesDeposited || 0) > 0).length,
    administrationsT: sum(supT, r => (r.medAdminStats || {}).administrations || 0),
    administrationsC: sum(supC, r => (r.medAdminStats || {}).administrations || 0),
    adminCuresT: sum(supT, r => (r.medAdminStats || {}).cures || 0),
    adminEasesT: sum(supT, r => (r.medAdminStats || {}).eases || 0),
    adminSeedsT: supT.filter(r => ((r.medAdminStats || {}).administrations || 0) > 0).length,
    adminSeeds3T: supT.filter(r => ((r.medAdminStats || {}).administrations || 0) >= 3).length,
    stashMatchPDT: sum(supT, r => r.stashMatchPD || 0),
    stashMatchCurePDT: sum(supT, r => r.stashMatchCurePD || 0),
    stashMatchPDC: sum(supC, r => r.stashMatchPD || 0),
    dosesPerSearchT: null,
  };
  pooled.conversionT = pooled.picksT ? pooled.departsT / pooled.picksT : null;
  pooled.conversionC = pooled.picksC ? pooled.departsC / pooled.picksC : null;
  pooled.dosesPerSearchT = pooled.searchesT ? pooled.dosesFoundT / pooled.searchesT : null;
  const wc = wall(before), wt = wall(after);
  const bad = validity(before, 'before', seeds).concat(validity(after, 'after', seeds));
  const hon = honesty(before).map(x => 'control ' + x)
    .concat(honesty(after).map(x => 'treatment ' + x));
  const doubleSearches = hon.filter(x => /site searched twice/.test(x));
  const KNOWN_DOUBLE = [288231, 288239, 288344];
  const searchesOn = (rows, seed) => {
    const i = seeds.indexOf(seed);
    return i < 0 ? null : (((rows[i] || {}).medSupplyStats || {}).searches || 0);
  };
  const knownDoubleSearches = KNOWN_DOUBLE.map(seed => ({
    seed, control: searchesOn(before, seed), treatment: searchesOn(after, seed) }));
  const dedupKnownOk = seeds.length < 16 || knownDoubleSearches.every(x =>
    x.control === 1 && x.treatment === 1);
  const n = seeds.length;
  const D = pooled.adminSeedsT;
  pooled.divergentSeeds = D;
  const cap = n >= 16 ? 3 : 2;
  const guardClauses = {
    sickness: wt.sicknessDeaths <= wc.sicknessDeaths + 2,
    people: wt.peopleDeaths <= wc.peopleDeaths + 4 * D,
    searcher: pooled.searcherDeathsT === 0,
    wins: wt.wins >= wc.wins - Math.min(cap, D),
    national: wt.national >= wc.national - Math.min(cap, D),
    tableSat: wt.tableSat >= wc.tableSat - Math.min(cap, D),
    lost: wt.lost <= wc.lost + Math.min(cap, D),
    median: wt.medianSurvival >= wc.medianSurvival - 10,
    subsistence: wt.subsistenceDeaths <= wc.subsistenceDeaths + 2 * D,
    wave5Faced: wt.wave5Faced >= wc.wave5Faced - Math.min(cap, D),
  };
  const bars = {
    administrations: pooled.administrationsT >= n &&
      pooled.adminSeeds3T >= Math.ceil(n / 4) &&
      pooled.administrationsT > pooled.administrationsC,
    medicineCures: pooled.medicineCuresT >= Math.ceil(n / 4) &&
      pooled.medicineCuresT >= pooled.medicineCuresC,
    substrate: pooled.dosesDepositedT > 0 && pooled.stashMatchPDT > 0,
    instrumentation: pooled.fatePicksT === pooled.picksT &&
      pooled.fatesT === pooled.picksT && pooled.unresolvedT === 0,
    honesty: hon.length === 0,
    dedup: doubleSearches.length === 0 && dedupKnownOk,
    guardrails: Object.values(guardClauses).every(Boolean),
    guardClauses,
    guardBreachCount: Object.values(guardClauses).filter(x => !x).length,
    validity: bad.length === 0,
  };
  bars.primary = bars.administrations && bars.medicineCures;
  let verdict;
  if (bars.primary && bars.instrumentation && bars.honesty && bars.dedup && bars.guardrails && bars.validity) verdict = 'GO';
  else if (!bars.validity || !bars.honesty || !bars.instrumentation) verdict = 'NO-GO VALIDITY/HONESTY/INSTRUMENTATION';
  else if (!bars.guardrails) verdict = 'NO-GO GUARDRAIL';
  else if (!bars.substrate) verdict = 'NO-GO SUBSTRATE-MISSING (no deposited matched dose staged)';
  else verdict = 'NO-GO PRIMARY (administration)';
  pooled.doubleSearches = doubleSearches;
  pooled.knownDoubleSearches = knownDoubleSearches;
  pooled.emptySearchesC = sum(supC, r => (r.stats || {}).emptySearches || 0);
  return { seeds, pooled, bars, verdict, wall: { control: wc, treatment: wt },
    validityBad: bad, honestyBad: hon,
    perSeed: { control: supC, treatment: supT } };
}
function pantryCapMedian(r, lo, hi) {
  const sm = r.samples || {};
  const pantry = new Map(sm.pantry || []), pop = new Map(sm.pop || []);
  const vals = [];
  for (const [d, kcal] of pantry) {
    if (d < lo || d > hi) continue;
    vals.push(kcal / Math.max(pop.get(d) || 1, 1));
  }
  return vals.length ? Math.round(median(vals)) : null;
}
function screenRow(r) {
  const sup = supplySeed(r);
  const pc = pantryCapMedian(r, 20, 50);
  const tier = pc != null && pc < 1000 ? 'A' : (pc != null && pc < 2000 ? 'B' : 'C');
  const deposited = (sup.stats || {}).dosesDeposited || 0;
  const qualified = deposited >= 3 && sup.stashMatchPD >= 3 && sup.sickPersonDays >= 10;
  return { seed: r.seed, pc2050: pc, tier, dosesDeposited: deposited,
    stashMatchPD: sup.stashMatchPD, sickPersonDays: sup.sickPersonDays,
    qualified, days: r.days, won: !!r.won,
    lost: !!(r.villageLost || LOST.includes(r.endReason)),
    scaleRank: r.scaleRank || null,
    peopleDeaths: people(r).length,
    instrumentErrors: (r.instrumentErrors || []).length };
}
function selectScreen(rows) {
  const summary = rows.map(screenRow);
  const q = summary.filter(x => x.qualified);
  const selected = ['A', 'B', 'C'].flatMap(t => q.filter(x => x.tier === t));
  return { summary, qualified: q.length,
    qualifiedAB: q.filter(x => x.tier !== 'C').length,
    selected };
}
function selftest() {
  let n = 0, fail = 0;
  const t = (name, cond) => { n++; if (!cond) { fail++; console.log('FAIL ' + name); } };
  // withAdmin: treatment administers 1 cure/seed from deposited dose.
  const mk = (seed, leg, withAdmin) => ({
    seed, arm: 'meddedup-b', policy: 'competent', censusEnv: '1',
    fragilefloorEnv: '3', healhandsEnv: '1', medsupplyEnv: '1',
    meddepartEnv: '1', cabinetpoolEnv: '1',
    medadminEnv: leg === 'after' ? '1' : null,
    cabinetCensus: { x: 3, y: 3, bottles: 1, doses: 3, kinds: ['antibiotics'], loot: [] },
    substrateEnv: {}, instrumentErrors: [], days: 90, won: true,
    villageLost: false, endReason: 'over-other', scaleRank: 'national',
    maxWave: 4, deaths: [], allFights: [],
    sitSummary: { sitverbSat: 1, sitverbSeatKind: 'lesser' },
    medDaily: [{ day: 12, sick: [{ id: 'x', name: 'wound fever', did: 'wound_fever',
      severity: 2, daysLeft: 3, stashMatch: ['antibiotics:cure'], packMatch: [], pantryMatch: [] }],
      stash: { antibiotics: 3 }, pack: {}, pantry: {}, duty: null, eligHaven: 0, abilityHaven: 0, occHaven: 0 }],
    medicDutyCuresEnd: { ability: 0, medicine: leg === 'after' && withAdmin ? 3 : 0 },
    medAdminStats: leg === 'after' && withAdmin ? {
      administrations: 3, cures: 3, eases: 0, byKind: { antibiotics: 3 },
      byAdminTier: { folk: 3 },
      events: [12, 13, 14].map(day => ({ day, admin: 'a', tier: 'folk', patient: 'x', kind: 'antibiotics', eff: 'cure', did: 'wound_fever' })),
    } : null,
    medLines: [], medUnresolvedPicks: [],
    medSupplyStats: {
      notices: 2, picks: 2, departs: 1, searches: 1, emptySearches: 0,
      bottlesFound: 1, dosesFound: 3, deposits: 1, dosesDeposited: 3,
      byKind: { antibiotics: 3 },
      events: [
        { ev: 'pick', day: 9, vid: 's1', x: 3, y: 3, knownDay: 5, sickN: 1 },
        { ev: 'pick', day: 10, vid: 's2', x: 3, y: 3, knownDay: 5, sickN: 1 },
        { ev: 'depart', day: 10, vid: 's1', x: 3, y: 3, knownDay: 5 },
        { ev: 'search', day: 10, vid: 's1', name: 'Sue', x: 3, y: 3, knownDay: 5,
          lootMedDoses: 3, taken: [{ itemId: 'med_antibiotics', medType: 'antibiotics', doses: 3 }] },
        { ev: 'deposit', day: 11, vid: 's1', name: 'Sue', doses: 3, kinds: ['antibiotics'] },
      ],
    },
    medDepartStats: {
      picks: 2, alignProtected: 1, retries: 0, deferVoices: 1,
      byGate: { departed: 1, 'danger-tighten': 1 },
      fates: [
        { pickId: 1, gate: 'danger-tighten', day: 9, vid: 's2', name: 'Bob', x: 3, y: 3, tier: 'low', dangerScore: 4, dangerVerdict: 'tighten', attempts: 0, voice: 'Bob stays \u2014 kin sick in the hall and the pharmacy bare.' },
        { pickId: 2, gate: 'departed', day: 10, vid: 's1', name: 'Sue', x: 3, y: 3, tier: 'high', dangerScore: null, dangerVerdict: null, attempts: 0, voice: null },
      ],
    },
  });
  const seeds = [1, 2, 3, 4, 5, 6, 7, 8];
  const go = analyze(seeds.map(s => mk(s, 'before', false)),
    seeds.map(s => mk(s, 'after', true)), seeds);
  t('administrations+cures -> GO', go.verdict === 'GO' && go.pooled.administrationsT === 24 && go.pooled.medicineCuresT === 24 && go.pooled.adminSeeds3T === 8);
  const dryRows = seeds.map(s => mk(s, 'after', false));
  dryRows.forEach(r => { r.medSupplyStats.dosesDeposited = 0; r.medSupplyStats.deposits = 0;
    r.medSupplyStats.events = r.medSupplyStats.events.filter(e => e.ev !== 'deposit');
    r.medDaily[0].sick[0].stashMatch = []; });
  const dry = analyze(seeds.map(s => mk(s, 'before', false)), dryRows, seeds);
  t('no deposited matched dose -> NO-GO SUBSTRATE-MISSING',
    dry.verdict === 'NO-GO SUBSTRATE-MISSING (no deposited matched dose staged)' && !dry.bars.substrate);
  const thin = seeds.map(s => mk(s, 'after', false));
  thin[0].medAdminStats = { administrations: 1, cures: 1, eases: 0, byKind: { antibiotics: 1 },
    byAdminTier: { folk: 1 },
    events: [{ day: 12, admin: 'a', tier: 'folk', patient: 'x', kind: 'antibiotics', eff: 'cure', did: 'wound_fever' }] };
  thin[0].medicDutyCuresEnd.medicine = 1;
  const thinRes = analyze(seeds.map(s => mk(s, 'before', false)), thin, seeds);
  t('substrate staged, 1 administration -> NO-GO PRIMARY',
    thinRes.verdict === 'NO-GO PRIMARY (administration)' && thinRes.bars.substrate && !thinRes.bars.administrations);
  const silent = seeds.map(s => mk(s, 'after', true));
  silent[0].medDepartStats.fates.pop();
  t('missing fate -> instrumentation NO-GO',
    analyze(seeds.map(s => mk(s, 'before', false)), silent, seeds).bars.instrumentation === false);
  const badLabel = seeds.map(s => mk(s, 'before', false));
  badLabel[0].medadminEnv = '1';
  t('validity label fail',
    analyze(badLabel, seeds.map(s => mk(s, 'after', true)), seeds).validityBad.length > 0);
  const dishonest = seeds.map(s => mk(s, 'after', true));
  dishonest[0].medAdminStats.events[0].eff = 'no';
  t('honesty: refused-kind administration flagged',
    analyze(seeds.map(s => mk(s, 'before', false)), dishonest, seeds).honestyBad.length > 0);
  const over = seeds.map(s => mk(s, 'after', true));
  over[0].medAdminStats.administrations = 4;
  t('honesty: administrations > deposited flagged',
    analyze(seeds.map(s => mk(s, 'before', false)), over, seeds).honestyBad.length > 0);
  const wf = seeds.map(s2 => mk(s2, 'after', true));
  wf[0].deaths = [{ kind: 'villager', who: 'x', cause: 'wound_fever', day: 20 }];
  const wfRes = analyze(seeds.map(s2 => mk(s2, 'before', false)), wf, seeds);
  t('sickness taxonomy counts wound_fever (old misses)',
    wfRes.wall.treatment.sicknessDeaths === 1 && wfRes.wall.treatment.sicknessDeathsOldTaxonomy === 0);
  t('screen selection tiers/qualify', (() => {
    const rows = [mk(101, 'before', false), mk(102, 'before', false)];
    rows[0].samples = { pantry: [[25, 5000]], pop: [[25, 10]] };
    rows[1].samples = { pantry: [[25, 50000]], pop: [[25, 10]] };
    rows.forEach(r => { r.medDaily = Array.from({length: 12}, (_, i) => ({ day: i + 1,
      sick: [{ id: 'x', name: 'wound fever', stashMatch: ['antibiotics:cure'] }], stash: {}, duty: null })); });
    const sel = selectScreen(rows);
    return sel.selected.length === 2 && sel.selected[0].seed === 101 && sel.selected[0].tier === 'A' && sel.selected[1].tier === 'C';
  })());
  t('wall counts', go.wall.control.wins === 8 && go.wall.treatment.national === 8);
  const dblC = seeds.map(s => mk(s, 'before', false));
  dblC[0].medSupplyStats.events.push({ ev: 'search', day: 12, vid: 's2', name: 'Bob',
    x: 3, y: 3, knownDay: 5, lootMedDoses: 0, taken: [] });
  const dblRes = analyze(dblC, seeds.map(s => mk(s, 'after', true)), seeds);
  t('dedup: double search in CONTROL leg flagged (both-legs honesty)',
    dblRes.bars.dedup === false && dblRes.honestyBad.some(x => /control .*site searched twice/.test(x)));
  t('dedup: clean legs pass dedup bar', go.bars.dedup === true);
  const w5 = seeds.map(s => mk(s, 'after', true));
  const w5c = seeds.map(s => mk(s, 'before', false));
  w5c.forEach(r => { r.allFights = [{ wave: 5 }]; });
  t('wave5-faced clause breaches when treatment faces none',
    analyze(w5c, w5, seeds).bars.guardClauses.wave5Faced === false);
  console.log('selftest ' + (n - fail) + '/' + n);
  return fail === 0;
}
if (require.main === module) {
  const argv = process.argv.slice(2);
  const val = (k, dflt) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : dflt; };
  if (argv.includes('--selftest')) process.exit(selftest() ? 0 : 1);
  const seeds = val('--seeds', '').split(',').map(x => parseInt(x, 10)).filter(Number.isFinite);
  if (!seeds.length) { console.error('STOP: --seeds required'); process.exit(2); }
  if (val('--screen', null)) {
    const rows = loadLeg(val('--screen', null), seeds);
    const res = selectScreen(rows);
    const out2 = val('--out', null);
    if (out2) fs.writeFileSync(path.join(REPO, out2), JSON.stringify(res, null, 2) + '\n');
    console.log(JSON.stringify({ screened: seeds.length, qualified: res.qualified,
      qualifiedAB: res.qualifiedAB, selected: res.selected }, null, 2));
    process.exit(0);
  }
  const before = loadLeg(val('--before', 'evidence/2026-12-19/perseed-meddedup-b-before'), seeds);
  const after = loadLeg(val('--after', 'evidence/2026-12-19/perseed-meddedup-b-after'), seeds);
  const res = analyze(before, after, seeds);
  const out = val('--out', null);
  if (out) fs.writeFileSync(path.join(REPO, out), JSON.stringify(res, null, 2) + '\n');
  console.log(JSON.stringify({ verdict: res.verdict, pooled: res.pooled, bars: res.bars,
    wall: res.wall, validityBad: res.validityBad, honestyBad: res.honestyBad }, null, 2));
}
module.exports = { analyze, wall, selftest, selectScreen, screenRow, pantryCapMedian };
