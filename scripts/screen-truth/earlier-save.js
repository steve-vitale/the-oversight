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
// The copy as the phone holds it: in IndexedDB behind a ticket, or in the small store.
const disk = P => P.page.evaluate(async ([run, copy]) => {
  const k = Object.keys(localStorage), key = (k.find(x => x.indexOf(run) === 0) || ''), near = localStorage.getItem(k.find(x => x.indexOf(copy) === 0));
  const read = raw => { try { const s = JSON.parse(raw); return s && s.scholar ? { day: s.scholar.day, seq: s.saveSeq } : null; } catch (e) { return null; } };
  const all = await new Promise(yes => {
    if (!window.indexedDB) return yes([]);
    const q = indexedDB.open('scattering-earlier-saves'); q.onerror = () => yes([]);
    q.onsuccess = () => { if (!q.result.objectStoreNames.contains('copies')) { q.result.close(); return yes([]); } const g = q.result.transaction('copies').objectStore('copies').getAll(); g.onsuccess = () => { q.result.close(); yes(g.result); }; };
  });
  let ticket = null; try { const t = JSON.parse(near); ticket = t && t.far ? t.far : null; } catch (e) {}
  const rec = all.find(r => ticket && r.ticket === ticket);
  return { run: key && read(localStorage.getItem(key)), copy: read(ticket ? rec && rec.raw : near), ticket: !!ticket, near: (near || '').length, far: all.length, aside: k.filter(x => x.indexOf('scattering-save-quarantine-scattering') === 0).length };
}, [RUN, COPY]);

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

// THE FAR COPY (docs/TIME-SETTLEMENT.md): the real IndexedDB of a real browser.
SCENES['far-copy'] = async (P, t) => {
  await P.prep(G => { for (const d of [12, 13]) { G.state.scholar.day = d; G.save(); } return true; });
  await P.page.waitForTimeout(1500);
  await P.page.evaluate(() => Scattering.Game.save()); await P.page.waitForTimeout(1500);
  let d = await disk(P);
  t('the copy lies in IndexedDB, whole, and the small store keeps only a ticket', d.ticket && d.near < 200 && d.copy && d.copy.day === 13 && d.far === 1, d);
  // Closed in the middle: the save and its copy are asked for and the page goes
  // away in the same moment, at ten different days.
  const seen = [];
  for (let day = 20; day < 30; day++) {
    await P.page.evaluate(n => { const G = Scattering.Game; G.state.scholar.day = n; G.save(); G.save(); location.reload(); }, day).catch(() => {});
    await P.page.waitForFunction(() => document.body && document.body.innerText.includes('New Expedition') && document.querySelector('[data-load]'), null, { timeout: 120000 });
    d = await disk(P); seen.push(d);
    await P.tap('[data-load]'); await P.page.waitForTimeout(300);
  }
  t('closed the moment it is asked for, ten times: there is always a whole copy', seen.every(x => x.run && x.copy && x.far === 1), seen);
  t('and the save itself always got there', seen.every((x, i) => x.run.day === 20 + i), seen);
  await P.page.evaluate(() => { const G = Scattering.Game; G.wipe(); G.over = true; }); await P.page.waitForTimeout(1500);
  d = await disk(P);
  t('the end of the run takes the ticket and the copy', !d.ticket && !d.near && d.far === 0, d);
};
SCENES['far-copy-refused'] = async (P, t) => {
  await P.page.addInitScript(() => { Object.defineProperty(window, 'indexedDB', { configurable: true, value: { open() { const q = {}; setTimeout(() => { q.error = new DOMException('refused (prepared)', 'InvalidStateError'); if (q.onerror) q.onerror(); }); return q; } } }); });
  await P.prep(G => { G.state.scholar.day = 12; G.save(); return true; });
  await reopen(P, '');
  await P.tap('[data-load]');
  await P.page.evaluate(() => Scattering.Game.save()); await P.page.waitForTimeout(500);
  await P.page.evaluate(() => { Scattering.Game.save(); Scattering.Game.save(); });
  await reopen(P, 'cut');
  const s = await title(P);
  t('a browser that refuses it: the damaged save still costs one save', s.cards === 1 && s.text.includes('The last save was damaged') && s.text.includes('you are back to day 12'), s);
};

