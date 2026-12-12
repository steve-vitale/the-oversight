// analyze-acceptration-b.js — arm sim-acceptration-b analyzer
// (prereg evidence/2026-12-12/sim-acceptration-b-prereg.md S5).
// Judges paired control (TURNPICK=1 ENDFILLER=1 ACCEPTFLOOR=1
// ACCEPTRATION=0, unrationed floor) vs treatment (same +
// ACCEPTRATION=1) field
// corpora, census ON both legs: primary = consequential accepts
// restored (count/ratio/each-kind) with combo win retained
// (filler share, rarefied distinct, entropy), guardrails incl
// deaths <= +10%, wall both legs,
// validity, rolepick census (document only). Per-seed
// summarize/classify lineage is the secondlink-b analyzer
// (required, not copied).
// Usage: node scripts/analyze-acceptration-b.js --before <dir>[:<dir2>]
//   --after <dir>[:<dir2>] --seeds <csv> [--out <json>]
//   node scripts/analyze-acceptration-b.js --selftest
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.join(__dirname, '..');
const SL = require('./analyze-secondlink-b');

function argvVal(flag, dflt) {
  return process.argv.includes(flag) ? process.argv[process.argv.indexOf(flag) + 1] : dflt;
}
function loadLeg(dirArg, seeds) {
  const dirs = String(dirArg).split(':').map(d => path.isAbsolute(d) ? d : path.join(REPO, d));
  return seeds.map(seed => {
    for (const d of dirs) {
      const fp = path.join(d, 'acceptration-b-s' + seed + '-field.json');
      if (fs.existsSync(fp)) return JSON.parse(fs.readFileSync(fp, 'utf8'));
    }
    throw new Error('missing per-seed file for seed ' + seed + ' in ' + dirs.join(':'));
  });
}
function median(a) {
  const s = a.slice().sort((x, y) => x - y);
  if (!s.length) return null;
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
}
const LOST_REASONS = ['village-lost', 'village-dead', 'pop-zero'];
const PROPOSE_CHANNELS = ['proposeLink', 'proposeCovenant', 'proposeTrade'];
function isFormation(ev) {
  return (PROPOSE_CHANNELS.includes(ev.channel) ||
    ev.channel === 'formLink' || ev.channel === 'formPeerLink') &&
    ev.ret === 'formed-link';
}

// funnelPost(r, sum): talk funnel counts post-first, same
// post-first boundary as secondlink summarizeSeed (event order
// after first formation, formation cluster excluded).
function funnelPost(r, sum) {
  const events = Array.isArray(r.secondlinkEvents) ? r.secondlinkEvents : [];
  let firstFormIdx = -1;
  events.forEach((ev, i) => { if (firstFormIdx === -1 && isFormation(ev)) firstFormIdx = i; });
  const firstTarget = firstFormIdx !== -1 ? events[firstFormIdx].targetId : null;
  const isPost = (ev, i) => {
    if (firstFormIdx !== -1) {
      if (i <= firstFormIdx) return false;
      if (ev.day === sum.firstLinkDay && ev.channel !== 'npcLinkRaiseTick' &&
          ((ev.targetId && ev.targetId === firstTarget) ||
           ev.channel === 'ladderRewardLink' ||
           ev.channel === 'ladderGrantStageReward')) return false;
      return true;
    }
    return sum.firstLinkDay != null && ev.day > sum.firstLinkDay;
  };
  const f = { sittingsPost: 0, seatedRaisePost: 0, heldTurnsPost: 0,
    offersPost: 0, offerWithAcceptPost: 0, acceptTurnsPost: 0,
    declineTurnsPost: 0, seatedRaiseDaysPost: [], offerDaysPost: [] };
  events.forEach((ev, i) => {
    if (!isPost(ev, i)) return;
    if (ev.channel === 'talkOpen') {
      f.sittingsPost++;
      if (ev.pendingRaiseVillage) {
        f.seatedRaisePost++;
        if (!f.seatedRaiseDaysPost.includes(ev.day)) f.seatedRaiseDaysPost.push(ev.day);
      }
    } else if (ev.channel === 'convoTurn') {
      f.heldTurnsPost++;
      if (ev.choiceId === 'link:accept') f.acceptTurnsPost++;
      if (ev.choiceId === 'link:decline') f.declineTurnsPost++;
    } else if (ev.channel === 'convoOffer') {
      f.offersPost++;
      if ((ev.choiceIds || []).includes('link:accept')) {
        f.offerWithAcceptPost++;
        if (!f.offerDaysPost.includes(ev.day)) f.offerDaysPost.push(ev.day);
      }
    }
  });
  return f;
}

