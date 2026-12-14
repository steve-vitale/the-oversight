// test-tributebar-a.js — proof for tribute-bar census (arm
// sim-tributebar-a). Flags, classify fixtures per leg, live staged
// miniature (polity -> beat staged -> national ONLY on answer),
// seasoned bar, overwrite refusal. BEFORE+AFTER corpus.
'use strict';
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const { spawnSync } = require('child_process');
const AN = require(path.join(__dirname, 'tributebar-analyze-20261204'));
const DRV = require(path.join(__dirname, 'tributebar-driver-20261204'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }

ok('flags: TALK/PARTYSTART/TIERSTRIKE=1, COUNTER/RAISER/ANSWERMAIL unset', () => {
  process.env.COUNTER_ANSWER = '1'; process.env.RAISER_SEAT = '1'; process.env.ANSWERMAIL_DRIVE = '1';
  DRV.setFlags();
  assert.strictEqual(process.env.COMPETENT_TALK, '1');
  assert.strictEqual(process.env.PARTYSTART, '1');
  assert.strictEqual(process.env.TIERSTRIKE, '1');
  assert.strictEqual(process.env.COUNTER_ANSWER, undefined);
  assert.strictEqual(process.env.RAISER_SEAT, undefined);
  assert.strictEqual(process.env.ANSWERMAIL_DRIVE, undefined);
});
ok('seeds are prereg band 150411-150418', () => {
  assert.deepStrictEqual(AN.SEEDS, [150411,150412,150413,150414,150415,150416,150417,150418]);
});
function fixture(mut) {
  const j = { seed: 1, days: 150, endReason: 'horizon', won: false, maxWave: 5,
    daily: [{ day: 100, scaleRank: 'regional', networkLive: true, networkLiveDay: 30,
      nationalLive: false, pendingNational: null, links: [], foreignPolities: [],
      standing: 100, ladder: { stage: 2, counted: 30 }, deed: null, capstone: {} }],
    calls: { answerNationalChoice: [], stageNationalBeat: [], proposeLink: [] },
    says: [], deaths: [], instrumentErrors: [] };
  if (mut) mut(j);
  return j;
}
function leadLink(trust, age, seasoned) {
  return { other: 'v', kind: null, primary: 'haven', subordinate: 'v', status: 'active',
    age, trust, tributePerWeek: 4000, arrears: 0, seasoned };
}
ok('classify: L5 beat staged unanswered', () => {
  const r = AN.classifySeed(fixture(j => {
    j.daily[0].pendingNational = { shape: 'lead', day: 90, villages: 4 };
    j.daily[0].polity = { shape: 'lead', size: 4 };
    j.daily[0].links = [leadLink(50,40,true),leadLink(50,40,true),leadLink(50,40,true)];
  }));
  assert.strictEqual(r.bindingLeg, 'L5-beat-unanswered');
  assert.strictEqual(r.beatPendingDays, 1);
});
ok('classify: L3 seasoning (3 active, 2 seasoned)', () => {
  const r = AN.classifySeed(fixture(j => {
    j.daily[0].links = [leadLink(50,40,true),leadLink(50,40,true),leadLink(35,40,false)];
  }));
  assert.strictEqual(r.bindingLeg, 'L3-seasoning');
});
ok('classify: L2 count (2 active)', () => {
  const r = AN.classifySeed(fixture(j => {
    j.daily[0].links = [leadLink(50,40,true),leadLink(50,40,true)];
  }));
  assert.strictEqual(r.bindingLeg, 'L2-polity-count');
});
ok('classify: reached + L1 no regional', () => {
  assert.strictEqual(AN.classifySeed(fixture(j => { j.daily[0].nationalLive = true; })).bindingLeg, 'reached');
  assert.strictEqual(AN.classifySeed(fixture(j => { j.daily[0].networkLive = false; })).bindingLeg, 'L1-no-regional');
});
ok('counterfactuals: answerBeat counts staged; trust30 rescues 35-trust third link', () => {
  const a = fixture(j => { j.daily[0].pendingNational = { shape: 'lead', day: 90, villages: 4 }; });
  const b = fixture(j => { j.daily[0].links = [leadLink(50,40,true),leadLink(50,40,true),leadLink(35,40,false)]; });
  const cf = AN.counterfactuals([], [a, b]);
  assert.strictEqual(cf.answerBeat, 1);
  assert.strictEqual(cf.trust30, 1);
  assert.strictEqual(cf.trust35, 1);
  assert.strictEqual(cf.seasoned2, 1);
});
ok('driver refuses overwrite (live spawn)', () => {
  const repo = path.join(__dirname, '..');
  const dir = path.join(repo, 'evidence', '2026-12-04', 'perseed-tributebar-a');
  const file = path.join(dir, 'tributebar-s150299.json');
  fs.mkdirSync(dir, { recursive: true });
  assert.ok(!fs.existsSync(file));
  fs.writeFileSync(file, '{}\n');
  try {
    const r = spawnSync(process.execPath, [path.join(__dirname, 'tributebar-driver-20261204.js')],
      { cwd: repo, env: Object.assign({}, process.env, { SEEDS: '150299', DAYS: '150' }), encoding: 'utf8', timeout: 60000 });
    assert.strictEqual(r.status, 3, 'exit ' + r.status + ' ' + (r.stderr || ''));
    assert.strictEqual(fs.readFileSync(file, 'utf8'), '{}\n');
  } finally { try { fs.unlinkSync(file); } catch (e) {} }
});
(async () => {
  await aok('live miniature: 3 seasoned subs + rung -> beat stages, national ONLY after answer', async () => {
    const { Game } = await loadGame({ seed: 150411, mode: 'tributebar-proof', fullTelemetry: false });
    await setupGame(Game);
    await quietLog(async () => {
      const st = Game.state;
      st.scholar.day = 100;
      st.networkLive = true; st.networkLiveDay = 30;
      const links = Game.hierarchyState();
      links.length = 0;
      const ovs = (st.otherVillages || []).slice(0, 3);
      assert.strictEqual(ovs.length, 3, 'need 3 other villages');
      ovs.forEach((ov, i) => links.push({ id: 'proof' + i, primary: 'haven', subordinate: ov.id,
        trust: 50, tributeKcalPerWeek: 4000, tributePaidWeek: -1, arrears: 0,
        obligations: ['tribute'], history: [], status: 'active', day: 60, pendingDemand: null }));
      assert.ok(Game.polityOf('haven'), 'polity forms');
      Game._checkNational();
      assert.ok(st.pendingNational, 'beat staged');
      assert.strictEqual(st.pendingNational.shape, 'lead');
      assert.ok(!st.nationalLive, 'not national before answer');
      assert.strictEqual(Game.scaleRank(), 'regional');
      const snap = DRV.census(Game);
      assert.strictEqual(snap.links.filter(l => l.seasoned).length, 3);
      assert.ok(snap.pendingNational);
      Game.answerNationalChoice('feast');
      assert.ok(st.nationalLive, 'national after answer');
      assert.strictEqual(Game.scaleRank(), 'national');
    });
  });
  await aok('live miniature: trust 39 third link does not season, no beat', async () => {
    const { Game } = await loadGame({ seed: 150412, mode: 'tributebar-proof2', fullTelemetry: false });
    await setupGame(Game);
    await quietLog(async () => {
      const st = Game.state;
      st.scholar.day = 100; st.networkLive = true; st.networkLiveDay = 30;
      const links = Game.hierarchyState(); links.length = 0;
      (st.otherVillages || []).slice(0, 3).forEach((ov, i) => links.push({ id: 'p' + i,
        primary: 'haven', subordinate: ov.id, trust: i === 2 ? 39 : 50,
        tributeKcalPerWeek: 4000, arrears: 0, history: [], status: 'active', day: 60 }));
      assert.strictEqual(Game.polityOf('haven'), null);
      Game._checkNational();
      assert.ok(!st.pendingNational);
      assert.ok(!st.nationalLive);
    });
  });
  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