// THE COPY FAILS ALONE (w16 2026-12-27): farCopy.js breaks part way through a
// run and is not there at all in the next browser. Each start is a new browser
// process on the same phone's storage. PREPARED: the break, the damage and the
// day the run is at; the night, Continue and the title are real, by touch.
SCENES['copy-broken'] = async (first, t) => {
  const fs = require('fs'), os = require('os'), path = require('path'), { phone, newRun } = require('../screen-truth-check'), { chromium } = require(process.env.PLAYWRIGHT);
  const base = first.page.url(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'copy-broken-')); let P;
  const start = async o => {
    if (P) { first.errors.push(...P.errors); await P.close(); }
    P = await phone({ newContext: async c => { const ctx = await chromium.launchPersistentContext(dir, Object.assign({ headless: true, executablePath: process.env.CHROME }, c)); if (o && o.missing) await ctx.route('**/farCopy.js*', r => r.fulfill({ status: 404, body: '' })); return ctx; } }, base);
    await P.page.waitForFunction(() => document.body && document.body.innerText.includes('New Expedition'), null, { timeout: 120000 }); await P.page.waitForTimeout(400);
  };
  const look = () => P.page.evaluate(() => { const G = Scattering.Game, el = document.getElementById('unsaved'); return { day: G.state.scholar.day, unsaved: !!el && getComputedStyle(el).display !== 'none', far: !!Scattering.farCopy, fails: Scattering.state.copyFailures ? Scattering.state.copyFailures() : null, note: Scattering.state.unsavedNote() }; });
  const night = async () => { await P.sheets(); await P.shot('copy-broken-plan'); await P.tap('[data-pl="stay"]'); await P.sheets(); await P.page.waitForSelector('.pl-evening', { timeout: 20000 }); await P.tap('[data-pl="fire"]'); await P.sheets(); await P.tap('[data-pl="sleep"]'); await P.page.waitForTimeout(1500); };
  try {
    await start(); await newRun(P);
    await P.prep(G => { G.state.scholar.day = 12; G.save(); return true; }); await P.page.waitForTimeout(1500);
    await P.prep(G => { G.save(); return true; }); await P.page.waitForTimeout(1500);
    let d = await disk(P); t('before: the copy lies in the larger store', d.ticket && d.copy && d.copy.day === 12, d);
    await P.page.evaluate(() => { for (const op of Object.keys(Scattering.farCopy)) Scattering.farCopy[op] = () => { throw Error(op + ' (prepared)'); }; });
    await night(); let s = await look(); d = await disk(P);
    t('the larger store breaks, and a night is slept: the new day is on the disk', s.day === 13 && d.run && d.run.day === 13, { s, d });
    t('the save before it is kept whole in the small store', !d.ticket && d.copy && d.copy.day >= 12, d);
    t('nobody is told that a save failed', !s.unsaved && !(s.note && s.note.key), s);
    t('and the failure is counted by itself', s.fails && s.fails.fellBack > 0 && s.fails.failed === 0 && /larger store/.test(s.fails.last.what), s);
    await P.shot('copy-broken-morning');
    await start({ missing: true }); s = await title(P); d = await disk(P);
    t('a new browser, farCopy.js not there: the title has the run, whole', s.cards === 1 && !/damaged|not saved/.test(s.text) && s.button && s.button.inside && d.run.day === 13, { s, d });
    await P.shot('copy-broken-title'); await P.tap('[data-load]'); s = await look();
    t('Continue by touch opens the day that was saved', s.day === 13 && !s.far && !s.unsaved, s);
    const seq = d.run.seq; await night(); s = await look(); d = await disk(P);
    t('and it goes on saving', s.day === 14 && d.run.day === 14 && d.run.seq > seq && !s.unsaved, { s, d });
    await P.page.addInitScript(([run]) => { const k = Object.keys(localStorage).find(x => x.indexOf(run) === 0); if (window.name === 'cut' && k) { window.name = ''; localStorage.setItem(k, localStorage.getItem(k).slice(0, 1000)); } }, [RUN]);
    await P.page.evaluate(() => { window.name = 'cut'; }); await P.page.reload(); await P.page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 120000 }); s = await title(P);
    t('damaged then, the save before it still opens', s.cards === 1 && s.text.includes('The last save was damaged') && /back to day 1[34]/.test(s.text), s);
    await P.tap('[data-load]'); await P.page.evaluate(() => { const G = Scattering.Game; G.wipe(); G.over = true; });
    d = await P.page.evaluate(([run, copy]) => { const k = Object.keys(localStorage); return { run: k.filter(x => x.indexOf(run) === 0).length, copy: k.filter(x => x.indexOf(copy) === 0).length, dead: k.filter(x => x.indexOf('scattering-save-tombstone-') === 0).length }; }, [RUN, COPY]);
    t('the end of the run leaves nothing but the mark that it is over', d.run === 0 && d.copy === 0 && d.dead === 1, d);
    await start(); s = await title(P); t('and the next browser offers nothing', s.cards === 0, s);
  } finally { if (P) { first.errors.push(...P.errors); await P.close(); } fs.rmSync(dir, { recursive: true, force: true }); }
};
