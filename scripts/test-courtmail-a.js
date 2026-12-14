// test-courtmail-a.js — proof for court-mail census + COURT_ANSWER pilot
// (arm sim-courtmail-a). Flags, analyzer fixtures + verdict bars, lever
// gate off/on shape map, live miniature (beat stages -> gate ON answers
// -> national; gate OFF leaves pending), overwrite refusal. BEFORE+AFTER.
'use strict';
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const { spawnSync } = require('child_process');
const AN = require(path.join(__dirname, 'courtmail-analyze-20261205'));
const DRV = require(path.join(__dirname, 'courtmail-driver-20261205'));
const POL = require(path.join(__dirname, 'policies', 'competent'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }

ok('flags census: TALK/PARTYSTART/TIERSTRIKE=1, COUNTER/RAISER/ANSWERMAIL unset, COURT=0 explicit post-flip', () => {
  process.env.COUNTER_ANSWER = '1'; process.env.COURT_ANSWER = '1';
  DRV.setFlags('census');
  assert.strictEqual(process.env.COMPETENT_TALK, '1');
  assert.strictEqual(process.env.PARTYSTART, '1');
  assert.strictEqual(process.env.TIERSTRIKE, '1');
  assert.strictEqual(process.env.COUNTER_ANSWER, undefined);
  assert.strictEqual(process.env.RAISER_SEAT, undefined);
  assert.strictEqual(process.env.ANSWERMAIL_DRIVE, undefined);
  assert.strictEqual(process.env.COURT_ANSWER, '0');
});
ok('flags pilot: COURT_ANSWER=1 + COURT_SHAPE=feast, counter still unset', () => {
  DRV.setFlags('pilot');
  assert.strictEqual(process.env.COURT_ANSWER, '1');
  assert.strictEqual(process.env.COURT_SHAPE, 'feast');
  assert.strictEqual(process.env.COUNTER_ANSWER, undefined);
  delete process.env.COURT_ANSWER;
});
ok('seeds are prereg band 150421-150428', () => {
  assert.deepStrictEqual(AN.SEEDS, [150421,150422,150423,150424,150425,150426,150427,150428]);
});
function fixture(mut) {
  const j = { seed: 1, leg: 'census', days: 150, gameDays: 150, endReason: 'horizon', won: false, maxWave: 5,
    daily: [{ day: 100, scaleRank: 'regional', networkLive: true, nationalLive: false,
      pendingNational: null, pendingCounter: false, polity: null, exiled: false,
      scaleRefused: false, pantryKcal: 50000, links: [] }],
    calls: { stageNationalBeat: [], answerNationalChoice: [], answerCounter: [], proposeLink: [] },
    says: [], deaths: [], instrumentErrors: [] };
  if (mut) mut(j);
  return j;
}
function staged(j) {
  j.calls.stageNationalBeat = [{ day: 70, args: ['lead'] }];
  j.daily[0].pendingNational = { shape: 'lead', day: 70, villages: 4 };
  j.daily[0].polity = { shape: 'lead', size: 4 };
}
ok('classify: staged-unanswered -> policy-pick-absence', () => {
  const r = AN.classifySeed(fixture(staged));
  assert.strictEqual(r.staged, 1); assert.strictEqual(r.answers, 0);
  assert.strictEqual(r.blocker, 'policy-pick-absence');
});
ok('classify: exiled while pending -> exiled blocker (breaks single mechanism)', () => {
  const r = AN.classifySeed(fixture(j => { staged(j); j.daily[0].exiled = true; }));
  assert.strictEqual(r.blocker, 'exiled-answerer');
});
ok('classify: answered + national + starvation count', () => {
  const r = AN.classifySeed(fixture(j => {
    staged(j);
    j.calls.answerNationalChoice = [{ day: 71, args: ['feast'], ret: true }];
    j.daily[0].pendingNational = null; j.daily[0].nationalLive = true; j.daily[0].scaleRank = 'national';
    j.deaths = [{ cause: 'starvation' }, { cause: 'combat' }];
  }));
  assert.strictEqual(r.answers, 1); assert.strictEqual(r.nationalEver, true);
  assert.strictEqual(r.starv, 1); assert.strictEqual(r.blocker, null);
});
ok('verdict: DIAG-GO needs >=4 staged, 0 answers, single mechanism', () => {
  const rows = [1,2,3,4].map(s => AN.classifySeed(fixture(j => { j.seed = s; staged(j); })))
    .concat([5,6,7,8].map(s => AN.classifySeed(fixture(j => { j.seed = s; }))));
  assert.strictEqual(AN.verdict(rows, null).diagGo, true);
  const rows3 = rows.slice(0, 3).concat(rows.slice(4));
  assert.strictEqual(AN.verdict(rows3, null).diagGo, false);
});
ok('verdict: pilot GO bars (answers>=3 staged, guardrails)', () => {
  const census = [1,2,3,4,5,6,7,8].map(s => AN.classifySeed(fixture(j => { j.seed = s; if (s <= 5) staged(j); })));
  const pilot = census.map(r => Object.assign({}, r, { leg: 'pilot', answers: r.staged ? 1 : 0 }));
  assert.strictEqual(AN.verdict(census, pilot).pilot.go, true);
  const starved = pilot.map(r => Object.assign({}, r, { starv: 2 }));
  assert.strictEqual(AN.verdict(census, starved).pilot.go, false);
});
function fakeGame(shape) {
  const calls = [];
  return { state: { pendingNational: shape ? { shape, day: 70, villages: ['haven','a','b','c'] } : null },
    answerNationalChoice: how => { calls.push(how); return true; }, _calls: calls };
}
ok('lever OFF (=0 explicit post-flip): no pick even with staged court', () => {
  process.env.COURT_ANSWER = '0';
  const g = fakeGame('lead');
  assert.strictEqual(POL.answerPendingCourt(g, {}), null);
  assert.deepStrictEqual(g._calls, []);
});
ok('lever ON + COURT_SHAPE=feast: shape map x5, never refuse/walk', () => {
  process.env.COURT_ANSWER = '1'; process.env.COURT_SHAPE = 'feast';
  const want = { lead: 'feast', conquest: 'mercy', belong: 'swear', covenant: 'pact', trade: 'sign' };
  for (const shape of Object.keys(want)) {
    const g = fakeGame(shape);
    assert.strictEqual(POL.answerPendingCourt(g, {}), want[shape]);
    assert.deepStrictEqual(g._calls, [want[shape]]);
  }
  delete process.env.COURT_ANSWER;
});
ok('lever ON: unknown shape + no beat -> no answer', () => {
  process.env.COURT_ANSWER = '1';
  const g = fakeGame('mystery');
  assert.strictEqual(POL.answerPendingCourt(g, {}), 'unknown-shape');
  assert.deepStrictEqual(g._calls, []);
  assert.strictEqual(POL.answerPendingCourt(fakeGame(null), {}), null);
  delete process.env.COURT_ANSWER;
});
ok('driver refuses overwrite (live spawn)', () => {
  const repo = path.join(__dirname, '..');
  const dir = path.join(repo, 'evidence', '2026-12-05', 'perseed-courtmail-a');
  const file = path.join(dir, 'courtmail-census-s150299.json');
  fs.mkdirSync(dir, { recursive: true });
  assert.ok(!fs.existsSync(file));
  fs.writeFileSync(file, '{}\n');
  try {
    const r = spawnSync(process.execPath, [path.join(__dirname, 'courtmail-driver-20261205.js')],
      { cwd: repo, env: Object.assign({}, process.env, { LEG: 'census', SEEDS: '150299', DAYS: '150' }), encoding: 'utf8', timeout: 60000 });
    assert.strictEqual(r.status, 3, 'exit ' + r.status + ' ' + (r.stderr || ''));
    assert.strictEqual(fs.readFileSync(file, 'utf8'), '{}\n');
  } finally { try { fs.unlinkSync(file); } catch (e) {} }
});
async function stageMiniature(seed) {
  const { Game } = await loadGame({ seed, mode: 'courtmail-proof', fullTelemetry: false });
  await setupGame(Game);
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
  return Game;
}
(async () => {
  await aok('live miniature: beat stages, gate OFF (=0) leaves pending + regional', async () => {
    process.env.COURT_ANSWER = '0';
    const Game = await stageMiniature(150421);
    await quietLog(async () => {
      assert.ok(Game.polityOf('haven'), 'polity forms');
      Game._checkNational();
      assert.ok(Game.state.pendingNational, 'beat staged');
      assert.strictEqual(Game.state.pendingNational.shape, 'lead');
      assert.strictEqual(POL.answerPendingCourt(Game, {}), null);
      assert.ok(Game.state.pendingNational, 'still pending gate OFF');
      assert.ok(!Game.state.nationalLive);
      assert.strictEqual(Game.scaleRank(), 'regional');
    });
  });
  await aok('live miniature: gate ON answers feast -> national', async () => {
    const Game = await stageMiniature(150422);
    await quietLog(async () => {
      Game._checkNational();
      assert.ok(Game.state.pendingNational, 'beat staged');
      process.env.COURT_ANSWER = '1'; process.env.COURT_SHAPE = 'feast';
      try { assert.strictEqual(POL.answerPendingCourt(Game, {}), 'feast'); }
      finally { process.env.COURT_ANSWER = '0'; delete process.env.COURT_SHAPE; }
      assert.ok(Game.state.nationalLive, 'national after answer');
      assert.strictEqual(Game.scaleRank(), 'national');
    });
  });
  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
