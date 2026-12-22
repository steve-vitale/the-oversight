// averse.js: a LABELLED SCRIPTED ARM (w7 2026-12-18, for the coordinator's
// question "does a competent non-combat player have a road through waves 4
// and 5?"). Not a w6 policy; it lives only in the temp export tree.
//
// Base: capable's survival, food and Haven play (forage days, eating,
// pantry, bins, feeding, talk, Table road). On top:
//   - every fight it is in, it flees at once (capable's own realFlee, via the
//     ctx._ambForceFlee knob shouldFlee already reads);
//   - it starts none it can avoid: CAPABLE_HUNT=0 (no deed hunts),
//     held places only by creeping or taking, never the 'fight' choice
//     (Game.heldAct refused for 'fight', wrapped here);
//   - the muster is the game's own (shelterMusterCheck, daily); while it
//     stands, the arm takes the muster card's non-combat answer: call a
//     neighbour's help (shelterCallHelp), once per muster;
//   - on an apex raid crisis it sends a runner for help (helpcall's
//     driveHelpCall, the callForHelp verb);
//   - a human raid's demand at the treeline is paid ('give') or held
//     ('hold') when Haven's line outnumbers them; never fought.
'use strict';
const { capable } = require('./capable');
const HC = require('./helpcall');

function bump(ctx, k) { ctx['av_' + k] = (ctx['av_' + k] || 0) + 1; }

const averse = Object.assign({}, capable, {
  id: 'averse',
  desc: 'labelled scripted arm: capable food/Haven play, flees every fight, no hunts, no held fights, muster call-for-help, runner on apex crises, raids paid or held',
  setup(Game, ctx) {
    process.env.CAPABLE_HUNT = '0';
    if (capable.setup) capable.setup(Game, ctx);
    if (!Game._avHeldWrapped && typeof Game.heldAct === 'function') {
      const orig = Game.heldAct;
      Game.heldAct = function (heldId, choiceId) {
        if (choiceId === 'fight') { bump(ctx, 'heldFightRefused'); return { ok: false, why: 'averse arm' }; }
        if (choiceId === 'creep') bump(ctx, 'heldCreep');
        if (choiceId === 'take') bump(ctx, 'heldTake');
        return orig.apply(this, arguments);
      };
      Game._avHeldWrapped = true;
    }
  },
  upkeep(Game, ctx) {
    capable.upkeep(Game, ctx);
    answers(Game, ctx);
  },
  daily(Game, ctx) {
    answers(Game, ctx);
    try { if (process.env.HELPCALL === '1') HC.driveHelpCall(Game, ctx); } catch (e) { bump(ctx, 'helpcallError'); }
    capable.daily(Game, ctx);
    answers(Game, ctx);
  },
  fight(Game, ctx) {
    const f = Game.tbfight;
    if (f && !f.over) { if (ctx._ambForceFlee !== f) bump(ctx, 'fightsFled'); ctx._ambForceFlee = f; }
    return capable.fight(Game, ctx);
  },
});

function answers(Game, ctx) {
  try {
    const S = Game.state, v = S && S.village;
    if (!v || Game.over) return;
    // A human raid at the treeline: pay, or hold when the line outnumbers.
    const pr = S.pendingRaidDefense;
    if (pr && typeof Game.answerRaidDefense === 'function') {
      const ours = (v.roster || []).length, theirs = (pr.raiders || []).length + 1;
      const r = Game.answerRaidDefense(ours >= theirs ? 'hold' : 'give');
      bump(ctx, 'raid_' + r);
    }
    // The muster card's non-combat answer: a neighbour's help, once a muster.
    if (v.shelterMustered && typeof Game.shelterCallHelp === 'function') {
      const key = String((v.shelterMustered && v.shelterMustered.since) || 'm');
      ctx.avCalled = ctx.avCalled || {};
      if (!ctx.avCalled[key]) {
        ctx.avCalled[key] = 1;
        let r = null;
        try { r = Game.shelterCallHelp(); } catch (e) { r = 'error'; }
        bump(ctx, 'musterCallHelp_' + (r == null ? 'none' : typeof r === 'string' ? r : (r.ok === false ? 'refused' : 'sent')));
      }
      bump(ctx, 'musterDays');
    }
  } catch (e) { bump(ctx, 'answersError'); }
}

module.exports = { averse };
