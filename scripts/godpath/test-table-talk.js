// test-table-talk: people wonder early who would speak for them, nobody
// says "table" before it can be offered (Steve 2026-10-14, commit 410818dcd1:
// "Not just greyed out before 90, nonexistent."), and a run that stands a little short of a seat hears what is missing as people would say it
// (blind study 1, 2026-12-23: nobody had noticed the Table in the game).
//
// Run: node scripts/godpath/test-table-talk.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-table-talk');

(async () => {
  const G = await K.load({ seed: 84108, narration: true });
  const NAMED = /table|places are limited|being set|\d+ (of|\/) \d+/i;
  let s, v;
  const fresh = () => {
    K.newRun(G); s = G.state.scholar; v = G.state.village; v.npcInside = {}; v.positions = {};
    const h = G.favorHomePoint(); G.map.px = h.x; G.map.py = h.y; s.insideHaven = true; G.state.worldMonsters = []; s.activeQuest = null;
  };
  const dawn = () => { s.day += 1; G.dayPart = 0; return G.nightWord().filter(i => i.kind === 'talk'); };

  T.section('early');
  fresh(); s.day = 1;
  T.ok('the first night nobody says it yet', G.tableTalkTonight() === null);
  s.day = 2;
  const a = G.tableTalkTonight();
  const w = dawn();
  T.ok('by the third dawn somebody wonders, on the first-light screen', a && a.id === 'who' && w.length === 1 && w[0].text === a.text && /sit|speak for us|asked to send/.test(a.text), JSON.stringify([a, w]));
  T.ok('said by someone who is there, and never named', v.roster.includes(a.vid) && a.vid !== G.villagerId && !NAMED.test(a.text));
  T.ok('once: the next night it is not said again', G.tableTalkTonight() === null);
  T.ok('before the System has come no neighbour keeps a chair', G.tableTalkBoast({ knowledgeProfile: { focus: 'fisher' } }) === '');
  s.day = 8; G.state.systemArrived = true;
  const b = G.tableTalkTonight();
  T.ok('after it comes, somebody half hears it', b && b.id === 'heard' && /who speaks for them/.test(b.text) && !NAMED.test(b.text), JSON.stringify(b));
  s.day = 14;
  const c = G.tableTalkTonight();
  T.ok('two weeks in, somebody wonders if what you have done would do', c && c.id === 'enough' && /say what we are/.test(c.text) && !NAMED.test(c.text), JSON.stringify(c));

  T.section('a neighbour');
  const ov = G.state.otherVillages[0];
  G.catchUpSim(ov); G.map.px = ov.x; G.map.py = ov.y; ov.lastTalkDay = null; G.log = [];
  G.villageTalk(ov.id);
  const said = G.log.map(l => String(l.text || l));
  T.ok('sitting at their fire, somebody boasts of a chair', said.some(t => /chair|only listen to someone/.test(t) && !NAMED.test(t)), JSON.stringify(said));
  s.day += 1; G.log = []; G.map.px = ov.x; G.map.py = ov.y; G.villageTalk(ov.id);
  const kinds = ['fisher', 'forager', 'farmer', 'scavenger'].map(f => { G.state.tableTalk.said.boast = 0; return G.tableTalkBoast({ knowledgeProfile: { focus: f } }); });
  T.ok('each kind of camp has its own, none names it', new Set(kinds).size === 4 && kinds.every(t => t && !NAMED.test(t)), JSON.stringify(kinds));
  T.ok('once a run', !G.log.some(l => /painted a number|come to ask who we are|comes to ask who we are|want to hear from people|only listen to someone/.test(String(l.text || l))));

  T.section('a little short of a seat');
  const real = G.tableSeat;
  // The wave bars exactly met (w3: 3, nothing spare), so a kind short of the
  // first waves stays short: later kinds beyond their bars would stand in
  // (table.js lesserWaveGaps, w10 2026-12-26).
  const seat = (o) => { G.tableSeat = () => ({ seat: 'none', detail: Object.assign({ w1: 5, w2: 5, w3: 3, w4: 2, w5: 1, contestsN: 3, crisesN: 2, rank: 'regional', stage: 2, foodDeeds: true, ladderPeakStage: 1 }, o) }); };
  fresh(); G.state.systemArrived = true; G.state.tableTalk = { said: { who: 3, heard: 8, enough: 14 }, gapDay: 0 };
  s.day = 40; seat({ w1: 3 });
  T.ok('short of an early kind: somebody misses the first ones', (G.tableTalkTonight() || {}).id === 'gap:early');
  s.day = 45; T.ok('not every night', G.tableTalkTonight() === null);
  s.day = 49; seat({ w1: 3, crisesN: 1 });
  const g2 = G.tableTalkTonight();
  T.ok('nine days on, the other thing', g2 && g2.id === 'gap:crises', JSON.stringify(g2));
  const topics = { contestsN: 2, rank: 'village', stage: 1, foodDeeds: false, ladderPeakStage: 0, w5: 0 }, lines = [];
  for (const k of Object.keys(topics)) { s.day += 9; seat({ [k]: topics[k] }); const r = G.tableTalkTonight(); lines.push(r && r.text); }
  T.ok('each thing a seat wants has its own words', lines.every(Boolean) && new Set(lines).size === lines.length, JSON.stringify(lines));
  T.ok('none of them speaks of a table, a number or a list', lines.concat(g2.text).every(t => !/table|seat|chair/i.test(t) && !/\d/.test(t)), JSON.stringify(lines));
  const w1 = G.data.monsters.find(m => (m.wave || 1) === 1), home = G.favorHomePoint(), who = v.roster.find(id => id !== G.villagerId);
  G.state.tableTalk = { said: { who: 3, heard: 8, enough: 14 }, gapDay: 0 }; seat({ w1: 3 });
  T.ok('nobody has met one: nobody says where', !/fought one/.test(G.tableTalkTonight().text));
  G.objNoteMonsterSighting(who, w1.id, home.x, home.y - 9);
  s.day += 9; const met = G.tableTalkTonight();
  T.ok('somebody fought one and remembers: that is where', /fought one, out to the north\./.test(met.text), met.text);
  // The first ones still walk: the line says so, and that meeting them
  // matters, never that they are gone (w10 2026-12-26).
  T.ok('the first ones are said to be still out there, not gone', /still out there/.test(met.text) && !/any more|anymore|gone/.test(met.text), met.text);
  T.ok('and meeting them matters if anyone asks what Haven is', /asks what Haven has stood in front of/.test(met.text), met.text);
  // A kind Haven has already stood in front of counts for nothing again: the
  // speaker never points at it (the old metOne did; control below).
  G.recordDeedFight(w1.id);
  s.day += 9; const again = G.tableTalkTonight();
  T.ok('once that kind is faced, nobody points at it any more', again && again.id === 'gap:early' && !/fought one/.test(again.text), again && again.text);
  // Ground Haven knows a missing kind keeps: that is where. PREPARED: the
  // place's intel (as a scout would leave it) and a holder of an early wave.
  const places = (G.heldEnsure() || []).filter(p => p.holder && [1, 2].includes(((G.data.monsters.find(m => m.id === p.holder.id)) || {}).wave || 1) && (p.x !== home.x || p.y !== home.y));
  T.ok('fixture: an early kind holds a place in this world', places.length > 0, places.length);
  const hp = places[0], faced = G.deedState().wavesFaced;
  delete faced[hp.holder.id];
  G.state.held.intel[hp.id] = { state: 'held', mid: hp.holder.id, how: 'scouted', who: 'you', day: s.day, x: hp.x, y: hp.y };
  s.day += 9; const held = G.tableTalkTonight();
  T.ok('a known place an unmet early kind keeps: that is where', /keeps to its own ground out to the (north|south)?(east|west)?\. Nobody here has stood in front of it yet\./.test(held.text), held.text);
  G.recordDeedFight(hp.holder.id);
  s.day += 9; const held2 = G.tableTalkTonight();
  T.ok('control: once Haven has faced that kind, the place is not offered', !/keeps to its own ground/.test(held2.text), held2.text);
  // Another first kind, unmet and remembered, so the next control asks only
  // about the wave (the kinds above are faced by now).
  const faced2 = G.deedState().wavesFaced, w1b = G.data.monsters.find(m => (m.wave || 1) === 1 && !faced2[m.id] && m.id !== hp.holder.id);
  G.objNoteMonsterSighting(who, w1b.id, home.x + 9, home.y);
  s.day += 9; seat({ w1: 3 });
  T.ok('fixture: a second unmet first kind is pointed at', /fought one, out to the east\./.test(G.tableTalkTonight().text));
  s.day += 9; seat({ w3: 2 });
  T.ok('control: an early one is no answer about the later kinds', !/fought one/.test(G.tableTalkTonight().text));
  s.day += 9; seat({ w1: 0, contestsN: 0, crisesN: 0, rank: 'village', stage: 0 });
  T.ok('control: far off, nobody hints', G.tableTalkTonight() === null);
  G.tableSeat = () => ({ seat: 'lesser', detail: {} });
  T.ok('control: with a seat earned, nobody hints', G.tableTalkTonight() === null);
  s.day = 20; seat({ w1: 3 });
  T.ok('control: early on, nobody hints', G.tableTalkTonight() === null);
  G.tableSeat = real;

  T.section('through the real day\'s end');
  fresh(); s.day = 2; G.state.tableTalk = null;
  G.endDay();
  T.ok('the real night leaves it for the dawn', (G.state.nightWord.items || []).some(i => i.kind === 'talk'), JSON.stringify(G.state.nightWord));
  let rolled = 0; const R = Math.random; s.day = 14; G.state.systemArrived = true; G.state.tableTalk = null;
  Math.random = () => { rolled++; return R(); }; G.tableTalkTonight(); Math.random = R;
  T.ok('no dice', rolled === 0, rolled);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
