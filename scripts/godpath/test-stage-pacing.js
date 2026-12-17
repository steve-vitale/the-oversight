// test-stage-pacing.js: STAGES FOLLOW THE SYSTEM AND EARNED WORK (sense
// review 2026-12-17 #4; ladder.js villageLadder/_ladderSummedXp/ladderTick,
// stageBeats.js _stageDetect, progression.js checkArc). Village Standing
// used to fire on days 2-5, before the System woke on day 8; Arc II passed
// on day 9 in every run. Claims:
//   1. no ladder rung is held before the System arrives, however much the
//      village has done; ladderTick says nothing and records no peak
//   2. once it arrives, the same work holds the rung and the beat is said
//   3. a villager's starting occupation lean is not counted as earned work;
//      XP they earn above it is
//   4. no stage beat (wake, wave, ladder, rank, arc) is detected before the
//      System arrives
//   5. Arc II waits for Village Standing; Arc III waits for Regional
//      Standing, with every other bar met (or for a seat's deeds done: the
//      arc never raises the seat bar)
// Usage: node scripts/godpath/test-stage-pacing.js [seed]
'use strict';
const K = require('./lib');
const T = K.reporter('Stages follow the System and earned work');

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const Game = await K.load({ seed });
  K.newRun(Game);
  const st = Game.state;
  const v = st.village;
  const cfg = Game.ladderCfg();
  const said = [];
  const sys0 = Game.sysSay;
  Game.sysSay = function (t) { said.push(String(t)); return sys0 ? sys0.apply(this, arguments) : undefined; };

  // A villager with an occupation lean, to test earned vs seeded.
  const ids = Game.npcIds().filter(id => id !== Game.villagerId);
  let leaner = null, leanTrack = null, lean = 0;
  for (const id of ids) {
    const p = Game.getPerson(id);
    const L = Game.occupationLean(p && p.occupationId) || {};
    for (const t of ['field', 'craft']) if ((L[t] | 0) > 0) { leaner = id; leanTrack = t; lean = Game._ladderLean(id, t, 'npc'); break; }
    if (leaner) break;
  }
  T.ok('this seed has a villager with a field or craft lean', !!leaner && lean > 0, JSON.stringify({ leaner, leanTrack, lean }));

  // 3. lean is not earned work.
  const sumBefore = Game._ladderSummedXp(leanTrack);
  const x = Game.npcXp(leaner);
  T.ok('a fresh record holds its occupation lean', (x[leanTrack] | 0) >= lean, JSON.stringify({ xp: x[leanTrack], lean }));
  const rec = Object.assign({}, x);
  x[leanTrack] = 0;
  const sumZero = Game._ladderSummedXp(leanTrack);
  x[leanTrack] = lean; // exactly the seed: nothing earned
  const sumAtSeed = Game._ladderSummedXp(leanTrack);
  T.ok('a record holding only its seeded lean adds nothing to the summed XP', sumAtSeed === sumZero, JSON.stringify({ sumZero, sumAtSeed, lean }));
  x[leanTrack] = lean + 24; // 24 earned on top
  const sumEarned = Game._ladderSummedXp(leanTrack);
  T.ok('the starting lean counts nothing toward the ladder; work above it counts in full', sumEarned - sumAtSeed === 24, JSON.stringify({ sumAtSeed, sumEarned }));
  x[leanTrack] = rec[leanTrack];
  T.ok('the summed earned XP never goes below zero for a seeded record', sumBefore >= 0);

  // 1. Before the System: pile up enough work for every rung.
  st.systemArrived = false;
  st._ladderPeakStage = 0;
  const T3 = cfg.thresholds[2];
  const pt = Game.playerTracks();
  pt.field.xp = (pt.field.xp | 0) + T3 * cfg.foragePerXp; // forage track alone caps
  pt.craft.xp = (pt.craft.xp | 0) + T3 * cfg.craftPerXp;
  const brd0 = Game.codexBreadth;
  Game.codexBreadth = () => cfg.exploreBreadthBase + T3 * cfg.explorePerBreadth;
  const ctc0 = Game.deedState;
  Game.deedState = function () { const d = ctc0.apply(this, arguments); return Object.assign({}, d, { contestsSurvived: T3 }); };
  const wl0 = Game.waveLedgerPoints;
  Game.waveLedgerPoints = () => T3 * cfg.fightPerLedger;
  const Lpre = Game.villageLadder();
  T.ok('the work is there: every track is past the top rung', Lpre.tracks.forage >= T3 && Lpre.tracks.craft >= T3 && Lpre.tracks.explore >= T3 && Lpre.tracks.fight >= T3, JSON.stringify(Lpre.tracks));
  T.ok('before the System arrives no rung is held', Lpre.stage === 0 && Game.ladderStage() === 0 && Game.ladderPeakStage() === 0, JSON.stringify({ stage: Lpre.stage }));
  said.length = 0;
  Game.ladderTick();
  T.ok('ladderTick records no peak and says nothing before the System (no rung, no cap line)', (st._ladderPeakStage | 0) === 0 && !said.some(t => /STANDING|carried this rung/.test(t)) && !Object.keys(st._ladderCapBeat || {}).length, JSON.stringify(said));

  // 4. No stage beat before the System.
  const sb = Game.stageBeatsCfg();
  const kinds = {};
  if (sb && sb.stages) for (const id of Object.keys(sb.stages)) {
    const k = ((sb.stages[id] || {}).detect || {}).kind;
    if (!kinds[k]) kinds[k] = id;
  }
  const pg = Game.progState();
  const arc0 = pg.arc;
  pg.arc = 4;
  const uw0 = Game.unlockedWave;
  Game.unlockedWave = () => 6;
  const anyBefore = Object.keys(kinds).filter(k => Game._stageDetect(sb.stages[kinds[k]]));
  T.ok('no stage kind is detected before the System arrives', Object.keys(kinds).length >= 4 && anyBefore.length === 0, JSON.stringify({ kinds: Object.keys(kinds), anyBefore }));

  // 2. The System arrives: the same work holds the rung, and it is said.
  st.systemArrived = true;
  const anyAfter = ['wake', 'wave', 'ladder', 'arc'].filter(k => kinds[k] && Game._stageDetect(sb.stages[kinds[k]]));
  T.ok('once the System is here, the wake, wave, ladder and arc stages detect', anyAfter.length === ['wake', 'wave', 'ladder', 'arc'].filter(k => kinds[k]).length, JSON.stringify(anyAfter));
  Game.unlockedWave = uw0;
  pg.arc = arc0;
  said.length = 0;
  Game.ladderTick();
  T.ok('with the System here the rung is held and named aloud', (st._ladderPeakStage | 0) === 3 && said.some(t => /NATIONAL STANDING/.test(t)), JSON.stringify({ peak: st._ladderPeakStage, said }));

  // 5. Arcs follow earned standing. Every other Arc II/III bar met.
  Game.waveLedgerPoints = wl0;
  Game.deedState = ctc0;
  Game.codexBreadth = () => 40;
  pt.field.xp = 0; pt.craft.xp = 0;
  for (const id of ids) { const r = Game.npcXp(id); r.field = 0; r.craft = 0; }
  st.contestsHeld = 1;
  pg.baseBreadth = 8;
  pg.crises = { a: 1, b: 1 };
  st.scholar.day = Math.max(st.scholar.day | 0, 20);
  st.scholar.integration = 50;
  const not0 = Game.villageNotabilityScore;
  Game.villageNotabilityScore = () => 50;
  const seat0 = Game.tableSeat;
  Game.tableSeat = () => ({ seat: 'none', detail: {} });
  const lp0 = Game.ladderPeakStage;
  let peak = 0;
  Game.ladderPeakStage = () => peak;
  pg.arc = 1;
  Game.checkArc();
  T.ok('Arc II waits for Village Standing, every other bar met', (pg.arc || 1) === 1, 'arc ' + pg.arc);
  peak = 1;
  Game.checkArc();
  T.ok('with Village Standing, Arc II (The Show) comes', pg.arc === 2, 'arc ' + pg.arc);
  Game.checkArc();
  T.ok('Arc III waits for Regional Standing, every other bar met', pg.arc === 2, 'arc ' + pg.arc);
  // The arc never raises the seat bar: a village that has done a seat's
  // deeds gets Engines (and the seat) on Village Standing.
  Game.tableSeat = () => ({ seat: 'lesser', detail: {} });
  Game.checkArc();
  T.ok('a village holding a seat\'s deeds gets Engines without Regional Standing', (pg.arc | 0) >= 3, 'arc ' + pg.arc);
  Game.tableSeat = () => ({ seat: 'none', detail: {} });
  pg.arc = 2;
  peak = 2;
  Game.checkArc();
  T.ok('with Regional Standing, Arc III (Engines) comes', pg.arc === 3, 'arc ' + pg.arc);
  Game.ladderPeakStage = lp0;
  Game.tableSeat = seat0;
  Game.villageNotabilityScore = not0;
  Game.codexBreadth = brd0;

  // The thresholds are set by simulation; they still climb.
  T.ok('the rungs climb', cfg.thresholds[0] < cfg.thresholds[1] && cfg.thresholds[1] < cfg.thresholds[2], JSON.stringify(cfg.thresholds));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
