#!/usr/bin/env node
'use strict';
// A muster takes in its latecomers (src/js/shelter.js shelterMusterCheck).
// The muster barred the hall door on whoever was on the roster that day.
// Someone who joined Haven, or came home, while it held stayed outside with
// the wave-4+ monster, and the raid draft took them: once the play-loop bot
// held the muster instead of standing it down, about 30 of 60 villager
// deaths were newcomers of a few days killed while Haven was mustered
// (evidence/2026-12-17/evening-deeds). Now the daily check brings anyone at
// Haven and not yet inside indoors; someone still away is brought in when
// they come back; the all clear and a player's stand-down are unchanged.
// Real game, shared harness: a real wave-4 monster, a real applicant
// accepted and walking in through arrivalTick.
const { loadGame, setupGame, quietLog } = require('./sim-harness.js');

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) { pass++; console.log('  ok   ' + msg); } else { fail++; console.log('  FAIL ' + msg); } }

async function main() {
  const seed = Number(process.env.SEED || 7);
  const { Game: G } = await loadGame({ seed, mode: 'test-muster-latecomers' });
  await quietLog(() => setupGame(G));
  const v = G.state.village;
  const said = [];
  const say = G.say;
  G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
  const w4 = (G.data.monsters || []).find(m => (m.wave || 1) === 4);
  G.state.worldMonsters = [];
  G.spawnWorldMonster(w4, v.px ?? 4, v.py ?? 4, {});
  console.log(`A muster takes in its latecomers (seed ${seed})`);
  G.shelterMusterCheck();
  const inside0 = G.shelteredVillagers().length;
  ok(!!v.shelterMustered && inside0 >= 2, `the game mustered Haven (${inside0} inside)`);

  // A newcomer walks in while the muster holds: a real applicant, accepted.
  const m = G.mshipState();
  // Haven on day one draws nobody (migrantDrawn: it must look better than
  // home); a neighbour is made to want in, the rest of the walk is real.
  const home = (G.state.otherVillages || []).find(o => o && !o.extinct && (o.population | 0) > 1);
  ok(!!home, 'a neighbour with people to spare');
  // Applications come from a neighbour's own person and reasons
  // (membership.js applicantResolveTick picks {ov, face, cause}); the test
  // hands genApplicant one of that neighbour's adults, as the tick would.
  if (!home.roster && G.genVillageRoster) G.genVillageRoster(home);
  const face = (home.roster || []).find(p => p && p.alive !== false && !p.left && (p.age || 20) >= 16);
  const app = face ? G.genApplicant({ ov: home, face, cause: 'name' }) : null;
  ok(!!app, 'an applicant exists to take in');
  m.applications.push(app);
  G.acceptApplication(app.id);
  const arr = m.arrivals.find(a => a.id === app.id);
  if (arr) arr.arriveDay = G.state.scholar.day || 0;
  const before = new Set(v.roster);
  G.arrivalTick();
  const newcomers = v.roster.filter(id => !before.has(id) && id !== G.villagerId);
  ok(newcomers.length === 1, 'the newcomer arrived on the roster during the muster');
  const nid = newcomers[0];
  ok(nid && !G.isSheltered(nid), 'on arrival they are outside the barred door');

  // Someone away when the door was barred, and someone who came back.
  const regulars = v.roster.filter(id => id !== G.villagerId && id !== nid);
  const awayId = regulars[0], backId = regulars[1];
  G.releaseShelter([awayId, backId]);
  v.away = v.away || {};
  v.away[awayId] = { since: G.state.scholar.day || 0, why: 'test' };
  said.length = 0;
  const r = G.shelterMusterCheck();
  ok(r && r.mustered === true && r.n === 2, `the next daily check brings two in (got ${r && r.n})`);
  ok(G.isSheltered(nid), 'the newcomer is inside');
  ok(G.isSheltered(backId), 'the one who came home is inside');
  ok(!G.isSheltered(awayId), 'the one still away is not pulled home across the map');
  ok(said.some(t => /2 more come inside before the bar drops again/.test(t)), 'the fire says so: "2 more come inside"');
  delete v.away[awayId];
  const r2 = G.shelterMusterCheck();
  ok(r2.n === 1 && G.isSheltered(awayId), 'back from away: brought in at the next check');
  const r3 = G.shelterMusterCheck();
  ok(r3.n === 0, 'nobody new: nothing happens and nothing is said twice');

  // A player's stand-down still holds: the stood-down threat is not re-mustered.
  G.shelterStandDown();
  ok(!v.shelterMustered && G.shelteredVillagers().length === 0, 'the player stands down: everyone out');
  const r4 = G.shelterMusterCheck();
  ok(!r4.mustered && G.shelteredVillagers().length === 0, 'the stood-down threat is not mustered again behind their back');

  // The all clear still releases everyone.
  G.shelterMuster();
  ok(!!v.shelterMustered && G.shelteredVillagers().length >= 2, 'mustered again by hand');
  G.state.worldMonsters = [];
  const r5 = G.shelterMusterCheck();
  ok(!r5.mustered && G.shelteredVillagers().length === 0, 'the threat gone: all clear, everyone out');

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
