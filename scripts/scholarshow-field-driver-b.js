// scholarshow-field-driver-b.js — arm sim-scholarshow-b
// scholar broadcast show-prize reachability diag (clone-adapt
// of scholarprize-field-driver-b.js + prizeorder orderEvents).
// MODE=plain minimal capture vs MODE=instrumented record-only
// gate wrappers, SAME env both legs; identity proves instrument
// neutrality. Substrate = stayrepeat prereg section 3 exactly:
// VETREENGAGE/PARTYSIZE4/FLEEREPAIR2/FIGHTALLY2/SENSEEXPED/
// SPEARGATE/BOWOPEN/TIERSTRIKE/PARTYSTART/GEARACCESS/
// HOLDERLAUNCH=1, LEADSHIELD=0, FLEESTAY=narrow;
// CORPSEGEAR/GRANTVOICE/PRIZEORDER/BROADCASTGRANT/GEARVOICE/
// SITVERB/COURT_ANSWER/STAYVOICE/STAYSEVERITY/STAYREPEAT unset
// (default ON / default-on-inside-narrow). Gate wrappers: pure
// recorders, no RNG draws, no state writes. Conjunct funnel:
// scheduled -> cast pulled -> entered -> summons-vs-show ->
// outcome -> prize flag -> gift roll reached/pass/fail ->
// pool-null/vault-shy -> granted -> voiced. 35%-roll
// attribution is logical (apWackyGift call presence inside
// _showEnd/_showVillagerEnd context), never RNG peeking.
// Usage: substrate env + MODE=plain|instrumented
// OUTDIR=perseed-scholarshow-b-<mode> SEEDS=125101,... DAYS=120
// node scripts/scholarshow-field-driver-b.js
'use strict';
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');
const REPO = process.env.REPO || path.join(__dirname, '..');
const { loadGame, setupGame, runDays, quietLog } = require(path.join(REPO, 'scripts', 'sim-harness'));
const { competent } = require(path.join(REPO, 'scripts', 'policies', 'competent'));

const SEEDS = (process.env.SEEDS ? process.env.SEEDS.split(',').map(s => parseInt(s.trim(), 10)) : []).filter(Number.isFinite);
const DAYS = parseInt(process.env.DAYS || '120', 10) || 120;
const MODE = process.env.MODE || '';
const OUTDIR = process.env.OUTDIR || ('perseed-scholarshow-b-' + MODE);
const GRANT_RE = /: "[^"]*(I won the|They sent me the|The System sent me the|A viewer sent me the|off the body\.|The package held the|They handed me the)/;
const ANNOUNCE_RE = /(presses something humming into|A viewer sends .* a gift:|You take the spear|You take a spear|Knife in hand|vault was feeling shy)/;
let ANCHOR = 'unknown';
try { ANCHOR = execSync('git rev-parse HEAD', { cwd: REPO }).toString().trim(); } catch (e) {}

function gday(Game) { try { return ((Game.state || {}).scholar || {}).day || 0; } catch (e) { return 0; } }
const normWho = (Game, who) => who === 'player' ? 'player'
  : who === 'together' ? 'together'
  : (who && who === Game.villagerId) ? 'player' : 'villager';

