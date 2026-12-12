// analyze-organicpool2-b.js — arm sim-organicpool2-b analyzer
// (prereg evidence/2026-12-12/sim-organicpool2-b-prereg.md S5).
// Clone of analyze-organicpool2 predecessor (raisedisp). Judges paired control
// (ROLEFIT=0 ROLEVACANCY=0, exact pre-flip staffing) vs
// treatment (both UNSET, shipped default-ON) on ORGANIC
// defaults-only villages (no substrate pins; substrateEnv all
// null + envKeys allowlist asserted). Primary = wall composite
// C = national + wins + fullSeat + wave5Faced, strict-better
// with component guards, floor-insufficient rule; mechanism =
// staffing census; deaths guardrail PEOPLE-only (monster/total
// census only, prereg S5); raise-accepted POOLED-ONLY guardrail
// (>= control -6 pooled, never gates pilot) + displacement
// census (pending-raise verb split, per-seed deltas);
// coherence + healer-share POOLED-ONLY bars (>=70% / >=8%
// pooled, never gate pilot extension; prereg S5 key change).
// ORGANICPOOL2 key change: pilot kills ONLY on catastrophic
// failure (healer<5% / conversion<80% / offered<90% either leg,
// people deaths > control+20, wins/national >=3 below control)
// or validity failure; confirm ALWAYS spends otherwise and
// pooled 16 judges lives/coherence/healer/raise (prereg S5).
// --selftest
// incl GO / wall-unmoved NO-GO / harm NO-GO / insufficient.
// Usage: node scripts/analyze-organicpool2-b.js --before <dir>[:<dir2>]
//   --after <dir>[:<dir2>] --seeds <csv> [--out <json>]
//   node scripts/analyze-organicpool2-b.js --selftest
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
      const fp = path.join(d, 'organicpool2-b-s' + seed + '-field.json');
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


