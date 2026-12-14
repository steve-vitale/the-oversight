// capfirst-analyze-20261205.js — verdict vs prereg bars
// (arm sim-capfirst-a). Reads perseed-capfirst-a/capfirst-{control,armed}-s*.json.
// NO per-100d death-rate bars (sitverb metric review): pooled
// paired counts + per-seed paired checks only.
// vp deaths = people deaths (kind villager/person), never all-deaths.
// Usage: node scripts/capfirst-analyze-20261205.js [seedsCsv]
'use strict';
const path = require('path');
const fs = require('fs');
const SEEDS = [157101,157102,157103,157104,157105,157106,157107,157108,
               157109,157110,157111,157112,157113,157114,157115,157116];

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
    capfirstDelivered: ctx.capfirstDelivered || null,
    capfirstDay: ctx.capfirstDay != null ? ctx.capfirstDay : null,
    capfirstAttempts: ctx.capfirstAttempts | 0,
    capfirstFailed: ctx.capfirstFailed | 0,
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
    waitedSeeds: rows.filter(r => r.waited).length,
    capfirstSeeds: rows.filter(r => r.capfirstDelivered).length,
    deliveredEver: rows.filter(r => r.capDelivered).length,
    waitDawns: rows.reduce((t, r) => t + r.waitDawns, 0),
    diedWaiting: rows.filter(r => r.diedWaiting).length,
    deaths: rows.reduce((t, r) => t + r.deaths, 0),
    errors: rows.reduce((t, r) => t + r.errors, 0) };
}


function pilotGate(controlRows, armedRows) {
  const c = summarize(controlRows), a = summarize(armedRows);
  return { controlSat: c.sat, controlFull: c.satFull, armedFull: a.satFull,
    armedWaited: a.waitedSeeds, armedCapfirst: a.capfirstSeeds,
    controlWins: c.wins, armedWins: a.wins,
    errors: c.errors + a.errors,
    extend: c.errors + a.errors === 0 && a.waitedSeeds >= 3 &&
      a.capfirstSeeds >= 1 && a.wins >= c.wins - 1 };
}

function verdict(controlRows, armedRows) {
  const c = summarize(controlRows), a = summarize(armedRows);
  const n = armedRows.length, full16 = n >= 16;
  const bySeed = {};
  for (const r of controlRows) bySeed[r.seed] = r;
  const pairs = armedRows.filter(r => bySeed[r.seed]).map(r => ({ seed: r.seed, c: bySeed[r.seed], a: r }));
  const gate = c.sat >= (full16 ? 8 : 4) && c.errors === 0 && a.errors === 0;
  const mechanism = a.capfirstSeeds >= (full16 ? 3 : 1);
  const primary = { fullDelta: a.satFull - c.satFull,
    pass: a.satFull >= c.satFull + (full16 ? 2 : 1) && a.satFull >= (full16 ? 4 : 2) };
  const secondary = { satPass: a.sat >= c.sat - 1, winsPass: a.wins >= c.wins - 1 };
  secondary.pass = secondary.satPass && secondary.winsPass;
  const starvPerSeedOk = pairs.filter(p => p.a.starv <= p.c.starv + 1).length;
  const guardrails = {
    starvPooled: a.starv - c.starv, starvPass: a.starv <= c.starv + 2,
    starvPerSeedOk, starvPerSeedPass: starvPerSeedOk >= (full16 ? 14 : Math.max(0, n - 2)),
    vpPooled: a.vpDeaths - c.vpDeaths, vpPass: a.vpDeaths <= c.vpDeaths + 30,
    lostPass: a.villageLost <= c.villageLost + 1 };
  guardrails.pass = guardrails.starvPass && guardrails.starvPerSeedPass &&
    guardrails.vpPass && guardrails.lostPass;
  const conversions = pairs.filter(p => p.c.seatKind === 'lesser' && p.a.seatKind === 'full')
    .map(p => p.seed);
  const sitDelays = pairs.filter(p => p.c.sitDay != null && p.a.sitDay != null)
    .map(p => ({ seed: p.seed, delay: p.a.sitDay - p.c.sitDay }));
  return { control: c, armed: a, gate, mechanism, primary, secondary,
    guardrails, conversions, sitDelays,
    go: gate && mechanism && primary.pass && secondary.pass && guardrails.pass };
}

if (require.main === module) {
  const seeds = process.argv[2] ? process.argv[2].split(',').map(Number) : SEEDS;
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-05', 'perseed-capfirst-a');
  const load = leg => seeds.map(seed =>
    classifySeed(JSON.parse(fs.readFileSync(path.join(dir, 'capfirst-' + leg + '-s' + seed + '.json'), 'utf8'))));
  const control = load('control'), armed = load('armed');
  const v = verdict(control, armed);
  const out = { pilot: pilotGate(control.slice(0, 8), armed.slice(0, 8)),
    verdict: v, controlRows: control, armedRows: armed };
  fs.writeFileSync(path.join(__dirname, '..', 'evidence', '2026-12-05', 'capfirst-summary.json'),
    JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ pilot: out.pilot, gate: v.gate, mechanism: v.mechanism,
    primary: v.primary, secondary: v.secondary, guardrails: v.guardrails,
    conversions: v.conversions, sitDelays: v.sitDelays, go: v.go,
    control: v.control, armed: v.armed }, null, 2));
  for (const r of armed) console.log('armed', r.seed, 'sat', r.satEver, r.seatKind,
    'd' + r.sitDay, 'path', r.path, 'won', r.won, 'wait', r.waitDawns,
    'D', r.waitStartDistance, '->', r.waitLastDistance, r.waitEndReason,
    'deliv', r.deliveredKind, 'capfirst', r.capfirstDelivered, r.capfirstDay, '| end', r.endReason, r.gameDays,
    'vp', r.vpDeaths, 'starv', r.starv, 'lost', r.villageLost);
  for (const r of control) console.log('control', r.seed, 'sat', r.satEver, r.seatKind,
    'd' + r.sitDay, 'path', r.path, 'won', r.won, '| end', r.endReason,
    r.gameDays, 'vp', r.vpDeaths, 'starv', r.starv, 'lost', r.villageLost);
}
module.exports = { SEEDS, classifySeed, summarize, pilotGate, verdict };
