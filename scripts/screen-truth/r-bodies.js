'use strict';
// R (w9 2026-12-24): the human dead on the map. A body lay where it fell and
// the play loop drew nothing of it: the classic cell's five actions (Look
// closely, Search the body, Say a few words, Bury them, Butcher the body)
// were the classic view's only. Told of it at dawn, the route row names the
// death; out there the place says who lies here and offers the actions,
// each with its time; Search opens the pack sheet on what they carried;
// buried, the body is gone and its rows with it.
const { SCENES } = require('../screen-truth-check');
const fit = (P) => P.page.evaluate(() => ({ page: document.documentElement.scrollHeight, inner: innerHeight }));
// More here scrolls inside its own list: swipe within the list, as a thumb
// would, until the row is in sight there (the kit's swipe works the page).
const reach = async (P, sel) => {
  for (let i = 0; i < 6; i++) {
    const r = await P.page.evaluate((s) => { const e = document.querySelector(s), box = document.querySelector('.pl-choices.scroll'); if (!e || !box) return null; const b = e.getBoundingClientRect(), l = box.getBoundingClientRect(); return { in: b.top >= l.top && b.bottom <= l.bottom, x: l.x + l.width / 2, top: l.top, bottom: l.bottom, below: b.bottom > l.bottom }; }, sel);
    if (!r || r.in) return;
    const a = r.bottom - 20, z = r.top + 20;
    await P.swipe(r.x, r.below ? a : z, r.x, r.below ? z : a);
  }
};
const text = (P, sel) => P.page.evaluate((s) => { const e = [...document.querySelectorAll(s)].find(x => x.getClientRects().length); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null; }, sel);
SCENES['r-bodies'] = async (P, ok) => {
  ok('first light is up', await P.has('[data-pl="setout"]'));
  if (await P.has('[data-pl-kind="forage"]')) await P.tap('[data-pl-kind="forage"]');
  // PREPARED: a resident died on the day's first ground, and another of
  // Haven's people told of the body (the account they left).
  const at = await P.prep((G) => {
    const ks = G.journeyKinds().find(x => x.id === 'forage'); const A = ks.plans[0].path[0];
    const ids = (G.state.village.roster || []).filter(id => id !== G.villagerId);
    const vid = ids[0], teller = ids[1];
    const c = G.registerDeath({ kind: 'villager', villagerId: vid, name: G.displayName(vid), cause: 'a Black Bear', node: { x: A.x, y: A.y }, mx: 5, my: 4 });
    const who = G.nameKnown && !G.nameKnown(vid) ? '' : G.displayName(vid);
    G.placeTell('body', c.id, A.x, A.y, { who, by: teller });
    // One whose name the bearer never learned is said by looks (personDescriptor).
    const looks = who ? '' : G.personDescriptor(vid);
    return { A, cid: c.id, who, first: who ? who.split(' ')[0] : '', looks };
  });
  // Known deadly ground now ranks lower (risk-reasons): Another way, as a
  // player would, until the way through it is the one shown.
  let dawn = await text(P, '.pl-route .pl-why');
  for (let i = 0; i < 4 && !dawn && await P.has('[data-pl="other"]'); i++) { await P.tap('[data-pl="other"]'); dawn = await text(P, '.pl-route .pl-why'); }
  const said = `${at.first || 'Someone'} found dead here`;
  ok('the dawn row names the death the place will show', !!dawn && dawn.indexOf(said) >= 0, { dawn, at });
  await P.shot('r-bodies-dawn');
  await P.tap('[data-pl="setout"]'); await P.sheets();
  await P.page.waitForSelector('.pl-place', { timeout: 10000 }).catch(() => {});
  ok('out at the place', await P.has('.pl-place'));
  // The first death at Haven is the first grave (corpses.js fireCrisis): a
  // decision, answered as a player would, with its first choice.
  if (await P.has('.pl-decision .pl-choice')) { await P.shot('r-bodies-first-grave'); for (let i = 0; i < 3 && await P.has('.pl-decision .pl-choice'); i++) { await P.tap('.pl-decision .pl-choice'); await P.sheets(); } }
  const line = await text(P, '.pl-dead');
  ok('the place says who lies here (by name, or by looks when the name is not known)', !!line && line.indexOf(at.first ? at.first : at.looks) === 0 && / lies here, /.test(line), { line, at });
  const cut = await P.page.evaluate(() => { const e = document.querySelector('.pl-dead'); if (!e) return 'none'; const cs = getComputedStyle(e); return e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1 ? 'cut' : (cs.webkitLineClamp && cs.webkitLineClamp !== 'none') ? 'clamped to ' + cs.webkitLineClamp + ' line(s)' : ''; });
  ok('who lies here is read whole, never clamped to a line count (looks run long)', !cut, { line, cut });
  const f1 = await fit(P);
  ok('one phone screen', f1.page <= f1.inner + 1, f1);
  await P.shot('r-bodies-place');
  // Look closely leads the place's own choices; something here that sees
  // you comes first, and then it waits under More here.
  const enc = await P.has('.pl-threat');
  if (enc && !(await P.has(`[data-pl-body="${at.cid}"][data-bv="look"]`))) await P.tap('[data-pl="more"]');
  ok(enc ? 'Look closely is offered, under the encounter' : 'Look closely leads', await P.has(`[data-pl-body="${at.cid}"][data-bv="look"]`), { enc });
  await reach(P, `[data-pl-body="${at.cid}"][data-bv="look"]`);
  await P.tap(`[data-pl-body="${at.cid}"][data-bv="look"]`);
  await P.shot('r-bodies-looked');
  const knew = await P.prep((G, cid) => !!(G.corpses().find(c => c.id === cid) || {}).deathKnown, at.cid);
  ok('looked: the classic words are the place\'s line', knew && /lies here|This is|Was\.|Bones\.|remains|What's left|Picked clean/.test((await text(P, '.pl-line')) || ''), { line: await text(P, '.pl-line'), knew });
  // The rest wait under More here.
  if (!(await P.has(`[data-pl-body="${at.cid}"][data-bv="bury"]`)) && await P.has('[data-pl="more"]')) await P.tap('[data-pl="more"]');
  for (const v of ['search', 'words', 'bury']) ok(`offered: ${v}`, await P.has(`[data-pl-body="${at.cid}"][data-bv="${v}"]`), v);
  // Butcher is the dark one: last of everything the place offers, never
  // beside Bury and the words as their equal (the lead, 2026-12-25).
  const order = await P.page.evaluate(() => [...document.querySelectorAll('.pl-place .pl-choice')].map(e => e.getAttribute('data-bv') || e.getAttribute('data-pl') || 'other'));
  const bi = order.indexOf('butcher');
  ok('Butcher waits last, apart from Bury and the words', bi >= 0 && bi === order.length - 1 && order.indexOf('bury') < bi && order.indexOf('words') < bi && order[bi - 1] !== 'bury', order);
  const bsub = await text(P, `[data-pl-body="${at.cid}"][data-bv="bury"] small`);
  ok('Bury says its time first', !!bsub && /^About an hour/.test(bsub), bsub);
  await P.shot('r-bodies-more');
  await reach(P, `[data-pl-body="${at.cid}"][data-bv="search"]`);
  await P.tap(`[data-pl-body="${at.cid}"][data-bv="search"]`);
  ok('Search opens the pack sheet on the body', await P.has('.pl-body-sheet'), '');
  const head = await text(P, '.pl-body-sheet .pf-head h1');
  ok('the sheet is theirs', !!head && (at.first ? head === `${at.first}'s things` : head === 'What they carried'), head);
  const note = await text(P, '.pl-body-sheet .pk-note');
  ok('the first handling\'s time is said before the press', !!note && /Half an hour the first time you handle the body\./.test(note), note);
  const f2 = await fit(P);
  ok('the sheet keeps one phone screen', f2.page <= f2.inner + 1, f2);
  await P.shot('r-bodies-sheet');
  if (await P.has('[data-pkb="all"]')) {
    await P.tap('[data-pkb="all"]');
    ok('Take all: what was taken is said', /Taken: /.test((await text(P, '.pl-body-sheet .pf-said')) || ''), await text(P, '.pl-body-sheet .pf-said'));
    await P.shot('r-bodies-taken');
  } else ok('scene: they carried something', false, '');
  await P.tap('[data-pk="close"]');
  ok('back at the place', await P.has('.pl-place'));
  if (!(await P.has(`[data-pl-body="${at.cid}"][data-bv="bury"]`)) && await P.has('[data-pl="more"]')) await P.tap('[data-pl="more"]');
  await reach(P, `[data-pl-body="${at.cid}"][data-bv="bury"]`);
  await P.tap(`[data-pl-body="${at.cid}"][data-bv="bury"]`);
  await P.sheets();
  ok('buried: the body and its rows are gone', !(await P.has(`[data-pl-body="${at.cid}"]`)) && !(await P.has('.pl-dead')), '');
  const grave = await P.prep((G, vid) => (G.graves() || []).some(g => (g.id || '').indexOf('grave_') === 0 && G.corpses().some(c => c.id === vid && c.buried)), at.cid);
  ok('buried: a marker at the fire', grave === true, grave);
  await P.shot('r-bodies-buried');
};
