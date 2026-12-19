// test-askwarm-b.js — proof for ASKATWARM + LEADRESTRAINT
// (arm sim-askwarm-b). Prereg:
// evidence/2026-12-18/sim-askwarm-b-prereg.md.
// Stub fixtures (ask gate, restraint decision, picker, caps)
// + absent/=0 equivalence probe on a full seed run.
// Usage: node scripts/test-askwarm-b.js
'use strict';
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');

if (process.env.AW_EQUIV) {
  (async () => {
    const { loadGame, setupGame, runDays, quietLog } =
      require(path.join(__dirname, 'sim-harness'));
    const DRV = require(path.join(__dirname, 'askwarm-b-driver'));
    const { competent } = require(path.join(__dirname, 'policies', 'competent'));
    DRV.setFlags('control'); // substrate all =1, new flags absent
    if (process.env.AW_EQUIV === '0') {
      process.env.ASKATWARM = '0'; process.env.LEADRESTRAINT = '0';
    } else {
      delete process.env.ASKATWARM; delete process.env.LEADRESTRAINT;
    }
    const { Game } = await loadGame({ seed: 276999, mode: 'proof-askwarm-b', fullTelemetry: false });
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
      'ASKATWARM','LEADRESTRAINT']) {
      if (o[k] == null) delete process.env[k]; else process.env[k] = o[k];
    }
  }
  const SUB = { TRADEPEER: '1', CHARTERCOURT: '1', COURTWARM: '1', OPINIONWARM: '1' };
  function stubGame(opts) {
    opts = opts || {};
    const ovs = opts.peers || [
      { id: 'warm', name: 'Warm', x: 4, y: 7, opinion: 11, trust: 20, pantryKcal: 1000 },
      { id: 'cold', name: 'Cold', x: 1, y: 1, opinion: 12, trust: 0, pantryKcal: 1000 }];
    const lead = opts.leadLinks || 0;
    const g = {
      state: { scholar: { day: 12, kcal: 2000, hydration: 80, hp: 100, maxHp: 100 },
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
    return g;
  }
  const courtedCtx = { courtWarmLog: [{ day: 10, id: 'warm', arrived: true }] };

  ok('ask-at-warm fires courted known opinion>=10 at leadLinks<2', () => {
    setEnv({ ...SUB, ASKATWARM: '1' });
    const e = POL.tradePeerEligible(stubGame({ leadLinks: 1 }), courtedCtx);
    assert.ok(e && e.askAtWarmWaiver);
    assert.deepStrictEqual(e.peers.map(p => p.id), ['warm']); // cold non-courted waits
    assert.strictEqual(e.peers[0].courted, true);
  });
  ok('broken control: ask below opinion 10 must not fire', () => {
    setEnv({ ...SUB, ASKATWARM: '1' });
    const g = stubGame({ leadLinks: 0, peers: [
      { id: 'warm', name: 'Warm', opinion: 9, trust: 20 }] });
    const e = POL.tradePeerEligible(g, courtedCtx);
    assert.ok(!e || e.peers.length === 0);
    const g2 = stubGame({ leadLinks: 2, peers: [
      { id: 'warm', name: 'Warm', opinion: 9, trust: 20 }] });
    assert.strictEqual(POL.tradePeerEligible(g2, courtedCtx).peers.length, 0);
  });
  ok('ask-at-warm off/=0: lead floor exact', () => {
    for (const v of [null, '0']) {
      setEnv({ ...SUB, ASKATWARM: v });
      assert.strictEqual(POL.tradePeerEligible(stubGame({ leadLinks: 1 }), courtedCtx), null);
      const e = POL.tradePeerEligible(stubGame({ leadLinks: 2 }), courtedCtx);
      assert.ok(e && !e.askAtWarmWaiver && e.peers.length === 2);
    }
  });
  ok('ask-at-warm never asks unknown or linked fire', () => {
    setEnv({ ...SUB, ASKATWARM: '1' });
    assert.strictEqual(POL.tradePeerEligible(
      stubGame({ leadLinks: 0, known: ['cold'] }), courtedCtx).peers.length, 0);
    assert.strictEqual(POL.tradePeerEligible(
      stubGame({ leadLinks: 0, linked: ['warm'] }), courtedCtx).peers.length, 0);
  });
  ok('restraint decision: cap / courted / warm terms', () => {
    setEnv({ ...SUB, LEADRESTRAINT: '1' });
    const pend = { villageId: 'cold' };
    let d = POL.leadRestraintDecision(stubGame({ leadLinks: 2, pending: pend }), {}, 'v1');
    assert.ok(d && d.reason === 'warm' && d.known); // cold opinion 12
    d = POL.leadRestraintDecision(stubGame({ leadLinks: 2, pending: { villageId: 'warm' },
      peers: [{ id: 'warm', name: 'Warm', opinion: 3 }] }), {}, 'v1');
    assert.ok(d && d.reason === 'lead-cap');
    d = POL.leadRestraintDecision(stubGame({ leadLinks: 0, pending: { villageId: 'warm' },
      peers: [{ id: 'warm', name: 'Warm', opinion: 3 }] }), courtedCtx, 'v1');
    assert.ok(d && d.reason === 'courted');
    // no term: lead<2, not courted, not warm -> no restraint
    d = POL.leadRestraintDecision(stubGame({ leadLinks: 1, pending: { villageId: 'warm' },
      peers: [{ id: 'warm', name: 'Warm', opinion: 3 }] }), {}, 'v1');
    assert.strictEqual(d, null);
  });
  ok('broken control: restraint never blocks unperceived fire', () => {
    setEnv({ ...SUB, LEADRESTRAINT: '1' });
    const d = POL.leadRestraintDecision(stubGame({ leadLinks: 3,
      pending: { villageId: 'warm' }, known: [] }), courtedCtx, 'v1');
    assert.strictEqual(d, null);
  });
  ok('restraint off/=0 and bonds>=3: no decision', () => {
    for (const v of [null, '0']) {
      setEnv({ ...SUB, LEADRESTRAINT: v });
      assert.strictEqual(POL.leadRestraintDecision(
        stubGame({ leadLinks: 3, pending: { villageId: 'warm' } }), courtedCtx, 'v1'), null);
    }
    setEnv({ ...SUB, LEADRESTRAINT: '1' });
    assert.strictEqual(POL.leadRestraintDecision(stubGame({ leadLinks: 3,
      bonds: 3, pending: { villageId: 'warm' } }), courtedCtx, 'v1'), null);
  });
  ok('picker: restraint stamp picks decline, absent picks accept', () => {
    const choices = [{ id: 'link:accept' }, { id: 'link:decline' }, { id: 'ask' }];
    const seen = { __salt: 'v1@12#1', __leadRestraint: { villageId: 'warm' } };
    assert.strictEqual(POL.pickTalkChoice(choices, seen).id, 'link:decline');
    assert.strictEqual(POL.pickTalkChoice(choices, { __salt: 'v1@12#1' }).id, 'link:accept');
    // decline already taken this sitting: no re-pick
    const seen2 = { __salt: 'v1@12#1', __leadRestraint: { villageId: 'warm' },
      'link:decline': 1 };
    assert.notStrictEqual(POL.pickTalkChoice(choices, seen2).id, 'link:decline');
  });
  ok('caps constants: sequential only under LEADRESTRAINT', () => {
    assert.strictEqual(POL.LEADRESTRAINT_MAX_TRIPS, 12);
    assert.strictEqual(POL.LEADRESTRAINT_MAX_ATTEMPTS, 24);
    assert.strictEqual(POL.OPINIONWARM_MAX_TRIPS, 6);
    assert.strictEqual(POL.OPINIONWARM_MAX_ATTEMPTS, 12);
  });
  ok('courtWarmVerb cap gate: trips=6 blocks off, allows restraint', () => {
    // At cap with a live target: off returns 0 before walking;
    // restraint proceeds to an attempt (blocked walk counts).
    const mk = () => stubGame({ peers: [
      { id: 'far', name: 'Far', x: 0, y: 0, opinion: 0, trust: 0, pantryKcal: 1000 }] });
    setEnv({ ...SUB });
    const ctx1 = { courtWarmTrips: 6, courtWarmAttempts: 6, courtWarmLastDay: 1 };
    assert.strictEqual(POL.courtWarmVerb(mk(), ctx1), 0);
    assert.strictEqual(ctx1.courtWarmAttempts, 6);
    setEnv({ ...SUB, LEADRESTRAINT: '1' });
    const ctx2 = { courtWarmTrips: 6, courtWarmAttempts: 6, courtWarmLastDay: 1 };
    const g2 = mk();
    g2.playerPackKcal = () => 0;
    POL.courtWarmVerb(g2, ctx2); // stub walk may throw; attempt counts first
    assert.strictEqual(ctx2.courtWarmAttempts, 7);
  });
  ok('absent vs =0 deep identity on full seed run', () => {
    const run = mode => JSON.parse(execFileSync(process.execPath,
      [__filename], { env: { ...process.env, AW_EQUIV: mode },
        encoding: 'utf8', timeout: 300000 }).trim().split('\n').pop());
    const a = run('absent'), b = run('0');
    assert.deepStrictEqual(b, a);
    console.log('  equiv summary: ' + JSON.stringify(a).slice(0, 300));
  });
  console.log('PASS ' + pass + '/' + pass);
}
