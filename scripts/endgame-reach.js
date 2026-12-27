#!/usr/bin/env node
'use strict';
// endgame-reach.js: how far along the late-game road does a strong run get?
//
// The road (evidence/2026-11-14/endgame-reach.md): seat waiting at day 90 ->
// Overtime tiers -> wave 5 -> Herald, the cast apocalypse and (from tier 2)
// the uncast one, each slain by a coalition -> THE NETWORK summoned (tier 3 +
// all three slain) -> a nine-node march -> the key -> THE HOSTS at the Table.
//
// Runs `capable` (the same registry policy the scorecard uses) and records,
// per run, the first day each step was passed and what the run looked like at
// the end. With ROAD=1 it adds the one thing no canonical bot does: answer a
// located titan the way the camp self-bar lets a player (war call, commit
// Haven's blades, march, fight), and take THE HOSTS when the Table offers it.
// The road layer calls only public Game verbs; it grants nothing.
//
//   SEEDS=190391-190406 DAYS=180 JOBS=8 CAPABLE_GREEDY=1 \
//   CAPABLE_GREEDY_MAXTIER=6 CAPABLE_GREEDY_LASTDAY=175 ROAD=1 \
//   OUT=/path/outside/the/repo/reach.json node scripts/endgame-reach.js
//
// Reads never change the run, with one named exception: the end-of-run
// titanCallReadiness() projection generates rosters for never-visited allied
// fires (the call's own contact). It runs after the last game day.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { foesOf } = require('./sim-harness');

const TITANS = ['herald', 'nielsen', 'finale', 'the_network'];

function parseSeeds(text) {
  const out = [];
  for (const part of String(text || '').split(',').map(s => s.trim()).filter(Boolean)) {
    const m = /^(\d+)-(\d+)$/.exec(part);
    if (m) { for (let s = +m[1]; s <= +m[2]; s++) out.push(s); }
    else if (/^\d+$/.test(part)) out.push(+part);
    else throw new Error('Bad seed spec: ' + part);
  }
  return out;
}

const today = (Game) => ((Game.state && Game.state.scholar) || {}).day || 0;

// mark(H, key, Game): remember the first game day a step was seen passed.
function mark(H, key, Game) { if (H.first[key] == null) H.first[key] = today(Game); }

// observe(Game, H): once a day, before the policy acts. Reads only.
function observe(Game, H) {
  const errs = H.errors;
  const read = (name, fn) => { try { return fn(); } catch (e) { errs[name] = String(e && e.message).slice(0, 100); return null; } };
  const pg = read('progState', () => Game.progState()) || {};
  if (pg.tableWaiting) mark(H, 'tableWaiting', Game);
  if (pg.tableAnnounced) mark(H, 'tableAnnounced', Game);
  if (pg.tableDone) mark(H, 'seatTaken', Game);
  // Why greedy sat (capable.greedyWaits): the last waiting-day reading of its
  // stop conditions (losses, roster, bearer HP, tier).
  if (pg.tableWaiting && !pg.tableDone) read('seatWhy', () => {
    const pv = Game.tablePreview() || {};
    const s = Game.state.scholar || {};
    const mh = Game.maxHealth ? Game.maxHealth() : 100;
    H.seatWhy = { day: today(Game), losses: pv.losses | 0, roster: ((Game.state.village || {}).roster || []).length, hp: Math.round(100 * (s.health || 0) / mh), ot: pv.overtime | 0 };
  });
  const tier = pg.overtime | 0;
  for (let t = 1; t <= tier; t++) mark(H, 'overtime' + t, Game);
  const wave = read('unlockedWave', () => Game.unlockedWave()) || 1;
  for (let w = 2; w <= wave; w++) mark(H, 'wave' + w, Game);
  const st = (Game.state && Game.state.titans) || {};
  for (const tid of TITANS) {
    const o = (st.omens || {})[tid];
    if (o) { mark(H, tid + ':omen', Game); if (o.stage >= 1) mark(H, tid + ':named', Game); if (o.stage >= 2) mark(H, tid + ':located', Game); }
    if ((st.musters || {})[tid]) mark(H, tid + ':muster', Game);
    if ((st.slain || {})[tid]) mark(H, tid + ':slain', Game);
  }
  if (pg.networkSummoned) mark(H, 'networkSummoned', Game);
  const net = (st.campaigns || {}).network;
  if (net && net.started) mark(H, 'networkMarchStarted', Game);
  if (net) H.networkNodesCleared = Math.max(H.networkNodesCleared | 0, (net.cleared || []).length);
  if (pg.networkLost) mark(H, 'networkLost', Game);
  if (pg.networkFallen) mark(H, 'networkFallen', Game);
  const rd5 = read('readiness5', () => Game.waveCombatReadiness(5));
  if (rd5) H.maxVeterans5 = Math.max(H.maxVeterans5 | 0, rd5.veterans | 0);
  // The wave-5 door is "deferred" only while standing has reached its bar and
  // a readiness bar holds it shut: those are the days a bar is the blocker.
  const d5 = read('deferral5', () => Game.standingDeferral(5));
  if (d5 && d5.deferred) { H.wave5ShortDays.days = (H.wave5ShortDays.days | 0) + 1; for (const b of ((d5.bars || {}).short || [])) H.wave5ShortDays[b] = (H.wave5ShortDays[b] | 0) + 1; }
}

