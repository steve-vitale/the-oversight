#!/usr/bin/env node
// browser-proof.js — the place-scene fight in a real browser (ledger C11).
// Serves the worktree on a free loopback port, opens it as a touch phone at
// 390x844 and 390x736, prepares a scene (labelled: a debug fresh run on a
// wild node with the monster set on the place, then the first render), and
// plays the fight to its end with trusted taps on the actual buttons only.
// Writes screenshots and a receipt next to this file.
//
//   NODE_PATH=<dir holding playwright> node evidence/2026-12-16/fight-choices/browser-proof.js [gallowdeer,mirror_stag,redactor] [receipt name]
//   ... browser-proof.js herald@muster,cancellation browser-receipt-2.json
//   ... browser-proof.js focus_group browser-receipt-4.json   # the pinned ratings sign
// A "@known" monster is met as known (codex slain): its hidden counters
// show as signs from the start.
// A "@muster" monster is a titan met with its muster: the prepared scene
// also stands up a prepared allied fire of the titan's minAllies blades
// (as scripts/lib/fight-fixture.js meetTitan does), so the gate opens and
// titans.js brings them onto the field.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const OUT = __dirname;
const MONS = (process.argv[2] || 'gallowdeer,mirror_stag,redactor').split(',');
const RECEIPT = process.argv[3] || 'browser-receipt.json';
const SIZES = [[390, 844], [390, 736]];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };

function serve() {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      const u = decodeURIComponent(req.url.split('?')[0]);
      const f = path.join(ROOT, u === '/' ? 'index.html' : u);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}

