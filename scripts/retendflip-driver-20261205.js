// retendflip-driver-20261205.js — RETEND2 default-ON flip
// pricing paired census (arm sim-retendflip-a, run
// fleshout-20261205T2115Z). Clone-adapted from
// retend2-driver-20261205.js. Legs: before (RETEND2=0 exact
// old) vs after (RETEND2 UNSET = default-ON treatment),
// identical seeds, 120d death-aware win-truncated.
// Substrate both legs: COMPETENT_TALK/PARTYSTART/TIERSTRIKE/
// COUNTER_ANSWER/COURT_ANSWER=1, COURT_SHAPE=host;
// SITVERB/CORPSEGEAR/GRANTVOICE/BROADCASTGRANT/PRIZEORDER
// unset (default ON, asserted); WAITFULL/CAPFIRST/
// DOORCHOICE/DOORTIE/RETEND/FLEESTAY/RAISER_SEAT/
// ANSWERMAIL_DRIVE unset OFF (asserted). Same census/say
// bucket/record-only wraps as retend2. Refuses overwrite.
// Usage: LEG=before|after SEEDS=158101,... DAYS=120 node scripts/retendflip-driver-20261205.js
'use strict';
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');
const REPO = process.env.REPO || path.join(__dirname, '..');
const { loadGame, setupGame, runDays, quietLog } = require(path.join(REPO, 'scripts', 'sim-harness'));
const { competent } = require(path.join(REPO, 'scripts', 'policies', 'competent'));
const TB = require(path.join(REPO, 'scripts', 'tributebar-driver-20261204'));

let SEEDS = [], DAYS = 120, ANCHOR = 'unknown', outDir = null, LEG = 'before';
function setFlags(leg) {
  delete process.env.SITVERB;
  process.env.COMPETENT_TALK = '1';
  process.env.PARTYSTART = '1';
  process.env.TIERSTRIKE = '1';
  process.env.COUNTER_ANSWER = '1';
  delete process.env.RAISER_SEAT;
  delete process.env.ANSWERMAIL_DRIVE;
  process.env.COURT_ANSWER = '1';
  process.env.COURT_SHAPE = 'host';
  delete process.env.WAITFULL;
  delete process.env.CORPSEGEAR;
  delete process.env.GRANTVOICE;
  delete process.env.BROADCASTGRANT;
  delete process.env.PRIZEORDER;
  delete process.env.FLEESTAY;
  delete process.env.DOORCHOICE;
  delete process.env.DOORTIE;
  delete process.env.CAPFIRST;
  delete process.env.RETEND;
  if (leg === 'after') delete process.env.RETEND2; else process.env.RETEND2 = '0';
  // substrate asserts: default-ON set unset, default-OFF set unset
  for (const k of ['SITVERB','CORPSEGEAR','GRANTVOICE','BROADCASTGRANT','PRIZEORDER',
    'WAITFULL','CAPFIRST','DOORCHOICE','DOORTIE','RETEND','FLEESTAY','RAISER_SEAT','ANSWERMAIL_DRIVE'])
    if (process.env[k] !== undefined) throw new Error('substrate assert failed: ' + k + ' set');
  if (leg === 'after' && process.env.RETEND2 !== undefined) throw new Error('after leg RETEND2 must be unset');
  if (leg !== 'after' && process.env.RETEND2 !== '0') throw new Error('before leg RETEND2 must be 0');
}
if (require.main === module) {
  LEG = process.env.LEG === 'after' ? 'after' : 'before';
  SEEDS = (process.env.SEEDS ? process.env.SEEDS.split(',').map(s => parseInt(s.trim(), 10)) : []).filter(Number.isFinite);
  DAYS = parseInt(process.env.DAYS || '120', 10) || 120;
  if (!SEEDS.length) { console.error('RETENDFLIP STOP: SEEDS required.'); process.exit(2); }
  setFlags(LEG);
  try { ANCHOR = execSync('git rev-parse HEAD', { cwd: REPO }).toString().trim().slice(0, 12); } catch (e) {}
  outDir = path.join(REPO, 'evidence', '2026-12-05', 'perseed-retendflip-a');
  fs.mkdirSync(outDir, { recursive: true });
  for (const seed of SEEDS) {
    const f = path.join(outDir, 'retendflip-' + LEG + '-s' + seed + '.json');
    if (fs.existsSync(f)) { console.error('RETENDFLIP STOP: refusing overwrite ' + f); process.exit(3); }
  }
}
function gday(G) { try { return ((G.state || {}).scholar || {}).day || 0; } catch (e) { return 0; } }
function census(G) {
  const snap = TB.census(G);
  const st = G.state || {}, day = snap.day;
  try { snap.exiled = !!((st.scholar || {}).exiled); } catch (e) { snap.exiled = null; }
  try { snap.natDefer = st._natDefer ? Object.assign({}, st._natDefer) : null; }
  catch (e) { snap.natDefer = null; }
  try {
    snap.links = (G.hierarchyState() || []).map(l => {
      let seasoned = false;
      try { seasoned = !!G._linkSeasoned(l, !!l.conquered, true); } catch (e) {}
      return {
        id: l.id || null,
        other: l.primary === 'haven' ? l.subordinate : (l.subordinate === 'haven' ? l.primary : (l.a === 'haven' ? l.b : l.a)),
        kind: l.kind || null, primary: l.primary || null, subordinate: l.subordinate || null,
        a: l.a || null, b: l.b || null,
        status: l.status || null, formedDay: (l.day != null ? l.day : null),
        age: day - (l.day || 0), trust: l.trust || 0,
        tributePerWeek: l.tributeKcalPerWeek || 0, arrears: l.arrears || 0,
        conquered: !!l.conquered, seasoned,
        mercyUntil: (l.mercyUntil != null ? l.mercyUntil : null),
      };
    });
  } catch (e) { snap.links = null; }
  try {
    const pg = G.progState ? G.progState() : {};
    snap.pg = { arc: pg.arc || null, tableWaiting: !!pg.tableWaiting,
      tableAnnounced: !!pg.tableAnnounced, tableDone: !!pg.tableDone };
  } catch (e) { snap.pg = null; }
  try {
    const seat = G.tableSeat ? G.tableSeat() : null;
    snap.seat = seat ? { seat: seat.seat } : null;
  } catch (e) { snap.seat = null; }
  try {
    const pv = G.tablePreview ? G.tablePreview() : null;
    snap.preview = pv ? { seat: pv.seat, ready: !!pv.ready, why: pv.why || '' } : null;
  } catch (e) { snap.preview = null; }
  return snap;
}