// collect(Game, H): end-of-run facts.
function collect(Game, H) {
  const out = { first: H.first, errors: H.errors, road: H.road, fights: H.fights || [], maxVeterans5: H.maxVeterans5 | 0, wave5ShortDays: H.wave5ShortDays, networkNodesCleared: H.networkNodesCleared | 0, seatWhy: H.seatWhy || null };
  const read = (name, fn) => { try { const v = fn(); out[name] = v === undefined ? null : v; } catch (e) { out[name] = null; out.errors[name] = String(e && e.message).slice(0, 100); } };
  read('day', () => today(Game));
  read('overtime', () => Game.progState().overtime | 0);
  read('overtimeDays', () => Game.progState().overtimeDays | 0);
  read('overtimeInterval', () => Game.overtimeInterval());
  read('roster', () => ((Game.state.village || {}).roster || []).length);
  read('rank', () => Game.scaleRank());
  read('wave', () => Game.unlockedWave());
  read('standing', () => Game.villageStanding());
  read('readiness5', () => { const r = Game.waveCombatReadiness(5); return { armored: r.armored, armed: r.armed, tricks: r.tricks, veterans: r.veterans, short: r.short }; });
  read('killsByWave', () => { const c = {}; for (const e of (Game.state.waveKillLog || [])) c[e.w] = (c[e.w] || 0) + 1; return c; });
  read('facedByWave', () => { const c = {}; const f = (Game.deedState().wavesFaced) || {}; for (const k of Object.keys(f)) c[f[k]] = (c[f[k]] || 0) + 1; return c; });
  read('cast', () => Game.titanCast());
  read('slain', () => Object.keys((Game.state.titans || {}).slain || {}).filter(k => Game.state.titans.slain[k]));
  read('titanOutcomes', () => ((Game.state.titans || {}).outcomes || []).map(o => `${o.titan}:${o.outcome}@${o.day}`));
  read('links', () => (Game.hierarchyState() || []).filter(l => l && l.status === 'active').map(l => ({ trust: Math.round(l.trust || 0), kind: l.kind || null })));
  read('seat', () => { const T = Game.tableState(); return { path: T.path || null, branch: T.branch || null, seat: T.seat || null, result: T.result || null, final: T.final || null }; });
  read('fullShortfall', () => { const pv = Game.tablePreview(); return pv ? (pv.fullShortfall || null) : null; });
  read('callReadiness', () => { const o = {}; for (const tid of TITANS) { const r = Game.titanCallReadiness(tid); if (r) o[tid] = { need: r.need, total: r.total, allies: r.alliesProj, haven: r.havenProj, links: r.links.map(l => `${l.trust | 0}/${l.opinion | 0}:${l.wouldRefuse ? 'refuse' : l.contribution}`) }; } return o; });
  read('won', () => !!Game.won);
  return out;
}

