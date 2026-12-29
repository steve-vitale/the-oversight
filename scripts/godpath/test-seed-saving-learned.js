#!/usr/bin/env node
// test-seed-saving-learned.js — residents learn Seed Saving from the bearer or
// from each other, working beside someone who knows it (Steve 2026-12-28,
// question UI: "From the bearer or each other, working beside someone who
// knows it."). On the real engine (gardenCultivation.js knowsSeedSaving /
// gardenSeedLesson, the keeper's garden turn, game.js gardenDo for the
// bearer's bed work, villager-learning.js noteWorkedTask / lessonPull, the
// cause tally):
//   a resident on the beds the same days as a resident who knows it learns
//   it after some days side by side, not on the first (no roll); then they
//   hold seed back from a harvest like any knower (gardenSeedWanted);
//   the bearer's own bed work (gardenDo) teaches a resident beside them;
//   days at other work, or beside someone who does not know it, teach
//   nothing; one lesson a learner a day.
//   node scripts/godpath/test-seed-saving-learned.js
//   node scripts/godpath/test-seed-saving-learned.js --control   # residents cannot learn it: must fail
'use strict';
const K = require('./lib');
const CONTROL = process.argv.includes('--control');

(async () => {
  const T = K.reporter('seed-saving-learned' + (CONTROL ? ' (control)' : ''));
  const G = await K.load({ seed: 2815 });
  K.newRun(G);
  if (CONTROL) {
    G.gardenSeedLesson = function (vid) { if (this.noteWorkedTask) this.noteWorkedTask(vid, 'garden'); return null; };
    G.knowsSeedSaving = function (vid = this.villagerId) { if (this.gardenPlantTrade(vid)) return true; return vid === this.villagerId && !!((this.state.codex || {}).techniques || {}).seed_saving; };
  }
  const first = JSON.stringify(G.state);
  let s, v, me, knower = null;
  const fresh = () => { G.state = JSON.parse(first); s = G.state.scholar; v = G.state.village; me = G.villagerId; s.kcal = 3000; s.insideHaven = false; v.workTag = {}; v.sideDays = {}; v.skillLessonDay = {}; v.seedSavers = {}; v.conflicts = []; const kp = knower && G.getPerson(knower); if (kp) kp.formerOccupation = 'Farmer'; };
  fresh();
  const adults = v.roster.filter(x => x !== me && G.npcAge(x) >= 18);
  const others = adults.filter(x => !G.gardenPlantTrade(x));
  knower = others.shift(); fresh(); // a farmer by trade: they know it from that work
  T.ok('a plant-trade resident and others to learn', !!knower && others.length >= 3, [knower, others.length]);
  const [learner, idle, other2] = others;
  T.ok('they do not know it to start', !G.knowsSeedSaving(learner) && !G.knowsSeedSaving(idle));

  // resident from resident: both on the beds each day
  const d0 = 30;
  let learnedOn = 0;
  s.day = d0 - 1; G.gardenDo('make'); // a bed for the keeper (the bearer does not know it)
  v.gardenKeeper = knower;
  for (let d = 0; d < 40 && !learnedOn; d++) {
    s.day = d0 + d;
    G.noteWorkedTask(learner, 'garden');   // a day on the beds (resolveOneAssignment's note)
    G.noteWorkedTask(idle, 'wood');        // the same days at other work
    for (const p of G.gardenPlots()) p.dead = true; // a bed to clear: a garden day
    v.gardenKeeperDay = null; G.gardenKeeperTurn(); // the keeper's real turn on the beds
    if (G.knowsSeedSaving(learner)) learnedOn = d + 1;
  }
  T.ok('a resident learns it working beside a resident who knows it', learnedOn > 0, learnedOn);
  T.ok('not on the first day: the days add up (no roll)', learnedOn > 1, learnedOn);
  T.ok('they hold seed back from a harvest now', G.gardenSeedWanted(learner, 'wild_strawberry', 10) > 0 || G.gardenSeedWanted(learner, (G.data.plants || []).find(p => p.edibility === 'safe').id, 10) > 0);
  T.ok('days at other work teach nothing', !G.knowsSeedSaving(idle));

  // from the bearer: their own bed work, beside a resident
  fresh(); (G.state.codex.techniques = G.state.codex.techniques || {}).seed_saving = { level: 1, learnedDay: 1 };
  let fromBearer = 0;
  for (let d = 0; d < 40 && !fromBearer; d++) {
    s.day = d0 + d;
    G.noteWorkedTask(other2, 'garden');
    G.gardenDo('make');                    // the bearer digs a bed beside them
    if (G.knowsSeedSaving(other2)) fromBearer = d + 1;
  }
  T.ok('a resident learns it beside the bearer\'s own bed work', fromBearer > 0, fromBearer);
  T.ok('learned from the bearer', fromBearer > 0 && ((v.seedSavers || {})[other2] || {}).from === me, JSON.stringify((v.seedSavers || {})[other2]));

  // beside someone who does not know it
  fresh();
  for (let d = 0; d < 40; d++) { s.day = d0 + d; G.noteWorkedTask(other2, 'garden'); G.gardenDo('make'); }
  T.ok('beside someone who does not know it, nothing is learned', !G.knowsSeedSaving(other2));

  // one lesson a learner a day
  fresh(); s.day = d0; v.skillLessonDay[learner] = d0;
  for (let i = 0; i < 20; i++) { G.noteWorkedTask(learner, 'garden'); G.gardenSeedLesson(knower); }
  T.ok('one lesson a learner a day', !G.knowsSeedSaving(learner));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
