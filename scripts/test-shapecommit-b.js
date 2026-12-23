// test-shapecommit-b.js — proof for SHAPECOMMIT
// commit/urgency/early (arm sim-shapecommit-b). Prereg:
// evidence/2026-12-19/sim-shapecommit-b-prereg.md.
// Staged fixtures (known fires, real bond/lead state;
// commit latch+log, trade-commit restrains cold known
// fire old AB allows, lead-commit suppresses court/ask
// + lifts restraint, early vs commit trigger, urgency
// caps/spacing/throttle/floor only at bonds==2; unknown
// never; absent/=0 AB matrix exact) + absent/=0
// equivalence probe on a full seed run (AB on).
// Usage: node scripts/test-restraintrelease-b.js
'use strict';
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');

if (process.env.SC_EQUIV) {
  (async () => {
    const { loadGame, setupGame, runDays, quietLog } =
      require(path.join(__dirname, 'sim-harness'));
    const DRV = require(path.join(__dirname, 'shapecommit-b-driver'));
    const { competent } = require(path.join(__dirname, 'policies', 'competent'));
    DRV.setFlags('control'); // AB substrate, SHAPECOMMIT absent
    if (process.env.SC_EQUIV === '0') process.env.SHAPECOMMIT = '0';
    else delete process.env.SHAPECOMMIT; // AB shape
    const { Game } = await loadGame({ seed: 279999, mode: 'proof-shapecommit-b', fullTelemetry: false });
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
      restraint: ctxRef ? (ctxRef.leadRestraintDeclines || 0) : null,
      restraintLog: ctxRef ? (ctxRef.leadRestraintLog || []) : null,
      releaseLog: ctxRef ? (ctxRef.restraintReleaseLog || []) : null,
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
      'ASKATWARM','LEADRESTRAINT','RESTRAINTRELEASE','SHAPECOMMIT']) {
      if (o[k] == null) delete process.env[k]; else process.env[k] = o[k];
    }
  }
  const SUB = { TRADEPEER: '1', CHARTERCOURT: '1', COURTWARM: '1',
    OPINIONWARM: '1', ASKATWARM: '1', LEADRESTRAINT: '1' };
  function stubGame(opts) {
    opts = opts || {};
    const ovs = opts.peers || [
      { id: 'warm', name: 'Warm', x: 4, y: 7, opinion: 11, trust: 20, pantryKcal: 1000 },
      { id: 'cold', name: 'Cold', x: 1, y: 1, opinion: 3, trust: 0, pantryKcal: 1000 }];
    const lead = opts.leadLinks || 0;
    return {
      state: { scholar: { day: opts.day != null ? opts.day : 30, kcal: 2000,
          hydration: 80, hp: 100, maxHp: 100 },
        village: { px: 4, py: 4 }, pendingCounter: null, otherVillages: ovs },
      map: { px: 4, py: 4 },
      scaleRank: () => opts.rank || 'village',
      hierarchyState: () => Array.from({ length: lead },
        (_, i) => ({ primary: 'haven', subordinate: 'lead' + i, status: 'active' })),
      _peerLinks: () => Array.from({ length: opts.bonds || 0 }, () => ({})),
      ladderCapstoneDelivered: () => null,
      knowsVillage: (ov) => (opts.known || ovs.map(o => o.id)).includes(ov.id),
      playerKnowerId: () => 'player',
      linkWith: (id) => (opts.linked || []).includes(id) ? { kind: 'lead' } : null,
      pendingLinkRaise: () => opts.pending || null,
      proposeTrade: (id) => ({ kind: 'trade', id }),
      playerPackKcal: () => 0,
    };
  }

  ok('commit trade at bonds>=2 restrains cold uncourted known fire old AB allows', () => {
    setEnv({ ...SUB, SHAPECOMMIT: 'commit' });
    const ctx = { courtWarmLog: [] };
    const d = POL.leadRestraintDecision(stubGame({ leadLinks: 0, bonds: 2,
      pending: { villageId: 'cold' } }), ctx, 'v1');
    assert.ok(d && d.reason === 'shape-commit-trade' && d.known && d.shape === 'trade');
    assert.strictEqual(ctx.shapeCommit.shape, 'trade');
    assert.strictEqual(ctx.shapeCommitLog[0].type, 'commit');
    assert.strictEqual(ctx.shapeCommitLog[0].bonds, 2);
    // old AB control: same state, no shapecommit -> allowed (no term)
    setEnv({ ...SUB });
    assert.strictEqual(POL.leadRestraintDecision(stubGame({ leadLinks: 0,
      bonds: 2, pending: { villageId: 'cold' } }), { courtWarmLog: [] }, 'v1'), null);
    // picker declines the restrained raise
    setEnv({ ...SUB, SHAPECOMMIT: 'commit' });
    const choices = [{ id: 'link:accept' }, { id: 'link:decline' }];
    assert.strictEqual(POL.pickTalkChoice(choices,
      { __salt: 'v1@30#1', __leadRestraint: d }).id, 'link:decline');
  });
  ok('commit lead at leadLinks>=2 bonds<2 lifts restraint, suppresses court+ask', () => {
    setEnv({ ...SUB, SHAPECOMMIT: 'commit' });
    const ctx = { courtWarmLog: [] };
    // warm fire: old AB restrains (warm term); lead-commit lifts
    assert.strictEqual(POL.leadRestraintDecision(stubGame({ leadLinks: 2,
      bonds: 1, pending: { villageId: 'warm' } }), ctx, 'v1'), null);
    assert.strictEqual(ctx.shapeCommit.shape, 'lead');
    assert.strictEqual(POL.tradePeerVerb(stubGame({ leadLinks: 2, bonds: 1,
      rank: 'regional' }), ctx), 0);
    assert.strictEqual(POL.courtWarmVerb(stubGame({ leadLinks: 2, bonds: 1 }), ctx), 0);
    assert.strictEqual(ctx.shapeCommitSuppressed.ask, 1);
    assert.strictEqual(ctx.shapeCommitSuppressed.court, 1);
    assert.ok(ctx.shapeCommitLog.some(e => e.type === 'suppress-ask'));
    assert.ok(ctx.shapeCommitLog.some(e => e.type === 'suppress-court'));
    assert.ok(!ctx.tradePeerLog && !ctx.courtWarmLog.length);
  });
  ok('early commits trade at bond1 where commit does not (distinguishable)', () => {
    setEnv({ ...SUB, SHAPECOMMIT: 'early' });
    const ctx = { courtWarmLog: [] };
    const d = POL.leadRestraintDecision(stubGame({ leadLinks: 1, bonds: 1,
      pending: { villageId: 'cold' } }), ctx, 'v1');
    assert.ok(d && d.reason === 'shape-commit-trade');
    assert.strictEqual(ctx.shapeCommitLog[0].reason, 'early-bond');
    setEnv({ ...SUB, SHAPECOMMIT: 'commit' });
    const ctx2 = { courtWarmLog: [] };
    assert.strictEqual(POL.leadRestraintDecision(stubGame({ leadLinks: 1,
      bonds: 1, pending: { villageId: 'cold' } }), ctx2, 'v1'), null);
    assert.ok(!ctx2.shapeCommit && !ctx2.shapeCommitLog);
    // early: bond1 + lead2 first observed together commits lead
    setEnv({ ...SUB, SHAPECOMMIT: 'early' });
    const ctx3 = { courtWarmLog: [] };
    const st = POL.shapeCommitState(stubGame({ leadLinks: 2, bonds: 1 }), ctx3);
    assert.strictEqual(st.shape, 'lead');
  });
  ok('urgency only at bonds==2: floor -20, caps/spacing, ask throttle 2d, logged', () => {
    setEnv({ ...SUB, SHAPECOMMIT: 'urgency' });
    const coldPeer = [{ id: 'far', name: 'Far', x: 0, y: 0, opinion: -15,
      trust: 0, pantryKcal: 1000 }];
    assert.ok(POL.courtWarmTarget(stubGame({ bonds: 2, peers: coldPeer }), {}));
    assert.strictEqual(POL.courtWarmTarget(stubGame({ bonds: 1, peers: coldPeer }), {}), null);
    // caps: trips=12 is substrate cap; urgency allows another attempt,
    // spacing 1d (lastDay yesterday) also allowed
    const ctx = { courtWarmTrips: 12, courtWarmAttempts: 12, courtWarmLastDay: 29 };
    POL.courtWarmVerb(stubGame({ bonds: 2, day: 30, peers: coldPeer }), ctx);
    assert.strictEqual(ctx.courtWarmAttempts, 13);
    assert.ok(ctx.shapeCommitLog.some(e => e.type === 'urgency-court' && e.bonds === 2));
    const ctxB = { courtWarmTrips: 12, courtWarmAttempts: 12, courtWarmLastDay: 29 };
    POL.courtWarmVerb(stubGame({ bonds: 1, day: 30, peers: coldPeer }), ctxB);
    assert.strictEqual(ctxB.courtWarmAttempts, 12); // cap binds off-urgency
    // ask throttle: last proposal 3d ago; substrate 7d blocks, urgency 2d fires
    const ctx2 = { tradePeerLastDay: 27, courtWarmLog: [] };
    const r = POL.tradePeerVerb(stubGame({ bonds: 2, day: 30, rank: 'regional' }), ctx2);
    assert.strictEqual(r, 'link');
    assert.ok(ctx2.shapeCommitLog.some(e => e.type === 'urgency-ask' && e.bonds === 2));
    const ctx3 = { tradePeerLastDay: 27, courtWarmLog: [] };
    assert.strictEqual(POL.tradePeerVerb(stubGame({ bonds: 1, day: 30,
      rank: 'regional' }), ctx3), 0);
    assert.ok(!ctx3.shapeCommitLog);
    // urgency never commits / never broad-restraints
    const ctx4 = { courtWarmLog: [] };
    assert.strictEqual(POL.leadRestraintDecision(stubGame({ leadLinks: 0,
      bonds: 2, pending: { villageId: 'cold' } }), ctx4, 'v1'), null);
    assert.ok(!ctx4.shapeCommit);
  });
  ok('broken control: unknown fire never restrained, all modes', () => {
    for (const mode of ['commit', 'urgency', 'early']) {
      setEnv({ ...SUB, SHAPECOMMIT: mode });
      const ctx = { courtWarmLog: [] };
      assert.strictEqual(POL.leadRestraintDecision(stubGame({ leadLinks: 0,
        bonds: 2, pending: { villageId: 'cold' }, known: [] }), ctx, 'v1'), null);
      assert.ok(!ctx.shapeCommitLog, mode);
    }
  });
  ok('absent/=0/invalid: AB decision matrix exact, no shape log', () => {
    for (const v of [null, '0', 'bogus']) {
      setEnv({ ...SUB, SHAPECOMMIT: v });
      const ctx = { courtWarmLog: [{ day: 10, id: 'warm', arrived: true }] };
      let d = POL.leadRestraintDecision(stubGame({ leadLinks: 2, bonds: 1,
        pending: { villageId: 'warm' } }), ctx, 'v1');
      assert.ok(d && d.reason === 'courted' && !('shape' in d), String(v));
      d = POL.leadRestraintDecision(stubGame({ leadLinks: 0, bonds: 0,
        pending: { villageId: 'warm' } }), { courtWarmLog: [] }, 'v1');
      assert.ok(d && d.reason === 'warm');
      assert.strictEqual(POL.leadRestraintDecision(stubGame({ leadLinks: 1,
        bonds: 2, pending: { villageId: 'cold' } }), { courtWarmLog: [] }, 'v1'), null);
      assert.ok(!ctx.shapeCommitLog && !ctx.shapeCommit);
    }
  });
  ok('inert without substrate; mode parser exact; caps constants', () => {
    setEnv({ ...SUB, ASKATWARM: null, SHAPECOMMIT: 'commit' });
    assert.strictEqual(POL.shapeCommitState(stubGame({ leadLinks: 2, bonds: 0 }), {}), null);
    setEnv({ ...SUB, LEADRESTRAINT: null, SHAPECOMMIT: 'early' });
    assert.strictEqual(POL.shapeCommitState(stubGame({ leadLinks: 0, bonds: 1 }), {}), null);
    for (const [v, want] of [['commit','commit'],['urgency','urgency'],
        ['early','early'],['0',null],[null,null],['COMMIT',null]]) {
      setEnv({ ...SUB, SHAPECOMMIT: v });
      assert.strictEqual(POL.shapeCommitMode(), want, String(v));
    }
    assert.strictEqual(POL.SHAPECOMMIT_URGENCY_MAX_TRIPS, 18);
    assert.strictEqual(POL.SHAPECOMMIT_URGENCY_MAX_ATTEMPTS, 36);
    assert.strictEqual(POL.SHAPECOMMIT_URGENCY_THROTTLE_DAYS, 2);
  });
  ok('absent vs =0 deep identity on full seed run (AB on)', () => {
    const run = mode => JSON.parse(execFileSync(process.execPath,
      [__filename], { env: { ...process.env, SC_EQUIV: mode },
        encoding: 'utf8', timeout: 300000 }).trim().split('\n').pop());
    const a = run('absent'), b = run('0');
    assert.deepStrictEqual(b, a);
    assert.deepStrictEqual(a.shapeLog, []);
    console.log('  equiv summary: ' + JSON.stringify(a).slice(0, 300));
  });
  console.log('PASS ' + pass + '/' + pass);
}
