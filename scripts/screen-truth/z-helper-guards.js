'use strict';
// The touch helper's guards (w11 2026-12-25). P.tap swipes inside a panel
// when its target is clipped there (m-worldmap-close: the compass sat under
// the Place panel's scroll edge when the row above wrapped), but that must
// never hide a real fault: a target covered by something else, or clipped in
// a panel that cannot scroll to it, still fails. Prepared scene (labelled):
// four fixtures drawn over the day's screen.
const { SCENES } = require('../screen-truth-check');
SCENES['z-helper-guards'] = async (P, ok) => {
  await P.page.evaluate(() => {
    const add = (html) => { const d = document.createElement('div'); d.innerHTML = html; document.body.appendChild(d.firstElementChild); };
    add('<div id="tg-cov-wrap" style="position:fixed;left:20px;top:560px;width:120px;height:50px;z-index:99990"><button id="tg-covered" style="width:120px;height:50px">covered</button><div style="position:absolute;inset:0;background:#400;z-index:2"></div></div>');
    add('<div id="tg-hid-wrap" style="position:fixed;left:20px;top:300px;width:150px;height:60px;overflow:hidden;z-index:99990;background:#222"><div style="height:200px"></div><button id="tg-hidden" style="width:120px;height:44px">hidden</button></div>');
    add('<div id="tg-scr-wrap" style="position:fixed;left:200px;top:300px;width:150px;height:80px;overflow-y:auto;z-index:99990;background:#222;touch-action:pan-y"><div style="height:240px"></div><button id="tg-scroll" style="width:120px;height:44px" onclick="window.__tgClicked=1">scroll</button><div style="height:40px"></div></div>');
    // Its centre falls just under the panel, where only the page behind shows.
    add('<div id="tg-gap-wrap" style="position:fixed;left:200px;top:400px;width:150px;height:130px;z-index:99990;background:#333"><div style="height:80px;overflow-y:auto;background:#222;touch-action:pan-y"><div style="height:70px"></div><button id="tg-gap" style="width:120px;height:44px" onclick="window.__tgGap=1">gap</button><div style="height:40px"></div></div></div>');
  });
  let e1 = null; try { await P.tap('#tg-covered'); } catch (e) { e1 = e.message; }
  ok('a target covered by something else still fails', /covered/.test(e1 || ''), e1);
  let e2 = null; try { await P.tap('#tg-hidden'); } catch (e) { e2 = e.message; }
  ok('a target clipped in a panel that cannot scroll still fails', /cannot scroll/.test(e2 || ''), e2);
  let e3 = null; try { await P.tap('#tg-scroll'); } catch (e) { e3 = e.message; }
  const clicked = await P.page.evaluate(() => !!window.__tgClicked);
  ok('a target clipped in a scrolling panel is reached by a swipe there, then pressed', !e3 && clicked, e3);
  ok('and that swipe is logged', P.panelSwipes.includes('#tg-scroll'), P.panelSwipes);
  let e4 = null; try { await P.tap('#tg-gap'); } catch (e) { e4 = e.message; }
  ok('a target whose centre lies in the gap under its panel is swiped to, not touched through the gap', !e4 && await P.page.evaluate(() => !!window.__tgGap), e4);
  // The log is for the game's own scenes; the fixture's swipe is not one.
  P.panelSwipes.length = 0;
};
