// test-thirdpace-b.js — proof for THIRDPACE wave-5
// pacing (arm sim-thirdpace-b). Prereg:
// evidence/2026-12-19/sim-thirdpace-b-prereg.md.
// Effect-first: staged trade-committed uw4 veterans<2
// fixture — THIRDPACE=1 (+THIRDSUPPLY=1) issues a hunt
// (legs walked, log entry, _w5Commit set, visible
// wave-4 monster engaged); absent/=0/bogus exact old;
// THIRDPACE without THIRDSUPPLY inert; uncommitted /
// veterans-banked / unhealthy: no hunt; _w5Commit
// cleared when not live; absent vs =0 deep identity
// full seed run (supply on, seed 291999 proof-only).
// Usage: node scripts/test-thirdpace-b.js
'use strict';
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');

if (process.env.TP_EQUIV) {
  (async () => {
    const { loadGame, setupGame, runDays, quietLog } =
      require(path.join(__dirname, 'sim-harness'));
    const DRV = require(path.join(__dirname, 'thirdpace-b-driver'));
    const { competent } = require(path.join(__dirname, 'policies', 'competent'));
    DRV.setFlags('control'); // AB + commit + supply, THIRDPACE absent
    if (process.env.TP_EQUIV === '0') process.env.THIRDPACE = '0';
    else delete process.env.THIRDPACE; // absent
    const { Game } = await loadGame({ seed: 291999, mode: 'proof-thirdpace-b', fullTelemetry: false });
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
      cwLog: ctxRef ? (ctxRef.courtWarmLog || []) : null,
      detours: ctxRef && ctxRef.thirdSupplyDetours != null
        ? ctxRef.thirdSupplyDetours : null,
      paceHunts: ctxRef && ctxRef.thirdPaceHunts != null
        ? ctxRef.thirdPaceHunts : null,
      paceLog: ctxRef ? (ctxRef.thirdPaceLog || null) : null,
      w5Commit: ctxRef && ctxRef._w5Commit != null
        ? ctxRef._w5Commit : null,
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
      'THIRDSUPPLY','THIRDPACE']) {
      if (o[k] == null) delete process.env[k]; else process.env[k] = o[k];
    }
  }
  const SUB = { TRADEPEER: '1', CHARTERCOURT: '1', COURTWARM: '1',
    OPINIONWARM: '1', ASKATWARM: '1', LEADRESTRAINT: '1',
    SHAPECOMMIT: 'commit', THIRDSUPPLY: '1' };
  // Trade-committed scholar at home (4,4), uw4, veterans
  // short; revealed thickets at (4,2) and (2,4); a
  // visible wave-4 monster stands on (4,2).
  function stubGame(opts) {
    opts = opts || {};
    const G = {
      state: { scholar: { day: opts.day != null ? opts.day : 60,
          kcal: opts.kcal != null ? opts.kcal : 2000,
          hydration: 80, hp: opts.hp != null ? opts.hp : 100,
          maxHp: 100, mx: 4, my: 4 },
        village: { px: 4, py: 4 }, pendingCounter: null,
        otherVillages: [] },
      map: { px: 4, py: 4, worldSize: 9 },
      data: { monsters: [{ id: 'w4beast', wave: 4 },
        { id: 'w1beast', wave: 1 }] },
      over: false, won: false, villageLost: false, tbfight: null,
      unlockedWave: () => opts.uw != null ? opts.uw : 4,
      waveCombatReadiness: (w) => ({ wave: w,
        veterans: opts.veterans != null ? opts.veterans : 0,
        ready: false, short: ['veterans'] }),
      deedState: () => ({ wavesFaced: opts.faced || {} }),
      _peerLinks: () => Array.from(
        { length: opts.bonds != null ? opts.bonds : 2 }, () => ({})),
      travelTargets: () => [{ x: 4, y: 2, d: 2 }, { x: 2, y: 4, d: 2 },
        { x: 4, y: 4, d: 0 }, { x: 5, y: 5, d: 2 }],
      tileAt: (x, y) => {
        if (x === 4 && y === 2) return { type: 'thicket', revealed: true };
        if (x === 2 && y === 4) return { type: 'forest', revealed: true };
        if (x === 5 && y === 5) return { type: 'thicket', revealed: false };
        return { type: 'haven', revealed: true };
      },
      travelTo: (x, y) => { G.map.px = x; G.map.py = y;
        G.travels.push([x, y]); return true; },
      travels: [],
      monsterAt: (x, y) => (x === 4 && y === 2 && !opts.noMonster)
        ? { id: opts.monster || 'w4beast', mx: 6, my: 4 } : null,
      pathStep: (x, y) => {
        const s = G.state.scholar;
        s.mx = x; s.my = y;
        if (x >= 5) G.tbfight = { id: 'f1', over: false };
        return true;
      },
    };
    return G;
  }
  const committedCtx = () => ({ shapeCommit: { shape: 'trade', day: 20 } });

  ok('THIRDPACE=1 hunts: legs walked, wave-4 engaged, _w5Commit set', () => {
    setEnv({ ...SUB, THIRDPACE: '1' });
    assert.strictEqual(POL.thirdPaceOn(), true);
    const G = stubGame(); const ctx = committedCtx();
    const entry = POL.thirdPaceVerb(G, ctx);
    assert.ok(entry && entry.legs >= 1, JSON.stringify(entry));
    assert.strictEqual(entry.uw, 4);
    assert.strictEqual(entry.veterans, 0);
    assert.strictEqual(entry.engaged, true);
    assert.strictEqual(ctx.thirdPaceHunts, 1);
    assert.strictEqual(ctx.thirdPaceEngaged, 1);
    assert.strictEqual(ctx._w5Commit, true);
    assert.deepStrictEqual(ctx.thirdPaceLog, [entry]);
    assert.ok(G.travels.length >= 1, 'travel legs walked');
  });
  ok('absent/=0/bogus: exact old — no hunt, no fields, no travel', () => {
    for (const v of [null, '0', 'bogus', 'yes']) {
      setEnv({ ...SUB, THIRDPACE: v });
      assert.strictEqual(POL.thirdPaceOn(), false, String(v));
      const G = stubGame(); const ctx = committedCtx();
      assert.strictEqual(POL.thirdPaceVerb(G, ctx), null);
      assert.strictEqual(ctx.thirdPaceHunts, undefined);
      assert.strictEqual(ctx.thirdPaceLog, undefined);
      assert.strictEqual(ctx._w5Commit, undefined);
      assert.deepStrictEqual(G.travels, []);
      assert.deepStrictEqual([G.map.px, G.map.py], [4, 4]);
    }
  });
  ok('THIRDPACE=1 without THIRDSUPPLY is inert', () => {
    setEnv({ ...SUB, THIRDSUPPLY: null, THIRDPACE: '1' });
    assert.strictEqual(POL.thirdPaceOn(), false);
    const G = stubGame(); const ctx = committedCtx();
    assert.strictEqual(POL.thirdPaceVerb(G, ctx), null);
    assert.deepStrictEqual(G.travels, []);
    setEnv({ ...SUB, THIRDSUPPLY: '0', THIRDPACE: '1' });
    assert.strictEqual(POL.thirdPaceOn(), false);
  });
  ok('uncommitted / veterans banked / unhealthy / spacing: no hunt', () => {
    setEnv({ ...SUB, THIRDPACE: '1' });
    let G = stubGame({ bonds: 2 }); let ctx = {};
    assert.strictEqual(POL.thirdPaceVerb(G, ctx), 0);
    assert.deepStrictEqual(G.travels, []);
    assert.strictEqual(ctx._w5Commit, false);
    G = stubGame({ veterans: 2 }); ctx = committedCtx();
    assert.strictEqual(POL.thirdPaceVerb(G, ctx), 0);
    assert.deepStrictEqual(G.travels, []);
    G = stubGame({ hp: 50 }); ctx = committedCtx();
    assert.strictEqual(POL.thirdPaceVerb(G, ctx), 0);
    assert.deepStrictEqual(G.travels, []);
    assert.strictEqual(ctx._w5Commit, true); // live, just not hunting hurt
    G = stubGame({ day: 61 }); ctx = committedCtx();
    ctx.thirdPaceLastDay = 60;
    assert.strictEqual(POL.thirdPaceVerb(G, ctx), 0);
    assert.deepStrictEqual(G.travels, []);
    // uw5 with faced banked: stands down, commit cleared
    G = stubGame({ uw: 5, faced: { a: 5, b: 5 } }); ctx = committedCtx();
    ctx._w5Commit = true;
    assert.strictEqual(POL.thirdPaceVerb(G, ctx), 0);
    assert.strictEqual(ctx._w5Commit, false);
    assert.deepStrictEqual(G.travels, []);
  });
  ok('bonds>=3 alone commits; no-monster hunt walks legs and comes home', () => {
    setEnv({ ...SUB, THIRDPACE: '1' });
    const G = stubGame({ bonds: 3, noMonster: true }); const ctx = {};
    const entry = POL.thirdPaceVerb(G, ctx);
    assert.ok(entry && entry.legs === 2, JSON.stringify(entry));
    assert.strictEqual(entry.engaged, false);
    assert.deepStrictEqual([G.map.px, G.map.py], [4, 4]); // home
  });
  ok('absent vs =0 deep identity on full seed run (supply on)', () => {
    const run = mode => JSON.parse(execFileSync(process.execPath,
      [__filename], { env: { ...process.env, TP_EQUIV: mode },
        encoding: 'utf8', timeout: 300000 }).trim().split('\n').pop());
    const a = run('absent'), b = run('0');
    assert.deepStrictEqual(b, a);
    assert.strictEqual(a.paceHunts, null);
    assert.strictEqual(a.paceLog, null);
    assert.strictEqual(a.w5Commit, null);
    console.log('  equiv summary: ' + JSON.stringify(a).slice(0, 300));
  });
  console.log('PASS ' + pass + '/' + pass);
}
