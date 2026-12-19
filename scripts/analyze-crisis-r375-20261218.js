#!/usr/bin/env node
// analyze-crisis-r375-20261211.js — LANE B crisis r330 analyzer.
// Reads journey-crisis-r375-seed*.json from the evidence dir and
// prints panel verdicts for the pre-registered metrics D1-D6:
// D1 snapshot completeness, D2 crisis-at-clear classification, D3 drift
// label counts (unknown must be 0), D4 people check, D5 price honesty,
// D6 episode-keyed gorge-after.
// R262 additions: C3b-TRANSCRIPT split into four counters (negation /
// vote / closer / true — reads without a manual adjudication pass);
// R262 FIGHT-STALL (per-day no-path counts, stall-day bar 0);
// R262 DOWNEDTWICE ('goes down' per fight+ally, bar 0 duplicates);
// R262 M12 (circles lines grouped by reason per sitting, bar 0
// same-reason repeats).
// R264 additions: FIGHT-STALL split by source (nopathBySource fight vs
// travel stall-days, separate bars of 0 — the sayLines count stays as a
// cross-check); STUCK-TRACE (key churn / max _closeStuck / flee fires per
// stall day — the r263 deduction tested with evidence); ORACLE-CTX
// (fled_* panel totals, now measured instead of absent).
// R274 additions: STALL-GEOMETRY (one snapshot per fight stall day —
// grid max, player pos, monsters, noFlee, arenaContest, findPath lengths
// to the four edge midpoints; null = no path). Sealed pocket vs reachable
// edge names the fix shape for the next round.
// Usage: node scripts/analyze-crisis-r375-20261211.js [EVIDDIR]
'use strict';
const fs = require('fs');
const path = require('path');
const EVID = process.argv[2] || '/home/hatch/workspace/goals/the-scattering-roguelite-survival-game/hidden_files/evidence/2026-12-18';
const files = fs.readdirSync(EVID).filter(f => /^journey-crisis-r375-seed\d+\.json$/.test(f)).sort();
const recs = []; for (const f of files) { const raw = fs.readFileSync(path.join(EVID, f), 'utf8'); if (!raw.trim()) { console.log('SKIP-EMPTY ' + f); continue; } recs.push(JSON.parse(raw)); }
function gorgeKcal(line) { const m = /([\d,]+) kcal/.exec(line); return m ? parseInt(m[1].replace(/,/g, ''), 10) : 0; }
// R132: a name that appears as "<Name> killed ..." in a say line is the
// killer, not the dead (Ruth class, r131: "Ruth killed the Herald" was
// flagged as death-ish). Death-mismatch matching ignores killer-subject
// names; a line whose only names are killers is a kill report, not a
// death report, and is skipped by the D3 loops below.
function escRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function killerSubject(line, nm) { return new RegExp('(^|[^A-Za-z])' + escRe(nm) + ' killed', 'i').test(String(line || '')); }
function liveDeathNames(x) { return (x.names || []).filter(nm => !killerSubject(x.line, nm)); }
function crisisClass(c) {
  if (c === null || c === undefined) return 'none';
  if (c.error) return 'error';
  return c.raiders ? 'live-raiders' : 'live-nonraiders';
}
let attempts = 0, ok = 0, refused = 0, cleared = 0, deltaExact = 0;
const deltaBad = [];
let gorgeNights = 0, gorgeKcalTot = 0, convos = 0, fab = 0, sortieFights = 0;
let snapMissing = 0, snapTotal = 0;
const clearTable = [];
const driftCounts = {};
const driftUnknown = [];
let deadInMuster = 0, gorgeAfterCleared = 0, gorgeAfterIdMatched = 0, gorgeAfterReturn = 0;
const out = [];
for (const d of recs) {
  gorgeNights += d.gorgeNights.length;
  gorgeKcalTot += d.gorgeNights.reduce((t, g) => t + gorgeKcal(g.line), 0);
  convos += d.convosDriven.length; fab += d.fabricHits.length;
  for (const s of d.sorties) {
    attempts++;
    snapTotal++;
    if (!('crisisBefore' in s) || !('crisisAfter' in s)) snapMissing++;
    const r = s.ret || {};
    if (r.ok) {
      ok++;
      if (s.pantryDelta === -(r.paid || 0)) deltaExact++; else deltaBad.push({ seed: d.seed, day: s.day, delta: s.pantryDelta, paid: r.paid });
      if (r.remaining === 0) {
        cleared++;
        // Same-day tick resolutions AFTER the sortie call (not in
        // resolutionsDuring): commsTick can resolve later that day.
        const duringKeys = new Set((s.resolutionsDuring || []).map(x => x.day + '|' + x.how + '|' + x.during));
        const laterSameDay = (d.aidResolutions || []).filter(a => a.day === s.day && !duringKeys.has(a.day + '|' + a.how + '|' + a.during));
        clearTable.push({
          seed: d.seed, day: s.day, nightsWaited: s.nightsWaited,
          crisisBefore: crisisClass(s.crisisBefore), crisisBeforeName: s.crisisBefore && s.crisisBefore.name,
          crisisBeforeSince: s.crisisBefore && s.crisisBefore.sinceDay,
          crisisAfter: crisisClass(s.crisisAfter),
          resolutionsDuring: (s.resolutionsDuring || []).map(x => x.how + '(' + x.during + ')'),
          laterSameDay: laterSameDay.map(x => x.how + '(' + x.during + ')'),
        });
      }
      sortieFights += s.fights.length;
      if (s.deadInMusterLine && s.deadInMusterLine.length) deadInMuster += s.deadInMusterLine.length;
    } else refused++;
  }
  for (const c of (d.clearedGorgeAfter || [])) {
    if (c.gorgeAfterNameMatched && c.gorgeAfterNameMatched.length) gorgeAfterCleared += c.gorgeAfterNameMatched.length;
    if (c.gorgeAfterIdMatched && c.gorgeAfterIdMatched.length) gorgeAfterIdMatched += c.gorgeAfterIdMatched.length;
    if (c.gorgeAfterReturn && c.gorgeAfterReturn.length) gorgeAfterReturn += c.gorgeAfterReturn.length;
  }
  for (const dr of (d.drifts || [])) {
    driftCounts[dr.label] = (driftCounts[dr.label] || 0) + 1;
    if (dr.label === 'unknown') driftUnknown.push({ seed: d.seed, ...dr });
  }
  out.push({ seed: d.seed, days: d.days, end: d.endReason, raids: d.raids.length, gorge: d.gorgeNights.length, sorties: d.sorties.length, convos: d.convosDriven.length, drifts: (d.drifts || []).length, resolutions: (d.aidResolutions || []).map(a => 'd' + a.day + ':' + a.how + '(' + a.during + ')'), alive: d.census ? d.census.aliveCount : null, pantry: d.census ? d.census.pantryKcal : null });
}
console.log('PANEL seeds=' + recs.map(d => d.seed).join(','));
console.log(JSON.stringify(out, null, 1));
console.log('attempts=' + attempts + ' ok=' + ok + ' refused=' + refused + ' cleared(remaining0)=' + cleared + ' deltaExact=' + deltaExact + ' deltaBad=' + JSON.stringify(deltaBad));
console.log('gorgeNights=' + gorgeNights + ' gorgeKcal=' + gorgeKcalTot + ' convos=' + convos + ' fabricHits=' + fab + ' sortieFights=' + sortieFights);
console.log('D1 snapshots: total=' + snapTotal + ' missing=' + snapMissing);
console.log('D2 crisis-at-clear table:');
console.log(JSON.stringify(clearTable, null, 1));
console.log('D3 drift labels: ' + JSON.stringify(driftCounts));
console.log('D3 drift unknown: ' + JSON.stringify(driftUnknown, null, 1));
console.log('D5 deltaBad=' + JSON.stringify(deltaBad));
console.log('deadInMusterLines=' + deadInMuster + ' gorgeAfterCleared(name-matched)=' + gorgeAfterCleared + ' gorgeAfterIdMatched=' + gorgeAfterIdMatched + ' gorgeAfterReturn=' + gorgeAfterReturn);
console.log('D1 delayed>=3 attempts: ' + recs.flatMap(d => d.sorties).filter(s => s.nightsWaited >= 3).length + '/' + attempts);
console.log('D2 clear rate ok: ' + cleared + '/' + ok);
console.log('D4 convos=' + convos + ' fab=' + fab);
// R154 SOFTLOCK summary: seeds the frozen-day detector stopped. A softlock
// seed is NOT a horizon seed — its days/alive/pantry are the frozen state,
// and its frozenGameDay is the day the clock stopped on.
{
  const locked = recs.filter(d => d.endReason === 'softlock').map(d => ({ seed: d.seed, frozenGameDay: d.softlock ? d.softlock.frozenGameDay : null, iterationsAtFreeze: d.softlock ? d.softlock.iterationsAtFreeze : null, sayLinesTotal: d.softlock ? d.softlock.sayLinesTotal : null, inCombat: d.softlock ? d.softlock.inCombat : null, fight: d.softlock ? d.softlock.fight : null }));
  console.log('R181 SOFTLOCK seeds=' + locked.length + ' ' + JSON.stringify(locked, null, 1));
}

// R57 additions: early-resolution census (D2/D7), death mismatches
// (D3), episode resets + old-vs-new nightsWaited (D1), convo contest
// snapshots (D4).
const earlyRes = [];
const earlyResLegacy = [];
const deathMismatch = [];
const episodeResets = [];
let convoSnapMissing = 0, convoSnapTotal = 0, driftOldNewDiff = 0, resLingeringMissing = 0;
for (const d of recs) {
  for (const a of (d.aidResolutions || [])) {
    if (!('lingeringAtResolution' in a)) resLingeringMissing++;
    // R59: TRUE count excludes the not-yet-removed corpse on an
    // aidFight vKill; legacy count keeps r57/r58 comparability.
    const trueCount = ('lingeringAtResolutionTrue' in a) ? a.lingeringAtResolutionTrue : a.lingeringAtResolution;
    if (a.how === 'fought' && (a.lingeringAtResolution || 0) > 0) {
      earlyResLegacy.push({ seed: d.seed, day: a.day, lingeringAtResolution: a.lingeringAtResolution });
    }
    if (a.how === 'fought' && (trueCount || 0) > 0) {
      const gorgeAfter = (d.gorgeNights || []).filter(g => g.day > a.day);
      const sortiesAfter = (d.sorties || []).filter(s => s.day > a.day);
      earlyRes.push({ seed: d.seed, day: a.day, during: a.during, lingeringAtResolution: a.lingeringAtResolution, lingeringAtResolutionTrue: trueCount, crisisName: a.crisisBefore && a.crisisBefore.name, gorgeAfterNights: gorgeAfter.length, gorgeAfterKcal: gorgeAfter.reduce((t, g) => t + gorgeKcal(g.line), 0), sortiesAfter: sortiesAfter.length, beat: (gorgeAfter.length > 0 || sortiesAfter.length > 0) ? 'beat-alive' : 'beat-dead' });
    }
  }
  for (const s of (d.sorties || [])) {
    const sayEntries = (s.deathsDuringSay || []).map(x => ({ ...x, names: liveDeathNames(x) }));
    const sayNames = new Set(sayEntries.flatMap(x => x.names || []));
    const rosterNames = new Set(s.deathsDuring || []);
    for (const nm of sayNames) {
      if (!rosterNames.has(nm)) deathMismatch.push({ seed: d.seed, day: s.day, name: nm, deathsDuring: s.deathsDuring, sayLines: sayEntries.filter(x => (x.names || []).includes(nm)).map(x => x.line) });
    }
    if ((s.episodeInfo || []).some(e => e.episode > 1)) episodeResets.push({ seed: d.seed, day: s.day, episodeInfo: s.episodeInfo });
  }
  for (const dr of (d.drifts || [])) {
    if (dr.nightsWaitedOld !== null && dr.nightsWaitedOld !== undefined && dr.nightsWaitedOld !== dr.nightsWaited) driftOldNewDiff++;
  }
  for (const b of (d.lingerBook || [])) if (b.episode > 1) episodeResets.push({ seed: d.seed, book: b });
  for (const c of (d.convosDriven || [])) { convoSnapTotal++; if (!c.playerContests) convoSnapMissing++; }
}
console.log('R57 D2 early-resolution census (fought with lingerers remaining):');
console.log(JSON.stringify(earlyRes, null, 1));
console.log('R59 legacy early count (r57/r58 corpse-counting method): ' + earlyResLegacy.length + ' ' + JSON.stringify(earlyResLegacy.map(e => e.seed + ' d' + e.day + ':' + e.lingeringAtResolution)));
console.log('R59 TRUE early count (corpse excluded on aidFight vKill): ' + earlyRes.length);
console.log('R57 D7 beat classification: ' + JSON.stringify(earlyRes.map(e => e.seed + ' d' + e.day + ':' + e.beat)));
console.log('R57 D2 resolutions missing lingeringAtResolution: ' + resLingeringMissing);
console.log('R57 D3 death mismatches (say-only names): ' + JSON.stringify(deathMismatch, null, 1));
console.log('R57 D1 episode resets: ' + JSON.stringify(episodeResets, null, 1));
console.log('R57 D1 drift old-vs-new nightsWaited diffs: ' + driftOldNewDiff);
console.log('R57 D4 convo contest snapshots: total=' + convoSnapTotal + ' missing=' + convoSnapMissing);

