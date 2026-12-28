'use strict';
// Another haven's person met on their snare line, on the phone (C7, world
// lane 2026-12-28; Steve: "Right now, you can't talk to people or interact
// with most things"): the place offers speaking with them and a gift for
// their fire; a touch runs the village card's own talk and gift.
// PREPARED: day 12, first light, one neighbour's fire three tiles west of the
// bearer's ground, their wire two tiles from it (so their walker passes), a
// haven the bearer has visited (its lore), its people when the run has not
// named them yet, food in the pack.
const { SCENES } = require('../screen-truth-check');
SCENES['world-line-meeting'] = async (P, ok) => {
  const id = await P.prep(G => {
    const s = G.state.scholar;
    if (G.state.journey) G.journeyEnd();
    s.day = 12; G.dayPart = 0; s.insideHaven = false;
    for (const k of ['pendingBeg', 'pendingFold', 'pendingRaidDefense', 'pendingPetition', 'pendingAidOffer']) G.state[k] = null;
    const ov = G.state.otherVillages[0], tiles = G.map.tiles;
    G.state.otherVillages = [ov]; ov.trust = 20; ov.lastTalkDay = 0;
    let at = null;
    for (let y = 1; y < tiles.length && !at; y++) for (let x = 3; x < tiles[y].length && !at; x++) if ([0, 1, 2, 3].every(k => G.isWildTile(x - k, y))) at = { x, y };
    for (const row of tiles) for (const q of row) q.traps = [];
    ov.x = at.x - 3; ov.y = at.y; G.map.px = at.x; G.map.py = at.y;
    const t = tiles[at.y][at.x]; t.known = t.seen = t.explored = true;
    tiles[at.y][at.x - 1].traps = [{ recipeId: 'snare', owner: ov.id, setDay: 9, uses: 9, mx: 4, my: 4 }];
    // PREPARED: the bearer has been to their fire (lore 'visit'); their people as a roster when the run has not filled it yet.
    G.recordVillageLore(G.playerKnowerId(), ov.id, { how: 'visit' });
    if (!(ov.roster || []).some(p => p && p.name && p.alive !== false)) ov.roster = [{ id: 'p1', name: 'Ada Bell', age: 40, alive: true, temperament: 'warm', personality: { temperament: 'warm' } }];
    s.inventory = [{ id: 'smoked_fish', name: 'Smoked fish', kcalEach: 400, units: 3, foodKind: 'fish', foodState: 'smoked' }];
    return ov.id;
  });
  await P.page.waitForTimeout(500);
  for (let i = 0; i < 6 && await P.has('.pl-ask'); i++) await P.tap('button', 'Not now');
  const sel = '[data-plh-field="meet:' + id + '"]';
  const row = await P.page.evaluate(s => { const e = document.querySelector(s); return e ? { t: e.innerText.replace(/\s+/g, ' '), cut: e.scrollWidth > e.clientWidth + 1 } : null; }, sel);
  await P.shot('world-line-meeting-met');
  ok('their walker is met at the top of the place, by name, without opening More here', row && /^Speak with .+ of .+Walking their snare line/.test(row.t) && !row.cut, row);
  ok('one screen: nothing scrolls', await P.page.evaluate(() => document.documentElement.scrollHeight <= innerHeight));
  const t0 = await P.page.evaluate(() => Scattering.Game.state.otherVillages[0].trust);
  await P.tap(sel);
  await P.page.waitForTimeout(400);
  await P.shot('world-line-meeting-spoken');
  const after = await P.page.evaluate(s => { const G = Scattering.Game, ov = G.state.otherVillages[0]; return { up: ov.trust > 0 && ov.lastTalkDay === G.state.scholar.day, still: !!document.querySelector(s), text: document.body.innerText.replace(/\s+/g, ' ') }; }, sel);
  ok('a touch speaks with them (villageTalk): the day is spent with them and the row is gone', after.up && !after.still, { t0, up: after.up, still: after.still });
  ok('the screen tells it as meeting them on their line', /You stop with .+ on their snare line/.test(after.text), after.text.slice(0, 400));
  if (!await P.has('[data-plh-field^="meetgift:"]') && await P.has('button', 'More here')) await P.tap('button', 'More here');
  const p0 = await P.page.evaluate(() => Scattering.Game.playerPackKcal());
  await P.tap('[data-plh-field^="meetgift:"]');
  await P.page.waitForTimeout(400);
  await P.shot('world-line-meeting-gift');
  const g = await P.page.evaluate(() => { const G = Scattering.Game; return { pack: G.playerPackKcal(), pantry: G.state.otherVillages[0].pantryKcal, text: document.body.innerText.replace(/\s+/g, ' ') }; });
  ok('a touch gives food for their fire: the pack pays, their pantry has it', p0 - g.pack >= 700 && g.pantry >= 700 && /You hand .+ to carry back to/.test(g.text), { p0, pack: g.pack, pantry: g.pantry });
  ok('one screen after: nothing scrolls', await P.page.evaluate(() => document.documentElement.scrollHeight <= innerHeight));
};
