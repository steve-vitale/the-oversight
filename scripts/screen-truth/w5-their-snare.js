'use strict';
// A neighbour's snare with a catch in it, on the phone (w5 2026-12-27, agent
// decision, the lead's order): before you take it, the choice says whether
// anybody is there to see, and what it said is what happens.
// PREPARED: day 12, one neighbour's fire three tiles from the bearer's ground,
// their wire under the bearer with a rabbit in it; read at first light and at dusk.
const { SCENES } = require('../screen-truth-check');
SCENES['w5-their-snare'] = async (P, ok) => {
  const set = part => P.prep((G, part) => {
    const s = G.state.scholar;
    if (G.state.journey) G.journeyEnd();
    s.day = 12; G.dayPart = part; s.insideHaven = false; s.inventory = [];
    for (const k of ['pendingBeg', 'pendingFold', 'pendingRaidDefense', 'pendingPetition', 'pendingAidOffer']) G.state[k] = null;
    const ov = G.state.otherVillages[0], tiles = G.map.tiles;
    G.state.otherVillages = [ov]; ov.trust = 30;
    let at = null;
    for (let y = 1; y < tiles.length && !at; y++) for (let x = 3; x < tiles[y].length && !at; x++) if (G.isWildTile(x, y) && G.isWildTile(x - 3, y)) at = { x, y };
    for (const row of tiles) for (const q of row) q.traps = [];
    ov.x = at.x - 3; ov.y = at.y; G.map.px = at.x; G.map.py = at.y;
    const t = tiles[at.y][at.x], rabbit = G.data.animals.find(a => a.id === 'cottontail_rabbit'); t.known = t.seen = t.explored = true;
    t.traps = [{ recipeId: 'snare', owner: ov.id, setDay: 9, uses: 9, mx: 4, my: 4, seen: true, held: { id: rabbit.id, kcal: rabbit.calories, day: 11 } }];
    return G.fieldStoreActions().map(a => [a.id, a.sub]);
  }, part);
  const read = async (part, name) => {
    const acts = await set(part);
    await P.page.waitForTimeout(500);
    for (let i = 0; i < 6 && await P.has('.pl-ask'); i++) await P.tap('button', 'Not now');
    if (!await P.has('[data-plh-field^="rob:"]') && await P.has('button', 'More here')) await P.tap('button', 'More here');
    await P.page.evaluate(() => { const e = document.querySelector('[data-plh-field^="rob:"]'); if (e) e.scrollIntoView({ block: 'center' }); });
    await P.page.waitForTimeout(200);
    await P.shot(name);
    const row = await P.page.evaluate(() => { const e = document.querySelector('[data-plh-field^="rob:"]'); return e ? { t: e.innerText.replace(/\s+/g, ' '), cut: e.scrollWidth > e.clientWidth + 1 } : null; });
    return { acts, row };
  };
  const day = await read(0, 'w5-their-snare-walked');
  ok('with somebody on the line, the choice says so before you take it', day.row && /Somebody is walking it now/.test(day.row.t) && !day.row.cut, day);
  const dusk = await read(2, 'w5-their-snare-dusk');
  ok('at dusk, away from their fire, it says nobody is in sight', dusk.row && /Nobody in sight/.test(dusk.row.t) && !dusk.row.cut, dusk);
  await P.tap('[data-plh-field^="rob:"]');
  const after = await P.page.evaluate(() => { const G = Scattering.Game; return { trust: G.state.otherVillages[0].trust, pack: G.state.scholar.inventory.map(i => i.name) }; });
  await P.shot('w5-their-snare-taken');
  ok('and nobody saw: the catch is yours and their trust stands', after.trust === 30 && after.pack.some(n => /rabbit/i.test(n)), after);
  ok('one screen: nothing scrolls', await P.page.evaluate(() => document.documentElement.scrollHeight <= innerHeight));
};
