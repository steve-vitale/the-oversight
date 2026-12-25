// test-fight-sprite-words: a word drawn inside a monster's sprite can be read on
// the phone. Monster sprites draw at 36px from a 32-unit viewBox, so text
// under 7 units renders under 8px; about thirteen broadcast monsters drew
// "STARRING YOU" at 3.6, "ON AIR" at 2.6 and "VIEWERS" at 4.5 (ROADMAP known
// issue). Each word is now 7 units or more and fits the sprite, or a shape
// says it (a star, an on-air light). Run: node scripts/godpath/test-fight-sprite-words.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-fight-sprite-words');
(async () => {
  const G = await K.load({ seed: 3 });
  // sprites.js is a DOM-free registry the node harness leaves out; read it
  // the way the page does.
  const src = K.readSrc('src/js/sprites.js');
  const box = {};
  (new Function('global', src.replace(/\}\)\(globalThis\);\s*$/, '})(global);')))(box);
  const Sp = box.Scattering && box.Scattering.Sprites;
  T.ok('the sprite registry loads', !!(Sp && Sp.monsterSprite && Sp.titanSprite));
  const drawn = [];
  for (const m of G.data.monsters || []) for (const aggro of [false, true]) { const s = Sp.monsterSprite(m.id, aggro); if (s) drawn.push([m.id + (aggro ? ' aggro' : ' calm'), s]); }
  for (const t of ['herald', 'nielsen', 'finale', 'the_network']) { const s = Sp.titanSprite(t); if (s) drawn.push(['titan ' + t, s]); }
  T.ok('monster and titan sprites were drawn', drawn.length > 100, String(drawn.length));
  const small = [], wide = [];
  let words = 0;
  for (const [id, svg] of drawn) for (const m of svg.matchAll(/<text([^>]*)>([^<]*)<\/text>/g)) {
    words++;
    const fs = Number((m[1].match(/font-size="([\d.]+)"/) || [])[1] || 0), txt = m[2];
    if (fs < 7) small.push(`${id}: "${txt}" at ${fs}`);
    if ([...txt].length * fs * 0.62 > 30) wide.push(`${id}: "${txt}"`);
  }
  T.ok('every word in a monster sprite is 7 units or more (8px at 36px)', small.length === 0, small.join('; '));
  T.ok('and fits inside the sprite', wide.length === 0, wide.join('; '));
  T.ok('the words that stay are still drawn (AD, 4/4, END, 3…2…1)', words >= 4, String(words));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
