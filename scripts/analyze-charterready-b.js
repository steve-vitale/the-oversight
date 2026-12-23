// analyze-charterready-b.js — charter-ready / third seasoned
// bond conversion census (arm sim-charterready-b). Bars and
// taxonomy frozen in
// evidence/2026-12-18/sim-charterready-b-prereg.md (391041e61,
// before analysis). Census of existing corpora only; no sims,
// no src/js. Usage:
//   node scripts/analyze-charterready-b.js [outJson]
//   node scripts/analyze-charterready-b.js --selftest
'use strict';
const path = require('path');
const fs = require('fs');
const W = require(path.join(__dirname, 'wave5gate-analyze-20261212'));

const CLASSES = ['ready', 'three-seasoned-unsealed',
  'three-bonds-unseasoned', 'proposal-declined',
  'eligible-no-proposal', 'candidate-opinion-short',
  'no-candidate', 'other'];
const REGIONAL_PLUS = ['regional', 'national', 'global'];

function rowsOf(j) {
  const sitOk = (j.sitAttempts || []).find(a => a.ret && a.ret.ok) || null;
  const endDay = sitOk ? sitOk.day : j.gameDays;
  const byDay = new Map();
  for (const d of (j.daily || []).slice().sort((a, b) => a.day - b.day))
    if (!byDay.has(d.day)) byDay.set(d.day, d);
  const rows = [...byDay.values()].sort((a, b) => a.day - b.day)
    .filter(d => d.day <= endDay);
  return { rows, endDay, sitDay: sitOk ? sitOk.day : null };
}

