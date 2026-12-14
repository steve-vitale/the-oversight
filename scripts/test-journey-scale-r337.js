// test-journey-scale-r337.js — proof for charter-road staging
// (CHARTERVOICE game voice + TRADEPEER policy verb + analyzer).
// Prereg: evidence/2026-12-06/journey-scale-r337-prereg.md.
// Staged fixtures + broken controls. Run pre- and post-panel.
// Usage: node scripts/test-journey-scale-r337.js
'use strict';
const path = require('path');
const assert = require('assert');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const POL = require(path.join(__dirname, 'policies', 'competent'));
const AN = require(path.join(__dirname, 'journey-scale-r337-analyze'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }

(async () => {
  const { Game } = await loadGame({ seed: 175109, mode: 'proof-r337', fullTelemetry: false });
  await quietLog(async () => { await setupGame(Game); });
  const says = [];
  const origSay = Game.say;
  Game.say = function (t) { if (typeof t === 'string') says.push(t); return origSay.apply(this, arguments); };

  function stage(opts) {
    opts = opts || {};
    const st = Game.state;
    st.scholar.day = opts.day != null ? opts.day : 100;
    st.scholar.exiled = false; st.scholar.joinedVillage = null;
    st.networkLive = opts.regional !== false;
    st.networkLiveDay = 40;
    st.nationalLive = false; st.globalLive = false;
    st.pendingCounter = opts.pendingCounter || null;
    st._charterVoice = undefined;
    Game.over = false; Game.won = false; Game.villageLost = false;
    const links = Game.hierarchyState(); links.length = 0;
    const ovs = st.otherVillages.slice(0, 4);
    assert.ok(ovs.length >= 3, 'need other villages');
    ovs.forEach((ov, i) => {
      ov.opinion = 0; ov.generated = false; ov.rumored = false;
      ov.courtshipDeclined = null;
      // clear lore for player knower
      try { delete Game.villageLoreOf(Game.playerKnowerId())[ov.id]; } catch (e) {}
    });
    const peer = ovs[0];
    peer.opinion = opts.opinion != null ? opts.opinion : 25;
    if (opts.known !== false)
      Game.recordVillageLore(Game.playerKnowerId(), peer.id, { how: 'visit' });
    if (opts.bonds) {
      for (let i = 0; i < opts.bonds; i++)
        links.push({ id: 'proofbond' + i, kind: 'trade', a: 'haven', b: 'proofpeer' + i,
          primary: null, subordinate: null, trust: 45, status: 'active',
          day: 60, history: [], tariffRate: 1000 });
    }
    try { const pg = Game.progState(); if (pg) pg.ladderCapstone = opts.delivered || null; } catch (e) {}
    says.length = 0;
    return { peer, ovs };
  }

  await aok('voice: eligible fires truthful line', async () => {
    delete process.env.CHARTERVOICE;
    const { peer } = stage({});
    const fired = Game._charterRoadVoice();
    assert.strictEqual(fired, true);
    assert.strictEqual(says.length, 1, JSON.stringify(says));
    const line = says[0];
    assert.ok(/charter road/i.test(line), line);
    assert.ok(line.includes(peer.name), line);
    assert.ok(/\bnone of three\b/i.test(line), line);
    assert.ok(/1,000/.test(line) && /no mutual defense/i.test(line), line);
    assert.ok(!/^Someone/.test(line), line);
    assert.strictEqual(peer.opinion, 25, 'opinion untouched');
  });

  await aok('voice: CHARTERVOICE=0 silent, no marks (broken control)', async () => {
    process.env.CHARTERVOICE = '0';
    stage({});
    assert.strictEqual(Game._charterRoadVoice(), false);
    assert.strictEqual(says.length, 0);
    assert.strictEqual(Game.state._charterVoice, undefined);
    delete process.env.CHARTERVOICE;
  });

  await aok('voice: unknown peer silent (perception gate)', async () => {
    stage({ known: false });
    assert.strictEqual(Game._charterRoadVoice(), false);
    assert.strictEqual(says.length, 0);
  });

  await aok('voice: opinion 9 silent', async () => {
    stage({ opinion: 9 });
    assert.strictEqual(Game._charterRoadVoice(), false);
    assert.strictEqual(says.length, 0);
  });

  await aok('voice: bonds>=3 silent', async () => {
    stage({ bonds: 3 });
    assert.strictEqual(Game._charterRoadVoice(), false);
    assert.strictEqual(says.length, 0);
  });

  await aok('voice: capstone delivered silent', async () => {
    stage({ delivered: 'trade_charter' });
    assert.strictEqual(Game._charterRoadVoice(), false);
    assert.strictEqual(says.length, 0);
  });

  await aok('voice: below regional silent', async () => {
    stage({ regional: false });
    assert.strictEqual(Game._charterRoadVoice(), false);
    assert.strictEqual(says.length, 0);
  });

  await aok('voice: pendingCounter silent; linked peer silent', async () => {
    const { peer } = stage({ pendingCounter: { targetId: 'x', kind: 'trade' } });
    assert.strictEqual(Game._charterRoadVoice(), false);
    stage({});
    Game.hierarchyState().push({ id: 'prooflink', kind: null, primary: 'haven',
      subordinate: peer.id, trust: 40, status: 'active', day: 60, history: [] });
    assert.strictEqual(Game._charterRoadVoice(), false);
    assert.strictEqual(says.length, 0);
  });

  await aok('voice: throttle 7d global + 14d per peer, then re-fires', async () => {
    const { peer, ovs } = stage({ day: 100 });
    assert.strictEqual(Game._charterRoadVoice(), true);
    Game.state.scholar.day = 106; says.length = 0;
    assert.strictEqual(Game._charterRoadVoice(), false, 'global throttle');
    Game.state.scholar.day = 107;
    assert.strictEqual(Game._charterRoadVoice(), false, 'peer throttle');
    // second eligible peer may be named once global throttle passes
    const peer2 = ovs[1]; peer2.opinion = 20;
    Game.recordVillageLore(Game.playerKnowerId(), peer2.id, { how: 'visit' });
    assert.strictEqual(Game._charterRoadVoice(), true, 'second peer fires');
    assert.ok(says[says.length - 1].includes(peer2.name));
    Game.state.scholar.day = 114; says.length = 0;
    assert.strictEqual(Game._charterRoadVoice(), true, 'first peer re-fires at 14d');
    assert.ok(says[0].includes(peer.name), says[0]);
  });

  ok('voice: line builder deterministic, variants truthful', () => {
    const seen = new Set();
    for (let d = 90; d < 130; d++) {
      const line = Game._charterVoiceLine('Mara', 'Stonebridge', d % 3, d, 'stonebridge');
      assert.ok(/charter road/i.test(line) && line.includes('Stonebridge'));
      assert.ok(/1,000/.test(line) && /no mutual defense/i.test(line));
      assert.ok(new RegExp('\\b' + ['none', 'one', 'two'][d % 3] + ' of three\\b', 'i').test(line), line);
      seen.add(line.replace(/none|one|two/, 'N'));
    }
    assert.ok(seen.size >= 3, 'variants rotate: ' + seen.size);
    assert.strictEqual(
      Game._charterVoiceLine('Mara', 'Stonebridge', 1, 100, 'x'),
      Game._charterVoiceLine('Mara', 'Stonebridge', 1, 100, 'x'));
  });

  // ---- TRADEPEER policy verb (stub Game) ----
  function stubGame(opts) {
    opts = opts || {};
    const calls = [];
    const st = {
      scholar: { day: opts.day != null ? opts.day : 100, exiled: false, joinedVillage: null },
      pendingCounter: opts.pendingCounter || null,
      otherVillages: opts.peers || [
        { id: 'alpha', name: 'Alpha', opinion: 30 },
        { id: 'beta', name: 'Beta', opinion: 15 }],
    };
    return { calls, state: st, over: false, won: false, villageLost: false,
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

  ok('tradepeer: off = zero reads, no ctx writes (broken control)', () => {
    delete process.env.TRADEPEER;
    const g = stubGame({ outcome: 'link' }); const ctx = {};
    assert.strictEqual(POL.tradePeerVerb(g, ctx), null);
    assert.strictEqual(g.calls.length, 0);
    assert.deepStrictEqual(ctx, {});
  });

  ok('tradepeer: on proposes best-opinion eligible peer only', () => {
    process.env.TRADEPEER = '1';
    const g = stubGame({ outcome: 'link' }); const ctx = {};
    assert.strictEqual(POL.tradePeerVerb(g, ctx), 'link');
    assert.deepStrictEqual(g.calls, ['alpha']);
    assert.strictEqual(ctx.tradePeerFormed, 1);
  });

  ok('tradepeer: 7d throttle between proposals', () => {
    const g = stubGame({ outcome: 'link' }); const ctx = {};
    POL.tradePeerVerb(g, ctx);
    g.state.scholar.day = 106;
    assert.strictEqual(POL.tradePeerVerb(g, ctx), 0);
    assert.strictEqual(g.calls.length, 1);
    g.state.scholar.day = 107;
    POL.tradePeerVerb(g, ctx);
    assert.strictEqual(g.calls.length, 2);
  });

  ok('tradepeer: decline cooldown 28d, other peer asked meanwhile', () => {
    const g = stubGame({ outcome: (id) => id === 'alpha' ? null : { id: 'l2' } });
    const ctx = {};
    assert.strictEqual(POL.tradePeerVerb(g, ctx), 'declined');
    g.state.scholar.day = 108;
    assert.strictEqual(POL.tradePeerVerb(g, ctx), 'link');
    assert.deepStrictEqual(g.calls, ['alpha', 'beta']);
    // alpha still cooling at day 120; eligible list excludes her
    g.state.scholar.day = 120;
    const elig = POL.tradePeerEligible(g, ctx);
    assert.ok(!elig.peers.some(p => p.id === 'alpha'));
    g.state.scholar.day = 129; // 29d after decline
    const elig2 = POL.tradePeerEligible(g, ctx);
    assert.ok(elig2.peers.some(p => p.id === 'alpha'));
  });

  ok('tradepeer: walked counter counts as decline', () => {
    const g = stubGame({ outcome: 'counter' }); const ctx = {};
    assert.strictEqual(POL.tradePeerVerb(g, ctx), 'counter');
    // COUNTER_ANSWER walks: pendingCounter cleared, no link
    g.state.pendingCounter = null;
    g.state.scholar.day = 101;
    POL.tradePeerVerb(g, ctx);
    assert.strictEqual(ctx.tradePeerWalked, 1);
    assert.strictEqual(ctx.tradePeerDeclined.alpha, 101);
  });

  ok('tradepeer: ineligible shapes never propose', () => {
    for (const opts of [
      { rank: 'village' }, { bonds: 3 }, { delivered: 'feast_embassy' },
      { pendingCounter: { targetId: 'x' } }, { known: [] },
      { linked: ['alpha', 'beta'] },
      { peers: [{ id: 'alpha', name: 'Alpha', opinion: 9 }] },
    ]) {
      const g = stubGame(Object.assign({ outcome: 'link' }, opts));
      const ctx = {};
      POL.tradePeerVerb(g, ctx);
      assert.strictEqual(g.calls.length, 0, JSON.stringify(opts));
    }
    delete process.env.TRADEPEER;
  });

  // ---- analyzer fixtures ----
  function seedRec(arm, over) {
    return Object.assign({ seed: 1, arm, gameDays: 120, endReason: 'won',
      won: true, villageLost: false, maxWave: 5, ctx: {},
      daily: [{ day: 90, scaleRank: 'regional', nationalLive: false,
        cap: { tradeActive: 1 },
        charter: { rank: 'regional', tradeBonds: 1, eligible: [{ id: 'a', name: 'Alpha', opinion: 20 }],
          charterReady: false, capstoneDelivered: null, nationalShape: null } }],
      calls: { proposeTrade: [{ day: 80, args: ['a'], ret: { ok: true } }],
        answerCounter: [] },
      charterVoice: [{ day: 79, bonds: 0, eligibleNames: ['Alpha'],
        line: 'Mara: "The charter road — Alpha, none of three, tariff 1,000, no mutual defense."' }],
      deaths: [], instrumentErrors: [] }, over || {});
  }
  ok('analyzer: planted seed classified, voice truthful', () => {
    const r = AN.classifySeed(seedRec('on'));
    assert.strictEqual(r.maxBonds, 1);
    assert.strictEqual(r.formed, 1);
    assert.strictEqual(r.untruthful.length, 0);
    assert.strictEqual(r.residual, 0);
  });
  ok('analyzer: untruthful line caught (broken control)', () => {
    const rec = seedRec('on');
    rec.charterVoice = [{ day: 79, bonds: 2, eligibleNames: ['Beta'],
      line: 'Mara: "The charter road — Alpha, none of three."' }];
    const r = AN.classifySeed(rec);
    assert.strictEqual(r.untruthful.length, 1);
  });
  ok('analyzer: residual on missing census (broken control)', () => {
    const r = AN.classifySeed(seedRec('off', { daily: [] }));
    assert.strictEqual(r.residual, 1);
  });
  ok('analyzer: verdict clauses bind', () => {
    const off = Array.from({ length: 8 }, () => AN.classifySeed(seedRec('off', {
      daily: [{ day: 90, scaleRank: 'regional', nationalLive: false, cap: { tradeActive: 0 },
        charter: { rank: 'regional', tradeBonds: 0, eligible: [], charterReady: false,
          capstoneDelivered: null, nationalShape: null } }],
      calls: { proposeTrade: [], answerCounter: [] }, charterVoice: [] })));
    const on = Array.from({ length: 8 }, (_, i) => AN.classifySeed(seedRec('on', {
      daily: [{ day: 90, scaleRank: 'regional', nationalLive: false,
        cap: { tradeActive: i === 0 ? 3 : 1 },
        charter: { rank: 'regional', tradeBonds: i === 0 ? 3 : 1,
          eligible: [{ id: 'a', name: 'Alpha', opinion: 20 }],
          charterReady: false, capstoneDelivered: null, nationalShape: null } }] })));
    const v = AN.verdict(off, on);
    assert.strictEqual(v.primary, true, JSON.stringify(v.primaryClauses));
    assert.strictEqual(v.voice, true);
    assert.strictEqual(v.guardrail, true);
    assert.strictEqual(v.go, true);
    const v2 = AN.verdict(off, off);
    assert.strictEqual(v2.primary, false, 'off-vs-off must not GO');
  });

  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exit(1); });
