// What the skills arm leaves in place: counts human-skill reads that answer yes, by route.
// node leak.js <seed> <arm> <days>  (diagnostic only; writes JSON to stdout)
const R = 'D:/owtmp/goal/long/scripts/';
const H = require(R + 'sim-harness.js');
const orig = H.loadGame;
const C = {};
const bump = k => { C[k] = (C[k] || 0) + 1; };
H.loadGame = async function (...a) {
  const r = await orig.apply(this, a); const G = r.Game; globalThis.__G = G;
  const wrap = (name, f) => { const o = G[name]; if (typeof o !== 'function') { bump('missing:' + name); return; } G[name] = function () { const x = o.apply(this, arguments); try { f(x, arguments, this); } catch (e) { console.warn('[leak]', name, e.message); } return x; }; };
  wrap('knowledgeSkillsOf', (x, args, g) => { const n = Object.keys(x || {}).length; if (n) bump((g._knowIsPlayer(args[0]) ? 'player' : 'npc') + ':knowledgeSkillsOf:nonempty'); });
  wrap('hasKnowledgeUnlock', (x, args, g) => { if (x) bump((g._knowIsPlayer(args[1]) ? 'player' : 'npc') + ':unlock:' + args[0]); });
  wrap('npcKnowsSkill', (x, args) => { if (x) bump('npcKnowsSkill:' + args[1]); });
  wrap('npcSkillUse', x => { if (x) bump('npcSkillUse:deepened'); });
  return r;
};
const { probe } = require(R + 'goals-probe.js');
const [seed, arm, days] = [Number(process.argv[2]), process.argv[3], Number(process.argv[4] || 90)];
probe({ seed, policyName: 'playloop', days, arm }).then(out => {
  const G = globalThis.__G, v = G.state.village || {}, tel = G.state.telemetry || [];
  const evoSkill = tel.filter(e => e.type === 'ability_evolved' && e.route === 'skill').length;
  const deepen = tel.filter(e => e.type === 'villager_skill_deepen').length;
  const skillEvoHeld = Object.values(v.npcSkillEvo || {}).reduce((t, m) => t + Object.keys(m || {}).length, 0);
  const lv = Object.values(v.npcSkillLv || {}).reduce((t, m) => t + Object.keys(m || {}).length, 0);
  const codex = Object.keys(((G.state.codex || {}).skills) || {}).length;
  const knowsSnare = Object.values((v.people || v.vp || {})).filter(p => p && p.knowsSnare).length;
  process.stdout.write(JSON.stringify({ seed, arm, days, residentDays: out.residentDays, alive: out.alive, lost: out.communityLost, evoSkill, deepen, skillEvoHeld, lvEntries: lv, codexSkillsEnd: codex, counts: C }) + '\n');
}).catch(e => { console.error(e); process.exit(1); });
