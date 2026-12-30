#!/usr/bin/env node
// test-death-place.js (w9 2026-12-25, the lead's call): a body lies where
// the person really was when they died, not where the bearer stands.
// Before: registerDeath put every villager corpse on the bearer's own tile
// unless the death site passed opts.node, and no villager death site did, so
// a death at Haven while the bearer was out laid the body out by the bearer,
// and the first grave's "away" words followed the bearer, not the body.
// Now (corpses.js deathPlaceOf, registerDeath):
//   1. a resident who dies at Haven while the bearer is out lies at Haven,
//      and the first grave speaks the home words;
//   2. a resident who dies on an expedition (the real expedDeath path) lies
//      on their own node, and the first grave speaks the away words;
//   3. a party member who dies beside the bearer, away, lies on the
//      bearer's tile at their own grid spot, and the bearer is told and
//      knows (partyDeathNotify takes villager-kind dead);
//   4. a follower who dies beside the bearer is told the same way;
//   5. a person nothing places is warned about, then laid at the bearer's
//      tile as before (never silently);
//   6. a death site that knows the place (opts.node) wins;
//   7. the bearer's own place is the bearer's tile;
//   8. a resident killed on an errand lies on the errand's node;
//   9. a resident killed raiding another fire lies at that fire.
// Prepared scenes on non-goal seed 64062. Usage: node scripts/test-death-place.js
'use strict';
const path = require('path');
const K = require(path.join(__dirname, 'godpath', 'lib.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
const J = (o) => JSON.stringify(o);

(async () => {
  const Game = await K.load({ seed: 64062 });
  K.newRun(Game);
  const v = Game.state.village;
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  ok('scene: residents to lose', roster.length >= 7, J(roster));
  const hav = Game.havenNodeXY();
  const said = []; const say0 = Game.say; Game.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  const since = (n) => said.slice(n).join(' ');
  const warned = []; const warn0 = console.warn; console.warn = function () { warned.push(Array.from(arguments).join(' ')); };
  const corpseOf = (vid) => (Game.corpses() || []).find(c => c.villagerId === vid);
  const resetGrave = () => { delete Game.progState().crises['first-grave']; Game.state.challengeQueue = (Game.state.challengeQueue || []).filter(q => q.id !== 'first-grave'); };
  const bearerTo = (x, y) => { Game.map.px = x; Game.map.py = y; };
  const out = { x: hav.x + 2, y: hav.y };
  // STEP 2 (death news, w9 2026-12-25): the first grave now waits until
  // Haven and the bearer both know (test-death-news.js proves when). This
  // test is about where the body lies, so both are told at once here.
  const knowNow = (vid) => { const r = Game.deathNewsOf ? Game.deathNewsOf(vid) : null; if (r && !(r.heard && r.bearer)) { r.heard = true; r.heardAt = Game._dnNow(); Game._dnBearerLearns(r, 'knew'); } };

  // 1. Dies at Haven of sickness (hurtVillager, the real lethal path) while the bearer is out.
  bearerTo(out.x, out.y);
  let n0 = said.length;
  Game.hurtVillager(roster[0], 500, 'sickness');
  const c1 = corpseOf(roster[0]);
  knowNow(roster[0]);
  ok('home death, bearer out: a body', !!c1, J(roster[0]));
  ok('home death, bearer out: the body lies at Haven, not by the bearer', !!c1 && c1.node.x === hav.x && c1.node.y === hav.y, c1 && J(c1.node));
  ok('home death, bearer out: the first grave says the village will dig', /will dig its first grave/.test(since(n0)) && !/out where they fell/.test(since(n0)), since(n0).slice(0, 300));
  ok('home death, bearer out: the bearer is not told by anyone beside them', !/is dead\.$|They tell you straight/.test(since(n0).split('CRISIS')[0]), since(n0).slice(0, 200));

  // 2. Dies on an expedition (expedDeath), the bearer at Haven.
  resetGrave(); bearerTo(hav.x, hav.y);
  const exp = { x: hav.x, y: hav.y + 3 };
  Game.npcSetNode(roster[1], exp.x, exp.y);
  n0 = said.length;
  Game.expedDeath(roster[1], 'a Black Bear', Game.displayName(roster[1]), true, null);
  const c2 = corpseOf(roster[1]);
  knowNow(roster[1]);
  ok('expedition death: the body lies on their own node', !!c2 && c2.node.x === exp.x && c2.node.y === exp.y, c2 && J(c2.node));
  ok('expedition death: the body is not at the bearer\'s tile', !!c2 && !(c2.node.x === Game.map.px && c2.node.y === Game.map.py), c2 && J(c2.node));
  ok('expedition death: the first grave says they lie out where they fell', /out where they fell/.test(since(n0)), since(n0).slice(0, 300));

  // 3. A party member dies beside the bearer, away from Haven (nodePos still Haven).
  resetGrave(); bearerTo(out.x, out.y);
  v.party = [roster[2]]; v.positions = v.positions || {}; v.positions[roster[2]] = { mx: 3, my: 5 };
  ok('scene: the party member\'s own node is still Haven', J(Game.npcNode(roster[2])) === J({ nx: hav.x, ny: hav.y }), J(Game.npcNode(roster[2])));
  n0 = said.length;
  Game.hurtVillager(roster[2], 500, 'monster');
  const c3 = corpseOf(roster[2]);
  knowNow(roster[2]);
  ok('beside you: the body lies on the bearer\'s tile', !!c3 && c3.node.x === out.x && c3.node.y === out.y, c3 && J(c3.node));
  ok('beside you: at their own grid spot', !!c3 && c3.mx === 3 && c3.my === 5, c3 && J([c3.mx, c3.my]));
  ok('beside you: the bearer is told', since(n0).includes(Game.displayName(roster[2]) + ' is dead.'), since(n0).slice(0, 300));
  ok('beside you: the bearer knows', !!c3 && c3.deathKnown === true, c3 && J(c3.deathKnown));
  ok('beside you: the first grave says they lie out where they fell', /out where they fell/.test(since(n0)), since(n0).slice(0, 300));

  // 4. A follower dies beside the bearer.
  v.party = []; v.followers = [roster[3]];
  n0 = said.length;
  Game.hurtVillager(roster[3], 500, 'monster');
  const c4 = corpseOf(roster[3]);
  ok('follower beside you: the body lies on the bearer\'s tile', !!c4 && c4.node.x === out.x && c4.node.y === out.y, c4 && J(c4.node));
  ok('follower beside you: told and known', since(n0).includes(Game.displayName(roster[3]) + ' is dead.') && !!c4 && c4.deathKnown === true, since(n0).slice(0, 200));
  v.followers = [];

  // 5. Nothing places them: warned, then the bearer's tile.
  const w0 = warned.length;
  const c5 = Game.registerDeath({ kind: 'person', villagerId: 'nobody_from_here', name: 'A stranger', cause: 'the wild' });
  ok('unplaced: warned', warned.slice(w0).some(w => /no place known for the death of nobody_from_here/.test(w)), J(warned.slice(w0)));
  ok('unplaced: laid at the bearer\'s tile', !!c5 && c5.node.x === out.x && c5.node.y === out.y, c5 && J(c5.node));

  // 5b. Somebody who came at you, killed by a blow or by a wound: both ask the
  // one route (game.js tbHostileFalls), and it says where the fight is.
  const w5 = warned.length, away = { alive: false, kind: 'hostile', key: 'h_0', villagerId: 'raider_x', name: 'A raider', mx: 6, my: 2 };
  Game.tbHostileFalls(away, null);
  const c5b = corpseOf('raider_x');
  ok('an attacker: the body lies where the fight was', !!c5b && c5b.node.x === out.x && c5b.node.y === out.y && c5b.mx === 6, c5b && J(c5b.node));
  ok('an attacker: placed by the fight, nothing warned', !warned.slice(w5).some(w => /no place known/.test(w)), J(warned.slice(w5)));

  // 6. A site that knows the place wins.
  const there = { x: hav.x + 1, y: hav.y + 1 };
  const w1 = warned.length;
  const c6 = Game.registerDeath({ kind: 'villager', villagerId: roster[4], name: Game.displayName(roster[4]), cause: 'raid', node: there });
  ok('known place: the site\'s node wins', !!c6 && c6.node.x === there.x && c6.node.y === there.y, c6 && J(c6.node));
  ok('known place: nothing warned', !warned.slice(w1).some(w => /no place known/.test(w)), J(warned.slice(w1)));

  // 8. Killed on an errand (an objective moved them to its node; hurtVillager).
  bearerTo(hav.x, hav.y);
  const errand = { x: hav.x - 1, y: hav.y + 1 };
  Game.npcSetNode(roster[5], errand.x, errand.y);
  Game.hurtVillager(roster[5], 500, 'monster');
  const c8 = corpseOf(roster[5]);
  ok('errand death: the body lies on the errand\'s node', !!c8 && c8.node.x === errand.x && c8.node.y === errand.y, c8 && J(c8.node));

  // 9. Killed raiding another fire (roadsPlunder). F1 2026-12-29: the death is
  // the real line fight's (hurtVillager inside _raidLineFight), so the blow is
  // prepared there and the real strikeMeet places the party at their fire.
  const ovs = (Game.state.otherVillages || []).filter(o => o && o.x != null && !(o.x === hav.x && o.y === hav.y));
  ok('scene: another fire to raid', ovs.length > 0, J(ovs.length));
  if (ovs.length && roster[6]) {
    const ov = ovs[0];
    const lf0 = Game._raidLineFight, rp0 = Game.villageRaidParty;
    Game.villageRaidParty = () => [{ id: 'foe9', name: 'Foe', hp: 80 }];
    Game._raidLineFight = function (v, foes, muster) { this.hurtVillager(muster[0], 500, 'raid'); return { dead: [muster[0]], wounded: [], fled: [], theirDead: 0, theirFled: 0, fallenFoes: [], standing: 1, left: 0 }; };
    try { Game.roadsPlunder({ target: ov.id, fighters: [roster[6]] }); } catch (e) { console.log('plunder threw: ' + e.message); }
    Game._raidLineFight = lf0; Game.villageRaidParty = rp0;
    const c9 = corpseOf(roster[6]);
    ok('raid death: the body lies at the fire they raided', !!c9 && c9.node.x === ov.x && c9.node.y === ov.y, c9 && J([c9.node, ov.x, ov.y]));
  } else ok('raid death: a seventh resident to send', false, J(roster.length));

  // 10. Killed in a contest (the System's arena, under the bearer; the body
  // is taken away after). The site names the place: nothing warned (the 16
  // found three contest deaths on the fallback, 2026-12-25).
  if (roster[7]) {
    const w10 = warned.length;
    Game._cxKillContestant(roster[7], null, null);
    ok('contest death: placed by the site, nothing warned', Object.prototype.hasOwnProperty.call(Game.state.village.deathSeen || {}, roster[7]) && !warned.slice(w10).some(w => /no place known/.test(w)), J(warned.slice(w10)));
  } else ok('contest death: an eighth resident', false, J(roster.length));

  // 7. The bearer's own place.
  const pb = Game.deathPlaceOf(Game.villagerId);
  ok('bearer: the bearer\'s own tile', !!pb && pb.x === Game.map.px && pb.y === Game.map.py && pb.how === 'bearer', J(pb));

  console.warn = warn0;
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
