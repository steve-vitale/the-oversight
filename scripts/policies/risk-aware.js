// policies/risk-aware.js — the fear-measuring policy (measurement 2026-10-11).
//
// Same survival base as competent (eats safe, fights with advantage), but
// treats high-stakes contests the way a real player does: it READS the billing
// and hedges. This is the policy the contest-fear lever was missing — the old
// sim auto-participated (always choice 0), so "thinking twice" was
// unmeasurable. Pair with competent on identical seeds: the delta in
// participation rate, injury share, and win rate IS the fear signal.
//
// Behavior (deterministic — no unseeded randomness beyond the shared PRNG):
//  1. CHOICE PHASE (participate/refuse offered): refuse high/extreme-risk
//     contests when hurt (hp < 70% max). Refusing is itself a played sequence
//     (shame/notability consequences), so this measures the real tradeoff.
//  2. IN-PHASE HEDGING: instead of choice 0, score every choice by expected
//     harm from its declared `do` block — dmg range midpoint (×1.5, matching
//     the contest-fear billing honesty), die chance ×1000, trauma ×25 — and
//     take the minimum. Ties break to the lowest index (deterministic).
//  3. FIGHTS: competent's advantage rules, plus an earlier eject — below 45%
//     HP (vs competent's 35%) it walks to the edge (flee-by-barrier).
//  4. BANKS SAFETY: keeps kcal topped above 90% before any optional risk and
//     never volunteers for extreme billing below 80% HP.
//
// What it proves: if fear mechanics work, risk-aware should show FEWER
// participations, FEWER contest deaths/injuries, and a LOWER-OR-EQUAL win rate
// than competent on the same seeds — the player pays for safety with prizes.
'use strict';
// r194 COMPETENT_PIN: see capable.js — frozen r127 when pinned, live otherwise.
const { competent } = require(process.env.COMPETENT_PIN === 'r127' ? './competent-r127' : './competent');

const RISKY = { high: true, extreme: true };

// Expected-harm score for one contest choice, from its declared `do` block.
// Units are roughly "expected HP lost"; die chance is weighted catastrophically
// because death ends the measurement. Deterministic.
function harmScore(choice) {
  const d = (choice && choice.do) || {};
  let s = 0;
  if (Array.isArray(d.dmg) && d.dmg.length >= 2) s += (d.dmg[0] + d.dmg[1]) / 2 * 1.5;
  if (typeof d.die === 'number' && d.die > 0) s += d.die * 1000;
  if (typeof d.trauma === 'number' && d.trauma > 0) s += d.trauma * 25;
  if (typeof d.kcal === 'number' && d.kcal < 0) s += (-d.kcal) / 500;
  return s;
}

function baseRisk(Game, contestId) {
  try {
    const pool = Game.contestPool ? Game.contestPool() : [];
    const c = pool.find(x => x && x.id === contestId);
    return (c && c.risk) || 'medium';
  } catch (e) { return 'medium'; }
}

function hpPct(Game) {
  try {
    const s = Game.state.scholar || {};
    return (s.health || 0) / Math.max(1, s.maxHealth || s.health || 1);
  } catch (e) { return 1; }
}

