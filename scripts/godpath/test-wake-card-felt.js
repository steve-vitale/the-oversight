// test-wake-card-felt: the "Who you are now" sheet does not name the class or
// show track levels.
//
// Steve 2026-12-14 (docs/godpath/STEVE-ANSWERS.md, "growth is felt, not
// named"): "We shouldn't be telling people the exact path available." Asked
// whether the classic sheet should stop showing exact experience numbers and
// the class name: "Yes probably stop showing that." The wake card after a
// succession still showed "◈ Gardener of the Living Garden" and
// "Tracks: Combat 1 · Field 4 · Social 1" (w10 2026-12-23, seed 64404 save).
//
// 1. A card whose new body has a class, track levels and level-ups waiting:
//    the markup names the body, its work, abilities, gear and tongues, and
//    shows no class, no "Tracks", no track label with a level, no level-up
//    count. Level-ups waiting are said as a feeling.
// 2. What went with the old body: no class, no tracks; one felt line instead.
// Control: the same checks catch the old markup.
//
// Run: node scripts/godpath/test-wake-card-felt.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-wake-card-felt');

(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  const tracks = [{ label: 'Combat', icon: '⚔️', level: 1 }, { label: 'Field', icon: '🌲', level: 4 }, { label: 'Social', icon: '🗣', level: 1 }];
  const card = {
    id: G.villagerId, seen: false, day: 40, name: 'Rafael Torres', age: 38, occupation: 'roofer', oldName: 'Ana Ruiz',
    classLine: 'Gardener of the Living Garden', abilities: ['Quickroot'], tracks, pendingSheets: 2,
    gear: ['Work gloves'], carried: 3, languages: 'English',
    lost: { abilities: ['Stillwater'], classLine: 'Warden of the Long Watch', tracks: tracks.slice(0, 2), gear: [], carried: 0, keepsakes: 1, languages: [] },
  };
  const named = html => {
    const bad = [];
    if (/Gardener of the Living Garden|Warden of the Long Watch/.test(html)) bad.push('class named');
    if (/◈/.test(html)) bad.push('class mark');
    if (/Tracks:|tracks:/.test(html)) bad.push('tracks row');
    if (/(Combat|Field|Social|Craft|Strange)\s+\d/.test(html)) bad.push('track level');
    if (/level-up/.test(html)) bad.push('level-up count');
    if (/no class recognised/.test(html)) bad.push('class absence named');
    return bad;
  };

  T.section('control: the checks catch the old sheet');
  const old = `<p class="small">roofer · ◈ Gardener of the Living Garden</p><p class="small"><b>Tracks:</b> ⚔️Combat 1 · 🌲Field 4 · <b>2 level-ups waiting</b></p><p>— Class: Warden of the Long Watch</p><p>— Ana's tracks: ⚔️Combat 1</p>`;
  T.ok('control: old markup is caught on every count', named(old).length >= 5, named(old).join(','));

  T.section('1. who you are now');
  const html = G.wakeCardHTML(card);
  T.ok('the sheet names the new body and its work', html.includes('Rafael Torres') && html.includes('roofer'));
  T.ok('abilities, gear and tongues stay', html.includes('Quickroot') && html.includes('Work gloves') && html.includes('English'));
  T.ok('no class, track level or level-up count', named(html).length === 0, named(html).join(','));
  T.ok('level-ups waiting are said as a feeling', /waiting to change/.test(html));
  const none = G.wakeCardHTML(Object.assign({}, card, { pendingSheets: 0 }));
  T.ok('control: nothing waiting, no feeling line', !/waiting to change/.test(none));

  T.section('2. what went with the old body');
  T.ok('the old ability is still listed', html.includes('Stillwater'));
  T.ok('the old growth is a felt line', /What Ana had grown into goes with Ana/.test(html));
  const bare = G.wakeCardHTML(Object.assign({}, card, { lost: { abilities: [], tracks: [], gear: [], languages: [] } }));
  T.ok('control: no old growth, no felt line', !/had grown into/.test(bare));

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