async function oneRun(seed, leg) {
  const { Game } = await loadGame({ seed, mode: 'competent-retendflip-' + leg, fullTelemetry: false });
  const says = [], errors = [], calls = {};
  let sayCount = 0;
  const origSay = Game.say;
  Game.say = function () {
    try {
      const a = arguments[0];
      if (typeof a === 'string') {
        sayCount++;
        if (/first court|iron court|the binding|founding council|charter|season|realm|polity|bows to|bond|trust|drifting|cooling|network|national|tribute|arrears|the table|take your seat|lesser seat|full seat|sends .* kcal of grain|feared|beloved|witness|defiant|assimilated|indispensable|relay/i.test(a) && says.length < 800)
          says.push({ day: gday(Game), line: a.slice(0, 600) });
      }
    } catch (e) { errors.push('say: ' + String(e.message).slice(0, 80)); }
    return origSay.apply(this, arguments);
  };
  const WRAP = ['stageNationalBeat', 'answerNationalChoice', 'answerCounter', 'proposeLink', 'tendLink', 'proposeCovenant', 'proposeTrade', 'bidForPrimacy', 'raidVillage', 'answerAccord', 'answerGlobalChoice', 'tableTakeSeat'];
  for (const name of WRAP) {
    calls[name] = [];
    const orig = Game[name];
    if (typeof orig !== 'function') { errors.push(name + '-missing'); continue; }
    Game[name] = function () {
      let r, threw = null;
      try { r = orig.apply(Game, arguments); } catch (e) { threw = e; }
      try {
        calls[name].push({ day: gday(Game), args: Array.prototype.slice.call(arguments).map(x => (x && typeof x === 'object') ? (x.shape || 'obj') : x),
          ret: r === 'counter' ? 'counter' : (r && typeof r === 'object' ? 'obj' : r), threw: threw ? String(threw.message).slice(0, 80) : null });
      } catch (e) { errors.push(name + '-record'); }
      if (threw) throw threw;
      return r;
    };
  }
  await setupGame(Game);
  const daily = [];
  let lastDay = -1, capturedCtx = null;
  const wrapped = Object.assign({}, competent, {
    daily: function (Gm, ctx) {
      capturedCtx = ctx;
      try { return competent.daily(Gm, ctx); } finally {
        try { const d = gday(Game); if (d !== lastDay) { lastDay = d; daily.push(census(Game)); } }
        catch (e) { errors.push('census: ' + String(e.message).slice(0, 80)); }
      }
    },
  });
  let result = null;
  await quietLog(async () => { result = await runDays(Game, wrapped, { days: DAYS, manifest: undefined, sampleEvery: 30 }); });
  try { daily.push(census(Game)); } catch (e) {}
  const st = Game.state || {};
  const deaths = (((result || {}).samples || {}).deaths || []).map(d => ({ day: d.day, kind: d.kind || null, who: d.who || null, cause: d.cause || null, player: !!d.player }));
  return {
    seed, leg, arm: 'retendflip', anchorCommit: ANCHOR,
    flags: { sitverb: null, talk: '1', partystart: '1', tierstrike: '1', counterAnswer: '1', raiserSeat: null, answermail: null, courtAnswer: '1', courtShape: 'host', retend: null, retend2: leg === 'after' ? null : '0', waitfull: null, corpsegear: null, grantvoice: null, broadcastgrant: null, prizeorder: null, fleestay: null, doorchoice: null, doortie: null, capfirst: null },
    retendflip: capturedCtx ? {
      checks: capturedCtx.retendChecks || 0, candidates: capturedCtx.retendCandidates || 0,
      fired: capturedCtx.retendFired || 0, paidKcal: capturedCtx.retendPaidKcal || 0,
      trustGain: capturedCtx.retendTrustGain || 0, refused: capturedCtx.retendRefused || 0,
      skippedPantry: capturedCtx.retendSkippedPantry || 0, skippedLiving: capturedCtx.retendSkippedLiving || 0,
      skippedMourning: capturedCtx.retendSkippedMourning || 0, skippedWeek: capturedCtx.retendSkippedWeek || 0,
      skippedConquered: capturedCtx.retendSkippedConquered || 0, skippedCap: capturedCtx.retendSkippedCap || 0,
      err: capturedCtx.retendErr || null, log: capturedCtx.retendLog || [],
    } : null,
    sitverb: capturedCtx ? { sat: capturedCtx.sitverbSat || 0, seatKind: capturedCtx.sitverbSeatKind || null,
      seatDay: capturedCtx.sitverbSeatDay || null, path: capturedCtx.sitverbPath || null,
      delivered: capturedCtx.sitverbDelivered || null, answers: capturedCtx.sitverbAnswers || 0 } : null,
    days: result.days, gameDays: gday(Game), endReason: result.endReason,
    won: !!Game.won, over: !!Game.over, villageLost: !!Game.villageLost,
    maxWave: result.maxWaveUnlocked || 1,
    tableWaiting: !!(((st.scholar || {}).prog || {}).tableWaiting),
    tableDone: !!(((st.scholar || {}).prog || {}).tableDone),
    daily, calls, says, sayCount, deaths, instrumentErrors: errors,
  };
}
if (require.main === module) {
  (async () => {
    for (const seed of SEEDS) {
      const t0 = Date.now();
      const out = await oneRun(seed, LEG);
      const f = path.join(outDir, 'retendflip-' + LEG + '-s' + seed + '.json');
      fs.writeFileSync(f, JSON.stringify(out, null, 2) + '\n');
      const last = out.daily[out.daily.length - 1] || {};
      console.log(JSON.stringify({ seed, leg: LEG, days: out.days, end: out.endReason, won: out.won, maxWave: out.maxWave,
        rank: last.scaleRank, pendingNational: last.pendingNational,
        staged: out.calls.stageNationalBeat.length, answers: out.calls.answerNationalChoice.length,
        tendCalls: out.calls.tendLink.length, retendflipFired: out.retendflip ? out.retendflip.fired : null,
        seat: last.seat ? last.seat.seat : null, tableWaiting: out.tableWaiting, tableDone: out.tableDone,
        deaths: out.deaths.length, errors: out.instrumentErrors.length, ms: Date.now() - t0 }));
    }
  })().catch(e => { console.error(e.stack); process.exitCode = 1; });
}
module.exports = { census, setFlags, oneRun };
