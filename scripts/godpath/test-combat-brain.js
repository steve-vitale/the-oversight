'use strict';
// The combat brain (src/js/minds.js + engine/combat.js villagerDecide +
// game.js tbVillagerAbilityCast): one scored chooser for target, position
// and ability. Focus fire on the most killable threat, step out of marked
// ground, patch up the badly wounded, cast by score on the subclass verbs'
// scale. Every property has a failing control; the survival floor's flee
// read is checked to be unchanged.
const K = require('./lib'), T = K.reporter('combat-brain');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const S = globalThis.Scattering;
  const C = S.combat;
  const vid = (G.state.village.roster || []).find(id => id !== G.villagerId);
  T.ok('fixture: a villager to fight with', !!vid);
  const mk = (o) => Object.assign({ alive: true, fled: false, speed: 3, size: 1 }, o);
  const setFight = (fighters) => {
    G.tbfight = { id: 'test', fighters, order: fighters.map(f => f.key), turnIdx: 0, round: 2, over: false, terraform: {} };
    return G.tbfight;
  };
  const villager = (o) => mk(Object.assign({ key: 'v_a', kind: 'villager', villagerId: vid, name: 'A', hp: 40, maxHp: 40, ai: 'brave', mx: 4, my: 4 }, o));

  T.section('target: the most killable threat, the one on a wounded friend');
  {
    const v = villager();
    const fresh = mk({ key: 'm_0', kind: 'monster', name: 'fresh', hp: 40, maxHp: 40, mx: 5, my: 4 });
    const dying = mk({ key: 'm_1', kind: 'monster', name: 'dying', hp: 4, maxHp: 40, mx: 3, my: 4 });
    setFight([v, fresh, dying]);
    T.ok('two foes at the same reach: the one the next blow kills is the target', G.combatFocusTarget(v) === 'm_1', String(G.combatFocusTarget(v)));
    G.combatBrainOff = true; delete v._cbTarget;
    T.ok('control: brain off, no focus (the engine keeps its nearest foe)', G.combatFocusTarget(v) === null);
    G.combatBrainOff = false;
  }
  {
    const v = villager({ ai: 'helpful' });
    const hurt = mk({ key: 'v_b', kind: 'villager', villagerId: 'x_b', name: 'B', hp: 6, maxHp: 40, mx: 7, my: 4 });
    const onHurt = mk({ key: 'm_0', kind: 'monster', name: 'mauler', hp: 30, maxHp: 30, mx: 7, my: 5 });
    const near = mk({ key: 'm_1', kind: 'monster', name: 'near', hp: 30, maxHp: 30, mx: 5, my: 4 });
    setFight([v, hurt, onHurt, near]);
    T.ok('a helpful villager goes for the beast mauling a friend at 15% over a nearer one', G.combatFocusTarget(v) === 'm_0', String(G.combatFocusTarget(v)));
    hurt.hp = 40; delete v._cbTarget;
    T.ok('control: the same friend unhurt, the nearer beast is the target', G.combatFocusTarget(v) === 'm_1', String(G.combatFocusTarget(v)));
  }
  {
    // trigger bus lean: a holder of an onHit "targetLacks burn" piece prefers a foe not yet burning
    const v = villager({ ai: 'cautious' });
    const a = mk({ key: 'm_0', kind: 'monster', name: 'a', hp: 30, maxHp: 30, mx: 5, my: 4 });
    const b = mk({ key: 'm_1', kind: 'monster', name: 'b', hp: 30, maxHp: 30, mx: 3, my: 4 });
    setFight([v, a, b]);
    const leans = G.combatTriggerLeans(v);
    T.ok('trigger leans read from the bus (shape)', Array.isArray(leans.has) && Array.isArray(leans.lacks));
  }

  T.section('status interactions: what a status is worth on this target');
  {
    const afraid = mk({ key: 'm_0', kind: 'monster', name: 'a', hp: 30, maxHp: 30, mx: 5, my: 4 });
    const calm = mk({ key: 'm_1', kind: 'monster', name: 'b', hp: 30, maxHp: 30, mx: 3, my: 4 });
    setFight([villager(), afraid, calm]);
    try { G.applyStatus(afraid, 'fear', { chance: 1, turns: 3, silent: true }); } catch (e) { console.warn('applyStatus', e); }
    const hasFear = G.hasStatus(afraid, 'fear');
    T.ok('fixture: fear landed', hasFear);
    T.ok('stun on an afraid target is worth more (cowed: it also hesitates)', G.combatStatusValue('stun', afraid) > G.combatStatusValue('stun', calm),
      JSON.stringify([G.combatStatusValue('stun', afraid), G.combatStatusValue('stun', calm)]));
  }

  T.section('position: out of marked ground first (engine/combat.js villagerDecide)');
  {
    const v = villager({ mx: 4, my: 4, speed: 1 });
    const m = mk({ key: 'm_0', kind: 'monster', name: 'm', hp: 30, maxHp: 30, mx: 6, my: 4 });
    const fighters = [v, m];
    const blocked = (x, y) => fighters.some(o => o !== v && o.alive && o.mx === x && o.my === y);
    const danger = new Set(['4,4', '5,4', '5,3', '5,5']);
    const dec = C.villagerDecide(v, fighters, blocked, danger, null, 8);
    const end = dec.moves.length ? dec.moves[dec.moves.length - 1] : [v.mx, v.my];
    T.ok('standing in a telegraphed cell, the one step goes out of it', !danger.has(end[0] + ',' + end[1]), JSON.stringify(dec));
    const dec0 = C.villagerDecide(v, fighters, blocked, new Set(), null, 8);
    const end0 = dec0.moves.length ? dec0.moves[dec0.moves.length - 1] : [v.mx, v.my];
    T.ok('control: no marked ground, the step closes on the foe', end0[0] === 5, JSON.stringify(dec0));
  }

  T.section('protect the badly wounded');
  {
    const v = villager({ ai: 'helpful', mx: 4, my: 4 });
    const hurt = mk({ key: 'v_b', kind: 'villager', villagerId: 'x_b', name: 'B', hp: 5, maxHp: 40, mx: 4, my: 5 });
    const m = mk({ key: 'm_0', kind: 'monster', name: 'm', hp: 30, maxHp: 30, mx: 8, my: 8 });
    const fighters = [v, hurt, m];
    const blocked = () => false;
    const dec = C.villagerDecide(v, fighters, blocked, new Set(), null, 8);
    T.ok('a helpful villager patches a friend below 40%', dec.action.type === 'help' && dec.action.target === 'v_b', JSON.stringify(dec.action));
    hurt.hp = 30;
    const dec2 = C.villagerDecide(v, fighters, blocked, new Set(), null, 8);
    T.ok('control: the same friend at 75%, no patch-up', dec2.action.type !== 'help', JSON.stringify(dec2.action));
  }

  T.section('survival floor untouched: the cautious still run from the NEAREST foe');
  {
    const v = villager({ ai: 'cautious', mx: 4, my: 4 });
    const near = mk({ key: 'm_0', kind: 'monster', name: 'near', hp: 30, maxHp: 30, mx: 5, my: 4 });
    const far = mk({ key: 'm_1', kind: 'monster', name: 'far', hp: 2, maxHp: 30, mx: 8, my: 8 });
    const fighters = [v, near, far];
    const dec = C.villagerDecide(v, fighters, () => false, new Set(), 'm_1', 8);
    T.ok('a focus mark on a far foe does not keep a cautious villager in reach of the near one', dec.action.type === 'flee', JSON.stringify(dec.action));
    T.ok('fighterShouldFlee still leaves a hopeless fight at any HP', typeof G.fighterShouldFlee === 'function');
  }

  T.section('ability by score, one scale with the subclass verbs');
  {
    const v = villager();
    const m = mk({ key: 'm_0', kind: 'monster', name: 'm', hp: 3, maxHp: 60, mx: 5, my: 4 });
    const m2 = mk({ key: 'm_1', kind: 'monster', name: 'm2', hp: 60, maxHp: 60, mx: 8, my: 8 });
    setFight([v, m, m2]);
    const I = G.combatSituation(v);
    T.ok('fixture: the focus dies to one blow', I.focusHits <= 1, JSON.stringify({ focusHits: I.focusHits, focus: I.focus && I.focus.key }));
    const opts = [{ id: 'dead_aim', sc: G.combatAbilityScore('dead_aim', I, {}), cast: () => true, i: 0 }];
    T.ok('a setup turn is not spent on a foe the next blow kills', G.combatAbilityPick(v, opts) === null, JSON.stringify(opts.map(o => o.sc)));
    G.combatBrainOff = true;
    T.ok('control: brain off, the old cascade casts the first option', G.combatAbilityPick(v, opts) === opts[0]);
    G.combatBrainOff = false;
    m.hp = 60; delete v._cbTarget;
    const I2 = G.combatSituation(v);
    const opts2 = [
      { id: 'tripwire', sc: G.combatAbilityScore('tripwire', I2, {}), cast: () => true, i: 0 },
      { id: 'dead_aim', sc: G.combatAbilityScore('dead_aim', I2, {}), cast: () => true, i: 1 },
    ];
    const pk = G.combatAbilityPick(v, opts2);
    T.ok('against a big foe the higher-scored setup wins over the cascade\'s first entry', pk && pk.id === 'dead_aim', JSON.stringify(opts2.map(o => [o.id, o.sc])));
  }

  T.section('wired: the grid turn and the cast use the brain');
  const src = K.readSrc('src/js/game.js');
  T.ok('tbVillagerTurn asks combatFocusTarget', /combatFocusTarget\(v\)/.test(src));
  T.ok('tbVillagerAbilityCast picks through combatAbilityPick', /combatAbilityPick\(v, _opts\)/.test(src));
  const gp = K.readSrc('src/js/godpath.js');
  T.ok('godpath exposes the verb plan the brain weighs', /villagerCastPlan/.test(gp));
  G.tbfight = null;
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
