// test-phone-fit: the night's buttons and a sheet's buttons stay on the phone
// screen whatever the list or the offer holds (lead 2026-12-24, after a night
// that pushed "Not yet" off a 390x736 screen and a full-slots level-up that
// cut "Keep what I have"). The browser proofs measure it on real saves and
// prepared tallest cases (docs/prototypes/evening-fire/tools/fire-proof.js,
// sheet-proof.js); this holds the rules that make it so, for mutation:
//   1. the night draws Sleep and Not yet outside its list, and the list is
//      a flexible box that scrolls in itself;
//   2. the night folds its sections, least needed first (the map learned,
//      their own roads, told at the fire, the broadcast), before the list
//      ever scrolls; what you feel, who left and Before you sleep never fold;
//   3. a folded section opens whole in the list's place, with Fewer;
//   4. a sheet's body gives way before its buttons.
// Run: node scripts/godpath/test-phone-fit.js
'use strict';
const fs = require('fs'), path = require('path');
const K = require('./lib');
const T = K.reporter('test-phone-fit');
const read = (...p) => fs.readFileSync(path.join(K.ROOT, ...p), 'utf8');
const pl = read('src', 'js', 'playloop.js'), plc = read('src', 'css', 'playloop.css'), main = read('src', 'css', 'main.css');
const night = pl.slice(pl.indexOf('  function nightScreen(st) {'), pl.indexOf('  // ---------- wiring ----------'));
T.section('1. the buttons sit outside the list');
T.ok('the night list closes before the foot with Sleep and Not yet', /<div class="pl-night-list">\$\{list\}<\/div>\s*<div class="pl-foot"><button type="button" class="pl-primary" data-pl="sleep">Sleep<\/button><button type="button" class="pl-text" data-pl="night-x">Not yet<\/button><\/div>/.test(night));
// --full is the phone's height, less the not-saved line while that line is up (main.css).
T.ok('a full screen is the phone screen tall, less the not-saved line when it shows', /:root \{ --full: 100dvh;/.test(main) && /body\.has-unsaved \{ --full: calc\(100dvh - var\(--unsaved-h\)\);/.test(main));
T.ok('the night screen is that tall, and its list a flexible scrolling box', /\.pl-night \{ height: var\(--full\); min-height: 0; \}/.test(plc) && /\.pl-night-list \{ flex: 1 1 auto; min-height: 0; overflow-y: auto;/.test(plc));
T.section('2. folding comes first');
T.ok('fold order: the map learned, their own roads, told at the fire, the broadcast', /const NIGHT_FOLD = \['learned', 'roads', 'told', 'cast'\];/.test(pl));
T.ok('the night is fitted after it is drawn', /if \(m === 'night' && !table && !kit && !pack && !market\) \{ try \{ fitNight\(root\); \}/.test(pl));
T.ok('fitNight folds one more section while the list overflows', /if \(list\.scrollHeight <= list\.clientHeight \+ 1\) return;\s*const k = NIGHT_FOLD\.find\(x => nf\.keys\.indexOf\(x\) < 0 && root\.querySelector\(`\.pl-nwrap\[data-nk="\$\{x\}"\]`\)\);\s*if \(!k\) return;\s*nf\.keys\.push\(k\);\s*rerender\(\);/.test(pl));
T.ok('felt lines, who left and Before you sleep are drawn outside the fold', /\$\{warnSec\}\s*\$\{listOpen \? '' : goneSec\}/.test(night) && !/sec\('(felt|gone|warn)'\)/.test(night));
T.section('3. nothing folded is lost');
T.ok('a folded section is a row that opens it, with its count', /data-pl-nopen="\$\{k\}">\$\{esc\(x\.name\)\}\$\{x\.n > 1 \? ` \(\$\{x\.n\}\)` : ''\}<\/button>/.test(night));
T.ok('an opened section is drawn whole, with Fewer', /const list = nOpen && SECS\[nOpen\] \? `\$\{SECS\[nOpen\]\.whole\(\)\}<div class="pl-foot-row"><button type="button" class="pl-text left" data-pl="nfewer">Fewer<\/button>/.test(night));
T.ok('the opened told and learned sections hold every line', /whole: \(\) => toldSec\(told\.length\)/.test(night) && /whole: \(\) => learnSec\(learned\.length\)/.test(night));
T.section('4. a sheet gives way in its body');
T.ok('the sheet body takes the squeeze before the buttons', /\.sheet > \.sheet-body \{ flex-shrink: 1000; \}/.test(main));
T.done();