// R57 additions: muster-aware death attribution (r54 metric review §2).
// Legacy roster-only mismatch above stays for comparison; the R57
// verdict uses roster ∪ muster: a say name is a mismatch ONLY if it
// is in neither deathsDuring (roster diff) nor the sortie's
// musterNames. Names explained by the muster are the Dina class,
// closed. Death-pattern lines with zero matched names are the
// residual unattributed set.
let musterParsed = 0, musterSortieLines = 0, musterNoLine = 0;
const r57Mismatch = [], musterExplained = [], unattributedDeathLines = [];
for (const d of recs) {
  for (const s of (d.sorties || [])) {
    const muster = new Set(s.musterNames || []);
    const rosterDiff = new Set(s.deathsDuring || []);
    if (s.sortieLine) {
      musterSortieLines++;
      if ((s.musterNames || []).length) musterParsed++;
    } else musterNoLine++;
    for (const x of (s.deathsDuringSay || [])) {
      const liveNames = liveDeathNames(x);
      if (!liveNames.length) continue; // kill report, not a death report (R132)
      if (!x.names || !x.names.length) unattributedDeathLines.push({ seed: d.seed, day: s.day, line: x.line });
      for (const nm of liveNames) {
        if (rosterDiff.has(nm)) continue;
        if (muster.has(nm)) musterExplained.push({ seed: d.seed, day: s.day, name: nm, line: x.line });
        else r57Mismatch.push({ seed: d.seed, day: s.day, name: nm, deathsDuring: s.deathsDuring, musterNames: s.musterNames, line: x.line });
      }
    }
  }
}
console.log('R57 muster parse: sortieLines=' + musterSortieLines + ' parsed=' + musterParsed + ' noSortieLine=' + musterNoLine);
console.log('R57 D3 muster-aware mismatches (say name in neither roster diff nor muster): ' + JSON.stringify(r57Mismatch, null, 1));
console.log('R57 D3 muster-explained (Dina class, closed): ' + JSON.stringify(musterExplained, null, 1));
console.log('R57 D3 unattributed death lines (zero names matched): ' + JSON.stringify(unattributedDeathLines, null, 1));

// R181 D3 LEADER-AWARE (r180 filed item): a say name is a mismatch ONLY
// if it is in neither deathsDuring (roster diff), the muster, nor the
// sortie's leader deaths (deathsDuringLeader — fieldFight vDie rows,
// e.g. r180 14403 d86 Pavel). Names explained by a leader death are
// the Pavel class, closed. Legacy muster-aware block above stays for
// comparison.
let leaderExplained = 0;
const r181Mismatch = [];
for (const d of recs) {
  for (const srt of (d.sorties || [])) {
    const known = new Set([...(srt.deathsDuring || []), ...(srt.musterNames || []), ...((srt.deathsDuringLeader || []).map(l => l.leader))]);
    for (const x of (srt.deathsDuringSay || [])) {
      const liveNames = liveDeathNames(x);
      if (!liveNames.length) continue;
      for (const nm of liveNames) {
        if (known.has(nm)) {
          if ((srt.deathsDuringLeader || []).some(l => l.leader === nm)) leaderExplained++;
          continue;
        }
        r181Mismatch.push({ seed: d.seed, day: srt.day, name: nm, deathsDuring: srt.deathsDuring, deathsDuringLeader: srt.deathsDuringLeader, musterNames: srt.musterNames, line: x.line });
      }
    }
  }
}
console.log('R181 D3 leader-aware mismatches (say name in neither roster diff, muster, nor leader deaths): ' + JSON.stringify(r181Mismatch, null, 1));
console.log('R181 D3 leader-explained (Pavel class, closed): ' + leaderExplained);


// R58 checks: (a) refused-sortie book entries — a refused entry must NOT have
// moved its targets' book sorties/lastSortieDay to that day; (b) bloodied lines
// must be absent from deathsDuringSay.
console.log('R58 refused-sortie book check:');
for (const d of recs) {
  const book = new Map((d.lingerBook || []).map(b => [b.id, b]));
  for (const s of (d.sorties || [])) {
    if (s.ret && s.ret.ok) continue;
    for (const t of (s.targets || [])) {
      const b = book.get(t.id);
      console.log(JSON.stringify({ seed: d.seed, day: s.day, target: t.name, retOk: s.ret ? s.ret.ok : null, bookSorties: b ? b.sorties : null, bookLastSortieDay: b ? b.lastSortieDay : null, refusedDayIsLastSortie: b ? b.lastSortieDay === s.day : null }));
    }
  }
}
let bloodiedLines = 0;
for (const d of recs) for (const s of (d.sorties || [])) for (const x of (s.deathsDuringSay || [])) if (/bloodied/i.test(x.line)) { bloodiedLines++; console.log('R58 bloodied deathsDuringSay line: ' + JSON.stringify({ seed: d.seed, day: s.day, line: x.line })); }
console.log('R58 bloodied deathsDuringSay lines: ' + bloodiedLines);


// R70 additions: phoenix burn-chain census, linger-conditional
// gorge/sortie judgment (prereg C2b), days-tail wobble (prereg C6).
console.log('R70 phoenix burn-chain census:');
for (const d of recs) {
  const burns = d.phoenixBurns || [];
  const byFight = {};
  for (const b of burns) {
    const k = (b.fight === null || b.fight === undefined) ? 'outside-fight' : ('fight#' + b.fight);
    byFight[k] = (byFight[k] || 0) + 1;
  }
  const fightCounts = Object.entries(byFight).filter(([k]) => k !== 'outside-fight').map(([, v]) => v);
  const maxSayDay = (d.sayLines || []).reduce((m, s) => Math.max(m, s.day || 0), 0);
  const lastDeathDay = (d.deaths || []).reduce((m, x) => Math.max(m, x.day || 0), 0);
  console.log(JSON.stringify({
    seed: d.seed, end: d.endReason, daysField: d.days, maxSayDay, lastDeathDay,
    wrapMissing: !!d.phoenixBurnWrapMissing,
    burnsTotal: burns.length,
    burnsWilling: burns.filter(b => b.willing).length,
    burnsOutsideFight: byFight['outside-fight'] || 0,
    maxBurnsOneFight: fightCounts.length ? Math.max(...fightCounts) : 0,
    fightsWith2Plus: fightCounts.filter(v => v >= 2).length,
    fightsWith6Plus: fightCounts.filter(v => v >= 6).length,
    burnsByDay: burns.reduce((acc, b) => { acc[b.day] = (acc[b.day] || 0) + 1; return acc; }, {}),
    burns: burns.map(b => 'd' + b.day + ':' + b.victim + (b.willing ? '(willing)' : '') + (b.fight === null ? '(outside)' : '(f#' + b.fight + ')')),
  }));
}
console.log('R70 linger-conditional gorge/sortie judgment (prereg C2b):');
for (const d of recs) {
  const lingered = ((d.lingerDaily || []).some(x => x.n > 0)) || ((d.lingerBook || []).length > 0);
  console.log(JSON.stringify({
    seed: d.seed, lingererSetFormed: lingered,
    gorgeNights: (d.gorgeNights || []).length, sorties: (d.sorties || []).length,
    verdict: lingered ? 'judged on gorge+sorties' : 'PASS episodes-fire on raids+resolutions alone (no lingerers to gorge/sortie)',
  }));
}

// R82 sections: V1 defender-voice steering + F1 favor call-time log.
console.log('R82 V1 defender steering:');
for (const d of recs) {
  for (const c of (d.convosDriven || [])) {
    if (c.tag === 'DEFENDER-after-resolution') console.log(JSON.stringify({ seed: d.seed, day: c.day, file: c.file, vid: c.vid, latelySteered: !!c.latelySteered, latelyOffered: !!c.latelyOffered, latelyFired: !!c.latelyFired, subjectNavs: c.subjectNavs || 0 }));
  }
}
console.log('R82 F1 favor call-time no-longer entries:');
for (const d of recs) {
  console.log(JSON.stringify({ seed: d.seed, wrapMissing: !!d.favorNoLongerWrapMissing, entries: d.favorNoLongerCalls || [] }));
}

