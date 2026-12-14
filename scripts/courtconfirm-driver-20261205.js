// courtconfirm-driver-20261205.js — COURT_ANSWER confirm
// (arm sim-courtconfirm-a, run fleshout-20261205T0415Z). LEG=census:
// COURT_ANSWER=0 explicit. LEG=armed: COURT_ANSWER=1 +
// COURT_SHAPE=feast explicit (post-courtshape-flip default lead is host;
// corpus armed leg ran shape-unset pre-flip = feast). COUNTER_ANSWER=1
// pinned BOTH legs (default ON since 41a728df1, substrate explicit). Daily court-state snapshot (tributebar census
// reused + exiled), record-only wraps, anchored court say bucket.
// Refuses overwrite.
// Usage: LEG=census SEEDS=150421,... DAYS=150 node scripts/courtconfirm-driver-20261205.js
'use strict';
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');
const REPO = process.env.REPO || path.join(__dirname, '..');
const { loadGame, setupGame, runDays, quietLog } = require(path.join(REPO, 'scripts', 'sim-harness'));
const { competent } = require(path.join(REPO, 'scripts', 'policies', 'competent'));
const TB = require(path.join(REPO, 'scripts', 'tributebar-driver-20261204'));

let SEEDS = [], DAYS = 150, ANCHOR = 'unknown', outDir = null, LEG = 'census';
function setFlags(leg) {
  process.env.COMPETENT_TALK = '1';
  process.env.PARTYSTART = '1';
  process.env.TIERSTRIKE = '1';
  process.env.COUNTER_ANSWER = '1';
  delete process.env.RAISER_SEAT;
  delete process.env.ANSWERMAIL_DRIVE;
  process.env.COURT_ANSWER = leg === 'armed' ? '1' : '0';
  if (leg === 'armed') process.env.COURT_SHAPE = 'feast'; else delete process.env.COURT_SHAPE;
}
if (require.main === module) {
  LEG = process.env.LEG || 'census';
  if (LEG !== 'census' && LEG !== 'armed') { console.error('COURTCONFIRM STOP: LEG census|armed'); process.exit(2); }
  SEEDS = (process.env.SEEDS ? process.env.SEEDS.split(',').map(s => parseInt(s.trim(), 10)) : []).filter(Number.isFinite);
  DAYS = parseInt(process.env.DAYS || '150', 10) || 150;
  if (!SEEDS.length) { console.error('COURTCONFIRM STOP: SEEDS required.'); process.exit(2); }
  setFlags(LEG);
  try { ANCHOR = execSync('git rev-parse HEAD', { cwd: REPO }).toString().trim().slice(0, 12); } catch (e) {}
  outDir = path.join(REPO, 'evidence', '2026-12-05', 'perseed-courtconfirm-a');
  fs.mkdirSync(outDir, { recursive: true });
  for (const seed of SEEDS) {
    const f = path.join(outDir, 'courtconfirm-' + LEG + '-s' + seed + '.json');
    if (fs.existsSync(f)) { console.error('COURTCONFIRM STOP: refusing overwrite ' + f); process.exit(3); }
  }
}
function gday(G) { try { return ((G.state || {}).scholar || {}).day || 0; } catch (e) { return 0; } }
function census(G) {
  const snap = TB.census(G);
  try { snap.exiled = !!((G.state || {}).scholar || {}).exiled; } catch (e) { snap.exiled = null; }
  return snap;
}

async function oneRun(seed, leg) {
  const { Game } = await loadGame({ seed, mode: 'competent-courtconfirm-' + leg, fullTelemetry: false });
  const says = [], errors = [], calls = {};
  let sayCount = 0;
  const origSay = Game.say;
  Game.say = function () {
    try {
      const a = arguments[0];
      if (typeof a === 'string') {
        sayCount++;
        if (/first court|iron court|founding council|the binding|the charter|speakers from|national|polity|realm came apart|shared granary opens|opens the granary|war-pact is sworn|refuse the scale|gift talks|takes the food|walk away from|can't cover the sweetener|won't bow|they'll TAKE/i.test(a) && says.length < 400)
          says.push({ day: gday(Game), line: a.slice(0, 600) });
      }
    } catch (e) { errors.push('say: ' + String(e.message).slice(0, 80)); }
    return origSay.apply(this, arguments);
  };
  const WRAP = ['stageNationalBeat', 'answerNationalChoice', 'answerCounter', 'proposeLink', 'tendLink', 'answerAccord', 'answerGlobalChoice'];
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
  let lastDay = -1;
  const wrapped = Object.assign({}, competent, {
    daily: function (Gm, ctx) {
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
    seed, leg, arm: 'courtconfirm', anchorCommit: ANCHOR,
    flags: { talk: '1', partystart: '1', tierstrike: '1', counterAnswer: '1', raiserSeat: null, answermail: null, courtAnswer: leg === 'armed' ? '1' : '0' },
    days: result.days, gameDays: gday(Game), endReason: result.endReason,
    won: !!Game.won, over: !!Game.over, villageLost: !!Game.villageLost,
    maxWave: result.maxWaveUnlocked || 1,
    tableWaiting: !!st.tableWaiting, tableDone: !!((st.prog || {}).tableDone),
    daily, calls, says, sayCount, deaths, instrumentErrors: errors,
  };
}
if (require.main === module) {
  (async () => {
    for (const seed of SEEDS) {
      const t0 = Date.now();
      const out = await oneRun(seed, LEG);
      const f = path.join(outDir, 'courtconfirm-' + LEG + '-s' + seed + '.json');
      fs.writeFileSync(f, JSON.stringify(out, null, 2) + '\n');
      const last = out.daily[out.daily.length - 1] || {};
      console.log(JSON.stringify({ seed, leg: LEG, days: out.days, end: out.endReason, won: out.won, maxWave: out.maxWave,
        rank: last.scaleRank, pendingNational: last.pendingNational,
        staged: out.calls.stageNationalBeat.length, answers: out.calls.answerNationalChoice.length,
        deaths: out.deaths.length, errors: out.instrumentErrors.length, ms: Date.now() - t0 }));
    }
  })().catch(e => { console.error(e.stack); process.exitCode = 1; });
}
module.exports = { census, setFlags, oneRun };
