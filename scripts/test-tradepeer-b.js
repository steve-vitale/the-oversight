// test-tradepeer-b.js — proof for TRADEPEER enablement
// arm (sim-tradepeer-b). Prereg:
// evidence/2026-12-12/sim-tradepeer-b-prereg.md.
// Stub fixtures + broken controls + unset/=0 equivalence
// on a probe seed (246999, outside the judged band).
// Usage: node scripts/test-tradepeer-b.js
'use strict';
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');

// Equivalence child: one probe-seed run, summary JSON only.
if (process.env.TP_EQUIV) {
  (async () => {
    const { loadGame, setupGame, runDays, quietLog } =
      require(path.join(__dirname, 'sim-harness'));
    const DRV = require(path.join(__dirname, 'tradepeer-b-driver'));
    const { competent } = require(path.join(__dirname, 'policies', 'competent'));
    DRV.setFlags('control'); // shipped-default substrate
    if (process.env.TP_EQUIV === '0') process.env.TRADEPEER = '0';
    else if (process.env.TP_EQUIV === '1') process.env.TRADEPEER = '1';
    else delete process.env.TRADEPEER;
    const { Game } = await loadGame({ seed: 246999, mode: 'proof-tradepeer-b', fullTelemetry: false });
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
    const deaths = (((result || {}).samples || {}).deaths || [])
      .map(d => [d.day, d.kind, d.cause].join(':'));
    let rank = null; try { rank = Game.scaleRank(); } catch (e) {}
    const summary = {
      days: result.days, gameDays: (st.scholar || {}).day,
      endReason: result.endReason, won: !!Game.won,
      lost: !!Game.villageLost, rank,
      maxWave: result.maxWaveUnlocked || 1,
      deaths, tradeKeys: ctxRef
        ? Object.keys(ctxRef).filter(k => k.startsWith('tradePeer')).sort() : [],
      bonds: Game._peerLinks ? Game._peerLinks('trade').length : null,
      roster: (((st.village || {}).roster) || []).length,
    };
    process.stdout.write(JSON.stringify(summary) + '\n');
  })().catch(e => { console.error(e.stack); process.exit(1); });
} else {
  const POL = require(path.join(__dirname, 'policies', 'competent'));
  const AN = require(path.join(__dirname, 'analyze-tradepeer-b'));
  let pass = 0;
  function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }

  function stubGame(opts) {
    opts = opts || {};
    const calls = [];
    const st = {
      scholar: { day: opts.day != null ? opts.day : 100,
        exiled: !!opts.exiled, joinedVillage: opts.joined || null },
      pendingCounter: opts.pendingCounter || null,
      otherVillages: opts.peers || [
        { id: 'alpha', name: 'Alpha', opinion: 30 },
        { id: 'beta', name: 'Beta', opinion: 15 }],
    };
    return { calls, state: st,
      over: !!opts.over, won: !!opts.won, villageLost: !!opts.lost,
      scaleRank: () => opts.rank || 'regional',
      _peerLinks: () => new Array(opts.bonds || 0).fill({}),
      ladderCapstoneDelivered: () => opts.delivered || null,
      knowsVillage: (ov) => (opts.known || ['alpha', 'beta']).includes(ov.id),
      playerKnowerId: () => 'player',
      linkWith: (id) => (opts.linked || []).includes(id) ? { kind: 'trade' } : null,
      proposeTrade: (id) => { calls.push(id);
        return typeof opts.outcome === 'function' ? opts.outcome(id)
          : (opts.outcome === 'link' ? { id: 'l1' } : opts.outcome); } };
  }

  ok('gate: unset OFF, =0 OFF, =1 ON (pre-flip semantics)', () => {
    delete process.env.TRADEPEER;
    assert.strictEqual(POL.tradePeerOn(), false);
    process.env.TRADEPEER = '0';
    assert.strictEqual(POL.tradePeerOn(), false);
    process.env.TRADEPEER = '1';
    assert.strictEqual(POL.tradePeerOn(), true);
    delete process.env.TRADEPEER;
  });
  ok('off: zero reads, no ctx writes (broken control)', () => {
    for (const v of [undefined, '0']) {
      if (v === undefined) delete process.env.TRADEPEER;
      else process.env.TRADEPEER = v;
      const g = stubGame({ outcome: 'link' }); const ctx = {};
      assert.strictEqual(POL.tradePeerVerb(g, ctx), null);
      assert.strictEqual(g.calls.length, 0);
      assert.deepStrictEqual(ctx, {});
    }
    delete process.env.TRADEPEER;
  });
  ok('on: proposes best-opinion eligible peer only', () => {
    process.env.TRADEPEER = '1';
    const g = stubGame({ outcome: 'link' }); const ctx = {};
    assert.strictEqual(POL.tradePeerVerb(g, ctx), 'link');
    assert.deepStrictEqual(g.calls, ['alpha']);
    assert.strictEqual(ctx.tradePeerFormed, 1);
    assert.strictEqual(ctx.tradePeerLog[0].opinion, 30);
  });
  ok('on: 7d throttle between proposals', () => {
    const g = stubGame({ outcome: 'link' }); const ctx = {};
    POL.tradePeerVerb(g, ctx);
    g.state.scholar.day = 106;
    assert.strictEqual(POL.tradePeerVerb(g, ctx), 0);
    assert.strictEqual(g.calls.length, 1);
    g.state.scholar.day = 107;
    POL.tradePeerVerb(g, ctx);
    assert.strictEqual(g.calls.length, 2);
  });
  ok('on: decline cooldown 28d, other peer meanwhile', () => {
    const g = stubGame({ outcome: id => id === 'alpha' ? null : { id: 'l2' } });
    const ctx = {};
    assert.strictEqual(POL.tradePeerVerb(g, ctx), 'declined');
    g.state.scholar.day = 108;
    assert.strictEqual(POL.tradePeerVerb(g, ctx), 'link');
    assert.deepStrictEqual(g.calls, ['alpha', 'beta']);
    g.state.scholar.day = 120;
    assert.ok(!POL.tradePeerEligible(g, ctx).peers.some(p => p.id === 'alpha'));
    g.state.scholar.day = 129;
    assert.ok(POL.tradePeerEligible(g, ctx).peers.some(p => p.id === 'alpha'));
  });
  ok('on: engine courtshipDeclined stamp honored', () => {
    const g = stubGame({ outcome: 'link',
      peers: [{ id: 'alpha', name: 'Alpha', opinion: 30, courtshipDeclined: 90 }] });
    const ctx = {};
    POL.tradePeerVerb(g, ctx); // day 100, 10d after stamp
    assert.strictEqual(g.calls.length, 0);
    g.state.scholar.day = 119; // 29d after
    POL.tradePeerVerb(g, ctx);
    assert.deepStrictEqual(g.calls, ['alpha']);
  });
  ok('on: walked counter counts as decline', () => {
    const g = stubGame({ outcome: 'counter' }); const ctx = {};
    assert.strictEqual(POL.tradePeerVerb(g, ctx), 'counter');
    g.state.pendingCounter = null;
    g.state.scholar.day = 101;
    POL.tradePeerVerb(g, ctx);
    assert.strictEqual(ctx.tradePeerWalked, 1);
    assert.strictEqual(ctx.tradePeerDeclined.alpha, 101);
  });
  ok('on: ineligible shapes never propose', () => {
    for (const opts of [
      { rank: 'village' }, { bonds: 3 }, { delivered: 'feast_embassy' },
      { pendingCounter: { targetId: 'x' } }, { known: [] },
      { linked: ['alpha', 'beta'] }, { exiled: true },
      { joined: 'alpha' }, { over: true }, { won: true }, { lost: true },
      { peers: [{ id: 'alpha', name: 'Alpha', opinion: 9 }] },
      { peers: [{ id: 'haven', name: 'Haven', opinion: 50 }] },
    ]) {
      const g = stubGame(Object.assign({ outcome: 'link' }, opts));
      POL.tradePeerVerb(g, {});
      assert.strictEqual(g.calls.length, 0, JSON.stringify(opts));
    }
    delete process.env.TRADEPEER;
  });
  ok('analyzer exports judge/classify', () => {
    assert.strictEqual(typeof AN.judge, 'function');
    assert.strictEqual(typeof AN.classify, 'function');
  });
  ok('equivalence: unset == =0 byte-identical probe seed 246999 90d', () => {
    const run = mode => execFileSync(process.execPath, [__filename], {
      env: Object.assign({}, process.env, { TP_EQUIV: mode }),
      encoding: 'utf8', timeout: 600000 }).trim();
    const a = run('unset'), b = run('0');
    assert.strictEqual(a, b, 'unset vs =0 diverged:\n' + a + '\n' + b);
    const s = JSON.parse(a);
    assert.deepStrictEqual(s.tradeKeys, [], 'off leg wrote tradePeer ctx');
    console.log('  probe summary: ' + a);
  });
  console.log('PASS ' + pass + '/' + pass);
}
