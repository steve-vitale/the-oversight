// Every promise a fight button can make, drawn by the page and read whole (w14
// 2026-12-25). PREPARED: one fight, only for its card; the promises are those
// godpath/test-fight-promise-lines.js gathers from real fights, each drawn by
// the game's own button in the place it would stand. It also says whether the
// letter widths that test counts with still hold.
'use strict';
const { execFileSync } = require('child_process'), path = require('path');
const { SCENES } = require('../screen-truth-check.js'), { setUp } = require('./k-ask-party.js'), L = require('../lib/fight-promises.js');
SCENES['promise-lines'] = async (P, ok) => {
  const out = execFileSync(process.execPath, [path.join(__dirname, '../godpath/test-fight-promise-lines.js'), '--list'], { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] });
  const all = JSON.parse(out.split('\n').find(l => l.startsWith('PROMISES ')).slice(9));
  await P.prep(setUp);
  await P.page.waitForFunction(() => Scattering.Game.tbfight && Scattering.Game.tbIsPlayerTurn(), null, { timeout: 60000 });
  await P.page.waitForTimeout(2500); await P.sheets();
  // The hardest ordinary card: beside it, with a full pack, a trick known, a blow coming.
  await P.prep((G) => {
    const f = G.tbfight, m = f.fighters.find(x => x.kind === 'monster'), p = G.tbFighter('p'), s = G.state.scholar;
    Object.assign(m, { mx: 5, my: 4, speed: 6 }); Object.assign(p, { mx: 4, my: 4, moveLeft: 3, acted: false }); s.mx = 4; s.my = 4;
    s.inventory.push({ itemId: 'stone', name: 'Stone', units: 30, kg: 1.5 });
    m.telegraph = { kind: 'direct', targetKey: 'p', dmg: [10, 20], turnsLeft: 1, pattern: { type: 'direct', range: 3 }, attackName: 'Charge' };
  });
  await P.page.waitForTimeout(600);
  const card = await P.page.evaluate(() => {
    const run = document.querySelector('.pl-fc-row [data-pl-fc^="escape:"]'), sm = run && run.querySelector('small');
    const cutAny = [...document.querySelectorAll('.pl-fc small, .pl-fc-known')].filter(e => e.scrollHeight > e.clientHeight + 1).map(e => e.textContent);
    return { cutAny, known: [...document.querySelectorAll('.pl-fc-known')].map(e => e.textContent), run: run && run.innerText, whole: !!sm && sm.scrollHeight <= sm.clientHeight + 1, over: document.documentElement.scrollHeight - innerHeight };
  });
  await P.shot('promise-lines-card');
  ok('on a real card, what running costs is read whole, on one screen', card.whole && /free blow/.test(card.run) && card.known.length > 0 && !card.cutAny.length && card.over <= 1, card);
  // Walk In, on the same card, for somebody who has it.
  await P.prep((G) => { const c = G.state.codex; c.skills = c.skills || {}; c.skills[G.abilitySkillId('peacemaker')] = { level: 1, learnedDay: 0 }; });
  await P.page.waitForTimeout(600);
  await P.tap('[data-pl-fcmore]');
  await P.page.waitForTimeout(600);
  const walk = await P.page.evaluate(() => { const b = document.querySelector('[data-pl-fc*="walk_in"]'); if (!b) return { text: '' }; b.scrollIntoView({ block: 'center' }); return { text: b.innerText, cut: [...b.querySelectorAll('small, .pl-fc-known')].some(e => e.scrollHeight > e.clientHeight + 1), over: document.documentElement.scrollHeight - innerHeight }; });
  await P.shot('promise-lines-walk-in');
  ok('Walk In says who goes, how likely, and what a failed one costs', /may be back\.|come back/.test(walk.text.replace(/\s+/g, ' ')) && /If it fails/.test(walk.text) && !walk.cut, walk);
  const drawn = await P.page.evaluate(list => {
    const box = document.querySelector('.pl-fc-list'), row = document.querySelector('.pl-fc-row'), B = Scattering.PlayLoopFight.choiceBtn;
    return list.map(c => {
      const at = c.row ? row : box;
      at.innerHTML = c.row ? B({ id: 'end:hold', group: 'end', label: 'Hold still', promise: 'Spend the rest of the turn watching.' }) + B(c) : B(c);
      const b = at.lastElementChild, sm = b.querySelector('small'), k = b.querySelector('.pl-fc-known'), h = sm.scrollHeight;
      const cut = h > sm.clientHeight + 1 || [b, sm, k].some(e => e && e.scrollWidth > e.clientWidth + 1);
      const one = document.createElement('small'); one.textContent = 'x'; b.appendChild(one); const lh = one.scrollHeight; one.remove();
      return { cut, lines: Math.round(h / lh) };
    });
  }, all);
  const cut = all.filter((c, i) => drawn[i].cut), under = all.filter((c, i) => drawn[i].lines > L.count(c));
  ok(`all ${all.length} promises are drawn whole`, all.length > 150 && !cut.length, cut.slice(0, 6).map(c => c.id + ' ' + c.promise));
  ok('and none takes more lines than the check counts', !under.length, under.slice(0, 6).map(c => [c.id, c.promise, L.count(c), drawn[all.indexOf(c)].lines]));
  const longer = await P.page.evaluate(() => { const box = document.querySelector('.pl-fc-list'); box.innerHTML = Scattering.PlayLoopFight.choiceBtn({ id: 'x', group: 'act', label: 'Ask Lauren to stand fast', promise: 'Free to you, costs their turn. The blow coming lands two fifths lighter. They would sooner fight on.' }); const sm = box.querySelector('small'); return sm.scrollHeight > sm.clientHeight + 1; });
  ok('control: the one that was cut before would be caught', longer);
};
