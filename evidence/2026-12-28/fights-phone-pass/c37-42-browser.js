// Usage: PLAYWRIGHT=<package> [CHROME=<exe>] [SCENES=c37,c38,c41,c42] node c37-42-browser.js [outDir]
// Lane fights browser pass for C37 (combination price tag), C38 (Paid to
// Leave settles a hostile talk), C41 (Second Omen's two patches) and C42
// (the betrayal pact's tell). Trusted CDP touch at 390x736 and 390x844 via
// the shared scripts/lib/phone-touch.js. Prepared scenes are labelled.
'use strict';
const path = require('path');
const P = require(path.join(__dirname, '..', '..', '..', 'scripts', 'lib', 'phone-touch.js'));
const OUT = path.resolve(process.argv[2] || path.join(require('os').tmpdir(), 'fights-phone-pass'));
const want = k => !process.env.SCENES || process.env.SCENES.split(',').includes(k);

function day(bleed) {
  const G = Scattering.Game, s = G.state.scholar;
  s.day = bleed ? 60 : 30;
  if (bleed) for (const v of (G.state.otherVillages || [])) { for (const r of (v.roster || [])) if (r) r.alive = false; v.population = 0; } G.checkSystemArrival(); G.state.systemAnimationShown = true; s.knackChosen = true; s.knackChoices = null; s.abilityChoices = null; s.integration = 100;
  s.health = 100; s.kcal = 3000;
  Scattering.Drama.shake = () => {};
  Scattering.ui.rerender();
  return true;
}
function place() {
  const G = Scattering.Game, s = G.state.scholar;
  let at = null;
  for (const [x, y] of [[4, 5], [5, 4], [3, 4], [4, 3], [5, 5], [3, 3]]) {
    if (!G.tileAt(x, y) || (G.isSafeTile && G.isSafeTile(x, y))) continue;
    at = { x, y }; break;
  }
  G.map.px = at.x; G.map.py = at.y; s.insideHaven = false;
  for (const m of G.worldMonsters().filter(q => q.tx === at.x && q.ty === at.y)) G.removeWorldMonster(m);
  G.syncMonsterAlias && G.syncMonsterAlias();
  return at;
}
// Swipe up inside the page by trusted touch (an opened management list).
async function swipe(H, dy) {
  const c = H.__cdp || (H.__cdp = await H.page.context().newCDPSession(H.page));
  // A touch-sourced scroll gesture (trusted input, as a finger drag).
  const box = await H.page.evaluate(() => { const e = document.querySelector('#inlineslot'); if (!e) return null; const r = e.getBoundingClientRect(); return { y: r.y + r.height / 2, top: e.scrollTop, sh: e.scrollHeight, ch: e.clientHeight, ov: getComputedStyle(e).overflowY }; });
  const y0 = Math.round(box ? box.y + 120 : H.height * 0.6);
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 195, y: y0 }] });
  for (let i = 1; i <= 12; i++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 195, y: y0 - Math.min(dy, 200) * i / 12 }] }); await H.page.waitForTimeout(16); }
  await H.page.waitForTimeout(350); // the finger holds still before it lifts: a drag, no fling
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await H.page.waitForTimeout(400);
  const after = await H.page.evaluate(() => { const e = document.querySelector('#inlineslot'); return e ? e.scrollTop : null; });
  await H.page.waitForTimeout(600);
}

