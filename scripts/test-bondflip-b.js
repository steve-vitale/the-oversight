// test-bondflip-b.js — staged proof for sim-bondflip-b
// (prereg evidence/2026-12-11/sim-bondflip-b-prereg.md §6).
// Encounter-gear fixture (geared scholar WITH party — Steve
// 2026-11-13), real load via sim-harness (full src/js list in
// index.html order minus DOM-only files, Math.random seeded
// before eval by the harness, Game.save never stubbed).
// EXPECTED_GATE records the landed gate state the evidence
// verdict must match: 'opt-in' (BONDVOICE2=1 required) until a
// pooled GO flips it to 'default-on' (unset widened, =0 exact old).
// Run: node scripts/test-bondflip-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const EXPECTED_GATE = 'default-on';
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

(async function () {
  process.env.BONDVOICE2 = '1';
  delete process.env.RAISEVOICE;
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const { classifyBondLine, truthAudit, OLD_BOND_POOL, OLD_DECLINE } =
    require('./analyze-bondflip-b');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'bondflip-b-unit', captureSysSay: sysLines });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join('; ')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const sch = Game.state.scholar;
  const roster = (Game.state.village.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 2, 'party present (geared scholar + companions, not solo)');
  sch.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
    ranged: { itemId: 'crude_bow', name: 'Crude bow' } };
  sch.health = Game.maxHealth ? Game.maxHealth() : 100;
  for (const name of ['stageBondProposal', 'pendingBondProposal',
    'acceptBondProposal', 'declineBondProposal', 'bondProposalLine',
    'stageLinkRaise', 'declineLinkRaise', 'npcBondTick']) {
    eq(typeof Game[name], 'function', 'verb exists: Game.' + name);
  }
  const vil = Game.state.village;
  vil.trust = vil.trust || {};
  const pairKey = (a, b) => (Game.bondKey ? Game.bondKey(a, b)
    : (a < b ? a + '|' + b : b + '|' + a));
  const proposers = [];
  for (const vid of roster) {
    vil.trust[vid] = 50;
    if (Game.bondAdd) Game.bondAdd(vid, Game.villagerId, 5, 'bondflip fixture');
    const bnd = Game.bondGet ? Game.bondGet(vid, Game.villagerId) : null;
    if (bnd) { bnd.v = 30; bnd.depth = 0; }
    if (Game.bondDriveLive && Game.bondDriveLive(vid, Game.villagerId).live) proposers.push(vid);
  }
  ok(proposers.length >= 1, 'eligible proposer(s) trust+drive: ' + proposers.length);
  const proposer = proposers[0];
  const clearBond = vid => {
    if (vil.bondRequests) delete vil.bondRequests[vid];
    if (vil.talkRequests) delete vil.talkRequests[vid];
  };
  const setBondPrior = (vid, rec) => {
    vil.bondProposals = vil.bondProposals || {};
    if (rec) vil.bondProposals[pairKey(vid, Game.villagerId)] = rec;
    else delete vil.bondProposals[pairKey(vid, Game.villagerId)];
  };
  const stageBondWith = (vid, prior, day) => {
    sch.day = day;
    clearBond(vid);
    setBondPrior(vid, prior ? Object.assign({}, prior, { day: day - 30 }) : null);
    const p = Game.stageBondProposal(vid);
    return p ? p.line : null;
  };

  // ---- treatment (=1): fresh + memory + decline pools ----
  const freshSeen = new Set();
  let last = null, consecRepeat = 0;
  for (let d = 0; d < 400 && freshSeen.size < 6; d++) {
    const line = stageBondWith(proposer, null, 1000 + d * 17);
    ok(line, 'fresh staging fires');
    eq(classifyBondLine(line), 'fresh', 'fresh classifies fresh: ' + line);
    ok(!/\d/.test(line), 'fresh no numeral');
    if (line === last) consecRepeat++;
    last = line; freshSeen.add(line);
  }
  eq(consecRepeat, 0, 'fresh same-speaker consec-verbatim guard');
  ok(freshSeen.size >= 5, 'fresh >=5/6 variants: ' + freshSeen.size);
  for (const old of OLD_BOND_POOL) ok(freshSeen.has(old), 'old line in rotation: ' + old);

  const memSeen = new Set(); last = null; consecRepeat = 0;
  for (let d = 0; d < 400 && memSeen.size < 6; d++) {
    const line = stageBondWith(proposer, { outcome: 'refused' }, 2000 + d * 17);
    ok(line, 'memory staging fires past cooldown');
    eq(classifyBondLine(line), 'memory', 'memory classifies memory: ' + line);
    ok(!/\d/.test(line), 'memory no numeral');
    if (line === last) consecRepeat++;
    last = line; memSeen.add(line);
  }
  eq(consecRepeat, 0, 'memory same-speaker consec-verbatim guard');
  ok(memSeen.size >= 5, 'memory >=5/6 variants: ' + memSeen.size);

  const ovs = Game.state.otherVillages.filter(v => v && v.id !== 'haven');
  ok(ovs.length >= 2, 'at least two other villages');
  const raiser = proposer;
  const declineTemplates = new Set(); const declineSeen = new Set();
  last = null; consecRepeat = 0;
  for (let d = 0; d < 400 && declineTemplates.size < 6; d++) {
    const ov = ovs[d % ovs.length];
    ov.opinion = 60;
    Game.recordVillageLore(raiser, ov.id, { how: 'told', toldBy: Game.villagerId, secondhand: true });
    vil.trust[raiser] = 50;
    sch.day = 3000 + d * 17;
    if (vil.linkRaises) delete vil.linkRaises[raiser];
    if (vil.talkRequests) delete vil.talkRequests[raiser];
    vil.linkRaiseState = vil.linkRaiseState || {};
    delete vil.linkRaiseState[pairKey(raiser, ov.id)];
    ok(Game.stageLinkRaise(raiser, ov.id), 'link raise stages for decline');
    const dec = Game.declineLinkRaise(raiser);
    ok(dec && dec.ok && dec.line, 'decline returns line');
    ok(!/\d/.test(dec.line), 'decline no numeral');
    for (const other of ovs) {
      if (other.id !== ov.id && other.name && dec.line.includes(other.name)) {
        ok(false, 'decline names wrong village ' + other.name + ': ' + dec.line);
      }
    }
    n++; // wrong-village scan passed
    if (dec.line === last) consecRepeat++;
    last = dec.line; declineSeen.add(dec.line);
    declineTemplates.add(dec.line.split(ov.name).join('{V}'));
  }
  eq(consecRepeat, 0, 'decline consec-verbatim guard');
  ok(declineTemplates.size >= 5, 'decline >=5/6 templates: ' + declineTemplates.size);
  ok(declineSeen.has(OLD_DECLINE), 'decline variant 0 old verbatim in rotation');
  console.log('pools fresh ' + freshSeen.size + '/6 memory ' + memSeen.size
    + '/6 decline ' + declineTemplates.size + '/6');

  // ---- mechanics unchanged + RNG ----
  let line = stageBondWith(proposer, null, 10000);
  ok(line, 'mechanics fresh stage');
  const trustBefore = vil.trust[proposer];
  const decB = Game.declineBondProposal(proposer);
  ok(decB && decB.ok, 'declineBondProposal works');
  let rec = (vil.bondProposals || {})[pairKey(proposer, Game.villagerId)];
  ok(rec && rec.outcome === 'refused', 'refused record written');
  eq(vil.trust[proposer], trustBefore - 1, 'decline trust -1 unchanged');
  sch.day = 10005; clearBond(proposer);
  eq(Game.stageBondProposal(proposer), null, 'cooldown blocks re-ask <14d');
  line = stageBondWith(proposer, rec, 10020);
  eq(classifyBondLine(line), 'memory', 're-ask acknowledges the no');
  ok(Game.acceptBondProposal(proposer).ok, 'acceptBondProposal works');
  let draws = 0;
  const realRandom = Math.random;
  Math.random = function () { draws++; return realRandom(); };
  try { stageBondWith(proposer, { outcome: 'refused' }, 20017); }
  finally { Math.random = realRandom; }
  eq(draws, 0, 'bond staging draws no RNG (hash pick)');

  // ---- gate exact-old at =0; unset matches EXPECTED_GATE ----
  process.env.BONDVOICE2 = '0';
  for (let d = 0; d < 12; d++) {
    const l0 = stageBondWith(proposer, { outcome: 'refused' }, 30000 + d * 17);
    ok(OLD_BOND_POOL.includes(l0), '=0 exact old 3-pool even prior-refused: ' + l0);
  }
  const a0 = stageBondWith(proposer, null, 31000);
  eq(a0, stageBondWith(proposer, null, 31000), '=0 pick deterministic (old salt)');
  delete process.env.BONDVOICE2;
  const unsetSeen = new Set();
  for (let d = 0; d < 60; d++) {
    unsetSeen.add(stageBondWith(proposer, { outcome: 'refused' }, 40000 + d * 17));
  }
  if (EXPECTED_GATE === 'opt-in') {
    ok([...unsetSeen].every(l => OLD_BOND_POOL.includes(l)),
      'unset exact old (opt-in gate state matches evidence)');
  } else {
    ok([...unsetSeen].some(l => classifyBondLine(l) === 'memory'),
      'unset widened memory pool (default-on gate state matches evidence)');
  }
  // Decline at =0 exact old verbatim.
  process.env.BONDVOICE2 = '0';
  const ov0 = ovs[1];
  if (vil.linkRaises) delete vil.linkRaises[raiser];
  if (vil.talkRequests) delete vil.talkRequests[raiser];
  delete vil.linkRaiseState[pairKey(raiser, ov0.id)];
  sch.day = 50000;
  Game.recordVillageLore(raiser, ov0.id, { how: 'told', toldBy: Game.villagerId, secondhand: true });
  ok(Game.stageLinkRaise(raiser, ov0.id), '=0 decline fixture stages');
  eq(Game.declineLinkRaise(raiser).line, OLD_DECLINE, '=0 decline exact old verbatim');
  delete process.env.BONDVOICE2;

  // ---- broken controls + confinement + instrument shape ----
  const badAfter = [{ seed: 1, bondvoiceEvents: [
    { channel: 'npcBondTick', preBonds: [], postBonds: [
      { vid: 'a', day: 40, prior: null,
        line: '"You turned me down before. I still think we\'d watch each other\'s backs well."' }] },
    { channel: 'declineLinkRaise', vid: 'a', villageId: 'stonebridge',
      villageName: 'Stonebridge', ok: true, prior: null,
      line: '"Not Ashford, then. Not now." The idea is set aside, not forgotten.' },
  ] }];
  eq(truthAudit([], badAfter).length, 2,
    'broken control: audit catches memory-without-prior + wrong-village');
  const jsDir = path.join(__dirname, '..', 'src', 'js');
  const carriers = fs.readdirSync(jsDir).filter(f => f.endsWith('.js'))
    .filter(f => fs.readFileSync(path.join(jsDir, f), 'utf8').includes('BONDVOICE2'));
  eq(carriers.join(','), 'bond-initiation.js', 'BONDVOICE2 confined to bond-initiation.js');
  const driverSrc = fs.readFileSync(path.join(__dirname, 'bondflip-field-driver-b.js'), 'utf8');
  ok(driverSrc.includes('const CAPTURE_CAP = 60000'), 'driver capture cap 60000 (bondvoice2 lesson)');
  ok(driverSrc.includes("arm: 'bondflip-b'"), 'driver arm label bondflip-b');
  // Driver guards refuse wrong sole-variable combos (exit 2, no sim).
  const guardCase = (env, needle) => {
    try {
      execFileSync(process.execPath, [path.join(__dirname, 'bondflip-field-driver-b.js')],
        { env: Object.assign({}, process.env, env), stdio: 'pipe', timeout: 60000 });
      ok(false, 'guard should refuse ' + JSON.stringify(env));
    } catch (e) {
      eq(e.status, 2, 'guard exit 2 for ' + JSON.stringify(env));
      ok(String(e.stderr).includes(needle), 'guard message names ' + needle);
    }
  };
  guardCase({ MODE: 'before', BONDVOICE2: '1', SECONDLINK_CENSUS: '1', SEEDS: '190101' }, 'BONDVOICE2=0');
  guardCase({ MODE: 'after', BONDVOICE2: '0', SECONDLINK_CENSUS: '1', SEEDS: '190101' }, 'BONDVOICE2=1');
  guardCase({ MODE: 'after', BONDVOICE2: '1', TURNPICK: '1', SECONDLINK_CENSUS: '1', SEEDS: '190101' }, 'TURNPICK');

  console.log('test-bondflip-b ' + n + '/' + n + ' pass (gate ' + EXPECTED_GATE + ')');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
