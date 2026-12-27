// scripts/godpath/test-evolution-behaviours.js: evolutions that change play
// (build engine phase 2).
//
// Fourteen more evolutions traded part of a flat number for a behaviour on
// the trigger bus (three were converted earlier the same day). Each is
// proven through the real routes with a control that does not hold it. The
// second half proves the load-time repair: chooseEvolution copies modifiers
// onto the held ability, so a save that already held a converted evolution
// kept the old multiplier and also gained the new trigger.
'use strict';
const K = require('./lib');
const T = K.reporter('evolution-behaviours');

// A real save/load boundary in node: the game writes through localStorage.
const saves = new Map();
global.localStorage = { getItem: k => (saves.has(String(k)) ? saves.get(String(k)) : null), setItem: (k, v) => { saves.set(String(k), String(v)); }, removeItem: k => { saves.delete(String(k)); }, key: i => [...saves.keys()][i] || null, get length() { return saves.size; } };

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  const S = globalThis.Scattering, Bus = S.triggers;
  let s, v, p, m, m2, vf, f, npc;
  const fixed = (x, fn) => { const r = Math.random; Math.random = () => x; try { return fn(); } finally { Math.random = r; } };
  const EVO = id => G.data.evolutions.evolutions.find(x => x.id === id);
  function fresh(evoId, o) {
    o = o || {};
    G.tbfight = null; G.over = false;
    K.newRun(G);
    s = G.state.scholar; v = G.state.village;
    npc = v.roster.find(id => id !== G.villagerId && G.npcAge(id) >= 18);
    K.openSlots(G, 6); s.abilities = []; s.activeSynergies = []; s.statuses = []; s.equipped = {}; s.kcal = 5000; s.health = 100;
    if (evoId) { const d = EVO(evoId); s.abilities.push({ id: evoId, name: d.name, level: 3, xp: 0, evolvedFrom: 'rage', evolution: { id: evoId, modifiers: JSON.parse(JSON.stringify(d.modifiers || [])), flags: (d.flags || []).slice() } }); }
    if (o.noFight) { Bus.resetStats(); Bus.reindex(); return; }
    s.mx = 2; s.my = 4;
    G.ensureVillagerPositions();
    for (const k of Object.keys(v.positions)) v.positions[k] = { mx: 8, my: 8 };
    if (o.ally) { v.positions[npc] = { mx: 2, my: 5 }; v.roster = [G.villagerId, npc]; } else v.roster = [G.villagerId];
    s.monster = { id: 'hushwolf', mx: 6, my: 4 };
    G.startCombat('hushwolf');
    f = G.tbfight; p = G.tbFighter('p');
    vf = f.fighters.find(x => x.kind === 'villager') || null;
    m = f.fighters.find(x => x.kind === 'monster');
    m.mx = 3; m.my = 4; m.hp = m.maxHp = 5000; m.blind = 0; m.statuses = []; m.telegraph = null;
    p.mx = 2; p.my = 4; p.hp = p.maxHp = 100; s.health = 100; p.acted = false;
    m2 = Object.assign({}, m, { key: 'm_9', mx: 8, my: 0, statuses: [], telegraph: null });
    f.fighters.push(m2);
    f.order = ['p', m.key, 'm_9'].concat(vf ? [vf.key] : []); f.turnIdx = 0;
    Bus.resetStats(); Bus.reindex();
  }
  const hit = (n) => G.tbDamage(m.key, n, 'you', null, { quiet: true, trig: { strike: true } });
  const wolfHits = (n, who) => fixed(0.99, () => G.tbDamage(who || 'p', n, 'the wolf', m.key));

  T.section('data contract');
  const NEW = ['fieldcraft__bloodline', 'fieldcraft__herd_dream', 'craft__waste_not', 'social__kingmaker', 'exploration__path_lord', 'latent_knack__old_blood', 'latent_knack__second_sight', 'system_utility__sovereign', 'system_utility__hearth', 'system_strange__beautiful_chaos', 'system_strange__method_madness', 'system_social__beloved', 'system_social__puppet', 'system_dark__titan'];
  const OLD = { fieldcraft__bloodline: 0.15, fieldcraft__herd_dream: 0.2, craft__waste_not: 1.6, social__kingmaker: 1.5, exploration__path_lord: 0.5, latent_knack__old_blood: 1.2, latent_knack__second_sight: 0.25, system_utility__sovereign: 1.6, system_utility__hearth: 1.3, system_strange__beautiful_chaos: 0.2, system_strange__method_madness: 1.5, system_social__beloved: 1.6, system_social__puppet: 0.35, system_dark__titan: 50 };
  const all = G.data.evolutions.evolutions;
  T.ok('fourteen more evolutions carry triggers', NEW.every(id => (EVO(id).triggers || []).length >= 1), NEW.filter(id => !(EVO(id).triggers || []).length).join(','));
  T.ok('each kept a number, and a smaller one than before', NEW.every(id => { const mo = EVO(id).modifiers[0], was = OLD[id]; return mo && (was < 1 && mo.op === 'multiply' ? mo.value > was && mo.value < 1 : Math.abs(mo.value - (mo.op === 'multiply' ? 1 : 0)) < Math.abs(was - (mo.op === 'multiply' ? 1 : 0))); }), NEW.filter(id => EVO(id).modifiers[0].value === OLD[id]).join(','));
  T.ok('every trigger names a declared event and a known op', NEW.every(id => EVO(id).triggers.every(t => Bus.EVENTS[t.on] && [].concat(t.do).every(d => Bus.ops[d.op]))));
  T.ok('each card says what it does and what it was', NEW.every(id => /was a flat/.test(EVO(id).needle.delta) && EVO(id).verb.length > 40));
  // The numeric-only evolutions that remain, by name. A new numeric-only
  // evolution (or one of these gaining a behaviour) must update this list.
  const numericOnly = all.filter(e => !(e.triggers || []).length && !(e.flags || []).length).map(e => e.id).sort();
  T.ok('numeric-only evolutions are exactly the four whose domains raise no bus event', numericOnly.join() === ['exploration__far_seer', 'investigation__cold_case', 'investigation__mind_reader', 'social__confessor'].join(), numericOnly.join(','));

  T.section('bloodline: a bleeding foe cannot get away');
  fresh('fieldcraft__bloodline'); G.applyStatus(m, 'bleed', { by: 'p', silent: true }); hit(10);
  T.ok('held, target bleeding: rooted', (m._frozen || 0) > 0 || G.hasStatus(m, 'frozen'));
  fresh('fieldcraft__bloodline'); hit(10);
  T.ok('held, target not bleeding: free', !((m._frozen || 0) > 0) && !G.hasStatus(m, 'frozen'));
  fresh(); G.applyStatus(m, 'bleed', { by: 'p', silent: true }); hit(10);
  T.ok('control: not held, a bleeding wolf is not rooted', !((m._frozen || 0) > 0) && !G.hasStatus(m, 'frozen'));

  T.section('path lord: the first step each turn is free');
  fresh('exploration__path_lord'); let mv = p.moveLeft;
  G.trig('onMove', { actor: p, tiles: 1 });
  T.ok('held: the step is handed back', p.moveLeft === mv + 1, JSON.stringify({ mv, now: p.moveLeft }));
  G.trig('onMove', { actor: p, tiles: 1 });
  T.ok('...once a turn', p.moveLeft === mv + 1);
  fresh(); mv = p.moveLeft; G.trig('onMove', { actor: p, tiles: 1 });
  T.ok('control: not held, nothing handed back', p.moveLeft === mv);

  T.section('old blood: struck when nearly down, once a fight');
  fresh('latent_knack__old_blood'); p.hp = 30; s.health = 30; let took = wolfHits(5);
  T.ok('held, below 35%: 20 HP comes back around the blow', p.hp === 30 + 20 - took, JSON.stringify({ hp: p.hp, took }));
  const after = p.hp; took = wolfHits(5);
  T.ok('...once a fight', p.hp === after - took);
  fresh('latent_knack__old_blood'); p.hp = 90; s.health = 90; took = wolfHits(5);
  T.ok('held, healthy: nothing', p.hp === 90 - took);
  fresh(); p.hp = 30; s.health = 30; took = wolfHits(5);
  T.ok('control: not held, no blood wakes', p.hp === 30 - took);

  T.section('second sight: the first attacker each fight loses its next attack');
  fresh('latent_knack__second_sight'); wolfHits(5);
  T.ok('held: the wolf hesitates', (m.hesitate || 0) >= 1);
  m.hesitate = 0; m.statuses = []; wolfHits(5);
  T.ok('...only the first time', !(m.hesitate > 0));
  fresh(); wolfHits(5);
  T.ok('control: not held, no hesitation', !(m.hesitate > 0));

  T.section('beautiful chaos: a miss still costs the target');
  fresh('system_strange__beautiful_chaos'); G.trig('onMiss', { actor: p, target: m });
  T.ok('held: the wolf you missed hesitates', (m.hesitate || 0) >= 1);
  fresh(); G.trig('onMiss', { actor: p, target: m });
  T.ok('control: not held, a miss is a miss', !(m.hesitate > 0));

  T.section('method in madness: every state you inflict also wounds');
  fresh('system_strange__method_madness'); let h0 = m.hp; G.applyStatus(m, 'slow', { by: 'p', silent: true });
  T.ok('held: slowing the wolf also deals 6 or more', h0 - m.hp >= 6 && h0 - m.hp <= 10, h0 - m.hp);
  fresh('system_strange__method_madness'); h0 = m.hp; G.applyStatus(m, 'slow', { by: m2.key, silent: true });
  T.ok('a state someone else inflicted pays nothing', m.hp === h0);
  fresh(); h0 = m.hp; G.applyStatus(m, 'slow', { by: 'p', silent: true });
  T.ok('control: not held, a state is only a state', m.hp === h0);

  T.section('beloved monster: hurt an ally and answer for it');
  fresh('system_social__beloved', { ally: true }); h0 = m.hp; wolfHits(8, vf.key);
  T.ok('held: the wolf that hit your ally takes 10 or more back', h0 - m.hp >= 10 && h0 - m.hp <= 15, h0 - m.hp);
  wolfHits(8, vf.key);
  T.ok('...once a turn', h0 - m.hp <= 15);
  fresh('system_social__beloved', { ally: true }); h0 = m.hp; wolfHits(8);
  T.ok('a blow on you is not a blow on an ally', m.hp === h0);
  fresh(null, { ally: true }); h0 = m.hp; wolfHits(8, vf.key);
  T.ok('control: not held, nothing goes back', m.hp === h0);

  T.section('puppet master: what you frighten backs away');
  fresh('system_social__puppet'); fixed(0.99, () => G.applyStatus(m, 'fear', { by: 'p', silent: true }));
  T.ok('held: the frightened wolf is driven two tiles back', m.mx === 5, m.mx);
  fresh('system_social__puppet'); G.applyStatus(m, 'slow', { by: 'p', silent: true });
  T.ok('another state moves nothing', m.mx === 3);
  fresh(); fixed(0.99, () => G.applyStatus(m, 'fear', { by: 'p', silent: true }));
  T.ok('control: not held, fear does not move it', m.mx === 3);

  T.section('titan: your strikes shove');
  fresh('system_dark__titan'); hit(10);
  T.ok('held: the struck wolf goes back a tile', m.mx === 4);
  T.ok('...and the max-health number is the reduced one', G.modTarget('health.max_add', 0) === 30);
  fresh(); hit(10);
  T.ok('control: not held, it stands where it was', m.mx === 3);

  T.section('waste not: a kill feeds the pantry');
  fresh('craft__waste_not'); let pk = G.pantryKcal(); m.hp = 2; fixed(0.99, () => hit(5));
  T.ok('held: the kill stocks 120 kcal', !m.alive && G.pantryKcal() - pk === 120, G.pantryKcal() - pk);
  fresh(); pk = G.pantryKcal(); m.hp = 2; fixed(0.99, () => hit(5));
  T.ok('control: not held, the pantry does not move', !m.alive && G.pantryKcal() === pk);

  T.section('out of a fight: dawn, a meal, a feast');
  fresh('system_utility__sovereign', { noFight: true }); pk = G.pantryKcal(); G.trig('onDayTick', { day: s.day });
  T.ok('green sovereign: every dawn leaves 150 kcal', G.pantryKcal() - pk === 150, G.pantryKcal() - pk);
  fresh(null, { noFight: true }); pk = G.pantryKcal(); G.trig('onDayTick', { day: s.day });
  T.ok('control: not held, dawn brings nothing', G.pantryKcal() === pk);
  // Herd Dream (w13 2026-12-26): a cause, not a roll: the dawn after a day
  // the holder was really among a living herd (game.js herdMetOn), once a night.
  const dream = EVO('fieldcraft__herd_dream').triggers[0].do[0].kcal;
  fresh('fieldcraft__herd_dream', { noFight: true }); G.state.herdMet = { p: s.day - 1 }; pk = G.pantryKcal(); fixed(0.99, () => G.trig('onDayTick', { day: s.day }));
  T.ok(`herd dream: the dawn after a day among a herd stocks ${dream} kcal, whatever a draw would say`, dream > 0 && G.pantryKcal() - pk === dream, G.pantryKcal() - pk);
  pk = G.pantryKcal(); G.trig('onDayTick', { day: s.day });
  T.ok('...one dream a night', G.pantryKcal() === pk);
  fresh('fieldcraft__herd_dream', { noFight: true }); G.state.herdMet = { p: s.day - 2 }; pk = G.pantryKcal(); fixed(0.01, () => G.trig('onDayTick', { day: s.day }));
  T.ok('...and a dawn with no herd met the day before stocks nothing, whatever a draw would say', G.pantryKcal() === pk);
  fresh('system_utility__hearth', { noFight: true }); s.health = 50; G.trig('onEat', { actor: 'p', kcal: 300 });
  T.ok('hearth king: a meal knits 6 HP', s.health === 56, s.health);
  fresh(null, { noFight: true }); s.health = 50; G.trig('onEat', { actor: 'p', kcal: 300 });
  T.ok('control: not held, a meal is a meal', s.health === 50);
  fresh('social__kingmaker', { noFight: true });
  const others = v.roster.filter(id => id !== G.villagerId && !((G.vpOf(id) || {}).dead));
  const trust = id => (v.trust[id] === undefined ? 10 : v.trust[id]);
  let t0 = others.map(trust); G.trig('onFeast', { actor: 'p', quality: 1 });
  T.ok('kingmaker: a feast raises trust with every living villager', others.length >= 2 && others.every((id, i) => trust(id) > t0[i]), JSON.stringify({ n: others.length }));
  fresh(null, { noFight: true }); t0 = others.map(trust); G.trig('onFeast', { actor: 'p', quality: 1 });
  T.ok('control: not held, the bus moves no trust at a feast', v.roster.filter(id => id !== G.villagerId).every(id => trust(id) === (v.trust[id] === undefined ? 10 : v.trust[id])) && Bus.stats.fired.social__kingmaker === undefined);

  T.section('load-time repair: a held evolution\'s copied numbers follow the data');
  // A save written before the conversions: the copy holds the old flat values.
  function staleSave(id, oldMods) {
    fresh(null, { noFight: true });
    const d = EVO(id);
    s.abilities.push({ id, name: d.name, level: 3, xp: 0, evolvedFrom: 'rage', evolution: { id, modifiers: oldMods, flags: [] } });
  }
  const copyOf = id => (G.state.scholar.abilities.find(a => a.id === id) || {}).evolution;
  staleSave('system_combat__apex', [{ op: 'multiply', target: 'combat.strike_damage', value: 1.6 }]);
  T.ok('fixture: the stale copy is what the modifier pipeline reads (x1.6)', Math.abs(G.modTarget('combat.strike_damage', 1) - 1.6) < 1e-9, G.modTarget('combat.strike_damage', 1));
  G.save();
  T.ok('the save loads', G.load(G.state.runKey) !== false);
  T.ok('after load the copy matches today\'s data (x1.2), not the old flat x1.6', JSON.stringify(copyOf('system_combat__apex').modifiers) === JSON.stringify(EVO('system_combat__apex').modifiers) && Math.abs(G.modTarget('combat.strike_damage', 1) - 1.2) < 1e-9, G.modTarget('combat.strike_damage', 1));
  staleSave('system_dark__titan', [{ target: 'health.max_add', op: 'add', value: 50 }]);
  G.save(); G.load(G.state.runKey);
  T.ok('...and the same for one converted in this change (Titan: +30, not +50)', G.modTarget('health.max_add', 0) === 30);
  staleSave('system_combat__untouchable', [{ op: 'add', target: 'combat.dodge_chance', value: 0.25 }]);
  T.ok('syncEvolutionCopies reports what it changed, and is idempotent', G.syncEvolutionCopies() === 1 && G.syncEvolutionCopies() === 0);
  fresh(null, { noFight: true });
  s.abilities.push({ id: 'gone__evo', name: 'Gone', level: 3, xp: 0, evolution: { id: 'gone__evo', modifiers: [{ op: 'add', target: 'x.y', value: 1 }], flags: [] } });
  T.ok('an evolution the data no longer knows is left as it was', G.syncEvolutionCopies() === 0 && copyOf('gone__evo').modifiers.length === 1);
  // Failing control: without the hook, the stale multiplier survives a load.
  staleSave('system_combat__apex', [{ op: 'multiply', target: 'combat.strike_damage', value: 1.6 }]);
  G.save();
  const orig = G.syncEvolutionCopies; G.syncEvolutionCopies = function () { return 0; };
  let ctl; try { G.load(G.state.runKey); ctl = G.modTarget('combat.strike_damage', 1); } finally { G.syncEvolutionCopies = orig; }
  T.ok('control: with the load hook removed the old x1.6 comes back (the double dip)', Math.abs(ctl - 1.6) < 1e-9, ctl);

  T.ok('no trigger error was counted', Bus.stats.errors === 0, Bus.stats.errors);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
