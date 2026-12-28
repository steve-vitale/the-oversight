#!/usr/bin/env node
// test-lead-teaches-beside.js — a lead who is good at a kind of work makes the
// people beside them learn it faster, through working side by side, with no
// flat output bonus (Steve 2026-12-28, question UI: "Yes: they learn faster
// side by side; no flat output bonus."). On the real engine
// (villager-learning.js noteWorkedTask / lessonPull, skill-teaching.js
// villagerSkillLessonsDay, the cause tally):
//   the days a learner works beside a teacher count at the teacher's level
//   in the skill: beside a level-3 hand they weigh three times what they
//   weigh beside a level-1 one; with no days side by side the level adds
//   only what it did before; a learner beside a level-3 trapper learns the
//   snare in fewer days than beside a level-1 one, the same days worked;
//   the learner's own catch is the same beside a lead as alone.
//   node scripts/godpath/test-lead-teaches-beside.js
//   node scripts/godpath/test-lead-teaches-beside.js --control   # side days not weighed by the lead: must fail
'use strict';
const K = require('./lib');
const CONTROL = process.argv.includes('--control');

(async () => {
  const T = K.reporter('lead-teaches-beside' + (CONTROL ? ' (control)' : ''));
  const G = await K.load({ seed: 2816 });
  K.newRun(G);
  if (CONTROL) {
    // the old pull: side days and the teacher's level added apart
    const L = { base: 0.15, sideDay: 0.02, sideMax: 0.15, need: 0.1, perTeacherLevel: 0.05, regard: 0.002 };
    G.lessonPull = function (t, l, sid) {
      return Math.max(0, L.base + Math.min(L.sideMax, L.sideDay * this._sideDays(t, l)) + L.need * this.skillNeedFor(l, sid)
        + L.perTeacherLevel * Math.max(0, this.npcSkillLevel(t, sid) - 1) + L.regard * (this.pairAffinity ? this.pairAffinity(t, l) : 0));
    };
  }
  const first = JSON.stringify(G.state);
  let s, v, me, ids;
  const fresh = () => {
    G.state = JSON.parse(first); s = G.state.scholar; v = G.state.village; me = G.villagerId;
    ids = v.roster.filter(x => x !== me && G.npcAge(x) >= 18).slice(0, 4);
    v.roster = [me, ...ids]; v.away = {}; v.groups = []; v.conflicts = []; v.bonds = {};
    v.npcSkills = {}; v.npcSkillLv = {}; v.npcSkillXp = {}; v.workTag = {}; v.workDays = {}; v.sideDays = {}; v.skillLessonDay = {}; v.causeTally = {};
    v.npcSkillsSeeded = {}; G.state.causeTally = {};
    for (const id of ids) { v.npcSkills[id] = []; v.npcSkillsSeeded[id] = true; } // only the skills this test gives
  };
  fresh();
  T.ok('four residents', ids.length === 4, ids.length);
  const [lead, learner] = ids;
  G.npcLearnSkill(lead, 'snare_wire');
  const pull = () => G.lessonPull(lead, learner, 'snare_wire');
  const at = (lvl, days) => {
    v.npcSkillLv[lead] = { snare_wire: lvl }; v.sideDays = {};
    if (days) v.sideDays[lead < learner ? lead + '|' + learner : learner + '|' + lead] = days;
    return pull();
  };
  const g1 = at(1, 5) - at(1, 0), g3 = at(3, 5) - at(3, 0);
  T.ok('days beside a level-3 hand weigh three times the days beside a level-1 one', g1 > 0 && Math.abs(g3 - 3 * g1) < 1e-9, [g1, g3]);
  T.ok('with no days side by side, the level adds only what it did (0.05 a level)', Math.abs((at(3, 0) - at(1, 0)) - 0.1) < 1e-9, at(3, 0) - at(1, 0));

  // the real lessons: a learner on the trap line beside the lead, the same days, at lead level 1 and 3
  const daysToLearn = (lvl) => {
    fresh();
    G.npcLearnSkill(lead, 'snare_wire'); v.npcSkillLv[lead] = { snare_wire: lvl };
    // three days on the line together already, and a lesson tally at nothing yet
    v.sideDays[lead < learner ? lead + '|' + learner : learner + '|' + lead] = 3;
    G.state.causeTally = { lesson: { [learner]: 0 } };
    for (let d = 1; d <= 60; d++) {
      s.day = 100 + d;
      G.noteWorkedTask(lead, 'traps'); G.noteWorkedTask(learner, 'traps');
      G.villagerSkillLessonsDay();
      if (G.npcKnowsSkill(learner, 'snare_wire')) return d;
    }
    return 99;
  };
  const slow = daysToLearn(1), fast = daysToLearn(3);
  T.ok('beside a level-3 trapper they learn the snare sooner than beside a level-1 one', fast < slow && fast < 99, [fast, slow]);
  // the old pull's level-3 day count, the same days worked: the side days now count for more
  const oldPull = (lvl, sd) => 0.15 + Math.min(0.15, 0.02 * sd) + 0.1 + 0.05 * Math.max(0, lvl - 1);
  let tally = 0, oldFast = 0; // from the same nothing, the same three days before
  for (let d = 1; d <= 60 && !oldFast; d++) { tally += oldPull(3, 3 + d); if (tally >= 1 - 1e-9) oldFast = d; }
  T.ok('faster than the level alone made it before (the side days count at the lead\'s level)', fast < oldFast, [fast, oldFast]);

  // no flat output bonus: the learner's own catch beside the lead is their own
  fresh(); G.npcLearnSkill(learner, 'snare_wire'); G.npcLearnSkill(lead, 'snare_wire'); v.npcSkillLv[lead] = { snare_wire: 3 };
  const alone = G.trapCatchChance(learner);
  for (let d = 1; d <= 10; d++) { s.day = 200 + d; G.noteWorkedTask(lead, 'traps'); G.noteWorkedTask(learner, 'traps'); }
  T.ok('no flat output bonus: their catch beside the lead is their own', G.trapCatchChance(learner) === alone, [alone, G.trapCatchChance(learner)]);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
