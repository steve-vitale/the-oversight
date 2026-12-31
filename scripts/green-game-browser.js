#!/usr/bin/env node
// green-game-browser.js: the green game as a new player gets it, proved in a
// real phone browser with trusted CDP touch (docs/MOBILE-PLAYTEST.md,
// docs/PHONE-FRAME.md). Steve 2026-12-29: "I want the more green look";
// "We agreed on a sketch for a reason" (docs/godpath/STEVE-ANSWERS.md).
//
// Scene "default": a fresh page with no stored choice. The title, the
// opening (story, place, who you are, what you grabbed, a name, waking) and
// the field are reached by touch alone, with swipes where a list is longer
// than the screen. The field must be the green classic field (.field-layout),
// never a play-loop screen (.pl), and the page must not scroll.
//
// Every press is a trusted touch at the control's centre, refused when the
// control is off screen or covered (scripts/lib/phone-touch.js). Screenshots
// and trace.json go to --out. Exit 0 only when every check passes.
//
//   PLAYWRIGHT=<playwright package> [CHROME=<chromium exe>] \
//     node scripts/green-game-browser.js [--out <dir>] [--heights 844,736] [--scenes default]
'use strict';
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'green-game-browser')));
const HEIGHTS = String(arg('heights', '844,736')).split(',').map(Number);
const SCENES = String(arg('scenes', 'default')).split(',');

// A trusted swipe that moves the page (or the scroller under the finger) up
// until sel is fully on screen. The finger rests before lifting (the
// headless shell otherwise drops later taps: docs/MOBILE-PLAYTEST.md).
async function swipeTo(H, sel) {
  const c = await H.page.context().newCDPSession(H.page);
  for (let i = 0; i < 30; i++) {
    const r = await H.page.locator(sel).first().boundingBox();
    if (r && r.y >= 0 && r.y + r.height <= H.height) return;
    const down = !r || r.y + r.height > H.height;
    const y0 = down ? H.height * 0.75 : H.height * 0.3, y1 = down ? H.height * 0.35 : H.height * 0.7;
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: y0 }] });
    for (let k = 1; k <= 8; k++) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 200, y: y0 + (y1 - y0) * k / 8 }] });
    await H.page.waitForTimeout(300);
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await H.page.waitForTimeout(400);
  }
  throw Error('could not swipe to ' + sel);
}

// Through the opening by touch, from the title to the field.
async function opening(H) {
  await H.tap('#b-new');
  await H.shot('1-story');
  await swipeTo(H, '#b-c1'); await H.tap('#b-c1');
  await H.shot('2-place');
  await swipeTo(H, '.origin-pick'); await H.tap('.origin-pick');
  await swipeTo(H, '[data-v]'); await H.shot('3-who'); await H.tap('[data-v]');
  for (let i = 0; i < 5; i++) {
    const sel = '.itempick[data-i][aria-pressed="false"]';
    await swipeTo(H, sel); await H.tap(sel);
  }
  await H.shot('4-grab');
  await swipeTo(H, '#b-go'); await H.tap('#b-go');
  if (await H.has('#b-name-go')) { await swipeTo(H, '#b-name-go'); await H.tap('#b-name-go'); }
  await swipeTo(H, '#b-wake'); await H.shot('5-wake'); await H.tap('#b-wake');
  await H.page.waitForTimeout(1500);
  // The arrival's quest card and the first sheets are answered by touch.
  for (let i = 0; i < 6; i++) {
    if (await H.has("#b-qnext")) { await swipeTo(H, "#b-qnext"); await H.tap("#b-qnext"); continue; }
    if (await H.has('[data-sheetbtn]')) { await H.tap('[data-sheetbtn]'); continue; }
    break;
  }
  await H.page.waitForTimeout(800);
}

