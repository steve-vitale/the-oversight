// A neighbour who has turned on you holds a spear, and the blow is a spear's
// (w15 2026-12-27). PREPARED: open grass, one person beside you with a hunting
// spear and nothing else, you in no armour; then the turn is ended by touch and
// the game plays theirs. Once more with their hands empty, as the control.
'use strict';
const { SCENES } = require('../screen-truth-check.js');
const setUp = (G, armed) => {
  const s = G.state.scholar, v = G.state.village;
  const h = G.gardenHome ? G.gardenHome() : { x: 4, y: 4 };
  const at = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, y]) => ({ x: h.x + x, y: h.y + y })).find(t => G.tileAt(t.x, t.y) && !G.isSafeTile(t.x, t.y));
  s.day = 40; s.health = 100; s.equipped = {}; s.insideHaven = false; G.state.systemArrived = true; G.state.systemAnimationShown = true;
  G.pendingEncounter = null; G.state.strangerNear = null; G.tbfight = null; G.state.worldMonsters = []; v.party = [];
  G.map.px = at.x; G.map.py = at.y; s.mx = 4; s.my = 4;
  const real = G.genDetail;
  G.genDetail = function (x, y) { return x === at.x && y === at.y ? Array.from({ length: 9 }, () => Array(9).fill('grass')) : real.apply(this, arguments); };
  for (const id of v.roster) if (id !== G.villagerId) v.trust[id] = 15;
  G.startVillageUprising('the thefts');
  const f = G.tbfight, p = f.fighters.find(x => x.kind === 'player'), one = f.fighters.find(x => x.kind === 'hostile');
  const who = G.vpOf(one.villagerId);
  who.items = armed ? [{ itemId: 'hunting_spear', units: 1 }] : []; who.equipped = {};
  Scattering.equipment.autoEquip(who, G.data.items);
  const m = G.tbHumanFighter(one.villagerId, 'hostile', { mx: 4, my: 5 }, { key: one.key });
  m._begged = m._talked = true; Object.assign(p, { mx: 4, my: 4, hp: 100 });
  f.fighters = [p, m]; f.order = [p.key, m.key]; f.turnIdx = 0; p.acted = false;
  G.__hits = []; const hit = G.__hit = G.__hit || G.tbDamage;
  G.tbDamage = function (k, d, a, src) { const was = this.tbFighter(k).hp, r = hit.apply(this, arguments); if (src === m.key) this.__hits.push(was - this.tbFighter(k).hp); return r; };
};
SCENES['spear-counts'] = async (P, ok) => {
  const mine = () => P.page.waitForFunction(() => Scattering.Game.tbfight && Scattering.Game.tbIsPlayerTurn(), null, { timeout: 60000 });
  const once = async (armed) => {
    await P.prep(setUp, armed); await mine(); await P.page.waitForTimeout(600);
    const before = await P.page.evaluate(() => { const el = document.querySelector('[data-ent^="creature:"]'), hand = el && el.querySelector('.foe-hand'); return { said: el ? el.getAttribute('aria-label') : '', drawn: hand ? (hand.querySelector('svg') ? 'item' : hand.textContent) : null }; });
    await P.shot('spear-counts-' + (armed ? 'spear' : 'bare') + '-before');
    await P.tap('#c-wait'); await P.page.waitForTimeout(500);
    if (await P.page.evaluate(() => !!Scattering.Game.tbfight)) await mine();
    await P.page.waitForTimeout(400); await P.shot('spear-counts-' + (armed ? 'spear' : 'bare') + '-after');
    return Object.assign(before, await P.page.evaluate(() => ({ hits: Scattering.Game.__hits, health: Scattering.Game.state.scholar.health, text: document.body.innerText })));
  };
  const spear = await once(true), bare = await once(false);
  const t = ({ text, ...r }) => r;
  ok('they are drawn and said to be holding a hunting spear', spear.drawn === 'item' && /holding a hunting spear/.test(spear.said), t(spear));
  ok('and every blow is a spear’s: 21 or more', spear.hits.length > 0 && spear.hits.every(n => n >= 21), t(spear));
  ok('the screen says the blow it was, and it is off your health', spear.health === 100 - spear.hits.reduce((a, n) => a + n, 0) && spear.text.includes(`hits you for ${spear.hits[spear.hits.length - 1]}.`), t(spear));
  ok('control: drawn with bare hands, they hit as bare hands, 12 at most', bare.drawn === '✊' && /bare-handed/.test(bare.said) && bare.hits.length > 0 && bare.hits.every(n => n <= 12), t(bare));
};