// classifyConversion(sum, funnel): frozen taxonomy (prereg S4).
function classifyConversion(sum, funnel) {
  if (!sum || !sum.censusRows) return 'residual-other';
  if (sum.firstLinkDay == null && sum.maxActiveLinks < 1) return 'no-first-link';
  if (sum.maxActiveLinks >= 2 || sum.secondLinkDay != null) return 'second-link-formed';
  if ((sum.raiseAcceptedPost || 0) > 0) return 'accepted-no-second';
  if ((funnel.offerWithAcceptPost || 0) > 0) return 'offered-not-picked';
  if ((funnel.seatedRaisePost || 0) > 0) return 'seated-ask-not-offered';
  if ((sum.raiseStagedPost || 0) > 0) return 'raiser-never-seated';
  return 'no-raises-staged';
}

// classifyTable(r): frozen table observation (prereg S3). Offered =
// any census row waiting/previewSeat; sat = done ever or policy
// sitverbSat>0; kind from ctx else last previewSeat at/before done.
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
function wall(rows, sums) {
  return {
    seeds: rows.length,
    national: rows.filter(r => r.scaleRank === 'national' || r.scaleRank === 'global').length,
    tableOffered: rows.filter(r => classifyTable(r).offered).length,
    tableSat: rows.filter(r => classifyTable(r).sat).length,
    tableFull: rows.filter(r => classifyTable(r).class === 'sat-full').length,
    tableLesser: rows.filter(r => classifyTable(r).class === 'sat-lesser').length,
    tableUnknownKind: rows.filter(r => classifyTable(r).class === 'sat-unknown-kind').length,
    wins: rows.filter(r => r.won).length,
    wave4: rows.filter(r => (r.maxWave || 1) >= 4).length,
    wave5: rows.filter(r => (r.maxWave || 1) >= 5).length,
    medianSurvival: median(rows.map(r => r.days || 0)),
    lost: rows.filter(r => LOST_REASONS.includes(r.endReason)).length,
    maxStanding: Math.max.apply(null, rows.map(r => r.standing || 0).concat([0])),
    maxActiveLinks: Math.max.apply(null, sums.map(s => s.maxActiveLinks || 0).concat([0])),
    deaths: rows.reduce((a, r) => a + (r.deaths || []).length, 0),
  };
}
function refusalMaxPerDay(r) {
  const byDay = {};
  for (const s of (r.sysSays || [])) {
    if (/don't have the body/.test(s.line || '')) byDay[s.day] = (byDay[s.day] || 0) + 1;
  }
  return Math.max.apply(null, Object.values(byDay).concat([0]));
}
function legSummary(rows) {
  return rows.map(r => {
    const sum = SL.summarizeSeed(r);
    const funnel = funnelPost(r, sum);
    return Object.assign({}, sum, funnel, {
      talkSummary: r.talkSummary || null,
      refusalMax: refusalMaxPerDay(r),
      // Coverage denominator is gameDays, not harness days
      // (prereg S8 amendment): census fires per game day;
      // contest/epilogue tail inflates harness days.
      coverageOk: sum.censusRows >= Math.max(1, (r.gameDays || r.days || 0) - 2) &&
        (() => { const ds = (r.secondlinkDaily || []).map(x => x.day);
          return ds.every((d, i) => i === 0 || d === ds[i - 1] + 1); })(),
    });
  });
}
// turnCensus(rows): convoTurn choiceId distribution (prereg S5 primary).
function turnCensus(rows) {
  const counts = {}; let total = 0;
  for (const r of rows) for (const ev of (r.secondlinkEvents || [])) {
    if (ev.channel !== 'convoTurn') continue;
    const id = ev.choiceId || '(null)'; counts[id] = (counts[id] || 0) + 1; total++;
  }
  const filler = (counts['recap'] || 0) + (counts['silence'] || 0) + (counts['menu:more'] || 0);
  let entropy = 0;
  for (const k of Object.keys(counts)) { const p = counts[k] / total; entropy -= p * Math.log2(p); }
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 12)
    .map(([id, n]) => ({ id, n, share: total ? +(n / total).toFixed(4) : 0 }));
  const rolepick = Object.entries(counts)
    .filter(([id]) => id.indexOf('party_rolepick') === 0)
    .map(([id, n]) => ({ id, n })).sort((a, b) => b.n - a.n);
  const rolepickTotal = rolepick.reduce((a, r) => a + r.n, 0);
  const partyRole = counts['party_role'] || 0;
  let sittings = 0;
  for (const r of rows) for (const ev of (r.secondlinkEvents || []))
    if (ev.channel === 'talkOpen') sittings++;
  const ends = rows.reduce((a, r) => a + ((r.talkSummary || {}).endfillerEnds || 0), 0);
  const guarded = rows.reduce((a, r) => a + ((r.talkSummary || {}).endfillerGuarded || 0), 0);
  const ACCEPT_KINDS = ['dlg:commit', 'betrayal:accept', 'secret:promise'];
  const COUNTER_KINDS = ['betrayal:decline', 'dlg:cant', 'secret:deflect', 'secret:silence'];
  const accepts = {}; ACCEPT_KINDS.forEach(k => { accepts[k] = counts[k] || 0; });
  const counterparts = {}; COUNTER_KINDS.forEach(k => { counterparts[k] = counts[k] || 0; });
  const acceptsTotal = ACCEPT_KINDS.reduce((a, k) => a + accepts[k], 0);
  const counterpartsTotal = COUNTER_KINDS.reduce((a, k) => a + counterparts[k], 0);
  return { total, distinct: Object.keys(counts).length, counts, filler,
    accepts, acceptsTotal, counterparts, counterpartsTotal,
    acceptRatio: (acceptsTotal + counterpartsTotal) ? acceptsTotal / (acceptsTotal + counterpartsTotal) : null,
    tradeYes: counts['trade_yes'] || 0, hawkerYes: counts['hawker_yes'] || 0,
    tradeNo: counts['trade_no'] || 0, hawkerNo: counts['hawker_no'] || 0,
    fillerShare: total ? filler / total : null,
    recap: counts['recap'] || 0, silence: counts['silence'] || 0,
    recapSilence: (counts['recap'] || 0) + (counts['silence'] || 0),
    menuMore: counts['menu:more'] || 0, linkAccept: counts['link:accept'] || 0,
    entropyBits: total ? +entropy.toFixed(4) : 0, top,
    rolepick, rolepickTotal, partyRole,
    rolepickScoutShare: rolepickTotal ? (counts['party_rolepick:scout'] || 0) / rolepickTotal : null,
    sittings, turnsPerSitting: sittings ? +(total / sittings).toFixed(3) : null,
    endfillerEnds: ends, endfillerGuarded: guarded };
}
// rarefiedDistinct(counts, m): expected distinct kinds when
// rarefying a corpus of N=sum(counts) turns down to m turns,
// hypergeometric expectation E = sum_k [1 - C(N-n_k,m)/C(N,m)]
// (prereg S3). Log-space: log C(N-n,m)/C(N,m) as sum of logs over
// the shorter of n / m terms. m>=N returns raw distinct.
function rarefiedDistinct(counts, m) {
  const ns = Object.values(counts || {}).filter(n => n > 0);
  const N = ns.reduce((a, n) => a + n, 0);
  if (!N || !m) return 0;
  if (m >= N) return ns.length;
  let E = 0;
  for (const n of ns) {
    if (N - n < m) { E += 1; continue; }
    let logRatio = 0;
    if (n <= m) { for (let i = 0; i < n; i++) logRatio += Math.log((N - m - i) / (N - i)); }
    else { for (let i = 0; i < m; i++) logRatio += Math.log((N - n - i) / (N - i)); }
    E += 1 - Math.exp(logRatio);
  }
  return E;
}
function analyze(before, after, seeds) {
  const bSums = legSummary(before);
  const aSums = legSummary(after);
  const perSeed = seeds.map((seed, i) => ({
    seed,
    control: Object.assign({}, bSums[i], { primary: SL.classifySeed(bSums[i]), table: classifyTable(before[i]) }),
    treatment: Object.assign({}, aSums[i], {
      primary: classifyConversion(aSums[i], aSums[i]),
      secondlinkClass: SL.classifySeed(aSums[i]), table: classifyTable(after[i]),
    }),
  }));
  const distOf = (rows, key) => {
    const d = {};
    for (const r of rows) d[r[key]] = (d[r[key]] || 0) + 1;
    return d;
  };
  const distTreatment = distOf(perSeed.map(p => p.treatment), 'primary');
  const distControl = distOf(perSeed.map(p => p.control), 'primary');
  const residual = perSeed.filter(p => p.treatment.primary === 'residual-other').length +
    perSeed.filter(p => p.control.primary === 'residual-other').length;
  const firstB = bSums.filter(s => s.firstLinkDay != null || s.maxActiveLinks >= 1).length;
  const firstA = aSums.filter(s => s.firstLinkDay != null || s.maxActiveLinks >= 1).length;
  const secondB = bSums.filter(s => s.maxActiveLinks >= 2 || s.secondLinkDay != null).length;
  const secondA = aSums.filter(s => s.maxActiveLinks >= 2 || s.secondLinkDay != null).length;
  const wb = wall(before, bSums), wa = wall(after, aSums);
  const validity = [];
  const check = (cond, msg) => { if (!cond) validity.push(msg); };
  const checkLeg = (rows, leg, talk, raiser, turnpick, endfiller, acceptfloor, acceptration) => rows.forEach((r, i) => {
    check(r.arm === 'acceptration-b', leg + ' seed ' + seeds[i] + ' arm');
    check(Array.isArray(r.secondlinkDaily) && r.secondlinkDaily.every(x => x && x.table && 'seat' in x.table), leg + ' seed ' + seeds[i] + ' table fields');
    check(r.policy === 'risk-aware', leg + ' seed ' + seeds[i] + ' policy');
    check(r.censusEnv === '1', leg + ' seed ' + seeds[i] + ' censusEnv');
    check((r.talkEnv != null ? r.talkEnv : null) === talk, leg + ' seed ' + seeds[i] + ' talkEnv');
    check((r.raiserEnv != null ? r.raiserEnv : null) === raiser, leg + ' seed ' + seeds[i] + ' raiserEnv');
    check((r.turnpickEnv != null ? r.turnpickEnv : null) === turnpick, leg + ' seed ' + seeds[i] + ' turnpickEnv');
    check((r.endfillerEnv != null ? r.endfillerEnv : null) === endfiller, leg + ' seed ' + seeds[i] + ' endfillerEnv');
    check((r.acceptfloorEnv != null ? r.acceptfloorEnv : null) === acceptfloor, leg + ' seed ' + seeds[i] + ' acceptfloorEnv');
    check((r.acceptrationEnv != null ? r.acceptrationEnv : null) === acceptration, leg + ' seed ' + seeds[i] + ' acceptrationEnv');
    check(Array.isArray(r.secondlinkDaily) && r.secondlinkDaily.length > 0,
      leg + ' seed ' + seeds[i] + ' census rows');
    check(Array.isArray(r.secondlinkEvents), leg + ' seed ' + seeds[i] + ' events array');
    check((r.sysSays || []).length === r.sysSayCalls, leg + ' seed ' + seeds[i] + ' sysSay completeness');
    check((r.instrumentErrors || []).length === 0,
      leg + ' seed ' + seeds[i] + ' instrumentErrors: ' + JSON.stringify((r.instrumentErrors || []).slice(0, 3)));
    check(Array.isArray(r.allFights), leg + ' seed ' + seeds[i] + ' allFights');
  });
  checkLeg(before, 'before', null, null, '1', '1', '1', '0');
  checkLeg(after, 'after', null, null, '1', '1', '1', '1');
  perSeed.forEach((p, i) => {
    [['control', before[i]], ['treatment', after[i]]].forEach(([leg, r]) => {
      const s = leg === 'control' ? p.control : p.treatment;
      if (s.maxActiveLinks >= 1)
        check((r.secondlinkEvents || []).some(isFormation),
          leg + ' seed ' + p.seed + ' formed link without formation event');
    });
  });
  const pooledOf = sums => {
    const pooled = {};
    for (const r of sums) {
      for (const k of ['raiseStagedPost', 'raiseAcceptedPost', 'raiseRefusedPost',
        'raiseExpiredPost', 'proposeAttemptsPost', 'judgedPost', 'gateRefusedPost',
        'declinedPost', 'shutDoorPost', 'counterStagedPost', 'courtBeatsPost',
        'sittingsPost', 'seatedRaisePost', 'heldTurnsPost', 'offersPost',
        'offerWithAcceptPost', 'acceptTurnsPost', 'declineTurnsPost']) {
        pooled[k] = (pooled[k] || 0) + (r[k] || 0);
      }
    }
    return pooled;
  };
  const pooledBefore = pooledOf(bSums), pooledAfter = pooledOf(aSums);
  const n = seeds.length;
  const turnsBefore = turnCensus(before), turnsAfter = turnCensus(after);
  const rarefyM = Math.min(turnsBefore.total, turnsAfter.total);
  turnsBefore.rarefiedDistinct = +rarefiedDistinct(turnsBefore.counts, rarefyM).toFixed(2);
  turnsAfter.rarefiedDistinct = +rarefiedDistinct(turnsAfter.counts, rarefyM).toFixed(2);
  turnsBefore.rarefyM = rarefyM; turnsAfter.rarefyM = rarefyM;
  const insufficient = n >= 16 ? turnsAfter.total < 2000 : turnsAfter.total < 1000;
  const guardrails = wa.national >= wb.national - 1 &&
    secondA >= secondB - 1 && wa.wins >= wb.wins - 1 &&
    wa.lost <= wb.lost + 1 && wa.medianSurvival >= wb.medianSurvival - 5 &&
    pooledAfter.raiseAcceptedPost >= pooledBefore.raiseAcceptedPost - 3 &&
    wa.deaths <= wb.deaths * 1.10;
  const bars = {
    insufficientTurns: insufficient,
    completeness: residual === 0 &&
      Object.values(distTreatment).reduce((x, y) => x + y, 0) === n &&
      Object.values(distControl).reduce((x, y) => x + y, 0) === n,
    coverage: perSeed.every(p => p.control.coverageOk && p.treatment.coverageOk),
    guardrails,
    senseRefusal: perSeed.every(p => p.control.refusalMax <= 2 && p.treatment.refusalMax <= 2),
    validity: validity.length === 0,
    pilotExtension: n === 8 && turnsAfter.fillerShare <= 0.20 &&
      turnsAfter.fillerShare <= turnsBefore.fillerShare + 0.03 &&
      turnsAfter.acceptsTotal >= 40 && turnsAfter.acceptRatio >= 0.10 &&
      guardrails && validity.length === 0,
    pilotShare: turnsAfter.fillerShare, pilotShareControl: turnsBefore.fillerShare,
  };
  bars.mechanism = turnsAfter.recapSilence <= 0.5 * turnsBefore.recapSilence &&
    turnsAfter.endfillerEnds > 0;
  bars.entropy = turnsAfter.entropyBits >= turnsBefore.entropyBits - 0.05;
  bars.distinctRarefied = turnsAfter.rarefiedDistinct >= turnsBefore.rarefiedDistinct - 5;
  bars.accepts = turnsAfter.acceptsTotal >= 80 && turnsAfter.acceptRatio >= 0.10 &&
    Object.values(turnsAfter.accepts).every(v => v > 0);
  bars.share = turnsAfter.fillerShare <= 0.20 &&
    turnsAfter.fillerShare <= turnsBefore.fillerShare + 0.03;
  bars.go = n >= 16 && !insufficient && bars.share && bars.entropy &&
    bars.distinctRarefied && bars.accepts &&
    bars.completeness && bars.coverage && bars.guardrails &&
    bars.senseRefusal && bars.validity;
  return {
    seeds, perSeed, distributionTreatment: distTreatment,
    distributionControl: distControl, residual,
    firstFormedControl: firstB, firstFormedTreatment: firstA,
    secondControl: secondB, secondTreatment: secondA,
    secondRateControl: firstB ? secondB / firstB : null,
    secondRateTreatment: firstA ? secondA / firstA : null,
    pooledBefore, pooledAfter,
    wallBefore: wb, wallAfter: wa, validityErrors: validity, bars,
    turnsBefore, turnsAfter,
  };
}
function selftest() {
  let pass = 0, fail = 0;
  const t = (name, cond) => { if (cond) pass++; else { fail++; console.log('FAIL ' + name); } };
  const row = over => Object.assign({
    day: 50, links: [{ kind: 'primary', primary: 'haven', subordinate: 'v1', day: 30, trust: 40, status: 'active' }],
    activeLinks: 1, brokenLinks: 0, pendingCounter: null, pendingNational: null,
    scaleRank: 'regional', standing: { gated: 300, raw: 300, diplomacy: 0, peakWave: 4 },
    candidates: [], supply: { villages: 5, scholarKnownUnlinked: 0, villagerKnownUnlinked: 0, peerEligible: 0, shutDoor: 0 },
    gates: { lorePairs: 0, unlinkedPairs: 0, trustOk: 0, driveOk: 0, pendingFree: 0, cooldownClear: 0, eligiblePairs: 0, stageablePairs: 0 },
    pendingRaises: [], raiseOutcomes: {}, livingVillagers: 20, living: 21,
    table: { seat: 'none', waiting: false, done: false, previewSeat: null, previewReady: false },
    won: false, over: false, villageLost: false,
  }, over);
  const formEv = { day: 30, channel: 'proposeLink', targetId: 'v1', ret: 'formed-link',
    pre: { activeLinks: 0, alreadyLinked: false, scholarKnows: true, opinion: 20, villageExists: true, pendingCounter: null } };
  const staged = { day: 55, channel: 'npcLinkRaiseTick', ret: 'null', preRaises: [],
    postRaises: [{ vid: 'a', villageId: 'v2', day: 55 }] };
  const mk = (seed, rows, events, leg) => ({
    seed, arm: 'acceptration-b', policy: 'risk-aware', mode: leg, leg,
    censusEnv: '1', talkEnv: null, raiserEnv: null,
    turnpickEnv: '1', endfillerEnv: '1', acceptfloorEnv: '1', acceptrationEnv: leg === 'after' ? '1' : '0',
    secondlinkDaily: rows, secondlinkEvents: events,
    sysSays: [], sysSayCalls: 0, instrumentErrors: [], allFights: [],
    won: false, days: 52, gameDays: 52, maxWave: 4, standing: 300,
    scaleRank: 'regional', endReason: 'survived', deaths: [],
    talkSummary: { deepConvos: 0, deepTurns: 0, talked: 0, convoActionRefused: 0, endfillerEnds: leg === 'after' ? 3 : 0, endfillerGuarded: 0 },
  });
  const cls = (rows, events) => {
    const r = mk(1, rows, events, 'after');
    const sum = SL.summarizeSeed(r);
    return classifyConversion(sum, funnelPost(r, sum));
  };
  t('no-first-link', cls([row({ links: [], activeLinks: 0 })], []) === 'no-first-link');
  t('second-link-formed', cls([row({}), row({ day: 60, activeLinks: 2 })], [formEv]) === 'second-link-formed');
  t('accepted-no-second', cls([row({}), row({ day: 60 })],
    [formEv, staged, { day: 56, channel: 'acceptLinkRaise', vid: 'a', targetId: 'v2', ret: 'ok',
      pre: { activeLinks: 1 } }]) === 'accepted-no-second');
  t('offered-not-picked', cls([row({}), row({ day: 60 })],
    [formEv, staged,
     { day: 56, channel: 'talkOpen', vid: 'a', pendingRaiseVillage: 'v2', pre: { activeLinks: 1 } },
     { day: 56, channel: 'convoOffer', vid: 'a', pendingRaiseVillage: 'v2',
       choiceIds: ['link:accept', 'link:decline', 'ask'], pre: { activeLinks: 1 } }]) === 'offered-not-picked');
  t('seated-ask-not-offered', cls([row({}), row({ day: 60 })],
    [formEv, staged,
     { day: 56, channel: 'talkOpen', vid: 'a', pendingRaiseVillage: 'v2', pre: { activeLinks: 1 } },
     { day: 56, channel: 'convoOffer', vid: 'a', pendingRaiseVillage: 'v2',
       choiceIds: ['ask', 'teach'], pre: { activeLinks: 1 } }]) === 'seated-ask-not-offered');
  t('raiser-never-seated', cls([row({}), row({ day: 60 })],
    [formEv, staged,
     { day: 56, channel: 'talkOpen', vid: 'b', pendingRaiseVillage: null, pre: { activeLinks: 1 } }]) === 'raiser-never-seated');
  t('no-raises-staged', cls([row({}), row({ day: 60 })], [formEv]) === 'no-raises-staged');
  t('missing census residual', cls(null, null) === 'residual-other');
  // paired analyze: 4 treatment second-formed of 16-shape via 8 pilot seeds
  const seeds = [1, 2, 3, 4, 5, 6, 7, 8];
  const before = seeds.map(s => mk(s, [row({}), row({ day: 60 })], [formEv, staged], 'before'));
  const after = seeds.map((s, i) => { const r = mk(s,
    i < 2 ? [row({}), row({ day: 60, activeLinks: 2 })] : [row({}), row({ day: 60 })],
    [formEv, staged], 'after'); if (i < 5) r.scaleRank = 'national'; return r; });
  const r = analyze(before, after, seeds);
  t('pilot second 2', r.secondTreatment === 2 && r.secondControl === 0);
  t('pilot extension blocked (no convoTurns, insufficient)', r.bars.pilotExtension === false && r.bars.insufficientTurns === true);
  const tc = turnCensus([{ secondlinkEvents: [
    { channel: 'convoTurn', choiceId: 'recap' }, { channel: 'convoTurn', choiceId: 'silence' },
    { channel: 'convoTurn', choiceId: 'menu:more' }, { channel: 'convoTurn', choiceId: 'dlg:more' },
    { channel: 'talkOpen' }] }]);
  t('turnCensus filler share 3/4', tc.total === 4 && tc.filler === 3 && tc.fillerShare === 0.75 && tc.distinct === 4);
  t('turnCensus entropy 2 bits uniform4', tc.entropyBits === 2);
  t('pilot go not claimable', r.bars.go === false);
  t('residual 0', r.residual === 0);
  t('validity clean', r.bars.validity === true);
  const bad = after.map(x => Object.assign({}, x));
  bad[0] = Object.assign({}, bad[0], { acceptrationEnv: null });
  t('validity fails on flag label', analyze(before, bad, seeds).bars.validity === false);
  const trow = (day, t) => row({ day, table: Object.assign({ seat: 'none', waiting: false, done: false, previewSeat: null, previewReady: false }, t) });
  const tmk = (rows, sit) => ({ secondlinkDaily: rows, sitSummary: sit || {} });
  t('table never-offered', classifyTable(tmk([trow(50, {})])).class === 'never-offered');
  t('table offered-not-sat', classifyTable(tmk([trow(95, { waiting: true, previewSeat: 'lesser', previewReady: true })])).class === 'offered-not-sat');
  t('table sat-lesser ctx kind', classifyTable(tmk([trow(95, { waiting: true, previewSeat: 'lesser' }), trow(96, { done: true })], { sitverbSat: 1, sitverbSeatKind: 'lesser', sitverbSeatDay: 96 })).class === 'sat-lesser');
  t('table sat-full preview kind', classifyTable(tmk([trow(95, { waiting: true, previewSeat: 'full' }), trow(96, { done: true })])).class === 'sat-full');
  t('table sat-unknown-kind', classifyTable(tmk([trow(96, { done: true })])).class === 'sat-unknown-kind');
  t('table broken missing census', classifyTable({}).class === 'never-offered');
  // broken controls: deaths breach / raise breach / mechanism absent
  const mkTurns = (ids, leg) => ids.map(id => ({ channel: 'convoTurn', choiceId: id }));
  const fillerIds = Array(40).fill('recap').concat(Array(40).fill('silence'), Array(20).fill('dlg:more'));
  const cleanIds = Array(5).fill('recap').concat(Array(5).fill('silence'),
    Array(20).fill('dlg:more'), Array(20).fill('ask'), Array(20).fill('teach'),
    Array(10).fill('dlg:commit'), Array(5).fill('betrayal:accept'),
    Array(5).fill('secret:promise'), Array(10).fill('dlg:cant'));
  const bRows = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(fillerIds)), 'before'));
  const aRows = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(cleanIds)), 'after'));
  const okPilot = analyze(bRows, aRows, seeds);
  t('clean pilot extension met', okPilot.bars.pilotExtension === true);
  t('clean pilot mechanism+entropy', okPilot.bars.mechanism === true && okPilot.bars.entropy === true);
  const deadRows = aRows.map(x => Object.assign({}, x, { deaths: Array(50).fill({}) }));
  const bDead = bRows.map(x => Object.assign({}, x, { deaths: Array(10).fill({}) }));
  t('deaths breach blocks extension', analyze(bDead, deadRows, seeds).bars.pilotExtension === false);
  const noEnds = aRows.map(x => Object.assign({}, x,
    { talkSummary: Object.assign({}, x.talkSummary, { endfillerEnds: 0 }) }));
  t('mechanism absent when ends=0', analyze(bRows, noEnds, seeds).bars.mechanism === false);
  const tc2 = turnCensus([{ secondlinkEvents: [
    { channel: 'talkOpen' }, { channel: 'convoTurn', choiceId: 'party_rolepick:scout' },
    { channel: 'convoTurn', choiceId: 'party_rolepick:scout' },
    { channel: 'convoTurn', choiceId: 'party_role' }] ,
    talkSummary: { endfillerEnds: 2, endfillerGuarded: 1 } }]);
  t('rolepick census scout share 1', tc2.rolepickTotal === 2 && tc2.rolepickScoutShare === 1 && tc2.partyRole === 1);
  t('sittings+ends census', tc2.sittings === 1 && tc2.endfillerEnds === 2 && tc2.endfillerGuarded === 1);
  // rarefied distinct: known values + broken controls
  t('rarefy to self = raw distinct', rarefiedDistinct({ a: 5, b: 3, c: 2 }, 10) === 3);
  t('rarefy uniform 4x25 to 4 ~2.76', Math.abs(rarefiedDistinct({ a: 25, b: 25, c: 25, d: 25 }, 4) - 2.7604) < 0.01);
  t('rarefy singleton-heavy drops', rarefiedDistinct({ a: 97, b: 1, c: 1, d: 1 }, 10) < 1.35);
  t('rarefy empty = 0', rarefiedDistinct({}, 10) === 0);
  t('rarefy monotone in m', rarefiedDistinct({ a: 50, b: 30, c: 20 }, 10) < rarefiedDistinct({ a: 50, b: 30, c: 20 }, 50));
  const tcA = turnCensus([{ secondlinkEvents: [
    { channel: 'convoTurn', choiceId: 'dlg:commit' }, { channel: 'convoTurn', choiceId: 'betrayal:accept' },
    { channel: 'convoTurn', choiceId: 'secret:promise' }, { channel: 'convoTurn', choiceId: 'betrayal:decline' },
    { channel: 'convoTurn', choiceId: 'dlg:cant' }] }]);
  t('accept census 3/2 ratio .6', tcA.acceptsTotal === 3 && tcA.counterpartsTotal === 2 && tcA.acceptRatio === 0.6);
  t('clean pilot accepts bar shape', okPilot.bars.accepts === true);
  const noAcceptIds = cleanIds.filter(id => !['dlg:commit','betrayal:accept','secret:promise'].includes(id));
  const naRows = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(noAcceptIds)), 'after'));
  t('accepts absent blocks extension (broken control)', analyze(bRows, naRows, seeds).bars.pilotExtension === false);
  // acceptration broken controls: pilot accepts under the 40 floor
  // (32 pooled, ratio fine) blocks extension; raise breach blocks.
  const thinIds = Array(5).fill('recap').concat(Array(5).fill('silence'),
    Array(20).fill('dlg:more'), Array(20).fill('ask'), Array(20).fill('teach'),
    Array(2).fill('dlg:commit'), ['betrayal:accept'], ['secret:promise'],
    Array(10).fill('dlg:cant'));
  const thinRows = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(thinIds)), 'after'));
  const thin = analyze(bRows, thinRows, seeds);
  t('pilot accepts 32 under floor blocks extension (broken control)',
    thin.turnsAfter.acceptsTotal === 32 && thin.bars.pilotExtension === false);
  const raiseEv = { day: 56, channel: 'acceptLinkRaise', vid: 'a', targetId: 'v2', ret: 'ok',
    pre: { activeLinks: 1 } };
  const bRaise = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged, raiseEv].concat(mkTurns(fillerIds)), 'before'));
  const raiseBreach = analyze(bRaise, aRows, seeds);
  t('raise accepted breach blocks extension (broken control)',
    raiseBreach.pooledBefore.raiseAcceptedPost === 8 &&
    raiseBreach.pooledAfter.raiseAcceptedPost === 0 &&
    raiseBreach.bars.guardrails === false && raiseBreach.bars.pilotExtension === false);
  t('rarefied attached both legs', typeof okPilot.turnsBefore.rarefiedDistinct === 'number' &&
    typeof okPilot.turnsAfter.rarefiedDistinct === 'number' && okPilot.turnsAfter.rarefyM === 800);
  console.log('selftest ' + pass + '/' + (pass + fail));
  process.exitCode = fail ? 1 : 0;
}
if (require.main === module) {
  if (process.argv.includes('--selftest')) selftest();
  else {
    const seeds = argvVal('--seeds', '').split(',').map(s => parseInt(s.trim(), 10)).filter(Number.isFinite);
    const before = loadLeg(argvVal('--before', 'evidence/2026-12-12/perseed-acceptration-b-before'), seeds);
    const after = loadLeg(argvVal('--after', 'evidence/2026-12-12/perseed-acceptration-b-after'), seeds);
    const out = analyze(before, after, seeds);
    const outPath = argvVal('--out', null);
    if (outPath) fs.writeFileSync(path.isAbsolute(outPath) ? outPath : path.join(REPO, outPath),
      JSON.stringify(out, null, 2) + '\n');
    console.log(JSON.stringify({
      seeds: out.seeds, distributionTreatment: out.distributionTreatment,
      distributionControl: out.distributionControl, residual: out.residual,
      firstFormedControl: out.firstFormedControl, firstFormedTreatment: out.firstFormedTreatment,
      secondControl: out.secondControl, secondTreatment: out.secondTreatment,
      secondRateControl: out.secondRateControl, secondRateTreatment: out.secondRateTreatment,
      pooledBefore: out.pooledBefore, pooledAfter: out.pooledAfter,
      wallBefore: out.wallBefore, wallAfter: out.wallAfter,
      validityErrors: out.validityErrors, bars: out.bars,
      turnsBefore: out.turnsBefore, turnsAfter: out.turnsAfter,
      perSeed: out.perSeed.map(p => ({
        seed: p.seed,
        control: { class: p.control.primary, first: p.control.firstLinkDay, maxLinks: p.control.maxActiveLinks,
          staged: p.control.raiseStagedPost, accepted: p.control.raiseAcceptedPost,
          expired: p.control.raiseExpiredPost, won: p.control.won, days: p.control.days },
        treatment: { class: p.treatment.primary, first: p.treatment.firstLinkDay,
          second: p.treatment.secondLinkDay, maxLinks: p.treatment.maxActiveLinks,
          staged: p.treatment.raiseStagedPost, accepted: p.treatment.raiseAcceptedPost,
          refused: p.treatment.raiseRefusedPost, expired: p.treatment.raiseExpiredPost,
          sittings: p.treatment.sittingsPost, seatedRaise: p.treatment.seatedRaisePost,
          heldTurns: p.treatment.heldTurnsPost, offerWithAccept: p.treatment.offerWithAcceptPost,
          acceptTurns: p.treatment.acceptTurnsPost, declineTurns: p.treatment.declineTurnsPost,
          judged: p.treatment.judgedPost, gateRefused: p.treatment.gateRefusedPost,
          declined: p.treatment.declinedPost, counterStaged: p.treatment.counterStagedPost,
          won: p.treatment.won, days: p.treatment.days, maxWave: p.treatment.maxWave,
          standing: p.treatment.finalStanding, scale: p.treatment.finalScaleRank },
      })),
    }, null, 2));
  }
}
module.exports = { analyze, classifyConversion, funnelPost, wall, classifyTable, turnCensus, rarefiedDistinct };
