// test-courtvoice-a.js — proof for court-silence voice + engine verb
// whitelist (arm sim-courtvoice-a, run fleshout-20261205T0715Z).
// Prereg: evidence/2026-12-05/sim-courtvoice-a-prereg.md bars V1-V5
// (corpus) + W1-W2 (this proof). BEFORE + AFTER corpus.
//
// W2 valid pairs: staged miniatures + named-effect expectations are
// the courtbuttons-a fixtures (same staging, same EXPECT) — every
// currently-valid shape/verb pair must land byte-identically.
// W1 invalid pairs: every other verb in the 14-verb universe, per
// shape (50 pairs) — voiced refusal, return 'invalid', pending /
// links / pantry / national / refused untouched. Plus unknown
// shape, legacy shape-less, no-pending.
// Voice: cadence (first at wait 7, then 7d), rotation (never same
// speaker twice running, distinct speakers), COURTVOICE=0 opt-out
// (cadence unconsumed), silence legs (no court / staging day /
// exiled / prompt-answered), marker+court+answers per shape,
// dedicated-RNG neutrality (main Math.random stream untouched).
// Analyzer verdict fixtures per bar clause; driver flags + overwrite.
// Usage: node scripts/test-courtvoice-a.js
'use strict';
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const { spawnSync } = require('child_process');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const AN = require(path.join(__dirname, 'courtvoice-analyze-20261205'));
const DR = require(path.join(__dirname, 'courtvoice-driver-20261205'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }

const hierSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'hierarchy.js'), 'utf8');
ok('source: whitelist map + invalid return + voice hook + opt-out', () => {
  assert.ok(hierSrc.includes("lead: ['feast', 'host', 'cold', 'refuse']"));
  assert.ok(hierSrc.includes("conquest: ['yoke', 'mercy', 'release', 'refuse']"));
  assert.ok(hierSrc.includes("belong: ['swear', 'serve', 'walk', 'refuse']"));
  assert.ok(hierSrc.includes("covenant: ['pact', 'pool', 'walk', 'refuse']"));
  assert.ok(hierSrc.includes("trade: ['sign', 'bargain', 'walk', 'refuse']"));
  assert.ok(hierSrc.includes("return 'invalid';"));
  assert.ok(hierSrc.includes('this._courtWaitingVoice();'));
  assert.ok(hierSrc.includes("process.env.COURTVOICE === '0'"));
});

const WANT = {
  lead: ['feast', 'host', 'cold', 'refuse'],
  conquest: ['yoke', 'mercy', 'release', 'refuse'],
  belong: ['swear', 'serve', 'walk', 'refuse'],
  covenant: ['pact', 'pool', 'walk', 'refuse'],
  trade: ['sign', 'bargain', 'walk', 'refuse'],
};
const UNIVERSE = ['feast', 'host', 'cold', 'yoke', 'mercy', 'release',
  'swear', 'serve', 'walk', 'pact', 'pool', 'sign', 'bargain', 'refuse'];
const PLAIN = {
  lead: /feast, host, write it cold, or refuse the scale/,
  conquest: /hold the yoke, show mercy, release them, or refuse the scale/,
  belong: /swear, serve, walk away, or refuse the scale/,
  covenant: /swear the pact, found the pool, walk for now, or refuse the scale/,
  trade: /sign, bargain, walk for now, or refuse the scale/,
};
const COURT = {
  lead: 'The First Court', conquest: 'The Iron Court', belong: 'The Binding',
  covenant: 'The Founding Council', trade: 'The Charter',
};

