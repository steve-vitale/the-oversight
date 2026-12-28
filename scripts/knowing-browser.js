#!/usr/bin/env node
// knowing-browser.js: the knowing lane's play-loop gaps pressed on a phone
// page with trusted touch (goal lane "knowing", 2026-12-28). One scene per
// gap; what is set up by script is labelled "prepared" in the trace, every
// press is real.
//
//   PLAYWRIGHT=<pkg> [CHROME=<exe>] node scripts/knowing-browser.js [--out dir] [--scene name] [--heights 736,844] [--seed n]
'use strict';
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : d; };
const HEIGHTS = String(arg('heights', '736,844')).split(',').map(Number);
const only = arg('scene', '');

const SCENES = {
  // C3: what you notice at a place (perceive.js), in the lesson's line.
  async noticed(H) {
    await H.newRun();
    await H.tap('[data-pl="setout"]');
    await H.sheets();
    H.check('out at a place', await H.has('.pl-place'));
    await H.prepare('a tree beside the bearer, nobody else near', () => {
      const G = Scattering.Game, s = G.state.scholar;
      const grid = Array.from({ length: 9 }, () => Array(9).fill('grass'));
      grid[3][3] = 'bigtree';
      G.genDetail = () => grid;
      s.mx = 4; s.my = 4; s.animal = null; G.state.village.positions = {};
    });
    await H.redraw();
    const q = await H.text('.pl-taught') || '';
    H.check('the place says what you notice', /A mature /.test(q), q);
    await H.fits('the place'); await H.shot('place');
  },
  // C12: who you are now, after a death (villager-roster.js wake card).
  async wake(H) {
    await H.newRun();
    await H.prepare('the bearer dies (playerDeath)', () => { Scattering.Game.playerDeath('a test fall'); });
    await H.redraw();
    H.check('the death is told first', await H.has('[data-pl="fallen"]'));
    await H.shot('fallen');
    await H.tap('[data-pl="fallen"]');
    const t = await H.text('.pl-wake') || '';
    H.check('carrying on shows who you are now', /Who you are now/.test(t) && /Gone with/.test(t), t);
    const clip = await H.page.evaluate(() => { const b = document.querySelector('.pl-wake .pl-body'); return b ? { scroll: b.scrollHeight, client: b.clientHeight } : null; });
    H.check('the whole card is read without scrolling it', clip && clip.scroll <= clip.client + 1, clip);
    await H.fits('who you are now'); await H.page.waitForTimeout(2500); await H.shot('wake');
    await H.tap('[data-pl="wake"]');
    H.check('"I am ... now" closes it for good', !(await H.has('.pl-wake')) && await H.page.evaluate(() => !Scattering.Game.pendingWakeCard()));
    await H.shot('after');
  },
  // C12/C5: someone you share no words with, at Haven's fire.
  async nowords(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, h = G.favorHomePoint();
      G.map.px = h.x; G.map.py = h.y; s.insideHaven = true; G.dayPart = 0; s.kcal = 1500;
    });
    const vid = await H.prepare('the first person at the fire shares no words with you (commLevel)', () => {
      const G = Scattering.Game, id = G.havenPeople()[0].vid, real = G.commLevel;
      G.commLevel = function (v) { return v === id ? { level: 'none' } : real.apply(this, arguments); };
      return id;
    });
    await H.tap('[data-pl="stay"]'); await H.sheets();
    for (let i = 0; i < 8 && await H.has('[data-plh-later]'); i++) await H.tap('[data-plh-later]');
    await H.tap('[data-pl-line="people"]');
    await H.tap(`[data-plh-person="${vid}"]`);
    const card = await H.text('.pl') || '';
    H.check('their card offers a way without words', /Without words/.test(card), card);
    await H.fits('their card'); await H.shot('card');
    await H.tap('[data-plh-do="nowords"]');
    const opts = await H.text('.pl') || '';
    H.check('behind it: read them, a gesture, a drawing', /Read them/.test(opts) && /Gesture/.test(opts) && /Draw in the dirt/.test(opts), opts);
    await H.fits('the choices'); await H.shot('choices');
    await H.tap('[data-plh-do="gesture"]');
    H.check('Gesture opens the five', /Wave hello/.test(await H.text('.pl') || ''));
    await H.fits('the gestures'); await H.shot('gestures');
    await H.tap('[data-plh-do="gesture"][data-arg="friendly"]');
    const after = await H.text('.pl') || '';
    H.check('the wave is answered on the card', /wave/i.test(after), after);
    await H.shot('waved');
  },
  // C3/C5: what you know of someone (journal.js journalPersonHTML), from their card.
  async know(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, h = G.favorHomePoint();
      G.map.px = h.x; G.map.py = h.y; s.insideHaven = true; G.dayPart = 0;
    });
    const vid = await H.prepare('you have learned the first person\'s name and work by talk (journalLearn)', () => {
      const G = Scattering.Game, id = G.havenPeople()[0].vid, v = G.data.villagers.find(x => x.id === id);
      G.journalLearn(id, 'name', String(v.name).split(' ')[0], { how: 'told' }); G.journalLearn(id, 'occupation', v.formerOccupation, { sure: true }); G.checkPersonLevel(id);
      return id;
    });
    await H.tap('[data-pl="stay"]'); await H.sheets();
    for (let i = 0; i < 8 && await H.has('[data-plh-later]'); i++) await H.tap('[data-plh-later]');
    await H.tap('[data-pl-line="people"]');
    await H.tap(`[data-plh-person="${vid}"]`);
    await H.fits('their card');
    { const brow = await H.text('.pl-person .pl-eyebrow') || ''; const o = await H.page.evaluate(id => Scattering.Game.data.villagers.find(x => x.id === id).formerOccupation, vid);
      H.check('their card names their work beside their name, once known', brow.toLowerCase().includes(String(o).toLowerCase()), brow); }
    await H.shot('card');
    await H.tap('[data-plh="know"]');
    const t = await H.text('.pl-know') || '';
    const occ = await H.page.evaluate(id => Scattering.Game.data.villagers.find(x => x.id === id).formerOccupation, vid);
    H.check('their page says what you learned', t.includes(occ) && /Chapter/.test(t), t);
    { const pg = await H.text('.pl-know') || ''; H.check('the page asks an unknown once', !/\?\s*\?/.test(pg), pg.slice(0, 200)); }
    await H.fits('their page'); await H.shot('page');
    await H.tap('[data-plh="back"]');
    H.check('Back returns to their card', await H.has('[data-plh="know"]'));
  },
  // C12: the villager roster from the menu's People, as a sheet.
  async roster(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, h = G.favorHomePoint();
      G.map.px = h.x; G.map.py = h.y; s.insideHaven = true; G.dayPart = 0;
      G.state.systemArrived = true; G.takeRosterSnapshot('arrival');
    });
    await H.tap('[data-pl="menu"]');
    await H.tap('[data-pl-menu="people"]');
    const t = await H.text('.pl-roster') || '';
    H.check('People opens the roster over the day', t.length > 80 && await H.page.evaluate(() => !Scattering.PlayLoop.ui.classic), t.slice(0, 300));
    await H.shot('roster');
    await H.tap('.pl-roster [data-pl="menu-x"]');
    H.check('Close returns to the day', !(await H.has('.pl-roster')));
  },
  // The classic codex still draws everyone's page (journalPersonHTML moved there from app.js).
  async classiccodex(H) {
    await H.newRun();
    await H.prepare('one person\'s work learned (journalLearn)', () => { const G = Scattering.Game, id = G.havenPeople()[0].vid, v = G.data.villagers.find(x => x.id === id); G.journalLearn(id, 'occupation', v.formerOccupation, { sure: true }); });
    await H.tap('[data-pl="menu"]');
    await H.tap('[data-pl-menu="codex"]');
    await H.page.waitForTimeout(800);
    const t = await H.page.evaluate(() => document.body.innerText);
    const occ = await H.page.evaluate(() => { const G = Scattering.Game, id = G.havenPeople()[0].vid; return G.data.villagers.find(x => x.id === id).formerOccupation; });
    H.check('the classic codex lists people with what you learned', /PEOPLE/.test(t) && t.includes(occ), t.slice(0, 200));
    { const jo = await H.page.evaluate(() => { const j = Scattering.Game.journalOpening(); return j && j.line; }); H.check('the codex opens with the journal\'s line (journalOpening)', !jo || t.includes(jo), String(jo)); }
    await H.shot('codex');
  },
  // C12: the fallen, the village's memorial roll, at the evening fire.
  async fallen(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, h = G.favorHomePoint();
      G.map.px = h.x; G.map.py = h.y; s.insideHaven = true; G.dayPart = 0;
      G.hurtVillager(G.state.village.roster.find(id => id !== G.villagerId), 999, 'a test fall');
    });
    await H.tap('[data-pl="stay"]'); await H.sheets();
    for (let i = 0; i < 8 && await H.has('[data-plh-later]'); i++) await H.tap('[data-plh-later]');
    const lines = await H.page.evaluate(() => [...document.querySelectorAll('[data-pl-line]')].map(b => b.dataset.plLine));
    // Its list scrolls: swipe it up by touch.
    const c = await H.page.context().newCDPSession(H.page);
    const swipe = async () => { await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: H.height - 200 }] }); for (let k = 1; k <= 6; k++) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 200, y: H.height - 200 - k * 50 }] }); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await H.page.waitForTimeout(400); };
    const inView = () => H.page.evaluate(() => { const b = document.querySelector('[data-plh-gather="fallen"]'); if (!b) return false; const r = b.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return r.top >= 0 && r.bottom <= innerHeight && (at === b || b.contains(at)); });
    // Haven's own rows sit under its people (playloop.js: peoplePanel(roads, fl.haven.fire)).
    await H.tap('[data-pl-line="people"]');
    for (let k = 0; k < 8 && !(await inView()); k++) await swipe();
    H.check('the fire offers The fallen', await H.has('[data-plh-gather="fallen"]'), lines);
    await H.shot('row');
    await H.tap('[data-plh-gather="fallen"]');
    const t = await H.text('.pl-fallen-roll') || '';
    H.check('it opens the roll with the name', /THE FALLEN/i.test(t) && /day \d+/.test(t), t);
    await H.fits('the roll'); await H.shot('roll');
    await H.tap('[data-plh="fallen-back"]');
    H.check('Back closes it', !(await H.has('.pl-fallen-roll')));
  },
  // C12: Haven's growth meter (havenGrowthMeter) in the Stores line.
  async growth(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, h = G.favorHomePoint();
      G.map.px = h.x; G.map.py = h.y; s.insideHaven = true; G.dayPart = 0;
    });
    await H.tap('[data-pl="stay"]'); await H.sheets();
    for (let i = 0; i < 8 && await H.has('[data-plh-later]'); i++) await H.tap('[data-plh-later]');
    H.check('the fire has a Stores line', await H.has('[data-pl-line="stores"]'));
    await H.tap('[data-pl-line="stores"]');
    const t = await H.text('.pl-growth') || '';
    const want = await H.page.evaluate(() => { const m = Scattering.Game.havenGrowthMeter(); return { now: m.tierName + ': room for ' + m.cap, next: m.next && m.next.name }; });
    H.check('Stores says what Haven grows into', t.includes(want.now) && t.includes('To grow into ' + want.next), t);
    H.check('food is said in words or nights, never raw calories', !/food stored [0-9]/.test(t), t);
    // The opened Stores line was already longer than a phone screen before
    // this (it scrolls, like the other opened lines): check the meter itself
    // reads in view, and the pantry's choices stay reachable by a touch swipe.
    const seen = sel => H.page.evaluate(q => { const b = document.querySelector(q); if (!b) return false; const r = b.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }, sel);
    H.check('the growth line reads in view', await seen('.pl-growth'));
    await H.shot('stores');
    const c = await H.page.context().newCDPSession(H.page);
    const swipe = async () => { await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: H.height - 200 }] }); for (let k = 1; k <= 6; k++) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 200, y: H.height - 200 - k * 50 }] }); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await H.page.waitForTimeout(400); };
    const last = '.pl-choices:last-of-type > :last-child';
    for (let k = 0; k < 8 && !(await seen(last)); k++) await swipe();
    H.check('the pantry\'s last choice is reached by swiping', await seen(last));
    await H.shot('stores-swiped');
  },
  // C5: people think before they answer (convoHesitationMs) on the talk card.
  async think(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, h = G.favorHomePoint();
      G.map.px = h.x; G.map.py = h.y; s.insideHaven = true; G.dayPart = 0;
    });
    const vid = await H.prepare('the first person you share words with; their pause held at 3 s for the shot (convoHesitationMs wrapped)', () => {
      const G = Scattering.Game, id = G.havenPeople().map(p => p.vid).find(v => (G.commLevel(v) || {}).level === 'full');
      const hes = G.convoHesitationMs; G._hesReal = hes; G.convoHesitationMs = function () { hes.apply(this, arguments); return 3000; };
      return id;
    });
    await H.tap('[data-pl="stay"]'); await H.sheets();
    for (let i = 0; i < 8 && await H.has('[data-plh-later]'); i++) await H.tap('[data-plh-later]');
    await H.tap('[data-pl-line="people"]');
    await H.tap(`[data-plh-person="${vid}"]`);
    await H.tap('[data-plh-do="talk"]');
    H.check('opening: a "…" while they think, no replies yet', await H.has('.pl-thinking') && !(await H.has('[data-plh-reply]')));
    await H.fits('the thinking card'); await H.shot('thinking');
    await H.page.waitForTimeout(3000);
    H.check('then their line and the replies', !(await H.has('.pl-thinking')) && await H.has('[data-plh-reply]'));
    await H.prepare('their own pause again (convoHesitationMs unwrapped)', () => { const G = Scattering.Game; G.convoHesitationMs = G._hesReal; });
    await H.tap('[data-plh-reply]');
    await H.page.waitForTimeout(1000);
    H.check('a reply: they answer within the classic pause', !(await H.has('.pl-thinking')) && await H.has('[data-plh-reply]'));
    await H.fits('the talk'); await H.shot('answered');
  },
  // The run's end in the play loop's frame (ledger.js runEndHTML).
  async end(H) {
    await H.newRun();
    await H.prepare('the bearer dies in exile (loneDeathEnd, the real permadeath)', () => { Scattering.Game.loneDeathEnd('exiled', Scattering.Game.displayName(Scattering.Game.villagerId), 'the cold'); });
    await H.redraw();
    const t = await H.text('.pl-end') || '';
    H.check('the play loop draws the end, with the lone death\'s own words', /NOBODY/.test(t) && /Permadeath/.test(t) && /Expedition record/i.test(t), t.slice(0, 300));
    H.check('not the classic end screen', !(await H.has('#b-again')));
    await H.fits('the end'); await H.shot('end');
    await H.tap('[data-pl="again"]');
    H.check('Begin a new village leaves the end', !(await H.has('.pl-end')));
    await H.shot('after');
  },
  // C5: "Where is the good ground?" asked outright from a person's card.
  async ground(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, h = G.favorHomePoint();
      G.map.px = h.x; G.map.py = h.y; s.insideHaven = true; G.dayPart = 0;
    });
    const vid = await H.prepare('someone you share words with worked a grove; you foraged elsewhere this week (vbrainNotePlace, placeTellYield)', () => {
      const G = Scattering.Game, id = G.havenPeople().map(p => p.vid).find(v => (G.commLevel(v) || {}).level === 'full');
      const free = skip => { for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (!G.isSafeTile(x, y) && !skip.some(p => p.x === x && p.y === y) && !(G.state.placeGains || {})[x + ',' + y]) return { x, y }; return null; };
      const S = free([]); G.vbrainNotePlace(id, S.x, S.y, { forage: 520 });
      const Y = free([S]); G.placeTellYield('forage', Y.x, Y.y, { who: 'you', kcal: 900, items: { 'Wild onion': 5 }, empty: false, ground: 'thinning' });
      for (const a of G.state.placeGains[Y.x + ',' + Y.y]) a.toldFire = true;
      return id;
    });
    await H.tap('[data-pl="stay"]'); await H.sheets();
    for (let i = 0; i < 8 && await H.has('[data-plh-later]'); i++) await H.tap('[data-plh-later]');
    await H.tap('[data-pl-line="people"]');
    await H.tap(`[data-plh-person="${vid}"]`);
    await H.tap('[data-plh-do="askabout"]');
    H.check('Ask about offers the good ground', await H.has('[data-plh-do="askabout"][data-arg="ground"]'));
    await H.fits('the topics'); await H.shot('topics');
    await H.tap('[data-plh-do="askabout"][data-arg="ground"]');
    const t = await H.page.evaluate(() => document.querySelector('.pl').innerText);
    H.check('their ground and yours are said on the card', /520 kcal/.test(t) && /540 kcal/.test(t), t.slice(0, 500));
    await H.fits('the answer'); await H.shot('answer');
  },
  // Keepsakes in the play loop's pack: the thread home and a keepsake's growth.
  async keepsake(H) {
    await H.newRun();
    await H.prepare('a phone and a locket worn whose memories open: a Taken brother and grandmother (accrueRelicBond); a ring in the pack', () => {
      const G = Scattering.Game, s = G.state.scholar, def = id => (G.data.items || []).find(d => d.id === id) || {};
      const mk = (id, x) => Object.assign({ itemId: id, units: 1, kcalEach: 0, kg: 0.2, name: def(id).name || id, owner: G.villagerId, bonded: true, bond: 0, bondOffered: [], enhancements: [] }, x || {});
      for (const sl of ['acc1', 'acc2', 'acc3', 'acc4']) delete s.equipped[sl];
      s.inventory = s.inventory.filter(i => !G.isKeepsake(i));
      G.vpOf(G.villagerId).lifeseed.people = [{ name: 'Danny Reyes', relation: 'brother', fate: 'went up in the Taking with the boring half' }, { name: 'Ruth Reyes', relation: 'grandmother', fate: 'was taken' }];
      const a = mk('dead_phone', { bond: 9 }), b = mk('locket', { bond: 9 });
      s.inventory.push(a, b); G.equipAccessory(s.inventory.indexOf(a)); G.equipAccessory(s.inventory.indexOf(b));
      s.relicChoices = null; G.accrueRelicBond();
      s.inventory.push(mk('mothers_ring', { bond: 12 }));
    });
    await H.redraw(); await H.sheets();
    await H.tap('[data-pl="menu"]');
    await H.tap('[data-pl-menu="pack"]');
    await H.tap('[data-pk-line="worn"]');
    const t = await H.text('[data-pk-panel="worn"]') || '';
    H.check('Worn carries the thread home, in the clues\' words', /The thread home/i.test(t) && /Danny Reyes/.test(t), t.slice(0, 400));
    await H.fits('the thread home'); await H.shot('thread');
    const line = await H.page.evaluate(() => { const P = Scattering.PlayLoopPack, s = Scattering.Game.state.scholar, idx = s.inventory.findIndex(i => i.itemId === 'mothers_ring'); const l = P.lines().find(x => x.items.includes(idx)); return { id: l && l.id, idx }; });
    await H.tap(`[data-pk-line="${line.id}"]`);
    await H.tap(`[data-pk-item="${line.idx}"]`);
    const card = await H.text('.pk-grown') || '';
    H.check('a keepsake\'s card carries its growth', card.length > 5, card);
    await H.fits('the keepsake card'); await H.shot('card');
  },
  // Examine-recognition: a green you looked at closely reads as studied.
  async studied(H) {
    await H.newRun();
    await H.tap('[data-pl="setout"]');
    await H.sheets();
    await H.prepare('one patch of an unknown green beside the bearer, nobody else near', () => {
      const G = Scattering.Game, s = G.state.scholar, t = G.playerTile();
      const grid = Array.from({ length: 9 }, () => Array(9).fill('grass'));
      const pl = (G.data.plants || []).find(p => !G.plantKnown(p.id) && p.edibility !== 'avoid' && !(G.greenWarns && G.greenWarns(p.id)));
      t.detailRegrow = {}; t.plantSpecies = {}; t.bushSpecies = {}; t.bushNotes = {};
      for (const [x, y] of [[3, 3], [4, 3], [3, 4]]) { grid[y][x] = 'plant'; t.plantSpecies[x + ',' + y] = pl.id; }
      G.genDetail = () => grid;
      s.mx = 4; s.my = 4; s.animal = null; G.state.village.positions = {};
    });
    await H.redraw();
    const rows = async () => H.page.evaluate(() => [...document.querySelectorAll('[data-pl-fc^="patch:"]')].map(b => b.innerText).join(' | '));
    const before = await rows();
    H.check('before: the patch is unfamiliar, nothing studied', /unfamiliar/i.test(before) && !/studied/i.test(before), before);
    if (!(await H.has('[data-pl-fc^="look:"]'))) await H.tap('[data-pl="more"]');
    await H.tap('[data-pl-fc^="look:"]');
    await H.sheets();
    const after = await rows();
    H.check('after a close look: the patch says it is studied', /unfamiliar, studied/i.test(after), after);
    await H.fits('the place'); await H.shot('studied');
  },
  // C6: who is out, under the people at the fire, as heard at the door.
  async out(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, h = G.favorHomePoint();
      G.map.px = h.x; G.map.py = h.y; s.insideHaven = true; G.dayPart = 0;
    });
    await H.prepare('the engine runs one part of the day with the bearer at Haven (advancePart): people set out on their own trips', () => { Scattering.Game.advancePart(); });
    await H.redraw();
    if (await H.has('[data-pl="stay"]')) { await H.tap('[data-pl="stay"]'); await H.sheets(); }
    for (let i = 0; i < 8 && await H.has('[data-plh-later]'); i++) await H.tap('[data-plh-later]');
    await H.tap('[data-pl-line="people"]');
    const t = await H.page.evaluate(() => [...document.querySelectorAll('.pl-out')].map(p => p.innerText).join(' | '));
    const n = await H.page.evaluate(() => Object.keys(Scattering.Game.state.village.away || {}).length);
    H.check('who is out is said under the people at the fire', n > 0 && t.length > 0, n + ' out :: ' + t);
    H.check('heard at the door: what for and when back', /own choice|asked/.test(t) && /back/.test(t), t);
    await H.fits('the fire with who is out'); await H.shot('out');
  },
  // C6: a power learned from the bearer, said at the fire in the learner's words.
  async sought(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, h = G.favorHomePoint();
      G.map.px = h.x; G.map.py = h.y; s.insideHaven = true; G.dayPart = 0;
    });
    const learner = await H.prepare('the System has come and the bearer holds a power; a held talk teaches the first resident (npcLearnFromTalk)', () => {
      const G = Scattering.Game; G.state.systemArrived = true;
      const id = G.havenPeople()[0].vid;
      const d = (G.data.abilities || []).find(x => x.lane === 'magic' && x.path && G.abilityKnowledge(id, x.id) < 2);
      G.state.scholar.abilities = (G.state.scholar.abilities || []).concat([{ id: d.id }]);
      G.npcLearnFromTalk(id, 'player');
      return id;
    });
    await H.tap('[data-pl="stay"]'); await H.sheets();
    for (let i = 0; i < 8 && await H.has('[data-plh-later]'); i++) await H.tap('[data-plh-later]');
    await H.tap('[data-pl="fire"]'); await H.sheets();
    const t = await H.text('.pl-roads') || '';
    H.check("the fire's Their own roads says the lesson, from you", /Their own roads/i.test(t) && /\byou\b/i.test(t), t);
    await H.fits('the fire'); await H.shot('fire');
  },
  // C6: a villager's own act (a claim to lead) reaches the night.
  async claim(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, h = G.favorHomePoint();
      G.map.px = h.x; G.map.py = h.y; s.insideHaven = true; G.dayPart = 0;
    });
    await H.prepare('a resident wants to lead and presses today (agencyLeadershipTick with goal lead, standing 25, minds.js says they press); the stubs are put back after', () => {
      const G = Scattering.Game, id = G.havenPeople()[0].vid, vv = G.data.villagers.find(x => x.id === id);
      const keep = { goal: vv.goal, sc: G.agencyScore, pr: G.contenderPresses };
      vv.goal = 'lead'; G.agencyScore = () => 25; G.contenderPresses = x => x === id;
      G.agencyLeadershipTick();
      vv.goal = keep.goal; G.agencyScore = keep.sc; G.contenderPresses = keep.pr;
    });
    await H.redraw();
    const first = await H.page.evaluate(() => document.body.innerText);
    const fate = await H.page.evaluate(() => { const m = (Scattering.Game._miss || []).find(x => /people are starting to look at them/.test(x.text)); return m ? { seen: m.seen, floor: m.e && m.e.missFloor } : null; });
    await H.tap('[data-pl="stay"]'); await H.sheets();
    const haven = await H.page.evaluate(() => document.body.innerText);
    if (/people are starting to look at them/.test(haven)) await H.shot('haven');
    for (let i = 0; i < 8 && await H.has('[data-plh-later]'); i++) await H.tap('[data-plh-later]');
    await H.tap('[data-pl="fire"]'); await H.sheets();
    if (await H.has('[data-pl="miss-more"]')) await H.tap('[data-pl="miss-more"]');
    const t = await H.page.evaluate(() => document.body.innerText);
    const fate2 = await H.page.evaluate(() => { const m = (Scattering.Game._miss || []).find(x => /people are starting to look at them/.test(x.text)); return m ? { seen: m.seen, listed: m.listed, dropped: m.dropped, day: m.day, part: m.part } : null; });
    H.check('the claim is flagged must-show', fate && fate.floor >= 3, JSON.stringify(fate) + ' then ' + JSON.stringify(fate2));
    H.check('the claim reaches the screen: read where it was said, or offered at the night', [first, haven, t].some(x => /people are starting to look at them/.test(x)), JSON.stringify(fate2) + ' :: ' + first.slice(0, 120) + ' || ' + t.slice(0, 300));
    await H.fits('the night with what you may have missed'); await H.shot('night');
  },
  // One stop per place (journeys.js routeStops): a route over two trail
  // tiles says "The old trail" once, on the dawn row and on the route bar.
  async trail(H) {
    // Prepared: the two tiles east of Haven are known trail, the next one
    // fog, so the explore way east walks trail, trail, then fog.
    await H.newRun(() => {
      const G = Scattering.Game, h = G.favorHomePoint ? G.favorHomePoint() : { x: G.map.px, y: G.map.py };
      const dx = h.x + 3 <= 8 ? 1 : -1;
      for (const i of [1, 2]) { const t = G.tileAt(h.x + dx * i, h.y); t.type = 'trail_edge'; t.revealed = true; }
      const f = G.tileAt(h.x + dx * 3, h.y); f.revealed = false; if (f.type === 'trail_edge') f.type = 'meadow';
    });
    // Pick the far trail tile on the dawn map, by touch (journeyPlanPick).
    const at = await H.page.evaluate(() => {
      const G = Scattering.Game, h = G.favorHomePoint ? G.favorHomePoint() : { x: G.map.px, y: G.map.py };
      const dx = h.x + 3 <= 8 ? 1 : -1, x = h.x + dx * 2, y = h.y;
      const svg = document.querySelector('.pl-map-svg[data-pick]');
      if (!svg) return null;
      const pt = svg.createSVGPoint(); pt.x = x * 36 + 16; pt.y = y * 36 + 16;
      const q = pt.matrixTransform(svg.getScreenCTM());
      return { x: q.x, y: q.y, tx: x, ty: y };
    });
    H.check('the dawn map can be picked from', !!at, at);
    if (at) { await H.page.touchscreen.tap(at.x, at.y); await H.page.waitForTimeout(500); }
    const way = await H.page.evaluate((at) => {
      const G = Scattering.Game, p = at && G.journeyPlanPick ? G.journeyPlanPick('forage', at.tx, at.ty) : null;
      return p && p.plan ? { tiles: p.plan.path.map(s => G.journeyPlaceName(s.x, s.y)), names: p.plan.names } : p;
    }, at);
    H.check('the picked way walks two trail tiles', way && way.tiles && way.tiles.filter(n => n === 'The old trail').length === 2, way);
    const count = (t) => (String(t || '').match(/the old trail/gi) || []).length;
    const route = await H.text('.pl-route b') || '';
    H.check('the dawn route says the old trail once', count(route) === 1, route);
    await H.fits('dawn'); await H.shot('dawn');
    await H.tap('[data-pl="setout"]'); await H.sheets();
    const bar = await H.page.evaluate(() => [...document.querySelectorAll('.pl-stop span')].map(e => e.innerText));
    H.check('the route bar has the old trail as one stop', bar.filter(n => /old trail/i.test(n)).length === 1, bar);
    const go = await H.text('.pl-go span') || '';
    H.check('the next leg on the same trail reads "Go on along", not "to" where you stand', /^Go on along the old trail/.test(go), go);
    await H.fits('the place'); await H.shot('place');
  },
};

(async () => {
  const run = await P.open({ out: arg('out', path.join(os.tmpdir(), 'knowing-browser')), seed: Number(arg('seed', '4242')) });
  for (const h of HEIGHTS) for (const k of Object.keys(SCENES)) if (!only || only.split(',').includes(k)) await run.session(h, k, SCENES[k]);
  await run.close('knowing-browser');
})().catch(e => { console.error(e); process.exit(1); });
