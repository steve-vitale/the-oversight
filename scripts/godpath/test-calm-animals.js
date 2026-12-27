#!/usr/bin/env node
// test-calm-animals.js: Animal Ken's Calm reaches animals and goes by their
// state, not a coin (w12 2026-12-27, the lead's order from w15's find: Calm
// refused every beast on a fight board, all of them monsters, and its only
// target was a person who turned on you, which its own words said it could
// not calm). PREPARED: the bearer holds Animal Ken, out on ground with one
// animal in front of them, its fear (aware, pstate) and hunger set; each case
// presses Calm through Game.useAbility (precheck, cost, impl).
//   frightened -> settles where it stands (grazing, no longer watching you)
//   fed        -> settles
//   starving   -> refused before the beat is spent; the animal unchanged
//   at ease    -> refused: nothing to calm
//   cornered, or coming on but fed, or the land's apex predator -> it leaves
//     the ground (back to the tile's wildlife)
//   coming on and not fed -> refused
//   the same state settles the same whatever Math.random says (no roll)
//   one Calm row on the hunt card: the ability rows leave Calm out while an
//     animal is in front, and only Calm, and only then
//   in a fight there is nothing to calm (never a person, never a beast on a
//     fight board): not offered, and a press is refused without the turn.
// Usage: node scripts/godpath/test-calm-animals.js
'use strict';
const path = require('path');
const K = require(path.join(__dirname, 'lib.js'));
const T = K.reporter('calm animals');

