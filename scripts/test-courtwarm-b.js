// test-courtwarm-b.js — proof for COURTWARM opinion-
// supply courtship (arm sim-courtwarm-b). Prereg:
// evidence/2026-12-12/sim-courtwarm-b-prereg.md.
// Stub fixtures + broken controls + real-engine staged
// fixture (study moves opinion) + unset/=0 equivalence
// (TRADEPEER=1 CHARTERCOURT=1 both) probe seed 254999.
// Usage: node scripts/test-courtwarm-b.js
'use strict';
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');

if (process.env.CW_EQUIV) {
  (async () => {
    const { loadGame, setupGame, runDays, quietLog } =
      require(path.join(__dirname, 'sim-harness'));
    const DRV = require(path.join(__dirname, 'courtwarm-b-driver'));
    const { competent } = require(path.join(__dirname, 'policies', 'competent'));
    DRV.setFlags('control'); // TRADEPEER=1 CHARTERCOURT=1, COURTWARM absent
    if (process.env.CW_EQUIV === '0') process.env.COURTWARM = '0';
    else delete process.env.COURTWARM;
    const { Game } = await loadGame({ seed: 254999, mode: 'proof-courtwarm-b', fullTelemetry: false });
    await setupGame(Game);
    let ctxRef = null;
    const wrapped = Object.assign({}, competent, {
      daily: function (Gm, ctx) { ctxRef = ctx; return competent.daily(Gm, ctx); },
    });
    let result = null;
    await quietLog(async () => {
      result = await runDays(Game, wrapped, { days: 60, sampleEvery: 30 });
    });
    const st = Game.state || {};
    let rank = null; try { rank = Game.scaleRank(); } catch (e) {}
    const summary = {
      days: result.days, gameDays: (st.scholar || {}).day,
      endReason: result.endReason, won: !!Game.won,
      lost: !!Game.villageLost, rank,
      maxWave: result.maxWaveUnlocked || 1,
      deaths: (((result || {}).samples || {}).deaths || [])
        .map(d => [d.day, d.kind, d.cause].join(':')),
      proposals: ctxRef ? (ctxRef.tradePeerProposals || 0) : null,
      cwChecks: ctxRef ? (ctxRef.courtWarmChecks || 0) : null,
      bonds: Game._peerLinks ? Game._peerLinks('trade').length : null,
      roster: (((st.village || {}).roster) || []).length,
      opinions: (st.otherVillages || []).map(o => o.id + ':' + (o.opinion || 0)),
    };
    process.stdout.write(JSON.stringify(summary) + '\n');
  })().catch(e => { console.error(e.stack); process.exit(1); });
} else {
  const POL = require(path.join(__dirname, 'policies', 'competent'));
  let pass = 0;
  function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }

  function stubGame(opts) {
    opts = opts || {};
    const calls = [];
    const ovs = opts.peers || [
      { id: 'near', name: 'Near', x: 5, y: 4, opinion: 0, trust: 0, pantryKcal: 1000 },
      { id: 'far', name: 'Far', x: 7, y: 1, opinion: 0, trust: 0, pantryKcal: 1000 },
      { id: 'warm', name: 'Warm', x: 4, y: 7, opinion: 6, trust: 0, pantryKcal: 1000 }];
    const st = {
      scholar: { day: opts.day != null ? opts.day : 10, kcal: 2000,
        hydration: 80, hp: 100, maxHp: 100,
        exiled: !!opts.exiled, joinedVillage: opts.joined || null },
      village: { px: 4, py: 4 },
      pendingCounter: opts.pendingCounter || null,
      otherVillages: ovs,
    };
    const g = { calls, state: st, map: { px: 4, py: 4 },
      over: !!opts.over, won: !!opts.won, villageLost: !!opts.lost,
      scaleRank: () => opts.rank || 'village',
      hierarchyState: () => [],
      _peerLinks: () => new Array(opts.bonds || 0).fill({}),
      ladderCapstoneDelivered: () => opts.delivered || null,
      knowsVillage: (ov) => (opts.known || ovs.map(o => o.id)).includes(ov.id),
      playerKnowerId: () => 'player',
      linkWith: (id) => (opts.linked || []).includes(id) ? { kind: 'lead' } : null,
      travelTargets: () => [{ x: g.map.px + 1, y: g.map.py },
        { x: g.map.px - 1, y: g.map.py }, { x: g.map.px, y: g.map.py + 1 },
        { x: g.map.px, y: g.map.py - 1 }]
        .filter(t => t.x >= 0 && t.x <= 8 && t.y >= 0 && t.y <= 8),
      travelTo: (x, y) => { g.map.px = x; g.map.py = y; calls.push(['travel', x, y]); },
      villageTalk: (id) => { calls.push(['talk', id]);
        const ov = ovs.find(o => o.id === id); ov.trust = (ov.trust || 0) + 12; return true; },
      playerPackKcal: () => opts.pack != null ? opts.pack : 0,
      villageShareFood: (id, o) => { calls.push(['share', id, o.giftKcal]);
        const ov = ovs.find(x => x.id === id); ov.pantryKcal += o.giftKcal;
        ov.trust += 10; return true; },
      studyVillageCodex: (id) => { calls.push(['study', id]);
        const ov = ovs.find(o => o.id === id);
        ov._codexOpinionGiven = true; ov.opinion = (ov.opinion || 0) + 3;
        return 'You study ' + ov.name; },
    };
    return g;
  }
  function arm(v) {
    process.env.TRADEPEER = '1'; process.env.CHARTERCOURT = '1';
    if (v === undefined) delete process.env.COURTWARM;
    else process.env.COURTWARM = v;
  }

  ok('gate: COURTWARM unset OFF, =0 OFF, =1 ON; caps frozen', () => {
    arm(undefined); assert.strictEqual(POL.courtWarmOn(), false);
    arm('0'); assert.strictEqual(POL.courtWarmOn(), false);
    arm('1'); assert.strictEqual(POL.courtWarmOn(), true);
    assert.strictEqual(POL.COURTWARM_MAX_TRIPS, 3);
    assert.strictEqual(POL.COURTWARM_MAX_ATTEMPTS, 6);
    assert.strictEqual(POL.COURTWARM_SHARE_KCAL, 700);
  });
  ok('off: zero reads/writes (broken control)', () => {
    for (const v of [undefined, '0']) {
      arm(v);
      const g = stubGame(); const ctx = {};
      assert.strictEqual(POL.courtWarmVerb(g, ctx), null);
      assert.deepStrictEqual(ctx, {});
      assert.strictEqual(g.calls.length, 0);
    }
  });
  ok('target: warmest known unlinked first, then farthest', () => {
    arm('1');
    const g = stubGame();
    assert.strictEqual(POL.courtWarmTarget(g, {}).id, 'warm');
    const g2 = stubGame({ peers: [
      { id: 'near', name: 'Near', x: 5, y: 4, opinion: 0, trust: 0 },
      { id: 'far', name: 'Far', x: 7, y: 1, opinion: 0, trust: 0 }] });
    assert.strictEqual(POL.courtWarmTarget(g2, {}).id, 'far');
  });
  ok('perception: unknown/linked/warm-enough/studied refused', () => {
    arm('1');
    for (const opts of [
      { known: [] },
      { linked: ['near', 'far', 'warm'] },
      { peers: [{ id: 'a', name: 'A', x: 5, y: 4, opinion: 10, trust: 0 }] },
      { peers: [{ id: 'a', name: 'A', x: 5, y: 4, opinion: -11, trust: 0 }] },
      { peers: [{ id: 'a', name: 'A', x: 5, y: 4, opinion: 0, trust: 0, _codexOpinionGiven: true }] },
    ]) {
      const g = stubGame(opts); const ctx = {};
      assert.strictEqual(POL.courtWarmVerb(g, ctx), 0, JSON.stringify(opts));
      assert.strictEqual(g.calls.length, 0);
    }
  });
  ok('trip: walk+talk+study, opinion +3, home again, caps logged', () => {
    arm('1');
    const g = stubGame(); const ctx = {};
    const e = POL.courtWarmVerb(g, ctx);
    assert.strictEqual(e.id, 'warm');
    assert.strictEqual(e.arrived, true);
    assert.strictEqual(e.talked, true);
    assert.strictEqual(e.studied, true);
    assert.strictEqual(e.opinionBefore, 6);
    assert.strictEqual(e.opinionAfter, 9);
    assert.strictEqual(e.giftKcal, 0); // pack empty: no share
    assert.strictEqual(ctx.courtWarmTrips, 1);
    assert.deepStrictEqual([g.map.px, g.map.py], [4, 4]); // home
    // spacing: next dawn no new trip
    g.state.scholar.day = 11;
    assert.strictEqual(POL.courtWarmVerb(g, ctx), 0);
    // after spacing, next target is far (opinion tie, farthest)
    g.state.scholar.day = 17;
    const e2 = POL.courtWarmVerb(g, ctx);
    assert.strictEqual(e2.id, 'far');
    assert.strictEqual(e2.opinionAfter, 3);
  });
  ok('share only from a pack that can spare it, capped 700', () => {
    arm('1');
    const g = stubGame({ pack: 2000 }); const ctx = {};
    const e = POL.courtWarmVerb(g, ctx);
    assert.strictEqual(e.giftKcal, 700);
    assert.strictEqual(ctx.courtWarmGiftKcal, 700);
    const g2 = stubGame({ pack: 1399 });
    assert.strictEqual(POL.courtWarmVerb(g2, {}).giftKcal, 0);
  });
  ok('gates: national/day/hunger/counter/bonds refused', () => {
    arm('1');
    for (const opts of [{ rank: 'national' }, { day: 3 },
      { pendingCounter: { targetId: 'x' } }, { bonds: 3 },
      { exiled: true }, { over: true }]) {
      const g = stubGame(opts);
      assert.strictEqual(POL.courtWarmVerb(g, {}), 0, JSON.stringify(opts));
      assert.strictEqual(g.calls.length, 0);
    }
    const g = stubGame(); g.state.scholar.kcal = 100;
    assert.strictEqual(POL.courtWarmVerb(g, {}), 0);
    assert.strictEqual(g.calls.length, 0);
  });

  (async () => {
    // Real-engine staged fixture: scholar at a known
    // fire on day 10, fed/watered; the verb must talk,
    // earn trust>=10, study, and opinion must move +3
    // through the game's own studyVillageCodex wrap.
    const { loadGame, setupGame, quietLog } =
      require(path.join(__dirname, 'sim-harness'));
    const DRV = require(path.join(__dirname, 'courtwarm-b-driver'));
    DRV.setFlags('treatment');
    const { Game } = await loadGame({ seed: 254999, mode: 'proof-courtwarm-fixture', fullTelemetry: false });
    await setupGame(Game);
    const ov = (Game.state.otherVillages || [])[0];
    assert.ok(ov, 'fixture village exists');
    ov.generated = true; // visited: perception surface
    Game.state.scholar.day = 10;
    Game.state.scholar.kcal = 2500;
    Game.state.scholar.hydration = 80;
    Game.map.px = ov.x; Game.map.py = ov.y;
    const before = ov.opinion || 0;
    let entry = null;
    await quietLog(async () => { entry = POL.courtWarmVerb(Game, {}); });
    assert.ok(entry && entry.arrived, 'arrived: ' + JSON.stringify(entry));
    assert.strictEqual(entry.talked, true);
    assert.ok(entry.trustAfter >= 10, 'trust ' + entry.trustAfter);
    assert.strictEqual(entry.studied, true);
    assert.strictEqual((ov.opinion || 0) - before, 3);
    pass++; console.log('ok ' + pass + ' - real fixture: talk->trust>=10->study, opinion +3 via engine');

    // Off identity: unset vs =0 byte-identical summary.
    const run = (v) => execFileSync(process.execPath, [__filename],
      { env: Object.assign({}, process.env, { CW_EQUIV: v }),
        encoding: 'utf8', timeout: 600000 }).trim();
    const a = run('unset'), b = run('0');
    assert.strictEqual(a, b);
    assert.strictEqual(JSON.parse(a).cwChecks, 0);
    pass++; console.log('ok ' + pass + ' - unset == =0 identity (probe 254999 60d)');
    console.log('PASS ' + pass + '/' + pass);
  })().catch(e => { console.error(e.stack); process.exit(1); });
}
