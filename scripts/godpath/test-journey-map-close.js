// test-journey-map-close: the world map's close button is a 44px square,
// not a .btn bar or a tall framed box, and an empty info bar does not sit
// under the map before a place is tapped (ROADMAP known issue, presentation
// B tokens). The browser proof measures it on the phone by touch
// (scripts/screen-truth/m-worldmap-close.js); this holds the rules, for
// mutation. Run: node scripts/godpath/test-journey-map-close.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-journey-map-close');
const main = K.readSrc('src/css/main.css'), app = K.readSrc('src/js/app.js');
T.ok('the close button is the map head\'s only button', /<div class="mapoverlay-head"><span>[^`]*<\/span><button class="btn sm ghost" id="mapoverlay-x"/.test(app));
T.ok('outside the field layout it is a 44px square with no .btn padding or margin',
  /\.mapoverlay-head button \{ flex: 0 0 44px; width: 44px; height: 44px; min-height: 44px; margin: 0; padding: 0;/.test(main));
T.ok('in the field layout too', /\.field-layout \.mapoverlay-head button \{ flex:0 0 44px; width:44px; height:44px; min-height:44px; margin:0; padding:0; \}/.test(main));
T.ok('an empty info bar is not drawn', /\.map-info:empty \{ display: none; \}/.test(main));
T.done();
