// field lane (C14): the pantry into your pack and the whole counter, by
// trusted CDP touch at 390x736 and 390x844. Prepared (labelled): a new run at
// Haven; the pantry holds six bags of trail mix, something the bearer does
// not know and 5 L of clean water; the counter holds a rabbit carcass,
// acorns in the shell and two cooked batches. By touch: the Pack's pantry
// line lists what you know, the heft of what you don't and the water; a row
// opens a how-many stepper that says what the take leaves Haven; Take 2 puts
// two bags in the pack through the hall's door. The Pack's counter line:
// More at the counter lists everything on it; the second cooked batch,
// chosen, offers Pack it for the road, which packs that batch.
// PLAYWRIGHT=<playwright package> [CHROME=<chromium>] node evidence/2026-12-28/field-pantry/touch-recipe.js [outDir]
'use strict';
const path = require('path'), os = require('os');
const P = require(path.join(__dirname, '..', '..', '..', 'scripts', 'lib', 'phone-touch.js'));
const OUT = process.argv[2] || path.join(os.tmpdir(), 'field-pantry-touch');

// The scroll box a row sits in: its nearest ancestor that scrolls (the
// Pack's lines, or an opened list inside them).
async function boxOf(page, sel) {
  return page.locator(sel).first().evaluate(e => {
    for (let a = e.parentElement; a; a = a.parentElement) {
      const cs = getComputedStyle(a);
      if (/(auto|scroll)/.test(cs.overflowY) && a.scrollHeight > a.clientHeight + 1) { const b = a.getBoundingClientRect(); return { x: b.x, y: b.y, width: b.width, height: b.height, top: a.scrollTop }; }
    }
    return null;
  }).catch(() => null);
}
// The list keeps gliding after a swipe: wait until it has stopped.
async function settle(page, sel) {
  let last = null;
  for (let i = 0; i < 20; i++) {
    const b = await boxOf(page, sel); const t = b ? b.top : -1;
    if (t === last) return;
    last = t; await page.waitForTimeout(250);
  }
}
async function swipeTo(H, sel) {
  const { page } = H; const c = await page.context().newCDPSession(page);
  for (let i = 0; i < 30; i++) {
    await settle(page, sel);
    const r = await page.locator(sel).first().boundingBox({ timeout: 3000 }).catch(() => null);
    if (!r) throw Error('not on the screen at all: ' + sel);
    const box = await boxOf(page, sel);
    const top = box ? Math.max(0, box.y) : 0, bot = box ? Math.min(H.height, box.y + box.height) - 8 : H.height - 8;
    if (r.y >= top && r.y + r.height <= bot) {
      const hit = await page.locator(sel).first().evaluate(e => { const b = e.getBoundingClientRect(), x = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return x === e || e.contains(x); });
      // A touch that ends a swipe's glide is taken by the glide: a touch on
      // the sheet's title first, which does nothing, then the row.
      if (hit) { if (i > 0) await H.tap('.pf-head h1'); await page.waitForTimeout(300); return true; }
    }
    if (!box) throw Error('off the screen and nothing scrolls: ' + sel);
    const at = { x: box.x + box.width / 2, y: Math.max(top + 40, Math.min(bot - 40, box.y + box.height / 2)) };
    const down = r.y + r.height > bot;
    const y0 = at.y, y1 = down ? at.y - 60 : at.y + 60;
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: at.x, y: y0 }] });
    for (let k = 1; k <= 6; k++) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: at.x, y: y0 + (y1 - y0) * k / 6 }] });
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  throw Error('could not swipe to ' + sel);
}
async function openPack(H) { await H.tap('[data-pl="menu"]'); await H.tap('[data-pl-menu="pack"]'); }

