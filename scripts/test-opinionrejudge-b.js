// test-opinionrejudge-b.js — proof for OPINIONWARM talk/share
// opinion verb (arm sim-opinionrejudge-b). Prereg:
// evidence/2026-12-18/sim-opinionrejudge-b-prereg.md.
// Policy stub fixtures + real-engine staged fixture
// (talk/share -> opinion, caps, diminishing, voice,
// perception) + unset/=0 equivalence probe 274999.
// Usage: node scripts/test-opinionrejudge-b.js
'use strict';
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');

if (process.env.OW_EQUIV) {
  (async () => {
    const { loadGame, setupGame, runDays, quietLog } =
      require(path.join(__dirname, 'sim-harness'));
    const DRV = require(path.join(__dirname, 'opinionrejudge-b-driver'));
    const { competent } = require(path.join(__dirname, 'policies', 'competent'));
    DRV.setFlags('control'); // TRADEPEER+CHARTERCOURT+COURTWARM=1, OPINIONWARM absent
    if (process.env.OW_EQUIV === '0') process.env.OPINIONWARM = '0';
    else delete process.env.OPINIONWARM;
    const { Game } = await loadGame({ seed: 274999, mode: 'proof-opinionrejudge-b', fullTelemetry: false });
    await setupGame(Game);
    let ctxRef = null, owVoice = 0;
    const origSay = Game.say;
    Game.say = function (a) {
      if (typeof a === 'string' && /regard for Haven warms/.test(a)) owVoice++;
      return origSay.apply(this, arguments);
    };
    const wrapped = Object.assign({}, competent, {
      daily: function (Gm, ctx) { ctxRef = ctx; return competent.daily(Gm, ctx); },
    });
    let result = null;
    await quietLog(async () => {
      result = await runDays(Game, wrapped, { days: 60, sampleEvery: 30 });
    });
    const st = Game.state || {};
    let rank = null; try { rank = Game.scaleRank(); } catch (e) {}
    const summary = {
      days: result.days, gameDays: (st.scholar || {}).day,
      endReason: result.endReason, won: !!Game.won,
      lost: !!Game.villageLost, rank, owVoice,
      maxWave: result.maxWaveUnlocked || 1,
      deaths: (((result || {}).samples || {}).deaths || [])
        .map(d => [d.day, d.kind, d.cause].join(':')),
      proposals: ctxRef ? (ctxRef.tradePeerProposals || 0) : null,
      cwTrips: ctxRef ? (ctxRef.courtWarmTrips || 0) : null,
      cwAttempts: ctxRef ? (ctxRef.courtWarmAttempts || 0) : null,
      bonds: Game._peerLinks ? Game._peerLinks('trade').length : null,
      roster: (((st.village || {}).roster) || []).length,
      opinions: (st.otherVillages || []).map(o => o.id + ':' + (o.opinion || 0)),
    };
    process.stdout.write(JSON.stringify(summary) + '\n');
  })().catch(e => { console.error(e.stack); process.exit(1); });
} else {
  const POL = require(path.join(__dirname, 'policies', 'competent'));
  let pass = 0;
  function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }

  function stubGame(opts) {
    opts = opts || {};
    const calls = [];
    const ovs = opts.peers || [
      { id: 'warm', name: 'Warm', x: 4, y: 7, opinion: 6, trust: 0, pantryKcal: 1000 }];
    const st = {
      scholar: { day: 10, kcal: 2000, hydration: 80, hp: 100, maxHp: 100 },
      village: { px: 4, py: 4 }, pendingCounter: null, otherVillages: ovs,
    };
    const g = { calls, state: st, map: { px: 4, py: 4 },
      scaleRank: () => 'village', hierarchyState: () => [],
      _peerLinks: () => [],
      ladderCapstoneDelivered: () => null,
      knowsVillage: (ov) => (opts.known || ovs.map(o => o.id)).includes(ov.id),
      playerKnowerId: () => 'player',
      linkWith: (id) => (opts.linked || []).includes(id) ? { kind: 'lead' } : null,
      travelTargets: () => [{ x: g.map.px + 1, y: g.map.py },
        { x: g.map.px - 1, y: g.map.py }, { x: g.map.px, y: g.map.py + 1 },
        { x: g.map.px, y: g.map.py - 1 }]
        .filter(t => t.x >= 0 && t.x <= 8 && t.y >= 0 && t.y <= 8),
      travelTo: (x, y) => { g.map.px = x; g.map.py = y; calls.push(['travel', x, y]); },
      villageTalk: (id) => { calls.push(['talk', id]);
        const ov = ovs.find(o => o.id === id);
        ov.trust = (ov.trust || 0) + (opts.talkTrust != null ? opts.talkTrust : 12); return true; },
      playerPackKcal: () => 0,
      villageShareFood: () => true,
      studyVillageCodex: (id) => { calls.push(['study', id]);
        const ov = ovs.find(o => o.id === id);
        ov._codexOpinionGiven = true; ov.opinion = (ov.opinion || 0) + 3;
        if (opts.studyCrater) ov.trust = 2; // post-study -10 shape
        return 'You study ' + ov.name; },
    };
    return g;
  }
  function arm(v) {
    process.env.TRADEPEER = '1'; process.env.CHARTERCOURT = '1';
    process.env.COURTWARM = '1';
    if (v === undefined) delete process.env.OPINIONWARM;
    else process.env.OPINIONWARM = v;
  }

  ok('gate: OPINIONWARM unset OFF, =0 OFF, =1 ON; caps frozen', () => {
    arm(undefined); assert.strictEqual(POL.opinionWarmOn(), false);
    arm('0'); assert.strictEqual(POL.opinionWarmOn(), false);
    arm('1'); assert.strictEqual(POL.opinionWarmOn(), true);
    assert.strictEqual(POL.OPINIONWARM_MAX_TRIPS, 6);
    assert.strictEqual(POL.OPINIONWARM_MAX_ATTEMPTS, 12);
    assert.strictEqual(POL.OPINIONWARM_TRIP_SPACING, 2);
  });
  ok('policy: revisit same fire after 2d, study not repeated', () => {
    arm('1');
    const g = stubGame(); const ctx = {};
    const e = POL.courtWarmVerb(g, ctx);
    assert.strictEqual(e.arrived, true);
    assert.strictEqual(e.studied, true);
    assert.strictEqual(e.opinionAfter, 9);
    g.state.scholar.day = 11; // spacing: no trip next dawn
    assert.strictEqual(POL.courtWarmVerb(g, ctx), 0);
    g.state.scholar.day = 12; // revisit the chosen fire
    const e2 = POL.courtWarmVerb(g, ctx);
    assert.strictEqual(e2.id, 'warm');
    assert.strictEqual(e2.arrived, true);
    assert.strictEqual(e2.studied, false); // book already honored
    assert.strictEqual(g.calls.filter(c => c[0] === 'study').length, 1);
    assert.strictEqual(ctx.courtWarmTrips, 2);
  });
  ok('trustAtStudy captured at study; cratered trustAfter does not rewrite it', () => {
    arm('1');
    const g = stubGame({ studyCrater: true }); const ctx = {};
    const e = POL.courtWarmVerb(g, ctx);
    assert.strictEqual(e.studied, true);
    assert.strictEqual(e.trustAtStudy, 12); // gate moment
    assert.strictEqual(e.trustAfter, 2); // reported, not gated
  });
  ok('trust<10 at fire: no study, trustAtStudy stays null (broken control shape)', () => {
    arm('1');
    const g = stubGame({ talkTrust: 4 }); const ctx = {};
    const e = POL.courtWarmVerb(g, ctx);
    assert.strictEqual(e.arrived, true);
    assert.strictEqual(e.studied, false);
    assert.strictEqual(e.trustAtStudy, null);
    assert.strictEqual(g.calls.filter(c => c[0] === 'study').length, 0);
  });
  ok('policy off: studied fire refused (exact courtwarm)', () => {
    arm(undefined);
    const g = stubGame({ peers: [
      { id: 'a', name: 'A', x: 5, y: 4, opinion: 0, trust: 0, _codexOpinionGiven: true }] });
    assert.strictEqual(POL.courtWarmVerb(g, {}), 0);
    assert.strictEqual(g.calls.length, 0);
  });
  ok('policy perception: unknown/linked refused under OPINIONWARM', () => {
    arm('1');
    for (const opts of [{ known: [] }, { linked: ['warm'] }]) {
      const g = stubGame(opts);
      assert.strictEqual(POL.courtWarmVerb(g, {}), 0);
      assert.strictEqual(g.calls.length, 0);
    }
  });

  (async () => {
    // Real-engine staged fixture: scholar at a known fire,
    // day 10. Talk +2, share +3 (day cap +5), repeat share
    // capped, next-day talk +2, diminishing + lifetime cap,
    // voiced lines, unknown village gains nothing.
    const { loadGame, setupGame, quietLog } =
      require(path.join(__dirname, 'sim-harness'));
    const DRV = require(path.join(__dirname, 'opinionrejudge-b-driver'));
    DRV.setFlags('treatment');
    const { Game } = await loadGame({ seed: 274999, mode: 'proof-opinionrejudge-fixture', fullTelemetry: false });
    await setupGame(Game);
    const ov = (Game.state.otherVillages || [])[0];
    assert.ok(ov, 'fixture village exists');
    ov.generated = true;
    assert.ok(Game.knowsVillage(ov, Game.playerKnowerId()), 'known');
    assert.ok(!Game.linkWith(ov.id), 'unlinked');
    Game.state.scholar.day = 10;
    Game.state.scholar.kcal = 2500;
    Game.state.scholar.hydration = 80;
    Game.map.px = ov.x; Game.map.py = ov.y;
    const says = [];
    const origSay = Game.say;
    Game.say = function (a) { if (typeof a === 'string') says.push(a); return origSay.apply(this, arguments); };
    const before = ov.opinion || 0;
    await quietLog(async () => { assert.strictEqual(Game.villageTalk(ov.id), true); });
    assert.strictEqual((ov.opinion || 0) - before, 2, 'talk +2');
    assert.ok(says.some(l => /regard for Haven warms/.test(l) &&
      /Opinion \+2, now -?\d+/.test(l)), 'talk voiced: ' + says.join(' | '));
    pass++; console.log('ok ' + pass + ' - real fixture: talk at fire, opinion +2, voiced');

    Game.state.scholar.inventory = [{ id: 'fixture-meal', name: 'Fixture meal', kcalEach: 700, units: 4 }];
    const packBefore = Game.playerPackKcal();
    assert.ok(packBefore >= 1400, 'pack staged ' + packBefore);
    await quietLog(async () => {
      assert.strictEqual(Game.villageShareFood(ov.id, { giftKcal: 700 }), true);
    });
    assert.strictEqual((ov.opinion || 0) - before, 5, 'share +3 (day total 5)');
    assert.ok(Game.playerPackKcal() < packBefore, 'gift cost real');
    assert.ok(says.some(l => /pass your food around the fire/.test(l) &&
      /Opinion \+3/.test(l)), 'share voiced (mid variant): ' + says.join(' | '));
    pass++; console.log('ok ' + pass + ' - real fixture: share 700, opinion +3, pack spent, voiced');

    await quietLog(async () => { Game.villageShareFood(ov.id, { giftKcal: 700 }); });
    assert.strictEqual((ov.opinion || 0) - before, 5, 'day cap +5 binds');
    assert.ok(says.some(l => /familiarity has done what it can/.test(l)), 'cap voiced');
    pass++; console.log('ok ' + pass + ' - day cap +5 binds, cap voiced honestly');

    Game.state.scholar.day = 11;
    await quietLog(async () => { assert.strictEqual(Game.villageTalk(ov.id), true); });
    assert.strictEqual((ov.opinion || 0) - before, 7, 'next-day talk +2 (repeatable)');
    ov._opinionWarmTotal = 11; // near lifetime cap, diminishing zone
    Game.state.scholar.day = 12;
    await quietLog(async () => { assert.strictEqual(Game.villageTalk(ov.id), true); });
    assert.strictEqual((ov.opinion || 0) - before, 8, 'diminishing/cap: +1 only');
    Game.state.scholar.day = 13;
    await quietLog(async () => { assert.strictEqual(Game.villageTalk(ov.id), true); });
    assert.strictEqual((ov.opinion || 0) - before, 8, 'lifetime cap +12 binds');
    pass++; console.log('ok ' + pass + ' - repeatable across days; diminishing + lifetime cap bind');
    const regard = says.filter(l => /regard for Haven warms/.test(l));
    const templates = [...new Set(regard.map(l => l
      .replace(/^.*?'s regard/, "X's regard")
      .replace(/Opinion \+\d+, now -?\d+/, 'Opinion +N, now M')))];
    assert.ok(regard.length >= 4, 'regard lines ' + regard.length);
    assert.ok(templates.length >= 3, 'distinct templates ' + templates.length + ': ' + templates.join(' || '));
    assert.ok(regard.every(l => /Opinion \+\d+, now -?\d+/.test(l)), 'all truthful numbers');
    assert.ok(!/by name now/.test(regard[0]), 'first +2 does not claim by-name yet: ' + regard[0]);
    pass++; console.log('ok ' + pass + ' - voice varies: ' + templates.length + ' distinct truthful templates');

    // Perception: an unknown village gains no opinion from talk.
    const ov2 = (Game.state.otherVillages || [])
      .find(o => o.id !== ov.id && !Game.knowsVillage(o, Game.playerKnowerId()));
    assert.ok(ov2, 'unknown fixture village exists');
    Game.map.px = ov2.x; Game.map.py = ov2.y;
    Game.state.scholar.day = 14;
    const b2 = ov2.opinion || 0;
    await quietLog(async () => { Game.villageTalk(ov2.id); });
    assert.strictEqual(ov2.opinion || 0, b2, 'unknown: no opinion gain');
    pass++; console.log('ok ' + pass + ' - perception gate: unknown village gains nothing');

    // Off identity: unset vs =0 byte-identical summary.
    const run = (v) => execFileSync(process.execPath, [__filename],
      { env: Object.assign({}, process.env, { OW_EQUIV: v }),
        encoding: 'utf8', timeout: 600000 }).trim();
    const a = run('unset'), b = run('0');
    assert.strictEqual(a, b);
    assert.strictEqual(JSON.parse(a).owVoice, 0);
    pass++; console.log('ok ' + pass + ' - unset == =0 identity (probe 274999 60d, no voice)');
    console.log('PASS ' + pass + '/' + pass);
  })().catch(e => { console.error(e.stack); process.exit(1); });
}
