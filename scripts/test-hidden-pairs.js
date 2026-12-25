// scripts/test-hidden-pairs.js: a pair not yet found is felt, never named or
// counted (Steve 2026-12-14: "We shouldn't be telling people the exact path
// available. Make it more cryptic. Vary the lines and make it more cryptic.
// Feelings and intuition at key upgrade times."; lead 2026-12-25).
// - The second time two held gifts come together, a varied feeling is said
//   (intuitions.json pools.pair_stirring): no "(2/3)", no hint that states the
//   method, no gift, pair or number. Picked by pair and day, no roll.
// - The tease lines in synergies.json name no gift or pair either.
// - The pack's Stirrings show only the feeling; its Near list is gone; found
//   pairs one gift short still show, with what they do.
// - When a pair is found is unchanged: on the third combined use.
'use strict';
const fs = require('fs'), path = require('path');
const K = require('./godpath/lib');
const T = K.reporter('test-hidden-pairs');

(async () => {
  const G = await K.load({ seed: 77301 });
  K.newRun(G);
  const syns = G.data.synergies || [], abil = G.data.abilities || [];
  const names = [...abil.map(a => a.name), ...syns.map(s => s.name)].filter(n => n && n.length > 3);
  const namesIn = (t) => names.filter(n => new RegExp('\\b' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(String(t || '')));

  T.section('the words before a pair is found');
  const pool = (((G.data.intuitions || {}).pools || {}).pair_stirring) || [];
  T.ok('a pool of varied feelings for the second coming-together', pool.length >= 6, String(pool.length));
  T.ok('none names a gift or pair, or holds a number', pool.every(l => !namesIn(l).length && !/\d/.test(l)), JSON.stringify(pool.filter(l => namesIn(l).length || /\d/.test(l))));
  const leaky = [];
  for (const s of syns) for (const k of ['tease1', 'tease2']) { const t = (s.discovery_method || {})[k]; if (t && (namesIn(t).length || /\d/.test(t))) leaky.push(s.id + '.' + k + ': ' + namesIn(t).join('|')); }
  T.ok('no tease line names a gift or pair, or holds a number', leaky.length === 0, leaky.slice(0, 4).join(' / '));

  T.section('what is said at the first and second coming-together');
  const syn = syns.find(s => s.discovery_method && s.discovery_method.hint && s.discovery_method.tease1 && s.discovery_method.tease2);
  const sch = G.state.scholar; sch.synergyAttempts = sch.synergyAttempts || {};
  const says = K.captureSays(G);
  G.synergyTease(syn, 1);
  const first = says.slice(); says.length = 0;
  const rnd = Math.random; let drew = 0; Math.random = function () { drew++; return rnd(); };
  G.synergyTease(syn, 2);
  Math.random = rnd;
  const second = says.slice(); says.restore();
  T.ok('control: the first time says its tease', first.includes(syn.discovery_method.tease1), JSON.stringify(first));
  T.ok('the second time says its tease and one feeling from the pool', second.includes(syn.discovery_method.tease2) && second.some(l => pool.includes(l)), JSON.stringify(second));
  T.ok('no count toward the pair is said', !second.some(l => /\(\s*\d+\s*\/\s*\d+\s*\)|\d\s*\/\s*3/.test(l)), JSON.stringify(second));
  T.ok('the hint that states the method is not said', !second.includes(syn.discovery_method.hint), syn.discovery_method.hint);
  T.ok('nothing said names the pair or its gifts', !second.concat(first).some(l => namesIn(l).length), JSON.stringify(second.concat(first).map(namesIn)));
  T.ok('the feeling is picked without a roll', drew === 0, String(drew));
  const a1 = G.pairStirringLine(syn.id), a2 = G.pairStirringLine(syn.id);
  sch.day = (sch.day | 0) + 1;
  const pick = new Set(); for (const s of syns.slice(0, 20)) pick.add(G.pairStirringLine(s.id));
  T.ok('the same pair on the same day reads the same; pairs and days vary it', a1 === a2 && pick.size >= 3, String(pick.size));

  T.section('when a pair is found is unchanged');
  {
    const plain = (id) => { const d = abil.find(a => a.id === id); return !!d && (d.actions || []).length > 0 && !(G.isSkillLane && G.isSkillLane(id)); };
    const sim = syns.find(s => s.discovery_method && s.discovery_method.type === 'simultaneous' && !s.requires_any && (s.requires || []).length === 2 && s.requires.every(plain) && (s.minLevel || 1) <= 1);
    const G2 = await K.load({ seed: 77302 });
    K.newRun(G2);
    const s2 = G2.state.scholar;
    for (const id of sim.requires) K.giveAbility(G2, id, { force: true });
    const day = s2.day | 0;
    const steps = [];
    for (let part = 1; part <= 6 && !(s2.synergies || []).includes(sim.id); part++) for (const id of sim.requires) { G2.noteAbilityUse(id, { day, part }); steps.push([(s2.synergyAttempts || {})[sim.id] | 0, (s2.synergies || []).includes(sim.id)]); }
    const foundAt = steps.findIndex(x => x[1]);
    T.ok('setup: a pair of two gifts used together', !!sim && sim.requires.every(id => G2.abilityLevel(id) >= 1), sim && sim.id);
    T.ok('not found while fewer than three combined uses', steps.some(x => x[0] === 2 && !x[1]) && steps.every(x => x[1] || x[0] < 3), JSON.stringify(steps));
    T.ok('found on the third', foundAt >= 0 && steps[foundAt][0] >= 3 && (foundAt === 0 || steps[foundAt - 1][0] === 2), JSON.stringify(steps));
  }

  T.section('the pack');
  const app = fs.readFileSync(path.join(K.ROOT, 'src/js/app.js'), 'utf8');
  const body = (name) => { const i = app.indexOf('function ' + name + '('); const j = app.indexOf('\n  function ', i + 10); return i < 0 ? '' : app.slice(i, j < 0 ? undefined : j); };
  const stir = body('renderSynergyStirrings'), sec = body('renderSynergiesSection');
  T.ok('Stirrings show the feeling, not the pair\'s name, pips or hint', !!stir && /tease1/.test(stir) && !/syn\.name/.test(stir) && !/\.repeat\(/.test(stir) && !/dm\.hint/.test(stir));
  T.ok('the Near list (a pair, have/total, the gift it needs) is gone', !!sec && !/needName/.test(sec) && !/\.have\b/.test(sec) && !/one piece away/.test(sec));
  T.ok('found pairs one gift short still show, with what they do', /\.filter\(s => s\.discovered\)/.test(sec) && /\.concat\(nearFound\)/.test(sec) && /flavor/.test(sec));
  // A found pair one gift short says it is quiet for now; it names no gift to go and get (lead 2026-12-25).
  T.ok('a found pair that is not working says it is quiet for now, and names no missing gift', /quiet for now/.test(sec) && !/requires|missing|\.need/.test(sec.slice(sec.indexOf('nearFound'))));
  T.ok('control: active and dormant found pairs are still drawn', /Active/.test(sec) && /Discovered/.test(sec));
  T.done();
})();
