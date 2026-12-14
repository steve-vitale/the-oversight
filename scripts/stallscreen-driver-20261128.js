// stallscreen-driver-20261128.js — counter-stall SCREEN driver
// (arm sim-stallscreen-a, run fleshout-20261128T1615Z).
// The talkpair driver, reduced to its TALK-ONLY leg: competent policy
// verbatim, 150d death-aware horizon, secondlink recorder + talk-turn
// recorder + counterclose instrument, daily snapshots. Single leg by
// design — the screen measures the fresh-counter rate ON the
// PARTYSTART substrate under talk-only (COMPETENT_TALK=1,
// COUNTER_ANSWER unset); there is no paired leg and no counter
// answering here, so a staged counter stays pending and its stall
// class is observable. The #2809 say-wrap fix is deliberately NOT
// applied (capturing raise-ask lines is the confirm's need, not the
// screen's); the say-wrap regex is the talkpair one, unchanged.
// Per-seed JSON goes to evidence/2026-11-28/perseed-stallscreen-a/
// (sims write once, on purpose). Refuses to overwrite an existing
// per-seed file. Refuses any mode but talkonly.
// Usage:
//   DAYS=150 SEEDS=150257,150258 RUN=stallscreen node scripts/stallscreen-driver-20261128.js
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
let RUN = 'stallscreen';
let ANCHOR = 'unknown';
let outDir = null;

// Talk-only, always: COMPETENT_TALK=1, COUNTER_ANSWER unset, set
// explicitly so ambient env cannot leak a counter answer into the
// screen. No RAISER_SEAT (gone from competent.js since the
// counterconfirm-a revert).
function setTalkonlyFlags() {
  process.env.COMPETENT_TALK = '1';
  delete process.env.COUNTER_ANSWER;
}

if (require.main === module) {
  SEEDS = (process.env.SEEDS ? process.env.SEEDS.split(',').map(function (s) { return parseInt(s.trim(), 10); }) : []).filter(Number.isFinite);
  DAYS = parseInt(process.env.DAYS || '150', 10) || 150;
  RUN = process.env.RUN || 'stallscreen';
  if (!SEEDS.length) { console.error('STALLSCREEN STOP: SEEDS required.'); process.exit(2); }
  if (process.env.STALLSCREEN_MODE && process.env.STALLSCREEN_MODE.toLowerCase() !== 'talkonly') { console.error('STALLSCREEN STOP: this driver is talk-only; STALLSCREEN_MODE must be talkonly.'); process.exit(2); }
  setTalkonlyFlags();
  try { ANCHOR = execSync('git rev-parse HEAD', { cwd: REPO }).toString().trim().slice(0, 12); } catch (e) {}
  outDir = path.join(REPO, 'evidence', '2026-11-28', 'perseed-stallscreen-a');
  fs.mkdirSync(outDir, { recursive: true });
  for (const seed of SEEDS) {
    const file = path.join(outDir, 'stallscreen-s' + seed + '-' + RUN + '-talkonly.json');
    if (fs.existsSync(file)) { console.error('STALLSCREEN STOP: refusing to overwrite ' + file); process.exit(3); }
  }
}

function gday(Game) { try { return ((Game.state || {}).scholar || {}).day || 0; } catch (e) { return 0; } }

async function oneRun(seed) {
  const policy = competent;
  const { Game } = await loadGame({ seed: seed, mode: 'competent-stallscreen', fullTelemetry: false });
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
    seed: seed, arm: 'stallscreen', run: RUN, mode: 'talkonly',
    talkFlag: '1', counterFlag: null, anchorCommit: ANCHOR,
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
      const file = path.join(outDir, 'stallscreen-s' + seed + '-' + RUN + '-talkonly.json');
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

module.exports = { setTalkonlyFlags: setTalkonlyFlags };

