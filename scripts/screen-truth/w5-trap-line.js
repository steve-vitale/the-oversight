'use strict';
// Haven's own trap line on the phone (w5 2026-12-27, agent decision, the
// lead's): standing on its ground, the place offers what the wire holds as
// Haven's, and a tap brings it into the pack.
// PREPARED: day 12, the bearer on wild ground beside Haven, one resident's
// four wires there, one of them holding a rabbit since last night.
const { SCENES } = require('../screen-truth-check');
SCENES['w5-trap-line'] = async (P, ok) => {
  const r = await P.prep(G => {
    const v = G.state.village, s = G.state.scholar;
    if (G.state.journey) G.journeyEnd();
    s.day = 12; G.dayPart = 1;
    for (const k of ['pendingBeg', 'pendingFold', 'pendingRaidDefense', 'pendingPetition', 'pendingAidOffer']) G.state[k] = null;
    const h = G.gardenHome(), by = v.roster.find(id => id !== G.villagerId);
    const [x, y] = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(q => [h.x + q[0], h.y + q[1]]).find(q => G.isWildTile(q[0], q[1]));
    G.map.px = x; G.map.py = y; s.insideHaven = false; s.inventory = [];
    const t = G.map.tiles[y][x]; t.known = t.seen = t.explored = true;
    const rabbit = G.data.animals.find(a => a.id === 'cottontail_rabbit');
    t.traps = [0, 1, 2, 3].map(i => ({ recipeId: 'snare', owner: 'home', by, setDay: 9, walked: 9, uses: 10, mx: 4, my: 4, seen: true, held: i === 2 ? { id: rabbit.id, kcal: rabbit.calories, day: 11 } : null, heldSeen: 11 }));
    return { who: G.nameKnown(by) || G.state.systemArrived ? G.npcName(by) : 'Haven', acts: G.fieldStoreActions().map(a => a.id) };
  });
  await P.page.waitForTimeout(500);
  for (let i = 0; i < 6 && await P.has('.pl-ask'); i++) await P.tap('button', 'Not now');
  await P.shot('w5-line-place');
  ok('it is on the place itself, not under "More here"', await P.has('[data-plh-field^="line:"]'));
  const rows = await P.page.evaluate(() => [...document.querySelectorAll('[data-plh-field]')].map(e => e.innerText.replace(/\s+/g, ' ')));
  ok('the catch is offered as Haven\'s, and says whose wire', rows.some(t => /off Haven's line/.test(t) && t.includes(r.who)), { rows, r });
  ok('and nothing here is called a theft', !rows.some(t => /steal|rob/i.test(t)), rows);
  await P.tap('[data-plh-field^="line:"]');
  const after = await P.page.evaluate(() => { const G = Scattering.Game; return { held: G.playerTile().traps.filter(t => t.held).length, pack: G.state.scholar.inventory.map(i => i.name) }; });
  await P.shot('w5-line-taken');
  ok('a tap brings it into the pack and leaves the wire set', after.held === 0 && after.pack.some(n => /rabbit/i.test(n)), after);
  ok('one screen: nothing scrolls', await P.page.evaluate(() => document.documentElement.scrollHeight <= innerHeight));
};
