// scripts/godpath/test-loss-model.js — what loss means (Steve 2026-11-15).
//
// "Village loss is true loss. Player death is a sad slap on the wrist. You
// can join a new village as a player and then that village is the new
// story. If the player dies when not a part of a village, they also
// permadeath. Sounds like a good achievement to give."
//
// Proves through the real runtime (shared kit, seeded harness):
//   A. a home bearer's death passes the mantle; the run goes on (control)
//   B. an exiled bearer's death is permadeath: run over, not a village loss,
//      no heir, achievement unlocked, saved run tombstoned
//   C. failing control: with the villageless check removed, the exile's old
//      village hands the Codex on (the pre-2026-11-15 behaviour)
//   D. a probationer abroad (not yet voted in) dies for good too
//   E. a voted-in foreign village becomes the story: state.village, heirs,
//      old village archived with a closing record; the adopted people
//      survive save/load; a death there passes the mantle to one of them
//   F. an old save holding a voted-in join (no adoption) adopts at dawn
//   G. the last bearer of an empty village: village lost, run lost
//   H. the Table's rock bottom is the "sad winners" ending, recorded as such
//   H3. rock bottom is reached by a real walk: every other door lost, the
//       Assimilated door (the last, smaller door: no bar) fails only by
//       playing the build short of its stake (2026-12-17 review: it fired
//       0 times in 48 runs; it is wired, and that rare)
//   H2. every other Table ending records its runEnd too: a downgraded walk
//       (a lost door, a smaller door walked to its end) and a won door
//       (2026-12-17 review: the commonest ending recorded nothing)
//   I. a loadable save carries no ended-run flags
//
//   node scripts/godpath/test-loss-model.js
//   SEED=7 node scripts/godpath/test-loss-model.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-loss-model');
const SEED = parseInt(process.env.SEED || '20261115', 10);

function firstOther(Game) {
  return (Game.state.otherVillages || [])[0] || null;
}

