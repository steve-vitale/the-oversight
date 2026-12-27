'use strict';
// B3 (blind study 1): Haven went 12 to 11 and nothing said who. The night
// names who left or died that day, and why; first light names who went
// overnight.
const { SCENES } = require('../screen-truth-check');
SCENES['b3-departures'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  ok('the evening at Haven is up', await P.has('.pl-evening'));
  // PREPARED: one villager walks away (membership.js leaverLands, the real
  // leaver path); another dies of a beast (hurtVillager).
  const names = await P.prep((G) => {
    const ids = G.state.village.roster.filter(id => id !== G.villagerId);
    const a = ids[0], b = ids[1];
    // Each name as it is when that person goes: two who share a first name are
    // told apart ("Ana with the scar") only while both are here.
    const out = { left: String(G.displayName(a)) };
    G.leaverLands(a);
    out.died = String(G.displayName(b));
    G.hurtVillager(b, 99999, 'monster', null, { monsterName: 'a beast' });
    return out;
  });
  await P.tap('[data-pl="fire"]'); await P.sheets();
  ok('the night is up', await P.has('[data-pl="sleep"]'));
  const gone = await P.page.evaluate(() => [...document.querySelectorAll('.pl-gone .pl-feel')].map(p => p.textContent));
  ok('the night names who left', gone.some(t => t.indexOf(names.left + ' left Haven') === 0), { gone, names });
  ok('the night names who died, and of what', gone.some(t => t === names.died + ' was killed by a beast.'), { gone, names });
  const fit = await P.page.evaluate(() => ({ page: document.documentElement.scrollHeight, inner: innerHeight, sleep: document.querySelector('[data-pl="sleep"]').getBoundingClientRect().bottom }));
  ok('the night still fits with Sleep on screen', fit.page <= fit.inner + 1 && fit.sleep <= fit.inner, fit);
  await P.shot('b3-night-gone');
  // PREPARED: after the night has said its list, one more is sent away.
  const ex = await P.prep((G) => {
    const id = G.state.village.roster.filter(x => x !== G.villagerId)[0];
    const n = String(G.displayName(id)); G.severMembership(id, 'exiled'); return n;
  });
  await P.tap('[data-pl="sleep"]'); await P.sheets();
  await P.page.waitForSelector('.pl-dawn', { timeout: 10000 }).catch(() => {});
  // A death at Haven brings the first-grave choice at first light; it is
  // answered first (a real choice), then the morning shows.
  if (await P.has('button', 'Speak for the dead')) { await P.shot('b3-dawn-grave-first'); await P.tap('button', 'Speak for the dead'); await P.sheets(); }
  // The exile queued the schism; once the grave is answered the beat pump
  // opens it (w11 2026-12-24: a queued beat opens after the settled press,
  // where before it waited unseen). It is answered too, then the morning.
  if (await P.has('button', 'Stand by the vote')) { await P.shot('b3-dawn-schism'); await P.tap('button', 'Stand by the vote'); await P.sheets(); }
  const strip = await P.page.evaluate(() => { const s = document.querySelector('.pl-cast-strip .pl-cast-line'); return s && s.textContent; });
  ok('first light leads with the one sent away overnight', strip === ex + ' was sent away from Haven.', { strip, ex });
  await P.shot('b3-dawn-gone');
};
