// classify-cousinevade2-b.js — classifier for arm sim-cousinevade2-b (diagnostic).
// Reads the FRESH fleerepair field-leg corpus on band 112501-112308? NO —
// band 112501-112508, single leg, plain master policy
// (evidence/2026-11-28/perseed-cousinevade2-b-field/, 8 seeds, 150d
// death-aware) and classifies EVERY launched evade meeting by what the
// party knew, under the frozen prereg
// (evidence/2026-11-28/sim-cousinevade2-b-prereg.md, frozen 2026-11-28
// 09:55 UTC, BEFORE any field leg ran).
//
// Frozen changes vs sim-cousinevade-b (see the prereg):
//   (a) SCOPE: single leg, so per-leg scope applies by construction —
//       D_BEST/D_TYP come from THIS band's own fought record only.
//   (b) D_BEST form: PRIMARY is D_BEST2 = second-max (max excluding the
//       single largest mDealt); the plain max (D_BESTmax) is carried as a
//       diagnostic. Verdicts are computed under both; the primary governs;
//       disagreements are counted and listed, never re-scored.
//   (c) MIDDLE BAND: evades with D_TYP < HP <= D_BEST are decided by a
//       rounds-to-kill vs rounds-to-drop race on the evaded HP, using the
//       meeting party's own fought record (same seed, fighter vid is the
//       evade's vid or an ally vid; median mDealt/rounds and median
//       vTaken/rounds; zeros INCLUDED — see the prereg for the bias this
//       states). Race incomputable -> UNDECIDED, never invented.
//   (d) DECISION RULE unchanged: X=60 wise -> lever A (DAMAGE); Y=25
//       wasted with wise <60 -> lever B (ENGAGEMENT); else NO-LEVER.
//       Shares are of the total classified evades on this band, under the
//       PRIMARY verdicts. Population 0 -> VACUOUS (no lever can be named
//       from zero evades; the wall numbers are the run's substance).
//
// Population is the fleerepair analyzer's (scripts/analyze-fleerepair-b.js,
// on master): expedition-origin wave-4+ rows; evade = rounds 0 AND
// outcome 'evade'. C0 checks the classifier's population against the
// analyzer's pool evade count with every rounds-0 row accounted for
// (classified evade rows + listed non-evade rounds-0 rows); any drift is
// exit 2. No count is pre-frozen on a fresh band.
//
// Verdict rules (frozen in the prereg — do not tune here):
//   D_BEST2 = second-largest mDealt over launched FOUGHT meetings.
//   D_BESTmax = max mDealt over launched fought meetings (diagnostic).
//   D_TYP  = median mDealt over launched fought meetings with mDealt > 0.
//   WISE    iff mHpStartRec != null AND mHpStartRec > D_BEST.
//   WASTED  iff mHpStartRec != null AND mHpStartRec <= D_TYP AND targetMatch.
//   Middle band (D_TYP < HP <= D_BEST): the race decides — race-winnable
//     + targetMatch -> WASTED; race-winnable + non-target -> UNDECIDED
//     (finishable non-target); race-losing -> WISE; race incomputable ->
//     UNDECIDED with the reason.
//   UNDECIDED otherwise, with the exact reason.
//   Leave-counter (Suburb, the only leave-trick species in this tree)
//   is WISE by definition regardless of HP.
// Distance/terrain: the corpus carries no such field on any row; recorded
// as "n/a (not in corpus)" per meeting, never invented, and no verdict
// depends on it. Party HP beyond the lead is likewise not in the corpus:
// only the lead's vHpLeft is recorded; allies' HP is "not in corpus".
// RTD is therefore lead-only (a stated conservative bias, prereg (c.7)).
//
// Launch join (frozen — same as the first classification): among
// v4departs rows with result 'launch' in the same seed, the LATEST launch
// with launch.day <= meeting.day and meeting.day - launch.day <= 21 whose
// party ([holder vid] + party) contains the meeting vid OR any meeting
// allyVid; ties on day take the first in file order. No target-equality
// filter — targetMatch is recorded separately. If none joins, launch
// fields are null and targetMatch is false; the meeting is still
// classified.
//
// Usage:
//   node scripts/classify-cousinevade2-b.js [corpusDir] [outJson]
// Defaults: evidence/2026-11-28/perseed-cousinevade2-b-field in the repo;
// out defaults to evidence/2026-11-28/cousinevade2-b-analysis.json.
// Exits 0 on GO (every launched evade classified, population consistent),
// 1 on NO-GO on instrument (a verdict-required field missing, or the
// fought set too small for D_BEST2), 2 on population drift.
'use strict';
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const REPO = path.join(__dirname, '..');
const ANALYZE = require('./analyze-fleerepair-b.js');

