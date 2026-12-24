// test-hair-matches: hair said in words is the hair in the portrait (blind
// study 1 item M2, 2026-12-23: "a shaved head" drawn with long hair).
//
// Run: node scripts/godpath/test-hair-matches.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-hair-matches');

(async () => {
  const G = await K.load({ seed: 84107 });
  K.newRun(G);
  // sprites.js is not loaded in node; run the file itself against the engine.
  (0, eval)(K.readSrc('src/js/sprites.js'));
  const draw = globalThis.Scattering.Sprites.villagerSprite;
  const app = K.readSrc('src/js/app.js');
  T.ok('the portrait call asks for the hair the words give', /Game\.personHair\(vp\.id\)/.test(app) && /villagerSprite\(hair \? Object\.assign\(\{\}, vp, \{ hair \}\) : vp\)/.test(app));
  const v = G.state.village, vid = v.roster.find(id => id !== G.villagerId), rec = G.getPerson(vid);
  const LONG = /Q[\d.]+ [\d.]+ [\d.]+ [\d.]+ L/; // the fall of hair behind the head
  const look = (t, gender) => { G.state.personLooks = { [vid]: t }; return draw(Object.assign({}, rec, { gender, age: 30, equipped: {}, hair: G.personHair(vid) })); };
  const plain = draw(Object.assign({}, rec, { gender: 'f', age: 30, equipped: {} }));
  T.ok('fixture: a woman nobody has described is drawn with long hair', LONG.test(plain) && !/data-hair/.test(plain));
  for (const g of ['f', 'm']) {
    const sh = look('with a shaved head', g);
    T.ok(`shaved (${g}): no hair is drawn`, /data-hair="shaved"/.test(sh) && !LONG.test(sh) && !/ry="2(\.4)?" fill/.test(sh));
    T.ok(`buzz cut (${g}): cropped, not long`, /data-hair="buzz"/.test(look('with a buzz cut', g)) && !LONG.test(look('with a buzz cut', g)));
    T.ok(`long braid (${g}): a braid`, /data-hair="braid"/.test(look('with a long braid', g)));
    T.ok(`grey-streaked (${g}): the streaks show`, /data-hair="streaked"/.test(look('with grey-streaked hair', g)));
  }
  T.ok('control: a limp says nothing of hair', look('with a limp', 'f') === plain);
  const inPool = G.visibleTraitPool().filter(t => /hair|braid|head|buzz/.test(t));
  T.ok('every hair word in the pool is drawn', inPool.every(t => { G.state.personLooks = { [vid]: t }; return !!G.personHair(vid); }), inPool);
  G.state.personLooks = {};
  T.ok('someone not yet described gets one look, for the words and the portrait alike', (() => { const h = G.personHair(vid), t = G.personVisibleTrait(vid); G.state.personLooks = { [vid]: t }; return G.personHair(vid) === h; })());
  G.state.personLooks = {};
  T.ok('you are not described to yourself', G.personHair(G.villagerId) === null && !G.state.personLooks[G.villagerId]);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
