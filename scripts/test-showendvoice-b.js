// test-showendvoice-b.js — staged proof for sim-showendvoice-b
// (prereg evidence/2026-12-06/sim-showendvoice-b-prereg.md §6).
// Encounter-gear fixture (geared scholar + party), real game load
// via sim-harness (full src/js index order minus DOM-only,
// Math.random seeded before eval, Game.save never stubbed).
// Broken control = SHOWENDVOICE=0 (exact old verbatim landing
// lines + broadcast pool[0] first lines at every staging).
// Run: node scripts/test-showendvoice-b.js
'use strict';
const assert = require('assert');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

const OLD = {
  summonsWon: '📺 Stunt delivered. The numbers tick up in real time — you can SEE the galaxy lean in. The System is already cutting the promo.',
  summonsLost: "📺 You phoned it in and seventeen systems could tell. The numbers don't move up. The System makes a note — you were there, and being there counts, somehow.",
  summonsLostNote: '📺 The System files it under: showed up. (+1 showbiz favor, quietly.)',
  refused: '📺 You say no — on camera, clearly, where everyone can see it. The refusal IS the content. The System files your defiance under: interesting.',
  wonFallback: '📺 You were good. Genuinely good. The chat is making clips.',
  lostFallback: '📺 It went badly. The clip will outlive you. But the galaxy loves a trainwreck — the shame comes with fans attached.',
  mixedFallback: '📺 Both. Fans AND shame, in the same broadcast. The chat can\'t decide whether to crown you or roast you, so it does both.',
  noPackage: "📺 The fans aren't organized enough yet — no care package this time. The stunt still counted.",
};
const SURFACES = [
  ['summonsWon', { kind: 'summons', showId: null, participant: 'player' }, 'won'],
  ['summonsLost', { kind: 'summons', showId: null, participant: 'player' }, 'lost'],
  ['refused', { kind: 'summons', showId: null, participant: 'player' }, 'refused'],
  ['wonFallback', { kind: 'show', showId: '__no_beat__', participant: 'player' }, 'won'],
  ['lostFallback', { kind: 'show', showId: '__no_beat__', participant: 'player' }, 'lost'],
  ['mixedFallback', { kind: 'show', showId: '__no_beat__', participant: 'player' }, 'mixed'],
];

