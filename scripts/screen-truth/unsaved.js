'use strict';
// A save that fails is said at once, stays said until one succeeds, and is
// said again on the title (w16 2026-12-25). The full store is PREPARED: every
// free character is taken, as another app's data or a very long run would, the
// earlier copy has already given up its room, and the run has grown past its
// last save by 4,000 characters (`padding`).
// The night, the meal, the journey and Continue are the real ones, by touch.
const { SCENES, newRun } = require('../screen-truth-check');
const fill = P => P.page.evaluate(() => {
  for (const k of Object.keys(localStorage)) if (k.indexOf('scattering-earlier-save-') === 0) localStorage.removeItem(k);
  for (let n = 1 << 20; n >= 1;) { try { localStorage.setItem('filler' + localStorage.length, 'x'.repeat(n)); } catch (e) { n = n >> 1; } }
  Scattering.Game.state.padding = 'x'.repeat(4000);
  return true;
});
const empty = P => P.page.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.indexOf('filler') === 0) localStorage.removeItem(k); });
const look = P => P.page.evaluate(() => {
  const el = document.getElementById('unsaved'), b = el.getBoundingClientRect(), on = getComputedStyle(el).display !== 'none';
  const hit = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
  const over = [...document.querySelectorAll('button, [role=button], [data-pl]')].filter(e => { const r = e.getBoundingClientRect(); return e !== el && r.width && r.height && getComputedStyle(e).visibility !== 'hidden' && on && r.top < b.bottom - 1 && r.bottom > b.top + 1 && r.left < b.right && r.right > b.left; }).map(e => e.textContent.trim().slice(0, 30));
  const G = Scattering.Game, s = G.state && G.state.scholar;
  const k = G.state && G.state.runKey; let kept = null; try { kept = JSON.parse(localStorage.getItem(k)).scholar.day; } catch (e) { kept = null; }
  return { on, text: on ? el.textContent : '', top: Math.round(b.top), seen: hit === el, by: hit === el ? '' : hit && (hit.id + '.' + hit.className + ' ' + hit.textContent.trim().slice(0, 60)), over, day: s && s.day, kept, tall: document.documentElement.scrollHeight - innerHeight };
});
const says = s => s.on && s.seen && s.top === 0 && !s.over.length && s.text === 'Can’t save: storage may be full. Last save: day ' + s.kept + '.';
const wait = (P, ms) => P.page.waitForTimeout(ms);
const title = async P => { await P.page.reload(); await P.page.waitForFunction(() => document.body && document.body.innerText.includes('New Expedition'), null, { timeout: 120000 }); await wait(P, 400); return P.page.evaluate(() => ({ text: document.getElementById('saves').innerText, bar: document.body.classList.contains('has-unsaved'), wide: document.documentElement.scrollWidth <= innerWidth })); };

