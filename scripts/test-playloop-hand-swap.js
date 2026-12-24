#!/usr/bin/env node
// test-playloop-hand-swap.js: what the bot holds in a fight (w6 r6, w10's
// sling question). Since "Ready" really puts a sling in hand and stows the
// blade (fieldChoices.js worn_is_no_choice), a hunt can leave the bearer
// holding a sling with no stones. The card then offers no Strike, and the
// fight bot never pressed the free swap: on seed 9338, 4 of 4 fights were
// fought with an empty phase sling and bow, and all 4 were lost.
// - fight-choice-bot.js handSwap: an empty sling is swapped for the hardest
//   hitter that can strike; a ranged weapon with a foe at arm's length is
//   swapped for a melee weapon that hits harder; nothing else.
// - playloop.js readyUsable: the hunt does not Ready a weapon with no ammo.
// The fight is the real game's (seed 64021, non-goal); the card, swap and
// hand are the engine's. Controls: FB_NOSWAP=1 and PL_READY_BLIND=1.
// Usage: node scripts/test-playloop-hand-swap.js
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const K = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));
const FB = require(path.join(ROOT, 'scripts', 'lib', 'fight-choice-bot.js'));
const PL = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
function withEnv(k, v, fn) { const was = process.env[k]; if (v == null) delete process.env[k]; else process.env[k] = v; try { return fn(); } finally { if (was == null) delete process.env[k]; else process.env[k] = was; } }

