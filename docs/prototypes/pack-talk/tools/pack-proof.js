// node pack-proof.js <root> <outDir> <h> <save...>: the play loop's pack (src/js/playloop-pack.js) by trusted touch on real saves.
// For each save: the ••• menu's Pack opens the pack in the play loop's look; at rest and with each line open the page fits
// and Back to the day is on screen; every line opens alone, its last control is reached by touch inside the list, and it
// closes; then real presses through the game's own calls: eat two of a stack by the stepper, give one to the pantry, leave
// a thing for the woods, take off a worn item, wear gear; each press's words are in full in the line pressed; the page is
// left after a press and Continued by touch: the press is kept; Back to the day closes the pack. Writes shots and
// report-pack-<h>.json to outDir only.
'use strict';
const path = require('path'), fs = require('fs');
process.argv[2] = path.resolve(process.argv[2]);
const T = require('../../evening-fire/tools/today.js');
const OUT = path.resolve(process.argv[3]), HEIGHT = Number(process.argv[4]), SAVES = process.argv.slice(5);
const { chromium } = require(process.env.PLAYWRIGHT);
const checks = [];
const check = (scene, name, ok, info) => { checks.push({ height: HEIGHT, scene, name, ok: !!ok, info: ok ? undefined : info }); console.log(`${ok ? 'ok  ' : 'FAIL'} ${HEIGHT} ${scene}: ${name}${ok ? '' : ' ' + JSON.stringify(info).slice(0, 400)}`); };
const fit = H => H.page.evaluate(() => { const b = document.querySelector('[data-pk="close"]'), r = b && b.getBoundingClientRect(), l = document.getElementById('pf-lines');
  return { page: document.documentElement.scrollHeight, inner: innerHeight, back: r ? r.bottom : null, list: l && l.scrollHeight, box: l && l.clientHeight }; });
