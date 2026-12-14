// test-deedgate-a.js — proof for deed/table leg diagnosis
// (arm sim-deedgate-a). Flag pinning, classification fixtures per
// frozen hierarchy clause, verdict bars per clause, overwrite
// refusal, live census field-location (scholar.prog, not state).
// BEFORE+AFTER corpus.
'use strict';
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const { spawnSync } = require('child_process');
const AN = require(path.join(__dirname, 'deedgate-analyze-20261205'));
const DRV = require(path.join(__dirname, 'deedgate-driver-20261205'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }

ok('flags: substrate + COURT_ANSWER=1 COURT_SHAPE=host pinned, RAISER/ANSWERMAIL unset', () => {
  process.env.COUNTER_ANSWER = '0'; process.env.COURT_ANSWER = '0';
  process.env.COURT_SHAPE = 'feast'; process.env.RAISER_SEAT = '1';
  DRV.setFlags('shaped');
  for (const k of ['COMPETENT_TALK','PARTYSTART','TIERSTRIKE','COUNTER_ANSWER','COURT_ANSWER'])
    assert.strictEqual(process.env[k], '1', k);
  assert.strictEqual(process.env.COURT_SHAPE, 'host');
  assert.strictEqual(process.env.RAISER_SEAT, undefined);
  assert.strictEqual(process.env.ANSWERMAIL_DRIVE, undefined);
});
ok('seeds are prereg band 150901-150916', () => {
  assert.deepStrictEqual(AN.SEEDS,
    Array.from({length:16}, (_,i)=>150901+i));
});
function snap(mut) {
  const d = { day: 120, scaleRank: 'national', nationalLive: true,
    networkLive: true, unlockedWave: 5, living: 9, pantryKcal: 20000,
    ladder: { stage: 3, counted: 60 },
    deed: { ok: true, waves: true, contests: true, crises: true, scale: true,
      stageOk: true, foodDeeds: true, w: [15,12,6,5,3], contestsN: 12,
      crisesN: 4, rank: 'national' },
    capstone: { military_tribute: { ready: true, reason: 'ready', veterans: 3, payable: 2 },
      trade_charter: { ready: false, reason: 'no-sealed-charter' },
      feast_embassy: { ready: false, reason: 'no-bundle-feast' } },
    pg: { arc: 4, tableWaiting: true, tableAnnounced: true, tableDone: false,
      sentimentTaught: true, ladderCapstone: null },
    seat: { seat: 'lesser', detail: { w1:15,w2:12,w3:6,w4:5,w5:3, contestsN:12,
      crisesN:4, rank:'national', stage:2, foodDeeds:true,
      ladderPeakStage:3, ladderCounted:60 } },
    preview: { seat: 'lesser', ready: true, why: '', fullReady: false, doors: [] },
    capstoneDelivered: null };
  if (mut) mut(d);
  return d;
}
function fixture(mutSnap, mutJ) {
  const j = { seed: 1, leg: 'shaped', days: 150, gameDays: 151,
    endReason: 'survived', won: false, maxWave: 5, tableDone: false,
    daily: [snap(mutSnap)],
    calls: { tableTakeSeat: [], ladderDeliverCapstone: [], tableScene: [] },
    deaths: [{ cause: 'starvation' }, { cause: 'villager combat' },
             { cause: 'combat', player: true }],
    instrumentErrors: [] };
  if (mutJ) mutJ(j);
  return j;
}
ok('classify: preview-ready + no take-seat = policy-verb-absence; deed-ok+peak3+cap-ready undelivered = delivery-verb-absence', () => {
  const r = AN.classifySeed(fixture());
  assert.strictEqual(r.sitLeg, 'policy-verb-absence:take-seat');
  assert.strictEqual(r.sitMargin.previewReadyDays, 1);
  assert.strictEqual(r.fullLeg, 'capstone-delivery-verb-absence');
  assert.strictEqual(r.fullMargin.capReadyPayableEver, true);
  assert.strictEqual(r.nationalEver, true);
  assert.strictEqual(r.starv, 1); assert.strictEqual(r.villagerCombat, 1);
});
ok('classify: sat wins hierarchy (a); full seat wins hierarchy (b)', () => {
  const r = AN.classifySeed(fixture(d => { d.pg.tableDone = true; d.seat.seat = 'full'; }));
  assert.strictEqual(r.sitLeg, 'sat'); assert.strictEqual(r.fullLeg, 'full-seat-ever');
});
ok('classify: lesser-ever, preview never ready = offer/entry leg with why counts', () => {
  const r = AN.classifySeed(fixture(d => {
    d.preview = { seat: 'lesser', ready: false, why: 'Return to Haven to take your seat.' };
  }));
  assert.strictEqual(r.sitLeg, 'offer/entry-leg');
  assert.strictEqual(r.sitMargin.whyCounts['Return to Haven to take your seat.'], 1);
});
ok('classify: lesser never = lesser-bar with quantified margins', () => {
  const r = AN.classifySeed(fixture(d => {
    d.seat = { seat: 'none', detail: { w1:9,w2:8,w3:2, contestsN:5, crisesN:3,
      rank:'national', stage:2, foodDeeds:true, ladderPeakStage:3, ladderCounted:60 } };
    d.preview = null; d.pg.tableWaiting = false; d.pg.tableAnnounced = false;
  }));
  assert.strictEqual(r.sitLeg, 'lesser-bar');
  assert.deepStrictEqual(r.sitMargin.wShort, [0,0,1]);
});
ok('classify: deed never ok = deed-bar, w5 shortfall quantified', () => {
  const r = AN.classifySeed(fixture(d => {
    d.deed = Object.assign({}, d.deed, { ok: false, waves: false, w: [15,12,6,4,1] });
  }));
  assert.strictEqual(r.fullLeg, 'deed-bar');
  assert.deepStrictEqual(r.fullMargin.margins.wShort, [0,0,0,0,1]);
});
ok('classify: deed-ok+peak3, capstone never ready = capstone-readiness', () => {
  const r = AN.classifySeed(fixture(d => {
    d.capstone.military_tribute = { ready: false, reason: 'veterans-short', veterans: 1, payable: 1 };
  }));
  assert.strictEqual(r.fullLeg, 'capstone-readiness');
});
ok('classify: deed-ok, ladder peak<3 = ladder-peak', () => {
  const r = AN.classifySeed(fixture(d => { d.seat.detail.ladderPeakStage = 2; }));
  assert.strictEqual(r.fullLeg, 'ladder-peak');
  assert.strictEqual(r.fullMargin.peakLadder, 2);
});
ok('deedMargins: full bars 5/5/4/3/2 + contests/crises 3', () => {
  const m = AN.deedMargins({ w:[4,5,3,2,0], contestsN:2, crisesN:3,
    scale:true, stageOk:true, foodDeeds:false });
  assert.deepStrictEqual(m.wShort, [1,0,1,1,2]);
  assert.strictEqual(m.contestsShort, 1); assert.strictEqual(m.crisesShort, 0);
  assert.strictEqual(m.foodDeeds, false);
});
function rows(n, mut) {
  return Array.from({length:n}, (_,i) => {
    const r = AN.classifySeed(fixture());
    r.seed = 150901 + i; if (mut) mut(r, i); return r;
  });
}
ok('verdict: 16 national attributed = DIAG-GO', () => {
  const v = AN.verdict(rows(16));
  assert.strictEqual(v.gate.gatePass, true); assert.strictEqual(v.diagGo, true);
  assert.strictEqual(v.sitRate, 1); assert.strictEqual(v.fullRate, 1);
});
ok('verdict: national <6 = gate fail, no DIAG-GO', () => {
  const v = AN.verdict(rows(16, (r,i) => { if (i >= 5) r.nationalEver = false; }));
  assert.strictEqual(v.gate.gatePass, false); assert.strictEqual(v.diagGo, false);
});
ok('verdict: instrument error = gate fail', () => {
  const v = AN.verdict(rows(16, (r,i) => { if (i === 0) r.errors = 1; }));
  assert.strictEqual(v.gate.gatePass, false); assert.strictEqual(v.diagGo, false);
});
ok('verdict: unattributed margins >20% = DIAG-NO-GO', () => {
  const v = AN.verdict(rows(16, (r,i) => { if (i < 4) r.sitMargin = null; }));
  assert.strictEqual(v.sitRate, 0.75); assert.strictEqual(v.diagGo, false);
});
ok('driver refuses overwrite (live spawn)', () => {
  const repo = path.join(__dirname, '..');
  const dir = path.join(repo, 'evidence', '2026-12-05', 'perseed-deedgate-a');
  const file = path.join(dir, 'deedgate-shaped-s150299.json');
  fs.mkdirSync(dir, { recursive: true });
  assert.ok(!fs.existsSync(file));
  fs.writeFileSync(file, '{}\n');
  try {
    const r = spawnSync(process.execPath, [path.join(__dirname, 'deedgate-driver-20261205.js')],
      { cwd: repo, env: Object.assign({}, process.env, { SEEDS: '150299', DAYS: '150' }),
        encoding: 'utf8', timeout: 60000 });
    assert.strictEqual(r.status, 3, 'exit ' + r.status + ' ' + (r.stderr || ''));
    assert.strictEqual(fs.readFileSync(file, 'utf8'), '{}\n');
  } finally { try { fs.unlinkSync(file); } catch (e) {} }
});
(async () => {
  await aok('live census: pg fields read from scholar.prog (legacy state reads are blind)', async () => {
    DRV.setFlags('shaped');
    const { Game } = await loadGame({ seed: 149999, mode: 'deedgate-proof', fullTelemetry: false });
    await setupGame(Game);
    await quietLog(async () => {
      const pg = Game.progState();
      pg.tableWaiting = true; pg.tableAnnounced = true; pg.arc = 4;
      assert.strictEqual(Game.state.tableWaiting, undefined,
        'state.tableWaiting is not where the offer lives');
      assert.strictEqual((Game.state.prog || {}).tableDone, undefined,
        'state.prog is not progState()');
      const snap = DRV.census(Game);
      assert.strictEqual(snap.pg.tableWaiting, true);
      assert.strictEqual(snap.pg.tableAnnounced, true);
      assert.strictEqual(snap.pg.arc, 4);
      assert.ok(snap.seat && ['none','lesser','full'].includes(snap.seat.seat));
      assert.ok(snap.seat.detail && 'ladderPeakStage' in snap.seat.detail);
      assert.ok(snap.deed && Array.isArray(snap.deed.w) && snap.deed.w.length === 5);
      assert.ok(snap.capstone && snap.capstone.military_tribute);
      assert.ok('capstoneDelivered' in snap && 'breadth' in snap && 'winDayFloorOk' in snap);
    });
  });
  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
