// gearvoice-field-driver-b.js — arm sim-gearvoice-b paired corpus
// driver (copy-extend of defervoice-field-driver-b.js). Voice-only
// A/B: MODE=before GEARVOICE=0 (gear voice off,
// master behavior exactly), MODE=after default on; sole leg
// variable. Substrate pinned both legs (vetvoice-b / standing199-b
// after-leg, disclosed in prereg). Recorders are pure reads: say
// capture (count + both voice markers + pinSays) and daily
// snapshot = standing199 pinSnapshot reused by require, extended
// with rd4/defer4/defer5 + gear pure reads (no villageStandingTotal by
// recorder).
// Usage: substrate env + MODE=before GEARVOICE=0 OUTDIR=perseed-gearvoice-b-before SEEDS=121501,... node scripts/gearvoice-field-driver-b.js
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
const OUTDIR = process.env.OUTDIR || ('perseed-gearvoice-b-' + MODE);
const GEAR_RE = /: "[^"]*(off the armory pile|handed me the|into the armory|still sitting in the armory|lying with)/i; // every gearvoice shape (proof-pinned)
const VET_RE = /blooded fighters (alive at once|the fifth draft)/;
const PIN_SAY_RE = /fifth draft|fourth draft|bread alone|blood your fighters|armor the village|put weapons in hands|learn their tricks|carry a weapon|next act is/i;
let ANCHOR = 'unknown';
try { ANCHOR = execSync('git rev-parse HEAD', { cwd: REPO }).toString().trim(); } catch (e) {}

function gday(Game) { try { return ((Game.state || {}).scholar || {}).day || 0; } catch (e) { return 0; } }

// Daily snapshot: standing199 pinSnapshot (pure reads) extended
// with defer4 state. Pure reads only; identical both legs.
function snap(Game) {
  const x = S199.pinSnapshot(Game);
  try {
    const rd4 = Game.waveUnlockReady ? Game.waveUnlockReady(4) : null;
    x.rd4 = rd4 ? { ready: !!rd4.ready, armored: rd4.armored | 0, armed: rd4.armed | 0,
      tricks: rd4.tricks | 0, veterans: rd4.veterans | 0, short: (rd4.short || []).slice(),
      demand: rd4.demand || null } : null;
    const d4 = Game.standingDeferral ? Game.standingDeferral(4) : null;
    const d5 = Game.standingDeferral ? Game.standingDeferral(5) : null;
    x.defer4 = !!(d4 && d4.deferred);
    x.defer5 = !!(d5 && d5.deferred);
    x.vet4Ids = Game.livingVeteranIds ? (Game.livingVeteranIds(4) || []) : [];
  } catch (e) { x.rd4 = null; x.defer4 = false; x.defer5 = false; x.vet4Ids = []; }
  // Gear snapshot: pure reads (armory tier>1, equipped tier>1
  // holders, haven-corpse tier>1). Identical both legs (bar C).
  try {
    const defs = Game.data.items || [];
    const defOf = (id) => defs.find(d => d.id === id) || null;
    const idOf = (it) => (it && (it.itemId || it.id)) || it;
    const isTier = (id) => { const d = defOf(id); return !!(d && d.weapon && ((d.tier || d.lootTier || 1)) > 1); };
    let armoryTier = 0;
    try { const st = Game.stashState ? Game.stashState() : null;
      for (const e of ((st && st.weapons) || [])) if (isTier(idOf(e))) armoryTier += (e.units || 1);
    } catch (e) {}
    let holders = 0;
    const roster = ((Game.state.village || {}).roster) || [];
    for (const id of roster) {
      if (id === Game.villagerId) continue;
      let p = null; try { p = Game.getPerson(id); } catch (e) {}
      if (!p || p.dead) continue;
      const eq = p.equipped || {};
      if ((eq.melee && isTier(eq.melee.itemId)) || (eq.ranged && isTier(eq.ranged.itemId))) holders++;
    }
    let corpseTier = 0;
    const v = Game.state.village || {};
    const hx = (v.px != null ? v.px : 4), hy = (v.py != null ? v.py : 4);
    for (const c of ((Game.corpses ? Game.corpses() : []) || [])) {
      if (!c || c.buried || !c.node || c.node.x !== hx || c.node.y !== hy) continue;
      if (Game.corpseIsPerson && !Game.corpseIsPerson(c)) continue;
      for (const it of (c.items || [])) if (isTier(idOf(it))) corpseTier++;
    }
    x.gear = { armoryTier: armoryTier, holders: holders, corpseTier: corpseTier };
  } catch (e) { x.gear = null; }
  return x;
}

