#!/usr/bin/env node
// Ember Heart answers any killing blow from a monster or a person, whether or
// not a fight is on the board (2026-12-24). It used to answer only inside a
// fight, so a holder with food banked still died to a stranger met alone, an
// ambush, a raid or a duel. Proves, through the game's own callers:
//   - every route that kills off the board asks it, for the bearer and for
//     villagers, each beside the same person who holds nothing and dies;
//   - it burns the food each time, and with no food it does not answer;
//   - hunger, sickness and a fall are nobody's blow and are not answered;
//   - a bleed that finishes someone in a fight falls by the shared route.
// Usage: node scripts/godpath/test-ember-anywhere.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('ember-anywhere');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 9;

(async () => {
  const saves = new Map();
  globalThis.localStorage = { getItem: k => saves.get(k) ?? null, setItem: (k, v) => saves.set(k, String(v)), removeItem: k => saves.delete(k), key: i => [...saves.keys()][i] ?? null, get length() { return saves.size; } };
  const G = await K.load({ seed });
  let s, v, me, id, others;
  function fresh(held, hunger) {
    G.over = false; G.won = false; G.tbfight = null; K.newRun(G);
    s = G.state.scholar; v = G.state.village; me = G.villagerId;
    [id, ...others] = v.roster.filter(x => x !== me && G.npcAge(x) >= 18).slice(0, 6);
    s.day = 85; s.health = 100; s.kcal = 2400; s.abilities = []; s.backgroundAbilities = []; s.equipped = {}; s.activeSynergies = []; s.godhood = { recognized: {}, active: [] };
    G.state.systemArrived = true;
    v.roster = [me, id, ...others]; v.party = [id]; v.followers = []; v.fallen = []; v.npcGodhood = {}; v.npcSynergies = {}; v.sick = {};
    v.health = {}; for (const x of v.roster) { v.health[x] = 100; const p = G.vpOf(x); if (p) { p.items = []; p.equipped = {}; p.backgroundAbilities = []; } }
    v.npcAbilities = { [id]: held || [] };
    G.npcNeeds(id).hunger = hunger || 0;
  }
  const EMBER = ['ember_heart'];
  const lives = () => v.roster.includes(id) && !(G.vpOf(id) || {}).dead;
  const deaths = () => (G.state.telemetry || []).filter(e => e && e.type === 'death' && e.who === id).length;
  const swap = (o, f) => { const was = {}; for (const k in o) { was[k] = G[k]; G[k] = o[k]; } try { return f(); } finally { Object.assign(G, was); } };

  // ---- villagers, every off-board killer ----
  const routes = {
    'a monster out in the world': () => { v.health[id] = 5; G.hurtVillager(id, 60, 'monster'); },
    'an animal they were hunting': () => { v.health[id] = 5; G.hurtVillager(id, 60, 'hunting'); },
    'a raider at the gate': () => { v.health[id] = 5; G.hurtVillager(id, 60, 'raid-defense', null, { killerId: 'raider_1' }); },
    'a stranger met alone': () => { G.apState().lastVillagerKillDay = -999; swap({ apPlaygroundPrey: () => id }, () => G.apPlaygroundKill('vex_marlowe', 'villager')); },
    'an ambush by neighbours': () => { v.health[id] = 5; G.simNpcAmbush({ target: id, leader: others[0], accomplices: others.slice(1, 3), active: true }); },
    'a titan at their heels': () => {
      const st = G.state.titans = G.state.titans || {}; st.omens = Object.assign({}, st.omens, { herald: { stage: 2 } }); st.slain = {};
      G.roadsState().baits = {};
      const r = swap({ titanPiece: () => ({ hp: 1000, maxHp: 1000 }), baitTargets: () => ['vX'], titanVolunteers: () => [{ vid: id }], titanNeed: () => 5, villagerSpeed: () => 0,
        _roadsVillage: () => ({ id: 'vX', name: 'X', population: 12, pantryKcal: 1000 }) }, () => G.baitTitan('herald', 'vX'));
      return !r.lurerDied;
    },
    // F1 2026-12-29: a strike is the real line fight (villageAgency
    // _raidLineFight through fieldFight), so the killing blow is one of its
    // blows; one already near death meets a hard fighter at their fire.
    'a strike on a village': () => { v.health[id] = 1;
      swap({ villageRaidParty: () => [{ id: 'a', name: 'A', hp: 90, temperament: 'bold' }] }, () => G.strikeMeet([id], { id: 'vX', name: 'X', x: 1, y: 1, population: 12, pantryKcal: 0 })); },
    'the other half of a split party': () => {
      const r = Math.random; Math.random = () => 0; // the roll that says one of them is lost
      try { G.resolveSplitTeam([id], { hp: [9000, 9000], attack: { damage: [90, 90] } }, 'gallowdeer'); } finally { Math.random = r; }
    },
  };
  for (const [name, run] of Object.entries(routes)) {
    fresh([]);
    let r = run();
    T.ok('control: ' + name + ' kills someone who holds nothing', r === undefined ? !lives() : r === false, String(r));
    fresh(EMBER, 95);
    r = run();
    T.ok('control: ' + name + ' kills a holder with no food', r === undefined ? !lives() : r === false, String(r));
    fresh(EMBER);
    const had = deaths();
    r = run();
    T.ok(name + ': the holder stands, and the food burned', r !== false && lives() && deaths() === had && v.health[id] === 20 && G.npcNeeds(id).hunger === 24,
      JSON.stringify({ r, hp: v.health[id], hunger: G.npcNeeds(id).hunger }));
  }

  // ---- the duel: the last blow, landed by hand ----
  const duel = () => { v.health[id] = 70; const rec = G.sealDamageResult({ outcome: 'aDied', aTaken: 75, bTaken: 5, rounds: 2, log: [] }, [[id, 75], [others[0], 5]]);
    return swap({ duelFight: () => rec }, () => G.contestResolveGroup([id, others[0]], { id: 'duel', cat: 'blood', name: 'The Duel' }, {}))[id]; };
  fresh([]);
  T.ok('control: a duel to the death kills', duel().outcome === 'died');
  fresh(EMBER);
  let d = duel();
  T.ok('a duel: the holder stands, loses, and is not called dead', d.outcome === 'lost' && lives() && v.health[id] === 20, JSON.stringify(d));

  // ---- one attack is one fight: the food is the limit ----
  fresh(EMBER, 0);
  v.health[id] = 5; G.hurtVillager(id, 60, 'monster');
  G.hurtVillager(id, 60, 'monster');
  T.ok('a second attack the same night is answered while the food is there', lives() && G.npcNeeds(id).hunger === 48);
  G.npcNeeds(id).hunger = 95;
  G.hurtVillager(id, 60, 'monster');
  T.ok('and not once it is gone', !lives());

  // ---- nobody's blow ----
  for (const [cause, ctx] of [['starvation', { nonviolent: true }], ['sickness', { nonviolent: true }], ["a wound that wouldn't close", null], ['experiment', null], ['contest', null]]) {
    fresh(EMBER); v.health[id] = 5; G.hurtVillager(id, 60, cause, null, ctx);
    T.ok(cause + ' is not answered', !lives() && G.npcNeeds(id).hunger === 0);
  }

  // ---- the bearer ----
  const bearer = (kcal, cause, ctx) => { s.health = 5; s.kcal = kcal; let died = null; swap({ playerDeath: c => { died = c; } }, () => G.hurtVillager('player', 60, cause || 'monster', null, ctx)); return died; };
  const ember = level => { s.abilities = [{ id: 'ember_heart', level }]; };
  fresh([]);
  T.ok('control: the bearer holding nothing dies to a monster off the board', bearer(2400) === 'monster');
  fresh([]); ember(1);
  T.ok('the bearer stands off the board, and pays 600', bearer(2400) === null && s.health === Math.ceil(G.maxHealth() * 0.2) && s.kcal === 1800, s.health + ' ' + s.kcal);
  T.ok('a second attack the same night is answered from what is left', bearer(1800) === null && s.kcal === 1200);
  T.ok('control: with 599 banked it is not', bearer(599) === 'monster' && s.kcal === 599);
  fresh([]); ember(3);
  T.ok('deepened, it costs 450 and stands them higher, off the board too', bearer(450) === null && s.kcal === 0 && s.health === Math.ceil(G.maxHealth() * 0.3));
  for (const [cause, ctx] of [['starvation', null], ['sickness', { nonviolent: true }], ['experiment', null]]) {
    fresh([]); ember(1);
    T.ok('the bearer: ' + cause + ' is not answered', bearer(2400, cause, ctx) === cause && s.kcal === 2400);
  }
  fresh([]); ember(1); s.health = 0;
  T.ok('the bearer: a death nobody struck (their own trap) is not answered', G.maybeCheatDeath() === false && s.kcal === 2400);
  const bitten = kcal => { s.health = 0; s.kcal = kcal; let died = null; swap({ playerDeath: c => { died = c; } }, () => G.encScholarDeathGate('the opossum')); return died; };
  fresh([]);
  T.ok('control: an animal they were hunting kills the bearer who holds nothing', bitten(2400) === 'the opossum');
  fresh([]); ember(1);
  T.ok('an animal they were hunting is answered', bitten(2400) === null && s.health > 0 && s.kcal === 1800);
  fresh([]); ember(1); K.fight(G, 'hushwolf', { party: true });
  bearer(2400); const again = bearer(2400);
  T.ok('inside a live fight it is still once', again === 'monster' && s.kcal === 2400);

  // ---- the bleed ----
  function bleed(held, who) {
    fresh(held); if (who === 'p' && held.length) ember(1);
    K.fight(G, 'hushwolf', { party: true });
    const f = G.tbfight, foe = f.fighters.find(x => x.kind === 'monster');
    const t = who === 'p' ? G.tbFighter('p') : f.fighters.find(x => x.villagerId === id);
    const had = deaths();
    foe.mx = 8; foe.my = 8; t.hp = 2; if (who === 'p') s.health = 2;
    G.applyStatus(t, 'bleed', { source: 'a bite', by: foe.key });
    (t.statuses || []).filter(x => x.id === 'bleed').forEach(x => { x.ticked = true; }); // a wound a turn old: a new one's first tick never finishes anyone
    G.tickStatuses(t, 'turn');
    return { f, t, died: deaths() - had };
  }
  let b = bleed([], 'v');
  T.ok('control: a bleed finishes someone holding nothing, once, on record', !b.t.alive && !v.roster.includes(id) && v.fallen.filter(x => x.villagerId === id).length === 1 && b.died === 1, JSON.stringify({ alive: b.t.alive, hp: b.t.hp }));
  b = bleed(EMBER, 'v');
  T.ok('a bleed is answered like any blow', b.t.alive && b.t.hp === Math.ceil(b.t.maxHp * 0.2) && lives() && b.died === 0 && G.npcNeeds(id).hunger === 24, b.t.alive + ' ' + b.t.hp + '/' + b.t.maxHp);
  b = bleed(['molt'], 'v');
  T.ok('and so with Molt', b.t.alive && b.t.hp === b.t.maxHp);
  b = bleed([], 'p');
  T.ok('control: a bleed finishes the bearer holding nothing', b.f.over && b.f.result === 'lost', b.f.result);
  b = bleed(EMBER, 'p');
  T.ok('the bearer bleeding out is stood up', !b.f.over && b.t.alive && b.t.hp === Math.ceil(G.maxHealth() * 0.2) && s.health === b.t.hp, b.t.alive + ' ' + b.t.hp);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
