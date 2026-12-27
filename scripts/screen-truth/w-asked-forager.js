'use strict';
// What a player reads about an asked forager (w5 2026-12-24): the yes, the
// no, and the evening after a day on ground picked bare. The pay is by cause
// now, so a poor day must say why on the screen.
const { SCENES } = require('../screen-truth-check');
SCENES['w-asked-forager'] = async (P, ok) => {
  const fits = () => P.page.evaluate(() => ({ page: document.documentElement.scrollHeight, inner: innerHeight, wide: document.documentElement.scrollWidth <= innerWidth }));
  const evening = async () => { await P.tap('[data-pl="stay"]'); await P.sheets(); await P.page.waitForSelector('.pl-evening', { timeout: 15000 }).catch(() => {}); };
  await evening();
  // PREPARED: one resident who trusts you, one who barely does, and one who
  // does not, all well.
  const two = await P.prep((G) => {
    const v = G.state.village, at = v.roster.filter(id => id !== G.villagerId && !(v.away || {})[id] && G.getPerson(id) && !(G.getPerson(id) || {}).dead);
    v.trust = v.trust || {}; v.health = v.health || {};
    // someone whose own temper turns down a favour at this trust (obedienceReluctance)
    const shy = at.find(id => { v.trust[id] = 21; return G.obedienceReluctance(id, 21, 'forage') >= 15; }) || at[1];
    const rest = at.filter(id => id !== shy), ids = [rest[0], shy, rest[1]];
    v.trust[ids[0]] = 60; v.trust[ids[1]] = 21; v.trust[ids[2]] = 5; ids.forEach(i => { v.health[i] = 100; });
    for (const i of ids) delete (v.assignments || {})[i];
    return ids.map(id => ({ id, name: String(G.displayName(id)) }));
  });
  const card = async (who) => {
    if (!(await P.has('[data-plh-person]'))) await P.tap((await P.has('[data-plh="list"]')) ? '[data-plh="list"]' : 'button', (await P.has('[data-plh="list"]')) ? '' : "Haven's people");
    await P.tap(`[data-plh-person="${who.id}"]`);
  };
  const ask = async (who, shot) => {
    await card(who);
    await P.tap('[data-plh-do="ask"]');
    await P.tap('[data-plh-do="ask"][data-arg="forage"]');
    await P.shot(shot);
    const said = await P.page.evaluate(() => document.querySelector('#app, body').innerText);
    const f = await fits(); ok(shot + ' fits the phone', f.page <= f.inner + 1 && f.wide, f);
    return said;
  };
  await card(two[2]); await P.shot('w0-stranger');
  const shut = await P.page.evaluate(() => document.body.innerText);
  ok('to a stranger the ask is shut on the card, with the reason', /They do not trust you enough yet/.test(shut) && !(await P.has('[data-plh-do="ask"]')), shut.slice(0, 500));
  await P.tap('[data-plh="list"]');
  const no = await ask(two[1], 'w1-refused');
  ok('one who barely trusts you says no, and why', /Not today\. Sorry\..*reluctant/.test(no), no.slice(0, 700));
  ok('and is not sent', await P.prep((G, id) => !((G.state.village.assignments || {})[id]), two[1].id));
  await ask(two[0], 'w2-agreed');
  ok('the one who trusts you takes the foraging', await P.prep((G, id) => ((G.state.village.assignments || {})[id] || {}).task === 'forage', two[0].id));
  // The day passes when you go to the fire: what was said that day is on the
  // night screen, its missed list, and at first light.
  const night = async (shot) => {
    await P.prep((G) => { G._lines = []; if (!G._sayWas) { const say = G._sayWas = G.say; G.say = function (m) { if (G._lines) G._lines.push(String(m)); return say.apply(this, arguments); }; } });
    await P.tap('[data-pl="fire"]'); await P.sheets();
    await P.shot(shot + '-night'); const f = await fits(); ok(shot + ' night fits the phone', f.page <= f.inner + 1 && f.wide, f);
    let seen = await P.page.evaluate(() => document.body.innerText);
    if (await P.has('[data-pl="miss-more"]')) { await P.tap('[data-pl="miss-more"]'); await P.shot(shot + '-missed'); seen += '\n' + await P.page.evaluate(() => document.body.innerText); await P.tap('[data-pl="miss-more"]'); }
    const said = await P.prep((G) => G._lines.slice());
    await P.tap('[data-pl="sleep"]'); await P.sheets();
    await P.page.waitForSelector('.pl-dawn', { timeout: 15000 }).catch(() => {});
    if (await P.has('button', 'Speak for the dead')) { await P.tap('button', 'Speak for the dead'); await P.sheets(); }
    await P.shot(shot + '-dawn'); seen += '\n' + await P.page.evaluate(() => document.body.innerText);
    if (await P.has('[data-pl="dawn-cast"]')) { await P.tap('[data-pl="dawn-cast"]'); await P.shot(shot + '-dawn-list'); seen += '\n' + await P.page.evaluate(() => document.body.innerText); }
    return { mine: said.filter(l => l.indexOf(two[0].name) >= 0), seen, said };
  };
  // PREPARED: every patch near Haven is picked bare.
  await P.prep((G) => { for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t && t.maxStock > 0) t.stock = 0; } });
  const poor = await night('w3-bare');
  ok('a poor day says the ground is picked clean', poor.mine.some(l => /picked clean/.test(l)), poor.mine);
  ok('and the player sees it', /picked clean/.test(poor.seen), poor.seen.slice(0, 600));
  // PREPARED: their trust in you is gone.
  await P.prep((G, id) => { G.state.village.trust[id] = 5; }, two[0].id);
  await evening();
  const stop = await night('w4-stops');
  ok('they stop, and say why', stop.mine.some(l => /stops foraging.*Trust too low/.test(l)), stop.mine);
  ok('and the player sees it', /stops foraging/.test(stop.seen), stop.seen.slice(0, 600));
};