SCENES['unsaved-journey'] = async (P, t) => {
  await P.prep(G => { G.state.scholar.day = 12; G.save(); return true; });
  t('a run that saves shows no line', !(await look(P)).on);
  await fill(P);
  await P.tap('[data-pl="setout"]'); await wait(P, 900);
  let s = await look(P);
  t('setting out: the first failed save is said within a second, with the day really saved', says(s), s);
  await P.shot('unsaved-journey');
  await P.tap('[data-pl="home"]').catch(() => P.sheets()); await wait(P, 3500);
  s = await look(P);
  t('it stays, and no button lies under it', says(s), s);
  await empty(P);
  await P.page.evaluate(() => Scattering.Game.save());
  t('it goes when a save succeeds', !(await look(P)).on);
};
SCENES['unsaved-night'] = async (P, t) => {
  await P.prep(G => { G.state.scholar.day = 12; G.save(); return true; });
  await fill(P);
  const before = await look(P);
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 });
  await P.tap('[data-pl="fire"]'); await P.sheets();
  await P.tap('[data-pl="sleep"]'); await wait(P, 1500);
  let s = await look(P);
  t('a night: said as soon as the night is over, and the day before it is the one saved', s.day === before.day + 1 && s.kept === before.day && says(s), s);
  await P.page.evaluate(() => Scattering.Game.save());
  const ti = await title(P);
  t('after a reload the title says it on that run', ti.text.includes('Saved on day 12. Later play was not saved: you had reached day 13.') && ti.wide, ti);
  t('the line above the game is not on the title', !ti.bar);
  await P.shot('unsaved-title');
  await empty(P);
  await P.tap('[data-load]'); await wait(P, 600);
  s = await look(P);
  t('Continue opens the saved day, and nothing is claimed once it can save', s.day === 12 && !s.on, s);
  await P.page.evaluate(() => Scattering.Game.save());
  const again = await title(P);
  t('and after a good save the title no longer says it', !again.text.includes('not saved'), again);
};
SCENES['unsaved-meal'] = async (P, t) => {
  await P.prep(G => { const s = G.state.scholar; s.day = 12; s.kcal = 900; s.inventory.push({ name: 'Oat Cake', units: 2, kcalEach: 300, spoilDay: 99, unit: 'cake', kg: 0.2 }); G.save(); return true; });
  await fill(P);
  const before = await P.page.evaluate(() => Scattering.Game.state.scholar.kcal);
  await P.page.evaluate(() => Scattering.ui.runCellAction(() => Scattering.Game.eat())); // the play loop's own press
  await wait(P, 900);
  const s = await look(P), after = await P.page.evaluate(() => Scattering.Game.state.scholar.kcal);
  t('a meal: eaten, and its failed save is said', after > before && says(s), { s, before, after });
};
SCENES['unsaved-new-run'] = async (P, t) => {
  await P.page.evaluate(() => { const G = Scattering.Game; localStorage.removeItem(G.state.runKey); localStorage.removeItem('scattering-saves-index'); });
  await fill(P);
  await P.page.evaluate(() => Scattering.Game.save());
  const s = await look(P);
  t('a run never saved says that nothing is saved yet', s.on && s.text === 'Can’t save: storage may be full. Nothing is saved yet.', s);
  const ti = await title(P);
  t('and the title says that expedition was never saved', ti.text.includes('was never saved. Storage may be full.') , ti);
};
// PREPARED: a phone that refuses storage to this page, as a browser set to block
// it does. The new game is the real one, by touch.
SCENES['unsaved-refused'] = async (P, t) => {
  await P.page.addInitScript(() => Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('prepared', 'SecurityError'); } }));
  await P.page.reload();
  await newRun(P);
  const why = 'This browser won\u2019t let the game save. ';
  let s = await look(P);
  t('a phone with storage switched off plays, and is not called full', s.on && s.seen && !s.over.length && s.text === why + 'Nothing is saved yet.', s);
  await P.shot('unsaved-refused');
  await P.tap('[data-pl="setout"]'); await wait(P, 900);
  s = await look(P);
  t('it stays on the field, with the screen no taller and no button under it', s.on && s.seen && s.top === 0 && !s.over.length && s.tall <= 0 && s.text === why + 'Nothing is saved yet.', s);
  await P.shot('unsaved-refused-field');
};
SCENES['unsaved-blocked-later'] = async (P, t) => {
  await P.prep(G => { const s = G.state.scholar; s.day = 12; s.kcal = 900; s.inventory.push({ name: 'Oat Cake', units: 2, kcalEach: 300, spoilDay: 99, unit: 'cake', kg: 0.2 }); G.save(); return true; });
  await P.page.evaluate(() => { Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('prepared', 'SecurityError'); } }); Scattering.ui.runCellAction(() => Scattering.Game.eat()); });
  await wait(P, 900);
  const s = await look(P), said = await P.page.evaluate(() => document.body.innerText);
  t('blocked after a good save: it does not say that nothing was saved', s.on && s.text === 'This browser won\u2019t let the game save. New play isn\u2019t kept.', s);
  t('and nothing on the screen blames a full phone', !/storage may be full/i.test(said), said.match(/.*may be full.*/gi));
};
// The save after a press keeps to whole turns (docs/TIME-SETTLEMENT.md). The
// fight is PREPARED (startCombat); its enemy turns run at their real speed.
SCENES['saved-between-turns'] = async (P, t) => {
  await P.page.evaluate(() => {
    window.wrote = []; const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      const G = Scattering.Game;
      if (G.state && k === G.state.runKey && /saveAfterPress/.test(new Error().stack)) wrote.push({ fight: !!(G.tbfight && !G.tbfight.over), mine: !!(G.tbfight && G.tbIsPlayerTurn()) });
      return set.apply(this, arguments);
    };
  });
  await P.prep(G => { const s = G.state.scholar; s.health = 100; s.kcal = 2400; G.startCombat('bulldozer'); return true; });
  let enemy = 0;
  for (let i = 0; i < 5; i++) {
    await P.page.waitForFunction(() => { const G = Scattering.Game; return !G.tbfight || G.tbfight.over || G.tbIsPlayerTurn(); }, null, { timeout: 30000 });
    const on = await P.page.evaluate(() => { const G = Scattering.Game; if (!G.tbfight || G.tbfight.over) return null; G.state.scholar.kcal -= 5; Scattering.ui.runCellAction(() => G.tbPlayerWait()); return G.tbIsPlayerTurn(); });
    if (on === null) break;
    if (on === false) enemy++;
    await wait(P, 1200);
  }
  await wait(P, 2500);
  const w = await P.page.evaluate(() => wrote);
  t('enemy turns were drawn after a press', enemy >= 2, enemy);
  t('the run was saved during the fight, and never on the enemy\u2019s turn', w.some(x => x.fight) && w.every(x => !x.fight || x.mine), w);
};
