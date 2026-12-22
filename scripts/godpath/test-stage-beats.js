#!/usr/bin/env node
// test-stage-beats.js — every progression stage is more than a banner
// (2026-11-15, Steve: "Make sure each progression is more than just a banner,
// it's new objectives, gameplay, and monsters.").
//
// Proves, through the real runtime (src/js/stageBeats.js + game.js):
//   - the dawn (endDay) fires a reached stage: a headliner on the map, a
//     choice open at Haven, a featured cohort; and a FAILING CONTROL with the
//     stage data removed fires nothing (the hook is what does it)
//   - a headliner killed by a villager pays its crate into the pantry
//   - a headliner left past its deadline turns toward Haven
//   - a stage choice changes the roaming cap, and an unpayable one is refused
//   - cohort spawns come from the cohort, inside the live pool
//   - the season ledger never names the Table before day 90
//   - wave 6 airs on its calendar date and spawns the network's pieces,
//     never its heart
//   - every stage id in the data detects, and every cohort/prefer id exists
//
//   node scripts/godpath/test-stage-beats.js [seed]
'use strict';
const K = require('./lib');

(async () => {
  const seed = +(process.argv[2] || 7);
  const T = K.reporter('test-stage-beats');
  const Game = await K.load({ seed });
  K.newRun(Game);
  const D = Game.data.stageBeats;

  T.section('data');
  T.ok('stage-beats.json loaded', !!(D && D.stages));
  const monIds = new Set((Game.data.monsters || []).map(m => m.id));
  const badIds = [];
  const kinds = new Set(['wake', 'wave', 'ladder', 'rank', 'arc', 'tableSet']);
  for (const [id, def] of Object.entries(D.stages)) {
    if (!kinds.has((def.detect || {}).kind)) badIds.push(id + ':detect');
    for (const m of [].concat(def.cohort || [], (def.headliner || {}).prefer || [])) if (!monIds.has(m)) badIds.push(id + ':' + m);
    if (def.choice) for (const o of def.choice.options || []) if (!o.id || !o.label || !o.desc) badIds.push(id + ':option');
  }
  T.ok('every stage detects by a known kind and names real monsters', badIds.length === 0, badIds.join(', '));
  T.ok('16 stages carry content', Object.keys(D.stages).length >= 16, String(Object.keys(D.stages).length));

  T.section('the dawn fires the wake stage');
  Game.state.systemArrived = true;
  const says = K.captureSays(Game);
  const before = Game.worldMonsters().length;
  try { Game.endDay(); } catch (e) { T.ok('endDay ran', false, e.message); }
  says.restore();
  const st = Game.stageBeatsState();
  T.ok('wake stage recorded', !!st.stages.wake, JSON.stringify(Object.keys(st.stages)));
  const hl = Game.stageHeadliners();
  T.ok('a headliner is on the map', hl.length >= 1 && Game.worldMonsters().some(m => m.headliner), `${hl.length} listed, world ${before}->${Game.worldMonsters().length}`);
  T.ok('the headliner was announced with where and how long', says.some(l => /HEADLINER/.test(l) && /of Haven/.test(l) && /days/.test(l)));
  const choices = Game.stageChoicesOpen();
  T.ok('a stage choice is open at Haven', choices.some(c => c.stage === 'wake' && c.options.length >= 2));
  T.ok('a cohort is featured', !!Game.stageCohortActive());

  T.section('failing control: the same dawn with the stage data removed');
  {
    const G2 = await K.load({ seed });
    K.newRun(G2);
    G2.data.stageBeats = null;
    G2.state.systemArrived = true;
    try { G2.endDay(); } catch (e) { /* the control only reads the result */ }
    const none = !G2.state.stageBeats || !Object.keys((G2.state.stageBeats || {}).stages || {}).length;
    T.ok('control: no stage, no headliner without the stage beats', none && !(G2.worldMonsters() || []).some(m => m.headliner));
  }

  T.section('a villager kills the headliner');
  const rec = st.headliners[0];
  const live = Game.worldMonsters().find(m => m.headliner === rec.hlId);
  const pantry0 = Game.pantryKcal();
  const vid = (Game.state.village.roster || []).find(id => id !== Game.villagerId) || 'v_test';
  Game.state.worldMonsters = Game.worldMonsters().filter(m => m !== live);
  Game.recordWaveKill(rec.mid, vid, 'field');
  Game.stageBeatsTick();
  T.ok('headliner paid as slain by the villager', rec.status === 'slain' && rec.by === vid, rec.status + ' by ' + rec.by);
  const rw = D.stages.wake.headliner.reward.kcal;
  T.ok('the prize crate is in the pantry', Game.pantryKcal() - pantry0 >= rw, `${pantry0} -> ${Game.pantryKcal()}`);

  T.section('a headliner left alone comes for Haven');
  const pool = Game.monsterWavePool();
  const h2 = Game._castHeadliner('wake', D.stages.wake, pool);
  T.ok('second headliner cast', !!h2);
  const m2 = Game.worldMonsters().find(m => m.headliner === h2.hlId);
  const hx = Game.state.village.px != null ? Game.state.village.px : 4, hy = Game.state.village.py != null ? Game.state.village.py : 4;
  const d0 = Math.abs(m2.tx - hx) + Math.abs(m2.ty - hy);
  Game.state.scholar.day = h2.deadline + 1;
  Game.stageBeatsTick();
  Game.stageBeatsTick();
  const d1 = Math.abs(m2.tx - hx) + Math.abs(m2.ty - hy);
  // DESIGN CHANGE ON PURPOSE (Steve 2026-12-17, raid design): a headliner
  // nobody killed claims the ground it stands on and grows a brood there;
  // its raid is a known source (raidSources.js), warned first, not a walk.
  T.ok('lapsed headliner claims its ground', h2.status === 'claimed' && !!m2.claimsGround && m2.claimsGround.x === m2.tx && m2.claimsGround.y === m2.ty, JSON.stringify(m2.claimsGround));
  T.ok('it holds that ground (no walk on Haven)', d1 === d0, `${d0} -> ${d1}`);
  T.ok('its den is a raid source Haven can know', Game.raidDens().some(dn => dn.head === m2), JSON.stringify(Game.raidDens().map(dn => dn.key)));

  T.section('stage choices change the board');
  const cap0 = Game.worldMonsterCap();
  const r1 = Game.answerStageChoice('wake', 'watchfire');
  T.ok('choice answered', r1 && r1.ok, JSON.stringify(r1));
  T.ok('roaming cap down by one', Game.worldMonsterCap() === Math.max(1, cap0 - 1), `${cap0} -> ${Game.worldMonsterCap()}`);
  T.ok('answered choice is closed', !Game.stageChoicesOpen().some(c => c.stage === 'wake'));
  T.ok('a second answer is refused', (Game.answerStageChoice('wake', 'showtime') || {}).why === 'answered');
  // An unpayable option: empty the pantry, open the wave-2 choice (it asks 1,500 kcal).
  Game.state.village.pantry = [];
  st.stages.wave2 = { day: Game.state.scholar.day, headliners: [], cohort: [], choice: 'open' };
  const opt = Game.stageChoicesOpen().find(c => c.stage === 'wave2').options.find(o => o.id === 'holdline');
  T.ok('the unpayable option is shown as not ok, with why', opt && !opt.ok && /pantry/.test(opt.why || ''));
  T.ok('and answering it is refused', (Game.answerStageChoice('wave2', 'holdline') || {}).why === 'pantry');
  T.ok('the refused choice stays open', Game.stageChoicesOpen().some(c => c.stage === 'wave2'));

  T.section('cohort spawns');
  st.cohort = { stage: 'test', ids: ['hushwolf', 'mirrormoth'], until: Game.state.scholar.day + 5 };
  const picks = new Set();
  for (let i = 0; i < 60; i++) { const m = Game._stageCohortPick(); if (m) picks.add(m.id); }
  T.ok('cohort picks are cohort kinds only', picks.size > 0 && [...picks].every(id => id === 'hushwolf' || id === 'mirrormoth'), [...picks].join(','));
  st.cohort = { stage: 'test', ids: ['network_tower'], until: Game.state.scholar.day + 5 };
  let leaked = 0; for (let i = 0; i < 30; i++) if (Game._stageCohortPick()) leaked++;
  T.ok('a cohort kind outside the unlocked waves is never spawned', leaked === 0, String(leaked));

  // The day-90 floor was lifted on purpose (Steve 2026-11-16); the ledger
  // keeps the Table unnamed until the Table exists for this run.
  T.section('no Table spoilers before the Table exists');
  Game.state.scholar.day = 40;
  Game.progState().tableWaiting = false;
  const led = Game.stageSeasonLedger() || '';
  T.ok('season ledger is said before the Table exists', /SEASON'S LEDGER/.test(led));
  T.ok('and never names the table', !/table/i.test(led), led.slice(0, 120));

  T.section('wave 6 rung');
  // The exam calendar (Steve 2026-12-18): wave 6 airs by date, not on the
  // wave-5 ledger (design changed on purpose; test-wave-calendar.js proves
  // the dates). The day before its date the world is at wave 5.
  const keepDay = Game.state.scholar.day;
  Game.state.scholar.day = Game.waveCalendarDay(6) - 1;
  T.ok('the day before wave 6\'s date: wave 5', Game.unlockedWave() === 5, String(Game.unlockedWave()));
  Game.state.scholar.day = Game.waveCalendarDay(6);
  T.ok('on its date: wave 6', Game.unlockedWave() === 6, String(Game.unlockedWave()));
  const wp = Game.monsterWavePool().map(m => m.id);
  T.ok('the network mast and limb are in the wild pool', wp.includes('network_tower') && wp.includes('network_limb'));
  T.ok('the network heart is not', !wp.includes('network_heart'));
  let six = 0; for (let i = 0; i < 400; i++) if (Game.spawnWaveTarget(Game.monsterWavePool()) === 6) six++;
  T.ok('wave-6 spawns happen, rarely (5-30%)', six >= 20 && six <= 120, String(six));
  Game.state.scholar.day = keepDay;

  T.section('report');
  const rep = Game.stageBeatsReport();
  T.ok('report counts the wake stage and its headliners', rep.stages.wake && rep.stages.wake.offered && rep.stages.wake.done && rep.headliners >= 2);

  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
