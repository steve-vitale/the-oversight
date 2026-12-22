// test-trip-falls.js: ONE BRAIN, NO DICE (sense review 2026-12-17 #13;
// Steve 2026-12-17: "very few things in this should be dice driven").
// villageLives used to pick one or two villagers a day, away or not, and roll
// a wound of 15-28 or a haul from nowhere. Wounds and hauls now come from the
// villager's own committed trip (villager-objectives.js objFooting,
// villagerMishap; game.js forage return). Claims:
//   1. villageLives wounds nobody and adds no food, however often it runs
//   2. a fall follows the ground: open ground never throws anyone; bad
//      ground builds strain step by step and spends it in one fall, the same
//      step count every time for the same walker (no roll)
//   3. who walks matters: a bold walker falls sooner than a careful one, a
//      practised field hand later than a novice, and the dark sooner
//   4. a walk-out (purpose leave) is not Haven's to hurt
//   5. the fall goes through hurtVillager: health drops by the fall's damage,
//      and a fall that kills is a real death off the roster
//   6. a forager home from the land looks at what grew there whatever their
//      curiosity (fieldNotes), and brings the bearer at Haven a sample of a
//      plant they know and the book lacks
// Usage: node scripts/godpath/test-trip-falls.js [seed]
'use strict';
const K = require('./lib');
const T = K.reporter('Trip falls, not dice');

