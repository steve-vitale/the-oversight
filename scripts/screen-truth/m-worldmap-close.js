'use strict';
// The world map's close button is a button, not a box (ROADMAP known issue:
// "the close button sits in an oversized empty bordered box"). The world
// map overlay lives on the classic field screen, reached by touch through
// the play loop's own menu (More, Classic view); Place shows the compass,
// and the compass opens the map.
const { SCENES } = require('../screen-truth-check');
SCENES['m-worldmap-close'] = async (P, ok) => {
  await P.tap('[data-pl="menu"]');
  await P.tap('[data-pl-menu="classic"]');
  await P.sheets();
  await P.tap('button', 'Place');
  await P.page.waitForSelector('#compass', { state: 'visible', timeout: 15000 });
  await P.tap('#compass');
  await P.page.waitForSelector('#mapoverlay:not(.hidden) #mapoverlay-x', { timeout: 6000 });
  const m = await P.page.evaluate(() => {
    const x = document.querySelector('#mapoverlay-x'), head = document.querySelector('.mapoverlay-head'), title = head.querySelector('span');
    const b = x.getBoundingClientRect(), h = head.getBoundingClientRect(), t = title.getBoundingClientRect();
    const info = document.querySelector('#mapoverlay .map-info'), ib = info ? info.getBoundingClientRect() : null;
    return { w: Math.round(b.width), hgt: Math.round(b.height), headH: Math.round(h.height), sameRow: Math.abs((t.top + t.bottom) / 2 - (b.top + b.bottom) / 2) < 4,
      emptyInfo: !!info && !info.textContent.trim(), infoH: ib ? Math.round(ib.height) : 0 };
  });
  await P.shot('m-worldmap-close');
  ok('the close button is a 44px square touch target', m.w >= 44 && m.w <= 48 && m.hgt >= 44 && m.hgt <= 48, m);
  ok('it sits on the title\'s row, and the row is no taller than the button', m.sameRow && m.headH <= 48, m);
  ok('no empty framed bar under the map before a place is tapped', !m.emptyInfo || m.infoH === 0, m);
  await P.tap('#mapoverlay-x');
  ok('the close button closes the map', await P.page.evaluate(() => document.querySelector('#mapoverlay').classList.contains('hidden')));
};
