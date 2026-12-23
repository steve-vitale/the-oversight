// test-longdeadline-b.js — proof for SHAPECOMMIT
// delayed35 (arm sim-longdeadline-b). Prereg:
// evidence/2026-12-19/sim-longdeadline-b-prereg.md.
// Staged fixtures at average encounter state (known
// fires, real bond/lead state, warm candidates): guard
// blocks trade-commit when reachNow<3 and falls back to
// lead behavior observably, guard permits trade-commit
// when third known+warm, unknown/cold/linked/declined
// never count or get named, absent/=0/commit/early/
// urgency matrix exact + absent vs =0 deep identity on
// a full seed run (AB on).
// Usage: node scripts/test-longdeadline-b.js
'use strict';
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');

if (process.env.TF_EQUIV) {
  (async () => {
    const { loadGame, setupGame, runDays, quietLog } =
      require(path.join(__dirname, 'sim-harness'));
    const DRV = require(path.join(__dirname, 'longdeadline-b-driver'));
    const { competent } = require(path.join(__dirname, 'policies', 'competent'));
    DRV.setFlags('control'); // AB substrate
    if (process.env.TF_EQUIV === '0') process.env.SHAPECOMMIT = '0';
    else delete process.env.SHAPECOMMIT; // absent
    const { Game } = await loadGame({ seed: 287999, mode: 'proof-longdeadline-b', fullTelemetry: false });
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

  ok('delayed35 reach<3 does NOT latch: delay-start, court/ask live, AB restraint', () => {
    // bonds=2, only cold known fire: reachNow=2. Commit
    // trade-latches and restrains cold; guarded lead-
    // latches; delayed35 must do NEITHER at trigger.
    setEnv({ ...SUB, SHAPECOMMIT: 'commit' });
    const dc = POL.leadRestraintDecision(stubGame({ bonds: 2, peers: [COLD],
      pending: { villageId: 'cold' } }), { courtWarmLog: [] }, 'v1');
    assert.ok(dc && dc.reason === 'shape-commit-trade');
    setEnv({ ...SUB, SHAPECOMMIT: 'delayed35' });
    const ctx = { courtWarmLog: [] };
    // AB restraint: cold, uncourted, leadLinks 0 => no restraint
    assert.strictEqual(POL.leadRestraintDecision(stubGame({ bonds: 2,
      peers: [COLD], pending: { villageId: 'cold' } }), ctx, 'v1'), null);
    assert.ok(!ctx.shapeCommit, 'no latch during delay');
    assert.deepStrictEqual(ctx.shapeDelay, { startDay: 30, deadlineDay: 65 });
    assert.strictEqual(ctx.shapeCommitLog.length, 1);
    const ds = ctx.shapeCommitLog[0];
    assert.strictEqual(ds.type, 'delay-start');
    assert.strictEqual(ds.reachNow, 2);
    assert.deepStrictEqual(ds.candidateIds, []);
    assert.strictEqual(ds.deadlineDay, 65);
    assert.strictEqual(POL.SHAPEDELAY35_DEADLINE_DAYS, 35);
    assert.strictEqual(POL.SHAPEDELAY_DEADLINE_DAYS, 14);
    // at +14 (delayed's deadline) delayed35 still waits
    assert.strictEqual(POL.shapeCommitState(stubGame({ bonds: 2,
      peers: [COLD], day: 44 }), ctx), null);
    assert.ok(!ctx.shapeCommit);
    // still waiting next day: no second delay-start, no latch
    assert.strictEqual(POL.shapeCommitState(stubGame({ bonds: 2,
      peers: [COLD], day: 31 }), ctx), null);
    assert.strictEqual(ctx.shapeCommitLog.length, 1);
    // court/ask NOT suppressed during delay (may return
    // 0 for other gates, but never via suppression log)
    POL.tradePeerVerb(stubGame({ bonds: 2, peers: [COLD], rank: 'regional' }), ctx);
    POL.courtWarmVerb(stubGame({ bonds: 2, peers: [COLD] }), ctx);
    assert.ok(!ctx.shapeCommitSuppressed, 'no suppression during delay');
    // AB restraint term still applies during delay: warm
    // courted fire restrained with AB reason, not shape
    const ctx2 = { courtWarmLog: [{ day: 29, id: 'warm', arrived: true }] };
    POL.shapeCommitState(stubGame({ bonds: 2, peers: [COLD] }), ctx2);
    const d2 = POL.leadRestraintDecision(stubGame({ bonds: 2,
      peers: [WARM, COLD], pending: { villageId: 'warm' }, day: 31 }),
      ctx2, 'v1');
    // warm candidate makes reachNow 3 => trade latch first
    assert.ok(d2 && d2.reason === 'shape-commit-trade' && d2.mode === 'delayed35');
  });
  ok('delayed35 commits trade when third warms inside window, waitedDays counted', () => {
    setEnv({ ...SUB, SHAPECOMMIT: 'delayed35' });
    const ctx = { courtWarmLog: [] };
    assert.strictEqual(POL.shapeCommitState(stubGame({ bonds: 2,
      peers: [COLD], day: 30 }), ctx), null);
    const st = POL.shapeCommitState(stubGame({ bonds: 2,
      peers: [WARM, COLD], day: 50 }), ctx);
    assert.strictEqual(st.shape, 'trade');
    assert.strictEqual(st.reason, 'delayed35-third-known');
    assert.strictEqual(st.waitedDays, 20);
    assert.strictEqual(st.day, 50);
    const entry = ctx.shapeCommitLog[1];
    assert.strictEqual(entry.type, 'commit');
    assert.strictEqual(entry.reachNow, 3);
    assert.deepStrictEqual(entry.candidateIds, ['warm']);
    assert.strictEqual(entry.waitedDays, 20);
    // trade-committed behavior: restrains cold known fire
    const d = POL.leadRestraintDecision(stubGame({ bonds: 2,
      peers: [WARM, COLD], pending: { villageId: 'cold' }, day: 51 }),
      ctx, 'v1');
    assert.ok(d && d.reason === 'shape-commit-trade' && d.mode === 'delayed35');
    // third bond itself also ends delay as trade
    const ctx2 = { courtWarmLog: [] };
    POL.shapeCommitState(stubGame({ bonds: 2, peers: [COLD], day: 30 }), ctx2);
    const st2 = POL.shapeCommitState(stubGame({ bonds: 3,
      peers: [COLD], day: 37 }), ctx2);
    assert.strictEqual(st2.shape, 'trade');
    assert.strictEqual(st2.waitedDays, 7);
  });
  ok('delayed35 commits lead at deadline; deadline-day warm wins over fallback', () => {
    setEnv({ ...SUB, SHAPECOMMIT: 'delayed35' });
    const ctx = { courtWarmLog: [] };
    POL.shapeCommitState(stubGame({ bonds: 2, peers: [COLD], day: 30 }), ctx);
    assert.strictEqual(POL.shapeCommitState(stubGame({ bonds: 2,
      peers: [COLD], day: 64 }), ctx), null); // day before deadline
    const st = POL.shapeCommitState(stubGame({ bonds: 2,
      peers: [COLD], day: 65 }), ctx);
    assert.strictEqual(st.shape, 'lead');
    assert.strictEqual(st.reason, 'delayed35-deadline-lead');
    assert.strictEqual(st.waitedDays, 35);
    assert.strictEqual(st.reachNow, 2);
    // lead behavior: restraint lifted, court/ask suppressed
    assert.strictEqual(POL.leadRestraintDecision(stubGame({ bonds: 2,
      peers: [COLD], pending: { villageId: 'cold' }, day: 66 }), ctx, 'v1'), null);
    assert.strictEqual(POL.tradePeerVerb(stubGame({ bonds: 2, peers: [COLD],
      rank: 'regional', day: 66 }), ctx), 0);
    assert.strictEqual(POL.courtWarmVerb(stubGame({ bonds: 2,
      peers: [COLD], day: 66 }), ctx), 0);
    assert.strictEqual(ctx.shapeCommitSuppressed.ask, 1);
    assert.strictEqual(ctx.shapeCommitSuppressed.court, 1);
    // warm ON deadline day => trade, not fallback
    const ctx2 = { courtWarmLog: [] };
    POL.shapeCommitState(stubGame({ bonds: 2, peers: [COLD], day: 30 }), ctx2);
    const st2 = POL.shapeCommitState(stubGame({ bonds: 2,
      peers: [WARM, COLD], day: 65 }), ctx2);
    assert.strictEqual(st2.shape, 'trade');
    assert.strictEqual(st2.reason, 'delayed35-third-known');
    assert.strictEqual(st2.waitedDays, 35);
  });
  ok('delayed35 immediate trade when reach>=3 at trigger; leadLinks-lead auditable', () => {
    setEnv({ ...SUB, SHAPECOMMIT: 'delayed35' });
    const ctx = { courtWarmLog: [] };
    const st = POL.shapeCommitState(stubGame({ bonds: 2,
      peers: [WARM, COLD], day: 30 }), ctx);
    assert.strictEqual(st.shape, 'trade');
    assert.strictEqual(st.waitedDays, 0);
    assert.strictEqual(ctx.shapeCommitLog.length, 1); // no delay-start
    assert.ok(!ctx.shapeDelay);
    const ctx2 = { courtWarmLog: [] };
    const st2 = POL.shapeCommitState(stubGame({ bonds: 1, leadLinks: 2,
      peers: [WARM, COLD] }), ctx2);
    assert.strictEqual(st2.shape, 'lead');
    assert.strictEqual(st2.reason, 'leadLinks>=2');
    assert.strictEqual(ctx2.shapeCommitLog[0].reachNow, 2);
    assert.deepStrictEqual(ctx2.shapeCommitLog[0].candidateIds, ['warm']);
    assert.ok(!('waitedDays' in ctx2.shapeCommitLog[0]));
  });
  ok('unknown/cold/linked/declined fires never count, never named', () => {
    setEnv({ ...SUB, SHAPECOMMIT: 'delayed35' });
    const declinedWarm = { ...WARM, id: 'declined', courtshipDeclined: 25 };
    const peers = [WARM, WARM2, COLD, declinedWarm];
    const g = stubGame({ bonds: 2, peers, known: ['warm2', 'cold', 'declined'],
      linked: ['warm2'] });
    assert.deepStrictEqual(POL.shapeThirdCandidates(g, { courtWarmLog: [] }), []);
    const ctx = { courtWarmLog: [], tradePeerDeclined: { warm: 29 } };
    assert.strictEqual(POL.shapeCommitState(g, ctx), null); // delays, not trade
    assert.strictEqual(ctx.shapeCommitLog[0].reachNow, 2);
    assert.deepStrictEqual(ctx.shapeCommitLog[0].candidateIds, []);
    const g2 = stubGame({ bonds: 2, peers: [WARM, COLD] });
    assert.deepStrictEqual(POL.shapeThirdCandidates(g2,
      { tradePeerDeclined: { warm: 10 } }), []);
    assert.deepStrictEqual(POL.shapeThirdCandidates(g2,
      { tradePeerDeclined: { warm: 1 } }), ['warm']);
    // unknown fire never restrained, never starts delay via restraint
    const c2 = { courtWarmLog: [] };
    assert.strictEqual(POL.leadRestraintDecision(stubGame({ bonds: 2,
      peers: [COLD], pending: { villageId: 'cold' }, known: [] }), c2, 'v1'), null);
    assert.ok(!c2.shapeCommitLog);
  });
  ok('absent/=0/invalid/commit/early/guarded/earlyguarded/urgency/delayed exact identity', () => {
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
      assert.ok(!ctx.shapeCommitLog && !ctx.shapeCommit && !ctx.shapeDelay);
    }
    // commit exact: trade at bonds2, log has no reachNow
    setEnv({ ...SUB, SHAPECOMMIT: 'commit' });
    const cc = { courtWarmLog: [] };
    const stc = POL.shapeCommitState(stubGame({ bonds: 2, peers: [COLD] }), cc);
    assert.strictEqual(stc.shape, 'trade');
    assert.strictEqual(stc.reason, 'bonds>=2');
    assert.ok(!('reachNow' in cc.shapeCommitLog[0]));
    assert.ok(!('waitedDays' in cc.shapeCommitLog[0]));
    // guarded exact: immediate lead fallback, no delay
    setEnv({ ...SUB, SHAPECOMMIT: 'guarded' });
    const cg = { courtWarmLog: [] };
    const stg = POL.shapeCommitState(stubGame({ bonds: 2, peers: [COLD] }), cg);
    assert.strictEqual(stg.shape, 'lead');
    assert.strictEqual(stg.reason, 'guarded-no-third');
    assert.ok(!cg.shapeDelay);
    // earlyguarded exact at bond1
    setEnv({ ...SUB, SHAPECOMMIT: 'earlyguarded' });
    const ce = { courtWarmLog: [] };
    const ste = POL.shapeCommitState(stubGame({ bonds: 1, leadLinks: 1,
      peers: [WARM, COLD] }), ce);
    assert.strictEqual(ste.shape, 'lead');
    assert.strictEqual(ste.reason, 'earlyguarded-no-third');
    // early exact
    setEnv({ ...SUB, SHAPECOMMIT: 'early' });
    const cey = { courtWarmLog: [] };
    const stey = POL.shapeCommitState(stubGame({ bonds: 1, leadLinks: 1,
      peers: [WARM, COLD] }), cey);
    assert.strictEqual(stey.shape, 'trade');
    assert.ok(!('reachNow' in cey.shapeCommitLog[0]));
    // delayed exact: 14d deadline + delayed- reasons
    setEnv({ ...SUB, SHAPECOMMIT: 'delayed' });
    const cd = { courtWarmLog: [] };
    assert.strictEqual(POL.shapeCommitState(stubGame({ bonds: 2,
      peers: [COLD], day: 30 }), cd), null);
    assert.deepStrictEqual(cd.shapeDelay, { startDay: 30, deadlineDay: 44 });
    const std = POL.shapeCommitState(stubGame({ bonds: 2,
      peers: [COLD], day: 44 }), cd);
    assert.strictEqual(std.shape, 'lead');
    assert.strictEqual(std.reason, 'delayed-deadline-lead');
    assert.strictEqual(std.waitedDays, 14);
    // urgency exact: floor -20 only at bonds==2, never commits
    setEnv({ ...SUB, SHAPECOMMIT: 'urgency' });
    const coldPeer = [{ id: 'far', name: 'Far', x: 0, y: 0, opinion: -15,
      trust: 0, pantryKcal: 1000 }];
    assert.ok(POL.courtWarmTarget(stubGame({ bonds: 2, peers: coldPeer }), {}));
    assert.strictEqual(POL.courtWarmTarget(stubGame({ bonds: 1, peers: coldPeer }), {}), null);
    const cu = { courtWarmLog: [] };
    assert.strictEqual(POL.leadRestraintDecision(stubGame({ leadLinks: 0,
      bonds: 2, peers: [COLD], pending: { villageId: 'cold' } }), cu, 'v1'), null);
    assert.ok(!cu.shapeCommit && !cu.shapeDelay);
  });
  ok('inert without substrate; mode parser exact', () => {
    setEnv({ ...SUB, ASKATWARM: null, SHAPECOMMIT: 'delayed35' });
    assert.strictEqual(POL.shapeCommitState(stubGame({ bonds: 2, peers: [COLD] }), {}), null);
    setEnv({ ...SUB, LEADRESTRAINT: null, SHAPECOMMIT: 'delayed35' });
    assert.strictEqual(POL.shapeCommitState(stubGame({ bonds: 2, peers: [COLD] }), {}), null);
    for (const [v, want] of [['commit','commit'],['urgency','urgency'],
        ['early','early'],['guarded','guarded'],
        ['earlyguarded','earlyguarded'],['delayed','delayed'],['delayed35','delayed35'],
        ['0',null],[null,null],
        ['DELAYED',null],['delay',null]]) {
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
