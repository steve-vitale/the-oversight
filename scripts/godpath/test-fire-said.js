// test-fire-said: what a press says is read in full where it was pressed, and
// talking is there every evening (blind study 1, 2026-12-23: four fresh
// players lost the way back to talking after night 1, had answers cut off with
// "..." or only in the log, saw no reaction to a gift, and lost a day to one
// "Go to the fire" tap while daylight was left).
//
// 1. playloop-haven.js, loaded as the browser loads it (stub DOM, stub Game):
//    a press's words on the open person's card and on their row tonight;
//    placed once per press (another person opened next does not take them);
//    a talk keeps its own lines (the words stay on the top line); a new day
//    clears the row. Control: with no words placed, the row is their road word.
// 2. playloop.js (DOM-only, read as source): Haven's people come right after
//    the stores, with "Sit and talk" when nobody has a word; a press made in a
//    line's panel shows its words there (pf-said), or on a line of its own when
//    the press took its line away; Go to the fire says what daylight it costs.
//
// Run: node scripts/godpath/test-fire-said.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const K = require('./lib');
const T = K.reporter('test-fire-said');

const src = f => fs.readFileSync(path.join(K.ROOT, 'src', 'js', f), 'utf8');
function loadHaven(game) {
  const S = { Game: game, PlayLoop: { ui: {} } };
  const box = { console, document: {}, window: {}, globalThis: null };
  box.globalThis = box; box.Scattering = S;
  vm.runInNewContext(src('playloop-haven.js'), box, { filename: 'playloop-haven.js' });
  return S.PlayLoopHaven;
}
function stubGame() {
  const people = [
    { vid: 'a', name: 'Mara', tone: 'Steady.', line: 'Mara warms her hands.', acts: [{ id: 'give', label: 'Give food', opts: [{ id: 'berries', label: 'Berries' }] }] },
    { vid: 'b', name: 'Tomas', tone: 'Tired.', line: 'Tomas sits apart.', acts: [{ id: 'talk', label: 'Talk' }] },
  ];
  return { state: { scholar: { day: 4 } }, log: [], havenPeople: () => people, havenPersonActs: vid => (people.find(p => p.vid === vid) || {}).acts || [], displayName: vid => (people.find(p => p.vid === vid) || {}).name };
}
const rowOf = (html, vid) => { const m = html.match(new RegExp(`<button type="button" class="pl-choice([^"]*)" data-plh-person="${vid}"><span>[^<]*</span>(?:<small>([^<]*)</small>)?`)); return m ? { cls: m[1], sub: m[2] || '' } : null; };

(async () => {
  T.section('1. the people line places a press\'s words');
  const G = stubGame(), H = loadHaven(G);
  T.ok('fixture: playloop-haven loads with saidHere', H && typeof H.saidHere === 'function' && typeof H.peoplePanel === 'function');
  const said = 'Mara takes the berries. "For the winter you fed us," she says, and eats slowly, not looking away from the fire.';
  let row = rowOf(H.peoplePanel({ a: 'I mean to be a hunter one day.' }, []), 'a');
  T.ok('control: before any press, Mara\'s row carries her own word on her road', row && /pf-word/.test(row.cls) && row.sub === '“I mean to be a hunter one day.”', JSON.stringify(row));
  H.ui.open = 'person'; H.ui.vid = 'a';
  T.ok('a press with Mara open: the words are placed', H.saidHere(said, 1) === true);
  T.ok('her card says them in full', H.ui.result === said, H.ui.result);
  H.ui.open = 'list'; H.ui.result = null;
  row = rowOf(H.peoplePanel({ a: 'I mean to be a hunter one day.' }, []), 'a');
  T.ok('her row tonight carries her answer, in full, marked', row && /pf-word/.test(row.cls) && row.sub === said.replace(/"/g, '&quot;'), JSON.stringify(row));
  const other = rowOf(H.peoplePanel({}, []), 'b');
  T.ok('Tomas\'s row is not given her answer', other && other.sub.indexOf('berries') < 0, JSON.stringify(other));
  H.ui.open = 'person'; H.ui.vid = 'b'; H.ui.result = null;
  T.ok('placed once per press: opening Tomas next does not give him the same words', H.saidHere(said, 1) === true && H.ui.result === null, H.ui.result);
  H.ui.open = 'talk';
  T.ok('a talk keeps its own lines: the words are not placed (they stay on the top line)', H.saidHere('a new line', 2) === false);
  G.state.scholar.day = 5; H.ui.open = 'list';
  row = rowOf(H.peoplePanel({}, []), 'a');
  T.ok('a new day: her row no longer carries last night\'s answer', row && row.sub.indexOf('berries') < 0, JSON.stringify(row));

  T.section('2. playloop.js draws it');
  const pl = src('playloop.js');
  const stores = pl.indexOf("out.push({ id: 'stores'"), people = pl.indexOf("out.push({ id: 'people'"), asks = pl.indexOf("// Tonight's asks at Haven's own door");
  T.ok("Haven's people come right after the stores, before the asks and the villages", stores > 0 && people > stores && people < asks, JSON.stringify({ stores, people, asks }));
  // Someone lying sick or hurt with nobody to tend them comes first (untendWant).
  T.ok('the people line says who lies untended first, then a word, then Sit and talk', /want: untendWant \|\| \(word \? `A word from \$\{.+?\}` : people \? 'Sit and talk' : ''\), hot: !!untendWant/.test(pl));
  T.ok('a press in a line\'s panel shows its words there, in full (pf-said)', /l\.panel = \(\) => `<p class="pl-result pf-said">\$\{esc\(news\)\}<\/p>` \+ inner\(\)/.test(pl));
  T.ok('a press that took its line away gets a line of its own', /out\.splice\([^;]*\{ id: 'said'/.test(pl));
  T.ok('after a press, what it said stays together for that line, not split among the villages it names', /const pressed = !!fire\.pressAt && items\.length > 0;/.test(pl) && /const villageItems = pressed \? \[\] :/.test(pl) && /news: pressed \? \[\] :/.test(pl));
  // Keyed by the press that said it, never by the click: opening another person is a click too.
  T.ok('a press on the people line goes to the person (saidHere), once per press that said something', /H\.saidHere\(news, ui\.mark \|\| 'unmarked'\)/.test(pl) && !/saidHere\(news, at\.stamp\)/.test(pl));
  T.ok('which line a press was on is read from the panel it was made in', /const p = b\.closest\('\[data-pl-panel\]'\)/.test(pl) && /fire\.pressAt = \{ id:/.test(pl));
  T.ok('Go to the fire says what daylight it costs, and nothing at dusk', /part === 0 \? '<small>The whole day goes with it<\/small>' : part === 1 \? '<small>The afternoon goes with it<\/small>' : ''/.test(pl));
  T.ok('a line read in full is marked read, not left for You may have missed', /news\.classList\.remove\('cut'\);\s*try \{ const g = G\(\); if \(g\.playShow\) g\.playShow\(ui\.topItems \|\| \[\], 'opened'\);/.test(pl));
  T.ok('room to spare reads the evening line in full before the scene grows', /if \(room >= news\.scrollHeight - news\.clientHeight\) \{\s*news\.classList\.add\('pf-full'\); news\.classList\.remove\('cut'\);/.test(pl) && pl.indexOf("news.classList.add('pf-full')") < pl.indexOf('fire.art = h;'));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
