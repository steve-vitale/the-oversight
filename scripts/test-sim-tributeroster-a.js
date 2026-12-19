// test-sim-tributeroster-a.js — staged proof for the tribute
// delivery roster-consistency fix (sim-vetpair-a blank 1, seed
// 283103 "Ivan and Someone"). Real ladderDeliverCapstone calls on
// staged state; observable roster/capstone/capture-line change.
// Pre-fix, (a1)/(a2) FAIL (non-roster ally paid/named).
// Scholar case: readiness counts scholar (Steve 2026-11-10),
// delivery pays 2 non-scholar roster veterans; scholar+1 refuses
// honestly (open steve-call, not changed here).
'use strict';
const assert = require('assert');
const path = require('path');
const REPO = path.join(__dirname, '..');
const { loadGame, setupGame } = require(path.join(REPO, 'scripts', 'sim-harness'));
let pass = 0, fail = 0;
function check(name, fn) {
  try { fn(); pass++; console.log('PASS ' + name); }
  catch (e) { fail++; console.log('FAIL ' + name + ' — ' + e.message); }
}
function person(Game, vid) {
  return ((Game.data || {}).villagers || []).find(x => x && x.id === vid)
    || ((Game.data || {}).background_survivors || []).find(x => x && x.id === vid) || null;
}
(async () => {
  const { Game } = await loadGame({ seed: 424243, mode: 'tributeroster-a-proof', fullTelemetry: false });
  await setupGame(Game);
  const scholarId = Game.villagerId;
  const roster0 = Game.state.village.roster.slice();
  const nonScholar = roster0.filter(id => id && id !== scholarId);
  assert(nonScholar.length >= 4, 'need >=4 non-scholar roster, got ' + nonScholar.length);
  const [v1, v2, ally, vDead] = nonScholar;
  // ally: living data person, NOT on roster (foreign-ally shape:
  // vpOf resolves + !dead, roster check is the only exclusion).
  const lines = [];
  const origSay = Game.say.bind(Game);
  Game.say = (m) => { lines.push(String(m)); return origSay(m); };
  function stage(kills, opts) {
    opts = opts || {};
    Game.state.village.roster = roster0.filter(id => id !== ally);
    Game.state.village.exiles = [];
    const pg = Game.progState();
    delete pg.ladderCapstone; delete pg.ladderCapstoneDay; delete pg.ladderCapstoneDetail;
    for (const vid of nonScholar) { const p = person(Game, vid); if (p) p.dead = false; }
    if (opts.dead) { const p = person(Game, opts.dead); assert(p); p.dead = true; }
    Game.state.scholar.day = 60;
    Game.state.waveKillLog = kills.map((by, i) => ({ by, w: 4, d: 50 + i, mid: 'herald', via: 'companion' }));
    lines.length = 0;
  }
  const roster = () => Game.state.village.roster.slice();
  const tribLines = () => lines.filter(l => l.includes('THE TRIBUTE'));

  check('(e) counters: ally+dead excluded, scholar included', () => {
    stage([scholarId, v1, ally, vDead], { dead: vDead });
    const r = Game.ladderCapstoneReady('military_tribute');
    assert.strictEqual(r.veterans, 2, JSON.stringify(r));
    assert.strictEqual(r.payable, 1, JSON.stringify(r));
    assert.strictEqual(r.ready, true, JSON.stringify(r));
    const ids = Game.livingVeteranIds(5);
    assert(ids.includes(scholarId) && ids.includes(v1), JSON.stringify(ids));
    assert(!ids.includes(ally) && !ids.includes(vDead), JSON.stringify(ids));
    assert.strictEqual(Game._ladderLivingVeterans(4), 2);
  });
  check('(a1) scholar+1 roster+ally: delivery refuses, nobody paid', () => {
    stage([scholarId, v1, ally]);
    const before = roster();
    const r = Game.ladderDeliverCapstone('military_tribute');
    assert.strictEqual(r.ok, false, JSON.stringify(r));
    assert.strictEqual(r.reason, 'veterans-short', JSON.stringify(r));
    assert.deepStrictEqual(roster(), before, 'refused delivery removes nobody');
    assert(!Game.progState().ladderCapstone, 'nothing recorded');
    assert.strictEqual(tribLines().length, 0, tribLines().join(' | '));
  });
  check('(a2) ally logged first + 2 roster: pays roster pair, ally unnamed', () => {
    stage([ally, v1, v2]);
    const r = Game.ladderDeliverCapstone('military_tribute');
    assert.strictEqual(r.ok, true, JSON.stringify(r));
    assert.deepStrictEqual(r.veterans, [v1, v2], JSON.stringify(r));
    assert(!roster().includes(v1) && !roster().includes(v2), 'roster pair left');
    assert.strictEqual(tribLines().length, 1, lines.join(' | '));
    assert(!/Someone/.test(tribLines()[0]), tribLines()[0]);
    const allyName = (person(Game, ally) || {}).name;
    if (allyName) assert(!tribLines()[0].includes(allyName.split(' ')[0]), tribLines()[0] + ' vs ally ' + allyName);
  });
  check('(b) two living roster veterans deliver', () => {
    stage([v1, v2]);
    const r = Game.ladderDeliverCapstone('military_tribute');
    assert.strictEqual(r.ok, true, JSON.stringify(r));
    assert.deepStrictEqual(r.veterans, [v1, v2]);
    assert.strictEqual(Game.progState().ladderCapstone, 'military_tribute');
    assert(!/Someone|A person/.test(tribLines()[0] || ''), tribLines().join(' | '));
    assert.deepStrictEqual(r.names, [v1, v2].map(vid => String(person(Game, vid).name).split(' ')[0]), JSON.stringify(r.names));
  });
  check('(c1) scholar+1 roster: ready, delivery refuses honestly', () => {
    stage([scholarId, v1]);
    const ready = Game.ladderCapstoneReady('military_tribute');
    assert.strictEqual(ready.ready, true, JSON.stringify(ready));
    assert.strictEqual(ready.payable, 1, JSON.stringify(ready));
    const before = roster();
    const r = Game.ladderDeliverCapstone('military_tribute');
    assert.strictEqual(r.ok, false, JSON.stringify(r));
    assert.strictEqual(r.reason, 'veterans-short', JSON.stringify(r));
    assert.deepStrictEqual(roster(), before);
    assert(roster().includes(scholarId), 'scholar never paid');
  });
  check('(c2) scholar+2 roster: delivers roster pair, scholar stays', () => {
    stage([scholarId, v1, v2]);
    const r = Game.ladderDeliverCapstone('military_tribute');
    assert.strictEqual(r.ok, true, JSON.stringify(r));
    assert.deepStrictEqual(r.veterans, [v1, v2]);
    assert(roster().includes(scholarId), 'scholar stays');
  });
  check('(d) dead roster veteran never paid (scholar+live+dead refuses)', () => {
    stage([scholarId, v1, vDead], { dead: vDead });
    const before = roster();
    const r = Game.ladderDeliverCapstone('military_tribute');
    assert.strictEqual(r.ok, false, JSON.stringify(r));
    assert.strictEqual(r.reason, 'veterans-short', JSON.stringify(r));
    assert.deepStrictEqual(roster(), before);
    assert(!Game.progState().ladderCapstone);
  });
  check('(d2) dead-first + 2 living roster: pays living pair', () => {
    stage([vDead, v1, v2], { dead: vDead });
    const r = Game.ladderDeliverCapstone('military_tribute');
    assert.strictEqual(r.ok, true, JSON.stringify(r));
    assert.deepStrictEqual(r.veterans, [v1, v2]);
  });
  console.log(`tributeroster proof: ${pass} pass, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
