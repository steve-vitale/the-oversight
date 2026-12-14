// raisereprobe-driver-20261128.js — raiser-seat re-probe DIAG driver
// (arm sim-raisereprobe-a, run fleshout-20261128T1615Z). Copy of the
// raiserseat2 driver, re-pointed at a NEW corpus directory and RUN, and
// extended with the counterclose instrument (fresh-vs-blocked counter
// split, ported per the round-2 metric review #2). ONE comparison only:
//   COMPARISON=R: RAISERSEAT_MODE=armed -> RAISER_SEAT=1; control -> flag
//     unset; COUNTER_ANSWER unset on BOTH legs (round 2's R legs verbatim,
//     new PARTYSTART default-ON substrate). Band 150201–150208, 150d
//     death-aware, COMPETENT_TALK=1 on ALL legs. DELIBERATE REUSE: same
//     seeds, new substrate — the reuse is the comparison (see prereg).
// The driver sets/deletes all three flags explicitly per leg so ambient
// env cannot leak across legs. Both legs run the secondlink-a recorder
// unchanged PLUS the counterclose instrument PLUS the talkturn-a talk
// recorder PLUS a daily pending-raise census PLUS the harness
// live-death capture. Say-wrap regex extended with
// counter|sweeten|table is set (the counterconfirm fix).
// Per-seed JSON goes to evidence/2026-11-28/perseed-raisereprobe-a/
// (sims write once, on purpose). Refuses to overwrite an existing
// per-seed file.
// Usage:
//   DAYS=150 SEEDS=150201,150202 RUN=raisereprobe-R RAISERSEAT_MODE=armed node scripts/raisereprobe-driver-20261128.js
'use strict';
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');
const REPO = process.env.REPO || path.join(__dirname, '..');
const { loadGame, setupGame, runDays, quietLog } = require(path.join(REPO, 'scripts', 'sim-harness'));
const { competent } = require(path.join(REPO, 'scripts', 'policies', 'competent'));
const INST = require(path.join(REPO, 'scripts', 'secondlink-instrument-20261110'));
const CINST = require(path.join(REPO, 'scripts', 'counterclose-instrument-20261110'));
const TDRV = require(path.join(REPO, 'scripts', 'talkturn-driver-20261110'));

let SEEDS = [];
let DAYS = 150;
let RUN = 'raisereprobe-R';
let MODE = 'armed';
let COMPARISON = 'R';
let ANCHOR = 'unknown';
let outDir = null;

// All legs hold conversations (the talkturn-a substrate). The seat
// signal differs per leg; the counter answer is OFF on both legs
// (comparison R only — round 2's R legs verbatim, new substrate).
// Set explicitly so ambient env cannot leak across legs.
function setLegFlags(comparison, mode) {
  process.env.COMPETENT_TALK = '1';
  if (mode === 'armed') process.env.RAISER_SEAT = '1';
  else delete process.env.RAISER_SEAT;
  delete process.env.COUNTER_ANSWER;
}
// Back-compat alias (the Nov 10 driver exported setRaiserFlags).
function setRaiserFlags(mode) { setLegFlags('R', mode); }
// Comparison R is the only comparison this diag runs.
function setProbeFlags(mode) { setLegFlags('R', mode); }

if (require.main === module) {
  SEEDS = (process.env.SEEDS ? process.env.SEEDS.split(',').map(function (s) { return parseInt(s.trim(), 10); }) : []).filter(Number.isFinite);
  DAYS = parseInt(process.env.DAYS || '150', 10) || 150;
  COMPARISON = (process.env.COMPARISON || 'R').toUpperCase();
  RUN = process.env.RUN || ('raisereprobe-' + COMPARISON);
  MODE = (process.env.RAISERSEAT_MODE || 'armed').toLowerCase();
  if (!SEEDS.length) { console.error('RAISEREPROBE STOP: SEEDS required.'); process.exit(2); }
  if (COMPARISON !== 'R') { console.error('RAISEREPROBE STOP: COMPARISON must be R (this diag runs comparison R only).'); process.exit(2); }
  if (MODE !== 'armed' && MODE !== 'control') { console.error('RAISEREPROBE STOP: RAISERSEAT_MODE must be armed|control.'); process.exit(2); }
  setLegFlags(COMPARISON, MODE);
  try { ANCHOR = execSync('git rev-parse HEAD', { cwd: REPO }).toString().trim().slice(0, 12); } catch (e) {}
  outDir = path.join(REPO, 'evidence', '2026-11-28', 'perseed-raisereprobe-a');
  fs.mkdirSync(outDir, { recursive: true });
  for (const seed of SEEDS) {
    const file = path.join(outDir, 'raisereprobe-s' + seed + '-' + RUN + '-' + MODE + '.json');
    if (fs.existsSync(file)) { console.error('RAISEREPROBE STOP: refusing to overwrite ' + file); process.exit(3); }
  }
}

