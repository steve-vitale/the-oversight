// analyze-secondlink-b.js — arm sim-secondlink-b analyzer
// (prereg evidence/2026-12-06/sim-secondlink-b-prereg.md S5).
// Judges paired census-off/census-on field corpora: frozen
// terminal taxonomy (residual must be 0), channel census
// pre/post first link, candidate supply, identity incl seq,
// coverage, guardrails, wall, validity.
// Usage: node scripts/analyze-secondlink-b.js --before <dir>[:<dir2>]
//   --after <dir>[:<dir2>] --seeds <csv> [--out <json>]
//   node scripts/analyze-secondlink-b.js --selftest
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.join(__dirname, '..');

function argvVal(flag, dflt) {
  return process.argv.includes(flag) ? process.argv[process.argv.indexOf(flag) + 1] : dflt;
}
function loadLeg(dirArg, seeds) {
  const dirs = String(dirArg).split(':').map(d => path.isAbsolute(d) ? d : path.join(REPO, d));
  return seeds.map(seed => {
    for (const d of dirs) {
      const fp = path.join(d, 'secondlink-b-s' + seed + '-field.json');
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

// gateRefusalOf(ev): pre-judgment gate name or null if judged.
// Replica of hierarchy.js gate order (prereg S4).
function gateRefusalOf(ev) {
  const pre = ev.pre || {};
  if (!pre.villageExists) return 'unknown-village';
  if (!pre.scholarKnows) return 'knowledge-gate';
  if (pre.alreadyLinked) return 'already-linked';
  if (pre.pendingCounter) return 'pending-counter-block';
  if ((ev.channel === 'proposeCovenant' || ev.channel === 'proposeTrade') &&
      (pre.opinion != null && pre.opinion < 10)) return 'peer-opinion-prereq';
  return null;
}
function isFormation(ev) {
  return (PROPOSE_CHANNELS.includes(ev.channel) ||
    ev.channel === 'formLink' || ev.channel === 'formPeerLink') &&
    ev.ret === 'formed-link';
}

// summarizeSeed(r): first/second link, channel census pre/post,
// supply peaks post-first, terminal class inputs.
function summarizeSeed(r) {
  const rows = Array.isArray(r.secondlinkDaily) ? r.secondlinkDaily : null;
  const events = Array.isArray(r.secondlinkEvents) ? r.secondlinkEvents : null;
  const sum = {
    seed: r.seed, won: !!r.won, villageLost: !!r.villageLost,
    endReason: r.endReason, days: r.days, gameDays: r.gameDays,
    finalStanding: r.standing, finalScaleRank: r.scaleRank, maxWave: r.maxWave,
    deaths: (r.deaths || []).length,
    censusRows: rows ? rows.length : 0,
    eventCount: events ? events.length : 0,
    firstLinkDay: null, secondLinkDay: null, maxActiveLinks: 0,
    firstLinkKind: null, linkKindsEver: [],
    nationalEver: false, pendingNationalEver: false,
    peakGatedStanding: null, peakDiplomacy: null,
    // post-first supply peaks
    postDays: 0, peakScholarKnownUnlinked: 0, peakVillagerKnownUnlinked: 0,
    peakPeerEligible: 0, peakEligiblePairs: 0, peakStageablePairs: 0,
    eligiblePairDays: 0, perceivedCandidateEver: false,
    gateMediansPost: null,
    channels: { pre: {}, post: {} },
    raiseStagedPost: 0, raiseAcceptedPost: 0, raiseRefusedPost: 0,
    raiseExpiredPost: 0, proposeAttemptsPost: 0, judgedPost: 0,
    gateRefusedPost: 0, gateRefusalsPost: {}, declinedPost: 0,
    shutDoorPost: 0, counterStagedPost: 0, counterAnsweredPost: {},
    counterPendingAtEnd: false, courtBeatsPost: 0,
    proposeTargetsPost: [], raiseTargetsPost: [], formationChannels: [],
  };
  if (!rows || !rows.length || !events) return sum;
  // First link day: earliest census row with active>=1 or formation
  // event day, whichever earlier. Formation event index marks the
  // post-first boundary in event order.
  let firstFormIdx = -1;
  events.forEach((ev, i) => {
    if (firstFormIdx === -1 && isFormation(ev)) firstFormIdx = i;
  });
  for (const row of rows) {
    sum.maxActiveLinks = Math.max(sum.maxActiveLinks, row.activeLinks || 0);
    if ((row.activeLinks || 0) >= 1 && sum.firstLinkDay == null) {
      sum.firstLinkDay = row.day;
      const l = (row.links || [])[0];
      sum.firstLinkKind = l ? (l.kind || 'primary') : null;
    }
    if ((row.activeLinks || 0) >= 2 && sum.secondLinkDay == null)
      sum.secondLinkDay = row.day;
    for (const l of (row.links || [])) {
      const k = l.kind || 'primary';
      if (!sum.linkKindsEver.includes(k)) sum.linkKindsEver.push(k);
      if (sum.firstLinkDay == null && l.day != null) sum.firstLinkDay = l.day;
    }
    if (row.scaleRank === 'national' || row.scaleRank === 'global') sum.nationalEver = true;
    if (row.pendingNational) sum.pendingNationalEver = true;
    const st = row.standing || {};
    if (st.gated != null && (sum.peakGatedStanding == null || st.gated > sum.peakGatedStanding))
      sum.peakGatedStanding = st.gated;
    if (st.diplomacy != null && (sum.peakDiplomacy == null || st.diplomacy > sum.peakDiplomacy))
      sum.peakDiplomacy = st.diplomacy;
  }
  if (firstFormIdx !== -1) {
    const fd = events[firstFormIdx].day;
    if (sum.firstLinkDay == null || fd < sum.firstLinkDay) sum.firstLinkDay = fd;
  }
  // Second formation via events (pre-state already >=1 active).
  events.forEach(ev => {
    if (isFormation(ev) && ev.pre && (ev.pre.activeLinks || 0) >= 1 &&
        sum.secondLinkDay == null) sum.secondLinkDay = ev.day;
  });
  const postRow = row => sum.firstLinkDay != null && row.day > sum.firstLinkDay;
  const gateVals = { lorePairs: [], unlinkedPairs: [], trustOk: [], driveOk: [],
    pendingFree: [], cooldownClear: [], eligiblePairs: [], stageablePairs: [] };
  for (const row of rows) {
    if (!postRow(row)) continue;
    sum.postDays++;
    const sup = row.supply || {};
    sum.peakScholarKnownUnlinked = Math.max(sum.peakScholarKnownUnlinked, sup.scholarKnownUnlinked || 0);
    sum.peakVillagerKnownUnlinked = Math.max(sum.peakVillagerKnownUnlinked, sup.villagerKnownUnlinked || 0);
    sum.peakPeerEligible = Math.max(sum.peakPeerEligible, sup.peerEligible || 0);
    const g = row.gates || {};
    sum.peakEligiblePairs = Math.max(sum.peakEligiblePairs, g.eligiblePairs || 0);
    sum.peakStageablePairs = Math.max(sum.peakStageablePairs, g.stageablePairs || 0);
    if ((g.eligiblePairs || 0) > 0) sum.eligiblePairDays++;
    for (const k of Object.keys(gateVals)) gateVals[k].push(g[k] || 0);
  }
  sum.perceivedCandidateEver = sum.peakScholarKnownUnlinked > 0 ||
    sum.peakVillagerKnownUnlinked > 0;
  sum.gateMediansPost = {};
  for (const k of Object.keys(gateVals)) sum.gateMediansPost[k] = median(gateVals[k]);
  const lastRow = rows[rows.length - 1];
  sum.counterPendingAtEnd = !!(lastRow && lastRow.pendingCounter);
  sum.pendingCounterAtEnd = lastRow ? lastRow.pendingCounter : null;
  // Channel census. Post = after first formation event in order;
  // if no formation event but census first link, post = day > first.
  const firstTarget = firstFormIdx !== -1 ? events[firstFormIdx].targetId : null;
  const isPost = (ev, i) => {
    if (firstFormIdx !== -1) {
      if (i <= firstFormIdx) return false;
      // Formation cluster: outer wrappers (propose/answer/ladder/
      // accept) return after the inner _formLink event for the
      // same target/day — they are the first formation, not a
      // post-first attempt.
      if (ev.day === sum.firstLinkDay && ev.channel !== 'npcLinkRaiseTick' &&
          ((ev.targetId && ev.targetId === firstTarget) ||
           ev.channel === 'ladderRewardLink' ||
           ev.channel === 'ladderGrantStageReward'))
        return false;
      return true;
    }
    return sum.firstLinkDay != null && ev.day > sum.firstLinkDay;
  };
  const bump = (bucket, key) => { bucket[key] = (bucket[key] || 0) + 1; };
  events.forEach((ev, i) => {
    const post = isPost(ev, i);
    const bucket = post ? sum.channels.post : sum.channels.pre;
    bump(bucket, ev.channel + ':' + ev.ret);
    if (ev.channel === 'npcLinkRaiseTick') {
      // staged = in postRaises not in preRaises (vid+villageId);
      // expired = in preRaises, gone post, same tick (expiry is the
      // only removal inside the tick).
      const key = x => x.vid + '|' + x.villageId;
      const preKeys = new Set((ev.preRaises || []).map(key));
      const postKeys = new Set((ev.postRaises || []).map(key));
      for (const x of (ev.postRaises || [])) {
        if (!preKeys.has(key(x))) {
          bump(bucket, 'raiseStaged');
          if (post) {
            sum.raiseStagedPost++;
            if (x.villageId && !sum.raiseTargetsPost.includes(x.villageId))
              sum.raiseTargetsPost.push(x.villageId);
          }
        }
      }
      for (const x of (ev.preRaises || [])) {
        if (!postKeys.has(key(x))) {
          bump(bucket, 'raiseExpired');
          if (post) sum.raiseExpiredPost++;
        }
      }
      return;
    }
    if (!post) return;
    if (ev.channel === 'stageLinkRaise' && ev.ret === 'object') {
      sum.raiseStagedPost++;
      if (ev.targetId && !sum.raiseTargetsPost.includes(ev.targetId))
        sum.raiseTargetsPost.push(ev.targetId);
    }
    if (ev.channel === 'acceptLinkRaise' && ev.ret === 'ok') sum.raiseAcceptedPost++;
    if (ev.channel === 'declineLinkRaise' && ev.ret === 'ok') sum.raiseRefusedPost++;
    if (PROPOSE_CHANNELS.includes(ev.channel)) {
      sum.proposeAttemptsPost++;
      if (ev.targetId && !sum.proposeTargetsPost.includes(ev.targetId))
        sum.proposeTargetsPost.push(ev.targetId);
      const gate = gateRefusalOf(ev);
      if (gate) {
        sum.gateRefusedPost++;
        sum.gateRefusalsPost[gate] = (sum.gateRefusalsPost[gate] || 0) + 1;
      } else {
        sum.judgedPost++;
        if (ev.ret === 'counter') sum.counterStagedPost++;
        else if (ev.ret === 'null') {
          if (ev.pre && ev.pre.opinion != null && ev.pre.opinion <= -20) sum.shutDoorPost++;
          else sum.declinedPost++;
        }
      }
    }
    if (ev.channel === 'answerCounter') {
      const how = ev.how || 'unknown';
      sum.counterAnsweredPost[how] = (sum.counterAnsweredPost[how] || 0) + 1;
      if (how === 'walk') sum.declinedPost++;
      if (how === 'sweeten' && ev.ret === 'null') sum.declinedPost++;
    }
  });
  sum.formationChannels = events.filter(isFormation)
    .map(ev => ev.channel + '@' + ev.day + ':' + ev.targetId);
  // Court beats post-first: pendingNational rows post-first.
  sum.courtBeatsPost = rows.filter(row => postRow(row) && row.pendingNational).length;
  return sum;
}

// classifySeed(sum): frozen terminal taxonomy (prereg S4).
function classifySeed(sum) {
  if (!sum || !sum.censusRows) return 'residual-other';
  if (sum.firstLinkDay == null && sum.maxActiveLinks < 1) return 'no-first-link';
  if (sum.maxActiveLinks >= 2 || sum.secondLinkDay != null) return 'second-link-formed';
  const counterUnanswered = sum.counterStagedPost > 0 && sum.counterPendingAtEnd;
  if (counterUnanswered) return 'proposed-counter-unanswered';
  if (sum.judgedPost > 0) return 'proposed-declined';
  if (sum.proposeAttemptsPost > 0) return 'gate-refused';
  if (sum.raiseStagedPost > 0) return 'raise-staged-unanswered';
  if (sum.perceivedCandidateEver) return 'candidates-never-proposed';
  return 'no-candidates-perceived';
}
function wall(rows) {
  return {
    seeds: rows.length,
    national: rows.filter(r => r.scaleRank === 'national' || r.scaleRank === 'global').length,
    wins: rows.filter(r => r.won).length,
    wave4: rows.filter(r => (r.maxWave || 1) >= 4).length,
    wave5: rows.filter(r => (r.maxWave || 1) >= 5).length,
    medianSurvival: median(rows.map(r => r.days || 0)),
    lost: rows.filter(r => LOST_REASONS.includes(r.endReason)).length,
    maxStanding: Math.max.apply(null, rows.map(r => r.standing || 0)),
    deaths: rows.reduce((a, r) => a + (r.deaths || []).length, 0),
  };
}
function stripForIdentity(r) {
  const c = JSON.parse(JSON.stringify(r));
  delete c.mode; delete c.leg; delete c.censusEnv;
  delete c.secondlinkDaily; delete c.secondlinkEvents;
  return JSON.stringify(c);
}
function refusalMaxPerDay(r) {
  const byDay = {};
  for (const s of (r.sysSays || [])) {
    if (/don't have the body/.test(s.line || '')) byDay[s.day] = (byDay[s.day] || 0) + 1;
  }
  return Math.max.apply(null, Object.values(byDay).concat([0]));
}
function analyze(before, after, seeds) {
  const perSeed = seeds.map((seed, i) => {
    const b = before[i], a = after[i];
    const sum = summarizeSeed(a);
    return Object.assign({}, sum, {
      primary: classifySeed(sum),
      identityOk: stripForIdentity(b) === stripForIdentity(a),
      coverageOk: sum.censusRows >= Math.max(1, (a.days || 0) - 2),
      refusalMaxBefore: refusalMaxPerDay(b),
      refusalMaxAfter: refusalMaxPerDay(a),
    });
  });
  const dist = {};
  for (const r of perSeed) dist[r.primary] = (dist[r.primary] || 0) + 1;
  const residual = perSeed.filter(r => r.primary === 'residual-other').length;
  const firstFormedN = perSeed.filter(r => r.firstLinkDay != null || r.maxActiveLinks >= 1).length;
  const wb = wall(before), wa = wall(after);
  wa.maxActiveLinks = Math.max.apply(null, perSeed.map(r => r.maxActiveLinks).concat([0]));
  const validity = [];
  const check = (cond, msg) => { if (!cond) validity.push(msg); };
  before.forEach((r, i) => {
    check(r.arm === 'secondlink-b', 'before seed ' + seeds[i] + ' arm');
    check(r.policy === 'risk-aware', 'before seed ' + seeds[i] + ' policy');
    check(r.censusEnv === '0', 'before seed ' + seeds[i] + ' censusEnv');
    check(r.secondlinkDaily === null, 'before seed ' + seeds[i] + ' census null');
    check(r.secondlinkEvents === null, 'before seed ' + seeds[i] + ' events null');
    check((r.sysSays || []).length === r.sysSayCalls, 'before seed ' + seeds[i] + ' sysSay completeness');
    check((r.instrumentErrors || []).length === 0, 'before seed ' + seeds[i] + ' instrumentErrors: ' + JSON.stringify((r.instrumentErrors || []).slice(0, 3)));
    check(Array.isArray(r.allFights), 'before seed ' + seeds[i] + ' allFights');
  });
  after.forEach((r, i) => {
    check(r.arm === 'secondlink-b', 'after seed ' + seeds[i] + ' arm');
    check(r.policy === 'risk-aware', 'after seed ' + seeds[i] + ' policy');
    check(r.censusEnv === '1', 'after seed ' + seeds[i] + ' censusEnv');
    check(Array.isArray(r.secondlinkDaily) && r.secondlinkDaily.length > 0,
      'after seed ' + seeds[i] + ' census rows');
    check(Array.isArray(r.secondlinkEvents), 'after seed ' + seeds[i] + ' events array');
    check((r.sysSays || []).length === r.sysSayCalls, 'after seed ' + seeds[i] + ' sysSay completeness');
    check((r.instrumentErrors || []).length === 0, 'after seed ' + seeds[i] + ' instrumentErrors: ' + JSON.stringify((r.instrumentErrors || []).slice(0, 3)));
    check(Array.isArray(r.allFights), 'after seed ' + seeds[i] + ' allFights');
  });
  // Event-capture cross-check: formed link must carry a formation
  // event (prereg coverage bar).
  perSeed.forEach(r => {
    if (r.maxActiveLinks >= 1) {
      const a = after[seeds.indexOf(r.seed)];
      const hasForm = (a.secondlinkEvents || []).some(isFormation);
      check(hasForm, 'after seed ' + r.seed + ' formed link without formation event');
    }
  });
  const insufficient = firstFormedN < 4;
  const bars = {
    insufficientFirstFormed: insufficient,
    completeness: residual === 0 && perSeed.length === seeds.length &&
      Object.values(dist).reduce((x, y) => x + y, 0) === seeds.length,
    identity: perSeed.every(r => r.identityOk),
    coverage: perSeed.every(r => r.coverageOk),
    guardrails: wa.wins >= wb.wins - 1 && wa.national >= wb.national - 1 &&
      wa.wave5 >= wb.wave5 - 1 && wa.medianSurvival >= wb.medianSurvival - 5 &&
      wa.lost <= wb.lost + 1,
    senseRefusal: perSeed.every(r => r.refusalMaxBefore <= 2 && r.refusalMaxAfter <= 2),
    validity: validity.length === 0,
  };
  bars.go = !insufficient && bars.completeness && bars.identity && bars.coverage &&
    bars.guardrails && bars.senseRefusal && bars.validity;
  let binding = null, bindingN = 0;
  for (const k of Object.keys(dist)) {
    if (k !== 'residual-other' && dist[k] > bindingN) { binding = k; bindingN = dist[k]; }
  }
  // Pooled channel totals post-first.
  const pooled = {};
  for (const r of perSeed) {
    for (const k of ['raiseStagedPost', 'raiseAcceptedPost', 'raiseRefusedPost',
      'raiseExpiredPost', 'proposeAttemptsPost', 'judgedPost', 'gateRefusedPost',
      'declinedPost', 'shutDoorPost', 'counterStagedPost', 'courtBeatsPost']) {
      pooled[k] = (pooled[k] || 0) + (r[k] || 0);
    }
  }
  return {
    seeds, perSeed, distribution: dist, residual, firstFormedN,
    binding, bindingN, pooledPost: pooled,
    wallBefore: wb, wallAfter: wa, validityErrors: validity, bars,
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
    won: false, over: false, villageLost: false,
  }, over);
  const formEv = { day: 30, channel: 'proposeLink', targetId: 'v1', ret: 'formed-link',
    pre: { activeLinks: 0, alreadyLinked: false, scholarKnows: true, opinion: 20, villageExists: true, pendingCounter: null } };
  const mk = (seed, rows, events, fields, env) => Object.assign({
    seed, arm: 'secondlink-b', policy: 'risk-aware', mode: 'x', leg: 'x',
    censusEnv: env, secondlinkDaily: env === '1' ? rows : null,
    secondlinkEvents: env === '1' ? events : null,
    sysSays: [], sysSayCalls: 0, instrumentErrors: [], allFights: [],
    won: false, days: 52, gameDays: 52, maxWave: 4, standing: 300,
    scaleRank: 'regional', endReason: 'survived', deaths: [],
  }, fields);
  const cases = [];
  // no-first-link
  cases.push(['no-first-link', [row({ day: 50, links: [], activeLinks: 0 })], []]);
  // second-link-formed
  cases.push(['second-link-formed',
    [row({}), row({ day: 60, activeLinks: 2 })], [formEv]]);
  // counter unanswered
  cases.push(['proposed-counter-unanswered',
    [row({}), row({ day: 60, pendingCounter: { targetId: 'v2', kind: 'primary', day: 55 } })],
    [formEv, { day: 55, channel: 'proposeLink', targetId: 'v2', ret: 'counter',
      pre: { activeLinks: 1, alreadyLinked: false, scholarKnows: true, opinion: 5, villageExists: true, pendingCounter: null } }]]);
  // proposed-declined (judged decline)
  cases.push(['proposed-declined', [row({}), row({ day: 60 })],
    [formEv, { day: 55, channel: 'proposeLink', targetId: 'v2', ret: 'null',
      pre: { activeLinks: 1, alreadyLinked: false, scholarKnows: true, opinion: 5, villageExists: true, pendingCounter: null } }]]);
  // gate-refused (knowledge gate only)
  cases.push(['gate-refused', [row({}), row({ day: 60 })],
    [formEv, { day: 55, channel: 'proposeLink', targetId: 'v2', ret: 'null',
      pre: { activeLinks: 1, alreadyLinked: false, scholarKnows: false, opinion: 5, villageExists: true, pendingCounter: null } }]]);
  // raise-staged-unanswered (tick diff)
  cases.push(['raise-staged-unanswered', [row({}), row({ day: 60 })],
    [formEv, { day: 55, channel: 'npcLinkRaiseTick', ret: 'null', preRaises: [],
      postRaises: [{ vid: 'a', villageId: 'v2', day: 55 }] }]]);
  // candidates-never-proposed
  cases.push(['candidates-never-proposed',
    [row({}), row({ day: 60, supply: { villages: 5, scholarKnownUnlinked: 2, villagerKnownUnlinked: 1, peerEligible: 0, shutDoor: 0 } })],
    [formEv]]);
  // no-candidates-perceived
  cases.push(['no-candidates-perceived', [row({}), row({ day: 60 })], [formEv]]);
  cases.forEach(([want, rows, events], i) => {
    const sum = summarizeSeed(mk(100 + i, rows, events, {}, '1'));
    t('class ' + want, classifySeed(sum) === want);
  });
  // broken control: missing census -> residual
  const noCensus = summarizeSeed(mk(200, null, null, {}, '1'));
  t('missing census residual', classifySeed(noCensus) === 'residual-other');
  // pre-first decline does not count as post-first judged
  const preOnly = summarizeSeed(mk(201, [row({}), row({ day: 60 })],
    [{ day: 10, channel: 'proposeLink', targetId: 'v2', ret: 'null',
       pre: { activeLinks: 0, alreadyLinked: false, scholarKnows: true, opinion: 5, villageExists: true, pendingCounter: null } },
     formEv], {}, '1'));
  t('pre-first decline not post', preOnly.judgedPost === 0 &&
    classifySeed(preOnly) === 'no-candidates-perceived');
  // counter answered walk -> declined, not unanswered
  const walked = summarizeSeed(mk(202, [row({}), row({ day: 60 })],
    [formEv,
     { day: 55, channel: 'proposeLink', targetId: 'v2', ret: 'counter',
       pre: { activeLinks: 1, alreadyLinked: false, scholarKnows: true, opinion: 5, villageExists: true, pendingCounter: null } },
     { day: 56, channel: 'answerCounter', how: 'walk', targetId: 'v2', ret: 'null',
       pre: { activeLinks: 1, alreadyLinked: false, scholarKnows: true, opinion: 5, villageExists: true, pendingCounter: { targetId: 'v2', kind: 'primary' } } }], {}, '1'));
  t('counter walked declined', classifySeed(walked) === 'proposed-declined');
  // paired analyze GO on 4 first-formed seeds
  const sel = cases.slice(4, 8);
  const before = sel.map((c, i) => mk(300 + i, null, null, {}, '0'));
  const after = sel.map((c, i) => mk(300 + i, c[1], c[2], {}, '1'));
  before.forEach(r => { r.days = 3; }); after.forEach(r => { r.days = 3; });
  const r = analyze(before, after, [300, 301, 302, 303]);
  t('identity paired', r.bars.identity === true);
  t('residual 0', r.residual === 0);
  t('firstFormed 4', r.firstFormedN === 4);
  t('go', r.bars.go === true);
  const afterBad = after.map(x => Object.assign({}, x));
  afterBad[0] = Object.assign({}, afterBad[0], { standing: 601 });
  const r3 = analyze(before, afterBad, [300, 301, 302, 303]);
  t('identity fails on diff', r3.bars.identity === false && r3.bars.go === false);
  console.log('selftest ' + pass + '/' + (pass + fail));
  process.exitCode = fail ? 1 : 0;
}
if (require.main === module) {
  if (process.argv.includes('--selftest')) selftest();
  else {
    const seeds = argvVal('--seeds', '').split(',').map(s => parseInt(s.trim(), 10)).filter(Number.isFinite);
    const before = loadLeg(argvVal('--before', 'evidence/2026-12-06/perseed-secondlink-b-before'), seeds);
    const after = loadLeg(argvVal('--after', 'evidence/2026-12-06/perseed-secondlink-b-after'), seeds);
    const out = analyze(before, after, seeds);
    const outPath = argvVal('--out', null);
    if (outPath) fs.writeFileSync(path.isAbsolute(outPath) ? outPath : path.join(REPO, outPath),
      JSON.stringify(out, null, 2) + '\n');
    console.log(JSON.stringify(out, null, 2));
  }
}
module.exports = { analyze, summarizeSeed, classifySeed, gateRefusalOf, wall };