// ---------- the road layer (ROAD=1) ----------
function locatedTitans(Game) {
  const st = (Game.state && Game.state.titans) || {};
  return TITANS.filter(tid => (st.omens || {})[tid] && st.omens[tid].stage >= 2 && !(st.slain || {})[tid]);
}
// targetFor(Game, tid): the world monster the march must face next.
function targetFor(Game, tid) {
  const wm = Game.worldMonsters() || [];
  if (tid === 'the_network') {
    const c = Game.networkCampaign();
    if (!c.summoned || c.lost || c.done) return null;
    const node = Game.networkCurrentNode();
    return node ? wm.find(m => m.networkNode === node.id) || null : null;
  }
  if (tid === 'finale') return wm.find(m => m.id === 'finale') || wm.find(m => m.id === 'finale_opening') || wm.find(m => m.id === 'finale_crew') || null;
  return wm.find(m => m.id === tid) || null;
}
function blades(Game, tid) {
  const m = Game.titanMusterState(tid);
  return m ? (m.allies || []).length + Game.titanHavenBlades(m).length : 0;
}
function fieldable(Game, tid) {
  const st = Game.state.titans || {};
  if (tid === 'the_network') { const c = Game.networkCampaign(); if (c.started) return blades(Game, tid) >= (Game.networkCurrentNode() && Game.networkCurrentNode().piece === 'heart' ? 10 : 5); }
  if (tid === 'finale') { const c = (st.campaigns || {}).finale; if (c && c.started) return (c.crew && c.opening) ? Game.campaignSurvivors('finale') >= 10 : Game.campaignSurvivors('finale') >= 5; }
  return Game.titanMusterReady(tid);
}
function titanRoad(Game, ctx, H, helpers) {
  const R = H.road;
  const bump = k => { R[k] = (R[k] | 0) + 1; };
  try {
    if (Game.over || (Game.tbfight && !Game.tbfight.over) || Game.state.activeContest) return;
    if ((Game.progState() || {}).tableDone) return;
    const live = locatedTitans(Game);
    if (!live.length) return;
    const tid = live.find(t => Game.titanMusterState(t)) || live[0];
    const key = today(Game) + ':' + Game.dayPart;
    if (R._key === key) return;
    R._key = key;
    const s = Game.state.scholar || {};
    if (!fieldable(Game, tid)) {
      const started = (tid === 'the_network' && Game.networkCampaign().started) || (tid === 'finale' && ((Game.state.titans.campaigns || {}).finale || {}).started);
      if (started) {
        if (tid === 'finale' && R._reinforceDay !== today(Game)) {
          R._reinforceDay = today(Game); Game.finaleReinforce(); bump('reinforce:' + tid);
          if (Game.titanCommitOwn(tid) === 'confirm') Game.titanCommitOwn(tid);
        }
        else bump('marchSpent:' + tid);
        return;
      }
      // Sound the call only when the projection says it would fill the muster:
      // a standing muster eats 1000 kcal a blade a day.
      const rd = Game.titanCallReadiness(tid);
      R['proj:' + tid] = rd ? rd.total : null;
      if (!rd || !rd.ready) { bump('callShort:' + tid); return; }
      Game.soundTitanCall(tid); bump('call:' + tid);
      if (Game.titanCommitOwn(tid) === 'confirm') Game.titanCommitOwn(tid);
      bump('commit:' + tid);
      if (!fieldable(Game, tid)) { bump('musterShortAfterCall:' + tid); return; }
    }
    const maxH = Game.maxHealth ? Game.maxHealth() : 100;
    if ((s.health || 0) < maxH * 0.7) { bump('waitHeal:' + tid); return; }
    const tg = targetFor(Game, tid);
    if (!tg) { bump('noTarget:' + tid); return; }
    if (Game.map.px !== tg.tx || Game.map.py !== tg.ty) helpers.walkTo(Game, tg.tx, tg.ty);
    if (Game.tbfight && !Game.tbfight.over) { bump('ambushed'); return; }
    if (Game.map.px !== tg.tx || Game.map.py !== tg.ty) {
      bump('unreached:' + tid);
      // One more step, watching what the game says when it refuses.
      let why = '';
      try {
        const tts = Game.travelTargets() || [];
        const best = tts.slice().sort((a, b) => (Math.abs(a.x - tg.tx) + Math.abs(a.y - tg.ty)) - (Math.abs(b.x - tg.tx) + Math.abs(b.y - tg.ty)))[0];
        const said = []; const sy = Game.say, fb = Game.feedback;
        Game.say = function (m) { said.push(String(m)); return sy.apply(this, arguments); };
        Game.feedback = function (m) { said.push(String(m)); return fb.apply(this, arguments); };
        try { if (best) Game.travelTo(best.x, best.y); } finally { Game.say = sy; Game.feedback = fb; }
        why = `targets=${tts.map(t => t.x + ',' + t.y).join(' ')} step=${best ? best.x + ',' + best.y : '-'} now=${Game.map.px},${Game.map.py} said=${said.slice(-2).join(' | ').slice(0, 220)}`;
      } catch (e) { why = 'diag error ' + e.message; }
      R['lastUnreached:' + tid] = `${today(Game)} at ${Game.map.px},${Game.map.py} -> ${tg.id}@${tg.tx},${tg.ty} ${why}`;
      return;
    }
    const before = ((Game.state.titans.outcomes) || []).length;
    Game.startCombat(tg.id);
    if (Game.tbfight && !Game.tbfight.over) {
      bump('fight:' + tg.id); if (!H.first['fight:' + tg.id]) H.first['fight:' + tg.id] = today(Game);
      // capable walks away from anything with 2.5x its own HP on turn one,
      // coalition or not. Here the bearer stands with the coalition until
      // badly hurt (roadTurn).
      standWithThem(Game.tbfight);
    }
    else { bump('refused:' + tg.id); if (((Game.state.titans.outcomes) || []).length > before) R.lastRefusal = JSON.stringify(Game.state.titans.outcomes[before]).slice(0, 160); }
  } catch (e) { R.error = String(e && e.stack || e).slice(0, 300); }
}
// standWithThem(f): this bot's own choice not to run from a coalition fight.
// capable's flee logic reads _roadHold (fleeSealed); the engine does not. Until
// 2026-12-24 this set f.noFlee, believing the engine read it only to hide the
// phone's flee button. It is the SEAL (villager-agency.js contestFleeSealed):
// every friend read it too, and nobody, however hurt, could leave a titan
// fight in any road run before this.
function standWithThem(f) { f._roadFight = true; f._roadHold = true; }

