// test-cabinet-b.js — proof for sim-cabinet-b (prereg
// evidence/2026-12-19/sim-cabinet-b-prereg.md). CABINETPOOL=1:
// per-building cabinet rolls (8 dwellings x canon 8%) in ruin /
// beyond-building loot. Observable effects asserted with counted
// bottles/doses: flag-ON census over 160 seeds vs absent, map
// identity except appended medicine, absent/=0 deep identity,
// beyond building superset + cache exclusion, and a generated
// cabinet searched -> deposited end-to-end under MEDSUPPLY+
// MEDDEPART. Old master has no cabinetPool* functions: proof
// fails there. Run: node scripts/test-cabinet-b.js
'use strict';
const assert = require('assert');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
(async function () {
  delete process.env.MEDSUPPLY; delete process.env.MEDDEPART; delete process.env.CABINETPOOL;
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const { Game, loadFails } = await loadGame({ seed: 19, mode: 'cabinet-b-unit' });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join(';')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  ok(typeof Game.cabinetPoolOn === 'function' && typeof Game.cabinetPoolExtra === 'function',
    'cabinetPool lever present (absent on old master: proof fails there)');
  const v = Game.state.village;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  const medOf = (loot) => (loot || []).map(id => Game.scavengeItem(id)).filter(it => it && it.medType);
  const ruinOf = () => {
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
      const t = Game.tileAt(x, y);
      if (t && t.type === 'ruin') return { x, y, t };
    }
    return null;
  };
  const mapSnap = () => JSON.parse(JSON.stringify(Game.map.tiles.map(row =>
    row.map(t => ({ type: t.type, loot: t.loot || null, stock: t.stock, maxStock: t.maxStock,
      blockFrom: t.blockFrom || null, needsBridge: !!t.needsBridge, ruinStory: t.ruinStory || null })))));

  // --- absent vs =0 deep identity (genMap, several seeds) ---
  for (const s of [19, 253107, 253187, 7, 42]) {
    delete process.env.CABINETPOOL; Game.genMap(s); const a = mapSnap();
    process.env.CABINETPOOL = '0'; Game.genMap(s); const b = mapSnap();
    assert.deepStrictEqual(b, a, 'CABINETPOOL absent vs =0 deep identity seed ' + s); n++;
    eq(Game.cabinetPoolOn(), false, '=0 is off');
  }

  // --- census 160 seeds: counted bottles/doses, superset, map identity ---
  let bottlesOff = 0, bottlesOn = 0, dosesOff = 0, dosesOn = 0, anyOff = 0, anyOn = 0;
  let firstHitSeed = null;
  for (let s = 1; s <= 160; s++) {
    delete process.env.CABINETPOOL; Game.genMap(s);
    const rOff = ruinOf(); ok(rOff, 'home ruin exists seed ' + s);
    const lootOff = (rOff.t.loot || []).slice();
    const typesOff = Game.map.tiles.map(row => row.map(t => t.type).join(',')).join('/');
    process.env.CABINETPOOL = '1'; Game.genMap(s);
    const rOn = ruinOf();
    eq(rOn.x, rOff.x, 'ruin x unchanged seed ' + s); eq(rOn.y, rOff.y, 'ruin y unchanged seed ' + s);
    eq(Game.map.tiles.map(row => row.map(t => t.type).join(',')).join('/'), typesOff,
      'tile types identical flag on/off seed ' + s);
    const lootOn = (rOn.t.loot || []).slice();
    assert.deepStrictEqual(lootOn.slice(0, lootOff.length), lootOff,
      'flag-ON loot is exact superset (original roll preserved) seed ' + s); n++;
    const extra = lootOn.slice(lootOff.length);
    ok(extra.every(id => { const it = Game.scavengeItem(id); return it && it.medType && it.rare; }),
      'every extra item is rare medicine seed ' + s);
    const mOff = medOf(lootOff), mOn = medOf(lootOn);
    bottlesOff += mOff.length; bottlesOn += mOn.length;
    dosesOff += mOff.reduce((a, it) => a + (it.doses || 2), 0);
    dosesOn += mOn.reduce((a, it) => a + (it.doses || 2), 0);
    if (mOff.length) anyOff++;
    if (mOn.length) { anyOn++; if (firstHitSeed == null && extra.length) firstHitSeed = s; }
  }
  console.log('census160 bottles off=' + bottlesOff + ' on=' + bottlesOn +
    ' doses off=' + dosesOff + ' on=' + dosesOn + ' any off=' + anyOff + '/160 on=' + anyOn + '/160');
  ok(bottlesOn >= bottlesOff * 3, 'counted bottles scale >=3x (expected ~8x): ' + bottlesOff + '->' + bottlesOn);
  ok(dosesOn > dosesOff + 100, 'counted doses scale: ' + dosesOff + '->' + dosesOn);
  ok(anyOn / 160 > 0.35 && anyOn / 160 < 0.65, 'P(any cabinet) on ~48.7%: ' + anyOn + '/160');
  ok(anyOff / 160 < 0.18, 'P(any cabinet) off ~8%: ' + anyOff + '/160');
  ok(firstHitSeed != null, 'a seed where extra dwellings found medicine exists');

  // --- beyond building superset; cache never gets medicine ---
  delete process.env.CABINETPOOL; Game.genMap(19);
  let bld = null, cache = null;
  for (let y = -40; y <= 48 && (!bld || !cache); y++) for (let x = -40; x <= 48; x++) {
    if (x >= 0 && x < 9 && y >= 0 && y < 9) continue;
    Game.map.beyond = {};
    const t = Game.beyondTile(x, y);
    if (t.type === 'building' && !bld) bld = { x, y, loot: (t.loot || []).slice() };
    if (t.type === 'cache' && !cache) cache = { x, y, loot: (t.loot || []).slice() };
    if (bld && cache) break;
  }
  ok(bld, 'beyond building found'); ok(cache, 'beyond cache found');
  process.env.CABINETPOOL = '1';
  Game.map.beyond = {}; const bldOn = Game.beyondTile(bld.x, bld.y);
  eq(bldOn.type, 'building', 'beyond building type unchanged flag on');
  assert.deepStrictEqual((bldOn.loot || []).slice(0, bld.loot.length), bld.loot,
    'beyond building loot superset flag on'); n++;
  Game.map.beyond = {}; const cacheOn = Game.beyondTile(cache.x, cache.y);
  assert.deepStrictEqual(cacheOn.loot || [], cache.loot, 'cache loot identical flag on (no rare by design)'); n++;
  eq(medOf(cacheOn.loot).length, 0, 'cache holds no medicine flag on');

  // --- generated cabinet -> search -> deposit (MEDSUPPLY+MEDDEPART) ---
  process.env.CABINETPOOL = '1'; process.env.MEDSUPPLY = '1'; process.env.MEDDEPART = '1';
  Game.genMap(firstHitSeed);
  const ruin = ruinOf();
  const census = medOf(ruin.t.loot);
  const censusDoses = census.reduce((a, it) => a + (it.doses || 2), 0);
  ok(census.length >= 1 && censusDoses >= 3, 'generated ruin holds counted doses: ' + censusDoses);
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 8, 'village present (average encounter, not solo)');
  const dist = Math.max(Math.abs(ruin.x - hx), Math.abs(ruin.y - hy));
  const searcher = roster.find(id => Game.npcMaxDist(id) >= dist);
  const patient = roster.find(id => id !== searcher);
  ok(searcher && patient, 'ranging searcher + patient present');
  v.sick = { [patient]: { name: 'wound fever', severity: 2, daysLeft: 4 } };
  v.stash = { materials: {}, tools: [], weapons: [], armor: [], ledger: [], medicine: [] };
  v.medSupplyKnown = {}; v.medSupplySearched = {}; v.medSupplyStats = null;
  v.medDepartStats = null; v.medDepartRetry = {}; v.objectives = {}; v.away = {};
  Game.medSupplyNotice(searcher, ruin.x, ruin.y);
  const cand = Game.medSupplyCandidate(searcher, hx, hy, Game.npcMaxDist(searcher), 'heal');
  ok(cand, 'candidate offered for known generated ruin');
  const o = Game.objOf(searcher); o.kind = 'MEDSUPPLY'; o.solo = false;
  Game.medSupplyFromSite(searcher, hx, hy, o, cand);
  const taken = Game.medSupplySearchAt(searcher);
  eq(taken.length, census.length, 'search takes every generated bottle');
  eq(taken.reduce((a, x) => a + x.doses, 0), censusDoses, 'search doses == census doses');
  eq(medOf(ruin.t.loot).length, 0, 'ruin medicine exhausted after search (finite)');
  Game.npcSetNode(searcher, hx, hy);
  Game.objReturnEffect(searcher, 'medsupply');
  eq(v.stash.medicine.reduce((a, x) => a + x.doses, 0), censusDoses,
    'deposit: pharmacy holds exactly the generated doses');
  eq(v.medSupplyStats.dosesDeposited, censusDoses, 'stats dosesDeposited == census doses');

  delete process.env.MEDSUPPLY; delete process.env.MEDDEPART; delete process.env.CABINETPOOL;
  console.log('test-cabinet-b: ' + n + '/' + n + ' passed');
})().catch(e => { console.error('FAIL', e && e.stack || e); process.exitCode = 1; });
