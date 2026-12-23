#!/usr/bin/env node
// Proof: REAL FIGHTS (2026-10-08).
// Steve: "Why are you treating monster encounters like rng? It should be a
// fight. A hard one." Villager-vs-monster meetings are blow-by-blow fights
// with real stats and the monster's real attack data — never an outcome
// table (the parity hunt's stat-weighted 35/25/25/15 table is dead).
// This proves: weak vs hushwolf gets hurt/driven off/killed (never a clean
// kill); a strong armed villager CAN win a real fight and takes real wounds;
// alone, a Highbeam Deer is a hard fight: bare, spear-only or armor-only
// never kills it, bark armor and a spear usually do and are badly hurt
// (2026-12-23; the old "nobody kills it alone" was an agent's benchmark,
// not Steve's words); every fight leaves an honest record;
// 100 fights are cheap.
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const H = require('./sim-harness.js');
const SEED = parseInt(process.env.SEED || '20261008', 10);

// The table detectors (2026-12-23). Held places (f5c84973b8) wrap
// resolveWildMonsterEncounter, so its toString is the wrapper's and no
// longer names fieldFight. The proof now reads the method's own text in
// game.js for table weights, and checks behaviour: the encounter must call
// fieldFight, and what happens next must follow that fight's record.
const TABLE_RE = /killP|driveP|mauledP|dieP|deathP|hurtP/;
function methodText(file, name) {
  const src = fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/\r\n/g, '\n');
  const at = src.indexOf('\n    ' + name + '(');
  if (at < 0) return null;
  const end = src.indexOf('\n    },\n', at);
  return end < 0 ? null : src.slice(at, end);
}
function routesThroughFieldFight(G, vid, monsterId) {
  // stub the fight; the encounter must ask it, and obey its record
  const real = G.fieldFight, realRemove = G.removeWorldMonster;
  const calls = [];
  let removed = 0;
  const runOne = (outcome) => {
    const m = { id: monsterId, tx: 5, ty: 5, mx: 5, my: 5, hp: 30, maxHp: 30 };
    G.fieldFight = function (who, def, mm, o) {
      calls.push({ who, def: def && def.id, outcome });
      const rec = { outcome, rounds: 2, vTaken: 1, mDealt: 30, vHpLeft: 99, mHpLeft: outcome === 'vKill' ? 0 : 12, packCount: 1, log: ['R1: stub'] };
      return G.sealDamageResult ? G.sealDamageResult(rec, [[who, 1]]) : rec;
    };
    G.removeWorldMonster = function () { removed++; return realRemove.apply(this, arguments); };
    G.worldMonsters().push(m);
    const before = removed;
    try { G.resolveWildMonsterEncounter(vid, m); } finally { G.fieldFight = real; G.removeWorldMonster = realRemove; }
    const gone = G.worldMonsters().indexOf(m) < 0;
    if (!gone) G.removeWorldMonster(m);
    return { removedNow: removed > before || gone };
  };
  // leave the villager as found: the stub flee must not mark a rest day
  const vh = G.state.village.health = G.state.village.health || {};
  const hp0 = vh[vid], rest0 = G._postFleeRest ? G._postFleeRest[vid] : undefined;
  let kill, flee;
  try {
    vh[vid] = 100; kill = runOne('vKill');
    vh[vid] = 100; flee = runOne('vFlee');
  } finally {
    vh[vid] = hp0;
    if (G._postFleeRest) { if (rest0 === undefined) delete G._postFleeRest[vid]; else G._postFleeRest[vid] = rest0; }
  }
  return { calls, kill, flee,
    ok: calls.length === 2 && calls.every(c => c.who === vid && c.def === monsterId) && kill.removedNow && !flee.removedNow };
}

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra ? ' — ' + extra : '')); }
}
const VALID_OUTCOMES = ['evade', 'vKill', 'mFlee', 'vFlee', 'vDie', 'standoff'];

