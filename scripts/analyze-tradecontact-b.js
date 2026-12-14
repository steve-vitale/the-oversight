// analyze-tradecontact-b.js — arm sim-tradecontact-b analyzer
// (prereg evidence/2026-12-12/sim-tradecontact-b-prereg.md S5).
// Give-up arm: primary = decline density <=3/30d per
// person+verb + give-up gap >=28d after 3rd consecutive
// decline + accepted/successful retained (pilot >=control-1,
// pooled >=80% and >=control-2) + absolute terms floor +
// within-window repeats =0 + filler <=control+1pp; contact
// rule (control max declines >=6). Lifetime max declines +
// old terms ratio are SECONDARY only. Judges paired control
// (TRADEGIVEUP UNSET) vs treatment (TRADEGIVEUP=1),
// TRADEPRICE=1 + TRADESTAGE=1 + TRADECOOL=2 both legs, on the shipped-default
// substrate (ROLEFIT/ROLEVACANCY/ROLETRIM/TURNPICK/ENDFILLER/
// ACCEPTFLOOR/ACCEPTRATION/ROLEPICK UNSET both legs), census
// ON both legs: primary = repetition cut with deal flow
// retained (filler vs staged control, terms/accepted/successful
// retention ratios, repeat census max-declines + within-window
// repeats, hawker yes-no-ware census), offered-pool census,
// guardrails incl people deaths (villager/person only) <=
// max(+10%, +5); monster deaths census only,
// wall both legs, validity (capture cap 250000). --equiv mode
// deep-compares unset vs =0 corpora dropping only env labels.
// Usage: node scripts/analyze-tradecontact-b.js --before <dir>[:<dir2>]
//   --after <dir>[:<dir2>] --seeds <csv> [--out <json>]
//   node scripts/analyze-tradecontact-b.js --equiv-before <dir>
//     --equiv-after <dir> --seeds <csv> [--out <json>]
//   node scripts/analyze-tradecontact-b.js --selftest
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
      const fp = path.join(d, 'tradecontact-b-s' + seed + '-field.json');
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
    deathsPerRun: rows.length ? +(rows.reduce((a, r) => a + (r.deaths || []).length, 0) / rows.length).toFixed(4) : null,
    villageDeathsPerRun: rows.length ? +(rows.reduce((a, r) => a + (r.deaths || []).length, 0) / rows.length).toFixed(4) : null,
    playerDeaths: rows.reduce((a, r) => a + (r.deaths || []).filter(d => d && d.player).length, 0),
    peopleDeaths: rows.reduce((a, r) => a + (r.deaths || []).filter(d => d && (d.kind === 'villager' || d.kind === 'person')).length, 0),
    peopleDeathsPerRun: rows.length ? +(rows.reduce((a, r) => a + (r.deaths || []).filter(d => d && (d.kind === 'villager' || d.kind === 'person')).length, 0) / rows.length).toFixed(4) : null,
    monsterDeaths: rows.reduce((a, r) => a + (r.deaths || []).filter(d => !(d && (d.kind === 'villager' || d.kind === 'person'))).length, 0),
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
// tradeCensus(rows): TRADEPRICE primary census (prereg S5) from
// the driver trade recorder on convoTurn events. Initiation
// offered = turns whose offered-union contained trade/hawker
// (what the picker saw); terms laid out = initiation taken
// with pending set after the turn; accepted = yes turns;
// successful = knowledge level gained (trade) or ware acquired
// (hawker); kcal spent = scholar-kcal delta clamped 0..300 on
// trade_yes + quoted price on acquired hawker wares.
function tradeCensus(rows) {
  const c = { initiationOfferedTrade: 0, initiationOfferedHawker: 0,
    initiationTakenTrade: 0, initiationTakenHawker: 0,
    termsTrade: 0, termsHawker: 0, terms: 0,
    tradeYes: 0, tradeNo: 0, hawkerYes: 0, hawkerNo: 0,
    accepted: 0, successful: 0, knowledgeLevelsGained: 0,
    kcalSpent: 0, waresAcquired: 0, wareNames: [],
    priceKinds: {}, declineContexts: [], acceptContexts: [],
    hawkerYesNoWare: [], maxDeclinesPerPersonVerb: 0,
    maxTermsPerPersonVerb: 0, withinWindowRepeatTerms: 0,
    maxDeclineDensity30: 0, giveUpGapViolations: 0,
    minGiveUpGap: null, giveUpTriggers: 0,
    repeatTop: [] };
  const perKey = {}; // seed|vid|verb -> {terms, declines, lastTermsDay, cleared}
  const keyOf = (r, ev, verb) => r.seed + '|' + (ev.vid || '?') + '|' + verb;
  const slotOf = (r, ev, verb) => perKey[keyOf(r, ev, verb)] ||
    (perKey[keyOf(r, ev, verb)] = { seed: r.seed, vid: ev.vid || null, verb,
      terms: 0, declines: 0, lastTermsDay: null, declineDays: [],
      consecDeclines: 0, pendingGiveUpDay: null });
  for (const r of rows) for (const ev of (r.secondlinkEvents || [])) {
    if (ev.channel !== 'convoTurn') continue;
    const t = ev.trade || {};
    const offered = t.offeredTradeIds || [];
    if (offered.includes('trade')) c.initiationOfferedTrade++;
    if (offered.includes('hawker')) c.initiationOfferedHawker++;
    if (ev.choiceId === 'trade' || ev.choiceId === 'hawker') {
      const verb = ev.choiceId;
      if (verb === 'trade') c.initiationTakenTrade++; else c.initiationTakenHawker++;
      if (t.pendingKindAfter === verb) {
        if (verb === 'trade') c.termsTrade++; else c.termsHawker++;
        const slot = slotOf(r, ev, verb);
        // Within-window repeat (2-day window, prereg S4): terms
        // again with day-gap <2 after previous
        // terms to same person+verb, no successful yes between
        // (success resets lastTermsDay below). Cooldown mechanism
        // census (prereg S5); subject-menu deliberate route and
        // same-sitting natural-verb leakage count here honestly.
        if (slot.lastTermsDay != null && typeof ev.day === 'number' &&
            ev.day - slot.lastTermsDay < 2) c.withinWindowRepeatTerms++;
        // Give-up gap (prereg S5): first terms after a 3rd
        // consecutive decline must be >=28d later (mechanism
        // rests 30d; deliberate subject-menu asks count here
        // honestly). Gap served resets the consecutive count.
        if (slot.pendingGiveUpDay != null && typeof ev.day === 'number') {
          const gap = ev.day - slot.pendingGiveUpDay;
          if (c.minGiveUpGap == null || gap < c.minGiveUpGap) c.minGiveUpGap = gap;
          if (gap < 28) c.giveUpGapViolations++;
          else { slot.pendingGiveUpDay = null; slot.consecDeclines = 0; }
        }
        slot.terms++;
        if (typeof ev.day === 'number') slot.lastTermsDay = ev.day;
      }
    } else if (ev.choiceId === 'trade_yes' || ev.choiceId === 'trade_no' ||
               ev.choiceId === 'hawker_yes' || ev.choiceId === 'hawker_no') {
      const yes = ev.choiceId.endsWith('_yes');
      if (ev.choiceId === 'trade_yes') c.tradeYes++;
      if (ev.choiceId === 'trade_no') c.tradeNo++;
      if (ev.choiceId === 'hawker_yes') c.hawkerYes++;
      if (ev.choiceId === 'hawker_no') c.hawkerNo++;
      if (t.priceKind) c.priceKinds[t.priceKind] = (c.priceKinds[t.priceKind] || 0) + 1;
      const ctx = { seed: r.seed, day: ev.day, choiceId: ev.choiceId,
        priceKind: t.priceKind || null,
        ware: t.ware ? (t.ware.name + ' @' + t.ware.price) : null,
        scholarKcalBefore: t.scholarKcalBefore,
        pantryKcalBefore: t.pantryKcalBefore,
        finishedKcalBefore: t.finishedKcalBefore,
        plantLevelBefore: t.plantLevelBefore,
        plantLevelAfter: t.plantLevelAfter,
        wareAcquired: t.wareAcquired || null };
      if (yes) { c.accepted++; c.acceptContexts.push(ctx); }
      else {
        c.declineContexts.push(ctx);
        const dslot = slotOf(r, ev, ev.choiceId === 'trade_no' ? 'trade' : 'hawker');
        dslot.declines++;
        if (typeof ev.day === 'number') dslot.declineDays.push(ev.day);
        dslot.consecDeclines++;
        if (dslot.consecDeclines >= 3) {
          dslot.pendingGiveUpDay = typeof ev.day === 'number' ? ev.day : null;
          c.giveUpTriggers++;
        }
      }
      if (ev.choiceId === 'hawker_yes' && !t.wareAcquired)
        c.hawkerYesNoWare.push(ctx);
      if (ev.choiceId === 'trade_yes') {
        const gain = Math.max(0, (t.plantLevelAfter || 0) - (t.plantLevelBefore || 0));
        c.knowledgeLevelsGained += gain;
        if (gain > 0) { c.successful++; const ss = slotOf(r, ev, 'trade'); ss.lastTermsDay = null; ss.consecDeclines = 0; ss.pendingGiveUpDay = null; }
        const spent = (t.scholarKcalBefore || 0) - (t.scholarKcalAfter || 0);
        c.kcalSpent += Math.max(0, Math.min(300, spent));
      }
      if (ev.choiceId === 'hawker_yes' && t.wareAcquired) {
        c.successful++; c.waresAcquired++;
        const hs = slotOf(r, ev, 'hawker');
        hs.lastTermsDay = null; hs.consecDeclines = 0; hs.pendingGiveUpDay = null;
        c.wareNames.push(t.wareAcquired);
        c.kcalSpent += (t.ware && t.ware.price) || 0;
      }
    }
  }
  c.terms = c.termsTrade + c.termsHawker;
  const slots = Object.values(perKey);
  c.maxDeclinesPerPersonVerb = Math.max.apply(null, slots.map(x => x.declines).concat([0]));
  // Decline density: max explicit declines per person+verb in
  // any [d, d+29] window (prereg S5 primary).
  for (const slot of slots) {
    const days = slot.declineDays.slice().sort((a, b) => a - b);
    let lo = 0;
    for (let hi = 0; hi < days.length; hi++) {
      while (days[hi] - days[lo] > 29) lo++;
      if (hi - lo + 1 > c.maxDeclineDensity30) c.maxDeclineDensity30 = hi - lo + 1;
    }
  }
  c.maxTermsPerPersonVerb = Math.max.apply(null, slots.map(x => x.terms).concat([0]));
  c.repeatTop = slots.slice().sort((a, b) =>
    (b.declines - a.declines) || (b.terms - a.terms)).slice(0, 8)
    .map(x => ({ seed: x.seed, vid: x.vid, verb: x.verb, terms: x.terms, declines: x.declines }));
  c.acceptRate = c.terms ? +(c.accepted / c.terms).toFixed(4) : null;
  return c;
}
// screenCensus(rows): prereg S2 contact-verified selection —
// per-seed CONTROL census; selected iff max explicit declines
// per person+verb >= 6. Selection reads control only.
function screenCensus(rows) {
  return rows.map(r => {
    const c = tradeCensus([r]);
    return { seed: r.seed, maxDeclinesPerPersonVerb: c.maxDeclinesPerPersonVerb,
      maxDeclineDensity30: c.maxDeclineDensity30, terms: c.terms,
      termsHawker: c.termsHawker, accepted: c.accepted, successful: c.successful,
      initiationOfferedHawker: c.initiationOfferedHawker,
      hawkerNo: c.hawkerNo, tradeNo: c.tradeNo,
      repeatTop: c.repeatTop.slice(0, 3),
      selected: c.maxDeclinesPerPersonVerb >= 6 };
  });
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
  const checkLeg = (rows, leg, tradecontact) => rows.forEach((r, i) => {
    check(r.arm === 'tradecontact-b', leg + ' seed ' + seeds[i] + ' arm');
    check(Array.isArray(r.secondlinkDaily) && r.secondlinkDaily.every(x => x && x.table && 'seat' in x.table), leg + ' seed ' + seeds[i] + ' table fields');
    check(r.policy === 'risk-aware', leg + ' seed ' + seeds[i] + ' policy');
    check(r.censusEnv === '1', leg + ' seed ' + seeds[i] + ' censusEnv');
    check((r.talkEnv != null ? r.talkEnv : null) === null, leg + ' seed ' + seeds[i] + ' talkEnv');
    check((r.raiserEnv != null ? r.raiserEnv : null) === null, leg + ' seed ' + seeds[i] + ' raiserEnv');
    check((r.turnpickEnv != null ? r.turnpickEnv : null) === null, leg + ' seed ' + seeds[i] + ' turnpickEnv');
    check((r.endfillerEnv != null ? r.endfillerEnv : null) === null, leg + ' seed ' + seeds[i] + ' endfillerEnv');
    check((r.rolefitEnv != null ? r.rolefitEnv : null) === null, leg + ' seed ' + seeds[i] + ' rolefitEnv');
    check((r.tradepriceEnv != null ? r.tradepriceEnv : null) === '1', leg + ' seed ' + seeds[i] + ' tradepriceEnv');
    check((r.tradestageEnv != null ? r.tradestageEnv : null) === '1', leg + ' seed ' + seeds[i] + ' tradestageEnv');
    check((r.tradecoolEnv != null ? r.tradecoolEnv : null) === '2', leg + ' seed ' + seeds[i] + ' tradecoolEnv');
    check((r.tradecontactEnv != null ? r.tradecontactEnv : null) === tradecontact, leg + ' seed ' + seeds[i] + ' tradecontactEnv');
    check((r.rolepickEnv != null ? r.rolepickEnv : null) === null, leg + ' seed ' + seeds[i] + ' rolepickEnv');
    check((r.acceptfloorEnv != null ? r.acceptfloorEnv : null) === null, leg + ' seed ' + seeds[i] + ' acceptfloorEnv');
    check((r.rolevacancyEnv != null ? r.rolevacancyEnv : null) === null, leg + ' seed ' + seeds[i] + ' rolevacancyEnv');
    check((r.roletrimEnv != null ? r.roletrimEnv : null) === null, leg + ' seed ' + seeds[i] + ' roletrimEnv');
    check((r.secondlinkEvents || []).every(ev =>
      String(ev.choiceId || '').indexOf('party_rolepick:') !== 0 ||
      (Array.isArray(ev.offeredIds) && ev.offeredIds.includes(ev.choiceId))),
      leg + ' seed ' + seeds[i] + ' offeredIds on rolepicks');
    check((r.acceptrationEnv != null ? r.acceptrationEnv : null) === null, leg + ' seed ' + seeds[i] + ' acceptrationEnv');
    check(Array.isArray(r.secondlinkDaily) && r.secondlinkDaily.length > 0,
      leg + ' seed ' + seeds[i] + ' census rows');
    check(Array.isArray(r.secondlinkEvents), leg + ' seed ' + seeds[i] + ' events array');
    check((r.sysSays || []).length === r.sysSayCalls, leg + ' seed ' + seeds[i] + ' sysSay completeness');
    check((r.instrumentErrors || []).length === 0,
      leg + ' seed ' + seeds[i] + ' instrumentErrors: ' + JSON.stringify((r.instrumentErrors || []).slice(0, 3)));
    check(Array.isArray(r.allFights), leg + ' seed ' + seeds[i] + ' allFights');
  });
  checkLeg(before, 'before', null);
  checkLeg(after, 'after', '1');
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
  const tradeBefore = tradeCensus(before), tradeAfter = tradeCensus(after);
  // Insufficient pool (prereg S5): control deal pool near-zero
  // means the band never staged deals; never a cheap pass.
  const insufficient = n >= 16
    ? (tradeBefore.accepted < 8 || tradeBefore.successful < 8)
    : (tradeBefore.accepted < 4 || tradeBefore.successful < 4);
  const contact = tradeBefore.maxDeclinesPerPersonVerb >= 6;
  const densityOk = tradeAfter.maxDeclineDensity30 <= 3;
  const gapOk = tradeAfter.giveUpGapViolations === 0;
  const repeatOk = densityOk && gapOk &&
    tradeAfter.withinWindowRepeatTerms === 0;
  const retainPilot = (t, c2) => t >= c2 - 1 && t >= Math.ceil(0.6 * c2);
  const retainPooled = (t, c2) => t >= 0.80 * c2 && t >= c2 - 2;
  const guardrails = wa.national >= wb.national - 1 &&
    secondA >= secondB - 1 && wa.wins >= wb.wins - 1 &&
    wa.lost <= wb.lost + 1 && wa.medianSurvival >= wb.medianSurvival - 5 &&
    pooledAfter.raiseAcceptedPost >= pooledBefore.raiseAcceptedPost - 3 &&
    wa.peopleDeaths <= Math.max(wb.peopleDeaths * 1.10, wb.peopleDeaths + 5);
  const bars = {
    insufficientPool: insufficient,
    completeness: residual === 0 &&
      Object.values(distTreatment).reduce((x, y) => x + y, 0) === n &&
      Object.values(distControl).reduce((x, y) => x + y, 0) === n,
    coverage: perSeed.every(p => p.control.coverageOk && p.treatment.coverageOk),
    guardrails,
    senseRefusal: perSeed.every(p => p.control.refusalMax <= 2 && p.treatment.refusalMax <= 2),
    validity: validity.length === 0,
    pilotExtension: n === 8 && !insufficient && contact &&
      tradeAfter.giveUpTriggers >= 4 &&
      tradeAfter.terms >= 15 &&
      retainPilot(tradeAfter.accepted, tradeBefore.accepted) &&
      retainPilot(tradeAfter.successful, tradeBefore.successful) &&
      turnsAfter.fillerShare <= turnsBefore.fillerShare + 0.01 &&
      repeatOk &&
      guardrails && validity.length === 0,
    pilotTerms: tradeAfter.terms,
    pilotAccepted: tradeAfter.accepted,
    pilotSuccessful: tradeAfter.successful,
    peopleDeathsControl: wb.peopleDeaths, peopleDeathsTreatment: wa.peopleDeaths,
    monsterDeathsControl: wb.monsterDeaths, monsterDeathsTreatment: wa.monsterDeaths,
  };
  bars.terms = tradeAfter.terms >= (n >= 16 ? 30 : 15);
  bars.accepted = n >= 16
    ? retainPooled(tradeAfter.accepted, tradeBefore.accepted)
    : retainPilot(tradeAfter.accepted, tradeBefore.accepted);
  bars.successful = n >= 16
    ? retainPooled(tradeAfter.successful, tradeBefore.successful)
    : retainPilot(tradeAfter.successful, tradeBefore.successful);
  bars.contact = contact;
  bars.density = densityOk;
  bars.gap = gapOk;
  bars.filler = turnsAfter.fillerShare <= turnsBefore.fillerShare + 0.01;
  // Secondary, NEVER judged (prereg S5): old terms ratio and
  // repeat-excluded-denominator retention.
  bars.secondary = {
    oldTermsRetention: tradeBefore.terms ? +(tradeAfter.terms / tradeBefore.terms).toFixed(4) : null,
    repeatExcludedDenominator: tradeBefore.terms - tradeBefore.withinWindowRepeatTerms,
    repeatExcludedRetention: (tradeBefore.terms - tradeBefore.withinWindowRepeatTerms) > 0
      ? +(tradeAfter.terms / (tradeBefore.terms - tradeBefore.withinWindowRepeatTerms)).toFixed(4) : null,
    acceptedRetention: tradeBefore.accepted ? +(tradeAfter.accepted / tradeBefore.accepted).toFixed(4) : null,
    successfulRetention: tradeBefore.successful ? +(tradeAfter.successful / tradeBefore.successful).toFixed(4) : null,
  };
  bars.repeat = repeatOk;
  bars.densityCap = 3;
  bars.firing = tradeAfter.giveUpTriggers >= (n >= 16 ? 8 : 4);
  bars.giveUpTriggers = tradeAfter.giveUpTriggers;
  bars.go = n >= 16 && !insufficient && contact && bars.firing && bars.terms && bars.accepted &&
    bars.successful && bars.filler && bars.repeat &&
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
    turnsBefore, turnsAfter, tradeBefore, tradeAfter,
  };
}
// equivCompare(beforeRows, afterRows, seeds): prereg S2/S7 —
// identity leg TRADEGIVEUP=0 vs unset, deep-equal dropping only
// env-label keys {mode, leg, tradecontactEnv} at any depth. Returns per-seed
// identical flags + first divergence path.
const EQUIV_DROP = new Set(['mode', 'leg', 'tradecontactEnv']);
function equivStrip(v) {
  if (Array.isArray(v)) return v.map(equivStrip);
  if (v && typeof v === 'object') {
    const o = {};
    for (const k of Object.keys(v).sort()) if (!EQUIV_DROP.has(k)) o[k] = equivStrip(v[k]);
    return o;
  }
  return v;
}
function equivFirstDiff(a, b, pathStr) {
  if (JSON.stringify(a) === JSON.stringify(b)) return null;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object')
    return pathStr + ': ' + JSON.stringify(a) + ' !== ' + JSON.stringify(b);
  const keys = Array.from(new Set(Object.keys(a).concat(Object.keys(b)))).sort();
  for (const k of keys) {
    const d = equivFirstDiff(a[k], b[k], pathStr ? pathStr + '.' + k : k);
    if (d) return d;
  }
  return pathStr + ': (structure)';
}
function equivCompare(beforeRows, afterRows, seeds) {
  const perSeed = seeds.map((seed, i) => {
    const a = equivStrip(beforeRows[i]), b = equivStrip(afterRows[i]);
    const diff = equivFirstDiff(a, b, '');
    return { seed, identical: diff === null, firstDiff: diff,
      tradecontactEnvBefore: beforeRows[i].tradecontactEnv != null ? beforeRows[i].tradecontactEnv : null,
      tradecontactEnvAfter: afterRows[i].tradecontactEnv != null ? afterRows[i].tradecontactEnv : null };
  });
  return { seeds, perSeed, identical: perSeed.filter(p => p.identical).length,
    total: seeds.length, pass: perSeed.every(p => p.identical) };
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
    seed, arm: 'tradecontact-b', policy: 'risk-aware', mode: leg, leg,
    censusEnv: '1', talkEnv: null, raiserEnv: null,
    turnpickEnv: null, endfillerEnv: null, rolefitEnv: null, rolepickEnv: null, acceptfloorEnv: null, rolevacancyEnv: null, roletrimEnv: null, acceptrationEnv: null, tradepriceEnv: '1', tradestageEnv: '1', tradecoolEnv: '2', tradecontactEnv: leg === 'after' ? '1' : null,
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
  t('pilot extension blocked (no terms, insufficient pool)', r.bars.pilotExtension === false && r.bars.insufficientPool === true);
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
  bad3[0] = Object.assign({}, bad3[0], { tradecontactEnv: '1' });
  t('validity fails on control tradecontact label', analyze(bad3, after, seeds).bars.validity === false);
  const bad3d = before.map(x => Object.assign({}, x));
  bad3d[0] = Object.assign({}, bad3d[0], { tradecoolEnv: null });
  t('validity fails on control tradecool substrate label', analyze(bad3d, after, seeds).bars.validity === false);
  const bad3c = before.map(x => Object.assign({}, x));
  bad3c[0] = Object.assign({}, bad3c[0], { tradestageEnv: null });
  t('validity fails on missing substrate tradestage label', analyze(bad3c, after, seeds).bars.validity === false);
  const bad3b = before.map(x => Object.assign({}, x));
  bad3b[0] = Object.assign({}, bad3b[0], { tradepriceEnv: null });
  t('validity fails on missing substrate tradeprice label', analyze(bad3b, after, seeds).bars.validity === false);
  const bad5 = after.map(x => Object.assign({}, x));
  bad5[0] = Object.assign({}, bad5[0], { rolefitEnv: '1' });
  t('validity fails on spelled rolefit substrate label', analyze(before, bad5, seeds).bars.validity === false);
  const trow = (day, t) => row({ day, table: Object.assign({ seat: 'none', waiting: false, done: false, previewSeat: null, previewReady: false }, t) });
  const tmk = (rows, sit) => ({ secondlinkDaily: rows, sitSummary: sit || {} });
  t('table never-offered', classifyTable(tmk([trow(50, {})])).class === 'never-offered');
  t('table offered-not-sat', classifyTable(tmk([trow(95, { waiting: true, previewSeat: 'lesser', previewReady: true })])).class === 'offered-not-sat');
  t('table sat-lesser ctx kind', classifyTable(tmk([trow(95, { waiting: true, previewSeat: 'lesser' }), trow(96, { done: true })], { sitverbSat: 1, sitverbSeatKind: 'lesser', sitverbSeatDay: 96 })).class === 'sat-lesser');
  t('table sat-full preview kind', classifyTable(tmk([trow(95, { waiting: true, previewSeat: 'full' }), trow(96, { done: true })])).class === 'sat-full');
  t('table sat-unknown-kind', classifyTable(tmk([trow(96, { done: true })])).class === 'sat-unknown-kind');
  t('table broken missing census', classifyTable({}).class === 'never-offered');
  // broken controls: deaths breach / insufficient pool /
  // accepted miss / success miss / filler breach
  const tradeEv = (choiceId, over) => ({ channel: 'convoTurn', choiceId,
    trade: Object.assign({ offeredTradeIds: [], pendingKind: null,
      pendingKindAfter: null, priceKind: null, pid: null,
      plantLevelBefore: null, plantLevelAfter: null,
      scholarKcalBefore: 1500, scholarKcalAfter: 1500,
      pantryKcalBefore: 50000, finishedKcalBefore: 3000,
      finishedKcalAfter: 3000, ware: null, wareAcquired: null }, over || {}) });
  const dealEvents = [
    tradeEv('trade', { offeredTradeIds: ['trade'], pendingKindAfter: 'trade' }),
    tradeEv('trade_yes', { offeredTradeIds: ['trade_yes', 'trade_no'],
      pendingKind: 'trade', priceKind: 'food', pid: 'burdock',
      plantLevelBefore: 0, plantLevelAfter: 2, scholarKcalAfter: 1200 }),
  ];
  const flatFit = { occ: 'nurse', comp: { tend: 1, patrol: 1, hunt: 1, scout: 1, forage: 1, teach: 1, wood: 1, stone: 1 }, hp: 100, sick: false, temper: 'steady', held: {} };
  const ALL_ROLES = ['point', 'healer', 'carrier', 'talker', 'scout']
    .map(r2 => 'party_rolepick:' + r2);
  const mkTurns = ids => ids.map(id => ({ channel: 'convoTurn', choiceId: id,
    offeredIds: String(id).indexOf('party_rolepick:') === 0 ? ALL_ROLES : null,
    fit: String(id).indexOf('party_rolepick:') === 0 ? flatFit : null }));
  const scoutIds = Array(60).fill('party_rolepick:scout')
    .concat(Array(20).fill('recap'), Array(20).fill('dlg:more'));
  const variedIds = ['scout', 'point', 'healer', 'carrier']
    .reduce((a, r2) => a.concat(Array(15).fill('party_rolepick:' + r2)), [])
    .concat(Array(20).fill('recap'), Array(20).fill('dlg:more'));
  const deal3 = dealEvents.concat(dealEvents, dealEvents);
  const spamControl = [];
  for (let d = 0; d < 6; d++) {
    spamControl.push(Object.assign(tradeEv('hawker', { offeredTradeIds: ['hawker'], pendingKindAfter: 'hawker' }), { day: 10 + 3 * d, vid: 'spam1' }));
    spamControl.push(Object.assign(tradeEv('hawker_no', { pendingKind: 'hawker' }), { day: 10 + 3 * d, vid: 'spam1' }));
  }
  const bRows = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(scoutIds)).concat(deal3)
      .concat(s2 === 1 ? spamControl : []), 'before'));
  const giveUpEvents = [];
  for (let d = 0; d < 3; d++) {
    giveUpEvents.push(Object.assign(tradeEv('hawker', { offeredTradeIds: ['hawker'], pendingKindAfter: 'hawker' }), { day: 10 + 3 * d, vid: 'spam1' }));
    giveUpEvents.push(Object.assign(tradeEv('hawker_no', { pendingKind: 'hawker' }), { day: 10 + 3 * d, vid: 'spam1' }));
  }
  const aRows = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(variedIds)).concat(deal3).concat(giveUpEvents), 'after'));
  const aRowsNoFire = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(variedIds)).concat(deal3), 'after'));
  const noFireRes = analyze(bRows, aRowsNoFire, seeds);
  t('firing miss blocks extension (vacuous density pass refused)',
    noFireRes.bars.pilotExtension === false && noFireRes.bars.firing === false &&
    noFireRes.bars.density === true && noFireRes.tradeAfter.giveUpTriggers === 0);
  const okPilot = analyze(bRows, aRows, seeds);
  t('clean pilot extension met', okPilot.bars.pilotExtension === true);
  t('clean pilot trade stats', okPilot.tradeAfter.terms === 48 &&
    okPilot.tradeAfter.accepted === 24 && okPilot.tradeAfter.successful === 24 &&
    okPilot.tradeAfter.knowledgeLevelsGained === 48 &&
    okPilot.tradeAfter.kcalSpent === 7200 && okPilot.tradeBefore.accepted === 24 &&
    okPilot.tradeBefore.terms === 30);
  t('secondary ratios reported', okPilot.bars.secondary.oldTermsRetention === 1.6 &&
    okPilot.bars.secondary.acceptedRetention === 1 &&
    okPilot.bars.secondary.repeatExcludedRetention === 1.6);
  t('control scout monotony', okPilot.turnsBefore.rolefitDistinct === 1 &&
    okPilot.turnsBefore.rolefitMaxShare === 1);
  const deadRows = aRows.map(x => Object.assign({}, x, { deaths: Array(50).fill({ kind: 'villager' }) }));
  const bDead = bRows.map(x => Object.assign({}, x, { deaths: Array(10).fill({ kind: 'villager' }) }));
  t('people-deaths breach blocks extension', analyze(bDead, deadRows, seeds).bars.pilotExtension === false);
  const monsterRows = aRows.map(x => Object.assign({}, x, { deaths: Array(50).fill({ kind: 'monster' }) }));
  const monsterRes = analyze(bRows, monsterRows, seeds);
  t('monster-death surge is census only, not guardrail', monsterRes.bars.pilotExtension === true &&
    monsterRes.bars.monsterDeathsTreatment === 400 && monsterRes.bars.peopleDeathsTreatment === 0);
  const noPoolAfter = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(variedIds)), 'after'));
  const noPool = analyze(bRows, noPoolAfter, seeds);
  t('terms-retention miss blocks extension (control pool exists)', noPool.bars.pilotExtension === false &&
    noPool.bars.insufficientPool === false && noPool.tradeAfter.terms === 0 &&
    noPool.tradeBefore.terms === 30);
  const declineEvents = [
    tradeEv('trade', { offeredTradeIds: ['trade'], pendingKindAfter: 'trade' }),
    tradeEv('trade_no', { offeredTradeIds: ['trade_yes', 'trade_no'],
      pendingKind: 'trade', priceKind: 'food', pid: 'burdock',
      plantLevelBefore: 0, plantLevelAfter: 0 }),
  ];
  const declineAfter = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(variedIds)).concat(declineEvents), 'after'));
  const declineRes = analyze(bRows, declineAfter, seeds);
  t('accepted miss blocks extension', declineRes.bars.pilotExtension === false &&
    declineRes.tradeAfter.terms === 8 && declineRes.tradeAfter.accepted === 0);
  const hollowEvents = [
    tradeEv('trade', { offeredTradeIds: ['trade'], pendingKindAfter: 'trade' }),
    tradeEv('trade_yes', { offeredTradeIds: ['trade_yes', 'trade_no'],
      pendingKind: 'trade', priceKind: 'knowledge', pid: 'burdock',
      plantLevelBefore: 0, plantLevelAfter: 0 }),
  ];
  const hollowAfter = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(variedIds)).concat(hollowEvents), 'after'));
  const hollowRes = analyze(bRows, hollowAfter, seeds);
  t('success miss blocks extension', hollowRes.bars.pilotExtension === false &&
    hollowRes.tradeAfter.accepted === 8 && hollowRes.tradeAfter.successful === 0);
  const fillerIds2 = variedIds.concat(Array(200).fill('recap'));
  const fillerAfter = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(fillerIds2)).concat(deal3), 'after'));
  t('filler breach fails filler bar', analyze(bRows, fillerAfter, seeds).bars.filler === false);
  const bad4 = after.map(x => Object.assign({}, x));
  bad4[0] = Object.assign({}, bad4[0], { tradecontactEnv: null });
  t('validity fails on treatment tradecontact label', analyze(before, bad4, seeds).bars.validity === false);
  const hawkerCensus = tradeCensus([{ seed: 1, secondlinkEvents: [
    tradeEv('hawker', { offeredTradeIds: ['hawker'], pendingKindAfter: 'hawker' }),
    tradeEv('hawker_yes', { offeredTradeIds: ['hawker_yes', 'hawker_no'],
      pendingKind: 'hawker', ware: { name: 'Crude bow', kind: 'tool', price: 500, valueKcal: 0 },
      wareAcquired: 'Crude bow' }),
    tradeEv('hawker_no', { pendingKind: 'hawker',
      ware: { name: 'Smoked strips', kind: 'food', price: 500, valueKcal: 600 } }),
  ] }]);
  t('hawker census terms/accepted/success/kcal', hawkerCensus.terms === 1 &&
    hawkerCensus.accepted === 1 && hawkerCensus.successful === 1 &&
    hawkerCensus.waresAcquired === 1 && hawkerCensus.kcalSpent === 500 &&
    hawkerCensus.hawkerNo === 1);
  const eqA = seeds.map(s2 => Object.assign(mk(s2, [row({})], [formEv], 'before'),
    { mode: 'equiv', leg: 'equiv', tradecontactEnv: '0', days: 90 }));
  const eqB = seeds.map(s2 => Object.assign(mk(s2, [row({})], [formEv], 'before'),
    { days: 90, talkSummary: { deepConvos: 0, deepTurns: 0, talked: 0, convoActionRefused: 0, endfillerEnds: 0, endfillerGuarded: 0 } }));
  t('equiv identical modulo env labels', equivCompare(eqA, eqB, seeds).pass === true);
  const eqBad = eqB.map(x => Object.assign({}, x));
  eqBad[0] = Object.assign({}, eqBad[0], { days: 91 });
  const eqRes = equivCompare(eqA, eqBad, seeds);
  t('equiv divergence fails with path', eqRes.pass === false &&
    eqRes.perSeed[0].identical === false && /days/.test(eqRes.perSeed[0].firstDiff));
  // repeat census: daily terms+declines same person+verb
  const repEv = (day, choiceId, over) => Object.assign(
    tradeEv(choiceId, over), { day, vid: 'p1' });
  const repeatCensus = tradeCensus([{ seed: 9, secondlinkEvents: [
    repEv(10, 'hawker', { offeredTradeIds: ['hawker'], pendingKindAfter: 'hawker' }),
    repEv(10, 'hawker_no', { pendingKind: 'hawker' }),
    repEv(11, 'hawker', { offeredTradeIds: ['hawker'], pendingKindAfter: 'hawker' }),
    repEv(11, 'hawker_no', { pendingKind: 'hawker' }),
    repEv(13, 'hawker', { offeredTradeIds: ['hawker'], pendingKindAfter: 'hawker' }),
    repEv(13, 'hawker_yes', { pendingKind: 'hawker', wareAcquired: 'Bow',
      ware: { name: 'Bow', kind: 'tool', price: 300, valueKcal: 0 } }),
    repEv(15, 'hawker', { offeredTradeIds: ['hawker'], pendingKindAfter: 'hawker' }),
    repEv(15, 'hawker_yes', { pendingKind: 'hawker',
      ware: { name: 'Smoked strips', kind: 'food', price: 300, valueKcal: 600 } }),
  ] }]);
  t('repeat census max declines/terms', repeatCensus.maxDeclinesPerPersonVerb === 2 &&
    repeatCensus.maxTermsPerPersonVerb === 4);
  t('within-window repeat counts d11 only (gap<2; d13 gap=2 spaced, d15 post-success)',
    repeatCensus.withinWindowRepeatTerms === 1);
  t('density census repeat fixture', repeatCensus.maxDeclineDensity30 === 2 &&
    repeatCensus.giveUpGapViolations === 0 && repeatCensus.giveUpTriggers === 0);
  const giveUpCensus = tradeCensus([{ seed: 9, secondlinkEvents: [
    repEv(10, 'hawker', { offeredTradeIds: ['hawker'], pendingKindAfter: 'hawker' }),
    repEv(10, 'hawker_no', { pendingKind: 'hawker' }),
    repEv(13, 'hawker', { offeredTradeIds: ['hawker'], pendingKindAfter: 'hawker' }),
    repEv(13, 'hawker_no', { pendingKind: 'hawker' }),
    repEv(16, 'hawker', { offeredTradeIds: ['hawker'], pendingKindAfter: 'hawker' }),
    repEv(16, 'hawker_no', { pendingKind: 'hawker' }),
    repEv(46, 'hawker', { offeredTradeIds: ['hawker'], pendingKindAfter: 'hawker' }),
    repEv(46, 'hawker_no', { pendingKind: 'hawker' }),
  ] }]);
  t('give-up census density 3 gap 30 no violation', giveUpCensus.maxDeclineDensity30 === 3 &&
    giveUpCensus.minGiveUpGap === 30 && giveUpCensus.giveUpGapViolations === 0 &&
    giveUpCensus.giveUpTriggers === 1 && giveUpCensus.maxDeclinesPerPersonVerb === 4);
  t('hawker yes-no-ware census', repeatCensus.hawkerYesNoWare.length === 1 &&
    repeatCensus.hawkerYesNoWare[0].finishedKcalBefore === 3000);
  // density/gap breach blocks extension: density cap 3/30d
  // (prereg S5), treatment one person declines 6x daily
  const spamEvents = [];
  for (let d = 0; d < 6; d++) {
    spamEvents.push(repEv(10 + d, 'hawker', { offeredTradeIds: ['hawker'], pendingKindAfter: 'hawker' }));
    spamEvents.push(repEv(10 + d, 'hawker_no', { pendingKind: 'hawker' }));
  }
  const spamAfter = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(variedIds)).concat(deal3)
      .concat(s2 === 1 ? spamEvents : []), 'after'));
  const spamRes = analyze(bRows, spamAfter, seeds);
  t('density breach blocks extension', spamRes.bars.pilotExtension === false &&
    spamRes.bars.repeat === false && spamRes.bars.density === false &&
    spamRes.bars.gap === false &&
    spamRes.tradeAfter.maxDeclinesPerPersonVerb === 6 &&
    spamRes.tradeAfter.maxDeclineDensity30 === 6 &&
    spamRes.tradeAfter.giveUpGapViolations > 0);
  // absolute terms floor: retention 100% but terms 8 < 15 blocks
  const deal2 = dealEvents.concat(dealEvents);
  const bFloor = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(scoutIds)).concat(dealEvents), 'before'));
  const aFloor1 = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(variedIds)).concat(dealEvents), 'after'));
  const floorRes = analyze(bFloor, aFloor1, seeds);
  t('absolute terms floor blocks extension (8<15, retention 100%)',
    floorRes.bars.pilotExtension === false && floorRes.bars.terms === false &&
    floorRes.bars.accepted === true && floorRes.tradeAfter.terms === 8);
  // no-contact: clean treatment but control has no spam
  const aClean = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(variedIds)).concat(deal3), 'after'));
  const bNoSpam = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(scoutIds)).concat(deal3), 'before'));
  const noContactRes = analyze(bNoSpam, aClean, seeds);
  t('no-contact blocks extension (no spam to fix, never cheap pass)',
    noContactRes.bars.pilotExtension === false && noContactRes.bars.contact === false);
  // retention allowance: treatment 16/24 accepted blocks pilot
  const aFloor = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(variedIds)).concat(deal2), 'after'));
  const ratioRes = analyze(bRows, aFloor, seeds);
  t('retention allowance blocks extension (16 vs control 24)',
    ratioRes.bars.pilotExtension === false && ratioRes.bars.accepted === false &&
    ratioRes.bars.successful === false);
  // within-window repeat >0 blocks even with deals retained
  const repAfter = seeds.map(s2 => mk(s2, [row({}), row({ day: 60 })],
    [formEv, staged].concat(mkTurns(variedIds)).concat(deal3)
      .concat(s2 === 1 ? [
        repEv(20, 'hawker', { offeredTradeIds: ['hawker'], pendingKindAfter: 'hawker' }),
        repEv(21, 'hawker', { offeredTradeIds: ['hawker'], pendingKindAfter: 'hawker' }),
      ] : []), 'after'));
  const repRes = analyze(bRows, repAfter, seeds);
  t('within-window repeat >0 blocks extension',
    repRes.bars.pilotExtension === false && repRes.bars.repeat === false &&
    repRes.tradeAfter.withinWindowRepeatTerms === 1);
  const tc2 = turnCensus([{ secondlinkEvents: [
    { channel: 'talkOpen' }, { channel: 'convoTurn', choiceId: 'party_rolepick:scout' },
    { channel: 'convoTurn', choiceId: 'party_rolepick:scout' },
    { channel: 'convoTurn', choiceId: 'party_role' }] ,
    talkSummary: { endfillerEnds: 2, endfillerGuarded: 1 } }]);
  t('rolefit census scout share 1', tc2.rolefitTotal === 2 && tc2.rolefitScoutShare === 1 && tc2.partyRole === 1 && tc2.rolefitDistinct === 1 && tc2.rolefitMaxShare === 1);
  t('sittings+ends census', tc2.sittings === 1 && tc2.endfillerEnds === 2 && tc2.endfillerGuarded === 1);
  const scr = screenCensus([
    { seed: 101, secondlinkEvents: spamControl },
    { seed: 102, secondlinkEvents: spamControl.slice(0, 10) },
    { seed: 103, secondlinkEvents: [] }]);
  t('screen selects max declines >=6 only (6 yes, 5 no, 0 no)',
    scr[0].selected === true && scr[0].maxDeclinesPerPersonVerb === 6 &&
    scr[1].selected === false && scr[1].maxDeclinesPerPersonVerb === 5 &&
    scr[2].selected === false && scr[2].maxDeclinesPerPersonVerb === 0);
  console.log('selftest ' + pass + '/' + (pass + fail));
  process.exitCode = fail ? 1 : 0;
}
if (require.main === module) {
  if (process.argv.includes('--selftest')) selftest();
  else {
    const seeds = argvVal('--seeds', '').split(',').map(s => parseInt(s.trim(), 10)).filter(Number.isFinite);
    if (process.argv.includes('--screen')) {
      const rows = loadLeg(argvVal('--screen', ''), seeds);
      const scr = screenCensus(rows);
      const scrOut = argvVal('--out', null);
      if (scrOut) fs.writeFileSync(path.isAbsolute(scrOut) ? scrOut : path.join(REPO, scrOut),
        JSON.stringify(scr, null, 2) + '\n');
      console.log(JSON.stringify(scr, null, 2));
      return;
    }
    if (process.argv.includes('--equiv-before')) {
      const eb = loadLeg(argvVal('--equiv-before', ''), seeds);
      const ea = loadLeg(argvVal('--equiv-after', ''), seeds);
      const eq = equivCompare(eb, ea, seeds);
      const eqOut = argvVal('--out', null);
      if (eqOut) fs.writeFileSync(path.isAbsolute(eqOut) ? eqOut : path.join(REPO, eqOut),
        JSON.stringify(eq, null, 2) + '\n');
      console.log(JSON.stringify(eq, null, 2));
      process.exitCode = eq.pass ? 0 : 1;
      return;
    }
    const before = loadLeg(argvVal('--before', 'evidence/2026-12-12/perseed-tradecontact-b-before'), seeds);
    const after = loadLeg(argvVal('--after', 'evidence/2026-12-12/perseed-tradecontact-b-after'), seeds);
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
      tradeBefore: out.tradeBefore, tradeAfter: out.tradeAfter,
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
module.exports = { analyze, screenCensus, classifyConversion, funnelPost, wall, classifyTable, turnCensus, fitCoherence, offeredCensus, tradeCensus, equivCompare };
