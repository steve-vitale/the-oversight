// tributebar-analyze-20261204.js — per-leg shortfall census analyzer
// (arm sim-tributebar-a). Pure classifySeed() exported for proof.
'use strict';
const path = require('path');
const fs = require('fs');
const REPO = path.join(__dirname, '..');
const DIR = path.join(REPO, 'evidence', '2026-12-04', 'perseed-tributebar-a');
const SEEDS = []; for (let s = 150411; s <= 150418; s++) SEEDS.push(s);

function median(a) { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null; }

function classifySeed(j) {
  const daily = j.daily || [];
  const r = { seed: j.seed, days: j.days, endReason: j.endReason, won: !!j.won, maxWave: j.maxWave };
  r.nationalEver = daily.some(d => d.nationalLive || d.globalLive);
  r.regionalEver = daily.some(d => d.networkLive);
  r.networkLiveDay = (daily.find(d => d.networkLiveDay != null) || {}).networkLiveDay;
  if (r.networkLiveDay == null) r.networkLiveDay = null;
  r.rungDay = r.networkLiveDay != null ? r.networkLiveDay + 30 : null;
  r.polityEver = daily.some(d => d.polity);
  r.polityFirstDay = (daily.find(d => d.polity) || {}).day; if (r.polityFirstDay == null) r.polityFirstDay = null;
  r.polityShapes = [...new Set(daily.filter(d => d.polity).map(d => d.polity.shape))];
  const pend = daily.filter(d => d.pendingNational);
  r.beatStaged = pend.length > 0 || ((j.calls || {}).stageNationalBeat || []).length > 0;
  r.beatFirstDay = pend.length ? pend[0].day : (((j.calls || {}).stageNationalBeat || [])[0] || {}).day;
  if (r.beatFirstDay == null) r.beatFirstDay = null;
  r.beatShape = pend.length ? pend[0].pendingNational.shape : null;
  r.beatPendingDays = pend.length;
  r.beatAnswered = ((j.calls || {}).answerNationalChoice || []).length;
  // best day by seasoned lead subs, then seasoned peers, then trust
  let best = null;
  for (const d of daily) {
    const links = (d.links || []).filter(l => l.status === 'active');
    const lead = links.filter(l => l.primary === 'haven');
    const peer = links.filter(l => l.kind === 'covenant' || l.kind === 'trade');
    const sub = links.filter(l => l.subordinate === 'haven');
    const score = {
      day: d.day, activeLinks: links.length,
      leadActive: lead.length, leadSeasoned: lead.filter(l => l.seasoned).length,
      peerSeasoned: peer.filter(l => l.seasoned).length,
      subLinks: sub.length,
      leadTrusts: lead.map(l => l.trust).sort((a, b) => b - a),
      leadAges: lead.map(l => l.age).sort((a, b) => b - a),
      arrearsTotal: links.reduce((t, l) => t + (l.arrears || 0), 0),
      tributePerWeek: lead.reduce((t, l) => t + (l.tributePerWeek || 0), 0),
      foreignMax: Math.max(0, ...(d.foreignPolities || []).map(p => p.subs + 1)),
      standing: d.standing, ladderStage: d.ladder ? d.ladder.stage : null,
      ladderCounted: d.ladder ? d.ladder.counted : null,
      rank: d.scaleRank,
    };
    const key = Math.max(score.leadSeasoned, score.peerSeasoned) * 1000 + score.leadActive * 10 + Math.min(9, (score.leadTrusts[2] || 0) / 10);
    if (!best || key > best.key) best = { key, score };
  }
  r.best = best ? best.score : null;
  r.maxLeadSeasoned = Math.max(0, ...daily.map(d => (d.links || []).filter(l => l.status === 'active' && l.primary === 'haven' && l.seasoned).length));
  r.maxLeadActive = Math.max(0, ...daily.map(d => (d.links || []).filter(l => l.status === 'active' && l.primary === 'haven').length));
  r.maxActiveLinks = Math.max(0, ...daily.map(d => (d.links || []).filter(l => l.status === 'active').length));
  r.secondLink = r.maxActiveLinks >= 2;
  r.arrearsPeak = Math.max(0, ...daily.map(d => (d.links || []).reduce((t, l) => t + (l.arrears || 0), 0)));
  r.ladderStageMax = Math.max(0, ...daily.map(d => d.ladder ? d.ladder.stage : 0));
  r.ladderCountedMax = Math.max(0, ...daily.map(d => (d.ladder && d.ladder.counted) || 0));
  r.standingMax = Math.max(0, ...daily.map(d => d.standing || 0));
  const last = daily[daily.length - 1] || {};
  r.finalRank = last.scaleRank || null;
  r.deedFinal = last.deed || null;
  r.capstoneFinal = last.capstone || null;
  r.capstoneEverReady = {};
  for (const k of ['military_tribute', 'trade_charter', 'feast_embassy'])
    r.capstoneEverReady[k] = daily.some(d => d.capstone && d.capstone[k] && d.capstone[k].ready);
  // tribute activity from says + calls
  const says = j.says || [];
  r.tributeSays = says.filter(s => /tribute/i.test(s.line)).length;
  r.tributePaidLines = says.filter(s => /tribute.*(paid|grows|arrives|walks|comes)/i.test(s.line) && !/thin|nothing|short|light/i.test(s.line)).length;
  r.tributeThinLines = says.filter(s => /tribute comes up thin|nothing comes|arrives light|tribute short/i.test(s.line)).length;
  r.tributeWaivedLines = says.filter(s => /turn at the gate|that is your tribute/i.test(s.line)).length;
  r.formationLines = says.filter(s => /bows to haven/i.test(s.line)).length;
  r.nationalSays = says.filter(s => /first court|iron court|founding council|charter waits|court summons|four fires/i.test(s.line)).length;
  r.calls = {};
  for (const k of Object.keys(j.calls || {})) r.calls[k] = j.calls[k].length;
  r.proposeOutcomes = {};
  for (const c of ((j.calls || {}).proposeLink || [])) r.proposeOutcomes[c.ret] = (r.proposeOutcomes[c.ret] || 0) + 1;
  r.deaths = (j.deaths || []).length;
  r.deathCauses = {};
  for (const d of (j.deaths || [])) { const c = d.cause || d.kind || '?'; r.deathCauses[c] = (r.deathCauses[c] || 0) + 1; }
  r.instrumentErrors = (j.instrumentErrors || []).length;
  // first-fail classification (prereg legs)
  if (r.nationalEver) r.bindingLeg = 'reached';
  else if (r.beatStaged && r.beatAnswered === 0) r.bindingLeg = 'L5-beat-unanswered';
  else if (r.beatStaged) r.bindingLeg = 'L5-beat-answered-no-national';
  else if (r.polityEver) r.bindingLeg = 'L1-rung-or-defer';
  else if (!r.regionalEver) r.bindingLeg = 'L1-no-regional';
  else if (r.maxLeadActive >= 3 && r.maxLeadSeasoned < 3) r.bindingLeg = 'L3-seasoning';
  else r.bindingLeg = 'L2-polity-count';
  return r;
}