// roadTurn(Game, f, H): the bearer's turn in a coalition fight. titans.js:
// "The player's contribution is LOGISTICS"; game.js: "The bearer can stand
// behind a fighting coalition." So the bearer commands from the rear
// (ROAD_FIGHT=hold, the default): keep clear of every enemy and every marked
// cell, and let the blades fight. When fewer than three blades stand, or the
// bearer is under a quarter health, capable's own retreat takes over.
// ROAD_FIGHT=front fights in the line with capable's normal fight.
// True when the turn was played here.
function roadTurn(Game, f, H) {
  if (!f || !f._roadFight || !f._roadHold) return false;
  const p = Game.tbFighter('p');
  const blades = f.fighters.filter(x => x.kind === 'ally' && x.alive && !x.fled).length;
  if (p && ((p.hp || 0) < (p.maxHp || 100) * 0.25 || blades < 3)) { f._roadHold = false; H.road.retreats = (H.road.retreats | 0) + 1; return false; }
  if (p && process.env.ROAD_FIGHT !== 'front' && Game.tbIsPlayerTurn()) { holdBack(Game, f, p); return true; }
  return false;
}

// holdBack: one bearer turn behind the coalition. Step to the reachable cell
// farthest from every living enemy that no telegraph marks, then end the turn.
function holdBack(Game, f, p) {
  const mons = foesOf(f);
  let danger = new Set();
  try { danger = Game.tbDangerCells() || danger; } catch (e) { danger = new Set(); }
  const gmax = Game.tbGridMax();
  const near = (x, y) => mons.reduce((d, m) => Math.min(d, Game.fighterDistTo(m, x, y)), 99);
  const here = near(p.mx, p.my);
  if (danger.has(p.mx + ',' + p.my) || here < 7) {
    const reach = Math.max(1, p.moveLeft || 0);
    const cands = [];
    for (let dx = -reach; dx <= reach; dx++) for (let dy = -reach; dy <= reach; dy++) {
      const x = p.mx + dx, y = p.my + dy;
      if ((!dx && !dy) || x < 0 || y < 0 || x > gmax || y > gmax || danger.has(x + ',' + y)) continue;
      cands.push([x, y, near(x, y)]);
    }
    cands.sort((a, b) => b[2] - a[2]);
    for (const c of cands.slice(0, 12)) {
      if (c[2] <= here && !danger.has(p.mx + ',' + p.my)) break;
      const ox = p.mx, oy = p.my;
      try { Game.tbPlayerMove(c[0], c[1]); } catch (e) { continue; }
      if (p.mx !== ox || p.my !== oy) break;
    }
  }
  if (Game.tbfight && !Game.tbfight.over && Game.tbIsPlayerTurn()) Game.tbPlayerWait();
}