(async () => {
  const seed = Number(process.argv[2]) || 7101;
  const Game = await K.load({ seed });
  K.newRun(Game);
  const v = Game.state.village;
  const ids = Game.npcIds().filter(id => id !== Game.villagerId);
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;

  // 1. villageLives: no wounds, no food from nowhere.
  const pk = () => Math.round(Game.pantryKcalLive ? Game.pantryKcalLive(v) : Game.pantryKcal());
  v.health = v.health || {};
  const h0 = JSON.stringify(ids.map(id => v.health[id] == null ? 100 : v.health[id]));
  const p0 = pk();
  const hauls = [];
  const stock0 = Game.stockPantry;
  Game.stockPantry = function (kcal, label) { if (/forag/i.test(String(label || ''))) hauls.push(kcal); return stock0.apply(this, arguments); };
  // half of them away, as the old roll also picked people who were away
  ids.slice(0, Math.floor(ids.length / 2)).forEach(id => { v.away = v.away || {}; v.away[id] = { nx: hx + 2, ny: hy, purpose: 'water', sinceDay: Game.state.scholar.day, sincePart: 0, duration: 4 }; });
  for (let i = 0; i < 60; i++) Game.villageLives();
  const h1 = JSON.stringify(ids.map(id => v.health[id] == null ? 100 : v.health[id]));
  T.ok('villageLives wounds nobody, 60 days running', h0 === h1);
  Game.stockPantry = stock0;
  T.ok('villageLives brings no forage haul from nowhere', hauls.length === 0, JSON.stringify({ hauls, p0, p1: pk() }));
  for (const id of ids) delete v.away[id];

  // 2-4. Falls follow the ground, the hour and the walker.
  const tile0 = Game.tileAt, night0 = Game.isNight, temper0 = Game.npcTemper, xp0 = Game.npcXp;
  let ground = 'meadow', dark = false;
  Game.tileAt = () => ({ type: ground });
  Game.isNight = () => dark;
  const tempers = {}, fieldXp = {};
  Game.npcTemper = (id) => tempers[id] || 'steady';
  Game.npcXp = (id) => ({ field: fieldXp[id] || 0, combat: 0, social: 0, craft: 0, strange: 0 });
  const hurt0 = Game.hurtVillager;
  const hits = [];
  Game.hurtVillager = function (id, dmg, cause) { hits.push({ id, dmg, cause }); return hurt0.apply(this, arguments); };
  const away = { purpose: 'water' };
  // steps until the first fall, from a fresh strain of 0
  const stepsToFall = (id, cap) => {
    v.footing = v.footing || {}; v.footing[id] = 0;
    for (let n = 1; n <= cap; n++) if (Game.objFooting(id, hx, hy, away)) return n;
    return null;
  };
  const w = ids[0];
  v.health[w] = 100;
  ground = 'meadow';
  T.ok('open ground never throws anyone (2000 steps on meadow)', stepsToFall(w, 2000) === null);
  ground = 'thicket';
  const a1 = stepsToFall(w, 2000), a2 = stepsToFall(w, 2000);
  T.ok('bad ground spends its strain in one fall, the same step count each time', a1 != null && a1 === a2, JSON.stringify({ a1, a2 }));
  ground = 'creek';
  const creek = stepsToFall(w, 2000);
  T.ok('wet rock throws a walker later than the thorn-thicket', creek != null && creek > a1, JSON.stringify({ thicket: a1, creek }));
  ground = 'thicket';
  tempers[w] = 'bold'; const bold = stepsToFall(w, 2000);
  tempers[w] = 'cautious'; const careful = stepsToFall(w, 2000);
  tempers[w] = 'steady';
  T.ok('a bold walker falls sooner than a careful one', bold < a1 && a1 < careful, JSON.stringify({ bold, steady: a1, careful }));
  fieldXp[w] = 100000; const hand = stepsToFall(w, 4000); fieldXp[w] = 0;
  T.ok('a practised field hand keeps their feet longer', hand > a1, JSON.stringify({ novice: a1, hand }));
  dark = true; const night = stepsToFall(w, 2000); dark = false;
  T.ok('the dark throws them sooner', night < a1, JSON.stringify({ day: a1, night }));
  v.footing[w] = 0;
  let left = 0;
  for (let n = 0; n < 2000; n++) left += Game.objFooting(w, hx, hy, { purpose: 'leave' }) ? 1 : 0;
  T.ok('a walk-out is not Haven\'s to hurt', left === 0 && (v.footing[w] | 0) === 0);

  // 5. Through hurtVillager; a fall can kill, as a real death.
  hits.length = 0;
  v.health[w] = 100;
  v.footing[w] = 499.9;
  const f1 = Game.objFooting(w, hx, hy, away);
  T.ok('the fall goes through hurtVillager and health drops by its damage', !!f1 && hits.length === 1 && hits[0].dmg === f1.dmg && v.health[w] === 100 - f1.dmg, JSON.stringify({ f1, hits, hp: v.health[w] }));
  const k = ids[1];
  v.health[k] = 5;
  v.footing = v.footing || {}; v.footing[k] = 499.9;
  Game.objFooting(k, hx, hy, away);
  T.ok('a fall that kills is a real death, off the roster', v.roster.indexOf(k) < 0 && !!((Game.vpOf(k) || {}).dead));
  Game.hurtVillager = hurt0;
  Game.tileAt = tile0; Game.isNight = night0; Game.npcTemper = temper0; Game.npcXp = xp0;

  // 6. The forager home from the land.
  const f = ids.find(id => { const p = Game.getPerson(id) || {}; const c = (p.personality || {}).curiosity; return c !== 'curious' && c !== 'hungry-to-learn' && v.roster.indexOf(id) >= 0; });
  T.ok('this seed has a forager who is not curious', !!f);
  if (f) {
    v.fieldNotes = v.fieldNotes || {};
    const looks = () => Object.values(v.fieldNotes[f] || {}).reduce((s, n) => s + n, 0);
    const l0 = looks();
    Game.villagerCuriousExamine(f);
    const l1 = looks();
    Game.villagerCuriousExamine(f, { working: true });
    T.ok('only the curious stop to look; a forager back from the land looks anyway', l1 === l0 && looks() === l0 + 1, JSON.stringify({ l0, l1, l2: looks() }));
    // a plant the forager knows and the book lacks
    const codex = Game.state.codex.plants = Game.state.codex.plants || {};
    const pid = (Game.data.plants || []).map(p => p.id).find(id => !codex[id]);
    Game.villagerLearnsPlant(f, pid, 'fieldwork');
    const knewLacked = (Game.plantsKnownBy(f) || []).filter(id => !codex[id]);
    const given = Game.foragerBringsSample(f);
    T.ok('home at Haven, they bring the bearer a sample of a plant they know and the book lacked', !!given && knewLacked.indexOf(given) >= 0 && !!codex[given], JSON.stringify({ given, knewLacked: knewLacked.length }));
    // the whole return path: a forage trip coming home runs both
    const said = [];
    const say0 = Game.say;
    Game.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
    const ex0 = Game.villagerCuriousExamine;
    let examined = 0;
    Game.villagerCuriousExamine = function (id, o) { if (id === f && o && o.working) examined++; return ex0.apply(this, arguments); };
    Game.map.px = hx; Game.map.py = hy;
    Game.npcSetNode(f, hx + 1, hy);
    v.away = v.away || {};
    v.away[f] = { nx: hx + 1, ny: hy, purpose: 'forage', sinceDay: Game.state.scholar.day - 1, sincePart: Game.dayPart, duration: 4 };
    if (Game.state.scholar.day < 2) { Game.state.scholar.day = 3; v.away[f].sinceDay = 2; }
    Game.npcNodeTravel();
    Game.say = say0; Game.villagerCuriousExamine = ex0;
    T.ok('a forage trip coming home runs the forager\'s look at the land', examined === 1 && !v.away[f], JSON.stringify({ examined, said: said.slice(0, 3) }));
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