(async () => {
  const Game = await K.load({ seed: 92917 });
  K.newRun(Game);
  K.giveAbility(Game, 'animal_ken', { force: true });
  const s = Game.state.scholar;
  const tile = () => Game.map.tiles[Game.map.py][Game.map.px];
  const offered = () => (Game.activatableAbilities() || []).find(x => x.id === 'animal_ken.calm_beast') || null;
  const put = (o) => {
    if (Game.tbfight && !Game.tbfight.over) { try { Game.tbEnd('fled'); } catch (e) { Game.tbfight = null; } }
    Game.tbfight = null; s.mx = 4; s.my = 4;
    s.animal = Object.assign({ id: 'white_tailed_deer', mx: 6, my: 4, aware: 0.2, stamina: 3, pstate: 'graze', edgeTurns: 0, wild: true, hunger: 50 }, o);
    return s.animal;
  };
  const press = (o) => {
    const a = put(o), wl0 = ((tile().wildlife || {})[a.id]) || 0, t0 = s.dayTicks, k0 = s.kcal;
    const off = offered();
    const r = Game.useAbility('animal_ken', 'calm_beast');
    const b = s.animal;
    return { offered: !!off, ok: off ? off.available : null, why: off ? off.why : null, r, there: !!b, pstate: b ? b.pstate : null, aware: b ? b.aware : null, left: !b && (((tile().wildlife || {})[a.id]) || 0) === wl0 + 1, paid: s.dayTicks !== t0 || s.kcal !== k0 };
  };
  const fr = press({ aware: 0.8, pstate: 'wary', hunger: 50 });
  T.ok('frightened (alert 0.8, hunger 50): Calm settles it where it stands', fr.offered && fr.ok && fr.r && fr.there && fr.pstate === 'graze' && fr.aware <= 0.1, JSON.stringify(fr));
  const fed = press({ aware: 0.2, pstate: 'graze', hunger: 20 });
  T.ok('fed (hunger 20): Calm settles it', fed.ok && fed.r && fed.there && fed.aware <= 0.1, JSON.stringify(fed));
  const st = press({ aware: 0.8, pstate: 'wary', hunger: 85 });
  T.ok('starving (hunger 85): refused before the beat is spent, the animal unchanged', st.offered && st.ok === false && /too hungry/.test(st.why || '') && !st.r && st.there && st.pstate === 'wary' && st.aware === 0.8 && !st.paid, JSON.stringify(st));
  const ease = press({ aware: 0.2, pstate: 'graze', hunger: 50 });
  T.ok('at ease (alert 0.2, hunger 50): refused, nothing to calm', ease.ok === false && /at ease/.test(ease.why || '') && !ease.r && ease.there, JSON.stringify(ease));
  const cor = press({ aware: 1, pstate: 'cornered', hunger: 50 });
  T.ok('cornered: Calm sends it off the ground (back to the tile\'s wildlife)', cor.ok && cor.r && cor.left, JSON.stringify(cor));
  const chg = press({ id: 'wild_boar', aware: 1, pstate: 'charging', hunger: 50 });
  T.ok('a boar charging, not fed: refused, its blood is up', chg.ok === false && /blood is up/.test(chg.why || '') && !chg.r && chg.there && chg.pstate === 'charging', JSON.stringify(chg));
  const chgFed = press({ id: 'wild_boar', aware: 1, pstate: 'charging', hunger: 20 });
  T.ok('a boar charging but fed: it turns and leaves the ground', chgFed.ok && chgFed.r && chgFed.left, JSON.stringify(chgFed));
  const bear = Game.isRegionPredator('black_bear') ? press({ id: 'black_bear', aware: 0.7, pstate: 'wary', hunger: 40 }) : null;
  T.ok('the land\'s apex predator, frightened: it leaves rather than grazing beside you', !bear || (bear.r && bear.left), JSON.stringify(bear));
  // The play loop's hunt card (fieldChoices): the row, its read, and a press.
  const row = (o) => { put(o); return (Game.fieldChoices() || []).find(c => c.id === 'calm') || null; };
  const rf = row({ aware: 0.8, pstate: 'wary', hunger: 50 }), rs = row({ aware: 0.8, pstate: 'wary', hunger: 85 }), re = row({ aware: 0.2, pstate: 'graze', hunger: 50 });
  T.ok('hunt card: frightened, a Calm row that says it would settle', !!rf && rf.ok !== false && /frightened/.test(rf.promise) && /settles/.test(rf.promise), JSON.stringify(rf));
  T.ok('hunt card: starving, the row is there, blocked, saying why', !!rs && rs.ok === false && /too hungry/.test(rs.promise), JSON.stringify(rs));
  T.ok('hunt card: at ease, no row (nothing to calm)', !re, JSON.stringify(re));
  put({ aware: 0.8, pstate: 'wary', hunger: 50 });
  const fd = Game.fieldDo('calm');
  T.ok('a press on the row is Calm itself: it settles', fd.ok && s.animal && s.animal.pstate === 'graze', JSON.stringify(fd));
  // No roll: the same state, any Math.random.
  const rnd = Math.random, outs = [];
  for (const v of [0, 0.49, 0.51, 0.999]) { Math.random = () => v; outs.push(press({ aware: 0.8, pstate: 'wary', hunger: 50 }).pstate); }
  Math.random = rnd;
  T.ok('no roll: a frightened deer settles whatever Math.random returns', outs.every(p => p === 'graze'), JSON.stringify(outs));
  // In a fight: nothing to calm (no person, no beast on a fight board).
  // One Calm row on the hunt card (w12 2026-12-27): with an animal in front
  // the hunt row is Calm; the place's ability rows (placeSkillActions) leave
  // it out there, and only it (Read Beast stays).
  const skillIds = () => (Game.placeSkillActions() || []).map(x => x.id);
  put({ aware: 0.8, pstate: 'wary', hunger: 85 });
  const sk = skillIds(), huntRow = (Game.fieldChoices() || []).filter(c => c.id === 'calm');
  T.ok('an animal in front: one Calm row, the hunt card\'s; the ability rows leave Calm out', huntRow.length === 1 && !sk.includes('animal_ken.calm_beast'), JSON.stringify({ sk, huntRow }));
  // Controls on the same filter, with the bar's list held still: another
  // ability row stays beside the animal, and with no animal in front Calm's
  // row is not taken out by this rule (the hunt card owns it only there).
  const aa0 = Game.activatableAbilities;
  Game.activatableAbilities = () => [{ id: 'animal_ken.calm_beast', name: 'Calm', context: 'explore', target: 'none', available: false, why: 'x' }, { id: 'test.other', name: 'Other', context: 'explore', target: 'none', available: true }];
  const withA = skillIds(); const keepA = s.animal; s.animal = null; const noA = skillIds(); s.animal = keepA;
  Game.activatableAbilities = aa0;
  T.ok('control: only Calm leaves beside the animal; another ability row stays', withA.join() === 'test.other', JSON.stringify(withA));
  T.ok('control: no animal in front, the rule takes nothing out', noA.join() === 'animal_ken.calm_beast,test.other', JSON.stringify(noA));
  put({ aware: 0.8, pstate: 'wary', hunger: 50 });
  const mon = ((Game.data.monsters || []).find(m => (m.wave | 0) === 1) || {}).id;
  K.fight(Game, mon);
  const inFight = !!(Game.tbfight && !Game.tbfight.over);
  const p = Game.tbFighter('p');
  const offF = offered();
  const rF = Game.useAbility('animal_ken', 'calm_beast');
  T.ok('in a fight: Calm is not offered, and a press is refused without the turn or the fight ending', inFight && !offF && rF === false && !(p && p.acted) && Game.tbfight && !Game.tbfight.over, JSON.stringify({ inFight, offF, rF, acted: p && p.acted }));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