const CORPUS_DIR = path.join(REPO, 'evidence', '2026-11-28', 'perseed-cousinevade2-b-field');

function loadDir(dir) {
  const out = {};
  const files = fs.readdirSync(dir).filter(function (x) { return x.endsWith('.json'); }).sort();
  const shas = {};
  for (const f of files) {
    const buf = fs.readFileSync(path.join(dir, f));
    shas[f] = crypto.createHash('sha256').update(buf).digest('hex');
    out[JSON.parse(buf.toString('utf8')).seed] = JSON.parse(buf.toString('utf8'));
  }
  return { bySeed: out, files: files, shas: shas };
}
function median(a) {
  if (!a.length) return null;
  const s = a.slice().sort(function (x, y) { return x - y; });
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
// secondMax: second-largest value (the max excluding the single largest).
// Ties: if the two largest values are equal, returns that value.
function secondMax(a) {
  if (!a.length || a.length < 2) return null;
  const s = a.slice().sort(function (x, y) { return y - x; });
  return s[1];
}
function isEvade(e) {
  return (e.wave | 0) >= 4 && e.origin === 'expedition' && ((e.rounds | 0) === 0) && e.outcome === 'evade';
}
function isFought(e) {
  return (e.wave | 0) >= 4 && e.origin === 'expedition' && ((e.rounds | 0) >= 1);
}
function isRounds0(e) {
  return (e.wave | 0) >= 4 && e.origin === 'expedition' && ((e.rounds | 0) === 0);
}

// Pure verdict function (frozen rules; exported for the proof test).
// c: { leaveCounter, hp (mHpStartRec or null), dBest, dTyp, targetMatch,
//      race } where race is null (not computed — outside the middle band),
//      { computable: false, reason } (incomputable), or
//      { computable: true, winnable, rtk, rtd, partyDpr, monsterDpr,
//        partyFoughtN }.
function verdict(c) {
  if (c.leaveCounter) return { verdict: 'WISE', reason: 'leave-counter species (Suburb) — the canon trick IS to leave; wise by definition regardless of HP' };
  if (c.hp == null) return { verdict: 'UNDECIDED', reason: 'no HP field in corpus (mHpStartRec null) — the verdict needs monster HP' };
  if (c.hp > c.dBest) return { verdict: 'WISE', reason: 'monster HP ' + c.hp + ' exceeds D_BEST ' + c.dBest + ' (most damage any launched party ever dealt in one meeting, excluding the single best) — the meeting could not have ended in a kill' };
  if (c.hp <= c.dTyp && c.targetMatch) return { verdict: 'WASTED', reason: 'monster HP ' + c.hp + ' at or below D_TYP ' + c.dTyp + ' (typical damage of a fighting launched meeting) and it was the launch target — a fight the party could plausibly have finished in one meeting' };
  if (c.hp <= c.dTyp && !c.targetMatch) return { verdict: 'UNDECIDED', reason: 'monster HP ' + c.hp + ' at or below D_TYP ' + c.dTyp + ' but NOT the launch target — a missed finish, not a wasted launch; the launch is not spent' };
  // Middle band: D_TYP < hp <= dBest. The race decides.
  if (!c.race) return { verdict: 'UNDECIDED', reason: 'monster HP ' + c.hp + ' between D_TYP ' + c.dTyp + ' and D_BEST ' + c.dBest + ' but no race was computed — instrument gap, the verdict needs the party fought record' };
  if (!c.race.computable) return { verdict: 'UNDECIDED', reason: 'monster HP ' + c.hp + ' between D_TYP ' + c.dTyp + ' and D_BEST ' + c.dBest + ' — race incomputable: ' + c.race.reason };
  if (c.race.winnable && c.targetMatch) return { verdict: 'WASTED', reason: 'monster HP ' + c.hp + ' between D_TYP ' + c.dTyp + ' and D_BEST ' + c.dBest + ' and the party wins the rounds race (RTK ' + c.race.rtk + ' <= RTD ' + c.race.rtd + ', party ' + c.race.partyDpr + ' dmg/round vs ' + c.race.monsterDpr + ' taken/round over ' + c.race.partyFoughtN + ' fought meetings) and it was the launch target — a fight the party could plausibly have finished before its lead dropped' };
  if (c.race.winnable && !c.targetMatch) return { verdict: 'UNDECIDED', reason: 'monster HP ' + c.hp + ' between D_TYP ' + c.dTyp + ' and D_BEST ' + c.dBest + ' and the party wins the rounds race (RTK ' + c.race.rtk + ' <= RTD ' + c.race.rtd + ') but it was NOT the launch target — a missed finish, not a wasted launch; the launch is not spent' };
  return { verdict: 'WISE', reason: 'monster HP ' + c.hp + ' between D_TYP ' + c.dTyp + ' and D_BEST ' + c.dBest + ' and the party loses the rounds race (RTK ' + c.race.rtk + ' > RTD ' + c.race.rtd + ', party ' + c.race.partyDpr + ' dmg/round vs ' + c.race.monsterDpr + ' taken/round over ' + c.race.partyFoughtN + ' fought meetings) — the lead would drop before the monster fell' };
}

// Pure launch-join (frozen rule; exported for the proof test).
// launches: v4departs rows with result 'launch'; meeting: {day, vid, allyVids}.
function joinLaunch(launches, meeting) {
  const allies = meeting.allyVids || [];
  let best = null;
  for (const l of (launches || [])) {
    if (l.result !== 'launch') continue;
    if ((l.day | 0) > (meeting.day | 0)) continue;
    if ((meeting.day | 0) - (l.day | 0) > 21) continue;
    const party = [l.vid].concat(l.party || []);
    if (party.indexOf(meeting.vid) === -1 && !allies.some(function (a) { return party.indexOf(a) !== -1; })) continue;
    if (!best || (l.day | 0) > (best.day | 0)) best = l;
  }
  return best;
}

// trickKnownByDay (corpus-visible): any v4gates row (same seed, same mid,
// day <= day, trickKnown true) OR any v4encounters row (same seed, same
// mid, day < day, trickAfter true).
function trickKnownByDay(raw, mid, day) {
  for (const g of (raw.v4gates || [])) {
    if (g.mid === mid && (g.day | 0) <= day && g.trickKnown) return true;
  }
  for (const e of (raw.v4encounters || [])) {
    if (e.mid === mid && (e.day | 0) < day && e.trickAfter) return true;
  }
  return false;
}

// Middle-band race (frozen computation, prereg (c); exported for proof).
// raw: per-seed corpus object; evade: the encounter row; hp: evaded HP.
// Returns null when the evade is outside the widest middle band (caller
// decides), { computable: false, reason } when the party fought record
// cannot support it, or the race numbers with winnable = (RTK <= RTD).
function computeRace(raw, evade, hp, dTyp, dBestMax) {
  if (hp == null || hp <= dTyp || hp > dBestMax) return null;
  const members = [evade.vid].concat(evade.allyVids || []);
  const rec = [];
  for (const e of (raw.v4encounters || [])) {
    if (!isFought(e)) continue;
    if (members.indexOf(e.vid) === -1) continue;
    if (e.mDealt == null || e.vTaken == null) continue;
    rec.push(e);
  }
  if (!rec.length) {
    return { computable: false, reason: 'no party fought record in this band — the race cannot be computed', partyFoughtN: 0, partyDpr: null, monsterDpr: null, rtk: null, rtd: null, winnable: null };
  }
  const dprs = rec.map(function (e) { return e.mDealt / (e.rounds | 0); });
  const mdprs = rec.map(function (e) { return e.vTaken / (e.rounds | 0); });
  const partyDpr = median(dprs);
  const monsterDpr = median(mdprs);
  const leadHp = evade.vHpLeft != null ? evade.vHpLeft : null;
  if (leadHp == null) {
    return { computable: false, reason: 'lead HP missing (vHpLeft null) — RTD cannot be computed', partyFoughtN: rec.length, partyDpr: partyDpr, monsterDpr: monsterDpr, rtk: null, rtd: null, winnable: null };
  }
  const rtk = partyDpr > 0 ? hp / partyDpr : Infinity;
  const rtd = monsterDpr > 0 ? leadHp / monsterDpr : Infinity;
  return { computable: true, partyFoughtN: rec.length, partyDpr: partyDpr, monsterDpr: monsterDpr,
    rtk: (rtk === Infinity ? 'Inf' : +rtk.toFixed(2)), rtd: (rtd === Infinity ? 'Inf' : +rtd.toFixed(2)),
    winnable: rtk <= rtd };
}

function classifyLeg(dir, constants) {
  const leg = loadDir(dir);
  const pop = ANALYZE.analyzeDir(dir);
  const rows = [];
  const nonEvadeRounds0 = [];
  const foughtDealt = [];
  const foughtDealtNz = [];
  let totalRounds0 = 0;
  const speciesAll = {};
  let foughtRows = [];
  for (const k of Object.keys(leg.bySeed).sort()) {
    const raw = leg.bySeed[k];
    for (const e of (raw.v4encounters || [])) {
      if (isRounds0(e)) {
        totalRounds0++;
        speciesAll[e.mid] = (speciesAll[e.mid] || 0) + 1;
        if (!isEvade(e)) nonEvadeRounds0.push({ seed: k, day: e.day, vid: e.vid, mid: e.mid, outcome: e.outcome, rounds: e.rounds });
      }
      if (isFought(e)) {
        foughtRows.push(Object.assign({}, e, { seed: k }));
        if (e.mDealt != null) {
          foughtDealt.push(e.mDealt);
          if (e.mDealt > 0) foughtDealtNz.push(e.mDealt);
        }
      }
    }
    const launches = (raw.v4departs || []).filter(function (d) { return d.result === 'launch'; });
    for (const e of (raw.v4encounters || []).filter(isEvade)) {
      const launch = joinLaunch(launches, e);
      let launchKillers = null, launchArmed = null;
      if (launch) {
        launchKillers = launch.partyKillers != null ? launch.partyKillers : null;
        launchArmed = launch.partyArmed != null ? launch.partyArmed : null;
      }
      const hp = e.mHpStartRec != null ? e.mHpStartRec : null;
      const race = computeRace(raw, e, hp, constants.dTyp, constants.dBestMax);
      const v = verdict({
        leaveCounter: e.mid === 'suburb',
        hp: hp,
        dBest: constants.dBest2, dTyp: constants.dTyp,
        targetMatch: launch ? launch.target === e.mid : false,
        race: race,
      });
      const vDiag = verdict({
        leaveCounter: e.mid === 'suburb',
        hp: hp,
        dBest: constants.dBestMax, dTyp: constants.dTyp,
        targetMatch: launch ? launch.target === e.mid : false,
        race: race,
      });
      rows.push({
        leg: 'cousinevade2', seed: k, day: e.day, vid: e.vid, mid: e.mid, wave: e.wave,
        outcome: e.outcome, rounds: e.rounds, mDealt: e.mDealt,
        launchDay: launch ? launch.day : null,
        launchTarget: launch ? launch.target : null,
        launchStage: launch ? launch.stage : null,
        targetMatch: launch ? launch.target === e.mid : false,
        launchJoined: !!launch,
        launchPartySize: launch ? launch.partySize : null,
        launchParty: launch ? [launch.vid].concat(launch.party || []) : null,
        launchPartyKillers: launchKillers, launchPartyArmed: launchArmed,
        meetingPartySize: (e.alliesN != null ? e.alliesN + 1 : null),
        allyVids: e.allyVids || null,
        leadHp: e.vHpLeft != null ? e.vHpLeft : null,
        partyHp: 'lead only; party HP not in corpus',
        gateSensedSize: e.gate ? e.gate.sensedSize : null,
        gatePartySize: e.gate ? e.gate.partySize : null,
        gateAllArmed: e.gate ? e.gate.allArmed : null,
        gateAllArmored: e.gate ? e.gate.allArmored : null,
        gatePlanStage: e.gate ? e.gate.planStage : null,
        gatePlanTarget: e.gate ? e.gate.planTarget : null,
        gateTrickKnown: e.gate ? e.gate.trickKnown : null,
        trickBefore: e.trickBefore != null ? e.trickBefore : null,
        trickAfter: e.trickAfter != null ? e.trickAfter : null,
        trickKnownByLaunch: launch ? trickKnownByDay(raw, e.mid, launch.day) : null,
        trickKnownByMeeting: trickKnownByDay(raw, e.mid, e.day),
        mHpStart: e.mHpStart, mHpStartRec: hp,
        mHpLeft: e.mHpLeft != null ? e.mHpLeft : null,
        log: (e.log && e.log[0]) || null,
        origin: e.origin || null,
        leaveCounter: e.mid === 'suburb',
        distanceTerrain: 'n/a (not in corpus)',
        race: race,
        verdict: v.verdict, reason: v.reason,
        verdictPrimary: v.verdict,
        verdictDiagnosticMax: vDiag.verdict,
        diagnosticAgrees: vDiag.verdict === v.verdict,
      });
    }
  }
  return { rows: rows, nonEvadeRounds0: nonEvadeRounds0, foughtDealt: foughtDealt,
    foughtDealtNz: foughtDealtNz, foughtRows: foughtRows,
    totalRounds0: totalRounds0, speciesAll: speciesAll, files: leg.files.length,
    shas: leg.shas, pool: pop.pool, fought: pop.fought, evades: pop.evades,
    instrumentErrors: pop.instrumentErrors, wall: pop.wall };
}

function main() {
  const corpusDir = process.argv[2] || CORPUS_DIR;
  const outFile = process.argv[3] || path.join(REPO, 'evidence', '2026-11-28', 'cousinevade2-b-analysis.json');
  if (!fs.existsSync(corpusDir)) {
    console.error('COUSINEVADE2 STOP: corpus dir missing: ' + corpusDir + ' — run the field leg first (see prereg §Method step 2)');
    process.exitCode = 2;
    return;
  }
  // First pass: damage constants from launched fought meetings (this band only).
  const pre = classifyLeg(corpusDir, { dBest2: Infinity, dBestMax: Infinity, dTyp: Infinity });
  const allDealt = pre.foughtDealt;
  const allDealtNz = pre.foughtDealtNz;
  const sortedDesc = allDealt.slice().sort(function (a, b) { return b - a; });
  const dBestMax = allDealt.length ? sortedDesc[0] : null;
  const dBest2 = secondMax(allDealt);
  const largestTieN = dBestMax != null ? allDealt.filter(function (d) { return d === dBestMax; }).length : 0;
  const largestMeeting = dBestMax != null ? pre.foughtRows.filter(function (e) { return e.mDealt === dBestMax; })[0] : null;
  const constants = {
    dBest2: dBest2, dBestMax: dBestMax, dTyp: median(allDealtNz),
    dBest2IsTie: (dBest2 != null && dBestMax != null) ? (dBest2 === dBestMax) : null,
    largestTieN: largestTieN,
    largestWasKill: largestMeeting ? (largestMeeting.outcome === 'vKill') : null,
    largestMeeting: largestMeeting ? { seed: largestMeeting.seed, day: largestMeeting.day, vid: largestMeeting.vid, mid: largestMeeting.mid, rounds: largestMeeting.rounds, outcome: largestMeeting.outcome, mDealt: largestMeeting.mDealt } : null,
    foughtN: allDealt.length, foughtNzN: allDealtNz.length,
    foughtWithDealtNull: pre.foughtRows.filter(function (e) { return e.mDealt == null; }).length,
  };
  if (dBest2 == null) {
    console.error('COUSINEVADE2 NO-GO: instrument — fought set has ' + allDealt.length + ' meeting(s) with mDealt; D_BEST2 (second-max) is undefined, the corpus cannot support the frozen standard (prereg C5)');
    process.exitCode = 1;
    return;
  }
  // Second pass: classify with the frozen constants.
  const leg = classifyLeg(corpusDir, constants);
  const rows = leg.rows;
  const counts = { total: rows.length };
  const verdictCounts = {};
  for (const r of rows) verdictCounts[r.verdict] = (verdictCounts[r.verdict] || 0) + 1;
  const speciesLaunched = {};
  for (const r of rows) speciesLaunched[r.mid] = (speciesLaunched[r.mid] || 0) + 1;
  const missingHp = rows.filter(function (r) { return r.mHpStartRec == null; }).length;
  const missingLeadHp = rows.filter(function (r) { return r.leadHp == null; }).length;
  const joinMiss = rows.filter(function (r) { return !r.launchJoined; }).length;
  const targetMatchN = rows.filter(function (r) { return r.targetMatch; }).length;
  const trickKnownN = rows.filter(function (r) { return r.trickBefore === true || r.trickKnownByMeeting === true; }).length;
  const raceSummary = {
    middlePrimaryN: rows.filter(function (r) { return r.mHpStartRec != null && r.mHpStartRec > constants.dTyp && r.mHpStartRec <= constants.dBest2; }).length,
    raceWinnableN: rows.filter(function (r) { return r.race && r.race.computable && r.race.winnable === true; }).length,
    raceLosingN: rows.filter(function (r) { return r.race && r.race.computable && r.race.winnable === false; }).length,
    raceIncomputableN: rows.filter(function (r) { return r.race && !r.race.computable; }).length,
    diagnosticDisagreements: rows.filter(function (r) { return !r.diagnosticAgrees; }).map(function (r) {
      return { seed: r.seed, day: r.day, vid: r.vid, mid: r.mid, hp: r.mHpStartRec, primary: r.verdictPrimary, diagnosticMax: r.verdictDiagnosticMax };
    }),
  };
  // Frozen decision rule: X=60 wise -> lever A (DAMAGE); Y=25 wasted
  // with wise <60 -> lever B (ENGAGEMENT); else NO-LEVER. VACUOUS on 0.
  const wiseShare = counts.total ? (verdictCounts.WISE || 0) / counts.total : 0;
  const wastedShare = counts.total ? (verdictCounts.WASTED || 0) / counts.total : 0;
  const decision = counts.total === 0 ? 'VACUOUS'
    : (wiseShare >= 0.60 ? 'A-DAMAGE'
    : (wastedShare >= 0.25 ? 'B-ENGAGEMENT' : 'NO-LEVER'));
  const accounted = rows.length + leg.nonEvadeRounds0.length;
  const populationConsistent = (accounted === leg.evades) && (leg.totalRounds0 === leg.evades);
  const out = {
    arm: 'cousinevade2-b', run: 'fleshout-loop-b-20261128T0930Z',
    corpus: {
      branch: 'sim-cousinevade2-b', dir: 'evidence/2026-11-28/perseed-cousinevade2-b-field',
      band: '112501-112508', policy: 'competent verbatim (plain master)',
      substrate: 'VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1; FLEEGUARD/FLEEREPAIR3/DOORFLEE2 OFF',
      shas: leg.shas, files: leg.files,
    },
    population: { actual: counts, analyzerPoolEvades: leg.evades, totalRounds0: leg.totalRounds0,
      nonEvadeRounds0: leg.nonEvadeRounds0, consistent: populationConsistent },
    constants: constants,
    rows: rows,
    verdictCounts: verdictCounts,
    wiseShare: +wiseShare.toFixed(4), wastedShare: +wastedShare.toFixed(4),
    decision: decision, decisionThresholds: { wiseX: 0.60, wastedY: 0.25 },
    speciesLaunched: speciesLaunched,
    speciesAllEvades: leg.speciesAll,
    totalRounds0: leg.totalRounds0,
    joinMiss: joinMiss, targetMatchN: targetMatchN, trickKnownN: trickKnownN,
    missingHp: missingHp, missingLeadHp: missingLeadHp,
    raceSummary: raceSummary,
    wall: leg.wall,
    instrumentErrors: leg.instrumentErrors,
  };
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(out, null, 2) + '\n');
  console.log('=== sim-cousinevade2-b ===');
  console.log('population: classified ' + counts.total + ' launched evades; analyzer pool evades ' + leg.evades + '; rounds-0 rows ' + leg.totalRounds0 + '; non-evade rounds-0 ' + leg.nonEvadeRounds0.length + '; consistent=' + populationConsistent);
  console.log('constants: D_BEST2=' + constants.dBest2 + ' (second-max; tie=' + constants.dBest2IsTie + ', largest was kill=' + constants.largestWasKill + ', largest tie n=' + largestTieN + ') D_BESTmax=' + constants.dBestMax + ' D_TYP=' + constants.dTyp +
    ' (fought n=' + constants.foughtN + ' nonzero n=' + constants.foughtNzN + ', mDealt-null fought ' + constants.foughtWithDealtNull + ')');
  console.log('verdicts: ' + JSON.stringify(verdictCounts) + '  wiseShare=' + out.wiseShare + ' wastedShare=' + out.wastedShare);
  console.log('race: middle-primary n=' + raceSummary.middlePrimaryN + ' winnable=' + raceSummary.raceWinnableN + ' losing=' + raceSummary.raceLosingN + ' incomputable=' + raceSummary.raceIncomputableN + ' diagnostic disagreements=' + raceSummary.diagnosticDisagreements.length);
  console.log('decision (frozen X=60/Y=25): ' + decision);
  console.log('species (launched evades): ' + JSON.stringify(speciesLaunched));
  console.log('species (ALL rounds-0 evade rows, n=' + leg.totalRounds0 + '): ' + JSON.stringify(leg.speciesAll));
  console.log('joinMiss=' + joinMiss + ' targetMatch=' + targetMatchN + ' trickKnown=' + trickKnownN + ' missingHp=' + missingHp + ' missingLeadHp=' + missingLeadHp + ' instrumentErrors=' + leg.instrumentErrors);
  for (const r of rows) {
    console.log('- s' + r.seed + ' d' + r.day + ' ' + r.vid + ' vs ' + r.mid +
      ' (launch d' + r.launchDay + ' size ' + r.launchPartySize + ' target ' + r.launchTarget +
      (r.targetMatch ? ' MATCH' : ' no-match') + (r.launchJoined ? '' : ' NO-JOIN') + ', meeting party ' + r.meetingPartySize +
      ', leadHp=' + r.leadHp + ', trickBefore=' + r.trickBefore + ', trickByLaunch=' + r.trickKnownByLaunch +
      ', trickByMeeting=' + r.trickKnownByMeeting +
      ', HP=' + r.mHpStartRec +
      (r.race ? ', race RTK=' + r.race.rtk + ' RTD=' + r.race.rtd + ' winnable=' + r.race.winnable + ' (partyFoughtN=' + r.race.partyFoughtN + ')' : ', race n/a') +
      ') => ' + r.verdict + (r.diagnosticAgrees ? '' : ' [diag-max: ' + r.verdictDiagnosticMax + ']') + ' — ' + r.reason);
  }
  console.log('analysis: ' + path.relative(REPO, outFile));
  if (!populationConsistent) {
    console.error('COUSINEVADE2 STOP: population drift — classified ' + rows.length + ' + non-evade rounds-0 ' + leg.nonEvadeRounds0.length + ' != analyzer pool evades ' + leg.evades + ' (or totalRounds0 ' + leg.totalRounds0 + ' != ' + leg.evades + ')');
    process.exitCode = 2;
  } else if (missingHp > 0) {
    console.error('COUSINEVADE2 NO-GO: instrument — ' + missingHp + ' launched evade(s) carry no mHpStartRec; verdict-required field missing');
    process.exitCode = 1;
  }
}

if (require.main === module) main();
module.exports = { verdict: verdict, median: median, secondMax: secondMax, joinLaunch: joinLaunch, trickKnownByDay: trickKnownByDay, computeRace: computeRace, isEvade: isEvade, isFought: isFought };