(async () => {
  const run = await P.open({ out: OUT, seed: 4242 });
  for (const h of [736, 844]) {
    // C37: the price tag in You > Synergies.
    if (want('c37')) await run.session(h, 'c37-price', async H => {
      await H.newRun();
      await H.prepare('day 30, System here', day);
      await H.prepare('holds Sun Eater\'s Garden (green_thumb + photosynthesis, eats) and Tells (two human skills, free)', () => {
        const G = Scattering.Game, s = G.state.scholar;
        s.synergies = ['sun_garden', 'tells']; s.activeSynergies = ['sun_garden', 'tells'];
        Scattering.ui.rerender();
      });
      await H.sheets();
      await H.tap('[data-pl="menu"]');
      await H.tap('[data-pl-menu="you"]'); await H.page.waitForTimeout(800); await H.sheets();
      for (let i = 0; i < 8 && !(await H.page.evaluate(() => { const d = [...document.querySelectorAll('summary')].find(x => /Synergies/.test(x.innerText)); if (!d) return false; const r = d.getBoundingClientRect(), b = (document.querySelector('#inlineslot') || document.body).getBoundingClientRect(); return r.top >= b.top + 4 && r.bottom <= b.bottom - 4; })); i++) await swipe(H, 150);
      const sumSel = 'summary:has-text("Synergies")';
      // The fling settles before the tap: the list stands still for 400 ms.
      for (let i = 0, last = -1; i < 20; i++) { const top = await H.page.evaluate(() => (document.querySelector('#inlineslot') || {}).scrollTop); if (top === last) break; last = top; await H.page.waitForTimeout(400); }
      await H.page.waitForTimeout(2500); // and any fling has fully ended (a tap that stops a fling is not a click, in any Chrome)
      await H.page.evaluate(() => { const d = [...document.querySelectorAll('details')].find(x => /Synergies/.test((x.querySelector('summary') || {}).innerText || '')); d.dataset.mark = '1'; window.__tog = []; d.addEventListener('toggle', () => window.__tog.push(d.open)); for (const ev of ['touchstart','touchend','pointerdown','pointerup','pointercancel','click']) document.addEventListener(ev, e => window.__tog.push(ev + ':' + (e.target.tagName || '') + (e.defaultPrevented ? '!' : '')), true); });
      await H.tap(sumSel);
      H.check('the Synergies list opens on the tap', await H.page.evaluate(() => { const d = [...document.querySelectorAll('details')].find(x => /Synergies/.test((x.querySelector('summary') || {}).innerText || '')); return !!(d && d.open); }));
      for (let i = 0; i < 3; i++) await swipe(H, 150);
      const txt = await H.page.evaluate(() => { const d = [...document.querySelectorAll('details')].find(x => /Synergies/.test((x.querySelector('summary') || {}).innerText || '')); return d ? d.innerText : ''; });
      H.check('the eating combination shows its price', /Sun Eater.s Garden[\s\S]*kcal\/day/.test(txt), txt.slice(0, 400));
      H.check('the skill-only one shows none', /Tells/.test(txt) && !/Tells[^\n]*kcal/.test(txt), txt.slice(0, 400));
      await H.shot('synergies');
    });

    // C38: a hostile stranger, settled with goods.
    if (want('c38')) await run.session(h, 'c38-talk', async H => {
      await H.newRun();
      await H.prepare('day 30, System here', day);
      await H.tap('[data-pl="setout"]'); await H.page.waitForTimeout(700); await H.sheets();
      const at = await H.prepare('holds Crowd Favorite + Haggle (Paid to Leave), 10 fans, 1000 kcal of jerky in the pantry; a hunting stranger on this place', () => {
        const G = Scattering.Game, s = G.state.scholar, v = G.state.village;
        const at = (function () { let a = null; for (const [x, y] of [[4, 5], [5, 4], [3, 4], [4, 3], [5, 5], [3, 3]]) { if (!G.tileAt(x, y) || (G.isSafeTile && G.isSafeTile(x, y))) continue; a = { x, y }; break; } return a; })();
        G.map.px = at.x; G.map.py = at.y; s.insideHaven = false;
        for (const m of G.worldMonsters().filter(q => q.tx === at.x && q.ty === at.y)) G.removeWorldMonster(m);
        s.abilities = (s.abilities || []).concat([{ id: 'crowd_favorite', level: 1 }, { id: 'haggle', level: 1 }]);
        s.synergies = ['paid_to_leave']; s.activeSynergies = ['paid_to_leave'];
        s.fans = 10;
        v.pantry = [{ id: 'jerky', name: 'Jerky', kcalEach: 100, units: 10 }];
        G.state.strangerNear = { pid: 'vex_marlowe', tx: at.x, ty: at.y, mx: 4, my: 1, intent: 'hunt' };
        Scattering.ui.rerender();
        return at;
      });
      await H.sheets();
      await H.shot('stranger');
      if (!(await H.has('[data-pl-sd="talk"]'))) await H.tap('[data-pl="more"]');
      H.check('Talk is offered', await H.has('[data-pl-sd="talk"]'));
      const tw = await H.text('[data-pl-sd="talk"]') || '';
      H.check('Talk shows the goods it may cost before you press', /kcal of goods/.test(tw), tw);
      await H.shot('talk-choice');
      await H.tap('[data-pl-sd="talk"]'); await H.page.waitForTimeout(800); await H.sheets();
      const pg = await H.text('.pl') || '';
      H.check('the screen says what was paid', /kcal of goods/.test(pg), pg.slice(0, 600));
      H.check('they went', await H.page.evaluate(() => !Scattering.Game.state.strangerNear));
      await H.fits('after the settled talk');
      await H.shot('settled');
    });

    // C41: Second Omen's two patches on the card.
    for (const known of [false, true]) if (want('c41')) await run.session(h, known ? 'c41-patches-known' : 'c41-patches', async H => {
      await H.newRun();
      await H.prepare('day 60, System here, every neighbour\'s adults gone (titanAlone, as titan-alone-browser)', day, true);
      await H.tap('[data-pl="setout"]'); await H.page.waitForTimeout(700); await H.sheets();
      await H.prepare('the Herald on a place beside Haven, two companions walking with you' + (known ? '; the Herald known (codex stage slain, as fight-fixture known)' : ''), (known) => {
        const G = Scattering.Game, s = G.state.scholar, v = G.state.village;
        let at = null;
        for (const [x, y] of [[4, 5], [5, 4], [3, 4], [4, 3], [5, 5], [3, 3]]) { if (!G.tileAt(x, y) || (G.isSafeTile && G.isSafeTile(x, y))) continue; at = { x, y }; break; }
        G.map.px = at.x; G.map.py = at.y; s.insideHaven = false;
        G.state.village.positions = {};
        for (const m of G.worldMonsters().filter(q => q.tx === at.x && q.ty === at.y)) G.removeWorldMonster(m);
        const ids = v.roster.filter(id => id !== G.villagerId).slice(0, 2);
        v.party = ids.slice(); v.followers = [];
        G.worldMonsters().push({ id: 'herald', tx: at.x, ty: at.y, wave: 4, mx: 2, my: 2, size: 3, hp: 700, maxHp: 700, stance: null, fearTurns: 0, veteran: false, variant: null, lostSight: 0, titan: true });
        G.syncMonsterAlias && G.syncMonsterAlias();
        if (known) G.ensureMonsterEntry('herald').stage = 'slain';
        s.mx = 0; s.my = 2;
        Scattering.ui.rerender(); window.scrollTo(0, 0);
      }, known);
      await H.redraw();
      if (!(await H.has('[data-pl-sd="strike"]'))) await H.tap('[data-pl="more"]');
      await H.tap('[data-pl-sd="strike"]');
      await H.page.waitForTimeout(3500); await H.redraw();
      H.check('the fight is on the card', await H.has('.pl-fc'));
      const n = await H.prepare('its next move is Second Omen (moveAtk), and its turn comes', () => {
        const G = Scattering.Game, f = G.tbfight, m = f.fighters.find(x => (x.mdef || {}).id === 'herald');
        const omen = m.mdef.attacks.find(a => a.name === 'Second Omen');
        m.telegraph = null; m.moveAtk = omen; m.moveOdds = [{ name: omen.name, pct: 100 }];
        // Your people stand apart.
        const us = f.fighters.filter(x => x.kind === 'villager');
        if (us[0]) { us[0].mx = 7; us[0].my = 7; }
        if (us[1]) { us[1].mx = 7; us[1].my = 1; }
        return { us: us.length };
      });
      H.check('two companions in the fight', n && n.us >= 1, n);
      for (let i = 0; i < 4; i++) {
        const tg = await H.page.evaluate(() => { const f = Scattering.Game.tbfight; const m = f && f.fighters.find(x => (x.mdef || {}).id === 'herald'); return m && m.telegraph ? { name: m.telegraph.attackName, n: (m.telegraph.cells || []).length } : null; });
        if (tg && tg.name === 'Second Omen') break;
        if (await H.has('[data-pl-fc^="end"]')) await H.tap('[data-pl-fc^="end"]');
        else if (await H.has('[data-pl-fc="end"]')) await H.tap('[data-pl-fc="end"]');
        else break;
        await H.page.waitForTimeout(2500); await H.sheets();
      }
      const tg = await H.page.evaluate(() => { const f = Scattering.Game.tbfight; const m = f && f.fighters.find(x => (x.mdef || {}).id === 'herald'); return m && m.telegraph ? { name: m.telegraph.attackName, n: (m.telegraph.cells || []).length, cue: m.telegraph.cueText } : null; });
      H.check('Second Omen is marked: more than one patch of white', !!tg && tg.name === 'Second Omen' && tg.n > 9, tg);
      await H.redraw();
      const pg = await H.text('.pl') || '';
      if (known) H.check('known, the card says two patches', /TWO patches|two patches/i.test(pg), pg.slice(0, 600));
      else H.check('unknown, the card does not name it (if you do not know, it does not show)', !/Second Omen|two patches/i.test(pg), pg.slice(0, 600));
      await H.fits('the omen on the card');
      await H.shot('omen');
    });

    // C42: the pact's tell.
    if (want('c42')) await run.session(h, 'c42-tell', async H => {
      await H.newRun();
      await H.prepare('day 30, System here', day);
      await H.tap('[data-pl="setout"]'); await H.page.waitForTimeout(700); await H.sheets();
      await H.prepare('two plotters (intent set) and one loyal walk with you; the sweep runs (as on arrival)', () => {
        const G = Scattering.Game, v = G.state.village;
        const ids = v.roster.filter(id => id !== G.villagerId).slice(0, 3);
        v.party = ids.slice(); v.followers = [];
        v.betray = {};
        ids.forEach((id, i) => { v.betray[id] = { intent: i < 2, evaluated: true, suspicion: 0, cuesSeen: [] }; });
        v.pact = null; v.sweepSig = null;
        G.betrayalSweep();
        Scattering.ui.rerender();
      });
      await H.sheets();
      const pg = await H.text('.pl') || '';
      H.check('the tell is on the screen', /heads together/.test(pg), pg.slice(0, 600));
      await H.fits('the tell');
      await H.shot('tell');
    });
  }
  await run.close('c37-42-browser');
})().catch(e => { console.error(e); process.exit(1); });