function classify(j) {
  const { rows, endDay, sitDay } = rowsOf(j);
  const tradeRows = rows.filter(d => d.trade);
  // Raw (non-deduped) rows replicate the opinionwarm analyzer's
  // counting exactly, for the prereg recount cross-check; the
  // census itself uses deduped days (1 duplicate census row per
  // seed-leg in the opinionwarm corpus).
  const rawTradeRows = (j.daily || [])
    .filter(d => d.day <= endDay && d.trade);
  const raw = {
    seasonedDays: rawTradeRows.reduce((t, d) => t + (d.trade.seasoned || 0), 0),
    charterReadyDays: rawTradeRows.filter(d => d.trade.charterReady).length,
    eligibleDays: rawTradeRows.filter(d =>
      d.trade.eligible && d.trade.eligible.length).length,
    duplicateTradeRows: rawTradeRows.length - tradeRows.length,
  };
  const ctx = j.ctx || {};
  const log = ctx.tradePeerLog || [];
  const cwLog = ctx.courtWarmLog || [];
  const r = {
    seed: j.seed, leg: j.leg, corpus: j._corpus || null,
    gameDays: j.gameDays, endDay, sitDay,
    won: !!j.won, lost: !!j.villageLost, endReason: j.endReason || null,
    errors: (j.instrumentErrors || []).length, flags: j.flags || null,
    tradeCensusDays: tradeRows.length,
    villagesField: tradeRows.some(d => Array.isArray(d.trade.villages)),
    class: null, subcause: null, detail: {},
  };
  if (!tradeRows.length) { r.detail.unclassified = 'no-trade-rows'; return r; }

  // --- recounts from daily rows (cross-checked, not trusted) ---
  let maxBonds = 0, maxSeasoned = 0, seasonedDays = 0,
    charterReadyDays = 0, eligibleDays = 0, charteredDays = 0,
    readyMismatch = 0, seasonedMismatch = 0, bondsMismatch = 0;
  const bondMap = new Map(); // other@day -> timeline
  for (const d of tradeRows) {
    const t = d.trade;
    maxBonds = Math.max(maxBonds, t.bonds || 0);
    maxSeasoned = Math.max(maxSeasoned, t.seasoned || 0);
    seasonedDays += t.seasoned || 0;
    if (t.charterReady) charterReadyDays++;
    if (t.chartered > 0) charteredDays++;
    if (t.eligible && t.eligible.length) eligibleDays++;
    const readyRecount = !!(t.charter && t.charter.ready);
    if (readyRecount !== !!t.charterReady) readyMismatch++;
    const bl = t.bondList || [];
    if (bl.length !== (t.bonds || 0)) bondsMismatch++;
    if (bl.filter(b => b.seasoned).length !== (t.seasoned || 0))
      seasonedMismatch++;
    for (const b of bl) {
      const k = b.other + '@' + b.day;
      if (!bondMap.has(k)) bondMap.set(k, {
        other: b.other, formedDay: b.day, seasonedDay: null,
        trustAtSeasoning: null, opinionAtSeasoning: null,
        lastDay: d.day, lastTrust: b.trust, lastAge: b.age,
        charteredEver: false, presentAtEnd: false,
      });
      const bt = bondMap.get(k);
      bt.lastDay = d.day; bt.lastTrust = b.trust; bt.lastAge = b.age;
      if (b.chartered) bt.charteredEver = true;
      if (b.seasoned && bt.seasonedDay == null) {
        bt.seasonedDay = d.day; bt.trustAtSeasoning = b.trust;
        const v = (t.villages || []).find(v2 => v2.id === b.other);
        bt.opinionAtSeasoning = v ? v.opinion : null;
      }
    }
  }
  const lastTrade = tradeRows[tradeRows.length - 1].trade;
  for (const bt of bondMap.values())
    bt.presentAtEnd = (lastTrade.bondList || [])
      .some(b => b.other === bt.other && b.day === bt.formedDay);
  const bonds = [...bondMap.values()]
    .sort((a, b) => a.formedDay - b.formedDay);
  const lastBondDay = bonds.length ? bonds[bonds.length - 1].formedDay : null;

  // --- scale / gate timing ---
  const firstDay = pred => {
    const d = rows.find(pred); return d ? d.day : null;
  };
  const gateOpen = d => d.trade &&
    ((d.trade.leadLinks || 0) >= 2 || REGIONAL_PLUS.includes(d.trade.rank));
  const afterBond = d => lastBondDay == null || d.day > lastBondDay;

  // --- village fates (villages field; absent in chartercourt) ---
  const fates = {};
  for (const d of tradeRows) {
    for (const v of (d.trade.villages || [])) {
      const f = fates[v.id] || (fates[v.id] = {
        id: v.id, name: v.name, firstKnownDay: null,
        firstOpinion10Day: null, firstWarmKnownUnlinkedDay: null,
        maxOpinionKnownUnlinked: null, linkedDay: null,
        linkedKind: null, courtedTrips: 0, courtedArrived: 0,
        endOpinion: null, endKnown: null, endLinked: null,
      });
      f.name = v.name || f.name;
      if (v.known && f.firstKnownDay == null) f.firstKnownDay = d.day;
      if ((v.opinion || 0) >= 10 && f.firstOpinion10Day == null)
        f.firstOpinion10Day = d.day;
      if (v.known && !v.linked) {
        if (f.maxOpinionKnownUnlinked == null ||
            v.opinion > f.maxOpinionKnownUnlinked)
          f.maxOpinionKnownUnlinked = v.opinion;
        if ((v.opinion || 0) >= 10 &&
            f.firstWarmKnownUnlinkedDay == null)
          f.firstWarmKnownUnlinkedDay = d.day;
      }
      f.endOpinion = v.opinion; f.endKnown = !!v.known;
      f.endLinked = !!v.linked;
    }
    for (const l of (d.links || [])) {
      if (!l.other || l.status !== 'active') continue;
      const f = fates[l.other] || (fates[l.other] = {
        id: l.other, name: l.other, firstKnownDay: null,
        firstOpinion10Day: null, firstWarmKnownUnlinkedDay: null,
        maxOpinionKnownUnlinked: null, linkedDay: null,
        linkedKind: null, courtedTrips: 0, courtedArrived: 0,
        endOpinion: null, endKnown: null, endLinked: null,
      });
      if (f.linkedDay == null) {
        f.linkedDay = d.day - (l.age || 0);
        f.linkedKind = l.kind === 'trade' ? 'trade'
          : l.kind === 'covenant' ? 'covenant'
          : l.primary === 'haven' ? 'lead'
          : l.primary ? 'belong' : 'other';
      }
    }
  }
  for (const e of cwLog) {
    const f = fates[e.id];
    if (f) { f.courtedTrips++; if (e.arrived) f.courtedArrived++; }
  }

  // --- candidate pool on gate-open days after last bond ---
  const gateRowsAfter = tradeRows.filter(d => gateOpen(d) && afterBond(d));
  let candDays = 0, maxKnownUnlinked = 0, bestCand = null;
  for (const d of gateRowsAfter) {
    const cands = (d.trade.villages || [])
      .filter(v => v.known && !v.linked);
    if (cands.length) candDays++;
    maxKnownUnlinked = Math.max(maxKnownUnlinked, cands.length);
    for (const v of cands)
      if (!bestCand || v.opinion > bestCand.opinion)
        bestCand = { id: v.id, name: v.name, opinion: v.opinion, day: d.day };
  }
  const eligibleAfter = tradeRows.filter(d =>
    afterBond(d) && d.trade.eligible && d.trade.eligible.length);
  const proposalsAfterBond = log.filter(p =>
    lastBondDay == null || p.day > lastBondDay);
  const lastProposal = log.length ? log[log.length - 1] : null;
  const bondAfterProposal = lastProposal && bonds.some(b =>
    b.formedDay > lastProposal.day ||
    (b.other === lastProposal.id && b.formedDay >= lastProposal.day));

  Object.assign(r, {
    maxBonds, maxSeasoned, seasonedDays, charterReadyDays,
    eligibleDays, charteredDays, bondsFormed: bonds.length,
    readyMismatch, seasonedMismatch, bondsMismatch,
    bonds, lastBondDay,
    proposals: log.length,
    proposalOutcomes: log.map(p => p.outcome),
    proposalLog: log,
    firstLead2Day: firstDay(d => d.trade && (d.trade.leadLinks || 0) >= 2),
    firstRegionalDay: firstDay(d => REGIONAL_PLUS.includes(d.scaleRank)),
    firstNationalDay: firstDay(d => d.nationalLive),
    gateOpenDaysAfterBond: gateRowsAfter.length,
    candidateDaysAfterBond: candDays,
    maxKnownUnlinkedAfterBond: maxKnownUnlinked,
    bestCandidateAfterBond: bestCand,
    eligibleDaysAfterBond: eligibleAfter.length,
    firstEligibleAfterBondDay: eligibleAfter.length
      ? eligibleAfter[0].day : null,
    villages: Object.values(fates),
    distinctVillages: Object.keys(fates).length,
    courtWarmTrips: cwLog.length,
    courtWarmArrived: cwLog.filter(e => e.arrived).length,
    courtWarmTargets: [...new Set(cwLog.map(e => e.id))],
    raw,
  });

  // --- sense lines (verbatim samples) ---
  const says = j.says || [];
  const pick = re => says.filter(s => re.test(s.line));
  r.sense = {
    charterRoadLines: pick(/charter road/i).length,
    charterRoadSample: pick(/charter road/i).slice(0, 2),
    bondLines: pick(/CHARTER with|Three bonds/i).slice(0, 3),
    declineLines: pick(/declines the charter/i).slice(0, 2),
    regardLines: pick(/regard for Haven warms/i).length,
  };

  // --- frozen taxonomy, deepest blocker, in prereg order ---
  if (charterReadyDays > 0) {
    r.class = 'ready';
  } else if (maxSeasoned >= 3) {
    r.class = 'three-seasoned-unsealed';
    r.subcause = charteredDays > 0 ? 'chartered-but-scale-short'
      : 'never-chartered';
    r.detail = { firstNationalDay: r.firstNationalDay, sitDay,
      polityShapes: [...new Set(rows.map(d =>
        d.polity && d.polity.shape).filter(Boolean))] };
  } else if (maxBonds >= 3) {
    r.class = 'three-bonds-unseasoned';
    const un = bonds.filter(b => b.seasonedDay == null);
    r.subcause = un.map(b => !b.presentAtEnd ? 'bond-lost'
      : (b.lastAge != null && b.lastAge < 30) ? 'age<30-at-end'
      : 'trust<40-at-age>=30').join('+') || 'seasoned-not-simultaneous';
    r.detail = { unseasoned: un.map(b => b.other) };
  } else if (lastProposal && lastProposal.outcome !== 'link' &&
             !bondAfterProposal) {
    r.class = 'proposal-declined';
    r.subcause = lastProposal.outcome === 'counter'
      ? 'counter-unresolved' : 'declined';
    r.detail = { proposal: lastProposal };
  } else if (eligibleAfter.length &&
             !log.some(p => p.day >= eligibleAfter[0].day)) {
    r.class = 'eligible-no-proposal';
    const d0 = eligibleAfter[0];
    r.subcause = d0.trade.pendingCounter ? 'pending-counter'
      : (lastProposal && d0.day - lastProposal.day < 7)
        ? 'throttle-window'
        : (sitDay != null && sitDay - d0.day <= 7) ? 'sat-before-ask'
        : 'unexplained-named';
    r.detail = { firstEligibleDay: d0.day,
      eligiblePeers: d0.trade.eligible, sitDay };
  } else if (r.villagesField && candDays > 0) {
    r.class = 'candidate-opinion-short';
    const f = bestCand ? fates[bestCand.id] : null;
    r.subcause = f && f.linkedKind === 'lead' ? 'best-candidate-lead-absorbed'
      : f && f.linkedDay != null ? 'best-candidate-linked-' + f.linkedKind
      : 'best-candidate-still-unlinked';
    r.detail = { bestCandidate: bestCand,
      bestCandidateFate: f || null };
  } else if (!r.villagesField && gateRowsAfter.length) {
    r.class = 'no-candidate';
    r.subcause = 'candidate-unobserved';
  } else if (!gateRowsAfter.length) {
    r.class = 'no-candidate';
    r.subcause = (j.villageLost && r.firstLead2Day == null &&
      r.firstRegionalDay == null) ? 'lost-early' : 'gate-never-open-after-bond';
    r.detail = { firstLead2Day: r.firstLead2Day,
      firstRegionalDay: r.firstRegionalDay, lastBondDay };
  } else {
    r.class = 'no-candidate';
    const knownMax = Math.max(0, ...gateRowsAfter.map(d =>
      (d.trade.villages || []).filter(v => v.known).length));
    r.subcause = knownMax === 0 ? 'none-known' : 'absorbed';
    r.detail = { knownMaxOnGateDays: knownMax,
      gateOpenDaysAfterBond: gateRowsAfter.length };
  }
  return r;
}

