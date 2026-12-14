// prizeorder-field-driver-b.js — arm sim-prizeorder-b
// paired corpus driver (clone of broadcastgrant-field-driver-b.js
// + scholarprize sysSay capture + ordered voice/announcement
// event stream). Voice/order A/B: MODE=before PRIZEORDER=0
// (exact old order+opener), MODE=after PRIZEORDER unset
// (default on); sole leg variable. CORPSEGEAR/GRANTVOICE/
// BROADCASTGRANT/GEARVOICE unset both legs (default ON),
// FLEESTAY=0 both legs. Substrate pinned both legs (prereg).
// Recorders are pure reads: say+sysSay capture with a unified
// sequence counter (orderEvents), grant ledger wrappers at
// voice-hooked sites incl. arena grantWeapon via contestChoose,
// daily pin+gear snapshot.
// Usage: substrate env + MODE=before PRIZEORDER=0
// OUTDIR=perseed-prizeorder-b-before SEEDS=124701,... DAYS=120
// node scripts/prizeorder-field-driver-b.js
'use strict';
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');
const REPO = process.env.REPO || path.join(__dirname, '..');
const { loadGame, setupGame, runDays, quietLog } = require(path.join(REPO, 'scripts', 'sim-harness'));
const { competent } = require(path.join(REPO, 'scripts', 'policies', 'competent'));
const S199 = require(path.join(REPO, 'scripts', 'standing199-field-driver-b'));

