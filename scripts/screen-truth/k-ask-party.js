// Asking one of the party in a fight, by touch (w14 2026-12-25). PREPARED: open
// grass, three friends, one of them badly hurt; another was told once to stand
// fast and has a small blow coming that they would sooner fight through. The
// asks, their words and what a touch on one does are the game's own.
'use strict';
const { SCENES } = require('../screen-truth-check.js');
const setUp = (G) => {
  const s = G.state.scholar, v = G.state.village, h = G.gardenHome ? G.gardenHome() : { x: 4, y: 4 };
  const at = [[3, 0], [0, 3], [-3, 0], [0, -3]].map(([x, y]) => ({ x: h.x + x, y: h.y + y })).find(t => G.tileAt(t.x, t.y) && !G.isSafeTile(t.x, t.y)); // out of Haven's own sector: fights there are on the grid
  s.day = 40; s.health = 100; s.insideHaven = false; G.state.systemArrived = true; G.state.systemAnimationShown = true;
  G.pendingEncounter = null; G.state.strangerNear = null; G.tbfight = null;
  G.map.px = at.x; G.map.py = at.y; s.mx = 3; s.my = 4;
  const real = G.genDetail;
  G.genDetail = function (x, y) { return x === at.x && y === at.y ? Array.from({ length: 9 }, () => Array(9).fill('grass')) : real.apply(this, arguments); };
  // The longest first names here: the tightest fit.
  const first = id => String(G.vpOf(id).name).split(' ')[0].length;
  const who = v.roster.filter(x => x !== G.villagerId).sort((a, b) => first(b) - first(a)).slice(0, 3);
  v.party = who; v.positions = Object.assign(v.positions || {}, { [who[0]]: { mx: 6, my: 5 }, [who[1]]: { mx: 4, my: 3 }, [who[2]]: { mx: 3, my: 2 } });
  const k = G.data.monsters.find(m => m.id === 'bulldozer');
  G.ensureMonsterEntry(k.id).stage = 'slain';
  G.state.worldMonsters = [{ id: k.id, tx: at.x, ty: at.y, wave: k.wave, mx: 5, my: 4, size: 1, hp: k.hp[0], maxHp: k.hp[0], stance: 'territorial', warned: true, noticed: true, fearTurns: 0, veteran: false, variant: null, lostSight: 0 }];
  G.syncMonsterAlias(); G.startCombat(k.id);
  return who;
};
const blow = (G, who) => {
  const f = G.tbfight, by = id => f.fighters.find(x => x.villagerId === id), m = f.fighters.find(x => x.kind === 'monster'), [a, b, c] = who.map(by), p = G.tbFighter('p');
  Object.assign(a, { mx: 6, my: 5, maxHp: 80, hp: 80, ai: 'brave', speed: 3, order: null, holding: false, told: { hold: true } });
  Object.assign(b, { mx: 4, my: 3, maxHp: 80, hp: 24, ai: 'brave', order: null });
  Object.assign(c, { mx: 3, my: 2, maxHp: 80, hp: 80, ai: 'brave', speed: 3, order: null });
  Object.assign(m, { mx: 5, my: 4 }); Object.assign(p, { mx: 3, my: 4, moveLeft: 3, acted: false }); G.state.scholar.mx = 3; G.state.scholar.my = 4;
  f.order = ['p', a.key, b.key, c.key, m.key]; f.turnIdx = 0;
  m.telegraph = { kind: 'direct', targetKey: a.key, dmg: [1, 3], turnsLeft: 1, pattern: { type: 'direct', range: 3 }, attackName: 'Bite' };
  return G.fightChoices().choices.filter(c => /^free:order:/.test(c.id)).map(c => [c.id, c.label, c.promise]);
};
const read = P => P.page.evaluate(() => {
  const G = Scattering.Game, p = G.tbFighter('p');
  const asks = [...document.querySelectorAll('[data-pl-fc^="free:order:"]')].filter(e => e.getClientRects().length).map(e => {
    const b = e.getBoundingClientRect(), top = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
    return { id: e.dataset.plFc, text: e.innerText.replace(/\s+/g, ' '), whole: [e, ...e.children].every(x => x.scrollWidth <= x.clientWidth + 1 && x.scrollHeight <= x.clientHeight + 2), seen: b.top >= 0 && b.bottom <= innerHeight && !!top && (e === top || e.contains(top)), tall: Math.round(b.height) };
  });
  return { asks, over: document.documentElement.scrollHeight - innerHeight, moves: p.moveLeft, acted: !!p.acted, round: G.tbfight.round };
});
SCENES['ask-party'] = async (P, ok) => {
  const who = await P.prep(setUp);
  await P.page.waitForFunction(() => Scattering.Game.tbfight && Scattering.Game.tbIsPlayerTurn(), null, { timeout: 60000 });
  await P.page.waitForTimeout(2500); await P.sheets();
  const has = await P.prep(blow, who); await P.page.waitForTimeout(600);
  ok('two asks are on offer', has.length === 2 && has.some(x => /:hold:/.test(x[0])), has);
  const card = await read(P); await P.shot('ask-party-1-card');
  ok('one is on the card itself, whole, all on one screen', card.asks.length === 1 && card.asks[0].whole && card.asks[0].seen && card.over <= 1, card);
  ok('and does not say what only the other should', !/sooner fight on/.test(card.asks[0].text), card.asks);
  await P.tap('[data-pl-fcmore]');
  const r = await read(P), hold = r.asks.find(x => /:hold:/.test(x.id));
  await P.shot('ask-party-2-open');
  ok('the other is first under More choices, whole, in view, big enough to touch', !!hold && hold.whole && hold.seen && hold.tall >= 44, r);
  ok('told once before, they would sooner fight on: it says so and what it costs', !!hold && /They would sooner fight on\. Two fifths off the blow, for their turn\./.test(hold.text), hold);
  await P.tap(`[data-pl-fc="${hold.id}"]`); await P.page.waitForTimeout(600);
  const after = await read(P), order = await P.page.evaluate(id => (Scattering.Game.tbfight.fighters.find(x => x.villagerId === id) || {}).order, who[0]);
  await P.shot('ask-party-3-asked');
  ok('a touch asks it', order === 'hold' && !after.asks.some(x => /:hold:/.test(x.id)), { order, asks: after.asks });
  ok('and costs you nothing', after.moves === r.moves && after.acted === r.acted && after.round === r.round, { was: r, now: after });
};
module.exports = { setUp, blow };
