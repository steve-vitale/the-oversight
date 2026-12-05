// defer4probe-field-driver-b.js — arm sim-defer4probe-b DIAG
// corpus driver (copy-extend of defervoice-field-driver-b.js).
// Single leg, DEFERVOICE default ON (voice observation). Policy
// by SUBSTRATE=socialite|linkfeast|scaleclimb (prereg frozen).
// All defervoice substrate flags + TAKESEAT_B + VETVOICE must be
// UNSET (default game; those flags strengthen combat and
// suppress the pin). Snapshot = defervoice snap reused by
// require (pure reads, no villageStandingTotal by recorder).
// Usage: SUBSTRATE=socialite OUTDIR=perseed-defer4probe-b-socialite
//   SEEDS=115001,... node scripts/defer4probe-field-driver-b.js
'use strict';
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');
const REPO = process.env.REPO || path.join(__dirname, '..');
const { loadGame, setupGame, runDays, quietLog } = require(path.join(REPO, 'scripts', 'sim-harness'));
const DV = require(path.join(REPO, 'scripts', 'defervoice-field-driver-b'));

const POLICIES = {
  socialite: () => require(path.join(REPO, 'scripts', 'policies', 'socialite')).socialite,
  linkfeast: () => require(path.join(REPO, 'scripts', 'policies', 'competent-linkfeast-b')).linkfeast,
  scaleclimb: () => require(path.join(REPO, 'scripts', 'policies', 'competent-scaleclimb-b')).scaleclimbPolicy,
};
const UNSET_REQUIRED = ['DEFERVOICE', 'VETVOICE', 'TAKESEAT_B',
  'VETREENGAGE', 'PARTYSIZE4', 'FLEEREPAIR2', 'FIGHTALLY2', 'SENSEEXPED',
  'SPEARGATE', 'BOWOPEN', 'PARTYSTART', 'TIERSTRIKE', 'GEARACCESS', 'HOLDERLAUNCH'];

const SEEDS = (process.env.SEEDS ? process.env.SEEDS.split(',').map(s => parseInt(s.trim(), 10)) : []).filter(Number.isFinite);
const DAYS = parseInt(process.env.DAYS || '150', 10) || 150;
const SUBSTRATE = process.env.SUBSTRATE || '';
const OUTDIR = process.env.OUTDIR || ('perseed-defer4probe-b-' + SUBSTRATE);
let ANCHOR = 'unknown';
try { ANCHOR = execSync('git rev-parse HEAD', { cwd: REPO }).toString().trim(); } catch (e) {}

function gday(Game) { try { return ((Game.state || {}).scholar || {}).day || 0; } catch (e) { return 0; } }

// Pin-day predicate (prereg, defervoice definition): defer4
// deferred AND veterans among the short bars.
function isPinDay(x) {
  return !!(x && x.defer4 && x.rd4 && (x.rd4.short || []).includes('veterans'));
}