const SEEDS = (process.env.SEEDS ? process.env.SEEDS.split(',').map(s => parseInt(s.trim(), 10)) : []).filter(Number.isFinite);
const DAYS = parseInt(process.env.DAYS || '120', 10) || 120;
const MODE = process.env.MODE || '';
const OUTDIR = process.env.OUTDIR || ('perseed-prizeorder-b-' + MODE);
const GEAR_RE = /: "[^"]*(off the armory pile|handed me the|into the armory|still sitting in the armory|lying with|from beside|in my hands now|'s hands, the)/i; // every gearvoice shape incl corpse-take (proof-pinned)
const TAKE_RE = /: "[^"]*(from beside|in my hands now|'s hands, the)/i; // corpse-take shapes only
const GRANT_RE = /: "[^"]*(I won the|They sent me the|The System sent me the|A viewer sent me the|off the body\.|The package held the|They handed me the)/; // every grant shape opener incl PRIZEORDER (proof-pinned)
const ANNOUNCE_RE = /(presses something humming into|A viewer sends .* a gift:|You take the spear|You take a spear|Knife in hand)/; // scoped announcement lines (contest/scholar/villager/arena-note)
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
  const { Game } = await loadGame({ seed: seed, mode: 'prizeorder-' + MODE, fullTelemetry: false });
  const gearLines = [], takeLines = [], teleTakes = [], vetLines = [], pinSays = [], gearSuspects = [], errors = [], grantLines = [], grantLedger = [], grantSuspects = [];
  let sayCount = 0, sysSayCount = 0, seq = 0;
  const orderEvents = [], tvLines = [];
  const origSay = Game.say;
  Game.say = function () {
    try {
      const arg = arguments.length ? arguments[0] : null;
      if (typeof arg === 'string') {
        sayCount++; seq++;
        if (GRANT_RE.test(arg) || ANNOUNCE_RE.test(arg))
          orderEvents.push({ seq: seq, day: gday(Game), kind: GRANT_RE.test(arg) ? 'voice' : 'announce', via: 'say', line: String(arg).slice(0, 600) });
        if (arg.includes('📺') && tvLines.length < 900)
          tvLines.push({ day: gday(Game), line: String(arg).slice(0, 600) });
        if (GEAR_RE.test(arg)) gearLines.push({ day: gday(Game), line: String(arg).slice(0, 600) });
        if (TAKE_RE.test(arg)) takeLines.push({ day: gday(Game), line: String(arg).slice(0, 600) });
        if (GRANT_RE.test(arg)) grantLines.push({ day: gday(Game), line: String(arg).slice(0, 600) });
        else if (/(won the|sent me|package held|handed me)/.test(arg) && grantSuspects.length < 60)
          grantSuspects.push({ day: gday(Game), line: String(arg).slice(0, 600) });
        else if (/(armory|lying with|handed me)/.test(arg) && gearSuspects.length < 60)
          gearSuspects.push({ day: gday(Game), line: String(arg).slice(0, 600) });
        if (VET_RE.test(arg)) vetLines.push({ day: gday(Game), line: String(arg).slice(0, 600) });
        if (PIN_SAY_RE.test(arg) && pinSays.length < 600) pinSays.push({ day: gday(Game), line: String(arg).slice(0, 600) });
      }
    } catch (e) { errors.push('say-wrap: ' + String(e.message).slice(0, 80)); }
    return origSay.apply(this, arguments);
  };
  const origSysSay = Game.sysSay;
  if (typeof origSysSay === 'function') Game.sysSay = function () {
    try {
      const arg = arguments.length ? arguments[0] : null;
      if (typeof arg === 'string') {
        sysSayCount++; seq++;
        if (ANNOUNCE_RE.test(arg))
          orderEvents.push({ seq: seq, day: gday(Game), kind: 'announce', via: 'sysSay', line: String(arg).slice(0, 600) });
        if (arg.includes('📺') && tvLines.length < 900)
          tvLines.push({ day: gday(Game), line: String(arg).slice(0, 600), sys: true });
      }
    } catch (e) { errors.push('sysSay-wrap: ' + String(e.message).slice(0, 80)); }
    return origSysSay.apply(this, arguments);
  };
  const origTele = Game.tele;
  if (typeof origTele === 'function') Game.tele = function (kind, data) {
    try { if (kind === 'villager_gear' && data && data.via === 'corpse')
      teleTakes.push({ day: gday(Game), vid: data.vid || null, item: data.item || null }); } catch (e) {}
    return origTele.apply(this, arguments);
  };
  // Grant ledger: pure recorder wrapping the voice-hooked grant
  // sites only (both legs). Records day/speaker/item/source for
  // every grant the voice could fire on; truthfulness bar B joins
  // lines against this ledger.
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
  const origGrant = Game.alienLootGrant;
  if (typeof origGrant === 'function') Game.alienLootGrant = function (itemId, to, opts) {
    const r = origGrant.apply(this, arguments);
    try { if (r && opts && opts.voice) ledger(opts.voice.speakerId, itemId, opts.voice.source, opts.voice.sender); } catch (e) {}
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
    try { if (r && voiceSource) ledger(Game.villagerId, itemId, voiceSource, voiceSender); } catch (e) {}
    return r;
  };
  const origChoose = Game.contestChoose;
  if (typeof origChoose === 'function') Game.contestChoose = function (idx) {
    let gw = null;
    try {
      const ac = (Game.state || {}).activeContest;
      const phase = ac && ac.phases && ac.phases[ac.phaseIdx || 0];
      const choice = phase && phase.choices && phase.choices[idx];
      if (choice && choice.do && choice.do.grantWeapon && !ac.arenaSuspended) gw = choice.do.grantWeapon;
    } catch (e) {}
    const r = origChoose.apply(this, arguments);
    try { if (gw && !(r && r.blocked)) ledger(Game.villagerId, gw, 'arena'); } catch (e) {}
    return r;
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
    seed: seed, arm: 'prizeorder-b', mode: MODE, anchorCommit: ANCHOR,
    corpsegearEnv: process.env.CORPSEGEAR == null ? null : process.env.CORPSEGEAR,
    grantvoiceEnv: process.env.GRANTVOICE == null ? null : process.env.GRANTVOICE,
    broadcastgrantEnv: process.env.BROADCASTGRANT == null ? null : process.env.BROADCASTGRANT,
    prizeorderEnv: process.env.PRIZEORDER == null ? null : process.env.PRIZEORDER,
    fleestayEnv: process.env.FLEESTAY == null ? null : process.env.FLEESTAY,
    gearvoiceEnv: process.env.GEARVOICE == null ? null : process.env.GEARVOICE,
    policy: 'competent', days: result.days, gameDays: (st.scholar && st.scholar.day) || 0,
    endReason: result.endReason, won: !!Game.won, over: !!Game.over,
    villageLost: !!Game.villageLost, scaleRank: scaleRank,
    maxWave: result.maxWaveUnlocked || 1, unlockedWave: unlocked, standing: standing,
    peakWave: Game._standingPeakWave ? Game._standingPeakWave() : null,
    sayCount: sayCount, sysSayCount: sysSayCount, orderEvents: orderEvents, tvLines: tvLines, gearLines: gearLines, takeLines: takeLines, teleTakes: teleTakes, gearSuspects: gearSuspects, vetLines: vetLines,
    grantLines: grantLines, grantLedger: grantLedger, grantSuspects: grantSuspects,
    pinSays: pinSays, pinDaily: pinDaily,
    deaths: deaths, instrumentErrors: errors,
  };
}