// displacementPost(r, sum): raise-displacement census (prereg
// S4), same post-first boundary as funnelPost. Pending-raise
// turns = convoTurn recorded while a raise was pending for
// that person, split by what was actually taken instead of /
// as the raise answer. Descriptive only, never a gate.
function displacementPost(r, sum) {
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
  const d = { pendingTurns: 0, pendingAccept: 0, pendingDecline: 0,
    pendingRolepick: 0, pendingFiller: 0, pendingOther: 0,
    pendingOffers: 0, pendingOffersWithAccept: 0, pendingOtherIds: {} };
  events.forEach((ev, i) => {
    if (!isPost(ev, i) || !ev.pendingRaiseVillage) return;
    if (ev.channel === 'convoTurn') {
      d.pendingTurns++;
      const id = ev.choiceId || '(null)';
      if (id === 'link:accept') d.pendingAccept++;
      else if (id === 'link:decline') d.pendingDecline++;
      else if (id.indexOf('party_rolepick:') === 0) d.pendingRolepick++;
      else if (id === 'recap' || id === 'silence' || id === 'menu:more') d.pendingFiller++;
      else { d.pendingOther++; d.pendingOtherIds[id] = (d.pendingOtherIds[id] || 0) + 1; }
    } else if (ev.channel === 'convoOffer') {
      d.pendingOffers++;
      if ((ev.choiceIds || []).includes('link:accept')) d.pendingOffersWithAccept++;
    }
  });
  d.pendingRolepickShare = d.pendingTurns ? +(d.pendingRolepick / d.pendingTurns).toFixed(4) : null;
  d.pendingFillerShare = d.pendingTurns ? +(d.pendingFiller / d.pendingTurns).toFixed(4) : null;
  d.pendingAcceptShare = d.pendingTurns ? +(d.pendingAccept / d.pendingTurns).toFixed(4) : null;
  return d;
}
function pearson(xs, ys) {
  const n = xs.length;
  if (n < 3) return null;
  const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < n; i++) { num += (xs[i] - mx) * (ys[i] - my); dx += (xs[i] - mx) ** 2; dy += (ys[i] - my) ** 2; }
  if (!dx || !dy) return null;
  return +(num / Math.sqrt(dx * dy)).toFixed(4);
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
    wave5Unlock: rows.filter(r => (r.maxWave || 1) >= 5).length,
    wave5Faced: rows.filter(r => (r.allFights || []).some(f => (f.wave || 0) >= 5)).length,
    medianSurvival: median(rows.map(r => r.days || 0)),
    lost: rows.filter(r => LOST_REASONS.includes(r.endReason)).length,
    maxStanding: Math.max.apply(null, rows.map(r => r.standing || 0).concat([0])),
    maxActiveLinks: Math.max.apply(null, sums.map(s => s.maxActiveLinks || 0).concat([0])),
    deaths: rows.reduce((a, r) => a + (r.deaths || []).length, 0),
    deathsPerRun: rows.length ? +(rows.reduce((a, r) => a + (r.deaths || []).length, 0) / rows.length).toFixed(4) : null,
    villageDeathsPerRun: rows.length ? +(rows.reduce((a, r) => a + (r.deaths || []).length, 0) / rows.length).toFixed(4) : null,
    playerDeaths: rows.reduce((a, r) => a + (r.deaths || []).filter(d => d && d.player).length, 0),
    peopleDeaths: rows.reduce((a, r) => a + (r.deaths || []).filter(d => d && (d.kind === 'villager' || d.kind === 'person')).length, 0),
    peopleDeathsPerRun: rows.length ? +(rows.reduce((a, r) => a + (r.deaths || []).filter(d => d && (d.kind === 'villager' || d.kind === 'person')).length, 0) / rows.length).toFixed(4) : null,
    monsterDeaths: rows.reduce((a, r) => a + (r.deaths || []).filter(d => !(d && (d.kind === 'villager' || d.kind === 'person'))).length, 0),
    composite: rows.filter(r => r.scaleRank === 'national' || r.scaleRank === 'global').length +
      rows.filter(r => r.won).length +
      rows.filter(r => classifyTable(r).class === 'sat-full').length +
      rows.filter(r => (r.allFights || []).some(f => (f.wave || 0) >= 5)).length,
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
    const disp = displacementPost(r, sum);
    return Object.assign({}, sum, funnel, disp, {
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
// fitCoherence(rows): INDEPENDENT analyzer rule (prereg S3) —
// competence-argmax only from recorded raw fit inputs:
// healer=tend, point=patrol, scout=max(scout,forage),
// talker=teach, carrier=max(wood,stone). Coherent iff chosen
// role's analyzer score within 0.2 of analyzer top. Deliberately
// NOT the picker's formula (no occ/temper/promise terms).
function fitCoherence(rows) {
  let n = 0, coherent = 0, missing = 0;
  for (const r of rows) for (const ev of (r.secondlinkEvents || [])) {
    if (ev.channel !== 'convoTurn' || String(ev.choiceId || '').indexOf('party_rolepick:') !== 0) continue;
    if (!ev.fit || !ev.fit.comp) { missing++; continue; }
    const c = ev.fit.comp;
    const scores = { healer: c.tend || 1, point: c.patrol || 1,
      scout: Math.max(c.scout || 1, c.forage || 1), talker: c.teach || 1,
      carrier: Math.max(c.wood || 1, c.stone || 1) };
    const top = Math.max.apply(null, Object.values(scores));
    const chosen = scores[String(ev.choiceId).split(':')[1]];
    n++; if (chosen != null && chosen >= top - 0.2) coherent++;
  }
  return { n, coherent, missing, share: n ? +(coherent / n).toFixed(4) : null };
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
  const rolefit = Object.entries(counts)
    .filter(([id]) => id.indexOf('party_rolepick') === 0)
    .map(([id, n]) => ({ id, n })).sort((a, b) => b.n - a.n);
  const rolefitTotal = rolefit.reduce((a, r) => a + r.n, 0);
  const rolefitMax = rolefit.length ? Math.max.apply(null, rolefit.map(r => r.n)) : 0;
  const partyRole = counts['party_role'] || 0;
  let sittings = 0;
  for (const r of rows) for (const ev of (r.secondlinkEvents || []))
    if (ev.channel === 'talkOpen') sittings++;
  const ends = rows.reduce((a, r) => a + ((r.talkSummary || {}).endfillerEnds || 0), 0);
  const guarded = rows.reduce((a, r) => a + ((r.talkSummary || {}).endfillerGuarded || 0), 0);
  return { total, distinct: Object.keys(counts).length, filler,
    fillerShare: total ? filler / total : null,
    recap: counts['recap'] || 0, silence: counts['silence'] || 0,
    recapSilence: (counts['recap'] || 0) + (counts['silence'] || 0),
    menuMore: counts['menu:more'] || 0, linkAccept: counts['link:accept'] || 0,
    entropyBits: total ? +entropy.toFixed(4) : 0, top,
    rolefit, rolefitTotal, partyRole,
    rolefitDistinct: rolefit.length,
    rolefitMaxShare: rolefitTotal ? +(rolefitMax / rolefitTotal).toFixed(4) : null,
    rolefitScoutShare: rolefitTotal ? (counts['party_rolepick:scout'] || 0) / rolefitTotal : null,
    healerShare: rolefitTotal ? (counts['party_rolepick:healer'] || 0) / rolefitTotal : null,
    fitCoherence: fitCoherence(rows),
    offered: offeredCensus(rows),
    sittings, turnsPerSitting: sittings ? +(total / sittings).toFixed(3) : null,
    endfillerEnds: ends, endfillerGuarded: guarded };
}
// offeredCensus(rows): ROLETRIM co-primary (prereg S3/S5) —
// per rolepick event, offeredIds = union of menus the picker
// saw. Medical = predecessor definition (occupation list OR
// tend >= 1.3) from recorded fit inputs.
const MEDICAL_OCC_RE = /nurse|medic|doctor|midwife|veterinarian|paramedic|pharmacist|dentist|physical therapy/;
function offeredCensus(rows) {
  let menus = 0, healerOffered = 0, medMenus = 0, medHealer = 0, missing = 0;
  let medHealerPicks = 0;
  const perRole = {};
  for (const r of rows) for (const ev of (r.secondlinkEvents || [])) {
    if (ev.channel !== 'convoTurn' || String(ev.choiceId || '').indexOf('party_rolepick:') !== 0) continue;
    if (!Array.isArray(ev.offeredIds)) { missing++; continue; }
    menus++;
    for (const role of ['point', 'healer', 'carrier', 'talker', 'scout'])
      if (ev.offeredIds.includes('party_rolepick:' + role)) perRole[role] = (perRole[role] || 0) + 1;
    const hasHealer = ev.offeredIds.includes('party_rolepick:healer');
    if (hasHealer) healerOffered++;
    const fit = ev.fit || {};
    const medical = MEDICAL_OCC_RE.test(String(fit.occ || '')) ||
      ((fit.comp || {}).tend || 1) >= 1.3;
    if (medical) { medMenus++; if (hasHealer) medHealer++;
      if (ev.choiceId === 'party_rolepick:healer') medHealerPicks++; }
  }
  return { menus, healerOffered, medMenus, medHealer, missing, perRole,
    healerShare: menus ? +(healerOffered / menus).toFixed(4) : null,
    medHealerShare: medMenus ? +(medHealer / medMenus).toFixed(4) : null,
    medPicks: medMenus, medHealerPicks,
    medConversion: medMenus ? +(medHealerPicks / medMenus).toFixed(4) : null };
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
  const checkLeg = (rows, leg, rolefit, rolevacancy) => rows.forEach((r, i) => {
    check(r.arm === 'organicpool2-b', leg + ' seed ' + seeds[i] + ' arm');
    check(Array.isArray(r.secondlinkDaily) && r.secondlinkDaily.every(x => x && x.table && 'seat' in x.table), leg + ' seed ' + seeds[i] + ' table fields');
    check(r.policy === 'risk-aware', leg + ' seed ' + seeds[i] + ' policy');
    check(r.censusEnv === '1', leg + ' seed ' + seeds[i] + ' censusEnv');
    check((r.talkEnv != null ? r.talkEnv : null) === null, leg + ' seed ' + seeds[i] + ' talkEnv');
    check((r.raiserEnv != null ? r.raiserEnv : null) === null, leg + ' seed ' + seeds[i] + ' raiserEnv');
    check((r.turnpickEnv != null ? r.turnpickEnv : null) === null, leg + ' seed ' + seeds[i] + ' turnpickEnv');
    check((r.endfillerEnv != null ? r.endfillerEnv : null) === null, leg + ' seed ' + seeds[i] + ' endfillerEnv');
    check((r.rolefitEnv != null ? r.rolefitEnv : null) === rolefit, leg + ' seed ' + seeds[i] + ' rolefitEnv');
    check((r.rolepickEnv != null ? r.rolepickEnv : null) === null, leg + ' seed ' + seeds[i] + ' rolepickEnv');
    check((r.acceptfloorEnv != null ? r.acceptfloorEnv : null) === null, leg + ' seed ' + seeds[i] + ' acceptfloorEnv');
    check((r.rolevacancyEnv != null ? r.rolevacancyEnv : null) === rolevacancy, leg + ' seed ' + seeds[i] + ' rolevacancyEnv');
    check((r.roletrimEnv != null ? r.roletrimEnv : null) === null, leg + ' seed ' + seeds[i] + ' roletrimEnv');
    check((r.secondlinkEvents || []).every(ev =>
      String(ev.choiceId || '').indexOf('party_rolepick:') !== 0 ||
      (Array.isArray(ev.offeredIds) && ev.offeredIds.includes(ev.choiceId))),
      leg + ' seed ' + seeds[i] + ' offeredIds on rolepicks');
    check((r.acceptrationEnv != null ? r.acceptrationEnv : null) === null, leg + ' seed ' + seeds[i] + ' acceptrationEnv');
    check(r.substrateEnv && Object.values(r.substrateEnv).every(v => v === null),
      leg + ' seed ' + seeds[i] + ' substrateEnv all null');
    check(Array.isArray(r.envKeys) && r.envKeys.every(k =>
      ['PATH','HOME','SEEDS','DAYS','RUN','MODE','OUTDIR','SECONDLINK_CENSUS','ROLEFIT','ROLEVACANCY'].indexOf(k) >= 0),
      leg + ' seed ' + seeds[i] + ' envKeys allowlist');
    check(Array.isArray(r.secondlinkDaily) && r.secondlinkDaily.length > 0,
      leg + ' seed ' + seeds[i] + ' census rows');
    check(Array.isArray(r.secondlinkEvents), leg + ' seed ' + seeds[i] + ' events array');
    check((r.sysSays || []).length === r.sysSayCalls, leg + ' seed ' + seeds[i] + ' sysSay completeness');
    check((r.instrumentErrors || []).length === 0,
      leg + ' seed ' + seeds[i] + ' instrumentErrors: ' + JSON.stringify((r.instrumentErrors || []).slice(0, 3)));
    check(Array.isArray(r.allFights), leg + ' seed ' + seeds[i] + ' allFights');
  });
  checkLeg(before, 'before', '0', '0');
  checkLeg(after, 'after', null, null);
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
        'offerWithAcceptPost', 'acceptTurnsPost', 'declineTurnsPost',
        'pendingTurns', 'pendingAccept', 'pendingDecline', 'pendingRolepick',
        'pendingFiller', 'pendingOther', 'pendingOffers', 'pendingOffersWithAccept']) {
        pooled[k] = (pooled[k] || 0) + (r[k] || 0);
      }
    }
    return pooled;
  };
  const pooledBefore = pooledOf(bSums), pooledAfter = pooledOf(aSums);
  const n = seeds.length;
  const turnsBefore = turnCensus(before), turnsAfter = turnCensus(after);
  const insufficientTurns = n >= 16 ? turnsAfter.rolefitTotal < 100 : turnsAfter.rolefitTotal < 50;
  const insufficientMedical = n >= 16 && turnsAfter.offered.medPicks < 20;
  const wallFloor = n >= 16 && (wb.composite + wa.composite) < 4;
  const insufficient = insufficientTurns || insufficientMedical || wallFloor;
  const peopleGuard = wa.peopleDeaths <= Math.max(wb.peopleDeaths * 1.10, wb.peopleDeaths + 5);
  // Raise-accepted POOLED-ONLY (prereg S5 key change): never
  // gates pilot extension; pooled bar >= control -6 (same
  // per-seed tolerance as predecessor -3/8, judged at n=16).
  const raiseDelta = pooledAfter.raiseAcceptedPost - pooledBefore.raiseAcceptedPost;
  const raiseGuardPooled = raiseDelta >= -6;
  const guardrails = secondA >= secondB - 1 &&
    wa.lost <= wb.lost + 1 && wa.medianSurvival >= wb.medianSurvival - 5 &&
    (n < 16 || raiseGuardPooled) &&
    turnsAfter.fillerShare <= turnsBefore.fillerShare + 0.03 &&
    peopleGuard; // deaths total/monster = census only (prereg S5)
  const wallMove = wa.composite > wb.composite &&
    wa.national >= wb.national - 1 && wa.wins >= wb.wins - 1 &&
    wa.tableFull >= wb.tableFull - 1 && wa.wave5Faced >= wb.wave5Faced - 1;
  const dispDeltas = seeds.map((seed, i) => ({
    seed,
    acceptedDelta: (aSums[i].raiseAcceptedPost || 0) - (bSums[i].raiseAcceptedPost || 0),
    seatedDelta: (aSums[i].seatedRaisePost || 0) - (bSums[i].seatedRaisePost || 0),
    offeredDelta: (aSums[i].offerWithAcceptPost || 0) - (bSums[i].offerWithAcceptPost || 0),
    stagedDelta: (aSums[i].raiseStagedPost || 0) - (bSums[i].raiseStagedPost || 0),
    expiredDelta: (aSums[i].raiseExpiredPost || 0) - (bSums[i].raiseExpiredPost || 0),
    pendingRolepickDelta: (aSums[i].pendingRolepick || 0) - (bSums[i].pendingRolepick || 0),
  }));
  const pendingShare = pooled => pooled.pendingTurns
    ? pooled.pendingRolepick / pooled.pendingTurns : null;
  const dispReading = raiseDelta >= 0 ? 'no-raise-drop'
    : (pooledAfter.seatedRaisePost < pooledBefore.seatedRaisePost ||
       pooledAfter.offerWithAcceptPost < pooledBefore.offerWithAcceptPost ||
       (pendingShare(pooledAfter) != null && pendingShare(pooledBefore) != null &&
        pendingShare(pooledAfter) - pendingShare(pooledBefore) >= 0.02))
      ? 'displacement-consistent' : 'perturbation-consistent';
  const displacement = {
    deltas: dispDeltas,
    corrAcceptedSeated: pearson(dispDeltas.map(d => d.acceptedDelta), dispDeltas.map(d => d.seatedDelta)),
    corrAcceptedOffered: pearson(dispDeltas.map(d => d.acceptedDelta), dispDeltas.map(d => d.offeredDelta)),
    corrAcceptedPendingRolepick: pearson(dispDeltas.map(d => d.acceptedDelta), dispDeltas.map(d => d.pendingRolepickDelta)),
    pendingRolepickShareControl: pendingShare(pooledBefore) != null ? +pendingShare(pooledBefore).toFixed(4) : null,
    pendingRolepickShareTreatment: pendingShare(pooledAfter) != null ? +pendingShare(pooledAfter).toFixed(4) : null,
    reading: dispReading,
  };
  // ORGANICPOOL2 catastrophic pilot kill (prereg S5): the ONLY
  // pilot gate besides validity. Everything else pooled-only.
  const catastrophicReasons = [];
  if (turnsAfter.healerShare == null || turnsAfter.healerShare < 0.05)
    catastrophicReasons.push('healer-share<5%');
  if (turnsAfter.offered.medConversion == null || turnsAfter.offered.medConversion < 0.80)
    catastrophicReasons.push('medical-conversion<80%');
  if ([turnsAfter.offered.healerShare, turnsAfter.offered.medHealerShare,
       turnsBefore.offered.healerShare, turnsBefore.offered.medHealerShare]
      .some(v => v == null || v < 0.90))
    catastrophicReasons.push('offered<90%');
  if (wa.peopleDeaths > wb.peopleDeaths + 20)
    catastrophicReasons.push('people-deaths>control+20');
  if (wa.wins <= wb.wins - 3) catastrophicReasons.push('wins-collapse>=3');
  if (wa.national <= wb.national - 3) catastrophicReasons.push('national-collapse>=3');
  const catastrophic = catastrophicReasons.length > 0;
  const bars = {
    catastrophic, catastrophicReasons,
    insufficientTurns, insufficientMedical, wallFloor, insufficient,
    completeness: residual === 0 &&
      Object.values(distTreatment).reduce((x, y) => x + y, 0) === n &&
      Object.values(distControl).reduce((x, y) => x + y, 0) === n,
    coverage: perSeed.every(p => p.control.coverageOk && p.treatment.coverageOk),
    guardrails, peopleGuard, wallMove, raiseDelta, raiseGuardPooled,
    compositeControl: wb.composite, compositeTreatment: wa.composite,
    fullSeatControl: wb.tableFull, fullSeatTreatment: wa.tableFull,
    fullSeatDelta: wa.tableFull - wb.tableFull,
    fullSeatWatch: (n >= 16 && wa.tableFull === 0) || (wa.tableFull - wb.tableFull) <= -1,
    monsterDeathsControl: wb.monsterDeaths, monsterDeathsTreatment: wa.monsterDeaths,
    peopleDeathsControl: wb.peopleDeaths, peopleDeathsTreatment: wa.peopleDeaths,
    senseRefusal: perSeed.every(p => p.control.refusalMax <= 2 && p.treatment.refusalMax <= 2),
    validity: validity.length === 0,
    pilotExtension: n === 8 && !catastrophic && validity.length === 0,
    pilotDistinct: turnsAfter.rolefitDistinct,
    pilotMaxShare: turnsAfter.rolefitMaxShare,
    pilotRolefitCount: turnsAfter.rolefitTotal,
  };
  bars.variety = turnsAfter.rolefitDistinct >= 3 &&
    turnsAfter.rolefitMaxShare != null && turnsAfter.rolefitMaxShare <= 0.60 &&
    turnsAfter.rolefitTotal >= (n >= 16 ? 100 : 50);
  bars.healer = turnsAfter.healerShare != null && turnsAfter.healerShare >= 0.08;
  bars.offered = turnsAfter.offered.healerShare != null &&
    turnsAfter.offered.healerShare >= 0.90 &&
    turnsAfter.offered.medHealerShare != null &&
    turnsAfter.offered.medHealerShare >= 0.90 &&
    turnsBefore.offered.healerShare != null &&
    turnsBefore.offered.healerShare >= 0.90 &&
    turnsBefore.offered.medHealerShare != null &&
    turnsBefore.offered.medHealerShare >= 0.90;
  bars.medicalConversion = turnsAfter.offered.medConversion != null &&
    turnsAfter.offered.medConversion >= 0.70;
  bars.coherence = turnsAfter.fitCoherence.share != null &&
    turnsAfter.fitCoherence.share >= 0.70 && turnsAfter.fitCoherence.missing === 0;
  bars.filler = turnsAfter.fillerShare <= turnsBefore.fillerShare + 0.03;
  bars.mechanism = bars.offered && bars.medicalConversion && bars.variety &&
    bars.healer && bars.coherence;
  bars.go = n >= 16 && !insufficient && bars.wallMove && bars.mechanism &&
    bars.filler && bars.completeness && bars.coverage &&
    bars.guardrails && bars.senseRefusal && bars.validity;
  bars.verdict = n < 16
    ? (bars.pilotExtension ? 'PILOT-EXTENSION-MET' : 'KILLED-AT-PILOT')
    : bars.go ? 'GO'
    : (!bars.guardrails || !bars.validity || !bars.completeness || !bars.coverage || !bars.senseRefusal)
      ? 'NO-GO'
      : insufficient ? 'INSUFFICIENT-DATA' : 'NO-GO';
  return {
    seeds, perSeed, distributionTreatment: distTreatment,
    distributionControl: distControl, residual,
    firstFormedControl: firstB, firstFormedTreatment: firstA,
    secondControl: secondB, secondTreatment: secondA,
    secondRateControl: firstB ? secondB / firstB : null,
    secondRateTreatment: firstA ? secondA / firstA : null,
    pooledBefore, pooledAfter,
    wallBefore: wb, wallAfter: wa, validityErrors: validity, bars, displacement,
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
    seed, arm: 'organicpool2-b', policy: 'risk-aware', mode: leg, leg,
    censusEnv: '1', talkEnv: null, raiserEnv: null,
    turnpickEnv: null, endfillerEnv: null, rolefitEnv: leg === 'after' ? null : '0', rolepickEnv: null, acceptfloorEnv: null, rolevacancyEnv: leg === 'after' ? null : '0', roletrimEnv: null, acceptrationEnv: null,
    substrateEnv: { TIERSTRIKE: null, GEARACCESS: null, HOLDERLAUNCH: null, PARTYSTART: null, SENSEEXPED: null, SPEARGATE: null, BOWOPEN: null, VETREENGAGE: null, PARTYSIZE4: null, FLEEREPAIR2: null, FIGHTALLY2: null, FLEESTAY: null, LEADSHIELD: null },
    envKeys: leg === 'after' ? ['HOME','MODE','OUTDIR','PATH','RUN','SECONDLINK_CENSUS','SEEDS'] : ['HOME','MODE','OUTDIR','PATH','ROLEFIT','ROLEVACANCY','RUN','SECONDLINK_CENSUS','SEEDS'],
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
  t('pilot extension blocked (no rolefits, insufficient)', r.bars.pilotExtension === false && r.bars.insufficientTurns === true);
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
  bad[0] = Object.assign({}, bad[0], { roletrimEnv: '1' });
  t('validity fails on spelled substrate label', analyze(before, bad, seeds).bars.validity === false);
  const bad2 = after.map(x => Object.assign({}, x));
  bad2[0] = Object.assign({}, bad2[0], { acceptrationEnv: '0' });
  t('validity fails on acceptration label', analyze(before, bad2, seeds).bars.validity === false);
  const bad3 = before.map(x => Object.assign({}, x));
  bad3[0] = Object.assign({}, bad3[0], { rolefitEnv: '1' });
  t('validity fails on control rolefit label', analyze(bad3, after, seeds).bars.validity === false);
  const trow = (day, t) => row({ day, table: Object.assign({ seat: 'none', waiting: false, done: false, previewSeat: null, previewReady: false }, t) });
  const tmk = (rows, sit) => ({ secondlinkDaily: rows, sitSummary: sit || {} });
  t('table never-offered', classifyTable(tmk([trow(50, {})])).class === 'never-offered');
  t('table offered-not-sat', classifyTable(tmk([trow(95, { waiting: true, previewSeat: 'lesser', previewReady: true })])).class === 'offered-not-sat');
  t('table sat-lesser ctx kind', classifyTable(tmk([trow(95, { waiting: true, previewSeat: 'lesser' }), trow(96, { done: true })], { sitverbSat: 1, sitverbSeatKind: 'lesser', sitverbSeatDay: 96 })).class === 'sat-lesser');
  t('table sat-full preview kind', classifyTable(tmk([trow(95, { waiting: true, previewSeat: 'full' }), trow(96, { done: true })])).class === 'sat-full');
  t('table sat-unknown-kind', classifyTable(tmk([trow(96, { done: true })])).class === 'sat-unknown-kind');
  t('table broken missing census', classifyTable({}).class === 'never-offered');
  // broken controls: deaths breach / max-share miss / count miss / filler breach
  const flatFit = { occ: 'nurse', comp: { tend: 1, patrol: 1, hunt: 1, scout: 1, forage: 1, teach: 1, wood: 1, stone: 1 }, hp: 100, sick: false, temper: 'steady', held: {} };
  const flatNonMed = Object.assign({}, flatFit, { occ: 'baker' });
  const ALL_ROLES = ['point', 'healer', 'carrier', 'talker', 'scout']
    .map(r2 => 'party_rolepick:' + r2);
  // medical fit on healer picks + every 10th turn, so clean
  // treatment conversion = 15/19 per seed (>=70%) and control
  // has medical menus (offered both-legs bar exercisable).
  const mkTurns = ids => ids.map((id, i) => ({ channel: 'convoTurn', choiceId: id,
    offeredIds: String(id).indexOf('party_rolepick:') === 0 ? ALL_ROLES : null,
    fit: String(id).indexOf('party_rolepick:') === 0
      ? (id === 'party_rolepick:healer' || i % 20 === 0 ? flatFit : flatNonMed) : null }));
  const scoutIds = Array(60).fill('party_rolepick:scout')
    .concat(Array(20).fill('recap'), Array(20).fill('dlg:more'));
  const variedIds = ['scout', 'point', 'healer', 'carrier']
    .reduce((a, r2) => a.concat(Array(15).fill('party_rolepick:' + r2)), [])
    .concat(Array(20).fill('recap'), Array(20).fill('dlg:more'));
  const bRows = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(scoutIds)), 'before'));
  const aRows = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(variedIds)), 'after'));
  const okPilot = analyze(bRows, aRows, seeds);
  t('clean pilot extension met', okPilot.bars.pilotExtension === true);
  t('clean pilot variety stats', okPilot.turnsAfter.rolefitDistinct === 4 &&
    okPilot.turnsAfter.rolefitMaxShare === 0.25 && okPilot.turnsAfter.rolefitTotal === 480);
  t('control scout monotony', okPilot.turnsBefore.rolefitDistinct === 1 &&
    okPilot.turnsBefore.rolefitMaxShare === 1);
  const deadRows = aRows.map(x => Object.assign({}, x, { deaths: Array(50).fill({ kind: 'monster' }) }));
  const bDead = bRows.map(x => Object.assign({}, x, { deaths: Array(10).fill({ kind: 'monster' }) }));
  const monsterSurge = analyze(bDead, deadRows, seeds);
  t('monster-deaths surge alone does NOT block extension', monsterSurge.bars.pilotExtension === true &&
    monsterSurge.wallAfter.monsterDeaths === 400 && monsterSurge.wallBefore.monsterDeaths === 80 &&
    monsterSurge.bars.peopleGuard === true);
  const peopleDeadRows = aRows.map(x => Object.assign({}, x, { deaths: Array(50).fill({ kind: 'villager' }) }));
  const bPeopleDead = bRows.map(x => Object.assign({}, x, { deaths: Array(10).fill({ kind: 'person' }) }));
  t('people-deaths >control+20 catastrophic blocks extension', analyze(bPeopleDead, peopleDeadRows, seeds).bars.pilotExtension === false);
  // ORGANICPOOL2: pooled-form people breach within +20 does NOT
  // block pilot (lives judged pooled); pooled cap still binds GO.
  const peopleMidRows = aRows.map(x => Object.assign({}, x, { deaths: Array(12).fill({ kind: 'villager' }) }));
  const peopleMid = analyze(bPeopleDead, peopleMidRows, seeds);
  t('pilot people breach within +20 does NOT block (pooled-only lives)',
    peopleMid.bars.peopleGuard === false && peopleMid.bars.catastrophic === false &&
    peopleMid.bars.pilotExtension === true);
  const scoutAfter = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(scoutIds)), 'after'));
  t('scout monotony catastrophic (healer 0%) blocks extension', analyze(bRows, scoutAfter, seeds).bars.pilotExtension === false);
  const maxShareIds = Array(40).fill('party_rolepick:scout')
    .concat(Array(10).fill('party_rolepick:healer'), Array(10).fill('party_rolepick:point'),
      Array(20).fill('recap'), Array(20).fill('dlg:more'));
  const maxShareAfter = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(maxShareIds).map(ev =>
      String(ev.choiceId).indexOf('party_rolepick:') === 0
        ? Object.assign({}, ev, { fit: ev.choiceId === 'party_rolepick:healer' ? flatFit : flatNonMed }) : ev)), 'after'));
  const maxShareRes = analyze(bRows, maxShareAfter, seeds);
  t('pilot max-share miss does NOT block (pooled-only variety)',
    maxShareRes.bars.variety === false && maxShareRes.bars.pilotExtension === true);
  const fewIds = ['scout', 'point', 'healer'].reduce((a, r2) => a.concat(['party_rolepick:' + r2]), [])
    .concat(Array(20).fill('dlg:more'));
  const fewAfter = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(fewIds)), 'after'));
  const fewCleanIds = ['scout', 'point', 'healer']
    .reduce((a, r2) => a.concat(Array(2).fill('party_rolepick:' + r2)), [])
    .concat(Array(20).fill('dlg:more'));
  const fewCleanAfter = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(fewCleanIds).map(ev =>
      String(ev.choiceId).indexOf('party_rolepick:') === 0
        ? Object.assign({}, ev, { fit: ev.choiceId === 'party_rolepick:healer' ? flatFit : flatNonMed }) : ev)), 'after'));
  const fewCleanRes = analyze(bRows, fewCleanAfter, seeds);
  t('pilot count miss does NOT block (pooled-only count)',
    fewCleanRes.turnsAfter.rolefitTotal < 50 && fewCleanRes.bars.pilotExtension === true);
  const fillerIds2 = variedIds.concat(Array(200).fill('recap'));
  const fillerAfter = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(fillerIds2)), 'after'));
  const fillerRes = analyze(bRows, fillerAfter, seeds);
  t('filler breach fails filler bar but does NOT block pilot (pooled-only)',
    fillerRes.bars.filler === false && fillerRes.bars.pilotExtension === true);
  const noHealerIds = ['scout', 'point', 'carrier', 'talker']
    .reduce((a, r2) => a.concat(Array(15).fill('party_rolepick:' + r2)), [])
    .concat(Array(20).fill('recap'), Array(20).fill('dlg:more'));
  const noHealerAfter = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(noHealerIds)), 'after'));
  t('healer-share zero fails healer bar (conversion also fails there)',
    analyze(bRows, noHealerAfter, seeds).bars.healer === false);
  // ORGANICPOOL2 broken controls: pilot healer share 2/60=3.3%
  // (<5% catastrophic) MUST block; 4/60=6.7% (>=5%, <8% pooled
  // bar) must NOT block (pooled-only, prereg S5).
  const lowHealerIds = ['scout', 'point', 'carrier']
      .reduce((a, r2) => a.concat(Array(15).fill('party_rolepick:' + r2)), [])
      .concat(Array(13).fill('party_rolepick:talker'),
        Array(2).fill('party_rolepick:healer'),
        Array(20).fill('recap'), Array(20).fill('dlg:more'));
  const lowHealerTurns = () => mkTurns(lowHealerIds).map(ev =>
    String(ev.choiceId).indexOf('party_rolepick:') === 0
      ? Object.assign({}, ev, { fit: ev.choiceId === 'party_rolepick:healer' ? flatFit : flatNonMed }) : ev);
  const lowHealerAfter = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(lowHealerTurns()), 'after'));
  const lowHealerRes = analyze(bRows, lowHealerAfter, seeds);
  t('pilot healer-share <5% catastrophic blocks extension',
    lowHealerRes.bars.healer === false &&
    lowHealerRes.turnsAfter.healerShare < 0.05 &&
    lowHealerRes.bars.medicalConversion === true &&
    lowHealerRes.bars.catastrophic === true &&
    lowHealerRes.bars.pilotExtension === false);
  const midHealerIds = ['scout', 'point', 'carrier']
      .reduce((a, r2) => a.concat(Array(15).fill('party_rolepick:' + r2)), [])
      .concat(Array(11).fill('party_rolepick:talker'),
        Array(4).fill('party_rolepick:healer'),
        Array(20).fill('recap'), Array(20).fill('dlg:more'));
  const midHealerAfter = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(midHealerIds).map(ev =>
      String(ev.choiceId).indexOf('party_rolepick:') === 0
        ? Object.assign({}, ev, { fit: ev.choiceId === 'party_rolepick:healer' ? flatFit : flatNonMed }) : ev)), 'after'));
  const midHealerRes = analyze(bRows, midHealerAfter, seeds);
  t('pilot healer-share 6.7% miss does NOT block extension (pooled-only)',
    midHealerRes.bars.healer === false &&
    midHealerRes.turnsAfter.healerShare >= 0.05 &&
    midHealerRes.turnsAfter.healerShare < 0.08 &&
    midHealerRes.bars.medicalConversion === true &&
    midHealerRes.bars.pilotExtension === true);
  const incoherentFit = { occ: 'er nurse', comp: { tend: 1.4, patrol: 0.7, hunt: 1, scout: 0.7, forage: 1, teach: 1, wood: 1, stone: 1 }, hp: 100, sick: false, temper: 'steady', held: {} };
  const incoherentAfter = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(variedIds).map(ev =>
      String(ev.choiceId).indexOf('party_rolepick:') === 0
        ? Object.assign({}, ev, { fit: incoherentFit }) : ev)), 'after'));
  const incoh = analyze(bRows, incoherentAfter, seeds);
  t('coherence miss fails coherence bar', incoh.bars.coherence === false);
  // ORGANICPOOL2 broken control: pilot coherence 50% (<70%)
  // isolated (healer picks medical+coherent, conversion 100%,
  // point coherent, scout/carrier incoherent) must NOT block
  // extension (pooled-only, prereg S5).
  const incohNonMed = { occ: 'baker', comp: { tend: 0.7, patrol: 1.4, hunt: 1, scout: 0.7, forage: 0.7, teach: 0.7, wood: 0.7, stone: 0.7 }, hp: 100, sick: false, temper: 'steady', held: {} };
  const incohTurns = () => mkTurns(variedIds).map(ev =>
    String(ev.choiceId).indexOf('party_rolepick:') === 0
      ? Object.assign({}, ev, { fit: ev.choiceId === 'party_rolepick:healer' ? flatFit : incohNonMed }) : ev);
  const incohIsoAfter = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(incohTurns()), 'after'));
  const incohIso = analyze(bRows, incohIsoAfter, seeds);
  t('pilot coherence miss does NOT block extension (pooled-only)',
    incohIso.bars.coherence === false &&
    incohIso.turnsAfter.fitCoherence.share < 0.70 &&
    incohIso.bars.medicalConversion === true &&
    incohIso.bars.healer === true &&
    incohIso.bars.pilotExtension === true);
  t('coherence clean on flat fit', okPilot.turnsAfter.fitCoherence.share === 1 &&
    okPilot.bars.coherence === true && okPilot.bars.healer === true);
  t('offered clean on full menus', okPilot.turnsAfter.offered.healerShare === 1 &&
    okPilot.turnsAfter.offered.medHealerShare === 1 && okPilot.bars.offered === true);
  const trimIds = ['scout', 'point', 'carrier', 'talker', 'healer']
    .reduce((a, r2) => a.concat(Array(15).fill('party_rolepick:' + r2)), [])
    .concat(Array(20).fill('recap'), Array(20).fill('dlg:more'));
  const trimAfter = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(trimIds).map(ev =>
      String(ev.choiceId).indexOf('party_rolepick:') === 0
        ? Object.assign({}, ev, { offeredIds: ev.offeredIds.filter(x => x !== 'party_rolepick:healer' || ev.choiceId === 'party_rolepick:healer') })
        : ev)), 'after'));
  const trimRes = analyze(bRows, trimAfter, seeds);
  t('offered-share miss blocks extension', trimRes.bars.offered === false &&
    trimRes.bars.pilotExtension === false && trimRes.turnsAfter.offered.healerShare < 0.9);
  const bad4 = after.map(x => Object.assign({}, x));
  bad4[0] = Object.assign({}, bad4[0], { rolevacancyEnv: '0' });
  t('validity fails on rolevacancy label', analyze(before, bad4, seeds).bars.validity === false);
  t('medical conversion clean >=70%', okPilot.bars.medicalConversion === true &&
    okPilot.turnsAfter.offered.medConversion >= 0.7);
  const convAfter = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(variedIds).map(ev =>
      String(ev.choiceId).indexOf('party_rolepick:') === 0
        ? Object.assign({}, ev, { fit: flatFit }) : ev)), 'after'));
  const convRes = analyze(bRows, convAfter, seeds);
  t('medical-conversion miss blocks extension', convRes.bars.medicalConversion === false &&
    convRes.bars.pilotExtension === false && convRes.turnsAfter.offered.medConversion < 0.7);
  const trimBefore = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(scoutIds).map(ev =>
      String(ev.choiceId).indexOf('party_rolepick:') === 0
        ? Object.assign({}, ev, { offeredIds: ev.offeredIds.filter(x => x !== 'party_rolepick:healer') }) : ev)), 'before'));
  t('offered miss on control leg fails offered bar',
    analyze(trimBefore, aRows, seeds).bars.offered === false);
  const badSub = aRows.map(x => Object.assign({}, x));
  badSub[0] = Object.assign({}, badSub[0], { substrateEnv: Object.assign({}, badSub[0].substrateEnv, { GEARACCESS: '1' }) });
  t('validity fails on substrate pin label', analyze(bRows, badSub, seeds).bars.validity === false);
  const badKeys = aRows.map(x => Object.assign({}, x));
  badKeys[0] = Object.assign({}, badKeys[0], { envKeys: badKeys[0].envKeys.concat(['FLEESTAY']) });
  t('validity fails on envKeys outside allowlist', analyze(bRows, badKeys, seeds).bars.validity === false);
  const badSpelled = aRows.map(x => Object.assign({}, x));
  badSpelled[0] = Object.assign({}, badSpelled[0], { rolefitEnv: '1' });
  t('validity fails on spelled =1 treatment label', analyze(bRows, badSpelled, seeds).bars.validity === false);
  // pooled-16 verdict cases (prereg S5): mechanism-clean rows,
  // wall fields staged per case.
  const seeds16 = Array.from({ length: 16 }, (_, i) => i + 1);
  const wallify = (rows, nWall) => rows.map((x, i) => i < nWall
    ? Object.assign({}, x, { scaleRank: 'national', won: true, maxWave: 5,
        allFights: [{ wave: 5 }], sitSummary: { sitverbSat: 1, sitverbSeatKind: 'full', sitverbSeatDay: 90 } })
    : x);
  const b16 = seeds16.map(s2 => Object.assign(mk(s2, [row({ day: 50 }), row({ day: 51 })],
    [formEv, staged].concat(mkTurns(scoutIds)), 'before'), { gameDays: 4 }));
  const a16 = seeds16.map(s2 => Object.assign(mk(s2, [row({ day: 50 }), row({ day: 51 })],
    [formEv, staged].concat(mkTurns(variedIds)), 'after'), { gameDays: 4 }));
  const goRes = analyze(b16, wallify(a16, 2), seeds16);
  t('pooled GO wall moves + mechanism', goRes.bars.go === true && goRes.bars.verdict === 'GO' &&
    goRes.bars.compositeTreatment === 8 && goRes.bars.compositeControl === 0);
  const unmoved = analyze(wallify(b16, 1), wallify(a16, 1), seeds16);
  t('pooled wall-unmoved NO-GO', unmoved.bars.go === false && unmoved.bars.verdict === 'NO-GO' &&
    unmoved.bars.wallMove === false && unmoved.bars.insufficient === false);
  const floor = analyze(b16, a16, seeds16);
  t('pooled floor INSUFFICIENT-DATA', floor.bars.verdict === 'INSUFFICIENT-DATA' &&
    floor.bars.wallFloor === true && floor.bars.go === false);
  const harm = analyze(b16, wallify(a16, 2).map(x => Object.assign({}, x,
    { deaths: Array(50).fill({ kind: 'villager' }) })), seeds16);
  t('pooled harm NO-GO outranks', harm.bars.verdict === 'NO-GO' && harm.bars.guardrails === false);
  const monsterGo = analyze(b16, wallify(a16, 2).map(x => Object.assign({}, x,
    { deaths: Array(90).fill({ kind: 'monster' }) })), seeds16);
  t('pooled monster surge does NOT block GO', monsterGo.bars.go === true &&
    monsterGo.bars.monsterDeathsTreatment === 1440 && monsterGo.bars.fullSeatWatch === false);
  const compDropB = wallify(b16, 2);
  const compDropA = a16.map((x, i) => i < 4 ? Object.assign({}, x, { won: true }) : x);
  const compDrop = analyze(compDropB, compDropA, seeds16);
  t('component drop blocks GO despite composite', compDrop.bars.wallMove === false &&
    compDrop.bars.verdict === 'NO-GO');
  const peopleB = b16.map(x => Object.assign({}, x, { deaths: Array(2).fill({ kind: 'villager' }) }));
  const peopleA = wallify(a16, 2).map(x => Object.assign({}, x, { deaths: Array(4).fill({ kind: 'person' }) }));
  t('people-deaths breach blocks guardrails', analyze(peopleB, peopleA, seeds16).bars.peopleGuard === false);
  // Raise broken controls (carried) (prereg S4/S5): pilot raise drop
  // alone must NOT block extension; pooled breach beyond -6
  // MUST block GO; displacement census counts exactly.
  const acceptEv = day => ({ day, channel: 'acceptLinkRaise', vid: 'a', targetId: 'v2', ret: 'ok', pre: { activeLinks: 1 } });
  const bRaise = bRows.map(x => Object.assign({}, x,
    { secondlinkEvents: x.secondlinkEvents.concat([acceptEv(56), acceptEv(57), acceptEv(58)]) }));
  const pilotRaiseDrop = analyze(bRaise, aRows, seeds);
  t('pilot raise drop -24 does NOT block extension (pooled-only)',
    pilotRaiseDrop.bars.raiseDelta === -24 && pilotRaiseDrop.bars.pilotExtension === true &&
    pilotRaiseDrop.bars.guardrails === true);
  const bWin = bRows.map((x, i) => i < 4 ? Object.assign({}, x, { won: true, scaleRank: 'national' }) : x);
  const collapseRes = analyze(bWin, aRows, seeds);
  t('pilot wins+national collapse >=3 catastrophic blocks',
    collapseRes.bars.catastrophic === true && collapseRes.bars.pilotExtension === false &&
    collapseRes.bars.catastrophicReasons.includes('wins-collapse>=3') &&
    collapseRes.bars.catastrophicReasons.includes('national-collapse>=3'));
  const bWin2 = bRows.map((x, i) => i < 2 ? Object.assign({}, x, { won: true, scaleRank: 'national' }) : x);
  t('pilot wins/national -2 does NOT block (pooled component guard)',
    analyze(bWin2, aRows, seeds).bars.pilotExtension === true);
  const b16Raise = b16.map(x => Object.assign({}, x,
    { secondlinkEvents: x.secondlinkEvents.concat([acceptEv(56)]) }));
  const pooledRaiseBreach = analyze(b16Raise, wallify(a16, 2), seeds16);
  t('pooled raise breach -16 blocks GO', pooledRaiseBreach.bars.raiseDelta === -16 &&
    pooledRaiseBreach.bars.raiseGuardPooled === false &&
    pooledRaiseBreach.bars.guardrails === false && pooledRaiseBreach.bars.go === false &&
    pooledRaiseBreach.bars.verdict === 'NO-GO');
  const b16RaiseSmall = b16.map((x, i) => i < 6 ? Object.assign({}, x,
    { secondlinkEvents: x.secondlinkEvents.concat([acceptEv(56)]) }) : x);
  const pooledRaiseEdge = analyze(b16RaiseSmall, wallify(a16, 2), seeds16);
  t('pooled raise exactly -6 passes guardrail', pooledRaiseEdge.bars.raiseDelta === -6 &&
    pooledRaiseEdge.bars.raiseGuardPooled === true && pooledRaiseEdge.bars.go === true);
  // ORGANICPOOL2 pooled broken controls: the same isolated
  // coherence / healer-share misses at pooled 16 DO block GO.
  const a16Incoh = wallify(seeds16.map(s2 => Object.assign(mk(s2,
    [row({ day: 50 }), row({ day: 51 })],
    [formEv, staged].concat(incohTurns()), 'after'), { gameDays: 4 })), 2);
  const pooledIncoh = analyze(b16, a16Incoh, seeds16);
  t('pooled coherence miss blocks GO', pooledIncoh.bars.coherence === false &&
    pooledIncoh.turnsAfter.fitCoherence.share < 0.70 &&
    pooledIncoh.bars.medicalConversion === true &&
    pooledIncoh.bars.wallMove === true &&
    pooledIncoh.bars.go === false && pooledIncoh.bars.verdict === 'NO-GO');
  const a16LowHealer = wallify(seeds16.map(s2 => Object.assign(mk(s2,
    [row({ day: 50 }), row({ day: 51 })],
    [formEv, staged].concat(lowHealerTurns()), 'after'), { gameDays: 4 })), 2);
  const pooledLowHealer = analyze(b16, a16LowHealer, seeds16);
  t('pooled healer-share miss blocks GO', pooledLowHealer.bars.healer === false &&
    pooledLowHealer.turnsAfter.healerShare < 0.08 &&
    pooledLowHealer.bars.medicalConversion === true &&
    pooledLowHealer.bars.coherence === true &&
    pooledLowHealer.bars.wallMove === true &&
    pooledLowHealer.bars.go === false && pooledLowHealer.bars.verdict === 'NO-GO');
  const dispEv = [
    { day: 56, channel: 'convoTurn', vid: 'a', choiceId: 'link:accept', pendingRaiseVillage: 'v2' },
    { day: 56, channel: 'convoTurn', vid: 'a', choiceId: 'link:decline', pendingRaiseVillage: 'v2' },
    { day: 57, channel: 'convoTurn', vid: 'a', choiceId: 'party_rolepick:healer', pendingRaiseVillage: 'v2' },
    { day: 57, channel: 'convoTurn', vid: 'a', choiceId: 'recap', pendingRaiseVillage: 'v2' },
    { day: 57, channel: 'convoTurn', vid: 'a', choiceId: 'ask:goal', pendingRaiseVillage: 'v2' },
    { day: 58, channel: 'convoTurn', vid: 'a', choiceId: 'party_rolepick:scout', pendingRaiseVillage: null },
    { day: 58, channel: 'convoOffer', vid: 'a', pendingRaiseVillage: 'v2', choiceIds: ['link:accept', 'ask'] },
    { day: 58, channel: 'convoOffer', vid: 'a', pendingRaiseVillage: 'v2', choiceIds: ['ask'] },
  ];
  const dispRes = displacementPost({ secondlinkEvents: [formEv].concat(dispEv) },
    { firstLinkDay: 30 });
  t('displacement census exact pending split', dispRes.pendingTurns === 5 &&
    dispRes.pendingAccept === 1 && dispRes.pendingDecline === 1 &&
    dispRes.pendingRolepick === 1 && dispRes.pendingFiller === 1 &&
    dispRes.pendingOther === 1 && dispRes.pendingOffers === 2 &&
    dispRes.pendingOffersWithAccept === 1 && dispRes.pendingRolepickShare === 0.2);
  t('pearson exact + null on zero variance', pearson([1, 2, 3], [2, 4, 6]) === 1 &&
    pearson([1, 1, 1], [2, 4, 6]) === null);
  const tc2 = turnCensus([{ secondlinkEvents: [
    { channel: 'talkOpen' }, { channel: 'convoTurn', choiceId: 'party_rolepick:scout' },
    { channel: 'convoTurn', choiceId: 'party_rolepick:scout' },
    { channel: 'convoTurn', choiceId: 'party_role' }] ,
    talkSummary: { endfillerEnds: 2, endfillerGuarded: 1 } }]);
  t('rolefit census scout share 1', tc2.rolefitTotal === 2 && tc2.rolefitScoutShare === 1 && tc2.partyRole === 1 && tc2.rolefitDistinct === 1 && tc2.rolefitMaxShare === 1);
  t('sittings+ends census', tc2.sittings === 1 && tc2.endfillerEnds === 2 && tc2.endfillerGuarded === 1);
  console.log('selftest ' + pass + '/' + (pass + fail));
  process.exitCode = fail ? 1 : 0;
}
if (require.main === module) {
  if (process.argv.includes('--selftest')) selftest();
  else {
    const seeds = argvVal('--seeds', '').split(',').map(s => parseInt(s.trim(), 10)).filter(Number.isFinite);
    const before = loadLeg(argvVal('--before', 'evidence/2026-12-12/perseed-organicpool2-b-before'), seeds);
    const after = loadLeg(argvVal('--after', 'evidence/2026-12-12/perseed-organicpool2-b-after'), seeds);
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
      turnsBefore: out.turnsBefore, turnsAfter: out.turnsAfter, displacement: out.displacement,
      perSeed: out.perSeed.map(p => ({
        seed: p.seed,
        control: { class: p.control.primary, first: p.control.firstLinkDay, maxLinks: p.control.maxActiveLinks,
          staged: p.control.raiseStagedPost, accepted: p.control.raiseAcceptedPost,
          refused: p.control.raiseRefusedPost, expired: p.control.raiseExpiredPost,
          sittings: p.control.sittingsPost, seatedRaise: p.control.seatedRaisePost,
          offerWithAccept: p.control.offerWithAcceptPost,
          acceptTurns: p.control.acceptTurnsPost, declineTurns: p.control.declineTurnsPost,
          pendingTurns: p.control.pendingTurns, pendingAccept: p.control.pendingAccept,
          pendingDecline: p.control.pendingDecline, pendingRolepick: p.control.pendingRolepick,
          pendingFiller: p.control.pendingFiller, pendingOther: p.control.pendingOther,
          pendingOffers: p.control.pendingOffers,
          pendingOffersWithAccept: p.control.pendingOffersWithAccept,
          won: p.control.won, days: p.control.days },
        treatment: { class: p.treatment.primary, first: p.treatment.firstLinkDay,
          second: p.treatment.secondLinkDay, maxLinks: p.treatment.maxActiveLinks,
          staged: p.treatment.raiseStagedPost, accepted: p.treatment.raiseAcceptedPost,
          refused: p.treatment.raiseRefusedPost, expired: p.treatment.raiseExpiredPost,
          sittings: p.treatment.sittingsPost, seatedRaise: p.treatment.seatedRaisePost,
          heldTurns: p.treatment.heldTurnsPost, offerWithAccept: p.treatment.offerWithAcceptPost,
          acceptTurns: p.treatment.acceptTurnsPost, declineTurns: p.treatment.declineTurnsPost,
          pendingTurns: p.treatment.pendingTurns, pendingAccept: p.treatment.pendingAccept,
          pendingDecline: p.treatment.pendingDecline, pendingRolepick: p.treatment.pendingRolepick,
          pendingFiller: p.treatment.pendingFiller, pendingOther: p.treatment.pendingOther,
          pendingOffers: p.treatment.pendingOffers,
          pendingOffersWithAccept: p.treatment.pendingOffersWithAccept,
          judged: p.treatment.judgedPost, gateRefused: p.treatment.gateRefusedPost,
          declined: p.treatment.declinedPost, counterStaged: p.treatment.counterStagedPost,
          won: p.treatment.won, days: p.treatment.days, maxWave: p.treatment.maxWave,
          standing: p.treatment.finalStanding, scale: p.treatment.finalScaleRank },
      })),
    }, null, 2));
  }
}
module.exports = { analyze, classifyConversion, funnelPost, displacementPost, pearson, wall, classifyTable, turnCensus, fitCoherence, offeredCensus };
