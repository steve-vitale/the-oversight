// doorperson2-analyze-20261205.js — verdict vs prereg bars
// (arm sim-doorperson2-a). Reads perseed-doorperson2-a/doorperson-{control,armed}-s*.json.
// NO per-100d death-rate bars (sitverb metric review): pooled
// paired counts + per-seed paired checks only.
// vp deaths = people deaths (kind villager/person), never all-deaths.
// Usage: node scripts/doorperson2-analyze-20261205.js [seedsCsv]
'use strict';
const path = require('path');
const fs = require('fs');
const SEEDS = [160101,160102,160103,160104,160105,160106,160107,160108,
               160109,160110,160111,160112,160113,160114,160115,160116];
const BAND1_SEEDS = [159101,159102,159103,159104,159105,159106,159107,159108,
               159109,159110,159111,159112,159113,159114,159115,159116];

function classifySeed(j) {
  const daily = j.daily || [], calls = j.calls || {};
  const nationalEver = daily.some(d => d.nationalLive || d.scaleRank === 'national' || d.scaleRank === 'global');
  const regionalEver = daily.some(d => ['regional','national','global'].includes(d.scaleRank));
  const natDays = daily.filter(d => d.nationalLive).length;
  const seatDays = { none: 0, lesser: 0, full: 0 };
  for (const d of daily) if (d.seat && seatDays[d.seat.seat] != null) seatDays[d.seat.seat]++;
  const waitingEver = daily.some(d => d.pg && d.pg.tableWaiting);
  const announcedEver = daily.some(d => d.pg && d.pg.tableAnnounced);
  const satEver = daily.some(d => d.pg && d.pg.tableDone) || !!j.tableDone;
  const previewReadyDays = daily.filter(d => d.preview && d.preview.ready).length;
  const firstReady = daily.find(d => d.preview && d.preview.ready) || null;
  const takeSeatCalls = calls.tableTakeSeat || [];
  const deliverCalls = calls.ladderDeliverCapstone || [];
  const chooseCalls = calls.chooseTableOption || [];
  const pathCall = chooseCalls.find(c => c.args && String(c.args[0]).indexOf('path:') === 0) || null;
  const deedOkDays = daily.filter(d => d.deed && d.deed.ok).length;
  const firstDeedOk = daily.find(d => d.deed && d.deed.ok) || null;
  const capDelivered = daily.some(d => d.capstoneDelivered) || daily.some(d => d.pg && d.pg.ladderCapstone);
  const last = daily[daily.length - 1] || {};
  const ctx = j.ctx || {};
  // secondary denominator: deed-ok on/before sit dawn + payable that dawn.
  // Sit dawn = first successful takeSeat call day (ctx day fallback).
  const sitCall = takeSeatCalls.find(c => c.ret && c.ret !== 'counter') || takeSeatCalls[0] || null;
  const sitDay = ctx.sitverbSeatDay != null ? ctx.sitverbSeatDay : (sitCall ? sitCall.day : null);
  let deedOkPayableAtSit = false;
  if (satEver && sitDay != null) {
    // census is end-of-day; use last census on/before sit day, else first after
    const upto = daily.filter(d => d.day <= sitDay);
    const snap = upto.length ? upto[upto.length - 1] : daily[0];
    const deedOk = daily.some(d => d.day <= sitDay && d.deed && d.deed.ok);
    const payable = snap && snap.capstone && Object.entries(snap.capstone).some(([k, c]) =>
      c && c.ready && (k !== 'military_tribute' || (c.payable | 0) >= 2));
    // delivery same dawn makes census capstone read post-delivery; a
    // delivered capstone on/before sit also proves payable-at-sit.
    deedOkPayableAtSit = deedOk && (!!payable || capDelivered);
  }
  const deliveredBeforeSit = deliverCalls.length > 0 && sitDay != null &&
    deliverCalls.some(c => c.day <= sitDay);
  const deaths = j.deaths || [];
  const vpDeaths = deaths.filter(d => d.kind === 'villager' || d.kind === 'person').length;
  const starv = deaths.filter(d => (d.kind === 'villager' || d.kind === 'person') &&
    /starv/i.test(String(d.cause || ''))).length;
  const causes = {};
  for (const d of deaths) if (d.kind !== 'monster') causes[d.cause || '?'] = (causes[d.cause || '?'] || 0) + 1;
  const waitDawns = ctx.waitfullWaitDawns | 0;
  let doorStandings = null;
  try { doorStandings = ctx.doorchoiceStandings ? JSON.parse(ctx.doorchoiceStandings) : null; } catch (e) { doorStandings = null; }
  const doorOffered = ctx.doorchoiceOffered ? String(ctx.doorchoiceOffered).split(',') : [];
  const doorMaxStanding = doorStandings && Object.keys(doorStandings).length ?
    Math.max.apply(null, Object.values(doorStandings)) : null;
  return { seed: j.seed, leg: j.leg, days: j.days, gameDays: j.gameDays,
    waitDawns, waited: waitDawns > 0,
    waitStartDay: ctx.waitfullStartDay != null ? ctx.waitfullStartDay : null,
    waitStartDistance: ctx.waitfullStartDistance != null ? ctx.waitfullStartDistance : null,
    waitLastDistance: ctx.waitfullLastDistance != null ? ctx.waitfullLastDistance : null,
    waitEndReason: ctx.waitfullEndReason || null,
    diedWaiting: waitDawns > 0 && !satEver && !!j.villageLost,
    endReason: j.endReason, won: !!j.won, villageLost: !!j.villageLost,
    maxWave: j.maxWave, nationalEver, nationalDays: natDays, regionalEver,
    endRank: last.scaleRank || null, seatDays,
    lesserEver: seatDays.lesser + seatDays.full > 0, fullEver: seatDays.full > 0,
    waitingEver, announcedEver, satEver, previewReadyDays,
    firstReadyDay: firstReady ? firstReady.day : null,
    takeSeatCalls: takeSeatCalls.length, deliverCalls: deliverCalls.length,
    chooseCalls: chooseCalls.length,
    path: ctx.sitverbPath || (pathCall ? String(pathCall.args[0]).slice(5) : null),
    sitDay, seatKind: ctx.sitverbSeatKind || null,
    deliveredKind: ctx.sitverbDelivered || null,
    deedOkDays, firstDeedOkDay: firstDeedOk ? firstDeedOk.day : null,
    capDelivered, deedOkPayableAtSit, deliveredBeforeSit,
    doorOffers: ctx.doorchoiceOffers | 0, doorPicks: ctx.doorchoicePicks | 0,
    doorPath: ctx.doorchoicePath || null,
    doorStanding: ctx.doorchoiceStanding != null ? ctx.doorchoiceStanding : null,
    doorOffered, doorStandings, doorMaxStanding,
    doorParsedAll: ctx.doorchoiceParsedAll | 0,
    doorParseFail: ctx.doorchoiceParseFail | 0,
    doorDowngradeOffers: ctx.doorchoiceDowngradeOffers | 0,
    doorDowngradePicks: ctx.doorchoiceDowngradePicks | 0,
    doorDowngradePath: ctx.doorchoiceDowngradePath || null,
    tieEvaluated: ctx.doortieEvaluated | 0,
    tieTiedPool: ctx.doortieTiedPool != null ? ctx.doortieTiedPool : null,
    tieTiedSet: ctx.doortieTiedSet ? String(ctx.doortieTiedSet).split(',') : [],
    tieSignals: (() => { try { return ctx.doortieSignals ? JSON.parse(ctx.doortieSignals) : null; } catch (e) { return null; } })(),
    tieChosen: ctx.doortieChosen || null,
    tieSignal: ctx.doortieSignal != null ? ctx.doortieSignal : null,
    tieChanged: ctx.doortieChanged | 0,
    tieDowngradeEvaluated: ctx.doortieDowngradeEvaluated | 0,
    tieDowngradeTiedPool: ctx.doortieDowngradeTiedPool != null ? ctx.doortieDowngradeTiedPool : null,
    tieDowngradeChosen: ctx.doortieDowngradeChosen || null,
    personEvaluated: ctx.doorpersonEvaluated | 0,
    personTiedPool: ctx.doorpersonTiedPool != null ? ctx.doorpersonTiedPool : null,
    personTiedSet: ctx.doorpersonTiedSet ? String(ctx.doorpersonTiedSet).split(',') : [],
    personTemperament: ctx.doorpersonTemperament || null,
    personSharing: ctx.doorpersonSharing || null,
    personCuriosity: ctx.doorpersonCuriosity || null,
    personOccupation: ctx.doorpersonOccupation || null,
    personName: ctx.doorpersonName || null,
    personChosen: ctx.doorpersonChosen || null,
    personRank: ctx.doorpersonRank != null ? ctx.doorpersonRank : null,
    personChanged: ctx.doorpersonChanged | 0,
    personFallback: ctx.doorpersonFallback | 0,
    personDowngradeEvaluated: ctx.doorpersonDowngradeEvaluated | 0,
    personDowngradeTiedPool: ctx.doorpersonDowngradeTiedPool != null ? ctx.doorpersonDowngradeTiedPool : null,
    personDowngradeChosen: ctx.doorpersonDowngradeChosen || null,
    livingEnd: last.living != null ? last.living : null,
    pantryEnd: last.pantryKcal != null ? last.pantryKcal : null,
    deaths: deaths.length, vpDeaths, starv, causes,
    errors: (j.instrumentErrors || []).length };
}

