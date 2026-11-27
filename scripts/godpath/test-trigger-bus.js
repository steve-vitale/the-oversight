// scripts/godpath/test-trigger-bus.js — the trigger bus (build engine phase 2).
//
// Proves, through the real combat routes (tbPlayerStrike / tbDamage):
//   - the events are raised from game code, not only from a test;
//   - the build-around payoffs ride the bus with their old numbers;
//   - a villager who holds a piece gets the same effect as the player;
//   - a data entry's `triggers: [{on, if, do}]` fires for its holder only;
//   - a failing control (the hook removed) really fails.
'use strict';
const K = require('./lib');
const T = K.reporter('trigger-bus');

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  const S = globalThis.Scattering, Bus = S.triggers, BA = S.buildarounds;
  let s, v, npc, p, vf, m;

  // A real fight with the player, one villager companion and one monster.
  function fresh(monsterHp) {
    G.tbfight = null; G.over = false;
    K.newRun(G);
    s = G.state.scholar; v = G.state.village;
    npc = v.roster.find(id => id !== G.villagerId && G.npcAge(id) >= 18);
    K.openSlots(G, 6); s.abilities = []; s.activeSynergies = [];
    v.npcAbilities = v.npcAbilities || {}; v.npcAbilities[npc] = [];
    v.npcSynergies = {};
    s.mx = 2; s.my = 4;
    G.ensureVillagerPositions();
    for (const k of Object.keys(v.positions)) v.positions[k] = { mx: 8, my: 8 };
    v.positions[npc] = { mx: 2, my: 5 };
    v.roster = [G.villagerId, npc];
    s.monster = { id: 'hushwolf', mx: 6, my: 4 };
    G.startCombat('hushwolf');
    p = G.tbFighter('p');
    vf = G.tbfight.fighters.find(f => f.kind === 'villager');
    m = G.tbfight.fighters.find(f => f.kind === 'monster');
    m.mx = 3; m.my = 4; m.hp = m.maxHp = monsterHp || 5000;
    p.hp = p.maxHp = 100; s.health = 100;
    Bus.resetStats(); Bus.reindex();
  }
  const hitAs = (who) => who === 'p'
    ? G.tbDamage(m.key, 5, 'you', null, { quiet: true, trig: { strike: true } })
    : G.tbDamage(m.key, 5, vf.name, vf.key, { strike: true });
  const swing = (actor) => G.trig('onStrike', { actor, target: m, mult: 1 }).mult;

  T.section('the bus exists and names its events');
  T.ok('Scattering.triggers is loaded', !!Bus && typeof Bus.emit === 'function');
  const need = ['onStrike', 'onHit', 'onCrit', 'onKill', 'onStatusApplied', 'onStatusExpired', 'onDodge', 'onBlocked', 'onAllyHit', 'onEat', 'onFeast', 'onDayTick'];
  T.ok('all twelve public events are declared', need.every(e => Bus.EVENTS[e]), need.filter(e => !Bus.EVENTS[e]).join(','));

  T.section('game code raises the events');
  fresh();
  T.ok('the fight has a player, a villager and a monster', !!(p && vf && m));
  const before = m.hp;
  T.ok('a real player strike resolves', G.tbPlayerStrike(m.key) === true && m.hp < before, m.hp);
  T.ok('tbPlayerStrike raised onStrike', Bus.stats.emitted.onStrike === 1, JSON.stringify(Bus.stats.emitted));
  T.ok('tbDamage raised onHit for it', Bus.stats.emitted.onHit === 1, JSON.stringify(Bus.stats.emitted));
  Bus.resetStats();
  G.tbDamage(vf.key, 6, 'the wolf', m.key);
  T.ok('a blow on a villager raises onAllyHit', Bus.stats.emitted.onAllyHit === 1, JSON.stringify(Bus.stats.emitted));
  Bus.resetStats();
  m.hp = 3; hitAs('p');
  T.ok('a killing blow raises onKill', !m.alive && Bus.stats.emitted.onKill === 1, JSON.stringify(Bus.stats.emitted));
  Bus.resetStats();
  BA.onDayTick(G);
  T.ok('dawn raises onDayTick', Bus.stats.emitted.onDayTick === 1);

  T.section('blood_frenzy on the bus: same numbers (1, 1, 2, 1…)');
  fresh();
  K.giveAbility(G, 'blood_frenzy');
  const seq = [];
  for (let i = 0; i < 6; i++) { seq.push(swing(p)); hitAs('p'); }
  T.ok('player: every third consecutive hit is the x2', seq.join(',') === '1,1,2,1,1,2', seq.join(','));
  hitAs('p'); hitAs('p');
  G.trig('onMiss', { actor: p, target: m });
  T.ok('player: a miss breaks the count', swing(p) === 1);

  T.section('holder parity: a villager who holds it gets the same swing');
  fresh();
  T.ok('control: a villager without the ability swings x1', (hitAs('v'), hitAs('v'), swing(vf)) === 1);
  fresh();
  v.npcAbilities[npc] = ['blood_frenzy'];
  const vseq = [];
  for (let i = 0; i < 6; i++) { vseq.push(swing(vf)); hitAs('v'); }
  T.ok('villager: the same 1,1,2 rhythm', vseq.join(',') === '1,1,2,1,1,2', vseq.join(','));
  T.ok('the villager\'s frenzy is their own — the player still swings x1', swing(p) === 1);
  T.ok('nothing was written for the player', !(G.tbfight.buildaround || {}).frenzy);
  fresh();
  v.npcAbilities[npc] = ['feast_engine'];
  vf.hp = vf.maxHp;
  T.ok('villager feast_engine: full HP swings x1.25', swing(vf) === 1.25, swing(vf));
  vf.hp = vf.maxHp - 1;
  T.ok('villager feast_engine: hurt swings x1', swing(vf) === 1);
  fresh();
  v.npcAbilities[npc] = ['trophy_room'];
  const first = G.tbfight.fighters.find(f => f.kind === 'monster');
  first.hp = 2; G.tbDamage(first.key, 5, vf.name, vf.key, { strike: true });
  T.ok('villager trophy_room: their kill marks the type for the day', ((v.buildaroundNpc || {})[npc] || {}).trophyMark === 'hushwolf', JSON.stringify(v.buildaroundNpc));
  T.ok('villager trophy_room: +25% against the marked type', BA.trophyMult(G, { monsterId: 'hushwolf' }, vf) === 1.25);
  T.ok('the player has no mark from the villager\'s kill', BA.trophyMult(G, { monsterId: 'hushwolf' }) === 1);

  T.section('failing control: remove the hook and the payoff is gone');
  fresh();
  K.giveAbility(G, 'blood_frenzy');
  const realTrig = G.trig;
  G.trig = function (event, ctx) { return ctx || {}; };
  let dead;
  try { hitAs('p'); hitAs('p'); dead = BA.frenzyMult(G); } finally { G.trig = realTrig; }
  T.ok('with Game.trig stubbed out the frenzy never builds', dead === 1, dead);
  hitAs('p'); hitAs('p');
  T.ok('with the hook restored it builds again', BA.frenzyMult(G) === 2);

  T.section('data triggers: {on, if, do} fire for the holder only');
  const SYN = { id: '_test_brand', name: 'Test Brand', requires: [], modifiers: [],
    triggers: [{ on: 'onHit', if: { strike: true, targetLacks: 'burn' }, do: [{ op: 'status', id: 'burn', to: 'target' }] }] };
  G.data.synergies.push(SYN);
  try {
    fresh();
    hitAs('p');
    T.ok('control: nobody holds it, nothing burns', !G.hasStatus(m, 'burn'));
    s.activeSynergies = ['_test_brand'];
    hitAs('p');
    T.ok('player holder: the strike leaves the monster burning', G.hasStatus(m, 'burn'));
    T.ok('the bus counted the firing', Bus.stats.fired._test_brand === 1, JSON.stringify(Bus.stats.fired));
    hitAs('p');
    T.ok('the `if` gate holds: an already-burning target is not re-lit', Bus.stats.fired._test_brand === 1);
    fresh();
    v.npcSynergies[npc] = ['_test_brand'];
    hitAs('p');
    T.ok('the player does not borrow the villager\'s piece', !G.hasStatus(m, 'burn'));
    hitAs('v');
    T.ok('villager holder: their strike leaves the monster burning', G.hasStatus(m, 'burn'));
    // A chain that feeds itself stays bounded.
    SYN.triggers = [{ on: 'onHit', do: [{ op: 'damage', amount: 1, to: 'target', quiet: true }] }];
    fresh();
    s.activeSynergies = ['_test_brand'];
    hitAs('p');
    T.ok('a self-feeding chain stops at the depth cap', Bus.stats.emitted.onHit === Bus.MAX_DEPTH && Bus.stats.fired._test_brand === Bus.MAX_DEPTH, JSON.stringify(Bus.stats));
    // every / oncePerFight gates.
    SYN.triggers = [{ on: 'onHit', if: { every: 3 }, do: [{ op: 'push', tiles: 1, to: 'target' }] },
      { on: 'onHit', if: { oncePerFight: true }, do: [{ op: 'status', id: 'slow', to: 'target' }] }];
    fresh();
    s.activeSynergies = ['_test_brand'];
    const x0 = m.mx;
    hitAs('p'); hitAs('p');
    T.ok('every:3 has not fired after two hits', m.mx === x0);
    hitAs('p');
    T.ok('every:3 fires on the third — the monster is shoved a tile (board, not numbers)', m.mx === x0 + 1, m.mx);
    T.ok('oncePerFight fired exactly once', Bus.stats.fired._test_brand === 2, JSON.stringify(Bus.stats.fired));
  } finally {
    G.data.synergies.splice(G.data.synergies.indexOf(SYN), 1);
    Bus.reindex();
  }

  T.ok('no handler or op error was counted', Bus.stats.errors === 0, Bus.stats.errors);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
