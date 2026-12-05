// sitverb-analyze-20261205.js — verdict vs prereg bars
// (arm sim-sitverb-a). Reads perseed-sitverb-a/sitverb-{off,armed}-s*.json.
// vp deaths = people deaths (kind villager/person), never all-deaths.
// Usage: node scripts/sitverb-analyze-20261205.js [seedsCsv] [panelRegression 0|1]
'use strict';
const path = require('path');
const fs = require('fs');
const SEEDS = [151001,151002,151003,151004,151005,151006,151007,151008,
               151009,151010,151011,151012,151013,151014,151015,151016];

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
  return { seed: j.seed, leg: j.leg, days: j.days, gameDays: j.gameDays,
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
    deaths: rows.reduce((t, r) => t + r.deaths, 0),
    errors: rows.reduce((t, r) => t + r.errors, 0) };
}

function pilotGate(offRows, armedRows) {
  const off = summarize(offRows), armed = summarize(armedRows);
  return { armedSat: armed.sat, offSat: off.sat, errors: off.errors + armed.errors,
    extend: armed.sat >= 6 && off.sat === 0 && off.errors + armed.errors === 0 };
}

function verdict(offRows, armedRows, panelRegression) {
  const off = summarize(offRows), armed = summarize(armedRows);
  const gate = off.previewReadyEver >= 8 && off.errors === 0 && armed.errors === 0;
  const primary = { satPass: armed.sat >= 12, winsPass: armed.wins >= 6,
    offClean: off.sat === 0 && off.wins === 0 };
  primary.pass = primary.satPass && primary.winsPass && primary.offClean;
  const denom = armedRows.filter(r => r.deedOkPayableAtSit);
  const delivered = denom.filter(r => r.deliveredBeforeSit).length;
  const secondary = { denom: denom.length, delivered,
    rate: denom.length ? delivered / denom.length : null,
    pass: denom.length === 0 || delivered / denom.length >= 0.75 };
  const vpDelta = armed.vpPer100 - off.vpPer100;
  const starvDelta = armed.starvPer100 - off.starvPer100;
  const guardrails = { vpDelta, vpPass: vpDelta <= 1.0,
    lostPass: armed.villageLost <= off.villageLost + 1,
    starvDelta, starvPass: starvDelta <= 0.15,
    panelPass: panelRegression === false ? true : (panelRegression === true ? false : null) };
  guardrails.pass = guardrails.vpPass && guardrails.lostPass &&
    guardrails.starvPass && guardrails.panelPass === true;
  return { off, armed, gate, primary, secondary, guardrails,
    go: gate && primary.pass && secondary.pass && guardrails.pass };
}

if (require.main === module) {
  const seeds = process.argv[2] ? process.argv[2].split(',').map(Number) : SEEDS;
  const panelRegression = process.argv[3] === '1' ? true : (process.argv[3] === '0' ? false : null);
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-05', 'perseed-sitverb-a');
  const load = leg => seeds.map(seed =>
    classifySeed(JSON.parse(fs.readFileSync(path.join(dir, 'sitverb-' + leg + '-s' + seed + '.json'), 'utf8'))));
  const off = load('off'), armed = load('armed');
  const v = verdict(off, armed, panelRegression);
  const out = { pilot: pilotGate(off.slice(0, 8), armed.slice(0, 8)), verdict: v, offRows: off, armedRows: armed };
  fs.writeFileSync(path.join(__dirname, '..', 'evidence', '2026-12-05', 'sitverb-summary.json'),
    JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ pilot: out.pilot, gate: v.gate, primary: v.primary,
    secondary: v.secondary, guardrails: v.guardrails, go: v.go,
    off: v.off, armed: v.armed }, null, 2));
  for (const r of armed) console.log(r.seed, 'nat', r.nationalDays, 'sat', r.satEver,
    r.seatKind, 'd' + r.sitDay, 'path', r.path, 'won', r.won, 'deliv', r.deliveredKind,
    'deedOk', r.deedOkDays, '| end', r.endReason, r.gameDays, 'vp', r.vpDeaths, 'starv', r.starv);
  for (const r of off) console.log('off', r.seed, 'nat', r.nationalDays, 'readyDays',
    r.previewReadyDays, 'sat', r.satEver, 'won', r.won, '| end', r.endReason, r.gameDays,
    'vp', r.vpDeaths, 'starv', r.starv);
}
module.exports = { SEEDS, classifySeed, summarize, pilotGate, verdict };
