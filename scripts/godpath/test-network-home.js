#!/usr/bin/env node
// THE NETWORK MARCH GOES HOME, AND CAN BE CALLED AGAIN (C28, Steve's pick in
// the question UI, 2026-12-28, of the lead's option: people go home, mend
// and answer again; pieces already down stay down). network-campaign.js
// networkGoHome. A march with too few for its next piece, or sent home by
// the bearer, is not lost: the muster breaks, Haven's own are free again, the
// call can be sounded and gathers blades (20 to march again), the pieces
// down stay down and the piece it faced keeps its wounds. Controls: while a
// march is under way the call adds nobody; a fight that leaves enough goes on.
'use strict';
const K = require('./lib.js');
(async () => {
  const G = await K.load({ seed: 7 });
  const { ok: _ok, done } = K.reporter('network-home');
  const ok = (c, l, x) => _ok(l, !!c, x);
  const said = (fn) => { const o = G.say, out = []; G.say = function (t) { out.push(String(t)); return o.apply(this, arguments); }; try { fn(); } finally { G.say = o; } return out.join('\n'); };
  const nodes = G.networkNodes(), T = () => G.state.titans, pg = () => G.progState();
  let A;
  const setUp = (idx, n, started) => {
    K.newRun(G); G.state.systemArrived = true; G.state.scholar.day = 120; G.state.worldMonsters = []; G.tbfight = null; pg().networkLost = false;
    G.state.titans = { omens: {}, musters: {}, slain: { herald: true, nielsen: true, finale: true }, cast: { herald: 'herald', apocalypse: 'finale' }, campaigns: {} };
    A = G.state.otherVillages.filter(o => o && o.id !== 'haven')[0];
    G.networkSummon(); const c = G.networkCampaign();
    c.started = started !== false; c.idx = idx; c.cleared = nodes.slice(0, idx).map(x => x.id);
    G.worldMonsters().filter(m => c.cleared.includes(m.networkNode)).forEach(m => G.removeWorldMonster(m));
    T().musters.the_network = { day: 119, outfitted: {}, haven: [], campDays: 1, allies: Array.from({ length: n }, (_, i) => ({ villageId: A.id, vid: 'b' + i, name: 'Bo ' + i, hp: 100, provisioned: true, packKcal: 8000 })) };
    return c;
  };
  const pieces = () => G.worldMonsters().filter(m => m.networkNode).length;
  const count = () => G.campaignSurvivors('the_network');

  // --- control: while it marches, the call adds nobody
  let c = setUp(3, 6), t = said(() => G.soundTitanCall('the_network'));
  ok(count() === 6 && /nobody new answers/.test(t), 'control: while the march is under way the call adds nobody', t);

  // --- too few for the next piece after a fight: home, the piece keeps its wounds
  const wounds = { piece: 400, pieceMax: 1500, escorts: [] };
  // a held piece, and four blades left where the next piece needs five
  c = setUp(3, 4); t = said(() => G._networkTest.resolve({ node: nodes[3].id, result: 'lost', wounds, allies: [] }));
  ok(!c.lost && !c.started && !pg().networkLost, 'a fight that leaves too few sends the march home, not lost', JSON.stringify({ lost: c.lost, started: c.started }));
  ok(c.idx === 3 && c.cleared.length === 3 && pieces() === 6, 'the three pieces down stay down; the six left stand', JSON.stringify({ idx: c.idx, cleared: c.cleared.length, pieces: pieces() }));
  ok(c.wounds && c.wounds[nodes[3].id] && c.wounds[nodes[3].id].piece === 400, 'the piece it faced keeps its wounds', JSON.stringify(c.wounds));
  ok(!G.titanMusterState('the_network') && /The march goes home\. 3 of 9 pieces are down and stay down/.test(t) && /it will need 20 blades/.test(t), 'the muster breaks, and it says so with what the next call needs', t);

  // --- and the call can be sounded again
  t = said(() => G.soundTitanCall('the_network'));
  ok(!/nobody new answers/.test(t) && /THE CALL GOES OUT/.test(t), 'the call can be sounded again', t);
  ok(!!G.titanMusterState('the_network') && !c.started, 'a new muster gathers; the march has not begun again yet', JSON.stringify({ m: !!G.titanMusterState('the_network'), started: c.started }));
  ok(c.idx === 3 && pieces() === 6, 'it will march on from the piece it left, the pieces down still down');

  // --- control: a fight that leaves enough goes on
  c = setUp(3, 12); t = said(() => G._networkTest.resolve({ node: nodes[3].id, result: 'lost', wounds, allies: [] }));
  ok(c.started && !!G.titanMusterState('the_network') && /falls back in good order/.test(t), 'control: a held piece with enough blades left: the march goes on', t);

  // --- the status line says it can be called again
  c = setUp(3, 4); said(() => G._networkTest.resolve({ node: nodes[3].id, result: 'lost', wounds, allies: [] }));
  ok(/the march went home; call it again/.test(G.networkStatus ? G.networkStatus() : ''), 'the Network\'s line says the march went home and can be called again', G.networkStatus && G.networkStatus());

  // --- no draw
  c = setUp(3, 4); let draws = 0; const r0 = Math.random; Math.random = function () { draws++; return r0(); };
  try { G.networkGoHome('home', 4); } finally { Math.random = r0; }
  ok(draws === 0, 'going home draws nothing', draws);
  done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
