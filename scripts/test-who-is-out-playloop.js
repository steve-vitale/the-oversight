#!/usr/bin/env node
// Who is out, at Haven's fire in the play loop (ledger C6: villager-objectives).
// Steve: "Each villager needs to pursue their own path to success and power."
// The engine sends villagers out on trips of their own choosing every day
// (villager-objectives.js objPick/objDepart); the play loop's people list
// showed only who was at the fire, so the rest simply vanished. A line or
// two under them now says who is out. Haven sees who is gone; what for, whether
// it was their own idea or work you asked of them, and when they mean to be
// back is said only when someone heard it at the door (away.saidBack, the
// engine's tripBackWord): if you don't know, it doesn't show.
// Proves on the real engine's own departures (advancePart) and the real
// screen (scripts/lib/playloop-html.js).
// Usage: node scripts/test-who-is-out-playloop.js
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
  const { Game } = await loadGame({ seed: 64111 });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  await quietLog(() => { for (let i = 0; i < 4 && !Object.keys(Game.state.village.away || {}).length; i++) Game.advancePart(); });
  const v = Game.state.village, away = v.away || {};
  const ids = Object.keys(away).filter(id => id !== Game.villagerId);
  const heard = ids.filter(id => away[id].saidBack != null && !away[id].asked);
  const unheard = ids.filter(id => away[id].saidBack == null);
  ok('scene: the engine sent people out, some heard at the door, some not', heard.length > 0 && unheard.length > 0, JSON.stringify(ids.map(id => [id, away[id].purpose, away[id].saidBack])));

  const H = (PH.install(Game), globalThis.Scattering.PlayLoopHaven);
  // The fire, in the evening, as the bearer sits down with Haven's people.
  Game.dayPart = 3;
  PH.render(Game);
  H.ui.open = 'list';
  let html = PH.render(Game);
  // The line that carries a person: [vids, text].
  const para = () => ((html.match(/<p class="pl-trend pl-out">([\s\S]*?)<\/p>/) || [])[1] || '');
  const lines = () => [...para().matchAll(/<span data-plh-out="([^"]*)">([^<]*)<\/span>/g)].map(m => [m[1].split(' '), m[2].replace(/&#39;/g, "'")]);
  const plain = () => PH.text(para());
  // Where a person's clause stands in the paragraph, against a heading's place.
  const posOf = id => { const m = [...para().matchAll(/<span data-plh-out="([^"]*)"/g)].find(x => x[1].split(' ').includes(id)); return m ? m.index : -1; };
  const headAt = h => para().indexOf(h);
  const lineOf = id => (lines().find(l => l[0].includes(id)) || [null, ''])[1];
  ok('the people at the fire are followed by who is out', /^Out by their own choice: /.test(plain()) && ids.every(id => lineOf(id)), plain());
  ok('who is out is read, never pressed', !/<button[^>]*data-plh-out/.test(html));
  ok('one paragraph, not a row each: grouped by what was heard', (html.match(/pl-out/g) || []).length === 1 && lines().length < ids.length, lines().length + ' clauses for ' + ids.length);
  const atFire = Game.havenPeople().map(p => p.vid);
  ok('nobody at the fire is listed as out', !atFire.some(id => ids.includes(id)) && !atFire.some(id => lineOf(id)));

  const h = heard[0], a = away[h];
  const doing = { gather: 'Foraging', hunt: 'Hunting', fish: 'Fishing' }[a.role] || { forage: 'Foraging', water: 'Fetching water', traps: 'At the traps', visit: 'Visiting', hunt: 'Hunting' }[a.purpose];
  const now0 = Game.state.scholar.day * 4 + Game.dayPart;
  const back = a.saidBack < now0 ? 'they meant to be back by now' : `back ${Game.tripBackWord(a.saidBack)}, they said`;
  const back2 = a.saidBack < now0 ? 'meant to be back by now' : `back ${Game.tripBackWord(a.saidBack)}`;
  ok('heard at the door: what for, by their own choice, and when back in the engine\'s words', new RegExp(`${doing.toLowerCase()}(, | and |, back|$)`).test(lineOf(h)) && lineOf(h).endsWith(', ' + back2) && lines().find(l => l[0].includes(h)) && posOf(h) > headAt('Out by their own choice') && headAt('Out by their own choice') >= 0 && (headAt('Work you asked') < 0 || posOf(h) < headAt('Work you asked')), lineOf(h));
  const u = unheard[0];
  ok("unheard: only that they are out, never what for or when", /Also out: /.test(plain()) && posOf(u) > headAt('Also out') && headAt('Also out') >= 0 && !/back|ing\b/.test(lineOf(u)), plain());
  // Names: a known first name is said, a stranger counted, never cut to "A".
  ok('a stranger is counted, never named by a first word', !/(^|: |, | and )(A|An|The)( |,|\.)/.test(plain()), plain());
  await quietLog(() => Game.journalLearn(h, 'name', String(Game.data.villagers.find(x => x.id === h).name).split(' ')[0], { how: 'told' }));
  html = PH.render(Game);
  const first = String(Game.displayName(h)).split(' ')[0];
  ok('once Haven knows their name, it is said on their line', /^(A|An|The|Someone)$/.test(first) || lineOf(h).includes(first), lineOf(h) + ' / ' + first);

  // Work you asked of them is said as yours (the engine marks a sent trip asked).
  a.asked = true;
  html = PH.render(Game);
  ok('a trip you asked for is said as yours', /Work you asked: /.test(plain()) && posOf(h) > headAt('Work you asked') && headAt('Work you asked') >= 0, plain());
  a.asked = false;
  // Past the hour they named, the line does not pretend.
  const keep = a.saidBack;
  a.saidBack = now0 - 1;
  html = PH.render(Game);
  ok('past the hour they named: they meant to be back by now', /meant to be back by now$/.test(lineOf(h)), lineOf(h));
  a.saidBack = keep;
  // Home again: off the Out lines.
  delete away[h];
  html = PH.render(Game);
  ok('home again, they leave the Out lines', !lineOf(h));
  // Everyone home: no Out section at all.
  for (const id of Object.keys(away)) delete away[id];
  html = PH.render(Game);
  ok('nobody out, no Out line', !/pl-out/.test(html));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
