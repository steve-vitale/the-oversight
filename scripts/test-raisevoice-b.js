// test-raisevoice-b.js — staged proof for sim-raisevoice-b
// (prereg evidence/2026-12-11/sim-raisevoice-b-prereg.md §6).
// Encounter-gear fixture (geared scholar WITH party — Steve
// 2026-11-13), real load via sim-harness (full src/js list in
// index.html order minus DOM-only files, Math.random seeded
// before eval by the harness, Game.save never stubbed).
// Run: node scripts/test-raisevoice-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

(async function () {
  delete process.env.RAISEVOICE;
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const { classifyLine, truthAudit } = require('./analyze-raisevoice-b');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'raisevoice-b-unit', captureSysSay: sysLines });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join('; ')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const sch = Game.state.scholar;
  const roster = (Game.state.village.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 2, 'party present (geared scholar + companions, not solo)');
  sch.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
    ranged: { itemId: 'crude_bow', name: 'Crude bow' } };
  sch.health = Game.maxHealth ? Game.maxHealth() : 100;
  for (const name of ['stageLinkRaise', 'pendingLinkRaise', 'acceptLinkRaise',
    'declineLinkRaise', 'npcLinkRaiseTick', 'proposeLink']) {
    eq(typeof Game[name], 'function', 'verb exists: Game.' + name);
  }
  const ovs = Game.state.otherVillages.filter(v => v && v.id !== 'haven');
  ok(ovs.length >= 2, 'at least two other villages staged');
  let ov = ovs[0];
  ov.opinion = 60;
  const vil = Game.state.village;
  vil.trust = vil.trust || {};
  // Eligible raisers: trust + lore + build_standing drive.
  const raisers = [];
  for (const vid of roster) {
    Game.recordVillageLore(vid, ov.id, { how: 'told', toldBy: Game.villagerId, secondhand: true });
    vil.trust[vid] = 50;
    const w = Game.vgoalWeights ? Game.vgoalWeights(vid) : null;
    if (w && (w.build_standing || 0) >= 1) raisers.push(vid);
  }
  ok(raisers.length >= 1, 'eligible raiser(s) with lore+trust+drive: ' + raisers.length);
  const raiser = raisers[0];
  const pairKey = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  const clearPending = vid => {
    if (vil.linkRaises) delete vil.linkRaises[vid];
    if (vil.talkRequests) delete vil.talkRequests[vid];
  };
  const setPrior = (vid, rec) => {
    vil.linkRaiseState = vil.linkRaiseState || {};
    if (rec) vil.linkRaiseState[pairKey(vid, ov.id)] = rec;
    else delete vil.linkRaiseState[pairKey(vid, ov.id)];
  };
  const getRec = vid => (vil.linkRaiseState || {})[pairKey(vid, ov.id)] || null;
  // Stage once under a fixture prior record (day far past cooldown).
  const stageWith = (vid, prior, day) => {
    sch.day = day;
    clearPending(vid);
    setPrior(vid, prior ? Object.assign({}, prior, { day: day - 30 }) : null);
    const p = Game.stageLinkRaise(vid, ov.id);
    return p ? p.line : null;
  };

  // ---- pool coverage: all 6 variants per pool (search over days) ----
  const pools = {
    freshRumor: { how: 'told', prior: null, cls: 'fresh' },
    freshVisit: { how: 'visit', prior: null, cls: 'fresh' },
    freshSeen: { how: 'seen-nearby', prior: null, cls: 'fresh' },
    freshDefault: { how: 'dream', prior: null, cls: 'fresh' },
    tier1: { how: 'told', prior: { outcome: 'expired', expiredCount: 1 }, cls: 'expired1' },
    tier2: { how: 'told', prior: { outcome: 'expired', expiredCount: 3 }, cls: 'expired2' },
    refused: { how: 'told', prior: { outcome: 'refused', expiredCount: 0 }, cls: 'refused' },
  };
  const seen = {};
  for (const [name, spec] of Object.entries(pools)) {
    // Direct lore write: recordVillageLore never downgrades how
    // (visit rank sticks), so pool coverage sets the entry itself.
    Game.villageLoreOf(raiser)[ov.id] = { how: spec.how, day: 1, toldBy: Game.villagerId, secondhand: true };
    const got = new Set();
    let last = null, consecRepeat = 0;
    for (let d = 0; d < 400 && got.size < 6; d++) {
      const line = stageWith(raiser, spec.prior, 1000 + d * 17);
      ok(line, name + ': staging fires (day ' + (1000 + d * 17) + ')');
      eq(classifyLine(line), spec.cls, name + ': line classifies ' + spec.cls + ': ' + line);
      if (line === last) consecRepeat++;
      last = line;
      got.add(line);
    }
    eq(consecRepeat, 0, name + ': consecutive-verbatim guard holds');
    ok(got.size >= 5, name + ': >=5/6 variants seen (got ' + got.size + ')');
    seen[name] = got;
    console.log(name + ': ' + got.size + '/6 variants');
  }
  // Variant 0 = old verbatim present in fresh pools.
  const tail = 'We should link with them — we\'d be stronger together."';
  ok(seen.freshRumor.has('"I\'ve heard good things about ' + ov.name + '. ' + tail),
    'rumor variant0 old verbatim in rotation');
  ok(seen.freshVisit.has('"I\'ve been to ' + ov.name + '. I know their fires. ' + tail),
    'visit variant0 old verbatim in rotation');
  ok(seen.freshSeen.has('"I\'ve seen ' + ov.name + '\'s fires from the road. ' + tail),
    'seen variant0 old verbatim in rotation');
  ok(seen.freshDefault.has('"We should link with ' + ov.name + '. I know them. We\'d be stronger together."'),
    'default variant0 old verbatim in rotation');
  // Tier2 numerals exact vs counter (3).
  for (const line of seen.tier2) {
    (line.match(/\d+/g) || []).forEach(x => eq(Number(x), 3, 'tier2 numeral exact: ' + line));
  }
  // Legacy record (expired, no count) reads as tier1.
  Game.villageLoreOf(raiser)[ov.id] = { how: 'told', day: 1, toldBy: Game.villagerId, secondhand: true };
  const legacyLine = stageWith(raiser, { outcome: 'expired' }, 9000);
  eq(classifyLine(legacyLine), 'expired1', 'legacy no-count record => tier1: ' + legacyLine);

  // ---- counter mechanics through real verbs ----
  let day = 10000;
  let line = stageWith(raiser, null, day);
  eq(classifyLine(line), 'fresh', 'counter chain: fresh first ask');
  sch.day = day + 3;
  Game.npcLinkRaiseTick(); // expiry (>2d)
  Object.keys(vil.linkRaises || {}).forEach(clearPending);
  let rec = getRec(raiser);
  ok(rec && rec.outcome === 'expired' && rec.expiredCount === 1,
    'expiry writes expiredCount=1: ' + JSON.stringify(rec));
  day += 20;
  line = stageWith(raiser, rec, day);
  eq(classifyLine(line), 'expired1', 're-raise after 1 expiry speaks tier1: ' + line);
  sch.day = day + 3;
  Game.npcLinkRaiseTick();
  Object.keys(vil.linkRaises || {}).forEach(clearPending);
  rec = getRec(raiser);
  ok(rec && rec.outcome === 'expired' && rec.expiredCount === 2,
    'second expiry increments to 2: ' + JSON.stringify(rec));
  day += 20;
  line = stageWith(raiser, rec, day);
  eq(classifyLine(line), 'expired2', 're-raise after 2 expiries speaks tier2: ' + line);
  const dec = Game.declineLinkRaise(raiser);
  ok(dec && dec.ok, 'decline verb works');
  rec = getRec(raiser);
  ok(rec && rec.outcome === 'refused' && rec.expiredCount === 0,
    'refusal resets counter: ' + JSON.stringify(rec));
  // Cooldown still binds (<14d after refusal, no re-stage).
  sch.day = day + 5;
  clearPending(raiser);
  eq(Game.stageLinkRaise(raiser, ov.id), null, 'cooldown blocks re-raise <14d (mechanics unchanged)');
  day += 20;
  line = stageWith(raiser, rec, day);
  eq(classifyLine(line), 'refused', 're-raise after refusal acknowledges the no: ' + line);
  // Accept still proposes (mechanics unchanged).
  const acc = Game.acceptLinkRaise(raiser);
  ok(acc && acc.ok === true && acc.proposed === true, 'accept still fires player proposal');
  rec = getRec(raiser);
  ok(rec && rec.outcome === 'accepted' && rec.expiredCount === 0,
    'accept resets counter: ' + JSON.stringify(rec));

  // ---- RNG: staging draws none for the pick ----
  Game.villageLoreOf(raiser)[ov.id] = { how: 'told', day: 1, toldBy: Game.villagerId, secondhand: true };
  stageWith(raiser, null, 20000); // warm-up
  let draws = 0;
  const realRandom = Math.random;
  Math.random = function () { draws++; return realRandom(); };
  try { stageWith(raiser, { outcome: 'expired', expiredCount: 2 }, 20017); }
  finally { Math.random = realRandom; }
  eq(draws, 0, 'memory staging draws no RNG (hash pick)');

  // ---- RAISEVOICE=0 exact old ----
  process.env.RAISEVOICE = '0';
  ov = ovs[1]; // first village is linked by the accept above
  ov.opinion = 60;
  Game.villageLoreOf(raiser)[ov.id] = { how: 'told', day: 1, toldBy: Game.villagerId, secondhand: true };
  const oldRumor = new Set([
    '"I\'ve heard good things about ' + ov.name + '. ' + tail,
    '"Word is ' + ov.name + ' holds together. ' + tail,
    '"They speak well of ' + ov.name + ' wherever I\'ve asked. ' + tail,
  ]);
  for (let d = 0; d < 12; d++) {
    const l0 = stageWith(raiser, { outcome: 'expired', expiredCount: 5 }, 30000 + d * 17);
    ok(oldRumor.has(l0), 'RAISEVOICE=0 serves exact old pool even with prior expiry: ' + l0);
  }
  sch.day = 31003;
  stageWith(raiser, null, 31000);
  sch.day = 31003;
  Game.npcLinkRaiseTick();
  Object.keys(vil.linkRaises || {}).forEach(clearPending);
  rec = getRec(raiser);
  ok(rec && rec.outcome === 'expired' && !('expiredCount' in rec),
    'RAISEVOICE=0 writes no counter (exact old state shape): ' + JSON.stringify(rec));
  delete process.env.RAISEVOICE;

  // ---- broken controls ----
  const badRow = { seed: 1, secondlinkEvents: [
    { channel: 'npcLinkRaiseTick', preRaises: [], postRaises: [
      { vid: 'a', villageId: 'x', day: 40, prior: null,
        line: '"I raised Stonebridge a while back and never heard back. ' + tail } ] },
    { channel: 'npcLinkRaiseTick', preRaises: [], postRaises: [
      { vid: 'a', villageId: 'x', day: 60,
        prior: { outcome: 'expired', expiredCount: 2 },
        line: '"I\'ve raised Stonebridge 9 times now and heard nothing back. ' + tail } ] },
  ] };
  eq(truthAudit([badRow]).length, 2, 'broken control: audit catches memory-without-prior + wrong numeral');
  // Counter read by nothing but voice: expiredCount appears only in
  // bond-initiation.js under src/js.
  const jsDir = path.join(__dirname, '..', 'src', 'js');
  const carriers = fs.readdirSync(jsDir).filter(f => f.endsWith('.js'))
    .filter(f => fs.readFileSync(path.join(jsDir, f), 'utf8').includes('expiredCount'));
  eq(carriers.join(','), 'bond-initiation.js', 'expiredCount confined to bond-initiation.js');

  console.log('test-raisevoice-b ' + n + '/' + n + ' pass');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