// A new run, saved and Continued by touch (prepared and labelled): no stored
// view choice, so the game opens on its default screen.
async function newRun(H, prep, arg) {
  await H.prepare('a new run through genRoster/newGame/depart; saved; Continued by touch', () => {
    localStorage.removeItem('oversight.playloop');
    const G = Scattering.Game;
    G.genRoster('Columbus, Ohio'); G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id); G.depart();
    G.state.worldMonsters = [];
  });
  if (prep) await H.prepare('scene set up', prep, arg);
  const k = await H.page.evaluate(() => { const G = Scattering.Game; if (Scattering.state.save(G.state) !== true) throw Error('save refused'); return G.state.runKey; });
  await H.page.reload();
  await H.page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
  await H.tap('button[data-load="' + k + '"]');
  await H.page.waitForTimeout(1500);
  await H.sheets();
}
const fieldState = H => H.page.evaluate(() => {
  const G = Scattering.Game, s = G.state.scholar, inView = sel => { const e = document.querySelector(sel); if (!e || !e.offsetParent) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), visible: r.top >= 0 && r.bottom <= innerHeight + 0.5 }; };
  return { mx: s.mx, my: s.my, px: G.map.px, py: G.map.py, page: document.documentElement.scrollHeight, inner: innerHeight,
    home: (document.querySelector('[data-home-line] .home-text') || {}).innerText || null,
    board: inView('.ord-gridwrap'), homeRow: inView('[data-home-line]'), message: inView('.ord-narration'), actions: inView('.phone-primary-actions'), menu: inView('.ord-lowermenu'), pad: inView('#dpad'),
    primary: [...document.querySelectorAll('.phone-primary-actions button')].map(b => b.innerText.trim().split('\n')[0]),
    menuBtns: [...document.querySelectorAll('.ord-lowermenu .lm-btn')].map(b => b.innerText.trim()) };
});

