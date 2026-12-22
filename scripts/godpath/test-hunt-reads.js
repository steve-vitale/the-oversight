// test-hunt-reads.js: THE HUNTING READS DO SOMETHING (sense review 2026-12-17
// #14; Steve: "Decisions, not chores." / "If you don't know, it doesn't
// show."). Read Sign, Track and Read the Beast used to be always on offer,
// restate what the field read already showed, and still level the skill;
// Line Up Clean Shot stayed on offer once lined up. Claims:
//   1. with no animal here, none of the four reads is offered at all
//   2. Track reads the bolt: the line it gives is where preyReaction really
//      sends a struck animal, from several stands; boxed in, it reads boxed
//      and the struck animal stays (its flee chance is capped); once
//      tracked, the strike row says the line and Track is no longer offered
//   3. Read Sign on an animal whose habit you do not know records the habit:
//      its cue shows from then on; on a known one it lowers the animal's
//      notice by 0.2; once read, it is no longer offered
//   4. Read the Beast on an animal you do not know counts as meeting it once
//      more (three and you know it); it is not offered for one you know
//   5. Line Up Clean Shot is offered with an animal here and not once the
//      shot is lined up
//   6. a hidden read pressed anyway (a bot, a stale tap) is refused and
//      levels nothing
// Usage: node scripts/godpath/test-hunt-reads.js [seed]
'use strict';
const K = require('./lib');
const T = K.reporter('Hunting reads');

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const G = await K.load({ seed });
  K.newRun(G);
  const s = G.state.scholar;
  for (const id of ['game_sense', 'tracker', 'animal_ken', 'patient_aim']) K.giveAbility(G, id, { force: true });
  // a wild place to stand on
  let wild = null;
  for (let y = 0; y < G.map.tiles.length && !wild; y++) for (let x = 0; x < G.map.tiles[y].length; x++) {
    const t = G.tileAt(x, y);
    if (t && /^(forest|forest_floor|grove|meadow|field)$/.test(t.type) && !(G.isSafeTile && G.isSafeTile(x, y))) { wild = { x, y }; break; }
  }
  G.map.px = wild.x; G.map.py = wild.y;
  const detail = G.genDetail(G.map.px, G.map.py);
  const ground = (fill) => { for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) detail[y][x] = fill ? fill(x, y) : 'dirt'; };
  const offered = () => (G.activatableAbilities() || []).map(a => a.id);
  const READS = ['game_sense.read_sign', 'tracker.track', 'animal_ken.read_beast', 'patient_aim.clean_shot'];
  const deer = 'white_tailed_deer';
  const prepare = (id, ax, ay, px, py, extra) => {
    ground();
    s.mx = px; s.my = py; s.kcal = 2400; s.health = 100; s.cleanShotReady = false;
    const cfg = G.encPreyCfg(id);
    s.animal = Object.assign({ id, mx: ax, my: ay, aware: 0, hunger: 20, stamina: cfg.stamina, pstate: 'graze', edgeTurns: 0, wild: true }, extra || {});
    return s.animal;
  };
  const use = (full) => { const [a, b] = full.split('.'); return G.useAbility(a, b); };

  // 1. Nothing here: nothing offered.
  s.animal = null;
  const none = offered();
  T.ok('with no animal here, none of the four reads is offered', READS.every(r => none.indexOf(r) < 0), JSON.stringify(none));

  // 2. Track reads the bolt.
  G.encIdentifyAnimal(deer);
  const stands = [[2, 4], [6, 4], [4, 2], [4, 6], [2, 2], [6, 6]];
  let agree = 0;
  for (const [px, py] of stands) {
    const a = prepare(deer, 4, 4, px, py);
    const pv = G.preyBoltPreview(a);
    a.aware = 1; // it saw you: a strike always sends it off
    const R = Math.random; Math.random = () => 0;
    G.preyReaction(a);
    Math.random = R;
    if (pv && pv.x === a.mx && pv.y === a.my) agree++;
  }
  T.ok('Track\'s line is where a struck animal really bolts, from every stand', agree === stands.length, JSON.stringify({ agree, of: stands.length }));
  // boxed in: walls on both of its ways out
  const a2 = prepare(deer, 4, 4, 3, 4);
  ground((x, y) => (x === 5 && y === 4) || (x === 4 && y === 5) ? 'wall' : 'dirt');
  const pv2 = G.preyBoltPreview(a2);
  a2.aware = 0.5;
  const R2 = Math.random; Math.random = () => 0.5;
  const fled = G.preyReaction(a2);
  Math.random = R2;
  T.ok('boxed in, it reads boxed and a struck animal stays', !!(pv2 && pv2.boxed) && !fled && a2.mx === 4 && a2.my === 4, JSON.stringify({ pv2, fled }));
  // the strike row says the line once tracked
  const a3 = prepare(deer, 4, 3, 4, 4, { aware: 0 });
  const strikeBefore = (G.fieldChoices().find(c => c.id === 'strike') || {}).promise || '';
  T.ok('Track is offered with an animal here', offered().indexOf('tracker.track') >= 0);
  use('tracker.track');
  const strikeAfter = (G.fieldChoices().find(c => c.id === 'strike') || {}).promise || '';
  const rd = G.fieldRead().animal || {};
  T.ok('tracked: the read carries the line and the strike row says it', !!a3.tracked && !!rd.bolt && /bolt|boxed/.test(strikeAfter) && !/bolt|boxed/.test(strikeBefore), JSON.stringify({ strikeBefore, strikeAfter, bolt: rd.bolt }));
  T.ok('once tracked, Track is no longer offered', offered().indexOf('tracker.track') < 0);

  // 3. Read Sign.
  const unknown = (G.data.animals || []).find(d => d && d.id !== deer && !G.encAnimalKnown(d.id) && !G.encHabitKnown(d.id) && G.encAnimalBehavior(d.id) && G.encPreyCfg(d.id));
  T.ok('this seed has an animal whose habit is unknown', !!unknown);
  if (unknown) {
    prepare(unknown.id, 4, 2, 4, 5);
    const cueBefore = (G.fieldRead().animal || {}).cue;
    T.ok('Read Sign is offered', offered().indexOf('game_sense.read_sign') >= 0);
    use('game_sense.read_sign');
    const cueAfter = (G.fieldRead().animal || {}).cue;
    T.ok('on an unknown habit, Read Sign records it: the cue shows from now on', !cueBefore && !!cueAfter && G.encHabitKnown(unknown.id) && !G.encAnimalKnown(unknown.id), JSON.stringify({ cueBefore, cueAfter }));
    T.ok('once read, Read Sign is no longer offered', offered().indexOf('game_sense.read_sign') < 0);
  }
  const a4 = prepare(deer, 4, 2, 4, 5, { aware: 0.6 });
  use('game_sense.read_sign');
  T.ok('on a known habit, Read Sign lowers its notice by 0.2', Math.abs(a4.aware - 0.4) < 1e-9, JSON.stringify({ aware: a4.aware }));

  // 4. Read the Beast.
  const fresh = (G.data.animals || []).find(d => d && d.id !== deer && (!unknown || d.id !== unknown.id) && !G.encAnimalKnown(d.id) && G.encPreyCfg(d.id));
  if (fresh) {
    prepare(fresh.id, 4, 2, 4, 5);
    const cx = G.state.codex.animalEncounters = G.state.codex.animalEncounters || {};
    const n0 = cx[fresh.id] || 0;
    T.ok('Read the Beast is offered for an animal you do not know', offered().indexOf('animal_ken.read_beast') >= 0);
    use('animal_ken.read_beast');
    T.ok('it counts as meeting it once more', (cx[fresh.id] || 0) === n0 + 1, JSON.stringify({ n0, n1: cx[fresh.id] }));
    T.ok('once watched, it is no longer offered', offered().indexOf('animal_ken.read_beast') < 0);
  }
  prepare(deer, 4, 2, 4, 5);
  T.ok('Read the Beast is not offered for an animal you know', offered().indexOf('animal_ken.read_beast') < 0);

  // 5. Clean shot.
  prepare(deer, 4, 3, 4, 4);
  T.ok('Line Up Clean Shot is offered with an animal here', offered().indexOf('patient_aim.clean_shot') >= 0);
  use('patient_aim.clean_shot');
  T.ok('not once the shot is lined up', !!s.cleanShotReady && offered().indexOf('patient_aim.clean_shot') < 0);

  // 6. A hidden read pressed anyway levels nothing.
  s.animal = null;
  const lv = () => JSON.stringify([(G.state.codex.skills || {}), (s.abilities || []).map(a => [a.id, a.level, a.practice, a.xp])]);
  const before = lv();
  const k0 = s.kcal;
  const r = use('tracker.track');
  T.ok('a hidden read pressed anyway is refused and levels nothing', r === false && lv() === before && s.kcal === k0, JSON.stringify({ r }));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
