#!/usr/bin/env node
// world-truth-browser.js: the w15 world-truth fixes pressed on a phone page
// with trusted touch (blind study 1, 2026-12-23). One scene per item; what is
// set up by script is labelled "prepared" in the trace, every press is real.
//
//   PLAYWRIGHT=<pkg> [CHROME=<exe>] node scripts/world-truth-browser.js [--out dir] [--scene name] [--heights 736,844] [--seed n]
'use strict';
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : d; };
const HEIGHTS = String(arg('heights', '736,844')).split(',').map(Number);
const only = arg('scene', '');

const SCENES = {
  // Items 1 and 2: a snare set yesterday, an errand, a promised pantry run;
  // a real night by touch; dawn tells it; going with them; the snare looked at.
  async dawn(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, v = G.state.village, h = G.favorHomePoint();
      let at = null;
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const d = Math.abs(x - h.x) + Math.abs(y - h.y); if (d === 1 && !at && G.isWildTile(x, y) && G.map.tiles[y][x].type !== 'creek') at = { x, y }; }
      G.map.px = at.x; G.map.py = at.y;
      (s.tools = s.tools || []).push({ recipeId: 'snare', uses: 10 });
      G.fieldStoreDo('set:snare'); G.map.tiles[at.y][at.x].revealed = true;
      G.map.px = h.x; G.map.py = h.y;
      const ids = v.roster.filter(id => id !== G.villagerId);
      s.activeQuest = { type: 'bring', plant: 'dandelion', qty: 3, giver: ids[0], giverName: 'x', text: '' };
      const f = G.convoBuildFavor(ids[1], { kind: 'forage_help', urgency: 2 }); G.convoStoreFavor(f); G.convoFavorCommit(ids[1], f);
      G.dayPart = 0; s.dayTicks = 0;
      globalThis.__at = at;
    });
    await H.night();
    H.check('the dawn screen', await H.has('.pl-dawn'));
    H.check('dawn leads with who is at the door', /at the door/.test(await H.text('.pl-night-strip') || ''), await H.text('.pl-night-strip'));
    H.check('the first way out is theirs', /^Go with /.test(await H.text('[data-pl="setout"]') || ''), await H.text('[data-pl="setout"]'));
    await H.fits('dawn'); await H.shot('dawn');
    await H.tap('.pl-night-strip'); await H.shot('dawn-opened'); await H.fits('dawn opened');
    const list = await H.text('.pl-cast-lines') || '';
    H.check('the opened list tells the snare and the errand', /snare/i.test(list) && /waiting on/.test(list), list);
    await H.tap('.pl-night-strip');
    await H.tap('[data-pl="setout"]'); await H.page.waitForTimeout(900);
    const st = await H.page.evaluate(() => { const G = Scattering.Game, j = G.state.journey; return { kind: j && j.kind, outing: j && j.target.outing, along: G.travelingWith() }; });
    H.check('they walk out with you to the ground they named', st.outing && st.along.includes(st.outing), st);
    await H.shot('out-together');
    for (let i = 0; i < 5 && await H.has('.pl-go[data-pl="next"]'); i++) await H.tap('.pl-go[data-pl="next"]');
    await H.shot('the-named-ground'); await H.fits('the named ground');
    H.check('the place offers working it together', await H.has('[data-pl-duo]'), await H.text('.pl-choices'));
    if (await H.has('[data-pl-duo]')) { await H.tap('[data-pl-duo]'); await H.shot('worked-together'); }
  },
  async snare(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, h = G.favorHomePoint();
      let at = null;
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (!at && Math.abs(x - h.x) + Math.abs(y - h.y) === 1 && G.isWildTile(x, y)) at = { x, y };
      const t = G.map.tiles[at.y][at.x]; t.revealed = true; t.traps = [{ recipeId: 'snare', mx: 4, my: 4, setDay: 1, placed: 1, uses: 10 }];
      s.day = 2; G.dayPart = 0;
      G.map.px = at.x; G.map.py = at.y;
      G.state.journey = null; s.animal = null;
    });
    H.check('standing at it, the snare can be checked', await H.has('[data-plh-field^="check:"]'), await H.text('.pl-choices'));
    await H.fits('the place'); await H.shot('place');
    await H.tap('[data-plh-field^="check:"]');
    H.check('it says what is there', /snare/i.test(await H.text('.pl-line') || ''), await H.text('.pl-line'));
    await H.shot('checked');
  },
  // Waking away from Haven beside your own snare: that is told, Haven's news waits.
  async wokeout(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, h = G.favorHomePoint();
      let at = null;
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (!at && Math.abs(x - h.x) + Math.abs(y - h.y) === 2 && G.isWildTile(x, y)) at = { x, y };
      const t = G.map.tiles[at.y][at.x]; t.revealed = true; t.traps = [{ recipeId: 'snare', mx: 4, my: 4, setDay: 1, uses: 10, quietTold: true }]; t.wildlife = {};
      G.map.px = at.x; G.map.py = at.y; G.state.journey = null; s.animal = null; G.state.worldMonsters = [];
      s.dayTicks = 400; G.dayPart = 3;
      const _p = G.checkPromises; G.checkPromises = function (k) { if (k == null) G.nightNote('word', 'Prepared: Haven waited for you.'); return _p.apply(this, arguments); };
      G.sleep(); G.checkPromises = _p;
      G.state.worldMonsters = []; s.animal = null;
    });
    await H.sheets();
    const line = await H.text('.pl-line') || '';
    H.check('waking out there, you are told of the snare beside you', /snare here took nothing/i.test(line), line);
    H.check('and nothing of Haven', !/Haven waited/.test(line), line);
    await H.shot('woke-out'); await H.fits('woke out');
  },
  // Item 4: Run from something that holds its ground; the place afterwards.
  async escape(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, h = G.favorHomePoint();
      let at = null;
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (!at && G.isWildTile(x, y) && !G.isSafeTile(x, y) && Math.abs(x - h.x) + Math.abs(y - h.y) === 2) at = { x, y };
      G.map.tiles[at.y][at.x].revealed = true; G.map.px = at.x; G.map.py = at.y; G.state.journey = null; s.animal = null; s.inventory = [];
      const det = G.genDetail(at.x, at.y), open = [];
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (!G.cellProps(det[y][x]).blocks) open.push([x, y]);
      let pick = null;
      for (const p of open) for (const m of open) if (!pick && Math.max(Math.abs(p[0] - m[0]), Math.abs(p[1] - m[1])) === 3 && G.canSee(m[0], m[1], p[0], p[1])) pick = [p, m];
      [s.mx, s.my] = pick[0];
      G.spawnWorldMonster({ id: 'gallowdeer' }, at.x, at.y, { mx: pick[1][0], my: pick[1][1], titan: true, stance: 'territorial', warned: true });
    });
    await H.shot('before');
    await H.tap('[data-pl-so="fight"]').catch(async () => { await H.prepare('fight begun', () => { Scattering.Game.startCombat('gallowdeer'); Scattering.ui.rerender(); }); });
    for (let i = 0; i < 3 && !await H.has('[data-pl-fc="escape:haul"]') && await H.has('[data-pl-fcmore]'); i++) await H.tap('[data-pl-fcmore]');
    await H.shot('fight');
    const d0 = await H.page.evaluate(() => { const f = Scattering.Game.tbfight; const p = f.fighters.find(x => x.key === 'p'), m = f.fighters.find(x => x.kind === 'monster'); return Math.max(Math.abs(p.mx - m.mx), Math.abs(p.my - m.my)); });
    await H.tap('[data-pl-fc="escape:haul"]'); await H.page.waitForTimeout(900);
    await H.shot('after-the-run');
    for (let i = 0; i < 3 && await H.has('[data-pl-fcgo],[data-pl="fightdone"]'); i++) await H.tap('[data-pl-fcgo],[data-pl="fightdone"]');
    await H.sheets();
    const r = await H.page.evaluate(() => { const G = Scattering.Game, s = G.state.scholar, m = G.playerMonster(), st = G.standoffRead(); return { d: m && Math.max(Math.abs(s.mx - m.mx), Math.abs(s.my - m.my)), read: st && [st.label, st.dist] }; });
    H.check('you are farther off than when you ran', r.d > d0, { d0, r });
    await H.shot('the-place-after'); await H.fits('the place after');
  },
  // Item 5: home with full bottles, Haven short: pour, then ask someone.
  async water(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, v = G.state.village, h = G.favorHomePoint();
      G.map.px = h.x; G.map.py = h.y; s.insideHaven = true;
      s.water = ['clean', 'risky', 'risky'].map(q => ({ liters: 1, quality: q, source: 'creek' }));
      v.water = { clean: 6, dirty: 0 }; v.assignments = {};
      for (const id of v.roster) (v.trust = v.trust || {})[id] = 60;
      G.dayPart = 0;
    });
    await H.tap('[data-pl="stay"]'); await H.sheets();
    for (let i = 0; i < 8 && await H.has('[data-plh-later]'); i++) await H.tap('[data-plh-later]');
    H.check('the stores line says water runs short', /Water/.test(await H.text('[data-pl-line="stores"]') || ''), await H.text('[data-pl-line="stores"]'));
    await H.tap('[data-pl-line="stores"]');
    H.check('it offers to pour what you carry', await H.has('[data-plh-gather="pour"]'));
    H.check('and to ask someone', await H.has('[data-plh-gather="fetchwater"]'), await H.text('[data-pl-panel="stores"]'));
    await H.page.locator('[data-plh-gather="pour"]').first().scrollIntoViewIfNeeded();
    await H.shot('stores-open');
    await H.tap('[data-plh-gather="pour"]');
    H.check('it says where it went', /into the cistern/.test(await H.text('[data-pl-panel="stores"]') || ''), await H.text('[data-pl-panel="stores"]'));
    await H.shot('poured');
    await H.page.locator('[data-plh-gather="fetchwater"]').first().scrollIntoViewIfNeeded();
    await H.tap('[data-plh-gather="fetchwater"]');
    await H.shot('asked');
    const st = await H.page.evaluate(() => { const v = Scattering.Game.state.village; return { water: v.water, on: Object.values(v.assignments || {}).filter(a => a.task === 'water').length }; });
    H.check('the water is in, and someone fetches it', st.on === 1 && st.water.clean >= 7 && st.water.dirty >= 2, st);
  },
  // Armor in the pack, given to somebody at home (w14 2026-12-24): the row,
  // what can be given, the press, and what they say and wear after.
  // Leaving a titan ends the assault for every blade: said on both ways out, before the press.
  async assault(H) {
    const NOTE = 'The assault ends here. It keeps its wounds; your blades fall back with you.';
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar;
      s.knackChosen = true; s.day = 120; G.state.systemArrived = true; G.state.worldMonsters = []; G.state.journey = null; s.animal = null;
      G.state.titans = { omens: {}, musters: {}, slain: {}, cast: { herald: 'herald', apocalypse: 'finale' }, campaigns: {} };
      G.networkSummon(); const c = G.networkCampaign(), node = G.networkNodes()[0], t = c.tiles[node.id];
      G.state.titans.musters.the_network = { allies: Array.from({ length: 24 }, (_, i) => ({ villageId: 'x' + i, vid: 'b' + i, name: 'Blade ' + i, hp: 100, wbonus: 3, varmor: 5 })), haven: [], declared: true, day: 119 };
      G.map.px = t.x; G.map.py = t.y; G.map.tiles[t.y][t.x].revealed = true; s.mx = 1; s.my = 4;
      G.startCombat(node.monster);
      const f = G.tbfight, m = f.fighters.find(x => (x.mdef || {}).id === node.monster), p = G.tbFighter('p');
      for (const e of f.fighters) if (e.kind === 'monster' && e !== m) { e.alive = false; e.hp = 0; }
      m.hp = Math.round(m.maxHp * 0.4); m.speed = 1; m._pursuit = 1;
      const gm = G.tbGridMax();
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const x = t.x + dx, y = t.y + dy, u = x >= 0 && x <= 8 && y >= 0 && y <= 8 && G.tileAt(x, y); if (u && u.type !== 'haven' && !u.isHaven && !G.travelBlockage(x, y)) { p.mx = dx < 0 ? 0 : dx > 0 ? gm : 4; p.my = dy < 0 ? 0 : dy > 0 ? gm : 4; break; } }
      p.acted = false; p.moveLeft = 3; f.turnIdx = f.order.indexOf('p');
    });
    await H.sheets();
    await H.shot('fight'); await H.fits('fight');
    H.check('the fight is on screen', await H.has('[data-plf-choice], .pl-choice, .pl-run'), (await H.text('.pl') || '').slice(0, 300));
    const all = async () => (await H.page.evaluate(() => document.body.innerText)) || '';
    for (const sel of ['[data-plf-group="escape"]', '[data-plf-more]']) if (!(await all()).includes(NOTE) && await H.has(sel)) await H.tap(sel);
    H.check('running says it ends the assault', (await all()).includes(NOTE), (await all()).slice(0, 900));
    const cut = await H.page.evaluate((n) => { const b = [...document.querySelectorAll('.pl-fc-run small')].filter(x => x.textContent.includes(n)); return b.length ? b.map(x => x.scrollHeight - x.clientHeight) : null; }, NOTE);
    H.check('and it is read whole, not cut off', cut && cut.every(n => n <= 1), cut);
    await H.shot('run-choice'); await H.fits('run choice');
    // The grid's own button (fights that still use the grid): prepared, read, taken away.
    const grid = await H.page.evaluate(() => { const o = document.createElement('div'), r = document.createElement('div'); r.className = 'phone-primary-actions'; o.appendChild(r); document.body.prepend(o); Scattering.PlayLoop.edgeRun(); const t = [...o.querySelectorAll('.pl-run button')].map(b => b.textContent); const m = Scattering.Game.tbfight.fighters.find(x => x.kind === 'monster' && x.alive); m._pursuit = 3; Scattering.PlayLoop.edgeRun(); const t2 = [...o.querySelectorAll('.pl-run button')].map(b => b.textContent); o.remove(); return { t, t2 }; });
    H.check('the grid edge says it too, where it ends', grid.t.some(x => x.includes(NOTE)), grid);
    H.check('and only "It may follow" where it would', grid.t2.length > 0 && grid.t2.every(x => !/assault/.test(x) && /It may follow/.test(x)), grid);
  },
  async armor(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, v = G.state.village, h = G.favorHomePoint();
      G.map.px = h.x; G.map.py = h.y; s.insideHaven = true; G.dayPart = 0;
      for (const id of v.roster) { (v.trust = v.trust || {})[id] = 60; const p = G.getPerson(id); if (p) p.equipped = {}; }
      const arm = G.data.items.filter(i => i.armor).slice(0, 2);
      s.inventory = arm.map(d => ({ itemId: d.id, name: d.name, units: 1, kg: d.kg || 1 })).concat(s.inventory || []);
    });
    await H.tap('[data-pl="stay"]'); await H.sheets();
    for (let i = 0; i < 8 && await H.has('[data-plh-later]'); i++) await H.tap('[data-plh-later]');
    await H.tap('[data-pl-line="people"]'); await H.shot('people');
    await H.tap('[data-plh-person]');
    H.check('the card has the row', /Give armor/.test(await H.text('.pl') || ''), await H.text('.pl'));
    await H.shot('row'); await H.fits('row');
    const row = H.page.locator('[data-plh-do="giftarmor"]').first();
    const box = await row.boundingBox();
    H.check('the row is on the screen without scrolling, and tall enough to press', box && box.y >= 0 && box.y + box.height <= H.page.viewportSize().height && box.height >= 40, box);
    await H.tap('[data-plh-do="giftarmor"]'); await H.shot('choose'); await H.fits('choose');
    H.check('it lists what you could give', /Theirs to keep/.test(await H.text('.pl') || ''), await H.text('.pl'));
    const n0 = await H.page.evaluate(() => Scattering.Game.state.scholar.inventory.filter(i => (Scattering.Game.data.items.find(d => d.id === i.itemId) || {}).armor).length);
    await H.tap('[data-plh-do="giftarmor"][data-arg]');
    const n1 = await H.page.evaluate(() => Scattering.Game.state.scholar.inventory.filter(i => (Scattering.Game.data.items.find(d => d.id === i.itemId) || {}).armor).length);
    H.check('one piece left the pack', n1 === n0 - 1, { n0, n1 });
    await H.shot('given'); await H.fits('given');
  },
  // Item 6: asleep in the open with raw meat and a hunter on the next ground.
  async meat(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, h = G.favorHomePoint();
      let at = null;
      for (let y = 1; y < 8; y++) for (let x = 1; x < 8; x++) if (!at && Math.abs(x - h.x) + Math.abs(y - h.y) === 3 && G.isWildTile(x, y) && !G.isSafeTile(x, y)) at = { x, y };
      G.map.tiles[at.y][at.x].revealed = true;
      G.map.px = at.x; G.map.py = at.y; G.state.journey = null; s.animal = null;
      const deer = G.data.animals.find(a => a.id === 'white_tailed_deer') || G.data.animals.find(a => a.calories > 9000);
      s.inventory = [G.foodCarcass(deer, deer.calories, s.day, 'hunted')];
      G.state.worldMonsters = []; G.spawnWorldMonster({ id: 'hushwolf' }, at.x + 1, at.y);
      s.dayTicks = 400; G.dayPart = 3; s.knackChosen = true;
    });
    await H.sheets();
    await H.prepare('lay down to sleep there', () => { const G = Scattering.Game, mt = G.monsterTurn; G.monsterTurn = () => {}; G.sleep(); G.monsterTurn = mt; Scattering.ui.rerender(); });
    await H.sheets();
    const body = await H.text('.pl') || '';
    H.check('you wake with it there, and the line says what brought it', /smell of the meat/i.test(body), body.slice(0, 400));
    await H.shot('woken'); await H.fits('woken');
  },
  // Haven gone, the party camps in the open: the night screen there warns.
  async roadmeat(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar;
      s.day = 9; G.state.journey = null; s.animal = null; G.state.worldMonsters = [];
      G.scatterHaven('raid');
      const deer = G.data.animals.find(a => a.id === 'white_tailed_deer') || G.data.animals.find(a => a.calories > 9000);
      s.inventory = [G.foodCarcass(deer, deer.calories, s.day, 'hunted')];
      const ov = (G.state.otherVillages || []).filter(v => v && v.id && !v.destroyed);
      G.state.rivals = G.state.rivals || {}; G.state.rivals.courts = Object.assign({}, G.state.rivals.courts); G.state.rivals.courts[ov[0].id] = { by: ov[1].id, day: s.day }; for (const v of ov.slice(0, 2)) G.recordVillageLore(G.playerKnowerId(), v.id, { how: 'met' }); const ms = G.mshipState(); ms.allies = (ms.allies || []).concat(ov[0].id);
      s.meatLesson = 4; s.dayTicks = 300; G.dayPart = 2; s.knackChosen = true;
    });
    await H.sheets();
    await H.tap('[data-pl="fire"]');
    const body = await H.text('.pl-night') || '';
    H.check('at a road camp the night screen warns about raw meat before you sleep', /no fire to last the night/i.test(body), body.slice(0, 400));
    H.check('and with a village being courted away the same night, under one heading', /decides in/.test(body) && (body.match(/before you sleep/gi) || []).length === 1, body.slice(0, 500));
    await H.shot('roadmeat'); await H.fits('roadmeat');
  },
  // A stranger in a fight: how they carry themselves, and what a look does.
  async stare(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, h = G.favorHomePoint();
      let at = null;
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (!at && Math.abs(x - h.x) + Math.abs(y - h.y) === 3 && G.isWildTile(x, y)) at = { x, y };
      G.map.px = at.x; G.map.py = at.y; G.map.tiles[at.y][at.x].revealed = true;
      G.state.journey = null; s.animal = null; G.state.worldMonsters = []; G.state.systemArrived = true; s.day = 40; s.knackChosen = true;
      s.kcal = 2200; s.abilities = [{ id: 'intimidating_presence', level: 1 }];
      s.mx = 4; s.my = 4;
      G.apStartEncounter('countess_sable', { met: true, unaware: true, at: { mx: 5, my: 5 } });
    });
    await H.sheets();
    H.check('the fight says how they carry themselves', /They watch you, enjoying this/.test(await H.text('.pl') || ''), await H.text('.pl'));
    await H.shot('stare-before'); await H.fits('stare before');
    const LOOK = '[data-pl-fc^="act:ability:intimidating_presence.stare_down"]';
    if (!await H.has(LOOK)) await H.tap('[data-pl-fcmore]');
    H.check('and the look says what it would meet', /They look enjoying this/.test(await H.text(LOOK) || ''), await H.text(LOOK));
    await H.shot('stare-choice');
    await H.tap(LOOK);
    H.check('a hunter whole stays', await H.page.evaluate(() => { const f = Scattering.Game.tbfight; return !!f && !f.over && f.fighters.some(m => m.alienPid && !m.fled && m._stareHeld); }));
    const pg = await H.text('.pl') || '';
    H.check('and the screen says what the look did', /eyes for nothing else/.test(pg) && !/object Object/.test(pg), pg.slice(0, 400));
    await H.shot('stare-after'); await H.fits('stare after');
  },
  // A stranger who has met you before: what the last time left shows when
  // they are first seen, and in what they say once you know them.
  async rival(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, h = G.favorHomePoint();
      let at = null;
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (!at && Math.abs(x - h.x) + Math.abs(y - h.y) === 3 && G.isWildTile(x, y)) at = { x, y };
      G.map.px = at.x; G.map.py = at.y; G.map.tiles[at.y][at.x].revealed = true;
      G.state.journey = null; s.animal = null; G.state.worldMonsters = []; G.state.systemArrived = true; s.day = 40; s.knackChosen = true;
      s.mx = 4; s.my = 4;
      G.apState().met.vex_marlowe = { encounters: 1, learned: 1, lastOutcome: 'fled', body: 2, purse: 2 };
      G.strangerSight('vex_marlowe');
    });
    await H.sheets();
    const pg = await H.text('.pl') || '';
    H.check('a new face with a walk you know, and no name', /The walk, you have seen before/.test(pg) && !/Vex|alien/i.test(pg), pg.slice(0, 500));
    await H.shot('rival-seen'); await H.fits('rival seen');
    await H.prepare('known, and out of money', () => { const G = Scattering.Game, s = G.state.scholar, ap = G.apState(); G.state.strangerNear = null; ap.known.vex_marlowe = 'x'; Object.assign(ap.met.vex_marlowe, { purse: 0, seenBody: 2 }); G.strangerSight('vex_marlowe'); Scattering.ui.rerender(); });
    await H.sheets();
    const f = await H.text('.pl') || '';
    H.check('they say the money ran out', /estate has stopped paying/.test(f), f.slice(0, 500));
    await H.shot('rival-spent'); await H.fits('rival spent');
  },
  // Item 9: the first sight of a camp, and the first sit at its fire.
  async camp(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, v = G.state.otherVillages[0];
      s.day = 4; G.dayPart = 1; G.state.journey = null; s.animal = null; s.inventory = [];
      let at = null;
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (!at && Math.abs(x - v.x) + Math.abs(y - v.y) === 1 && G.isWildTile(x, y)) at = { x, y };
      G.map.tiles[at.y][at.x].revealed = true; G.map.px = at.x; G.map.py = at.y;
      for (const o of G.state.otherVillages) if (o !== v) o.generated = true;
    });
    await H.prepare('came within sight of it', () => { const G = Scattering.Game; G.state.otherVillages[0].generated = false; G.checkVillageProximity(); Scattering.ui.rerender(); });
    const card = await H.text('.pl-news') || '';
    H.check('the sighting is a card in the camp\'s own words', card.length > 60, card);
    await H.shot('first-sight'); await H.fits('first sight');
    await H.prepare('walked to their fire', () => { const G = Scattering.Game, v = G.state.otherVillages[0]; G.map.px = v.x; G.map.py = v.y; G.map.tiles[v.y][v.x].revealed = true; G.checkVillageProximity(); Scattering.ui.rerender(); });
    await H.sheets();
    await H.tap('[data-pl-vc="talk"]'); await H.sheets();
    const line = await H.text('.pl-line') || '';
    H.check('the first sit is told', line.length > 60, line);
    await H.shot('first-sit'); await H.fits('first sit');
  },
  // Item 11: a shaved head in words is a shaved head in the portrait.
  async hair(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, v = G.state.village, h = G.favorHomePoint();
      G.map.px = h.x; G.map.py = h.y; s.insideHaven = true; G.dayPart = 0;
      const ids = v.roster.filter(id => id !== G.villagerId), looks = ['with a shaved head', 'with a buzz cut', 'with a long braid', 'with grey-streaked hair'];
      G.state.personLooks = {}; looks.forEach((l, i) => { G.state.personLooks[ids[i]] = l; });
      globalThis.__ids = ids.slice(0, 4);
    });
    const ids = await H.page.evaluate(() => Object.keys(Scattering.Game.state.personLooks).slice(0, 4));
    const html = await H.prepare('the four portraits side by side, drawn by the game', (list) => {
      const G = Scattering.Game, d = document.createElement('div');
      d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#20241f;color:#eee;display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:20px;font:15px sans-serif';
      d.innerHTML = list.map(id => { const p = G.getPerson(id), svg = Scattering.Sprites.villagerSprite(Object.assign({}, p, { hair: G.personHair(id) })); return `<div><div style="height:260px"><div style="transform:scale(3.4);transform-origin:0 0;width:52px">${svg}</div></div>${G.personDescriptor(id)}</div>`; }).join('');
      document.body.appendChild(d); globalThis.__d = d; return d.innerHTML;
    }, ids);
    H.check('each is drawn as described', ['shaved', 'buzz', 'braid', 'streaked'].every(k => html.includes('data-hair="' + k + '"')));
    await H.shot('portraits');
  },
  // A plot against you: the sign with the invitation, then the weakest of
  // them wants a word, and what you can do with it.
  async told(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, v = G.state.village, h = G.favorHomePoint();
      G.map.px = h.x; G.map.py = h.y; s.day = 12; s.activeQuest = null; G.dayPart = 3; s.dayTicks = 0; s.knackChosen = true; G.state.systemArrived = true;
      s.abilities = [{ id: 'observer', level: 1 }];
      const [lead, a1, a2] = G.npcIds();
      for (const id of G.npcIds()) v.trust[id] = 15;
      G.recordGrievance(lead, G.villagerId, 'theft', 70);
      const p = G.armPlot(lead, [a1, a2], G.villagerId, G.motiveBetween(lead, G.villagerId));
      p.motive = ['ambition', 'harvest']; // the longest thing they can say
      p.weakest = a2; for (const k of Object.keys(G.betrayalState().invites)) G.betrayalState().invites[k].pending = null;
      p.inviter = a1; G.inviteHistory(a1).pending = { defId: 'look', day: 12, plotId: p.id };
      G.state.__scene = { a1, a2, id: p.id }; // prepared scene only
    });
    await H.sheets();
    await H.prepare('sat down with the one who asks (an opener that is no question)', () => { const G0 = Scattering.Game, op0 = G0.convoOpening; G0.convoOpening = () => ({ line: '"Evening."' }); Scattering.PlayLoopHaven.ui.vid = G0.state.__scene.a1; G0.havenTalk(G0.state.__scene.a1); G0.convoOpening = op0; Scattering.PlayLoopHaven.ui.open = 'talk'; Scattering.ui.rerender(); });
    let card = await H.text('.pl-talk') || '';
    H.check('no sign before they have asked', /another pair of eyes/.test(card) || !/carrying more/.test(await H.text('.pl') || ''), card);
    for (let i = 0; i < 4 && !/another pair of eyes/.test(card); i++) { await H.tap('[data-plh-reply]'); card = await H.text('.pl-talk') || ''; }
    H.check('the sign comes with the invitation', /another pair of eyes[\s\S]*carrying more than usual/.test(card), card.slice(0, 500));
    await H.shot('told-sign'); await H.fits('told sign');
    await H.prepare('the talk ended, and a day passed', () => { const G = Scattering.Game; G.endConvo(Scattering.Game.state.__scene.a1, 'left'); G.state.village.trust[Scattering.Game.state.__scene.a2] = 60; G.state.scholar.day += 2; G.npcPlotTick(); Scattering.PlayLoopHaven.ui.open = null; Scattering.ui.rerender(); });
    H.check('someone wants a word', /A word from/.test(await H.text('.pl') || ''), (await H.text('.pl') || '').slice(0, 400));
    await H.shot('told-word'); await H.fits('told word');
    await H.tap('[data-pl-line="people"]'); await H.shot('told-list');
    await H.tap(`[data-plh-person="${await H.page.evaluate(() => Scattering.Game.state.__scene.a2)}"]`); await H.tap('[data-plh-do="talk"]');
    const t = await H.text('.pl-talk') || '';
    H.check('they say it, and why', /means to hurt you/.test(t) && /running of this place[\s\S]*yours would pay well/.test(t), t);
    await H.shot('told-heard'); await H.fits('told heard');
    H.check('and it is over, with a case to bring', await H.page.evaluate(() => { const G = Scattering.Game, b = G.betrayalState(); return b.plots.find(p => p.id === Scattering.Game.state.__scene.id).dissolved === 'told' && b.cases.some(c => c.charge === 'plot'); }));
    let found = false;
    for (let i = 0; i < 6 && !found; i++) { found = await H.has('[data-plh-reply^="betrayal:moot"]'); if (!found && await H.has('[data-plh="reply-page"]')) await H.tap('[data-plh="reply-page"]'); }
    H.check('a moot is among your replies', found, await H.text('.pl-talk'));
    await H.shot('told-moot'); await H.fits('told moot');
  },
  // Item 12: somebody wonders, on the first-light screen.
  async talk(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, h = G.favorHomePoint();
      G.map.px = h.x; G.map.py = h.y; s.day = 2; s.activeQuest = null; G.dayPart = 0; s.dayTicks = 0;
    });
    await H.night();
    H.check('the dawn screen', await H.has('.pl-dawn'));
    await H.fits('dawn'); await H.shot('dawn');
    if (await H.has('.pl-night-strip')) await H.tap('.pl-night-strip');
    const list = (await H.text('.pl-cast-lines') || '') + (await H.text('.pl-night-strip') || '');
    H.check('somebody wonders who would speak for them', /sat down with|who would we send|speak for us|asked to send/.test(list), list);
    H.check('and nobody says table', !/table/i.test(await H.text('.pl') || ''));
    await H.shot('dawn-opened'); await H.fits('dawn opened');
  },
  // Someone a stranger left for dead walked home: first light has it.
  // One name, one person: a second Lark is refused on the card, the box stays.
  async onename(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, v = G.state.village, h = G.favorHomePoint();
      G.map.px = h.x; G.map.py = h.y; s.dayTicks = 400; G.dayPart = 3; s.knackChosen = true; G.state.systemArrived = true;
      const ids = v.roster.filter(id => id !== G.villagerId);
      v.trust = v.trust || {}; v.trust[ids[0]] = 80; v.trust[ids[1]] = 80;
      G.bestowUseName(ids[0], 'Lark');
    });
    await H.tap('[data-pl-line="people"]');
    const id = await H.page.evaluate(() => { const G = Scattering.Game; return G.state.village.roster.filter(x => x !== G.villagerId)[1]; });
    await H.tap(`[data-plh-person="${id}"]`);
    await H.tap('[data-plh-do="usename"]');
    H.check('the card asks what you call them', await H.has('#plh-usename'));
    await H.page.fill('#plh-usename', 'Lark'); await H.tap('[data-plh="name-go"]');
    H.check('a second Lark is refused, and the box stays', await H.has('#plh-usename') && /has that name already/.test(await H.text('.pl-name') || ''), await H.text('.pl-name'));
    await H.fits('the refused name'); await H.shot('refused');
    await H.page.fill('#plh-usename', 'Sparrow'); await H.tap('[data-plh="name-go"]');
    H.check('another name is taken up', await H.page.evaluate(v => Scattering.Game.displayName(v), id) === 'Sparrow');
    await H.shot('taken');
  },
  async nearmiss(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, v = G.state.village, h = G.favorHomePoint();
      G.map.px = h.x; G.map.py = h.y; s.day = 24; s.kcal = 2400; s.activeQuest = null; G.state.systemArrived = true;
      const id = v.roster.find(x => x !== G.villagerId); v.npcAbilities = v.npcAbilities || {}; v.npcAbilities[id] = ['molt'];
    });
    await H.page.evaluate(() => {
      const G = Scattering.Game, id = Object.keys(G.state.village.npcAbilities).find(x => (G.state.village.npcAbilities[x] || []).includes('molt'));
      const traps = G.checkTraps; let done = false; // the stranger catches them alone, that night
      G.apPlaygroundPrey = () => id;
      G.checkTraps = function () { if (!done) { done = true; this.apState().lastVillagerKillDay = -999; this.apPlaygroundKill('vex_marlowe', 'villager'); } return traps.apply(this, arguments); };
    });
    await H.night();
    H.check('the dawn screen', await H.has('.pl-dawn'));
    const said = await H.text('.pl') || '';
    H.check('first light says they met a stranger', /met a stranger and barely walked away/.test(said), said.slice(0, 1600));
    H.check('and not who', !/vex|marlowe|alien/i.test(said));
    await H.shot('dawn'); await H.fits('dawn');
  },

  // Prepared: a stranger's fight on open ground, one per piece of gear. The
  // turns, the marks and the ways out are the game's own.
  async gear(H) {
    for (const [pid, name, tell, way] of [
      ['vex_marlowe', 'net', /ground around you is humming/i, /Out of/],
      ['kess', 'warrant', /reading your name aloud/i, /Out of/],
      ['quill', 'stamp', /hold a stamp over the square/i, null],
      ['howl', 'scream', /The scream goes where you stand/i, /Out of/],
      ['dr_fenwick', 'stride', /one step ahead of you/i, /Out of/],
    ]) {
      await H.newRun(() => {
        const G = Scattering.Game, s = G.state.scholar, h = G.favorHomePoint();
        let at = null;
        for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (!at && Math.abs(x - h.x) + Math.abs(y - h.y) === 3 && G.isWildTile(x, y)) at = { x, y };
        G.map.px = at.x; G.map.py = at.y; G.map.tiles[at.y][at.x].revealed = true;
        G.state.journey = null; s.animal = null; G.state.worldMonsters = []; G.state.systemArrived = true; s.day = 40; s.knackChosen = true;
        s.kcal = 2200; s.activeQuest = null; s.mx = 4; s.my = 4;
      });
      await H.sheets();
      await H.page.evaluate((id) => {
        const G = Scattering.Game, s = G.state.scholar;
        G.genDetail = () => Array.from({ length: 9 }, () => Array(9).fill('grass'));
        G.tbfight = null; G.state.alienEncounter = null; G.state.tbfight = null;
        const go = G.tbBeginTurn, adv = G.tbAdvanceAsync; G.tbBeginTurn = G.tbAdvanceAsync = () => {}; G.apStartEncounter(id, { at: { mx: 3, my: 4 }, met: true }); G.tbBeginTurn = go; G.tbAdvanceAsync = adv; // its queued opening turn would spend the blow the scene is about
        const f = G.tbfight, m = f.fighters.find(o => o.alienPid === id), p = G.tbFighter('p');
        f.fighters = f.fighters.filter(o => o === m || o === p); f.order = ['p', m.key]; f.turnIdx = 0;
        m.abilities = []; m.telegraph = null; m._apStamp = null; m._apServed = null; f.terraform = {}; p.stunned = 0;
        Object.assign(p, { mx: 4, my: 4 }); Object.assign(m, { mx: 3, my: 4, apSpent: 0, apTurns: id === 'howl' || id === 'dr_fenwick' ? 2 : 0 });
        p.hp = s.health = 100; m._apNear = { p: true }; m._apSaw = { p: { x: 3, y: 4 } };
        if (id === 'vex_marlowe') { p.mx = s.mx = 7; }
        G.tbAlienTurn(m); G.tbBeginTurn();
      }, pid);
      await H.page.evaluate(() => Scattering.ui.rerender());
      const said = (await H.text('[data-pl="tell"]')) || '';
      H.check(name + ': the fight screen says what is coming', tell.test(said), said);
      if (way) H.check(name + ': and offers the way out of it', way.test((await H.text('.pl-fc-list')) || ''), (await H.text('.pl-fc-list')) || '');
      H.check(name + ': no name you have not earned', !/vex|marlowe|kess|quill|howl|fenwick|alien/i.test((await H.text('.pl')) || ''));
      await H.shot(name); await H.fits(name);
    }
  },
  // Somebody of yours bleeding: said while it lasts, and held by touch.
  async bleed(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, h = G.favorHomePoint();
      let at = null;
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (!at && Math.abs(x - h.x) + Math.abs(y - h.y) === 3 && G.isWildTile(x, y)) at = { x, y };
      G.map.px = at.x; G.map.py = at.y; G.map.tiles[at.y][at.x].revealed = true;
      G.state.journey = null; s.animal = null; G.state.worldMonsters = []; G.state.systemArrived = true; s.day = 40; s.knackChosen = true;
      s.kcal = 2200; s.activeQuest = null; s.mx = 4; s.my = 4;
    });
    await H.sheets();
    await H.page.evaluate(() => {
      const G = Scattering.Game, s = G.state.scholar;
      G.genDetail = () => Array.from({ length: 9 }, () => Array(9).fill('grass'));
      G.tbfight = null; G.state.alienEncounter = null; G.state.tbfight = null;
      const go = G.tbBeginTurn, adv = G.tbAdvanceAsync; G.tbBeginTurn = G.tbAdvanceAsync = () => {}; G.apStartEncounter('howl', { at: { mx: 3, my: 4 }, met: true }); G.tbBeginTurn = go; G.tbAdvanceAsync = adv; // the stranger's opening turn would run after the scene is set, and the friend would flee it
      const f = G.tbfight, m = f.fighters.find(o => o.alienPid === 'howl'), p = G.tbFighter('p');
      const id = G.state.village.roster.find(x => x !== G.villagerId);
      const b = { key: 'v_' + id, kind: 'villager', villagerId: id, name: G.displayName(id), hp: 12, maxHp: 100, speed: 4, ai: 'brave', mx: 5, my: 4, alive: true, fled: false };
      f.fighters = [p, b, m]; f.order = ['p', b.key, m.key]; f.turnIdx = 0; f.terraform = {}; m.abilities = []; m.telegraph = null; p.stunned = 0;
      Object.assign(p, { mx: 4, my: 4 }); Object.assign(m, { mx: 1, my: 4 }); p.hp = s.health = 100;
      for (let i = 0; i < 2; i++) G.applyStatus(b, 'bleed', { source: "the Stranger's screaming knife", by: m.key }); // cut twice
      G.tbBeginTurn(); for (let i = 0; i < 4; i++) G.say('The grass moves.');
      Scattering.ui.rerender();
    });
    await H.page.waitForTimeout(1200); // the shake of the blow that opened it
    const log = (await H.text('.pl-fc-log')) || '';
    H.check('the card still says who is bleeding, after other lines', /took another cut and is bleeding harder, and has little left/.test(log), log);
    H.check('and offers to hold it, up front', /Hold .*wound/.test((await H.text('.pl-fc-list')) || ''), await H.text('.pl-fc-list'));
    await H.fits('the bleeding'); await H.shot('bleeding');
    await H.tap('[data-pl-fc^="act:hold:v_"]');
    H.check('it stops', await H.page.evaluate(() => { const f = Scattering.Game.tbfight; const b = f && f.fighters.find(o => o.kind === 'villager'); return !!b && b.alive && !Scattering.Game.hasStatus(b, 'bleed'); }));
    await H.shot('held');
  },
  // Somebody who came at you, bleeding to death within your reach.
  async spare(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, h = G.favorHomePoint();
      let at = null;
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (!at && Math.abs(x - h.x) + Math.abs(y - h.y) === 3 && G.isWildTile(x, y)) at = { x, y };
      G.map.px = at.x; G.map.py = at.y; G.map.tiles[at.y][at.x].revealed = true;
      G.state.journey = null; s.animal = null; G.state.worldMonsters = []; G.state.systemArrived = true; s.day = 40; s.knackChosen = true;
      s.kcal = 2200; s.activeQuest = null; s.mx = 4; s.my = 4;
    });
    await H.sheets();
    await H.page.evaluate(() => {
      const G = Scattering.Game, s = G.state.scholar;
      G.genDetail = () => Array.from({ length: 9 }, () => Array(9).fill('grass'));
      G.tbfight = null; G.state.alienEncounter = null; G.state.tbfight = null;
      const id = G.state.village.roster.find(x => x !== G.villagerId);
      const go = G.tbBeginTurn, adv = G.tbAdvanceAsync; G.tbBeginTurn = G.tbAdvanceAsync = () => {}; G.startBetrayalCombat(id, { aggressor: 'npc' }); G.tbBeginTurn = go; G.tbAdvanceAsync = adv; // you first
      const f = G.tbfight, m = f.fighters.find(o => o.kind === 'hostile'), p = G.tbFighter('p');
      f.fighters = [p, m]; f.order = ['p', m.key]; f.turnIdx = 0; Object.assign(m, { hp: 5, mx: 5, my: 4 });
      Object.assign(p, { mx: 4, my: 4 }); p.hp = s.health = 100; G.npcTemper = () => 'steady';
      G.applyStatus(m, 'bleed', { source: 'the knife found the gap', by: 'p' });
      G.tbBeginTurn(); for (let i = 0; i < 4; i++) G.say('The grass moves.');
      Scattering.ui.rerender();
    });
    await H.page.waitForTimeout(1200); // the shake of the blow that opened it
    const log = (await H.text('.pl-fc-log')) || '';
    H.check('the card says they are bleeding their last', /is bleeding, and has little left/.test(log), log);
    H.check('and offers to stop it, up front', /Hold .*wound/.test((await H.text('.pl-fc-list')) || ''), await H.text('.pl-fc-list'));
    await H.fits('the one bleeding'); await H.shot('dying');
    await H.tap('[data-pl-fc^="act:hold:h_"]');
    H.check('they live, and it is over', await H.page.evaluate(() => { const G = Scattering.Game, id = G.state.village.roster.find(x => x !== G.villagerId); return !G.tbfight && G.state.village.roster.includes(id) && !(G.getPerson(id) || {}).dead; }));
    await H.shot('spared');
  },
  // Somebody who comes at you takes their turn when you end yours.
  async attacker(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, h = G.favorHomePoint();
      let at = null;
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (!at && Math.abs(x - h.x) + Math.abs(y - h.y) === 3 && G.isWildTile(x, y)) at = { x, y };
      G.map.px = at.x; G.map.py = at.y; G.map.tiles[at.y][at.x].revealed = true;
      G.state.journey = null; s.animal = null; G.state.worldMonsters = []; G.state.systemArrived = true; s.day = 40; s.knackChosen = true;
      s.kcal = 2200; s.activeQuest = null; s.mx = 4; s.my = 4;
    });
    await H.sheets();
    await H.page.evaluate(() => {
      const G = Scattering.Game, s = G.state.scholar;
      G.genDetail = () => Array.from({ length: 9 }, () => Array(9).fill('grass'));
      G.tbfight = null; G.state.alienEncounter = null; G.state.tbfight = null; G.state.village.party = [];
      const id = G.state.village.roster.find(x => x !== G.villagerId);
      const go = G.tbBeginTurn, adv = G.tbAdvanceAsync; G.tbBeginTurn = G.tbAdvanceAsync = () => {}; G.startBetrayalCombat(id, { aggressor: 'npc' }); G.tbBeginTurn = go; G.tbAdvanceAsync = adv; // you first
      const f = G.tbfight, m = f.fighters.find(o => o.kind === 'hostile'), p = G.tbFighter('p');
      f.fighters = [p, m]; f.order = ['p', m.key]; f.turnIdx = 0; Object.assign(m, { mx: 5, my: 4, _talked: true, _begged: true });
      Object.assign(p, { mx: 4, my: 4 }); p.hp = s.health = 100; window.__blows = 0;
      const hit = G.tbDamage; G.tbDamage = function (k, n, l, by) { if (by === m.key || k === 'p') window.__blows++; return hit.apply(this, arguments); };
      G.tbBeginTurn(); Scattering.ui.rerender();
    });
    await H.page.waitForTimeout(600); await H.shot('faces-you');
    await H.tap('[data-pl-fc^="end:hold"]');
    await H.page.waitForFunction(() => { const G = Scattering.Game; return !G.tbfight || (G.tbfight.round > 2 || window.__blows > 0) && G.tbIsPlayerTurn(); }, null, { timeout: 15000 }).catch(() => {});
    const r = await H.page.evaluate(() => ({ blows: window.__blows, hp: (Scattering.Game.tbFighter('p') || {}).hp }));
    H.check('they strike when it is their turn', r.blows > 0, JSON.stringify(r));
    await H.fits('after their turn'); await H.shot('struck');
  },
};

(async () => {
  const run = await P.open({ out: arg('out', path.join(os.tmpdir(), 'world-truth-browser')), seed: Number(arg('seed', '4242')) });
  for (const h of HEIGHTS) for (const k of Object.keys(SCENES)) if (!only || only.split(',').includes(k)) await run.session(h, k, SCENES[k]);
  await run.close('world-truth-browser');
})().catch(e => { console.error(e); process.exit(1); });
