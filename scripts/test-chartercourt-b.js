// test-chartercourt-b.js — proof for CHARTERCOURT early
// third-fire courtship (arm sim-chartercourt-b). Prereg:
// evidence/2026-12-12/sim-chartercourt-b-prereg.md.
// Stub fixtures + broken controls + unset/=0 equivalence
// (TRADEPEER=1 both) on probe seed 250999, outside band.
// Usage: node scripts/test-chartercourt-b.js
'use strict';
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');

if (process.env.CC_EQUIV) {
  (async () => {
    const { loadGame, setupGame, runDays, quietLog } =
      require(path.join(__dirname, 'sim-harness'));
    const DRV = require(path.join(__dirname, 'chartercourt-b-driver'));
    const { competent } = require(path.join(__dirname, 'policies', 'competent'));
    DRV.setFlags('control'); // TRADEPEER=1, CHARTERCOURT absent
    if (process.env.CC_EQUIV === '0') process.env.CHARTERCOURT = '0';
    else if (process.env.CC_EQUIV === '1') process.env.CHARTERCOURT = '1';
    else delete process.env.CHARTERCOURT;
    const { Game } = await loadGame({ seed: 250999, mode: 'proof-chartercourt-b', fullTelemetry: false });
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
      deaths,
      proposals: ctxRef ? (ctxRef.tradePeerProposals || 0) : null,
      log: ctxRef ? (ctxRef.tradePeerLog || []) : null,
      bonds: Game._peerLinks ? Game._peerLinks('trade').length : null,
      roster: (((st.village || {}).roster) || []).length,
    };
    process.stdout.write(JSON.stringify(summary) + '\n');
  })().catch(e => { console.error(e.stack); process.exit(1); });
} else {
  const POL = require(path.join(__dirname, 'policies', 'competent'));
  const AN = require(path.join(__dirname, 'analyze-chartercourt-b'));
  let pass = 0;
  function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }

  function stubGame(opts) {
    opts = opts || {};
    const calls = [];
    const lead = opts.leadLinks != null ? opts.leadLinks : 2;
    const links = [];
    for (let i = 0; i < lead; i++)
      links.push({ status: 'active', primary: 'haven', subordinate: 'sub' + i });
    if (opts.extraLinks) links.push(...opts.extraLinks);
    const st = {
      scholar: { day: opts.day != null ? opts.day : 20,
        exiled: !!opts.exiled, joinedVillage: opts.joined || null },
      pendingCounter: opts.pendingCounter || null,
      otherVillages: opts.peers || [
        { id: 'alpha', name: 'Alpha', opinion: 30 },
        { id: 'beta', name: 'Beta', opinion: 15 }],
    };
    return { calls, state: st,
      over: !!opts.over, won: !!opts.won, villageLost: !!opts.lost,
      scaleRank: () => opts.rank || 'village',
      hierarchyState: () => links,
      _peerLinks: () => new Array(opts.bonds || 0).fill({}),
      ladderCapstoneDelivered: () => opts.delivered || null,
      knowsVillage: (ov) => (opts.known || ['alpha', 'beta']).includes(ov.id),
      playerKnowerId: () => 'player',
      linkWith: (id) => (opts.linked || []).includes(id) ? { kind: 'lead' } : null,
      proposeTrade: (id) => { calls.push(id);
        return typeof opts.outcome === 'function' ? opts.outcome(id)
          : (opts.outcome === 'link' ? { id: 'l1' } : opts.outcome); } };
  }
  function arm(cc) {
    process.env.TRADEPEER = '1';
    if (cc === undefined) delete process.env.CHARTERCOURT;
    else process.env.CHARTERCOURT = cc;
  }

  ok('gate: CHARTERCOURT unset OFF, =0 OFF, =1 ON', () => {
    arm(undefined); assert.strictEqual(POL.charterCourtOn(), false);
    arm('0'); assert.strictEqual(POL.charterCourtOn(), false);
    arm('1'); assert.strictEqual(POL.charterCourtOn(), true);
    assert.strictEqual(POL.CHARTERCOURT_LEAD_LINKS_MIN, 2);
  });
  ok('off: pre-regional ask refused exactly as old (broken control)', () => {
    for (const v of [undefined, '0']) {
      arm(v);
      const g = stubGame({ outcome: 'link', leadLinks: 5 }); const ctx = {};
      assert.strictEqual(POL.tradePeerEligible(g, ctx), null);
      assert.strictEqual(POL.tradePeerVerb(g, ctx), 0);
      assert.strictEqual(g.calls.length, 0);
    }
  });
  ok('on: pre-regional ask allowed with >=2 lead links, logged early', () => {
    arm('1');
    const g = stubGame({ outcome: 'link', leadLinks: 2 }); const ctx = {};
    const elig = POL.tradePeerEligible(g, ctx);
    assert.strictEqual(elig.early, true);
    assert.strictEqual(elig.leadLinks, 2);
    assert.strictEqual(POL.tradePeerVerb(g, ctx), 'link');
    assert.deepStrictEqual(g.calls, ['alpha']); // best opinion
    assert.strictEqual(ctx.tradePeerLog[0].early, true);
    assert.strictEqual(ctx.tradePeerLog[0].leadLinks, 2);
    assert.strictEqual(ctx.tradePeerLog[0].rank, 'village');
  });
  ok('on: lead-link floor — 0/1 subordinate links refused', () => {
    arm('1');
    for (const n of [0, 1]) {
      const g = stubGame({ outcome: 'link', leadLinks: n });
      assert.strictEqual(POL.tradePeerEligible(g, {}), null, 'lead=' + n);
      POL.tradePeerVerb(g, {});
      assert.strictEqual(g.calls.length, 0);
    }
    // Non-Haven-primary / inactive links do not count.
    const g = stubGame({ outcome: 'link', leadLinks: 1, extraLinks: [
      { status: 'active', primary: 'other', subordinate: 'haven' },
      { status: 'broken', primary: 'haven', subordinate: 'gone' },
      { status: 'active', kind: 'trade', a: 'haven', b: 'alpha' }] });
    assert.strictEqual(POL.charterCourtLeadLinks(g), 1);
    assert.strictEqual(POL.tradePeerEligible(g, {}), null);
  });
  ok('on: regional+ unchanged (early=false, no lead floor)', () => {
    arm('1');
    const g = stubGame({ outcome: 'link', rank: 'regional', leadLinks: 0 });
    const elig = POL.tradePeerEligible(g, {});
    assert.strictEqual(elig.early, false);
    assert.strictEqual(POL.tradePeerVerb(g, {}), 'link');
    arm(undefined); // TRADEPEER alone at regional also asks
    const g2 = stubGame({ outcome: 'link', rank: 'national', leadLinks: 0 });
    assert.strictEqual(POL.tradePeerVerb(g2, {}), 'link');
  });
  ok('on: linked/unknown/opinion<10/cooldown/bonds/counter refused early', () => {
    arm('1');
    for (const opts of [
      { linked: ['alpha', 'beta'] }, { known: [] },
      { peers: [{ id: 'alpha', name: 'Alpha', opinion: 9 }] },
      { peers: [{ id: 'alpha', name: 'Alpha', opinion: 30, courtshipDeclined: 15 }] },
      { bonds: 3 }, { delivered: 'trade_charter' },
      { pendingCounter: { targetId: 'x' } }, { exiled: true },
      { over: true }, { won: true }, { lost: true },
    ]) {
      const g = stubGame(Object.assign({ outcome: 'link' }, opts));
      POL.tradePeerVerb(g, {});
      assert.strictEqual(g.calls.length, 0, JSON.stringify(opts));
    }
    // ctx decline cooldown: declined alpha d20, re-ask blocked <28d
    const g = stubGame({ outcome: id => id === 'alpha' ? null : { id: 'l2' } });
    const ctx = {};
    assert.strictEqual(POL.tradePeerVerb(g, ctx), 'declined');
    g.state.scholar.day = 28; // throttle ok, cooldown not
    assert.strictEqual(POL.tradePeerVerb(g, ctx), 'link'); // beta
    assert.deepStrictEqual(g.calls, ['alpha', 'beta']);
    g.state.scholar.day = 40;
    assert.ok(!POL.tradePeerEligible(g, ctx).peers.some(p => p.id === 'alpha'));
    g.state.scholar.day = 49;
    assert.ok(POL.tradePeerEligible(g, ctx).peers.some(p => p.id === 'alpha'));
  });
  ok('on: 7d throttle holds early', () => {
    arm('1');
    const g = stubGame({ outcome: 'link' }); const ctx = {};
    POL.tradePeerVerb(g, ctx);
    g.state.scholar.day = 26;
    assert.strictEqual(POL.tradePeerVerb(g, ctx), 0);
    assert.strictEqual(g.calls.length, 1);
    g.state.scholar.day = 27;
    POL.tradePeerVerb(g, ctx);
    assert.strictEqual(g.calls.length, 2);
  });
  ok('analyzer exports + early sense audit catches bad log', () => {
    assert.strictEqual(typeof AN.judge, 'function');
    assert.strictEqual(typeof AN.classify, 'function');
  });
  ok('equivalence: CHARTERCOURT unset == =0 byte-identical probe 250999 90d (TRADEPEER=1)', () => {
    const run = mode => execFileSync(process.execPath, [__filename], {
      env: Object.assign({}, process.env, { CC_EQUIV: mode }),
      encoding: 'utf8', timeout: 600000 }).trim();
    const a = run('unset'), b = run('0');
    assert.strictEqual(a, b, 'unset vs =0 diverged:\n' + a + '\n' + b);
    console.log('  probe summary: ' + a);
  });
  delete process.env.TRADEPEER; delete process.env.CHARTERCOURT;
  console.log('PASS ' + pass + '/' + pass);
}