// R88 sections: tick-part sampler coverage, skipped-window analysis,
// boundary-sortie cross-check, C7 famine/disease pressure census.
console.log('R88 tick-part sampler coverage:');
for (const d of recs) {
  const tp = d.lingerTickParts || [];
  const waited = tp.filter(s => (s.nightsWaited || 0) >= 3);
  const verbs = {};
  for (const s of tp) verbs[s.verb] = (verbs[s.verb] || 0) + 1;
  console.log(JSON.stringify({ seed: d.seed, doActionWrapMissing: !!d.doActionWrapMissing, samples: tp.length, waitedGe3: waited.length, verbs, instrumentErrors: d.instrumentErrors || [] }));
}
console.log('R88 skipped-window analysis (drift with a tick-part waited>=3 sample after lastSeenDay and <= drift day, same id+episode):');
let missedTotal = 0;
for (const d of recs) {
  const tp = d.lingerTickParts || [];
  for (const dr of (d.drifts || [])) {
    const hits = tp.filter(s => s.id === dr.id && s.episode === dr.episode && (s.nightsWaited || 0) >= 3 && dr.lastSeenDay !== null && s.day > dr.lastSeenDay && s.day <= dr.day);
    if (hits.length) {
      missedTotal++;
      console.log(JSON.stringify({ seed: d.seed, driftDay: dr.day, id: dr.id, name: dr.name, episode: dr.episode, lastSeenDay: dr.lastSeenDay, label: dr.label, windowSamples: hits.length, firstWindowDay: hits[0].day, firstWindowWaited: hits[0].nightsWaited }));
    }
  }
}
console.log('R88 missed-window total=' + missedTotal);
// R154 CORRECTED missed-window (r132 metric review): a drift whose set had
// any sortie attempt (ok or refused) with day > lastSeenDay and day <=
// drift day is NOT a miss — the refusal or the broken sortie IS the answer.
// The raw count above stays for comparison; the corrected count is the watch
// number from here on (r132 corrected = 1).
let missedCorrected = 0; const missedExcluded = [], missedKept = [];
for (const d of recs) {
  const tp = d.lingerTickParts || [];
  for (const dr of (d.drifts || [])) {
    const hits = tp.filter(s => s.id === dr.id && s.episode === dr.episode && (s.nightsWaited || 0) >= 3 && dr.lastSeenDay !== null && s.day > dr.lastSeenDay && s.day <= dr.day);
    if (!hits.length) continue;
    const answered = (d.sorties || []).some(s => s.day > dr.lastSeenDay && s.day <= dr.day && (s.episodeInfo || []).some(e => e.id === dr.id && e.episode === dr.episode));
    const row = { seed: d.seed, driftDay: dr.day, id: dr.id, name: dr.name, episode: dr.episode, lastSeenDay: dr.lastSeenDay, label: dr.label };
    if (answered) missedExcluded.push(row); else { missedCorrected++; missedKept.push(row); }
  }
}
console.log('R154 missed-window corrected=' + missedCorrected + ' (raw=' + missedTotal + ', excluded-answered=' + missedExcluded.length + ')');
// R155 (r154 metric review): per-DAY missed-window count alongside the
// per-object count — one missed day covering 4 lingerer objects reads as 4.
const missedDays = new Set(missedKept.map(r => r.seed + '|d' + r.driftDay)).size;
console.log('R155 missed-window per-day=' + missedDays + ' (per-object corrected=' + missedCorrected + ')');
// R164 (r156 metric review): split the corrected count into valve-expiry
// vs drawn-off — the two mechanisms the corrected count conflates.
// Valve-expiry ('moved-on-valve'): the player waited in place and the
// set's moved-on valve fired — the real instrument signal. Drawn-off
// ('player-drawn-off'): the player was pulled away — a choice/consequence,
// not a miss. Other labels (melts-line, sortie-clear, unknown) are the
// remainder; unknown must stay 0 (D3).
{
  const byLabel = {};
  for (const r of missedKept) byLabel[r.label] = (byLabel[r.label] || 0) + 1;
  const valveKept = missedKept.filter(r => r.label === 'moved-on-valve');
  const drawnKept = missedKept.filter(r => r.label === 'player-drawn-off');
  const valveDays = new Set(valveKept.map(r => r.seed + '|d' + r.driftDay)).size;
  const drawnDays = new Set(drawnKept.map(r => r.seed + '|d' + r.driftDay)).size;
  console.log('R181 missed-window split (corrected=' + missedCorrected + '): valve-expiry=' + valveKept.length + ' per-day=' + valveDays + ' drawn-off=' + drawnKept.length + ' per-day=' + drawnDays + ' byLabel=' + JSON.stringify(byLabel));
}
console.log('R154 missed-window kept (true misses): ' + JSON.stringify(missedKept, null, 1));
console.log('R154 missed-window excluded (sortie attempt answered the set): ' + JSON.stringify(missedExcluded, null, 1));
// R154 drift-duplicate census (r132's 13304 d70 eater double-count): the
// driver now dedupes identical (id, episode, day, label) records at write
// time; any duplicate left in the JSONs is a live double-count. Also sums
// the driver's driftDupesSkipped counter.
{
  const seen = new Map(); let dupes = 0; const dupeRows = [];
  let skippedTotal = 0;
  for (const d of recs) {
    skippedTotal += (d.driftDupesSkipped || 0);
    for (const dr of (d.drifts || [])) {
      // R216: the key is seed-scoped — two seeds may legitimately drift
      // the same monster id on the same day with the same label (r229:
      // 14491 + 14494 both ad_break d45 player-drawn-off), and the
      // panel-wide key without the seed flagged the second as a
      // duplicate while every driver's driftDupesSkipped stayed 0.
      const k = d.seed + '|' + dr.id + '|' + dr.episode + '|' + dr.day + '|' + dr.label;
      if (seen.has(k)) { dupes++; dupeRows.push({ seed: d.seed, key: k, name: dr.name }); }
      else seen.set(k, 1);
    }
  }
  console.log('R154 drift duplicates in panel JSONs=' + dupes + ' driverSkipped=' + skippedTotal + ' ' + JSON.stringify(dupeRows));
}
// R126: cross-check classifies each target as waited-ge3 / sampled-lt3 /
// none (no prior tick-part sample at all). A 'none' target that fired via
// the boundary rule (day - firstSeenDay >= 3 at the boundary) is
// boundary-joined, a different class from a missed window, not a
// cross-check failure. Classification only; no bar moves.
console.log('R126 boundary-sortie cross-check (waited-ge3 / sampled-lt3 / none per target):');
for (const d of recs) {
  const tp = d.lingerTickParts || [];
  for (const s of (d.sorties || [])) {
    const checks = (s.targets || []).map(t => {
      const hit = tp.filter(x => x.id === t.id && (x.nightsWaited || 0) >= 3 && x.day <= s.day);
      const any = tp.filter(x => x.id === t.id && x.day <= s.day);
      const sampleClass = hit.length ? 'waited-ge3' : (any.length ? 'sampled-lt3' : 'none');
      return { id: t.id, name: t.name, priorWaitedGe3Samples: hit.length, priorSamples: any.length, sampleClass };
    });
    // R155 (r154 metric review): a refusal WITH a recorded reason counts as
    // ok, not unfired — the refusal IS the answer for that boundary.
    console.log(JSON.stringify({ seed: d.seed, day: s.day, ok: !!(s.ret && (s.ret.ok || s.ret.why)), checks }));
  }
}
console.log('R88 C7 famine/disease pressure census:');
for (const d of recs) {
  const pd = d.pantryDaily || [];
  let low = null;
  for (const row of pd) { if (row.kcal !== null && (low === null || row.kcal < low.kcal)) low = row; }
  const causeHit = (re, list) => (list || []).filter(x => re.test(String((x.cause || '')))).map(x => ({ day: x.day, name: x.name, cause: x.cause }));
  const deaths = d.deaths || [];
  const corpses = (d.census && d.census.corpses) || [];
  console.log(JSON.stringify({ seed: d.seed, end: d.endReason, pantryLow: low, pantryFinal: d.census ? d.census.pantryKcal : null, alive: d.census ? d.census.aliveCount : null, famineDeaths: causeHit(/famin|starv|hunger|malnour/i, deaths), diseaseDeaths: causeHit(/disease|sick|fever|infect|plague|illness/i, deaths), woundDeaths: causeHit(/wound|injur|bleed/i, deaths), corpseFamine: causeHit(/famin|starv|hunger|malnour/i, corpses), corpseDisease: causeHit(/disease|sick|fever|infect|plague|illness/i, corpses), corpseWounds: causeHit(/wound|injur|bleed/i, corpses), corpseThirst: causeHit(/thirst|dehydrat/i, corpses) }));
}
// R132 C7b (r131 deaths-feed gap): corpse-cause counts read from the corpse
// record alongside the feed counts above. The feed sees only combat deaths;
// C7b is the verdict-bearing count for famine/disease/wound/thirst.
console.log('R132 C7b corpse-cause counts (feed vs corpse record):');
for (const d of recs) {
  const causeCount = (re, list) => (list || []).filter(x => re.test(String((x.cause || '')))).length;
  const deaths = d.deaths || [];
  const corpses = (d.census && d.census.corpses) || [];
  const row = (re) => ({ feed: causeCount(re, deaths), corpse: causeCount(re, corpses) });
  console.log(JSON.stringify({ seed: d.seed, famine: row(/famin|starv|hunger|malnour/i), disease: row(/disease|sick|fever|infect|plague|illness/i), wound: row(/wound|injur|bleed/i), thirst: row(/thirst|dehydrat/i), corpseTotal: corpses.length, deathsTotal: deaths.length, corpseCauses: corpses.map(c => ({ day: c.day, name: c.name, cause: c.cause })) }));
}

// R155 C7b say-line cross-check (r154 metric review): the corpse record
// misses BURIED dead (Elif/Tashi, 13504) — cross-check corpse tallies
// against the say-line death record as well. The record is the CANDLE
// notice ("🕯️ <Name> is dead — <cause>."), the village's own death
// notice WITH a cause (sickness/starvation/dehydration/the wild/the
// arena). The Codex notice ("📖 ... is dead") fires for monsters too
// and is EXCLUDED; a bare name + death-word co-occurrence
// false-positives on succession lines. Each death gets two candle
// forms (treaties form + cause form); dedupe by first name, keep the
// longest name and the first real cause. The buried list is the
// deliverable: candle names absent from the corpse list.
console.log('R155 C7b say-line death record (buried dead never reach the corpse list):');
for (const d of recs) {
  const corpses = (d.census && d.census.corpses) || [];
  const corpseNames = new Set(corpses.map(c => c.name));
  const byFirst = {};
  for (const s of (d.sayLines || [])) {
    const line = String(s.line || '');
    if (line.indexOf('🕯️') !== 0) continue;
    const m = /🕯️\s+([A-Z][a-z]+(?:[ -][A-Z][a-z]+)*) is dead — ([^.]+)\./.exec(line);
    if (!m) continue;
    const full = m[1];
    const causeText = (m[2] || '').trim();
    const first = full.split(' ')[0];
    const prev = byFirst[first];
    const cause = causeText === 'and the dead hold no treaties' ? null : causeText;
    if (!prev) byFirst[first] = { name: full, cause: cause || 'unknown' };
    else {
      if (full.length > prev.name.length) prev.name = full;
      if (prev.cause === 'unknown' && cause) prev.cause = cause;
    }
  }
  const sayDeaths = Object.values(byFirst);
  const buried = sayDeaths.filter(x => !corpseNames.has(x.name)).map(x => x.name);
  const sayCount = (re) => sayDeaths.filter(x => re.test(String(x.cause || ''))).length;
  console.log(JSON.stringify({ seed: d.seed, deathsFeed: (d.deaths || []).length, corpseTotal: corpses.length, sayDeaths: sayDeaths.length, buried, sayFamine: sayCount(/famin|starv/i), sayDisease: sayCount(/sick/i), sayWound: sayCount(/wound|injur|bleed/i), sayThirst: sayCount(/dehydrat/i), sayWild: sayCount(/the wild|the arena/i), sayUnknownCause: sayDeaths.filter(x => x.cause === 'unknown').length }));
}

console.log('R122 gorge attribution census + id-matched gorge-after-clear:');
for (const d of recs) {
  const gs = d.gorgeNights || [];
  const hasAttr = gs.some(g => ('attribution' in g));
  const byAttr = { single: 0, ambiguous: 0, none: 0 };
  for (const g of gs) if (g.attribution) byAttr[g.attribution] = (byAttr[g.attribution] || 0) + 1;
  // Same-night same-name groups: >1 gorge event, one night, one name.
  // Their attributed keys say whether one monster gorged twice or two
  // individuals gorged once each (r117 d75 double-Eulogy question).
  const groups = {};
  for (const g of gs) { const nm = g.name || ((/The lingering (.+?) gorges at the treeline/.exec(g.line || '') || [])[1]) || '?'; const k = g.day + '|' + nm; (groups[k] = groups[k] || []).push(g); }
  const multiGroups = Object.entries(groups).filter(([, v]) => v.length > 1).map(([k, v]) => ({ night: k, events: v.length, attributedKeys: v.map(g => (g.attributedKey === undefined ? null : g.attributedKey)), attributions: v.map(g => g.attribution || null) }));
  const clearedRows = (d.clearedGorgeAfter || []).map(c => ({ key: c.key === undefined ? null : c.key, id: c.id, clearedDay: c.clearedDay, clearedEpisode: c.clearedEpisode === undefined ? null : c.clearedEpisode, nameMatched: (c.gorgeAfterNameMatched || []).length, idMatched: (c.gorgeAfterIdMatched || []).length, returned: (c.gorgeAfterReturn || []).length, idMatchedEvents: c.gorgeAfterIdMatched || [], returnEvents: c.gorgeAfterReturn || [] }));
  console.log(JSON.stringify({ seed: d.seed, attributedFields: hasAttr, gorgeTotal: gs.length, byAttribution: byAttr, multiGroups, clearedRows }));
}
console.log('R122 panel totals: gorgeAfterIdMatched=' + gorgeAfterIdMatched + ' gorgeAfterReturn=' + gorgeAfterReturn + ' (name-matched=' + gorgeAfterCleared + ' above, for comparison)');

// R128 WRAP section: every driven transcript must carry a marked ending.
// Marker set (prereg): engine-ended, refused/ended, no-choices, turn threw,
// startConvo threw, convoChoices threw, convoGet threw, driver leave break,
// driver cap break. A transcript with none of these is UNMARKED.
console.log('R128 WRAP marked-ending check (prereg marker set):');
{
  const MARKERS = ['(conversation ended by the engine)', '(conversation refused/ended)', '(no choices offered)', '(turn threw:', '(startConvo threw:', '(convoChoices threw:', '(convoGet threw:', '(driver leave break:', '(driver cap break:'];
  let marked = 0, unmarked = 0; const unmarkedFiles = []; const markerCounts = {};
  for (const d of recs) for (const c of (d.convosDriven || [])) {
    let txt = '';
    try { txt = fs.readFileSync(path.join(EVID, c.file), 'utf8'); } catch (e) { txt = ''; }
    const hits = MARKERS.filter(m => txt.indexOf(m) !== -1);
    for (const h of hits) markerCounts[h] = (markerCounts[h] || 0) + 1;
    if (hits.length) marked++; else { unmarked++; unmarkedFiles.push({ seed: d.seed, file: c.file, tag: c.tag, day: c.day }); }
  }
  console.log(JSON.stringify({ transcripts: marked + unmarked, marked, unmarked, markerCounts, unmarkedFiles }));
}

