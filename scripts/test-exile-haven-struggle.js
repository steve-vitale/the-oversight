// Exile haven: founding is a struggle, joining existing havens.
// Steve (2026-10-06): "A New Haven should be able to be founded but I think
// not so easily. The exiled person should have to struggle to make their own,
// or more likely they join an existing village/haven that has capacity."
//
// FOUND arc: foundHaven() is gated behind a real project — 7+ solo days,
// claimed site, hut+ (shelter tier 2), 10000 kcal cached.
// JOIN arc: petition respects capacity (full = refused), acceptance puts you
// on 14-day probation at their fire (half shares, trust 5), served or failed.
// Usage: node scripts/test-exile-haven-struggle.js
const H = require('./sim-harness');
let Game, forced = null, liveRandom = Math.random;
const randomProxy = () => forced == null ? liveRandom() : forced;
function atRandom(value, fn) { const old = forced; try { forced = value; return fn(); } finally { forced = old; } }

let pass = 0, fail = 0;
function ok(name, cond) {
  if (cond) { pass++; console.log(`  PASS ${name}`); }
  else { fail++; console.log(`  FAIL ${name}`); }
}
function setPack(pid, kcal) {
  // REAL food in the real inventory (drifter loop 2026-10-07: the exile
  // economy no longer reads the NPC abstract pack — stock actual items).
  const per = 500, units = Math.ceil(kcal / per);
  Game.state.scholar.inventory.push({
    name: 'Test rations', kcalEach: per, units, spoilDay: 9999, safe: true,
    kg: 0.2, unit: 'pack', edible: true, foodState: 'ready', foodKind: 'plant',
  });
}

