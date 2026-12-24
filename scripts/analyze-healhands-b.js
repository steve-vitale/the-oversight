// analyze-healhands-b.js — arm sim-healhands-b analyzer
// (prereg evidence/2026-12-18/sim-healhands-b-prereg.md).
// classifyTable/wall/filler/taxonomy carried from
// analyze-sickconfirm-b.js; bars are the frozen healhands
// shaped-pilot bars (n=8, both legs FRAGILEFLOOR=3, sole
// delta HEALHANDS absent vs =1, competent, 150d).
// Usage: node scripts/analyze-healhands-b.js --before <dir>
//   --after <dir> --seeds <csv> [--out <json>] | --selftest
'use strict';
const fs = require('fs');
const MG = require('./lib/maybe-gz'); // per-seed evidence may be gzipped in place
const path = require('path');
const REPO = path.join(__dirname, '..');
const LOST_REASONS = ['village-lost', 'lost', 'over-lost'];
function median(xs) {
  const a = xs.filter(x => typeof x === 'number' && isFinite(x)).sort((x, y) => x - y);
  if (!a.length) return null;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}
function loadLeg(dirs, seeds) {
  return seeds.map(seed => {
    for (const d of dirs) {
      const fp = path.join(REPO, d, 'healhands-b-s' + seed + '-field.json');
      if (MG.exists(fp)) return JSON.parse(MG.readText(fp));
    }
    throw new Error('missing seed ' + seed + ' in ' + dirs.join(':'));
  });
}
function classifyTable(r) {
  const rows = Array.isArray(r && r.secondlinkDaily) ? r.secondlinkDaily : [];
  const sit = (r && r.sitSummary) || {};
  let offeredDay = null, doneDay = null, lastPreview = null, kindAtDone = null;
  for (const row of rows) {
    const t = row && row.table; if (!t) continue;
    if (offeredDay == null && (t.waiting || t.previewSeat)) offeredDay = row.day;
    if (t.previewSeat) lastPreview = t.previewSeat;
    if (doneDay == null && t.done) { doneDay = row.day; kindAtDone = lastPreview; }
  }
  const sat = doneDay != null || (sit.sitverbSat || 0) > 0;
  const kind = sit.sitverbSeatKind || kindAtDone || null;
  const cls = !sat ? (offeredDay != null ? 'offered-not-sat' : 'never-offered')
    : kind === 'full' ? 'sat-full' : kind === 'lesser' ? 'sat-lesser' : 'sat-unknown-kind';
  return { class: cls, offeredDay, satDay: sit.sitverbSeatDay || doneDay, kind,
    offered: offeredDay != null, sat };
}
function peopleDeaths(r) {
  return (r.deaths || []).filter(d => d && (d.kind === 'villager' || d.kind === 'person'));
}
function wall(rows) {
  const faced = r => (r.allFights || []).some(f => (f.wave || 0) >= 5);
  return {
    seeds: rows.length,
    national: rows.filter(r => r.scaleRank === 'national' || r.scaleRank === 'global').length,
    tableOffered: rows.filter(r => classifyTable(r).offered).length,
    tableSat: rows.filter(r => classifyTable(r).sat).length,
    tableFull: rows.filter(r => classifyTable(r).class === 'sat-full').length,
    tableLesser: rows.filter(r => classifyTable(r).class === 'sat-lesser').length,
    wins: rows.filter(r => r.won).length,
    wave4Unlock: rows.filter(r => (r.maxWave || 1) >= 4).length,
    wave5Unlock: rows.filter(r => (r.maxWave || 1) >= 5).length,
    wave5Faced: rows.filter(faced).length,
    wave5FacedOrWonEarly: rows.filter(r => faced(r) || r.won).length,
    medianSurvival: median(rows.map(r => r.days || 0)),
    lost: rows.filter(r => r.villageLost || LOST_REASONS.includes(r.endReason)).length,
    deaths: rows.reduce((a, r) => a + (r.deaths || []).length, 0),
    playerDeaths: rows.reduce((a, r) => a + (r.deaths || []).filter(d => d && d.player).length, 0),
    peopleDeaths: rows.reduce((a, r) => a + peopleDeaths(r).length, 0),
  };
}
function fillerShare(rows) {
  let total = 0, filler = 0;
  for (const r of rows) for (const ev of (r.secondlinkEvents || [])) {
    if (ev.channel !== 'convoTurn') continue;
    total++;
    if (['recap', 'silence', 'menu:more'].includes(ev.choiceId)) filler++;
  }
  return { total, filler, share: total ? filler / total : null };
}
const SUBSISTENCE = ['starvation', 'thirst', 'dehydration'];
const SICKNESS = ['sickness', 'bad belly']; // frozen in prereg
function seedFeat(r) {
  const pd = peopleDeaths(r);
  const causes = {};
  for (const d of pd) causes[d.cause || '(null)'] = (causes[d.cause || '(null)'] || 0) + 1;
  const kinds = {};
  for (const row of (r.objectiveDaily || []))
    for (const k of Object.keys(row.kinds || {})) kinds[k] = (kinds[k] || 0) + row.kinds[k];
  const st = r.fragileFloorStats || {};
  const f = {
    seed: r.seed, won: !!r.won, lost: !!(r.villageLost || LOST_REASONS.includes(r.endReason)),
    days: r.days, endReason: r.endReason, scaleRank: r.scaleRank,
    table: classifyTable(r).class, maxWave: r.maxWave,
    wave5Faced: (r.allFights || []).some(x => (x.wave || 0) >= 5),
    peopleDeaths: pd.length,
    subsistenceDeaths: pd.filter(d => SUBSISTENCE.includes(d.cause)).length,
    sicknessDeaths: pd.filter(d => SICKNESS.includes(d.cause)).length,
    causes, objectiveKinds: kinds, idleDays: kinds.idle || 0,
    floorPicks: st.floorPicks || 0,
    sickExemptions: st.sickExemptions || 0,
    sickSelfExemptions: st.sickSelfExemptions || 0,
    carePicks: st.carePicks || 0,
    hhPulls: st.hhPulls || 0, hhCarePicks: st.hhCarePicks || 0,
    hhFolkExemptions: st.hhFolkExemptions || 0,
    hhFolkCarePicks: st.hhFolkCarePicks || 0,
    sickSeedDays: st.sickDays ? Object.keys(st.sickDays).length : 0,
    sickPickEvents: st.sickDays ? Object.values(st.sickDays).reduce((a, x) => a + x, 0) : 0,
  };
  f.engagement = f.sickExemptions + f.sickSelfExemptions + f.carePicks +
    f.hhCarePicks + f.hhFolkCarePicks;
  return f;
}
function validity(rows, leg, seeds) {
  const bad = [];
  rows.forEach((r, i) => {
    const chk = (cond, what) => { if (!cond) bad.push(leg + ' seed ' + seeds[i] + ' ' + what); };
    chk(r.arm === 'healhands-b', 'arm');
    chk(r.policy === 'competent', 'policy');
    chk((r.instrumentErrors || []).length === 0, 'instrumentErrors');
    chk(r.censusEnv === '1', 'censusEnv');
    chk(r.fragilefloorEnv === '3', 'fragilefloorEnv=3 both legs');
    if (leg === 'before') chk(r.healhandsEnv == null, 'healhandsEnv absent control');
    if (leg === 'after') chk(r.healhandsEnv === '1', 'healhandsEnv=1 treatment');
    const sub = r.substrateEnv || {};
    for (const k of Object.keys(sub)) chk(sub[k] == null, 'substrate ' + k);
  });
  return bad;
}
function analyze(before, after, seeds) {
  const fb = before.map(seedFeat), fa = after.map(seedFeat);
  const wb = wall(before), wa = wall(after);
  const sum = (rows, k) => rows.reduce((a, r) => a + (r[k] || 0), 0);
  const hhCare = sum(fa, 'hhCarePicks') + sum(fa, 'hhFolkCarePicks');
  const hhSeeds = fa.filter(f => (f.hhCarePicks + f.hhFolkCarePicks) > 0).length;
  const lowIdx = seeds.map((s, i) => i)
    .filter(i => fb[i].sickSeedDays >= 5 && fb[i].engagement <= 10);
  const lowControl = lowIdx.reduce((a, i) => a + fb[i].engagement, 0);
  const lowTreat = lowIdx.reduce((a, i) => a + fa[i].engagement, 0);
  const lowGain3 = lowIdx.some(i => fa[i].engagement - fb[i].engagement >= 3);
  const bars = {};
  bars.primaryEngagement = hhCare >= 8 && hhSeeds >= 4;
  bars.primaryLow = lowIdx.length
    ? (lowTreat > lowControl && lowGain3) : hhCare >= 12;
  bars.primarySickness = sum(fa, 'sicknessDeaths') <= sum(fb, 'sicknessDeaths');
  bars.primary = bars.primaryEngagement && bars.primaryLow && bars.primarySickness;
  bars.guardrails =
    wa.lost <= wb.lost + 1 && wa.national >= wb.national - 1 &&
    wa.wins >= wb.wins - 1 &&
    wa.peopleDeaths <= Math.max(wb.peopleDeaths * 1.10, wb.peopleDeaths + 6) &&
    sum(fa, 'subsistenceDeaths') <= sum(fb, 'subsistenceDeaths') + 3 &&
    wa.medianSurvival >= wb.medianSurvival - 7;
  const bad = validity(before, 'before', seeds).concat(validity(after, 'after', seeds));
  bars.validity = bad.length === 0 && before.length === seeds.length && after.length === seeds.length;
  const go = bars.primary && bars.guardrails && bars.validity;
  const cls = go ? 'GO' : !bars.primary ? 'NO-GO PRIMARY'
    : !bars.guardrails ? 'NO-GO GUARDRAIL' : 'NO-GO VALIDITY';
  const agg = (feats, w) => ({ lost: w.lost, national: w.national, wins: w.wins,
    sat: w.tableSat, full: w.tableFull, lesser: w.tableLesser,
    wave4Unlock: w.wave4Unlock, wave5Unlock: w.wave5Unlock,
    wave5Faced: w.wave5Faced, wave5FacedOrWonEarly: w.wave5FacedOrWonEarly,
    medianSurvival: w.medianSurvival, people: sum(feats, 'peopleDeaths'),
    sickness: sum(feats, 'sicknessDeaths'), subsistence: sum(feats, 'subsistenceDeaths'),
    engagement: sum(feats, 'engagement'), idleDays: sum(feats, 'idleDays'),
    floorPicks: sum(feats, 'floorPicks') });
  return { seeds, verdict: go ? 'GO' : 'NO-GO', class: cls, bars,
    mechanism: { hhPulls: sum(fa, 'hhPulls'), hhCarePicks: sum(fa, 'hhCarePicks'),
      hhFolkExemptions: sum(fa, 'hhFolkExemptions'), hhFolkCarePicks: sum(fa, 'hhFolkCarePicks'),
      hhCareTotal: hhCare, hhSeeds,
      controlEngagement: sum(fb, 'engagement'), treatmentEngagement: sum(fa, 'engagement'),
      lowEngagementSeeds: lowIdx.map(i => seeds[i]), lowControl, lowTreat },
    paired: { control: agg(fb, wb), treatment: agg(fa, wa) },
    wall: { control: wb, treatment: wa },
    filler: { control: fillerShare(before), treatment: fillerShare(after) },
    validityBad: bad,
    perSeed: seeds.map((seed, i) => ({ seed, control: fb[i], treatment: fa[i] })) };
}
function selftest() {
  let n = 0, fail = 0;
  const t = (name, cond) => { n++; if (!cond) { fail++; console.log('FAIL ' + name); } };
  const mk = (seed, leg, opts) => Object.assign({
    seed, arm: 'healhands-b', policy: 'competent', censusEnv: '1',
    fragilefloorEnv: '3', healhandsEnv: leg === 'after' ? '1' : null,
    substrateEnv: {}, instrumentErrors: [], days: 90, won: true,
    villageLost: false, endReason: 'over-other', scaleRank: 'national',
    maxWave: 4, deaths: [], allFights: [], secondlinkDaily: [],
    secondlinkEvents: [], sitSummary: { sitverbSat: 1, sitverbSeatKind: 'lesser' },
    objectiveDaily: [{ day: 20, kinds: { idle: 3, FORAGE: 2 } }],
    fragileFloorStats: leg === 'after'
      ? { floorPicks: 5, sickExemptions: 2, carePicks: 1, hhPulls: 3, hhCarePicks: 2,
          hhFolkExemptions: 1, hhFolkCarePicks: 1, sickDays: { 30: 2, 31: 1, 32: 1, 33: 1, 34: 1 } }
      : { floorPicks: 5, sickExemptions: 1, carePicks: 0,
          sickDays: { 30: 2, 31: 1, 32: 1, 33: 1, 34: 1 } },
  }, opts || {});
  const seeds = [1, 2, 3, 4, 5, 6, 7, 8];
  const b = seeds.map(s => mk(s, 'before'));
  const a = seeds.map(s => mk(s, 'after'));
  const ok = analyze(b, a, seeds);
  t('GO synthetic (hhCare 24, low seeds gain)', ok.verdict === 'GO');
  t('engagement definition', ok.mechanism.controlEngagement === 8 &&
    ok.mechanism.treatmentEngagement === 48);
  t('low-engagement rule picks all control', ok.mechanism.lowEngagementSeeds.length === 8);
  const aNoHH = seeds.map(s => mk(s, 'after',
    { fragileFloorStats: { floorPicks: 5, sickDays: { 30: 1 } } }));
  t('no hh care -> primary fail', analyze(b, aNoHH, seeds).bars.primary === false);
  const aSick = seeds.map(s => mk(s, 'after',
    { deaths: [{ kind: 'villager', cause: 'sickness', day: 40 }] }));
  t('sickness worse -> primary fail', analyze(b, aSick, seeds).bars.primarySickness === false);
  const aPeople = seeds.map(s => mk(s, 'after', s === 1
    ? { deaths: Array(20).fill({ kind: 'villager', cause: 'the wild', day: 50 }) } : {}));
  t('people surge -> guardrail fail', analyze(b, aPeople, seeds).bars.guardrails === false);
  const aBad = seeds.map(s => mk(s, 'after', s === 1 ? { healhandsEnv: null } : {}));
  t('validity label fail', analyze(b, aBad, seeds).bars.validity === false);
  t('wave5 faced-or-won-early census', ok.wall.treatment.wave5FacedOrWonEarly === 8 &&
    ok.wall.treatment.wave5Faced === 0);
  console.log('selftest ' + (n - fail) + '/' + n);
  return fail === 0;
}
if (require.main === module) {
  const argv = process.argv.slice(2);
  const val = (k, dflt) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : dflt; };
  if (argv.includes('--selftest')) process.exit(selftest() ? 0 : 1);
  const seeds = val('--seeds', '').split(',').map(x => parseInt(x, 10)).filter(Number.isFinite);
  if (!seeds.length) { console.error('STOP: --seeds required'); process.exit(2); }
  const before = loadLeg(val('--before', 'evidence/2026-12-18/perseed-healhands-b-before').split(':'), seeds);
  const after = loadLeg(val('--after', 'evidence/2026-12-18/perseed-healhands-b-after').split(':'), seeds);
  const res = analyze(before, after, seeds);
  const out = val('--out', null);
  if (out) fs.writeFileSync(path.join(REPO, out), JSON.stringify(res, null, 2) + '\n');
  console.log(JSON.stringify({ verdict: res.verdict, class: res.class, bars: res.bars,
    mechanism: res.mechanism, paired: res.paired, wall: res.wall,
    filler: res.filler, validityBad: res.validityBad }, null, 2));
}
module.exports = { analyze, classifyTable, wall, seedFeat, selftest };
