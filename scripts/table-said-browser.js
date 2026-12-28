#!/usr/bin/env node
// table-said-browser.js: what an answer at the Table did, read on the play
// loop's Table screen by trusted touch at 390x844 and 390x736 (ledger C13;
// scripts/test-table-said.js proves the lines in node).
// PREPARED, labelled: day 100, the Table set (test-table-evening.js's
// fixture) and the seat read pinned full, at dusk at Haven. Every press after
// that is a touch: the fire's Table line, Take your seat, then the first
// choice on each Table screen, up to eight times.
// Checked: after each press the Table screen leads with what was said
// (data-plh="table-said"), its prompt box scrolls inside the screen, and the
// screen fits one phone screen.
//   PLAYWRIGHT=<package> [CHROME=<exe>] node scripts/table-said-browser.js [--out <dir>]
'use strict';
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'table-said-browser')));

function set() {
  const G = Scattering.Game, s = G.state.scholar, pg = G.progState();
  s.day = 100; s.kcal = 1800; s.health = 100; s.integration = 80; s.insideHaven = true; s.monster = null;
  G.checkSystemArrival(); G.state.systemAnimationShown = true; s.knackChosen = true; s.knackChoices = null; s.abilityChoices = null;
  G.state.systemArrived = true; G.state.networkLive = true; G.state.nationalLive = true;
  pg.arc = 4; pg.tableWaiting = true; pg.tableDone = false; pg.table = {};
  pg.sentimentTaught = true; pg.feastSurgeUsed = true;
  pg.crises = { raid: true, illness: true, famine: true };
  const faced = {};
  for (const [w, n] of [[1, 5], [2, 5], [3, 4], [4, 3], [5, 2]]) for (const m of G.data.monsters.filter(x => x.wave === w).slice(0, n)) faced[m.id] = w;
  pg.deeds = { wavesFaced: faced, contestsSurvived: 3 };
  pg.ledger = { might: 2, brokerage: 2, showmanship: 1, embrace: 0, defiance: 1, exposed: 4, unified: 2, fractured: 0, foodShared: 2, foodHoarded: 0, protected: 5, killed: 1, betrayed: 0 };
  G.tableSeat = () => ({ seat: 'full', detail: {} });
  G.dayPart = 2;
  Scattering.Drama.shake = () => {};
  Scattering.ui.rerender(); window.scrollTo(0, 0);
  const tp = G.tablePreview();
  return !!(tp && tp.ready);
}

// clear(H): a readability shot waits until every drama card and touch ring
// (drama.js spawn, data-anim) has left the screen, then a beat more.
async function clear(H) {
  await H.page.waitForFunction(() => !document.querySelector('[data-anim]'), null, { timeout: 15000 }).catch(() => H.check('the overlays cleared before the shot', false));
  await H.page.waitForTimeout(400);
}

(async () => {
  const run = await P.open({ out: OUT, seed: 7 });
  for (const h of [844, 736]) {
    await run.session(h, 'said', async H => {
      await H.newRun();
      H.check('the Table is set', await H.prepare('day 100, the Table set, the seat read pinned full, dusk at Haven', set));
      await H.redraw();
      await H.tap('[data-pl-line="table"]');
      H.check('the fire\'s Table line opens on the seat row', await H.has('[data-plh-gather="table:seat"]'));
      await H.tap('[data-plh-gather="table:seat"]'); await H.redraw();
      H.check('the Table screen is drawn', await H.has('[data-plh-table]'));
      H.check('it asks who sits', /seat:/.test(await H.page.evaluate(() => [...document.querySelectorAll('[data-plh-table]')].map(b => b.dataset.plhTable).join(' '))));
      await H.fits('the Table screen after the seat');
      await clear(H); await H.shot('seat');
      const seen = {};
      for (let i = 0; i < 8; i++) {
        if (!(await H.has('[data-plh-table]'))) break;
        const before = await H.text('[data-plh="table-said"]');
        await H.tap('[data-plh-table]'); await H.redraw();
        if (!(await H.has('[data-plh-table]'))) break;
        const now = await H.text('[data-plh="table-said"]');
        H.check('answer ' + (i + 1) + ': what it did leads the next Table screen', !!now && now !== before, now && now.slice(0, 160));
        if (/FALTERS/.test(now || '')) {
          const fl = (now.split('\n').find(l => /FALTERS/.test(l)) || '');
          const key = fl.replace(/^.*?FALTERS — /, '').slice(0, 30).toLowerCase();
          H.check('the falter line says its reason once, and no count', !/\d/.test(fl) && fl.toLowerCase().indexOf(key) === fl.toLowerCase().lastIndexOf(key), fl.slice(0, 240));
        }
        if (i === 0) H.check('who sits taken, the run\'s audit is read', /AUDIT/.test(now || ''), now && now.slice(0, 300));
        if (i === 0) { await H.page.evaluate(() => { const b = document.querySelector('.pl-table-prompt'); if (b) b.scrollTop = 0; }); await clear(H); await H.shot('audit'); }
        // The screen's numbers are words (lead 2026-12-28): the door list's
        // standing, price and reads, the stakes bar, the smaller doors'
        // terms; and 'The ring dims.' is said once (falter line + prompt).
        const scr = await H.page.evaluate(() => { const b = document.querySelector('.pl-table-prompt'); return (b ? b.innerText : '') + '\n' + [...document.querySelectorAll('[data-plh-table]')].map(x => x.innerText).join('\n'); });
        // No count anywhere on the Table screen: what was said, the prompt
        // (meter lines, door reasons, the pantry) and every option.
        const said = await H.text('[data-plh="table-said"]');
        const counted = /[^.!?—\n]*\d[^.!?—\n]*/.exec(scr + '\n' + (said || ''));
        H.check('answer ' + (i + 1) + ': the Table screen shows no counts at all', !counted, counted && counted[0].slice(0, 200));
        const dims = (scr.match(/the ring dims/gi) || []).length;
        H.check('answer ' + (i + 1) + ': the ring dims at most once', dims <= 1, dims);
        if (/leans/.test(scr)) seen.doors = true; if (/THE BAR/.test(scr)) seen.bar = true; if (/weakened terms/.test(scr)) seen.smaller = true;
        // A picture of the words: the prompt box scrolled (a view aid, not a
        // press) to the door list's price or the stakes bar.
        const at = /leans/.test(scr) ? 'leans' : /THE BAR/.test(scr) ? 'THE BAR' : null;
        if (at) { await H.page.evaluate(w => { const b = document.querySelector('.pl-table-prompt'); const e = b && [...b.querySelectorAll('p, li, div')].reverse().find(x => x.innerText && x.innerText.includes(w)); if (e) b.scrollTop = Math.max(0, e.offsetTop - b.offsetTop - 40); }, at); await clear(H); await H.shot('words-' + (i + 1)); }
        const box = await H.page.evaluate(() => { const b = document.querySelector('.pl-table-prompt'); return b ? { sh: b.scrollHeight, ch: b.clientHeight, ov: getComputedStyle(b).overflowY } : null; });
        H.check('answer ' + (i + 1) + ': the prompt box scrolls inside the screen', box && (box.sh <= box.ch || box.ov === 'auto'), box);
        await H.fits('the Table screen after answer ' + (i + 1));
        await clear(H); await H.shot('answer-' + (i + 1));
      }
      console.log('# screens seen: ' + JSON.stringify(seen));
      H.check('the door list (its price in words) was on screen', !!seen.doors, seen);
    });
  }
  await run.close('table-said-browser');
})().catch(e => { console.error(e); process.exit(1); });