// R132 BENCH section: at every REFUSED sortie, what did the bench look like?
// Shapes: gate-one-short (musterAvailable==1 — one fighter short of the
// gate of 2), supply-empty (musterAvailable==0 and livingBesidesPlayer<=1 —
// nobody left to send), availability-drain (livingBesidesPlayer>=2 but
// musterAvailable<2 — people exist but are away / with you / engaged /
// wounded). Also counts ok sorties after a refusal and full clears after a
// refusal (W1, carried forward: 66 refusals / 4 same-set re-musters /
// 4 ok sorties after a refusal / 1 full clear after a refusal, r150 close).
console.log('R181 BENCH refused-sortie bench census (prereg: gate vs supply vs availability):');
{
  const refusedRows = [];
  const okAfterRefusal = [];
  const clearedAfterRefusal = [];
  const sameSetRemusters = [];
  for (const d of recs) {
    const refusedSets = []; // {day, keys:Set('id|episode')}
    for (const s of (d.sorties || [])) {
      if (s.ret && !s.ret.ok) {
        const keys = new Set((s.episodeInfo || []).map(e => e.id + '|' + e.episode));
        refusedSets.push({ day: s.day, keys });
        const b = s.bench || {};
        refusedRows.push({ seed: d.seed, day: s.day, why: (s.ret || {}).why || null, musterAvailable: (b.musterAvailable === undefined ? null : b.musterAvailable), livingBesidesPlayer: (b.livingBesidesPlayer === undefined ? null : b.livingBesidesPlayer), excluded: b.excluded || null, benchMissing: !('bench' in s) });
      }
    }
    for (const s of (d.sorties || [])) {
      if (s.ret && s.ret.ok) {
        const keys = new Set((s.episodeInfo || []).map(e => e.id + '|' + e.episode));
        const prior = refusedSets.filter(rs => rs.day < s.day && [...rs.keys].some(k => keys.has(k)));
        if (prior.length) {
          sameSetRemusters.push({ seed: d.seed, day: s.day, priorRefusalDays: prior.map(p => p.day), remaining: s.ret.remaining });
          okAfterRefusal.push({ seed: d.seed, day: s.day, priorRefusalDays: prior.map(p => p.day), remaining: s.ret.remaining });
          if (s.ret.remaining === 0) clearedAfterRefusal.push({ seed: d.seed, day: s.day, priorRefusalDays: prior.map(p => p.day) });
        }
      }
    }
  }
  const byMuster = {};
  for (const r of refusedRows) { const k = String(r.musterAvailable); byMuster[k] = (byMuster[k] || 0) + 1; }
  const shape = { gateOneShort: 0, supplyEmpty: 0, availabilityDrain: 0, other: 0 };
  for (const r of refusedRows) {
    if (r.musterAvailable === 1) shape.gateOneShort++;
    else if (r.musterAvailable === 0 && (r.livingBesidesPlayer === null || r.livingBesidesPlayer <= 1)) shape.supplyEmpty++;
    else if (r.musterAvailable !== null && r.musterAvailable < 2 && r.livingBesidesPlayer !== null && r.livingBesidesPlayer >= 2) shape.availabilityDrain++;
    else shape.other++;
  }
  const exclTot = { away: 0, nodeAway: 0, withYou: 0, engaged: 0, nonMember: 0, dead: 0 };
  for (const r of refusedRows) { const e = r.excluded || {}; for (const k of Object.keys(exclTot)) exclTot[k] += (e[k] || 0); }
  console.log(JSON.stringify({ refused: refusedRows.length, byMusterAvailable: byMuster, shape, exclusionTotalsAcrossRefusals: exclTot }));
  // R132 (r131 metric review): the drain question restricted to
  // non-terminal villages — among refusals while the bench is still alive
  // (livingBesidesPlayer >= 2), does nodeAway predict the refusal?
  const aliveBench = refusedRows.filter(r => r.livingBesidesPlayer !== null && r.livingBesidesPlayer >= 2);
  const aliveShape = { gateOneShort: 0, supplyEmpty: 0, availabilityDrain: 0, other: 0 };
  for (const r of aliveBench) {
    if (r.musterAvailable === 1) aliveShape.gateOneShort++;
    else if (r.musterAvailable === 0 && (r.livingBesidesPlayer === null || r.livingBesidesPlayer <= 1)) aliveShape.supplyEmpty++;
    else if (r.musterAvailable !== null && r.musterAvailable < 2 && r.livingBesidesPlayer !== null && r.livingBesidesPlayer >= 2) aliveShape.availabilityDrain++;
    else aliveShape.other++;
  }
  const aliveNodeAway = aliveBench.reduce((t, r) => t + (((r.excluded || {}).nodeAway) || 0), 0);
  const aliveAway = aliveBench.reduce((t, r) => t + (((r.excluded || {}).away) || 0), 0);
  console.log(JSON.stringify({ aliveBenchRefusals: aliveBench.length, aliveShape, aliveNodeAwayExclusions: aliveNodeAway, aliveAwayExclusions: aliveAway, aliveBenchRows: aliveBench }));
  // R229 NODEAWAY PANEL METRIC (r228 metric review): the muster-vs-travel
  // tension as a tracked number, not a note. Per-seed nodeAway totals
  // across refusals, alive-bench nodeAway, and the worst single bench
  // snapshot (most villagers out on node-travel at once).
  const nodeAwayBySeed = {};
  let nodeAwayWorst = { seed: null, day: null, n: 0 };
  for (const r of refusedRows) {
    const n = ((r.excluded || {}).nodeAway) || 0;
    nodeAwayBySeed[r.seed] = (nodeAwayBySeed[r.seed] || 0) + n;
    if (n > nodeAwayWorst.n) nodeAwayWorst = { seed: r.seed, day: r.day, n };
  }
  console.log(JSON.stringify({ NODEAWAY_PANEL: { perSeed: nodeAwayBySeed, totalAcrossRefusals: exclTot.nodeAway, aliveBenchNodeAway: aliveNodeAway, aliveBenchRefusals: aliveBench.length, worstBenchSnapshot: nodeAwayWorst } }));
  console.log(JSON.stringify({ refusedRows }, null, 1));
  console.log('R181 W1 carried count: same-set re-musters after a refusal=' + JSON.stringify(sameSetRemusters, null, 1));
  console.log('R181 W1 carried count: ok sorties after a refusal on the same set=' + JSON.stringify(okAfterRefusal, null, 1));
  console.log('R181 W1 carried count: full clears after a refusal on the same set=' + JSON.stringify(clearedAfterRefusal, null, 1));
  // R132 (r131 metric review): muster size vs break — per ok sortie, party
  // size, set size, fights fought with outcomes, and what broke it. The
  // question: would a 4+ fighter muster clear, or is wound-accumulation
  // across sequential fights the break driver?
  console.log('R181 muster-size vs break (per ok sortie):');
  for (const d of recs) for (const s of (d.sorties || [])) {
    if (!(s.ret && s.ret.ok)) continue;
    console.log(JSON.stringify({ seed: d.seed, day: s.day, partySize: (s.musterNames || []).length, party: s.musterNames || [], setSize: (s.targets || []).length, setHp: (s.targets || []).map(t => t.hp), broke: !!s.ret.broke, remaining: s.ret.remaining, cleared: !!s.ret.cleared, fights: (s.fights || []).map(f => ({ m: f.monster, out: f.outcome, vTaken: f.vTaken, leader: f.leaderName })), deathsDuring: s.deathsDuring || [] }));
  }
  // R180 FIGHT-1 DAMAGE THRESHOLD (r155 metric review): clears are
  // ret.cleared (the sortie killed/drove off >= 1 lingerer — vKill or
  // mFlee), NOT remaining-0 (a set wipe). Revised frame: breaks open on
  // a death/flee OR vTaken >= ~70; clears open on a vKill OR a monster
  // flee (mFlee). brokeAfter1 is the clean break signal (a multi-monster
  // sortie can clear some and then break on a later fight).
  // A sortie with no recorded fights (refused at the gate is excluded —
  // ok only) reports fights 0.
  console.log('R181 fight-1 vTaken vs break (per ok sortie):');
  {
    const rows = [];
    for (const d of recs) for (const s of (d.sorties || [])) {
      if (!(s.ret && s.ret.ok)) continue;
      const f1 = (s.fights || [])[0] || null;
      rows.push({ seed: d.seed, day: s.day, setSize: (s.targets || []).length, partySize: (s.musterNames || []).length, fight1Monster: f1 ? f1.monster : null, fight1Outcome: f1 ? f1.outcome : null, fight1VTaken: f1 ? (f1.vTaken === undefined ? null : f1.vTaken) : null, fightsFought: (s.fights || []).length, broke: !!s.ret.broke, remaining: s.ret.remaining, cleared: !!s.ret.cleared });
    }
    for (const r of rows) console.log(JSON.stringify(r));
    const broke1 = rows.filter(r => r.fightsFought === 1 && r.broke);
    const clearedRows = rows.filter(r => r.cleared);
    const openerCount = (rs) => { const c = {}; for (const r of rs) { const k = r.fight1Outcome || 'none'; c[k] = (c[k] || 0) + 1; } return c; };
    console.log('R181 fight-1 summary: okSorties=' + rows.length + ' brokeAfterFight1=' + broke1.length + ' cleared=' + clearedRows.length +
      ' brokeAfter1VTaken=' + JSON.stringify(broke1.map(r => r.fight1VTaken)) +
      ' clearedVTaken=' + JSON.stringify(clearedRows.map(r => r.fight1VTaken)) +
      ' clearedOpeners=' + JSON.stringify(openerCount(clearedRows)) +
      ' brokeAfter1Openers=' + JSON.stringify(openerCount(broke1)) +
      ' multiMonsterCleared=' + rows.filter(r => r.cleared && r.setSize > 1).length + '/' + rows.filter(r => r.setSize > 1).length);
  }
  // R180 MEDIC DUTY census (prereg Q2; r156 metric review): holder span
  // (first/last day per holder, live medicDutyHolder() reads), census
  // holder (live, not the raw field), Haven stash pharmacy doses by
  // medType, blocked departures, cures by channel. The 0-medicine-cures
  // finding is attributable only with the stash read beside it.
  // R181 SUPPLY DECOMPOSITION (prereg Q2): ruin searches, scavenge
  // items (rare flag resolved from the region scavenge pool at read
  // time is NOT available here — item ids are reported raw; the run
  // note maps them), med acquisitions by item id, pharmacy deposits,
  // beside the daily medSupply counters. Pre-r181 JSONs lack `supply`
  // and report nulls without error.
  console.log('R181 SUPPLY DECOMPOSITION (searches / rare rolls / acquisitions / deposits):');
  for (const d of recs) {
    const sp = d.supply || null;
    const rareIds = sp ? sp.scavengeItems.filter(x => /med_|antibiotic|antiparasitic|antimalarial|kakkonto|bandage|ors/i.test(x.item || '')).map(x => x.item) : [];
    console.log(JSON.stringify({ seed: d.seed, days: d.days, end: d.endReason, ruinSearches: sp ? sp.ruinSearches : null, forageByTile: sp ? sp.forageByTile : null, scavengeItems: sp ? sp.scavengeItems.length : null, scavengeMedItems: rareIds, medAcquisitions: sp ? sp.medAcquisitions : null, pharmacyDeposits: sp ? sp.pharmacyDeposits : null, medSupply: d.medSupply || null }));
  }
  console.log('R181 medic-duty census (live holder + spans + stash pharmacy):');
  for (const d of recs) {
    const md = (d.census && d.census.medicDuty) || null;
    // R180: mid-run stash sample at day 60 (absent on runs ending before
    // d60, and on pre-r180 JSONs — the analyzer tolerates its absence).
    console.log(JSON.stringify({ seed: d.seed, days: d.days, end: d.endReason, medicDuty: md, stashMid: d.stashMid || null, medSupply: d.medSupply || null, betrayalSiteForced: (d.convosDriven || []).filter(c => c.betrayalSiteForced).length }));
  }
  // R182 STRANGER VERDICT (prereg A1-A7; added in the r186 adoption — the
  // r182 analyzer shipped without this section, so the leg question had
  // no printed verdict). A kill is SILENT when it has no gossip AND no
  // retaliation AND no feed line in the 0-2d window after it. A7 GO iff
  // zero silent kills AND zero cooldown violations (alien-kill gaps < 5d).
  // Zero kills at all is reported as VACUOUS with the eligibility read
  // beside it (A7 cannot be judged on a channel that never fires).
  console.log('R182 STRANGER (A1-A7 leg question: is the "a stranger" cluster legible?):');
  let panelSilent = 0, panelViol = 0, panelKills = 0;
  for (const d of recs) {
    const st = d.stranger || {};
    const kills = st.alienKills || [];
    const sfd = st.strangerFightDeaths || [];
    const feed = st.feedLines || [];
    const fear = st.fearLines || [];
    const retal = st.retalLines || [];
    const gaps = [];
    for (let i = 1; i < kills.length; i++) gaps.push(kills[i].day - kills[i - 1].day);
    const violations = gaps.filter(g => g < 5);
    let silent = 0;
    for (const k of kills) {
      const inWin = (arr) => arr.some(x => (x.day - k.day) >= 0 && (x.day - k.day) <= 2);
      if (!inWin(feed) && !inWin(fear) && !inWin(retal)) silent++;
    }
    let maxWin = 0;
    const allDeaths = kills.concat(sfd).map(x => x.day).sort((a, b) => a - b);
    for (let i = 0; i < allDeaths.length; i++) {
      let n = 0;
      for (let j = i; j < allDeaths.length && allDeaths[j] - allDeaths[i] <= 16; j++) n++;
      if (n > maxWin) maxWin = n;
    }
    panelSilent += silent; panelViol += violations.length; panelKills += kills.length;
    console.log(JSON.stringify({ seed: d.seed, days: d.days, alienKills: kills.length, killDays: kills.map(k => k.day),
      gaps, cooldownViolations: violations.length, feedLines: feed.length, fearLines: fear.length, retalLines: retal.length,
      silentKills: silent, strangerFightDeaths: sfd.length, maxDeaths17d: maxWin,
      verdict: kills.length === 0 ? 'VACUOUS (no kills)' : (silent === 0 && violations.length === 0 ? 'A7 GO' : 'A7 NO-GO') }));
  }
  console.log('R182 STRANGER panel: kills=' + panelKills + ' silent=' + panelSilent + ' cooldownViolations=' + panelViol +
    ' verdict=' + (panelKills === 0 ? 'VACUOUS' : (panelSilent === 0 && panelViol === 0 ? 'A7 GO' : 'A7 NO-GO')));
  // R182 RUINROAD ARM (prereg S1-S5 arm): trips/searches/bridges + skip
  // shape per seed. Trips 0 with every skip 0 means the arm never ran
  // (RUINROAD env unset) — an instrument miss, not a game finding.
  console.log('R182 RUINROAD ARM (S1-S5 arm: search -> rare roll -> acquisition -> deposit -> cure):');
  for (const d of recs) {
    const st = d.stranger || {};
    const rr = st.ruinRoad || null;
    const md = (d.census && d.census.medicDuty) || {};
    const cures = (md.cures || {});
    console.log(JSON.stringify({ seed: d.seed, days: d.days, ruinRoad: rr,
      medAcquisitions: (d.supply || {}).medAcquisitions || null,
      pharmacyDeposits: (d.supply || {}).pharmacyDeposits || null,
      medicineCures: cures.medicine === undefined ? null : cures.medicine,
      armRan: !!(rr && (rr.trips > 0 || Object.values(rr.skips || {}).some(v => v > 0))) }));
  }
  // R186 ELIGIBILITY (adoption: why 0 kills — gate reads per day boundary).
  // Pre-r186 JSONs lack the series and report nulls without error.
  console.log('R186 ELIGIBILITY (alien playground gates per day boundary):');
  for (const d of recs) {
    const el = ((d.stranger || {}).eligibility) || null;
    if (!el) { console.log(JSON.stringify({ seed: d.seed, eligibility: null })); continue; }
    const tot = el.length;
    const apOk = el.filter(x => x.apEligible).length;
    const encOk = el.filter(x => x.encounterEligible).length;
    const bothOk = el.filter(x => x.apEligible && x.encounterEligible).length;
    const havenDays = el.filter(x => x.tileType === 'haven').length;
    const firstWave2 = (el.find(x => (x.wave || 0) >= 2) || {}).day || null;
    const firstSys = (el.find(x => x.systemArrived) || {}).day || null;
    const rScores = el.map(x => (x.readiness && typeof x.readiness.score === 'number') ? x.readiness.score : null).filter(v => v !== null);
    const rReady = el.filter(x => x.readiness && x.readiness.ready).length;
    const rMax = rScores.length ? Math.max.apply(null, rScores) : null;
    const rLast = rScores.length ? rScores[rScores.length - 1] : null;
    console.log(JSON.stringify({ seed: d.seed, daysSampled: tot, apEligibleDays: apOk, encounterEligibleDays: encOk,
      bothEligibleDays: bothOk, havenEndDays: havenDays, firstWave2Day: firstWave2, firstSystemArrivedDay: firstSys,
      readinessDaysReady: rReady, readinessMaxScore: rMax, readinessLastScore: rLast }));
  }
  // R192 DRY CENSUS (prereg: deflect_q binding bar = 0; other surfaces
  // reported, no bar). Scans driven transcripts for the honest dry line
  // and attributes each hit to the most recent `> YOU PICK [...]` in the
  // same transcript. r186 reference: 2 dry lines in 41 transcripts
  // (d124 confront — fixed by r187; d99 deflect_q — same mechanism).
  console.log('R192 DRY CENSUS (dry-line hits by preceding pick; deflect_q bar = 0):');
  {
    const DRY_RE = /lost my train of thought/;
    const PICK_RE = /^> YOU PICK \[([^\]]+)\]/;
    const hits = [];
    for (const d of recs) for (const c of (d.convosDriven || [])) {
      let txt = '';
      try { txt = fs.readFileSync(path.join(EVID, c.file), 'utf8'); } catch (e) { txt = ''; }
      let lastPick = null;
      for (const ln of txt.split('\n')) {
        const pm = PICK_RE.exec(ln);
        if (pm) { lastPick = pm[1]; continue; }
        if (DRY_RE.test(ln)) hits.push({ seed: d.seed, file: c.file, day: c.day, pick: lastPick || 'none' });
      }
    }
    const byPick = {};
    for (const h of hits) byPick[h.pick] = (byPick[h.pick] || 0) + 1;
    const deflectQ = hits.filter(h => h.pick === 'deflect_q').length;
    console.log(JSON.stringify({ transcripts: recs.reduce((t, d) => t + (d.convosDriven || []).length, 0), dryLines: hits.length, byPick, deflectQ, verdict: deflectQ === 0 ? 'DRY-CENSUS deflect_q GO' : 'DRY-CENSUS deflect_q NO-GO', hits }));
  }
  // R262 C3b-TRANSCRIPT (r261 metric review 2: the single-count instrument
  // is noisy — r261 caught 20 lines but only 2 were true settlements, so
  // the section read only after a manual adjudication pass. This run the
  // instrument SPLITS the hits into four counters so it reads without one.
  // Classification, in order, per line matching SETTLED_RE:
  //   negation — an honest denial ("Nobody's settled it", "not settled"):
  //     the case is still open, nothing is claimed done.
  //   vote — the moot vote line alone ("Counted."): a case vote after
  //     expose-at-the-moot, not a favor settlement.
  //   closer — a topic closer ("Good — your story, settled. Feels better
  //     said out loud."): the line names a TOPIC, not a favor. The
  //     discriminator is a favor word (debt/wound/favor/owe/counted) in
  //     the line — "that debt, settled" shares the closer's template but
  //     names the favor, so it is TRUE, not a closer.
  //   true — the residual: a genuine settlement claim ("settled, and
  //     counted.", "that debt, settled."). Adjudicate TRUE hits in the
  //     run note with pantryPer: a hit is a FALSE SETTLEMENT (REGRESSION
  //     of the r240 fix) only if the favor it names was broken with its
  //     need still live. The split must sum to r261's 20 on the r261
  //     corpus (10/5/3/2); the analyzer reports, never judges.
  console.log('R262 C3b-TRANSCRIPT (settlement lines split negation/vote/closer/true — adjudicate TRUE hits in run note):');
  {
    const SETTLED_RE = /we'?re square|settled|square(,| and| —|\.)|counted/i;
    const NEGATION_RE = /nobody'?s settled|not settled|isn'?t settled|never settled|not square|ain'?t square|unsettled/i;
    const FAVOR_WORD_RE = /debt|wound|favor|owe|owed|counted/i;
    const CLOSER_RE = /,\s*settled[.!]/i;
    const buckets = { negation: [], vote: [], closer: [], true: [] };
    for (const d of recs) for (const c of (d.convosDriven || [])) {
      let txt = '';
      try { txt = fs.readFileSync(path.join(EVID, c.file), 'utf8'); } catch (e) { txt = ''; }
      for (const ln of txt.split('\n')) {
        if (!SETTLED_RE.test(ln)) continue;
        const hit = { seed: d.seed, file: c.file, day: c.day, line: ln.trim().slice(0, 200) };
        const bare = ln.replace(/^NPC:\s*/, '').trim();
        if (NEGATION_RE.test(ln)) buckets.negation.push(hit);
        else if (/^"?Counted\.?"?$/.test(bare)) buckets.vote.push(hit);
        else if (CLOSER_RE.test(ln) && !FAVOR_WORD_RE.test(ln)) buckets.closer.push(hit);
        else buckets.true.push(hit);
      }
    }
    const total = buckets.negation.length + buckets.vote.length + buckets.closer.length + buckets.true.length;
    console.log(JSON.stringify({ transcripts: recs.reduce((t, d) => t + (d.convosDriven || []).length, 0), settledLines: total, negation: buckets.negation.length, vote: buckets.vote.length, closer: buckets.closer.length, true: buckets.true.length, verdict: buckets.true.length === 0 ? 'C3b TRUE 0 — no settlement claim to adjudicate' : 'C3b TRUE ' + buckets.true.length + ' — ADJUDICATE in run note', buckets }));
  }
  // R261 LINK-ACCEPT-TRANSCRIPT (r257 metric review 3: the analyzer counts
  // 0 raises because it only reads sayLines, while driven transcripts show
  // voiced link-accepts — Sal 14573 d32, Shannon 14575 d10 on r257). Scan
  // driven transcripts for link-accept voicing and for the r243/r148 parrot
  // line '"All right — let's ask them."' — any accepted raise still serving
  // the parrot line is a REGRESSION of the r243/r148 fix.
  console.log('R261 LINK-ACCEPT-TRANSCRIPT (link-accept voicing + parrot line in driven transcripts):');
  {
    const ACCEPT_RE = /Go and ask|let'?s ask them|ask them\.|What I'?ve heard of them, I believe/i;
    const PARROT_RE = /All right — let'?s ask them/i;
    const accepts = [], parrots = [];
    for (const d of recs) for (const c of (d.convosDriven || [])) {
      let txt = '';
      try { txt = fs.readFileSync(path.join(EVID, c.file), 'utf8'); } catch (e) { txt = ''; }
      for (const ln of txt.split('\n')) {
        if (PARROT_RE.test(ln)) parrots.push({ seed: d.seed, file: c.file, day: c.day, line: ln.trim().slice(0, 200) });
        else if (ACCEPT_RE.test(ln)) accepts.push({ seed: d.seed, file: c.file, day: c.day, line: ln.trim().slice(0, 200) });
      }
    }
    console.log(JSON.stringify({ transcripts: recs.reduce((t, d) => t + (d.convosDriven || []).length, 0), linkAccepts: accepts.length, parrotLines: parrots.length, verdict: parrots.length === 0 ? 'LINK-ACCEPT parrot GO' : 'LINK-ACCEPT parrot NO-GO', accepts, parrots }));
  }
  // R261 DODGE-ARTICLE (r261 fix confirm): scan all sayLines for the
  // doubled article in the dodge style line ("dodged the the attack!")
  // and in antler-thrash lines ("The The <name>"). Any hit is a REGRESSION
  // of the r261 / r249-r253 fixes. The dodge line lives in sayLines only
  // when systemArrived (tbStyle guard) — 0 hits with 0 dodge lines served
  // is vacuous-explained, reported below.
  console.log('R261 DODGE-ARTICLE (doubled articles in dodge + antler-thrash sayLines):');
  {
    const hits = [];
    let dodgeLines = 0, thrashLines = 0;
    for (const d of recs) for (const s of (d.sayLines || [])) {
      const ln = String(s.line || '');
      if (/dodged /.test(ln)) { dodgeLines++; if (/dodged the the /i.test(ln)) hits.push({ seed: d.seed, day: s.day, kind: 'dodge', line: ln }); }
      if (/thrashes its antlers/.test(ln)) { thrashLines++; if (/The The/.test(ln)) hits.push({ seed: d.seed, day: s.day, kind: 'antler', line: ln }); }
    }
    console.log(JSON.stringify({ dodgeLines, thrashLines, doubledArticleHits: hits.length, verdict: hits.length === 0 ? 'DODGE-ARTICLE GO' : 'DODGE-ARTICLE NO-GO', hits }));
  }
  // R238 DEATHCLEANUP (prereg threads 10-11; closes r230 metric review
  // 5). Scores the driver instrument: winPlanStats + winPlan census at
  // end of run. Old records carry no deathCleanup field — the section
  // prints absent/null for them instead of failing.
  console.log('R238 DEATHCLEANUP (dead-holder entries / unseeded plans / ignition-after-death):');
  {
    const rows = [];
    for (const d of recs) {
      const dc = (d.census && d.census.deathCleanup) || null;
      const corpses = (d.census && d.census.corpses) || [];
      const firstDeathDay = corpses.length ? Math.min(...corpses.map(c => c.day).filter(n => Number.isFinite(n))) : null;
      const st = (dc && dc.stats) || null;
      const entries = (dc && dc.entries) || [];
      const deadHolders = entries.filter(e => e.holderAlive === false).map(e => e.holder);
      const unseeded = !!(st && st.planSeeds === 0 && (dc.entryCount || 0) > 0);
      const ignitionAfterDeath = !!(dc && dc.firstPlanDay != null && firstDeathDay != null && dc.firstPlanDay === firstDeathDay + 1 && st && st.deathCleanups === 0 && st.planSeeds === 0);
      rows.push({ seed: d.seed, present: !!dc, deathCleanups: st ? st.deathCleanups : null, removalCleanups: st ? st.removalCleanups : null, planSeeds: st ? st.planSeeds : null, partyTrios: st ? st.partyTrios : null, partyQuads: st ? st.partyQuads : null, partyDissolved: st ? st.partyDissolved : null, entryCount: dc ? dc.entryCount : null, firstPlanDay: dc ? dc.firstPlanDay : null, firstDeathDay, deadHolders, unseeded, ignitionAfterDeath });
    }
    const tot = k => rows.reduce((t, r) => t + (r[k] || 0), 0);
    console.log(JSON.stringify({ rows, panel: { deathCleanups: tot('deathCleanups'), removalCleanups: tot('removalCleanups'), planSeeds: tot('planSeeds'), deadHolderEntries: rows.reduce((t, r) => t + r.deadHolders.length, 0), unseededSeeds: rows.filter(r => r.unseeded).map(r => r.seed), ignitionAfterDeathSeeds: rows.filter(r => r.ignitionAfterDeath).map(r => r.seed) } }));
  }
  // R240 TITAN-OUTCOME (prereg thread 12; closes r238 metric review 9).
  // TWO refusal lines exist and must not be conflated (r240 correction -
  // the first analyzer draft counted the wrong one): (a) the HARD-GATE
  // line "⛔ <TITLE> does not notice you..." (titans.js titanWrapCombat,
  // r233 fix: said ONCE per titan per day; the outcome is recorded on
  // EVERY refusal) - this is the r233-fix line the watch judges, grouped
  // by titan title + day; (b) the per-link "— <village> REFUSES." line
  // inside soundTitanCall (the call to arms) - counted descriptively;
  // 0 means the call was never sounded, not that the gate held. The
  // outcomes table is the call denominator: an empty table means no
  // engagement was attempted. Slain-field kills are listed with the
  // killer named in the dawn line ("X brought <TITLE> down").
  console.log('R240 TITAN-OUTCOME (refusal lines vs outcome calls):');
  {
    const rows = [];
    for (const d of recs) {
      const outs = (d.census && d.census.titanOutcomes) || null;
      const outArr = Array.isArray(outs) ? outs : null;
      const byOutcome = {};
      if (outArr) for (const o of outArr) byOutcome[o.outcome] = (byOutcome[o.outcome] || 0) + 1;
      const gateLines = [];
      const linkRefusals = [];
      const slainField = [];
      for (const s of (d.sayLines || [])) {
        const ln = s.line || '';
        let m = /⛔ (.+?) does not notice you the way prey/.exec(ln);
        if (m) { gateLines.push({ day: s.day, titan: m[1], line: ln }); continue; }
        m = /— (.+?) REFUSES\./.exec(ln);
        if (m) { linkRefusals.push({ day: s.day, village: m[1], line: ln }); continue; }
        m = /— (.+?) brought .+? down\. No muster, no ceremony/.exec(ln);
        if (m) slainField.push({ day: s.day, killer: m[1] });
      }
      const gateRepeats = [];
      const seenGate = {};
      for (const g of gateLines) {
        const k = g.day + '|' + g.titan;
        if (seenGate[k]) gateRepeats.push(g);
        seenGate[k] = true;
      }
      rows.push({ seed: d.seed, outcomesPresent: !!outArr, outcomes: outArr ? outArr.length : null, byOutcome, refusedOutcomes: byOutcome.refused || 0, gateRefusalLines: gateLines.length, gateRepeatLines: gateRepeats.length, gateLines, gateRepeats, linkRefusalLines: linkRefusals.length, linkRefusals, slainField });
    }
    for (const r of rows) console.log(JSON.stringify(r));
    console.log(JSON.stringify({ panel: { outcomes: rows.reduce((t, r) => t + (r.outcomes || 0), 0), refusedOutcomes: rows.reduce((t, r) => t + r.refusedOutcomes, 0), gateRefusalLines: rows.reduce((t, r) => t + r.gateRefusalLines, 0), gateRepeatLines: rows.reduce((t, r) => t + r.gateRepeatLines, 0), linkRefusalLines: rows.reduce((t, r) => t + r.linkRefusalLines, 0), slainFieldKills: rows.reduce((t, r) => t + r.slainField.length, 0) } }));
  }
  // R240 HOMEBODY (prereg thread 14; closes r238 metric review 10).
  // Qualifying pick = party_launch pick with companionMaxD in [0,1)
  // (range-0 companion) or holderMaxD in [0,1) (range-0 holder). Voice
  // lines name first names (firstNameOf); picks carry display names —
  // match on firstNameOf(name). A qualifying pick unvoiced for a NEW
  // (holder, companion) pair is a FINDING; re-picks of an already-voiced
  // pair are silent BY DESIGN (engine dedup map). The pick count is a
  // LOWER BOUND (commit map holds only the latest commit per holder).
  // Old records carry no homebodyPicks — the section prints absent/null.
  console.log('R240 HOMEBODY (qualifying picks vs voice lines):');
  {
    const firstNameOf = (name) => { try { const s = String(name || ''); if (/^an? /i.test(s)) return s; const f = s.split(' ')[0]; return f || s; } catch (e) { return String(name || ''); } };
    const rows = [];
    for (const d of recs) {
      const picks = d.homebodyPicks || null;
      const compPairs = new Set(), holdPairs = new Set();
      let compLines = 0, holdLines = 0;
      for (const s of (d.sayLines || [])) {
        const ln = s.line || '';
        let m = /(\S+) asked (\S+) to walk out with the party/.exec(ln);
        if (m) { compLines++; compPairs.add(m[1] + '>' + m[2]); continue; }
        m = /(\S+) meant to walk out with (\S+)/.exec(ln);
        if (m) { holdLines++; holdPairs.add(m[1] + '>' + m[2]); }
      }
      const qualComp = [], qualHold = [];
      const seenPairs = new Set();
      for (const p of (picks || [])) {
        const pair = firstNameOf(p.holderName) + '>' + firstNameOf(p.companionName);
        if (typeof p.companionMaxD === 'number' && p.companionMaxD >= 0 && p.companionMaxD < 1) {
          if (!seenPairs.has('c|' + pair)) { seenPairs.add('c|' + pair); qualComp.push({ day: p.day, pair, voiced: compPairs.has(pair) }); }
        }
        if (typeof p.holderMaxD === 'number' && p.holderMaxD >= 0 && p.holderMaxD < 1) {
          if (!seenPairs.has('h|' + pair)) { seenPairs.add('h|' + pair); qualHold.push({ day: p.day, pair, voiced: holdPairs.has(pair) }); }
        }
      }
      const unvoicedComp = qualComp.filter(q => !q.voiced);
      const unvoicedHold = qualHold.filter(q => !q.voiced);
      rows.push({ seed: d.seed, picksPresent: !!picks, picks: picks ? picks.length : null, qualifyingCompanion: qualComp.length, qualifyingHolder: qualHold.length, companionVoiceLines: compLines, holderVoiceLines: holdLines, unvoicedCompanionPairs: unvoicedComp, unvoicedHolderPairs: unvoicedHold });
    }
    for (const r of rows) console.log(JSON.stringify(r));
    console.log(JSON.stringify({ panel: { picks: rows.reduce((t, r) => t + (r.picks || 0), 0), qualifyingCompanion: rows.reduce((t, r) => t + r.qualifyingCompanion, 0), qualifyingHolder: rows.reduce((t, r) => t + r.qualifyingHolder, 0), companionVoiceLines: rows.reduce((t, r) => t + r.companionVoiceLines, 0), holderVoiceLines: rows.reduce((t, r) => t + r.holderVoiceLines, 0), unvoicedPairs: rows.reduce((t, r) => t + r.unvoicedCompanionPairs.length + r.unvoicedHolderPairs.length, 0) } }));
  }
  // R240 NOTICKDEFER (prereg thread 15). Deferred picks per seed; a
  // deferred pick whose holder launches a sortie the same day is a LEAK
  // candidate (first-name match against sortie musterNames). Old records
  // carry no deferredPicks — the section prints absent/null.
  console.log('R240 NOTICKDEFER (deferred party_launch picks vs same-day launches):');
  {
    const firstNameOf = (name) => { try { const s = String(name || ''); if (/^an? /i.test(s)) return s; const f = s.split(' ')[0]; return f || s; } catch (e) { return String(name || ''); } };
    const rows = [];
    for (const d of recs) {
      const defs = d.deferredPicks || null;
      const leaks = [];
      for (const p of (defs || [])) {
        const fn = firstNameOf(p.holderName);
        const sameDay = (d.sorties || []).filter(s => s.day === p.day && (s.musterNames || []).some(n => firstNameOf(n) === fn));
        if (sameDay.length) leaks.push({ day: p.day, holder: p.holderName, sorties: sameDay.length });
      }
      rows.push({ seed: d.seed, deferredPresent: !!defs, deferred: defs ? defs.length : null, deferredDays: defs ? defs.map(x => x.day) : null, leakCandidates: leaks });
    }
    for (const r of rows) console.log(JSON.stringify(r));
    console.log(JSON.stringify({ panel: { deferred: rows.reduce((t, r) => t + (r.deferred || 0), 0), leakCandidates: rows.reduce((t, r) => t + r.leakCandidates.length, 0) } }));
  }
  // R240 POCKET (prereg thread 20; r144 repair). "No path there." lines
  // are TRAVEL NOISE, not a pocket count — the line fires on any failed
  // move (game.js:14811, 37560), in or out of combat, and r238's panel
  // already carries 100+ per seed. The section reports the count as a
  // descriptive baseline only (no bar); the pocket watch proper is the
  // fight-outcome + transcript read (a sortie fight breaking with the
  // party unable to reach the monster). The r144 stuck-turn counters
  // live in the competent policy's fight hook, which this leg's oracleV2
  // driver does not use — no fight-level stuck counter exists here.
  console.log('R240 POCKET ("No path there." lines per seed — travel-noise baseline, NO BAR):');
  {
    const rows = [];
    for (const d of recs) {
      const nopath = (d.sayLines || []).filter(s => /No path there/.test(s.line || ''));
      rows.push({ seed: d.seed, noPathLines: nopath.length, days: nopath.map(x => x.day) });
    }
    for (const r of rows) console.log(JSON.stringify(r));
    console.log(JSON.stringify({ panel: { noPathLines: rows.reduce((t, r) => t + r.noPathLines, 0) } }));
  }
  // R262 FIGHT-STALL (thread 49, binding): a day with >=10 "No path
  // there." lines is a STALL-DAY — the fight never resolved, the policy
  // kept retrying a failed close (r261 seed 14584 d27: 116 in one day,
  // 382 sayLines, fight never resolved; 14582 d123: 26). With fix 1
  // (flee after 3 failed closes), a stall-day can only survive if the
  // flee itself cannot move the player (pocketed) — any surviving
  // stall-day is a game-side geometry finding for the next round. Bar:
  // 0 stall-days. The per-day table is the read; POCKET above stays the
  // travel-noise baseline (spread thin across days, never >=10).
  console.log('R262 FIGHT-STALL (per-day "No path there." counts — stall-day = day with >=10; bar 0 stall-days):');
  {
    const rows = [];
    for (const d of recs) {
      const perDay = {};
      for (const s of (d.sayLines || [])) {
        if (/No path there/.test(s.line || '')) perDay[s.day] = (perDay[s.day] || 0) + 1;
      }
      const stallDays = Object.entries(perDay).filter(([, n]) => n >= 10)
        .map(([day, n]) => ({ day: +day, noPath: n })).sort((a, b) => b.noPath - a.noPath);
      const topDays = Object.entries(perDay).map(([day, n]) => ({ day: +day, noPath: n }))
        .sort((a, b) => b.noPath - a.noPath).slice(0, 3);
      rows.push({ seed: d.seed, noPathLines: Object.values(perDay).reduce((t, n) => t + n, 0), stallDays, topDays });
    }
    for (const r of rows) console.log(JSON.stringify(r));
    const totalStalls = rows.reduce((t, r) => t + r.stallDays.length, 0);
    console.log(JSON.stringify({ panel: { stallDays: totalStalls, verdict: totalStalls === 0 ? 'FIGHT-STALL GO' : 'FIGHT-STALL NO-GO — read the stall-day fight in the run note' } }));
  }
  // R264 FIGHT-STALL SPLIT (binding, two bars of 0): the sayLines count
  // above conflates the two emitters of "No path there." — tbPlayerMove
  // (fight, game.js:38213) and beginPathWalk (travel, game.js:15115). The
  // driver counts failed calls per source per day (rec.nopathBySource),
  // so a travel stall (r263 seed 14598 d94: 236 failed path-walks, no
  // fight) stops reading as a fight stall. When the wraps are missing
  // (rec.nopathWrapMissing) the section reports the gap and the bars are
  // UNMEASURED, never silently green.
  console.log('R264 FIGHT-STALL SPLIT (stall-day = day with >=10 failed calls by source; bars 0 / 0):');
  {
    const rows = [];
    for (const d of recs) {
      const src = d.nopathBySource || null;
      const mk = (m) => Object.entries(m || {}).filter(([, n]) => n >= 10)
        .map(([day, n]) => ({ day: +day, noPath: n })).sort((a, b) => b.noPath - a.noPath);
      const fightDays = src ? mk(src.fight) : null;
      const travelDays = src ? mk(src.travel) : null;
      rows.push({ seed: d.seed, wrapsPresent: !!src, wrapsMissing: !!d.nopathWrapMissing, fightStallDays: fightDays, travelStallDays: travelDays });
    }
    for (const r of rows) console.log(JSON.stringify(r));
    const measured = rows.filter(r => r.wrapsPresent);
    const fStalls = measured.reduce((t, r) => t + (r.fightStallDays || []).length, 0);
    const tStalls = measured.reduce((t, r) => t + (r.travelStallDays || []).length, 0);
    console.log(JSON.stringify({ panel: { measuredSeeds: measured.length, fightStallDays: fStalls, travelStallDays: tStalls, verdict: measured.length === 0 ? 'FIGHT-STALL SPLIT UNMEASURED — no nopathBySource in these records (wraps missing or pre-r264)' : (fStalls === 0 && tStalls === 0 ? 'FIGHT-STALL SPLIT GO' : 'FIGHT-STALL SPLIT NO-GO — ' + fStalls + ' fight / ' + tStalls + ' travel stall-days') } }));
  }