function residual(rows) {
  return rows.filter(r => !r.class || r.class === 'other' &&
    !(r.subcause || r.detail.named)).length;
}

function actionable(treatmentRows) {
  const counts = {};
  for (const c of CLASSES) counts[c] = 0;
  for (const r of treatmentRows) if (r.class) counts[r.class]++;
  const denom = treatmentRows.filter(r => r.maxSeasoned >= 2).length;
  const out = {};
  for (const c of CLASSES) {
    if (c === 'ready' || c === 'other') continue;
    const inDenom = treatmentRows
      .filter(r => r.maxSeasoned >= 2 && r.class === c).length;
    out[c] = {
      count: counts[c], denomSeasoned2: denom, inDenom,
      shareOfDenom: denom ? +(inDenom / denom).toFixed(3) : null,
      actionable: counts[c] >= 5 ||
        (denom > 0 && inDenom / denom >= 0.4),
    };
  }
  return { counts, denomSeasoned2: denom, byClass: out,
    anyActionable: Object.values(out).some(v => v.actionable) };
}

const CORPORA = [
  { name: 'opinionwarm-b', dir: 'evidence/2026-12-18/perseed-opinionwarm-b',
    prefix: 'opinionwarm-b', seeds: range(269201, 269216),
    flags: leg => ({ tradepeer: '1', chartercourt: '1', courtwarm: '1',
      opinionwarm: leg === 'treatment' ? '1' : null }) },
  { name: 'chartercourt-b', dir: 'evidence/2026-12-12/perseed-chartercourt-b',
    prefix: 'chartercourt-b', seeds: range(250101, 250108),
    flags: leg => ({ tradepeer: '1',
      chartercourt: leg === 'treatment' ? '1' : null }) },
  { name: 'courtwarm-b', dir: 'evidence/2026-12-12/perseed-courtwarm-b',
    prefix: 'courtwarm-b', seeds: range(254101, 254108),
    flags: leg => ({ tradepeer: '1', chartercourt: '1',
      courtwarm: leg === 'treatment' ? '1' : null }) },
];
function range(a, b) { const o = []; for (let i = a; i <= b; i++) o.push(i); return o; }