function counterfactuals(rows, raw) {
  // On observed daily distributions: how many seeds reach a staged
  // beat / national under each single revision (not landed).
  const cf = { answerBeat: 0, seasoned2: 0, trust30: 0, trust35: 0, age14: 0, age21: 0 };
  for (const j of raw) {
    const daily = j.daily || [];
    const rungOk = d => d.networkLive && d.networkLiveDay != null && (d.day - d.networkLiveDay) >= 30;
    if (daily.some(d => d.pendingNational)) cf.answerBeat++;
    const lead = d => (d.links || []).filter(l => l.status === 'active' && l.primary === 'haven');
    if (daily.some(d => rungOk(d) && lead(d).filter(l => l.seasoned).length >= 2)) cf.seasoned2++;
    if (daily.some(d => rungOk(d) && lead(d).filter(l => l.age >= 30 && l.trust >= 30).length >= 3)) cf.trust30++;
    if (daily.some(d => rungOk(d) && lead(d).filter(l => l.age >= 30 && l.trust >= 35).length >= 3)) cf.trust35++;
    if (daily.some(d => rungOk(d) && lead(d).filter(l => l.age >= 14 && l.trust >= 40).length >= 3)) cf.age14++;
    if (daily.some(d => rungOk(d) && lead(d).filter(l => l.age >= 21 && l.trust >= 40).length >= 3)) cf.age21++;
  }
  return cf;
}

