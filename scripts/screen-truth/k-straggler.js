// A pack turns on whoever stands apart, and the fight says so once, not once for
// each animal (w14 2026-12-26). PREPARED: open grass, three friends, one of them
// off alone, three animals of one kind. Your wait is a real touch and their
// turns are the game's own. The warning is in the fight's record; the card has room
// for the last two lines said, and other lines come after it, so the check on the
// card is only that it is never there twice (`shown` is how often it is).
'use strict';
const { SCENES } = require('../screen-truth-check.js');
const { setUp } = require('./k-ask-party.js');
const lay = (G, [who, id]) => {
  const f = G.tbfight, md = G.data.monsters.find(x => x.id === id), one = f.fighters.find(x => x.kind === 'monster'), p = G.tbFighter('p');
  const friends = who.map(w => f.fighters.find(x => x.villagerId === w));
  G.applyFighterState = () => null; G.ensureMonsterEntry(id).stage = 'slain';
  f.fighters = f.fighters.filter(x => x.kind !== 'monster');
  const pack = [0, 1, 2].map(i => Object.assign(JSON.parse(JSON.stringify(one)), { key: 'm_' + i, name: md.name, mdef: md, monsterId: id, hp: 900, maxHp: 900, mx: i * 3, my: 0, telegraph: null, stunned: 0, tactFocusSaid: false, packFocusKey: null, speed: 1 }));
  f.fighters.push(...pack); f.packWarned = null;
  [[4, 6], [5, 6], [8, 8]].forEach(([x, y], i) => Object.assign(friends[i], { mx: x, my: y, maxHp: 200, hp: 200, ai: 'brave', order: 'hold', holding: true, moveLeft: 0 }));
  Object.assign(p, { mx: 3, my: 7, moveLeft: 3, acted: false }); G.state.scholar.mx = 3; G.state.scholar.my = 7;
  f.order = ['p', ...pack.map(m => m.key), ...friends.map(o => o.key)]; f.turnIdx = 0; G.log.length = 0;
  return String(friends[2].name);
};
const read = P => P.page.evaluate(() => {
  const G = Scattering.Game, n = s => (String(s).match(/heads turn as one/g) || []).length, card = document.querySelector('.pl-fc'), log = document.querySelector('.pl-fc-log');
  return { said: G.log.filter(l => n(l.text || l)).length, line: (t => t ? String(t.text || t) : '')(G.log.find(l => n(l.text || l))), shown: n(card && card.innerText), last: log && log.innerText.slice(0, 200), focus: G.tbfight.fighters.filter(x => x.kind === 'monster').map(x => x.packFocusKey), over: document.documentElement.scrollHeight - innerHeight };
});
SCENES['straggler'] = async (P, ok) => {
  const who = await P.prep(setUp);
  await P.page.waitForFunction(() => Scattering.Game.tbfight && Scattering.Game.tbIsPlayerTurn(), null, { timeout: 60000 });
  await P.page.waitForTimeout(2500); await P.sheets();
  for (const id of ['hushwolf', 'reunion']) {
    const name = await P.prep(lay, [who, id]); await P.page.waitForTimeout(600);
    const round = await P.page.evaluate(() => Scattering.Game.tbfight.round);
    await P.tap('[data-pl-fc^="end:"]');
    await P.page.waitForFunction(r => Scattering.Game.tbIsPlayerTurn() && Scattering.Game.tbfight.round > r, round, { timeout: 60000 }); await P.page.waitForTimeout(900);
    const v = await read(P); await P.shot('straggler-' + id);
    ok(`${id}: all three turn on the one apart`, v.focus.length === 3 && v.focus.every(k => k && k === v.focus[0]), v);
    ok(`${id}: it is said once, by name`, v.said === 1 && v.line.includes(name), v);
    ok(`${id}: never twice on the card, one screen`, v.shown <= 1 && v.over <= 1, v);
  }
};
