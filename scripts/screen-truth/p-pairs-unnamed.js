'use strict';
// A pair not yet found is felt, never named or counted (Steve 2026-12-14:
// "We shouldn't be telling people the exact path available... Feelings and
// intuition at key upgrade times."; lead 2026-12-25). Seen on the You sheet in
// the play loop and in the classic view, by touch: the stirring shows only its
// feeling, there is no Near list, and a found pair one gift short still shows
// by what it does.
const { SCENES } = require('../screen-truth-check');
SCENES['p-pairs-unnamed'] = async (P, ok) => {
  // PREPARED: hold the two gifts of one pair (not yet found, its second
  // coming-together just felt), and have found a second pair one gift short.
  const prep = await P.prep((G) => {
    const s = G.state.scholar; s.abilities = s.abilities || []; s.synergies = s.synergies || []; s.synergyAttempts = s.synergyAttempts || {};
    const abil = G.data.abilities || [], syns = G.data.synergies || [];
    const plain = (id) => abil.some(a => a.id === id);
    const two = syns.filter(x => !x.requires_any && (x.requires || []).length === 2 && x.requires.every(plain) && (x.minLevel || 1) <= 1 && x.discovery_method && x.discovery_method.tease2 && x.discovery_method.hint);
    const a = two[0], b = two.find(x => x.requires.every(r => !a.requires.includes(r)));
    const hold = (id) => { if (!s.abilities.some(x => x.id === id)) { const d = abil.find(x => x.id === id); s.abilities.push({ id, name: d.name, level: 1, xp: 0 }); } };
    a.requires.forEach(hold); hold(b.requires[0]);
    s.synergyAttempts[a.id] = 2;
    s.synergies.push(b.id);
    G.recomputeActiveSynergies();
    const said = [], say = G.say; G.say = function (m) { said.push(String(m)); return say.apply(this, arguments); };
    try { G.synergyTease(a, 2); } finally { G.say = say; }
    return { a: { id: a.id, name: a.name, tease2: a.discovery_method.tease2, hint: a.discovery_method.hint }, b: { id: b.id, name: b.name, flavor: b.flavor, missing: (abil.find(x => x.id === b.requires[1]) || {}).name }, near: (G.getNearSynergies() || []).filter(x => !x.discovered && !abil.some(g => g.name === x.name || g.knackName === x.name)).map(x => x.name).slice(0, 6), pool: ((G.data.intuitions || {}).pools || {}).pair_stirring || [], said };
  });
  ok('prepared: one pair stirring, one found and one gift short', !!(prep && prep.a && prep.b), prep);
  // What the day said when the pair stirred (the board shows the scene, the line goes to the log).
  // The old line was "Something wants to happen... (2/3)" with the hint after it.
  ok('the day says a feeling, with no count and no hint', prep.said.length > 0 && prep.said.every(l => prep.pool.includes(l) || l === prep.a.tease2) && !prep.said.some(l => /\d\s*\/\s*3|Something wants to happen/.test(l) || l.includes(prep.a.hint)), prep.said);
  const readSheet = () => P.page.evaluate(() => document.body.innerText);
  const check = async (where) => {
    const t = await readSheet();
    ok(where + ': the You sheet is open', /Pairs|Synerg|Stirring/i.test(t), t.slice(0, 200));
    await P.page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
    const t2 = await readSheet();
    ok(where + ': the stirring shows its feeling', t2.includes(prep.a.tease2), prep.a.tease2);
    ok(where + ': and never the name of the pair not found', !t2.includes(prep.a.name), prep.a.name);
    ok(where + ': no hint that states how', !t2.includes(prep.a.hint));
    ok(where + ': no Near list of pairs to finish', !/one piece away|\bNear\b/.test(t2) && !prep.near.some(n => t2.includes(n)), prep.near);
    ok(where + ': no pips counting toward a pair', !/[●○]{3}/.test(t2));
    await P.page.evaluate(() => { const h = [...document.querySelectorAll('summary')].find(x => /Synergies/.test(x.textContent)); if (h) h.scrollIntoView({ block: 'start' }); });
    const synSec = await P.page.evaluate(() => { const h = [...document.querySelectorAll('summary')].find(x => /Synergies/.test(x.textContent)); return h ? h.parentElement.innerText : ''; });
    ok(where + ': it says the pair is quiet for now, and names no gift to go and get', /quiet for now/.test(synSec) && !!prep.b.missing && !synSec.includes(prep.b.missing), { missing: prep.b.missing });
    ok(where + ': the found pair one gift short still shows, by what it does', t2.includes(prep.b.name) && (!prep.b.flavor || t2.includes(prep.b.flavor)), prep.b);
  };
  // The play loop: the menu, then You, by touch.
  await P.tap('[data-pl="menu"]');
  await P.tap('[data-pl-menu="you"]');
  await P.page.waitForTimeout(500);
  await check('play loop');
  await P.shot('p-pairs-unnamed-playloop');
  // The classic view: close the sheet, open the menu, Classic view, then its own You button.
  const inClassic = () => P.page.evaluate(() => !!(Scattering.PlayLoop && Scattering.PlayLoop.ui.classic));
  ok('the play loop, not the classic view, showed the first sheet', !(await inClassic()));
  await P.page.evaluate(() => { const x = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^\s*[\u00D7\u2715]\s*$/.test(b.textContent)); if (x) x.click(); });
  await P.page.waitForTimeout(300);
  await P.tap('[data-pl="menu"]');
  await P.tap('[data-pl-menu="classic"]');
  await P.sheets();
  ok('the classic view is up', (await inClassic()) && await P.has('[data-lm="character"]'));
  await P.tap('[data-lm="character"]');
  await P.page.waitForTimeout(500);
  await check('classic');
  await P.shot('p-pairs-unnamed-classic');
};
