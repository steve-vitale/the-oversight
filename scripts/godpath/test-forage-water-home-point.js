'use strict';
// One home point for joint outings (docs/STREAMLINING.md #10/#12).
//
// favor-water.js, favor-forage.js and favor-outing.js each carried their own
// homePoint(): the village square when the save has one, else the first
// haven tile, else 4,4. favor-water.js (loaded first, index.html) now owns
// the one copy as Game.favorHomePoint(); the other two call it.
//
// Proved here, through the live runtime:
//  1. the three fallbacks of the one copy;
//  2. forage and water "waiting at home" follow that point: a partner on the
//     square waits, and moving the square away (nothing else) ends the wait;
//  3. the dawn outing attempt (favor-outing) reads the same point: with the
//     partner on the square and you elsewhere it names your absence, and
//     standing on the square clears that reason;
//  4. forage and outing ask the shared copy (a counting wrapper sees each
//     call); favor-water holds the one body and exposes it.
const K = require('./lib');
const T = K.reporter('Joint outings: one home point');

(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  const v = G.state.village, s = G.state.scholar;

  T.section('1. The one copy and its fallbacks');
  T.ok('Game.favorHomePoint exists', typeof G.favorHomePoint === 'function');
  const saved = { px: v.px, py: v.py };
  v.px = 3; v.py = 5;
  const sq = G.favorHomePoint();
  T.ok('village square wins when the save has one', sq.x === 3 && sq.y === 5, JSON.stringify(sq));
  delete v.px; delete v.py;
  let haven = null;
  for (let y = 0; y < G.map.tiles.length && !haven; y++) for (let x = 0; x < G.map.tiles[y].length; x++) if (G.map.tiles[y][x].type === 'haven') { haven = { x, y }; break; }
  const hp = G.favorHomePoint();
  T.ok('no square: the first haven tile in row order', !!haven && hp.x === haven.x && hp.y === haven.y, JSON.stringify({ haven, hp }));
  const realMap = G.map;
  G.map = { tiles: [[{ type: 'plain' }, { type: 'plain' }]], px: 0, py: 0 };
  const none = G.favorHomePoint();
  G.map = realMap;
  T.ok('no square, no haven: 4,4', none.x === 4 && none.y === 4, JSON.stringify(none));
  v.px = saved.px; v.py = saved.py;

  // A roster partner with a promised favor of each kind, met today.
  const vid = (v.roster || []).find(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
  T.ok('a living partner on the roster', !!vid);
  const home = G.favorHomePoint();
  G.dayPart = 0;
  v.away = v.away || {}; delete v.away[vid];
  v.nodePos = v.nodePos || {};
  const promise = id => ({ favorId: id, maker: G.villagerId, day: s.day, kept: false });
  const waitsFor = (kind, fn) => {
    v.favorLedger = v.favorLedger || {}; v.promises = v.promises || {};
    v.favorLedger[vid] = { id: 'hp-' + kind, kind, state: 'promised', vid, askedDay: s.day - 1, meetDay: s.day };
    v.promises[vid] = promise('hp-' + kind);
    v.nodePos[vid] = { nx: home.x, ny: home.y };
    const atSquare = fn.call(G, vid);
    v.px = home.x + 1; v.py = home.y;          // only the square moves
    const squareMoved = fn.call(G, vid);
    v.px = saved.px; v.py = saved.py;
    return { atSquare, squareMoved };
  };
  v.px = home.x; v.py = home.y;
  saved.px = home.x; saved.py = home.y;

  T.section('2. Waiting at home follows the shared point');
  const fw = waitsFor('forage_help', G.forageFavorWaiting);
  T.ok('forage: partner on the square waits', fw.atSquare === true, JSON.stringify(fw));
  T.ok('forage: the square moved, the wait ends', fw.squareMoved === false, JSON.stringify(fw));
  const ww = waitsFor('water_haul', G.waterFavorWaiting);
  T.ok('water: partner on the square waits', ww.atSquare === true, JSON.stringify(ww));
  T.ok('water: the square moved, the wait ends', ww.squareMoved === false, JSON.stringify(ww));

  T.section('3. The dawn outing attempt reads the same point');
  const sayOrig = G.say; G.say = function () {};
  const attempt = () => {
    v.favorLedger[vid] = { id: 'hp-out', kind: 'forage_help', state: 'promised', vid, askedDay: s.day - 1, meetDay: s.day };
    v.promises[vid] = promise('hp-out');
    v.nodePos[vid] = { nx: home.x, ny: home.y };
    return G.attemptWaitingOuting(vid, v.favorLedger[vid]);
  };
  const mapAt = { x: G.map.px, y: G.map.py };
  G.map.px = home.x + 2; G.map.py = home.y;
  const away = attempt();
  T.ok('you off the square: the outing names your absence', !!away && away.reason === 'you were not at Haven this dawn', JSON.stringify(away));
  v.px = G.map.px; v.py = G.map.py;            // the square comes to you
  v.nodePos[vid] = { nx: v.px, ny: v.py };
  const moved = (() => { v.favorLedger[vid] = { id: 'hp-out2', kind: 'forage_help', state: 'promised', vid, askedDay: s.day - 1, meetDay: s.day }; v.promises[vid] = promise('hp-out2'); return G.attemptWaitingOuting(vid, v.favorLedger[vid]); })();
  T.ok('same place, square moved to you: that reason is gone', !moved || moved.reason !== 'you were not at Haven this dawn', JSON.stringify(moved));
  v.px = saved.px; v.py = saved.py; G.map.px = mapAt.x; G.map.py = mapAt.y;
  G.say = sayOrig;

  T.section('4. Each module asks the shared copy');
  const orig = G.favorHomePoint; let calls = 0;
  G.favorHomePoint = function () { calls++; return orig.apply(this, arguments); };
  const count = f => { calls = 0; f(); return calls; };
  const cf = count(() => waitsFor('forage_help', G.forageFavorWaiting));
  G.say = function () {};
  const co = count(() => attempt());
  G.say = sayOrig;
  G.favorHomePoint = orig;
  T.ok('favor-forage calls Game.favorHomePoint', cf > 0, 'calls ' + cf);
  const water = K.readSrc('src/js/favor-water.js');
  T.ok('favor-water owns the one body and exposes it', (water.match(/function homePoint\(/g) || []).length === 1 && /G\.favorHomePoint=function\(\)\{return homePoint\(this\);\}/.test(water));
  T.ok('favor-outing calls Game.favorHomePoint', co > 0, 'calls ' + co);
  T.ok('no module keeps a private homePoint body', ['favor-forage.js', 'favor-outing.js'].every(f => !/function homePoint\(/.test(K.readSrc('src/js/' + f))));

  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