async function oneRun(seed) {
  const { Game } = await loadGame({ seed: seed, mode: 'scholarshow-' + MODE, fullTelemetry: false });
  const errors = [], grantLines = [], grantLedger = [], tvLines = [], gateEvents = [];
  const orderEvents = [];
  let sayCount = 0, seq = 0;
  const ctxStack = [];
  let curEnd = null; // collector while inside _showEnd/_showVillagerEnd
  const origSay = Game.say;
  Game.say = function () {
    try {
      const arg = arguments.length ? arguments[0] : null;
      if (typeof arg === 'string') {
        sayCount++; seq++;
        if (GRANT_RE.test(arg) || ANNOUNCE_RE.test(arg))
          orderEvents.push({ seq: seq, day: gday(Game), kind: GRANT_RE.test(arg) ? 'voice' : 'announce', via: 'say', line: String(arg).slice(0, 600) });
        if (GRANT_RE.test(arg)) grantLines.push({ day: gday(Game), line: String(arg).slice(0, 600) });
        if (arg.includes('📺') && tvLines.length < 900)
          tvLines.push({ day: gday(Game), line: String(arg).slice(0, 600) });
      }
    } catch (e) { errors.push('say-wrap: ' + String(e.message).slice(0, 80)); }
    return origSay.apply(this, arguments);
  };
  // sysSay is a harness no-op; wrap record-only (both legs) so
  // announcement/show narration is captured for sense-test.
  let sysSayCount = 0;
  const origSysSay = Game.sysSay;
  if (typeof origSysSay === 'function') Game.sysSay = function () {
    try {
      const arg = arguments.length ? arguments[0] : null;
      if (typeof arg === 'string') {
        sysSayCount++; seq++;
        if (ANNOUNCE_RE.test(arg))
          orderEvents.push({ seq: seq, day: gday(Game), kind: 'announce', via: 'sysSay', line: String(arg).slice(0, 600) });
        if (curEnd) curEnd.sysLines.push(String(arg).slice(0, 600));
        if (arg.includes('📺') && tvLines.length < 900)
          tvLines.push({ day: gday(Game), line: String(arg).slice(0, 600), sys: true });
      }
    } catch (e) { errors.push('sysSay-wrap: ' + String(e.message).slice(0, 80)); }
    return origSysSay.apply(this, arguments);
  };
  const ledger = (speakerId, itemId, source, sender) => {
    try {
      const def = (Game.data.items || []).find(d => d.id === itemId) || null;
      let speaker = null;
      try { speaker = Game.firstRef ? Game.firstRef(speakerId) : null; } catch (e) {}
      grantLedger.push({ day: gday(Game), speakerId: speakerId || null, speaker: speaker,
        item: itemId || null, itemName: def ? (def.name || def.id) : null,
        tierWeapon: !!(def && def.weapon && ((def.tier || def.lootTier || 1)) > 1), source: source,
        sender: sender || null, isScholar: speakerId === Game.villagerId });
    } catch (e) { errors.push('ledger: ' + String(e.message).slice(0, 80)); }
  };
  const instrumented = MODE === 'instrumented';
  const gate = (ev) => { if (instrumented) gateEvents.push(Object.assign({ day: gday(Game) }, ev)); };

  const origGrant = Game.alienLootGrant;
  if (typeof origGrant === 'function') Game.alienLootGrant = function (itemId, to, opts) {
    const r = origGrant.apply(this, arguments);
    try {
      if (r && opts && opts.voice) {
        ledger(opts.voice.speakerId, itemId, opts.voice.source, opts.voice.sender);
        if (curEnd && opts.voice.source === 'broadcast')
          curEnd.grants.push({ item: itemId, via: 'alienLootGrant', speakerId: opts.voice.speakerId });
      }
    } catch (e) {}
    return r;
  };
  const origKillLoot = Game.villagerKillLoot;
  if (typeof origKillLoot === 'function') Game.villagerKillLoot = function (vid, mdef) {
    const dropId = origKillLoot.apply(this, arguments);
    try { if (dropId) ledger(vid, dropId, 'kill'); } catch (e) {}
    return dropId;
  };
  const origApGrant = Game.apGrantItem;
  if (typeof origApGrant === 'function') Game.apGrantItem = function (itemId, voiceSource, voiceSender) {
    const r = origApGrant.apply(this, arguments);
    try {
      if (r && voiceSource) ledger(Game.villagerId, itemId, voiceSource, voiceSender);
      if (curEnd && voiceSource === 'broadcast')
        curEnd.grants.push({ item: itemId, via: 'apGrantItem', speakerId: Game.villagerId });
    } catch (e) {}
    return r;
  };
  const origChoose = Game.contestChoose;
  if (typeof origChoose === 'function') Game.contestChoose = function (idx) {
    let gw = null, pre = null;
    try {
      const ac = (Game.state || {}).activeContest;
      const phase = ac && ac.phases && ac.phases[ac.phaseIdx || 0];
      const choice = phase && phase.choices && phase.choices[idx];
      if (choice && choice.do && choice.do.grantWeapon && !ac.arenaSuspended) gw = choice.do.grantWeapon;
      if (instrumented && ac && (ac.kind === 'show' || ac.kind === 'summons')) {
        pre = { kind: 'choose', acKind: ac.kind, who: normWho(Game, ac.participant),
          participant: ac.participant || null, showId: ac.showId || null,
          phaseIdx: ac.phaseIdx || 0, idx: idx,
          choices: ((phase && phase.choices) || []).map(c => ({
            label: c.label || null, next: c.next || null,
            prize: !!(c.do && c.do.prize) })),
          chosen: choice ? { label: choice.label || null, next: choice.next || null,
            prize: !!(choice.do && choice.do.prize) } : null };
      }
    } catch (e) {}
    const r = origChoose.apply(this, arguments);
    try {
      if (gw && !(r && r.blocked)) ledger(Game.villagerId, gw, 'arena');
      if (pre) { pre.blocked = !!(r && r.blocked);
        pre.outcome = (r && r.outcome) || null; gate(pre); }
    } catch (e) {}
    return r;
  };

  if (instrumented) {
    const showIds = new Set((Game.showPool ? Game.showPool() : []).map(s => s.id));
    const origTick = Game.contestTick;
    if (typeof origTick === 'function') Game.contestTick = function () {
      const r = origTick.apply(this, arguments);
      try {
        if (r && r.id) gate({ kind: 'scheduled', id: r.id,
          cat: r.id === '__summons' ? 'summons' : showIds.has(r.id) ? 'show' : 'contest' });
      } catch (e) {}
      return r;
    };
    const origCast = Game.showCastPull;
    if (typeof origCast === 'function') Game.showCastPull = function () {
      const r = origCast.apply(this, arguments);
      try { if (r) gate({ kind: 'cast', who: normWho(Game, r.who),
        participant: r.who || null, why: r.why || null }); } catch (e) {}
      return r;
    };
    const origFireShow = Game.fireShow;
    if (typeof origFireShow === 'function') Game.fireShow = function (show) {
      const r = origFireShow.apply(this, arguments);
      try {
        const ac = (Game.state || {}).activeContest;
        gate({ kind: 'fireShow', showId: (show && show.id) || (ac && ac.showId) || null,
          who: ac ? normWho(Game, ac.participant) : null,
          participant: ac ? (ac.participant || null) : null,
          entered: !!ac });
      } catch (e) {}
      return r;
    };
    const origSummons = Game.fireRatingsSummons;
    if (typeof origSummons === 'function') Game.fireRatingsSummons = function () {
      const r = origSummons.apply(this, arguments);
      try { gate({ kind: 'fireSummons', entered: !!r }); } catch (e) {}
      return r;
    };
    const origResolve = Game.showResolveVillager;
    if (typeof origResolve === 'function') Game.showResolveVillager = function (pid, show, opts) {
      const r = origResolve.apply(this, arguments);
      try { if (curEnd) { curEnd.resolveOutcome = r && r.outcome;
        curEnd.resolveScore = r && r.score; } } catch (e) {}
      return r;
    };
    const origWacky = Game.apWackyGift;
    if (typeof origWacky === 'function') Game.apWackyGift = function (tier) {
      const r = origWacky.apply(this, arguments);
      try {
        const rec = { ctx: ctxStack[ctxStack.length - 1] || null, tier: tier || 1,
          giftId: r ? r.id : null, giftName: r ? (r.name || r.id) : null,
          lootTier: r ? (r.lootTier || r.tier || 1) : null };
        gate(Object.assign({ kind: 'wackyGift' }, rec));
        if (curEnd) curEnd.wacky.push(rec);
      } catch (e) {}
      return r;
    };
    const origVoice = Game._gearVoice;
    if (typeof origVoice === 'function') Game._gearVoice = function (kind, ctx) {
      const r = origVoice.apply(this, arguments);
      try {
        if (kind === 'grant') {
          const rec = { source: (ctx && ctx.source) || null,
            item: (ctx && ctx.itemId) || null,
            speakerId: (ctx && ctx.speakerId) || null, fired: !!r };
          gate(Object.assign({ kind: 'gearVoiceGrant' }, rec));
          if (curEnd && rec.source === 'broadcast') curEnd.voice.push(rec);
        }
      } catch (e) {}
      return r;
    };
    const origShowEnd = Game._showEnd;
    if (typeof origShowEnd === 'function') Game._showEnd = function (ac, outcome, prize) {
      const collector = { wacky: [], grants: [], voice: [], sysLines: [] };
      const prev = curEnd; curEnd = collector; ctxStack.push('showEnd');
      let r;
      try { r = origShowEnd.apply(this, arguments); }
      finally { ctxStack.pop(); curEnd = prev; }
      try {
        gate({ kind: 'showEnd', acKind: ac && ac.kind, who: normWho(Game, ac && ac.participant),
          participant: (ac && ac.participant) || null, showId: (ac && ac.showId) || null,
          outcome: outcome || null, prizeFlag: !!prize,
          vaultShy: collector.sysLines.some(l => /vault was feeling shy/.test(l)),
          sysLines: collector.sysLines,
          wacky: collector.wacky, grants: collector.grants, voice: collector.voice });
      } catch (e) {}
      return r;
    };
    const origVillEnd = Game._showVillagerEnd;
    if (typeof origVillEnd === 'function') Game._showVillagerEnd = function (ac) {
      const collector = { wacky: [], grants: [], voice: [], sysLines: [],
        resolveOutcome: null, resolveScore: null };
      const prev = curEnd; curEnd = collector; ctxStack.push('villagerEnd');
      let r;
      try { r = origVillEnd.apply(this, arguments); }
      finally { ctxStack.pop(); curEnd = prev; }
      try {
        gate({ kind: 'villagerEnd', who: 'villager',
          participant: (ac && ac.participant) || null, showId: (ac && ac.showId) || null,
          outcome: collector.resolveOutcome, score: collector.resolveScore,
          vaultShy: collector.sysLines.some(l => /vault was feeling shy/.test(l)),
          sysLines: collector.sysLines,
          wacky: collector.wacky, grants: collector.grants, voice: collector.voice });
      } catch (e) {}
      return r;
    };
  }

  await setupGame(Game);
  let result = null;
  await quietLog(async function () { result = await runDays(Game, competent, { days: DAYS, sampleEvery: 1 }); });
  const st = Game.state || {};
  let scaleRank = null, unlocked = null, standing = null;
  try { scaleRank = Game.scaleRank ? Game.scaleRank() : null; } catch (e) { errors.push('scaleRank: ' + e.message); }
  try { unlocked = Game.unlockedWave ? Game.unlockedWave() : null; } catch (e) { errors.push('unlockedWave: ' + e.message); }
  try { standing = Game.villageStandingTotal ? Game.villageStandingTotal() : null; } catch (e) {}
  const deaths = ((result && result.samples && result.samples.deaths) || []).map(d => ({
    day: d.day, kind: d.kind || null, who: d.who || null, cause: d.cause || null, player: !!d.player,
  }));
  return {
    seed: seed, arm: 'scholarshow-b', mode: MODE, anchorCommit: ANCHOR,
    corpsegearEnv: process.env.CORPSEGEAR == null ? null : process.env.CORPSEGEAR,
    grantvoiceEnv: process.env.GRANTVOICE == null ? null : process.env.GRANTVOICE,
    broadcastgrantEnv: process.env.BROADCASTGRANT == null ? null : process.env.BROADCASTGRANT,
    prizeorderEnv: process.env.PRIZEORDER == null ? null : process.env.PRIZEORDER,
    fleestayEnv: process.env.FLEESTAY == null ? null : process.env.FLEESTAY,
    stayvoiceEnv: process.env.STAYVOICE == null ? null : process.env.STAYVOICE,
    stayseverityEnv: process.env.STAYSEVERITY == null ? null : process.env.STAYSEVERITY,
    stayrepeatEnv: process.env.STAYREPEAT == null ? null : process.env.STAYREPEAT,
    gearvoiceEnv: process.env.GEARVOICE == null ? null : process.env.GEARVOICE,
    sitverbEnv: process.env.SITVERB == null ? null : process.env.SITVERB,
    courtAnswerEnv: process.env.COURT_ANSWER == null ? null : process.env.COURT_ANSWER,
    gearaccessEnv: process.env.GEARACCESS == null ? null : process.env.GEARACCESS,
    holderlaunchEnv: process.env.HOLDERLAUNCH == null ? null : process.env.HOLDERLAUNCH,
    leadshieldEnv: process.env.LEADSHIELD == null ? null : process.env.LEADSHIELD,
    policy: 'competent', days: result.days, gameDays: (st.scholar && st.scholar.day) || 0,
    endReason: result.endReason, won: !!Game.won, over: !!Game.over,
    villageLost: !!Game.villageLost, scaleRank: scaleRank,
    maxWave: result.maxWaveUnlocked || 1, unlockedWave: unlocked, standing: standing,
    peakWave: Game._standingPeakWave ? Game._standingPeakWave() : null,
    sayCount: sayCount, sysSayCount: sysSayCount, orderEvents: orderEvents, grantLines: grantLines, grantLedger: grantLedger,
    tvLines: tvLines, gateEvents: gateEvents,
    deaths: deaths, instrumentErrors: errors,
  };
}

