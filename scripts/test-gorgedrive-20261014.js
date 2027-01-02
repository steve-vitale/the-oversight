#!/usr/bin/env node
// test-gorgedrive-20261014.js — proof for the r28 ARM 1 gorge-drive layer
// (scale-onramp, 2026-10-14). Real RED -> GREEN on a live Game, no mocks.
//
// RED (gate off):  lingering Cancellation injected at the haven tile +
//   wrapped policy.daily -> NO engagement (pendingEncounter false,
//   gorgeEngagements 0); the gorge beat itself still fires pristine via
//   havenGrowthDaily (the instrument's say-line fires).
// NON-AGGRESSION (gate off byte-identical): raw leadfeast vs wrapped
//   policy (GORGEDRIVE unset), 20 days, same seed -> identical day hashes.
// GREEN (gate on): same injection + an honestly-invited companion ->
//   policy.daily sets pendingEncounter with pendingMonsterId 'cancellation';
//   the scholar was marched to the haven tile; startCombat removes the
//   lingering entity from the world at fight start; after the raider is
//   driven off (killed, tbEnd 'won') the gorge beat is silent.
// GREEN-FLED (since journey-crisis r38 2026-10-21, "you ran, it didn't
//   leave"): the same march ending in a flight puts the raider back at the
//   treeline and the gorge goes on. The old GREEN ended with tbEnd('fled')
//   and so failed once flight stopped erasing the raider (quarantined
//   2026-11-15); the answer is driving it off, and running has a price.
// JUDGMENT: tableActive -> no trigger; scholar HP < 50% (wave-5) ->
//   no trigger + gorgeHeldHp counted; no party + healthy villagers at home
//   -> HOLD (no trigger) + gorgeHeldAlone counted.
//
// If the lingering monster had no engine-reachable engagement path, this
// test could not go GREEN — that was the brief's stop condition.
'use strict';
process.env.FEASTSCALE_R13 = '1';
const assert = require('assert');
const cp = require('child_process');
const mode = process.argv[2];
const { loadGame, setupGame, runDays, quietLog, driveFights } = require('./sim-harness');
const gd = require('./policies/gorgedrive');
const { leadfeast } = require('./policies/feastscale');

let pass = 0;
function ok(cond, msg) {
  if (!cond) { console.error('FAIL: ' + msg); process.exit(1); }
  pass++;
  console.log('  ok: ' + msg);
}
const gday = (G) => ((G && G.state && G.state.scholar) || {}).day || 0;
function havenTile(Game) {
  const v = (Game.state || {}).village || {};
  return { x: (v.px !== undefined && v.px !== null) ? v.px : 4, y: (v.py !== undefined && v.py !== null) ? v.py : 4 };
}
function injectLingering(Game) {
  const { x: hx, y: hy } = havenTile(Game);
  // clear other entities on the haven tile so the test's linkage asserts
  // are unambiguous (test setup, documented)
  const wms = Game.worldMonsters();
  for (let i = wms.length - 1; i >= 0; i--) {
    if (wms[i].tx === hx && wms[i].ty === hy) wms.splice(i, 1);
  }
  const m = {
    // A non-chaser outside its reach honestly disengages at fight start.
    // This fixture tests engagement, so place the threat next to the actual
    // scholar position rather than a stale hardcoded grid center.
    id: 'cancellation', tx: hx, ty: hy,
    mx: (Game.state.scholar.mx ?? 4) < 8 ? (Game.state.scholar.mx ?? 4) + 1 : 7,
    my: Game.state.scholar.my ?? 4, size: 1,
    hp: 1800, maxHp: 1800, wave: 5, lingering: true,
    stance: null, fearTurns: 0, veteran: false, variant: null, lostSight: 0,
  };
  wms.push(m);
  try { Game.syncMonsterAlias(); } catch (e) {}
  return m;
}
function dayHash(Game) {
  return require('./gear-usage-audit').gameplayHash(Game.state);
}

async function runHashed(policy, seed, days) {
  if (!String(mode).startsWith('hash-')) {
    const role = policy === gd.leadfeast ? 'hash-raw' : 'hash-wrapped';
    const r = cp.spawnSync(process.execPath, [__filename, role, String(seed), String(days)], {encoding:'utf8', env:{...process.env}, maxBuffer:4*1024*1024});
    assert.equal(r.status, 0, r.stdout + r.stderr);
    const line = r.stdout.split('\n').find(x => x.startsWith('@@HASHES@@'));
    assert(line, 'isolated hash child returned its actual trajectory');
    return JSON.parse(line.slice('@@HASHES@@'.length));
  }

  const { Game } = await loadGame({ seed, mode: 'gorge-test', fullTelemetry: false });
  await setupGame(Game);
  const hashes = [];
  const p = Object.assign({}, policy);
  const od = policy.daily;
  p.daily = (G, ctx) => { hashes.push(dayHash(G)); return od ? od(G, ctx) : undefined; };
  await quietLog(() => runDays(Game, p, { days }));
  return hashes;
}
function withEnv(k, v, fn) {
  const old = process.env[k];
  return Promise.resolve().then(() => {
    if (v === undefined) delete process.env[k]; else process.env[k] = v;
    return fn();
  }).finally(() => {
    if (old === undefined) delete process.env[k]; else process.env[k] = old;
  });
}

