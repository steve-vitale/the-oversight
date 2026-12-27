'use strict';
// W (w9 2026-12-25, approved by the lead): at dawn a known place can be
// picked by touching the map. The nearest lit square within a fingertip is
// outlined and planned for the kind already chosen, by the offered ways' own
// planner (journeyPlanPick). What stops it is said on the card and Set out is
// not offered. A touch away from every lit square does nothing. The dawn
// does not scroll. The bots never touch the map.
const { SCENES } = require('../screen-truth-check');
const card = (P) => P.page.evaluate(() => {
  const r = document.querySelector('.pl-route'); const so = document.querySelector('[data-pl="setout"]'); const pk = document.querySelector('.pl-picked');
  return { route: r ? r.textContent.replace(/\s+/g, ' ').trim() : null, setout: so ? !so.disabled : null, picked: pk ? [Math.round((+pk.getAttribute('x') + 2) / 36), Math.round((+pk.getAttribute('y') + 2) / 36)] : null,
    why: (document.querySelector('.pl-pick-why') || {}).textContent || '', back: !!([...document.querySelectorAll('[data-pl="other"]')].find(e => /Back to the ways offered/.test(e.textContent))),
    page: document.documentElement.scrollHeight, inner: innerHeight, wide: document.documentElement.scrollWidth };
});
// Screen point for a map square (its centre, or off by dx, dy in CSS px).
const at = (P, x, y, dx, dy) => P.page.evaluate(([x, y, dx, dy]) => { const s = document.querySelector('.pl-map-svg'); const m = s.getScreenCTM(); const p = s.createSVGPoint(); p.x = x * 36 + 16; p.y = y * 36 + 16; const q = p.matrixTransform(m); return { x: q.x + (dx || 0), y: q.y + (dy || 0), half: 16 * Math.hypot(m.a, m.b) }; }, [x, y, dx, dy]);
SCENES['w-dawn-pick'] = async (P, ok) => {
  ok('first light is up', await P.has('[data-pl="setout"]'));
  await P.tap('[data-pl-kind="forage"]');
  // PREPARED: the ground around the bearer is walked ground (a fresh run knows
  // only Haven's tiles, so only the first way can be planned there).
  await P.prep((G) => { const fx = G.map.px, fy = G.map.py; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { if (Math.abs(a) + Math.abs(b) > 2) continue; const t = G.tileAt(fx + a, fy + b); if (t) t.revealed = true; } return true; });
  // A known square to forage that is not the first offered way.
  const t = await P.page.evaluate(() => {
    const G = Scattering.Game; const k = G.journeyKinds().find(q => q.id === 'forage'); const first = k.plans[0] && k.plans[0].target;
    for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[y].length; x++) {
      if (first && first.x === x && first.y === y) continue;
      const pk = G.journeyPlanPick('forage', x, y); if (pk && pk.plan) return { x, y, names: pk.plan.names.join(' → ') };
    }
    return null;
  });
  ok('scene: a known square to forage besides the first way', !!t, t);
  const c0 = await card(P);
  const pt = await at(P, t.x, t.y);
  await P.tapAt(pt.x, pt.y);
  const c1 = await card(P);
  ok('touching a lit square outlines it', !!c1.picked && c1.picked[0] === t.x && c1.picked[1] === t.y, c1);
  ok('and its card shows the way there, planned as an offered way', c1.route && c1.route.indexOf(t.names) === 0 && c1.setout === true && c1.back, { c1, t });
  ok('the dawn does not scroll', c1.page <= c1.inner + 1 && c1.wide <= 391 && c0.page <= c0.inner + 1, { c0, c1 });
  await P.shot('w-dawn-pick-way');
  // A touch just outside the square's edge, within a fingertip, picks it too.
  await P.tap('[data-pl="other"]');
  const edge = await at(P, t.x, t.y, 0, 0);
  await P.tapAt(edge.x + edge.half + 6, edge.y);
  const c2 = await card(P);
  ok('a touch a fingertip outside the square picks the nearest lit one', !!c2.picked, c2);
  // A touch on fog far from every lit square does nothing.
  await P.tap('[data-pl="other"]');
  const fogSq = await P.page.evaluate(() => { const G = Scattering.Game; const kn = (x, y) => { const t = G.tileAt(x, y); return !!(t && (t.revealed || (G.mapSeen && G.mapSeen(x, y)))); }; const s = document.querySelector('.pl-map-svg'); const vb = s.viewBox.baseVal; for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[y].length; x++) { const cx = x * 36 + 16, cy = y * 36 + 16; if (cx < vb.x || cy < vb.y || cx > vb.x + vb.width || cy > vb.y + vb.height) continue; if (!kn(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].every(([a, b]) => !kn(x + a, y + b))) return { x, y }; } for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[y].length; x++) { const cx = x * 36 + 16, cy = y * 36 + 16; if (cx < vb.x || cy < vb.y || cx > vb.x + vb.width || cy > vb.y + vb.height) continue; if (!kn(x, y)) return { x, y, nextToLit: true }; } return null; });
  if (fogSq) {
    const fp = await at(P, fogSq.x, fogSq.y);
    await P.tapAt(fp.x, fp.y);
    const c3 = await card(P);
    ok('a touch on fog away from every lit square does nothing', !c3.picked && !c3.back, { c3, fogSq });
  } else ok('scene: fog in the frame', false);
  // PREPARED: a far square becomes known (as a told place does), past a day's reach.
  const far = await P.prep((G) => { const n = G.map.tiles.length, fx = G.map.px, fy = G.map.py; const cs = [[0, 0], [n - 1, 0], [0, n - 1], [n - 1, n - 1]].map(([x, y]) => ({ x, y, d: Math.abs(x - fx) + Math.abs(y - fy) })).sort((a, b) => b.d - a.d); for (const c of cs) { for (const [ax, ay, bx] of [[fx, c.y, c.x], [c.x, fy, fx]]) { for (let y = Math.min(fy, c.y); y <= Math.max(fy, c.y); y++) G.tileAt(ax === fx ? fx : c.x, y).revealed = true; for (let x = Math.min(fx, c.x); x <= Math.max(fx, c.x); x++) G.tileAt(x, ax === fx ? c.y : fy).revealed = true; const pk = G.journeyPlanPick('explore', c.x, c.y); if (pk && /^Too far/.test(pk.why || '')) return c; } } return cs[0]; });
  await P.tap('[data-pl-kind="explore"]');
  const fp2 = await at(P, far.x, far.y);
  await P.tapAt(fp2.x, fp2.y);
  const c4 = await card(P);
  ok('a far known square: the card says why, and Set out is not offered', !!c4.picked && /^Too far for a day out: \d+ legs, and a day reaches 6\.$/.test(c4.why) && c4.setout === false, { c4, far });
  ok('that card fits too', c4.page <= c4.inner + 1 && c4.wide <= 391, c4);
  await P.shot('w-dawn-pick-far');
  // Back to the forage square, and out by its plan.
  await P.tap('[data-pl="other"]');
  await P.tap('[data-pl-kind="forage"]');
  const pt2 = await at(P, t.x, t.y);
  await P.tapAt(pt2.x, pt2.y);
  await P.tap('[data-pl="setout"]');
  const went = await P.page.evaluate(() => { const G = Scattering.Game; const j = G.state.journey; return j ? { kind: j.kind, x: j.target.x, y: j.target.y, at: [G.map.px, G.map.py] } : null; });
  ok('Set out walks to the picked square for the kind chosen', !!went && went.kind === 'forage' && went.x === t.x && went.y === t.y, went);
  await P.sheets();
  await P.shot('w-dawn-pick-out');
};
