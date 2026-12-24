// test-sim-signflip-a.js — proof for sign-stack flip
// evaluation (arm sim-signflip-a): all-absent shipped
// identity + all-=0 identity (no draw/stat/voice),
// partial stacks inert, treatment fires only under
// full stack (weighted pick, truthful voice), stale/
// off-ground weight nothing, leg boost, analyzer bars
// incl. heavy-contact-lost conversion-cost pattern.
// Fixtures: geared+armored trio on sign ground (encounter
// gear/party a wave-4 trio carries); gate stub records
// the picked species and avoids (seek logic itself is
// proven by test-sim-seekcontact-a.js).
// Usage: node scripts/test-sim-signweight-a.js
'use strict';
const path = require('path');
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const AN = require(path.join(__dirname, 'signflip-analyze-20261212'));
const DR = require(path.join(__dirname, 'signflip-driver-20261212'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }

// MERGE NOTE (2026-12-23): in the merged game this stack is unreachable in
// ordinary play until the VETASK rebind lands (agent/w13-vetask): VETASK's
// trigger read the retired standingDeferral(5) (exam calendar, 1ade0a9617),
// so no trio is stamped with a seekSign, and expedition meetings come from
// the ground (70ed63687c), so the weighted pick below runs only when called
// directly. These checks prove the functions, not that play reaches them.
// applyMutants: scripts/mutants.json mutants reach this vm load too.
const SRC = require('./sim-harness').applyMutants('src/js/villager-agency.js',
  fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'villager-agency.js'), 'utf8'));
const ON = { SIGNWEIGHT: '1', SEEKCONTACT: '1', VETASK: '1' };

function fixture(over) {
  const o = over || {};
  const says = [], gatePicks = [], draws = { n: 0 };
  const queue = (o.queue || [0.1, 0.1]).slice();
  const nodes = { cand: { nx: 7, ny: 1 }, vet: { nx: 7, ny: 1 },
    third: { nx: 7, ny: 1 }, fourth: { nx: 4, ny: 4 } };
  if (o.node) nodes.cand = o.node;
  const sign = { mid: 'beast4', x: 7, y: 1,
    day: o.signDay != null ? o.signDay : 55, source: 'fourth',
    holder: 'cand' };
  const exped = {};
  for (const id of ['cand', 'vet', 'third'])
    exped[id] = { tx: 7, ty: 1, duration: 20, legs: 0,
      encounters: [], seekSign: Object.assign({}, sign) };
  const Game = {
    villagerId: 'scholar',
    data: { monsters: [{ id: 'w1a', wave: 1 }, { id: 'beast4', wave: 4 },
      { id: 'beast4b', wave: 4 }, { id: 'beast4c', wave: 4 }] },
    state: { scholar: { day: o.day || 60 },
      village: { roster: ['cand', 'vet', 'third', 'fourth'],
        health: { cand: 100, vet: 100, third: 100 },
        agency: { exped }, winPlanStats: {} } },
    npcNode: id => nodes[id] || null,
    npcSetNode: (id, nx, ny) => { nodes[id] = { nx, ny }; },
    displayName: id => ({ cand: 'Mara', vet: 'Easton', third: 'Theo',
      fourth: 'June' })[id] || id,
    getPerson: id => ({ id, dead: false, armorP: 15,
      items: [{ itemId: 'sword' }] }),
    monsterWavePool: () => Game.data.monsters,
    villageKnowsTrick: id => (o.tricks || ['beast4b']).includes(id),
    villagerFightAllies: () => ['vet', 'third'],
    winPlanFightGate: (vid, m) => { gatePicks.push(m.id);
      return { avoid: true, reason: 'fixture' }; },
    winPlanNoteSighting: () => {},
    say: line => says.push(line),
  };
  const math = Object.create(Math);
  math.random = () => { draws.n++;
    return queue.length ? queue.shift() : 0.99; };
  return { Game, says, gatePicks, draws, exped };
}
function load(Game, env, math) {
  const sandbox = { Scattering: { Game }, console, Math: math };
  if (env) sandbox.process = { env };
  vm.createContext(sandbox);
  vm.runInContext(SRC, sandbox);
  return Game;
}
function run(over, env) {
  const f = fixture(over);
  const math = Object.create(Math);
  const q = ((over || {}).queue || [0.1, 0.1]).slice();
  math.random = () => { f.draws.n++; return q.length ? q.shift() : 0.99; };
  load(f.Game, env === undefined ? ON : env, math);
  return f;
}
const stats = G => G.state.village.winPlanStats;