// R274 STALL-GEOMETRY (diagnostic): on each fight-source stall day the
// driver captures one geometry snapshot (rec.stallGeometry) — grid max,
// player pos, monsters, noFlee, arenaContest, and findPath lengths from
// the player to the four edge midpoints (null = no path). A snapshot with
// every edge null names a sealed pocket (game-side disengage needed); a
// snapshot with a reachable edge names a flee that aims at the wrong tile
// (policy-side smarter flee). Verdict names which shape each stall day has.
console.log('R274 STALL-GEOMETRY (one snapshot per fight stall day; edgePaths null = no path):');
{
  const rows = [];
  for (const d of recs) {
    const src = d.nopathBySource || {};
    const fightDays = new Set(Object.entries(src.fight || {}).filter(([, n]) => n >= 10).map(([day]) => +day));
    const snaps = d.stallGeometry || [];
    for (const s of snaps) {
      const edges = s.edgePaths || {};
      const reachable = Object.entries(edges).filter(([, v]) => typeof v === 'number').map(([k]) => k);
      rows.push({ seed: d.seed, day: s.day, gmax: s.gmax, player: s.player, noFlee: s.noFlee, arenaContest: s.arenaContest, monsters: s.monsters, edgePaths: edges, shape: reachable.length ? 'EDGE-REACHABLE:' + reachable.join(',') : 'SEALED-POCKET' });
    }
    const snapDays = new Set(snaps.map(s => s.day));
    for (const day of [...fightDays].sort((a, b) => a - b)) {
      if (!snapDays.has(day)) rows.push({ seed: d.seed, day, geometry: 'MISSING — no snapshot for this stall day' });
    }
  }
  for (const r of rows) console.log(JSON.stringify(r));
  const sealed = rows.filter(r => r.shape === 'SEALED-POCKET').length;
  const reachable = rows.filter(r => r.shape && r.shape.startsWith('EDGE-REACHABLE')).length;
  const missing = rows.filter(r => r.geometry).length;
  console.log(JSON.stringify({ panel: { snapshots: rows.length, sealedPocket: sealed, edgeReachable: reachable, missing, verdict: rows.length === 0 ? 'STALL-GEOMETRY UNMEASURED — no fight stall days (or pre-r278 driver)' : (missing ? 'STALL-GEOMETRY INCOMPLETE — ' + missing + ' stall day(s) without a snapshot' : (sealed && !reachable ? 'STALL-GEOMETRY SEALED — every stall day is a sealed pocket' : (reachable && !sealed ? 'STALL-GEOMETRY EDGE-REACHABLE — the flee aims at the wrong tile' : 'STALL-GEOMETRY MIXED — ' + sealed + ' sealed / ' + reachable + ' edge-reachable'))) } }));
}
  // R264 STUCK-TRACE (diagnostic): on each fight-source stall day, did the
  // stuck counter's key churn before reaching 3 (r263 deduction), or did a
  // stable key reset elsewhere (move / strike / ability / in-range)? The
  // trace is per-day (the harness creates a fresh ctx per runDays call),
  // so entries are grouped by their own day. A 'flee' entry means the
  // counter fired. Verdict names the mechanism with evidence.
  console.log('R264 STUCK-TRACE (per fight stall day: key changes, max stuck, flee fires):');
  {
    const rows = [];
    for (const d of recs) {
      const src = d.nopathBySource || {};
      const fightDays = new Set(Object.entries(src.fight || {}).filter(([, n]) => n >= 10).map(([day]) => +day));
      const trace = d.stuckTrace || [];
      const byDay = {};
      for (const e of trace) { (byDay[e.d] = byDay[e.d] || []).push(e); }
      const dayRows = [];
      for (const day of [...fightDays].sort((a, b) => a - b)) {
        const es = byDay[day] || [];
        let keyChanges = 0, lastKey = null, maxStuck = 0, flees = 0;
        const resets = {};
        for (const e of es) {
          if (e.k === 'start') { if (lastKey !== null && e.key !== lastKey) keyChanges++; lastKey = e.key; }
          if (typeof e.s === 'number') maxStuck = Math.max(maxStuck, e.s);
          if (e.k === 'flee') flees++;
          if (e.k === 'reset') resets[e.w || '?'] = (resets[e.w || '?'] || 0) + 1;
        }
        dayRows.push({ day, traceEntries: es.length, keyChanges, maxStuck, flees, resets });
      }
      rows.push({ seed: d.seed, traceEntries: trace.length, fightStallDays: dayRows });
    }
    for (const r of rows) console.log(JSON.stringify(r));
    const allDays = rows.flatMap(r => r.fightStallDays);
    const churnDays = allDays.filter(x => x.keyChanges > 0).length;
    const stableDays = allDays.filter(x => x.keyChanges === 0).length;
    const fleeDays = allDays.filter(x => x.flees > 0).length;
    console.log(JSON.stringify({ panel: { fightStallDays: allDays.length, keyChurnDays: churnDays, stableKeyDays: stableDays, fleeFiredDays: fleeDays, verdict: allDays.length === 0 ? 'STUCK-TRACE — no fight stall day to read' : (churnDays === allDays.length ? 'STUCK-TRACE — key churn confirmed on every fight stall day (r263 deduction holds)' : (stableDays > 0 ? 'STUCK-TRACE — ' + stableDays + ' stall day(s) with a STABLE key: read the resets, the key is not the defeat' : 'STUCK-TRACE — mixed: ' + churnDays + ' churn / ' + stableDays + ' stable')) } }));
  }
  // R264 ORACLE-CTX (descriptive): the fled_* counters are now MEASURED
  // (r263 read them as absent and called the absence 0). Panel totals of
  // the run-summed ctx counters; fled_unreachable 0 here means measured
  // zero, not missing.
  console.log('R264 ORACLE-CTX (run-summed policy ctx counters — measured, not absent):');
  {
    const rows = [];
    for (const d of recs) {
      const o = d.oracleCtx || null;
      rows.push({ seed: d.seed, oracleCtxPresent: !!o, fled: o ? (o.fled || 0) : null, fled_unreachable: o ? (o.fled_unreachable || 0) : null, fled_nodeed: o ? (o.fled_nodeed || 0) : null, fled_outmatched: o ? (o.fled_outmatched || 0) : null, fled_neardeath: o ? (o.fled_neardeath || 0) : null, fledBlocked: o ? (o.fledBlocked || 0) : null, fledBlocked_neardeath: o ? (o.fledBlocked_neardeath || 0) : null, fledBlocked_outmatched: o ? (o.fledBlocked_outmatched || 0) : null, fledBlocked_nodeed: o ? (o.fledBlocked_nodeed || 0) : null, fledBlocked_unreachable: o ? (o.fledBlocked_unreachable || 0) : null, waited_edge: o ? (o.waited_edge || 0) : null, waited_close: o ? (o.waited_close || 0) : null, fledFailed: o ? (o.fledFailed || 0) : null, fledCrossed: o ? (o.fledCrossed || 0) : null, waited_close_L3: o ? (o.waited_close_L3 || 0) : null, struck: o ? (o.struck || 0) : null, engagedFavored: o ? (o.engagedFavored || 0) : null, stuckTraceDropped: d.stuckTraceDropped || 0 });
    }
    for (const r of rows) console.log(JSON.stringify(r));
    const measured = rows.filter(r => r.oracleCtxPresent);
    const sum = (k) => measured.reduce((t, r) => t + (r[k] || 0), 0);
    console.log(JSON.stringify({ panel: { measuredSeeds: measured.length, fled: sum('fled'), fled_unreachable: sum('fled_unreachable'), fled_nodeed: sum('fled_nodeed'), fled_outmatched: sum('fled_outmatched'), fled_neardeath: sum('fled_neardeath'), fledFailed: sum('fledFailed'), fledCrossed: sum('fledCrossed'), fledBlocked: sum('fledBlocked'), fledBlocked_neardeath: sum('fledBlocked_neardeath'), fledBlocked_outmatched: sum('fledBlocked_outmatched'), fledBlocked_nodeed: sum('fledBlocked_nodeed'), fledBlocked_unreachable: sum('fledBlocked_unreachable'), waited_edge: sum('waited_edge'), waited_close: sum('waited_close'), waited_close_L3: sum('waited_close_L3'), struck: sum('struck'), engagedFavored: sum('engagedFavored'), stuckTraceDropped: sum('stuckTraceDropped'), verdict: measured.length === 0 ? 'ORACLE-CTX UNMEASURED — no oracleCtx in these records (pre-r264 driver)' : 'ORACLE-CTX measured on ' + measured.length + ' seed(s)' } }));
  }
  // R264 NOPATH-STACKS (descriptive): the caller stack captured on each
  // stall day per source — names who retries the unreachable target.
  console.log('R264 NOPATH-STACKS (caller stacks captured on stall days):');
  {
    for (const d of recs) {
      for (const s of (d.nopathStacks || [])) console.log(JSON.stringify({ seed: d.seed, source: s.source, day: s.day, stack: s.stack }));
    }
    const n = recs.reduce((t, d) => t + (d.nopathStacks || []).length, 0);
    console.log(JSON.stringify({ panel: { stacks: n } }));
  }
  // R262 DOWNEDTWICE (thread 46, binding — #2634 fix confirm): a
  // 'goes down' line firing twice for the same ally in one fight is a
  // REGRESSION of the #2634 fix (downed ally never re-targeted, 'goes
  // down' fires only on the live→0 transition). The per-seed JSON
  // carries no fight id on sayLines, so the fight key is the observable
  // proxy (seed, day, ally): a fight does not span days, and the same
  // ally going down twice in one day is the defect shape. LIMIT: two
  // genuinely separate same-day fights with the same ally down in both
  // would read as one duplicate — the run note adjudicates every flagged
  // group by reading the day's fights. Bar: 0 duplicates.
  console.log('R262 DOWNEDTWICE (\'goes down\' lines per day+ally — bar 0 duplicates):');
  {
    const groups = {};
    for (const d of recs) {
      for (const s of (d.sayLines || [])) {
        const line = s.line || '';
        if (!/goes down/.test(line)) continue;
        if (/head goes down|next .* in line takes the lead/i.test(line)) continue; // r330: duck-head succession, distinct heads (r318 metric review 1)
        const m = /^(.*?) goes down/.exec(line);
        const ally = m ? m[1].replace(/ of .*$/, '').trim() : 'unknown';
        const key = d.seed + '|d' + s.day + '|' + ally;
        groups[key] = groups[key] || { seed: d.seed, day: s.day, ally, count: 0, line: line.slice(0, 200) };
        groups[key].count++;
      }
    }
    const dups = Object.values(groups).filter(g => g.count >= 2).sort((a, b) => b.count - a.count);
    const total = Object.values(groups).reduce((t, g) => t + g.count, 0);
    console.log(JSON.stringify({ goesDownLines: total, duplicateGroups: dups.length, verdict: dups.length === 0 ? 'DOWNEDTWICE GO' : 'DOWNEDTWICE NO-GO — REGRESSION of #2634', dups }));
  }
  // R262 M12 (thread 47, binding — succession-r262 M12-cap confirm): a
  // second "We're going in circles" line for the SAME block reason in
  // one sitting is a REGRESSION of the M12 cap fix (the escalator is
  // capped per block-reason per sitting via _favorReqCirclesServed).
  // Different reasons in one sitting are honest (one cap each) and do
  // not count. The line has two shapes — the convo-dialogue rawReq form
  // ("We're going in circles — <rawReq> Ask me something else...") and
  // the conversation.js topic form ("We're going in circles — still on
  // <topic>. Ask me something else...") — the extractor takes whatever
  // sits between the em-dash and "Ask me something else" as the reason.
  // One driven transcript file is one sitting. Bar: 0 same-reason
  // repeats. Validated on r261's corpus (4 circles lines, 4 distinct
  // reasons, 0 repeats — the r260 Ines 3x-same-sitting shape is the
  // reference the detector must catch; see the synthetic fixture check
  // in the run note).
  console.log('R262 M12 (circles lines grouped by reason per sitting — bar 0 same-reason repeats):');
  {
    const CIRCLES_RE = /We'?re going in circles — (.*?)\s*Ask me something else/i;
    const rows = [];
    let totalLines = 0;
    for (const d of recs) for (const c of (d.convosDriven || [])) {
      let txt = '';
      try { txt = fs.readFileSync(path.join(EVID, c.file), 'utf8'); } catch (e) { txt = ''; }
      const byReason = {};
      for (const ln of txt.split('\n')) {
        const m = CIRCLES_RE.exec(ln);
        if (!m) continue;
        totalLines++;
        const reason = m[1].replace(/\.\s*$/, '').trim().toLowerCase();
        byReason[reason] = (byReason[reason] || 0) + 1;
      }
      const repeats = Object.entries(byReason).filter(([, n]) => n >= 2)
        .map(([reason, n]) => ({ reason, count: n }));
      if (Object.keys(byReason).length) rows.push({ seed: d.seed, file: c.file, day: c.day, circlesLines: Object.values(byReason).reduce((t, n) => t + n, 0), reasons: byReason, repeats });
    }
    for (const r of rows) console.log(JSON.stringify(r));
    const totalRepeats = rows.reduce((t, r) => t + r.repeats.length, 0);
    console.log(JSON.stringify({ panel: { circlesLines: totalLines, sittingsWithCircles: rows.length, sameReasonRepeats: totalRepeats, verdict: totalRepeats === 0 ? 'M12 GO' : 'M12 NO-GO — REGRESSION of the M12 cap' } }));
  }
}

