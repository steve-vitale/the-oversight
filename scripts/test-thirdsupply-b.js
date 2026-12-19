// test-thirdsupply-b.js — proof for THIRDSUPPLY court
// detour (arm sim-thirdsupply-b). Prereg:
// evidence/2026-12-19/sim-thirdsupply-b-prereg.md.
// Effect-first: staged perceived cold candidate behind
// a refused hop — THIRDSUPPLY=1 detours and arrives
// (talk/study fire, detourSteps logged); absent/=0
// does not arrive, no detour fields; unknown fire
// never targeted; detour does not leak to non-court
// walkTo; prior SHAPECOMMIT modes exact; absent vs =0
// deep identity on a full seed run (AB+commit on).
// Usage: node scripts/test-thirdsupply-b.js
'use strict';
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');

if (process.env.TS_EQUIV) {
  (async () => {
    const { loadGame, setupGame, runDays, quietLog } =
      require(path.join(__dirname, 'sim-harness'));
    const DRV = require(path.join(__dirname, 'thirdsupply-b-driver'));
    const { competent } = require(path.join(__dirname, 'policies', 'competent'));
    DRV.setFlags('control'); // AB + commit, THIRDSUPPLY absent
    if (process.env.TS_EQUIV === '0') process.env.THIRDSUPPLY = '0';
    else delete process.env.THIRDSUPPLY; // absent
    const { Game } = await loadGame({ seed: 288999, mode: 'proof-thirdsupply-b', fullTelemetry: false });
    await setupGame(Game);
    let ctxRef = null;
    const wrapped = Object.assign({}, competent, {
      daily: function (Gm, ctx) { ctxRef = ctx; return competent.daily(Gm, ctx); },
    });
    let result = null;
    await quietLog(async () => {
      result = await runDays(Game, wrapped, { days: 90, sampleEvery: 30 });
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
      proposalLog: ctxRef ? (ctxRef.tradePeerLog || []) : null,
      cwTrips: ctxRef ? (ctxRef.courtWarmTrips || 0) : null,
      cwAttempts: ctxRef ? (ctxRef.courtWarmAttempts || 0) : null,
      cwLog: ctxRef ? (ctxRef.courtWarmLog || []) : null,
      detours: ctxRef && ctxRef.thirdSupplyDetours != null
        ? ctxRef.thirdSupplyDetours : null,
      restraint: ctxRef ? (ctxRef.leadRestraintDeclines || 0) : null,
      restraintLog: ctxRef ? (ctxRef.leadRestraintLog || []) : null,
      shapeLog: ctxRef ? (ctxRef.shapeCommitLog || []) : null,
      bonds: Game._peerLinks ? Game._peerLinks('trade').length : null,
      links: Game.hierarchyState ? Game.hierarchyState()
        .map(l => [l.primary, l.subordinate, l.kind, l.status].join(':')).sort() : null,
      roster: (((st.village || {}).roster) || []).length,
      opinions: (st.otherVillages || []).map(o => o.id + ':' + (o.opinion || 0)),
    };
    process.stdout.write(JSON.stringify(summary) + '\n');
  })().catch(e => { console.error(e.stack); process.exit(1); });
} else {
  const POL = require(path.join(__dirname, 'policies', 'competent'));
  let pass = 0;
  function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
  function setEnv(o) {
    for (const k of ['TRADEPEER','CHARTERCOURT','COURTWARM','OPINIONWARM',
      'ASKATWARM','LEADRESTRAINT','RESTRAINTRELEASE','SHAPECOMMIT',
      'THIRDSUPPLY','COMPETENT_ROUTE_AROUND']) {
      if (o[k] == null) delete process.env[k]; else process.env[k] = o[k];
    }
  }
  const SUB = { TRADEPEER: '1', CHARTERCOURT: '1', COURTWARM: '1',
    OPINIONWARM: '1', ASKATWARM: '1', LEADRESTRAINT: '1',
    SHAPECOMMIT: 'commit' };
  // Perceived cold third fire at (3,7); column x=4 south
  // of home is blocked ((4,5),(4,6) fallen trees), so the
  // direct hop to its edge (4,7) is refused — the audited
  // 287107 shape. A detour around exists.
  const BLOCKED = new Set(['4,5', '4,6', '3,7']);
  function stubGame(opts) {
    opts = opts || {};
    const fire = { id: 'cold', name: 'Cold', x: 3, y: 7,
      opinion: 3, trust: 0, pantryKcal: 1000 };
    const ovs = opts.peers || [fire];
    const G = {
      state: { scholar: { day: 30, kcal: 2000, hydration: 80,
          hp: 100, maxHp: 100 },
        village: { px: 4, py: 4 }, pendingCounter: null,
        otherVillages: ovs },
      map: { px: 4, py: 4, worldSize: 9 },
      scaleRank: () => 'village',
      hierarchyState: () => [],
      _peerLinks: () => Array.from({ length: opts.bonds != null ? opts.bonds : 2 }, () => ({})),
      ladderCapstoneDelivered: () => null,
      knowsVillage: (ov) => (opts.known || ovs.map(o => o.id)).includes(ov.id),
      playerKnowerId: () => 'player',
      linkWith: () => null,
      pendingLinkRaise: () => null,
      proposeTrade: (id) => ({ kind: 'trade', id }),
      playerPackKcal: () => 0,
      villageTalk: (id) => {
        const ov = ovs.find(o => o.id === id);
        ov.trust = (ov.trust || 0) + 12;
        ov.opinion = (ov.opinion || 0) + 2;
        return true;
      },
      studyVillageCodex: (id) => {
        const ov = ovs.find(o => o.id === id);
        ov._codexOpinionGiven = true;
        ov.opinion = (ov.opinion || 0) + 3;
        return 'studied';
      },
      travelTargets: () => {
        const out = [];
        for (let x = 0; x < 9; x++) for (let y = 0; y < 9; y++) {
          const d = Math.abs(x - G.map.px) + Math.abs(y - G.map.py);
          if (d > 0 && d <= 3) out.push({ x, y, d });
        }
        return out;
      },
      travelBlockage: (x, y) =>
        BLOCKED.has(x + ',' + y) ? { kind: 'fallen_tree' } : null,
      travelTo: (x, y) => {
        // Refused: landing on a blocked/fire tile, or a hop
        // whose straight column crosses the blocked tiles.
        if (BLOCKED.has(x + ',' + y)) return { kind: 'blockage' };
        if (x === 4 && y > 4 && G.map.px === 4 && G.map.py <= 4)
          return { kind: 'blockage' };
        G.map.px = x; G.map.py = y;
        return true;
      },
    };
    return G;
  }

  ok('THIRDSUPPLY=1 detours to perceived cold fire and arrives', () => {
    setEnv({ ...SUB, THIRDSUPPLY: '1' });
    assert.strictEqual(POL.thirdSupplyOn(), true);
    const G = stubGame(); const ctx = {};
    const entry = POL.courtWarmVerb(G, ctx);
    assert.ok(entry && entry.arrived, 'arrived: ' + JSON.stringify(entry));
    assert.strictEqual(entry.id, 'cold');
    assert.ok(entry.detourSteps > 0, 'detourSteps>0: ' + entry.detourSteps);
    assert.strictEqual(ctx.thirdSupplyDetours, entry.detourSteps);
    assert.ok(entry.talked, 'talked at the fire');
    assert.ok(entry.studied, 'studied their book');
    assert.ok(entry.opinionAfter > entry.opinionBefore,
      'opinion warmed ' + entry.opinionBefore + '->' + entry.opinionAfter);
    assert.strictEqual(ctx.courtWarmTrips, 1);
    // came home the same day (detour return leg)
    assert.deepStrictEqual([G.map.px, G.map.py], [4, 4]);
  });
  ok('absent/=0/bogus: exact old — refused hop, no arrival, no fields', () => {
    for (const v of [null, '0', 'bogus', 'yes']) {
      setEnv({ ...SUB, THIRDSUPPLY: v });
      assert.strictEqual(POL.thirdSupplyOn(), false, String(v));
      const G = stubGame(); const ctx = {};
      const entry = POL.courtWarmVerb(G, ctx);
      assert.ok(entry && !entry.arrived, String(v) + ' not arrived');
      assert.ok(!('detourSteps' in entry), String(v) + ' no detour field');
      assert.strictEqual(ctx.thirdSupplyDetours, undefined);
      assert.strictEqual(ctx.courtWarmTrips || 0, 0);
      assert.strictEqual(ctx.courtWarmPendingId, 'cold');
    }
  });
  ok('unknown fire never targeted or named, detour on', () => {
    setEnv({ ...SUB, THIRDSUPPLY: '1' });
    const G = stubGame({ known: [] }); const ctx = {};
    assert.strictEqual(POL.courtWarmTarget(G, ctx), null);
    assert.strictEqual(POL.courtWarmVerb(G, ctx), 0);
    assert.ok(!ctx.courtWarmLog || !ctx.courtWarmLog.length);
    assert.strictEqual(ctx.thirdSupplyDetours, undefined);
    assert.deepStrictEqual([G.map.px, G.map.py], [4, 4]);
  });
  ok('detour does not leak to non-court walkTo', () => {
    setEnv({ ...SUB, THIRDSUPPLY: '1' });
    const G = stubGame();
    POL.walkTo(G, 4, 7); // direct hop refused, no scoped detour
    assert.deepStrictEqual([G.map.px, G.map.py], [4, 4]);
  });
  ok('prior SHAPECOMMIT modes exact (supply on and off)', () => {
    const COLD = { id: 'cold', name: 'Cold', x: 1, y: 1, opinion: 3, trust: 0, pantryKcal: 1000 };
    const WARM = { id: 'warm', name: 'Warm', x: 4, y: 7, opinion: 11, trust: 20, pantryKcal: 1000 };
    for (const supply of [null, '1']) {
      setEnv({ ...SUB, SHAPECOMMIT: 'commit', THIRDSUPPLY: supply });
      let ctx = { courtWarmLog: [] };
      let st = POL.shapeCommitState(stubGame({ bonds: 2, peers: [COLD] }), ctx);
      assert.strictEqual(st.shape, 'trade'); assert.strictEqual(st.reason, 'bonds>=2');
      setEnv({ ...SUB, SHAPECOMMIT: 'guarded', THIRDSUPPLY: supply });
      ctx = { courtWarmLog: [] };
      st = POL.shapeCommitState(stubGame({ bonds: 2, peers: [COLD] }), ctx);
      assert.strictEqual(st.shape, 'lead'); assert.strictEqual(st.reason, 'guarded-no-third');
      setEnv({ ...SUB, SHAPECOMMIT: 'delayed', THIRDSUPPLY: supply });
      ctx = { courtWarmLog: [] };
      assert.strictEqual(POL.shapeCommitState(stubGame({ bonds: 2, peers: [COLD] }), ctx), null);
      assert.deepStrictEqual(ctx.shapeDelay, { startDay: 30, deadlineDay: 44 });
      setEnv({ ...SUB, SHAPECOMMIT: 'delayed35', THIRDSUPPLY: supply });
      ctx = { courtWarmLog: [] };
      assert.strictEqual(POL.shapeCommitState(stubGame({ bonds: 2, peers: [COLD] }), ctx), null);
      assert.deepStrictEqual(ctx.shapeDelay, { startDay: 30, deadlineDay: 65 });
      setEnv({ ...SUB, SHAPECOMMIT: 'early', THIRDSUPPLY: supply });
      ctx = { courtWarmLog: [] };
      st = POL.shapeCommitState(stubGame({ bonds: 1, peers: [WARM, COLD] }), ctx);
      assert.strictEqual(st.shape, 'trade'); assert.strictEqual(st.reason, 'early-bond');
      setEnv({ ...SUB, SHAPECOMMIT: 'earlyguarded', THIRDSUPPLY: supply });
      ctx = { courtWarmLog: [] };
      st = POL.shapeCommitState(stubGame({ bonds: 1, peers: [WARM, COLD] }), ctx);
      assert.strictEqual(st.shape, 'lead');
      assert.strictEqual(st.reason, 'earlyguarded-no-third');
      setEnv({ ...SUB, SHAPECOMMIT: 'urgency', THIRDSUPPLY: supply });
      ctx = { courtWarmLog: [] };
      assert.strictEqual(POL.shapeCommitState(stubGame({ bonds: 2, peers: [COLD] }), ctx), null);
      assert.ok(!ctx.shapeCommit && !ctx.shapeDelay);
      for (const [v, want] of [['commit','commit'],['urgency','urgency'],
          ['early','early'],['guarded','guarded'],
          ['earlyguarded','earlyguarded'],['delayed','delayed'],
          ['delayed35','delayed35'],['0',null],[null,null]]) {
        setEnv({ ...SUB, SHAPECOMMIT: v, THIRDSUPPLY: supply });
        assert.strictEqual(POL.shapeCommitMode(), want, String(v));
      }
    }
  });
  ok('absent vs =0 deep identity on full seed run (AB+commit)', () => {
    const run = mode => JSON.parse(execFileSync(process.execPath,
      [__filename], { env: { ...process.env, TS_EQUIV: mode },
        encoding: 'utf8', timeout: 300000 }).trim().split('\n').pop());
    const a = run('absent'), b = run('0');
    assert.deepStrictEqual(b, a);
    assert.strictEqual(a.detours, null);
    assert.ok((a.cwLog || []).every(e => !('detourSteps' in e)));
    console.log('  equiv summary: ' + JSON.stringify(a).slice(0, 300));
  });
  console.log('PASS ' + pass + '/' + pass);
}