if (require.main === module) (async function () {
  const stop = (m) => { console.error('SCHOLARSHOW-B STOP: ' + m); process.exit(2); };
  if (['plain', 'instrumented'].indexOf(MODE) < 0) stop('MODE must be plain or instrumented');
  for (const f of ['VETREENGAGE', 'PARTYSIZE4', 'FLEEREPAIR2', 'FIGHTALLY2', 'SENSEEXPED',
    'SPEARGATE', 'BOWOPEN', 'PARTYSTART', 'TIERSTRIKE', 'GEARACCESS', 'HOLDERLAUNCH']) {
    if (process.env[f] !== '1') stop(f + '=1 required on BOTH legs (substrate)');
  }
  if (process.env.LEADSHIELD !== '0') stop('LEADSHIELD=0 required on BOTH legs (substrate)');
  for (const f of ['VETVOICE', 'DEFERVOICE', 'GEARVOICE', 'GRANTVOICE', 'CORPSEGEAR',
    'BROADCASTGRANT', 'PRIZEORDER', 'SITVERB', 'COURT_ANSWER', 'COUNTER_ANSWER',
    'STAYVOICE', 'STAYSEVERITY', 'STAYREPEAT', 'REALARMOR',
    'CHAMPRESTRAINT', 'HYPOFLOOR', 'PINQUAD', 'ALLYSLOT3', 'DMGPIN',
    'FLEEGUARD', 'FLEEREPAIR3', 'DOORFLEE2', 'FIELDCAPDMG', 'RAGEFREE', 'FREESTRIKE']) {
    if (process.env[f] != null) stop(f + ' must be unset on BOTH legs (prereg)');
  }
  if (process.env.FLEESTAY !== 'narrow') stop('FLEESTAY=narrow required on BOTH legs (stayrepeat substrate)');
  if (DAYS !== 120) stop('DAYS must be 120 (prereg horizon)');
  if (!SEEDS.length) stop('SEEDS required');
  const outDir = path.join(REPO, 'evidence', '2026-12-05', OUTDIR);
  fs.mkdirSync(outDir, { recursive: true });
  for (const seed of SEEDS) {
    const file = path.join(outDir, 'scholarshow-b-s' + seed + '-field.json');
    if (fs.existsSync(file)) { console.error('SCHOLARSHOW-B STOP: refusing to overwrite ' + file); process.exit(3); }
  }
  for (const seed of SEEDS) {
    const out = await oneRun(seed);
    const file = path.join(outDir, 'scholarshow-b-s' + seed + '-field.json');
    fs.writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
    const ge = out.gateEvents || [];
    console.log(JSON.stringify({
      seed: out.seed, mode: out.mode, days: out.days, gameDays: out.gameDays,
      endReason: out.endReason, won: out.won, villageLost: out.villageLost,
      maxWave: out.maxWave, standing: out.standing, scaleRank: out.scaleRank,
      sayCount: out.sayCount, grantLines: out.grantLines.length,
      grantLedger: out.grantLedger.length,
      scholarPrizes: ge.filter(e => e.kind === 'showEnd' && e.who === 'player' && e.grants.length).length,
      scholarShows: ge.filter(e => e.kind === 'showEnd' && e.who === 'player' && e.acKind === 'show').length,
      villagerGifts: ge.filter(e => e.kind === 'villagerEnd' && e.grants.length).length,
      deaths: out.deaths.length, errors: out.instrumentErrors.length,
      file: path.relative(REPO, file),
    }));
  }
})().catch(function (e) { console.error(e.stack); process.exitCode = 1; });

module.exports = { oneRun: oneRun, GRANT_RE: GRANT_RE, ANNOUNCE_RE: ANNOUNCE_RE };