function summarize(rows) {
  const med = a => { const s = a.slice().sort((x, y) => x - y);
    return s.length ? s[Math.floor(s.length / 2)] : null; };
  const exposure = rows.reduce((t, r) => t + (r.gameDays || 0), 0);
  const vp = rows.reduce((t, r) => t + r.vpDeaths, 0);
  const starv = rows.reduce((t, r) => t + r.starv, 0);
  return { n: rows.length, seeds: rows.map(r => r.seed),
    national: rows.filter(r => r.nationalEver).length,
    nationalDays: rows.reduce((t, r) => t + r.nationalDays, 0),
    regional: rows.filter(r => r.regionalEver).length,
    lesserEver: rows.filter(r => r.lesserEver).length,
    fullEver: rows.filter(r => r.fullEver).length,
    waiting: rows.filter(r => r.waitingEver).length,
    announced: rows.filter(r => r.announcedEver).length,
    previewReadyEver: rows.filter(r => r.previewReadyDays > 0).length,
    previewReadyDays: rows.reduce((t, r) => t + r.previewReadyDays, 0),
    sat: rows.filter(r => r.satEver).length,
    satFull: rows.filter(r => r.seatKind === 'full').length,
    satLesser: rows.filter(r => r.seatKind === 'lesser').length,
    wins: rows.filter(r => r.won).length,
    paths: rows.reduce((m, r) => { if (r.path) m[r.path] = (m[r.path] || 0) + 1; return m; }, {}),
    wave4Unlocked: rows.filter(r => r.maxWave >= 4).length,
    wave5Unlocked: rows.filter(r => r.maxWave >= 5).length,
    medianGameDays: med(rows.map(r => r.gameDays)),
    villageLost: rows.filter(r => r.villageLost).length,
    exposure, vpDeaths: vp, vpPer100: exposure ? vp / exposure * 100 : null,
    starv, starvPer100: exposure ? starv / exposure * 100 : null,
    doorPickSeeds: rows.filter(r => r.doorPicks > 0).length,
    doorOffers: rows.reduce((t, r) => t + r.doorOffers, 0),
    doorParsedAll: rows.reduce((t, r) => t + r.doorParsedAll, 0),
    doorParseFail: rows.reduce((t, r) => t + r.doorParseFail, 0),
    doorDowngradeOffers: rows.reduce((t, r) => t + r.doorDowngradeOffers, 0),
    doorDowngradePicks: rows.reduce((t, r) => t + r.doorDowngradePicks, 0),
    tieEvaluatedSeeds: rows.filter(r => r.tieEvaluated > 0).length,
    tieTiedSeeds: rows.filter(r => (r.tieTiedPool | 0) >= 2).length,
    tieChangedSeeds: rows.filter(r => r.tieChanged > 0).length,
    personEvaluatedSeeds: rows.filter(r => r.personEvaluated > 0).length,
    personTiedSeeds: rows.filter(r => (r.personTiedPool | 0) >= 2).length,
    personChangedSeeds: rows.filter(r => r.personChanged > 0).length,
    personFallbackSeeds: rows.filter(r => r.personFallback > 0).length,
    personTemperamentRecorded: rows.filter(r => r.personEvaluated > 0 && r.personTemperament && r.personTemperament !== 'missing').length,
    personChosenInTied: rows.filter(r => r.personEvaluated > 0 && r.personChosen && r.personTiedSet.includes(r.personChosen)).length,
    maxDoorCount: Math.max(0, ...Object.values(rows.reduce((m, r) => { if (r.path) m[r.path] = (m[r.path] || 0) + 1; return m; }, {}))),
    temperaments: rows.reduce((m, r) => { if (r.personTemperament) m[r.personTemperament] = (m[r.personTemperament] || 0) + 1; return m; }, {}),
    distinctPaths: Object.keys(rows.reduce((m, r) => { if (r.path) m[r.path] = 1; return m; }, {})).length,
    fearedSittings: rows.filter(r => r.path === 'feared').length,
    nonFearedSittings: rows.filter(r => r.path && r.path !== 'feared').length,
    waitedSeeds: rows.filter(r => r.waited).length,
    waitDawns: rows.reduce((t, r) => t + r.waitDawns, 0),
    diedWaiting: rows.filter(r => r.diedWaiting).length,
    deaths: rows.reduce((t, r) => t + r.deaths, 0),
    errors: rows.reduce((t, r) => t + r.errors, 0) };
}


