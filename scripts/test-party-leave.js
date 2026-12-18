#!/usr/bin/env node
// A party member leaves for a reason they can say (2026-12-17). The formal
// party had no way out but death, betrayal or dismissal: npcLeavesParty
// (party.js, 2026-10-04) was never called. Its causes are the pre-System
// follower's (followerCheck): trust fallen below the line it took to join
// (partyTrustFloor), or terror (fear past 85).
// Proves on the real engine (party.js npcBatchTurn wrap, partyLeaveCheck,
// npcLeavesParty; party-formal.js clearRole):
//   a trusting, calm member stays through the village's turns;
//   trust below the join line: they leave, say why, lose the role, and the
//   leaving costs more trust;
//   terror: they leave, scared;
//   never mid-fight; a member planning betrayal stays (it wants proximity);
//   before the System there is no formal party to leave.
// Usage: node scripts/test-party-leave.js [seed]
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const { captureSays } = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}
function hush(fn) { const o = console.log; console.log = () => {}; try { return fn(); } finally { console.log = o; } }
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;

(async () => {
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  G.state.systemArrived = true;
  const v = G.state.village;
  v.trust = v.trust || {};
  const says = captureSays(G);
  const floor = G.partyTrustFloor();
  const ids = (v.roster || []).filter(id => id !== G.villagerId).filter(id => !G.betrayalIntent(id)).slice(0, 3);
  ok('prepared scene: three villagers with no betrayal in mind', ids.length === 3);
  const [a, b, c] = ids;
  const calm = (id) => { v.trust[id] = 60; G.npcNeeds(id).fear = 20; };
  const turn = () => hush(() => G.npcBatchTurn());
  v.party = [a, b, c];
  ids.forEach(calm);
  const st = G.partyFormalState();
  st.partyRoles[a] = 'scout';

  turn();
  ok('trusting and calm, the party stays together', ids.every(id => v.party.includes(id)), JSON.stringify(v.party));

  // Trust below the join line.
  v.trust[a] = floor - 5;
  says.length = 0;
  turn();
  ok('trust below the line it took to join: they leave', !v.party.includes(a) && v.party.includes(b) && v.party.includes(c));
  ok('they say why', says.some(l => /leaves your party/.test(l) && /don't trust you anymore/.test(l)), says.join(' | '));
  ok('the role goes with them', !st.partyRoles[a]);
  ok('leaving like that costs more trust', v.trust[a] < floor - 5, String(v.trust[a]));

  // Terror.
  G.npcNeeds(b).fear = 90;
  says.length = 0;
  turn();
  ok('past terror: they leave, scared', !v.party.includes(b) && says.some(l => /can't do this anymore/.test(l)), says.join(' | '));

  // Never mid-fight.
  v.party = [b];
  calm(b); G.npcNeeds(b).fear = 90;
  G.tbfight = { over: false, fighters: [] };
  const mid = G.partyLeaveCheck();
  ok('mid-fight, nobody walks off', v.party.includes(b) && mid.length === 0);
  G.tbfight = null;
  calm(b);

  // A member planning betrayal stays (it wants proximity). Prepared: the
  // betrayal read answers yes for this one person.
  v.party = [c];
  v.trust[c] = floor - 5;
  const bi = G.betrayalIntent;
  G.betrayalIntent = (id) => (id === c ? { kind: 'test' } : bi.call(G, id));
  turn();
  ok('a member planning betrayal stays, whatever their trust', v.party.includes(c));
  G.betrayalIntent = bi;
  turn();
  ok('control: the same member without that intent leaves', !v.party.includes(c));

  // Before the System: no formal party to leave.
  G.state.systemArrived = false;
  v.party = [a]; v.trust[a] = 0;
  ok('before the System, the check does nothing', G.partyLeaveCheck().length === 0 && v.party.includes(a));

  says.restore();
  console.log(`\nparty-leave: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