if (require.main === module) (async function () {
  const stop = (m) => { console.error('PRIZEORDER-B STOP: ' + m); process.exit(2); };
  if (['before', 'after'].indexOf(MODE) < 0) stop('MODE must be before or after');
  for (const f of ['VETREENGAGE', 'PARTYSIZE4', 'FLEEREPAIR2', 'FIGHTALLY2', 'SENSEEXPED',
    'SPEARGATE', 'BOWOPEN', 'PARTYSTART', 'TIERSTRIKE', 'GEARACCESS', 'HOLDERLAUNCH']) {
    if (process.env[f] !== '1') stop(f + '=1 required on BOTH legs (substrate)');
  }
  if (process.env.LEADSHIELD !== '0') stop('LEADSHIELD=0 required on BOTH legs (substrate)');
  for (const f of ['VETVOICE', 'DEFERVOICE', 'GEARVOICE', 'GRANTVOICE', 'CORPSEGEAR', 'BROADCASTGRANT',
    'SITVERB', 'COURT_ANSWER', 'COUNTER_ANSWER', 'STAYVOICE', 'REALARMOR',
    'CHAMPRESTRAINT', 'HYPOFLOOR', 'PINQUAD', 'ALLYSLOT3', 'DMGPIN',
    'FLEEGUARD', 'FLEEREPAIR3', 'DOORFLEE2', 'FIELDCAPDMG', 'RAGEFREE', 'FREESTRIKE']) {
    if (process.env[f] != null) stop(f + ' must be unset on BOTH legs (prereg)');
  }
  if (process.env.FLEESTAY !== '0') stop('FLEESTAY=0 required on BOTH legs (default OFF settled)');
  if (MODE === 'before' && process.env.PRIZEORDER !== '0') stop('MODE=before requires PRIZEORDER=0 exactly');
  if (MODE === 'after' && process.env.PRIZEORDER != null) stop('MODE=after requires PRIZEORDER unset (default on)');
  if (DAYS !== 120) stop('DAYS must be 120 (prereg horizon)');
  if (!SEEDS.length) stop('SEEDS required');
  const outDir = path.join(REPO, 'evidence', '2026-12-05', OUTDIR);
  fs.mkdirSync(outDir, { recursive: true });
  for (const seed of SEEDS) {
    const file = path.join(outDir, 'prizeorder-b-s' + seed + '-field.json');
    if (fs.existsSync(file)) { console.error('PRIZEORDER-B STOP: refusing to overwrite ' + file); process.exit(3); }
  }
  for (const seed of SEEDS) {
    const out = await oneRun(seed);
    const file = path.join(outDir, 'prizeorder-b-s' + seed + '-field.json');
    fs.writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
    console.log(JSON.stringify({
      seed: out.seed, mode: out.mode, days: out.days, gameDays: out.gameDays,
      endReason: out.endReason, won: out.won, villageLost: out.villageLost,
      maxWave: out.maxWave, standing: out.standing, scaleRank: out.scaleRank,
      sayCount: out.sayCount, gearLines: out.gearLines.length, takeLines: out.takeLines.length, teleTakes: out.teleTakes.length, vetLines: out.vetLines.length, grantLines: out.grantLines.length, grantLedger: out.grantLedger.length,
      defer4PinDays: out.pinDaily.filter(x => x.defer4 && x.rd4 && (x.rd4.short || []).includes('veterans')).length,
      defer5VetPinDays: out.pinDaily.filter(x => x.pinKind === 'defer5' && x.rd5 && (x.rd5.short || []).includes('veterans')).length,
      deaths: out.deaths.length, errors: out.instrumentErrors.length,
      file: path.relative(REPO, file),
    }));
  }
})().catch(function (e) { console.error(e.stack); process.exitCode = 1; });

module.exports = { oneRun: oneRun, GEAR_RE: GEAR_RE, TAKE_RE: TAKE_RE, GRANT_RE: GRANT_RE, ANNOUNCE_RE: ANNOUNCE_RE, VET_RE: VET_RE, snap: snap };
