#!/usr/bin/env node
// A patrol walks, watches and warns (2026-12-18). resolvePatrol sent the
// patroller at the nearest roaming monster anywhere on the map, and the
// patrol was a hunt: w6 counted 40 patrol deaths in three playloop runs
// (scripts/policies/playloop.js, the watch). Now the patrol walks Haven
// and the places next to it (PATROL_REACH); one place further out it sees
// and reports, and leaves be; past that the patrol is quiet. What it meets
// on the perimeter, the person on it judges (patrolSizeUp): their health,
// weapon, armour and company against what they can see of it, at the
// margin their nerve (bravery, temper) accepts. If they see it first
// (fieldFight awareness, their attention against its stealth), their
// judgment decides; if it sees them first, the meeting is the fight.
// Proves on the real engine (game.js resolvePatrol, patrolSizeUp,
// sayHavenNews; fieldFights.js fieldFight awareness):
//   a monster three places out: a quiet patrol, nobody hurt, it stays;
//   two places out: seen, reported as Haven news, left be;
//   on the perimeter, a small thing, seen first: they take it on;
//   on the perimeter, too much for them, seen first: they give it room and
//   warn; nobody hurt, it stays;
//   the same, but it sees them first: they walked into it, it is a fight;
//   nerve: a middling thing a bold person takes on, a steady or cautious
//   one gives room.
// Usage: node scripts/test-patrol-watch.js [seed]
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
  const hx = v.px ?? 4, hy = v.py ?? 4;
  const says = captureSays(G);
  // The player stands at Haven, so Haven news is said, not queued.
  G.map.px = hx; G.map.py = hy; G.state.journey = null;
  const md = (id) => (G.data.monsters || []).find(m => m.id === id);
  const vid = (v.roster || []).find(id => id !== G.villagerId);
  const person = (G.data.villagers || []).find(x => x.id === vid);
  ok('prepared scene: a villager to walk the patrol', !!vid && !!person);
  const first = String((person && person.name) || 'Someone').split(' ')[0];
  // Unarmed, unarmoured, steady, no bravery yet: the read is plain.
  person.equipped = {}; person.items = [];
  person.personality = Object.assign({}, person.personality, { temperament: 'steady' });
  G.villagerGearUp = () => {};
  G.villagerHealCheck = () => false;
  G.villagerPocketAmmo = () => {};
  const ag = G.agencyOf(vid);
  if (ag && ag.xp && ag.xp[vid]) ag.xp[vid].bravery = 0;
  const wary = (w) => { const a = G.agencyOf(vid); a.wary = a.wary || {}; a.wary[vid] = w; };
  const clearWorld = () => { for (const m of G.worldMonsters().slice()) G.removeWorldMonster(m); };
  const place = (id, dx, dy, hp) => {
    clearWorld();
    let x = hx + dx, y = hy + dy;
    const m = G.spawnWorldMonster(md(id), x, y, { mx: 4, my: 4 });
    if (hp != null) { m.hp = hp; m.maxHp = Math.max(m.maxHp || hp, hp); }
    return m;
  };
  const patrol = () => { v.health[vid] = v.health[vid] ?? 100; return hush(() => G.resolvePatrol(vid, first)); };
  v.health = v.health || {};

  // 1. Three places out: nothing on the perimeter, nothing in sight.
  v.health[vid] = 100;
  let m = place('gallowdeer', 3, 0);
  says.length = 0;
  let r = patrol();
  ok('three places out: a quiet patrol', r === undefined && G.worldMonsters().includes(m) && v.health[vid] === 100, JSON.stringify(r));

  // 2. Two places out: seen, reported, left be.
  m = place('gallowdeer', 0, 2);
  says.length = 0;
  const hp0 = m.hp;
  r = patrol();
  ok('two places out: seen and reported, not hunted', r && r.watched === true && G.worldMonsters().includes(m) && m.hp === hp0 && v.health[vid] === 100, JSON.stringify(r));
  ok('the warning says where', says.some(l => l.includes(first) && /out past it, to the south/.test(l)), says.join(' | '));

  // 3. On the perimeter, a small thing, seen first: they take it on.
  m = place('ducks_in_a_row', 1, 0);
  wary(0.99);
  let read = G.patrolSizeUp(vid, md('ducks_in_a_row'), m, 0);
  ok('the read on a small thing: take it on', read.fight === true, JSON.stringify(read));
  says.length = 0;
  r = patrol();
  ok('seen first and judged winnable, it is a fight', r && ['vKill', 'mFlee', 'vFlee', 'vDie'].includes(r.outcome), JSON.stringify(r && r.outcome));

  // 4. On the perimeter, too much for them, seen first: room and a warning.
  v.health[vid] = 100;
  m = place('gallowdeer', 0, 1);
  wary(0.99);
  read = G.patrolSizeUp(vid, md('gallowdeer'), m, 0);
  ok('the read on a gallowdeer, unarmed and alone: give it room', read.fight === false, JSON.stringify(read));
  says.length = 0;
  const hp1 = m.hp;
  r = patrol();
  ok('seen first and too much: they give it room', r && r.avoided === true && r.reason === 'judgment', JSON.stringify(r));
  ok('nobody hurt, it stays where it was', v.health[vid] === 100 && G.worldMonsters().includes(m) && m.hp === hp1);
  ok('they come back to warn', says.some(l => l.includes(first) && /gives it room/.test(l) && /warn/.test(l)), says.join(' | '));

  // 5. The same, but it sees them first: they walked into it.
  v.health[vid] = 100;
  m = place('gallowdeer', -1, 0);
  wary(-50);
  r = patrol();
  ok('it saw them first: the meeting is the fight', r && ['vKill', 'mFlee', 'vFlee', 'vDie'].includes(r.outcome), JSON.stringify(r && (r.outcome || r)));

  // 6. Nerve: a middling thing (it would drop them in 5 blows, they need 6).
  v.health[vid] = 50;
  const moth = { id: 'mirrormoth', hp: 33, maxHp: 45, tx: hx + 1, ty: hy };
  const byTemper = {};
  for (const t of ['bold', 'steady', 'cautious']) {
    person.personality.temperament = t;
    byTemper[t] = G.patrolSizeUp(vid, md('mirrormoth'), moth, 0);
  }
  person.personality.temperament = 'steady';
  ok('a bold person takes on what a steady one leaves', byTemper.bold.fight === true && byTemper.steady.fight === false && byTemper.cautious.fight === false, JSON.stringify(byTemper));
  // Company changes the read: two more swinging turns it.
  ok('with two others along, the steady one takes it on', G.patrolSizeUp(vid, md('mirrormoth'), moth, 2).fight === true);

  console.log(`patrol-watch: ${pass} passed, ${fail} failed (seed ${seed})`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
