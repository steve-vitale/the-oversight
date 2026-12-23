#!/usr/bin/env node
// Regression guard: every knowledge key in data has a reader.
//
// Steve: "No pity, that's why we have skills that can be improved. Knowledge
// is the pity system." Before 2026-11-14 all 17 unlocks, 11 mechanical keys
// and 15 mapped targets in src/data/knowledge.json did nothing. This test
// fails if any unlock, mechanical key, emitted target or technique loses its
// reader (or a new one is added without one). Anything deliberately left
// unread must be named in ALLOW in scripts/audit-knowledge.js with a reason.
//
// The controls prove the audit can fail: remove a real reader, add an
// unmapped key, strip a technique's mechanic — each must be reported.
'use strict';
const K = require('./lib');
const A = require('../audit-knowledge');
const T = K.reporter('knowledge-wired');

const sources = A.readSources();
const knowledge = A.loadKnowledge();
const rep = A.audit({ sources, knowledge });

T.section('Census');
T.ok('knowledge data is present (78 skills or more)', rep.counts.skills >= 78, String(rep.counts.skills));
T.ok('the audit sees unlocks, keys, targets and techniques', rep.counts.unlocks >= 17 && rep.counts.keys >= 40 && rep.counts.targets >= 30 && rep.counts.techniques >= 10,
  JSON.stringify(rep.counts));

T.section('Every key has a reader');
T.ok('no dead unlocks', rep.deadUnlocks.length === 0, rep.deadUnlocks.join(', '));
T.ok('no mechanical key is dropped by KNOWLEDGE_MOD_MAP', rep.unmappedKeys.length === 0, rep.unmappedKeys.join(', '));
T.ok('no mapped target is unread', rep.unreadTargets.length === 0, rep.unreadTargets.join(', '));
T.ok('every technique has a mechanic that something reads', rep.deadTechniques.length === 0, rep.deadTechniques.join(', '));
T.ok('the allowlist has no stale entries', rep.staleAllow.length === 0, rep.staleAllow.join(', '));
T.ok('the allowlist is explicit and empty today', Object.values(A.ALLOW).every(o => Object.keys(o).length === 0));

T.section('Techniques say what they do');
for (const k of knowledge) for (const syn of (k.abilitySynergies || [])) {
  const m = syn.mechanic || {};
  T.ok(`${syn.technique}: mechanic id + plain text in data`, /^[a-z_]+$/.test(m.id || '') && String(m.text || '').length > 20);
}

T.section('Failing controls (the audit must notice a removed reader)');
const strip = (re) => sources.map(s => ({ file: s.file, text: s.text.replace(re, 'REMOVED(') }));
{
  const r = A.audit({ knowledge, sources: strip(/hasKnowledgeUnlock\(\s*'boil_water'/g) });
  T.ok('control: removing the boil_water reader reports it dead', r.deadUnlocks.includes('boil_water') && !r.clean);
}
{
  const r = A.audit({ knowledge, sources: strip(/modTarget\('combat\.crit'/g) });
  T.ok('control: removing the combat.crit reader reports the target unread', r.unreadTargets.includes('combat.crit') && !r.clean);
}
{
  const r = A.audit({ knowledge, sources: strip(/knowTarget\('scout\.find'/g) });
  T.ok('control: removing the villager scout.find reader reports it unread', r.unreadTargets.includes('scout.find'));
}
{
  const fake = JSON.parse(JSON.stringify(knowledge));
  fake[0].mechanical['1'].made_up_key = 1;
  fake[1].mechanical['1'] = Object.assign({}, fake[1].mechanical['1'], { unlock: 'made_up_unlock' });
  const r = A.audit({ knowledge: fake, sources });
  T.ok('control: a new unmapped mechanical key is reported', r.unmappedKeys.includes('made_up_key'));
  T.ok('control: a new unlock nobody reads is reported', r.deadUnlocks.includes('made_up_unlock'));
}
{
  const fake = JSON.parse(JSON.stringify(knowledge));
  const withSyn = fake.find(k => (k.abilitySynergies || []).some(s => s.technique === 'Peaceweaver'));
  delete withSyn.abilitySynergies.find(s => s.technique === 'Peaceweaver').mechanic;
  T.ok('control: a technique without a mechanic is reported', A.audit({ knowledge: fake, sources }).deadTechniques.includes('Peaceweaver'));
  const r2 = A.audit({ knowledge, sources: strip(/techniqueActive\('peaceweaver'/g) });
  T.ok('control: a rule technique whose reader is removed is reported', r2.deadTechniques.includes('Peaceweaver'));
}
{
  // RE-PIN (agent/w10-skills-2 2026-12-23): a villager's fishing now reads
  // fishing.yield too (villager-learning.js fishingYield), so the control
  // removes the literal from both readers; with only food.js stripped the
  // second, real reader keeps it read. Bisect: passes at cda8e6cb35, fails
  // at 8353499511 (the fishing commit) with food.js alone stripped.
  const readers = ['src/js/food.js', 'src/js/villager-learning.js'];
  const r = A.audit({ knowledge, sources: sources.map(s => readers.includes(s.file) ? { file: s.file, text: s.text.replace(/'fishing\.yield'/g, "'x.y'") } : s) });
  T.ok('control: the verified indirect reader (fishing.yield) fails when its literal is gone', r.unreadTargets.includes('fishing.yield'));
}

T.done();
