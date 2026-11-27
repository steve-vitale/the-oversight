// scripts/policies/contest-play.js — shared contest/beat play for bot policies
// (plan Phase 4, 2026-11-14).
//
// Contests resolve on meters now (src/data/challenge-options.json): a choice
// moves a meter and costs something real, and the climax is judged against a
// demand. A bot that scores one phase at a time (reward minus harm) cannot
// play that: the cheap option of every phase loses the judgment. This module
// reads what the player reads — the meter move, the stake and the requirement
// of every option still ahead — and plans the whole remaining phase tree:
// the cheapest line that still wins and cannot kill; when no such line
// exists, the least harmful way to lose.
//
//   const { playContest } = require('./contest-play');
//   policy.contest = (Game, ctx) => playContest(Game, ctx, { rnd });
//
// Returns true when it made a choice. Never touches Math.random.
'use strict';

const UNREAD_MOVE = 2; // of the 0..3 an authored choice moves a meter
function hpNow(Game) { try { return Math.max(0, (Game.state.scholar || {}).health || 0); } catch (e) { return 0; } }
function hpMax(Game) { try { return Math.max(1, Game.maxHealth ? Game.maxHealth() : 100); } catch (e) { return 100; } }

function contestOf(Game, ac) {
  try { return (Game._cxScaledContest ? Game._cxScaledContest(ac) : null) || {}; } catch (e) { return {}; }
}
// The same multipliers contestChoose applies to a damage roll.
function dmgScale(Game, ac) {
  if (!ac || ac.kind === 'show' || ac.kind === 'summons' || ac.kind === 'beat') return 1;
  const c = contestOf(Game, ac);
  return ((c.risk === 'high' || c.risk === 'extreme') ? 1.5 : 1) * (ac.variant === 'hardened' ? 1.25 : 1);
}
function dmgRange(d, scale) {
  if (!d || !d.dmg) return [0, 0];
  const lo = Array.isArray(d.dmg) ? d.dmg[0] : d.dmg, hi = Array.isArray(d.dmg) ? d.dmg[1] : d.dmg;
  return [Math.ceil(lo * scale), Math.ceil(hi * scale)];
}
// Harm of one option in comparable points (1 point ~ 1 HP).
function harmOf(d, scale, hurtWeight) {
  const r = dmgRange(d, scale);
  let h = ((r[0] + r[1]) / 2) * hurtWeight;
  if (d.trauma > 0) h += d.trauma * 0.6;
  if (d.kcal < 0) h += -d.kcal / 60;
  if (d.fracture) h += d.fracture * 4;
  if (d.trust < 0) h += -d.trust * 2;
  return h;
}
function gainOf(d) {
  let g = 0;
  if (d.kcal > 0) g += d.kcal / 100;
  if (d.trauma < 0) g += -d.trauma * 0.6;
  if (d.unity) g += d.unity * 3;
  if (d.trust > 0) g += d.trust * 2;
  if (d.pantry > 0) g += d.pantry / 150;
  if (d.give) g += 2;
  if (d.favor) { const n = typeof d.favor === 'object' ? d.favor.n : d.favor; g += (n || 0) * 0.8; }
  if (d.loot) g += 8 + ((d.loot.tier || 2) - 2) * 4;
  if (d.learn) g += 3;
  if (d.trackXP) g += Object.keys(d.trackXP).length;
  if (d.notability) g += 2;
  if (d.cheer) g += 3;
  if (d.comfort) g += 2;
  if (d.heckle) g -= 2;
  if (d.fanLane) { const n = typeof d.fanLane === 'object' ? d.fanLane.n : d.fanLane; g += (n || 0); }
  return g;
}

