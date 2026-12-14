// test-sim-signscholar-a.js — proof for scholar-perceived
// Producer sign + first-person voice (arm
// sim-signscholar-a), layered on MEETSUPPLY=1+W5SEEK=1:
// scholar contact noted at map place only if scholar
// survived (tbEnd), dead/lost scholar tells nobody,
// Haven-tile scholar sign counted + never stale-voiced,
// first-person directed/stale voice when source==speaker,
// SIGNSCHOLAR=0 exact old incl. planted scholar/self-source
// broken controls, unset/=0 byte-identical, layer-missing
// inert, analyzer verdict fixtures incl. broken controls.
// Usage: SEED=777185 node scripts/test-sim-signscholar-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'signscholar-analyze-20261211'));
const DRV = require(path.join(__dirname, 'signscholar-driver-20261211'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777185', 10);
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }

async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'signscholar-proof' });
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
  ok('flags: W5SEEK=1 MEETSUPPLY=1 DEEDPARTY=0 both legs, SIGNSCHOLAR 0/1, substrate asserted', () => {
    DRV.setFlags('control');
    assert.strictEqual(process.env.W5SEEK, '1');
    assert.strictEqual(process.env.DEEDPARTY, '0');
    assert.strictEqual(process.env.MEETSUPPLY, '1');
    assert.strictEqual(process.env.SIGNSCHOLAR, '0');
    assert.strictEqual(process.env.DOORCHOICE, '1');
    assert.strictEqual(process.env.DOORPERSON, '1');
    for (const k of ['DOORVOICE', 'DOORREACT', 'WAITFULL', 'CAPFIRST'])
      assert.strictEqual(process.env[k], undefined, k);
    DRV.setFlags('armed');
    assert.strictEqual(process.env.MEETSUPPLY, '1');
    assert.strictEqual(process.env.SIGNSCHOLAR, '1');
    assert.strictEqual(process.env.DEEDPARTY, '0');
  });

  await aok('armed fresh sign: party ranges to sign node, stamp + truthful voice', async () => {
    process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1'; process.env.SIGNSCHOLAR = '1'; process.env.DEEDPARTY = '0';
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
    process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1'; process.env.SIGNSCHOLAR = '1'; process.env.DEEDPARTY = '0';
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

  await aok('identity broken control: SIGNSCHOLAR=0 planted scholar/self-source sign = exact old meetsupply', async () => {
    process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1'; process.env.SIGNSCHOLAR = '0'; process.env.DEEDPARTY = '0';
    const Game = await fresh();
    const { holder, companion, says, v, hx, hy } = stage(Game);
    // planted self-source sign: old third-person voice, no first-person stat
    plantSign(Game, v, holder, 3, hx, hy);
    assert.strictEqual(Game.winPlanDepart(holder, hx, hy, false), 'launch');
    const lines = says.filter(x => AN.MEET_DIRECTED_RE.test(x));
    assert.strictEqual(lines.length, 1, JSON.stringify(says));
    assert.ok(!/\bI (met|saw|slipped past|brought word)\b/.test(lines[0]), lines[0]);
    assert.ok(!(v.winPlanStats || {}).meetFirstPersonVoices);
    assert.ok(!(v.winPlanStats || {}).meetDirectedDeedUnmet, 'no new stats off');
    console.log('  old-voice:', lines[0]);
    // scholar contact capture off (direct note + pending path shape)
    const before = v.meetSigns.length;
    Game.winPlanNoteSighting('spoiler', Game.villagerId, 'met', []);
    assert.strictEqual(v.meetSigns.length, before, 'scholar sign refused off');
    assert.ok(!(v.winPlanStats || {}).scholarSignsNoted);
  });

  await aok('identity: SIGNSCHOLAR unset target/duration/voice byte-identical to =0', async () => {
    const runs = [];
    for (const val of ['0', undefined]) {
      process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1'; process.env.DEEDPARTY = '0';
      if (val === undefined) delete process.env.SIGNSCHOLAR; else process.env.SIGNSCHOLAR = val;
      const Game = await fresh();
      const { holder, companion, says, v, hx, hy } = stage(Game);
      plantSign(Game, v, holder, 3, hx, hy);
      Game.winPlanDepart(holder, hx, hy, false);
      const ex = expedOf(Game, holder);
      runs.push({ tx: ex.tx, ty: ex.ty, duration: ex.duration, dist: ex.dist,
        lines: says.filter(x => AN.MEET_RE.test(x)) });
    }
    assert.deepStrictEqual(runs[0], runs[1]);
  });

  await aok('inert: SIGNSCHOLAR=1 with MEETSUPPLY=0 or W5SEEK=0 — no scholar capture, no first-person', async () => {
    for (const [w5, meet] of [['1', '0'], ['0', '1']]) {
      process.env.W5SEEK = w5; process.env.MEETSUPPLY = meet; process.env.SIGNSCHOLAR = '1';
      const Game = await fresh();
      const { holder, says, v, hx, hy } = stage(Game);
      plantSign(Game, v, holder, 3, hx, hy);
      Game.winPlanNoteSighting('spoiler', Game.villagerId, 'met', []);
      assert.strictEqual(v.meetSigns.length, 1, 'planted only w5=' + w5 + ' meet=' + meet);
      assert.ok(!(v.winPlanStats || {}).scholarSignsNoted);
    }
  });

  await aok('no sign armed: exact old ranging, no stamp, no meet voice', async () => {
    process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1'; process.env.SIGNSCHOLAR = '1';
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
    process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1'; process.env.SIGNSCHOLAR = '1';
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
    process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1'; process.env.SIGNSCHOLAR = '1';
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
    process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1'; process.env.SIGNSCHOLAR = '1';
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
    process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1'; process.env.SIGNSCHOLAR = '1';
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

  await aok('scholar capture: survived contact noted at map place; lost/dead scholar tells nobody', async () => {
    process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1'; process.env.SIGNSCHOLAR = '1'; process.env.DEEDPARTY = '0';
    const Game = await fresh();
    const { v, hx, hy } = stage(Game);
    // scholar perceives a Producer east of Haven (map node, not npcNode)
    Game.map.px = hx <= 4 ? hx + 3 : hx - 3; Game.map.py = hy;
    Game.winPlanNoteSighting('editor', Game.villagerId, 'met', []);
    assert.strictEqual((v.meetSigns || []).length, 1);
    const sg = v.meetSigns[0];
    assert.strictEqual(sg.source, Game.villagerId);
    assert.strictEqual(sg.scholar, true);
    assert.strictEqual(sg.x, Game.map.px); assert.strictEqual(sg.y, hy);
    assert.strictEqual(v.winPlanStats.scholarSignsNoted, 1);
    assert.ok(!v.winPlanStats.scholarHavenSigns);
    // pending path: startCombat stash + tbEnd('lost') notes nothing;
    // tbEnd('fled') with same scholar alive notes it.
    const Game2 = await fresh();
    const s2 = stage(Game2);
    Game2.map.px = s2.hx <= 4 ? s2.hx + 2 : s2.hx - 2; Game2.map.py = s2.hy;
    s2.v._signScholarPending = { mid: 'spoiler', x: Game2.map.px, y: s2.hy,
      day: Game2.state.scholar.day, scholarId: Game2.villagerId };
    Game2.tbfight = { over: false, fighters: [] };
    try { Game2.tbEnd('lost'); } catch (e) {}
    assert.strictEqual((s2.v.meetSigns || []).length, 0, 'lost scholar tells nobody');
    assert.ok(!s2.v._signScholarPending, 'pending cleared');
    s2.v._signScholarPending = { mid: 'spoiler', x: Game2.map.px, y: s2.hy,
      day: Game2.state.scholar.day, scholarId: Game2.villagerId };
    Game2.tbfight = { over: false, fighters: [] };
    try { Game2.tbEnd('fled'); } catch (e) {}
    assert.strictEqual((s2.v.meetSigns || []).length, 1, 'fled scholar tells');
    assert.strictEqual(s2.v.meetSigns[0].scholar, true);
    // dead scholar direct note refused, no ally substitution
    const Game3 = await fresh();
    const s3 = stage(Game3);
    Game3.getPerson(Game3.villagerId).dead = true;
    Game3.winPlanNoteSighting('editor', Game3.villagerId, 'met', [s3.companion]);
    assert.strictEqual((s3.v.meetSigns || []).length, 0, 'dead scholar, ally does not tell it');
  });

  await aok('Haven-tile scholar sign: counted, unusable, never stale-voiced', async () => {
    process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1'; process.env.SIGNSCHOLAR = '1'; process.env.DEEDPARTY = '0';
    const Game = await fresh();
    const { holder, says, v, hx, hy } = stage(Game);
    Game.map.px = hx; Game.map.py = hy;
    Game.winPlanNoteSighting('editor', Game.villagerId, 'met', []);
    assert.strictEqual(v.winPlanStats.scholarSignsNoted, 1);
    assert.strictEqual(v.winPlanStats.scholarHavenSigns, 1);
    assert.strictEqual(Game.winPlanMeetAim(holder, hx, hy), null, 'no aim, no stale pick');
    assert.strictEqual(Game.winPlanDepart(holder, hx, hy, false), 'launch');
    assert.ok(!expedOf(Game, holder).meetSign);
    assert.strictEqual(says.filter(x => /gone cold|Too old to walk/.test(x)).length, 0);
  });

  await aok('first-person voice: source==speaker directed + stale; other source unchanged', async () => {
    process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1'; process.env.SIGNSCHOLAR = '1'; process.env.DEEDPARTY = '0';
    const Game = await fresh();
    const { holder, says, v, hx, hy } = stage(Game);
    plantSign(Game, v, holder, 3, hx, hy);
    assert.strictEqual(Game.winPlanDepart(holder, hx, hy, false), 'launch');
    const lines = says.filter(x => AN.MEET_DIRECTED_RE.test(x));
    assert.strictEqual(lines.length, 1, JSON.stringify(says));
    assert.ok(/\bI (met|saw|slipped past|brought word)\b/.test(lines[0]), lines[0]);
    assert.ok(!AN.SELF_THIRD_RE.test(lines[0]), lines[0]);
    assert.strictEqual(v.winPlanStats.meetFirstPersonVoices, 1);
    assert.strictEqual(v.winPlanStats.meetDirectedDeedUnmet, 1, 'deed unmet at launch');
    console.log('  first-person:', lines[0]);
    const Game2 = await fresh();
    const s2 = stage(Game2);
    plantSign(Game2, s2.v, s2.holder, 20, s2.hx, s2.hy);
    assert.strictEqual(Game2.winPlanDepart(s2.holder, s2.hx, s2.hy, false), 'launch');
    const slines = s2.says.filter(x => /gone cold|Too old to walk/.test(x));
    assert.strictEqual(slines.length, 1, JSON.stringify(s2.says));
    assert.ok(/My sign of|sign we have is mine/.test(slines[0]), slines[0]);
    assert.strictEqual(s2.v.winPlanStats.meetFirstPersonVoices, 1);
    console.log('  first-person stale:', slines[0]);
  });


  ok('analyzer verdict fixtures: GO shape passes, deed-flat + mechanism-flat broken controls NO-GO', () => {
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
        meetEmptyReturns: 0, scholarSignsNoted: 0, scholarHavenSigns: 0,
        meetDirectedScholarSign: 0, meetDirectedDeedUnmet: 0,
        meetFirstPersonVoices: 0, selfThirdLines: 0, dpLaunches: 0 },
    }, over || {});
    const control = Array.from({ length: 8 }, () => row());
    const armedRow = () => { const r = row(); r.seek = Object.assign({}, r.seek, {
      facedEnd: 2, meetDirected: 1, meetSignsNoted: 1, signsEver: 1, meetVoices: 1,
      meetSignGroundPicks: 2, scholarSignsNoted: 1, meetDirectedDeedUnmet: 1,
      meetVoice: [{ day: 70, line: 'Producer country', directed: true }],
      meetMaxPerDay: 1 }); return r; };
    const armed = Array.from({ length: 8 }, armedRow);
    // deedMet 8 vs 0 (+8>=+1 pilot), directed-unmet 8, directed seeds 8/8, scholar signs 8
    const v = AN.verdict(control, armed);
    assert.strictEqual(v.go, true, JSON.stringify({ gate: v.gate, primary: v.primaryFaced,
      mech: v.mechanism, voice: v.voice, id: v.identity, guard: v.guardrails }));
    const flat = Array.from({ length: 8 }, () => { const r = armedRow(); r.seek.facedEnd = 1; return r; });
    const v2 = AN.verdict(control, flat);
    assert.strictEqual(v2.primaryFaced, false);
    assert.strictEqual(v2.go, false);
    const noMech = Array.from({ length: 8 }, () => { const r = armedRow(); r.seek.meetDirectedDeedUnmet = 0; return r; });
    assert.strictEqual(AN.verdict(control, noMech).mechanism, false);
    assert.strictEqual(AN.verdict(control, noMech).go, false);
    const p = AN.pilotGate(control, armed);
    assert.strictEqual(p.extend, true);
  });

  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
