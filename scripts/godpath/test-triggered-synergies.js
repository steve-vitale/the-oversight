// scripts/godpath/test-triggered-synergies.js — synergies and evolutions
// that DO something (build engine phase 2).
//
// Nine synergies and three evolutions traded a flat multiplier for a
// triggered behaviour on the bus. Each is proven through the real damage /
// status routes with a control that does not hold the piece, and two are
// proven for a villager holder.
'use strict';
const K = require('./lib');
const T = K.reporter('triggered-synergies');

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  const S = globalThis.Scattering, Bus = S.triggers;
  let s, v, npc, p, vf, m, m2;
  const fixed = (x, fn) => { const r = Math.random; Math.random = () => x; try { return fn(); } finally { Math.random = r; } };
  function fresh(held, o) {
    o = o || {};
    G.tbfight = null; G.over = false;
    K.newRun(G);
    s = G.state.scholar; v = G.state.village;
    npc = v.roster.find(id => id !== G.villagerId && G.npcAge(id) >= 18);
    K.openSlots(G, 6); s.abilities = []; s.activeSynergies = held ? [].concat(held) : []; s.statuses = [];
    v.npcAbilities = v.npcAbilities || {}; v.npcAbilities[npc] = []; v.npcSynergies = {};
    if (o.npc) v.npcSynergies[npc] = [].concat(o.npc);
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
    m.mx = 3; m.my = 4; m.hp = m.maxHp = 5000;
    p.mx = 2; p.my = 4; p.hp = p.maxHp = 100; s.health = 100;
    // a second wolf, standing beside the first
    m2 = Object.assign({}, m, { key: 'm_9', mx: 4, my: 4, statuses: [], telegraph: null });
    G.tbfight.fighters.push(m2); G.tbfight.order.push('m_9');
    Bus.resetStats(); Bus.reindex();
  }
  const SYN = id => G.data.synergies.find(x => x.id === id);
  const EVO = id => G.data.evolutions.evolutions.find(x => x.id === id);
  const strike = (n, who) => who === 'v'
    ? G.tbDamage(m.key, n, vf.name, vf.key, { strike: true })
    : G.tbDamage(m.key, n, 'you', null, { quiet: true, trig: { strike: true } });
  const swing = () => G.trig('onStrike', { actor: p, target: m, mult: 1 }).mult;
  const wolfHits = (n) => fixed(0.99, () => G.tbDamage('p', n, 'the wolf', m.key));
  const evolve = (id) => { const d = EVO(id); s.abilities.push({ id: 'rage', name: 'Rage', level: 3, xp: 0, evolution: { id, modifiers: d.modifiers || [], flags: d.flags || [] } }); Bus.reindex(); };

  T.section('data contract: a trigger where the flat multiplier was');
  const ids = ['cornered_fury', 'ringcraft', 'trade_of_blows', 'borrowed_surge', 'loud_and_proud', 'blood_rage', 'blood_iron', 'master_of_flame', 'living_armor'];
  const eids = ['system_combat__apex', 'system_combat__untouchable', 'system_dark__ascendant'];
  T.ok('nine synergies carry triggers', ids.every(id => (SYN(id).triggers || []).length >= 1), ids.filter(id => !(SYN(id).triggers || []).length).join(','));
  T.ok('none of them still multiplies strike damage flat', ids.every(id => !(SYN(id).modifiers || []).some(x => x.target === 'combat.strike_damage')));
  T.ok('three evolutions carry triggers', eids.every(id => (EVO(id).triggers || []).length >= 1));
  T.ok('every trigger names a declared event and a known op', ids.map(SYN).concat(eids.map(EVO)).every(e => e.triggers.every(t => Bus.EVENTS[t.on] && [].concat(t.do).every(d => Bus.ops[d.op]))));
  T.ok('each card says what it does (flavor / verb changed with it)', ids.every(id => /\(.+\)$/.test(SYN(id).flavor)) && eids.every(id => !/\+60% strike|\+25% dodge|\+80% damage/.test(EVO(id).verb) && /was a flat/.test(EVO(id).needle.delta)));

  T.section('cornered_fury: below half health, the blow throws its dealer back');
  fresh('cornered_fury'); p.hp = 40; wolfHits(10);
  T.ok('held, hurt, but a body stands behind it: the shove is blocked, nobody overlaps', m.mx === 3 && m2.mx === 4, m.mx);
  fresh('cornered_fury'); m2.mx = 8; p.hp = 40; wolfHits(10);
  T.ok('held, hurt, open ground: exactly one tile', m.mx === 4, m.mx);
  fresh('cornered_fury'); m2.mx = 8; p.hp = 95; wolfHits(10);
  T.ok('held, healthy: nothing moves', m.mx === 3);
  fresh(); m2.mx = 8; p.hp = 40; wolfHits(10);
  T.ok('control: not held, nothing moves', m.mx === 3);

  T.section('ringcraft: a kill frightens everyone who saw it');
  fresh('ringcraft'); m.hp = 2; fixed(0.99, () => strike(5));
  T.ok('player: the other wolf is afraid', !m.alive && !m2.fled && G.hasStatus(m2, 'fear'));
  fresh(); m.hp = 2; strike(5);
  T.ok('control: not held, no fear', !m.alive && !G.hasStatus(m2, 'fear'));
  fresh(null, { npc: 'ringcraft' }); m.hp = 2; fixed(0.99, () => strike(5, 'v')); // 0.99: the surviving wolf does not rout on its packmate's death
  T.ok('villager holder: their kill frightens the other wolf too', !m.alive && !m2.fled && G.hasStatus(m2, 'fear'), JSON.stringify({ alive: m.alive, fled: m2.fled, st: m2.statuses }));
  fresh(null, { npc: 'ringcraft' }); m.hp = 2; strike(5);
  T.ok('...and the player\'s kill does not borrow the villager\'s synergy', !m.alive && !G.hasStatus(m2, 'fear'));

  T.section('trade_of_blows: half of a real blow goes straight back');
  fresh('trade_of_blows'); let hp0 = m.hp; const landed = wolfHits(20);
  T.ok('held: the wolf takes about half of what landed', landed >= 6 && hp0 - m.hp >= Math.floor(landed / 2), JSON.stringify({ landed, back: hp0 - m.hp }));
  fresh('trade_of_blows'); hp0 = m.hp; wolfHits(3);
  T.ok('held: a scratch under 6 pays nothing back', hp0 === m.hp);
  fresh(); hp0 = m.hp; wolfHits(20);
  T.ok('control: not held, nothing goes back', hp0 === m.hp);

  T.section('borrowed_surge: the third strike is the one that matters');
  fresh('borrowed_surge');
  const seq = [swing(), swing(), swing(), swing()];
  // C37 (2026-12-28): a combination works at its family's strength; the swing's x2.2 to that power.
  const kB = globalThis.Scattering.modifiers.combinationStrength(G.data.synergies.find(x => x.id === 'borrowed_surge'));
  T.ok('strikes go x1, x1, x2.2 (at strength), x1', seq.length === 4 && seq[0] === 1 && seq[1] === 1 && Math.abs(seq[2] - Math.pow(2.2, kB)) < 1e-9 && seq[3] === 1, seq.join(','));
  T.ok('...and the surged strike staggers its target', (m.stunned || 0) >= 1);
  fresh();
  T.ok('control: not held, every strike is x1 and nothing staggers', [swing(), swing(), swing()].join(',') === '1,1,1' && !(m.stunned > 0));

  T.section('loud_and_proud: the scream moves what it stuns');
  fresh('loud_and_proud'); m2.mx = 8;
  K.giveAbility(G, 'scream_cheese'); s.kcal = 5000; s._screamDay = null;
  const used = G.useAbility('scream_cheese', 'scream');
  T.ok('the real Scream action stuns and blows the wolf a tile back', used !== false && (m.stunned || 0) >= 1 && m.mx === 4, JSON.stringify({ used, st: m.stunned, mx: m.mx }));
  fresh(); m2.mx = 8;
  K.giveAbility(G, 'scream_cheese'); s.kcal = 5000;
  G.useAbility('scream_cheese', 'scream');
  T.ok('control: not held, the same scream stuns but moves nothing', (m.stunned || 0) >= 1 && m.mx === 3);

  T.section('blood_rage: a heavy strike knocks back and opens a wound');
  fresh('blood_rage'); m2.mx = 8; strike(40);
  T.ok('held, 25+: knocked back a tile and bleeding', m.mx === 4 && G.hasStatus(m, 'bleed'), JSON.stringify({ mx: m.mx }));
  fresh('blood_rage'); m2.mx = 8; strike(8);
  T.ok('held, a light strike: neither', m.mx === 3 && !G.hasStatus(m, 'bleed'));
  fresh(); m2.mx = 8; strike(40);
  T.ok('control: not held, neither', m.mx === 3 && !G.hasStatus(m, 'bleed'));

  T.section('blood_iron: the kill gives blood back');
  fresh('blood_iron'); p.hp = 50; s.health = 50; m.hp = 2; strike(5);
  const kI = globalThis.Scattering.modifiers.combinationStrength(G.data.synergies.find(x => x.id === 'blood_iron'));
  T.ok('held: +8 HP on the kill (at strength), fighter and scholar together', p.hp === 50 + 8 * kI && s.health === 50 + 8 * kI, JSON.stringify({ hp: p.hp, health: s.health, kI }));
  fresh(); p.hp = 50; s.health = 50; m.hp = 2; strike(5);
  T.ok('control: not held, no healing', p.hp === 50);

  T.section('master_of_flame: fire jumps to whoever stands beside it');
  fresh('master_of_flame');
  const m3 = Object.assign({}, m, { key: 'm_8', mx: 8, my: 8, statuses: [], telegraph: null });
  G.tbfight.fighters.push(m3); G.tbfight.order.push('m_8');
  G.applyStatus(m, 'burn', { by: 'p', silent: true });
  T.ok('held: the adjacent wolf catches, the far one does not', G.hasStatus(m2, 'burn') && !G.hasStatus(m3, 'burn'));
  T.ok('...and it does not bounce back onto the first as a second stack', (m.statuses.find(x => x.id === 'burn') || {}).stacks === 1);
  fresh(); G.applyStatus(m, 'burn', { by: 'p', silent: true });
  T.ok('control: not held, fire stays where it was set', !G.hasStatus(m2, 'burn'));
  fresh('master_of_flame'); G.applyStatus(m, 'burn', { by: m2.key, silent: true });
  T.ok('fire someone else set is not yours to spread', !G.hasStatus(m2, 'burn'));

  T.section('living_armor: what the plates stop, they give back');
  fresh('living_armor'); K.giveAbility(G, 'chitin_skin'); hp0 = m.hp; wolfHits(30);
  T.ok('held: the armor absorbed and the wolf took it', Bus.stats.emitted.onBlocked === 1 && hp0 - m.hp >= 3, JSON.stringify({ back: hp0 - m.hp, ev: Bus.stats.emitted }));
  fresh(); K.giveAbility(G, 'chitin_skin'); hp0 = m.hp; wolfHits(30);
  T.ok('control: not held, the armor absorbs and that is all', Bus.stats.emitted.onBlocked === 1 && hp0 === m.hp);

  T.section('evolutions');
  fresh(); evolve('system_combat__apex');
  T.ok('apex: healthy prey takes a normal strike', swing() === 1);
  m.hp = Math.floor(m.maxHp * 0.4);
  T.ok('apex: prey under half health takes a further x1.75', swing() === 1.75);
  m.hp = 2; G.tbfight.turnIdx = G.tbfight.order.indexOf('p'); const mv0 = p.moveLeft || 0; strike(5);
  T.ok('apex: the kill hands back 2 steps', !m.alive && p.moveLeft === mv0 + 2, JSON.stringify({ mv0, now: p.moveLeft }));
  fresh(); m.hp = Math.floor(m.maxHp * 0.4);
  T.ok('control: no evolution, no bonus on wounded prey', swing() === 1);

  fresh(); evolve('system_combat__untouchable'); m2.mx = 8;
  const mvU = p.moveLeft || 0;
  const took = fixed(0.0001, () => G.tbDamage('p', 12, 'the wolf', m.key));
  T.ok('untouchable: the dodge costs the wolf its next attack and gives you a step', took === 0 && m.hesitate === 1 && p.moveLeft === mvU + 1, JSON.stringify({ took, h: m.hesitate, mv: p.moveLeft, mvU, ev: Bus.stats.emitted }));
  fresh(); m2.mx = 8;
  fixed(0.99, () => G.tbDamage('p', 12, 'the wolf', m.key));
  T.ok('control: a blow that lands raises no dodge', !Bus.stats.emitted.onDodge && !m.hesitate);

  fresh(); evolve('system_dark__ascendant');
  fixed(0.9, () => swing());
  T.ok('ascendant: a strike that fails the 50% roll frightens nothing', !G.hasStatus(m, 'fear'));
  fixed(0.1, () => swing());
  T.ok('ascendant: a strike that makes it lands dread first', G.hasStatus(m, 'fear'));
  fresh(); fixed(0.1, () => swing());
  T.ok('control: no evolution, no dread', !G.hasStatus(m, 'fear'));

  T.ok('no trigger error was counted', Bus.stats.errors === 0, Bus.stats.errors);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
