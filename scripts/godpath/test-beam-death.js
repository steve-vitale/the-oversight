#!/usr/bin/env node
// A stranger's beam kills by the same route as any blow (2026-12-24).
// apBeamHit used to do its own killing, so a refusal of death was never
// asked: two people died to a beam holding Molt and Ember Heart (w6's runs,
// seed 80146). Proves, with the beam really fired down its lane:
//   - Molt, Ember Heart, Second Wind and a friend's Lifeline are asked, each
//     beside the same person who holds nothing and dies;
//   - who does fall is off the roster, in the fallen, on record as a beam;
//   - the bearer gets the same, and dies without it;
//   - someone caught alone by a stranger gets their refusal too.
// Usage: node scripts/godpath/test-beam-death.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('beam-death');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 9;

(async () => {
  const saves = new Map();
  globalThis.localStorage = { getItem: k => saves.get(k) ?? null, setItem: (k, v) => saves.set(k, String(v)), removeItem: k => saves.delete(k), key: i => [...saves.keys()][i] ?? null, get length() { return saves.size; } };
  const G = await K.load({ seed });
  let s, v, me, id, other, f, p, n, a, m;
  function fresh(held, friend) {
    G.over = false; G.won = false; G.tbfight = null; K.newRun(G);
    s = G.state.scholar; v = G.state.village; me = G.villagerId;
    [id, other] = v.roster.filter(x => x !== me && G.npcAge(x) >= 18).slice(0, 2);
    s.day = 85; s.health = 100; s.kcal = 2400; s.abilities = []; s.backgroundAbilities = []; s.equipped = {}; s.activeSynergies = []; s.godhood = { recognized: {}, active: [] };
    G.state.systemArrived = true;
    v.roster = [me, id, other]; v.party = [id, other]; v.followers = []; v.fallen = [];
    v.positions = { [id]: { mx: 8, my: 8 }, [other]: { mx: 8, my: 8 } }; v.health = { [id]: 100, [other]: 100 };
    v.npcAbilities = { [id]: held || [], [other]: friend || [] }; v.npcGodhood = {};
    v.pantry = [{ name: 'Prepared stores', units: 200, kcalEach: 500, safe: true, spoilDay: 9999 }];
    G.npcNeeds(id).hunger = 0;
    K.fight(G, 'moderator', { party: true, px: 4, py: 7, mx: 8, my: 4 });
    f = G.tbfight; f.noFlee = true; p = G.tbFighter('p');
    n = f.fighters.find(x => x.villagerId === id); a = f.fighters.find(x => x.villagerId === other); m = f.fighters.find(x => x.kind === 'monster');
    Object.assign(n, { mx: 5, my: 4 });
    // C45: a beam is a weapon now, and worn gear takes some of it
    // (test-beam-armor). They stand bare here: what is tested is the refusal.
    n.varmor = 0; a.varmor = 0; Object.assign(a, { mx: 4, my: 8 }); Object.assign(m, { mx: 8, my: 4 });
    f.order = ['p', n.key, a.key, m.key]; f.turnIdx = 0;
  }
  // The raised beam, fired down its lane from where the shooter stands.
  function fire(at, hp) {
    if (hp != null) { at.hp = hp; if (at === p) s.health = hp; }
    if (at === p) { n.mx = 0; n.my = 0; p.mx = 5; p.my = 4; }
    m.telegraph = { kind: 'apBeam', aim: { x: at.mx, y: at.my }, aimKey: at.key, beamName: 'a beam weapon', pid: null };
    return G.apFireBeam(m);
  }
  const record = () => (G.state.telemetry || []).filter(e => e && e.type === 'death' && e.who === id);

  fresh([]);
  let r = fire(n, 40);
  T.ok('control: with nothing held, the beam that finds them kills them', !!r && r.hit === n.key && !n.alive && n.hp <= 0, JSON.stringify(r));
  T.ok('they are off the roster and once in the fallen', !v.roster.includes(id) && v.fallen.filter(x => x.villagerId === id).length === 1);
  T.ok('and on record as a beam death', record().length === 1 && record()[0].cause === 'alien_beam', JSON.stringify(record().map(e => e.cause)));

  for (const [held, hp] of [['molt', x => x.hp === x.maxHp], ['ember_heart', x => x.hp > 1 && x.hp < x.maxHp], ['second_wind', x => x.hp === 1]]) {
    fresh([held]);
    r = fire(n, 40);
    T.ok(held + ' is asked, and they stand', !!r && r.hit === n.key && n.alive && hp(n) && v.roster.includes(id) && !record().length, n.alive + ' ' + n.hp + '/' + n.maxHp);
    T.ok(held + ': their health goes home with them', v.health[id] === n.hp, v.health[id] + ' vs ' + n.hp);
  }
  fire(n); // the last held only Second Wind, spent today
  T.ok('a second beam the same day finds it spent', !n.alive && !v.roster.includes(id));

  fresh([], ['lifeline']);
  fire(n, 40);
  T.ok("a friend's Lifeline holds them", n.alive && n.hp === 1 && f._lifelineUsedBy && f._lifelineUsedBy[other] === 1);

  fresh([]);
  fire(p, 40);
  G.tbEndCheck();
  T.ok('control: the bearer, holding nothing, dies to it', f.over && f.result === 'lost', f.result);
  fresh([]); s.abilities = [{ id: 'second_wind', level: 1 }];
  fire(p, 40);
  G.tbEndCheck();
  T.ok("the bearer's Second Wind is asked", !f.over && p.alive && p.hp === 1 && s.health === 1, p.alive + ' ' + p.hp);
  fresh([], ['lifeline']);
  fire(p, 40);
  G.tbEndCheck();
  T.ok("a friend's Lifeline holds the bearer", !f.over && p.alive && p.hp === 1, p.alive + ' ' + p.hp);

  // The same with a stranger on the other side, whose fights end elsewhere (encounters.js).
  for (const [held, both] of [[[], false], [['lifeline'], false], [[], true]]) {
    fresh([], held); G.tbfight = null;
    const st = G.apBuildFighter('vex_marlowe', 8, 4), you = { key: 'p', kind: 'player', name: 'You', hp: 0, maxHp: 100, alive: false, fled: false, mx: 4, my: 4 };
    const pal = { key: 'v_pal', kind: 'villager', villagerId: other, name: G.displayName(other), hp: 60, maxHp: 100, alive: true, fled: false, mx: 3, my: 4 };
    if (both) Object.assign(st, { hp: 0, alive: false });
    f = G.tbfight = { id: 'st', over: false, round: 2, fighters: [you, st, pal], order: ['p', st.key, pal.key], turnIdx: 0 };
    G.tbEndCheck();
    if (held.length) T.ok("a friend's Lifeline holds the bearer against a stranger too", !f.over && you.alive && you.hp === 1, f.result + ' ' + you.hp);
    else T.ok(both ? 'falling together is not a win' : 'control: with no such friend, the fight is lost', f.over && f.result === 'lost', f.result);
  }

  // caught alone by a stranger, off the screen
  const prey0 = G.apPlaygroundPrey;
  for (const held of [[], ['molt']]) {
    fresh(held); G.tbEnd('fled'); G.tbfight = null;
    G.apPlaygroundPrey = () => id; // who is out alone is another test's business
    G.apState().lastVillagerKillDay = -999;
    try { G.apPlaygroundKill('vex_marlowe', 'villager'); } finally { G.apPlaygroundPrey = prey0; }
    const here = v.roster.includes(id) && !(G.vpOf(id) || {}).dead;
    if (held.length) T.ok('caught alone holding Molt, they walk home', here && v.health[id] > 0 && !v.fallen.length);
    else T.ok('control: caught alone holding nothing, they are lost', !here && v.fallen.length === 1);
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