// planContest: exhaustive search of the remaining phase tree (3 phases x ~4
// options: at most a few hundred leaves). Returns {idx, value, win} for the
// current phase, or null when the phase has no meter and no terminal to read.
function planContest(Game, ac) {
  const phases = ac.phases || [];
  const scale = dmgScale(Game, ac);
  const hp = hpNow(Game), hurtWeight = 1 + Math.max(0, 1 - hp / hpMax(Game)) * 2;
  const s = Game.state.scholar || {};
  // The meters as they stand (seeded by the first choice of the metered phase).
  const seed = (i) => {
    const p = phases[i] || {};
    return {
      meter: ac.meter ? ac.meter.score : (p._meter ? p._meter.base : null), demand: ac.meter ? ac.meter.demand : (p._meter ? p._meter.demand : null),
      standing: ac.standing !== undefined ? ac.standing : (p._mootBase !== undefined ? p._mootBase : null), mootDemand: ac._mootDemand || p._mootDemand || 12,
      maw: ac.mawDist !== undefined ? ac.mawDist : (p._mawDist !== undefined ? p._mawDist : null),
    };
  };
  let leaves = 0;
  const walk = (i, st, depth) => {
    const p = phases[i];
    if (!p || !p.choices || depth > 6 || leaves > 4000) return { value: -50, win: false, idx: 0 };
    // late seeding: a participate/refuse or stipulation phase precedes the metered one
    if (st.meter == null && p._meter) { st = Object.assign({}, st, { meter: p._meter.base, demand: p._meter.demand }); }
    if (st.standing == null && p._mootBase !== undefined) st = Object.assign({}, st, { standing: p._mootBase, mootDemand: p._mootDemand || 12 });
    if (st.maw == null && p._mawDist !== undefined) st = Object.assign({}, st, { maw: p._mawDist });
    let best = null;
    p.choices.forEach((ch, j) => {
      if (!ch || ch.locked) return; // the label says "(needs X N+)" and we do not have it
      const d = ch.do || {};
      const r = dmgRange(d, scale);
      const n = Object.assign({}, st);
      n.dmgMax = (st.dmgMax || 0) + r[1];
      n.kcal = st.kcal;
      let mv = typeof d.meter === 'number' ? d.meter : 0;
      // A first-timer is not told how far an authored choice moves the meter
      // (the option carries no stake line: ch.unread). The bot does not peek:
      // it assumes the middle of what such a choice can do. It still reads the
      // cost, as a cautious person would from the words on the button.
      if (ch.unread && typeof d.meter === 'number') mv = UNREAD_MOVE;
      if (mv > 1 && d.kcal < 0 && n.kcal < -d.kcal) mv = Math.floor(mv / 2); // unfuelled: half the gain
      if (typeof d.kcal === 'number') n.kcal = Math.max(0, n.kcal + d.kcal);
      if (n.meter != null) n.meter += mv;
      if (typeof d.sway === 'number' && n.standing != null) n.standing += d.sway;
      if (typeof d.mawDist === 'number' && n.maw != null) n.maw += d.mawDist;
      let value = gainOf(d) - harmOf(d, scale, hurtWeight), win = false, dead = false;
      if (n.dmgMax >= hp) { dead = true; value -= 400; } // the worst roll kills: never plan through it
      if (n.maw != null && n.maw <= 0) { dead = true; value -= 400; }
      const nx = ch.next;
      if (dead) { leaves++; }
      else if (d.arena) { leaves++; value += 120 - (1 - hp / hpMax(Game)) * 200; win = hp / hpMax(Game) >= 0.6; } // a real fight: good only when healthy
      else if (nx === 'METER_JUDGE') { leaves++; win = n.meter != null && n.meter >= n.demand; }
      else if (nx === 'MOOT_JUDGE') { leaves++; win = n.standing != null && n.standing >= n.mootDemand; }
      else if (nx === 'MAW_JUDGE') { leaves++; win = n.maw != null && n.maw > 0; if (!win) value -= 400; }
      else if (nx === 'WIN') { leaves++; win = true; }
      else if (nx === 'LOSE' || nx === 'REFUSE' || nx === 'DIE' || nx === 'END') { leaves++; if (nx === 'DIE') value -= 400; }
      else if (nx === 'MIXED') { leaves++; value += 60; }
      else if (typeof nx === 'number') { const sub = walk(nx, n, depth + 1); value += sub.value; win = sub.win; }
      else { leaves++; }
      if (win && !d.arena && (typeof nx !== 'number')) value += 300 + (d.prize ? 30 : 0);
      if (!best || value > best.value) best = { value, win, idx: j };
    });
    return best || { value: -50, win: false, idx: 0 };
  };
  const i0 = ac.phaseIdx || 0;
  const st0 = Object.assign(seed(i0), { dmgMax: 0, kcal: Math.max(0, s.kcal || 0) });
  return walk(i0, st0, 0);
}

// playContest(Game, ctx, opts): one choice. opts.refuse(Game, ac, plan) may
// veto participation; opts.rnd breaks exact ties (policy RNG stream).
function playContest(Game, ctx, opts) {
  opts = opts || {};
  const ac = Game.state && Game.state.activeContest;
  if (!ac || ac.phase === 'done') return false;
  if (Game.tbfight && !Game.tbfight.over) return false; // the fight driver owns an arena
  const phase = (ac.phases || [])[ac.phaseIdx || 0];
  if (!phase || !phase.choices || !phase.choices.length) return false;
  const choices = phase.choices;
  const plan = planContest(Game, ac);
  let pick = plan ? plan.idx : 0;
  const refuseIdx = choices.findIndex(ch => ch && ch.next === 'REFUSE');
  if (refuseIdx >= 0 && (!ac.participant || ac.participant === 'player')) {
    // Participate unless every line through the contest is ruinous (a loss
    // that costs little still counts as a contest survived); a policy may
    // veto on its own risk rule.
    const partIdx = refuseIdx === 0 ? 1 : 0;
    const nx = choices[partIdx] && choices[partIdx].next;
    const inside = typeof nx === 'number' ? planContest(Game, Object.assign({}, ac, { phaseIdx: nx })) : plan;
    let refuse = !!(inside && inside.value < -200);
    if (typeof opts.refuse === 'function') { const v = opts.refuse(Game, ac, inside); if (v != null) refuse = !!v; }
    pick = refuse ? refuseIdx : partIdx;
    if (ctx) ctx.contestRefusals = (ctx.contestRefusals || 0) + (refuse ? 1 : 0);
  }
  if (!choices[pick] || choices[pick].locked) pick = Math.max(0, choices.findIndex(ch => ch && !ch.locked));
  if (ctx) {
    ctx.contestPlans = (ctx.contestPlans || 0) + 1;
    if (plan && plan.win) ctx.contestPlansWinning = (ctx.contestPlansWinning || 0) + 1;
    if (choices[pick] && choices[pick].gated) ctx.contestGatedTaken = (ctx.contestGatedTaken || 0) + 1;
  }
  Game.contestChoose(pick);
  return true;
}

module.exports = { playContest, planContest, dmgScale, harmOf, gainOf };
