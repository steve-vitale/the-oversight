#!/usr/bin/env node
// Standoff (Steve 2026-12-14): a monster on your place is a live danger.
// Proves on the real engine: the mood comes from the monster's own stance;
// any other action risks the fight at once, louder work more than quiet;
// your own quiet (Soft Step) and senses (Bird Whisperer) change the odds;
// leaving is a roll that starts the fight and walks nothing when it fails;
// the unaware can be struck first (you act first, it hesitates); shouting
// drives off only the noise-fearing and food buys off only the thief; a
// driven-off monster runs to a neighbouring place, it does not vanish.
// Usage: node scripts/test-standoff.js [seed]
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const { giveAbility, openSlots } = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game } = await loadGame({ seed });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  const s = Game.state.scholar;
  ok('standoff module and data are loaded', typeof Game.standoffRead === 'function' && !!(Game.data.standoff && Game.data.standoff.moods));

  // Step off Haven onto a neighbouring place.
  const home = { x: Game.map.px, y: Game.map.py };
  let away = null;
  for (const [dx, dy] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) {
    const t = Game.tileAt(home.x + dx, home.y + dy);
    if (t && !(Game.isSafeTile && Game.isSafeTile(home.x + dx, home.y + dy))) { away = { x: home.x + dx, y: home.y + dy }; break; }
  }
  await quietLog(() => Game.travelTo(away.x, away.y));
  ok('stood on a place off Haven', Game.map.px === away.x && Game.map.py === away.y);

  const clear = () => {
    if (Game.tbfight && !Game.tbfight.over) Game.tbEnd('fled');
    Game.tbfight = null;
    let m; while ((m = Game.playerMonster())) Game.removeWorldMonster(m);
    s.health = Game.maxHealth ? Game.maxHealth() : 100;
  };
  const spawn = (id, extra) => { clear(); Game.spawnWorldMonster({ id }, Game.map.px, Game.map.py, Object.assign({ mx: 4, my: 1 }, extra || {})); return Game.playerMonster(); };
  const rnd = Math.random;
  const withRoll = (v, fn) => { Math.random = () => v; try { return fn(); } finally { Math.random = rnd; } };

  // ---- the highbeam deer, grazing ----
  let m = spawn('gallowdeer');
  let sd = Game.standoffRead();
  ok('a grazing deer reads as unaware', sd && sd.mood === 'unaware', JSON.stringify(sd && sd.mood));
  ok('the unaware can be struck first', sd.options.some(o => o.id === 'strike'));
  ok('odds are words, never numbers', !/\d/.test(sd.leave.word) && !!sd.leave.word);
  const pQuiet = Game.standoffProvokeChance('Examine'), pLoud = Game.standoffProvokeChance('Cut down (big job)');
  ok('quiet work risks less than loud work', pQuiet > 0 && pLoud > pQuiet, pQuiet + ' vs ' + pLoud);
  m.stance = 'territorial'; m.warned = true; // what monsterTurn sets when it notices you
  ok('a deer that has warned you is watching, and riskier', Game.standoffRead().mood === 'watching' && Game.standoffProvokeChance('Examine') > pQuiet);
  m.stance = 'hungry';
  ok('a hungry monster is coming: riskiest to work near, hardest to leave', Game.standoffRead().mood === 'coming' && Game.standoffProvokeChance('Examine') > pQuiet && Game.standoffLeaveChance() < 0.6);
  m.stance = 'fearful';
  ok('a frightened monster never provokes and lets you go', Game.standoffProvokeChance('Cut down (big job)') === 0 && Game.standoffLeaveChance() === 1);

  // ---- a provoked action starts the fight at once ----
  m = spawn('gallowdeer');
  const r1 = await quietLog(() => withRoll(0, () => Game.standoffTryAct('Forage')));
  ok('a provoked action starts the fight now', r1.provoked && Game.inCombat());
  m = spawn('gallowdeer');
  const r2 = await quietLog(() => withRoll(0.999, () => Game.standoffTryAct('Forage')));
  ok('an unprovoked action leaves you to it', !r2.provoked && !Game.inCombat());

  // ---- your own skills ----
  m = spawn('gallowdeer', { stance: 'hungry' }); // a hard getaway, so the skills show
  const leave0 = Game.standoffLeaveChance(), prov0 = Game.standoffProvokeChance('Forage');
  openSlots(Game, 4);
  giveAbility(Game, 'soft_step', { force: true });
  const leave1 = Game.standoffLeaveChance(), prov1 = Game.standoffProvokeChance('Forage');
  ok('Soft Step: quieter work and an easier getaway', prov1 < prov0 && leave1 > leave0, `provoke ${prov0}->${prov1}, leave ${leave0}->${leave1}`);
  giveAbility(Game, 'bird_whisperer', { force: true });
  ok('Bird Whisperer: sharper senses, easier getaway', Game.standoffLeaveChance() > leave1);
  m.watched = true;
  ok('having watched it makes leaving easier', Game.standoffLeaveChance() >= leave1);

  // ---- leaving ----
  m = spawn('gallowdeer', { stance: 'hungry' });
  const plan = { kind: 'home', target: home, path: [home], legs: 1 };
  Game.journeyStart(plan);
  const k0 = s.kcal, t0 = s.dayTicks || 0;
  const caught = await quietLog(() => withRoll(0.999, () => Game.journeyLeg()));
  ok('caught leaving: the fight starts and nothing is walked or charged', !caught.ok && caught.caught && Game.inCombat() && Game.map.px === away.x && s.kcal === k0 && (s.dayTicks || 0) === t0, JSON.stringify(caught));
  m = spawn('gallowdeer');
  Game.journeyStart(plan);
  const free = await quietLog(() => withRoll(0, () => Game.journeyLeg()));
  ok('slipping away: the leg is walked', free.ok && Game.map.px === home.x && Game.map.py === home.y, JSON.stringify(free));
  await quietLog(() => Game.travelTo(away.x, away.y));
  Game.journeyEnd();

  // ---- strike first ----
  m = spawn('gallowdeer');
  await quietLog(() => Game.standoffChoose('strike'));
  const deer = Game.tbfight && Game.tbfight.fighters.find(f => f.kind === 'monster');
  ok('strike first: the fight opens on your turn', Game.inCombat() && Game.tbIsPlayerTurn());
  ok('strike first: the deer hesitates its first turn', deer && deer.hesitate >= 1 && deer._unaware === true);

  // ---- shout: only the noise-fearing run ----
  const toad = (Game.data.monsters || []).find(d => d.fear === 'loud noise');
  m = spawn(toad.id);
  const tid = m.id;
  const sh = await quietLog(() => Game.standoffChoose('shout'));
  const fled = Object.values(Game.state.fledMonsters || {}).some(f => f.id === tid);
  ok('shouting drives off a noise-fearing monster, no fight', sh.gone && !Game.inCombat() && !Game.playerMonster());
  ok('a driven-off monster runs to a neighbouring place, it does not vanish', fled);
  m = spawn('gallowdeer');
  const sh2 = await quietLog(() => Game.standoffChoose('shout'));
  ok('shouting at something that does not fear noise starts the fight', sh2.fight && Game.inCombat());

  // ---- food: only the thief is bought off ----
  clear();
  s.inventory = (s.inventory || []).concat([{ name: 'Test ration', units: 2, kcalEach: 200, foodState: 'ready', edible: true }]);
  const foodUnits = () => s.inventory.filter(i => i && (i.kcalEach || 0) > 0).reduce((n, i) => n + (i.units || 0), 0);
  const f0 = foodUnits();
  m = spawn('lockpick_raccoon');
  const of = await quietLog(() => Game.standoffChoose('offer'));
  ok('food buys off the thief, and costs the food', of.gone && !Game.inCombat() && foodUnits() === f0 - 1);
  m = spawn('gallowdeer');
  const of2 = await quietLog(() => Game.standoffChoose('offer'));
  ok('food thrown at anything else is lost and the fight starts', of2.fight && Game.inCombat() && foodUnits() === f0 - 2);

  clear();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
