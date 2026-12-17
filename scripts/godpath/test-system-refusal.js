// test-system-refusal.js: WHO REFUSES THE SYSTEM (tracks.json systemRefusal,
// villager-build.js villagerRefusesSystem; w10 agent decision 2026-12-17).
// A player can turn down every System offer and stay physical; so can a
// villager, by who they are. Claims:
//   1. some people refuse and most do not (sampled rosters, never a roll)
//   2. the reading is the person: changing curiosity/temperament flips it
//   3. a refuser takes no first knack; the others still take theirs
//   4. a magic grant to a refuser is refused (false, nothing held); a human
//      skill is still learned
//   5. a refuser's System sheet is turned down whole and the level stands
//   6. control: with the seam off (systemRefusalOff) the same refuser takes
//      the knack, so claim 3 is the rule, not the roster
//   7. twenty days of play: every living refuser holds no magic
// Usage: node scripts/godpath/test-system-refusal.js [seed]
'use strict';
const K = require('./lib');
const T = K.reporter('System refusal');

(async () => {
  const seed = Number(process.argv[2]) || 9101;
  const Game = await K.load({ seed });
  const isMagic = (id) => { const d = Game.abilityDef && Game.abilityDef(id); return !!(d && d.lane === 'magic'); };

  // 1. Sampled rosters: the share who refuse.
  let n = 0, refusing = 0;
  for (let i = 0; i < 20; i++) {
    Game.genRoster('Columbus, Ohio');
    for (const p of Game.generatedRoster) { n++; if (Game.villagerRefusesSystem(p).refuses) refusing++; }
  }
  const share = refusing / Math.max(1, n);
  T.ok('some people refuse the System and most do not (5-25% of sampled people)', share >= 0.05 && share <= 0.25, JSON.stringify({ n, refusing, share: +share.toFixed(3) }));

  K.newRun(Game);
  const firstBearer = Game.villagerId;
  const ids = Game.npcIds();
  const refusers = ids.filter(id => Game.villagerRefusesSystem(id).refuses);
  const takers = ids.filter(id => !Game.villagerRefusesSystem(id).refuses);
  T.ok('this seed has a refuser and takers', refusers.length > 0 && takers.length > 0, JSON.stringify({ seed, refusers: refusers.length, takers: takers.length }));
  if (!refusers.length) { T.done(); return; }
  const r = refusers[0];

  // 2. The person decides.
  {
    const p = Game.getPerson(r);
    const saved = Object.assign({}, p.personality);
    p.personality.curiosity = 'hungry-to-learn'; p.personality.temperament = 'bold';
    const eager = Game.villagerRefusesSystem(r).refuses;
    p.personality.curiosity = 'skeptical'; p.personality.temperament = 'stoic';
    const wary = Game.villagerRefusesSystem(r).refuses;
    Object.assign(p.personality, saved);
    T.ok('the reading is the person: eager and bold takes, skeptical and stoic refuses', !eager && wary && Game.villagerRefusesSystem(r).refuses, JSON.stringify({ eager, wary, parts: Game.villagerRefusesSystem(r).parts }));
  }

  // 3. First knacks.
  const v = Game.state.village;
  Game.grantVillagerKnacks();
  const magicOf = (id) => ((v.npcAbilities || {})[id] || []).filter(isMagic);
  T.ok('a refuser takes no first knack', refusers.every(id => magicOf(id).length === 0 && !(v.npcKnacks || {})[id]), JSON.stringify(refusers.map(id => magicOf(id))));
  T.ok('the others still take theirs', takers.filter(id => magicOf(id).length > 0).length >= Math.ceil(takers.length / 2), JSON.stringify(takers.map(id => magicOf(id).length)));

  // 4. Grants.
  const kit = ((Game.trackData().kits || {}).combat || []).filter(isMagic);
  const someMagic = kit[0];
  const got = Game.npcGrantAbility(r, someMagic);
  T.ok('a magic grant to a refuser is refused and nothing is held', got === false && magicOf(r).length === 0, JSON.stringify({ got, held: (v.npcAbilities || {})[r] }));
  const skillId = (Game.data.abilities || []).map(a => a.id).find(id => Game.isSkillLane && Game.isSkillLane(id));
  const gotSkill = skillId ? Game.npcGrantAbility(r, skillId) : null;
  T.ok('a human skill is still learned', gotSkill === true, JSON.stringify({ skillId, gotSkill }));

  // 4b. The fusion pellet passes over a refuser to the hungriest who will
  // take it (progression.js maybePassPellet); the old holder is not
  // stripped for nothing.
  if (takers.length >= 3) {
    Game.state.systemArrived = true;
    Game.state.fusionReactorHolder = null;
    const [holder, t1, t2] = takers;
    for (const id of takers) v.npcAbilities[id] = ((v.npcAbilities || {})[id] || []).filter(a => a !== 'fusion_reactor');
    const granted = Game.npcGrantAbility(holder, 'fusion_reactor');
    const needs = v.needs = v.needs || {};
    for (const id of [holder, t1, t2, r]) needs[id] = needs[id] || {};
    needs[holder].hunger = 10; needs[t1].hunger = 80; needs[t2].hunger = 85; needs[r].hunger = 99;
    (Game.state.pelletPass || (Game.state.pelletPass = {})).lastPassDay = -999;
    const passed = Game.maybePassPellet();
    const to = (Game.state.fusionReactorHolder || {}).vid;
    T.ok('the pellet passes over a refuser to the hungriest who will take it', granted === true && passed === true && to === t2 && magicOf(r).length === 0, JSON.stringify({ granted, passed, to, t2 }));
    for (const id of takers) v.npcAbilities[id] = ((v.npcAbilities || {})[id] || []).filter(a => a !== 'fusion_reactor');
    Game.state.fusionReactorHolder = null;
    for (const id of [holder, t1, t2, r]) needs[id].hunger = 0;
  } else T.ok('the pellet passes over a refuser (skipped: fewer than three takers)', true);

  // 5. A queued sheet.
  {
    Game.state.systemArrived = true;
    const x = Game.npcXp(r);
    const track = (Game.trackData().tracks || [])[0];
    const tid = track && (track.id || track);
    const before = x[tid] || 0;
    x.sheets = [{ track: tid, level: 1, day: (Game.state.scholar || {}).day || 0 }];
    const res = Game.villagerResolveLevelUps(r);
    T.ok('a refuser\'s sheet is turned down whole and the level stands', res === 'refused-system' && magicOf(r).length === 0 && (x.sheets || []).length === 0 && (x[tid] || 0) === before, JSON.stringify({ res, held: magicOf(r), xp: [before, x[tid] || 0] }));
  }

  // 6. Control: the seam off, the same refuser takes the knack.
  {
    Game.systemRefusalOff = true;
    v.npcKnackSlotted = v.npcKnackSlotted || {}; delete v.npcKnackSlotted[r];
    Game.grantVillagerKnacks();
    const took = magicOf(r).length > 0;
    Game.systemRefusalOff = false;
    T.ok('control: with the refusal off, the same person takes a knack', took, JSON.stringify((v.npcAbilities || {})[r]));
    // undo the control for every refuser (the seam let them all take one)
    for (const id of refusers) { v.npcAbilities[id] = ((v.npcAbilities || {})[id] || []).filter(a => !isMagic(a)); delete (v.npcKnacks || {})[id]; delete v.npcKnackSlotted[id]; }
  }

  // 7. Twenty days of play.
  {
    const pol = require('../policies/reference.js');
    await K.H.runDays(Game, pol.reference || pol, { days: 20, quiet: true });
    const alive = Game.npcIds().filter(id => Game.villagerRefusesSystem(id).refuses);
    T.ok('after twenty days every living refuser holds no magic', alive.every(id => magicOf(id).length === 0), JSON.stringify({ bearer: Game.villagerId, first: firstBearer, alive: alive.map(id => [id, magicOf(id), (v.npcKnacks || {})[id] || null]) }));
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
