// test-restraintrelease-b.js — proof for RESTRAINTRELEASE
// modes (arm sim-restraintrelease-b). Prereg:
// evidence/2026-12-19/sim-restraintrelease-b-prereg.md.
// Stub fixtures (each mode restrains its protected fire and
// releases a fire old AB restrains, reason logged; unknown
// never; absent/=0 old-AB matrix exact) + absent/=0
// equivalence probe on a full seed run (AB on).
// Usage: node scripts/test-restraintrelease-b.js
'use strict';
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');

if (process.env.RR_EQUIV) {
  (async () => {
    const { loadGame, setupGame, runDays, quietLog } =
      require(path.join(__dirname, 'sim-harness'));
    const DRV = require(path.join(__dirname, 'restraintrelease-b-driver'));
    const { competent } = require(path.join(__dirname, 'policies', 'competent'));
    DRV.setFlags('target'); // substrate + ASKATWARM + LEADRESTRAINT on
    if (process.env.RR_EQUIV === '0') process.env.RESTRAINTRELEASE = '0';
    else delete process.env.RESTRAINTRELEASE; // old AB shape
    const { Game } = await loadGame({ seed: 278999, mode: 'proof-restraintrelease-b', fullTelemetry: false });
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
      'ASKATWARM','LEADRESTRAINT','RESTRAINTRELEASE']) {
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
    };
  }
  // Courted both fires; most recent arrived = cold (current target).
  const ctxBoth = () => ({ courtWarmLog: [
    { day: 10, id: 'warm', arrived: true },
    { day: 20, id: 'cold', arrived: true }] });

  ok('target: restrains current target, releases courted non-target with reason', () => {
    setEnv({ ...SUB, RESTRAINTRELEASE: 'target' });
    const ctx = ctxBoth();
    const d = POL.leadRestraintDecision(stubGame({ leadLinks: 2,
      pending: { villageId: 'cold' } }), ctx, 'v1');
    assert.ok(d && d.mode === 'target' && d.targetId === 'cold' && d.known);
    // warm: courted + warm + lead-cap — old AB restrains; target releases.
    const ctx2 = ctxBoth();
    assert.strictEqual(POL.leadRestraintDecision(stubGame({ leadLinks: 2,
      pending: { villageId: 'warm' } }), ctx2, 'v1'), null);
    assert.strictEqual(ctx2.restraintReleaseLog.length, 1);
    const e = ctx2.restraintReleaseLog[0];
    assert.strictEqual(e.reason, 'not-current-target');
    assert.strictEqual(e.targetId, 'cold');
    assert.strictEqual(e.known, true);
    // picker: released raise accepts, restrained raise declines.
    const choices = [{ id: 'link:accept' }, { id: 'link:decline' }, { id: 'ask' }];
    assert.strictEqual(POL.pickTalkChoice(choices,
      { __salt: 'v1@30#1', __leadRestraint: d }).id, 'link:decline');
    assert.strictEqual(POL.pickTalkChoice(choices,
      { __salt: 'v1@30#1', __leadRestraint: null }).id, 'link:accept');
  });
  ok('target: pending target protected before arrival; no target = no restraint', () => {
    setEnv({ ...SUB, RESTRAINTRELEASE: 'target' });
    const ctx = { courtWarmLog: [], courtWarmPendingId: 'cold' };
    const d = POL.leadRestraintDecision(stubGame({ leadLinks: 0,
      pending: { villageId: 'cold' } }), ctx, 'v1');
    assert.ok(d && d.targetId === 'cold');
    const ctx2 = { courtWarmLog: [] };
    assert.strictEqual(POL.leadRestraintDecision(stubGame({ leadLinks: 3,
      pending: { villageId: 'warm' } }), ctx2, 'v1'), null);
    assert.strictEqual(ctx2.restraintReleaseLog[0].targetId, null);
  });
  ok('expiry: age<=14 restrains (boundary), age 15 releases courted-expired', () => {
    setEnv({ ...SUB, RESTRAINTRELEASE: 'expiry' });
    assert.strictEqual(POL.RESTRAINTRELEASE_EXPIRY_DAYS, 14);
    const ctx = { courtWarmLog: [{ day: 16, id: 'cold', arrived: true }] };
    const d = POL.leadRestraintDecision(stubGame({ day: 30, leadLinks: 0,
      pending: { villageId: 'cold' } }), ctx, 'v1');
    assert.ok(d && d.mode === 'expiry' && d.courtedAge === 14);
    const ctx2 = { courtWarmLog: [{ day: 15, id: 'cold', arrived: true }] };
    assert.strictEqual(POL.leadRestraintDecision(stubGame({ day: 30,
      leadLinks: 2, pending: { villageId: 'cold' } }), ctx2, 'v1'), null);
    assert.strictEqual(ctx2.restraintReleaseLog[0].reason, 'courted-expired');
    assert.strictEqual(ctx2.restraintReleaseLog[0].courtedAge, 15);
    // pending counts age 0 even if last arrival is old.
    const ctx3 = { courtWarmLog: [{ day: 1, id: 'cold', arrived: true }],
      courtWarmPendingId: 'cold' };
    const d3 = POL.leadRestraintDecision(stubGame({ day: 30, leadLinks: 0,
      pending: { villageId: 'cold' } }), ctx3, 'v1');
    assert.ok(d3 && d3.courtedAge === 0);
  });
  ok('expiry: never-courted warm/cap fire releases not-recently-courted', () => {
    setEnv({ ...SUB, RESTRAINTRELEASE: 'expiry' });
    const ctx = { courtWarmLog: [{ day: 29, id: 'cold', arrived: true }] };
    assert.strictEqual(POL.leadRestraintDecision(stubGame({ day: 30,
      leadLinks: 2, pending: { villageId: 'warm' } }), ctx, 'v1'), null);
    const e = ctx.restraintReleaseLog[0];
    assert.strictEqual(e.reason, 'not-recently-courted');
    assert.strictEqual(e.courtedAge, null);
    assert.strictEqual(e.warm, true);
  });
  ok('bonds2: old protection at bonds<2, release at bonds>=2, silent at bonds>=3', () => {
    setEnv({ ...SUB, RESTRAINTRELEASE: 'bonds2' });
    const ctx = ctxBoth();
    const d = POL.leadRestraintDecision(stubGame({ leadLinks: 2, bonds: 1,
      pending: { villageId: 'warm' } }), ctx, 'v1');
    assert.ok(d && d.mode === 'bonds2' && d.bonds === 1);
    assert.ok(!ctx.restraintReleaseLog);
    const ctx2 = ctxBoth();
    assert.strictEqual(POL.leadRestraintDecision(stubGame({ leadLinks: 2,
      bonds: 2, pending: { villageId: 'warm' } }), ctx2, 'v1'), null);
    assert.strictEqual(ctx2.restraintReleaseLog[0].reason, 'bonds>=2');
    assert.strictEqual(ctx2.restraintReleaseLog[0].bonds, 2);
    const ctx3 = ctxBoth();
    assert.strictEqual(POL.leadRestraintDecision(stubGame({ leadLinks: 2,
      bonds: 3, pending: { villageId: 'warm' } }), ctx3, 'v1'), null);
    assert.ok(!ctx3.restraintReleaseLog); // old AB also silent at bonds>=3
  });
  ok('broken control: unknown fire never restrained or release-logged, all modes', () => {
    for (const mode of ['target', 'expiry', 'bonds2']) {
      setEnv({ ...SUB, RESTRAINTRELEASE: mode });
      const ctx = ctxBoth();
      assert.strictEqual(POL.leadRestraintDecision(stubGame({ leadLinks: 3,
        bonds: 2, pending: { villageId: 'warm' }, known: [] }), ctx, 'v1'), null);
      assert.ok(!ctx.restraintReleaseLog, mode);
    }
  });
  ok('release log dedups once per fire', () => {
    setEnv({ ...SUB, RESTRAINTRELEASE: 'target' });
    const ctx = ctxBoth();
    for (let i = 0; i < 3; i++)
      POL.leadRestraintDecision(stubGame({ leadLinks: 2,
        pending: { villageId: 'warm' } }), ctx, 'v1');
    assert.strictEqual(ctx.restraintReleaseLog.length, 1);
  });
  ok('absent/=0/invalid: old AB decision matrix exact, no release log, no mode field', () => {
    for (const v of [null, '0', 'bogus']) {
      setEnv({ ...SUB, RESTRAINTRELEASE: v });
      const ctx = ctxBoth();
      let d = POL.leadRestraintDecision(stubGame({ leadLinks: 2,
        pending: { villageId: 'warm' } }), ctx, 'v1');
      assert.ok(d && d.reason === 'courted' && !('mode' in d), String(v));
      d = POL.leadRestraintDecision(stubGame({ leadLinks: 2,
        pending: { villageId: 'cold' },
        peers: [{ id: 'cold', name: 'Cold', opinion: 3 }] }),
        { courtWarmLog: [] }, 'v1');
      assert.ok(d && d.reason === 'lead-cap');
      d = POL.leadRestraintDecision(stubGame({ leadLinks: 0,
        pending: { villageId: 'warm' } }), { courtWarmLog: [] }, 'v1');
      assert.ok(d && d.reason === 'warm');
      assert.strictEqual(POL.leadRestraintDecision(stubGame({ leadLinks: 1,
        pending: { villageId: 'cold' } }), { courtWarmLog: [] }, 'v1'), null);
      assert.ok(!ctx.restraintReleaseLog);
    }
  });
  ok('inert without LEADRESTRAINT; mode parser exact', () => {
    setEnv({ ...SUB, LEADRESTRAINT: null, RESTRAINTRELEASE: 'target' });
    assert.strictEqual(POL.leadRestraintDecision(stubGame({ leadLinks: 3,
      pending: { villageId: 'cold' } }), ctxBoth(), 'v1'), null);
    for (const [v, want] of [['target','target'],['expiry','expiry'],
        ['bonds2','bonds2'],['0',null],[null,null],['TARGET',null]]) {
      setEnv({ ...SUB, RESTRAINTRELEASE: v });
      assert.strictEqual(POL.restraintReleaseMode(), want, String(v));
    }
  });
  ok('caps constants: sequential caps under LEADRESTRAINT variants', () => {
    assert.strictEqual(POL.LEADRESTRAINT_MAX_TRIPS, 12);
    assert.strictEqual(POL.LEADRESTRAINT_MAX_ATTEMPTS, 24);
    setEnv({ ...SUB, RESTRAINTRELEASE: 'expiry' });
    const ctx = { courtWarmTrips: 6, courtWarmAttempts: 6, courtWarmLastDay: 1 };
    const g = stubGame({ peers: [
      { id: 'far', name: 'Far', x: 0, y: 0, opinion: 0, trust: 0, pantryKcal: 1000 }] });
    g.playerPackKcal = () => 0;
    POL.courtWarmVerb(g, ctx); // stub walk may throw; attempt counts first
    assert.strictEqual(ctx.courtWarmAttempts, 7);
  });
  ok('absent vs =0 deep identity on full seed run (AB on, old shape)', () => {
    const run = mode => JSON.parse(execFileSync(process.execPath,
      [__filename], { env: { ...process.env, RR_EQUIV: mode },
        encoding: 'utf8', timeout: 300000 }).trim().split('\n').pop());
    const a = run('absent'), b = run('0');
    assert.deepStrictEqual(b, a);
    assert.deepStrictEqual(a.releaseLog, []);
    console.log('  equiv summary: ' + JSON.stringify(a).slice(0, 300));
  });
  console.log('PASS ' + pass + '/' + pass);
}
