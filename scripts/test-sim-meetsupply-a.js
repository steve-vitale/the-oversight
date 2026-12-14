// test-sim-meetsupply-a.js — proof for meeting supply for
// deed hunts (arm sim-meetsupply-a): perceived Producer sign
// store (place/source/day/kind, decay 14d), directed ranging
// on fresh sign, stale sign refused + voiced cold, empty
// return voiced, sign-ground Producer weight, MEETSUPPLY=0
// exact old (planted-sign broken control), MEETSUPPLY=1
// with W5SEEK=0 inert, no-sign exact old ranging, dead
// teller tells nobody, wave-4 sign refused, analyzer
// verdict fixtures incl. broken controls.
// Usage: SEED=777181 node scripts/test-sim-meetsupply-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'meetsupply-analyze-20261211'));
const DRV = require(path.join(__dirname, 'meetsupply-driver-20261211'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777181', 10);
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }

async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'meetsupply-proof' });
  await quietLog(async () => { await setupGame(Game); });
  return Game;
}
function arm(Game, vid) {
  const p = Game.getPerson(vid);
  p.items = (p.items || []).concat(['hunting_spear', 'bark_armor']);
  p.equipped = Object.assign({}, p.equipped,
    { melee: { itemId: 'hunting_spear' }, body: { itemId: 'bark_armor' } });
}
// Stage: armed w5seek holder + one old-eligible companion
// (ranger profile, trust 20, armed) at Haven; everyone else
// trust 0 so findCompanion can only pick the companion.
function stage(Game) {
  const v = Game.state.village;
  const holder = v.roster.find(x => x !== Game.villagerId &&
    Game.npcMaxDist(x) >= 1);
  const companion = v.roster.find(x => x !== holder && x !== Game.villagerId &&
    (Game.npcRangeProfile(x) === 'wanderer' || Game.npcRangeProfile(x) === 'explorer') &&
    Game.npcMaxDist(x) >= 1);
  assert.ok(holder && companion, 'holder+companion fixture');
  v.trust = v.trust || {};
  for (const vid of v.roster) v.trust[vid] = vid === companion ? 20 : 0;
  v.winPlan = v.winPlan || {};
  v.winPlan[holder] = { stage: 'party', target: null, needWave: 5, w5seek: true,
    node: null, party: [], sinceDay: 0, holdSinceDay: -1 };
  arm(Game, holder); arm(Game, companion);
  const says = [];
  Game.say = t => { if (typeof t === 'string') says.push(t); };
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  return { holder, companion, says, v, hx, hy, plan: v.winPlan[holder] };
}
function expedOf(Game, vid) {
  return ((((Game.state.village || {}).agency || {}).exped) || {})[vid] || null;
}
function plantSign(Game, v, source, ageDays, hx, hy) {
  const day = Game.state.scholar.day;
  const x = hx <= 4 ? hx + 3 : hx - 3;
  v.meetSigns = [{ mid: 'editor', x, y: hy, day: day - ageDays, source, kind: 'met' }];
  return v.meetSigns[0];
}