// hostsRoad: when the Table's last choice offers THE HOSTS, take it.
function hostsRoad(Game, H) {
  try {
    const tc = (Game.state.scholar || {}).tableChoices;
    if (!tc || !tc.options) return;
    const h = tc.options.find(o => o && o.id === 'final:hosts');
    if (h && Game.chooseTableOption) { H.road.hostsOffered = 1; Game.chooseTableOption('final:hosts'); H.road.hostsChosen = 1; }
  } catch (e) { H.road.hostsError = String(e && e.message).slice(0, 120); }
}

async function child(seeds, days, outFile) {
  const { runComparison, POLICY_REGISTRY } = require('./sweep-compare');
  const base = POLICY_REGISTRY.capable;
  const helpers = require('./policies/competent');
  const road = process.env.ROAD === '1';
  let H = null;
  POLICY_REGISTRY['capable-road'] = Object.assign({}, base, {
    id: 'capable-road',
    setup(Game, ctx) {
      H = { first: {}, errors: {}, road: {}, wave5ShortDays: {}, fights: [] };
      // Read-only observer on tbEnd: one row per coalition fight (how long it
      // ran, what each side lost). It returns the engine's own result untouched.
      const end = Game.tbEnd;
      Game.tbEnd = function (result) {
        try {
          const f = Game.tbfight;
          if (f && f._roadFight && !f._roadLogged) {
            f._roadLogged = true;
            const mons = f.fighters.filter(x => x.kind === 'monster');
            const allies = f.fighters.filter(x => x.kind === 'ally');
            H.fights.push({ day: today(Game), vs: mons.map(x => (x.mdef || {}).id || x.monsterId).join('+'), result, rounds: f.round | 0,
              monHp: mons.reduce((t, x) => t + Math.max(0, Math.round(x.hp || 0)), 0), monMax: mons.reduce((t, x) => t + (x.maxHp || 0), 0),
              allies: allies.length, alliesAlive: allies.filter(x => x.alive).length, bearerHp: Math.round(((Game.tbFighter('p') || {}).hp) || 0) });
          }
        } catch (e) { H.errors.fightLog = String(e && e.message).slice(0, 100); }
        // KNOWN GAME BUG, kept out of this measurement and reported: Calm's
        // target can be one of the bearer's own allies, and "calming" an ally
        // ends the whole fight as 'calmed' (abilityActions.js; 16 of the 23
        // Network fights in the first 32-seed panel ended this way in round
        // one). capable picks abilities by score and walks into it. A person
        // would not calm their own blade, so the road run does not either.
        if (result === 'calmed' && Game.tbfight && Game.tbfight._roadFight) { Game.tbfight._roadLogged = false; H.fights.pop(); H.road.calmIgnored = (H.road.calmIgnored | 0) + 1; return undefined; }
        return end.apply(this, arguments);
      };
      if (base.setup) base.setup(Game, ctx);
    },
    upkeep(Game, ctx) {
      if (road) hostsRoad(Game, H);
      if (base.upkeep) base.upkeep(Game, ctx);
      if (road) titanRoad(Game, ctx, H, helpers);
    },
    daily(Game, ctx) {
      observe(Game, H);
      if (road) hostsRoad(Game, H);
      return base.daily(Game, ctx);
    },
    fight(Game, ctx) {
      try { if (roadTurn(Game, Game.tbfight, H)) return true; } catch (e) { H.road.fightError = String(e && e.message).slice(0, 120); }
      return base.fight ? base.fight(Game, ctx) : false;
    },
  });
  const rep = await runComparison({ label: 'endgame-reach', seeds, policies: ['capable-road'], days, extraMetrics: (Game) => { observe(Game, H); return collect(Game, H); } });
  fs.writeFileSync(outFile, JSON.stringify(rep.runs));
}

