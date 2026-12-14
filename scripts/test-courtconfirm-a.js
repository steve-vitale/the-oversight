// test-courtconfirm-a.js — proof for COURT_ANSWER confirm
// (arm sim-courtconfirm-a). Flags, analyzer fixtures + verdict bars, lever
// gate off/on shape map, live miniature (beat stages -> gate ON answers
// -> national; gate OFF leaves pending), overwrite refusal. BEFORE+AFTER.
'use strict';
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const { spawnSync } = require('child_process');
const AN = require(path.join(__dirname, 'courtconfirm-analyze-20261205'));
const DRV = require(path.join(__dirname, 'courtconfirm-driver-20261205'));
const POL = require(path.join(__dirname, 'policies', 'competent'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }

ok('flags census: TALK/PARTYSTART/TIERSTRIKE/COUNTER=1, COURT=0 explicit, RAISER/ANSWERMAIL unset', () => {
  process.env.COUNTER_ANSWER = '0'; process.env.COURT_ANSWER = '1';
  DRV.setFlags('census');
  assert.strictEqual(process.env.COMPETENT_TALK, '1');
  assert.strictEqual(process.env.PARTYSTART, '1');
  assert.strictEqual(process.env.TIERSTRIKE, '1');
  assert.strictEqual(process.env.COUNTER_ANSWER, '1');
  assert.strictEqual(process.env.RAISER_SEAT, undefined);
  assert.strictEqual(process.env.ANSWERMAIL_DRIVE, undefined);
  assert.strictEqual(process.env.COURT_ANSWER, '0');
});
ok('flags armed: COURT_ANSWER=1, counter still pinned 1', () => {
  DRV.setFlags('armed');
  assert.strictEqual(process.env.COURT_ANSWER, '1');
  assert.strictEqual(process.env.COUNTER_ANSWER, '1');
  process.env.COURT_ANSWER = '0';
});
ok('seeds are prereg band 150601-150616', () => {
  assert.deepStrictEqual(AN.SEEDS, [150601,150602,150603,150604,150605,150606,150607,150608,150609,150610,150611,150612,150613,150614,150615,150616]);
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
function confirmRows(mut) {
  // 16 census: 8 staged-unanswered, 8 never; armed answers staged, national 8>0
  const census = Array.from({length:16},(_,i)=>i+1).map(s =>
    AN.classifySeed(fixture(j => { j.seed = s; if (s <= 8) staged(j); })));
  const armed = census.map(r => Object.assign({}, r, { leg: 'armed',
    answers: r.staged ? 1 : 0, nationalEver: !!r.staged }));
  if (mut) mut(census, armed);
  return [census, armed];
}
ok('verdict: all bars pass -> flipGo (panel no regression)', () => {
  const [c,a] = confirmRows();
  const v = AN.verdict(c, a, false);
  assert.strictEqual(v.gate, true); assert.strictEqual(v.primary.pass, true);
  assert.strictEqual(v.guardrails.pass, true); assert.strictEqual(v.flipGo, true);
});
ok('verdict: gate fails alone (staged 5/16)', () => {
  const [c,a] = confirmRows((c,a)=>{ c.forEach((r,i)=>{ if(i>=5) r.staged=0; }); });
  const v = AN.verdict(c, a, false);
  assert.strictEqual(v.gate, false); assert.strictEqual(v.flipGo, false);
});
ok('verdict: gate fails alone (census answer nonzero)', () => {
  const [c,a] = confirmRows(c=>{ c[0].answers = 1; });
  assert.strictEqual(AN.verdict(c, a, false).gate, false);
});
ok('verdict: primary fails alone (answer rate <75%)', () => {
  const [c,a] = confirmRows((c,a)=>{ a.forEach((r,i)=>{ if(i>=2) r.answers=0; }); });
  const v = AN.verdict(c, a, false);
  assert.strictEqual(v.gate, true); assert.strictEqual(v.primary.pass, false);
  assert.strictEqual(v.flipGo, false);
});
ok('verdict: primary fails alone (national not > census)', () => {
  const [c,a] = confirmRows((c,a)=>{ a.forEach(r=>{ r.nationalEver=false; }); });
  assert.strictEqual(AN.verdict(c, a, false).primary.pass, false);
});
ok('verdict: guardrail deaths fails alone', () => {
  const [c,a] = confirmRows((c,a)=>{ a.forEach(r=>{ r.deaths = 10; }); });
  const v = AN.verdict(c, a, false);
  assert.strictEqual(v.guardrails.deathsPass, false);
  assert.strictEqual(v.guardrails.starvPass, true); assert.strictEqual(v.flipGo, false);
});
ok('verdict: guardrail starvation rate fails alone (Nov14 channel)', () => {
  const [c,a] = confirmRows((c,a)=>{ a.forEach(r=>{ r.starv = 1; }); });
  const v = AN.verdict(c, a, false);
  assert.strictEqual(v.guardrails.starvPass, false);
  assert.strictEqual(v.guardrails.deathsPass, true); assert.strictEqual(v.flipGo, false);
});
ok('verdict: guardrail panel regression fails alone; panel unknown = open', () => {
  const [c,a] = confirmRows();
  assert.strictEqual(AN.verdict(c, a, true).guardrails.panelPass, false);
  assert.strictEqual(AN.verdict(c, a, true).flipGo, false);
  assert.strictEqual(AN.verdict(c, a, null).flipGo, false);
});
function fakeGame(shape) {
  const calls = [];
  return { state: { pendingNational: shape ? { shape, day: 70, villages: ['haven','a','b','c'] } : null },
    answerNationalChoice: how => { calls.push(how); return true; }, _calls: calls };
}
ok('lever OFF (=0 explicit): no pick even with staged court', () => {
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
  process.env.COURT_ANSWER = '0';
});
ok('lever ON: unknown shape + no beat -> no answer', () => {
  process.env.COURT_ANSWER = '1';
  const g = fakeGame('mystery');
  assert.strictEqual(POL.answerPendingCourt(g, {}), 'unknown-shape');
  assert.deepStrictEqual(g._calls, []);
  assert.strictEqual(POL.answerPendingCourt(fakeGame(null), {}), null);
  process.env.COURT_ANSWER = '0';
});
ok('driver refuses overwrite (live spawn)', () => {
  const repo = path.join(__dirname, '..');
  const dir = path.join(repo, 'evidence', '2026-12-05', 'perseed-courtconfirm-a');
  const file = path.join(dir, 'courtconfirm-census-s150299.json');
  fs.mkdirSync(dir, { recursive: true });
  assert.ok(!fs.existsSync(file));
  fs.writeFileSync(file, '{}\n');
  try {
    const r = spawnSync(process.execPath, [path.join(__dirname, 'courtconfirm-driver-20261205.js')],
      { cwd: repo, env: Object.assign({}, process.env, { LEG: 'census', SEEDS: '150299', DAYS: '150' }), encoding: 'utf8', timeout: 60000 });
    assert.strictEqual(r.status, 3, 'exit ' + r.status + ' ' + (r.stderr || ''));
    assert.strictEqual(fs.readFileSync(file, 'utf8'), '{}\n');
  } finally { try { fs.unlinkSync(file); } catch (e) {} }
});
async function stageMiniature(seed) {
  const { Game } = await loadGame({ seed, mode: 'courtconfirm-proof', fullTelemetry: false });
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
