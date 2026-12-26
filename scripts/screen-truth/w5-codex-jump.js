'use strict';
// The Codex's jump row (w5 2026-12-25): one tap from the top to the plants,
// which lie under everybody's file. It lists only sections the player has
// something in. Read from the real page, by its own buttons.
const { SCENES } = require('../screen-truth-check');
SCENES['w5-codex-jump'] = async (P, ok) => {
  const set = await P.prep((G) => { // PREPARED: the System has come; two plants, an animal known; nobody fallen, no beast met.
    G.state.systemArrived = true; const s = G.state.scholar, src = { type: 'taught', by: 'x' }; s.codexUnlocked = true;
    const p = G.data.plants.slice(0, 2), a = G.data.animals.find(x => (x.knowledgeLevels || {})['2']);
    for (const x of p) G.grantKnowledge('plant', x.id, 1, src); G.grantKnowledge('animal', a.id, 2, src);
    return { plant: G.codexEntries()[0].name, a: a.name, fallen: (G.memorialRoll() || []).length, beasts: Object.keys(G.state.codex.monsters || {}).length };
  });
  await P.sheets(); await P.tap('[data-pl="menu"]'); await P.tap('[data-pl-menu="codex"]'); await P.page.waitForTimeout(400); await P.shot('w5-codex-jump-top');
  const at = () => P.page.evaluate((s) => {
    const nav = document.querySelector('.journal-reader-jump'), body = document.querySelector('.journal-reader-body'), box = body.getBoundingClientRect();
    const y = (sel, t) => { const e = [...body.querySelectorAll(sel)].find(x => x.textContent.includes(t)); return e ? Math.round(e.getBoundingClientRect().top - box.top) : null; };
    const r = nav.getBoundingClientRect();
    return { names: [...nav.querySelectorAll('button')].map(b => b.textContent), small: [...nav.querySelectorAll('button')].filter(b => b.getBoundingClientRect().height < 44).length, navTop: r.top, navH: r.height,
      headings: [...body.querySelectorAll('h1.title')].map(h => h.textContent), plant: y('.card.codex h3', s.plant), animal: y('.card.codex h3', s.a), view: box.height, wide: document.documentElement.scrollWidth > innerWidth };
  }, set);
  const top = await at();
  ok('the row lists what they have: people, plants, animals', ['People', 'Plants', 'Animals'].every(n => top.names.includes(n)), top.names);
  ok('it is in the order of the page', top.names.every((n, i) => !i || top.headings.findIndex(h => h.toLowerCase().includes(n.toLowerCase())) > top.headings.findIndex(h => h.toLowerCase().includes(top.names[i - 1].toLowerCase()))), top);
  ok('nobody fallen, no beast met: neither is named in it', !set.fallen && !set.beasts && !top.names.some(n => /fallen|beasts|strangers|aliens/i.test(n)), top.names);
  ok('control: the page itself has an empty section the row leaves out', top.headings.some(h => /FALLEN/.test(h)), top.headings);
  ok('one row, each button a thumb high, nothing wider than the phone', top.navH > 0 && top.navH < 64 && !top.small && !top.wide, top);
  ok('before: the plants are off the screen', top.plant > top.view, top);
  await P.tap('.journal-reader-jump .btn', 'Plants'); await P.page.waitForTimeout(200); await P.shot('w5-codex-jump-plants');
  const p = await at();
  ok('one tap brings the first plant up, and the row stays', p.plant >= 0 && p.plant < p.view / 2 && p.navTop === top.navTop, p);
  await P.tap('.journal-reader-jump .btn', 'Animals'); await P.page.waitForTimeout(200);
  const a = await at();
  ok('and so for the animals', a.animal >= 0 && a.animal < a.view, a);
};