const scenes = {
  async default(H) {
    await H.page.evaluate(() => { localStorage.clear(); });
    await H.page.reload();
    await H.page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.dataReady && document.getElementById('b-new'), null, { timeout: 60000 });
    await H.page.waitForTimeout(500);
    const t = await H.page.evaluate(() => ({ stored: localStorage.getItem('oversight.playloop'), enabled: Scattering.PlayLoop.enabled(), title: (document.querySelector('.title') || {}).textContent, color: getComputedStyle(document.querySelector('.title')).color }));
    H.check('a new player has no stored view choice', t.stored === null, t);
    H.check('the play-loop screens are not the default', t.enabled === false, t);
    H.check('the title is the green title', /THE OVERSIGHT/.test(t.title || '') && /rgb\(\s*1[2-9]\d,\s*2[0-5]\d,/.test(t.color), t);
    await H.shot('0-title');
    await opening(H);
    const f = await H.page.evaluate(() => ({
      field: !!document.querySelector('.field-layout'), pl: !!document.querySelector('.pl'), body: document.body.className,
      page: document.documentElement.scrollHeight, inner: innerHeight,
      grid: document.querySelectorAll('.field-layout .detail .cell').length,
      menu: [...document.querySelectorAll('.field-layout .lowermenu .lm-btn')].map(b => b.innerText.trim()),
    }));
    H.check('the field is the green classic field', f.field && !f.pl && !/\bplayloop\b/.test(f.body), f);
    H.check('the field has its tile grid', f.grid >= 49, f.grid);
    H.check('the field fits one phone screen', f.page <= f.inner, f);
    await H.shot('6-field');
  },
  // The classic field shaped toward the sketch: stat strip, map, home line,
  // message and actions under the map, the menu; walked by tapping the map,
  // the pad secondary; every action the field had still reachable.
  async layout(H) {
    await newRun(H);
    let f = await fieldState(H);
    H.check('board, home line, message, actions and menu are on screen in that order',
      f.board && f.homeRow && f.message && f.actions && f.menu && [f.board, f.homeRow, f.message, f.actions, f.menu].every(r => r.visible) &&
      f.board.bottom <= f.homeRow.top + 1 && f.homeRow.bottom <= f.message.top + 1 && f.message.bottom <= f.actions.top + 1 && f.actions.bottom <= f.menu.top + 1, f);
    H.check('the field fits one phone screen', f.page <= f.inner, f);
    const fit = await H.page.evaluate(() => {
      const d = document.querySelector('.ord-gridwrap .detail').getBoundingClientRect(), g = document.querySelector('.ord-gridwrap').getBoundingClientRect();
      const w = document.querySelector('[data-worldinset]'), wr = w && w.getBoundingClientRect();
      const line = document.querySelector('.ord-narration .narr-box .dlg-line'), span = line && (line.querySelector('span.narr') || line);
      const shown = span ? span.firstChild && span.firstChild.textContent !== undefined ? span.childNodes[0].textContent : '' : '';
      const row = document.querySelector('.phone-primary-actions');
      return { gapAbove: Math.round(d.top - (wr ? wr.bottom : g.top)), gapBelow: Math.round(g.bottom - d.bottom), full: span && span.dataset.full, shown, more: !!document.querySelector('[data-msg-more]'), lineH: line && Math.round(line.getBoundingClientRect().height),
        acts: row ? [...row.querySelectorAll('button')].map(b => b.innerText.trim().split('\n')[0]) : [] };
    });
    H.check('the detail grid fills the board: no empty band above or below it', fit.gapAbove <= 6 && fit.gapBelow <= 2, fit);
    H.check('the message shows whole sentences: the full text, or its first sentences with the rest in Messages', fit.full && (fit.shown === fit.full || (fit.more && fit.full.startsWith(fit.shown) && /[.!?…]["'”’)\]]*$/.test(fit.shown))), fit);
    H.check('the actions show under the map, not all behind Actions', fit.acts.length >= 1 && !(fit.acts.length === 1 && /^Actions/.test(fit.acts[0])), fit);
    H.check('the home line says how Haven stands', /Haven/.test(f.home || '') && /people/.test(f.home || ''), f.home);
    H.check('the walk pad is secondary: put away until asked for', !f.pad, f.pad);
    H.check('the lower menu keeps Pack, You, Place, Messages, Menu', ['Pack', 'You', 'Place', 'Messages', 'Menu'].every(w => f.menuBtns.some(b => b.includes(w))), f.menuBtns);
    await H.shot('1-field');
    // Tap a walkable tile two steps off: the map walks there.
    const target = await H.page.evaluate(() => {
      const G = Scattering.Game, s = G.state.scholar, d = G.genDetail(G.map.px, G.map.py);
      for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [2, 2], [-2, -2], [2, -2], [-2, 2]]) {
        const x = s.mx + dx, y = s.my + dy, c = d[y] && d[y][x];
        const vp = G.state.village && G.state.village.positions, busy = vp && Object.values(vp).some(p => p.mx === x && p.my === y);
        if (c && !G.cellProps(c).blocks && !busy) return { x, y };
      }
      return null;
    });
    H.check('a walkable tile two steps off exists', !!target, target);
    if (target) {
      await H.tap(`.ord-gridwrap .cell[data-cx="${target.x}"][data-cy="${target.y}"]`);
      await H.page.waitForTimeout(1500);
      f = await fieldState(H);
      H.check('tapping a tile on the map walks there', f.mx === target.x && f.my === target.y, { target, at: [f.mx, f.my] });
      await H.shot('2-walked');
    }
    // The pad, asked for from the home line, steps; its – puts it away.
    await H.tap('[data-padtoggle]');
    f = await fieldState(H);
    H.check('the 🧭 on the home line lays the pad over the board', f.pad && f.pad.visible && f.pad.bottom <= f.board.bottom + 1, f.pad);
    await H.shot('3-pad');
    const before = [f.mx, f.my];
    const dir = await H.page.evaluate(() => { const G = Scattering.Game, s = G.state.scholar, d = G.genDetail(G.map.px, G.map.py); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = d[s.my + dy] && d[s.my + dy][s.mx + dx]; if (c && !G.cellProps(c).blocks) return { dx, dy }; } return null; });
    if (dir) {
      await H.tap(`.dpbtn[data-dx="${dir.dx}"][data-dy="${dir.dy}"]`);
      await H.page.waitForTimeout(1200);
      f = await fieldState(H);
      H.check('the pad still steps', f.mx === before[0] + dir.dx && f.my === before[1] + dir.dy, { before, dir, at: [f.mx, f.my] });
    }
    if (await H.has('#dp-min')) await H.tap('#dp-min'); else await H.tap('[data-padtoggle]');
    f = await fieldState(H);
    H.check('the pad goes away again', !f.pad, f.pad);
    // Every action the field had is still reached: the primary row and Actions.
    if (await H.has('.phone-primary-actions [data-field-panel="actions"]')) {
      await H.tap('.phone-primary-actions [data-field-panel="actions"]');
      const n = await H.page.evaluate(() => document.querySelectorAll('.field-workspace:not([hidden]) .field-tool-content:not([hidden]) button').length);
      H.check('Actions opens the rest of the field\'s actions over the board', n > 0, n);
      await H.shot('4-actions');
      await H.tap('[data-field-close]');
    }
    await H.tap('[data-field-panel="menu"]');
    await H.shot('5-menu');
    const m = await H.page.evaluate(() => [...document.querySelectorAll('.field-workspace:not([hidden]) .field-tool-content:not([hidden]) button')].map(b => b.innerText.trim()));
    H.check('Menu keeps Sleep, Wait and Map', ['Sleep', 'Wait', 'Map'].every(w => m.some(b => b.includes(w))), m);
    await H.tap('[data-field-close]');
  },
  // The world map beside the detail grid: the world around you in the
  // board's corner, the same fog as the world map; a tap opens it.
  async inset(H) {
    await newRun(H);
    const read = () => H.page.evaluate(() => {
      const b = document.querySelector('[data-worldinset]'), g = document.querySelector('.ord-gridwrap');
      if (!b) return null;
      const r = b.getBoundingClientRect(), gr = g.getBoundingClientRect(), cells = [...b.querySelectorAll('.wi-cell')];
      const d = document.querySelector('.ord-gridwrap .detail').getBoundingClientRect();
      return { inBoard: r.bottom <= d.top + 1 && r.top >= 0, covers: !(r.bottom <= d.top + 1 || r.top >= d.bottom - 1), n: cells.length,
        you: cells.findIndex(c => c.classList.contains('wi-you')), haven: cells.map((c, i) => c.classList.contains('wi-haven') ? i : -1).filter(i => i >= 0), fog: cells.filter(c => c.classList.contains('wi-fog')).length };
    });
    let w = await read();
    H.check('the world map sits in its own band above the detail grid, covering none of it', w && w.inBoard && !w.covers && w.n === 25 && w.you === 12, w);
    H.check('at Haven, Haven is the tile you stand on', w && w.haven.length === 1 && w.haven[0] === 12, w);
    H.check('unseen ground is fog', w && w.fog > 0, w);
    await H.shot('1-at-haven');
    await H.tap('[data-worldinset]');
    const open = await H.page.evaluate(() => { const o = document.getElementById('mapoverlay'); return !!o && !o.classList.contains('hidden') && o.querySelectorAll('.tile').length; });
    H.check('a tap on the inset opens the world map', open > 0, open);
    await H.shot('2-world-map');
    await H.tap('#mapoverlay-x');
    await H.prepare('one world tile off Haven by travelTo', () => { const G = Scattering.Game; const x = G.map.px, y = G.map.py; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { G.travelTo(x + dx, y + dy); if (G.map.px !== x || G.map.py !== y) break; } Scattering.ui.rerender(); });
    await H.sheets();
    w = await read();
    H.check('away, you stay at the centre and Haven is one tile off', w && w.you === 12 && w.haven.length === 1 && [7, 11, 13, 17].includes(w.haven[0]), w);
    const f = await fieldState(H);
    H.check('away, the field still fits one phone screen', f.page <= f.inner, f);
    await H.shot('3-away');
  },
  // Other parties' trips: markers on the inset and the world map.
  async trips(H) {
    await newRun(H, () => {
      const G = Scattering.Game, v = G.state.village, hx = v.px ?? 4, hy = v.py ?? 4;
      const vid = v.roster.find(id => id !== G.villagerId && !(G.getPerson(id) || {}).dead);
      G.startExpedition(vid, hx, hy, false, { tx: Math.min(8, hx + 2), ty: hy, duration: 12 });
      const n = G.npcNode(vid); (G.state.scholar.seenTiles = G.state.scholar.seenTiles || {})[n.nx + ',' + n.ny] = { k: 'v' };
    });
    const read = () => H.page.evaluate(() => {
      const G = Scattering.Game, m = G.tripMarkers(), cell = document.querySelector('[data-worldinset] .wi-trip');
      return { game: m.map(k => ({ name: k.name, nx: k.nx, ny: k.ny, seen: k.seen })), inset: cell && cell.dataset.trip, map: [...document.querySelectorAll('#mapoverlay .map-trip')].map(e => e.dataset.trip) };
    });
    let r = await read();
    H.check('a person out on a trip is marked on the inset, on seen ground', r.game.length === 1 && r.game[0].seen && r.inset === r.game[0].name, r);
    const f = await fieldState(H);
    H.check('the field with a trip marker fits one phone screen', f.page <= f.inner, f);
    await H.shot('1-inset');
    await H.tap('[data-worldinset]');
    await H.page.waitForTimeout(300);
    r = await read();
    H.check('the world map shows the walker where they are', r.map.length === 1 && r.map[0] === r.game[0].name, r);
    await H.shot('2-world-map');
    await H.tap('#mapoverlay-x');
  },
  // Building your party at Haven: the people list, then a real conversation.
  async people(H) {
    await newRun(H, () => {
      const G = Scattering.Game, v = G.state.village, s = G.state.scholar;
      G.state.systemArrived = true; G.state.systemAnimationShown = true; v.partyUnlocked = true; s.codexUnlocked = true;
      try { if (G.discover) G.discover('party'); } catch (e) { console.warn('discover', e); }
      const vid = v.roster.find(id => id !== G.villagerId && !(G.getPerson(id) || {}).dead);
      v.trust[vid] = 60; localStorage.setItem('green.peopleVid', vid);
    });
    await H.tap('[data-open-people]');
    await H.page.waitForTimeout(300);
    const read = () => H.page.evaluate(() => {
      const G = Scattering.Game, h = G.partyCandidates(), vid = localStorage.getItem('green.peopleVid');
      const row = document.querySelector(`[data-person-row="${vid}"]`);
      return { rows: document.querySelectorAll('.people-row').length, people: h.people.length, ready: row && row.dataset.ready, game: (h.people.find(p => p.vid === vid) || {}).ready,
        talk: !!document.querySelector(`[data-people-talk="${vid}"]`), text: row && row.innerText, inParty: G.inParty(vid), digits: /\b\d+\b/.test(([...document.querySelectorAll('.people-row .small')].map(e => e.innerText).join(' '))) };
    });
    let r = await read();
    H.check('at Haven, the people list shows everyone', r.rows === r.people && r.rows > 0, r);
    H.check('a trusted person can be asked, and has a Talk button', r.ready === 'ask' && r.game === 'ask' && r.talk, r);
    H.check('trust shows as words, never a number', !r.digits, r);
    await H.shot('1-everyone');
    await H.tap(`[data-people-talk="${await H.page.evaluate(() => localStorage.getItem('green.peopleVid'))}"]`);
    await H.page.waitForTimeout(400);
    await H.shot('2-their-card');
    const card = await H.page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent).map(b => b.innerText.trim()).filter(Boolean));
    H.check('Talk opens their card', card.length > 0, card);
    await H.tap('[data-act="talk"]');
    await H.page.waitForTimeout(800);
    // Through the opening beats to the replies, then page to the ask.
    let found = false;
    for (let i = 0; i < 14 && !found; i++) {
      if (await H.has('button[data-cid="invite_party"], button[data-cid="dlg:invite"]')) { found = true; break; }
      if (await H.has('#dlg-next')) await H.tap('#dlg-next');
      else if (await H.has('.phone-primary-actions button[data-cid^="ans:"]')) await H.tap('.phone-primary-actions button[data-cid^="ans:"]');
      else if (await H.has('[data-reply-page]')) await H.tap('[data-reply-page]');
      else break;
      await H.page.waitForTimeout(500);
    }
    if (!found) console.log('REPLIES', JSON.stringify(await H.page.evaluate(() => [...document.querySelectorAll('.phone-primary-actions button, [data-cid]')].map(b => (b.dataset.cid || '') + ':' + b.innerText.trim() + ':' + b.className))));
    H.check('in the conversation, you can ask them to travel with you', found, found);
    await H.shot('3-the-ask');
    if (found) {
      await H.tap('button[data-cid="invite_party"], button[data-cid="dlg:invite"]');
      await H.page.waitForTimeout(1200);
      for (let i = 0; i < 6 && await H.has('#dlg-next'); i++) { await H.tap('#dlg-next'); await H.page.waitForTimeout(400); }
      const after = await H.page.evaluate(() => { const G = Scattering.Game, vid = localStorage.getItem('green.peopleVid'); return { inParty: G.inParty(vid), ready: (G.partyCandidates().people.find(p => p.vid === vid) || {}).ready }; });
      H.check('their answer is the conversation\'s own, and the list agrees with it', after.inParty ? after.ready === 'party' : after.ready === 'ask', after);
      await H.shot('4-answer');
      if (after.inParty) {
        await H.tap('[data-open-people]');
        await H.page.waitForTimeout(300);
        const row = await H.page.evaluate(() => { const r = document.querySelector('[data-person-row="' + localStorage.getItem('green.peopleVid') + '"]'); return r && { where: r.dataset.where, ready: r.dataset.ready, text: r.innerText }; });
        H.check('back in the list they are with you, in your party', row && row.where === 'with_you' && row.ready === 'party', row);
        await H.shot('5-with-you');
      }
    }
  },
  // Haven both ways: on the map, and in its own view from anywhere.
  async haven(H) {
    await newRun(H, () => {
      const G = Scattering.Game, v = G.state.village, hx = v.px ?? 4, hy = v.py ?? 4;
      const vid = v.roster.find(id => id !== G.villagerId && !(G.getPerson(id) || {}).dead);
      G.startExpedition(vid, hx, hy, false, { tx: Math.min(8, hx + 2), ty: hy, duration: 12 });
    });
    const card = () => H.page.evaluate(() => { const q = s => (document.querySelector(s) || {}).innerText || null, h = Scattering.Game.havenView();
      return { where: q('[data-haven-where]'), people: q('[data-haven-people]'), food: q('[data-haven-food]'), trips: document.querySelectorAll('[data-haven-trip]').length, game: h };
    });
    await H.tap('[data-open-haven]');
    await H.page.waitForTimeout(300);
    let c = await card();
    H.check('at Haven, the ⌂ opens Haven\'s own view: here, its people and stores', /You are here/.test(c.where || '') && c.people && c.people.startsWith(c.game.people.home + ' home') && /Food|feed|No food/.test(c.food || ''), c);
    H.check('the one out on a trip is named', c.trips === 1 && c.game.trips.length === 1, c);
    let f = await fieldState(H);
    H.check('the Haven view fits one phone screen', f.page <= f.inner, f);
    await H.shot('1-haven-view');
    await H.tap('[data-haven-place]');
    await H.page.waitForTimeout(500);
    const place = await H.page.evaluate(() => /HAVEN/.test(document.body.innerText));
    H.check('at Haven, its full panel is a tap away', place, place);
    await H.shot('2-haven-panel');
    await H.prepare('one world tile off Haven by travelTo', () => { const G = Scattering.Game; const x = G.map.px, y = G.map.py; for (const [dx, dy] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) { G.travelTo(x + dx, y + dy); if (G.map.px !== x || G.map.py !== y) break; } Scattering.ui.rerender(); });
    await H.sheets();
    await H.tap('[data-open-haven]');
    await H.page.waitForTimeout(300);
    c = await card();
    H.check('away, the ⌂ still opens Haven, with the way back', c.where && /away/.test(c.where) && c.where.includes(c.game.arrow) && !c.game.atHaven, c);
    f = await fieldState(H);
    H.check('away, the Haven view fits one phone screen', f.page <= f.inner, f);
    await H.shot('3-haven-from-away');
    await H.tap('[data-x]');
    const inset = await H.page.evaluate(() => [...document.querySelectorAll('[data-worldinset] .wi-haven')].length);
    H.check('and on the map Haven is its tile beside you', inset === 1, inset);
  },
  // Trip range: at Haven the home line says how far out and back you reach on
  // what you carry, and the world map dims the ground past it.
  async reach(H) {
    await newRun(H, () => { const s = Scattering.Game.state.scholar; s.dayTicks = 0; s.inventory = []; s.water = []; s.kcal = 2200; s.hydration = 100; });
    // Tile polish 2026-12-31: the line says how far out you can go and be
    // home by dark (tripReach byDark); the world map keeps the food reach.
    const read = () => H.page.evaluate(() => { const e = document.querySelector('[data-home-line] [data-reach]'); const tr = Scattering.Game.tripReach(); return { shown: e ? +e.dataset.reach : null, text: (document.querySelector('[data-home-line]') || {}).innerText, game: tr.byDark, food: tr.tiles }; });
    let a = await read();
    H.check('at Haven the home line says how far out you can go and be home by dark', a.shown === a.game && a.game >= 1 && /be home by dark/.test(a.text), a);
    let f = await fieldState(H);
    H.check('the reach line still fits one phone screen', f.page <= f.inner && f.homeRow && f.homeRow.visible, f);
    await H.shot('1-belly-only');
    await H.prepare('late in the day on the same belly', () => { const G = Scattering.Game, s = G.state.scholar; s.dayTicks = 400; G.dayPart = Math.floor(400 / G.TIME.TICKS_PER_PART); Scattering.ui.rerender(); });
    await H.sheets();
    const late = await read();
    H.check('late in the day the line says the trip reaches less far', late.shown === late.game && late.shown < a.shown, { a, late });
    await H.tap('[data-worldinset]');
    const m = await H.page.evaluate(() => { const o = document.getElementById('mapoverlay'), G = Scattering.Game, v = G.state.village, hx = v.px ?? 4, hy = v.py ?? 4, r = G.tripReach().tiles;
      const tiles = [...o.querySelectorAll('.tile[data-x]')]; const wrong = tiles.filter(el => (Math.abs(+el.dataset.x - hx) + Math.abs(+el.dataset.y - hy) > r) !== el.classList.contains('beyond-reach')).length;
      return { n: tiles.length, beyond: o.querySelectorAll('.beyond-reach').length, wrong, head: (o.querySelector('[data-map-reach]') || {}).innerText }; });
    H.check('the world map dims exactly the ground past the reach and names it', m.n > 0 && m.wrong === 0 && m.beyond > 0 && m.head === String(late.food), m);
    await H.shot('2-late-world-map');
    await H.tap('#mapoverlay-x');
    await H.prepare('back at dawn, carrying 6000 kcal of smoked meat and two litres', () => { const G = Scattering.Game, s = G.state.scholar; s.dayTicks = 0; G.dayPart = 0; s.inventory = [{ name: 'Smoked meat', kcalEach: 500, units: 12, edible: true }]; s.water = [{ liters: 1 }, { liters: 1 }]; Scattering.ui.rerender(); });
    await H.sheets();
    const fed = await read();
    H.check('carrying food and water, the trip with nights out reaches further, and the line still says the reach by dark', fed.shown === fed.game && fed.food > a.food, { a, fed });
    await H.shot('3-carrying');
  },
  // Can I get home: the home line weighs what you carry against the walk back.
  async home(H) {
    const out = () => { const G = Scattering.Game; for (let i = 0; i < 2; i++) { const x = G.map.px, y = G.map.py; for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { G.travelTo(x + dx, y + dy); if (G.map.px !== x || G.map.py !== y) break; } } G.state.scholar.dayTicks = 64; G.dayPart = 0; };
    await newRun(H, out);
    const line = () => H.page.evaluate(() => { const e = document.querySelector('[data-home-line]'), v = e && e.querySelector('[data-home-verdict]'), r = Scattering.Game.homeReach();
      return { text: e && e.innerText, verdict: v && v.dataset.homeVerdict, game: r.verdict, legs: r.legs, nights: r.nights }; });
    let l = await line();
    H.check('two tiles out in the morning, the home line says you can get home', l.verdict === 'enough' && l.game === 'enough' && /Enough to get home/.test(l.text) && l.legs >= 1, l);
    let f = await fieldState(H);
    H.check('the home line and the board fit one phone screen', f.page <= f.inner && f.homeRow && f.homeRow.visible && f.board && f.board.visible, f);
    await H.shot('1-enough');
    await H.prepare('late in the day, pack and bottles emptied, a thin belly', () => { const G = Scattering.Game, s = G.state.scholar; s.dayTicks = 500; G.dayPart = Math.floor(500 / G.TIME.TICKS_PER_PART); s.inventory = []; s.water = []; s.kcal = 200; s.hydration = 10; Scattering.ui.rerender(); });
    await H.sheets();
    l = await line();
    H.check('setting out at dusk with nothing carried, the line says not enough and counts the night', l.verdict === 'short' && l.game === 'short' && l.nights >= 1 && /Not enough to get home/.test(l.text) && /night/.test(l.text), l);
    f = await fieldState(H);
    H.check('the short line still fits one phone screen', f.page <= f.inner && f.homeRow && f.homeRow.visible, f);
    await H.shot('2-short');
  },
};

(async () => {
  const run = await P.open({ out: OUT, seed: Number(arg('seed', '4242')) });
  for (const h of HEIGHTS) for (const s of SCENES) await run.session(h, s, scenes[s]);
  await run.close('green-game-browser');
})();
