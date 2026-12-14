// test-bondvoice2-b.js — staged proof for sim-bondvoice2-b
// (prereg evidence/2026-12-11/sim-bondvoice2-b-prereg.md §6).
// Encounter-gear fixture (geared scholar WITH party — Steve
// 2026-11-13), real load via sim-harness (full src/js list in
// index.html order minus DOM-only files, Math.random seeded
// before eval by the harness, Game.save never stubbed).
// Run: node scripts/test-bondvoice2-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

(async function () {
  process.env.BONDVOICE2 = '1'; // widened pools (default-ON since sim-bondflip-b GO)
  delete process.env.RAISEVOICE;
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const { classifyBondLine, truthAudit, OLD_BOND_POOL, OLD_DECLINE } =
    require('./analyze-bondvoice2-b');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'bondvoice2-b-unit', captureSysSay: sysLines });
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
  // Eligible bond proposers: trust >= 12 + warming bond with scholar
  // (15 <= v < 50, depth < 1 — the real drive gate).
  const proposers = [];
  for (const vid of roster) {
    vil.trust[vid] = 50;
    if (Game.bondAdd) Game.bondAdd(vid, Game.villagerId, 5, 'bondvoice2 fixture');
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

  // ---- (a) fresh pool coverage: all 6 variants, no repeats ----
  const freshSeen = new Set();
  let last = null, consecRepeat = 0;
  for (let d = 0; d < 400 && freshSeen.size < 6; d++) {
    const line = stageBondWith(proposer, null, 1000 + d * 17);
    ok(line, 'fresh staging fires (day ' + (1000 + d * 17) + ')');
    eq(classifyBondLine(line), 'fresh', 'fresh line classifies fresh: ' + line);
    ok(!/\d/.test(line), 'fresh line carries no numeral: ' + line);
    if (line === last) consecRepeat++;
    last = line;
    freshSeen.add(line);
  }
  eq(consecRepeat, 0, 'fresh same-speaker consecutive-verbatim guard holds');
  ok(freshSeen.size >= 5, 'fresh >=5/6 variants seen (got ' + freshSeen.size + ')');
  console.log('bond fresh: ' + freshSeen.size + '/6 variants');
  for (const old of OLD_BOND_POOL) {
    ok(freshSeen.has(old), 'old pool line in rotation (indices preserved): ' + old);
  }

  // ---- (a) refused-memory pool coverage ----
  const memSeen = new Set();
  last = null; consecRepeat = 0;
  for (let d = 0; d < 400 && memSeen.size < 6; d++) {
    const line = stageBondWith(proposer, { outcome: 'refused' }, 2000 + d * 17);
    ok(line, 'memory staging fires past cooldown (day ' + (2000 + d * 17) + ')');
    eq(classifyBondLine(line), 'memory', 'memory line classifies memory: ' + line);
    ok(!/\d/.test(line), 'memory line carries no numeral: ' + line);
    if (line === last) consecRepeat++;
    last = line;
    memSeen.add(line);
  }
  eq(consecRepeat, 0, 'memory same-speaker consecutive-verbatim guard holds');
  ok(memSeen.size >= 5, 'memory >=5/6 variants seen (got ' + memSeen.size + ')');
  console.log('bond refused-memory: ' + memSeen.size + '/6 variants');

  // ---- (b) decline pool coverage across villages ----
  const ovs = Game.state.otherVillages.filter(v => v && v.id !== 'haven');
  ok(ovs.length >= 2, 'at least two other villages staged');
  const raiser = proposer;
  const declineSeen = new Set();
  const declineTemplates = new Set();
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
    const p = Game.stageLinkRaise(raiser, ov.id);
    ok(p, 'link raise stages for decline (day ' + sch.day + ', ' + ov.name + ')');
    const dec = Game.declineLinkRaise(raiser);
    ok(dec && dec.ok && dec.line, 'decline verb returns a line');
    ok(!/\d/.test(dec.line), 'decline line carries no numeral: ' + dec.line);
    // Truth: any village named is the pending village.
    for (const other of ovs) {
      if (other.id !== ov.id && other.name && dec.line.includes(other.name)) {
        ok(false, 'decline names wrong village ' + other.name + ': ' + dec.line);
      }
    }
    n++; // wrong-village scan passed
    if (dec.line === last) consecRepeat++;
    last = dec.line;
    declineSeen.add(dec.line);
    declineTemplates.add(dec.line.split(ov.name).join('{V}'));
  }
  eq(consecRepeat, 0, 'decline consecutive-verbatim guard holds');
  ok(declineTemplates.size >= 5, 'decline >=5/6 templates seen (got ' + declineTemplates.size + ')');
  ok(declineSeen.has(OLD_DECLINE), 'decline variant 0 = old verbatim in rotation');
  console.log('link decline: ' + declineTemplates.size + '/6 templates');

  // ---- mechanics unchanged through real verbs ----
  let day = 10000;
  let line = stageBondWith(proposer, null, day);
  ok(line, 'mechanics: fresh stage');
  const trustBefore = vil.trust[proposer];
  const decB = Game.declineBondProposal(proposer);
  ok(decB && decB.ok, 'declineBondProposal verb works');
  let rec = (vil.bondProposals || {})[pairKey(proposer, Game.villagerId)];
  ok(rec && rec.outcome === 'refused', 'decline writes refused record: ' + JSON.stringify(rec));
  eq(vil.trust[proposer], trustBefore - 1, 'decline trust delta -1 unchanged');
  // Cooldown binds: re-stage <14d after refusal refused by gate.
  sch.day = day + 5; clearBond(proposer);
  eq(Game.stageBondProposal(proposer), null, 'cooldown blocks re-ask <14d (mechanics unchanged)');
  // Past cooldown the re-ask speaks memory.
  line = stageBondWith(proposer, rec, day + 20);
  eq(classifyBondLine(line), 'memory', 're-ask after refusal acknowledges the no: ' + line);
  const accB = Game.acceptBondProposal(proposer);
  ok(accB && accB.ok, 'acceptBondProposal verb works');
  rec = (vil.bondProposals || {})[pairKey(proposer, Game.villagerId)];
  ok(rec && rec.outcome === 'accepted', 'accept writes accepted record');
  // Expiry: staged pending >2d expires via npcBondTick, no record write.
  const other = proposers[1] || proposer;
  setBondPrior(other, null);
  line = stageBondWith(other, null, day + 40);
  ok(line, 'expiry fixture stages');
  sch.day = day + 43;
  Game.npcBondTick();
  eq(Game.pendingBondProposal(other), null, 'stale pending expires (mechanics unchanged)');

  // ---- RNG: staging + decline draw none for the pick ----
  stageBondWith(proposer, null, 20000); // warm-up (accepted rec cleared by helper)
  let draws = 0;
  const realRandom = Math.random;
  Math.random = function () { draws++; return realRandom(); };
  try {
    stageBondWith(proposer, { outcome: 'refused' }, 20017);
    const ov = ovs[0];
    if (vil.linkRaises) delete vil.linkRaises[raiser];
    if (vil.talkRequests) delete vil.talkRequests[raiser];
    delete vil.linkRaiseState[pairKey(raiser, ov.id)];
    sch.day = 20034;
    Game.stageLinkRaise(raiser, ov.id);
    Game.declineLinkRaise(raiser);
  } finally { Math.random = realRandom; }
  eq(draws, 0, 'bond staging + decline draw no RNG (hash pick)');

  // ---- gate off (=0) exact old; unset widened (bondflip GO flip) ----
  process.env.BONDVOICE2 = '0';
  for (let d = 0; d < 12; d++) {
    const l0 = stageBondWith(proposer, { outcome: 'refused' }, 30000 + d * 17);
    ok(OLD_BOND_POOL.includes(l0),
      'gate-off serves exact old 3-pool even with prior refusal: ' + l0);
  }
  // Deterministic old pick: same vid+day => same line.
  const a0 = stageBondWith(proposer, null, 31000);
  const b0 = stageBondWith(proposer, null, 31000);
  eq(a0, b0, 'gate-off pick deterministic (old bondPick salt)');
  const ov0 = ovs[1];
  if (vil.linkRaises) delete vil.linkRaises[raiser];
  if (vil.talkRequests) delete vil.talkRequests[raiser];
  delete vil.linkRaiseState[pairKey(raiser, ov0.id)];
  sch.day = 32000;
  Game.recordVillageLore(raiser, ov0.id, { how: 'told', toldBy: Game.villagerId, secondhand: true });
  ok(Game.stageLinkRaise(raiser, ov0.id), 'gate-off decline fixture stages');
  const dec0 = Game.declineLinkRaise(raiser);
  eq(dec0.line, OLD_DECLINE, 'gate-off decline exact old verbatim');
  delete process.env.BONDVOICE2;
  const unsetSeen = new Set();
  for (let d = 0; d < 60; d++) {
    unsetSeen.add(stageBondWith(proposer, { outcome: 'refused' }, 40000 + d * 17));
  }
  ok([...unsetSeen].some(l => classifyBondLine(l) === 'memory'),
    'unset widened memory pool (default-ON, sim-bondflip-b)');

  // ---- broken controls ----
  const badAfter = [{ seed: 1, bondvoiceEvents: [
    { channel: 'npcBondTick', preBonds: [], postBonds: [
      { vid: 'a', day: 40, prior: null,
        line: '"You turned me down before. I still think we\'d watch each other\'s backs well."' }] },
    { channel: 'declineLinkRaise', vid: 'a', villageId: 'stonebridge',
      villageName: 'Stonebridge', ok: true, prior: null,
      line: '"Not Ashford, then. Not now." The idea is set aside, not forgotten.' },
  ] }];
  eq(truthAudit([], badAfter).length, 2,
    'broken control: audit catches memory-without-prior + wrong-village decline');
  // Gate read confined: BONDVOICE2 appears only in bond-initiation.js
  // under src/js (no other reader, no new persisted keys).
  const jsDir = path.join(__dirname, '..', 'src', 'js');
  const carriers = fs.readdirSync(jsDir).filter(f => f.endsWith('.js'))
    .filter(f => fs.readFileSync(path.join(jsDir, f), 'utf8').includes('BONDVOICE2'));
  eq(carriers.join(','), 'bond-initiation.js', 'BONDVOICE2 confined to bond-initiation.js');

  console.log('test-bondvoice2-b ' + n + '/' + n + ' pass');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