ok('driver flags: control all absent, treatment all =1, equiv all =0', () => {
  DR.setFlags('control');
  for (const k of ['SEEKCONTACT','VETASK','SIGNWEIGHT'])
    assert.strictEqual(process.env[k], undefined, k);
  for (const k of ['CAPSPEND','FRAGILEFLOOR','CHARTERCOURT','TRADEPEER'])
    assert.strictEqual(process.env[k], '0', k);
  assert.strictEqual(process.env.CAPVOICE, undefined);
  DR.setFlags('treatment');
  for (const k of ['SEEKCONTACT','VETASK','SIGNWEIGHT'])
    assert.strictEqual(process.env[k], '1', k);
  DR.setFlags('equiv');
  for (const k of ['SEEKCONTACT','VETASK','SIGNWEIGHT'])
    assert.strictEqual(process.env[k], '0', k);
  DR.setFlags('control');
});

ok('weighted pick: trick-known kin on sign ground, truthful voice', () => {
  const f = run(); // sign beast4 trick unknown, beast4b known
  f.Game.expeditionMonster('cand', 6, false);
  assert.deepStrictEqual(f.gatePicks, ['beast4b']);
  assert.strictEqual(stats(f.Game).signWeightPicks, 1);
  assert.strictEqual(stats(f.Game).signWeightTrickKnown, 1);
  assert.ok(!stats(f.Game).signWeightSignSpecies);
  assert.strictEqual(stats(f.Game).signWeightVoices, 1);
  assert.ok(f.says.some(l => /Mara/.test(l) && /kin of it/.test(l) &&
    /June marked/.test(l) && /trick we know/.test(l)), f.says.join(' | '));
  // voice once per expedition: second weighted pick is silent
  const q2 = run({ queue: [0.1, 0.1, 0.1, 0.1] });
  q2.Game.expeditionMonster('cand', 6, false);
  q2.Game.expeditionMonster('cand', 6, false);
  assert.strictEqual(stats(q2.Game).signWeightPicks, 2);
  assert.strictEqual(stats(q2.Game).signWeightVoices, 1);
});

ok('sign species weighted 3x when its trick is known', () => {
  const a = run({ tricks: ['beast4', 'beast4b'], queue: [0.1, 0.1] });
  a.Game.expeditionMonster('cand', 6, false); // r=0.4 of 4 -> sign (w3)
  assert.deepStrictEqual(a.gatePicks, ['beast4']);
  assert.strictEqual(stats(a.Game).signWeightSignSpecies, 1);
  assert.ok(a.says.some(l => /beast itself, where June said/.test(l) &&
    /know its trick/.test(l)), a.says.join(' | '));
  const b = run({ tricks: ['beast4', 'beast4b'], queue: [0.1, 0.8] });
  b.Game.expeditionMonster('cand', 6, false); // r=3.2 -> past sign w3
  assert.deepStrictEqual(b.gatePicks, ['beast4b']);
});

