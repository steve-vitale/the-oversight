#!/usr/bin/env node
// test-goals-skills-arm.js: the goals probe's skills arm removes every human
// skill, as skills-make-or-break says (scripts/goals.json, "every human skill
// is removed"): the bearer's Codex skills, background skills and skill
// evolutions, and every villager's skills with their levels by use and what
// they turned into (npcSkillEvo, villager-learning.js npcSkillUse at its top).
// The first version left the bearer's Codex skills in place (2026-12-29). LIVE,
// a development seed (never a goal or confirmation seed), the play loop bot,
// 40 days: in the none arm someone holds a skill on every sampled day; in the
// skills arm on none, nobody learns one and every read of one says no.
// Each run is its own node process (one harness per process).
// Usage: node scripts/test-goals-skills-arm.js
'use strict';
const path = require('path');
const { spawnSync } = require('child_process');
let pass = 0, fail = 0;
const ok = (c, m, d) => { if (c) { pass++; console.log('ok - ' + m); } else { fail++; console.log('FAIL - ' + m + (d ? ' — ' + d : '')); } };
const SEED = 77023, DAYS = 40, POLICY = 'playloop';
function run(arm) {
  const code = `
    const H = require(${JSON.stringify(path.join(__dirname, 'sim-harness.js'))});
    const load = H.loadGame; let G = null;
    H.loadGame = async function () { const r = await load.apply(this, arguments); G = r.Game; return r; };
    const P = require(${JSON.stringify(path.join(__dirname, 'goals-probe.js'))});
    P.probe({ seed: ${SEED}, policyName: '${POLICY}', days: ${DAYS}, arm: '${arm}' }).then(o => {
      const v = G.state.village || {}, s = G.state.scholar || {};
      const n = m => Object.values(m || {}).reduce((t, x) => t + Object.keys(x || {}).length, 0);
      const roster = (v.roster || []).filter(id => id !== G.villagerId);
      const end = {
        codex: Object.keys((G.state.codex || {}).skills || {}).length,
        background: (s.backgroundAbilities || []).length, evolutions: (s.skillEvolutions || []).length,
        npcSkills: Object.values(v.npcSkills || {}).reduce((t, l) => t + (l || []).length, 0),
        npcLv: n(v.npcSkillLv), npcXp: n(v.npcSkillXp), npcEvo: n(v.npcSkillEvo),
        playerKnows: Object.keys(G.knowledgeSkillsOf('p') || {}).length,
        npcKnows: roster.filter(id => Object.keys(G.knowledgeSkillsOf(id) || {}).length || G.npcKnowsSkill(id, 'wound_care') || G.npcKnowsSkill(id, 'preserve_food')).length,
        learned: G.learnSkill('wound_care', 1, 'test') ? 1 : 0,
        afterLearn: Object.keys((G.state.codex || {}).skills || {}).length,
        deepened: (G.state.telemetry || []).filter(e => e.type === 'villager_skill_deepen').length,
      };
      process.stdout.write('\\nRESULT ' + JSON.stringify({ skillDays: o.skillDays, sampleDays: o.sampleDays, residentDays: o.residentDays, end }) + '\\n');
    }).catch(e => { console.error(e && e.stack || e); process.exit(1); });`;
  const r = spawnSync(process.execPath, ['-e', code], { encoding: 'utf8', maxBuffer: 1 << 28, env: process.env });
  const m = /RESULT (.*)/.exec(r.stdout || '');
  if (!m) { console.log((r.stderr || '').slice(-1500)); return null; }
  return JSON.parse(m[1]);
}
const none = run('none'), cut = run('skills');
ok(none && cut, 'both arms ran', JSON.stringify({ none, cut }));
if (none && cut) {
  ok(none.skillDays === none.sampleDays && none.sampleDays > 0, 'none arm: someone holds a human skill on every sampled day', JSON.stringify(none));
  ok(none.end.codex > 0 && none.end.npcSkills > 0, 'none arm: the bearer keeps Codex skills and villagers keep theirs', JSON.stringify(none.end));
  ok(cut.sampleDays > 0 && cut.skillDays === 0, 'skills arm: nobody holds a human skill on any sampled day', JSON.stringify(cut));
  const e = cut.end;
  ok(e.codex === 0 && e.background === 0 && e.evolutions === 0, 'skills arm: the bearer has no Codex skill, background skill or skill evolution', JSON.stringify(e));
  ok(e.npcSkills === 0 && e.npcLv === 0 && e.npcXp === 0 && e.npcEvo === 0 && e.deepened === 0, 'skills arm: no villager holds a skill, a level by use or what one turned into, and none deepened', JSON.stringify(e));
  ok(e.playerKnows === 0 && e.npcKnows === 0, 'skills arm: asking whether the bearer or a villager knows a skill hears no', JSON.stringify(e));
  ok(e.learned === 0 && e.afterLearn === 0, 'skills arm: a skill offered in the day is not learned', JSON.stringify(e));
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
