#!/usr/bin/env node
// test-deed-practice.js — a villager's deeds are practice for their skills,
// on the bearer's thresholds (Steve 2026-12-28, question UI: "Yes, count
// their deeds as practice, on the bearer's thresholds."). On the real engine
// (tracks.js creditDeed -> deedPractice -> villager-learning.js npcSkillUse,
// tracks.json practice):
//   a fight won deepens a combat skill they know (haymaker) to level 2 after
//   6 days of fighting and to 3 after 12; a scouting trip (discovery) does
//   pathfinder; a talk does read_people; a ruin searched while ranging
//   (villager-agency.js expeditionCache) does old_world_cache; healing does
//   wound_care. One use a skill a day: six fights in one day are one use.
//   A skill they do not know is not learned by practice; a deed that does not
//   practise a skill (cooking for haymaker) leaves it alone; the bearer's
//   deeds do not touch villager practice.
//   node scripts/godpath/test-deed-practice.js
//   node scripts/godpath/test-deed-practice.js --control   # deeds do not practise: must fail
'use strict';
const K = require('./lib');
const CONTROL = process.argv.includes('--control');

(async () => {
  const T = K.reporter('deed-practice' + (CONTROL ? ' (control)' : ''));
  const Game = await K.load({ seed: 2813 });
  K.newRun(Game);
  if (CONTROL) Game.deedPractice = () => 0;
  const s = Game.state.scholar, v = Game.state.village;
  const ids = Game.npcIds().filter(id => id !== Game.villagerId);
  T.ok('a village to practise in', ids.length >= 3, ids.length);
  const [a, b, c] = ids;
  for (const vid of [a, b, c]) { v.npcSkills = v.npcSkills || {}; v.npcSkills[vid] = []; }
  for (const sid of ['haymaker', 'pathfinder', 'read_people', 'old_world_cache', 'wound_care']) Game.npcLearnSkill(a, sid);
  Game.npcLearnSkill(b, 'haymaker');
  const lv = (vid, sid) => Game.npcSkillLevel(vid, sid);
  T.ok('they start at level 1', lv(a, 'haymaker') === 1 && lv(a, 'pathfinder') === 1, [lv(a, 'haymaker'), lv(a, 'pathfinder')]);

  // six fights in one day: one use
  const d0 = s.day || 1;
  for (let i = 0; i < 6; i++) Game.creditDeed(a, 'fight_won');
  T.ok('one use a skill a day', ((v.npcSkillXp || {})[a] || {}).haymaker === (CONTROL ? undefined : 1) && lv(a, 'haymaker') === 1, JSON.stringify((v.npcSkillXp || {})[a]));

  const st = Game.agencyState(); st.exped[a] = st.exped[a] || { finds: [] }; st.exped[a].finds = st.exped[a].finds || [];
  Game.agencyOf(a);
  for (let d = 1; d <= 5; d++) {
    s.day = d0 + d;
    Game.creditDeed(a, 'fight_won');
    Game.creditDeed(a, 'discovery');
    Game.creditDeed(a, 'conversation');
    Game.creditDeed(a, 'healing');
    Game.expeditionCache(a, 1);
    Game.creditDeed(b, 'cooking');
  }
  // day 0 counted the fight only; the rest have 5 uses
  T.ok('six days of fighting deepen haymaker to level 2', lv(a, 'haymaker') === 2, lv(a, 'haymaker'));
  T.ok('a deed that does not practise it leaves it alone (cooking, haymaker)', lv(b, 'haymaker') === 1, lv(b, 'haymaker'));
  s.day = d0 + 6;
  Game.creditDeed(a, 'discovery'); Game.creditDeed(a, 'conversation'); Game.creditDeed(a, 'healing'); Game.expeditionCache(a, 1);
  T.ok('scouting trips deepen pathfinder', lv(a, 'pathfinder') === 2, lv(a, 'pathfinder'));
  T.ok('talks deepen read_people', lv(a, 'read_people') === 2, lv(a, 'read_people'));
  T.ok('ruin searches while ranging deepen old_world_cache', lv(a, 'old_world_cache') === 2, lv(a, 'old_world_cache'));
  T.ok('healing deepens wound_care', lv(a, 'wound_care') === 2, lv(a, 'wound_care'));
  for (let d = 7; d <= 12; d++) { s.day = d0 + d; Game.creditDeed(a, 'fight_survived'); }
  T.ok('twelve days of fighting take it to level 3 (the bearer\'s 12)', lv(a, 'haymaker') === 3, lv(a, 'haymaker'));

  T.ok('a skill not known is not learned by practice', !Game.npcKnowsSkill(c, 'pathfinder') && (() => { for (let d = 13; d < 20; d++) { s.day = d0 + d; Game.creditDeed(c, 'discovery'); } return !Game.npcKnowsSkill(c, 'pathfinder') && lv(c, 'pathfinder') === 0; })());
  const before = JSON.stringify(v.npcSkillXp || {});
  s.day = d0 + 30; Game.creditDeed('player', 'fight_won'); Game.creditDeed(Game.villagerId, 'discovery');
  T.ok('the bearer\'s deeds are not villager practice', JSON.stringify(v.npcSkillXp || {}) === before);
  T.ok('the practice table names only real skills', (() => { const P = Game.trackData().practice || {}; const known = new Set((Game.data.knowledge || []).map(e => e.id)); return Object.values(P).every(list => Game.practiceSkills(list).length && Game.practiceSkills(list).every(id => known.has(id))); })());
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