// Staged miniature per shape (courtbuttons-a staging, verbatim shape).
function stageMiniature(Game, shape) {
  const st = Game.state;
  st.scholar.day = 100;
  st.scholar.exiled = false;
  st.networkLive = true; st.networkLiveDay = 30;
  st.nationalLive = false; st.nationalDay = null; st.nationalShape = null; st.nationalPrimary = null;
  st.scaleRefused = false; st.scaleRefusedDay = null; st.scaleRefusedShape = null;
  st._natDefer = {}; st.leaguePoolKcal = 0; st._courtVoice = undefined;
  st.village.pantry = [{ name: 'proof stores', kcalEach: 100000, units: 1, spoilDay: 9999 }];
  try { const m = Game.mshipState(); delete m.loaned; } catch (e) {}
  const links = Game.hierarchyState(); links.length = 0;
  const ovs = st.otherVillages.slice(0, 3);
  assert.strictEqual(ovs.length, 3, 'need 3 other villages');
  ovs.forEach(ov => { ov.pantryKcal = 50000; ov.opinion = 0; });
  const base = { arrears: 0, history: [], status: 'active', day: 60, pendingDemand: null };
  if (shape === 'lead' || shape === 'conquest') {
    ovs.forEach((ov, i) => links.push(Object.assign({}, base, {
      id: 'proof' + i, primary: 'haven', subordinate: ov.id,
      trust: shape === 'conquest' ? 15 : 50,
      tributeKcalPerWeek: shape === 'conquest' ? 7000 : 4000,
      conquered: shape === 'conquest',
    })));
    st.pendingNational = { led: true, primary: 'haven', shape, villages: ['haven'].concat(ovs.map(o => o.id)), day: 100 };
  } else if (shape === 'belong') {
    links.push(Object.assign({}, base, {
      id: 'proof0', primary: ovs[0].id, subordinate: 'haven', trust: 50, tributeKcalPerWeek: 4000,
    }));
    st.pendingNational = { led: false, primary: ovs[0].id, shape, villages: [ovs[0].id, 'haven'], day: 100 };
  } else {
    ovs.forEach((ov, i) => links.push(Object.assign({}, base, {
      id: 'proof' + i, kind: shape, a: 'haven', b: ov.id, trust: 50, poolKcalPerWeek: 2000,
    })));
    st.pendingNational = { led: false, primary: null, shape, villages: ['haven'].concat(ovs.map(o => o.id)), day: 100 };
  }
  return links;
}
const EXPECT = {
  lead: {
    feast:  (G, l, r) => r === true && G.state.nationalLive && l.every(x => x.trust === 60),
    host:   (G, l, r) => r === true && G.state.nationalLive && l.every(x => x.trust >= 53),
    cold:   (G, l, r) => r === true && G.state.nationalLive && l.every(x => x.tributeKcalPerWeek === 4400 && x.trust === 38),
    refuse: (G, l, r) => r === 'refused' && G.state.scaleRefused && !G.state.nationalLive,
  },
  conquest: {
    yoke:    (G, l, r) => r === true && G.state.nationalLive && l.every(x => x.tributeKcalPerWeek === 7700 && x.conquered),
    mercy:   (G, l, r) => r === true && G.state.nationalLive && l.every(x => x.tributeKcalPerWeek === 4000 && !x.conquered && x.trust === 23),
    release: (G, l, r) => r === 'released' && !G.state.nationalLive && l.every(x => x.status !== 'active'),
    refuse:  (G, l, r) => r === 'refused' && G.state.scaleRefused && l.every(x => x.status === 'active'),
  },
  belong: {
    swear:  (G, l, r) => r === true && G.state.nationalLive && l[0].trust === 62,
    serve:  (G, l, r) => r === true && G.state.nationalLive && l[0].trust > 50,
    walk:   (G, l, r) => r === 'walked' && G.state.scaleRefused && l[0].status !== 'active',
    refuse: (G, l, r) => r === 'refused' && G.state.scaleRefused && l[0].status === 'active',
  },
  covenant: {
    pact:   (G, l, r) => r === true && G.state.nationalLive && l.every(x => x.warOath && x.trust === 58) && !(G.state.leaguePoolKcal > 0),
    pool:   (G, l, r) => r === true && G.state.nationalLive && l.every(x => x.warOath && x.trust === 56) && G.state.leaguePoolKcal > 0,
    walk:   (G, l, r) => r === 'deferred' && G.state._natDefer.covenant === 114 && !G.state.scaleRefused,
    refuse: (G, l, r) => r === 'refused' && G.state.scaleRefused,
  },
  trade: {
    sign:    (G, l, r) => r === true && G.state.nationalLive && l.every(x => x.chartered && x.tariffRate === 1000 && x.trust === 56),
    bargain: (G, l, r) => r === true && G.state.nationalLive && l.every(x => x.chartered && x.trust < 50),
    walk:    (G, l, r) => r === 'deferred' && G.state._natDefer.trade === 114 && !G.state.scaleRefused,
    refuse:  (G, l, r) => r === 'refused' && G.state.scaleRefused,
  },
};
function snapshot(Game, links) {
  return JSON.stringify({
    links: links.map(l => [l.status, l.trust, l.tributeKcalPerWeek || 0, !!l.conquered,
      !!l.chartered, l.tariffRate || 0, !!l.warOath, !!l.poolLive]),
    pantry: (Game.state.village.pantry || []).reduce((t, p) => t + (p.kcalEach || 0) * (p.units || 0), 0),
    pool: Game.state.leaguePoolKcal || 0,
    national: !!Game.state.nationalLive, refused: !!Game.state.scaleRefused,
    defer: Game.state._natDefer || {},
  });
}
function captureSay(Game) {
  const lines = [];
  const orig = Game.say;
  Game.say = function () {
    try { if (typeof arguments[0] === 'string') lines.push(String(arguments[0])); } catch (e) {}
    return orig.apply(this, arguments);
  };
  return lines;
}
const speakerOf = line => String(line).split(': "')[0];

