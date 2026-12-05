// test-courtshape-a.js — proof for shaped court answer HOST
// (arm sim-courtshape-a). Flags all 3 legs, analyzer fixtures +
// pilot-gate + verdict bars per clause, lever default-on/host/feast-opt,
// live miniature (beat stages -> shaped answers host -> national;
// census leaves pending), overwrite refusal. BEFORE+AFTER corpus.
'use strict';
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const { spawnSync } = require('child_process');
const AN = require(path.join(__dirname, 'courtshape-analyze-20261205'));
const DRV = require(path.join(__dirname, 'courtshape-driver-20261205'));
const POL = require(path.join(__dirname, 'policies', 'competent'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }

ok('flags census: substrate pinned, COURT=0 explicit, COURT_SHAPE unset, RAISER/ANSWERMAIL unset', () => {
  process.env.COUNTER_ANSWER = '0'; process.env.COURT_ANSWER = '1'; process.env.COURT_SHAPE = 'host';
  DRV.setFlags('census');
  assert.strictEqual(process.env.COMPETENT_TALK, '1');
  assert.strictEqual(process.env.PARTYSTART, '1');
  assert.strictEqual(process.env.TIERSTRIKE, '1');
  assert.strictEqual(process.env.COUNTER_ANSWER, '1');
  assert.strictEqual(process.env.RAISER_SEAT, undefined);
  assert.strictEqual(process.env.ANSWERMAIL_DRIVE, undefined);
  assert.strictEqual(process.env.COURT_ANSWER, '0');
  assert.strictEqual(process.env.COURT_SHAPE, undefined);
});
ok('flags feast: COURT_ANSWER=1, COURT_SHAPE=feast explicit post-flip (leak-proof)', () => {
  process.env.COURT_SHAPE = 'host';
  DRV.setFlags('feast');
  assert.strictEqual(process.env.COURT_ANSWER, '1');
  assert.strictEqual(process.env.COURT_SHAPE, 'feast');
  assert.strictEqual(process.env.COUNTER_ANSWER, '1');
});
ok('flags shaped: COURT_ANSWER=1, COURT_SHAPE=host', () => {
  DRV.setFlags('shaped');
  assert.strictEqual(process.env.COURT_ANSWER, '1');
  assert.strictEqual(process.env.COURT_SHAPE, 'host');
  process.env.COURT_ANSWER = '0'; delete process.env.COURT_SHAPE;
});
ok('seeds are prereg band 150701-150716', () => {
  assert.deepStrictEqual(AN.SEEDS, [150701,150702,150703,150704,150705,150706,150707,150708,150709,150710,150711,150712,150713,150714,150715,150716]);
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
ok('classify: host-answered + national + starvation/combat counts', () => {
  const r = AN.classifySeed(fixture(j => {
    staged(j);
    j.calls.answerNationalChoice = [{ day: 71, args: ['host'], ret: true }];
    j.daily[0].pendingNational = null; j.daily[0].nationalLive = true; j.daily[0].scaleRank = 'national';
    j.deaths = [{ cause: 'starvation' }, { cause: 'combat' }, { cause: 'expedition', player: true }];
  }));
  assert.strictEqual(r.answers, 1); assert.deepStrictEqual(r.answerHows, ['host']);
  assert.strictEqual(r.nationalEver, true);
  assert.strictEqual(r.starv, 1); assert.strictEqual(r.villagerCombat, 1);
  assert.strictEqual(r.blocker, null);
});
function rows16(mut) {
  // 16 census: 8 staged-unanswered, 8 never; feast+shaped answer staged, national 8
  const census = Array.from({length:16},(_,i)=>i+1).map(s =>
    AN.classifySeed(fixture(j => { j.seed = s; if (s <= 8) staged(j); })));
  const feast = census.map(r => Object.assign({}, r, { leg: 'feast',
    answers: r.staged ? 1 : 0, answerHows: r.staged ? ['feast'] : [], nationalEver: !!r.staged }));
  const shaped = census.map(r => Object.assign({}, r, { leg: 'shaped',
    answers: r.staged ? 1 : 0, answerHows: r.staged ? ['host'] : [], nationalEver: !!r.staged }));
  if (mut) mut(census, feast, shaped);
  return [census, feast, shaped];
}
ok('pilot gate: staged>=3 + shaped answers>=75% -> extend', () => {
  const [c,,s] = rows16();
  const p = AN.pilotGate(c.slice(0,8), s.slice(0,8));
  assert.strictEqual(p.staged, 8); assert.strictEqual(p.extend, true);
});
ok('pilot gate: staged<3 -> stop', () => {
  const [c,,s] = rows16((c,f,s)=>{ c.forEach((r,i)=>{ if(i>=2) r.staged=0; }); });
  assert.strictEqual(AN.pilotGate(c.slice(0,8), s.slice(0,8)).extend, false);
});
ok('pilot gate: shaped answers<75% staged -> stop', () => {
  const [c,,s] = rows16((c,f,s)=>{ s.forEach((r,i)=>{ if(i>=2) r.answers=0; }); });
  assert.strictEqual(AN.pilotGate(c.slice(0,8), s.slice(0,8)).extend, false);
});
ok('verdict: all bars pass -> flipGo (panel no regression)', () => {
  const [c,f,s] = rows16();
  const v = AN.verdict(c, f, s, false);
  assert.strictEqual(v.gate, true); assert.strictEqual(v.primary.pass, true);
  assert.strictEqual(v.guardrails.pass, true); assert.strictEqual(v.flipGo, true);
});
ok('verdict: gate fails alone (staged 5/16)', () => {
  const [c,f,s] = rows16(c=>{ c.forEach((r,i)=>{ if(i>=5) r.staged=0; }); });
  const v = AN.verdict(c, f, s, false);
  assert.strictEqual(v.gate, false); assert.strictEqual(v.flipGo, false);
});
ok('verdict: gate fails alone (census answer nonzero / instrument error)', () => {
  const [c,f,s] = rows16(c=>{ c[0].answers = 1; });
  assert.strictEqual(AN.verdict(c, f, s, false).gate, false);
  const [c2,f2,s2] = rows16((c,f,s)=>{ s[0].errors = 1; });
  assert.strictEqual(AN.verdict(c2, f2, s2, false).gate, false);
});
ok('verdict: primary fails alone (answer rate <75%)', () => {
  const [c,f,s] = rows16((c,f,s)=>{ s.forEach((r,i)=>{ if(i>=2) r.answers=0; }); });
  const v = AN.verdict(c, f, s, false);
  assert.strictEqual(v.gate, true); assert.strictEqual(v.primary.ratePass, false);
  assert.strictEqual(v.primary.marginPass, true); assert.strictEqual(v.flipGo, false);
});
ok('verdict: primary fails alone (national shaped < feast-2)', () => {
  const [c,f,s] = rows16((c,f,s)=>{ s.forEach((r,i)=>{ if(i>=5) r.nationalEver=false; }); });
  const v = AN.verdict(c, f, s, false);
  assert.strictEqual(v.primary.marginPass, false);
  assert.strictEqual(v.primary.ratePass, true); assert.strictEqual(v.flipGo, false);
});
ok('verdict: primary margin edge (shaped = feast-2 exactly) passes', () => {
  const [c,f,s] = rows16((c,f,s)=>{ s.forEach((r,i)=>{ if(i>=6) r.nationalEver=false; }); });
  assert.strictEqual(AN.verdict(c, f, s, false).primary.pass, true);
});
ok('verdict: guardrail deaths fails alone (shaped-vs-census >+2.0)', () => {
  const [c,f,s] = rows16((c,f,s)=>{ s.forEach(r=>{ r.deaths = 10; }); });
  const v = AN.verdict(c, f, s, false);
  assert.strictEqual(v.guardrails.deathsPass, false);
  assert.strictEqual(v.guardrails.starvPass, true); assert.strictEqual(v.flipGo, false);
});
ok('verdict: guardrail starvation fails alone', () => {
  const [c,f,s] = rows16((c,f,s)=>{ s.forEach(r=>{ r.starv = 1; }); });
  const v = AN.verdict(c, f, s, false);
  assert.strictEqual(v.guardrails.starvPass, false);
  assert.strictEqual(v.guardrails.deathsPass, true); assert.strictEqual(v.flipGo, false);
});
ok('verdict: guardrail panel regression fails alone; panel unknown = open', () => {
  const [c,f,s] = rows16();
  assert.strictEqual(AN.verdict(c, f, s, true).guardrails.panelPass, false);
  assert.strictEqual(AN.verdict(c, f, s, true).flipGo, false);
  assert.strictEqual(AN.verdict(c, f, s, null).flipGo, false);
});
function fakeGame(shape) {
  const calls = [];
  return { state: { pendingNational: shape ? { shape, day: 70, villages: ['haven','a','b','c'] } : null },
    answerNationalChoice: how => { calls.push(how); return true; }, _calls: calls };
}
ok('lever OFF (=0 explicit): no pick even with COURT_SHAPE=host', () => {
  process.env.COURT_ANSWER = '0'; process.env.COURT_SHAPE = 'host';
  const g = fakeGame('lead');
  assert.strictEqual(POL.answerPendingCourt(g, {}), null);
  assert.deepStrictEqual(g._calls, []);
  delete process.env.COURT_SHAPE;
});
ok('default ON + shape unset: host lead, other shapes map x4, never refuse/walk (post-flip)', () => {
  delete process.env.COURT_ANSWER; delete process.env.COURT_SHAPE;
  assert.strictEqual(POL.courtAnswerOn(), true);
  assert.strictEqual(POL.courtShape(), 'host');
  const want = { lead: 'host', conquest: 'mercy', belong: 'swear', covenant: 'pact', trade: 'sign' };
  for (const shape of Object.keys(want)) {
    const g = fakeGame(shape);
    assert.strictEqual(POL.answerPendingCourt(g, {}), want[shape]);
    assert.deepStrictEqual(g._calls, [want[shape]]);
  }
  process.env.COURT_ANSWER = '0';
});
ok('lever ON + COURT_SHAPE=host: lead->host, other shapes unchanged', () => {
  process.env.COURT_ANSWER = '1'; process.env.COURT_SHAPE = 'host';
  assert.strictEqual(POL.courtShape(), 'host');
  const want = { lead: 'host', conquest: 'mercy', belong: 'swear', covenant: 'pact', trade: 'sign' };
  for (const shape of Object.keys(want)) {
    const g = fakeGame(shape);
    assert.strictEqual(POL.answerPendingCourt(g, {}), want[shape]);
    assert.deepStrictEqual(g._calls, [want[shape]]);
  }
  process.env.COURT_ANSWER = '0'; delete process.env.COURT_SHAPE;
});
ok('lever ON + COURT_SHAPE=feast restores feast; garbage = host default', () => {
  process.env.COURT_ANSWER = '1'; process.env.COURT_SHAPE = 'feast';
  assert.strictEqual(POL.courtShape(), 'feast');
  assert.strictEqual(POL.answerPendingCourt(fakeGame('lead'), {}), 'feast');
  process.env.COURT_SHAPE = 'cold';
  assert.strictEqual(POL.courtShape(), 'host');
  assert.strictEqual(POL.answerPendingCourt(fakeGame('lead'), {}), 'host');
  process.env.COURT_ANSWER = '0'; delete process.env.COURT_SHAPE;
});
ok('lever ON: unknown shape + no beat -> no answer', () => {
  process.env.COURT_ANSWER = '1'; process.env.COURT_SHAPE = 'host';
  const g = fakeGame('mystery');
  assert.strictEqual(POL.answerPendingCourt(g, {}), 'unknown-shape');
  assert.deepStrictEqual(g._calls, []);
  assert.strictEqual(POL.answerPendingCourt(fakeGame(null), {}), null);
  process.env.COURT_ANSWER = '0'; delete process.env.COURT_SHAPE;
});
ok('driver refuses overwrite (live spawn)', () => {
  const repo = path.join(__dirname, '..');
  const dir = path.join(repo, 'evidence', '2026-12-05', 'perseed-courtshape-a');
  const file = path.join(dir, 'courtshape-census-s150299.json');
  fs.mkdirSync(dir, { recursive: true });
  assert.ok(!fs.existsSync(file));
  fs.writeFileSync(file, '{}\n');
  try {
    const r = spawnSync(process.execPath, [path.join(__dirname, 'courtshape-driver-20261205.js')],
      { cwd: repo, env: Object.assign({}, process.env, { LEG: 'census', SEEDS: '150299', DAYS: '150' }), encoding: 'utf8', timeout: 60000 });
    assert.strictEqual(r.status, 3, 'exit ' + r.status + ' ' + (r.stderr || ''));
    assert.strictEqual(fs.readFileSync(file, 'utf8'), '{}\n');
  } finally { try { fs.unlinkSync(file); } catch (e) {} }
});
async function stageMiniature(seed) {
  const { Game } = await loadGame({ seed, mode: 'courtshape-proof', fullTelemetry: false });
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
  await aok('live miniature: beat stages, census (=0) leaves pending + regional', async () => {
    process.env.COURT_ANSWER = '0'; delete process.env.COURT_SHAPE;
    const Game = await stageMiniature(150421);
    await quietLog(async () => {
      assert.ok(Game.polityOf('haven'), 'polity forms');
      Game._checkNational();
      assert.ok(Game.state.pendingNational, 'beat staged');
      assert.strictEqual(Game.state.pendingNational.shape, 'lead');
      assert.strictEqual(POL.answerPendingCourt(Game, {}), null);
      assert.ok(Game.state.pendingNational, 'still pending census');
      assert.ok(!Game.state.nationalLive);
      assert.strictEqual(Game.scaleRank(), 'regional');
    });
  });
  await aok('live miniature: shaped answers host -> national, pantry untouched', async () => {
    const Game = await stageMiniature(150422);
    await quietLog(async () => {
      Game._checkNational();
      assert.ok(Game.state.pendingNational, 'beat staged');
      const pantryBefore = JSON.stringify((Game.state.village || {}).pantry || []);
      process.env.COURT_ANSWER = '1'; process.env.COURT_SHAPE = 'host';
      try { assert.strictEqual(POL.answerPendingCourt(Game, {}), 'host'); }
      finally { process.env.COURT_ANSWER = '0'; delete process.env.COURT_SHAPE; }
      assert.ok(Game.state.nationalLive, 'national after host answer');
      assert.strictEqual(Game.scaleRank(), 'national');
      assert.strictEqual(JSON.stringify((Game.state.village || {}).pantry || []), pantryBefore,
        'host spends no pantry kcal');
    });
  });
  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
