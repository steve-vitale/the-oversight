#!/usr/bin/env node
// "Where is the good ground?" as a topic of its own (ledger C5, done-when 3:
// conversation topics carry place news both ways; knowing lane 2026-12-28).
// A held conversation already traded best ground both ways (placeLore
// placeLoreTalk at endConvo). Now it can be asked outright from a person's
// card at Haven's fire (Ask about), the same trade through askAbout.
// Proves on the real engine:
//   - the play loop's Ask about offers it to someone you share words with,
//     and not to someone you share none with;
//   - asking: their best ground seen with their own feet becomes an account
//     from them (heard at once), your best recent find goes into their place
//     memory as an honest story, and both are said; 10 kcal, as every ask;
//   - asked again: nothing new either way, and it says so;
//   - control: with the trade cut, the ask carries no place news.
// Usage: node scripts/test-ground-topic-playloop.js
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const PH = require(path.join(ROOT, 'scripts', 'lib', 'playloop-html.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

(async () => {
  const { Game: G } = await loadGame({ seed: 64181 });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const ids = G.state.village.roster.filter(id => id !== G.villagerId);
  const talker = ids.find(id => (G.commLevel(id) || {}).level === 'full');
  const mute = ids.find(id => (G.commLevel(id) || {}).level === 'none');
  ok('scene: someone you share words with', !!talker);
  const topics = vid => ((G.havenPersonActs(vid) || []).find(a => a.id === 'askabout') || { opts: [] }).opts.map(o => o.id);
  ok('Ask about offers the good ground', topics(talker).includes('ground'), JSON.stringify(topics(talker)));
  if (mute) ok('not to someone you share no words with', !topics(mute).includes('ground'));

  const gainsOf = pt => ((G.state.placeGains || {})[pt.x + ',' + pt.y] || []);
  const mem = (vid, x, y) => { const br = G.state.village.vbrain; return br && br.places && br.places[vid] ? br.places[vid][x + ',' + y] : null; };
  const free = skip => { for (let yy = 0; yy < 9; yy++) for (let xx = 0; xx < 9; xx++) if (!G.isSafeTile(xx, yy) && !skip.some(s => s.x === xx && s.y === yy) && !(G.state.placeGains || {})[xx + ',' + yy]) return { x: xx, y: yy }; return null; };
  // Prepared: they worked ground with their own feet; you foraged elsewhere.
  const S = free([]);
  G.vbrainNotePlace(talker, S.x, S.y, { forage: 520 });
  const Y = free([S]);
  G.placeTellYield('forage', Y.x, Y.y, { who: 'you', kcal: 900, items: { 'Wild onion': 5 }, empty: false, ground: 'thinning' });
  for (const a of G.state.placeGains[Y.x + ',' + Y.y]) a.toldFire = true;

  const said = [];
  const say = G.say;
  G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
  // Control: the trade cut.
  const trade = G.placeLoreTalk;
  G.placeLoreTalk = undefined;
  G.havenPersonDo(talker, 'askabout', 'ground');
  G.placeLoreTalk = trade;
  ok('control: without the trade the ask carries no place news', !gainsOf(S).some(a => a.who === talker) && !(mem(talker, Y.x, Y.y) && mem(talker, Y.x, Y.y).src === 'told'));
  said.length = 0;
  const kcal0 = G.state.scholar.kcal;
  const r = G.havenPersonDo(talker, 'askabout', 'ground');
  const heard = gainsOf(S).find(a => a.who === talker && a.act === 'forage');
  ok('asking: their best ground becomes an account from them, heard at once', r.ok && heard && heard.heard && heard.kcal === 520, JSON.stringify(gainsOf(S)));
  const ty = mem(talker, Y.x, Y.y);
  ok('your best find goes to them, honestly (900 kcal left thinning: 540)', ty && ty.src === 'told' && ty.toldBy === G.villagerId && ty.forage === 540, JSON.stringify(ty));
  console.log('# said: ' + said.join(' / '));
  const epi = pt => String(G.nodeEpithet(pt.x, pt.y)).toLowerCase();
  ok('both are said, the places by name', said.some(t => t.toLowerCase().includes(epi(S)) && /520 kcal/.test(t)) && said.some(t => t.toLowerCase().includes(epi(Y)) && /540 kcal/.test(t)), JSON.stringify(said));
  ok('it costs what every ask costs (10 kcal)', kcal0 - G.state.scholar.kcal === 10, `${kcal0} -> ${G.state.scholar.kcal}`);
  said.length = 0;
  const n0 = gainsOf(S).length;
  G.havenPersonDo(talker, 'askabout', 'ground');
  ok('asked again: nothing new either way, and it says so', gainsOf(S).length === n0 && said.some(t => /nothing new/.test(t)), JSON.stringify(said));
  G.say = say;

  // The play loop's card: Ask about opens the topic list with it.
  const H = globalThis.Scattering.PlayLoopHaven || (PH.install(G), globalThis.Scattering.PlayLoopHaven);
  G.dayPart = 3;
  PH.render(G);
  H.ui.open = 'person'; H.ui.vid = talker;
  PH.render(G);
  const html = PH.press(G, '[data-plh-do="askabout"]');
  ok('the play loop\'s card offers it under Ask about', /Where is the good ground\?/.test(PH.text(html)) && /data-arg="ground"/.test(html), PH.text(html).slice(-300));
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
