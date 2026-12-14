// test-sim-seasoning-a.js — proof for seasoning census
// (arm sim-seasoning-a). Flag pinning incl SITVERB=0,
// classifier fixtures per frozen binding gate + seed class,
// verdict bars, overwrite refusal, live census + live
// _linkSeasoned/_checkNational gate. BEFORE+AFTER corpus.
'use strict';
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const { spawnSync } = require('child_process');
const AN = require(path.join(__dirname, 'seasoning-analyze-20261205'));
const DRV = require(path.join(__dirname, 'seasoning-driver-20261205'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }

ok('flags: SITVERB=0 + substrate pinned, RAISER/ANSWERMAIL unset', () => {
  process.env.SITVERB = '1'; process.env.COUNTER_ANSWER = '0';
  process.env.COURT_ANSWER = '0'; process.env.COURT_SHAPE = 'feast';
  process.env.RAISER_SEAT = '1';
  DRV.setFlags('census');
  assert.strictEqual(process.env.SITVERB, '0');
  for (const k of ['COMPETENT_TALK','PARTYSTART','TIERSTRIKE','COUNTER_ANSWER','COURT_ANSWER'])
    assert.strictEqual(process.env[k], '1', k);
  assert.strictEqual(process.env.COURT_SHAPE, 'host');
  assert.strictEqual(process.env.RAISER_SEAT, undefined);
  assert.strictEqual(process.env.ANSWERMAIL_DRIVE, undefined);
});
ok('seeds are prereg band 151101-151116', () => {
  assert.deepStrictEqual(AN.SEEDS,
    Array.from({ length: 16 }, (_, i) => 151101 + i));
});
function sub(other, age, trust, extra) {
  return Object.assign({ other, kind: null, primary: 'haven', subordinate: other,
    a: null, b: null, status: 'active', formedDay: 100 - age, age, trust,
    arrears: 0, conquered: false, seasoned: age >= 30 && trust >= 40 }, extra || {});
}
function snap(mut) {
  const d = { day: 100, scaleRank: 'regional', nationalLive: false,
    networkLive: true, networkLiveDay: 30, scaleRefused: false,
    pendingNational: null, exiled: false, natDefer: null, polity: null,
    foreignPolities: [], standing: 50, living: 9, pantryKcal: 20000,
    links: [sub('a', 60, 55), sub('b', 50, 50), sub('c', 40, 32)],
    pg: { arc: 2, tableWaiting: false, tableAnnounced: false, tableDone: false },
    seat: { seat: 'none' } };
  if (mut) mut(d);
  return d;
}
ok('gate: no-polity lead, trust-short 3rd sub (deficit 1, shortfall 8)', () => {
  const g = AN.bindingGate(snap());
  assert.strictEqual(g.gate, 'no-polity:lead');
  assert.strictEqual(g.closest.deficit, 1);
  assert.strictEqual(g.closest.shortfall, 8);
  assert.strictEqual(g.roads.lead.seasoned, 2);
  assert.strictEqual(g.roads.lead.links[2].trustShort, 8);
});
ok('gate: conquered sub needs age only (trust-short 0)', () => {
  const g = AN.bindingGate(snap(d => {
    d.links[2] = sub('c', 40, 15, { conquered: true, seasoned: true });
    d.polity = { shape: 'conquest', size: 4 };
  }));
  assert.strictEqual(g.roads.lead.links[2].trustShort, 0);
  assert.strictEqual(g.gate, 'silent-stall-candidate');
});
ok('gate precedence: staged > refused > exiled > no-network > rung', () => {
  assert.strictEqual(AN.bindingGate(snap(d => { d.pendingNational = { shape: 'lead', day: 99 }; d.scaleRefused = true; })).gate, 'staged-or-national');
  assert.strictEqual(AN.bindingGate(snap(d => { d.scaleRefused = true; d.exiled = true; })).gate, 'refused');
  assert.strictEqual(AN.bindingGate(snap(d => { d.exiled = true; d.networkLive = false; })).gate, 'exiled');
  assert.strictEqual(AN.bindingGate(snap(d => { d.networkLive = false; })).gate, 'no-network');
  const r = AN.bindingGate(snap(d => { d.networkLiveDay = 85; }));
  assert.strictEqual(r.gate, 'rung-season'); assert.strictEqual(r.detail.daysLeft, 15);
});
ok('gate: shape-deferred names defer-until', () => {
  const g = AN.bindingGate(snap(d => {
    d.polity = { shape: 'covenant', size: 4 }; d.natDefer = { covenant: 114 };
  }));
  assert.strictEqual(g.gate, 'shape-deferred');
  assert.strictEqual(g.detail.deferUntil, 114);
});
ok('roads: belong distance (trust/arrears/age/realm size)', () => {
  const g = AN.bindingGate(snap(d => {
    d.links = [{ other: 'p', kind: null, primary: 'p', subordinate: 'haven',
      a: null, b: null, status: 'active', formedDay: 90, age: 10, trust: 45,
      arrears: 2, conquered: false, seasoned: false }];
    d.foreignPolities = [{ primary: 'p', subs: 1, day: 50 }];
  }));
  const b = g.roads.belong;
  assert.strictEqual(b.trustShort, 5); assert.strictEqual(b.ageShort, 4);
  assert.strictEqual(b.realmSize, 3); assert.strictEqual(b.sizeShort, 1);
  assert.strictEqual(b.deficit, 2);
});
ok('roads: covenant peers counted, absent belong is infinite', () => {
  const peer = (o, age, trust) => ({ other: o, kind: 'covenant', primary: null,
    subordinate: null, a: 'haven', b: o, status: 'active', formedDay: 100 - age,
    age, trust, arrears: 0, conquered: false, seasoned: age >= 30 && trust >= 40 });
  const g = AN.bindingGate(snap(d => { d.links = [peer('x', 40, 50), peer('y', 40, 50)]; }));
  assert.strictEqual(g.roads.covenant.seasoned, 2);
  assert.strictEqual(g.roads.belong.deficit, Infinity);
  assert.strictEqual(g.gate, 'no-polity:covenant');
});
function fixture(mutSnap, mutJ, days) {
  const daily = [];
  for (let i = 0; i < (days || 3); i++)
    daily.push(snap(d => { d.day = 100 + i; if (mutSnap) mutSnap(d, i); }));
  const j = { seed: 151101, leg: 'census', days: 150, gameDays: 151,
    endReason: 'survived', won: false, villageLost: false, maxWave: 5,
    tableDone: false, daily,
    calls: { stageNationalBeat: [], answerNationalChoice: [] },
    says: [], sayCount: 0, deaths: [{ cause: 'starvation' }],
    instrumentErrors: [] };
  if (mutJ) mutJ(j);
  return j;
}
ok('class b-throughput + voice blank (trust-short, no lines)', () => {
  const r = AN.classifySeed(fixture());
  assert.strictEqual(r.cls, 'b-throughput');
  assert.strictEqual(r.voiceBlank, true);
  assert.strictEqual(r.closest.deficit, 1);
});
ok('voice line clears blank flag', () => {
  const r = AN.classifySeed(fixture(null, j => {
    j.says = [{ day: 60, line: 'Three fires bow to Haven. But a realm isn\'t leverage — it\'s seasons.' }];
  }));
  assert.strictEqual(r.voiceBlank, false);
  assert.strictEqual(r.voiceLineCount, 1);
});
ok('class a-honest (lost, <2 links)', () => {
  const r = AN.classifySeed(fixture(d => { d.links = [sub('a', 20, 35)]; },
    j => { j.villageLost = true; j.gameDays = 60; j.endReason = 'lost'; }));
  assert.strictEqual(r.cls, 'a-honest-failure');
});
ok('class c-silent-stall (candidate persists past next day)', () => {
  const r = AN.classifySeed(fixture(d => {
    d.links = [sub('a', 60, 55), sub('b', 50, 50), sub('c', 40, 50)];
    d.polity = { shape: 'lead', size: 4 };
  }));
  assert.strictEqual(r.cls, 'c-silent-stall');
  assert.ok(r.stallDays.length >= 1);
});
ok('candidate on final day only is not a stall (ordering allowance)', () => {
  const r = AN.classifySeed(fixture((d, i) => {
    if (i === 2) { d.links = [sub('a', 60, 55), sub('b', 50, 50), sub('c', 40, 50)];
      d.polity = { shape: 'lead', size: 4 }; }
  }));
  assert.notStrictEqual(r.cls, 'c-silent-stall');
  assert.strictEqual(r.stallDays.length, 0);
});
ok('staged seed class + verdict DIAG-GO / error / residual bars', () => {
  const staged = AN.classifySeed(fixture(d => { d.pendingNational = { shape: 'lead', day: 100 }; },
    j => { j.calls.stageNationalBeat = [{ day: 100 }]; }));
  assert.strictEqual(staged.cls, 'staged');
  const rows = [staged, AN.classifySeed(fixture())];
  assert.strictEqual(AN.verdict(rows).diagGo, true);
  rows[1].errors = 1;
  assert.strictEqual(AN.verdict(rows).diagGo, false);
  const res = AN.classifySeed(fixture(d => { d.links = [sub('a', 60, 55), sub('b', 50, 32)]; },
    j => { j.gameDays = 90; }));
  assert.strictEqual(res.cls, 'residual');
  assert.strictEqual(AN.verdict([res]).diagGo, false);
});
ok('driver refuses overwrite (live spawn)', () => {
  const repo = path.join(__dirname, '..');
  const dir = path.join(repo, 'evidence', '2026-12-05', 'perseed-seasoning-a');
  const file = path.join(dir, 'seasoning-census-s151299.json');
  fs.mkdirSync(dir, { recursive: true });
  assert.ok(!fs.existsSync(file));
  fs.writeFileSync(file, '{}\n');
  try {
    const r = spawnSync(process.execPath, [path.join(__dirname, 'seasoning-driver-20261205.js')],
      { cwd: repo, env: Object.assign({}, process.env, { SEEDS: '151299', DAYS: '150' }),
        encoding: 'utf8', timeout: 60000 });
    assert.strictEqual(r.status, 3, 'exit ' + r.status + ' ' + (r.stderr || ''));
    assert.strictEqual(fs.readFileSync(file, 'utf8'), '{}\n');
  } finally { try { fs.unlinkSync(file); } catch (e) {} }
});
(async () => {
  await aok('live census + _linkSeasoned/_checkNational gates', async () => {
    DRV.setFlags('census');
    const { Game } = await loadGame({ seed: 151299, mode: 'seasoning-proof', fullTelemetry: false });
    await setupGame(Game);
    await quietLog(async () => {
      const snap0 = DRV.census(Game);
      assert.ok(Array.isArray(snap0.links));
      assert.ok('natDefer' in snap0 && 'exiled' in snap0 && 'networkLiveDay' in snap0);
      assert.ok(snap0.pg && 'tableWaiting' in snap0.pg);
      const day = Game.state.scholar.day;
      const mk = (other, age, trust, extra) => Object.assign({
        id: 'proof-' + other, primary: 'haven', subordinate: other,
        status: 'active', day: day - age, trust, arrears: 0 }, extra || {});
      assert.strictEqual(Game._linkSeasoned(mk('x', 29, 90), false, true), false, 'age<30');
      assert.strictEqual(Game._linkSeasoned(mk('x', 30, 39), false, true), false, 'trust<40');
      assert.strictEqual(Game._linkSeasoned(mk('x', 30, 40), false, true), true, 'seasoned');
      assert.strictEqual(Game._linkSeasoned(mk('x', 30, 15, { conquered: true }), true, true), true, 'conquered age-only');
      // Live staging gate: 3 seasoned subs + network season met
      // stages; rung-season short does not.
      const links = Game.hierarchyState();
      links.length = 0;
      links.push(mk('pa', 60, 55), mk('pb', 50, 50), mk('pc', 40, 45));
      Game.state.networkLive = true;
      Game.state.networkLiveDay = day - 29;
      Game.state.pendingNational = null; Game.state.nationalLive = false;
      Game.state.scaleRefused = false; Game.state.scholar.exiled = false;
      Game._checkNational();
      assert.strictEqual(Game.state.pendingNational, null, 'rung season blocks');
      Game.state.networkLiveDay = day - 30;
      Game._checkNational();
      assert.ok(Game.state.pendingNational, 'stages when season met');
      assert.strictEqual(Game.state.pendingNational.shape, 'lead');
      const snap1 = DRV.census(Game);
      assert.strictEqual(snap1.links.length, 3);
      assert.strictEqual(snap1.links[0].formedDay, day - 60);
      assert.strictEqual(snap1.links[0].seasoned, true);
      assert.strictEqual(AN.bindingGate(snap1).gate, 'staged-or-national');
    });
  });
  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