(async () => {
  const run = await P.open({ out: OUT, seed: 4242 });
  for (const h of [736, 844]) {
    await run.session(h, 'pantry', async H => {
      const { page } = H;
      await H.newRun(() => {
        const G = Scattering.Game, s = G.state.scholar, v = G.state.village;
        G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
        s.inventory = s.inventory.filter(i => !(i.kcalEach > 0));
        const unknown = G.data.plants.find(p => p.id && p.name && !G.plantKnown(p.id));
        v.pantry = [
          { name: 'Trail mix', units: 6, kcalEach: 300, kg: 0.15, safe: true, edible: true, unit: 'bag', spoilDay: s.day + 60 },
          { name: unknown.name, plantId: unknown.id, units: 4, kcalEach: 50, kg: 0.2, safe: true, edible: true, spoilDay: s.day + 10 },
        ];
        v.water = { clean: 5, dirty: 0 };
        s.prepStash = [];
      });
      await openPack(H);
      H.check('the Pack has a pantry line at Haven', await H.has('[data-pk-line="pantry"]'));
      await swipeTo(H, '[data-pk-line="pantry"]');
      await H.tap('[data-pk-line="pantry"]');
      const txt = await H.text('[data-pk-panel="pantry"]') || '';
      H.check('it lists what you know, the water and the heft of what you do not', /Trail mix/.test(txt) && /Clean water/.test(txt) && /Unfamiliar provisions, about 0\.8 kg/.test(txt), txt);
      await H.fits('the pantry line');
      await H.shot('pantry-open');
      await swipeTo(H, '[data-pk-take="0"]');
      await H.tap('[data-pk-take="0"]');
      await H.tap('[data-pk="tplus"]');
      const st = await H.text('[data-pk-panel="pantry"]') || '';
      H.check('the stepper says 2 of 6 and what the take leaves Haven', /2 of 6/.test(st) && /Haven has food/.test(st), st);
      await H.fits('the take stepper');
      await H.shot('pantry-stepper');
      await swipeTo(H, '[data-pk="tconfirm"]');
      await H.tap('[data-pk="tconfirm"]');
      const r = await page.evaluate(() => { const G = Scattering.Game, s = G.state.scholar, v = G.state.village; return { inPack: s.inventory.filter(i => i.name === 'Trail mix').reduce((t, i) => t + i.units, 0), left: (v.pantry[0] || {}).units, inside: !!s.insideHaven }; });
      H.check('Take 2: two bags in the pack, four in the pantry, through the hall door', r.inPack === 2 && r.left === 4 && r.inside, r);
      H.check('what it did is said', /Packed: 2 Trail mix/.test(await H.text('.pl-pack') || ''), (await H.text('.pf-said')) || '');
      await H.shot('pantry-taken');
    });
    await run.session(h, 'counter', async H => {
      const { page } = H;
      await H.newRun(() => {
        const G = Scattering.Game, s = G.state.scholar, v = G.state.village;
        G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
        G.counterDo('hands', 'off');
        s.inventory = s.inventory.filter(i => !(i.kcalEach > 0));
        s.prepStash = [
          { name: 'Rabbit carcass', foodKind: 'meat', foodState: 'carcass', units: 1, kg: 1.5, kcalEach: 0, hiddenKcal: 1500, spoilDay: s.day + 1, safe: true },
          { name: 'Acorns', foodKind: 'plant', foodState: 'in_shell', units: 3, kg: 0.3, kcalEach: 100, spoilDay: s.day + 20, safe: true, edible: true },
          { name: 'Cooked nettle', plantId: 'stinging_nettle', foodKind: 'plant', foodState: 'cooked', edible: true, safe: true, units: 4, kcalEach: 17, kg: 0.05, spoilDay: s.day + 5 },
          { name: 'Cooked dock', foodKind: 'plant', foodState: 'cooked', edible: true, safe: true, units: 2, kcalEach: 20, kg: 0.05, spoilDay: s.day + 5 },
        ];
      });
      await openPack(H);
      H.check('no classic counter link is left in the Pack', !(await H.has('[data-pk="classic"]')));
      await swipeTo(H, '[data-pk-line="counter"]');
      await H.tap('[data-pk-line="counter"]');
      H.check('the counter leads with the most urgent haul', /Rabbit carcass/.test(await H.text('.pl-counter') || ''), await H.text('.pl-counter'));
      await swipeTo(H, '[data-pl="counter-more"]');
      await H.tap('[data-pl="counter-more"]');
      const lst = await H.text('.pl-counter') || '';
      H.check('More at the counter lists everything else on it (the nettle as the bearer knows it)', /Something else on the counter/.test(lst) && /Acorns/.test(lst) && /Cooked dock/.test(lst) && (lst.match(/Ready: pack it/g) || []).length === 2, lst);
      await H.shot('counter-list');
      // The list's own position of the batch (the row holds the thing it drew).
      const di = await page.evaluate(() => [...document.querySelectorAll('[data-pl-cpick]')].find(b => /Cooked dock/.test(b.innerText)).dataset.plCpick);
      await swipeTo(H, `[data-pl-cpick="${di}"]`);
      await H.tap(`[data-pl-cpick="${di}"]`);
      const card = await H.text('.pl-counter') || '';
      H.check('the chosen batch is the one on the card, with Pack it for the road', /Cooked dock/.test(card) && /Pack it for the road/.test(card), card);
      await H.fits('the counter, a batch chosen');
      await H.shot('counter-picked');
      await swipeTo(H, '[data-pl-stash="packfood"]');
      await H.tap('[data-pl-stash="packfood"]');
      const r = await page.evaluate(() => { const G = Scattering.Game, s = G.state.scholar; return { dock: s.inventory.some(i => i.name === 'Cooked dock'), nettle: s.inventory.some(i => i.name === 'Cooked nettle') }; });
      H.check('packing it takes that batch, not the first finished one', r.dock && !r.nettle, r);
      await H.shot('counter-packed');
    });
  }
  await run.close('field-pantry');
})();
