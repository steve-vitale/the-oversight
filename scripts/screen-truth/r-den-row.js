'use strict';
// R (w9 2026-12-25, from the lair loop on 77108/77109: the dawn put the den
// first every morning while something else stood at its mouth). The den's
// row on the dawn says only what the bearer knows: "something lives there"
// when only heard of; what was at its mouth, and the day, when they last saw
// it taken. A den so seen goes behind the other ways and stays on the list.
const { SCENES } = require('../screen-truth-check');
const meta = (P) => P.page.evaluate(() => { const vis = (sel) => [...document.querySelectorAll(sel)].find(x => x.getClientRects().length && !x.classList.contains('pl-why')); const e = vis('.pl-route span'), sp = vis('.pl-route .pl-spot'); if (!e) return null; const r = e.getBoundingClientRect(), q = sp ? sp.getBoundingClientRect() : null; return { text: e.textContent.replace(/\s+/g, ' ').trim() + (sp ? ' · ' + sp.textContent.replace(/\s+/g, ' ').trim() : ''), sw: Math.max(e.scrollWidth - e.clientWidth, sp ? sp.scrollWidth - sp.clientWidth : 0), cw: 0, right: Math.max(r.right, q ? q.right : 0), page: document.documentElement.scrollHeight, inner: innerHeight, other: (document.querySelector('[data-pl="other"]') || {}).textContent || '' }; });
SCENES['r-den-row'] = async (P, ok) => {
  ok('first light is up', await P.has('[data-pl="setout"]'));
  // PREPARED: Ana tells of the den (landmarkReveal, as a wayfarer's word does),
  // and the ground between Haven and the den is walked ground (a plan crosses
  // only known ground; a fresh run knows only Haven's tiles).
  const den = await P.prep((G) => { G.ensureLandmarks(); G.landmarkReveal(1, 'Ana', 'lair'); const d = G.state.pois.find(p => p.kind === 'lair'); const fx = G.map.px, fy = G.map.py; for (let x = Math.min(d.x, fx); x <= Math.max(d.x, fx); x++) { const t = G.tileAt(x, fy); if (t) t.revealed = true; } for (let y = Math.min(d.y, fy); y <= Math.max(d.y, fy); y++) { const t = G.tileAt(d.x, y); if (t && y !== d.y) t.revealed = true; } return { x: d.x, y: d.y, id: d.id, guardian: d.guardian }; });
  ok('explore is offered', await P.has('[data-pl-kind="explore"]'));
  await P.tap('[data-pl-kind="explore"]');
  const findDen = async () => {
    for (let i = 0; i < 4; i++) {
      const m = await meta(P);
      if (m && /A den/.test(m.text)) return { m, at: i };
      if (!(await P.has('[data-pl="other"]'))) return { m, at: -1 };
      await P.tap('[data-pl="other"]');
    }
    return { m: await meta(P), at: -1 };
  };
  const h = await findDen();
  ok('heard of: the row says something lives there, nothing more', h.at === 0 && /A den, heard of: something lives there/.test(h.m.text) && !/sleeps|guards/.test(h.m.text), h);
  ok('the row fits, and the dawn does not scroll', !!h.m && h.m.sw <= h.m.cw + 1 && h.m.right <= 390 && h.m.page <= h.m.inner + 1, h.m);
  await P.shot('r-den-row-heard');
  // PREPARED: the bearer was there on day 1 and found something else at the
  // den's mouth (what _lmSeeDen records on arrival by travelTo).
  const nm = await P.prep((G, d) => {
    const p = G.state.pois.find(q => q.id === d.id); p.discoveredDay = 1;
    const def = (G.data.monsters || []).find(m => m.id !== d.guardian && (m.wave || 1) <= 2 && m.hp);
    p.blockSeen = { day: 1, mon: def.id };
    return G.monsterDisplayName(def.id);
  }, den);
  await P.tap('[data-pl-kind="forage"]').catch(() => {});
  await P.tap('[data-pl-kind="explore"]');
  const first = await meta(P);
  ok('the den is no longer the first way out', !!first && !/A den/.test(first.text), first);
  const s = await findDen();
  const want = 'A den: ' + nm + ' was at its mouth, day 1';
  ok('it is still on the list, last', s.at > 0 && /\((\d)\/\1\)/.test(s.m.other), s);
  ok('its row says what was seen there, as the bearer knows it, and the day', !!s.m && s.m.text.indexOf(want) >= 0, { s, want });
  ok('that row fits, and the dawn does not scroll', !!s.m && s.m.sw <= s.m.cw + 1 && s.m.right <= 390 && s.m.page <= s.m.inner + 1, s.m);
  await P.shot('r-den-row-seen');
};