async function main() {
  // A fresh process per runtime case: modules capture globals and RNG.
  if (!mode) {
    let total = 0;
    for (const part of ['module','red','neutral','green','green-fled','wrapper','judgment']) {
      const r = cp.spawnSync(process.execPath, [__filename, part], {encoding:'utf8', env:{...process.env}, maxBuffer:4*1024*1024});
      process.stdout.write(r.stdout); if (r.stderr) process.stderr.write(r.stderr);
      assert.equal(r.status, 0, 'isolated gorge case failed: ' + part);
      const count = /ALL GREEN: (\d+) checks passed/.exec(r.stdout); if (count) total += Number(count[1]);
    }
    console.log('ISOLATED_GORGE_RESULT ' + JSON.stringify({cases:7, checks:total}));
    return;
  }
  if (mode.startsWith('hash-')) {
    const hashes = await withEnv('GORGEDRIVE', undefined, () => runHashed(mode === 'hash-raw' ? gd.leadfeast : gd.policyForRun(), Number(process.argv[3]), Number(process.argv[4])));
    console.log('@@HASHES@@' + JSON.stringify(hashes)); return;
  }
  if (mode === 'module') {
  console.log('PART 0 — module + gate');
  ok(typeof gd.gorgeDrive === 'function', 'gorgeDrive exported');
  ok(typeof gd.policyForRun === 'function', 'policyForRun exported');
  await withEnv('GORGEDRIVE', undefined, async () => {
    ok(!gd.layerOn(), 'gate OFF when GORGEDRIVE unset');
  });
  await withEnv('GORGEDRIVE', '1', async () => {
    ok(gd.layerOn(), 'gate ON when GORGEDRIVE=1');
  });

  }
  if (mode === 'red') {
  console.log('PART 1 — RED (gate off): no engagement, pristine gorge beat');
  await withEnv('GORGEDRIVE', undefined, async () => {
    const { Game } = await loadGame({ seed: 11, mode: 'gorge-test', fullTelemetry: false });
    await setupGame(Game);
    await quietLog(() => runDays(Game, gd.leadfeast, { days: 25 }));
    const ent = injectLingering(Game);
    const said = [];
    const origSay = Game.say.bind(Game);
    Game.say = function (msg) {
      try { said.push(String((msg && (msg.text || msg.msg || msg.message)) || msg || '')); } catch (e) {}
      return origSay(msg);
    };
    const ctx = {};
    await quietLog(() => gd.policyForRun().daily(Game, ctx));
    ok(!Game.pendingEncounter, 'RED: no pendingEncounter with gate off');
    ok(!ctx.gorgeEngagements, 'RED: gorgeEngagements stays 0 with gate off');
    ok(Game.worldMonsters().includes(ent), 'RED: lingering entity untouched with gate off');
    // pristine behavior: the gorge beat still fires
    said.length = 0;
    // The gorge line is Haven fireside talk (GORGE GATE, havenGrowth.js):
    // said only with the bearer on Haven's tile. Where 25 policy days leave
    // the bearer is incidental (2027-01-02: one tile north after the blind-
    // study merges), so the fixture stands them at Haven, as it states.
    { const h = havenTile(Game); if (Game.map) { Game.map.px = h.x; Game.map.py = h.y; } }
    ok(Game.scholarAtHaven(), 'RED: fixture bearer is at Haven for the fireside line');
    Game.havenGrowthDaily();
    const gorgeFired = said.some(t => /gorges at the treeline/.test(t));
    ok(gorgeFired, 'RED: gorge beat fires pristine (instrument sees the say-line)');
    Game.say = origSay;
  });

  }
  if (mode === 'neutral') {
  console.log('PART 2 — NON-AGGRESSION: gate-off wrapped == raw leadfeast');
  const hA = await withEnv('GORGEDRIVE', undefined, () => runHashed(gd.leadfeast, 11, 20));
  const hB = await withEnv('GORGEDRIVE', undefined, () => runHashed(gd.policyForRun(), 11, 20));
  ok(hA.length === hB.length && hA.length > 0, `both runs produced hashes (${hA.length})`);
  const diff = hA.findIndex((h, i) => h !== hB[i]);
  ok(diff === -1, `gate-off wrapped policy byte-identical to raw leadfeast over 20d${diff === -1 ? '' : ' (diverged day ' + diff + ')'}`);

  }
  if (mode === 'green' || mode === 'green-fled') {
  const fled = mode === 'green-fled';
  console.log(fled ? 'PART 3f — GREEN-FLED (gate on): the march runs, the raider stays, the gorge goes on' : 'PART 3 — GREEN (gate on): honest engagement, gorge stops');
  await withEnv('GORGEDRIVE', '1', async () => {
    const { Game } = await loadGame({ seed: 11, mode: 'gorge-test', fullTelemetry: false });
    await setupGame(Game);
    await quietLog(() => runDays(Game, gd.leadfeast, { days: 25 }));
    console.log(`  info: day=${gday(Game)} systemArrived=${!!Game.state.systemArrived} codexUnlocked=${!!Game.state.scholar.codexUnlocked}`);
    const ent = injectLingering(Game);
    // an honestly-invited companion (deterministic seed: the rolls are fixed)
    let invited = null;
    try {
      const v = Game.state.village || {};
      const cands = (v.roster || []).filter(id => id !== Game.villagerId && !((v.away || {})[id]));
      for (const vid of cands) {
        try {
          const r = Game.inviteToParty(vid);
          if (r && r.ok) { invited = vid; break; }
        } catch (e) {}
      }
    } catch (e) {}
    console.log(`  info: invited companion: ${invited || 'NONE (rolls refused)'}`);
    const ctx = {};
    // capture say across the engagement AND the post-fight dawn
    const said = [];
    const origSay = Game.say.bind(Game);
    Game.say = function (msg) {
      try { said.push(String((msg && (msg.text || msg.msg || msg.message)) || msg || '')); } catch (e) {}
      return origSay(msg);
    };
    // HP is the JUDGMENT section's subject (below), not this one: pin a
    // healthy scholar so the fight branch doesn't depend on the 20-day
    // run's incidental HP (2026-10-14: an upstream RNG shift left 47.6% < 50%).
    try { const _s = Game.state.scholar; _s.health = Math.max(_s.health || 0, (Game.maxHealth ? Game.maxHealth() : 100) || 100); } catch (e) {}
    // the layer directly (deterministic: no base.daily runs between the
    // injection and the engagement, so the entity cannot drift first)
    gd.gorgeDrive(Game, ctx);
    if (!invited && !(ctx.gorgeEngagements > 0)) {
      // honest outcome: help exists but nobody came -> HOLD, no trigger
      ok(!Game.pendingEncounter, 'GREEN-hold: no trigger when help exists but nobody joined');
      ok((ctx.gorgeHeldAlone || 0) > 0, 'GREEN-hold: gorgeHeldAlone counted');
      Game.say = origSay;
      console.log('  note: companion rolls refused on this seed — hold branch proven, fight branch skipped honestly');
    } else {
      ok(!!Game.pendingEncounter, 'GREEN: pendingEncounter set');
      ok(Game.pendingMonsterId === 'cancellation', `GREEN: pendingMonsterId is the lingering monster (got ${Game.pendingMonsterId})`);
      ok((ctx.gorgeEngagements || 0) === 1, 'GREEN: exactly one engagement counted');
      ok(Game.map.px === ent.tx && Game.map.py === ent.ty, 'GREEN: scholar marched to the monster tile first');
      // harness resolution path (sim-harness driveContests end-block)
      Game.pendingEncounter = false; Game.pendingMonsterId = null;
      Game.startCombat('cancellation');
      ok(Game.tbfight && !Game.tbfight.over, 'GREEN: real player combat started (tbfight live)');
      ok(!Game.worldMonsters().includes(ent), 'GREEN: lingering entity removed from world at fight start');
      if (fled) {
        Game.tbEnd('fled');
        ok(!Game.tbfight || Game.tbfight.over, 'GREEN-FLED: fight ended');
        ok(Game.worldMonsters().includes(ent), 'GREEN-FLED: the raider is back at the treeline');
        ok(said.some(t => /It didn't leave — you did/.test(t)), 'GREEN-FLED: the flight is told');
        said.length = 0;
        Game.havenGrowthDaily();
        Game.say = origSay;
        ok(said.some(t => /gorges at the treeline/.test(t)), 'GREEN-FLED: the gorge goes on after running');
        return;
      }
      // Drive it off: the raider's fighter falls, the fight is won.
      const foe = Game.tbfight.fighters.find(f => f.kind === 'monster' && (((f.mdef || {}).id || f.monsterId) === 'cancellation'));
      ok(!!foe, 'GREEN: the raider is on the field');
      foe.hp = 0; foe.alive = false;
      Game.tbEnd('won');
      ok(!Game.tbfight || Game.tbfight.over, 'GREEN: fight ended');
      ok(!Game.worldMonsters().includes(ent), 'GREEN: the driven-off raider does not come back');
      // the gorge beat is now silent
      Game.havenGrowthDaily();
      Game.say = origSay;
      ok(!said.some(t => /gorges at the treeline/.test(t)), 'GREEN: no gorge line after the answer');
      const marched = said.some(t => /marches out to drive off/.test(t));
      ok(marched, 'GREEN: march-out beat read in the transcript (no silent actions)');
    }
  });

  }
  if (mode === 'wrapper') {
  console.log('PART 3b — wrapper invokes the layer when ON (drift-robust)');
  await withEnv('GORGEDRIVE', '1', async () => {
    const { Game } = await loadGame({ seed: 11, mode: 'gorge-test', fullTelemetry: false });
    await setupGame(Game);
    await quietLog(() => runDays(Game, gd.leadfeast, { days: 25 }));
    try {
      const v = Game.state.village || {};
      const cands = (v.roster || []).filter(id => id !== Game.villagerId && !((v.away || {})[id]));
      for (const vid of cands) {
        try { const r = Game.inviteToParty(vid); if (r && r.ok) break; } catch (e) {}
      }
    } catch (e) {}
    injectLingering(Game);
    // bounded: each wrapped daily re-targets the entity. Engagement must land
    // within 3. PIN (flake fix 2026-10-14): world-monster wandering is held
    // still here — the march-out's tile-entry worldTick drifted the target
    // off its tile (ctx.gorgeVerifyFailed) on some RNG streams, which is the
    // layer's honest retry, not what 3b checks (that the WRAPPER calls the
    // layer when ON). The drift-retry itself is the layer's own concern.
    const ctx = {};
    let it = 0;
    const realWander = Game.wanderWorldMonsters;
    Game.wanderWorldMonsters = function () {};
    try {
      for (; it < 3 && !(ctx.gorgeEngagements > 0); it++) {
        // HP judgment is tested in PART 4; pin a healthy scholar here (seed-robust)
        try { const _s = Game.state.scholar; _s.health = Math.max(_s.health || 0, (Game.maxHealth ? Game.maxHealth() : 100) || 100); } catch (e) {}
        await quietLog(() => gd.policyForRun().daily(Game, ctx));
        // A fight the day opened is played out as runDays does (driveFights)
        // before the next daily; called raw, an open fight blocked every
        // later daily (2027-01-02: a Choir Toad fight on seed 11 after the
        // blind-study merges held the layer at gorgeBlockedEarly 3).
        if (Game.tbfight && !Game.tbfight.over) await quietLog(() => driveFights(Game, gd.policyForRun(), ctx));
        if (Game.over) break;
      }
    } finally { Game.wanderWorldMonsters = realWander; }
    ok((ctx.gorgeEngagements || 0) > 0, `3b: wrapper drove an engagement within 3 dailies (took ${it})`);
    ok(!!Game.pendingEncounter, '3b: pendingEncounter set via the wrapped policy');
  });

  }
  if (mode === 'judgment') {
  console.log('PART 4 — JUDGMENT gates');
  await withEnv('GORGEDRIVE', '1', async () => {
    const { Game } = await loadGame({ seed: 11, mode: 'gorge-test', fullTelemetry: false });
    await setupGame(Game);
    await quietLog(() => runDays(Game, gd.leadfeast, { days: 25 }));
    // table sanctity
    {
      injectLingering(Game);
      const orig = Game.tableActive;
      Game.tableActive = () => true;
      const ctx = {};
      await quietLog(() => gd.policyForRun().daily(Game, ctx));
      Game.tableActive = orig;
      ok(!Game.pendingEncounter, 'JUDGMENT: no engagement while the table sits');
      ok((ctx.gorgeHeldTable || 0) > 0, 'JUDGMENT: gorgeHeldTable counted');
    }
    // HP gate (wave-5)
    {
      const ent = injectLingering(Game);
      Game.state.scholar.health = Math.round((Game.maxHealth ? Game.maxHealth() : 100) * 0.2);
      const ctx = {};
      await quietLog(() => gd.policyForRun().daily(Game, ctx));
      ok(!Game.pendingEncounter, 'JUDGMENT: no engagement at 20% HP vs wave-5');
      ok((ctx.gorgeHeldHp || 0) > 0, 'JUDGMENT: gorgeHeldHp counted');
      ok(Game.worldMonsters().includes(ent), 'JUDGMENT: entity untouched when held');
    }
  });

  }
  console.log(`\nALL GREEN: ${pass} checks passed.`);
}

main().catch(e => { console.error('FATAL', e); process.exit(1); });
