// analyze-cabinet-b.js — arm sim-cabinet-b analyzer
// (prereg evidence/2026-12-19/sim-cabinet-b-prereg.md).
// Paired shaped fragile 8: control MEDSUPPLY=1+MEDDEPART=1
// (CABINETPOOL absent) vs treatment +CABINETPOOL=1
// (FRAGILEFLOOR=3 + HEALHANDS=1 both). Frozen bars: census
// bottles >=4 pooled and > control; doses deposited >=3 on
// >=1 seed with searches >=2; guardrails; honesty. Clone
// pattern of analyze-meddepart-b.js.
// Usage: node scripts/analyze-cabinet-b.js --before <dir>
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
    const fp = path.join(REPO, dir, 'cabinet-b-s' + seed + '-field.json');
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
    searcherDeaths,
    supplyLines: (r.medLines || []).filter(l =>
      /back from the ruin|heads for the old ruin|pharmacy stores|stays from the medicine errand/i.test(l.line)),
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
    chk(r.arm === 'cabinet-b', 'arm');
    chk(r.policy === 'competent', 'policy');
    chk((r.instrumentErrors || []).length === 0, 'instrumentErrors');
    chk(r.censusEnv === '1', 'censusEnv');
    chk(r.fragilefloorEnv === '3', 'fragilefloorEnv=3');
    chk(r.healhandsEnv === '1', 'healhandsEnv=1 both legs');
    chk(r.medsupplyEnv === '1', 'medsupplyEnv=1 both legs');
    chk(r.meddepartEnv === '1', 'meddepartEnv=1 both legs');
    chk(!!r.cabinetCensus, 'cabinetCensus present');
    if (leg === 'before') chk(r.cabinetpoolEnv == null, 'cabinetpoolEnv absent control');
    if (leg === 'after') chk(r.cabinetpoolEnv === '1', 'cabinetpoolEnv=1 treatment');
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
    dosesPerSearchT: null,
  };
  pooled.conversionT = pooled.picksT ? pooled.departsT / pooled.picksT : null;
  pooled.conversionC = pooled.picksC ? pooled.departsC / pooled.picksC : null;
  pooled.dosesPerSearchT = pooled.searchesT ? pooled.dosesFoundT / pooled.searchesT : null;
  const wc = wall(before), wt = wall(after);
  const bad = validity(before, 'before', seeds).concat(validity(after, 'after', seeds));
  const hon = honesty(after);
  const bars = {
    census: pooled.censusBottlesT >= 4 && pooled.censusBottlesT > pooled.censusBottlesC,
    deposit: pooled.dosesDepositedT >= 3 && pooled.depositSeedsT >= 1 && pooled.searchesT >= 2,
    instrumentation: pooled.fatePicksT === pooled.picksT &&
      pooled.fatesT === pooled.picksT && pooled.unresolvedT === 0,
    honesty: hon.length === 0,
    guardrails: wt.sicknessDeaths <= wc.sicknessDeaths + 2 &&
      wt.peopleDeaths <= wc.peopleDeaths + 3 &&
      pooled.searcherDeathsT === 0 &&
      wt.wins >= wc.wins - 1 && wt.national >= wc.national - 1 &&
      wt.tableSat >= wc.tableSat - 1 && wt.lost <= wc.lost + 1,
    validity: bad.length === 0,
  };
  bars.primary = bars.census && bars.deposit;
  let verdict;
  if (bars.primary && bars.instrumentation && bars.honesty && bars.guardrails && bars.validity) verdict = 'GO';
  else if (!bars.validity || !bars.honesty || !bars.instrumentation) verdict = 'NO-GO VALIDITY/HONESTY/INSTRUMENTATION';
  else if (!bars.guardrails) verdict = 'NO-GO GUARDRAIL';
  else if (bars.census && !bars.deposit) verdict = 'NO-GO SUBSTRATE-MISSING (downstream search/deposit)';
  else verdict = 'NO-GO PRIMARY (census pool)';
  return { seeds, pooled, bars, verdict, wall: { control: wc, treatment: wt },
    validityBad: bad, honestyBad: hon,
    perSeed: { control: supC, treatment: supT } };
}
function selftest() {
  let n = 0, fail = 0;
  const t = (name, cond) => { n++; if (!cond) { fail++; console.log('FAIL ' + name); } };
  const mk = (seed, leg, withCabinet) => ({
    seed, arm: 'cabinet-b', policy: 'competent', censusEnv: '1',
    fragilefloorEnv: '3', healhandsEnv: '1', medsupplyEnv: '1',
    meddepartEnv: '1', cabinetpoolEnv: leg === 'after' ? '1' : null,
    cabinetCensus: { x: 3, y: 3, bottles: leg === 'after' ? 1 : 0, doses: leg === 'after' ? 3 : 0, kinds: leg === 'after' ? ['antibiotics'] : [], loot: [] },
    substrateEnv: {}, instrumentErrors: [], days: 90, won: true,
    villageLost: false, endReason: 'over-other', scaleRank: 'national',
    maxWave: 4, deaths: [], allFights: [],
    sitSummary: { sitverbSat: 1, sitverbSeatKind: 'lesser' },
    medDaily: [{ day: 12, sick: [{ id: 'x', name: 'wound fever', did: 'wound_fever',
      severity: 1, daysLeft: 3, stashMatch: [], packMatch: [], pantryMatch: [] }],
      stash: {}, pack: {}, pantry: {}, duty: 'y', eligHaven: 1, abilityHaven: 1, occHaven: 0 }],
    medicDutyCuresEnd: { ability: 1, medicine: leg === 'after' && withCabinet ? 1 : 0 },
    medLines: [], medUnresolvedPicks: [],
    medSupplyStats: {
      notices: 2, picks: leg === 'after' ? 2 : 2, departs: leg === 'after' ? 1 : 0,
      searches: leg === 'after' ? 1 : 0,
      emptySearches: leg === 'after' && !withCabinet ? 1 : 0,
      bottlesFound: leg === 'after' && withCabinet ? 1 : 0,
      dosesFound: leg === 'after' && withCabinet ? 3 : 0,
      deposits: leg === 'after' && withCabinet ? 1 : 0,
      dosesDeposited: leg === 'after' && withCabinet ? 3 : 0,
      byKind: leg === 'after' && withCabinet ? { antibiotics: 3 } : {},
      events: leg === 'after' ? [
        { ev: 'pick', day: 9, vid: 's1', x: 3, y: 3, knownDay: 5, sickN: 1 },
        { ev: 'pick', day: 10, vid: 's2', x: 3, y: 3, knownDay: 5, sickN: 1 },
        { ev: 'depart', day: 10, vid: 's1', x: 3, y: 3, knownDay: 5 },
        { ev: 'search', day: 10, vid: 's1', name: 'Sue', x: 3, y: 3, knownDay: 5,
          lootMedDoses: withCabinet ? 3 : 0,
          taken: withCabinet ? [{ itemId: 'med_antibiotics', medType: 'antibiotics', doses: 3 }] : [] },
        withCabinet ? { ev: 'deposit', day: 11, vid: 's1', name: 'Sue', doses: 3, kinds: ['antibiotics'] }
          : { ev: 'return-empty', day: 11, vid: 's1', name: 'Sue', x: 3, y: 3 },
      ] : [],
    },
    medDepartStats: leg === 'after' ? {
      picks: 2, alignProtected: 1, retries: 0, deferVoices: 1,
      byGate: { departed: 1, 'danger-tighten': 1 },
      fates: [
        { pickId: 1, gate: 'danger-tighten', day: 9, vid: 's2', name: 'Bob', x: 3, y: 3, tier: 'low', dangerScore: 4, dangerVerdict: 'tighten', attempts: 0, voice: 'Bob stays — kin sick in the hall and the pharmacy bare.' },
        { pickId: 2, gate: 'departed', day: 10, vid: 's1', name: 'Sue', x: 3, y: 3, tier: 'high', dangerScore: null, dangerVerdict: null, attempts: 0, voice: null },
      ],
    } : null,
  });
  const seeds = [1, 2, 3, 4, 5, 6, 7, 8];
  const go = analyze(seeds.map(s => mk(s, 'before', false)),
    seeds.map(s => mk(s, 'after', true)), seeds);
  t('census+deposit -> GO', go.verdict === 'GO' && go.pooled.censusBottlesT === 8 && go.pooled.dosesDepositedT === 24);
  const dry = analyze(seeds.map(s => mk(s, 'before', false)),
    seeds.map(s => mk(s, 'after', false)), seeds);
  t('census pass, no deposit -> NO-GO SUBSTRATE-MISSING downstream',
    dry.verdict === 'NO-GO SUBSTRATE-MISSING (downstream search/deposit)' && dry.bars.census && !dry.bars.deposit);
  const thin = seeds.map(s => mk(s, 'after', true));
  thin.forEach(r => { r.cabinetCensus.bottles = 0; r.cabinetCensus.doses = 0; });
  t('census fail -> NO-GO PRIMARY (census pool)',
    analyze(seeds.map(s => mk(s, 'before', false)), thin, seeds).bars.census === false);
  const silent = seeds.map(s => mk(s, 'after', true));
  silent[0].medDepartStats.fates.pop();
  t('missing fate -> instrumentation NO-GO',
    analyze(seeds.map(s => mk(s, 'before', false)), silent, seeds).bars.instrumentation === false);
  const badLabel = seeds.map(s => mk(s, 'before', false));
  badLabel[0].cabinetpoolEnv = '1';
  t('validity label fail',
    analyze(badLabel, seeds.map(s => mk(s, 'after', true)), seeds).validityBad.length > 0);
  const dishonest = seeds.map(s => mk(s, 'after', true));
  dishonest[0].medSupplyStats.events[2].knownDay = 99;
  t('honesty: depart before knownDay flagged',
    analyze(seeds.map(s => mk(s, 'before', false)), dishonest, seeds).honestyBad.length > 0);
  t('wall counts', go.wall.control.wins === 8 && go.wall.treatment.national === 8);
  t('byGate pooled', go.pooled.byGate.departed === 8 && go.pooled.byGate['danger-tighten'] === 8);
  console.log('selftest ' + (n - fail) + '/' + n);
  return fail === 0;
}
if (require.main === module) {
  const argv = process.argv.slice(2);
  const val = (k, dflt) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : dflt; };
  if (argv.includes('--selftest')) process.exit(selftest() ? 0 : 1);
  const seeds = val('--seeds', '').split(',').map(x => parseInt(x, 10)).filter(Number.isFinite);
  if (!seeds.length) { console.error('STOP: --seeds required'); process.exit(2); }
  const before = loadLeg(val('--before', 'evidence/2026-12-19/perseed-cabinet-b-before'), seeds);
  const after = loadLeg(val('--after', 'evidence/2026-12-19/perseed-cabinet-b-after'), seeds);
  const res = analyze(before, after, seeds);
  const out = val('--out', null);
  if (out) fs.writeFileSync(path.join(REPO, out), JSON.stringify(res, null, 2) + '\n');
  console.log(JSON.stringify({ verdict: res.verdict, pooled: res.pooled, bars: res.bars,
    wall: res.wall, validityBad: res.validityBad, honestyBad: res.honestyBad }, null, 2));
}
module.exports = { analyze, wall, selftest };
