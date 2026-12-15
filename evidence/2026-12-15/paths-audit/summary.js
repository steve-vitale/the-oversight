// Summarise the audit runs (runs/<policy>-<seed>.json). Usage: node summary.js
const fs = require('fs'), path = require('path');
const RUNS = path.join(__dirname, 'runs');
const files = fs.readdirSync(RUNS).filter(f => f.endsWith('.json'));
const ab = require(path.join(__dirname, '..', '..', '..', 'src', 'data', 'abilities.json'));
const AL = Array.isArray(ab) ? ab : (ab.abilities || Object.values(ab));
const kind = id => { const a = AL.find(x => x.id === id) || {}; return (a.actions || []).length ? 'active' : (a.modifiers || []).length ? 'passive' : 'coded'; };
const add = (o, k, n) => { o[k] = (o[k] || 0) + (n || 1); };
for (const pol of ['capable', 'playloop']) {
  const rs = files.filter(f => f.startsWith(pol + '-')).map(f => require(path.join(RUNS, f)));
  if (!rs.length) continue;
  console.log(`\n=========== ${pol}: ${rs.length} runs x ${rs[0].days} days ===========`);
  console.log('ended early (village lost/over):', rs.filter(r => r.over).length, ' last day mean', (rs.reduce((t, r) => t + r.day, 0) / rs.length).toFixed(1));
  // player abilities
  const pg = {}, pu = {}, pf = {}, held = {};
  for (const r of rs) { for (const id of r.playerGranted) add(pg, id); for (const [k, n] of Object.entries(r.playerUse)) add(pu, k, n); for (const [k, n] of Object.entries(r.playerUseFail)) add(pf, k, n); for (const [k, n] of Object.entries(r.heldDays)) add(held, k, n); }
  const heldIds = Object.keys(held);
  const usedAb = new Set(Object.keys(pu).map(k => k.split('.')[0]));
  console.log('\nPLAYER: abilities held at some point:', heldIds.length, ' granted events:', Object.values(pg).reduce((a, b) => a + b, 0));
  console.log('  per run, abilities held at the end:', (rs.reduce((t, r) => t + r.playerAbilities.length, 0) / rs.length).toFixed(1));
  console.log('  successful useAbility calls per run:', (Object.values(pu).reduce((a, b) => a + b, 0) / rs.length).toFixed(1), ' refused:', (Object.values(pf).reduce((a, b) => a + b, 0) / rs.length).toFixed(1));
  console.log('  held (holder-days, kind, uses):');
  for (const id of heldIds.sort((a, b) => held[b] - held[a])) {
    const uses = Object.entries(pu).filter(([k]) => k.startsWith(id + '.')).reduce((t, [, n]) => t + n, 0);
    const fails = Object.entries(pf).filter(([k]) => k.startsWith(id + '.')).reduce((t, [, n]) => t + n, 0);
    console.log(`    ${id.padEnd(24)} ${String(held[id]).padStart(4)}d  ${kind(id).padEnd(7)} used ${uses}${fails ? ' (refused ' + fails + ')' : ''}`);
  }
  // villagers
  const vg = {}, vc = {}, nh = {}, gv = {};
  let vuse = 0;
  for (const r of rs) { for (const [k, n] of Object.entries(r.villagerGranted)) add(vg, k, n); for (const [k, n] of Object.entries(r.villagerCombatCasts)) add(vc, k, n); for (const [k, n] of Object.entries(r.npcHeldDays)) add(nh, k, n); for (const [k, n] of Object.entries(r.godVerbs)) add(gv, k, n); vuse += r.villagerAbilityUses; }
  const V = [].concat(...rs.map(r => r.villagers));
  console.log(`\nVILLAGERS: ${V.length} person-runs (${(V.length / rs.length).toFixed(1)} a run), alive at end ${V.filter(v => v.alive).length}`);
  const withAb = V.filter(v => v.abilities.length);
  console.log('  holding any ability at end:', withAb.length, ' mean held:', (V.reduce((t, v) => t + v.abilities.length, 0) / V.length).toFixed(2));
  const lvSum = v => Object.values(v.levels || {}).reduce((a, b) => a + b, 0);
  console.log('  track levels gained (sum): mean', (V.reduce((t, v) => t + lvSum(v), 0) / V.length).toFixed(2), ' with any level:', V.filter(v => lvSum(v) > 0).length);
  console.log('  ability uses in fights per run:', (vuse / rs.length).toFixed(1), ' god verbs per run:', (Object.values(gv).reduce((a, b) => a + b, 0) / rs.length).toFixed(1));
  console.log('  villager abilities by holder-days (kind, fight casts):');
  for (const id of Object.keys(nh).sort((a, b) => nh[b] - nh[a]).slice(0, 40)) console.log(`    ${id.padEnd(24)} ${String(nh[id]).padStart(5)}d  ${kind(id).padEnd(7)} casts ${vc[id] || 0}${gv['npc:' + id] ? ' verbs ' + gv['npc:' + id] : ''}`);
  console.log('  distinct abilities villagers held:', Object.keys(nh).length, ' of', AL.length);
  // callings and goals
  const cal = {}, goal = {}; for (const v of V) { add(cal, v.calling || 'none'); add(goal, v.goal || 'none'); }
  console.log('  callings:', JSON.stringify(cal)); console.log('  top goals:', JSON.stringify(goal));
  // sharing style vs work
  const bySh = {}; for (const v of V) { const s = v.sharing || '?'; bySh[s] = bySh[s] || { n: 0, work: 0, lv: 0, ab: 0 }; bySh[s].n++; bySh[s].work += v.work; bySh[s].lv += lvSum(v); bySh[s].ab += v.abilities.length; }
  console.log('  by sharing style: n, work kcal-eq per person-run, levels, abilities');
  for (const [s, o] of Object.entries(bySh).sort((a, b) => b[1].work / b[1].n - a[1].work / a[1].n)) console.log(`    ${s.padEnd(13)} ${String(o.n).padStart(3)} ${String(Math.round(o.work / o.n)).padStart(7)} ${(o.lv / o.n).toFixed(2).padStart(5)} ${(o.ab / o.n).toFixed(2).padStart(5)}`);
  // garden
  const g = rs.map(r => r.garden);
  console.log(`\nGARDEN: sown ${g.reduce((t, x) => t + x.sown, 0)} beds, player harvests ${g.reduce((t, x) => t + x.harvests, 0)} (${g.reduce((t, x) => t + x.harvestKcal, 0)} kcal), villager garden kcal ${g.reduce((t, x) => t + x.villagerKcal, 0)}`);
  const crops = {}; for (const x of g) for (const p of (x.plots || [])) add(crops, (p.pid || 'empty') + (p.dead ? '(dead)' : ''));
  console.log('  beds at end:', JSON.stringify(crops));
}
