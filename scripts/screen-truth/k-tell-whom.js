// Whom a known blow goes for when somebody is beside you (w14 2026-12-26):
// whoever is closest just now, worked out again after your step, or the one it is
// held on. PREPARED: where everybody stands, the beast and its blow, and two
// people whose names nobody knows yet, the longest line there is.
'use strict';
const { SCENES } = require('../screen-truth-check.js');
const { setUp } = require('./k-ask-party.js');
const lay = (G, [who, kind]) => {
  const f = G.tbfight, [a, b, c] = who.map(id => f.fighters.find(x => x.villagerId === id)), m = f.fighters.find(x => x.kind === 'monster'), p = G.tbFighter('p');
  G.roleOf = () => null; G.applyFighterState = () => null; G.encTelegraphKnown = () => true;
  m.mdef = G.data.monsters.find(x => x.id === 'belltoad'); m.monsterId = 'belltoad';
  for (const v of [a, b, c]) Object.assign(v, { maxHp: 80, hp: 80, ai: 'brave', speed: 3, order: null, holding: false, told: null });
  a.name = 'A person, maybe 50s, with calloused knuckles'; b.name = 'A person, maybe 50s, with a buzz cut'; b.hp = 24;
  // you: nearest is the bearer. twin: one of two who cannot be told apart by a short name.
  const you = kind === 'you' || kind === 'step';
  Object.assign(a, you ? { mx: 7, my: 7 } : { mx: 4, my: 2 }); Object.assign(b, { mx: 0, my: 1 }); Object.assign(c, { mx: 1, my: 0 });
  Object.assign(m, { mx: 4, my: 4 }); Object.assign(p, you ? { mx: 3, my: 5 } : { mx: 1, my: 6 }, { moveLeft: 3, acted: false }); G.state.scholar.mx = p.mx; G.state.scholar.my = p.my;
  f.order = ['p', a.key, b.key, c.key, m.key]; f.turnIdx = 0; m.threatQueue = ['p'];
  m.telegraph = kind === 'held' ? { kind: 'direct', targetKey: c.key, dmg: [8, 12], turnsLeft: 1, pattern: { type: 'direct', range: 3 }, attackName: 'Tongue' }
    : { kind: 'squares', cells: [{ cx: p.mx, cy: p.my }], dmg: [8, 12], turnsLeft: 1, pattern: { type: 'single', range: 2 }, attackName: 'Lunge' };
  return String(c.name).split(' ')[0];
};
const read = P => P.page.evaluate(() => {
  const t = document.querySelector('.pl-fc-tell'), r = t.getBoundingClientRect();
  return { text: t.textContent.replace(/\s+/g, ' ').trim(), whole: t.scrollHeight <= t.clientHeight + 2 && r.top >= 0 && r.bottom <= innerHeight, asks: document.querySelectorAll('[data-pl-fc^="free:order:"]').length, rows: [...document.querySelectorAll('.pl-fc-list [data-pl-fc]')].filter(b => { const q = b.getBoundingClientRect(); return q.bottom <= innerHeight && q.height > 0; }).length, over: document.documentElement.scrollHeight - innerHeight };
});
SCENES['tell-whom'] = async (P, ok) => {
  const who = await P.prep(setUp);
  await P.page.waitForFunction(() => Scattering.Game.tbfight && Scattering.Game.tbIsPlayerTurn(), null, { timeout: 60000 });
  await P.page.waitForTimeout(2500); await P.sheets();
  for (const [kind, words] of [['you', /at where you stand: you are closest just now/], ['twin', /for whoever is closest: a person \(4 north, 3 east\), just now/], ['held', null]]) {
    const name = await P.prep(lay, [who, kind]); await P.page.waitForTimeout(600);
    const v = await read(P); await P.shot('tell-whom-' + kind);
    ok(`${kind}: says whom it goes for, and that it comes before your turn`, (words || new RegExp(`for ${name} — `)).test(v.text) && /lands before your turn/.test(v.text), v);
    ok(`${kind}: the line is whole, the choices still there, one screen`, v.whole && v.rows >= 3 && v.over <= 1, v);
  }
  await P.prep(lay, [who, 'step']); await P.page.waitForTimeout(400);
  await P.tap('[data-pl-fc="move:back"]'); await P.page.waitForTimeout(900);
  const v = await read(P); await P.shot('tell-whom-step');
  ok('step away and it names whoever is closest now', /for whoever is closest: (?!you)/.test(v.text) && v.whole, v);
};