(async () => {
  const Game = await K.load({ seed: 64021 });
  K.newRun(Game);
  const s = Game.state.scholar;
  const P = PL.field.surface(Game);
  const def = id => Game.data.items.find(i => i.id === id);
  // The pack: a ranged weapon worn, a machete in the pack, stones as given.
  const kit = (ranged, stones, mx) => {
    s.equipped = {};
    s.inventory = [{ itemId: ranged, name: def(ranged).name, units: 1 }, { itemId: 'machete', name: def('machete').name, units: 1 }];
    if (stones) s.inventory.push({ itemId: 'stone', material: 'stone', name: 'stone', units: stones });
    Game.equip(0, 'ranged');
    K.fight(Game, 'hushwolf', { px: 4, py: 4, mx, my: 4, hp: 400 });
    for (let g = 0; g < 20 && Game.tbfight && !Game.tbfight.over && !Game.tbIsPlayerTurn(); g++) Game.tbAdvance();
  };
  // One turn of the fight bot on the real card; what it pressed and holds after.
  const turn = (env) => withEnv('FB_NOSWAP', env, () => {
    const st = FB.state({ weapons: P.weapons });
    const before = (Game.fightChoices() || {}).choices || [];
    FB.turn(P, st);
    return { first: st.log[0] || null, hand: (Game.equippedWeapon() || {}).itemId || 'hands', strikeOffered: before.some(c => /^act:strike:/.test(c.id)), swapOffered: before.filter(c => /^free:swap:/.test(c.id)).map(c => c.id) };
  });

  kit('phase_sling', 0, 5);
  const e = turn(null);
  ok('empty phase sling, foe at arm\'s length: the card offers no Strike, and a Draw the machete', !e.strikeOffered && e.swapOffered.some(id => /^free:swap:pack:/.test(id)), JSON.stringify(e));
  ok('the bot draws the machete (free), before anything else', /^free:swap:pack:/.test(e.first) && e.hand === 'machete', JSON.stringify(e));
  kit('phase_sling', 0, 5);
  const e0 = turn('1');
  ok('control FB_NOSWAP=1: it keeps the empty sling', e0.hand === 'phase_sling' && !/^free:swap:/.test(String(e0.first)), JSON.stringify(e0));

  // Through the play loop's own fight (choiceFight builds the fight bot with
  // the pack's weapons).
  kit('phase_sling', 0, 5);
  const pctx = {};
  PL.averse.choiceFight(P, pctx);
  ok('the play loop\'s fight draws the machete from an empty sling', (Game.equippedWeapon() || {}).itemId === 'machete' && /^free:swap:/.test(String(((pctx.plFight || {}).st || { log: [] }).log[0])), JSON.stringify(((pctx.plFight || {}).st || {}).log));

  // ... and the turn it drew it in is still its own: it strikes.
  const nextPress = (env) => withEnv('FB_FREEENDS', env, () => {
    kit('phase_sling', 0, 5);
    const c = {};
    PL.averse.choiceFight(P, c); // draws
    const mine = !!(Game.fightChoices() || {}).mine;
    const acted = !!(Game.fightChoices() || {}).acted;
    if (mine) PL.averse.choiceFight(P, c);
    return { mine, acted, log: ((c.plFight || {}).st || { log: [] }).log, turn: ((c.plFight || {}).st || {}).turn };
  });
  const np = nextPress(null);
  ok('drawing is free: the same turn goes on, and the next press is the blow', np.mine && !np.acted && /^act:strike:/.test(String(np.log[1])), JSON.stringify(np));
  const np0 = nextPress('1');
  ok('control FB_FREEENDS=1: the draw ends the turn, no blow in it', np0.turn === np.turn + 1 && !/^act:strike:/.test(String(np0.log[1])), JSON.stringify(np0));
  // Bare hands, the machete in the pack (the fight fixture's kit).
  s.equipped = {};
  s.inventory = [{ itemId: 'machete', name: def('machete').name, units: 1 }];
  K.fight(Game, 'hushwolf', { px: 4, py: 4, mx: 5, my: 4, hp: 400 });
  for (let g = 0; g < 20 && Game.tbfight && !Game.tbfight.over && !Game.tbIsPlayerTurn(); g++) Game.tbAdvance();
  const bh = turn(null);
  ok('bare hands with a machete in the pack: it draws the machete', /^free:swap:pack:/.test(bh.first) && bh.hand === 'machete', JSON.stringify(bh));

  kit('sling', 12, 5);
  const c = turn(null);
  ok('a sling (8) with stones, foe at arm\'s length: draws the machete (35)', /^free:swap:pack:/.test(c.first) && c.hand === 'machete', JSON.stringify(c));
  kit('phase_sling', 12, 5);
  const q = turn(null);
  ok('a phase sling (35) with stones at arm\'s length: no harder blade, it keeps the sling', q.hand === 'phase_sling' && !/^free:swap:/.test(String(q.first)), JSON.stringify(q));
  kit('sling', 12, 8);
  const far = turn(null);
  ok('a sling with stones and the foe at range: it keeps the sling', far.hand === 'sling' && !/^free:swap:/.test(String(far.first)), JSON.stringify(far));

  // The hunt's Ready of a weapon with no ammo.
  const PP = { packAmmo: idx => (idx === 3 ? { ammo: 'stone', have: 0 } : idx === 4 ? { ammo: 'stone', have: 6 } : null) };
  const ctx = {};
  ok('readyUsable: a sling with no stones is not readied', PL.sense.readyUsable(PP, ctx, { id: 'ready:3:ranged:stow' }) === null && ctx.plReadyNoAmmo === 1);
  ok('readyUsable: a sling with stones, or a blade, is', PL.sense.readyUsable(PP, ctx, { id: 'ready:4:ranged' }) && PL.sense.readyUsable(PP, ctx, { id: 'ready:5:melee' }));
  ok('control PL_READY_BLIND=1: the empty sling is readied', withEnv('PL_READY_BLIND', '1', () => !!PL.sense.readyUsable(PP, {}, { id: 'ready:3:ranged:stow' })));
  // The other driver (FB.drive), whole fights: last, since they end the bearer's kit.
  const drove = (env) => withEnv('FB_FREEENDS', env, () => {
    s.health = Game.maxHealth(); Game.over = false; Game.state.over = false; // the last arm fought to the end
    kit('phase_sling', 0, 5);
    const waits = []; const w0 = Game.tbPlayerWait;
    Game.tbPlayerWait = function () { waits.push(st.log.slice()); return w0.apply(this, arguments); };
    const st = FB.state({ weapons: P.weapons });
    try { FB.drive(Game, st); } finally { Game.tbPlayerWait = w0; }
    return waits.filter(l => /^free:/.test(String(l[l.length - 1]))).length;
  });
  ok('the driver never waits a turn out over a free press', drove(null) === 0);
  ok('control FB_FREEENDS=1: it draws and waits the turn out', drove('1') > 0);
  console.log(`${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
