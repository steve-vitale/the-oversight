// counterflip-driver-20261204.js — enriched COUNTER_ANSWER flip re-judge driver
// (arm sim-counterflip-a, run fleshout-20261205T0215Z). Copy of stallprobe driver.
// The talkpair driver (competent verbatim, 150d death-aware,
// secondlink + talkturn + counterclose instruments) with three
// extensions for the confirm: (1) explicit substrate env on BOTH
// legs — PARTYSTART=1 (default-on substrate, stated), RAISER_SEAT
// deleted (not this arm's test); (2) #2809 say-wrap fix —
// negotiation-specific counter pattern instead of bare 'counter'
// (which matched kitchen counter + combat counter-tactic and
// flooded the 200-line cap), counter lines kept in their own
// counterSays bucket so they cannot be crowded out; (3) corpus
// under evidence/2026-12-04/perseed-counterflip-a/.
// Capture fix vs stallprobe copy: bare 'table is set' dropped from
// COUNTER_SAY_RE + linkSays — staging line also carries won't bow /
// they'll TAKE; galactic 'THE TABLE IS SET' invitation carries neither.
// Two legs, identical seeds; ONLY difference is COUNTER_ANSWER:
//   COUNTERFLIP_MODE=paired   -> COMPETENT_TALK=1 + COUNTER_ANSWER=1
//   COUNTERFLIP_MODE=talkonly -> COMPETENT_TALK=1, COUNTER_ANSWER=0 (explicit off:
//   leg means the same before/after any default flip)
// PARTYSTART=1 + TIERSTRIKE=1 pinned both legs (current defaults).
// Refuses to overwrite an existing per-seed file.
// Usage:
//   DAYS=150 SEEDS=150261,150270,150274,150501,... RUN=counterflip COUNTERFLIP_MODE=paired node scripts/counterflip-driver-20261204.js
'use strict';
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');
const REPO = process.env.REPO || path.join(__dirname, '..');
const { loadGame, setupGame, runDays, quietLog } = require(path.join(REPO, 'scripts', 'sim-harness'));
const { competent } = require(path.join(REPO, 'scripts', 'policies', 'competent'));
const INST = require(path.join(REPO, 'scripts', 'secondlink-instrument-20261110'));
const TDRV = require(path.join(REPO, 'scripts', 'talkturn-driver-20261110'));
const CINST = require(path.join(REPO, 'scripts', 'counterclose-instrument-20261110'));

let SEEDS = [];
let DAYS = 150;
let RUN = 'counterflip';
let MODE = 'paired';
let ANCHOR = 'unknown';
let outDir = null;
// Answer-line capture (blank #4): every answerCounter path + staging,
// negotiation-specific, NO bare 'counter' (#2809 flooding).
const COUNTER_SAY_RE = /won't bow|they'll TAKE|counter-offer|pending counter|sweeten|gift talks|takes the food|walk away from|take .*'s terms|can't cover the sweetener/i;

// Both legs hold conversations (COMPETENT_TALK=1). Only the counter
// answer differs, set explicitly per leg.
function setPairFlags(mode) {
  process.env.COMPETENT_TALK = '1';
  process.env.PARTYSTART = '1';
  process.env.TIERSTRIKE = '1';
  delete process.env.RAISER_SEAT;
  if (mode === 'paired') process.env.COUNTER_ANSWER = '1';
  else process.env.COUNTER_ANSWER = '0';
}

if (require.main === module) {
  SEEDS = (process.env.SEEDS ? process.env.SEEDS.split(',').map(function (s) { return parseInt(s.trim(), 10); }) : []).filter(Number.isFinite);
  DAYS = parseInt(process.env.DAYS || '150', 10) || 150;
  RUN = process.env.RUN || 'counterflip';
  MODE = (process.env.COUNTERFLIP_MODE || 'paired').toLowerCase();
  if (!SEEDS.length) { console.error('COUNTERFLIP STOP: SEEDS required.'); process.exit(2); }
  if (MODE !== 'paired' && MODE !== 'talkonly') { console.error('COUNTERFLIP STOP: COUNTERFLIP_MODE must be paired|talkonly.'); process.exit(2); }
  setPairFlags(MODE);
  try { ANCHOR = execSync('git rev-parse HEAD', { cwd: REPO }).toString().trim().slice(0, 12); } catch (e) {}
  outDir = path.join(REPO, 'evidence', '2026-12-04', 'perseed-counterflip-a');
  fs.mkdirSync(outDir, { recursive: true });
  for (const seed of SEEDS) {
    const file = path.join(outDir, 'counterflip-s' + seed + '-' + RUN + '-' + MODE + '.json');
    if (fs.existsSync(file)) { console.error('COUNTERFLIP STOP: refusing to overwrite ' + file); process.exit(3); }
  }
}

function gday(Game) { try { return ((Game.state || {}).scholar || {}).day || 0; } catch (e) { return 0; } }

async function oneRun(seed) {
  const policy = competent;
  const { Game } = await loadGame({ seed: seed, mode: 'competent-counterflip', fullTelemetry: false });
  const linkSays = [];
  const counterSays = [];
  let sayCount = 0;
  const errors = [];
  try {
    const origSay = Game.say;
    Game.say = function () {
      try {
        const arg = arguments.length ? arguments[0] : null;
        if (typeof arg === 'string') {
          sayCount++;
          if (COUNTER_SAY_RE.test(arg) && counterSays.length < 100) counterSays.push({ day: gday(Game), line: String(arg).slice(0, 600) });
          if (/link|bond|raise|polity|realm|season|tribute|trust|standing|sweeten/i.test(arg) && linkSays.length < 200) linkSays.push({ day: gday(Game), line: String(arg).slice(0, 600) });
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
  let lastSnapDay = -1;
  let lastCtx = null;
  const wrapped = Object.assign({}, policy, {
    daily: function (Gm, ctx) {
      lastCtx = ctx;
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
    seed: seed, arm: 'counterflip', run: RUN, mode: MODE,
    talkFlag: '1', counterFlag: MODE === 'paired' ? '1' : '0', partystartFlag: '1', tierstrikeFlag: '1', raiserSeatFlag: null, anchorCommit: ANCHOR,
    days: result.days, gameDays: (st.scholar && st.scholar.day) || 0,
    endReason: result.endReason, won: !!Game.won, over: !!Game.over,
    villageLost: !!Game.villageLost, scaleRank: scaleRank,
    maxWave: result.maxWaveUnlocked || 1, unlockedWave: unlocked, standing: standing,
    linkTotal: linkTotal,
    linkSays: linkSays, counterSays: counterSays, sayCount: sayCount,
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
      const file = path.join(outDir, 'counterflip-s' + seed + '-' + RUN + '-' + MODE + '.json');
      fs.writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
      const last = (out.daily && out.daily[out.daily.length - 1]) || {};
      console.log(JSON.stringify({
        seed: out.seed, mode: out.mode, days: out.days, endReason: out.endReason, won: out.won,
        maxWave: out.maxWave, standing: out.standing, scaleRank: out.scaleRank,
        links: out.linkTotal != null ? out.linkTotal : null,
        bondEvents: out.bondEvents ? out.bondEvents.length : null,
        stageCalls: out.stageCalls ? out.stageCalls.length : null,
        snapshots: out.daily ? out.daily.length : null,
        counterAnswers: out.counter.answers ? out.counter.answers.length : null,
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

module.exports = { setPairFlags: setPairFlags, COUNTER_SAY_RE: COUNTER_SAY_RE };

