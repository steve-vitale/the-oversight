#!/usr/bin/env node
// Probe: party formation end to end — the [invite_party] conversation option
// exists, but 0 villagers joined in 4x40d establishment sims because the
// competent policy never takes it. This probe takes it once and verifies
// the machinery: acceptance, party membership, cap accounting.
// Usage: node scripts/test-party-invite-probe-20261013.js
const { loadGame, setupGame } = require('./sim-harness');
const CP = require('./lib/conversation-playtest');

async function main() {
  const lg = await loadGame({ seed: 31337 });
  const Game = lg.Game;
  await setupGame(Game);
  // advance to post-System (party unlock day 7) via the journey day loop
  const { competent } = require('./policies/competent');
  const { driveFights, driveContests } = require('./sim-harness');
  const ctx = {};
  let guard = 0;
  while (((Game.state.scholar || {}).day || 0) < 9 && !Game.over && guard++ < 60) {
    for (let p = 0; p < 3; p++) {
      try { competent.upkeep(Game, ctx); } catch (e) {}
      driveFights(Game, competent, ctx);
      driveContests(Game, competent, ctx);
      if (Game.over) break;
      try { Game.doAction('wait'); } catch (e) {}
      driveFights(Game, competent, ctx);
      driveContests(Game, competent, ctx);
      if (Game.over) break;
    }
    if (Game.over) break;
    try { competent.daily(Game, ctx); } catch (e) {}
    driveFights(Game, competent, ctx);
    driveContests(Game, competent, ctx);
    try { Game.sleep(); } catch (e) {}
    driveContests(Game, competent, ctx);
  }
  const day = (Game.state.scholar || {}).day;
  console.log(`day=${day} systemArrived=${!!(Game.state && Game.state.systemArrived)}`);
  const cap0 = Game.partyCap ? Game.partyCap() : null;
  const mem0 = Game.partyMembers ? Game.partyMembers().length : null;
  console.log(`party before: ${mem0}/${cap0}`);
  // gate diagnostics: invite_party needs systemArrived + partyUnlocked +
  // hasDiscovered('party') + effTrust >= 20
  try {
    console.log(`gates: partyUnlocked=${Game.partyUnlocked ? Game.partyUnlocked() : '?'} hasDiscovered(party)=${Game.hasDiscovered ? Game.hasDiscovered('party') : '?'}`);
    const trusts = roster.slice(0, 4).map(id => { try { return Game.displayName(id) + ':' + (((Game.state.village || {}).trust || {})[id]); } catch (e) { return id + ':?'; } });
    console.log('sample trusts: ' + trusts.join(' '));
  } catch (e) {}
  // Whoever joined during the ten days has no invite left to accept.
  const joined = Game.partyMembers ? Game.partyMembers() : [];
  const roster = (Game.state.village.roster || []).filter(id => id !== Game.villagerId && !joined.includes(id));
  // A full party rightly offers no invite, so a place is freed the game's own way.
  if (joined.length && Game.partyFull && Game.partyFull()) {
    Game.dismissFromParty(joined[0]);
    console.log(`party was full: ${Game.displayName(joined[0])} sent home; now ${Game.partyMembers().length}/${Game.partyCap()}`);
  }
  // machinery probe: boost their trust past the effTrust>=20 gate
  // (the gate itself is by design; here we test invite -> acceptance)
  try {
    Game.state.village.trust = Game.state.village.trust || {};
    // Everyone the loop may ask: the first may share no words with you.
    for (const id of roster) Game.state.village.trust[id] = 60;
    console.log(`boosted trust for ${roster.length} to 60`);
  } catch (e) {}
  let invited = null, resultLine = null;
  for (const vid of roster) {
    try { Game.startConvo(vid); } catch (e) { console.log('startConvo threw: ' + e.message); continue; }
    // The invite sits in the main menu, behind the villager's opening want
    // and possibly on a later page: reach() gets there through choices the
    // menu actually offers.
    const found = CP.reach(Game, vid, ['invite_party']);
    if (!found) { try { Game.endConvo(vid, 'done'); } catch (e) {} continue; }
    invited = vid;
    try {
      // The probe proves invite -> membership WIRING; acceptance is a dice
      // roll (party.js chance). Pin the roll to "accept" for this one turn
      // so the probe doesn't depend on the RNG sequence (2026-10-14).
      const _mr = Math.random; Math.random = () => 0;
      let r; try { r = CP.choose(Game, vid, 'invite_party'); } finally { Math.random = _mr; }
      resultLine = r.line || '';
    } catch (e) { resultLine = 'ERROR: ' + e.message; }
    try { Game.endConvo(vid, 'done'); } catch (e) {}
    break;
  }
  const mem1 = Game.partyMembers ? Game.partyMembers() : [];
  console.log(`invited: ${invited ? Game.displayName(invited) : '(no invite_party offered)'}`);
  console.log(`result line: ${(resultLine || '').slice(0, 200)}`);
  console.log(`party after: ${mem1.length}/${Game.partyCap ? Game.partyCap() : '?'}`);
  const ok = !!invited && mem1.includes(invited);
  console.log(ok ? 'PASS: invite -> party membership' : (invited ? 'FAIL: invite did not add to party (maybe refused — check line)' : 'FAIL: no invite offered'));
  process.exit(ok ? 0 : 1);
}
main().catch(e => { console.error('HARNESS ERROR:', e); process.exit(2); });
