#!/usr/bin/env node
// test-world-lines-must-show.js (world lane 2026-12-28): what the world
// lane's systems say by themselves, off any screen, reaches the play loop.
// The classic log kept every line. The play loop shows a line under the
// screen pressed, or at night and first light when it matters (systemFeed.js
// missWeight >= 3), and these lines scored under that, so they were lost
// unread. Each is now flagged on its log entry by what said it (comms.js
// mustShowSaid), never by its words: a crisis at the door, an aid party gone
// home with its debt and a linked fire that cannot answer (comms), the
// heat's felt cues (justice), the roads' daily (roads), corruption's tick,
// the relay's daily while held. Real game (sim-harness, narration on).
// PREPARED: each system's trigger set in its own state, or its tick's input
// stubbed to say a line, as named per check.
// Usage: node scripts/test-world-lines-must-show.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const { Game: G } = await loadGame({ seed: Number(process.argv[2]) || 7, narration: true });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const s = G.state.scholar;
  const said = async (fn) => { const n0 = G.log.length, last = G.log[n0 - 1]; await quietLog(fn); const out = []; for (let i = G.log.length - 1; i >= 0 && G.log[i] !== last; i--) out.unshift(G.log[i]); return out; };
  const shows = e => G.missWeight(e.text, e) >= 3;

  // The helper itself.
  const h = await said(() => G.mustShowSaid('a test', () => G.say('A quiet line about nothing.')));
  ok('mustShowSaid flags what is said inside it', h.length === 1 && h[0].missFloor === 3 && h[0].missWhy === 'a test' && shows(h[0]), JSON.stringify(h));
  const bare = await said(() => G.say('Another quiet line about nothing.'));
  ok('control: the same kind of line outside it does not show', bare.length === 1 && !shows(bare[0]), JSON.stringify(bare));

  // comms: a crisis at the door, said while the bearer is at Haven.
  s.insideHaven = true;
  const at = G.scholarAtHaven();
  const c = await said(() => G.raiseAidCrisis('The Eater', 1));
  const door = c.find(e => /is at Haven's door/.test(e.text || ''));
  ok('comms: a crisis at the door is offered if unread', at && !!door && door.missWhy === 'a crisis at the door' && shows(door), JSON.stringify({ at, c: c.map(e => [e.text.slice(0, 40), e.missFloor]) }));
  G.state.aidCrisis = null;

  // justice: the cold shoulder (PREPARED: the heat stubbed past its mark).
  const heat0 = G.justiceHeat; G.justiceHeat = () => 30;
  G.justiceState().stage = 0;
  const j = await said(() => G.justiceTick());
  const cold = j.find(e => /Conversations stop when you approach the fire/.test(e.text || ''));
  ok('justice: the heat\'s felt cue is offered if unread', !!cold && cold.missWhy === 'suspicion at the fire' && shows(cold), JSON.stringify(j.map(e => [e.text.slice(0, 40), e.missFloor])));
  G.justiceHeat = () => 0;
  const j2 = await said(() => G.justiceTick());
  const easing = j2.find(e => /The air thins a little/.test(e.text || ''));
  ok('justice: and when it eases', !!easing && shows(easing), JSON.stringify(j2.map(e => e.text.slice(0, 40))));
  G.justiceHeat = heat0;

  // roads: what the daily says (PREPARED: the Storm Front check stubbed to say a line).
  const feud0 = G._checkChaosRegional; G._checkChaosRegional = function () { this.say("👑 Ashford's realm breaks apart. Its fires accuse each other."); };
  const r = await said(() => G.roadsDaily());
  G._checkChaosRegional = feud0;
  const realm = r.find(e => /realm breaks apart/.test(e.text || ''));
  ok('roads: what the daily says is offered if unread', !!realm && realm.missWhy === 'the roads' && shows(realm), JSON.stringify(r.map(e => [e.text.slice(0, 40), e.missFloor])));

  // corruption: what its tick says (PREPARED: the craving tick stubbed to say its line).
  const crave0 = G.cravingTick; G.cravingTick = function () { this.say('The hunger has a voice now.'); };
  const k = await said(() => G.corruptionTick());
  G.cravingTick = crave0;
  const crave = k.find(e => /The hunger has a voice/.test(e.text || ''));
  ok('corruption: what its tick says is offered if unread', !!crave && crave.missWhy === 'corruption' && shows(crave), JSON.stringify(k.map(e => [e.text.slice(0, 40), e.missFloor])));

  // relay: the System wants a conversation (PREPARED: the bearer holds the relay, two days held).
  const held0 = G.relayHeldByBearer; G.relayHeldByBearer = () => true;
  s.relay = Object.assign(s.relay || {}, { holderDays: 2, upkeepDayByPerson: {} });
  const rl = await said(() => G.relayTick());
  G.relayHeldByBearer = held0;
  const talk = rl.find(e => /THE WIRES HAVE QUESTIONS/.test(e.text || ''));
  ok('relay: the System wanting a conversation is offered if unread', !!talk && talk.missWhy === 'the relay' && shows(talk), JSON.stringify(rl.map(e => [e.text.slice(0, 40), e.missFloor])));

  console.log(`\ntest-world-lines-must-show: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
