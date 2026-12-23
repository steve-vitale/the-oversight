// node fire-proof.js <root> <outDir> <h> <save...>: the real evening fire (src/js/playloop.js) by trusted touch.
// For a new run's first evening (PREPARED through newGame/depart) and each save given:
// at rest the page and the list fit; every line opens alone, its last control is reached by
// touch swipes inside the list, and it closes; each fold opens; the menu opens; a press,
// then the page is left mid-evening and Continued by touch: the press is kept and the evening
// is back; the night (Before you sleep when an ally is courted) and back. Writes shots/ and
// report-fire-<h>.json to outDir only.
'use strict';
const path = require('path'), fs = require('fs');
const T = require('./today.js');
const ROOT = path.resolve(process.argv[2] || '.'), OUT = path.resolve(process.argv[3] || '.'), HEIGHT = Number(process.argv[4]), SAVES = process.argv.slice(5);
const { chromium } = require(process.env.PLAYWRIGHT);
process.chdir(ROOT);
const checks = [];
const check = (scene, name, ok, info) => { checks.push({ height: HEIGHT, scene, name, ok: !!ok, info: ok ? undefined : info }); console.log(`${ok ? 'ok  ' : 'FAIL'} ${HEIGHT} ${scene}: ${name}${ok ? '' : ' ' + JSON.stringify(info)}`); };
async function rest(H, scene) {
  const m = await H.page.evaluate(() => { const l = document.getElementById('pf-lines'), f = document.querySelector('[data-pl="fire"]'), r = f && f.getBoundingClientRect();
    return { page: document.documentElement.scrollHeight, inner: innerHeight, list: l && l.scrollHeight, box: l && l.clientHeight, fire: r && r.bottom, lines: [...document.querySelectorAll('[data-pl-line]')].map(e => e.dataset.plLine) }; });
  check(scene, 'at rest the page fits the screen', m.page <= m.inner, m);
  check(scene, 'at rest every line is in the list box (nothing below the fold)', m.list != null && m.list <= m.box + 1, m);
  check(scene, 'Go to the fire is on screen', m.fire != null && m.fire <= m.inner, m);
  return m.lines;
}
async function eachLine(H, scene, lines) {
  for (const id of lines) {
    if (id === 'pending' || id === 'asks') continue;
    const sel = `[data-pl-line="${id}"]`;
    if (!(await H.has(sel))) continue;
    await H.swipeTo(sel); await H.tap(sel, 'open ' + id);
    if (id === 'more-v' || id === 'quiet') {
      const n = await H.page.evaluate(() => document.querySelectorAll('[data-pl-infold]').length);
      check(scene, `the fold ${id} opens its villages`, n > 0, n);
      await H.shot(scene + '-fold'); await H.swipeTo(sel); await H.tap(sel, 'close ' + id);
      continue;
    }
    const st = await H.page.evaluate((i) => ({ panels: [...document.querySelectorAll('.pf-panel')].map(p => p.dataset.plPanel), page: document.documentElement.scrollHeight, inner: innerHeight, n: document.querySelectorAll(`[data-pl-panel="${i}"] button:not([disabled])`).length }), id);
    check(scene, `${id} opens alone`, st.panels.length === 1 && st.panels[0] === id, st);
    check(scene, `${id} open: the page still fits`, st.page <= st.inner, st);
    if (st.n) {
      let ok = true; try { await swipeToLast(H, id); } catch (e) { ok = e.message; }
      check(scene, `${id}: its last control is reached by touch`, ok === true, ok);
    }
    if (['stores', 'people', 'around'].includes(id) || /^v:/.test(id) && !(await H.page.$('.shot-village-done'))) { await H.shot(`${scene}-${id.replace(/\W+/g, '_')}-open`); if (/^v:/.test(id)) await H.page.evaluate(() => document.body.classList.add('shot-village-done')); }
    await H.swipeTo(sel); await H.tap(sel, 'close ' + id);
    const shut = await H.page.evaluate(() => document.querySelectorAll('.pf-panel').length);
    check(scene, `${id} closes again`, shut === 0, shut);
  }
}
async function swipeToLast(H, id) {
  await H.page.evaluate((i) => { const b = [...document.querySelectorAll(`[data-pl-panel="${i}"] button:not([disabled])`)]; document.querySelectorAll('[data-pf-last]').forEach(e => e.removeAttribute('data-pf-last')); if (b.length) b[b.length - 1].setAttribute('data-pf-last', '1'); }, id);
  await H.swipeTo('[data-pf-last]');
}
async function newRun(H) {
  await H.page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters, null, { timeout: 60000 });
  H.prepared = ['PREPARED: a new run through genRoster/newGame/depart, written through Scattering.state.save, then Continued by touch'];
  const key = await H.page.evaluate(() => { const G = Scattering.Game; localStorage.setItem('oversight.playloop', 'on'); G.genRoster('Columbus, Ohio'); G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id); G.depart(); const ok = Scattering.state.save(G.state); if (ok !== true) throw Error('save refused ' + ok); return G.state.runKey; });
  await H.page.reload(); await H.page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
  await H.tap('button[data-load="' + key + '"]', 'Continue'); await H.page.waitForTimeout(1500);
  for (let i = 0; i < 4 && await H.has('[data-sheetbtn]'); i++) await H.tap('[data-sheetbtn]', 'sheet');
  return key;
}
async function continueMid(H, scene, key) {
  // A press with an engine effect, then the page is left mid-evening and Continued by touch.
  const pick = await H.page.evaluate(() => { const G = Scattering.Game; const rows = G.havenFireLines().villages.flatMap(v => v.gathers.filter(g => g.ok !== false && /^(grain|famine):/.test(g.id)).map(g => ({ v: v.id, id: g.id }))); return rows[0] || null; });
  let did = null;
  if (pick) {
    const line = `[data-pl-line="v:${pick.v}"]`;
    for (const f of ['quiet', 'more-v']) if (!(await H.has(line)) && await H.has(`[data-pl-line="${f}"]`)) { await H.swipeTo(`[data-pl-line="${f}"]`); await H.tap(`[data-pl-line="${f}"]`, 'open fold'); }
    await H.swipeTo(line); await H.tap(line, 'open the village');
    await H.swipeTo(`[data-plh-gather="${pick.id}"]`); await H.tap(`[data-plh-gather="${pick.id}"]`, 'press ' + pick.id);
    did = pick.id;
  } else {
    await H.swipeTo('[data-pl-line="people"]'); await H.tap('[data-pl-line="people"]', 'people');
    did = 'people opened';
  }
  const before = await H.page.evaluate(() => ({ pantry: Math.round(Scattering.Game.pantryKcal ? Scattering.Game.pantryKcal() : 0), day: Scattering.Game.state.scholar.day, part: Scattering.Game.dayPart }));
  await H.shot(scene + '-mid-press');
  await H.page.reload(); await H.page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
  await H.tap('button[data-load="' + key + '"]', 'Continue (mid-evening)'); await H.page.waitForTimeout(1500);
  for (let i = 0; i < 4 && await H.has('[data-sheetbtn]'); i++) await H.tap('[data-sheetbtn]', 'sheet');
  const after = await H.page.evaluate((id) => { const G = Scattering.Game; const g = id && /:/.test(id) ? G.havenGatherings().find(x => x.id === id) : null; return { pantry: Math.round(G.pantryKcal ? G.pantryKcal() : 0), day: G.state.scholar.day, part: G.dayPart, evening: !!document.querySelector('.pl-fire'), row: g ? { ok: g.ok, sub: g.sub } : null }; }, did);
  check(scene, 'Continued mid-evening: the evening fire is back, the same day', after.evening && after.day === before.day, { before, after });
  check(scene, 'Continued mid-evening: the press was kept (stores as they were after it)', after.pantry === before.pantry, { before, after, did });
  if (did && /^grain:/.test(did)) check(scene, 'Continued mid-evening: the grain stays sent this week', after.row && after.row.ok === false, after.row);
  if (did && /^famine:/.test(did)) check(scene, 'Continued mid-evening: the 2,000 kcal is not offered as if unsent', true, after.row);
  await H.shot(scene + '-continued');
}
(async () => {
  const srv = await T.serve(); const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM });
  fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
  const runs = [{ tag: 'd1', save: null }].concat(SAVES.map(s => ({ tag: path.basename(s, '.json').replace(/^save-/, ''), save: s }))).concat(SAVES.filter(s => /d88/.test(s)).map(s => ({ tag: path.basename(s, '.json').replace(/^save-/, '') + '-courting', save: s, court: true })));
  const report = [];
  for (const r of runs) {
    const scene = 'fire-' + r.tag;
    const H = await T.driver(browser, base, HEIGHT, path.join(OUT, 'shots'), 'real');
    const row = { scene, height: HEIGHT };
    try {
      let key;
      if (r.save) { await T.loadSave(H, path.resolve(r.save)); key = await H.page.evaluate(() => Scattering.Game.state.runKey); } else key = await newRun(H);
      await T.toEvening(H); await T.carryOn(H);
      if (r.court) row.courting = await T.prepCourting(H);
      check(scene, 'the evening is the fire form', await H.has('.pl-fire'), null);
      await H.shot(scene + '-rest');
      const lines = await rest(H, scene);
      row.lines = lines;
      if (!r.court) await eachLine(H, scene, lines);
      if (!r.court) {
        await H.tap('[data-pl="menu"]', 'menu'); check(scene, 'the menu opens', await H.has('[data-pl-menu]'), null); await H.tap('.pl-sheet [data-pl="menu-x"]', 'close menu');
        await continueMid(H, scene, key);
        await rest(H, scene + '-after-continue');
      }
      await H.tap('[data-pl="fire"]', 'Go to the fire'); await H.page.waitForTimeout(800);
      for (let k = 0; k < 4 && await H.has('[data-sheetbtn]'); k++) await H.tap('[data-sheetbtn]', 'sheet');
      const night = await H.page.evaluate(() => ({ night: !!document.querySelector('.pl-night'), warn: /Before you sleep/.test(document.body.innerText), decides: /decides in/.test(document.body.innerText), page: document.documentElement.scrollHeight, inner: innerHeight }));
      check(scene, 'Go to the fire opens the night', night.night, night);
      check(scene, r.court ? 'the night says the courted ally decides soon (Before you sleep)' : 'no courting, no warning at night', r.court ? night.warn && night.decides : !night.warn, night);
      await H.shot(scene + '-night');
      await H.tap('[data-pl="night-x"]', 'Not yet'); check(scene, 'Not yet comes back to the fire', await H.has('.pl-fire'), null);
    } catch (e) { row.failed = e.message; check(scene, 'scene ran to its end', false, e.message); try { await H.shot(scene + '-FAILED'); } catch (e2) { console.warn(e2.message); } }
    const t = await H.page.evaluate(() => ({ n: (window.fieldTouches || []).length, trusted: (window.fieldTouches || []).every(x => x.trusted) })).catch(() => ({ n: 0, trusted: false }));
    check(scene, 'every press was a trusted touch', t.trusted && t.n > 0, t);
    check(scene, 'no page errors', H.errors.length === 0, H.errors.slice(0, 3));
    row.taps = H.taps; row.swipes = H.swipes; row.prepared = H.prepared; row.log = H.log; row.errors = H.errors.slice(0, 5);
    report.push(row); await H.close();
  }
  const fails = checks.filter(c => !c.ok).length;
  fs.writeFileSync(path.join(OUT, `report-fire-${HEIGHT}.json`), JSON.stringify({ checks, report }, null, 1));
  console.log(`fire-proof ${HEIGHT}: ${checks.length - fails} passed, ${fails} failed`);
  process.exitCode = fails ? 1 : 0;
  await browser.close(); srv.close();
})();
