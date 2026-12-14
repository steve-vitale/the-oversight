// seasoning-analyze-20261205.js — verdict vs prereg bars
// (arm sim-seasoning-a). Pure classifier: binding gate per day
// (precedence = hierarchy.js _checkNational), per-road
// distances, near-miss, seed classification (a/b/c + voice
// flag d). Reads perseed-seasoning-a/seasoning-census-s*.json.
// Usage: node scripts/seasoning-analyze-20261205.js [seedsCsv]
'use strict';
const path = require('path');
const fs = require('fs');
const SEEDS = Array.from({ length: 16 }, (_, i) => 151101 + i);
const ROAD_ORDER = ['lead', 'belong', 'covenant', 'trade'];

function linkShort(l) {
  return { other: l.other, age: l.age, trust: l.trust,
    ageShort: Math.max(0, 30 - (l.age | 0)),
    trustShort: l.conquered ? 0 : Math.max(0, 40 - (l.trust | 0)),
    seasoned: !!l.seasoned, conquered: !!l.conquered, formedDay: l.formedDay };
}
function roadDistances(snap) {
  const links = (snap.links || []).filter(l => l.status === 'active');
  const roads = {};
  const subs = links.filter(l => l.primary === 'haven');
  const subSeas = subs.filter(l => l.seasoned);
  roads.lead = { active: subs.length, seasoned: subSeas.length,
    deficit: Math.max(0, 3 - subSeas.length),
    shortfall: subs.filter(l => !l.seasoned)
      .reduce((t, l) => t + Math.min(30, linkShort(l).ageShort) + Math.min(40, linkShort(l).trustShort), 0)
      + Math.max(0, 3 - subs.length) * 70,
    links: subs.map(linkShort) };
  for (const kind of ['covenant', 'trade']) {
    const peers = links.filter(l => l.kind === kind && (l.a === 'haven' || l.b === 'haven'));
    const seas = peers.filter(l => l.seasoned);
    roads[kind] = { active: peers.length, seasoned: seas.length,
      deficit: Math.max(0, 3 - seas.length),
      shortfall: peers.filter(l => !l.seasoned)
        .reduce((t, l) => t + Math.min(30, linkShort(l).ageShort) + Math.min(40, linkShort(l).trustShort), 0)
        + Math.max(0, 3 - peers.length) * 70,
      links: peers.map(linkShort) };
  }
  const bel = links.filter(l => l.subordinate === 'haven');
  if (!bel.length) {
    roads.belong = { active: 0, deficit: Infinity, shortfall: Infinity, links: [] };
  } else {
    let best = null;
    for (const l of bel) {
      const fp = (snap.foreignPolities || []).find(p => p.primary === l.primary);
      const size = 2 + (fp ? fp.subs : 0);
      const trustShort = Math.max(0, 50 - (l.trust | 0));
      const ageShort = Math.max(0, 14 - (l.age | 0));
      const sizeShort = Math.max(0, 4 - size);
      const good = trustShort === 0 && (l.arrears | 0) === 0 && ageShort === 0;
      const deficit = (good ? 0 : 1) + (sizeShort > 0 ? 1 : 0);
      const cand = { active: bel.length, primary: l.primary, trust: l.trust,
        age: l.age, arrears: l.arrears | 0, realmSize: size,
        trustShort, ageShort, sizeShort, good, deficit,
        shortfall: trustShort + ageShort + sizeShort * 10 + ((l.arrears | 0) > 0 ? 10 : 0),
        links: bel.map(linkShort) };
      if (!best || cand.deficit < best.deficit ||
          (cand.deficit === best.deficit && cand.shortfall < best.shortfall)) best = cand;
    }
    roads.belong = best;
  }
  return roads;
}
function closestRoad(roads) {
  let best = null;
  for (const name of ROAD_ORDER) {
    const r = roads[name];
    if (!r || !isFinite(r.deficit)) continue;
    if (!best || r.deficit < best.deficit ||
        (r.deficit === best.deficit && r.shortfall < best.shortfall))
      best = { road: name, deficit: r.deficit, shortfall: r.shortfall };
  }
  return best;
}
// Binding gate for one census day. Precedence mirrors
// _checkNational: staged/national, refused, exiled,
// no-network, rung-season, shape-deferred,
// silent-stall-candidate, no-polity:<closest road>.
function bindingGate(snap) {
  const roads = roadDistances(snap);
  const close = closestRoad(roads);
  let gate, detail = {};
  if (snap.pendingNational || snap.nationalLive) gate = 'staged-or-national';
  else if (snap.scaleRefused) gate = 'refused';
  else if (snap.exiled) gate = 'exiled';
  else if (!snap.networkLive) gate = 'no-network';
  else if ((snap.day - (snap.networkLiveDay || 0)) < 30) {
    gate = 'rung-season';
    detail.daysLeft = 30 - (snap.day - (snap.networkLiveDay || 0));
  } else if (snap.polity) {
    const defer = snap.natDefer || {};
    if (defer[snap.polity.shape] > snap.day) {
      gate = 'shape-deferred';
      detail = { shape: snap.polity.shape, deferUntil: defer[snap.polity.shape] };
    } else {
      gate = 'silent-stall-candidate';
      detail = { shape: snap.polity.shape, size: snap.polity.size };
    }
  } else {
    gate = 'no-polity:' + (close ? close.road : 'none');
    detail = close ? { deficit: close.deficit, shortfall: close.shortfall } : {};
  }
  return { day: snap.day, gate, detail, roads, closest: close,
    polity: snap.polity || null, networkLiveDay: snap.networkLiveDay };
}