(async () => {
  const { Game } = await H.loadGame({ seed: SEED });
  Game.genRoster('Breaker');
  const rid = Game.generatedRoster[0].id;
  Game.newGame('Breaker', null, rid);
  Game.depart();
  const v = Game.state.village;
  const npcIds = (v.roster || []).filter(id => id !== Game.villagerId);
  const strongId = npcIds[0], weakId = npcIds[1];
  v.health = v.health || {};
  // silence narration
  const origSay = Game.say; Game.say = () => {};

  function setupVillager(vid, hp, bravery, weaponId) {
    v.health[vid] = hp;
    try {
      const a = Game.agencyOf(vid);
      a.xp[vid].bravery = bravery;
    } catch (e) {}
    if (weaponId) {
      // equipped derives from items via autoEquip (fieldFight re-equips at
      // entry), so a weapon written straight into the slot was dropped and
      // the "armed" villager fought bare. Give the item; let it be worn.
      const rec = Game.vpOf(vid);
      rec.items = rec.items || [];
      if (!rec.items.includes(weaponId)) rec.items.push(weaponId);
      globalThis.Scattering.equipment.autoEquip(rec, Game.data.items);
    }
  }
  function mdef(id) {
    return (Game.data.monsters || []).find(x => x.id === id) || {};
  }
  function fightBatch(vid, monsterId, n, monsterHp) {
    const out = { vKill: 0, mFlee: 0, vFlee: 0, vDie: 0, standoff: 0, evade: 0 };
    const recs = [];
    for (let i = 0; i < n; i++) {
      const m = { id: monsterId, tx: 5, ty: 5, mx: 5, my: 5, hp: monsterHp ?? 30, maxHp: monsterHp ?? 30 };
      const rec = Game.fieldFight(vid, mdef(monsterId), m, {});
      recs.push(rec);
      out[rec.outcome] = (out[rec.outcome] || 0) + 1;
    }
    return { out, recs };
  }

  console.log('== 1. weak villager vs hushwolf: hurt/driven off/killed, never a clean kill ==');
  setupVillager(weakId, 20, 0, null);
  const w1 = fightBatch(weakId, 'hushwolf', 200);
  console.log('  weak vs hushwolf:', JSON.stringify(w1.out));
  check('weak vs hushwolf: ZERO clean kills', w1.out.vKill === 0, `kills=${w1.out.vKill}`);
  check('weak vs hushwolf: every fight ends hurt/driven off/dead',
    (w1.out.vFlee + w1.out.vDie + w1.out.standoff) === 200,
    JSON.stringify(w1.out));

  console.log('== 2. strong armed villager vs bulldozer: CAN win, takes real wounds ==');
  setupVillager(strongId, 100, 40, 'hunting_spear');
  const w2 = fightBatch(strongId, 'bulldozer', 200);
  console.log('  strong+armed vs bulldozer:', JSON.stringify(w2.out));
  const wins = w2.recs.filter(r => r.outcome === 'vKill' || r.outcome === 'mFlee');
  check('strong+armed vs bulldozer: wins some real fights', wins.length > 20, `wins=${wins.length}/200`);
  check('wins cost blood: every win took real wounds',
    wins.every(r => r.vTaken > 0),
    'a bloodless win found');
  check('wins are real fights: rounds >= 1, wounds logged',
    wins.every(r => r.rounds >= 1 && (r.vTaken + r.mDealt) > 0));

  console.log('== 3. A Highbeam Deer alone is a hard fight; the table is dead ==');
  const w3 = fightBatch(strongId, 'gallowdeer', 200, 160);
  // w3 is kept for section 4's records; its outcomes are logged, not asserted.
  console.log('  strong+armed vs gallowdeer (160 HP):', JSON.stringify(w3.out));
  // THE HIGHBEAM DEER, MEASURED (2026-12-23). The old check here, "nobody
  // kills it alone" (0 solo kills), was an agent's benchmark, never
  // Steve's words. It held only while the villager it used fought
  // without armor. Steve's words are "It should be a fight. A hard one."
  // His call (2026-12-23): leave armored solo fights as they are. So the
  // proof holds what was measured (evidence/2026-12-23/w12-armored-solo):
  // - bare, spear alone or bark alone: the villager never kills it;
  // - bark armor and a spear: usually kills it, and is badly hurt doing it;
  // - the best craftable kit (hide armor, spear) still never kills a
  //   wave-3 Gavel alone.
  // Each kit is the villager's whole pack for these fights (items, worn by
  // autoEquip), HP 100 at the start of each fight, full-HP monster.
  const DEER_N = 200;
  const kitBatch = (kit, monsterId) => {
    const vrec = Game.vpOf(strongId);
    const savedItems = (vrec.items || []).slice(), savedEq = vrec.equipped;
    const EQK = globalThis.Scattering.equipment;
    const out = { n: DEER_N, vKill: 0, mFlee: 0, vFlee: 0, vDie: 0, evade: 0, hpLost: 0, worn: [] };
    try {
      vrec.items = kit.slice();
      vrec.equipped = {};
      EQK.autoEquip(vrec, Game.data.items);
      out.worn = Object.values(vrec.equipped || {}).filter(Boolean).map(sl => sl.itemId).sort();
      const mdefK = (Game.data.monsters || []).find(x => x.id === monsterId);
      for (let i = 0; i < DEER_N; i++) {
        v.health[strongId] = 100;
        const r = Game.fieldFight(strongId, mdefK, null, {});
        out[r.outcome] = (out[r.outcome] || 0) + 1;
        out.hpLost += r.vTaken || 0;
      }
    } finally { vrec.items = savedItems; vrec.equipped = savedEq; }
    out.meanHpLost = out.hpLost / DEER_N;
    return out;
  };
  const kitSays = (o) => `kills ${o.vKill}/${o.n}, died ${o.vDie}, fled ${o.vFlee}, drove off ${o.mFlee}, mean HP lost ${o.meanHpLost.toFixed(1)}, worn ${o.worn.join('+') || 'nothing'}`;
  const bareK = kitBatch([], 'gallowdeer');
  const spearK = kitBatch(['hunting_spear'], 'gallowdeer');
  const barkK = kitBatch(['bark_armor'], 'gallowdeer');
  const bothK = kitBatch(['bark_armor', 'hunting_spear'], 'gallowdeer');
  const gavelK = kitBatch(['hide_armor', 'hunting_spear'], 'gavel');
  for (const [nm, o] of [['bare', bareK], ['spear', spearK], ['bark', barkK], ['bark+spear', bothK], ['hide+spear vs gavel', gavelK]]) console.log('  ' + nm + ': ' + kitSays(o));
  check('Highbeam Deer: bare-handed, the villager never kills it alone', bareK.vKill === 0 && bareK.worn.length === 0, kitSays(bareK));
  check('Highbeam Deer: a spear alone never kills it', spearK.vKill === 0 && spearK.worn.includes('hunting_spear'), kitSays(spearK));
  check('Highbeam Deer: bark armor alone never kills it', barkK.vKill === 0 && barkK.worn.includes('bark_armor'), kitSays(barkK));
  // Bounds from the measured grid (seeds 101-108 and default, both tests):
  // bark+spear killed 95-100% of the time, mean HP lost 53-67. 85% sits
  // about 4.6 sd under a 95% rate at N=100; 40 HP sits 13 under the
  // lowest mean. Halving the deer's damage drops the mean to about 27.
  check('Highbeam Deer: bark armor and a spear usually kill it (at least 85%)',
    bothK.worn.includes('bark_armor') && bothK.worn.includes('hunting_spear') && bothK.vKill >= Math.ceil(DEER_N * 85 / 100), kitSays(bothK));
  check('Highbeam Deer: and it is a hard fight (mean HP lost at least 40 of 100)', bothK.meanHpLost >= 40, kitSays(bothK));
  check('Gavel (wave 3): the best craftable kit (hide armor, spear) never kills it alone',
    gavelK.vKill === 0 && gavelK.worn.includes('hide_armor') && gavelK.worn.includes('hunting_spear'), kitSays(gavelK));
  const armedRec = Game.vpOf(strongId);
  check('the strong villager really carries the spear into these fights',
    Object.values(armedRec.equipped || {}).some(s => s && s.itemId === 'hunting_spear'), JSON.stringify(armedRec.equipped));
  const route = routesThroughFieldFight(Game, weakId, 'hushwolf');
  check('the table is dead: resolveWildMonsterEncounter calls fieldFight and obeys its record',
    route.ok, JSON.stringify(route));
  const src = methodText('src/js/game.js', 'resolveWildMonsterEncounter');
  check('the method text is found in game.js', !!src && src.includes('this.fieldFight('));
  check('the table is dead: no outcome-table weights remain',
    !!src && !TABLE_RE.test(src), 'table variables found');
  // controls: each detector fails a table-based encounter
  {
    const realR = Game.resolveWildMonsterEncounter;
    Game.resolveWildMonsterEncounter = function (vid, m) {
      const killP = 0.35; // the old table, as it was
      if (Math.random() < killP) this.removeWorldMonster(m);
      return { outcome: 'table' };
    };
    let ctl;
    try { ctl = routesThroughFieldFight(Game, weakId, 'hushwolf'); } finally { Game.resolveWildMonsterEncounter = realR; }
    check('control: a table-rolled encounter fails the routing detector', !ctl.ok, JSON.stringify(ctl));
    check('control: table weights fail the text detector', TABLE_RE.test('const killP = 0.35, driveP = 0.25;'));
  }

  console.log('== 4. honest record: every fight leaves one ==');
  const all = [...w1.recs, ...w2.recs, ...w3.recs];
  check('every record has a valid outcome', all.every(r => VALID_OUTCOMES.includes(r.outcome)));
  check('every fight ran rounds and logged them',
    all.every(r => r.rounds >= 1 && Array.isArray(r.log) && r.log.length >= 1));
  check('wounds are logged both ways on contact fights',
    all.every(r => r.vTaken >= 0 && r.mDealt >= 0));
  const summary = Game.fieldFightSummary(w2.recs.find(r => r.outcome === 'vKill') || w2.recs[0], 'Ash', 'the bulldozer');
  check('gossip summary describes a real fight', /round/i.test(summary), summary);

  console.log('== 5. integrated routing: resolveWildMonsterEncounter still feeds downstream ==');
  setupVillager(weakId, 100, 10, null);
  let removed = false, hurtTotal = 0;
  const origRemove = Game.removeWorldMonster, origHurt = Game.hurtVillager;
  const m = { id: 'hushwolf', tx: 5, ty: 5, mx: 5, my: 5, hp: 30, maxHp: 30 };
  Game.removeWorldMonster = () => { removed = true; };
  Game.hurtVillager = (id, dmg) => { if (id === weakId) hurtTotal += dmg; };
  Game.state.scholar.awayNews = [];
  Game.resolveWildMonsterEncounter(weakId, m);
  Game.removeWorldMonster = origRemove; Game.hurtVillager = origHurt;
  check('downstream still wired: kill removes the monster OR wounds are applied OR it fled with news',
    removed || hurtTotal > 0 || Game.state.scholar.awayNews.length > 0,
    `removed=${removed} hurt=${hurtTotal} news=${Game.state.scholar.awayNews.length}`);

  console.log('== 6. performance: 100 fights ==');
  const t0 = Date.now();
  for (let i = 0; i < 100; i++) Game.fieldFight(strongId, mdef('hushwolf'), null, {});
  const ms = Date.now() - t0;
  console.log(`  100 fights: ${ms}ms`);
  check('100 fights resolve fast (< 2s)', ms < 2000, `${ms}ms`);

  Game.say = origSay;
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(2); });