function gday(Game) { try { return ((Game.state || {}).scholar || {}).day || 0; } catch (e) { return 0; } }

// Daily pending-raise census at day start (what the day's seating faced):
// each pending raise with the raiser's commLevel (answerable or not).
// Pure reads only — never alters state, never consumes RNG.
function raiseCensus(Game, errors) {
  try {
    const lr = ((Game.state || {}).village || {}).linkRaises || {};
    const ids = Object.keys(lr);
    if (!ids.length) return null;
    return {
      day: gday(Game),
      pending: ids.map(function (vid) {
        const p = lr[vid] || {};
        let comm = null;
        try { const c = Game.commLevel ? Game.commLevel(vid) : null; comm = c ? (c.level || null) : null; } catch (e) { comm = null; }
        return { vid: vid, villageId: p.villageId || null, comm: comm };
      }),
    };
  } catch (e) { if (errors) errors.push('raiseCensus: ' + String(e.message).slice(0, 80)); return null; }
}

async function oneRun(seed) {
  const policy = competent;
  const { Game } = await loadGame({ seed: seed, mode: 'competent-raisereprobe', fullTelemetry: false });
  const linkSays = [];
  let sayCount = 0;
  const errors = [];
  try {
    const origSay = Game.say;
    Game.say = function () {
      try {
        const arg = arguments.length ? arguments[0] : null;
        if (typeof arg === 'string') {
          sayCount++;
          if (/link|bond|raise|polity|realm|season|tribute|trust|standing|counter|sweeten|table is set/i.test(arg) && linkSays.length < 200) linkSays.push({ day: gday(Game), line: String(arg).slice(0, 600) });
        }
      } catch (e) { errors.push('say-wrap: ' + String(e.message).slice(0, 80)); }
      return origSay.apply(this, arguments);
    };
  } catch (e) { errors.push('say-wrap-install: ' + String(e.message).slice(0, 80)); }

  await setupGame(Game);
  const inst = INST.install(Game);
  const cinst = CINST.install(Game);
  const rec = TDRV.createTalkRecorder(Game);
  rec.install();
  const raiseDays = [];
  let lastSnapDay = -1;
  let lastCtx = null;
  const wrapped = Object.assign({}, policy, {
    daily: function (Gm, ctx) {
      lastCtx = ctx;
      try {
        const c = raiseCensus(Game, errors);
        if (c) raiseDays.push(c);
      } catch (e) { errors.push('raiseCensus-day: ' + String(e.message).slice(0, 80)); }
      try { return policy.daily(Gm, ctx); } finally {
        try {
          inst.installTeleLazy();
          rec.snapshotDay();
          const d = gday(Game);
          if (d !== lastSnapDay) { lastSnapDay = d; inst.snapshot(); cinst.snapshotDay(); }
        } catch (e) { errors.push('snapshot: ' + String(e.message).slice(0, 80)); }
      }
    },
  });

  let result = null;
  await quietLog(async function () { result = await runDays(Game, wrapped, { days: DAYS, manifest: undefined, sampleEvery: 30 }); });
  try { inst.snapshot(); cinst.snapshotDay(); } catch (e) {}
  try { cinst.uninstall(); } catch (e) { errors.push('uninstall-cinst: ' + String(e.message).slice(0, 80)); }
  try { inst.uninstall(); } catch (e) { errors.push('uninstall-inst: ' + String(e.message).slice(0, 80)); }
  try { rec.uninstall(); } catch (e) { errors.push('uninstall-rec: ' + String(e.message).slice(0, 80)); }

  const st = Game.state || {};
  let scaleRank = null, unlocked = null;
  try { scaleRank = Game.scaleRank ? Game.scaleRank() : null; } catch (e) { errors.push('scaleRank: ' + String(e.message).slice(0, 80)); }
  try { unlocked = Game.unlockedWave ? Game.unlockedWave() : null; } catch (e) { errors.push('unlockedWave: ' + String(e.message).slice(0, 80)); }
  let standing = null;
  try { standing = Game.villageStandingTotal ? Game.villageStandingTotal() : null; } catch (e) {}
  let linkTotal = null;
  try { linkTotal = (typeof Game.hierarchyState === 'function') ? Game.hierarchyState().length : null; } catch (e) {}

  const deaths = ((result && result.samples && result.samples.deaths) || []).map(function (d) {
    return { day: d.day, kind: d.kind || null, who: d.who || null, cause: d.cause || null, player: !!d.player };
  });

  const out = {
    seed: seed, arm: 'raisereprobe', comparison: COMPARISON, run: RUN, mode: MODE,
    talkFlag: '1', seatFlag: MODE === 'armed' ? '1' : null,
    counterFlag: COMPARISON === 'S' ? '1' : null, anchorCommit: ANCHOR,
    days: result.days, gameDays: (st.scholar && st.scholar.day) || 0,
    endReason: result.endReason, won: !!Game.won, over: !!Game.over,
    villageLost: !!Game.villageLost, scaleRank: scaleRank,
    maxWave: result.maxWaveUnlocked || 1, unlockedWave: unlocked, standing: standing,
    linkTotal: linkTotal,
    linkSays: linkSays, sayCount: sayCount,
    instrumentErrors: inst.t.instrumentErrors.concat(cinst.t.instrumentErrors).concat(rec.t.errors).concat(errors),
    counter: {
      propose: cinst.t.propose,
      judgments: cinst.t.judgments,
      answers: cinst.t.answers,
      counterDays: cinst.t.counterDays,
      ctx: lastCtx ? {
        counterSweetened: lastCtx.counterSweetened || 0,
        counterSweetenFormed: lastCtx.counterSweetenFormed || 0,
        counterSweetenFailed: lastCtx.counterSweetenFailed || 0,
        counterSweetenHeld: lastCtx.counterSweetenHeld || 0,
        counterWalked: lastCtx.counterWalked || 0,
        counterSweetenKcal: lastCtx.counterSweetenKcal || 0,
        counterAnswerErr: lastCtx.counterAnswerErr || null,
      } : null,
    },
    daily: inst.t.daily,
    bondEvents: inst.t.bondEvents,
    stageCalls: inst.t.stageCalls,
    acceptCalls: inst.t.acceptCalls,
    declineCalls: inst.t.declineCalls,
    proposeCalls: inst.t.proposeCalls,
    linkTickCalls: inst.t.linkTickCalls,
    raiseDays: raiseDays,
    talk: {
      talks: rec.t.talks, turns: rec.t.turns, linkPicks: rec.t.linkPicks, bondPicks: rec.t.bondPicks,
      talksWithRaiserPending: rec.t.talksWithRaiserPending,
      deepConvos: (lastCtx && lastCtx.deepConvos) || 0,
      deepTurns: (lastCtx && lastCtx.deepTurns) || 0,
      talkEvents: rec.t.talkEvents, turnEvents: rec.t.turnEvents,
    },
    deaths: deaths,
  };
  return out;
}

