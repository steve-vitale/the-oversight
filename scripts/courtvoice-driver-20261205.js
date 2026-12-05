// courtvoice-driver-20261205.js — court-silence voice paired corpus
// (arm sim-courtvoice-a, run fleshout-20261205T0715Z). Copy-extended
// from courtshape-driver. LEG=off: COURT_ANSWER=0 COURTVOICE=0.
// LEG=on: COURT_ANSWER=0 COURTVOICE unset (default-ON proof).
// LEG=answered: COURT_ANSWER=1 (host default) COURTVOICE unset.
// COUNTER_ANSWER=1 + TALK/PARTYSTART/TIERSTRIKE pinned ALL legs.
// Daily court-state census + rosterAlive, record-only wraps, court
// say bucket + voice-line capture (marker 'still waiting' + court
// name). Refuses overwrite.
// Usage: LEG=on SEEDS=150801,... DAYS=150 node scripts/courtvoice-driver-20261205.js
'use strict';
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');
const REPO = process.env.REPO || path.join(__dirname, '..');
const { loadGame, setupGame, runDays, quietLog } = require(path.join(REPO, 'scripts', 'sim-harness'));
const { competent } = require(path.join(REPO, 'scripts', 'policies', 'competent'));
const TB = require(path.join(REPO, 'scripts', 'tributebar-driver-20261204'));

let SEEDS = [], DAYS = 150, ANCHOR = 'unknown', outDir = null, LEG = 'off';
function setFlags(leg) {
  process.env.COMPETENT_TALK = '1';
  process.env.PARTYSTART = '1';
  process.env.TIERSTRIKE = '1';
  process.env.COUNTER_ANSWER = '1';
  delete process.env.RAISER_SEAT;
  delete process.env.ANSWERMAIL_DRIVE;
  process.env.COURT_ANSWER = leg === 'answered' ? '1' : '0';
  delete process.env.COURT_SHAPE;
  if (leg === 'off') process.env.COURTVOICE = '0';
  else delete process.env.COURTVOICE;
}
if (require.main === module) {
  LEG = process.env.LEG || 'off';
  if (LEG !== 'off' && LEG !== 'on' && LEG !== 'answered') { console.error('COURTVOICE STOP: LEG off|on|answered'); process.exit(2); }
  SEEDS = (process.env.SEEDS ? process.env.SEEDS.split(',').map(s => parseInt(s.trim(), 10)) : []).filter(Number.isFinite);
  DAYS = parseInt(process.env.DAYS || '150', 10) || 150;
  if (!SEEDS.length) { console.error('COURTVOICE STOP: SEEDS required.'); process.exit(2); }
  setFlags(LEG);
  try { ANCHOR = execSync('git rev-parse HEAD', { cwd: REPO }).toString().trim().slice(0, 12); } catch (e) {}
  outDir = path.join(REPO, 'evidence', '2026-12-05', 'perseed-courtvoice-a');
  fs.mkdirSync(outDir, { recursive: true });
  for (const seed of SEEDS) {
    const f = path.join(outDir, 'courtvoice-' + LEG + '-s' + seed + '.json');
    if (fs.existsSync(f)) { console.error('COURTVOICE STOP: refusing overwrite ' + f); process.exit(3); }
  }
}
function gday(G) { try { return ((G.state || {}).scholar || {}).day || 0; } catch (e) { return 0; } }
function census(G) {
  const snap = TB.census(G);
  try { snap.exiled = !!((G.state || {}).scholar || {}).exiled; } catch (e) { snap.exiled = null; }
  try {
    snap.rosterAlive = (((G.state || {}).village || {}).roster || []).filter(id => {
      if (!id || id === G.villagerId) return false;
      const p = G.getPerson(id);
      return !!(p && !p.dead && p.name);
    }).length;
  } catch (e) { snap.rosterAlive = null; }
  return snap;
}

async function oneRun(seed, leg) {
  const { Game } = await loadGame({ seed, mode: 'competent-courtvoice-' + leg, fullTelemetry: false });
  const says = [], voiceLines = [], errors = [], calls = {};
  let sayCount = 0;
  const origSay = Game.say;
  Game.say = function () {
    try {
      const a = arguments[0];
      if (typeof a === 'string') {
        sayCount++;
        if (/still waiting/.test(a) && /First Court|Iron Court|The Binding|Founding Council|The Charter/.test(a) && voiceLines.length < 400)
          voiceLines.push({ day: gday(Game), line: a.slice(0, 600) });
        if (/first court|iron court|founding council|the binding|the charter|speakers from|national|polity|realm came apart|shared granary opens|opens the granary|court sits at Haven|no speaker to hold|holds the room|word and promises instead|war-pact is sworn|refuse the scale|gift talks|takes the food|walk away from|can't cover the sweetener|won't bow|they'll TAKE/i.test(a) && says.length < 400)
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
    seed, leg, arm: 'courtvoice', anchorCommit: ANCHOR,
    flags: { talk: '1', partystart: '1', tierstrike: '1', counterAnswer: '1', raiserSeat: null, answermail: null, courtAnswer: leg === 'answered' ? '1' : '0', courtShape: null, courtVoice: leg === 'off' ? '0' : null },
    days: result.days, gameDays: gday(Game), endReason: result.endReason,
    won: !!Game.won, over: !!Game.over, villageLost: !!Game.villageLost,
    maxWave: result.maxWaveUnlocked || 1,
    tableWaiting: !!st.tableWaiting, tableDone: !!((st.prog || {}).tableDone),
    daily, calls, says, voiceLines, sayCount, deaths, instrumentErrors: errors,
  };
}
if (require.main === module) {
  (async () => {
    for (const seed of SEEDS) {
      const t0 = Date.now();
      const out = await oneRun(seed, LEG);
      const f = path.join(outDir, 'courtvoice-' + LEG + '-s' + seed + '.json');
      fs.writeFileSync(f, JSON.stringify(out, null, 2) + '\n');
      const last = out.daily[out.daily.length - 1] || {};
      console.log(JSON.stringify({ seed, leg: LEG, days: out.days, end: out.endReason, won: out.won, maxWave: out.maxWave,
        rank: last.scaleRank, pendingNational: last.pendingNational,
        staged: out.calls.stageNationalBeat.length, answers: out.calls.answerNationalChoice.length, voice: out.voiceLines.length,
        deaths: out.deaths.length, errors: out.instrumentErrors.length, ms: Date.now() - t0 }));
    }
  })().catch(e => { console.error(e.stack); process.exitCode = 1; });
}
module.exports = { census, setFlags, oneRun };
