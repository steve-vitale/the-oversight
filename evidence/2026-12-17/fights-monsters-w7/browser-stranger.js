// A stranger met in the place screen, then their beam in the fight, on a
// phone (round 6, items 1 and 6; review 2026-12-17).
// Trusted touch only: CDP Input.dispatchTouchEvent at the control's centre,
// refused when the control is out of view or covered (never auto-scrolled).
// PREPARED SCENE (labelled; Game API, before the screen is read):
//   - Math.random seeded (SEED, default 7) before the game loads;
//   - a new village, the map known, play loop on, the run saved and entered
//     by its Continue button, the first way of the forage kind walked by
//     taps until a wild place with no monster on it;
//   - scene A: a stranger who watches (not sadistic or raging, never beaten)
//     sighted on that place with the game's own strangerSight; the screen is
//     read, Talk is tapped and what it did is read;
//   - scene B: a cruel stranger who fields a beam (apHasBeam) sighted the
//     same way; Fight is tapped; in the fight, while it is your turn, the
//     pilot looks for "Out of ..." (move:clear) and taps it when offered,
//     otherwise ends the turn; the bearer's HP is read before and after the
//     beam's turn.
// Usage: node browser-stranger.js <outDir>  (env SEED, PLAYWRIGHT, CHROME)
// A failing run still writes its receipt with the failure.
'use strict';
const path = require('path');
const fs = require('fs');
const http = require('http');
const ROOT = path.join(__dirname, '..', '..', '..');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, 'browser'));
const SEED = Number(process.env.SEED || 7);
fs.mkdirSync(OUT, { recursive: true });

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav' };
function serve() {
  const srv = http.createServer((req, res) => {
    let u = decodeURIComponent(req.url.split('?')[0]);
    if (u === '/') u = '/index.html';
    const f = path.join(ROOT, u);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}

async function run(browser, base, w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  await ctx.addInitScript((seed) => {
    let a = seed >>> 0;
    Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    window.fieldTouches = [];
    document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') window.fieldTouches.push({ trusted: e.isTrusted, control: (e.target.closest('button') || {}).innerText?.slice(0, 40) || null }); }, true);
  }, SEED);
  const page = await ctx.newPage();
  const log = [], errors = [];
  page.on('pageerror', e => errors.push(String(e && e.message || e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const cdp = await ctx.newCDPSession(page);
  const shot = async (name) => { const f = path.join(OUT, `${name}-${h}.png`); await page.screenshot({ path: f }); log.push({ shot: path.basename(f) }); };
  const tap = async (sel, text) => {
    const box = await page.evaluate(([sel, text]) => {
      const el = [...document.querySelectorAll(sel)].find(e => e.offsetParent && (!text || e.innerText.includes(text)));
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, inView: r.top >= 0 && r.bottom <= innerHeight, covered: !(at === el || el.contains(at)), label: el.innerText.replace(/\s+/g, ' ').slice(0, 70) };
    }, [sel, text || null]);
    if (!box) { log.push({ tap: sel + ' ' + (text || ''), missing: true }); return false; }
    if (!box.inView || box.covered) { log.push({ tap: box.label, outOfView: !box.inView, covered: box.covered }); return false; }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x, y: box.y }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(500);
    log.push({ tap: box.label });
    return true;
  };
  const screen = () => page.evaluate(() => {
    const G = Scattering.Game;
    const btn = [...document.querySelectorAll('.pl button')].filter(b => b.offsetParent).map(b => {
      const r = b.getBoundingClientRect();
      return { t: b.innerText.replace(/\s+/g, ' ').trim().slice(0, 110), sd: b.dataset.plSd || null, fc: b.dataset.plFc || null, inView: r.top >= 0 && r.bottom <= innerHeight, top: Math.round(r.top), h: Math.round(r.height) };
    });
    const f = G.tbfight, al = f && !f.over ? f.fighters.find(x => x.alienPid) : null;
    const p = f && !f.over ? f.fighters.find(x => x.key === 'p') : null;
    const pl = document.querySelector('.pl');
    return {
      at: [G.map.px, G.map.py], day: G.state.scholar.day, hp: G.state.scholar.health, maxHp: G.state.scholar.maxHealth,
      screen: pl ? (['dawn', 'place', 'evening', 'night'].find(m => pl.classList.contains('pl-' + m)) || 'other') + (pl.classList.contains('pl-fc') ? ':fight' : '') : 'none',
      title: (document.querySelector('.pl-title') || {}).innerText || null,
      line: ((document.querySelector('.pl-line') || {}).innerText || '').slice(0, 300),
      log: ((document.querySelector('.pl-fc-log') || {}).innerText || '').slice(0, 400),
      stranger: !!G.state.strangerNear, combat: !!(G.inCombat && G.inCombat()),
      fight: al ? { alienHp: al.hp, telegraph: al.telegraph ? { kind: al.telegraph.kind, seen: !!al.telegraph.seen } : null, you: p ? { hp: p.hp, maxHp: p.maxHp, x: p.mx, y: p.my } : null, mine: !!(G.tbIsPlayerTurn && G.tbIsPlayerTurn()) } : null,
      buttons: btn, scrollH: document.documentElement.scrollHeight, innerH: innerHeight,
      touches: (window.fieldTouches || []).length, untrusted: (window.fieldTouches || []).filter(t => !t.trusted).length,
    };
  });

  await page.goto(base + '/index.html');
  await page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters && Scattering.Game.data.alienPlayers, null, { timeout: 90000 });
  // ---- PREPARED SCENE: a new village, saved, entered by Continue ----
  const prep = await page.evaluate(() => {
    const G = Scattering.Game;
    localStorage.setItem('oversight.playloop', 'on');
    G.genRoster('Columbus, Ohio');
    G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id);
    G.depart();
    for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[0].length; x++) G.markSeen(x, y, 'shared', 'prepared');
    G.save();
    const per = G.apPersonas();
    const watcher = per.find(p => p.disposition !== 'sadistic' && p.disposition !== 'raging' && !G.apIsDead(p.id) && G.apStrangerIntent(p.id) === 'watch');
    const cruel = per.find(p => (p.disposition === 'sadistic' || p.disposition === 'raging') && !G.apIsDead(p.id) && G.apHasBeam(p.id));
    return { home: [G.map.px, G.map.py], watcher: watcher && { id: watcher.id, disposition: watcher.disposition }, cruel: cruel && { id: cruel.id, disposition: cruel.disposition } };
  });
  log.push({ prepared: prep });
  await page.reload();
  await page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 90000 });
  await tap('[data-load]');
  await page.waitForTimeout(1500);
  for (let i = 0; i < 4; i++) {
    const open = await page.evaluate(() => [...document.querySelectorAll('.sheet-btns button')].some(b => b.offsetParent));
    if (!open) break;
    await tap('.sheet-btns button');
  }
  await tap('[data-pl-kind="forage"]');
  await tap('[data-pl="setout"]');
  // Walk until a wild place with no monster and no fight.
  let s = null;
  for (let i = 0; i < 10; i++) {
    s = await screen();
    const wild = await page.evaluate(() => { const G = Scattering.Game; return !G.isSafeTile(G.map.px, G.map.py) && !G.playerMonster() && !(G.inCombat && G.inCombat()); });
    log.push({ walk: s.at, screen: s.screen, title: s.title, wild });
    if (s.screen === 'place' && wild) break;
    if (s.combat) break;
    if (!(await tap('.pl-go'))) break;
  }
  const result = { viewport: `${w}x${h}` };
  // ---- Scene A: a watcher, answered by Talk ----
  const a = await page.evaluate((pid) => { const G = Scattering.Game; const ok = G.strangerSight(pid); Scattering.ui.rerender(); return { ok, near: G.state.strangerNear && { intent: G.state.strangerNear.intent, mx: G.state.strangerNear.mx, my: G.state.strangerNear.my } }; }, prep.watcher && prep.watcher.id);
  log.push({ preparedA: a });
  await page.waitForTimeout(400);
  const sa = await screen();
  log.push({ sceneA: sa });
  await shot('a-watcher');
  const talkRow = sa.buttons.find(b => b.sd === 'talk');
  result.a = { fits: sa.scrollH <= sa.innerH, talk: talkRow || null, firstRow: (sa.buttons.find(b => b.sd) || {}).sd || null };
  if (talkRow && talkRow.inView) {
    await tap('[data-pl-sd="talk"]');
    await page.waitForTimeout(800);
    const after = await screen();
    log.push({ afterTalk: after });
    await shot('a-after-talk');
    result.a.after = { stranger: after.stranger, combat: after.combat, line: after.line, rows: after.buttons.filter(b => b.sd).map(b => b.sd) };
  }
  // ---- Scene B: a cruel stranger with a beam, fought ----
  const b = await page.evaluate((pid) => { const G = Scattering.Game; const ok = G.strangerSight(pid); Scattering.ui.rerender(); return { ok, near: G.state.strangerNear && { intent: G.state.strangerNear.intent } }; }, prep.cruel && prep.cruel.id);
  log.push({ preparedB: b });
  await page.waitForTimeout(400);
  const sb = await screen();
  log.push({ sceneB: sb });
  await shot('b-cruel');
  result.b = { fits: sb.scrollH <= sb.innerH, rows: sb.buttons.filter(x => x.sd).map(x => x.sd + (x.inView ? '' : '(off)')), leaveRows: sb.buttons.filter(x => x.sd === 'home' || x.sd === 'go').map(x => x.t) };
  // Turning to go in an armed hunter's sight: they raise the beam (the
  // seen telegraph), and you are still on the place.
  if (await tap('[data-pl-sd="home"]')) {
    await page.waitForTimeout(600);
    const sr = await screen();
    result.b.turnToGo = { at: sr.at, stranger: sr.stranger, combat: sr.combat, line: sr.line, rows: sr.buttons.filter(x => x.sd).map(x => x.sd + ':' + x.t.slice(0, 60)), fits: sr.scrollH <= sr.innerH };
    await shot('b-raised-standoff');
  }
  if (await tap('[data-pl-sd="strike"]')) {
    await page.waitForTimeout(1200);
    const turns = [];
    for (let i = 0; i < 14; i++) {
      const f = await screen();
      if (!f.combat) { turns.push({ end: true, line: f.line, hp: f.hp }); break; }
      if (i === 0) { await shot('b-fight-open'); result.b.open = { screen: f.screen, hp: f.hp, fight: f.fight, line: f.line, log: f.log, bodyClass: await page.evaluate(() => document.body.className + ' | ' + [...document.querySelectorAll('body > *')].filter(e => e.offsetParent || e.tagName === 'MAIN').map(e => e.tagName + '#' + e.id + '.' + e.className).join(' ').slice(0, 300)) }; }
      const clear = f.buttons.find(x => x.fc === 'move:clear');
      turns.push({ i, screen: f.screen, fcs: f.buttons.map(x => x.fc).filter(Boolean), hp: f.fight && f.fight.you && f.fight.you.hp, maxHp: f.fight && f.fight.you && f.fight.you.maxHp, telegraph: f.fight && f.fight.telegraph, mine: f.fight && f.fight.mine, clear: clear || null, fits: f.scrollH <= f.innerH, log: f.log });
      if (clear && !result.b.clearShot) { await shot('b-raised'); result.b.clearShot = true; result.b.raised = { clear, fits: f.scrollH <= f.innerH, log: f.log, hp: f.fight.you.hp }; }
      if (clear && clear.inView) { await tap('[data-pl-fc="move:clear"]'); await page.waitForTimeout(400); }
      const ended = await page.evaluate(() => !![...document.querySelectorAll('[data-pl-fc]')].find(e => e.offsetParent && /^end/.test(e.dataset.plFc)));
      if (ended) { await tap('[data-pl-fc^="end"]'); } else await page.waitForTimeout(800);
      await page.waitForTimeout(1200);
      const g = await screen();
      if (result.b.raised && !result.b.afterBeam && g.fight && !(g.fight.telegraph && g.fight.telegraph.seen)) { result.b.afterBeam = { hp: g.fight.you && g.fight.you.hp, log: g.log }; await shot('b-after-beam'); }
    }
    result.b.turns = turns;
  }
  // ---- Scene C: Loom in a fight (PREPARED: any fight ended, the bearer
  // given fear_aura in chooseAbility's shape, a hushwolf fight started on
  // this place with the game's own startCombat) ----
  const c = await page.evaluate(() => {
    const G = Scattering.Game, s = G.state.scholar;
    if (G.tbfight && !G.tbfight.over) G.tbEnd('fled');
    G.state.strangerNear = null;
    s.health = s.maxHealth || 100;
    s.abilities = s.abilities || [];
    if (!s.abilities.some(a => a.id === 'fear_aura')) { const d = G.data.abilities.find(a => a.id === 'fear_aura') || {}; s.abilities.push({ id: 'fear_aura', name: d.name || 'fear_aura', desc: d.description || '', level: 1, xp: 0 }); }
    s.kcal = Math.max(s.kcal || 0, 1500);
    const ok = G.startCombat('hushwolf');
    Scattering.ui.rerender();
    return { ok: !!ok, fight: !!(G.inCombat && G.inCombat()) };
  });
  log.push({ preparedC: c });
  await page.waitForTimeout(800);
  result.c = { prepared: c };
  for (let i = 0; i < 6; i++) {
    const f = await screen();
    if (i === 0) await shot('c-fight-open');
    if (!f.combat) break;
    const mine = await page.evaluate(() => Scattering.Game.tbIsPlayerTurn && Scattering.Game.tbIsPlayerTurn());
    if (!mine) { await page.waitForTimeout(1200); continue; }
    let loom = f.buttons.find(x => x.fc && /fear_aura\.loom/.test(x.fc));
    if (!loom && f.buttons.some(x => /More choices/.test(x.t))) { await tap('[data-pl-fcmore]'); loom = (await screen()).buttons.find(x => x.fc && /fear_aura\.loom/.test(x.fc)); }
    result.c.offered = loom || null;
    if (!loom) { result.c.fcs = (await screen()).buttons.map(x => x.fc).filter(Boolean); break; }
    await shot('c-loom-offered');
    const before = await page.evaluate(() => { const G = Scattering.Game, p = G.tbFighter('p'), m = G.tbfight.fighters.find(x => x.kind === 'monster'); return { d: Math.max(Math.abs(p.mx - m.mx), Math.abs(p.my - m.my)) }; });
    await tap(`[data-pl-fc="${loom.fc}"]`);
    await page.waitForTimeout(800);
    const after = await screen();
    const d1 = await page.evaluate(() => { const G = Scattering.Game; if (!G.tbfight || G.tbfight.over) return null; const p = G.tbFighter('p'), m = G.tbfight.fighters.find(x => x.kind === 'monster'); return m ? { d: Math.max(Math.abs(p.mx - m.mx), Math.abs(p.my - m.my)), hesitate: !!m.loomHesitate, cornered: !!m.loomCornered } : null; });
    result.c.used = { before, after: d1, log: after.log, line: after.line, fits: after.scrollH <= after.innerH };
    await shot('c-after-loom');
    break;
  }
  // The live fight here is the grid screen (body.pl-fight), not the play
  // loop's choice list: the Loom is under Actions. Tap it there.
  if (!result.c.used) {
    const gridMine = await page.evaluate(() => { const G = Scattering.Game; return !!(G.tbfight && !G.tbfight.over && G.tbIsPlayerTurn && G.tbIsPlayerTurn()); });
    result.c.grid = { mine: gridMine };
    if (gridMine && await tap('button', 'Actions')) {
      await page.waitForTimeout(500);
      await shot('c-actions');
      const offered = await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent).map(b => b.innerText.replace(/\s+/g, ' ').trim()).filter(x => /loom/i.test(x)));
      result.c.grid.loomButtons = offered;
      if (offered.length) {
        const before = await page.evaluate(() => { const G = Scattering.Game, p = G.tbFighter('p'), m = G.tbfight.fighters.find(x => x.kind === 'monster'); return { d: Math.max(Math.abs(p.mx - m.mx), Math.abs(p.my - m.my)) }; });
        await tap('button', offered[0].split(' ')[0]);
        await page.waitForTimeout(900);
        await shot('c-after-loom');
        const after = await page.evaluate(() => { const G = Scattering.Game; const f = G.tbfight; const out = { log: (G.log || []).slice(-4).map(x => String(x.text || x.msg || x).slice(0, 200)) }; if (f && !f.over) { const p = G.tbFighter('p'), m = f.fighters.find(x => x.kind === 'monster'); if (m) Object.assign(out, { d: Math.max(Math.abs(p.mx - m.mx), Math.abs(p.my - m.my)), hesitate: !!m.loomHesitate, cornered: !!m.loomCornered }); } return out; });
        result.c.grid.used = { before, after };
      }
    }
  }
  result.touches = await page.evaluate(() => ({ n: (window.fieldTouches || []).length, untrusted: (window.fieldTouches || []).filter(t => !t.trusted).length }));
  result.errors = errors;
  await ctx.close();
  return { result, log };
}

(async () => {
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch(Object.assign({ headless: true }, process.env.CHROME ? { executablePath: process.env.CHROME } : {}));
  const out = [];
  try {
    for (const h of [736, 844]) {
      try { out.push(await run(browser, base, 390, h)); } catch (e) { out.push({ result: { viewport: '390x' + h, failed: String(e && e.stack || e) } }); }
    }
  } finally {
    await browser.close();
    srv.close();
  }
  fs.writeFileSync(path.join(OUT, 'receipt.json'), JSON.stringify({ seed: SEED, runs: out }, null, 1));
  console.log(JSON.stringify(out.map(r => r.result), null, 1));
})().catch(e => { console.error(e); process.exit(1); });