// R348 additions (prereg disclosed): CRISIS-VOICE count + S2 candidate scan.
{
  const txtFiles = fs.readdirSync(EVID).filter(f => /^journey-crisis-r375-seed\d+-d\d+-.*\.txt$/.test(f)).sort();
  const dsFiles = txtFiles.filter(f => /defender|sheltered/.test(f));
  const VOICE_RE = /\b(raid|raids|raided|gorge|gorges|gorging|siege|besieged)\b/gi;
  let mentions = 0, withMention = 0; const perFile = [];
  for (const f of dsFiles) {
    const txt = fs.readFileSync(path.join(EVID, f), 'utf8');
    const n = (txt.match(VOICE_RE) || []).length;
    mentions += n; if (n) withMention++;
    perFile.push({ file: f, mentions: n });
  }
  console.log('R375 CRISIS-VOICE (raid/gorge/siege mentions (no bare crisis, r355) per defender/sheltered transcript; bar: share>=0.5 on confirm):');
  console.log(JSON.stringify({ defenderShelteredTranscripts: dsFiles.length, totalMentions: mentions, transcriptsWithMention: withMention, share: dsFiles.length ? +(withMention / dsFiles.length).toFixed(3) : null, perFile: perFile.filter(x => x.mentions) }));
  // R348 no-fabrication cross-check: a defender/sheltered transcript that
  // names the crisis while the speaker held NO crisis memory stamp
  // (defended/mustered/raid_heard within 7d before the sitting) is a
  // fabrication candidate — adjudicate in full.
  {
    const fab = [];
    for (const d of recs) for (const c of (d.convosDriven || [])) {
      if (!/DEFENDER|SHELTERED/.test(c.tag || '')) continue;
      let txt = ''; try { txt = fs.readFileSync(path.join(EVID, c.file), 'utf8'); } catch (e) { continue; }
      const n = (txt.match(/\b(raid|raids|raided|gorge|gorges|gorging|siege|besieged)\b/gi) || []).length;
      const stamps = (c.crisisMem || []).filter(m => (c.day - (m.day || 0)) >= 0);
      if (n > 0 && !stamps.length) fab.push({ seed: d.seed, file: c.file, day: c.day, mentions: n, crisisMem: c.crisisMem || [] });
    }
    console.log('R375 CRISIS-VOICE no-fabrication candidates (mention without speaker stamp — adjudicate):');
    for (const f of fab) console.log(JSON.stringify(f));
    console.log(JSON.stringify({ fabricationCandidates: fab.length }));
  }
  const ACT_RE = /YOU PICK \[betrayal:(expose|letlie|vote_guilty|vote_acquit):([^\]]+)\]/g;
  const cands = [];
  for (const f of txtFiles) {
    const txt = fs.readFileSync(path.join(EVID, f), 'utf8');
    const byCase = {};
    let m; ACT_RE.lastIndex = 0;
    while ((m = ACT_RE.exec(txt))) { (byCase[m[2]] = byCase[m[2]] || []).push(m[1]); }
    for (const [cs, acts] of Object.entries(byCase)) {
      const distinct = [...new Set(acts)];
      if (distinct.length >= 2) cands.push({ file: f, case: cs, actions: acts });
    }
  }
  console.log('R375 S2-EXCLUSIVE candidates (>=2 distinct expose/letlie/vote_guilty/vote_acquit picks, same case, one sitting — adjudicate in full):');
  for (const c of cands) console.log(JSON.stringify(c));
  // R348: case-sitting denominator (r339 metric review) — sittings where
  // any case action was picked, so S2 0-candidates has a denominator.
  let caseSittings = 0, casePicks = 0;
  for (const f of txtFiles) {
    const txt = fs.readFileSync(path.join(EVID, f), 'utf8');
    const picks = (txt.match(/YOU PICK \[betrayal:(expose|letlie|vote_guilty|vote_acquit|press|investigate|approach|moot|site|witnesses):/g) || []).length;
    if (picks) { caseSittings++; casePicks += picks; }
  }
  console.log(JSON.stringify({ s2Candidates: cands.length, caseSittings, casePicks, verdict: cands.length === 0 ? 'S2 no candidates' : 'S2 ' + cands.length + ' candidate(s) — ADJUDICATE in run note' }));
}