ok('no trick-known wave-4: sign species itself, honest voice', () => {
  const f = run({ tricks: [] });
  f.Game.expeditionMonster('cand', 6, false);
  assert.deepStrictEqual(f.gatePicks, ['beast4']);
  assert.strictEqual(stats(f.Game).signWeightSignSpecies, 1);
  assert.ok(!stats(f.Game).signWeightTrickKnown);
  assert.ok(f.says.some(l => /beast itself/.test(l) &&
    /don't know its trick yet/.test(l)), f.says.join(' | '));
});

ok('opt-out/layering (sim-seekflip-a flip): any =0 exact uniform, one draw, no stat/voice', () => {
  const envs = [{ SIGNWEIGHT: '0' }, { SEEKCONTACT: '0' },
    { VETASK: '0' },
    { SIGNWEIGHT: '0', SEEKCONTACT: '0', VETASK: '0' }];
  for (const env of envs) {
    const f = run({ queue: [0.1] }, env);
    f.Game.expeditionMonster('cand', 6, false);
    assert.deepStrictEqual(f.gatePicks, ['w1a'], JSON.stringify(env));
    assert.strictEqual(f.draws.n, 1, JSON.stringify(env));
    assert.deepStrictEqual(stats(f.Game), {});
    assert.strictEqual(f.says.length, 0);
  }
});

ok('stale sign (>21d) and off-ground (>1 node) weight nothing', () => {
  const stale = run({ signDay: 38, queue: [0.1] }); // day 60, age 22
  stale.Game.expeditionMonster('cand', 6, false);
  assert.deepStrictEqual(stale.gatePicks, ['w1a']);
  assert.deepStrictEqual(stats(stale.Game), {});
  const far = run({ node: { nx: 4, ny: 4 }, queue: [0.1] });
  far.Game.expeditionMonster('cand', 0, false);
  assert.deepStrictEqual(far.gatePicks, ['w1a']);
  assert.deepStrictEqual(stats(far.Game), {});
  const edge = run({ signDay: 39 }); // age 21: still weighted
  edge.Game.expeditionMonster('cand', 6, false);
  assert.deepStrictEqual(edge.gatePicks, ['beast4b']);
});

ok('leg outcome comes from the ground (70ed63687c): SIGNWEIGHT changes no leg, counts nothing', () => {
  // Steve 2026-12-17 ("ver few things in this should be 'dice3 driven"):
  // a monster is met only when one on this ground hears the walkers
  // (expeditionMonsterHere); the per-leg monster coin is gone, so the
  // sign-ground boost and its decay have nothing to move. Same roll, same
  // outcome, under every flag; one draw per leg; no leg counters.
  const envs = [ON, null, { SIGNWEIGHT: '0' }, { SEEKCONTACT: '0' }, { VETASK: '0' }];
  const band = r => r < 0.14 ? 'cache' : r < 0.36 ? 'sign' : r < 0.43 ? 'stranger' : 'tier';
  for (const env of envs) for (const over of [{}]) for (const r of [0.05, 0.20, 0.31, 0.40, 0.50, 0.54])
    for (const heard of [false, true]) {
      const f = run(Object.assign({}, over, { queue: [r] }), env);
      const seen = [];
      f.Game.expeditionMonsterHere = () => heard ? { id: 'beast4', tx: 7, ty: 1 } : null;
      f.Game.expeditionMonster = (vid, d, h, world) => seen.push(world ? 'monster' : 'coin-monster');
      f.Game.expeditionCache = () => seen.push('cache');
      f.Game.expeditionSign = () => seen.push('sign');
      f.Game.expeditionStranger = () => seen.push('stranger');
      f.Game.agencyTierCheck = () => seen.push('tier');
      f.Game.expeditionLeg('cand', 4, 4, false); // dist 6, on the sign node
      const tag = JSON.stringify({ env, over, r, heard });
      assert.deepStrictEqual(seen, [heard ? 'monster' : band(r)], tag);
      assert.strictEqual(f.draws.n, 1, tag);
      const st = stats(f.Game) || {};
      assert.ok(!('signWeightLegBoosts' in st) && !('seekDecayLegsSkipped' in st), tag + ' ' + JSON.stringify(st));
    }
});

ok('analyzer bars bite: wall primary/mechanism/cost/pilot', () => {
  const mk = (leg, i, over) => Object.assign({ seed: 251101 + i, leg,
    gameDays: 90, censusDays: 90, expectedDays: 90, sitDay: 90,
    endDay: 90, sat: true, won: true, lost: false, national: true,
    fullEver: false, wave4: true, wave5: true, facedEver: 1,
    starvation: 0, personDeaths: 4, monsterDeaths: 70,
    peopleCauses: {}, errors: 0, maxLivingVets: 1, vets2ever: false,
    killersAll: 1, livingAtSit: 1, defer5Days: 10,
    gate: { cls: 'A-unlocked', usableRows: 90, shortfall: -50,
      rawMax: 300, cappedMax: 300, rd5ShortDays: {}, capBindDays: 0,
      defer5Days: 10, atMax: { standing: { war: 0, diplomacy: 0, plenty: 0 } } },
    flags: { signweight: leg === 'treatment' ? '1' : null,
      seekcontact: leg === 'treatment' ? '1' : null,
      vetask: leg === 'treatment' ? '1' : null,
      vetpair: null, soleshort: '0', w5seek: null, deedparty: null,
      meetsupply: null, signscholar: null, firstcontact: null,
      holderbypass: null, askvoice: null, initstamp: null,
      capvoice: null, capvoicetruth: null, capspend: '0',
      fragilefloor: '0', chartercourt: '0', tradepeer: '0',
      signlaunch: '0', compwide: '0', holdersucc: '0', rangerstamp: '0',
      fragilesweep: '0', windowrestraint: '0', vetseek: '0',
      vettrick: '0', vetreengage: '0' },
    va: { asks: 0, voices: 0, launches: 0, trios: 0, blocks: 0,
      contacts: 0, standdowns: 0, gateW4: 0, gateTrick: 0,
      gateAvoid: 0, gateOther: 0 },
    seek: { signsNoted: 0, directed: 0, blind: 0, armorBlocks: 0,
      voices: 0 },
    sw: { legBoosts: 0, picks: 0, signSpecies: 0, trickKnown: 0,
      voices: 0 } }, over || {});
  const c = Array.from({ length: 16 }, (_, i) => mk('control', i));
  const arm = i => mk('treatment', i, {
    va: { asks: 1, voices: 1, launches: 1, trios: 1, blocks: 0,
      contacts: 1, standdowns: 0, gateW4: 2, gateTrick: 1,
      gateAvoid: 0, gateOther: 0 },
    seek: { signsNoted: 5, directed: 1, blind: 0, armorBlocks: 0,
      voices: 1 },
    sw: { legBoosts: 5, picks: 2, signSpecies: 2, trickKnown: 1,
      voices: 1 } });
  const tWin = Array.from({ length: 16 }, (_, i) => arm(i));
  assert.strictEqual(AN.judge(c, tWin, 16).verdict, 'GO-for-flip');
  // wall regression beyond -1 kills even with conversion
  const tWall = tWin.map((r, i) => i < 2
    ? Object.assign({}, r, { won: false, sat: false }) : r);
  const wall = AN.judge(c, tWall, 16);
  assert.strictEqual(wall.verdict, 'NO-GO');
  assert.strictEqual(wall.primary, false);
  // 248109 pattern: heavy contacts + lost, control fine
  const tHeavy = tWin.map((r, i) => i === 0
    ? Object.assign({}, r, { lost: true, won: false, sat: false,
        va: Object.assign({}, r.va, { contacts: 8 }) }) : r);
  const heavy = AN.judge(c, tHeavy, 16);
  assert.strictEqual(heavy.verdict, 'NO-GO');
  assert.strictEqual(heavy.conversionCost, false);
  assert.deepStrictEqual(heavy.heavyLost, [251101]);
  assert.strictEqual(AN.judge(c, tHeavy.slice(0, 8), 8).pilotKill, true);
  // control stack activity invalidates gate
  const cDirty = c.map((r, i) => i === 0
    ? Object.assign({}, r, { sw: Object.assign({}, r.sw, { picks: 1 }) })
    : r);
  assert.strictEqual(AN.judge(cDirty, tWin, 16).gate, false);
  // thin supply: launches < 3 pooled cannot flip
  const tThin = Array.from({ length: 16 }, (_, i) =>
    i < 2 ? arm(i) : mk('treatment', i));
  assert.strictEqual(AN.judge(c, tThin, 16).mechanism, false);
});
console.log(pass + '/' + pass + ' signflip proof green');