function pilotGate(controlRows, armedRows) {
  const c = summarize(controlRows), a = summarize(armedRows);
  return { controlSat: c.sat, armedSat: a.sat, armedPicks: a.doorPickSeeds,
    armedPersonEvaluated: a.personEvaluatedSeeds, armedPersonTied: a.personTiedSeeds,
    armedDistinct: a.distinctPaths, armedMaxDoorCount: a.maxDoorCount,
    armedPaths: a.paths, armedTemperaments: a.temperaments,
    controlWins: c.wins, armedWins: a.wins, errors: c.errors + a.errors,
    extend: c.errors + a.errors === 0 && a.sat >= 6 && a.personEvaluatedSeeds >= 4 &&
      a.personTiedSeeds >= 4 && a.distinctPaths >= 2 && a.maxDoorCount <= 6 &&
      a.wins >= c.wins - 1 };
}

function verdict(controlRows, armedRows) {
  const c = summarize(controlRows), a = summarize(armedRows);
  const n = armedRows.length, full16 = n >= 16;
  const bySeed = {};
  for (const r of controlRows) bySeed[r.seed] = r;
  const pairs = armedRows.filter(r => bySeed[r.seed]).map(r => ({ seed: r.seed, c: bySeed[r.seed], a: r }));
  const gate = c.sat >= (full16 ? 8 : 4) && c.errors === 0 && a.errors === 0;
  const parseRate = a.doorOffers ? a.doorParsedAll / a.doorOffers : 0;
  const tiedShare = a.sat ? a.personTiedSeeds / a.sat : 0;
  const honestyPre = armedRows.filter(r => r.personEvaluated > 0 &&
    r.doorStanding != null && r.doorMaxStanding != null);
  const mechanism = a.doorPickSeeds >= (full16 ? 12 : 6) &&
    a.personEvaluatedSeeds >= (full16 ? 12 : 6) && tiedShare >= 0.5 && parseRate >= 0.9 &&
    a.personFallbackSeeds === 0 &&
    a.personTemperamentRecorded === a.personEvaluatedSeeds &&
    a.personChosenInTied === a.personEvaluatedSeeds &&
    honestyPre.length === a.personEvaluatedSeeds &&
    honestyPre.every(r => r.doorStanding === r.doorMaxStanding);
  const maxShare = a.sat ? a.maxDoorCount / a.sat : 1;
  const primary = { distinct: a.distinctPaths, maxDoorCount: a.maxDoorCount,
    armedSat: a.sat, maxShare, paths: a.paths,
    distinctPass: a.distinctPaths >= (full16 ? 3 : 2),
    maxSharePass: maxShare <= 0.6,
    satPass: a.sat >= c.sat - 1, winsPass: a.wins >= c.wins - 1 };
  primary.pass = primary.distinctPass && primary.maxSharePass &&
    primary.satPass && primary.winsPass;
  // SECONDARY earned-frame honesty: chosen standing == max printed,
  // parse-fallback sittings (no pick recorded) excluded.
  const honestyRows = armedRows.filter(r => r.doorPicks > 0 &&
    r.doorStanding != null && r.doorMaxStanding != null);
  const honestyOk = honestyRows.filter(r => r.doorStanding === r.doorMaxStanding).length;
  const secondary = { honestyDenom: honestyRows.length, honestyOk,
    honestyRate: honestyRows.length ? honestyOk / honestyRows.length : 0 };
  secondary.pass = secondary.honestyRate === 1;
  const starvPerSeedOk = pairs.filter(p => p.a.starv <= p.c.starv + 1).length;
  const guardrails = {
    starvPooled: a.starv - c.starv, starvPass: a.starv <= c.starv + 2,
    starvPerSeedOk, starvPerSeedPass: starvPerSeedOk >= (full16 ? 14 : Math.max(0, n - 2)),
    vpPooled: a.vpDeaths - c.vpDeaths, vpPass: a.vpDeaths <= c.vpDeaths + 10,
    lostPass: a.villageLost <= c.villageLost + 1 };
  guardrails.pass = guardrails.starvPass && guardrails.starvPerSeedPass &&
    guardrails.vpPass && guardrails.lostPass;
  const doorChanges = pairs.filter(p => p.c.path !== p.a.path)
    .map(p => ({ seed: p.seed, control: p.c.path, armed: p.a.path,
      standings: p.a.doorStandings, offered: p.a.doorOffered }));
  return { control: c, armed: a, gate, mechanism, tiedShare, parseRate, primary, secondary,
    guardrails, doorChanges,
    go: gate && mechanism && primary.pass && secondary.pass && guardrails.pass };
}

