// test-thirdfire-b.js — proof for SHAPECOMMIT
// guarded/earlyguarded (arm sim-thirdfire-b). Prereg:
// evidence/2026-12-19/sim-thirdfire-b-prereg.md.
// Staged fixtures at average encounter state (known
// fires, real bond/lead state, warm candidates): guard
// blocks trade-commit when reachNow<3 and falls back to
// lead behavior observably, guard permits trade-commit
// when third known+warm, unknown/cold/linked/declined
// never count or get named, absent/=0/commit/early/
// urgency matrix exact + absent vs =0 deep identity on
// a full seed run (AB on).
// Usage: node scripts/test-thirdfire-b.js
'use strict';
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');

if (process.env.TF_EQUIV) {
  (async () => {
    const { loadGame, setupGame, runDays, quietLog } =
      require(path.join(__dirname, 'sim-harness'));
    const DRV = require(path.join(__dirname, 'thirdfire-b-driver'));
    const { competent } = require(path.join(__dirname, 'policies', 'competent'));
    DRV.setFlags('control'); // AB substrate
    if (process.env.TF_EQUIV === '0') process.env.SHAPECOMMIT = '0';
    else delete process.env.SHAPECOMMIT; // absent
    const { Game } = await loadGame({ seed: 282999, mode: 'proof-thirdfire-b', fullTelemetry: false });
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
  const COLD = { id: 'cold', name: 'Cold', x: 1, y: 1, opinion: 3, trust: 0, pantryKcal: 1000 };
  const WARM = { id: 'warm', name: 'Warm', x: 4, y: 7, opinion: 11, trust: 20, pantryKcal: 1000 };
  const WARM2 = { id: 'warm2', name: 'Warm2', x: 7, y: 4, opinion: 14, trust: 20, pantryKcal: 1000 };
  function stubGame(opts) {
    opts = opts || {};
    const ovs = opts.peers || [WARM, COLD];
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

  ok('guarded reach<3 blocks trade-commit, falls back to lead observably', () => {
    // bonds=2, only cold known fire: reachNow=2. Commit
    // would trade-commit and restrain cold; guarded must
    // lead-fallback: restraint lifted, court/ask stopped.
    setEnv({ ...SUB, SHAPECOMMIT: 'commit' });
    const dc = POL.leadRestraintDecision(stubGame({ bonds: 2, peers: [COLD],
      pending: { villageId: 'cold' } }), { courtWarmLog: [] }, 'v1');
    assert.ok(dc && dc.reason === 'shape-commit-trade');
    setEnv({ ...SUB, SHAPECOMMIT: 'guarded' });
    const ctx = { courtWarmLog: [] };
    assert.strictEqual(POL.leadRestraintDecision(stubGame({ bonds: 2,
      peers: [COLD], pending: { villageId: 'cold' } }), ctx, 'v1'), null);
    assert.strictEqual(ctx.shapeCommit.shape, 'lead');
    assert.strictEqual(ctx.shapeCommitLog[0].reason, 'guarded-no-third');
    assert.strictEqual(ctx.shapeCommitLog[0].reachNow, 2);
    assert.deepStrictEqual(ctx.shapeCommitLog[0].candidateIds, []);
    assert.strictEqual(POL.tradePeerVerb(stubGame({ bonds: 2, peers: [COLD],
      rank: 'regional' }), ctx), 0);
    assert.strictEqual(POL.courtWarmVerb(stubGame({ bonds: 2, peers: [COLD] }), ctx), 0);
    assert.strictEqual(ctx.shapeCommitSuppressed.ask, 1);
    assert.strictEqual(ctx.shapeCommitSuppressed.court, 1);
    assert.ok(!ctx.tradePeerLog);
  });
  ok('guarded reach>=3 permits trade-commit, restrains cold known fire', () => {
    setEnv({ ...SUB, SHAPECOMMIT: 'guarded' });
    const ctx = { courtWarmLog: [] };
    const d = POL.leadRestraintDecision(stubGame({ bonds: 2,
      peers: [WARM, COLD], pending: { villageId: 'cold' } }), ctx, 'v1');
    assert.ok(d && d.reason === 'shape-commit-trade' && d.mode === 'guarded');
    assert.strictEqual(ctx.shapeCommit.shape, 'trade');
    assert.strictEqual(ctx.shapeCommitLog[0].reason, 'guarded-third-known');
    assert.strictEqual(ctx.shapeCommitLog[0].reachNow, 3);
    assert.deepStrictEqual(ctx.shapeCommitLog[0].candidateIds, ['warm']);
    const choices = [{ id: 'link:accept' }, { id: 'link:decline' }];
    assert.strictEqual(POL.pickTalkChoice(choices,
      { __salt: 'v1@30#1', __leadRestraint: d }).id, 'link:decline');
  });
  ok('earlyguarded at bond1: one warm candidate falls back, two trade', () => {
    setEnv({ ...SUB, SHAPECOMMIT: 'earlyguarded' });
    const ctx = { courtWarmLog: [] };
    assert.strictEqual(POL.leadRestraintDecision(stubGame({ bonds: 1,
      leadLinks: 1, peers: [WARM, COLD],
      pending: { villageId: 'cold' } }), ctx, 'v1'), null);
    assert.strictEqual(ctx.shapeCommit.shape, 'lead');
    assert.strictEqual(ctx.shapeCommitLog[0].reason, 'earlyguarded-no-third');
    assert.strictEqual(ctx.shapeCommitLog[0].reachNow, 2);
    assert.deepStrictEqual(ctx.shapeCommitLog[0].candidateIds, ['warm']);
    const ctx2 = { courtWarmLog: [] };
    const d = POL.leadRestraintDecision(stubGame({ bonds: 1, leadLinks: 1,
      peers: [WARM, WARM2, COLD], pending: { villageId: 'cold' } }), ctx2, 'v1');
    assert.ok(d && d.reason === 'shape-commit-trade');
    assert.strictEqual(ctx2.shapeCommitLog[0].reason, 'earlyguarded-third-known');
    assert.strictEqual(ctx2.shapeCommitLog[0].reachNow, 3);
    // contrast: early trade-commits on the one-candidate state
    setEnv({ ...SUB, SHAPECOMMIT: 'early' });
    const ctx3 = { courtWarmLog: [] };
    assert.ok(POL.leadRestraintDecision(stubGame({ bonds: 1, leadLinks: 1,
      peers: [WARM, COLD], pending: { villageId: 'cold' } }), ctx3, 'v1'));
    assert.strictEqual(ctx3.shapeCommit.shape, 'trade');
    assert.ok(!('reachNow' in ctx3.shapeCommitLog[0])); // early log shape exact
  });
  ok('unknown/cold/linked/declined fires never count, never named', () => {
    setEnv({ ...SUB, SHAPECOMMIT: 'guarded' });
    const declinedWarm = { ...WARM, id: 'declined', courtshipDeclined: 25 };
    const peers = [WARM, WARM2, COLD, declinedWarm];
    // warm unknown, warm2 linked, declined in cooldown, cold cold
    const g = stubGame({ bonds: 2, peers, known: ['warm2', 'cold', 'declined'],
      linked: ['warm2'] });
    assert.deepStrictEqual(POL.shapeThirdCandidates(g, { courtWarmLog: [] }), []);
    const ctx = { courtWarmLog: [], tradePeerDeclined: { warm: 29 } };
    const st = POL.shapeCommitState(g, ctx);
    assert.strictEqual(st.shape, 'lead');
    assert.strictEqual(st.reachNow, 2);
    assert.deepStrictEqual(st.candidateIds, []);
    // ctx-declined known warm also excluded
    const g2 = stubGame({ bonds: 2, peers: [WARM, COLD] });
    assert.deepStrictEqual(POL.shapeThirdCandidates(g2,
      { tradePeerDeclined: { warm: 10 } }), []); // day30-10<28
    assert.deepStrictEqual(POL.shapeThirdCandidates(g2,
      { tradePeerDeclined: { warm: 1 } }), ['warm']); // cooldown expired
    // unknown fire never restrained under guarded modes
    for (const mode of ['guarded', 'earlyguarded']) {
      setEnv({ ...SUB, SHAPECOMMIT: mode });
      const c2 = { courtWarmLog: [] };
      assert.strictEqual(POL.leadRestraintDecision(stubGame({ bonds: 2,
        peers: [COLD], pending: { villageId: 'cold' }, known: [] }), c2, 'v1'), null);
      assert.ok(!c2.shapeCommitLog, mode);
    }
  });
  ok('guarded leadLinks-lead entry carries auditable reach', () => {
    setEnv({ ...SUB, SHAPECOMMIT: 'guarded' });
    const ctx = { courtWarmLog: [] };
    const st = POL.shapeCommitState(stubGame({ bonds: 1, leadLinks: 2,
      peers: [WARM, COLD] }), ctx);
    assert.strictEqual(st.shape, 'lead');
    assert.strictEqual(st.reason, 'leadLinks>=2');
    assert.strictEqual(ctx.shapeCommitLog[0].reachNow, 2);
    assert.deepStrictEqual(ctx.shapeCommitLog[0].candidateIds, ['warm']);
  });
  ok('absent/=0/invalid/commit/early/urgency matrix exact identity', () => {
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
    // commit exact: trade at bonds2, log has no reachNow
    setEnv({ ...SUB, SHAPECOMMIT: 'commit' });
    const cc = { courtWarmLog: [] };
    const stc = POL.shapeCommitState(stubGame({ bonds: 2, peers: [COLD] }), cc);
    assert.strictEqual(stc.shape, 'trade');
    assert.strictEqual(stc.reason, 'bonds>=2');
    assert.ok(!('reachNow' in cc.shapeCommitLog[0]));
    assert.ok(!('candidateIds' in cc.shapeCommitLog[0]));
    // urgency exact: floor -20 only at bonds==2, never commits
    setEnv({ ...SUB, SHAPECOMMIT: 'urgency' });
    const coldPeer = [{ id: 'far', name: 'Far', x: 0, y: 0, opinion: -15,
      trust: 0, pantryKcal: 1000 }];
    assert.ok(POL.courtWarmTarget(stubGame({ bonds: 2, peers: coldPeer }), {}));
    assert.strictEqual(POL.courtWarmTarget(stubGame({ bonds: 1, peers: coldPeer }), {}), null);
    const cu = { courtWarmLog: [] };
    assert.strictEqual(POL.leadRestraintDecision(stubGame({ leadLinks: 0,
      bonds: 2, peers: [COLD], pending: { villageId: 'cold' } }), cu, 'v1'), null);
    assert.ok(!cu.shapeCommit);
  });
  ok('inert without substrate; mode parser exact', () => {
    setEnv({ ...SUB, ASKATWARM: null, SHAPECOMMIT: 'guarded' });
    assert.strictEqual(POL.shapeCommitState(stubGame({ bonds: 2, peers: [COLD] }), {}), null);
    setEnv({ ...SUB, LEADRESTRAINT: null, SHAPECOMMIT: 'earlyguarded' });
    assert.strictEqual(POL.shapeCommitState(stubGame({ bonds: 1, peers: [COLD] }), {}), null);
    for (const [v, want] of [['commit','commit'],['urgency','urgency'],
        ['early','early'],['guarded','guarded'],
        ['earlyguarded','earlyguarded'],['0',null],[null,null],
        ['GUARDED',null],['guard',null]]) {
      setEnv({ ...SUB, SHAPECOMMIT: v });
      assert.strictEqual(POL.shapeCommitMode(), want, String(v));
    }
  });
  ok('absent vs =0 deep identity on full seed run (AB on)', () => {
    const run = mode => JSON.parse(execFileSync(process.execPath,
      [__filename], { env: { ...process.env, TF_EQUIV: mode },
        encoding: 'utf8', timeout: 300000 }).trim().split('\n').pop());
    const a = run('absent'), b = run('0');
    assert.deepStrictEqual(b, a);
    assert.deepStrictEqual(a.shapeLog, []);
    console.log('  equiv summary: ' + JSON.stringify(a).slice(0, 300));
  });
  console.log('PASS ' + pass + '/' + pass);
}
