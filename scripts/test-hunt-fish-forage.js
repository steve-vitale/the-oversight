#!/usr/bin/env node
// test-hunt-fish-forage.js — every field choice in the place scene keeps its
// promise (src/js/fieldChoices.js). Steve 2026-12-16: "I like the place
// scene, but we need to find a way to give that scene the same amount of
// character and strategy as the old grid fights have. Same for all
// content, hunting, fishing, foraging etc."
//
// Through the shared harness and the real engine functions; fixtures only
// prepare state and the place's grid (as test-water-prey.js does). Matched
// comparisons restore the same state and the same random stream before each
// branch. Failing controls: the field-* mutants in scripts/mutants.json.
// Usage: node scripts/test-hunt-fish-forage.js [seed]   (SEED env also read)
'use strict';
const path = require('path');
const assert = require('assert/strict');
const { loadGame, setupGame, mulberry32 } = require(path.join(__dirname, 'sim-harness'));
const seed = Number(process.argv[2] || process.env.SEED || 7);
let passed = 0, failed = 0;
function check(name, ok) {
  if (ok) { passed++; console.log('ok - ' + name); }
  else { failed++; console.log('not ok - ' + name); }
}
const cheb = (a, b, c, d) => Math.max(Math.abs(a - c), Math.abs(b - d));

