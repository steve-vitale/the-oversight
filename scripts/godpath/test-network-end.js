#!/usr/bin/env node
// A BEGUN MARCH ON THE NETWORK ENDS HONESTLY (the lead's order, w14
// 2026-12-24). Nobody new may join it while it marches, so once it has too few
// people for its next piece it can't fight on. Changed on purpose 2026-12-28
// (C28, Steve's pick in the question UI of the lead's option): it then goes
// home, not lost. Its people mend, the call can be sounded again (20 blades
// again), and the pieces already down stay down. Before, the key was lost.
'use strict';
const K = require('./lib.js');
(async () => {
  const G = await K.load({ seed: 7 });
  const { ok: _ok, done } = K.reporter('network-end');
  const ok = (c, l, x) => _ok(l, !!c, x);
  const said = (fn) => { const o = G.say, out = []; G.say = function (t) { out.push(String(t)); return o.apply(this, arguments); }; try { fn(); } finally { G.say = o; } return out.join('\n'); };
  const nodes = G.networkNodes(), T = () => G.state.titans, pg = () => G.progState();
  let link;
  const setUp = (idx, n, started) => {
    K.newRun(G); G.state.systemArrived = true; G.state.scholar.day = 120; G.state.worldMonsters = []; G.tbfight = null; pg().networkLost = false;
    G.state.titans = { omens: {}, musters: {}, slain: { herald: true, nielsen: true, finale: true }, cast: { herald: 'herald', apocalypse: 'finale' }, campaigns: {} };
    const A = G.state.otherVillages.filter(o => o && o.id !== 'haven')[0];
    link = { status: 'active', trust: 80, arrears: 0 }; G.hierarchyState = () => [link]; G._linkOther = () => A.id;
    G.networkSummon(); const c = G.networkCampaign();
    c.started = started !== false; c.idx = idx; c.cleared = nodes.slice(0, idx).map(x => x.id);
    G.worldMonsters().filter(m => c.cleared.includes(m.networkNode)).forEach(m => G.removeWorldMonster(m));
    T().musters.the_network = { day: 119, outfitted: {}, haven: [], campDays: 1, allies: Array.from({ length: n }, (_, i) => ({ villageId: A.id, vid: 'b' + i, name: 'Bo ' + i, hp: 100, provisioned: true, packKcal: 8000 })) };
    return c;
  };
  const row = () => G.titanSelfActions().find(a => a.id === 'titan:standdown:the_network') || {};
  const press = () => G.titanSelfDo('titan:standdown:the_network');
  const pieces = () => G.worldMonsters().filter(m => m.networkNode).length;

  // --- sent home
  let c = setUp(0, 12), t;
  ok(/sends the march on the Network home: what is down stays down, and the call can be sounded again/.test(row().hint) && /12 people go home/.test(row().hint) && /lose 5 trust/.test(row().hint), 'the button says what it does before it is pressed', JSON.stringify(row()));
  t = said(press);
  ok(!c.lost && G.titanMusterState('the_network') && link.trust === 80 && /stops where it stands/.test(t) && /can be sounded again/.test(t), 'the first tap asks, and nothing has happened yet', t);
  ok(/tap again/.test(row().label) && /^Confirm/.test(row().hint), 'the same button now confirms', JSON.stringify(row()));
  G.titanSelfDo('titan:council:the_network');
  ok(!/tap again/.test(row().label), 'doing something else takes the question back');
  press(); G.titanDawnTick(); ok(!c.lost && !/tap again/.test(row().label), 'and so does a night');
  press(); t = said(press);
  ok(!c.lost && !c.started && !pg().networkLost && pieces() === 9 && !G.titanMusterState('the_network'), 'the second tap sends it home: not lost, the pieces still on the map', JSON.stringify({ lost: c.lost, started: c.started, pg: pg().networkLost, pieces: pieces() }));
  ok(link.trust === 75, 'at the price it named', link.trust);
  ok(/The march goes home/.test(t) && /sound the call again: it will need 20 blades/.test(t) && !/key is lost/.test(t), 'and it says the call can be sounded again, with 20 blades', t);
  ok(G.titanSelfActions().some(a => /the_network/.test(a.id)) && !G.titanSelfActions().some(a => a.id === 'titan:standdown:the_network'), 'the Network is still offered; there is no march to send home');
  c = setUp(0, 25, false); ok(/titan stays unanswered/.test(row().hint), 'control: before the march begins the old words stand', row().hint);
  t = said(press); ok(!c.lost && !pg().networkLost && !G.titanMusterState('the_network') && /Sound the call again/.test(t) && pieces() === 9, 'control: one tap, and that call can be sounded again', t);

  // --- the same hole, with nobody pressing anything
  const lose = (n) => { T().musters.the_network.allies.length = n; };
  c = setUp(2, 12); lose(5); t = said(() => G.titanDawnTick());
  ok(!c.lost && pieces() === 7, 'control: five can still take a mast or a limb, so it goes on', t);
  ok(/down to 5\. .* needs 5; with fewer, the march goes home/.test(t), 'and says how near going home that is', t);
  t = said(() => G.titanDawnTick()); ok(!/down to/.test(t), 'once, not every morning', t);
  const must = []; { const m0 = G.mustShowSaid; G.mustShowSaid = function (why, run) { const o = G.say; G.say = function (x) { must.push([why, String(x)]); return o.apply(this, arguments); }; try { return m0.apply(this, arguments); } finally { G.say = o; } }; }
  lose(4); t = said(() => G.titanDawnTick());
  ok(!c.lost && /can't go on with this few: 4 left, and .* needs 5/.test(t) && /Tomorrow they go home; what is down stays down/.test(t), 'under that, the first morning says it can\'t go on', t);
  ok(must.some(([w, x]) => w === 'march' && /can't go on with this few/.test(x)), 'and it is a line first light must show (mustShowSaid, now that its words no longer say "lost")', must);
  { const w = G.nightWord().filter(x => x.kind !== 'meet'); ok(w[0] && w[0].kind === 'march' && w.some(x => /can't go on/.test(x.text)), 'ahead of what the traps and the errands say', w.map(x => x.kind + ' ' + x.text)); }
  t = said(() => G.titanWarCouncil('the_network')); ok(/4 people are on the march.*too few for .*needs 5/.test(t), 'and so does the council that day', t);
  t = said(() => G.titanDawnTick());
  ok(!c.lost && !c.started && !pg().networkLost && pieces() === 7 && /4 left: too few for .*which needs 5\. The march goes home\. 2 of 9 pieces are down and stay down/.test(t), 'the next morning it goes home, said aloud; the two pieces down stay down', t);
  t = said(() => G.titanDawnTick()); ok(!/goes home/.test(t), 'once', t);
  c = setUp(2, 6); T().musters.the_network.allies.forEach(a => { a.packKcal = 0; a.hungry = 99; a.vid = 'gone' + a.vid; });
  const was = G.data.titans._camp.forageKcal; G.data.titans._camp.forageKcal = 0; G.state.otherVillages.forEach(o => { o.pantryKcal = 0; });
  try { for (let d = 121; d < 160 && !c.lost; d++) { G.state.scholar.day = d; G.titanDawnTick(); } } finally { G.data.titans._camp.forageKcal = was; }
  ok(!c.started && !c.lost, 'hungry people walking home for good send it home too', (T().musters.the_network || {}).allies);
  c = setUp(2, 12); T().musters.the_network = null; G.titanDawnTick(); ok(!c.started && !c.lost, 'a save already sent home under the old button goes home at its next dawn');
  c = setUp(0, 3, false); G.titanDawnTick(); ok(!c.lost && !c.started && !!G.titanMusterState('the_network'), 'control: a muster still gathering is never sent home for being small');
  c = setUp(2, 3); G.tbfight = { over: false, fighters: [] }; G.networkMarchCheck(); ok(!c.lost, 'control: never in the middle of a fight'); G.tbfight = null;

  // --- the heart asks for more than the rest
  c = setUp(8, 9); t = said(() => G.titanDawnTick());
  ok(!c.lost && /9 left, and .* needs 10/.test(t), 'nine at the heart are told the day before', t);
  t = said(() => G.titanDawnTick());
  ok(!c.started && c.idx === 8 && /9 left: too few for the heart, which needs 10\. The march goes home\. 8 of 9 pieces are down/.test(t), 'nine at the heart can never fight it: it goes home, the eight down stay down', t);
  c = setUp(8, 10); G.titanDawnTick(); ok(c.started, 'control: ten can');
  const resolve = (idx, n, result) => { c = setUp(idx, n); return said(() => G._networkTest.resolve({ node: nodes[idx].id, result, allies: [] })); };
  t = resolve(7, 9, 'won'); ok(!c.started && !c.lost && c.idx === 8 && /is down \(8\/9\)/.test(t) && /too few for the heart, which needs 10\. The march goes home/.test(t), 'the last limb down with nine left: the win is said, and then they go home', t);
  t = resolve(7, 10, 'won'); ok(c.started && /Next: /.test(t), 'control: with ten they camp before the heart', t);
  t = resolve(0, 9, 'won'); ok(!c.lost && /The heart will ask for 10; 9 can't reach it/.test(t), 'earlier on, nine are told the heart is out of reach and may still fight', t);
  t = resolve(0, 10, 'won'); ok(!/can't reach it/.test(t), 'control: ten are not', t);
  t = resolve(0, 9, 'lost'); ok(!c.lost && /can't reach it/.test(t), 'told after a piece that held, too', t);

  // --- you leave with the piece already down and its escort alive: it stays down
  const wounds = { piece: 1, pieceMax: 1500, escorts: [{ id: 'bulldozer', hp: 300 }] };
  const leave = (pieceDead) => { c = setUp(0, 12); return said(() => G._networkTest.resolve({ node: nodes[0].id, result: 'fled', pieceDead, wounds, allies: [] })); };
  t = leave(true); ok(c.idx === 1 && c.cleared.includes(nodes[0].id) && !G.worldMonsters().some(m => m.networkNode === nodes[0].id) && /is down \(1\/9\)/.test(t), 'a mast you killed before you left stays down', t);
  t = leave(false); ok(c.idx === 0 && G.worldMonsters().some(m => m.networkNode === nodes[0].id), 'control: one still standing is still to face', t);

  // --- the number can't come back up, so no win is lost by ending it
  const fs = require('fs'), dir = require('path').join(__dirname, '../../src/js');
  const adds = []; fs.readdirSync(dir).filter(f => /\.js$/.test(f) && f !== 'debug-scenarios.js').forEach(f => fs.readFileSync(dir + '/' + f, 'utf8').split('\n').forEach(l => { if (/\b(muster|mu|ms|m|_ms)\.(allies|haven)\.(push|unshift|splice)|\b(muster|mu)\.(allies|haven) *= *.*concat/.test(l) && !/m\.allies\.push\(villageId\)/.test(l)) adds.push(f + ':' + l.trim().slice(0, 40)); }));
  ok(adds.length === 2 && adds.every(a => /^titans\.js/.test(a)), 'two places in the game put anybody on a muster: the call and Haven\'s commit', adds);
  const count = () => G.campaignSurvivors('the_network');
  const free = () => G.state.village.roster.filter(id => id !== G.villagerId);
  c = setUp(2, 4); t = said(() => { G.soundTitanCall('the_network'); G.titanSelfDo('titan:call:the_network'); G.titanSelfDo('titan:reinforce:the_network'); });
  ok(count() === 4 && /nobody new answers/.test(t), 'the call adds nobody to a begun march', t);
  t = said(() => { G.titanSelfDo('titan:commit:the_network'); G.titanSelfDo('titan:commit:the_network'); }); ok(count() === 4 && /No new blades join/.test(t), 'nor does Haven\'s commit, tapped twice', t);
  setUp(2, 4, false); said(() => { G.titanSelfDo('titan:commit:the_network'); G.titanSelfDo('titan:commit:the_network'); }); ok(count() > 4, 'control: before it begins, the same two taps add people', count());
  c = setUp(2, 4); const [v1, v2] = free(); T().musters.the_network.haven = [{ vid: v1 }];
  T().musters.the_network.allies.forEach(a => { a.hp = 1; }); G.state.village.health = Object.assign({}, G.state.village.health, { [v1]: 1 }); G.state.village.away = Object.assign({}, G.state.village.away, { [v1]: { until: 999 } });
  G.titanDawnTick(); ok(!c.lost && !c.breaksUp && count() === 5, 'somebody badly hurt, or away, still counts, so nobody is given up on who could come back', count());
  delete G.state.village.away[v1]; G.state.village.roster = G.state.village.roster.filter(id => id !== v1); G.titanDawnTick(); G.state.village.roster.push(v1);
  ok(count() === 4 && c.breaksUp, 'somebody gone from Haven at dawn is off the march for good, and coming back does not change that', count());

  // --- the council does not promise a call nobody can sound
  setUp(0, 12); t = said(() => G.titanWarCouncil('the_network'));
  ok(/12 people are on the march\. Nobody new can join it while it marches; sent home, it can be called again\./.test(t) && !/sounded now/.test(t), 'the council counts who is on it', t);
  setUp(0, 12, false); t = said(() => G.titanWarCouncil('the_network')); ok(/sounded now/.test(t), 'control: before it begins the council reads the call', t);
  done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
