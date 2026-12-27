// A pack turns on whoever stands apart, and the fight says so once, not once for
// each animal (w14 2026-12-26). PREPARED: open grass, three friends, one of them
// off alone, three animals of one kind. Your wait is a real touch and their
// turns are the game's own. The warning is said once and other lines cover it, so
// while the pack is set on them the card keeps a sign, and drops it when they are
// back together. STRAGGLER_CONTROL=1 takes the sign away: must fail.
'use strict';
const { SCENES } = require('../screen-truth-check.js');
const { setUp } = require('./k-ask-party.js');
const lay = (G, [who, id, form]) => {
  const f = G.tbfight, md = G.data.monsters.find(x => x.id === id), one = f.fighters.find(x => x.kind === 'monster'), p = G.tbFighter('p');
  const friends = who.map(w => f.fighters.find(x => x.villagerId === w));
  friends.forEach((o, i) => { o.name = G.vpOf(who[i]).name; });
  G.applyFighterState = () => null; G.ensureMonsterEntry(id).stage = 'slain';
  f.fighters = f.fighters.filter(x => x.kind !== 'monster');
  const pack = [0, 1, 2].map(i => Object.assign(JSON.parse(JSON.stringify(one)), { key: 'm_' + i, name: md.name, mdef: md, monsterId: id, hp: 900, maxHp: 900, mx: i * 3, my: 0, telegraph: null, stunned: 0, tactFocusSaid: false, packFocusKey: null, speed: 1 }));
  f.fighters.push(...pack); f.packWarned = null;
  // you: the bearer is the one apart, one step short of the others.
  const you = form === 'you', at = you ? [3, 4] : [3, 7];
  (you ? [[3, 7], [4, 7], [4, 8]] : [[4, 6], [5, 6], [8, 8]]).forEach(([x, y], i) => Object.assign(friends[i], { mx: x, my: y, maxHp: 200, hp: 200, ai: 'brave', order: 'hold', holding: true, moveLeft: 0 }));
  Object.assign(p, { mx: at[0], my: at[1], hp: 100, moveLeft: 3, acted: false }); G.state.scholar.mx = at[0]; G.state.scholar.my = at[1];
  f.order = ['p', ...pack.map(m => m.key), ...friends.map(o => o.key)]; f.turnIdx = 0; G.log.length = 0;
  return String(friends[2].name);
};
const read = P => P.page.evaluate(() => {
  const G = Scattering.Game, n = s => (String(s).match(/heads turn as one/g) || []).length, card = document.querySelector('.pl-fc'), log = document.querySelector('.pl-fc-log');
  return { said: G.log.filter(l => n(l.text || l)).length, line: (t => t ? String(t.text || t) : '')(G.log.find(l => n(l.text || l))), shown: n(card && card.innerText), last: log && log.innerText.slice(0, 200), sign: (e => { if (!e || !/The pack turns on/.test(e.textContent)) return null; const r = e.getClientRects(), l = log.getBoundingClientRect(); return { text: e.textContent, lines: r.length, whole: [...r].every(q => q.top >= l.top - 1 && q.bottom <= l.bottom + 1 && q.right <= innerWidth), logLines: Math.round(log.clientHeight / parseFloat(getComputedStyle(log).lineHeight)) }; })(document.querySelector('.pl-fc-sign')), beside: [...document.querySelectorAll('.pl-fc-list:not(.pl-fc-more) [data-pl-fc="move:together"]')].some(b => { const q = b.getBoundingClientRect(); return q.height > 0 && q.top >= 0 && q.bottom <= innerHeight; }), rows: [...document.querySelectorAll('.pl-fc-list [data-pl-fc]')].filter(b => { const q = b.getBoundingClientRect(); return q.bottom <= innerHeight && q.height > 0; }).length, side: G.tbfight.fighters.map(x => [x.key.slice(0, 6), x.mx, x.my].join()).join(' '), focus: G.tbfight.fighters.filter(x => x.kind === 'monster').map(x => x.packFocusKey), over: document.documentElement.scrollHeight - innerHeight };
});
SCENES['straggler'] = async (P, ok) => {
  const who = await P.prep(setUp);
  await P.page.waitForFunction(() => Scattering.Game.tbfight && Scattering.Game.tbIsPlayerTurn(), null, { timeout: 60000 });
  await P.page.waitForTimeout(2500); await P.sheets();
  if (process.env.STRAGGLER_CONTROL) await P.prep(G => { const real = G.fightScene; G.tbIsolatedFighter = (f => function () { return /packSign|fightChoices/.test(new Error().stack) ? null : f.apply(this, arguments); })(G.tbIsolatedFighter); return !!real; });
  const theirs = async () => {
    const round = await P.page.evaluate(() => Scattering.Game.tbfight.round);
    await P.tap('[data-pl-fc^="end:"]');
    await P.page.waitForFunction(r => Scattering.Game.tbIsPlayerTurn() && Scattering.Game.tbfight.round > r, round, { timeout: 60000 }); await P.page.waitForTimeout(900);
  };
  const again = async f => { await P.prep(f, who); await P.page.evaluate(() => window.dispatchEvent(new Event('resize'))); await P.page.waitForTimeout(600); return read(P); };
  for (const id of ['hushwolf', 'reunion']) {
    const name = await P.prep(lay, [who, id]); await P.page.waitForTimeout(600);
    ok(`${id}: no sign before they have turned`, !(await read(P)).sign, null);
    await theirs();
    let v = await read(P); await P.shot('straggler-' + id);
    ok(`${id}: all three turn on the one apart`, v.focus.length === 3 && v.focus.every(k => k && k === v.focus[0]), v);
    ok(`${id}: it is said once, by name`, v.said === 1 && v.line.includes(name), v);
    ok(`${id}: the card keeps a sign, one line, whole`, v.sign && v.sign.text === `The pack turns on ${name.split(' ')[0]}, standing apart.` && v.sign.lines === 1 && v.sign.whole, v);
    ok(`${id}: one screen, the choices still there, and nobody asks you to step back`, v.over <= 1 && v.rows >= 3 && !v.beside, v);
    // The longest it gets: two who share a short name, two blows coming, two long lines said.
    v = await again((G, w) => {
      const f = G.tbfight, m = f.fighters.filter(x => x.kind === 'monster'), o = w.map(q => f.fighters.find(x => x.villagerId === q)); G.encTelegraphKnown = () => true;
      o[0].name = 'A person, maybe 50s, with calloused knuckles'; o[2].name = 'A person, maybe 50s, with a buzz cut';
      for (const x of m.slice(0, 2)) x.telegraph = { kind: 'direct', targetKey: o[2].key, dmg: [8, 12], turnsLeft: 1, pattern: { type: 'direct', range: 3 }, attackName: 'Tongue' };
      G.say('Somebody behind you says something long about the ground and the light and how far it is to the trees from here.'); G.say('And somebody else answers them at the same length, about the same trees, and does not stop until they have done.');
    });
    await P.shot('straggler-full-' + id);
    ok(`${id}: at its longest the sign is whole, the last said beside it, one screen`, v.sign && /^The pack turns on a person \(.*\), standing apart\.$/.test(v.sign.text) && v.sign.whole && v.sign.logLines === 2 && v.over <= 1 && v.rows >= 2, v);
    v = await again((G, w) => { const f = G.tbfight; Object.assign(f.fighters.find(x => x.villagerId === w[2]), { mx: 5, my: 7 }); });
    await P.shot('straggler-back-' + id);
    ok(`${id}: back with the others, and the sign is gone`, !v.sign && v.over <= 1, v);
  }
  await P.prep(lay, [who, 'hushwolf', 'you']); await P.page.waitForTimeout(600); await theirs();
  let v = await read(P); await P.shot('straggler-you');
  ok('when that is you it says you', v.sign && v.sign.text === 'The pack turns on you, standing apart.' && v.sign.lines === 1, v);
  ok('and the step back beside one of them is up front, one screen, no fewer choices than without it', v.beside && v.over <= 1 && v.rows >= 2, v); // two up front on the short phone, before and after
  await P.tap('[data-pl-fc="move:together"]'); await P.page.waitForTimeout(900);
  v = await read(P); await P.shot('straggler-you-back');
  ok('one touch beside them, and the sign and the button up front are gone', !v.sign && !v.beside, v);
};