function loadCorpus(repo, spec) {
  const out = { name: spec.name, legs: {} };
  for (const leg of ['control', 'treatment']) {
    const rows = [], wallRows = [];
    let fileMismatch = 0, flagsOk = true;
    for (const seed of spec.seeds) {
      const p = path.join(repo, spec.dir,
        `${spec.prefix}-${leg}-s${seed}.json`);
      const j = require('./lib/maybe-gz').readJson(p); // raw seeds gzipped in place (f1871449bf)
      j._corpus = spec.name;
      if (j.seed !== seed || j.leg !== leg) fileMismatch++;
      const want = spec.flags(leg);
      for (const [k, v] of Object.entries(want))
        if ((j.flags || {})[k] !== v) flagsOk = false;
      rows.push(classify(j));
      wallRows.push(W.classifySeed(j));
    }
    const counts = {};
    for (const c of CLASSES) counts[c] = 0;
    for (const r of rows) if (r.class) counts[r.class]++;
    const sub = {};
    for (const r of rows) {
      const k = r.class + '/' + (r.subcause || '-');
      sub[k] = (sub[k] || 0) + 1;
    }
    const sum = k => rows.reduce((s, r) => s + (r[k] || 0), 0);
    const wall = W.pooled(wallRows);
    out.legs[leg] = {
      n: rows.length, fileMismatch, flagsOk,
      errors: sum('errors'), residual: residual(rows),
      classCounts: counts, subcauses: sub,
      bondsFormed: sum('bondsFormed'), proposals: sum('proposals'),
      seasonedDays: sum('seasonedDays'),
      charterReadyDays: sum('charterReadyDays'),
      eligibleDays: sum('eligibleDays'),
      rawSeasonedDays: rows.reduce((s, r) => s + r.raw.seasonedDays, 0),
      rawCharterReadyDays: rows.reduce((s, r) => s + r.raw.charterReadyDays, 0),
      rawEligibleDays: rows.reduce((s, r) => s + r.raw.eligibleDays, 0),
      duplicateTradeRows: rows.reduce((s, r) => s + r.raw.duplicateTradeRows, 0),
      charteredDays: sum('charteredDays'),
      seedsMaxBonds3: rows.filter(r => r.maxBonds >= 3).length,
      seedsMaxSeasoned2: rows.filter(r => r.maxSeasoned >= 2).length,
      seedsMaxSeasoned3: rows.filter(r => r.maxSeasoned >= 3).length,
      maxBondsList: rows.map(r => r.maxBonds),
      maxSeasonedList: rows.map(r => r.maxSeasoned),
      readyMismatch: sum('readyMismatch'),
      seasonedMismatch: sum('seasonedMismatch'),
      bondsMismatch: sum('bondsMismatch'),
      derived: (() => {
      const warm = rows.flatMap(r => r.villages
        .filter(v => v.firstWarmKnownUnlinkedDay != null)
        .map(v => ({ seed: r.seed, name: v.name,
          warmDay: v.firstWarmKnownUnlinkedDay,
          lead2Day: r.firstLead2Day, linkedKind: v.linkedKind,
          linkedDay: v.linkedDay })));
      const leadDays = rows.flatMap(r => r.villages
        .filter(v => v.linkedKind === 'lead').map(v => v.linkedDay))
        .sort((x, y) => x - y);
      return {
        warmFires: warm,
        warmSeeds: new Set(warm.map(w => w.seed)).size,
        warmBeforeGate: warm.filter(w =>
          w.warmDay < (w.lead2Day == null ? 1e9 : w.lead2Day)).length,
        warmLeadAbsorbed: warm.filter(w => w.linkedKind === 'lead').length,
        warmTradeBonded: warm.filter(w => w.linkedKind === 'trade').length,
        leadLinks: leadDays.length,
        leadLinkDayMedian: leadDays.length
          ? leadDays[Math.floor(leadDays.length / 2)] : null,
        bondSeasoningLags: rows.flatMap(r => r.bonds
          .filter(b => b.seasonedDay != null)
          .map(b => b.seasonedDay - b.formedDay)),
        distinctVillagesList: rows.map(r => r.distinctVillages),
        bestCandidateOpinions: rows.map(r =>
          r.bestCandidateAfterBond ? r.bestCandidateAfterBond.opinion : null),
        charterRoadLines: rows.reduce((t, r) =>
          t + r.sense.charterRoadLines, 0),
      };
    })(),
    wall: { national: wall.national, sat: wall.sat,
        fullEver: wall.fullEver, wins: wall.wins, wave4: wall.wave4,
        wave5Unlocked: wall.wave5,
        wave5Faced: wallRows.filter(r => r.facedEver > 0).length,
        medianGameDays: wall.medianGameDays, lost: wall.lost,
        personDeaths: wall.personDeaths,
        peopleCauses: wall.peopleCauses },
      rows,
    };
  }
  return out;
}

