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
};

(async () => {
  const run = await P.open({ out: arg('out', path.join(os.tmpdir(), 'world-truth-browser')), seed: Number(arg('seed', '4242')) });
  for (const h of HEIGHTS) for (const k of Object.keys(SCENES)) if (!only || only.split(',').includes(k)) await run.session(h, k, SCENES[k]);
  await run.close('world-truth-browser');
})().catch(e => { console.error(e); process.exit(1); });