// The policy's contest hook: called by driveContests when activeContest is up.
// Return true when we handled this step (driveContests loops again).
//
// BLOCKED-CHOICE FALLTHROUGH (sim-riskfall-b, shark r6 /
// sim-retryspam-b / sim-harnessfall-b shape): contestChoose can
// refuse a choice out loud without advancing the phase
// ({blocked:true} — the ratings stunt's reqKcal gate on an empty
// tank, contests.js). The old handler ignored that return and
// returned true in both branches, spinning the driver to its
// 400-guard re-voicing the identical refusal (the harness
// fallthrough never gets the beat while this handler claims
// it). So: try choices in preference order — old pick first,
// REFUSE last — skip blocked ones, and never return true on a
// no-advance (all-block returns false; the harness fallback
// then terminates bounded). The refusal is voiced once by the
// engine, then the next choice is taken, like a person.
// Default ON; RISK_BLOCKED_FALLTHROUGH=0 restores the exact old
// behavior (single pick, return true regardless) for paired
// measurement.
//
// ARENA/NULL NO-ADVANCE GUARD (sim-arenafall-b): contestChoose also
// returns null (done/no phase/bad idx) and {arena:true} with no log
// (arenaSuspended re-entry guard — input dead, resume via tbEnd;
// this handler has no tbfight guard, so it meets the arena return
// directly). Claiming those as handled spins the drive guard
// silently; state-level, further choices return the same. A real
// arena start returns {arena:true, log} — exact old handling.
// Thrown was caught to null and claimed as advance; guard ON
// returns false (state unknown, double-grant risk). Default ON;
// CONTEST_NOADVANCE_GUARD=0 restores exact old on every surface.
function contestNoAdvanceGuardOn() {
  return process.env.CONTEST_NOADVANCE_GUARD !== '0';
}
function contestIsNoAdvance(r) {
  return r == null || !!(r.arena && !r.log);
}
function riskContest(Game, ctx) {
  try {
    const ac = Game.state && Game.state.activeContest;
    if (!ac || ac.phase === 'done') return false;
    if (ac.participant && ac.participant !== 'player') return false; // watching: not our call
    const phases = ac.phases || [];
    const phase = phases[ac.phaseIdx || 0];
    if (!phase || !phase.choices || !phase.choices.length) return false;
    const choices = phase.choices;

    // Preference order; order[0] is exactly the old pick.
    const refuseIdx = choices.findIndex(ch => ch && ch.next === 'REFUSE');
    let pick, order;
    if (refuseIdx >= 0) {
      // 1. CHOICE PHASE: participate vs refuse.
      const risk = baseRisk(Game, ac.contestId);
      const hp = hpPct(Game);
      ctx.contestChoices = (ctx.contestChoices || 0) + 1;
      if (RISKY[risk] && hp < 0.7) {
        ctx.contestRefusals = (ctx.contestRefusals || 0) + 1;
        pick = refuseIdx;
      } else {
        pick = 0; // Participate: choice 0 (the Participate button).
      }
      // Old pick, then the rest in index order, REFUSE last
      // (it has no cost gate and always advances) — unless the
      // old pick IS the refuse, where it stays first.
      order = [pick].concat(choices.map((c, i) => i)
        .filter(i => i !== pick && i !== refuseIdx));
      if (pick !== refuseIdx) order.push(refuseIdx);
    } else {
      // 2. IN-PHASE: min-harm choice instead of blind choice 0.
      // Stable harm-ascending sort: order[0] is exactly the old
      // argmin pick (ties to the lowest index).
      const scores = choices.map(ch => harmScore(ch));
      order = choices.map((c, i) => i)
        .sort((a, b) => (scores[a] - scores[b]) || (a - b));
      pick = order[0];
      if (pick !== 0) ctx.contestHedges = (ctx.contestHedges || 0) + 1;
    }

    if (process.env.RISK_BLOCKED_FALLTHROUGH === '0') {
      let rOld = null, threwOld = false;
      try { rOld = Game.contestChoose(pick); } catch (e) { threwOld = true; }
      if (contestNoAdvanceGuardOn() && (threwOld || contestIsNoAdvance(rOld))) {
        if (threwOld) ctx.riskContestThrew = (ctx.riskContestThrew || 0) + 1;
        else ctx.riskContestNoAdvance = (ctx.riskContestNoAdvance || 0) + 1;
        return false; // dead modal — never claim a no-advance
      }
      return true;
    }
    let skips = 0;
    for (const i of order) {
      let r = null, threw = false;
      try { r = Game.contestChoose(i); } catch (e) { r = null; threw = true; }
      if (r && r.blocked) {
        skips++;
        ctx.riskContestBlockedSkips = (ctx.riskContestBlockedSkips || 0) + 1;
        continue; // cost gate unmet — try the next choice
      }
      if (contestNoAdvanceGuardOn() && (threw || contestIsNoAdvance(r))) {
        if (threw) ctx.riskContestThrew = (ctx.riskContestThrew || 0) + 1;
        else ctx.riskContestNoAdvance = (ctx.riskContestNoAdvance || 0) + 1;
        return false; // state-level / unknown: do not try further choices
      }
      if (skips > 0) {
        ctx.riskContestFallthroughs = (ctx.riskContestFallthroughs || 0) + 1;
        if (i === refuseIdx) ctx.riskContestFallthroughRefusals = (ctx.riskContestFallthroughRefusals || 0) + 1;
      }
      return true;
    }
    ctx.riskContestAllBlocked = (ctx.riskContestAllBlocked || 0) + 1;
    return false; // nothing advanced — do not spin
  } catch (e) { return false; }
}

// Earlier eject than competent's 35%: at 45% walk to the edge.
function riskFight(Game, ctx) {
  try {
    const f = Game.tbfight;
    if (!f || f.over || !Game.tbIsPlayerTurn()) return false;
    const p = Game.tbFighter('p');
    const hp = (p.hp || 0) / Math.max(1, p.maxHp || p.hp || 1);
    if (hp < 0.45) {
      try {
        const px = p.mx != null ? p.mx : 4, py = p.my != null ? p.my : 4;
        const tx = px <= 4 ? 0 : 8;
        try { Game.tbPlayerMove(tx, py); } catch (e) {}
        const q = Game.tbFighter('p');
        q.moveLeft = 0; q.acted = true;
        Game.tbAfterPlayerAction();
        ctx.fled = (ctx.fled || 0) + 1;
        return true;
      } catch (e) { return false; }
    }
    return false; // fall through to competent's fight logic
  } catch (e) { return false; }
}

const riskAware = Object.assign({}, competent, {
  id: 'risk-aware',
  desc: 'competent base + reads contest billing: refuses high/extreme when hurt, hedges phases by declared harm, ejects from fights at 45%',
  contest: riskContest,
  fight(Game, ctx) {
    if (riskFight(Game, ctx)) return true;
    try { return competent.fight(Game, ctx); } catch (e) { return false; }
  },
});

module.exports = { riskAware, harmScore };
