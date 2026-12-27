// Action clock unit test. Usage: node scripts/test-action-clock.js
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
global.fetch = (f) => Promise.resolve({ json: () => Promise.resolve(JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'))) });
// Seeded before loading: modules keep the Math.random they load with. SEED=n plays another run.
let _s = parseInt(process.env.SEED || '1', 10) | 0;
Math.random = () => { _s = _s + 0x6D2B79F5 | 0; let t = Math.imul(_s ^ _s >>> 15, 1 | _s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
require('./lib/whole-game')(); // every module, in index.html order
const Game = globalThis.Scattering.Game;

let pass = 0, fail = 0;
function eq(name, got, want) {
  if (got === want) { pass++; }
  else { fail++; console.log(`FAIL ${name}: got ${got}, want ${want}`); }
}

(async () => {
  await Game.init();
  Game.genRoster('Columbus, Ohio');
  Game.newGame('Columbus, Ohio', null, Game.generatedRoster[0].id);
  Game.depart();
  const s = Game.state.scholar;

  // 1. fresh clock
  eq('dayTicks starts 0', s.dayTicks, 0);
  eq('dayPart starts 0', Game.dayPart, 0);

  // 2. 31 ticks: no batch yet
  let batches = 0;
  const origBatch = Game.npcBatchTurn.bind(Game);
  Game.npcBatchTurn = () => { batches++; return origBatch(); };
  Game.tickAction(31);
  eq('31 ticks: no batch', batches, 0);
  eq('31 ticks: actionClock=31', s.actionClock, 31);
  eq('31 ticks: dayTicks=31', s.dayTicks, 31);

  // 3. 1 more tick: batch fires
  Game.tickAction(1);
  eq('32 ticks: 1 batch', batches, 1);
  eq('batch resets clock', s.actionClock, 0);
  eq('dayTicks=32', s.dayTicks, 32);

  // 4. 96 ticks: 3 batches, crosses 128 -> part turns
  const partBefore = Game.dayPart;
  Game.tickAction(96);
  eq('96 ticks: 3 more batches', batches, 4);
  eq('dayTicks=128', s.dayTicks, 128);
  eq('part advanced', Game.dayPart, partBefore + 1);

  // 5. engagement: engaged NPC doesn't wander
  Game.ensureVillagerPositions();
  const v = Game.state.village;
  // Who is about varies by run; with nobody here, stand one of them beside you.
  v.positions = v.positions || {};
  const rid = (v.roster || []).find(id => id !== Game.villagerId && v.positions[id]) || (v.roster || []).find(id => id !== Game.villagerId);
  if (rid && !v.positions[rid]) v.positions[rid] = { mx: 4, my: 4 };
  if (rid) {
    const px = v.positions[rid].mx, py = v.positions[rid].my;
    // A villager may walk over and start a new talk in any batch, which engages
    // them again (villagerInitiative). That is another talk, not this one: held
    // off here so only this engagement is counted (1 run in 7 met it).
    const visits = Game.villagerInitiative; Game.villagerInitiative = () => {};
    Game.setEngaged(rid, 10);
    // run 3 batches (fewer than the engagement duration)
    for (let i = 0; i < 3; i++) Game.npcBatchTurn();
    eq('engaged NPC stayed put', v.positions[rid].mx === px && v.positions[rid].my === py, true);
    eq('still engaged after 3 batches', Game.isEngaged(rid), true);
    for (let i = 0; i < 8; i++) Game.npcBatchTurn();
    eq('engagement lapsed after batches', Game.isEngaged(rid), false);
    Game.villagerInitiative = visits;
  } else console.log('SKIP engagement test: no NPC with position');

  // 6. day budget: fill to 512 -> day ends
  Game.npcBatchTurn = origBatch; // restore (avoid double counting)
  const dayBefore = s.day;
  s.dayTicks = 500; s.actionClock = 0; Game.dayPart = 3;
  Game.tickAction(12); // 512 -> day end
  eq('day advanced at 512 ticks', s.day, dayBefore + 1);
  eq('dayTicks reset', s.dayTicks, 0);

  // 7. combat suppresses the clock
  Game.tbfight = { dummy: true };
  const dt = s.dayTicks;
  Game.tickAction(10);
  eq('combat suppresses ticks', s.dayTicks, dt);
  Game.tbfight = null;

  // 8. NODE TRAVEL IS FREE (Steve 2026-10-05): crossing a node boundary costs
  // no ticks and no kcal — the steps to the edge already cost. (Break-it
  // travel 2026-10-08: the old "travel = 32 ticks" assertion predates the
  // free-travel rule; the world-advance on travel is throttled by
  // travelTimeStep, not by taxing the player's clock.)
  s.dayTicks = 0; s.actionClock = 0;
  const targets = Game.travelTargets().filter(t => !Game.travelBlockage(t.x, t.y));
  if (targets.length) {
    Game.travelTo(targets[0].x, targets[0].y);
    eq('travel costs 0 ticks (free by design)', s.dayTicks, 0);
  } else console.log('SKIP travel test: all targets blocked');

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('ERROR', e); process.exit(2); });
