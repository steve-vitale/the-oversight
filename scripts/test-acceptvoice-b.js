// test-acceptvoice-b.js — staged proof for sim-acceptvoice-b
// (prereg evidence/2026-12-11/sim-acceptvoice-b-prereg.md §6).
// Encounter-gear fixture (geared scholar WITH party — Steve
// 2026-11-13), real load via sim-harness (full src/js list in
// index.html order minus DOM-only files, Math.random seeded
// before eval by the harness, Game.save never stubbed).
// EXPECTED_GATE records the landed gate state the evidence
// verdict must match: 'opt-in' (ACCEPTVOICE=1 required) until a
// pooled GO flips it to 'default-on' (unset widened, =0 exact old).
// Run: node scripts/test-acceptvoice-b.js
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
  process.env.ACCEPTVOICE = '1';
  delete process.env.BONDVOICE2;
  delete process.env.RAISEVOICE;
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const { truthAudit, BOND_ACCEPT_POOL, LINK_ACCEPT_POOLS, poolForHow } =
    require('./analyze-acceptvoice-b');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'acceptvoice-b-unit', captureSysSay: sysLines });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join('; ')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const sch = Game.state.scholar;
  const roster = (Game.state.village.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 2, 'party present (geared scholar + companions, not solo)');
  sch.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
    ranged: { itemId: 'crude_bow', name: 'Crude bow' } };
  sch.health = Game.maxHealth ? Game.maxHealth() : 100;
  for (const name of ['stageBondProposal', 'acceptBondProposal',
    'stageLinkRaise', 'acceptLinkRaise', 'linkAcceptLine']) {
    eq(typeof Game[name], 'function', 'verb exists: Game.' + name);
  }
  const vil = Game.state.village;
  vil.trust = vil.trust || {};
  const pairKey = (a, b) => (Game.bondKey ? Game.bondKey(a, b)
    : (a < b ? a + '|' + b : b + '|' + a));
  const proposers = [];
  for (const vid of roster) {
    vil.trust[vid] = 50;
    if (Game.bondAdd) Game.bondAdd(vid, Game.villagerId, 5, 'acceptvoice fixture');
    const bnd = Game.bondGet ? Game.bondGet(vid, Game.villagerId) : null;
    if (bnd) { bnd.v = 30; bnd.depth = 0; }
    if (Game.bondDriveLive && Game.bondDriveLive(vid, Game.villagerId).live) proposers.push(vid);
  }
  ok(proposers.length >= 1, 'eligible proposer(s) trust+drive: ' + proposers.length);
  const proposer = proposers[0];
  const clearBond = vid => {
    if (vil.bondRequests) delete vil.bondRequests[vid];
    if (vil.talkRequests) delete vil.talkRequests[vid];
    if (vil.bondProposals) delete vil.bondProposals[pairKey(vid, Game.villagerId)];
    const bnd = Game.bondGet ? Game.bondGet(vid, Game.villagerId) : null;
    if (bnd) { bnd.v = 30; bnd.depth = 0; }
  };
  const stageAndAcceptBond = (vid, day) => {
    sch.day = day;
    clearBond(vid);
    const p = Game.stageBondProposal(vid);
    ok(p, 'bond staging fires');
    const r = Game.acceptBondProposal(vid);
    ok(r && r.ok && r.line, 'acceptBondProposal returns line');
    return r.line;
  };

  // ---- treatment (=1): bond-accept pool through the real verb ----
  const bondSeen = new Set();
  let last = null, consecRepeat = 0;
  for (let d = 0; d < 60 && bondSeen.size < 6; d++) {
    const line = stageAndAcceptBond(proposer, 1000 + d * 17);
    ok(BOND_ACCEPT_POOL.includes(line), 'bond accept pool line: ' + line);
    ok(!/\d/.test(line), 'bond accept no numeral');
    if (line === last) consecRepeat++;
    last = line; bondSeen.add(line);
  }
  eq(consecRepeat, 0, 'bond accept consec-verbatim guard');
  eq(bondSeen.size, 6, 'bond accept all 6 variants reachable: ' + bondSeen.size);
  ok(bondSeen.has(BOND_ACCEPT_POOL[0]), 'bond accept variant 0 old verbatim in rotation');

  // ---- treatment (=1): link-accept pools per how, real verb ----
  const ovs = Game.state.otherVillages.filter(v => v && v.id !== 'haven');
  ok(ovs.length >= 2, 'at least two other villages');
  const raiser = proposer;
  const resetLink = ov => {
    if (vil.linkRaises) delete vil.linkRaises[raiser];
    if (vil.talkRequests) delete vil.talkRequests[raiser];
    vil.linkRaiseState = vil.linkRaiseState || {};
    delete vil.linkRaiseState[pairKey(raiser, ov.id)];
    try { const hs = Game.hierarchyState && Game.hierarchyState();
      if (Array.isArray(hs)) hs.length = 0; } catch (e) {}
    if (Game.state) Game.state.pendingCounter = null;
    ov.opinion = 60;
    vil.trust[raiser] = 50;
  };
  const stageAndAcceptLink = (ov, how, day) => {
    sch.day = day;
    resetLink(ov);
    // Fixture: clear prior lore first — recordVillageLore keeps the
    // higher-ranked how (visit > seen-nearby > rumor), which would
    // pin later how loops to the first loop's how.
    if (Game.villageLoreOf) { const l0 = Game.villageLoreOf(raiser);
      if (l0) delete l0[ov.id]; }
    if (how) Game.recordVillageLore(raiser, ov.id,
      { how, toldBy: Game.villagerId, secondhand: how !== 'visit' });
    else if (Game.villageLoreOf) {
      const lore = Game.villageLoreOf(raiser);
      if (lore) delete lore[ov.id];
      // stageLinkRaise needs lore; default-how is exercised via
      // linkAcceptLine directly below, not the staging verb.
    }
    ok(Game.stageLinkRaise(raiser, ov.id), 'link raise stages how=' + how);
    const r = Game.acceptLinkRaise(raiser);
    ok(r && r.ok && r.line, 'acceptLinkRaise returns line how=' + how);
    return r.line;
  };
  for (const how of ['visit', 'seen-nearby', 'rumor', 'told']) {
    const seen = new Set();
    last = null; consecRepeat = 0;
    for (let d = 0; d < 60 && seen.size < 6; d++) {
      const ov = ovs[d % ovs.length];
      const line = stageAndAcceptLink(ov, how, 3000 + d * 17);
      const template = line.split(ov.name).join('{V}');
      ok(poolForHow(how).includes(template),
        'link accept template in ' + how + ' pool: ' + line);
      ok(!/\d/.test(template), 'link accept no numeral');
      ok(line.endsWith('You carry the proposal to ' + ov.name + '.'),
        'carry names pending village');
      for (const other of ovs) {
        if (other.id !== ov.id && other.name && line.includes(other.name)) {
          ok(false, 'link accept names wrong village ' + other.name + ': ' + line);
        }
      }
      n++; // wrong-village scan passed
      if (template === last) consecRepeat++;
      last = template; seen.add(template);
    }
    eq(consecRepeat, 0, 'link accept consec-verbatim guard how=' + how);
    eq(seen.size, 6, 'link accept all 6 variants how=' + how + ': ' + seen.size);
    ok(seen.has(poolForHow(how)[0]), 'link variant 0 old verbatim how=' + how);
    ok(seen.has(poolForHow(how)[1]), 'link variant 1 old verbatim how=' + how);
  }
  // Default how (no lore): linkAcceptLine direct, all 6 reachable.
  {
    const ov = ovs[0];
    const lore = Game.villageLoreOf ? Game.villageLoreOf(raiser) : null;
    if (lore) delete lore[ov.id];
    const seen = new Set();
    for (let d = 0; d < 60 && seen.size < 6; d++) {
      sch.day = 6000 + d * 17;
      const line = Game.linkAcceptLine(raiser, ov.id, ov.name);
      const template = line.split(ov.name).join('{V}');
      ok(LINK_ACCEPT_POOLS.default.includes(template), 'default pool line: ' + line);
      seen.add(template);
    }
    eq(seen.size, 6, 'default-how all 6 variants: ' + seen.size);
  }
  console.log('pools bond ' + bondSeen.size + '/6 link 6/6 per how');

  // ---- mechanics unchanged + 0 RNG ----
  let draws = 0;
  const realRandom = Math.random;
  Math.random = function () { draws++; return realRandom(); };
  let bondLine, linkLine;
  try {
    bondLine = stageAndAcceptBond(proposer, 10000);
    linkLine = stageAndAcceptLink(ovs[0], 'rumor', 10017);
  } finally { Math.random = realRandom; }
  eq(draws, 0, 'accept verbs draw no RNG (rotation pick)');
  ok(BOND_ACCEPT_POOL.includes(bondLine), 'mechanics bond line pooled');
  const rec = (vil.bondProposals || {})[pairKey(proposer, Game.villagerId)];
  ok(rec && rec.outcome === 'accepted', 'bond accepted record written');
  const lrec = (vil.linkRaiseState || {})[pairKey(raiser, ovs[0].id)];
  ok(lrec && lrec.outcome === 'accepted', 'link accepted record written');
  ok(linkLine.includes(ovs[0].name), 'link mechanics carry village');

  // ---- gate exact-old at =0; unset matches EXPECTED_GATE ----
  process.env.ACCEPTVOICE = '0';
  for (let d = 0; d < 8; d++) {
    eq(stageAndAcceptBond(proposer, 20000 + d * 17), BOND_ACCEPT_POOL[0],
      '=0 bond accept exact old verbatim');
  }
  for (const how of ['visit', 'seen-nearby', 'rumor', 'told']) {
    for (let d = 0; d < 8; d++) {
      const ov = ovs[d % ovs.length];
      const line = stageAndAcceptLink(ov, how, 21000 + d * 17);
      const template = line.split(ov.name).join('{V}');
      ok(poolForHow(how).slice(0, 2).includes(template),
        '=0 link accept exact old 2-pool how=' + how + ': ' + line);
    }
  }
  delete process.env.ACCEPTVOICE;
  const unsetBond = new Set();
  for (let d = 0; d < 12; d++) unsetBond.add(stageAndAcceptBond(proposer, 30000 + d * 17));
  if (EXPECTED_GATE === 'opt-in') {
    eq(unsetBond.size, 1, 'unset exact old verbatim (opt-in gate state matches evidence)');
    ok(unsetBond.has(BOND_ACCEPT_POOL[0]), 'unset old line');
  } else {
    ok(unsetBond.size >= 4, 'unset widened pool (default-on gate state matches evidence): '
      + unsetBond.size);
  }
  process.env.ACCEPTVOICE = '1';

  // ---- broken controls + confinement + instrument shape ----
  const badAfter = [{ seed: 1, bondvoiceEvents: [
    { channel: 'acceptBondProposal', vid: 'a', ok: true,
      line: '"Stick together, then." They look steadier already, 2 of us.' },
    { channel: 'acceptLinkRaise', vid: 'a', villageId: 'stonebridge',
      villageName: 'Stonebridge', how: 'rumor', ok: true,
      line: LINK_ACCEPT_POOLS.visit[2].replace('{V}', 'Stonebridge') },
    { channel: 'acceptLinkRaise', vid: 'a', villageId: 'stonebridge',
      villageName: 'Stonebridge', how: 'rumor', ok: true,
      line: LINK_ACCEPT_POOLS.rumor[2].replace('{V}', 'Ashford') },
  ] }];
  ok(truthAudit([], badAfter).length >= 3,
    'broken control: audit catches numeral/non-pool + wrong-how + wrong-village: '
    + truthAudit([], badAfter).join(' | '));
  const jsDir = path.join(__dirname, '..', 'src', 'js');
  const carriers = fs.readdirSync(jsDir).filter(f => f.endsWith('.js'))
    .filter(f => fs.readFileSync(path.join(jsDir, f), 'utf8').includes('ACCEPTVOICE'));
  eq(carriers.join(','), 'bond-initiation.js', 'ACCEPTVOICE confined to bond-initiation.js');
  const driverSrc = fs.readFileSync(path.join(__dirname, 'acceptvoice-field-driver-b.js'), 'utf8');
  ok(driverSrc.includes('const CAPTURE_CAP = 60000'), 'driver capture cap 60000');
  ok(driverSrc.includes("arm: 'acceptvoice-b'"), 'driver arm label acceptvoice-b');
  const guardCase = (env, needle) => {
    const childEnv = Object.assign({}, process.env, env);
    for (const k of Object.keys(env)) if (env[k] === null) delete childEnv[k];
    try {
      execFileSync(process.execPath, [path.join(__dirname, 'acceptvoice-field-driver-b.js')],
        { env: childEnv, stdio: 'pipe', timeout: 60000 });
      ok(false, 'guard should refuse ' + JSON.stringify(env));
    } catch (e) {
      eq(e.status, 2, 'guard exit 2 for ' + JSON.stringify(env));
      ok(String(e.stderr).includes(needle), 'guard message names ' + needle);
    }
  };
  guardCase({ MODE: 'before', ACCEPTVOICE: '1', BONDVOICE2: null, SECONDLINK_CENSUS: '1', SEEDS: '193101' }, 'ACCEPTVOICE=0');
  guardCase({ MODE: 'after', ACCEPTVOICE: '0', BONDVOICE2: null, SECONDLINK_CENSUS: '1', SEEDS: '193101' }, 'ACCEPTVOICE=1');
  guardCase({ MODE: 'after', ACCEPTVOICE: '1', BONDVOICE2: '0', SECONDLINK_CENSUS: '1', SEEDS: '193101' }, 'BONDVOICE2 must be UNSET');

  console.log('test-acceptvoice-b ' + n + '/' + n + ' pass (gate ' + EXPECTED_GATE + ')');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