function main() {
  const raw = SEEDS.map(s => {
    const f = path.join(DIR, 'tributebar-s' + s + '.json');
    if (!fs.existsSync(f)) { console.error('TRIBUTEBAR ANALYZE STOP: missing ' + f); process.exit(2); }
    return JSON.parse(fs.readFileSync(f, 'utf8'));
  });
  const rows = raw.map(classifySeed);
  const n = rows.length;
  const villageDays = rows.reduce((t, r) => t + r.days, 0);
  const deaths = rows.reduce((t, r) => t + r.deaths, 0);
  const causes = {};
  for (const r of rows) for (const k of Object.keys(r.deathCauses)) causes[k] = (causes[k] || 0) + r.deathCauses[k];
  const legs = {};
  for (const r of rows) legs[r.bindingLeg] = (legs[r.bindingLeg] || 0) + 1;
  const classified = rows.filter(r => r.bindingLeg).length;
  const topLeg = Object.entries(legs).sort((a, b) => b[1] - a[1])[0] || [null, 0];
  const summary = {
    seeds: SEEDS, n,
    wall: {
      national: rows.filter(r => r.nationalEver).length,
      table: rows.filter(r => r.won).length, wins: rows.filter(r => r.won).length,
      wave4: rows.filter(r => r.maxWave >= 4).length, wave5: rows.filter(r => r.maxWave >= 5).length,
      medianSurvival: median(rows.map(r => r.days)),
      survivors: rows.filter(r => r.endReason === 'survived' || r.endReason === 'horizon').length,
      regional: rows.filter(r => r.regionalEver).length,
      secondLinks: rows.filter(r => r.secondLink).length,
      polities: rows.filter(r => r.polityEver).length,
      beatStaged: rows.filter(r => r.beatStaged).length,
      beatAnswered: rows.reduce((t, r) => t + r.beatAnswered, 0),
      deaths, villageDays, deathsPer100: villageDays ? deaths / villageDays * 100 : null,
      deathCauses: causes,
    },
    legs, classified, topLeg: topLeg[0], topLegCount: topLeg[1],
    diagGo: topLeg[1] >= 6 && classified === n,
    counterfactuals: counterfactuals(rows, raw),
    tribute: {
      says: rows.reduce((t, r) => t + r.tributeSays, 0),
      paidLines: rows.reduce((t, r) => t + r.tributePaidLines, 0),
      thinLines: rows.reduce((t, r) => t + r.tributeThinLines, 0),
      waivedLines: rows.reduce((t, r) => t + r.tributeWaivedLines, 0),
      arrearsPeakMax: Math.max(...rows.map(r => r.arrearsPeak)),
      payTributeCalls: rows.reduce((t, r) => t + (r.calls.payTribute || 0), 0),
      tendCalls: rows.reduce((t, r) => t + (r.calls.tendLink || 0), 0),
    },
    rows,
  };
  const out = path.join(REPO, 'evidence', '2026-12-04', 'tributebar-summary.json');
  fs.writeFileSync(out, JSON.stringify(summary, null, 2) + '\n');
  for (const r of rows) console.log(JSON.stringify({ seed: r.seed, leg: r.bindingLeg, rank: r.finalRank, polityDay: r.polityFirstDay, beatDay: r.beatFirstDay, beatShape: r.beatShape, beatPendingDays: r.beatPendingDays, maxLeadActive: r.maxLeadActive, maxLeadSeasoned: r.maxLeadSeasoned, bestTrusts: r.best && r.best.leadTrusts, arrearsPeak: r.arrearsPeak, ladderStage: r.ladderStageMax, ladderPts: r.ladderCountedMax, wave: r.maxWave, days: r.days, deaths: r.deaths }));
  console.log('WALL ' + JSON.stringify(summary.wall));
  console.log('LEGS ' + JSON.stringify(legs) + ' DIAG-GO=' + summary.diagGo + ' top=' + topLeg[0] + ' ' + topLeg[1] + '/' + n);
  console.log('COUNTERFACTUALS ' + JSON.stringify(summary.counterfactuals));
  console.log('TRIBUTE ' + JSON.stringify(summary.tribute));
  console.log('WROTE ' + path.relative(REPO, out));
}
if (require.main === module) main();
module.exports = { classifySeed, counterfactuals, SEEDS };
