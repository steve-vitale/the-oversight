// @ontology
// system: whole-action
// description: The others act when your whole action is finished: a fight's turns asked for in the middle of a call wait for the outermost of your actions to return, on the phone and in the sims alike.
// provides:
//   - wholeActions(names?) -> how many actions finish before a fight's others act (safe to call again)
// rules:
//   - whole_action_first: everyone has joined and the order is settled before anybody's opening turn (code: tbHeld and tbGo in game.js, wholeActions)
// consumes:
//   - tbHeld, tbGo (game.js)
//
// A fight can open, or your turn can end, in the middle of a call: the party
// joins after startCombat has built the fight, a stranger settles how it stands
// after your blow, a titan's allies are set down last. The phone's timers ran
// the others after all of that; the sims ran them inside it, so a sim's party
// missed the opening turns (2026-12-24). Both now wait. Loaded last, so it
// stands outside every other wrap.
(function () {
  'use strict';
  const G = globalThis.Scattering && globalThis.Scattering.Game;
  if (!G) return;
  // An action is anything of yours that can open a fight, spend your turn or
  // let the world move: read from what it calls, so a new verb needs no entry.
  const ACTS = /\b(tickAction|monsterTurn|tbGo|tbAfterPlayerAction|spendCombatAction|startCombat|startAlienCombat|startBetrayalCombat|startVillageUprising|strangerFight|npcBetrays|playerAttacks|endPlayerTurn|areaRun|begin|meet)\b\s*(\(|\.(call|apply)\b)/;
  // Those another module has wrapped, whose own text no longer says so
  // (test-whole-action.js reads the source and names any that is missing).
  const ALSO = `
    villageTalk villageShareFood defendAlibi startCombat _contestArenaAfter startConvo lootCorpse eatCannibal
    corruptionTick sortBag testCautiously teachPlant setTrap stealFrom intimidate studyVillageCodex cutTree
    clearBrush travelTo cellInteract fillWater fish tickAction sleep searchRoom monsterTurn activateAbility
    doAction eat eatOne advancePart hostFeast tbPlayerStrike tbPlayerStudy tbPlayerScream tbPlayerFlip
    tbPlayerWait tbAfterPlayerAction tbPlayerGravityWell tbPlayerShout tbPlayerOfferFood tbPlayerTalk landmarkAct
    playerAttacks tbFiSacrifice pruneBranches gatherFallen takeMaterial takeTool cachesHtml trackClaimSilent
    useAbility journeyLeg
  `.trim().split(/\s+/);
  // The runners themselves, and what they ask of your turn as it opens.
  const NEVER = new Set(['tbGo', 'tbHeld', 'tbNextTurn', 'tbActTurn', 'tbAdvance', 'tbAdvanceAsync', 'tbAdvanceOneAsync', '_tbStepAsync', 'tbBeginTurn', 'wholeActions']);
  // A plain property only: some names are getters that read data not loaded yet.
  const own = (n) => { const d = Object.getOwnPropertyDescriptor(G, n); return d && typeof d.value === 'function' ? d.value : null; };
  function wrap(name) {
    const f = own(name);
    if (!f || f.__whole || NEVER.has(name)) return false;
    const w = function () { return this && this.tbHeld ? this.tbHeld(() => f.apply(this, arguments)) : f.apply(this, arguments); };
    G[name] = Object.assign(w, f, { __whole: f });
    return true;
  }
  G.wholeActions = function (names) {
    for (const n of names || ALSO) wrap(n);
    if (!names) for (const n of Object.keys(G)) { const f = own(n); if (f && ACTS.test(Function.prototype.toString.call(f))) wrap(n); }
    return Object.keys(G).filter(n => { const f = own(n); return f && f.__whole; }).length;
  };
  // Some modules install their wraps on a timer; this one is set after theirs.
  setTimeout(() => G.wholeActions(), 0);
})();