async function fightOnce(browser, port, spec, [w, h], receipt) {
  const [mid, mode] = spec.split('@');
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.message || e)));
  await page.goto(`http://127.0.0.1:${port}/index.html?debug=1`);
  await page.waitForFunction(() => !!(globalThis.Scattering && globalThis.Scattering.Game && globalThis.Scattering.ui && globalThis.Scattering.Game.debugScenario));
  // Boot finishes at the title screen; prepare the scene after it is drawn.
  await page.waitForSelector('text=New Expedition', { timeout: 20000 }).catch(() => null);
  // PREPARED SCENE: a fresh debug run on a wild node (the w3spool scenario's
  // setup), the monster set on the place; known for the deer (its tell is
  // named), unknown for the others (a feeling and movement facts only).
  const prep = await page.evaluate(({ mid, known, muster }) => {
    const G = globalThis.Scattering.Game;
    G.debugScenario('w3spool');
    // The fresh bearer's knack is named first (a modal sheet on a new run).
    const kc = G.liveKnackChoices ? G.liveKnackChoices() : G.state.scholar.knackChoices;
    if (kc && kc.length) G.chooseKnack(kc[0].id);
    const s = G.state.scholar;
    s.monster = { id: mid, mx: 6, my: 4 };
    G.state.codex.monsters = G.state.codex.monsters || {};
    if (known) G.ensureMonsterEntry(mid).stage = 'slain'; else delete G.state.codex.monsters[mid];
    // Observer only: remember how the fight ended (tbEnd's result).
    const end0 = G.tbEnd;
    G.tbEnd = function (res) { globalThis.__fightEnd = res; return end0.apply(this, arguments); };
    try { localStorage.removeItem('oversight.fightgrid'); } catch (e) { /* private mode */ }
    let blades = 0;
    if (muster) {
      // PREPARED MUSTER: a prepared allied fire of the titan's minAllies
      // named blades, standing as the titan's muster.
      const n = (G.titanDef(mid) || {}).minAllies || 10;
      const town = { id: 'proof_fire', name: 'An allied fire', x: 0, y: 0, roster: Array.from({ length: n }, (_, k) => ({ id: 'blade_' + k, name: 'Blade ' + (k + 1), age: 30 + k, alive: true, health: 100 })) };
      G.state.otherVillages = (G.state.otherVillages || []).concat([town]);
      const ts = G.state.titans = G.state.titans || { omens: {}, musters: {}, slain: {}, cast: null };
      ts.musters = ts.musters || {};
      ts.musters[mid] = { allies: town.roster.map(r => ({ vid: r.id, villageId: town.id, name: r.name, hp: 100, outfitted: [], gearValue: 0 })), haven: [], day: s.day || 0, outfitted: {} };
      blades = n;
    }
    globalThis.Scattering.ui.rerender();
    return { x: G.map.px, y: G.map.py, tile: (G.tileAt(G.map.px, G.map.py) || {}).type, blades };
  }, { mid, known: mid === 'gallowdeer' || mode === 'muster' || mode === 'known', muster: mode === 'muster' });
  const tag = `${mid}${mode ? '-' + mode : ''}-${h}`;
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, `${tag}-0-place.png`) });
  // Into the fight from the place: the place's own fight choice (one_place).
  const startBtn = await page.$$eval('button', bs => {
    const i = bs.findIndex(b => /fight|attack|strike|go for it|stand and fight/i.test(b.textContent) && b.offsetParent);
    return i;
  });
  const rec = { mid, mode: mode || 'alone', size: `${w}x${h}`, prep, presses: [], frames: [], errors, result: null };
  if (startBtn >= 0) {
    const b = (await page.$$('button'))[startBtn];
    rec.start = (await b.textContent()).trim().replace(/\s+/g, ' ');
    await b.tap();
  } else {
    rec.start = 'none found: startCombat from the prepared place';
    await page.evaluate(() => { globalThis.Scattering.Game.startCombat(globalThis.Scattering.Game.state.scholar.monster.id); globalThis.Scattering.ui.rerender(); });
  }
  let shots = 0;
  for (let i = 0; i < 160; i++) {
    // Wait for our turn or the end.
    await page.waitForFunction(() => { const G = globalThis.Scattering.Game; return !G.tbfight || G.tbfight.over || (G.tbIsPlayerTurn() && document.querySelector('[data-pl-fc]')); }, null, { timeout: 15000 }).catch(() => null);
    const st = await page.evaluate(() => {
      const G = globalThis.Scattering.Game;
      const f = G.tbfight;
      const fc = !!document.querySelector('.pl-fc');
      const grid = !!document.querySelector('body.pl-fight .field-layout .detail, .field-layout .detail .cell');
      const btns = [...document.querySelectorAll('[data-pl-fc]')].map(b => { const r = b.getBoundingClientRect(); return { id: b.dataset.plFc, text: b.textContent.trim().replace(/\s+/g, ' '), top: r.top, bottom: r.bottom }; });
      const se = document.scrollingElement;
      return { over: !f || f.over, result: f ? f.result : null, fc, grid, btns, tell: (document.querySelector('.pl-fc-tell') || {}).textContent || '',
        chip: (document.querySelector('.pl-threat') || {}).textContent || '', pills: (document.querySelector('.pl-pills') || {}).textContent || '', withYou: (document.querySelector('.pl-fc-with') || {}).textContent || '', signs: (document.querySelector('.pl-fc-sign') || {}).textContent || '',
        fits: se.scrollHeight <= window.innerHeight + 1, vh: window.innerHeight, sh: se.scrollHeight };
    });
    if (st.over) { rec.result = st.result || (await page.evaluate(() => globalThis.__fightEnd || null)) || 'over'; break; }
    rec.frames.push({ tell: st.tell, chip: st.chip.trim().replace(/\s+/g, ' '), withYou: st.withYou, signs: st.signs, fc: st.fc, fits: st.fits, sh: st.sh, vh: st.vh, offscreen: st.btns.filter(b => b.bottom > st.vh + 1).map(b => b.id), choices: st.btns.map(b => b.id) });
    if (!st.fc) { rec.result = 'not drawn in the place (grid shown)'; break; }
    if (shots < 3 && (shots === 0 || st.btns.some(b => b.id === 'move:clear'))) {
      await page.screenshot({ path: path.join(OUT, `${tag}-${shots + 1}-fight.png`) }); shots++;
    }
    const ids = st.btns.map(b => b.id);
    // Like a careful player: run when health is low and the run button says
    // you get clear; a signature verb not twice running.
    const hpNow = +((st.pills || '').match(/Health (\d+)%/) || [0, 100])[1];
    const run = st.btns.find(b => /^escape:/.test(b.id) && /You get clear/.test(b.text));
    const last = rec.presses[rec.presses.length - 1] || '';
    if (hpNow < 35 && run) { rec.presses.push(run.id); rec.ran = true; await page.tap(`[data-pl-fc="${run.id}"]`); await page.waitForTimeout(250); continue; }
    // A pinned boredom count (a known focus group): hold still to it.
    if (/BORED: \d\/3/.test(st.signs) && ids.includes('end:hold')) { rec.presses.push('end:hold'); rec.held = (rec.held || 0) + 1; await page.tap('[data-pl-fc="end:hold"]'); await page.waitForTimeout(250); continue; }
    const pick = ids.find(x => x === 'move:clear') || ids.find(x => /^act:warcry|^act:rally/.test(x) && !rec.presses.includes(x)) || ids.find(x => /^act:sig:/.test(x) && x !== last && !/^act:sig:/.test(last)) || ids.find(x => /^act:strike:/.test(x)) || ids.find(x => /^move:close:/.test(x)) || ids.find(x => x === 'end:done') || ids.find(x => x === 'end:hold') || ids[0];
    if (!pick) { rec.result = 'no choice offered'; break; }
    rec.presses.push(pick);
    await page.tap(`[data-pl-fc="${pick.replace(/"/g, '\\"')}"]`);
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT, `${tag}-9-after.png`) });
  rec.afterText = (await page.evaluate(() => (document.querySelector('.pl-line, .pl-title') || {}).textContent || '')).trim().slice(0, 200);
  receipt.push(rec);
  await ctx.close();
}

(async () => {
  const srv = await serve();
  const port = srv.address().port;
  const browser = await chromium.launch();
  const receipt = [];
  try {
    for (const mid of MONS) for (const sz of SIZES) {
      try { await fightOnce(browser, port, mid, sz, receipt); } catch (e) { receipt.push({ mid, size: sz.join('x'), crash: String(e && e.stack || e) }); }
    }
  } finally {
    await browser.close();
    srv.close();
  }
  fs.writeFileSync(path.join(OUT, RECEIPT), JSON.stringify(receipt, null, 1));
  for (const r of receipt) console.log(r.mid, r.mode, r.size, r.crash ? 'CRASH ' + r.crash.split('\n')[0] : `${r.result} · ${r.presses.length} presses · start "${r.start}" · frames ${r.frames.length} · all fit ${r.frames.every(f => f.fits && !f.offscreen.length)} · errors ${r.errors.length}`);
})();