(async () => {
  const { Game } = await loadGame({ seed: 150421, mode: 'courtvoice-proof', fullTelemetry: false });
  await setupGame(Game);
  const lines = captureSay(Game);
  const last = () => lines[lines.length - 1] || '';

  // W2: all 20 valid pairs land their named effect.
  for (const shape of Object.keys(WANT)) {
    for (const how of WANT[shape]) {
      await aok('W2 valid ' + shape + '/' + how + ' lands named effect', async () => {
        const links = stageMiniature(Game, shape);
        let ret;
        await quietLog(async () => { ret = Game.answerNationalChoice(how); });
        assert.strictEqual(Game.state.pendingNational, null, 'beat resolved');
        assert.ok(EXPECT[shape][how](Game, links, ret),
          shape + '/' + how + ' ret=' + ret + ' national=' + !!Game.state.nationalLive);
      });
    }
  }

  // W1: all 50 invalid pairs refused no-op with voiced reason.
  for (const shape of Object.keys(WANT)) {
    const invalid = UNIVERSE.filter(v => WANT[shape].indexOf(v) < 0);
    assert.strictEqual(invalid.length, 10);
    await aok('W1 invalid x10 at ' + shape + ' refused no-op, reason voiced', async () => {
      for (const how of invalid) {
        const links = stageMiniature(Game, shape);
        const pn = Game.state.pendingNational;
        const before = snapshot(Game, links);
        const n = lines.length;
        let ret;
        await quietLog(async () => { ret = Game.answerNationalChoice(how); });
        assert.strictEqual(ret, 'invalid', shape + '/' + how + ' ret=' + ret);
        assert.strictEqual(Game.state.pendingNational, pn, shape + '/' + how + ' pending untouched');
        assert.strictEqual(snapshot(Game, links), before, shape + '/' + how + ' state untouched');
        assert.strictEqual(lines.length, n + 1, shape + '/' + how + ' exactly one refusal line');
        assert.ok(last().includes(COURT[shape]) && PLAIN[shape].test(last()) &&
          /nothing has been decided/.test(last()),
          shape + '/' + how + ' line: ' + last());
      }
    });
  }
  await aok('W1 garbage verbs (banana/empty/null) refused no-op', async () => {
    for (const how of ['banana', '', null, undefined]) {
      const links = stageMiniature(Game, 'conquest');
      const before = snapshot(Game, links);
      let ret;
      await quietLog(async () => { ret = Game.answerNationalChoice(how); });
      assert.strictEqual(ret, 'invalid', 'how=' + how);
      assert.ok(Game.state.pendingNational, 'realm not released by garbage');
      assert.strictEqual(snapshot(Game, links), before);
    }
  });
  await aok('W1 unknown shape: non-refuse refused pending stays, refuse works', async () => {
    stageMiniature(Game, 'lead');
    Game.state.pendingNational.shape = 'mystery';
    let ret;
    await quietLog(async () => { ret = Game.answerNationalChoice('feast'); });
    assert.strictEqual(ret, 'invalid');
    assert.ok(Game.state.pendingNational, 'beat not killed by stray verb');
    assert.ok(/does not parse/.test(last()), last());
    await quietLog(async () => { ret = Game.answerNationalChoice('refuse'); });
    assert.strictEqual(ret, 'refused');
    assert.ok(Game.state.scaleRefused);
  });
  await aok('W2 legacy shape-less: led feast + non-led swear work, led swear invalid', async () => {
    let links = stageMiniature(Game, 'lead');
    delete Game.state.pendingNational.shape;
    let ret;
    await quietLog(async () => { ret = Game.answerNationalChoice('swear'); });
    assert.strictEqual(ret, 'invalid');
    assert.strictEqual(Game.state.pendingNational.shape, 'lead', 'normalized as card renders');
    await quietLog(async () => { ret = Game.answerNationalChoice('feast'); });
    assert.ok(EXPECT.lead.feast(Game, links, ret));
    links = stageMiniature(Game, 'belong');
    delete Game.state.pendingNational.shape;
    await quietLog(async () => { ret = Game.answerNationalChoice('swear'); });
    assert.strictEqual(Game.state.nationalShape, 'belong');
    assert.ok(EXPECT.belong.swear(Game, links, ret));
  });
  await aok('W1 no pending court: null, silent', async () => {
    stageMiniature(Game, 'lead');
    Game.state.pendingNational = null;
    const n = lines.length;
    let ret;
    await quietLog(async () => { ret = Game.answerNationalChoice('feast'); });
    assert.strictEqual(ret, null);
    assert.strictEqual(lines.length, n);
  });

  // Voice: per-shape marker/court/answers at wait 7.
  for (const shape of Object.keys(WANT)) {
    await aok('voice ' + shape + ': fires at wait 7, marker+court+waiting named', async () => {
      stageMiniature(Game, shape);
      Game.state.scholar.day = 107;
      const n = lines.length;
      let fired;
      await quietLog(async () => { fired = Game._courtWaitingVoice(); });
      assert.strictEqual(fired, true);
      assert.strictEqual(lines.length, n + 1);
      console.log('    ' + last());
      assert.ok(/still waiting/.test(last()) && last().includes(COURT[shape]) &&
        /7 days|Day 7/.test(last()), last());
      assert.ok(/: "/.test(last()), 'speaker-named: ' + last());
    });
  }
  await aok('voice cadence: silent wait<7, same day, +3; fires +7, speaker rotates', async () => {
    stageMiniature(Game, 'lead');
    const n0 = lines.length;
    for (const d of [100, 103, 106]) {
      Game.state.scholar.day = d;
      assert.strictEqual(Game._courtWaitingVoice(), false, 'day ' + d);
    }
    assert.strictEqual(lines.length, n0, 'staging week silent');
    Game.state.scholar.day = 107;
    assert.strictEqual(Game._courtWaitingVoice(), true);
    const first = speakerOf(last());
    assert.strictEqual(Game._courtWaitingVoice(), false, 'same day');
    Game.state.scholar.day = 110;
    assert.strictEqual(Game._courtWaitingVoice(), false, '+3');
    Game.state.scholar.day = 114;
    assert.strictEqual(Game._courtWaitingVoice(), true, '+7');
    assert.notStrictEqual(speakerOf(last()), first, 'rotation: ' + first + ' -> ' + speakerOf(last()));
  });
  await aok('voice rotation: 7 weekly firings, never same speaker twice running', async () => {
    stageMiniature(Game, 'lead');
    const speakers = [];
    for (let i = 0; i < 7; i++) {
      Game.state.scholar.day = 107 + i * 7;
      assert.strictEqual(Game._courtWaitingVoice(), true, 'firing ' + i);
      speakers.push(speakerOf(last()));
    }
    console.log('    speakers: ' + speakers.join(', '));
    for (let i = 1; i < speakers.length; i++)
      assert.notStrictEqual(speakers[i], speakers[i - 1], 'repeat at ' + i);
    assert.ok(new Set(speakers).size >= 3, 'distinct speakers: ' + new Set(speakers).size);
  });
  await aok('voice silence: no court / exiled / COURTVOICE=0 (cadence unconsumed)', async () => {
    stageMiniature(Game, 'lead');
    Game.state.scholar.day = 130;
    Game.state.pendingNational = null;
    assert.strictEqual(Game._courtWaitingVoice(), false, 'no court');
    stageMiniature(Game, 'lead');
    Game.state.scholar.day = 130;
    Game.state.scholar.exiled = true;
    assert.strictEqual(Game._courtWaitingVoice(), false, 'exiled');
    Game.state.scholar.exiled = false;
    process.env.COURTVOICE = '0';
    try { assert.strictEqual(Game._courtWaitingVoice(), false, 'opt-out'); }
    finally { delete process.env.COURTVOICE; }
    assert.strictEqual(Game._courtWaitingVoice(), true, 'opt-out consumed no cadence');
  });
  await aok('voice silence: promptly answered court never voices', async () => {
    stageMiniature(Game, 'lead');
    Game.state.scholar.day = 101;
    let ret;
    await quietLog(async () => { ret = Game.answerNationalChoice('host'); });
    assert.strictEqual(ret, true);
    const n = lines.length;
    for (const d of [107, 114, 130]) {
      Game.state.scholar.day = d;
      assert.strictEqual(Game._courtWaitingVoice(), false, 'day ' + d);
    }
    assert.strictEqual(lines.length, n);
  });
  await aok('voice RNG neutrality: main Math.random stream untouched', async () => {
    stageMiniature(Game, 'lead');
    Game.state.scholar.day = 107;
    const origRandom = Math.random;
    try {
      Math.random = Game.mulberry32(12345);
      assert.strictEqual(Game._courtWaitingVoice(), true);
      const after = Math.random();
      const expected = Game.mulberry32(12345)();
      assert.strictEqual(after, expected, 'voice consumed main-stream draws');
    } finally { Math.random = origRandom; }
  });
  await aok('voice daily hook: hierarchyDaily voices pending court at wait 7', async () => {
    stageMiniature(Game, 'lead');
    Game.state.scholar.day = 107;
    const n = lines.length;
    await quietLog(async () => { Game.hierarchyDaily(); });
    const fresh = lines.slice(n).filter(l => /still waiting/.test(l));
    assert.strictEqual(fresh.length, 1, 'hook lines: ' + JSON.stringify(lines.slice(n)));
  });

  // Analyzer verdict fixtures: synthetic passing rows, each bar flipped.
  function mkRow(seed, leg, over) {
    const voice = leg === 'on'
      ? [70, 77, 84].map((d, i) => ({ day: d, speaker: 'S' + ((seed + i) % 5),
          line: 'x', pendingSnap: true, wait: 7 + i * 7, rosterAlive: 10 }))
      : [];
    return Object.assign({
      seed, leg, gameDays: 151, endReason: 'survived', won: false, villageLost: false,
      maxWave: 5, tableWaiting: false, tableDone: false, regional: true,
      staged: 1, stagedDay: 63, stagedShape: 'lead',
      pendingDays: leg === 'answered' ? 1 : 80,
      answers: leg === 'answered' ? 1 : 0, answerHows: leg === 'answered' ? ['host'] : [],
      nationalEver: leg === 'answered', endRank: leg === 'answered' ? 'national' : 'regional',
      deaths: 80, starv: 0, villagerCombat: 70, sayCount: leg === 'on' ? 1003 : 1000,
      voice, voiceCount: voice.length,
      speakers: [...new Set(voice.map(v => v.speaker))],
      maxStreak: 1, maxStreakRotatable: 1, minGap: voice.length > 1 ? 7 : null,
      errors: 0, _daily: [{ day: 1 }], _deaths: [], _calls: {},
    }, over || {});
  }
  const mkLegs = () => ({
    off: AN.SEEDS.map(s => mkRow(s, 'off')),
    on: AN.SEEDS.map(s => mkRow(s, 'on')),
    answered: AN.SEEDS.map(s => mkRow(s, 'answered')),
  });
  ok('analyzer: synthetic passing corpus GOes', () => {
    const L = mkLegs();
    const v = AN.verdict(L.off, L.on, L.answered);
    assert.ok(v.go, JSON.stringify(v));
  });
  ok('analyzer: each bar clause can fail alone', () => {
    let L = mkLegs(); L.off.forEach(r => { r.staged = 0; });
    assert.ok(!AN.verdict(L.off, L.on, L.answered).v1.pass, 'v1 staged');
    L = mkLegs(); L.on[0].voice = []; L.on[0].voiceCount = 0; L.on[0].sayCount = 1000;
    assert.ok(!AN.verdict(L.off, L.on, L.answered).v2.pass, 'v2 silent long-pending');
    L = mkLegs(); L.on.forEach(r => { r.speakers = ['Only']; });
    assert.ok(!AN.verdict(L.off, L.on, L.answered).v3.pass, 'v3 speakers');
    L = mkLegs(); L.on[0]._daily = [{ day: 2 }];
    assert.ok(!AN.verdict(L.off, L.on, L.answered).v4.pass, 'v4 identity');
    L = mkLegs(); L.off[0].voiceCount = 1;
    assert.ok(!AN.verdict(L.off, L.on, L.answered).v4.pass, 'v4 off voice');
    L = mkLegs();
    L.answered[0].voice = [{ day: 64, speaker: 'S1', line: 'x', pendingSnap: true, wait: 1, rosterAlive: 10 }];
    L.answered[0].voiceCount = 1;
    assert.ok(!AN.verdict(L.off, L.on, L.answered).v5.pass, 'v5 spam line');
  });

  ok('driver flags: legs pin substrate + court/voice env', () => {
    DR.setFlags('off');
    assert.strictEqual(process.env.COURT_ANSWER, '0');
    assert.strictEqual(process.env.COURTVOICE, '0');
    assert.strictEqual(process.env.COUNTER_ANSWER, '1');
    DR.setFlags('on');
    assert.strictEqual(process.env.COURT_ANSWER, '0');
    assert.strictEqual(process.env.COURTVOICE, undefined);
    DR.setFlags('answered');
    assert.strictEqual(process.env.COURT_ANSWER, '1');
    assert.strictEqual(process.env.COURTVOICE, undefined);
    assert.strictEqual(process.env.COMPETENT_TALK, '1');
    assert.strictEqual(process.env.PARTYSTART, '1');
    assert.strictEqual(process.env.TIERSTRIKE, '1');
    delete process.env.COURT_ANSWER; delete process.env.COURTVOICE;
  });
  ok('driver refuses overwrite (live spawn)', () => {
    const repo = path.join(__dirname, '..');
    const dir = path.join(repo, 'evidence', '2026-12-05', 'perseed-courtvoice-a');
    const file = path.join(dir, 'courtvoice-off-s150299.json');
    fs.mkdirSync(dir, { recursive: true });
    assert.ok(!fs.existsSync(file));
    fs.writeFileSync(file, '{}\n');
    try {
      const r = spawnSync(process.execPath, [path.join(__dirname, 'courtvoice-driver-20261205.js')],
        { cwd: repo, env: Object.assign({}, process.env, { LEG: 'off', SEEDS: '150299', DAYS: '150' }),
          encoding: 'utf8', timeout: 60000 });
      assert.strictEqual(r.status, 3, 'exit ' + r.status + ' ' + (r.stderr || ''));
      assert.strictEqual(fs.readFileSync(file, 'utf8'), '{}\n');
    } finally { try { fs.unlinkSync(file); } catch (e) {} }
  });

  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
