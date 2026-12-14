// test-sim-fulldeed-a.js — proof for full-after-deed
// pricing census (arm sim-fulldeed-a): flag pinning,
// classifier exhaustive on synthetic gate states (every
// terminal class + every gate label + residual),
// capstone route classes, recorder neutrality (pure
// reads: no state mutation, no RNG draw).
// Usage: node scripts/test-sim-fulldeed-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'fulldeed-analyze-20261212'));
const DR = require(path.join(__dirname, 'fulldeed-driver-20261212'));
const { loadGame, setupGame, quietLog } =
  require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777402', 10);
let pass = 0;
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }

// Full-seat-satisfying price fixture; override to break gates.
function price(over) {
  const o = over || {};
  const deed = Object.assign({ ok: true, waves: true, contests: true,
    crises: true, scale: true, stageOk: true, foodDeeds: true,
    w: [5, 5, 4, 3, 2], contestsN: 3, crisesN: 3,
    rank: 'national', stage: 2 }, o.deed || {});
  return { day: 95, rank: deed.rank, deed,
    ladder: Object.assign({ stage: 3, peakStage: 3, counted: 40,
      nationalCounted: 40, tracks: {}, bundleBonus: 0 }, o.ladder || {}),
    capstoneDelivered: o.capstoneDelivered !== undefined
      ? o.capstoneDelivered : 'military_tribute',
    capstone: o.capstone || {
      military_tribute: { ready: false, veterans: 1, payable: 1, reason: 'veterans-short' },
      trade_charter: { ready: false, charteredLinks: 0, reason: 'no-sealed-charter' },
      feast_embassy: { ready: false, bundle: false, stage: 3, reason: 'no-bundle-feast' } },
    seat: o.seat || 'full',
    preview: { seat: o.seat || 'full', ready: true, fullShortfall: '' },
    unlockedWave: 5 };
}
function seedJson(over) {
  const o = over || {};
  const daily = [];
  for (let day = 1; day <= 95; day++)
    daily.push({ day, faced5: day >= 80 ? 2 : 0, nationalLive: day >= 60,
      seat: { seat: o.dailySeat || 'lesser' },
      w5: { unlockedWave: day >= 70 ? 5 : 4 },
      pg: { arc: 4, tableWaiting: true, tableAnnounced: day >= 90 },
      price: price({ seat: o.dailySeat || 'lesser' }) });
  return Object.assign({ seed: 1, gameDays: 95, won: true,
    villageLost: false, daily, deaths: [], says: [],
    stats: { initStamps: 1 }, instrumentErrors: [],
    flags: { w5seek: null, deedparty: null, meetsupply: null,
      signscholar: null, firstcontact: null, holderbypass: null,
      askvoice: null, signlaunch: '0', compwide: '0', holdersucc: '0',
      rangerstamp: '0', fragilesweep: '0', windowrestraint: '0',
      waitfull: '0', capfirst: '0', retend: '0', retend2: '0',
      fleestay: '0', soleshort: '0', vetpair: '0', initstamp: null },
    sitAttempts: [{ day: 95, before: price({ seat: 'lesser',
      capstoneDelivered: null }), ret: { ok: true } }],
    unlockBeats: [] }, o.json || {});
}