(async () => {
  const descriptor = Object.getOwnPropertyDescriptor(Math, 'random');
  Object.defineProperty(Math, 'random', { configurable: true, get: () => randomProxy, set: fn => { liveRandom = fn; } });
  try { ({ Game } = await H.loadGame({ seed: Number(process.env.SEED || 0xE411E), mode: 'exile-proof', narration: true })); }
  finally { Object.defineProperty(Math, 'random', { ...descriptor, value: randomProxy }); }

  console.log('== 1. FOUND ARC: instant founding is refused ==');
  Game.debugScenario('day1');
  const pid = Game.villagerId;
  Game.exilePlayer('test');
  const s = Game.state.scholar;
  ok('exile sets the solo clock', s.exileStartDay === s.day);
  ok('foundHaven refused on day one of exile', Game.foundHaven() !== true);
  const missing = Game.foundingMissing();
  ok('checklist names all four requirements', missing.length === 4);
  const acts = Game.exileSelfActions().map(a => a.id);
  ok('claimsite offered, foundhaven present-but-gated',
    acts.includes('claimsite') && acts.includes('foundhaven'));
  const fh = Game.exileSelfActions().find(a => a.id === 'foundhaven');
  ok('foundhaven action disabled with reasons in hint', fh.disabled === true && /solo/.test(fh.hint));

  console.log('== 2. FOUND ARC: the project, step by step ==');
  ok('build before claim refused', Game.exileSelfDo('buildshelter') !== true);
  Game.exileSelfDo('claimsite');
  ok('site claimed', Game.foundingState().siteClaimed === true);
  ok('shelter without timber refused', Game.exileSelfDo('buildshelter') !== true);
  const wood0 = Game.woodCount();
  Game.exileSelfDo('gathertimber');
  const wood1 = Game.woodCount();
  ok('gathering yields timber', wood1 - wood0 >= 6 && wood1 - wood0 <= 9);
  while (Game.woodCount() < 8) Game.exileSelfDo('gathertimber');
  Game.exileSelfDo('buildshelter');
  ok('lean-to raised (tier 1)', Game.foundingState().shelterTier === 1);
  ok('hut still required', Game.foundingMissing().some(m => /hut/.test(m)));
  while (Game.woodCount() < 16) Game.exileSelfDo('gathertimber');
  Game.exileSelfDo('buildshelter');
  ok('hut raised (tier 2)', Game.foundingState().shelterTier === 2);
  // solo-days requirement: 6 days in is still too soon
  s.day = s.exileStartDay + 6;
  ok('6 solo days: still refused', Game.foundHaven() !== true);
  s.day = s.exileStartDay + 7;
  // caching: real pack -> stockpile flow
  setPack(pid, 3000);
  const packBefore = Game.playerPackKcal();
  Game.exileSelfDo('cachefood');
  ok('caching moves pack kcal to the stockpile',
    Math.round(Game.foundingState().stockpileKcal) === 3000 && Game.playerPackKcal() < packBefore);
  Game.foundingState().stockpileKcal = 10000; // rest of the loop is days of packing
  ok('checklist clear after ~2 weeks of work', Game.foundingMissing().length === 0);

  console.log('== 3. FOUND ARC: the fork, earned ==');
  const oldName = Game.state.village.name;
  const r = Game.foundHaven();
  ok('foundHaven succeeds after the struggle', r === true);
  ok('new village object, new name', Game.state.village.name !== oldName && Game.state.village.day === 1);
  ok('old village archived', (Game.state.pastVillages || []).some(v => v && v.name === oldName));
  ok('hut carried into the new haven', Game.state.village.buildingType === 'hut');
  ok('exile over, project spent', s.exiled === false && s.founding === null);

  // ============ JOIN ARC ============
  console.log('== 4. JOIN ARC: capacity is real ==');
  await Game.init();
  Game.debugScenario('day1');
  const pid2 = Game.villagerId;
  Game.exilePlayer('test');
  const s2 = Game.state.scholar;
  if (!Game.state.otherVillages || !Game.state.otherVillages.length) Game.genVillages();
  const ovs = Game.state.otherVillages;
  ok('other villages exist', ovs.length >= 2);
  ok('villages generated with capacity', ovs.every(v => v.capacity > (v.population || 0)));
  const full = ovs[0];
  full.capacity = full.population; // no room
  ok('villageRoom reports 0 when full', Game.villageRoom(full) === 0);
  // FOG (break-it travel 2026-10-09): the card gates on seen tiles, and
  // petition refuses from afar — walk up first so both asserts test the
  // CAPACITY reason, not distance/fog.
  Game.map.px = full.x; Game.map.py = full.y;
  try { Game.checkVillageProximity(); } catch (e) {}
  const cardFull = Game.villageCard(full.id);
  ok('card shows no room to an exile', /no room/.test(cardFull.sub));
  ok('petition at a full village refused', Game.petitionVillage(full.id) === false);

  console.log('== 5. JOIN ARC: petition accepted -> probation ==');
  const home = ovs[1];
  home.capacity = (home.population || 8) + 2;
  Game.map.px = home.x; Game.map.py = home.y; // petition happens face to face
  try { Game.checkVillageProximity(); } catch (e) {}
  Game.state.village.gossip = [];
  Game.state.codex.skills = { read_people: { level: 3 } };
  setPack(pid2, 2000);
  const oldName5 = Game.state.village.name;
  const popBefore = home.population;
  // JUDGMENT IS PROBABILISTIC (test-robustness 2026-10-10): 50 base, -12
  // exiled, -5 severed-reputation abroad, +12 gift, +9 read_people, ±10 noise
  // → ~5% honest refusal. Retry with a fresh gift until accepted (a rejection
  // spends the gift — restock, like a real exile would). P(6 refusals) ~ 0.
  let okPet = false, tries = 0;
  while (!okPet && tries < 6) {
    tries++;
    setPack(pid2, 2000);
    okPet = Game.petitionVillage(home.id, { giftKcal: 1500 }) === true;
  }
  ok('petition accepted with food + skills (<=6 honest tries)', okPet === true);
  ok('old village archived on join (hard reset)',
    (Game.state.pastVillages || []).some(x => x && x.name === oldName5));
  ok('probation set: 14 days', s2.probation && s2.probation.villageId === home.id && s2.probation.daysLeft === 14);
  ok('outsider trust starts at 5', home.trust === 5);
  ok('population grew by one', home.population === popBefore + 1);
  ok('exile phase over', s2.exiled === false);

  console.log('== 6. JOIN ARC: outsider status bites ==');
  Game.map.px = home.x; Game.map.py = home.y; // at their fire
  home.pantryKcal = 5000;
  s2.kcal = 0;
  Game.villageMeal();
  ok('probation meal is half shares (<=1000)', s2.kcal <= 1000 && s2.kcal > 0);
  Game.villageTalk(home.id);
  ok('talk still works on probation', home.trust > 5); // showing up earns a little

  console.log('== 7. JOIN ARC: probation served -> voted in ==');
  home.trust = 20;
  s2.probation.daysLeft = 1;
  Game.probationTick();
  ok('probation cleared on success', !s2.probation);
  // LOSS MODEL (432a4ef83, Steve 2026-11-15: "You can join a new village as
  // a player and then that village is the new story."): a passed vote no
  // longer leaves a far-record seat. adoptJoinedVillage makes the joined
  // village state.village, so membership is now "this is home", not a
  // joinedVillage pointer.
  const adopted = Game.state.village || {};
  ok('still a member: the joined village is now home (adopted)',
    adopted.adoptedFrom && adopted.adoptedFrom.id === home.id && adopted.name === home.name &&
    s2.joinedVillage == null && s2.exiled === false &&
    !(Game.state.otherVillages || []).some(x => x && x.id === home.id));

  console.log('== 8. JOIN ARC: probation failed -> back on the road ==');
  const home2 = ovs[2] || ovs[0];
  home2.capacity = (home2.population || 8) + 2;
  home2.trust = 5;
  s2.probation = { villageId: home2.id, daysLeft: 1 };
  s2.joinedVillage = home2.id;
  Game.map.px = home2.x; Game.map.py = home2.y;
  Game.probationTick();
  ok('rejected: membership revoked', s2.joinedVillage === null && !s2.probation);
  ok('rejected: back in the exile phase', s2.exiled === true && s2.drifting === true);
  ok('rejected: solo clock restarted', s2.exileStartDay === s2.day);

  console.log('== 9. drift smoke discovery runs clean ==');
  s2.drifting = true;
  // The shared harness seeds before modules capture RNG. Drift from the
  // farthest legal tile so the actual distant-hint opportunity exists.
  const vs9 = Game.state.otherVillages || [];
  let bx = 0, by = 0, bd = -1;
  for (let yy = 0; yy < 9; yy++) for (let xx = 0; xx < 9; xx++) {
    const d = Math.min.apply(null, vs9.map(v => Math.abs(v.x - xx) + Math.abs(v.y - yy)));
    if (d > bd) { bd = d; bx = xx; by = yy; }
  }
  Game.map.px = bx; Game.map.py = by;
  const dd0 = s2.driftDays || 0;
  let ticks = 0, threw = null;
  for (let i = 0; i < 1000 && !vs9.some(v => v.hinted); i++) {
    try { Game.driftTick(); ticks++; }
    catch (e) { threw = e; break; }
  }
  ok('drift days tick clean (no throw)', threw === null, threw && threw.message);
  ok('drift days advance the clock', (s2.driftDays || 0) === dd0 + ticks);
  ok('smoke sightings hint villages', vs9.some(v => v.hinted));

  // Zero map coordinates are real places, not missing values. Force the
  // actual captured smoke roll, retaining the real discovery implementation.
  const originalVillages = Game.state.otherVillages;
  for (const [px, py, vx, vy, direction, label] of [[0, 3, 3, 3, 'east', 'x=0'], [3, 0, 3, 3, 'south', 'y=0']]) {
    const settlement = { id: 'zero-' + label, name: 'Prepared fire', x: vx, y: vy };
    Game.state.otherVillages = [settlement]; Game.map.px = px; Game.map.py = py;
    Game.log.length = 0; atRandom(0.6, () => Game.driftTick());
    const said = Game.log.map(x => x.text ?? x).join(' | ');
    ok('actual smoke at ' + label + ' hints the correct distant direction', settlement.hinted === true && said.includes('smoke on the horizon, ' + direction));
    settlement.x = px + (px === 0 ? 1 : 0); settlement.y = py + (py === 0 ? 1 : 0); delete settlement.hinted;
    Game.log.length = 0; atRandom(0.6, () => Game.driftTick());
    ok('adjacent cooking at ' + label + ' does not invent a distant hint', !settlement.hinted && Game.log.map(x => x.text ?? x).join(' | ').includes('close enough to smell'));
  }
  Game.state.otherVillages = originalVillages;

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