// R375 LABEL-LEAK (prereg): raw thread id 'crisis' spoken as topic noun.
{
  const txtFiles2 = fs.readdirSync(EVID).filter(f => /^journey-crisis-r375-seed\d+-d\d+-.*\.txt$/.test(f)).sort();
  const LEAK_RE = /(Still on crisis\b|about crisis\b|Good — crisis\b|crisis, settled|on crisis\.|started on crisis\b|got onto crisis\b)/g;
  const hits = [];
  for (const f of txtFiles2) {
    const txt = fs.readFileSync(path.join(EVID, f), 'utf8');
    const m = txt.match(LEAK_RE);
    if (m) hits.push({ file: f, count: m.length, samples: [...new Set(m)] });
  }
  console.log('R375 LABEL-LEAK (bar: 0 leak lines on confirm):');
  console.log(JSON.stringify({ transcripts: txtFiles2.length, leakFiles: hits.length, leakLines: hits.reduce((t,h)=>t+h.count,0), hits }));
}

// R375 additions (prereg disclosed): STRANGER-LINE census + defender/
// sheltered no-mention opener census (displacement adjudication input).
{
  const txtF = fs.readdirSync(EVID).filter(f => /^journey-crisis-r375-seed\d+-d\d+-.*\.txt$/.test(f)).sort();
  const STRANGER_RE = /(I don't know you|I do not know you|don't actually know you|twelve strangers|Twelve strangers|never met you|who are you\?)/g;
  const hits = [];
  for (const f of txtF) {
    const txt = fs.readFileSync(path.join(EVID, f), 'utf8');
    for (const line of txt.split('\n')) {
      if (/^NPC:/.test(line) && STRANGER_RE.test(line)) hits.push({ file: f, line: line.slice(0, 200) });
      STRANGER_RE.lastIndex = 0;
    }
  }
  console.log('R375 STRANGER-LINE census (NPC lines, adjudicate known-history; bar: 0 adjudicated known-villager in confirm):');
  console.log(JSON.stringify({ transcripts: txtF.length, strangerLines: hits.length, hits }));
  const VOICE_RE2 = /\b(raid|raids|raided|gorge|gorges|gorging|siege|besieged)\b/i;
  const noMention = [];
  for (const f of txtF.filter(x => /defender|sheltered/.test(x))) {
    const txt = fs.readFileSync(path.join(EVID, f), 'utf8');
    if (!VOICE_RE2.test(txt)) {
      const firstNpc = (txt.split('\n').find(l => /^NPC:/.test(l)) || '').slice(0, 220);
      const picks = [...txt.matchAll(/YOU PICK \[([^\]]+)\]/g)].map(m => m[1]);
      noMention.push({ file: f, firstNpc, picks: picks.slice(0, 8) });
    }
  }
  console.log('R375 CRISIS-VOICE no-mention defender/sheltered sittings (displacement census):');
  console.log(JSON.stringify(noMention, null, 1));
}