(async () => {
  const { Game: G, loadFails } = await loadGame({ seed, narration: true });
  check('complete module load', loadFails.length === 0);
  await setupGame(G);
  const s = G.state.scholar;
  // A wild place to stand on (the arrival spawn and snares need wild ground).
  let wildAt = null;
  for (let y = 0; y < G.map.tiles.length && !wildAt; y++) for (let x = 0; x < G.map.tiles[y].length; x++) {
    const t = G.tileAt(x, y);
    if (t && /^(forest|forest_floor|grove|meadow|field)$/.test(t.type) && !(G.isSafeTile && G.isSafeTile(x, y))) { wildAt = { x, y }; break; }
  }
  G.map.px = wildAt.x; G.map.py = wildAt.y;
  const t = G.playerTile();
  const detail = G.genDetail(G.map.px, G.map.py);
  const saved = detail.map(r => r.slice());
  function ground(fill) {
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) detail[y][x] = fill ? fill(x, y) : 'dirt';
    t.detailRegrow = {}; t.plantSpecies = {}; t.bushSpecies = {}; t.bushNotes = {};
  }
  function prepare(id, ax, ay, px, py, extra) {
    ground();
    s.mx = px; s.my = py; s.kcal = 2400; s.health = 100; s.hydration = 100; s.inventory = []; s.tools = []; s.equipped = {};
    s.huntXP = 0; s.huntXPSeeded = true; G.log = [];
    const cfg = G.encPreyCfg(id);
    s.animal = Object.assign({ id, mx: ax, my: ay, aware: 0, hunger: 20, stamina: cfg.stamina, pstate: 'graze', edgeTurns: 0, wild: true }, extra || {});
    s.animal.lastPX = px; s.animal.lastPY = py; s.animal.apprDist = cheb(ax, ay, px, py);
    return s.animal;
  }
  const choice = (id) => (G.fieldChoices() || []).find(c => c.id === id || c.id.split(':')[0] === id) || null;
  // Run fn from a saved state with a fixed random stream; return what it did.
  function branch(snap, rngSeed, fn) {
    s.animal = JSON.parse(snap.animal); s.mx = snap.mx; s.my = snap.my; s.kcal = snap.kcal;
    Math.random = mulberry32(rngSeed);
    const a0 = s.animal.aware;
    fn();
    return { dAware: (s.animal ? s.animal.aware : 1) - a0, animal: s.animal, mx: s.mx, my: s.my };
  }
  const snapOf = () => ({ animal: JSON.stringify(s.animal), mx: s.mx, my: s.my, kcal: s.kcal });
  const deer = 'white_tailed_deer';
  G.encIdentifyAnimal(deer);

  // ---- 1. the wind: deterministic, scent changes notice, gated by knowledge
  {
    let calls = 0; const R = Math.random; Math.random = () => { calls++; return R(); };
    const w1 = G.fieldWind(); const w2 = G.fieldWind();
    Math.random = R;
    check('the wind draws no random numbers and holds through the day', calls === 0 && JSON.stringify(w1) === JSON.stringify(w2));
    // Put the deer straight downwind of the bearer, then straight upwind.
    const [tx, ty] = w1.to;
    prepare(deer, 4 + 2 * tx, 4 + 2 * ty, 4, 4);
    check('downwind of you it smells you (notice rate up)', G.encWindRate(s.animal, 4, 4) > 1);
    const down = branch(snapOf(), 11, () => G.fieldHoldStill());
    prepare(deer, 4 - 2 * tx, 4 - 2 * ty, 4, 4);
    check('upwind of you it does not (notice rate down)', G.encWindRate(s.animal, 4, 4) < 1);
    const up = branch(snapOf(), 11, () => G.fieldHoldStill());
    check('the same still beat: it notices you faster from downwind', down.dAware > up.dAware);
    // Knowledge gate. The deer four paces off straight downwind: out of its
    // notice, so a walk round it does not stir it.
    prepare(deer, 4 + 4 * tx, 4 + 4 * ty, 4, 4);
    if (s.animal.mx < 0 || s.animal.mx > 8 || s.animal.my < 0 || s.animal.my > 8) prepare(deer, 4 + 3 * tx, 4 + 3 * ty, 4, 4);
    check('a bearer who does not know the wind is not told it', !G.fieldRead().wind.word && !choice('downwind'));
    s.huntXP = 3;
    const dw = choice('downwind');
    check('a hunter who knows reads the wind and its meaning', /Wind from the/.test(G.fieldRead().wind.word) && /smell you/.test(G.fieldRead().wind.word));
    check('a hunter who knows is offered Circle downwind', !!dw);
    if (dw) {
      const ax = s.animal.mx, ay = s.animal.my, d0 = cheb(ax, ay, s.mx, s.my);
      const side0 = G.encWindRate({ mx: ax, my: ay }, s.mx, s.my);
      check('Circle downwind: every step keeps its distance', dw.path.every(([x, y]) => cheb(x, y, ax, ay) >= d0));
      check('Circle downwind: it ends where your scent no longer reaches it', G.encWindRate({ mx: ax, my: ay }, dw.target.x, dw.target.y) < side0);
      check('Circle downwind: says how many steps', new RegExp(dw.path.length + ' step').test(dw.promise));
      const turns0 = s.animal.turns || 0;
      Math.random = mulberry32(5);
      const r = G.fieldDo(dw.id);
      check('Circle downwind: walked as real steps it hears, to the end or until it notices you more (' + r.stop + ')',
        ((s.animal ? s.animal.turns || 0 : 99) - turns0) === r.steps && (r.stop !== 'done' || (s.mx === dw.target.x && s.my === dw.target.y)));
    }
  }

  // ---- 2. approach moves keep their promises (matched branches)
  {
    // Deer at 3 paces, in its notice range: each beat raises its attention.
    const w = G.fieldWind();
    // Crosswind, so the wind does not decide the comparisons.
    const cx = w.to[1], cy = -w.to[0];
    prepare(deer, 4 + 3 * cx, 4 + 3 * cy, 4, 4);
    const snap = snapOf();
    const creep = branch(snap, 21, () => G.fieldDo('creep'));
    const creepPos = [creep.mx, creep.my];
    const walk = branch(snap, 21, () => G.fieldDo('walk'));
    const hold = branch(snap, 21, () => G.fieldDo('hold'));
    branch(snap, 21, () => {});
    const offered = ['creep', 'walk', 'hold', 'back', 'cutoff'].filter(id => !!choice(id));
    check('a calm animal out of reach offers creep, walk, hold, back and cut off (' + offered.join(',') + ')', offered.length === 5);
    check('Creep closer: one step closer', cheb(creepPos[0], creepPos[1], 4 + 3 * cx, 4 + 3 * cy) === 2);
    check('Creep closer: it notices a creep slower than a walk', creep.dAware < walk.dAware);
    check('Walk straight in: one step closer', cheb(walk.mx, walk.my, 4 + 3 * cx, 4 + 3 * cy) === 2);
    check('Hold still: you do not move', hold.mx === 4 && hold.my === 4);
    check('Hold still: quieter than walking', hold.dAware < walk.dAware);
    const back = branch(snap, 21, () => G.fieldDo('back'));
    check('Back off: further from it', cheb(back.mx, back.my, 4 + 3 * cx, 4 + 3 * cy) > 3);
    // Cut off: walk round toward its way out, never nearer.
    prepare(deer, 2, 4, 5, 4);
    const cut = choice('cutoff');
    const ex = cut && cut.exit;
    check('Cut off its way out: offered with its way out read from the place', !!cut && !!ex);
    if (cut) {
      check('Cut off: every step keeps its distance', cut.path.every(([x, y]) => cheb(x, y, 2, 4) >= 3));
      check('Cut off: it ends nearer its way out', cheb(cut.target.x, cut.target.y, ex.x, ex.y) < cheb(5, 4, ex.x, ex.y));
      const r = G.fieldDo(cut.id);
      check('Cut off: real steps, stopped only by its attention (' + r.stop + ')', r.ok && (r.stop !== 'done' || (s.mx === cut.target.x && s.my === cut.target.y)));
    }
  }

  // ---- 3. the strike's promise matches the animal's state
  {
    const tries = 40;
    function strikeRun(extra, n) {
      let kills = 0, bolts = 0, words = null;
      for (let i = 0; i < n; i++) {
        prepare(deer, 5, 4, 4, 4, extra);
        Math.random = mulberry32(1000 + i);
        const c = choice('strike');
        words = words || (c && c.promise);
        if (!c) continue;
        const inv0 = s.inventory.length;
        G.fieldDo('strike');
        if (s.inventory.length > inv0) kills++;
        else if (s.animal && (s.animal.pstate === 'bolt' || s.animal.boltedOnce)) bolts++;
      }
      return { kills, bolts, words };
    }
    // Give the bearer a spear so the deer is not too much for bare hands.
    const spear = (G.data.items || []).find(i => i.class === 'weapon' && /spear/i.test(i.id) && i.weapon && (i.weapon.range || 1) <= 2);
    const arm = () => { if (spear) s.equipped = { melee: { itemId: spear.id, name: spear.name } }; };
    prepare(deer, 5, 4, 4, 4); arm(); s.animal.aware = 0;
    const cs = choice('strike');
    check('calm and in reach: the strike says it has not seen you', !!cs && /hasn't seen you/.test(cs.promise));
    s.animal.aware = 0.95;
    const ss = choice('strike');
    check('it knows you: the strike says it likely dodges', !!ss && /likely dodges/.test(ss.promise) && ss.risky);
    s.animal.pstate = 'winded';
    const ws = choice('strike');
    check('spent: the strike says it cannot dodge', !!ws && /cannot dodge/.test(ws.promise));
    // Hold the promises over real strikes. A dodge is a bolt before the
    // blow: the strike never reaches its roll (the full 100 kcal is not paid).
    // A deer is more than the pack holds: a kill lies where it fell
    // (killCarry.js, 2026-12-25), so a kill is a carcass in the pack or here.
    const bodies = () => s.inventory.filter(i => i.foodState === 'carcass').length + G.corpses().filter(c => c.kill).reduce((n, c) => n + c.items.filter(i => i.foodState === 'carcass').length, 0);
    const run = (extra) => {
      let kills = 0, dodges = 0;
      for (let i = 0; i < tries; i++) {
        prepare(deer, 5, 4, 4, 4, extra); arm();
        Math.random = mulberry32(2000 + i);
        const inv0 = bodies(), k0 = s.kcal;
        if (!G.fieldDo('strike').ok) continue;
        if (bodies() > inv0) kills++;
        else if (k0 - s.kcal < 100) dodges++;
      }
      return { kills, dodges };
    };
    const rCalm = run({ aware: 0 }), rSeen = run({ aware: 0.95 }), rSpent = run({ aware: 1, pstate: 'winded', stamina: 0 });
    check(`"likely dodges" holds: it dodges at least 3 strikes in 4 (${rSeen.dodges}/${tries})`, rSeen.dodges >= tries * 0.75);
    check(`"hasn't seen you" lands more than "likely dodges" (${rCalm.kills} vs ${rSeen.kills})`, rCalm.kills > rSeen.kills);
    check(`"cannot dodge" holds: a spent animal never dodges the strike (${rSpent.dodges})`, rSpent.dodges === 0);
    // Bare hands and big game.
    prepare(deer, 5, 4, 4, 4, { aware: 0 });
    const hs = choice('strike');
    let handKills = 0;
    for (let i = 0; i < 10; i++) { prepare(deer, 5, 4, 4, 4, { aware: 0 }); Math.random = mulberry32(3000 + i); const n = bodies(); G.fieldDo('strike'); if (bodies() > n) handKills++; }
    check('bare hands: "too much animal" is said and holds (no kill in 10)', !!hs && /bare hands/.test(hs.promise) && handKills === 0);
    // A blade in the pack: taking it in hand is offered, and it does what it says.
    const blade = (G.data.items || []).find(i => i.id === 'machete');
    if (blade) {
      prepare(deer, 5, 4, 4, 4, { aware: 0 });
      const inv0 = s.inventory.slice(), eq0 = Object.assign({}, s.equipped || {});
      s.inventory.push({ itemId: blade.id, name: blade.name, units: 1, kg: 0.6, kcalEach: 0, spoilDay: 9999 });
      const th = (G.fieldChoices() || []).find(c => /^ready:/.test(c.id));
      check('a blade in the pack: "Take the machete in hand" is offered, saying bare hands cannot take it', !!th && /machete in hand/.test(th.label) && /Bare hands cannot/.test(th.promise));
      if (th) G.fieldDo(th.id);
      const st2 = choice('strike');
      let bladeKills = 0;
      let inHand = 0;
      for (let i = 0; i < 60; i++) {
        prepare(deer, 5, 4, 4, 4, { aware: 0 });
        s.inventory.push({ itemId: blade.id, name: blade.name, units: 1, kg: 0.6, kcalEach: 0, spoilDay: 9999 });
        const r2 = (G.fieldChoices() || []).find(c => /^ready:/.test(c.id)); if (r2) G.fieldDo(r2.id);
        if (!G.equippedWeapon().unarmed) inHand++;
        Math.random = mulberry32(5000 + i); const n = bodies(); G.fieldDo('strike'); if (bodies() > n) bladeKills++;
      }
      check(`in hand it can take the deer the hands could not (${bladeKills}/60), and the strike no longer says bare hands`, inHand === 60 && !!st2 && !/bare hands/.test(st2.promise) && bladeKills > 0);
      s.inventory = inv0; s.equipped = eq0;
    } else check('a machete exists in the data', false);
    // Out of reach: no strike offered.
    prepare(deer, 7, 4, 4, 4); arm();
    check('out of reach: no strike is offered', !choice('strike'));
  }

  // ---- 4. running and hidden animals
  {
    prepare(deer, 6, 4, 4, 4, { aware: 1, pstate: 'bolt', boltedOnce: true });
    const ch = choice('chase');
    check('a running animal offers Run it down, not a creep', !!ch && !choice('creep'));
    const st0 = s.animal.stamina, ax = s.animal.mx, ay = s.animal.my;
    Math.random = mulberry32(44);
    G.fieldDo('chase');
    check('Run it down: you close on where it was, and running tires it', cheb(s.mx, s.my, ax, ay) < 2 && (!s.animal || s.animal.stamina < st0 || s.animal.pstate === 'winded'));
    // A fish under the water.
    ground((x, y) => (x === 5 && y === 4) ? 'water' : 'dirt');
    s.mx = 4; s.my = 4; s.inventory = [];
    const cfg = G.encPreyCfg('common_carp');
    s.animal = { id: 'common_carp', mx: 5, my: 4, aware: 0.3, hunger: 20, stamina: cfg.stamina, pstate: 'hiding', hideTurns: 3, edgeTurns: 0, wild: true };
    const hw = choice('hold');
    check('a hidden fish: no strike, and the wait says it comes back up', !choice('strike') && !!hw && /comes back up/.test(hw.promise) && /surface/.test(hw.label));
    let n = 0;
    while (s.animal && s.animal.pstate === 'hiding' && n < 5) { G.fieldDo('hold'); n++; }
    check('Wait for it to surface: it surfaces within three waits (' + n + ')', s.animal && s.animal.pstate !== 'hiding' && n <= 3);
  }

  // ---- 5. no free steps: moving in a place with an animal walks real steps
  {
    prepare(deer, 6, 6, 1, 1);
    const turns0 = s.animal.turns || 0;
    G.areaPrepare(7, 7);
    check('areaPrepare with an animal here: it answers each step', (s.animal ? s.animal.turns || 0 : 99) > turns0);
  }

  // ---- 6. knowledge gates: an unknown animal and unknown plants are not named
  {
    G.state.codex.animals = {}; G.state.codex.animalEncounters = {};
    const def = (G.data.animals || []).find(a => !G.encAnimalKnown(a.id) && a.unknown && G.encPreyCfg && a.waterAffinity !== 'in' && !G.isRegionPredator(a.id));
    prepare(def.id, 6, 4, 4, 4);
    const r = G.fieldRead().animal;
    check('an unknown animal is read by its descriptor, never its name (' + def.id + ')', !!r && !r.known && r.name === def.unknown && r.name.toLowerCase().indexOf(def.name.toLowerCase()) < 0 && !r.cue);
    G.encIdentifyAnimal(deer);
  }

  // ---- 7. forage: patches named only as known, and the haul holds the names
  {
    s.animal = null; s.mx = 4; s.my = 4; s.inventory = [];
    const known = (G.data.plants || []).find(p => p.edibility === 'safe' && G.plantKnown(p.id));
    const unknown = (G.data.plants || []).find(p => p.edibility === 'safe' && !G.plantKnown(p.id) && p.caloriesPerUnit > 0);
    ground((x, y) => (x >= 5 && x <= 7 && y >= 3 && y <= 5) ? 'plant' : (x >= 0 && x <= 2 && y >= 0 && y <= 2) ? 'plant' : 'dirt');
    for (let y = 3; y <= 5; y++) for (let x = 5; x <= 7; x++) t.plantSpecies[x + ',' + y] = known.id;
    for (let y = 0; y <= 2; y++) for (let x = 0; x <= 2; x++) t.plantSpecies[x + ',' + y] = unknown.id;
    const fc = (G.fieldChoices() || []).filter(c => c.group === 'forage' && /^patch:/.test(c.id));
    const kname = String(G.plantCalledName(known.id)).toLowerCase();
    check('the patch of known plants comes first, named', fc.length >= 2 && fc[0].promise.toLowerCase().includes(kname) && fc[0].label.toLowerCase().includes(kname));
    check('the unknown patch is "unfamiliar", its name unsaid', fc.some(c => /unfamiliar/.test(c.promise)) && !fc.some(c => c.promise.toLowerCase().includes(String(unknown.name).toLowerCase())));
    const inv0 = s.inventory.length;
    Math.random = mulberry32(77);
    G.fieldDo(fc[0].id);
    const got = s.inventory.slice(inv0);
    check('Gather ' + kname + ': the haul holds it, named', got.some(it => it.plantId === known.id && !it.lump));
    const again = (G.fieldChoices() || []).filter(c => c.group === 'forage' && /^patch:/.test(c.id));
    check('a picked patch is not offered again while it regrows', !again.some(c => c.promise.toLowerCase().includes(kname)));
    // A bush picked clean stays a bush on the grid: only its regrow mark says it is bare.
    ground((x, y) => (x >= 5 && x <= 7 && y >= 3 && y <= 5) ? 'bush' : 'dirt');
    t.bushSpecies = t.bushSpecies || {}; t.bushNotes = t.bushNotes || {}; t.detailRegrow = {};
    for (let y = 3; y <= 5; y++) for (let x = 5; x <= 7; x++) { t.bushSpecies[x + ',' + y] = known.id; t.bushNotes[x + ',' + y] = known.id; }
    const bushFull = (G.fieldChoices() || []).filter(c => /^patch:/.test(c.id) && c.promise.toLowerCase().includes(kname));
    for (let y = 3; y <= 5; y++) for (let x = 5; x <= 7; x++) t.detailRegrow[x + ',' + y] = { day: s.day + 2, was: 'bush' };
    const bushBare = (G.fieldChoices() || []).filter(c => /^patch:/.test(c.id));
    check('a known bush is offered full, and not once it is picked clean (' + bushFull.length + ' then ' + bushBare.length + ')', bushFull.length > 0 && bushBare.length === 0);
    t.detailRegrow = {};
    // A known poison is named as a warning.
    const bad = (G.data.plants || []).find(p => p.edibility === 'avoid');
    if (bad) {
      ground((x, y) => (x >= 3 && x <= 5 && y >= 3 && y <= 5) ? 'plant' : 'dirt');
      for (let y = 3; y <= 5; y++) for (let x = 3; x <= 5; x++) t.plantSpecies[x + ',' + y] = (x === 5 && y === 5) ? bad.id : known.id;
      const wasKnown = G.plantKnown(bad.id);
      G.state.codex.plants = G.state.codex.plants || {};
      const prev = G.state.codex.plants[bad.id];
      G.state.codex.plants[bad.id] = Object.assign({}, prev || {}, { level: 1 });
      const pc = (G.fieldChoices() || []).find(c => /^patch:/.test(c.id));
      check('a known poison in the patch is said, and the choice is marked', !!pc && pc.risky && pc.promise.toLowerCase().includes(String(G.plantCalledName(bad.id)).toLowerCase()));
      if (prev) G.state.codex.plants[bad.id] = prev; else delete G.state.codex.plants[bad.id];
      void wasKnown;
    }
  }

  // ---- 8. fishing: the water is named as it is, and casting is the engine's fish()
  {
    s.animal = null;
    ground((x, y) => (x === 6 && y >= 2 && y <= 6) ? 'water' : 'dirt');
    s.mx = 4; s.my = 4; s.inventory = [{ itemId: 'fishing_line', name: 'Fishing line', units: 1, kg: 0.1, kcalEach: 0, spoilDay: 9999 }];
    const type0 = t.type;
    t.type = 'creek';
    const c1 = (G.fieldChoices() || []).find(c => /^cast:/.test(c.id));
    t.type = 'pond';
    const c2 = (G.fieldChoices() || []).find(c => /^cast:/.test(c.id));
    check('Cast a line: running water says so, still water says small fish', !!c1 && /Running water/.test(c1.promise) && !!c2 && /Still water: small fish/.test(c2.promise));
    t.type = 'creek'; t.wildlife = { creek_chub: 3 };
    const k0 = s.kcal, d0 = (s.day * 512) + (s.dayTicks || 0);
    G.fieldDo(c1.id);
    const dt = (s.day * 512) + (s.dayTicks || 0) - d0;
    check('Cast a line: "an hour" on the bank and 60 kcal (' + dt + ' ticks)', dt >= 32 && k0 - s.kcal >= 60);
    s.inventory = [];
    check('no line, no cast offered', !(G.fieldChoices() || []).some(c => /^cast:/.test(c.id)));
    t.type = type0;
  }

  // ---- 8b. no line: twist one by the water from the recipe (Game.craft)
  {
    s.animal = null;
    const recipe = (G.data.recipes || []).find(r => r.id === 'fishing_line');
    const words = String(recipe.description).split('.').map(x => x.trim()).filter(Boolean);
    const last = words[words.length - 1];
    const wantPromise = last.charAt(0).toUpperCase() + last.slice(1) + '.';
    const mats = (f, st) => [{ material: 'fiber', units: f, name: 'Plant fiber', kg: 0.1, kcalEach: 0, spoilDay: 9999 }, { material: 'stone', units: st, name: 'Stone', kg: 0.5, kcalEach: 0, spoilDay: 9999 }];
    const twist = () => (G.fieldChoices() || []).find(c => c.id === 'twist') || null;
    const wet = () => ground((x, y) => (x === 6 && y >= 2 && y <= 6) ? 'water' : 'dirt');
    s.codex = s.codex || {};
    const codexRec = () => G.state.codex.recipes;
    wet(); s.mx = 4; s.my = 4; s.tools = []; s.inventory = mats(2, 1);
    codexRec().fishing_line = { level: 1, via: 'background', learnedDay: 0 };
    const t1 = twist();
    check('Twist a line and hook: offered by water with no line and the recipe\'s fiber and stone', !!t1 && t1.label === 'Twist a line and hook' && t1.group === 'fish');
    check('its promise is the recipe\'s own words ("' + (t1 && t1.promise) + '")', !!t1 && t1.promise.indexOf(wantPromise) === 0);
    check('seen only (L1): the card names no materials and its promise says it may fail', !!t1 && /From memory/.test(t1.promise) && /From memory/.test(t1.cost) && !/fiber|stone/.test(t1.cost + t1.promise));
    codexRec().fishing_line = { level: 2 };
    const t2 = twist();
    check('known (L2): the promise is the recipe\'s words alone, no warning', !!t2 && t2.promise === wantPromise);
    check('the promise fits a one-line phone card (' + Math.max((t1 && t1.promise.length) || 99, (t2 && t2.promise.length) || 99) + ' chars <= 44)', !!t1 && !!t2 && t1.promise.length <= 44 && t2.promise.length <= 44);
    check('known (L2): the card names the recipe\'s materials (' + (t2 && t2.cost) + ')', !!t2 && t2.cost === Object.entries(recipe.materials).map(([m, n]) => n + ' ' + m).join(', '));
    s.inventory = mats(1, 1);
    check('one fiber short: not offered', !twist());
    s.inventory = mats(2, 0).slice(0, 1);
    check('no stone: not offered', !twist());
    s.inventory = mats(2, 1); ground();
    check('no water here: not offered', !twist());
    wet(); codexRec().fishing_line = { level: 0 };
    check('a recipe never seen: not offered', !twist());
    // Make it: the real craft, its materials, its time; then the line casts.
    codexRec().fishing_line = { level: 2 };
    s.inventory = mats(2, 1);
    const R0 = Math.random; let crafts = 0; const craft0 = G.craft;
    G.craft = function () { crafts++; return craft0.apply(this, arguments); };
    Math.random = () => 0;
    const d0 = (s.day * 512) + (s.dayTicks || 0);
    const r1 = G.fieldDo('twist');
    const dt = (s.day * 512) + (s.dayTicks || 0) - d0;
    Math.random = R0;
    const left = (m) => (s.inventory || []).filter(i => i.material === m).reduce((a, i) => a + (i.units || 0), 0);
    check('pressed: Game.craft runs once and a line is in the pack', !!r1 && r1.ok === true && r1.ran === 'craft' && crafts === 1 && G.hasItem('fishing_line'));
    check('the fiber and stone are spent and the work took its time (' + dt + ' ticks)', left('fiber') === 0 && left('stone') === 0 && dt >= 32);
    check('with the line made: Cast a line is offered, the twist is not', (G.fieldChoices() || []).some(c => /^cast:/.test(c.id)) && !twist());
    // A blind try (L1) that comes apart: the materials go, no line, and it says so.
    s.inventory = mats(2, 1); codexRec().fishing_line = { level: 1 }; G.log = [];
    // RE-PIN (w10 2026-12-22, player craft by the cause tally, a54d0c14ba):
    // the craft no longer reads Math.random; a tally started at 1 - 0.99 is
    // the old 0.99 coin exactly. Bisect: failed first at a54d0c14ba, passed at 21541b3976.
    { const T0 = G.state.causeTally = G.state.causeTally || {}; (T0.craft = T0.craft || {})['p:fishing_line'] = 1 - 0.99; }
    Math.random = () => 0.99;

    const r2 = G.fieldDo('twist');
    Math.random = R0;
    check('a blind try can come apart: no line, materials gone, ok false', !!r2 && r2.ok === false && !G.hasItem('fishing_line') && left('fiber') === 0);
    check('its line is the craft\'s own outcome, not the "only seen" preface ("' + (r2 && r2.line) + '")', !!r2 && /comes apart/.test(r2.line) && !/only SEEN/.test(r2.line));
    check('made: its line is the craft\'s own "You make" sentence ("' + (r1 && String(r1.line).slice(0, 40)) + '")', !!r1 && /^You make an? Fishing Line\./.test(r1.line) && r1.line.indexOf(recipe.description) > 0);
    // Control: a craft that makes nothing is not reported as a line made.
    s.inventory = mats(2, 1); codexRec().fishing_line = { level: 2 };
    G.craft = function () { crafts++; return true; };
    const r3 = G.fieldDo('twist');
    check('control: a craft that makes no line is ok false (the check sees the pack)', !!r3 && r3.ok === false);
    G.craft = craft0;
    s.inventory = [];
  }

  // ---- 9. snares and weapons
  {
    s.animal = null; ground(); s.mx = 4; s.my = 4; s.inventory = [{ itemId: 'snare_wire', name: 'Snare wire', units: 1, kg: 0.1, kcalEach: 0, spoilDay: 9999 }]; s.tools = [];
    const sn = (G.fieldChoices() || []).find(c => c.id === 'snare');
    const traps0 = (t.traps || []).length;
    if (sn) G.fieldDo('snare');
    check('Set a snare: offered on wild ground with wire, and it is set here', !!sn && (t.traps || []).length === traps0 + 1);
    const bow = (G.data.items || []).find(i => i.class === 'weapon' && i.weapon && (i.weapon.type === 'ranged' || (i.weapon.range || 1) >= 3));
    if (bow) {
      prepare(deer, 8, 4, 4, 4);
      s.inventory.push({ itemId: bow.id, name: bow.name, units: 1, kg: 1, kcalEach: 0, spoilDay: 9999 });
      // 2026-12-22 (w11, w6's finding): a ranged weapon with no ammo is shown
      // blocked ("No arrow for it."), so the pack carries its ammo here.
      if (bow.weapon.ammo) s.inventory.push({ material: bow.weapon.ammo, name: bow.weapon.ammo, units: 5, kg: 0.3, kcalEach: 0, spoilDay: 9999 });
      const rd = (G.fieldChoices() || []).find(c => /^ready:/.test(c.id));
      const promised = rd && +((rd.promise.match(/Reaches (\d+)/) || [])[1]);
      if (rd) G.fieldDo(rd.id);
      check('Ready the bow: it is in hand and reaches what it said', !!rd && G.encWeaponMethod() === 'bow' && G.equippedWeapon().range === promised);
    } else check('a ranged weapon exists in the data', false);
    // A worn item is no choice (w13's busy-work audit, 2026-12-18: "Ready the
    // phase sling" stayed on the card with the sling worn; 96% of its presses
    // changed nothing in hand). Offered only when the press changes the hand.
    const sling = (G.data.items || []).find(i => i.id === 'phase_sling');
    const mach = (G.data.items || []).find(i => i.id === 'machete');
    if (sling && mach) {
      const item = (d) => ({ itemId: d.id, name: d.name, units: 1, kg: 0.5, kcalEach: 0, spoilDay: 9999 });
      const readies = () => (G.fieldChoices() || []).filter(c => /^ready:/.test(c.id));
      // 2026-12-22 (w11, w6's finding): with no stones the sling is shown
      // blocked ("No stone for it."); these presses carry stones.
      const stones = () => ({ material: 'stone', name: 'Stone', units: 5, kg: 0.3, kcalEach: 0, spoilDay: 9999 });
      // (a) a blade in hand, the sling in the pack: readying it stows the blade, and the card says so
      prepare(deer, 8, 4, 4, 4);
      s.equipped = { melee: item(mach) }; s.inventory.push(item(sling), stones());
      const ra = readies().find(c => /phase sling/.test(c.label));
      check('worn: behind a blade in hand, "Ready the phase sling" says the blade goes to the pack', !!ra && /:stow$/.test(ra.id) && ra.promise === 'Reaches 5 paces; the machete to your pack.');
      const rr = ra ? G.fieldDo(ra.id) : null;
      check('worn: and the press puts the sling in hand, the machete in the pack', !!rr && rr.ok && G.equippedWeapon().itemId === 'phase_sling' && !s.equipped.melee && s.inventory.some(it => it.itemId === 'machete'));
      check('worn: in hand, it is offered no more', !readies().some(c => /phase sling/.test(c.label)));
      // (b) the sling worn, a second sling in the pack: equipping it changes nothing in hand
      prepare(deer, 8, 4, 4, 4);
      s.equipped = { ranged: item(sling) }; s.inventory.push(item(sling));
      check('worn: the sling in hand and another in the pack: no "Ready the phase sling"', G.equippedWeapon().itemId === 'phase_sling' && readies().length === 0);
      // (c) the sling worn behind a blade, a second in the pack: "Hunt with" is the choice, not a like-for-like swap
      prepare(deer, 8, 4, 4, 4);
      s.equipped = { melee: item(mach), ranged: item(sling) }; s.inventory.push(item(sling));
      const cs = G.fieldChoices() || [];
      check('worn: worn behind a blade, the choice is "Hunt with the phase sling", not readying its twin', cs.some(c => c.id === 'unready:melee') && !cs.some(c => /^ready:/.test(c.id)));
      // (d) the contrast: the same pack, the bow slot empty and bare hands: offered, and it changes the hand
      prepare(deer, 8, 4, 4, 4);
      s.equipped = {}; s.inventory.push(item(sling), stones());
      const rd2 = readies().find(c => /phase sling/.test(c.label));
      const r4 = rd2 ? G.fieldDo(rd2.id) : null;
      check('worn: control: bare-handed, "Ready the phase sling" is offered and puts it in hand', !!rd2 && !/:stow$/.test(rd2.id) && rd2.promise === 'Reaches 5 paces.' && !!r4 && r4.ok && G.equippedWeapon().itemId === 'phase_sling');
      // (e) a slot the gear cannot place it in (the old weapon slot) behind a blade: the press would change nothing in hand
      const EQ = globalThis.Scattering.equipment, sfi0 = EQ.slotForItem;
      EQ.slotForItem = (d) => d && d.id === 'phase_sling' ? null : sfi0.call(EQ, d);
      prepare(deer, 8, 4, 4, 4);
      s.equipped = { melee: item(mach) }; s.inventory.push(item(sling));
      check('worn: a press that would leave the blade in hand is not offered', readies().length === 0);
      EQ.slotForItem = sfi0;
      s.equipped = {}; s.inventory = [];
    } else check('the phase sling and a machete exist in the data', false);
  }

  // ---- 10. dressing a carcass in the field
  {
    s.animal = null; s.inventory = [];
    const ad = G.encAnimalDef(deer);
    s.inventory.push(G.foodCarcass(ad, ad.calories, s.day, 'hunted'));
    s.inventory.push({ itemId: 'knife', name: 'Knife', units: 1, kg: 0.3, kcalEach: 0, spoilDay: 9999 });
    const dr = (G.fieldChoices() || []).find(c => /^dress:/.test(c.id));
    if (dr) G.fieldDo(dr.id);
    check('Dress it here: offered with a blade, and the carcass becomes meat', !!dr && !s.inventory.some(it => it.foodState === 'carcass'));
  }

  // Restore the place.
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) detail[y][x] = saved[y][x];
  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