(async () => {
  // saves need a real store (same stub pattern as test-arena-succession.js)
  const memory = new Map();
  globalThis.localStorage = { getItem: k => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, String(v)), removeItem: k => memory.delete(k), key: i => [...memory.keys()][i] ?? null, get length() { return memory.size; } };
  const Game = await K.load({ seed: SEED });
  const S = globalThis.Scattering;

  // ---------- A. home death: the slap on the wrist ----------
  T.section('A. home bearer death passes the mantle');
  K.newRun(Game);
  {
    const oldId = Game.villagerId;
    Game.playerDeath('a test fall');
    T.ok('run continues', !Game.over, 'over=' + Game.over);
    T.ok('new bearer', Game.villagerId && Game.villagerId !== oldId);
    T.ok('no lone flag', !Game.loneDeath);
    T.ok('runEndReason null while running', Game.runEndReason() === null);
  }

  // ---------- B. exile death: permadeath ----------
  T.section('B. exiled bearer death is permadeath');
  K.newRun(Game);
  {
    Game.metaReset();
    const saved = Game.save();
    const key = S.state.saveKey(Game.state);
    T.ok('fresh run saved', saved === true, String(saved));
    Game.exilePlayer('moot');
    T.ok('exiled', Game.state.scholar.exiled === true);
    T.ok('villagelessReason exiled', Game.villagelessReason() === 'exiled', Game.villagelessReason());
    const oldId = Game.villagerId;
    const says = K.captureSays(Game);
    Game.playerDeath('the wild');
    says.restore();
    T.ok('run over', Game.over === true);
    T.ok('not won', Game.won === false);
    T.ok('not a village loss', Game.villageLost === false);
    T.ok('lone flag', Game.loneDeath === true);
    T.ok('no heir: bearer id unchanged', Game.villagerId === oldId);
    T.ok('runEndReason lone-death', Game.runEndReason() === 'lone-death', Game.runEndReason());
    T.ok('runEnd why exiled', (Game.state.runEnd || {}).why === 'exiled');
    T.ok('narration says permadeath', says.some(l => /Permadeath/.test(l)), says.slice(-4).join(' | '));
    T.ok('no false mourners', !says.some(l => /The village stops\. Somebody screams/.test(l)));
    T.ok('no mantle line', !says.some(l => /The mantle passes to/.test(l)));
    const lin = Game.lineage();
    T.ok('legend outcome lone-death', lin.length && lin[lin.length - 1].outcome === 'lone-death');
    const ach = Game.metaList().find(a => a.id === 'mx-lone');
    T.ok('achievement mx-lone unlocked', ach && ach.unlocked === true);
    T.ok('end-screen copy', (Game.runEndCopy() || {}).endTitle === 'NOBODY’S VILLAGE');
    T.ok('saved run no longer listed', !S.state.listSaves().some(i => i.key === key));
    T.ok('stale save refused (tombstoned)', S.state.save(Game.state) === 'tombstoned');
  }

  // ---------- C. failing control ----------
  T.section('C. control: without the villageless check the old village hands the Codex on');
  K.newRun(Game);
  {
    const real = Game.villagelessReason;
    Game.villagelessReason = function () { return null; };
    try {
      Game.exilePlayer('moot');
      const oldId = Game.villagerId;
      Game.playerDeath('the wild');
      T.ok('control: run continues (the defect this lane fixes)', !Game.over && Game.villagerId !== oldId);
    } finally { Game.villagelessReason = real; }
  }

  // ---------- D. probation death ----------
  T.section('D. death on probation abroad is permadeath');
  K.newRun(Game);
  {
    const ov = firstOther(Game);
    T.ok('a foreign village exists', !!ov);
    Game.exilePlayer('moot');
    Game.joinVillageReal(ov.id);
    T.ok('on probation', !!Game.state.scholar.probation && Game.state.scholar.joinedVillage === ov.id);
    T.ok('villagelessReason probation', Game.villagelessReason() === 'probation', Game.villagelessReason());
    Game.playerDeath('the wild');
    T.ok('probation death ends the run', Game.over === true && Game.loneDeath === true);
    T.ok('why probation', (Game.state.runEnd || {}).why === 'probation');
  }

  // ---------- E. the joined village becomes the story ----------
  T.section('E. voted in: the foreign village becomes the story');
  K.newRun(Game);
  {
    Game.metaReset();
    const ov = firstOther(Game);
    const ovName = ov.name, ovId = ov.id;
    const oldVillage = Game.state.village;
    const oldName = oldVillage.name;
    Game.exilePlayer('moot');
    Game.joinVillageReal(ovId);
    Game.map.px = ov.x; Game.map.py = ov.y;
    ov.trust = 20;
    Game.state.scholar.probation.daysLeft = 1;
    Game.probationTick();
    const v = Game.state.village;
    T.ok('state.village is the joined village', v !== oldVillage && v.name === ovName, v.name);
    T.ok('foreign record removed from otherVillages', !(Game.state.otherVillages || []).some(x => x.id === ovId));
    T.ok('old village archived', (Game.state.pastVillages || []).includes(oldVillage));
    T.ok('old village closed out honestly', oldVillage.closedOut && oldVillage.closedOut.to === ovName);
    const heirs = Game.npcIds();
    T.ok('adopted people are heirs', heirs.length >= 1 && heirs.every(id => /^gen_adopt_/.test(id)), JSON.stringify(heirs.slice(0, 3)));
    T.ok('heirs are real persons', heirs.every(id => (Game.data.villagers || []).some(x => x.id === id && x.name)));
    T.ok('bearer belongs here', Game.villagelessReason() === null && !Game.state.scholar.exiled && !Game.state.scholar.joinedVillage);
    T.ok('home tile is their fire', (Game.tileAt(ov.x, ov.y) || {}).type === 'haven');
    T.ok('achievement mx-adopted', (Game.metaList().find(a => a.id === 'mx-adopted') || {}).unlocked === true);
    T.ok('adoption recorded', (Game.state.scholar.adoptions || []).some(a => a.to === ovName && a.from === oldName));
    // save/load: the adopted people come back as persons
    T.ok('saved', Game.save() === true);
    const key = S.state.saveKey(Game.state);
    const firstHeir = heirs[0];
    Game.data.villagers = (Game.data.villagers || []).filter(x => !String(x.id).startsWith('gen_'));
    Game.load(key);
    T.ok('reload keeps the new story', Game.state.village.name === ovName);
    T.ok('reload re-injects adopted persons', (Game.data.villagers || []).some(x => x.id === firstHeir));
    // a death here passes the mantle to one of them
    const oldId = Game.villagerId;
    Game.playerDeath('a test fall');
    T.ok('death in the adopted village passes the mantle', !Game.over && Game.villagerId !== oldId && /^gen_adopt_/.test(Game.villagerId), Game.villagerId);
  }

  // ---------- F. old save migration ----------
  T.section('F. old save: a voted-in join adopts at dawn');
  K.newRun(Game);
  {
    const ov = firstOther(Game);
    const ovName = ov.name;
    Game.exilePlayer('moot');
    Game.joinVillageReal(ov.id);
    // what a pre-2026-11-15 save looks like after the vote: joined, no probation
    Game.state.scholar.probation = null;
    T.ok('saved', Game.save() === true);
    const key = S.state.saveKey(Game.state);
    Game.load(key);
    T.ok('loaded save still on the old village', Game.state.village.name !== ovName);
    Game.endDay();
    T.ok('dawn adopts the joined village', Game.state.village.name === ovName, Game.state.village.name);
    T.ok('run still going', !Game.over);
  }

  // ---------- G. village loss ----------
  T.section('G. the last bearer of an empty village: true loss');
  K.newRun(Game);
  {
    const v = Game.state.village;
    v.roster = [Game.villagerId];
    Game.playerDeath('the last winter');
    T.ok('run over, village lost', Game.over === true && Game.villageLost === true && Game.won === false);
    T.ok('runEndReason village-lost', Game.runEndReason() === 'village-lost', Game.runEndReason());
    T.ok('not a lone death', !Game.loneDeath);
  }

  // ---------- H. sad winners ----------
  T.section('H. rock bottom at the Table is the sad-winners ending');
  K.newRun(Game);
  {
    Game.metaReset();
    const TS = Game.tableState();
    TS.path = 'assimilated';
    Game.tableSettle(TS, true);
    try { Game.wipe(); } catch (e) {}
    T.ok('result rockbottom, not won', TS.result === 'rockbottom' && Game.won === false && Game.over === true);
    T.ok('runEndReason sad-winners', Game.runEndReason() === 'sad-winners', Game.runEndReason());
    const lin = Game.lineage();
    T.ok('legend sad-winners (not died)', lin[lin.length - 1].outcome === 'sad-winners', lin[lin.length - 1].outcome);
    T.ok('achievement mx-sad', (Game.metaList().find(a => a.id === 'mx-sad') || {}).unlocked === true);
    T.ok('no death achievement for surviving', (Game.metaList().find(a => a.id === 'mx-death') || {}).unlocked !== true);
    T.ok('end-screen copy', (Game.runEndCopy() || {}).endTitle === 'SURVIVED, BARELY');
  }

  // ---------- H2. downgraded and won record their runEnd ----------
  T.section('H2. a downgraded or won Table records the run\'s end');
  K.newRun(Game);
  {
    const TS = Game.tableState();
    TS.path = 'beloved'; TS.seat = 'lesser'; TS.failedDoors = ['feared'];
    Game.tableSettle(TS);
    const re = Game.state.runEnd || {};
    T.ok('downgraded: result, not won, over', TS.result === 'downgraded' && Game.won === false && Game.over === true, TS.result);
    T.ok('downgraded: runEnd names it, with the door, seat and lost door', re.reason === 'table-downgraded' && re.path === 'beloved' && re.seat === 'lesser' && (re.failed || []).join() === 'feared', JSON.stringify(re));
    T.ok('downgraded: runEndReason table-downgraded', Game.runEndReason() === 'table-downgraded', Game.runEndReason());
    T.ok('downgraded: no sad-winners copy', Game.runEndCopy() === null);
  }
  K.newRun(Game);
  {
    const TS = Game.tableState();
    TS.path = 'witness'; TS.seat = 'full'; TS.failedDoors = [];
    Game.tableSettle(TS);
    const re = Game.state.runEnd || {};
    T.ok('won: result won with the full tier', TS.result === 'won' && Game.won === true && TS.winTier === 'full', TS.result);
    T.ok('won: runEnd names it with the tier', re.reason === 'table-won' && re.winTier === 'full' && re.path === 'witness', JSON.stringify(re));
    T.ok('won: runEndReason table-won', Game.runEndReason() === 'table-won', Game.runEndReason());
  }

  // ---------- H3. rock bottom by a real walk ----------
  T.section('H3. a real walk reaches rock bottom: every door lost, then the build played short on the Assimilated door');
  K.newRun(Game);
  {
    const TS = Game.tableState();
    TS.failedDoors = ['feared', 'indispensable', 'beloved', 'witness', 'defiant', 'relay', 'storm'];
    const floor = Game.winDayFloorOk;
    Game.winDayFloorOk = () => true;
    try {
      Game.tableStartPath('assimilated');
      T.ok('the last door is smaller: no bar to clear', Game.tableBar(TS) === null);
      const walked = [];
      for (let i = 0; i < 12 && TS.phase !== 'done'; i++) {
        const ids = ((Game.state.scholar.tableChoices || {}).options || []).map(o => o.id);
        const pick = ids.find(x => x === 'beat:build') || ids.find(x => !/^beat:read-/.test(x));
        if (!pick) break;
        walked.push(pick);
        Game.chooseTableOption(pick);
      }
      T.ok('only the build play, short of its stake, fails the Assimilated door', walked.includes('beat:build') && (TS.fails || []).length === 1 && TS.fails[0].path === 'assimilated', JSON.stringify([walked, TS.fails]));
      T.ok('and the run ends at rock bottom, the sad-winners ending', TS.result === 'rockbottom' && Game.runEndReason() === 'sad-winners' && (Game.state.runEnd || {}).reason === 'sad-winners', TS.result + ' ' + Game.runEndReason());
    } finally { Game.winDayFloorOk = floor; }
  }

  // ---------- I. a loadable save has not ended ----------
  T.section('I. load clears ended-run flags');
  K.newRun(Game);
  {
    Game.save();
    const key = S.state.saveKey(Game.state);
    Game.loneDeath = true; Game.state.runEnd = { reason: 'lone-death' };
    Game.save();
    Game.load(key);
    T.ok('loneDeath reset on load', Game.loneDeath === false);
    T.ok('runEnd cleared on load', !Game.state.runEnd);
  }

  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