(async function () {
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'showendvoice-b-unit', captureSysSay: sysLines });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join('; ')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const sch = Game.state.scholar;
  const roster = (Game.state.village.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 2, 'party present (geared scholar + companions, not solo)');
  sch.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
    ranged: { itemId: 'crude_bow', name: 'Crude bow' } };
  sch.health = Game.maxHealth ? Game.maxHealth() : 100;
  const voiceOff = () => { process.env.SHOWENDVOICE = '0'; };
  const voiceOn = () => { delete process.env.SHOWENDVOICE; };
  const favor = () => (Game.apFanLane ? Game.apFanLane('showbiz') : 0);
  const stage = (day, count) => {
    sch.day = day;
    Game.state.cxAdapt = Game.state.cxAdapt || {};
    Game.state.cxAdapt.showStale = { __summons: count, __no_beat__: count };
    Game.state.village.viewership = 50;
    Game.state.village._dipping = true;
    Game.state.activeContest = null;
    Game.state.broadcast = null;
    Game.tbfight = null;
    // Reset showbiz lane (cap 100 saturates across stagings).
    try { const ap = Game.apState(); ap.fanClubs = ap.fanClubs || {}; ap.fanClubs.showbiz = 0; } catch (e) {}
  };
  const land = (surf, day, count) => {
    const [, acBase, outcome] = SURFACES.find(s => s[0] === surf);
    stage(day, count);
    const before = sysLines.length;
    const f0 = favor(); const vv0 = Game.state.village.viewership;
    const ac = Object.assign({}, acBase, { showName: 'the show', phase: 'done' });
    const r = Game._showEnd(ac, outcome, false);
    const lines = sysLines.slice(before);
    const landing = lines.filter(l => l !== '📺 ───'
      && !/PLAY-BY-PLAY|COLOR:/.test(l)
      && !/presses something humming|Prize: the System|Broadcast over/.test(l));
    return { r, lines, landing, fDelta: favor() - f0, vvDelta: Game.state.village.viewership - vv0 };
  };
  const checkTruth = (surf, line) => {
    ok(!/(care package (will|is yours|guaranteed)|guaranteed? (a )?care package)/i.test(line),
      surf + ': never guarantees a care package: ' + line);
    if (surf === 'summonsWon') {
      ok(/numbers tick/.test(line), 'summonsWon anchor numbers tick: ' + line);
      ok(!/(interpretive dance|song about hunger|juggl|turnip|reenact)/i.test(line),
        'summonsWon act-generic (brief act varies): ' + line);
    }
    if (surf === 'summonsLost') {
      ok(/(phoned|phone it|minimum viable|smallest possible|eleven percent)/i.test(line),
        'summonsLost phoned anchor: ' + line);
      ok(/numbers don't move up/.test(line), 'summonsLost numbers-dont-move anchor: ' + line);
    }
    if (surf === 'refused') {
      ok(/say no/i.test(line), 'refused say-no anchor: ' + line);
      ok(!/(no cost|nothing happens|costs? (you )?nothing)/i.test(line),
        'refused never claims no cost: ' + line);
    }
  };

  // (a) STAGED VARIETY: every surface fires, all variants found.
  voiceOn();
  for (const [surf] of SURFACES) {
    const seen = new Set(); const notes = new Set(); const noPkg = new Set();
    for (let day = 14; day <= 220 && (seen.size < 6 || (surf === 'summonsLost' && notes.size < 6)); day++) {
      const L = land(surf, day, day % 5);
      ok(L.landing.length >= 1, surf + ' day ' + day + ': landing line fired');
      seen.add(L.landing[0]); checkTruth(surf, L.landing[0]);
      if (surf === 'summonsLost') {
        ok(L.landing.length >= 2, 'summonsLost day ' + day + ': paired note fired');
        ok(/\+1 showbiz favor/.test(L.landing[1]), 'summonsLost note anchor: ' + L.landing[1]);
        notes.add(L.landing[1]);
      }
      L.landing.slice(1).forEach(l => { if (/no care package/i.test(l)) noPkg.add(l); });
    }
    eq(seen.size, 6, surf + ': all 6 variants staged (got ' + seen.size + ')');
    ok(seen.has(OLD[surf]), surf + ': variant 0 = old verbatim in rotation');
    if (surf === 'summonsLost') {
      eq(notes.size, 6, 'summonsLostNote: all 6 paired variants staged');
      ok(notes.has(OLD.summonsLostNote), 'summonsLostNote variant 0 = old verbatim');
    }
    if (surf === 'summonsWon') {
      ok(noPkg.size >= 3, 'noPackage: >=3 variants staged on whiffs (got ' + noPkg.size + ')');
      noPkg.forEach(l => ok(/no care package/i.test(l), 'noPackage anchor: ' + l));
    }
  }
  // Deterministic re-stage.
  const d1 = land('summonsWon', 40, 2).landing[0];
  const d2 = land('summonsWon', 40, 2).landing[0];
  eq(d1, d2, 'deterministic landing on re-stage');

  // (c) MECHANICS per surface, voice ON.
  let L = land('summonsWon', 41, 1);
  eq(L.fDelta, 3, 'summonsWon favor +3');
  ok(L.vvDelta >= 2, 'summonsWon viewership ticked (+2 + recordMoment): +' + L.vvDelta);
  eq(Game.state.village._dipping, false, 'summonsWon dip cleared');
  eq(L.r.outcome, 'show_won', 'summonsWon outcome');
  L = land('summonsLost', 42, 1);
  eq(L.fDelta, 1, 'summonsLost favor +1 (quietly filed)');
  eq(L.vvDelta, 0, 'summonsLost viewership unmoved');
  L = land('refused', 43, 1);
  eq(L.fDelta, -2, 'refused summons favor -2');
  L = land('wonFallback', 44, 1);
  eq(L.fDelta, 2, 'wonFallback favor +2');
  L = land('lostFallback', 45, 1);
  eq(L.fDelta, 1, 'lostFallback favor +1 (shame fans)');
  L = land('mixedFallback', 46, 1);
  eq(L.fDelta, 2, 'mixedFallback favor +2');
  // Beat copy still wins over fallback pool.
  stage(47, 1);
  const beatId = Object.keys(Game.SHOW_BEATS).find(id => Game.SHOW_BEATS[id].win);
  const beforeBeat = sysLines.length;
  Game._showEnd({ kind: 'show', showId: beatId, participant: 'player', showName: 'x', phase: 'done' }, 'won', false);
  ok(sysLines.slice(beforeBeat).includes('📺 ' + Game.SHOW_BEATS[beatId].win),
    'beat.win copy still wins when present');

  // (b) BROKEN CONTROL: SHOWENDVOICE=0 exact old everywhere.
  voiceOff();
  for (const [surf] of SURFACES) {
    for (const [day, count] of [[14, 0], [40, 2], [90, 7]]) {
      const Lc = land(surf, day, count);
      eq(Lc.landing[0], OLD[surf], surf + ' voice=0 day ' + day + ': byte-exact old');
      if (surf === 'summonsLost')
        eq(Lc.landing[1], OLD.summonsLostNote, 'summonsLostNote voice=0 byte-exact old');
      Lc.landing.slice(1).forEach(l => {
        if (/no care package/i.test(l)) eq(l, OLD.noPackage, 'noPackage voice=0 byte-exact old');
      });
    }
  }
  // Mechanics identical voice=0.
  L = land('summonsWon', 41, 1);
  eq(L.fDelta, 3, 'voice=0 summonsWon favor +3');
  ok(L.vvDelta >= 2, 'voice=0 summonsWon viewership ticked');

  // (d) NO RNG in pick: summonsWon draw counts on vs off equal
  // (care-package attempt is the only RNG either way).
  const realRandom = Math.random;
  let draws = 0;
  Math.random = function () { draws++; return realRandom(); };
  try {
    voiceOn(); draws = 0; land('summonsWon', 50, 1); const on = draws;
    voiceOff(); draws = 0; land('summonsWon', 50, 1);
    eq(draws, on, 'summonsWon RNG draws identical voice on/off (' + on + ')');
    voiceOn(); draws = 0; land('refused', 50, 1); const onR = draws;
    voiceOff(); draws = 0; land('refused', 50, 1);
    eq(draws, onR, 'refused RNG draws identical voice on/off (' + onR + ')');
  } finally { Math.random = realRandom; }

  // (e) BROADCAST: pools >=6, first lines vary, =0 exact old.
  const poolNames = Object.keys(Game.BROADCAST_LINES);
  poolNames.forEach(p => ok(Game.BROADCAST_LINES[p].length >= 6,
    'broadcast pool ' + p + ' >= 6 lines (got ' + Game.BROADCAST_LINES[p].length + ')'));
  const firstBeat = (day, count) => {
    stage(day, count);
    Game.broadcastStart('show', { showId: 'why_eat', showName: 'WHY DO THEY EAT?', participant: 'player' });
    const line = Game.broadcastBeat('declare', {});
    Game.broadcastEnd();
    return line && line[1];
  };
  voiceOn();
  const firsts = new Set();
  for (let day = 14; day <= 90; day++) firsts.add(firstBeat(day, day % 7));
  ok(firsts.size >= 4, 'broadcast first commentary varies across broadcasts (got ' + firsts.size + ')');
  ok(firsts.has(Game.BROADCAST_LINES.declare[0][1].split('{show}').join('WHY DO THEY EAT?')),
    'old declare[0] remains in rotation');
  voiceOff();
  for (const day of [14, 40, 90]) {
    eq(firstBeat(day, 3), Game.BROADCAST_LINES.declare[0][1].split('{show}').join('WHY DO THEY EAT?'),
      'broadcast voice=0 day ' + day + ': first line byte-exact old pool[0]');
  }
  // voice=0 pool truncation: summons pool rotates only old 3.
  stage(30, 0);
  Game.broadcastStart('summons', { showId: null, showName: 'the ratings summons', participant: 'player' });
  const summonsSeen = new Set();
  for (let i = 0; i < 12; i++) summonsSeen.add(Game.broadcastBeat('summons', {})[1]);
  Game.broadcastEnd();
  eq(summonsSeen.size, 3, 'broadcast voice=0 summons pool = old 3 lines only');
  voiceOn();
  stage(30, 0);
  Game.broadcastStart('summons', { showId: null, showName: 'the ratings summons', participant: 'player' });
  const summonsSeenOn = new Set();
  for (let i = 0; i < 12; i++) summonsSeenOn.add(Game.broadcastBeat('summons', {})[1]);
  Game.broadcastEnd();
  eq(summonsSeenOn.size, 6, 'broadcast voice ON summons pool = 6 lines');

  voiceOn();
  Game.state.activeContest = null;
  Game.state.broadcast = null;
  console.log('test-showendvoice-b: ' + n + '/' + n + ' passed');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