async function oneRun(seed, policy) {
  const { Game } = await loadGame({ seed: seed, mode: 'defer4probe-' + SUBSTRATE, fullTelemetry: false });
  const deferLines = [], vetLines = [], pinSays = [], errors = [];
  let sayCount = 0;
  const origSay = Game.say;
  Game.say = function () {
    try {
      const arg = arguments.length ? arguments[0] : null;
      if (typeof arg === 'string') {
        sayCount++;
        if (DV.DEFER_RE.test(arg)) deferLines.push({ day: gday(Game), line: String(arg).slice(0, 600) });
        if (DV.VET_RE.test(arg)) vetLines.push({ day: gday(Game), line: String(arg).slice(0, 600) });
        if (pinSays.length < 600 && /fifth draft|fourth draft|bread alone|blood your fighters|armor the village|put weapons in hands|learn their tricks|carry a weapon|next act is/i.test(arg)) {
          pinSays.push({ day: gday(Game), line: String(arg).slice(0, 600) });
        }
      }
    } catch (e) { errors.push('say-wrap: ' + String(e.message).slice(0, 80)); }
    return origSay.apply(this, arguments);
  };
  await setupGame(Game);
  const pinDaily = [];
  let lastSnapDay = -1;
  const wrapped = Object.assign({}, policy, {
    daily: function (Gm, ctx) {
      try { return policy.daily(Gm, ctx); } finally {
        try {
          const d = gday(Game);
          if (d !== lastSnapDay) {
            lastSnapDay = d;
            try { pinDaily.push(DV.snap(Game)); } catch (e) { errors.push('pin-daily: ' + String(e.message).slice(0, 80)); }
          }
        } catch (e) { errors.push('snapshot: ' + String(e.message).slice(0, 80)); }
      }
    },
  });
  let result = null;
  await quietLog(async function () { result = await runDays(Game, wrapped, { days: DAYS, sampleEvery: 1 }); });
  const st = Game.state || {};
  let scaleRank = null, unlocked = null, standing = null;
  try { scaleRank = Game.scaleRank ? Game.scaleRank() : null; } catch (e) { errors.push('scaleRank: ' + e.message); }
  try { unlocked = Game.unlockedWave ? Game.unlockedWave() : null; } catch (e) { errors.push('unlockedWave: ' + e.message); }
  try { standing = Game.villageStandingTotal ? Game.villageStandingTotal() : null; } catch (e) {}
  const deaths = ((result && result.samples && result.samples.deaths) || []).map(d => ({
    day: d.day, kind: d.kind || null, who: d.who || null, cause: d.cause || null, player: !!d.player,
  }));
  const firstRaw100 = pinDaily.find(x => (x.raw | 0) >= 100);
  const firstVet = pinDaily.find(x => x.rd4 && (x.rd4.veterans | 0) > 0);
  return {
    seed: seed, arm: 'defer4probe-b', substrate: SUBSTRATE, anchorCommit: ANCHOR,
    policy: SUBSTRATE, days: result.days, gameDays: (st.scholar && st.scholar.day) || 0,
    endReason: result.endReason, won: !!Game.won, over: !!Game.over,
    villageLost: !!Game.villageLost, scaleRank: scaleRank,
    maxWave: result.maxWaveUnlocked || 1, unlockedWave: unlocked, standing: standing,
    peakWave: Game._standingPeakWave ? Game._standingPeakWave() : null,
    sayCount: sayCount, deferLines: deferLines, vetLines: vetLines,
    pinSays: pinSays, pinDaily: pinDaily,
    defer4PinDays: pinDaily.filter(isPinDay).length,
    gated99Days: pinDaily.filter(x => x.gated === 99).length,
    firstRaw100Day: firstRaw100 ? firstRaw100.day : null,
    firstVetDay: firstVet ? firstVet.day : null,
    deaths: deaths, instrumentErrors: errors,
  };
}

if (require.main === module) (async function () {
  const stop = (m) => { console.error('DEFER4PROBE-B STOP: ' + m); process.exit(2); };
  if (!POLICIES[SUBSTRATE]) stop('SUBSTRATE must be socialite|linkfeast|scaleclimb');
  for (const f of UNSET_REQUIRED) {
    if (process.env[f] != null) stop(f + ' must be UNSET (prereg env pins)');
  }
  if (!SEEDS.length) stop('SEEDS required');
  const policy = POLICIES[SUBSTRATE]();
  if (!policy || typeof policy.daily !== 'function') stop('policy ' + SUBSTRATE + ' has no daily');
  const outDir = path.join(REPO, 'evidence', '2026-12-05', OUTDIR);
  fs.mkdirSync(outDir, { recursive: true });
  for (const seed of SEEDS) {
    const file = path.join(outDir, 'defer4probe-b-' + SUBSTRATE + '-s' + seed + '-field.json');
    if (fs.existsSync(file)) { console.error('DEFER4PROBE-B STOP: refusing to overwrite ' + file); process.exit(3); }
  }
  for (const seed of SEEDS) {
    const out = await oneRun(seed, policy);
    const file = path.join(outDir, 'defer4probe-b-' + SUBSTRATE + '-s' + seed + '-field.json');
    fs.writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
    console.log(JSON.stringify({
      seed: out.seed, substrate: SUBSTRATE, days: out.days, gameDays: out.gameDays,
      endReason: out.endReason, won: out.won, villageLost: out.villageLost,
      maxWave: out.maxWave, standing: out.standing, scaleRank: out.scaleRank,
      defer4PinDays: out.defer4PinDays, gated99Days: out.gated99Days,
      firstRaw100Day: out.firstRaw100Day, firstVetDay: out.firstVetDay,
      deferLines: out.deferLines.length, vetLines: out.vetLines.length,
      deaths: out.deaths.length, errors: out.instrumentErrors.length,
      file: path.relative(REPO, file),
    }));
  }
})().catch(function (e) { console.error(e.stack); process.exitCode = 1; });

module.exports = { oneRun: oneRun, isPinDay: isPinDay, POLICIES: POLICIES, UNSET_REQUIRED: UNSET_REQUIRED };
