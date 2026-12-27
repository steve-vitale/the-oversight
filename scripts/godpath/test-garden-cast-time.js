'use strict';
// One cast, one time (w8 2026-12-27, the lead: villagers and players are
// treated the same). The bearer's garden cast moves their clock
// magic.castTicks; a resident's cast now takes the same from their day:
// owed, and once a whole part is owed they give up the part they are in
// (castHolds), as a moot holds people. Run through the real game: the real
// cultivateGarden, resolveAssignments, isEngaged and keeper checks.
// Failing control: with the cast's time hook removed, eight casts leave the
// resident's day untouched (the fault this fixes).
const K = require('./lib'), T = K.reporter('Garden cast time');
(async () => {
  const saves = new Map();
  global.localStorage = { getItem: k => saves.get(k) ?? null, setItem: (k, v) => saves.set(k, String(v)), removeItem: k => saves.delete(k), key: i => [...saves.keys()][i] ?? null, get length() { return saves.size; } };
  const G = await K.load({ seed: 12 });
  let s, v;
  const crop = 'lambs_quarters';
  function fresh() { K.newRun(G); s = G.state.scholar; v = G.state.village; s.kcal = 6000; v.pantry = []; G.exitBuilding(); }
  function planted() { const plot = { pid: null, dead: false }; G.gardenPlant(plot, crop, s.day); G.map.tiles[4][4].plots = [plot]; return plot; }
  const castTicks = G.data.gardening.magic.castTicks, PART = G.TIME.TICKS_PER_PART;
  T.ok('the cast time is data, the bearer\'s 16 ticks', castTicks === 16);

  // The bearer: a cast moves their clock castTicks.
  fresh(); planted(); K.giveAbility(G, 'green_thumb'); s.kcal = 1000; s.dayTicks = 0;
  const t0 = s.dayTicks, ok0 = G.cultivateGarden();
  T.ok('the bearer\'s cast takes castTicks of their day', ok0 !== false && s.dayTicks - t0 === castTicks, { took: s.dayTicks - t0 });

  // A resident: the same time, owed until it makes a part.
  function residentRun(withHook) {
    fresh(); const plot = planted(); s.abilities = [];
    const [npc, other] = v.roster.filter(id => id !== G.villagerId);
    v.npcAbilities = { [npc]: [{ id: 'green_whisper', level: 1, xp: 0 }] };
    const hook = G.gardenCastTime;
    if (!withHook) G.gardenCastTime = function () { return 0; };
    const owed = [], casts = [];
    try {
      for (let i = 0; i < PART / castTicks; i++) {
        plot.magicDay = -1; plot.magicGrowth = 0; G.npcNeeds(npc).hunger = 10; // a bed still growing
        casts.push(G.cultivateGarden(npc) !== false);
        owed.push(((v.castOwed || {})[npc]) || 0);
        if (i < PART / castTicks - 1 && G.castHolds(npc)) owed.push('held early');
      }
    } finally { G.gardenCastTime = hook; }
    const held = G.castHolds(npc), engaged = G.isEngaged(npc), ready = G.gardenKeeperReady(npc), why = G.gardenKeeperWhy(npc);
    // The part they owe: their standing ask is not worked; another resident's is.
    v.assignments = { [npc]: { task: 'water' }, [other]: { task: 'water' } };
    v.trust = Object.assign({}, v.trust, { [npc]: 60, [other]: 60 });
    v.health = Object.assign({}, v.health, { [npc]: 100, [other]: 100 });
    G.npcNeeds(npc).hunger = 79; // too hungry to cast again in this turn
    G.resolveAssignments();
    const worked = { npc: v.assignments[npc] && v.assignments[npc].lastPart != null, other: v.assignments[other] && v.assignments[other].lastPart != null };
    // The next part is theirs again.
    const part0 = G.dayPart; G.dayPart = (part0 + 1) % 4; if (G.dayPart === 0) s.day++;
    const after = G.castHolds(npc);
    return { npc, casts, owed, held, engaged, ready, why, worked, after };
  }
  const r = residentRun(true);
  T.ok('a resident casts as before (all eight casts land)', r.casts.every(Boolean), r);
  T.ok('each cast owes the bearer\'s cast time, and a whole part is given up at the eighth', r.owed.slice(0, 7).join(',') === [16, 32, 48, 64, 80, 96, 112].join(',') && r.owed[7] === 0 && !r.owed.includes('held early'), r.owed);
  T.ok('the part they owe holds them: engaged, not free to keep the beds, and the card says why', r.held && r.engaged && !r.ready && /garden magic/.test(r.why), r);
  T.ok('their standing ask is not worked that part; another resident\'s is', r.worked.npc === false && r.worked.other === true, r.worked);
  T.ok('the next part is theirs again', r.after === false);

  // Saved and continued: what is owed survives.
  fresh(); const p2 = planted(); s.abilities = [];
  const npc2 = v.roster.find(id => id !== G.villagerId);
  v.npcAbilities = { [npc2]: [{ id: 'green_whisper', level: 1, xp: 0 }] };
  for (let i = 0; i < 3; i++) { p2.magicDay = -1; p2.magicGrowth = 0; G.npcNeeds(npc2).hunger = 10; G.cultivateGarden(npc2); }
  G.save(); const key = G.state.runKey;
  T.ok('time owed is saved and comes back on Continue', G.load(key) === true && (G.state.village.castOwed || {})[npc2] === 48, (G.state.village.castOwed || {}));

  // FAILING CONTROL: the cast without its time hook (the old game).
  const c = residentRun(false);
  T.ok('control: without the hook, eight casts take none of the resident\'s day (the fault)', c.casts.every(Boolean) && c.owed.every(x => x === 0) && !c.held && c.worked.npc === true, c);
  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
