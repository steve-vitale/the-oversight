// field lane (C10): landmarks on the dawn map, by trusted CDP touch at
// 390x736 and 390x844. Prepared (labelled): a new run at dawn at Haven; this
// world's den found (landmarkArrive from Haven's side, its square lit) and a
// second landmark only heard of (known, rumorBy); in the "both" scene also a
// held place told of (heldPlaces intel), so the rings' key and the diamonds'
// key stand together. Read: one diamond per landmark known and not done,
// filled for the found one and hollow for the heard one; the key under the
// map says what a diamond means in words (a title never shows on touch);
// the dawn fits one phone screen; Explore by touch, then a touch on the den's
// square picks it and the route says the den in the bearer's words.
// PLAYWRIGHT=<playwright package> [CHROME=<chromium>] node evidence/2026-12-28/field-landmark/dawn-marks-recipe.js [outDir]
'use strict';
const path = require('path'), os = require('os');
const P = require(path.join(__dirname, '..', '..', '..', 'scripts', 'lib', 'phone-touch.js'));
const OUT = process.argv[2] || path.join(os.tmpdir(), 'field-dawn-marks-touch');

function prep(withHeld) {
  const G = Scattering.Game, s = G.state.scholar;
  const all = G.ensureLandmarks();
  const den = all.find(q => q.kind === 'lair'), other = all.find(q => q.kind !== 'lair');
  if (!den || !other) throw Error('scene: no den and second landmark: ' + JSON.stringify(all.map(q => q.kind)));
  // Found: the den, as walking onto it finds it; its square is lit.
  G.landmarkArrive(den.x, den.y);
  // The squares walked to it are lit, as the walk that found it lit them.
  let x = G.map.px, y = G.map.py;
  while (x !== den.x) { x += Math.sign(den.x - x); G.tileAt(x, y).revealed = true; }
  while (y !== den.y) { y += Math.sign(den.y - y); G.tileAt(x, y).revealed = true; }
  // Heard of: the second, as a wayfarer tells it.
  other.known = true; other.rumorDay = s.day || 1; other.rumorBy = 'a wayfarer';
  if (withHeld) {
    const hp = (G.heldEnsure ? G.heldEnsure() : [])[0];
    if (!hp) throw Error('scene: no held place');
    G.state.held.intel[hp.id] = { state: 'held', mid: hp.holder.id, how: 'told', who: null, day: s.day || 1, x: hp.x, y: hp.y };
  }
  s.kcal = 2200; s.hydration = 90;
  return { den: { x: den.x, y: den.y }, other: { x: other.x, y: other.y, kind: other.kind } };
}

async function read(page) {
  return page.evaluate(() => {
    const ds = [...document.querySelectorAll('.pl-map-svg path.pl-lm')].map(e => ({ heard: e.classList.contains('heard'), d: e.getAttribute('d') }));
    const keys = [...document.querySelectorAll('.pl-ringkey, .pl-lmkey')].map(e => { const r = e.getBoundingClientRect(), lh = parseFloat(getComputedStyle(e).lineHeight) || 17; return { t: e.innerText, lines: Math.round(r.height / lh) }; });
    const k = document.querySelector('.pl-lmkey'), kr = k && k.getBoundingClientRect(), card = k && k.closest('.pl-mapcard').getBoundingClientRect();
    const sw = k ? [...k.querySelectorAll('.pl-sw')].map(e => ({ t: e.innerText, shape: (e.querySelector('svg path, svg circle') || {}).outerHTML || '' })) : [];
    return { ds, keys, sw, keyInCard: !!k && kr.right <= card.right + 0.5 && k.scrollWidth <= k.clientWidth + 0.5, marks: Scattering.Game.landmarkMapMarks() };
  });
}

(async () => {
  const run = await P.open({ out: OUT, seed: 4242 });
  for (const h of [736, 844]) {
    await run.session(h, 'marks', async H => {
      const { page } = H;
      await H.newRun(prep, false);
      H.check('the dawn screen at Haven', await H.has('.pl-dawn .pl-map'));
      const r = await read(page);
      H.check('one diamond per landmark known and not done', r.ds.length === r.marks.length && r.marks.length === 2, r);
      H.check('the found den is filled, the heard one hollow', r.ds.filter(d => d.heard).length === 1 && r.ds.filter(d => !d.heard).length === 1, r.ds);
      H.check('the key draws each mark\'s own shape beside its words', r.sw.length === 2 && /fill="#F3D58A"/.test(r.sw[0].shape) && r.sw[0].t === 'a landmark' && /fill="none"/.test(r.sw[1].shape) && r.sw[1].t === 'only heard of', r.sw);
      H.check('the key is one line, inside the map card', r.keys.length === 1 && r.keys[0].lines === 1 && r.keyInCard, { keys: r.keys, inCard: r.keyInCard });
      await H.fits('the dawn with landmark marks');
      await H.shot('dawn-marks');
      // Explore by touch, then the den's square by touch: the route names it.
      const ex = await page.evaluate(() => !!document.querySelector('[data-pl-kind="explore"]'));
      H.check('Explore is offered', ex);
      if (ex) {
        await H.tap('[data-pl-kind="explore"]');
        const pt = await page.evaluate(() => {
          const G = Scattering.Game, den = G.ensureLandmarks().find(q => q.kind === 'lair');
          const svg = document.querySelector('.pl-map-svg'), m = svg.getScreenCTM(), p = svg.createSVGPoint();
          p.x = den.x * 36 + 16; p.y = den.y * 36 + 16; const q = p.matrixTransform(m);
          return { x: q.x, y: q.y };
        });
        const c = await page.context().newCDPSession(page);
        await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pt.x, y: pt.y }] });
        await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await page.waitForTimeout(600);
        const route = await H.text('.pl-route') || '';
        H.check('a touch on the den\'s square: the route says the den as the bearer knows it', /den/i.test(route), route);
        await H.fits('the den picked on the dawn map');
        await H.shot('dawn-den-picked');
      }
    });
    await run.session(h, 'both', async H => {
      const { page } = H;
      await H.newRun(prep, true);
      const r = await read(page);
      H.check('scene: a held ring and the diamonds both show', r.ds.length === 2 && r.sw.some(x => x.t === 'held'), r);
      H.check('one key for rings and diamonds, each with its shape', r.keys.length === 1 && r.sw.map(x => x.t).join('|') === 'held|landmark|heard of' && /stroke-dasharray/.test(r.sw[0].shape), r.sw);
      H.check('the key is one line, inside the map card', r.keys[0].lines === 1 && r.keyInCard, { keys: r.keys, inCard: r.keyInCard });
      await H.fits('the dawn with both keys');
      await H.shot('dawn-both-keys');
    });
  }
  await run.close('field dawn marks');
})().catch(e => { console.error(e); process.exit(1); });
