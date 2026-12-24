// test-roster-felt: the villager roster says what each villager is good for
// in words; no class name, track level or level-up count.
//
// Steve 2026-12-14 (docs/godpath/STEVE-ANSWERS.md, "growth is felt, not
// named"): "We shouldn't be telling people the exact path available." The
// Lead (2026-12-23): the same rule applies to villagers by parity, kept in
// words, keeping what the player needs to choose who does what. The roster
// card showed "◈ Warden of the Long Watch", "🌲Field 4 · ⚔️Combat 1" and
// "(+2 level-up pending)".
//
// 1. A villager strong in the field, a little in a fight and with people:
//    the row says "Good at the field; some hand at a fight and people",
//    strongest first, with no track name, level or number.
// 2. A recognised class shows as a feeling, never its name; level-ups
//    waiting show as a feeling, never a count.
// 3. Choosing who does what still works: two villagers with different
//    strengths read differently, and the stronger reads stronger.
// Control: the checks catch the old row markup.
//
// Run: node scripts/godpath/test-roster-felt.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-roster-felt');

(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  G.state.systemArrived = true;
  const base = { age: 40, occupation: 'roofer', health: 80, abilities: [], skills: [], gear: [], away: false };
  const entries = [
    Object.assign({ id: 'r1', name: 'Ana Ruiz', classLine: 'Warden of the Long Watch', tracks: [{ track: 'combat', level: 1 }, { track: 'field', level: 4 }, { track: 'social', level: 1 }], sheets: 2 }, base),
    Object.assign({ id: 'r2', name: 'Bo Chen', classLine: null, tracks: [{ track: 'craft', level: 6 }, { track: 'field', level: 2 }], sheets: 0 }, base),
    Object.assign({ id: 'r3', name: 'Cy Lund', classLine: null, tracks: [], sheets: 0 }, base),
  ];
  G.state.officeRoster = { day: G.state.scholar.day, reason: 'test', takenBy: G.villagerId, entries };
  const html = G.officeRosterHTML();
  const row = id => { const i = html.indexOf(`data-roster-id="${id}"`); return i < 0 ? '' : html.slice(i, html.indexOf('</div>', i)); };
  const named = h => {
    const bad = [];
    if (/Warden of the Long Watch/.test(h)) bad.push('class named');
    if (/◈ [A-Z]/.test(h.replace(/◈ As of day/, ''))) bad.push('class mark');
    if (/(Combat|Field|Social|Craft|Strange)\s*\d/.test(h)) bad.push('track level');
    if (/level-up/.test(h)) bad.push('level-up count');
    if (/No track levels/.test(h)) bad.push('track levels named');
    return bad;
  };

  T.section('control: the checks catch the old row');
  const old = '<p class="small">🟢 80/100 · ◈ Warden of the Long Watch</p><p class="small">✦ none <span>(+2 level-up pending)</span></p><p class="small">🌲Field 4 · ⚔️Combat 1</p>';
  T.ok('control: old row caught on every count', named(old).length >= 4, named(old).join(','));

  T.section('1. strengths in words');
  T.ok('the rows are there', !!row('r1') && !!row('r2') && !!row('r3'));
  T.ok('strongest first, in words', /Good at the field; some hand at a fight and people/.test(row('r1')), row('r1'));
  T.ok('no class name, track level or level-up count anywhere', named(html).length === 0, named(html).join(','));
  T.ok('nothing yet reads as nothing yet', /Nothing stands out yet/.test(row('r3')));

  T.section('2. class and level-ups as feelings');
  T.ok('a recognised class is felt', /something in them has taken a shape/.test(row('r1')));
  T.ok('control: no class, no feeling line', !/taken a shape/.test(row('r2')));
  T.ok('level-ups waiting are felt', /waiting to change/.test(row('r1')) && !/waiting to change/.test(row('r2')));

  T.section('3. who does what');
  T.ok('a crafter reads as one, stronger than the field hand', /Seasoned at making things; some hand at the field/.test(row('r2')), row('r2'));
  T.ok('the health number stays (it is not growth)', /80\/100/.test(row('r1')));

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