const VOICE_RE = /three fires bow|bonds aren't seasons|isn't leverage|drifting from ours|bond with .* cooling|tend them|keep the trust/i;
function classifySeed(j) {
  const daily = j.daily || [], calls = j.calls || {};
  const gates = daily.map(bindingGate);
  const gateCounts = {};
  for (const g of gates) gateCounts[g.gate] = (gateCounts[g.gate] || 0) + 1;
  const stagedCalls = (calls.stageNationalBeat || []).length;
  const answers = (calls.answerNationalChoice || []).length;
  const nationalEver = daily.some(d => d.nationalLive || d.scaleRank === 'national' || d.scaleRank === 'global');
  const firstPolity = daily.find(d => d.polity) || null;
  const firstStaged = daily.find(d => d.pendingNational) || null;
  const networkDay = (daily.find(d => d.networkLive) || {}).networkLiveDay;
  const last = daily[daily.length - 1] || {};
  const lastGate = gates[gates.length - 1] || null;
  // Silent-stall: candidate day with a following census day
  // still unstaged (end-of-day census ordering allowance).
  let stallDays = [];
  for (let i = 0; i < gates.length; i++) {
    if (gates[i].gate !== 'silent-stall-candidate') continue;
    const next = gates[i + 1];
    if (next && next.gate !== 'staged-or-national') stallDays.push(gates[i].day);
  }
  // Closest approach: min (deficit, shortfall) over days with
  // network live + rung season passed (the binding period).
  let closest = null;
  for (const g of gates) {
    if (!g.closest) continue;
    if (g.gate === 'no-network' || g.gate === 'rung-season') continue;
    if (!closest || g.closest.deficit < closest.deficit ||
        (g.closest.deficit === closest.deficit && g.closest.shortfall < closest.shortfall))
      closest = { day: g.day, road: g.closest.road, deficit: g.closest.deficit,
        shortfall: g.closest.shortfall, gate: g.gate, roads: g.roads };
  }
  const maxActiveSubs = Math.max(0, ...daily.map(d =>
    (d.links || []).filter(l => l.status === 'active' && l.primary === 'haven').length));
  const maxSeasonedSubs = Math.max(0, ...daily.map(d =>
    (d.links || []).filter(l => l.status === 'active' && l.primary === 'haven' && l.seasoned).length));
  const maxActiveAny = Math.max(0, ...daily.map(d =>
    (d.links || []).filter(l => l.status === 'active' &&
      (l.primary === 'haven' || l.subordinate === 'haven' || l.a === 'haven' || l.b === 'haven')).length));
  const maxSeasonedPeer = Math.max(0, ...daily.map(d => Math.max(
    ...['covenant', 'trade'].map(k => (d.links || []).filter(l =>
      l.status === 'active' && l.kind === k && (l.a === 'haven' || l.b === 'haven') && l.seasoned).length))));
  const voiceLines = (j.says || []).filter(s => VOICE_RE.test(s.line));
  const nonStaging = stagedCalls === 0;
  let cls = null, clsWhy = null;
  if (!nonStaging) { cls = 'staged'; clsWhy = 'stageNationalBeat x' + stagedCalls; }
  else if (stallDays.length) { cls = 'c-silent-stall'; clsWhy = 'stall days ' + stallDays.join(','); }
  else if (j.villageLost || maxActiveAny < 2) {
    cls = 'a-honest-failure';
    clsWhy = (j.villageLost ? 'village lost' : 'max active Haven links ' + maxActiveAny);
  } else if ((j.gameDays >= 100 || !j.villageLost) &&
      (maxSeasonedSubs >= 2 || maxActiveSubs >= 3 || maxSeasonedPeer >= 2 ||
       (closest && closest.road === 'belong' && closest.deficit <= 1))) {
    cls = 'b-throughput';
    clsWhy = 'maxSeasonedSubs ' + maxSeasonedSubs + ' maxActiveSubs ' + maxActiveSubs +
      ' maxSeasonedPeer ' + maxSeasonedPeer;
  } else { cls = 'residual'; clsWhy = 'maxActiveAny ' + maxActiveAny + ' gameDays ' + j.gameDays; }
  // Voice flag (d): non-stager, binding period existed, zero
  // shortfall-naming lines.
  const bindingDays = gates.filter(g => g.gate.startsWith('no-polity')).length;
  const voiceBlank = nonStaging && bindingDays > 0 && voiceLines.length === 0;
  const deaths = j.deaths || [];
  return { seed: j.seed, leg: j.leg, days: j.days, gameDays: j.gameDays,
    endReason: j.endReason, won: !!j.won, villageLost: !!j.villageLost,
    maxWave: j.maxWave, stagedCalls, answers, nationalEver,
    nationalDays: daily.filter(d => d.nationalLive).length,
    firstPolityDay: firstPolity ? firstPolity.day : null,
    firstStagedDay: firstStaged ? firstStaged.day : null,
    stagedShape: firstStaged && firstStaged.pendingNational ? firstStaged.pendingNational.shape : null,
    networkLiveDay: networkDay != null ? networkDay : null,
    endRank: last.scaleRank || null, standingEnd: last.standing != null ? last.standing : null,
    gateCounts, stallDays, closest,
    nearMissHorizon: lastGate ? { day: lastGate.day, gate: lastGate.gate,
      closest: lastGate.closest, roads: lastGate.roads } : null,
    maxActiveSubs, maxSeasonedSubs, maxActiveAny, maxSeasonedPeer,
    cls, clsWhy, voiceBlank, voiceLineCount: voiceLines.length,
    voiceLines: voiceLines.slice(0, 6),
    waitingEver: daily.some(d => d.pg && d.pg.tableWaiting),
    announcedEver: daily.some(d => d.pg && d.pg.tableAnnounced),
    satEver: daily.some(d => d.pg && d.pg.tableDone) || !!j.tableDone,
    seatEnd: last.seat ? last.seat.seat : null,
    livingEnd: last.living != null ? last.living : null,
    pantryEnd: last.pantryKcal != null ? last.pantryKcal : null,
    deaths: deaths.length,
    starv: deaths.filter(d => /starv/i.test(String(d.cause || ''))).length,
    errors: (j.instrumentErrors || []).length,
    sayCount: j.sayCount, saysKept: (j.says || []).length };
}
function verdict(rows) {
  const nonStagers = rows.filter(r => r.stagedCalls === 0);
  const classified = nonStagers.filter(r =>
    r.cls !== 'residual' && r.nearMissHorizon && Object.keys(r.gateCounts).length);
  return { n: rows.length, staged: rows.length - nonStagers.length,
    nonStagers: nonStagers.map(r => r.seed),
    classified: classified.length,
    diagGo: rows.every(r => r.errors === 0) &&
      classified.length === nonStagers.length };
}
function summarize(rows) {
  const med = a => { const s = a.slice().sort((x, y) => x - y);
    return s.length ? s[Math.floor(s.length / 2)] : null; };
  const stagers = rows.filter(r => r.stagedCalls > 0);
  const non = rows.filter(r => r.stagedCalls === 0);
  return { seeds: rows.map(r => r.seed),
    staged: stagers.length, answered: rows.filter(r => r.answers > 0).length,
    national: rows.filter(r => r.nationalEver).length,
    tableOffered: rows.filter(r => r.waitingEver && r.announcedEver).length,
    sat: rows.filter(r => r.satEver).length,
    wins: rows.filter(r => r.won).length,
    wave4Unlocked: rows.filter(r => r.maxWave >= 4).length,
    wave5Unlocked: rows.filter(r => r.maxWave >= 5).length,
    medianGameDays: med(rows.map(r => r.gameDays)),
    medianGameDaysStagers: med(stagers.map(r => r.gameDays)),
    medianGameDaysNonStagers: med(non.map(r => r.gameDays)),
    villageLost: rows.filter(r => r.villageLost).length,
    deaths: rows.reduce((t, r) => t + r.deaths, 0),
    starv: rows.reduce((t, r) => t + r.starv, 0),
    classes: rows.reduce((m, r) => (m[r.cls] = (m[r.cls] || 0) + 1, m), {}) };
}
if (require.main === module) {
  const seeds = process.argv[2] ? process.argv[2].split(',').map(Number) : SEEDS;
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-05', 'perseed-seasoning-a');
  const rows = seeds.map(seed => {
    const f = path.join(dir, 'seasoning-census-s' + seed + '.json');
    return classifySeed(JSON.parse(fs.readFileSync(f, 'utf8')));
  });
  const out = { rows, summary: summarize(rows), verdict: verdict(rows) };
  const outF = path.join(__dirname, '..', 'evidence', '2026-12-05', 'seasoning-summary.json');
  fs.writeFileSync(outF, JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ summary: out.summary, verdict: out.verdict }, null, 2));
  for (const r of rows) console.log(r.seed, r.cls, 'staged', r.stagedCalls,
    'nat', r.nationalDays, 'net', r.networkLiveDay, 'polity', r.firstPolityDay,
    'gates', JSON.stringify(r.gateCounts),
    'closest', r.closest ? (r.closest.road + ' d' + r.closest.day +
      ' def' + r.closest.deficit + ' short' + r.closest.shortfall) : null,
    'voiceBlank', r.voiceBlank, 'end', r.endReason, r.gameDays,
    'deaths', r.deaths, 'err', r.errors);
}
module.exports = { SEEDS, roadDistances, closestRoad, bindingGate, classifySeed, verdict, summarize, VOICE_RE };
