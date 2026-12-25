'use strict';
// A damaged save costs one save, not the run (w16 2026-12-25). The damage is
// PREPARED: the bytes in storage are spoiled as the page loads, after the last
// page has written its own save on the way out. The title, the card and
// Continue are the real ones, by touch.
const { SCENES } = require('../screen-truth-check');
const RUN = 'scattering-save-v1-', COPY = 'scattering-earlier-save-';

async function reopen(P, damage) {
  if (!P.spoiler) {
    P.spoiler = true;
    await P.page.addInitScript(([run, copy]) => {
      const how = window.name; if (!/^spoil-/.test(how)) return; window.name = '';
      const key = Object.keys(localStorage).find(k => k.indexOf(run) === 0);
      const cut = k => { const v = localStorage.getItem(k); localStorage.setItem(k, v.slice(0, v.length >> 1)); };
      if (how === 'spoil-empty') localStorage.setItem(key, ''); else cut(key);
      if (how === 'spoil-both') cut(copy + key);
    }, [RUN, COPY]);
  }
  await P.page.evaluate(d => { window.name = d; }, damage ? 'spoil-' + damage : '');
  await P.page.reload();
  await P.page.waitForFunction(() => document.body && document.body.innerText.includes('New Expedition'), null, { timeout: 120000 });
  await P.page.waitForTimeout(400);
}
const title = P => P.page.evaluate(() => { const el = document.getElementById('saves'), b = el && el.querySelector('[data-load]'), r = b && b.getBoundingClientRect();
  return { text: el ? el.innerText : null, cards: document.querySelectorAll('#saves .card').length, wide: document.documentElement.scrollWidth <= innerWidth, button: r && { h: r.height, inside: r.left >= 0 && r.right <= innerWidth } }; });
const disk = P => P.page.evaluate(([run, copy]) => { const k = Object.keys(localStorage), key = (k.find(x => x.indexOf(run) === 0) || ''), get = x => { try { const s = JSON.parse(localStorage.getItem(x)); return s && { day: s.scholar.day, seq: s.saveSeq }; } catch (e) { return null; } };
  return { run: key && get(key), copy: get(k.find(x => x.indexOf(copy) === 0)), aside: k.filter(x => x.indexOf('scattering-save-quarantine-scattering') === 0).length }; }, [RUN, COPY]);

SCENES['save-damaged'] = async (P, t) => {
  await P.prep(G => { G.state.scholar.day = 12; G.save(); G.save(); return true; });
  await reopen(P, '');
  let s = await title(P);
  t('a save that can be read says nothing about damage', s.cards === 1 && !/damaged|back to day/.test(s.text), s);
  await P.tap('[data-load]');
  for (const how of ['cut', 'empty']) {
    await reopen(P, how);
    s = await title(P); const d = await disk(P);
    t(how + ': the title says the last save was damaged and which day this is', s.cards === 1 && s.text.includes('The last save was damaged') && s.text.includes('you are back to day ' + (d.copy || {}).day) && d.copy.day === 12, { s, d });
    t(how + ': it claims the damaged save was set aside only when it was', /set aside \(not deleted\)/.test(s.text) === (how === 'cut') && d.aside === 1, { s, d });
    t(how + ': it fits the phone and Continue is a full button', s.wide && s.button.inside && s.button.h >= 30, s);
    await P.shot('save-damaged-' + how);
    await P.tap('[data-load]');
    const g = await P.page.evaluate(() => { const G = Scattering.Game; return { day: G.state.scholar.day, seq: G.state.saveSeq, title: document.body.innerText.includes('New Expedition') }; });
    t(how + ': Continue by touch opens that day', g.day === 12 && !g.title, g);
    await P.shot('save-damaged-' + how + '-continued');
  }
  await reopen(P, '');
  s = await title(P);
  t('played on, it is an ordinary save again', s.cards === 1 && !/damaged/.test(s.text), s);
};
SCENES['save-lost'] = async (P, t) => {
  await P.prep(G => { G.save(); G.save(); return true; });
  await reopen(P, 'both');
  const s = await title(P);
  t('with both unreadable, the title says so and offers nothing', s.cards === 0 && s.text.includes('was damaged and can’t be opened') && s.text.includes('set aside (not deleted)'), s);
  await P.shot('save-lost');
};
