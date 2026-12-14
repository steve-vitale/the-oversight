// vetvoice-field-driver-b.js — arm sim-vetvoice-b paired corpus driver.
// Voice-only A/B: MODE=before VETVOICE=0, MODE=after default on; sole
// leg variable. Substrate pinned both legs (standing199-b after-leg).
// Recorders are pure reads: say capture (count + vetvoice marker +
// pinSays) and daily pinSnapshot/classifyPin reused by require from
// standing199-field-driver-b.js (no villageStandingTotal by recorder).
// Usage: substrate env + MODE=before VETVOICE=0 OUTDIR=perseed-vetvoice-b-before SEEDS=114501,... node scripts/vetvoice-field-driver-b.js
'use strict';
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');
const REPO = process.env.REPO || path.join(__dirname, '..');
const { loadGame, setupGame, runDays, quietLog } = require(path.join(REPO, 'scripts', 'sim-harness'));
const { competent } = require(path.join(REPO, 'scripts', 'policies', 'competent'));
const S199 = require(path.join(REPO, 'scripts', 'standing199-field-driver-b'));

const SEEDS = (process.env.SEEDS ? process.env.SEEDS.split(',').map(s => parseInt(s.trim(), 10)) : []).filter(Number.isFinite);
const DAYS = parseInt(process.env.DAYS || '150', 10) || 150;
const MODE = process.env.MODE || '';
const OUTDIR = process.env.OUTDIR || ('perseed-vetvoice-b-' + MODE);
const VETVOICE_RE = /blooded fighters (alive at once|the fifth draft)/; // all six shapes; 1-vet shape A says 'one of the two blooded fighters the fifth draft waits for' (instrument fix post-corpus, see evidence)
let ANCHOR = 'unknown';
try { ANCHOR = execSync('git rev-parse HEAD', { cwd: REPO }).toString().trim(); } catch (e) {}

function gday(Game) { try { return ((Game.state || {}).scholar || {}).day || 0; } catch (e) { return 0; } }

async function oneRun(seed) {
  const { Game } = await loadGame({ seed: seed, mode: 'vetvoice-' + MODE, fullTelemetry: false });
  const vetLines = [], pinSays = [], errors = [];
  let sayCount = 0;
  const origSay = Game.say;
  Game.say = function () {
    try {
      const arg = arguments.length ? arguments[0] : null;
      if (typeof arg === 'string') {
        sayCount++;
        if (VETVOICE_RE.test(arg)) vetLines.push({ day: gday(Game), line: String(arg).slice(0, 600) });
        if (S199.PIN_SAY_RE.test(arg) && pinSays.length < 600) pinSays.push({ day: gday(Game), line: String(arg).slice(0, 600) });
      }
    } catch (e) { errors.push('say-wrap: ' + String(e.message).slice(0, 80)); }
    return origSay.apply(this, arguments);
  };
  await setupGame(Game);
  const pinDaily = [];
  let lastSnapDay = -1;
  const wrapped = Object.assign({}, competent, {
    daily: function (Gm, ctx) {
      try { return competent.daily(Gm, ctx); } finally {
        try {
          const d = gday(Game);
          if (d !== lastSnapDay) {
            lastSnapDay = d;
            try { pinDaily.push(S199.pinSnapshot(Game)); } catch (e) { errors.push('pin-daily: ' + String(e.message).slice(0, 80)); }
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
  return {
    seed: seed, arm: 'vetvoice-b', mode: MODE, anchorCommit: ANCHOR,
    vetvoiceEnv: process.env.VETVOICE == null ? null : process.env.VETVOICE,
    policy: 'competent', days: result.days, gameDays: (st.scholar && st.scholar.day) || 0,
    endReason: result.endReason, won: !!Game.won, over: !!Game.over,
    villageLost: !!Game.villageLost, scaleRank: scaleRank,
    maxWave: result.maxWaveUnlocked || 1, unlockedWave: unlocked, standing: standing,
    peakWave: Game._standingPeakWave ? Game._standingPeakWave() : null,
    sayCount: sayCount, vetLines: vetLines, pinSays: pinSays, pinDaily: pinDaily,
    deaths: deaths, instrumentErrors: errors,
  };
}

if (require.main === module) (async function () {
  const stop = (m) => { console.error('VETVOICE-B STOP: ' + m); process.exit(2); };
  if (['before', 'after'].indexOf(MODE) < 0) stop('MODE must be before or after');
  for (const f of ['VETREENGAGE', 'PARTYSIZE4', 'FLEEREPAIR2', 'FIGHTALLY2', 'SENSEEXPED',
    'SPEARGATE', 'BOWOPEN', 'PARTYSTART', 'TIERSTRIKE', 'GEARACCESS', 'HOLDERLAUNCH']) {
    if (process.env[f] !== '1') stop(f + '=1 required on BOTH legs (substrate)');
  }
  if (MODE === 'before' && process.env.VETVOICE !== '0') stop('MODE=before requires VETVOICE=0 exactly');
  if (MODE === 'after' && process.env.VETVOICE != null) stop('MODE=after requires VETVOICE unset (default on)');
  if (!SEEDS.length) stop('SEEDS required');
  const outDir = path.join(REPO, 'evidence', '2026-12-05', OUTDIR);
  fs.mkdirSync(outDir, { recursive: true });
  for (const seed of SEEDS) {
    const file = path.join(outDir, 'vetvoice-b-s' + seed + '-field.json');
    if (fs.existsSync(file)) { console.error('VETVOICE-B STOP: refusing to overwrite ' + file); process.exit(3); }
  }
  for (const seed of SEEDS) {
    const out = await oneRun(seed);
    const file = path.join(outDir, 'vetvoice-b-s' + seed + '-field.json');
    fs.writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
    console.log(JSON.stringify({
      seed: out.seed, mode: out.mode, days: out.days, gameDays: out.gameDays,
      endReason: out.endReason, won: out.won, villageLost: out.villageLost,
      maxWave: out.maxWave, standing: out.standing, scaleRank: out.scaleRank,
      sayCount: out.sayCount, vetLines: out.vetLines.length,
      pinDays: out.pinDaily.filter(x => x.pinKind).length,
      vetBoundPinDays: out.pinDaily.filter(x => x.pinKind === 'defer5' && x.rd5 && (x.rd5.short || []).includes('veterans')).length,
      deaths: out.deaths.length, errors: out.instrumentErrors.length,
      file: path.relative(REPO, file),
    }));
  }
})().catch(function (e) { console.error(e.stack); process.exitCode = 1; });

module.exports = { oneRun: oneRun, VETVOICE_RE: VETVOICE_RE };
