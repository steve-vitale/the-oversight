// policies/doorseek.js — the RISK-TAKING door player (2026-12-17).
//
// Why: the reference bots read the bar before they choose a door (capable.js
// doorBarTerm) and win more for it, but they crowd onto the doors they
// carry (Witness took about half the closes, Relay almost none;
// evidence/2026-12-17/paths-bar). A bot that always takes the safest door
// cannot show whether the riskier doors are tuned. Coordinator decision
// (2026-12-17): keep the winning bots as they are and measure the riskier
// doors with a separate policy.
//
// This is the reference bot (every R rule and the ambition layer,
// unchanged) with one difference, at the Table only:
//   S1 THE RISKY DOOR. When the Table offers a door the bots rarely close,
//      take it: DOORSEEK_DOOR=<path id> names one (relay, storm, defiant,
//      assimilated, or any path id); unset, any of RISKY is preferred. It does
//      not read the bar (ctx.capReadBar = false): it takes the risk the
//      reference bot declines, so the door's price and climb are what is
//      measured. Everything else on the Table screen is capable's
//      scoreTableOption.
//
// Counters: none of its own (paths-win reads the closes). Randomness: none
// of its own.
'use strict';
const { reference, referenceSummary } = require('./reference');
const A = require('./ambition');

const RISKY = ['relay', 'storm', 'defiant', 'assimilated'];
const PREF = 12; // over the price and reads terms (price x2 + met x3): the door is taken when offered

function doorPrefs(env) {
  const one = env && env.DOORSEEK_DOOR;
  const ids = one ? [one] : RISKY;
  const out = {};
  for (const id of ids) out[id] = PREF;
  return out;
}

// The Table settings S1 gives capable's scoreTableOption (the test reads them here).
function tableCtx(env) {
  return { capReadBar: false, capDoorPref: doorPrefs(env) };
}

const doorseek = Object.assign({}, reference, {
  id: 'doorseek',
  desc: 'reference (every R rule + the ambition layer) that takes a risky Table door when offered (DOORSEEK_DOOR, else relay/storm/defiant/assimilated) without reading the bar',
  setup(Game, ctx) {
    Object.assign(ctx, tableCtx(process.env)); // S1
    return reference.setup(Game, ctx);
  },
  diagnostics(ctx) {
    const d = reference.diagnostics(ctx);
    return Object.assign({}, d, { profile: 'doorseek', mode: 'doorseek', doorPref: ctx.capDoorPref });
  },
});

module.exports = { doorseek, doorPrefs, tableCtx, RISKY, referenceSummary, ambitionSummary: A.ambitionSummary };
