#!/usr/bin/env node
// test-villager-leech-dive.js: the two System abilities villagers held but
// could never use now have a villager half (ledger C15; Steve 2026-12-15:
// "All build types and abilities being gained and actually used?"; parity,
// 2026-10-14: "when in doubt we treat them the same way").
// On the real engine (godpath.js villagerLeech / kit_leech / villagerDive):
// 1. Leech Stance in the tactical fight: the villager brain plants it when a
//    hurt ally near them is in a monster's reach; while it stands, half of a
//    monster's blow on that ally lands on the holder through tbDamage; it
//    comes down at the holder's next turn; nobody in stance, no redirect.
// 2. Leech in the off-screen field fight leaves its record when it moves a
//    blow (the probe counts it as the villager's use).
// 3. Water Breathing on the fish duty: one dive a day at creek or wetland
//    water, one of the card's finds; a sharer puts it in Haven's stash, a
//    keeper keeps it; it costs the time of one fish; never without the
//    ability, never at a pond, never twice a day.
// Mutants: villager-leech-*, villager-dive-* in scripts/mutants.json.
'use strict';
const K = require('./godpath/lib');
const T = K.reporter('villager-leech-dive');

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  const GP = globalThis.Scattering.Godpath;
  const { npcUses } = require('./goals-probe.js');

  // ---- 1. tactical Leech Stance ----
  function ready() {
    K.newRun(G);
    G.state.systemArrived = true;
    const v = G.state.village, me = G.villagerId;
    const ids = v.roster.filter(id => id !== me).slice(0, 2);
    G.ensureVillagerPositions();
    for (const id of v.roster) v.positions[id] = { mx: 8, my: 8 };
    v.positions[ids[0]] = { mx: 3, my: 4 }; v.positions[ids[1]] = { mx: 4, my: 5 };
    const foe = K.fight(G, 'hushwolf', { party: true, px: 2, py: 4, mx: 5, my: 4 });
    const f = G.tbfight;
    const [holder, ward] = ids.map(id => f.fighters.find(x => x.kind === 'villager' && x.villagerId === id));
    if (!holder || !ward) throw new Error('prepared people did not join the actual tactical party');
    holder.mx = 3; holder.my = 4; ward.mx = 4; ward.my = 5; foe.mx = 5; foe.my = 5;
    v.npcAbilities = v.npcAbilities || {};
    v.npcAbilities[holder.villagerId] = ['leech'];
    v.npcAbilities[ward.villagerId] = [];
    for (const id of ids) { const n = G.npcNeeds(id); if (n) n.hunger = 10; }
    holder.hp = holder.maxHp; ward.hp = Math.floor(ward.maxHp * 0.4);
    // The split is checked to the point: the holder's armour (tbDamage applies
    // it, as designed) is set aside so half of a blow is half (seed 42's
    // holder wears 15 since the 2026-12-16 merge).
    holder.varmor = 0;
    return { v, ids, holder, ward, foe, f };
  }
  let c = ready();
  const plan = GP.villagerCastPlan(G, c.holder);
  T.ok('the brain plans the stance when a hurt ally is in reach', plan && plan.key === 'leech.leech_stance', JSON.stringify(plan));
  const cast0 = K.teleEvents(G, 'godpath_verb').filter(e => e.ability === 'leech' && e.who === c.holder.villagerId).length;
  const castRes = GP.villagerCast(G, c.holder);
  T.ok('the villager plants Leech Stance on their turn', castRes === true && c.holder.leechStance === true, String(castRes));
  T.ok('the cast is on the record, as theirs', K.teleEvents(G, 'godpath_verb').filter(e => e.ability === 'leech' && e.who === c.holder.villagerId).length === cast0 + 1);
  // What the blow does to the ward with nobody in stance (armour and the
  // ward's own absorbs apply either way), then with the holder in stance.
  // Each blow is measured from the same standing ward: hp and life are put
  // back after it (a 40 blow on a ward at 40% can fell them since the
  // 2026-12-16 merge, and a fallen ward takes no second blow).
  const hit = (key) => { const t = c.f.fighters.find(x => x.key === key); const h0 = t.hp, a0 = t.alive; G.tbDamage(key, 40, 'test bite', c.foe.key); const d = h0 - t.hp; t.hp = h0; t.alive = a0; return d; };
  c.holder.leechStance = false;
  const wardAlone = hit(c.ward.key);
  c.holder.leechStance = true;
  let hHp = c.holder.hp;
  const eff0 = K.teleEvents(G, 'villager_ability_effect').filter(e => e.ability === 'leech').length;
  const wardShared = hit(c.ward.key);
  const holderTook = hHp - c.holder.hp; c.holder.hp = hHp;
  T.ok('the holder takes part of the blow on their own body', holderTook > 0, `holder took ${holderTook}`);
  T.ok('the ward takes about half of what they would alone', wardAlone > 0 && wardShared < wardAlone && wardShared <= Math.ceil(wardAlone / 2) + 1, `alone ${wardAlone}, shared ${wardShared}`);
  T.ok('the carried blow is recorded as the villager\'s ability at work', K.teleEvents(G, 'villager_ability_effect').filter(e => e.ability === 'leech').length === eff0 + 1);
  T.ok('the goals probe counts it as the villager\'s use', (npcUses(G.state.telemetry).leech || 0) >= 2);
  // too far: 3+ tiles from the ward, no redirect
  c.holder.mx = 0; c.holder.my = 0; hHp = c.holder.hp;
  T.ok('out of reach (more than 2 tiles): the ward takes it all', hit(c.ward.key) === wardAlone && c.holder.hp === hHp);
  c.holder.mx = 3; c.holder.my = 4;
  // the holder's own next turn brings the stance down
  c = ready();
  c.holder.leechStance = true;
  c.ward.hp = c.ward.maxHp; // nobody hurt: the turn will not re-plant
  G.tbVillagerTurn(c.holder);
  T.ok('the stance comes down when the holder\'s next turn begins', !c.holder.leechStance);
  hHp = c.holder.hp;
  const wAfter = c.f.fighters.find(x => x.key === c.ward.key); const w0 = wAfter.hp;
  G.tbDamage(c.ward.key, 10, 'test bite', c.foe.key);
  T.ok('no stance, no redirect', c.holder.hp === hHp && w0 - wAfter.hp > 0);
  // the player is an ally too
  c = ready();
  const pf = G.tbFighter('p'); pf.mx = 3; pf.my = 5;
  c.holder.leechStance = true;
  const ph0 = G.state.scholar.health; hHp = c.holder.hp;
  G.tbDamage('p', 8, 'test bite', c.foe.key);
  T.ok('a villager in stance takes half of a blow meant for the player', hHp - c.holder.hp === 4 && ph0 - G.state.scholar.health <= 4, `holder ${hHp}->${c.holder.hp}, you ${ph0}->${G.state.scholar.health}`);
  // a blow from an ally is not drunk
  c = ready(); c.holder.leechStance = true; hHp = c.holder.hp;
  G.tbDamage(c.ward.key, 6, 'a friendly elbow', 'p');
  T.ok('a blow from your own side is not taken', c.holder.hp === hHp);
  // without the ability: the brain never plans it and nothing is drunk
  c = ready(); c.v.npcAbilities[c.holder.villagerId] = [];
  const p2 = GP.villagerCastPlan(G, c.holder);
  T.ok('without the ability, never planned', !p2 || p2.key !== 'leech.leech_stance');
  c.holder.leechStance = true; hHp = c.holder.hp;
  G.tbDamage(c.ward.key, 10, 'test bite', c.foe.key);
  T.ok('without the ability, a stale flag drinks nothing', c.holder.hp === hHp);
  // a healthy party: the stance is not planned
  c = ready(); c.ward.hp = c.ward.maxHp;
  const p3 = GP.villagerCastPlan(G, c.holder);
  T.ok('nobody hurt: the stance is not planned', !p3 || p3.key !== 'leech.leech_stance');
  try { G.tbEnd('fled'); } catch (e) { G.tbfight = null; }

  // ---- 2. field fight record ----
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'src/js/fieldFights.js'), 'utf8');
  T.ok('the field fight leaves the leech record where the blow is split', /ffFired\('leech'\);\s*try \{ if \(this\.villagerAbilityEffect\) this\.villagerAbilityEffect\(vid, 'leech'/.test(src));

  // ---- 3. Water Breathing on the fish duty ----
  K.newRun(G);
  const v = G.state.village, me = G.villagerId;
  const [diver] = v.roster.filter(id => id !== me);
  v.npcAbilities = v.npcAbilities || {};
  const person = G.getPerson(diver);
  const tel = () => K.teleEvents(G, 'godpath_verb').filter(e => e.ability === 'water_breathing' && e.who === diver).length;
  const setStyle = (style, trust) => { person.personality = Object.assign({}, person.personality, { sharing: style }); v.trust = v.trust || {}; v.trust[diver] = trust; };
  v.npcAbilities[diver] = ['water_breathing'];
  setStyle('generous', 60);
  const stash0 = G.stashState().tools.length, items0 = (person.items || []).length;
  let t0 = tel();
  const got = GP.villagerDive(G, diver, 'creek');
  T.ok('a holder at creek water dives and comes up with one of the card\'s finds', ['fishing_line', 'lucky_coin', 'stone_knife'].includes(got), String(got));
  T.ok('a sharer puts it in Haven\'s stash', G.stashState().tools.length === stash0 + 1 && (person.items || []).length === items0);
  T.ok('the dive is on the record, as theirs', tel() === t0 + 1);
  T.ok('once a day', GP.villagerDive(G, diver, 'creek') === null && tel() === t0 + 1);
  G.state.scholar.day += 1;
  setStyle('hoarder', 60);
  const s1 = G.stashState().tools.length;
  T.ok('a keeper dives the next day and keeps it', !!GP.villagerDive(G, diver, 'wetland') && G.stashState().tools.length === s1 && (person.items || []).length === items0 + 1);
  G.state.scholar.day += 1;
  T.ok('a pond is not deep water', GP.villagerDive(G, diver, 'pond') === null);
  v.npcAbilities[diver] = [];
  T.ok('without the ability: no dive', GP.villagerDive(G, diver, 'creek') === null);
  // the real fish duty calls it, and the dive costs one fish
  v.npcAbilities[diver] = ['water_breathing'];
  G.state.scholar.day += 1;
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const tt = G.tileAt(x, y); if (tt && tt.type === 'pond') tt.type = 'creek'; }
  let creek = null;
  for (let y = 0; y < 9 && !creek; y++) for (let x = 0; x < 9 && !creek; x++) { const tt = G.tileAt(x, y); if (tt && (tt.type === 'creek' || tt.type === 'wetland')) creek = tt; }
  if (!creek) { const tt = G.tileAt(4, 3); tt.type = 'creek'; creek = tt; }
  const fishIds = G.regionFish();
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const tt = G.tileAt(x, y); if (tt && (tt.type === 'creek' || tt.type === 'wetland' || tt.type === 'pond')) { tt.wildlife = tt.wildlife || {}; tt.wildlife[fishIds[0]] = 50; } }
  t0 = tel();
  const fishSays = K.captureSays(G);
  G.resolveOneAssignment(diver, { task: 'fish' });
  fishSays.restore();
  T.ok('the real fish duty dives for a holder', tel() === t0 + 1, fishSays.slice(-3).join(' | '));
  T.ok('the dive narrates', fishSays.some(l => /Dive Deep/.test(l)));
  T.ok('the probe counts the dive as the villager\'s use', (npcUses(G.state.telemetry).water_breathing || 0) >= 1);
  T.done();
})().catch(e => { console.error(e.stack || e); process.exitCode = 1; });