async function oneRun(seed) {
  const { Game } = await loadGame({ seed: seed, mode: 'gearvoice-' + MODE, fullTelemetry: false });
  const gearLines = [], vetLines = [], pinSays = [], gearSuspects = [], errors = [];
  let sayCount = 0;
  const origSay = Game.say;
  Game.say = function () {
    try {
      const arg = arguments.length ? arguments[0] : null;
      if (typeof arg === 'string') {
        sayCount++;
        if (GEAR_RE.test(arg)) gearLines.push({ day: gday(Game), line: String(arg).slice(0, 600) });
        else if (/(armory|lying with|handed me)/.test(arg) && gearSuspects.length < 60)
          gearSuspects.push({ day: gday(Game), line: String(arg).slice(0, 600) });
        if (VET_RE.test(arg)) vetLines.push({ day: gday(Game), line: String(arg).slice(0, 600) });
        if (PIN_SAY_RE.test(arg) && pinSays.length < 600) pinSays.push({ day: gday(Game), line: String(arg).slice(0, 600) });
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
            try { pinDaily.push(snap(Game)); } catch (e) { errors.push('pin-daily: ' + String(e.message).slice(0, 80)); }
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
    seed: seed, arm: 'gearvoice-b', mode: MODE, anchorCommit: ANCHOR,
    gearvoiceEnv: process.env.GEARVOICE == null ? null : process.env.GEARVOICE,
    policy: 'competent', days: result.days, gameDays: (st.scholar && st.scholar.day) || 0,
    endReason: result.endReason, won: !!Game.won, over: !!Game.over,
    villageLost: !!Game.villageLost, scaleRank: scaleRank,
    maxWave: result.maxWaveUnlocked || 1, unlockedWave: unlocked, standing: standing,
    peakWave: Game._standingPeakWave ? Game._standingPeakWave() : null,
    sayCount: sayCount, gearLines: gearLines, gearSuspects: gearSuspects, vetLines: vetLines,
    pinSays: pinSays, pinDaily: pinDaily,
    deaths: deaths, instrumentErrors: errors,
  };
}

if (require.main === module) (async function () {
  const stop = (m) => { console.error('GEARVOICE-B STOP: ' + m); process.exit(2); };
  if (['before', 'after'].indexOf(MODE) < 0) stop('MODE must be before or after');
  for (const f of ['VETREENGAGE', 'PARTYSIZE4', 'FLEEREPAIR2', 'FIGHTALLY2', 'SENSEEXPED',
    'SPEARGATE', 'BOWOPEN', 'PARTYSTART', 'TIERSTRIKE', 'GEARACCESS', 'HOLDERLAUNCH']) {
    if (process.env[f] !== '1') stop(f + '=1 required on BOTH legs (substrate)');
  }
  if (process.env.VETVOICE != null) stop('VETVOICE must be unset on BOTH legs');
  if (process.env.DEFERVOICE != null) stop('DEFERVOICE must be unset on BOTH legs');
  if (MODE === 'before' && process.env.GEARVOICE !== '0') stop('MODE=before requires GEARVOICE=0 exactly');
  if (MODE === 'after' && process.env.GEARVOICE != null) stop('MODE=after requires GEARVOICE unset (default on)');
  if (!SEEDS.length) stop('SEEDS required');
  const outDir = path.join(REPO, 'evidence', '2026-12-05', OUTDIR);
  fs.mkdirSync(outDir, { recursive: true });
  for (const seed of SEEDS) {
    const file = path.join(outDir, 'gearvoice-b-s' + seed + '-field.json');
    if (fs.existsSync(file)) { console.error('GEARVOICE-B STOP: refusing to overwrite ' + file); process.exit(3); }
  }
  for (const seed of SEEDS) {
    const out = await oneRun(seed);
    const file = path.join(outDir, 'gearvoice-b-s' + seed + '-field.json');
    fs.writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
    console.log(JSON.stringify({
      seed: out.seed, mode: out.mode, days: out.days, gameDays: out.gameDays,
      endReason: out.endReason, won: out.won, villageLost: out.villageLost,
      maxWave: out.maxWave, standing: out.standing, scaleRank: out.scaleRank,
      sayCount: out.sayCount, gearLines: out.gearLines.length, vetLines: out.vetLines.length,
      defer4PinDays: out.pinDaily.filter(x => x.defer4 && x.rd4 && (x.rd4.short || []).includes('veterans')).length,
      defer5VetPinDays: out.pinDaily.filter(x => x.pinKind === 'defer5' && x.rd5 && (x.rd5.short || []).includes('veterans')).length,
      deaths: out.deaths.length, errors: out.instrumentErrors.length,
      file: path.relative(REPO, file),
    }));
  }
})().catch(function (e) { console.error(e.stack); process.exitCode = 1; });

module.exports = { oneRun: oneRun, GEAR_RE: GEAR_RE, VET_RE: VET_RE, snap: snap };