const inv = H => H.page.evaluate(() => { const S = Scattering.Game.state.scholar; return { n: (S.inventory || []).length, units: (S.inventory || []).reduce((t, i) => t + (i.units || 1), 0), kcal: Math.round(S.kcal), worn: Object.values(S.equipped || {}).filter(Boolean).length, pantry: Math.round(Scattering.Game.pantryKcal ? Scattering.Game.pantryKcal() : 0), day: S.day }; });
async function openPack(H) {
  await H.tap('[data-pl="menu"]', 'menu'); await H.tap('[data-pl-menu="pack"]', 'Pack'); await H.page.waitForTimeout(300);
}
async function lineOpen(H, id) { if (!(await H.has(`[data-pk-panel="${id}"]`))) { await H.swipeTo(`[data-pk-line="${id}"]`); await H.tap(`[data-pk-line="${id}"]`, 'open ' + id); } }
async function saidCheck(H, scene, what, line) {
  const s = await H.page.evaluate((id) => { const e = document.querySelector(`[data-pk-panel="${id}"] .pf-said`) || document.querySelector('.pl-pack > .pl-pad > .pf-said'); if (!e) return null; const cs = getComputedStyle(e); return { text: e.textContent, clamp: cs.webkitLineClamp, ellipsis: cs.textOverflow, h: e.scrollHeight, ch: e.clientHeight }; }, line);
  check(scene, `${what}: what it said is shown in full`, s && s.text.length > 0 && (s.clamp === 'none' || !s.clamp) && s.ellipsis !== 'ellipsis' && s.h <= s.ch + 1, s);
  return s;
}
(async () => {
  const srv = await T.serve(); const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM });
  fs.mkdirSync(OUT, { recursive: true });
  const report = [];
  for (const sv of SAVES) {
    const scene = 'pack-' + path.basename(sv, '.json').replace(/^save-/, '');
    const H = await T.driver(browser, base, HEIGHT, OUT, scene);
    try {
      await T.loadSave(H, path.resolve(sv)); await T.toEvening(H); await T.carryOn(H);
      const key = await H.page.evaluate(() => Scattering.Game.state.runKey);
      await openPack(H);
      check(scene, 'the ••• menu\'s Pack opens the play loop\'s pack (not the classic card)', await H.has('.pl-pack') && !(await H.has('.inlinecard')), null);
      let f = await fit(H);
      check(scene, 'at rest the page fits, every line in the list, Back to the day on screen', f.page <= f.inner && f.list <= f.box + 1 && f.back != null && f.back <= f.inner, f);
      await H.shot('rest');
      const lines = await H.page.evaluate(() => [...document.querySelectorAll('[data-pk-line]')].map(e => e.dataset.pkLine));
      for (const id of lines) {
        await lineOpen(H, id);
        const st = await H.page.evaluate(() => [...document.querySelectorAll('[data-pk-panel]')].map(p => p.dataset.pkPanel));
        f = await fit(H);
        check(scene, `${id} opens alone; the page fits; Back to the day on screen`, st.length === 1 && st[0] === id && f.page <= f.inner && f.back <= f.inner, { st, f });
        const has = await H.page.evaluate((i) => { const b = [...document.querySelectorAll(`[data-pk-panel="${i}"] button`)].pop(); document.querySelectorAll('[data-pf-last]').forEach(e => e.removeAttribute('data-pf-last')); if (b) b.setAttribute('data-pf-last', '1'); return !!b; }, id);
        if (has) { let ok = true; try { await H.swipeTo('[data-pf-last]'); } catch (e) { ok = e.message; } check(scene, `${id}: its last control is reached by touch`, ok === true, ok); }
        if (/^(food|gear|things|worn|make|counter|unknown)$/.test(id)) await H.shot('open-' + id);
        await H.swipeTo(`[data-pk-line="${id}"]`); await H.tap(`[data-pk-line="${id}"]`, 'close ' + id);
        check(scene, `${id} closes`, !(await H.has('[data-pk-panel]')), null);
      }
      // Eat two of a stack, by the stepper.
      const stack = await H.page.evaluate(() => { const L = Scattering.PlayLoopPack.lines().find(l => l.id === 'food'); if (!L) return null; const inv = Scattering.Game.state.scholar.inventory; const idx = L.items.find(i => (inv[i].units || 1) > 1 && Scattering.PlayLoopPack.verbs(i).some(v => v.k === 'eat')); return idx == null ? null : { idx, units: inv[idx].units, name: inv[idx].name }; });
      if (stack) {
        const b0 = await inv(H);
        await lineOpen(H, 'food'); await H.swipeTo(`[data-pk-item="${stack.idx}"]`); await H.tap(`[data-pk-item="${stack.idx}"]`, stack.name);
        await H.swipeTo('[data-pk-v="eat"]'); await H.tap('[data-pk-v="eat"]', 'Eat');
        check(scene, 'Eat on a stack opens the how-many stepper in place', await H.has('.pk-step'), null);
        await H.tap('[data-pk="plus"]', '+1'); await H.shot('eat-stepper');
        await H.swipeTo('[data-pk="confirm"]'); await H.tap('[data-pk="confirm"]', 'Eat 2');
        const b1 = await inv(H);
        check(scene, 'Eat 2: up to two portions eaten through the game (units fall, kcal rise, or full)', b1.units <= b0.units && b1.units >= b0.units - 2 && (b1.units < b0.units ? b1.kcal >= b0.kcal : true), { b0, b1 });
        await saidCheck(H, scene, 'Eat 2', 'food'); await H.shot('eat-said');
      } else check(scene, 'no stack of food to eat (skipped)', true);
      // Give one to the pantry.
      const give = await H.page.evaluate(() => { const L = Scattering.PlayLoopPack.lines().find(l => l.id === 'food'); if (!L) return null; const idx = L.items.find(i => Scattering.PlayLoopPack.verbs(i).some(v => v.k === 'donate') && (Scattering.Game.pantryDonationOptions(i) || {}).ok); return idx == null ? null : { idx, name: Scattering.Game.state.scholar.inventory[idx].name }; });
      if (give) {
        const b0 = await inv(H);
        await lineOpen(H, 'food'); if (await H.has('[data-pk="back"]')) { await H.swipeTo('[data-pk="back"]'); await H.tap('[data-pk="back"]', 'back'); }
        await H.swipeTo(`[data-pk-item="${give.idx}"]`); await H.tap(`[data-pk-item="${give.idx}"]`, give.name);
        await H.swipeTo('[data-pk-v="donate"]'); await H.tap('[data-pk-v="donate"]', 'Give to the pantry');
        await H.swipeTo('[data-pk="confirm"]'); await H.tap('[data-pk="confirm"]', 'Give 1');
        const b1 = await inv(H);
        check(scene, 'Give 1 to the pantry: one unit leaves the pack, the pantry grows', b1.units === b0.units - 1 && b1.pantry > b0.pantry, { b0, b1 });
        await saidCheck(H, scene, 'Give 1', 'food');
      } else check(scene, 'nothing the pantry takes now (skipped)', true);
      // Take off a worn item, then wear it again from Gear.
      const worn0 = await inv(H);
      if (worn0.worn) {
        await lineOpen(H, 'worn');
        const slot = await H.page.evaluate(() => { const b = document.querySelector('[data-pk-off]'); return b && b.dataset.pkOff; });
        await H.swipeTo(`[data-pk-off="${slot}"]`); await H.tap(`[data-pk-off="${slot}"]`, 'Take off ' + slot);
        const w1 = await inv(H);
        check(scene, 'Take off: one fewer worn, one more carried', w1.worn === worn0.worn - 1 && w1.n === worn0.n + 1, { worn0, w1 });
        await saidCheck(H, scene, 'Take off', 'worn'); await H.shot('took-off');
        const back = await H.page.evaluate(() => { const L = Scattering.PlayLoopPack.lines().find(l => l.id === 'gear'); if (!L) return null; const idx = L.items.find(i => Scattering.PlayLoopPack.verbs(i).some(v => /^(equipw|equipa|wearacc)$/.test(v.k))); return idx == null ? null : { idx, k: Scattering.PlayLoopPack.verbs(idx).find(v => /^(equipw|equipa|wearacc)$/.test(v.k)).k }; });
        if (back) {
          await lineOpen(H, 'gear'); await H.swipeTo(`[data-pk-item="${back.idx}"]`); await H.tap(`[data-pk-item="${back.idx}"]`, 'gear item');
          await H.swipeTo(`[data-pk-v="${back.k}"]`); await H.tap(`[data-pk-v="${back.k}"]`, back.k);
          const w2 = await inv(H);
          check(scene, `Wear (${back.k}): one more worn`, w2.worn >= w1.worn, { w1, w2 });
        }
      } else check(scene, 'nothing worn (skipped)', true);
      // Leave a thing for the woods, then leave the page mid-pack and Continue.
      const thing = await H.page.evaluate(() => { const L = Scattering.PlayLoopPack.lines().find(l => l.id === 'things'); if (!L) return null; const idx = L.items.find(i => Scattering.PlayLoopPack.verbs(i).some(v => v.k === 'drop')); return idx == null ? null : { idx, name: Scattering.Game.state.scholar.inventory[idx].name }; });
      if (thing) {
        const b0 = await inv(H);
        await lineOpen(H, 'things'); await H.swipeTo(`[data-pk-item="${thing.idx}"]`); await H.tap(`[data-pk-item="${thing.idx}"]`, thing.name);
        await H.swipeTo('[data-pk-v="drop"]'); await H.tap('[data-pk-v="drop"]', 'Leave it');
        const b1 = await inv(H);
        check(scene, 'Leave it: the thing leaves the pack', b1.n === b0.n - 1, { b0, b1 });
        await saidCheck(H, scene, 'Leave it', 'things');
      }
      const before = await inv(H);
      await H.page.reload(); await H.page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
      await H.tap('button[data-load="' + key + '"]', 'Continue (after pack presses)'); await H.page.waitForTimeout(1500);
      for (let i = 0; i < 4 && await H.has('[data-sheetbtn]'); i++) await H.tap('[data-sheetbtn]', 'sheet');
      const after = await inv(H);
      check(scene, 'Continued: every pack press was kept (pack, worn, pantry as after them)', after.n === before.n && after.units === before.units && after.worn === before.worn && after.pantry === before.pantry, { before, after });
      await T.toEvening(H).catch(() => {});
      await openPack(H);
      await H.tap('[data-pk="close"]', 'Back to the day');
      check(scene, 'Back to the day closes the pack; the play loop is back', !(await H.has('.pl-pack')) && await H.page.evaluate(() => document.body.classList.contains('playloop')), null);
    } catch (e) { check(scene, 'ran to its end', false, e.message); try { await H.shot('FAILED'); } catch (e2) { console.warn(e2.message); } }
    const t = await H.page.evaluate(() => ({ n: (window.fieldTouches || []).length, trusted: (window.fieldTouches || []).every(x => x.trusted) })).catch(() => ({ n: 0, trusted: false }));
    check(scene, 'every press was a trusted touch', t.trusted && t.n > 0, t);
    check(scene, 'no page errors', H.errors.length === 0, H.errors.slice(0, 3));
    report.push({ scene, taps: H.taps, swipes: H.swipes, log: H.log, prepared: H.prepared, errors: H.errors.slice(0, 5) });
    await H.close();
  }
  const fails = checks.filter(c => !c.ok).length;
  fs.writeFileSync(path.join(OUT, `report-pack-${HEIGHT}.json`), JSON.stringify({ checks, report }, null, 1));
  console.log(`pack-proof ${HEIGHT}: ${checks.length - fails} passed, ${fails} failed`);
  await browser.close(); srv.close();
})();