if (require.main === module) {
  (async function () {
    for (const seed of SEEDS) {
      const t0 = Date.now();
      const out = await oneRun(seed);
      const file = path.join(outDir, 'raisereprobe-s' + seed + '-' + RUN + '-' + MODE + '.json');
      fs.writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
      const last = (out.daily && out.daily[out.daily.length - 1]) || {};
      console.log(JSON.stringify({
        seed: out.seed, mode: out.mode, days: out.days, endReason: out.endReason, won: out.won,
        maxWave: out.maxWave, standing: out.standing, scaleRank: out.scaleRank,
        links: out.linkTotal != null ? out.linkTotal : null,
        bondEvents: out.bondEvents ? out.bondEvents.length : null,
        stageCalls: out.stageCalls ? out.stageCalls.length : null,
        snapshots: out.daily ? out.daily.length : null,
        raiseDays: out.raiseDays ? out.raiseDays.length : null,
        talks: out.talk.talks, turns: out.talk.turns, linkPicks: out.talk.linkPicks,
        raiserPending: out.talk.talksWithRaiserPending,
        deepTurns: out.talk.deepTurns, deaths: out.deaths.length,
        errors: out.instrumentErrors.length,
        ms: Date.now() - t0,
        file: path.relative(REPO, file),
      }));
    }
  })().catch(function (e) { console.error(e.stack); process.exitCode = 1; });
}

module.exports = { setLegFlags: setLegFlags, setRaiserFlags: setRaiserFlags, setProbeFlags: setProbeFlags, raiseCensus: raiseCensus };