(async () => {
  ok('flags: flipped unset (defaults ON), opt-ins pinned =0 incl VETPAIR', () => {
    DR.setFlags();
    for (const k of ['W5SEEK', 'DEEDPARTY', 'MEETSUPPLY', 'SIGNSCHOLAR',
      'FIRSTCONTACT', 'HOLDERBYPASS', 'ASKVOICE'])
      assert.strictEqual(process.env[k], undefined, k);
    for (const k of ['SIGNLAUNCH', 'COMPWIDE', 'HOLDERSUCC', 'RANGERSTAMP',
      'FRAGILESWEEP', 'WINDOWRESTRAINT', 'WAITFULL', 'CAPFIRST', 'RETEND',
      'RETEND2', 'FLEESTAY', 'SOLESHORT', 'VETPAIR'])
      assert.strictEqual(process.env[k], '0', k);
    assert.strictEqual(process.env.INITSTAMP, undefined);
  });
  ok('gatesUnmet: full price = no gates; each gate labels alone', () => {
    assert.deepStrictEqual(AN.gatesUnmet(price()), []);
    const cases = [
      [{ deed: { w: [4, 5, 4, 3, 2] } }, 'w1-faced'],
      [{ deed: { w: [5, 4, 4, 3, 2] } }, 'w2-faced'],
      [{ deed: { w: [5, 5, 3, 3, 2] } }, 'w3-faced'],
      [{ deed: { w: [5, 5, 4, 2, 2] } }, 'w4-faced'],
      [{ deed: { w: [5, 5, 4, 3, 1] } }, 'w5-faced'],
      [{ deed: { contestsN: 2 } }, 'contests'],
      [{ deed: { crisesN: 2 } }, 'crises'],
      [{ deed: { rank: 'regional' } }, 'scale-national'],
      [{ deed: { stage: 1 } }, 'integration-stage'],
      [{ deed: { foodDeeds: false } }, 'food-deed-sentiment'],
      [{ ladder: { peakStage: 2, nationalCounted: 37 } }, 'ladder-peak-national'],
      [{ capstoneDelivered: null }, 'capstone-undelivered'],
    ];
    for (const [over, gate] of cases) {
      const g = AN.gatesUnmet(price(over));
      assert.strictEqual(g.length, 1, gate + ' sole: ' + JSON.stringify(g));
      assert.strictEqual(g[0].gate, gate);
    }
    const lad = AN.gatesUnmet(price({ ladder: { peakStage: 2, nationalCounted: 37 } }))[0];
    assert.strictEqual(lad.dist, 3, 'ladder distance in points');
    assert.strictEqual(AN.gatesUnmet(null)[0].gate, 'residual:no-deed-snapshot');
  });
  ok('capstoneClass: delivered / ready-payable / scholar-split / never-ready', () => {
    assert.strictEqual(AN.capstoneClass(price()).cls, 'delivered:military_tribute');
    const cap = (trib) => ({ military_tribute: trib,
      trade_charter: { ready: false, charteredLinks: 0, reason: 'no-sealed-charter' },
      feast_embassy: { ready: false, bundle: false, stage: 2, reason: 'no-bundle-feast' } });
    assert.strictEqual(AN.capstoneClass(price({ capstoneDelivered: null,
      capstone: cap({ ready: true, veterans: 2, payable: 2, reason: 'ready' }) })).cls,
      'ready-payable-undelivered');
    assert.strictEqual(AN.capstoneClass(price({ capstoneDelivered: null,
      capstone: cap({ ready: true, veterans: 2, payable: 1, reason: 'ready' }) })).cls,
      'ready-not-payable-scholar-split');
    assert.strictEqual(AN.capstoneClass(price({ capstoneDelivered: null })).cls,
      'never-ready');
    const chart = AN.capstoneClass(price({ capstoneDelivered: null, capstone: {
      military_tribute: { ready: false, veterans: 0, payable: 0 },
      trade_charter: { ready: true, charteredLinks: 1, reason: 'ready' },
      feast_embassy: { ready: false, bundle: false, stage: 3 } } }));
    assert.strictEqual(chart.cls, 'ready-payable-undelivered');
  });
  ok('class deed-met-but-lesser sole capstone (the stackflip gap shape)', () => {
    const r = AN.classifySeed(seedJson());
    assert.strictEqual(r.cls, 'deed-met-but-lesser');
    assert.strictEqual(r.sub, 'sole:capstone-undelivered');
    assert.strictEqual(r.deedMetAtSit, true);
    assert.strictEqual(r.runway, 15);
    assert.strictEqual(r.gateDays['capstone-undelivered'] >= 1, true);
  });
  ok('class full / full-ever-lesser-at-sit / deed-unmet subs', () => {
    const full = AN.classifySeed(seedJson({ json: {
      sitAttempts: [{ day: 95, before: price({ seat: 'full' }), ret: { ok: true } }] } }));
    assert.strictEqual(full.cls, 'full');
    const slipped = AN.classifySeed(seedJson({ dailySeat: 'full' }));
    assert.strictEqual(slipped.cls, 'full-ever-lesser-at-sit');
    const unmet = (faced, uw) => {
      const j = seedJson();
      j.daily.forEach(d => { d.faced5 = faced; d.w5.unlockedWave = uw; });
      j.sitAttempts = [{ day: 95, before: price({ seat: 'lesser',
        deed: { w: [5, 5, 4, 3, faced] } }), ret: { ok: true } }];
      return AN.classifySeed(j);
    };
    assert.strictEqual(unmet(0, 4).sub, 'wave5-never-unlocked');
    assert.strictEqual(unmet(0, 5).sub, 'unlocked-no-contact');
    assert.strictEqual(unmet(1, 5).sub, 'contact-faced-1');
    assert.strictEqual(unmet(1, 5).cls, 'deed-unmet-at-sit');
  });
  ok('class lost / never-sat subs / residual paths', () => {
    const lost = AN.classifySeed(seedJson({ json: {
      villageLost: true, won: false, sitAttempts: [] } }));
    assert.strictEqual(lost.cls, 'lost');
    const never = AN.classifySeed(seedJson({ json: { sitAttempts: [] } }));
    assert.strictEqual(never.cls, 'never-sat');
    assert.strictEqual(never.sub, 'lesser-ever-never-sat');
    const neverFull = AN.classifySeed(seedJson({ dailySeat: 'full',
      json: { sitAttempts: [] } }));
    assert.strictEqual(neverFull.sub, 'full-ever-never-sat');
    const res = AN.classifySeed(seedJson({ json: {
      sitAttempts: [{ day: 95, before: null, ret: { ok: true } }] } }));
    assert.strictEqual(res.cls, 'residual');
    const resNone = AN.classifySeed(seedJson({ json: {
      sitAttempts: [{ day: 95, before: price({ seat: 'none' }), ret: { ok: true } }] } }));
    assert.strictEqual(resNone.cls, 'residual');
  });
  ok('verdict bars: pilot contact vs pooled deedMet>=3, residual kills', () => {
    const rows = [AN.classifySeed(seedJson())];
    assert.strictEqual(AN.verdict(rows, 'pilot').verdict, 'GO');
    assert.strictEqual(AN.verdict(rows, 'pooled').verdict, 'NO-GO');
    assert.strictEqual(AN.verdict(rows, 'pooled').contact, false);
    const bad = AN.classifySeed(seedJson({ json: {
      sitAttempts: [{ day: 95, before: null, ret: { ok: true } }] } }));
    assert.strictEqual(AN.verdict([bad], 'pilot').completeness, false);
  });
  await aok('recorder neutrality: fulldeedCensus pure read, no RNG, no mutation', async () => {
    DR.setFlags();
    const { Game } = await loadGame({ seed: SEED, mode: 'competent-stackflip', fullTelemetry: false });
    await quietLog(async () => { await setupGame(Game); });
    const snap = DR.census(Game);
    assert.ok(snap.fulldeed, 'census carries fulldeed');
    const before = JSON.stringify(Game.state);
    let draws = 0;
    const origRandom = Math.random;
    Math.random = function () { draws++; return origRandom(); };
    let fd;
    try { fd = DR.fulldeedCensus(Game, snap); } finally { Math.random = origRandom; }
    assert.strictEqual(draws, 0, 'no RNG draws');
    assert.strictEqual(JSON.stringify(Game.state), before, 'state unmutated');
    assert.ok(fd && 'nationalCounted' in fd && 'tribute' in fd && 'arc' in fd);
    console.log('  fulldeed sample: ' + JSON.stringify(fd).slice(0, 300));
  });
  console.log('FULLDEED PROOF ' + pass + ' PASS');
})().catch(e => { console.error('FULLDEED PROOF FAIL: ' + (e && e.stack)); process.exitCode = 1; });