function main() {
  const repo = path.join(__dirname, '..');
  const corpora = CORPORA.map(spec => loadCorpus(repo, spec));
  const primary = corpora[0];
  const act = actionable(primary.legs.treatment.rows);
  // Recount vs opinionwarm pooled totals quoted in prereg.
  const recount = {
    seasonedDays: [primary.legs.control.rawSeasonedDays,
      primary.legs.treatment.rawSeasonedDays],
    charterReadyDays: [primary.legs.control.rawCharterReadyDays,
      primary.legs.treatment.rawCharterReadyDays],
    eligibleDays: [primary.legs.control.rawEligibleDays,
      primary.legs.treatment.rawEligibleDays],
    dedupedSeasonedDays: [primary.legs.control.seasonedDays,
      primary.legs.treatment.seasonedDays],
    duplicateTradeRows: [primary.legs.control.duplicateTradeRows,
      primary.legs.treatment.duplicateTradeRows],
    bondsFormed: [primary.legs.control.bondsFormed,
      primary.legs.treatment.bondsFormed],
    expected: { seasonedDays: [58, 215], charterReadyDays: [0, 0],
      eligibleDays: [7, 2], bondsFormed: [6, 5] },
  };
  recount.match = JSON.stringify(
    [recount.seasonedDays, recount.charterReadyDays,
     recount.eligibleDays, recount.bondsFormed]) ===
    JSON.stringify([recount.expected.seasonedDays,
      recount.expected.charterReadyDays,
      recount.expected.eligibleDays, recount.expected.bondsFormed]);
  const gate = corpora.every(c => ['control', 'treatment'].every(leg => {
    const L = c.legs[leg];
    return L.fileMismatch === 0 && L.flagsOk && L.errors === 0 &&
      L.residual === 0 && L.readyMismatch === 0 &&
      L.seasonedMismatch === 0 && L.bondsMismatch === 0;
  })) && recount.match;
  const out = { arm: 'sim-charterready-b', gate, recount,
    actionable: act, corpora };
  const outPath = process.argv[2] || path.join(repo, 'evidence',
    '2026-12-18', 'charterready-b-analysis.json');
  fs.writeFileSync(outPath, JSON.stringify(out, null, 1) + '\n');
  for (const c of corpora) for (const leg of ['control', 'treatment']) {
    const L = c.legs[leg];
    console.log(c.name, leg, 'n=' + L.n, 'classes',
      JSON.stringify(L.classCounts), 'sub', JSON.stringify(L.subcauses),
      'bonds', L.bondsFormed, 'seasonedDays', L.seasonedDays,
      'readyDays', L.charterReadyDays, 'eligibleDays', L.eligibleDays,
      'maxBonds', JSON.stringify(L.maxBondsList),
      'maxSeasoned', JSON.stringify(L.maxSeasonedList),
      'wall', JSON.stringify({ ...L.wall, peopleCauses: undefined }));
  }
  console.log('recount', JSON.stringify(recount));
  console.log('actionable', JSON.stringify(act));
  console.log('gate', gate, '->', outPath);
  if (!gate) process.exitCode = 1;
}