(async () => {
  ok('flags: W5SEEK=1 DEEDPARTY=0 both legs, MEETSUPPLY 0/1, substrate asserted', () => {
    DRV.setFlags('control');
    assert.strictEqual(process.env.W5SEEK, '1');
    assert.strictEqual(process.env.DEEDPARTY, '0');
    assert.strictEqual(process.env.MEETSUPPLY, '0');
    assert.strictEqual(process.env.DOORCHOICE, '1');
    assert.strictEqual(process.env.DOORPERSON, '1');
    for (const k of ['DOORVOICE', 'DOORREACT', 'WAITFULL', 'CAPFIRST'])
      assert.strictEqual(process.env[k], undefined, k);
    DRV.setFlags('armed');
    assert.strictEqual(process.env.MEETSUPPLY, '1');
    assert.strictEqual(process.env.DEEDPARTY, '0');
  });

  await aok('armed fresh sign: party ranges to sign node, stamp + truthful voice', async () => {
    process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1'; process.env.DEEDPARTY = '0';
    const Game = await fresh();
    const { holder, companion, says, v, hx, hy } = stage(Game);
    const sign = plantSign(Game, v, companion, 3, hx, hy);
    const r = Game.winPlanDepart(holder, hx, hy, false);
    assert.strictEqual(r, 'launch', 'launched');
    const ex = expedOf(Game, holder);
    assert.ok(ex && expedOf(Game, companion), 'party out');
    assert.strictEqual(ex.tx, sign.x); assert.strictEqual(ex.ty, sign.y);
    assert.ok(ex.meetSign && ex.meetSign.mid === 'editor' && ex.meetSign.source === companion);
    assert.ok(expedOf(Game, companion).meetSign, 'companion stamped');
    const st = v.winPlanStats;
    assert.strictEqual(st.meetDirectedLaunches, 1);
    assert.strictEqual(st.meetVoices, 1);
    const lines = says.filter(s => AN.MEET_DIRECTED_RE.test(s));
    assert.strictEqual(lines.length, 1, JSON.stringify(says));
    const srcName = Game.getPerson(companion).name.split(' ')[0];
    const dir = sign.x > hx ? 'east' : 'west';
    assert.ok(lines[0].includes(srcName), lines[0]);
    assert.ok(lines[0].includes(dir), lines[0]);
    assert.ok(lines[0].includes('3 days ago'), lines[0]);
    console.log('  directed:', lines[0]);
  });

  await aok('party stamp: w5seek companion aims a non-w5seek launcher party', async () => {
    process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1'; process.env.DEEDPARTY = '0';
    const Game = await fresh();
    const { holder, companion, says, v, hx, hy, plan } = stage(Game);
    // pilot v1 inert shape: launcher plan needWave 5 but not
    // w5seek-stamped; companion carries the stamp.
    plan.w5seek = false; plan.stage = 'hunt';
    v.winPlan[companion] = { stage: 'hunt', target: null, needWave: 5, w5seek: true,
      node: null, party: [holder], sinceDay: 0, holdSinceDay: -1 };
    const sign = plantSign(Game, v, companion, 2, hx, hy);
    assert.strictEqual(Game.winPlanMeetAim(holder, hx, hy), null, 'launcher alone no aim');
    const aim = Game.winPlanMeetAim(holder, hx, hy, [holder, companion]);
    assert.ok(aim && aim.sign && aim.sign.x === sign.x, 'party aim on sign');
    const r = Game.winPlanDepart(holder, hx, hy, false);
    assert.strictEqual(r, 'launch');
    assert.strictEqual(expedOf(Game, holder).tx, sign.x);
    assert.strictEqual(v.winPlanStats.meetDirectedLaunches, 1);
  });

  await aok('identity broken control: MEETSUPPLY=0 planted sign ignored, exact old', async () => {
    process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '0'; process.env.DEEDPARTY = '0';
    const Game = await fresh();
    const { holder, companion, says, v, hx, hy } = stage(Game);
    plantSign(Game, v, companion, 3, hx, hy);
    assert.strictEqual(Game.winPlanMeetAim(holder, hx, hy), null);
    const r = Game.winPlanDepart(holder, hx, hy, false);
    assert.strictEqual(r, 'launch');
    const ex = expedOf(Game, holder);
    assert.ok(ex && !ex.meetSign, 'no stamp');
    assert.ok(!(v.winPlanStats || {}).meetDirectedLaunches);
    assert.strictEqual(says.filter(s => AN.MEET_RE.test(s)).length, 0);
    // sign capture also off
    Game.winPlanNoteSighting('spoiler', companion, 'evaded', []);
    assert.strictEqual(v.meetSigns.length, 1, 'planted sign only, nothing noted');
    assert.ok(!(v.winPlanStats || {}).meetSignsNoted);
  });

  await aok('identity: MEETSUPPLY unset target/duration byte-identical to =0', async () => {
    const runs = [];
    for (const val of ['0', undefined]) {
      process.env.W5SEEK = '1'; process.env.DEEDPARTY = '0';
      if (val === undefined) delete process.env.MEETSUPPLY; else process.env.MEETSUPPLY = val;
      const Game = await fresh();
      const { holder, companion, v, hx, hy } = stage(Game);
      plantSign(Game, v, companion, 3, hx, hy);
      Game.winPlanDepart(holder, hx, hy, false);
      const ex = expedOf(Game, holder);
      runs.push({ tx: ex.tx, ty: ex.ty, duration: ex.duration, dist: ex.dist });
    }
    assert.deepStrictEqual(runs[0], runs[1]);
  });

  await aok('inert: MEETSUPPLY=1 with W5SEEK=0 — no aim, no capture', async () => {
    process.env.W5SEEK = '0'; process.env.MEETSUPPLY = '1';
    const Game = await fresh();
    const { holder, companion, v, hx, hy } = stage(Game);
    plantSign(Game, v, companion, 3, hx, hy);
    assert.strictEqual(Game.winPlanMeetAim(holder, hx, hy), null);
    Game.winPlanNoteSighting('spoiler', companion, 'evaded', []);
    assert.strictEqual(v.meetSigns.length, 1);
  });

  await aok('no sign armed: exact old ranging, no stamp, no meet voice', async () => {
    process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1';
    const Game = await fresh();
    const { holder, says, v, hx, hy } = stage(Game);
    assert.strictEqual(Game.winPlanMeetAim(holder, hx, hy), null);
    const r = Game.winPlanDepart(holder, hx, hy, false);
    assert.strictEqual(r, 'launch');
    assert.ok(!expedOf(Game, holder).meetSign);
    assert.ok(!(v.winPlanStats || {}).meetDirectedLaunches);
    assert.strictEqual(says.filter(s => AN.MEET_RE.test(s)).length, 0);
  });

  await aok('stale sign: refused for ranging, voiced gone cold truthfully', async () => {
    process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1';
    const Game = await fresh();
    const { holder, companion, says, v, hx, hy } = stage(Game);
    plantSign(Game, v, companion, 20, hx, hy);
    const aim = Game.winPlanMeetAim(holder, hx, hy);
    assert.ok(aim && aim.stale && !aim.sign, 'stale aim');
    const r = Game.winPlanDepart(holder, hx, hy, false);
    assert.strictEqual(r, 'launch');
    assert.ok(!expedOf(Game, holder).meetSign, 'no stamp on stale');
    assert.strictEqual(v.winPlanStats.meetStaleVoices, 1);
    assert.ok(!v.winPlanStats.meetDirectedLaunches);
    const lines = says.filter(s => /gone cold|Too old to walk/.test(s));
    assert.strictEqual(lines.length, 1, JSON.stringify(says));
    assert.ok(lines[0].includes('20 days ago'), lines[0]);
    console.log('  stale:', lines[0]);
  });

  await aok('sign capture: perceived w5 contact noted with place/source; refusals hold', async () => {
    process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1';
    const Game = await fresh();
    const { companion, v } = stage(Game);
    Game.winPlanNoteSighting('editor', companion, 'evaded', []);
    assert.strictEqual((v.meetSigns || []).length, 1);
    const sg = v.meetSigns[0];
    const node = Game.npcNode(companion);
    assert.strictEqual(sg.source, companion);
    assert.strictEqual(sg.x, node.nx); assert.strictEqual(sg.y, node.ny);
    assert.strictEqual(sg.kind, 'evaded');
    assert.strictEqual(v.winPlanStats.meetSignsNoted, 1);
    // wave-4 species refused
    const w4 = Game.data.monsters.find(m => m.wave === 4);
    Game.winPlanNoteSighting(w4.id, companion, 'met', []);
    assert.strictEqual(v.meetSigns.length, 1, 'wave-4 refused');
    // dead teller alone tells nobody
    const dead = v.roster.find(x => x !== companion && x !== Game.villagerId);
    Game.getPerson(dead).dead = true;
    Game.winPlanNoteSighting('spoiler', dead, 'met', []);
    assert.strictEqual(v.meetSigns.length, 1, 'dead solo refused');
    // dead teller with living ally: ally tells it
    Game.winPlanNoteSighting('spoiler', dead, 'met', [companion]);
    assert.strictEqual(v.meetSigns.length, 2, 'ally tells');
    assert.strictEqual(v.meetSigns[1].source, companion);
  });

  await aok('empty return voiced once; met party never claims empty', async () => {
    process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1';
    const Game = await fresh();
    const { holder, companion, says, v, hx, hy } = stage(Game);
    plantSign(Game, v, companion, 2, hx, hy);
    Game.winPlanDepart(holder, hx, hy, false);
    const ex = expedOf(Game, holder);
    assert.ok(ex.meetSign);
    Game.state.scholar.day += 3; // return days later; shared voice stamp is per-day
    Game.expeditionReturn(holder, false);
    const lines = says.filter(s => /empty-handed|walked the sign/.test(s));
    assert.strictEqual(lines.length, 1, JSON.stringify(says));
    assert.strictEqual(v.winPlanStats.meetEmptyReturns, 1);
    console.log('  empty:', lines[0]);
    // metW5 party: silent
    const Game2 = await fresh();
    const s2 = stage(Game2);
    plantSign(Game2, s2.v, s2.companion, 2, s2.hx, s2.hy);
    Game2.winPlanDepart(s2.holder, s2.hx, s2.hy, false);
    expedOf(Game2, s2.holder).meetSign.metW5 = true;
    Game2.expeditionReturn(s2.holder, false);
    assert.strictEqual(s2.says.filter(s => /empty-handed|walked the sign/.test(s)).length, 0);
  });

  await aok('sign ground: encounter pick weighted to Producers', async () => {
    process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1';
    const Game = await fresh();
    const { holder, companion, v, hx, hy } = stage(Game);
    const sign = plantSign(Game, v, companion, 1, hx, hy);
    Game.winPlanDepart(holder, hx, hy, false);
    // stand the holder on sign ground; count w5 meetings
    let w5 = 0, calls = 0;
    const origFF = Game.fieldFight;
    Game.fieldFight = function (vid, mdef) {
      calls++;
      if (mdef && (mdef.wave | 0) === 5) w5++;
      return { outcome: 'vFlee' };
    };
    Game.unlockedWave = () => 5; // stage wave-5 released, as in the deed window
    try { Game.npcSetNode(holder, sign.x, sign.y); Game.npcSetNode(companion, sign.x, sign.y); } catch (e) {}
    const ex = expedOf(Game, holder);
    for (let i = 0; i < 40; i++) {
      // restore expedition record + health each leg
      const st = Game.agencyState();
      st.exped[holder] = ex;
      if (v.health) v.health[holder] = 100;
      Game.getPerson(holder).dead = false;
      const plan = v.winPlan[holder];
      plan.stage = 'hunt'; plan.party = [companion]; plan.w5seek = true; plan.needWave = 5;
      Game.expeditionMonster(holder, 3, false);
    }
    Game.fieldFight = origFF;
    const st2 = v.winPlanStats;
    console.log('  sign-ground calls', calls, 'w5', w5, 'groundPicks', st2.meetSignGroundPicks || 0);
    assert.ok((st2.meetSignGroundPicks || 0) >= 5, 'bias fired');
    assert.ok(w5 >= 10, 'w5 meetings weighted well above pool share, got ' + w5 + '/' + calls);
  });

  ok('analyzer verdict fixtures: GO shape passes, faced-flat broken control NO-GO', () => {
    const row = (over) => Object.assign({
      nationalEver: true, regionalEver: true, lesserEver: true, fullEver: false,
      satEver: true, seatKind: 'lesser', won: true, maxWave: 5, gameDays: 90,
      villageLost: false, vpDeaths: 5, starv: 0, deaths: 80, errors: 0,
      path: 'beloved', primary: 'x', subflags: [],
      seek: { eligible: true, holderDays: 10, w5seekHolderDays: 10, partyStageDays: 5,
        huntStageDays: 5, directed: 2, incidental: 0, launches: 10, facedEnd: 1,
        voice: [], gateSeek: 0, gateW5seek: 0, gateAvoid: 0, ask: [], meetVoice: [],
        meetMaxPerDay: 0, signsEver: 0, meetSignsNoted: 0, meetDirected: 0,
        meetVoices: 0, meetStaleVoices: 0, meetSignGroundPicks: 0,
        meetEmptyReturns: 0, dpLaunches: 0 },
    }, over || {});
    const control = Array.from({ length: 8 }, () => row());
    const armedRow = () => { const r = row(); r.seek = Object.assign({}, r.seek, {
      facedEnd: 2, meetDirected: 1, meetSignsNoted: 1, signsEver: 1, meetVoices: 1,
      meetSignGroundPicks: 2, meetVoice: [{ day: 70, line: 'Producer country', directed: true }],
      meetMaxPerDay: 1 }); return r; };
    const armed = Array.from({ length: 8 }, armedRow);
    // faced pooled 16 vs 8 (+8>=+2), deedMet 8 vs 0 (+8>=+1)
    const v = AN.verdict(control, armed);
    assert.strictEqual(v.go, true, JSON.stringify({ gate: v.gate, primary: v.primaryFaced,
      mech: v.mechanism, voice: v.voice, id: v.identity, guard: v.guardrails }));
    const flat = Array.from({ length: 8 }, () => { const r = armedRow(); r.seek.facedEnd = 1; return r; });
    const v2 = AN.verdict(control, flat);
    assert.strictEqual(v2.primaryFaced, false);
    assert.strictEqual(v2.go, false);
    const p = AN.pilotGate(control, armed);
    assert.strictEqual(p.extend, true);
  });

  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
