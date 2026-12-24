#!/usr/bin/env node
// test-garden-glaze-build.js: the light is built from the garden's build
// step (w11 2026-12-23; the coordinator relayed that Steve approved moving
// "glaze" into the build step, so it is no longer its own row in the
// garden list). On the real engine (game.js gardenBuildStep, gardenChoices,
// gardenDo, gardenGate):
// 1. With garden magic the player knows of and room for a bed, the list has
//    one build row whose options are the new bed and the light; there is no
//    'glaze' row. Control: the old list's rule (gardenGlazeOffer not hidden)
//    would have drawn the light as a row of its own here.
// 2. The build step's light is one decision (glaze_one_decision): one press
//    gives the player's day, the keeper finishes it, and while they are on it
//    the build step offers no light to press.
// 3. With every bed made, the build row is the light itself, pressed in one.
// 4. If you don't know, it doesn't show: magic the player never saw puts no
//    light in the build step, which is then the plain New bed row (id 'make',
//    as before), and pressing a light through it is refused.
// 5. Villagers still glaze on their own: a keeper's empty garden day goes to
//    the light where someone at Haven works garden magic, seen or not.
// Usage: node scripts/test-garden-glaze-build.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const s = G.state.scholar, v = G.state.village, R = G.data.gardening;
  G.say = function () {};
  const plots = () => G.gardenPlots();
  const rows = () => ((G.gardenChoices() || {}).choices || []);
  const row = id => rows().find(c => c.id === id);
  const opt = (r, id) => r && (r.options || []).find(c => c.id === id);
  const warm = (() => { for (let d = s.day; d < s.day + 400; d++) { const t = G.season(d).temp; if (t === 'mild' || t === 'warm' || t === 'hot') return d; } return s.day; })();
  s.day = warm;
  const newBed = () => ({ pid: null, plantedDay: 0, lastTend: 0, lastHarvest: 0, weeds: 0, dead: false });
  const st = G.stashState().materials;
  const keeper = (v.roster || []).find(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
  const caster = (v.roster || []).find(id => id !== keeper && id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
  v.npcAbilities = v.npcAbilities || {}; for (const id of v.roster || []) v.npcAbilities[id] = [];
  const setup = ({ beds = 1, seen = true } = {}) => {
    plots().length = 0; for (let i = 0; i < beds; i++) plots().push(newBed());
    v.greenhouse = { lights: 0, work: 0 }; v.wood = R.greenhouse.wood; st.hide = 2; st.fiber = 0; st.cloth = 0;
    v.npcAbilities[caster] = ['green_thumb']; v.gardenMagicSeen = seen ? { [caster]: true } : {};
    v.gardenKeeper = keeper; v.gardenKeeperDeclined = false; v.gardenKeeperDay = s.day;
    s.abilities = (s.abilities || []).filter(a => !['green_thumb', 'green_whisper'].includes(a && (a.id || a)));
    s.kcal = 2000; s.insideHaven = false; G.map.px = G.gardenHome().x; G.map.py = G.gardenHome().y;
  };
  ok('a keeper and a caster at Haven', !!keeper && !!caster);

  // 1. One build row: a new bed or a light.
  setup({ beds: 1 });
  ok('setup: room for another bed', G.gardenStatus().count < G.gardenStatus().capacity, JSON.stringify(G.gardenStatus()));
  const b1 = row('build');
  ok('1. the build step offers the new bed and the light', !!b1 && !!opt(b1, 'make') && !!opt(b1, 'glaze') && b1.options.length === 2, JSON.stringify(b1));
  ok('1. the light is not a row of its own', !row('glaze') && !row('make'), JSON.stringify(rows().map(c => c.id)));
  ok('1. the build row says what it builds', /bed/.test(b1 && b1.label) && /light/.test(b1 && b1.label), b1 && b1.label);
  ok('1. the light keeps its honest note', /grows in the cold/.test((opt(b1, 'glaze') || {}).note || ''), JSON.stringify(opt(b1, 'glaze')));
  const offer = G.gardenGlazeOffer();
  ok('1. control: the old list (offer not hidden) would draw the light as its own row here', !offer.hidden && offer.id === 'glaze', JSON.stringify(offer));

  // 2. One decision through the build step.
  const d0 = s.day, t0 = s.dayTicks || 0;
  const r2 = G.gardenDo('build', 'glaze');
  ok('2. one press gives the player\'s day on the light', r2 === true && v.greenhouse.work === 1 && (s.day > d0 || (s.dayTicks || 0) > t0), JSON.stringify({ r2, gh: v.greenhouse }));
  const b2 = row('build');
  ok('2. while the keeper is on it the build step offers no light', !opt(b2, 'glaze') && !row('glaze'), JSON.stringify(b2));
  ok('2. the new bed is still there to build', !!(row('make') || opt(b2, 'make')), JSON.stringify(rows().map(c => c.id)));
  const bare = G.gardenDo('build');
  ok('2. the build step with the bed alone builds the bed', bare && plots().length === 2, JSON.stringify({ bare: !!bare, beds: plots().length }));

  // 3. Every bed made: the build row is the light itself.
  setup({ beds: 1 });
  while (G.gardenStatus().count < G.gardenStatus().capacity) plots().push(newBed());
  v.gardenKeeperDay = s.day;
  const b3 = row('build');
  ok('3. beds full: the build row is the light', !!b3 && b3.options.length === 1 && b3.options[0].id === 'glaze' && /light over bed 1/.test(b3.label) && b3.ok, JSON.stringify(b3));
  ok('3. its note is the light\'s', /grows in the cold/.test(b3 && b3.note || ''), JSON.stringify(b3));
  ok('3. one press on it is a day on the light', G.gardenDo('build') === true && v.greenhouse.work === 1, JSON.stringify(v.greenhouse));

  // 4. Magic never seen: no light, the old New bed row.
  setup({ beds: 1, seen: false });
  const m4 = row('make');
  ok('4. unseen magic: the build step is the plain New bed row', !!m4 && m4.label === 'New bed · 120 kcal' && !row('build') && !opt(m4, 'glaze'), JSON.stringify(rows().map(c => c.id)));
  const r4 = G.gardenDo('build', 'glaze');
  ok('4. a light pressed through the build step is refused', r4 && r4.ok === false && v.greenhouse.work === 0, JSON.stringify({ r4, gh: v.greenhouse }));

  // 5. Villagers glaze on their own, by what is true.
  setup({ beds: 1, seen: false });
  for (const p of plots()) { p.lastTend = s.day; p.weeds = 0; }
  v.gardenKeeperDay = null;
  G.resolveOneAssignment(keeper, { task: 'garden' });
  ok('5. the keeper\'s empty garden day goes to the light', v.greenhouse.work === 1, JSON.stringify(v.greenhouse));

  console.log(`${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
