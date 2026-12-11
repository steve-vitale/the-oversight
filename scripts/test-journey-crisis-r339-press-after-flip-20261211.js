#!/usr/bin/env node
// test-journey-crisis-r339-press-after-flip-20261211.js — PROOF (Lane B crisis r339).
// Transcript-caught 2026-12-11, seed 14642 d9 (Hana Ali): press (crack) ->
// press (no crack) -> approach/leniency -> "They talked. Everything changes
// now" (cs.flipped = vid) -> press again -> "Their story holds — either
// it's true, or it's been rehearsed a lot." She confessed and named the
// others; the game then claims her story holds. Mutually exclusive stances
// both accepted, second outcome contradicting the first (S2 family).
// Root cause: betrayalChoices offers press for any accused interlocutor in
// an open case, never checking cs.flipped === vid (approach/letlie already
// gate on !cs.flipped).
// GREEN = (A) press offered pre-flip; (B) after flipped=vid, press for vid
// leaves the menu while press for the other accused stays; (C) a stale
// press pick on the flipped villager answers honestly (already talked),
// never "story holds"; (D) press after a REFUSED approach stays offered
// (pressure after refused leniency is coherent — 14644 d13 Rosa).
// RED (pre-fix) = B and C fail.
'use strict';
const { loadGame, setupGame } = require('./sim-harness');
const safe = (fn, d) => { try { return fn(); } catch (e) { return d; } };

async function main() {
  const { Game } = await loadGame({ seed: 14642, mode: 'press-after-flip-proof' });
  await setupGame(Game);
  const sid = Game.villagerId;
  const roster = (Game.state.village.roster || []).filter(id => id !== sid);
  const vid = roster[0], other = roster[1] || roster[0];
  const v = Game.state.village;
  v.betrayal = v.betrayal || {};
  v.betrayal.cases = v.betrayal.cases || [];
  v.betrayal.cases.push({
    id: 'case_r339', plotId: 'p_none', target: sid, status: 'open',
    charge: 'ambush', accused: [vid, other], weakest: vid, flipped: null,
    knownToPlayer: true, playerRole: 'juror',
    inconsistencies: [], foundBribes: [], exposedBribes: [], bribes: [],
    belief: {}, evidence: [], pressDry: {},
  });
  const cs = () => Game.getCase('case_r339');
  let fails = 0;
  const fail = (m) => { console.log('FAIL: ' + m); fails++; };
  const pressOffered = (who) => safe(() => Game.betrayalChoices(who) || [], [])
    .some(ch => ch && ch.id === 'betrayal:press:case_r339:' + who);

  Game.startConvo(vid);
  // (A) pre-flip: press offered for the accused interlocutor.
  console.log('(A) press offered pre-flip:', pressOffered(vid));
  if (!pressOffered(vid)) fail('press not offered pre-flip (fixture broken)');

  // (D) refused approach does not remove press: flipped stays null.
  cs().flipped = null;
  console.log('(D) press offered after refused approach (flipped=null):', pressOffered(vid));
  if (!pressOffered(vid)) fail('press removed though approach was refused');

  // (B) she talks: flipped = vid. Press for vid must leave; other stays.
  cs().flipped = vid;
  console.log('(B) press offered for flipped vid:', pressOffered(vid),
    '| press offered for other accused:', pressOffered(other));
  if (pressOffered(vid)) fail('press still offered for the flipped villager');
  if (!pressOffered(other)) fail('press wrongly removed for the other accused');

  // (C) stale-menu press pick on the flipped villager: honest answer.
  const res = Game.betrayalTurn(vid, 'betrayal:press:case_r339:' + vid);
  const line = res && res.line ? String(res.line) : '';
  console.log('(C) stale press line:', line);
  if (!line) fail('stale press pick produced no line');
  if (/story holds|rehearsed/i.test(line)) fail('stale press claims the confessed story holds');
  if (!/talked|leniency|confess/i.test(line)) fail('stale press does not acknowledge she already talked');

  console.log(fails ? `RESULT: ${fails} FAILURE(S)` : 'RESULT: ALL PASS');
  process.exit(fails ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