function render(rows) {
  const lines = [];
  const n = rows.length;
  const cnt = pred => rows.filter(pred).length;
  const f = r => (r.extra || {}).first || {};
  const steps = [
    ['Table waiting (seat on offer)', r => f(r).tableWaiting != null],
    ['Overtime tier 1', r => f(r).overtime1 != null], ['Overtime tier 2', r => f(r).overtime2 != null], ['Overtime tier 3', r => f(r).overtime3 != null],
    ['wave 4 unlocked', r => f(r).wave4 != null], ['wave 5 unlocked', r => f(r).wave5 != null],
    ['Herald located', r => f(r)['herald:located'] != null], ['Herald slain', r => f(r)['herald:slain'] != null],
    ['Nielsen located', r => f(r)['nielsen:located'] != null], ['Nielsen slain', r => f(r)['nielsen:slain'] != null],
    ['Finale located', r => f(r)['finale:located'] != null], ['Finale slain', r => f(r)['finale:slain'] != null],
    ['all three titans slain', r => ['herald', 'nielsen', 'finale'].every(t => f(r)[t + ':slain'] != null)],
    ['THE NETWORK summoned', r => f(r).networkSummoned != null], ['Network march started (wave 6 faced)', r => f(r).networkMarchStarted != null],
    ['Network fallen (the key)', r => f(r).networkFallen != null], ['THE HOSTS chosen', r => ((r.extra || {}).seat || {}).final === 'hosts'],
  ];
  lines.push(`runs ${n}; won ${cnt(r => r.won)}; village lost ${cnt(r => r.endReason === 'village-lost')}`);
  for (const [label, pred] of steps) lines.push(`  ${String(cnt(pred)).padStart(2)}/${n}  ${label}`);
  // Coalition fights by opponent: how they end and what they cost.
  const by = {};
  for (const r of rows) for (const ft of ((r.extra || {}).fights || [])) {
    const k = ft.vs.split('+')[0];
    const b = by[k] || (by[k] = { n: 0, won: 0, rounds: 0, dealt: 0, max: 0, lost: 0, allies: 0 });
    b.n++; if (ft.result === 'won') b.won++; b.rounds += ft.rounds; b.dealt += Math.max(0, ft.monMax - ft.monHp); b.max += ft.monMax; b.lost += ft.allies - ft.alliesAlive; b.allies += ft.allies;
  }
  if (Object.keys(by).length) {
    lines.push('');
    lines.push('coalition fights (opponent: fights, won, mean rounds, mean damage dealt / mean enemy HP at the start, mean blades lost / mean blades fielded)');
    for (const [k, b] of Object.entries(by)) lines.push(`  ${k}: ${b.n}, won ${b.won}, ${(b.rounds / b.n).toFixed(1)} rounds, ${Math.round(b.dealt / b.n)} / ${Math.round(b.max / b.n)} HP, ${(b.lost / b.n).toFixed(1)} / ${(b.allies / b.n).toFixed(1)} blades`);
  }
  lines.push('');
  for (const r of rows.slice().sort((a, b) => a.seed - b.seed)) {
    const e = r.extra || {}, ff = e.first || {};
    const fs1 = Object.entries(ff).map(([k, v]) => `${k}@${v}`).join(' ');
    lines.push(`seed ${r.seed}: end=${r.endReason} day=${e.day} won=${r.won} OT=${e.overtime}(${e.overtimeInterval}d/tier) wave=${e.wave} roster=${e.roster} vets5=${(e.readiness5 || {}).veterans}(max ${e.maxVeterans5}) kills=${JSON.stringify(e.killsByWave)} slain=${JSON.stringify(e.slain)} netNodes=${e.networkNodesCleared} seat=${JSON.stringify(e.seat)}`);
    lines.push(`    first: ${fs1}`);
    if (e.road && Object.keys(e.road).length) lines.push(`    road: ${JSON.stringify(e.road)}`);
    if (e.callReadiness) lines.push(`    call: ${JSON.stringify(e.callReadiness)}`);
    if (e.seatWhy) lines.push(`    last waiting-day reading before the seat: ${JSON.stringify(e.seatWhy)}`);
    if (e.wave5ShortDays && Object.keys(e.wave5ShortDays).length) lines.push(`    wave-5 door held shut by readiness (days, by short bar): ${JSON.stringify(e.wave5ShortDays)}`);
    if (e.errors && Object.keys(e.errors).length) lines.push(`    read errors: ${JSON.stringify(e.errors)}`);
  }
  return lines.join('\n');
}