// --- selftest: synthetic rows, every class + broken controls ---
function synth(over) {
  const day = (d, trade, extra) => Object.assign({
    day: d, scaleRank: (trade && trade.rank) || 'village',
    nationalLive: !!(trade && trade.rank === 'national'),
    links: [], polity: null, trade,
  }, extra || {});
  const tr = (o) => Object.assign({
    rank: 'village', villages: [], bonds: 0, bondList: [],
    seasoned: 0, chartered: 0, eligible: [], eligibleBonds: 0,
    charterReady: false,
    charter: { ready: false, reason: 'no-sealed-charter', charteredLinks: 0 },
    known: 0, maxOpinion: 0, leadLinks: 0, pendingCounter: null,
  }, o || {});
  const bond = (other, formed, seasoned, trust, age, chartered) => ({
    a: 'haven', b: other, other, day: formed, age: age || 40,
    trust: trust == null ? 50 : trust,
    chartered: !!chartered, seasoned: !!seasoned });
  const base = { seed: 1, leg: 'treatment', gameDays: 90,
    won: true, villageLost: false, endReason: 'won', flags: {},
    ctx: { tradePeerLog: [], courtWarmLog: [] }, says: [],
    sitAttempts: [{ day: 90, ret: { ok: true } }],
    instrumentErrors: [], daily: [] };
  return { day, tr, bond, base, j: Object.assign(base, over || {}) };
}
function selftest() {
  const assert = require('assert');
  let n = 0;
  const ok = (name, f) => { f(); n++; console.log('ok ' + n + ' - ' + name); };
  ok('ready class', () => {
    const s = synth(); const b = s.bond('village_0', 10, true, 60, 80, true);
    s.j.daily = [s.day(90, s.tr({ rank: 'national', bonds: 1,
      bondList: [b], seasoned: 1, chartered: 1, charterReady: true,
      charter: { ready: true, reason: 'ready', charteredLinks: 1 },
      leadLinks: 3 }))];
    const r = classify(s.j);
    assert.strictEqual(r.class, 'ready');
    assert.strictEqual(r.charterReadyDays, 1);
  });
  ok('three-seasoned-unsealed', () => {
    const s = synth();
    const bl = [0, 1, 2].map(i => s.bond('village_' + i, 10 + i, true));
    s.j.daily = [s.day(90, s.tr({ rank: 'national', bonds: 3,
      bondList: bl, seasoned: 3, leadLinks: 0 }))];
    const r = classify(s.j);
    assert.strictEqual(r.class, 'three-seasoned-unsealed');
    assert.strictEqual(r.subcause, 'never-chartered');
  });
  ok('three-bonds-unseasoned age', () => {
    const s = synth();
    const bl = [s.bond('village_0', 10, true), s.bond('village_1', 12, true),
      s.bond('village_2', 80, false, 30, 10)];
    s.j.daily = [s.day(90, s.tr({ bonds: 3, bondList: bl, seasoned: 2 }))];
    const r = classify(s.j);
    assert.strictEqual(r.class, 'three-bonds-unseasoned');
    assert.strictEqual(r.subcause, 'age<30-at-end');
  });
  ok('proposal-declined beats eligible', () => {
    const s = synth();
    s.j.ctx.tradePeerLog = [{ day: 20, id: 'village_1', name: 'B',
      opinion: 11, bonds: 1, outcome: 'declined', rank: 'village',
      leadLinks: 2, early: true }];
    const bl = [s.bond('village_0', 14, true)];
    s.j.daily = [s.day(19, s.tr({ bonds: 1, bondList: bl, leadLinks: 2,
      eligible: [{ id: 'village_1', name: 'B', opinion: 11 }] })),
      s.day(90, s.tr({ bonds: 1, bondList: bl, seasoned: 1, leadLinks: 3 }))];
    assert.strictEqual(classify(s.j).class, 'proposal-declined');
  });
  ok('eligible-no-proposal', () => {
    const s = synth();
    s.j.daily = [s.day(50, s.tr({ leadLinks: 2,
      eligible: [{ id: 'village_1', name: 'B', opinion: 12 }] })),
      s.day(90, s.tr({ leadLinks: 3 }))];
    const r = classify(s.j);
    assert.strictEqual(r.class, 'eligible-no-proposal');
    assert.strictEqual(r.subcause, 'unexplained-named');
  });
  ok('candidate-opinion-short + absorbed fate', () => {
    const s = synth();
    const bl = [s.bond('village_0', 14, true)];
    const villages = [
      { id: 'village_0', name: 'A', opinion: 13, trust: 20, known: true, linked: true },
      { id: 'village_1', name: 'B', opinion: 4, trust: 0, known: true, linked: false }];
    s.j.daily = [s.day(30, s.tr({ bonds: 1, bondList: bl, leadLinks: 2,
      villages })),
      s.day(90, s.tr({ bonds: 1, bondList: bl, seasoned: 1, leadLinks: 3,
        villages: villages.map(v => ({ ...v, linked: true })) }),
        { links: [{ other: 'village_1', kind: null, primary: 'haven',
          subordinate: 'village_1', status: 'active', age: 50,
          trust: 60, seasoned: true }] })];
    const r = classify(s.j);
    assert.strictEqual(r.class, 'candidate-opinion-short');
    assert.strictEqual(r.subcause, 'best-candidate-lead-absorbed');
    assert.strictEqual(r.bestCandidateAfterBond.opinion, 4);
  });
  ok('no-candidate absorbed / gate-never-open / unobserved', () => {
    const s = synth();
    const villages = [{ id: 'village_0', name: 'A', opinion: 13,
      trust: 0, known: true, linked: true }];
    s.j.daily = [s.day(90, s.tr({ leadLinks: 3, villages }))];
    let r = classify(s.j);
    assert.strictEqual(r.class + '/' + r.subcause, 'no-candidate/absorbed');
    const s2 = synth();
    s2.j.daily = [s2.day(90, s2.tr({ leadLinks: 1, villages: [] }))];
    r = classify(s2.j);
    assert.strictEqual(r.subcause, 'gate-never-open-after-bond');
    const s3 = synth();
    const t3 = s3.tr({ leadLinks: 3 }); delete t3.villages;
    s3.j.daily = [s3.day(90, t3)];
    r = classify(s3.j);
    assert.strictEqual(r.subcause, 'candidate-unobserved');
  });
  ok('broken control: no trade rows trips residual', () => {
    const s = synth(); s.j.daily = [{ day: 2, scaleRank: 'village' }];
    const r = classify(s.j);
    assert.strictEqual(r.class, null);
    assert.strictEqual(residual([r]), 1);
  });
  ok('broken control: doctored charterReady recount caught', () => {
    const s = synth();
    s.j.daily = [s.day(90, s.tr({ charterReady: true,
      charter: { ready: false, reason: 'no-sealed-charter',
        charteredLinks: 0 } }))];
    const r = classify(s.j);
    assert.strictEqual(r.readyMismatch, 1);
  });
  ok('actionable bar arithmetic', () => {
    const mk = (cls, ms) => ({ class: cls, maxSeasoned: ms });
    let a = actionable([mk('no-candidate', 1), mk('no-candidate', 1),
      mk('no-candidate', 1), mk('no-candidate', 1), mk('ready', 3)]);
    assert.strictEqual(a.byClass['no-candidate'].actionable, false);
    a = actionable([...Array(5)].map(() => mk('no-candidate', 0)));
    assert.strictEqual(a.byClass['no-candidate'].actionable, true);
    a = actionable([mk('candidate-opinion-short', 2),
      mk('candidate-opinion-short', 2), mk('no-candidate', 2),
      mk('no-candidate', 2), mk('ready', 3)]);
    assert.strictEqual(
      a.byClass['candidate-opinion-short'].actionable, true); // 2/5=40%
    assert.strictEqual(a.denomSeasoned2, 5);
  });
  console.log('selftest ' + n + '/' + n + ' PASS');
}

if (require.main === module) {
  if (process.argv.includes('--selftest')) selftest();
  else main();
}
module.exports = { classify, residual, actionable, loadCorpus, CORPORA, CLASSES };