// R375 additions (prereg disclosed): revised CRISIS-VOICE denominator
// (fresh unvoiced defended/mustered stamp, age<=2 — the opener's actual
// decision), displacement classification by stamp-age/resume-age, and
// S2 corrected shape (letlie vs expose/vote in one sitting, same case).
{
  const VOICE3 = /\b(raid|raids|raided|gorge|gorges|gorging|siege|besieged)\b/i;
  const rows = [];
  for (const d of recs) for (const c of (d.convosDriven || [])) {
    if (!/DEFENDER|SHELTERED/.test(c.tag || '')) continue;
    const fresh = (c.crisisMem || []).filter(m => (m.t === 'defended' || m.t === 'mustered') && !m.voiced && (c.day - (m.day || 0)) >= 0 && (c.day - (m.day || 0)) <= 2);
    if (!fresh.length) continue;
    let txt = ''; try { txt = fs.readFileSync(path.join(EVID, c.file), 'utf8'); } catch (e) { continue; }
    const firstNpc = (txt.split('\n').find(l => /^NPC:/.test(l)) || '').slice(0, 240);
    const stampDay = Math.max(...fresh.map(m => m.day || 0));
    const threads = (c.openThreads || []).map(o => ({ tid: o.tid, day: o.day, age: c.day - (o.day || c.day), olderThanStamp: (o.day || 0) < stampDay }));
    rows.push({ seed: d.seed, file: c.file, day: c.day, tag: c.tag, stampAge: c.day - stampDay,
      stampKinds: fresh.map(m => m.t), mention: VOICE3.test(txt), firstNpc, openThreads: threads });
  }
  const hit = rows.filter(r => r.mention).length;
  console.log('R375 CRISIS-VOICE-REVISED (fresh unvoiced defended/mustered <=2d denominator; bar share>=0.80 confirm):');
  console.log(JSON.stringify({ denominator: rows.length, withMention: hit, share: rows.length ? +(hit / rows.length).toFixed(3) : null }));
  console.log('R375 fresh-unvoiced no-mention sittings (classify displacer; resume-age vs stamp-age):');
  for (const r of rows.filter(r => !r.mention)) console.log(JSON.stringify(r));
  // S2 corrected: letlie AND (expose|vote_*) same case, one sitting.
  const txtF3 = fs.readdirSync(EVID).filter(f => /^journey-crisis-r375-seed\d+-d\d+-.*\.txt$/.test(f)).sort();
  const ACT3 = /YOU PICK \[betrayal:(expose|letlie|vote_guilty|vote_acquit):([^\]]+)\]/g;
  const cands3 = [];
  for (const f of txtF3) {
    const txt = fs.readFileSync(path.join(EVID, f), 'utf8');
    const byCase = {}; let m; ACT3.lastIndex = 0;
    while ((m = ACT3.exec(txt))) { (byCase[m[2]] = byCase[m[2]] || []).push(m[1]); }
    for (const [cs, acts] of Object.entries(byCase)) {
      if (acts.includes('letlie') && acts.some(a => a !== 'letlie')) cands3.push({ file: f, case: cs, actions: acts });
    }
  }
  console.log('R375 S2-CORRECTED candidates (letlie vs expose/vote, same case, one sitting; bar 0):');
  for (const c of cands3) console.log(JSON.stringify(c));
  console.log(JSON.stringify({ s2CorrectedCandidates: cands3.length }));
}
