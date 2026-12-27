'use strict';
// The census counts what it can see (w10 2026-12-27). The sim-value catalog
// takes the legacy pressable abilities (abilityActions.js
// _legacyActivatables: no data actions, pressed through activateAbility) as
// activatable, not passives; the probe hears a held modifier at work
// (modTarget's watch) as `applied`, and a passive seen applied is no longer
// "held but never triggered".
// PREPARED: the real catalog, a coverage fixture and one fresh run under
// the probe's observer.
// Usage: node scripts/godpath/test-sim-value-legacy.js
const fs = require('fs'), os = require('os'), path = require('path');
const K = require('./lib'), T = K.reporter('sim-value legacy and applied');
const L = require('../lib/sim-value-lib'), P = require('../sim-value-probe');
(async () => {
  T.section('the catalog');
  const cat = L.catalog(K.ROOT);
  const data = K.readJSON('src/data/abilities.json');
  const LEG = ['blood_magic', 'cannibal_frenzy', 'compost_king', 'dowsing', 'echo_location', 'field_medicine', 'herbal_remedy', 'purify', 'time_skip'];
  T.ok('the legacy list is read from abilityActions.js', L.legacyActivatable(path.join(K.ROOT, 'src/js')).join() === LEG.join(), L.legacyActivatable(path.join(K.ROOT, 'src/js')).join());
  T.ok('every legacy one is activatable though it has no data actions', LEG.every(id => cat.activatable.includes(id) && !(data.find(a => a.id === id).actions || []).length));
  T.ok('a modifier-only passive is not', !cat.activatable.includes('hollow_bones') && !cat.activatable.includes('triage'));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'svl-'));
  fs.writeFileSync(path.join(tmp, 'abilityActions.js'), '// no legacy list here\n');
  let threw = false; try { L.legacyActivatable(tmp); } catch (e) { threw = /_legacyActivatables/.test(e.message); }
  fs.rmSync(tmp, { recursive: true, force: true });
  T.ok('control: a source without the list is an error, not an empty list', threw);

  T.section('coverage');
  const tiny = { groups: Object.fromEntries(Object.keys(L.GROUPS).map(g => [g, []])), activatable: cat.activatable };
  tiny.groups.abilities = ['blood_magic', 'hollow_bones', 'triage', 'thief'];
  const reach = { abilities: { held: { blood_magic: 3, hollow_bones: 3, triage: 3, thief: 3 }, playerHeld: {}, offered: {}, picked: {}, used: {}, applied: { hollow_bones: 9 } } };
  const ab = L.coverage([{ policy: 'a', seed: 1, reach }], tiny).groups.abilities;
  T.ok('a held legacy press never seen is "held, never used"', ab.heldNeverUsed.includes('blood_magic') && !ab.passiveHeldNeverTriggered.includes('blood_magic'), JSON.stringify(ab.heldNeverUsed));
  T.ok('a passive seen applied is not "never triggered"', !ab.passiveHeldNeverTriggered.includes('hollow_bones') && ab.measures.applied.per.hollow_bones.runs === 1);
  T.ok('control: a passive never applied still is', ab.passiveHeldNeverTriggered.includes('triage'), JSON.stringify(ab.passiveHeldNeverTriggered));

  T.section('the probe hears a modifier applied, not its own reads');
  const G = await K.load({ seed: 12 });
  K.newRun(G);
  const { A, quietly } = P.observe(G, cat);
  K.giveAbility(G, 'hollow_bones');
  const before = A.applied.hollow_bones || 0;
  G.modTarget('carry.weight_mult', 1);
  T.ok('a game read through modTarget counts hollow_bones applied', (A.applied.hollow_bones || 0) === before + 1, JSON.stringify(A.applied));
  quietly(() => G.modTarget('carry.weight_mult', 1));
  T.ok('the observer\'s own read does not', (A.applied.hollow_bones || 0) === before + 1);
  const tel = G.state.telemetry = G.state.telemetry || [];
  tel.push({ type: 'combat_brain_cast', who: 'v1', ability: 'settle_debt' }, { type: 'ability_used', id: 'god.name_price', ok: true },
    { type: 'ability_used', id: 'keepsake.recall', ok: true }, { type: 'combat_brain_cast', who: 'v1', ability: 'no_such_power' });
  const out = P.finish(G, A, cat, 1, {});
  T.ok('the run record carries it under reach.abilities.applied', (out.reach.abilities.applied.hollow_bones || 0) >= 1, JSON.stringify(out.reach.abilities.applied));

  T.section('ids that are not abilities.json entries');
  const U = out.reach.abilities.used;
  T.ok('a villager\'s settle_debt cast is trade_of_blows used', U.trade_of_blows >= 1 && !U.settle_debt, JSON.stringify(U));
  T.ok('god and keepsake verbs are counted apart, not as abilities', !U.god && !U.keepsake && out.verbs.god === 1 && out.verbs.keepsake === 1, JSON.stringify(out.verbs));
  T.ok('control: an unknown id still shows, to be catalogued', U.no_such_power === 1);
  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
