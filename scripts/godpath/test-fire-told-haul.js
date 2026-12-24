'use strict';
// The night's "Told at the fire" never says a place "gave nothing" over what
// it gave. Blind play 2026-12-23, all three players on night 1: "You told
// ... it gave nothing" directly above "Brazil Nuts · 115 handfuls" (food of
// unknown calories: nuts in the shell, an unsorted bag, are counted in
// handfuls with no kcal), and over the ruin where a Trapper Handbook was
// found (a salvage find at a place where the forage try came up empty).
// Prepared scene (labelled): a new run, people at Haven's fire, today's own
// accounts filed with placeTellYield in the shape the cellInteract and
// searchRoom wrappers file them; then the real fire (placeLoreHearFire) and
// the night screen's own toldText (playloop.js, read from source and run
// against the engine, since playloop.js is not loaded in node).
const K = require('./lib'), T = K.reporter('fire told haul');
(async () => {
  const G = await K.load({ seed: 20261223 });
  K.newRun(G);
  const v = G.state.village, hx = v.px ?? 4, hy = v.py ?? 4;
  G.map.px = hx; G.map.py = hy;
  T.ok('the bearer is home for the fire', G.journeyAtHome());
  const open = [];
  for (let d = 1; d <= 3 && open.length < 3; d++) for (const [dx, dy] of [[d, 0], [0, d], [-d, 0], [0, -d], [d, d]]) {
    const x = hx + dx, y = hy + dy;
    if (open.length < 3 && G.tileAt(x, y) && !G.isSafeTile(x, y)) open.push([x, y]);
  }
  T.ok('three open places near Haven', open.length === 3, JSON.stringify(open));
  const [nuts, ruin, bare] = open;
  // A grove: 115 handfuls of nuts in the shell, no kcal known.
  G.placeTellYield('forage', nuts[0], nuts[1], { who: 'you', kcal: 0, units: 115, items: { 'Brazil Nuts': 115 }, empty: false, ground: 'picked' });
  // A ruin: the forage try came up empty; a search there gave a book.
  G.placeTellYield('forage', ruin[0], ruin[1], { who: 'you', empty: true });
  G.placeTellYield('salvage', ruin[0], ruin[1], { who: 'you', items: { 'Trapper Handbook': 1 }, empty: false });
  // Bare ground: nothing at all.
  G.placeTellYield('forage', bare[0], bare[1], { who: 'you', empty: true, ground: 'barren' });
  G.placeLoreHearFire();
  const told = G.placeLoreToldTonight();
  const at = (p) => told.find(t => t.x === p[0] && t.y === p[1]);
  T.ok('each place you foraged today was told', at(nuts) && at(ruin) && at(bare), JSON.stringify(told.map(t => [t.x, t.y])));
  T.ok('the grove: what you got is said (no kcal known, the nuts counted)', at(nuts) && at(nuts).gave === 0 && /brazil nuts/.test(at(nuts).gotText), JSON.stringify(at(nuts)));
  T.ok('the ruin: the book found there is what it gave', at(ruin) && /trapper handbook/.test(at(ruin).gotText), JSON.stringify(at(ruin)));
  T.ok('bare ground: nothing to say it gave', at(bare) && !at(bare).gotText, JSON.stringify(at(bare)));

  // What the listeners keep (blind study 1 item A, the open part): their own
  // choice of ground reads this number.
  const ear = at(nuts).to[0], mem = p => ((G.state.village.vbrain.places[ear] || {})[p[0] + ',' + p[1]] || {}).forage;
  const rich = G.data.placeLore.levels.forage[2];
  T.ok('the grove is remembered as a rich haul picked over, not as nothing', mem(nuts) === Math.round(rich * 0.25), mem(nuts));
  T.ok('control: ground that gave no food is remembered as giving none', mem(ruin) === 0 && mem(bare) === 0, [mem(ruin), mem(bare)]);
  G.placeTellYield('forage', nuts[0] , nuts[1], { who: 'you', kcal: 0, units: 0, raw: 0, items: {}, empty: false, ground: 'lush' });
  const t2 = G.placeLoreTalk(v.roster.find(id => id !== G.villagerId && id !== ear));
  T.ok('in talk, it is ground worth telling of', t2 && t2.told && t2.told.x === nuts[0] && t2.told.y === nuts[1] && t2.told.story > 0, JSON.stringify(t2 && t2.told));

  // The night screen's sentence, from playloop.js's own toldText.
  const src = K.readSrc('src/js/playloop.js');
  const i = src.indexOf('  const LEFT_WORD = {');
  let j = src.indexOf('function toldText(t) {', i), depth = 0, k = src.indexOf('{', j);
  for (; k < src.length; k++) { if (src[k] === '{') depth++; else if (src[k] === '}' && --depth === 0) break; }
  const toldText = new Function('G', src.slice(i, k + 1) + '\nreturn toldText;')(() => G);
  const line = (p) => toldText(at(p));
  T.ok('the grove line never says it gave nothing', !/gave nothing/.test(line(nuts)) && /gave brazil nuts/.test(line(nuts)), line(nuts));
  T.ok('the ruin line names the book', !/gave nothing/.test(line(ruin)) && /trapper handbook/.test(line(ruin)), line(ruin));
  T.ok('bare ground still says it gave nothing', /gave nothing/.test(line(bare)), line(bare));
  T.done();
})().catch(e => { console.error(e.stack || e); process.exitCode = 1; });