if (require.main === module) {
  const seeds = process.argv[2] ? process.argv[2].split(',').map(Number) : SEEDS;
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-05', 'perseed-doorperson2-a');
  const load = leg => seeds.map(seed =>
    classifySeed(JSON.parse(fs.readFileSync(path.join(dir, 'doorperson2-' + leg + '-s' + seed + '.json'), 'utf8'))));
  const control = load('control'), armed = load('armed');
  const v = verdict(control, armed);
  let pooled = null;
  try {
    const dir1 = path.join(__dirname, '..', 'evidence', '2026-12-05', 'perseed-doorperson-a');
    const band1Armed = BAND1_SEEDS.map(seed =>
      classifySeed(JSON.parse(fs.readFileSync(path.join(dir1, 'doorperson-armed-s' + seed + '.json'), 'utf8'))));
    const all = band1Armed.concat(armed);
    const ps = summarize(all);
    pooled = { band1Sat: summarize(band1Armed).sat, band1Paths: summarize(band1Armed).paths,
      pooledSat: ps.sat, pooledPaths: ps.paths, pooledDistinct: ps.distinctPaths,
      pooledMaxDoorCount: ps.maxDoorCount,
      pooledMaxShare: ps.sat ? ps.maxDoorCount / ps.sat : null,
      pooledCountBar: Math.floor(0.6 * ps.sat),
      pooledPass: ps.distinctPaths >= 3 && ps.maxDoorCount <= Math.floor(0.6 * ps.sat) };
  } catch (e) { pooled = { error: String(e.message).slice(0, 120) }; }
  const out = { pooled, pilot: pilotGate(control.slice(0, 8), armed.slice(0, 8)),
    verdict: v, controlRows: control, armedRows: armed };
  fs.writeFileSync(path.join(__dirname, '..', 'evidence', '2026-12-05', 'doorperson2-summary.json'),
    JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ pooled, pilot: out.pilot, gate: v.gate, mechanism: v.mechanism, tiedShare: v.tiedShare,
    parseRate: v.parseRate, primary: v.primary, secondary: v.secondary,
    guardrails: v.guardrails, doorChanges: v.doorChanges, go: v.go,
    control: v.control, armed: v.armed }, null, 2));
  for (const r of armed) console.log('armed', r.seed, 'sat', r.satEver, r.seatKind,
    'd' + r.sitDay, 'path', r.path, 'won', r.won,
    'offered', r.doorOffered.join('/'), 'standings', JSON.stringify(r.doorStandings),
    'chosenStanding', r.doorStanding, 'tied', r.personTiedSet.join('/'),
    'temperament', r.personTemperament, 'sharing', r.personSharing,
    'curiosity', r.personCuriosity, 'occupation', r.personOccupation,
    'name', r.personName, 'personChosen', r.personChosen,
    'rank', r.personRank, 'changed', r.personChanged,
    'fallback', r.personFallback, 'parseFail', r.doorParseFail,
    'downgrade', r.doorDowngradeOffers, r.doorDowngradePath,
    '| end', r.endReason, r.gameDays, 'vp', r.vpDeaths, 'starv', r.starv, 'lost', r.villageLost);
  for (const r of control) console.log('control', r.seed, 'sat', r.satEver, r.seatKind,
    'd' + r.sitDay, 'path', r.path, 'won', r.won,
    'offered', r.doorOffered.join('/'), 'standings', JSON.stringify(r.doorStandings),
    '| end', r.endReason,
    r.gameDays, 'vp', r.vpDeaths, 'starv', r.starv, 'lost', r.villageLost);
}
module.exports = { SEEDS, classifySeed, summarize, pilotGate, verdict };