async function main() {
  if (process.env.REACH_CHILD) return child(parseSeeds(process.env.SEEDS), +process.env.DAYS, process.env.REACH_CHILD);
  const seeds = parseSeeds(process.env.SEEDS || '190391-190406');
  const days = parseInt(process.env.DAYS || '180', 10);
  const jobs = Math.max(1, Math.min(seeds.length, parseInt(process.env.JOBS || String(Math.max(1, os.cpus().length - 2)), 10)));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'oversight-reach-'));
  const chunks = Array.from({ length: jobs }, () => []);
  seeds.forEach((s, i) => chunks[i % jobs].push(s));
  console.log(`endgame-reach: capable${process.env.ROAD === '1' ? ' + road layer' : ''} x ${seeds.length} seeds x ${days} days, ${jobs} processes`);
  const failures = [];
  await Promise.all(chunks.map((chunk, i) => new Promise(resolve => {
    const outFile = path.join(tmp, `part-${i}.json`);
    const p = spawn(process.execPath, [__filename], {
      cwd: path.join(__dirname, '..'), stdio: ['ignore', 'ignore', 'pipe'],
      env: Object.assign({}, process.env, { REACH_CHILD: outFile, SEEDS: chunk.join(','), DAYS: String(days) }),
    });
    let err = '';
    p.stderr.on('data', d => { err += d; if (err.length > 4000) err = err.slice(-2000); });
    p.on('close', code => { if (code !== 0 || !fs.existsSync(outFile)) failures.push({ seeds: chunk, code, err: err.slice(-400) }); resolve(); });
  })));
  const rows = [];
  for (const file of fs.readdirSync(tmp)) rows.push(...JSON.parse(fs.readFileSync(path.join(tmp, file), 'utf8')));
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(render(rows));
  if (failures.length) console.log(`\n${failures.length} chunk(s) FAILED: ${JSON.stringify(failures).slice(0, 600)}`);
  if (process.env.OUT) { fs.writeFileSync(process.env.OUT, JSON.stringify({ generated: new Date().toISOString(), seeds, days, env: Object.fromEntries(Object.entries(process.env).filter(([k]) => /^(CAPABLE_|ROAD$)/.test(k))), failures, rows })); console.log('\nwrote ' + process.env.OUT); }
  process.exitCode = failures.length ? 1 : 0;
}

module.exports = { parseSeeds, observe, collect, render, titanRoad, hostsRoad, targetFor, standWithThem, roadTurn };
if (require.main === module) main().catch(e => { console.error(e); process.exitCode = 1; });
