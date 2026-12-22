// The dark pulls' cards on a phone (trusted touch). node dark-phone.js PORT OUT WxH
// Prepared scenes (labelled, state set through the page's own Game):
// (1) a hold Haven knows of: the people sheet's rows say "Each day: ..."; the payer's card offers
//     "Stand up to ..."; tapped, the hold ends and the line goes;
// (2) fewer mouths in a famine: the evening ask, "Haven feeds everyone" with its cost; tapped;
// (3) a merit claim on a Haven lead: the evening ask; "Let ... run it" tapped, the lead changes.
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const PORT = +process.argv[2], OUT = path.resolve(process.argv[3]); const [W, H] = process.argv[4].split('x').map(Number);
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, serviceWorkers: 'block' });
  const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page);
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  const G = (fn, a) => page.evaluate(fn, a); const tag = W + 'x' + H; const out = { viewport: tag, steps: [] };
  const shot = async n => { const f = n + '-' + tag + '.png'; await page.screenshot({ path: path.join(OUT, f) }); return f; };
  async function touchTap(x, y) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await page.waitForTimeout(70); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(700); }
  async function tapText(sel, text) { const b = page.locator(sel, { hasText: text }).first(); if (!await b.count()) return false; const box = await b.boundingBox(); if (!box) return false; if (box.y + box.height > H || box.y < 0) return 'offscreen'; await touchTap(box.x + box.width / 2, box.y + Math.min(box.height / 2, 20)); return true; }
  async function clearSheets() { for (let i = 0; i < 4; i++) { await page.waitForTimeout(400); const open = await G(() => { const r = document.getElementById('sheet-root'); return !!(r && r.offsetHeight > 50 && r.innerText.trim()); }); if (!open) break; const b = page.locator('#sheet-root button').filter({ visible: true }).first(); const box = await b.boundingBox(); if (!box) break; await touchTap(box.x + box.width / 2, Math.min(box.y + box.height / 2, H - 4)); } }
  const fits = () => G(() => ({ scrollH: document.documentElement.scrollHeight, innerH: window.innerHeight }));
  const askCard = () => G(() => { const a = document.querySelector('.pl-ask'); return a ? { eyebrow: (a.querySelector('.pl-eyebrow') || {}).innerText, text: a.innerText, buttons: [...a.querySelectorAll('button')].map(b => ({ t: b.innerText, dis: b.disabled, y: Math.round(b.getBoundingClientRect().bottom) })) } : null; });
  async function toAsk(re) { for (let i = 0; i < 10; i++) { const c = await askCard(); if (!c || re.test(c.eyebrow || '')) return c; if (await tapText('.pl-ask button', 'Not now') !== true) return c; } return askCard(); }
  const fireBtn = () => G(() => { const b = [...document.querySelectorAll('button')].find(x => /Go to the fire/.test(x.innerText)); if (!b) return null; const r = b.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom) }; });
  await page.goto(`http://127.0.0.1:${PORT}/index.html`); await page.waitForSelector('#b-new', { timeout: 90000 });
  await page.tap('#b-new'); await page.waitForTimeout(600);
  for (let i = 0; i < 14; i++) {
    if (await G(() => document.body.classList.contains('playloop'))) break;
    const picks = await page.$$('.itempick[aria-pressed="false"]'); const go = await page.$('#b-go');
    if (picks.length && go && await go.isDisabled()) { for (let k = 0; k < 5; k++) { const c = page.locator('.itempick[aria-pressed="false"]').first(); await c.tap(); await page.waitForTimeout(200); if (!await page.$('#b-go') || !await page.locator('#b-go').isDisabled()) break; } continue; }
    await page.locator('button').filter({ visible: true }).first().tap(); await page.waitForTimeout(700);
  }
  await page.waitForTimeout(1500); await clearSheets();
  // ---- scene 1: a known hold ----
  out.prep1 = await G(() => { const g = globalThis.Scattering.Game; if (g.state.journey) g.journeyEnd(); g.dayPart = 2; g.state.relief = null;
    const ps = (g.havenPeople() || []).map(p => p.vid); const [a, b] = ps; g.darkSummary(); const v = g.state.village;
    v.dark.tribute = {}; v.dark.tribute[b] = { by: a, since: g.state.scholar.day, paid: 400, days: 1, known: [g.villagerId] };
    g.addFear(b, a, 40); return { a, b, an: g.displayName(a), bn: g.displayName(b), lineB: g.darkPersonLine(b), lineA: g.darkPersonLine(a) }; });
  if (process.env.COMBO) {
    // prepared: the payer also carries a story about the lead that the lead knows of (w13 r4's Confront)
    out.prepCombo = await G(b => { const g = globalThis.Scattering.Game; const v = g.state.village; v.gossip = v.gossip || [];
      v.gossip.push({ id: 'combo1', pk: { [b]: 1 }, heard: [b], dims: { who: g.villagerId, kind: -5 }, distortion: 2, day: g.state.scholar.day });
      return { story: !!(g.confrontStory && g.confrontStory(b)) }; }, out.prep1.b);
  }
  await G(() => globalThis.Scattering.ui.rerender()); await page.waitForTimeout(800);
  for (let i = 0; i < 10; i++) { const a = await askCard(); if (!a) break; if (await tapText('.pl-ask button', 'Not now') !== true) break; }
  await tapText('button', "Haven's people"); await page.waitForTimeout(800);
  out.list = await G(([a, b]) => { const row = v => { const el = document.querySelector(`[data-plh-person="${v}"]`); return el ? el.innerText : null; }; return { a: row(a), b: row(b) }; }, [out.prep1.a, out.prep1.b]);
  out.listFits = await fits(); out.listFire = await fireBtn(); out.shotList = await shot('dark-people');
  out.steps.push({ step: 'people sheet: the payer and the taker rows say "Each day: ..."', ok: /Each day: pays/.test(out.list.b || '') && /Each day: takes food from/.test(out.list.a || '') });
  out.steps.push({ step: 'people sheet fits one screen with Go to the fire on it', ok: out.listFits.scrollH <= out.listFits.innerH + 1 && !!out.listFire && out.listFire.bottom <= H });
  const tb = await G(v => { const b = document.querySelector(`[data-plh-person="${v}"]`); if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + Math.min(r.height / 2, 20) }; }, out.prep1.b);
  if (tb) await touchTap(tb.x, tb.y);
  await page.waitForTimeout(800);
  out.card = await G(() => { const c = document.querySelector('.pl-person'); if (!c) return null; return { text: c.innerText.slice(0, 500), btns: [...c.querySelectorAll('.pl-choices button')].map(b => ({ t: b.innerText.split('\n')[0], bottom: Math.round(b.getBoundingClientRect().bottom) })) }; });
  out.cardFits = await fits(); out.cardFire = await fireBtn(); out.shotCard = await shot('dark-card');
  const su = (out.card && out.card.btns || []).find(x => /^Stand up to/.test(x.t));
  out.steps.push({ step: 'the payer\'s card offers Stand up to ..., on screen', ok: !!su && su.bottom <= H });
  out.steps.push({ step: 'the card fits one screen with Go to the fire on it', ok: out.cardFits.scrollH <= out.cardFits.innerH + 1 && !!out.cardFire && out.cardFire.bottom <= H });
  if (process.env.COMBO) {
    // both rows on one card: each is inside the list's visible box, or reached by a trusted-touch swipe of the list
    const inBox = t => G(t => { const box = document.querySelector('.pl-person .pl-choices'); const b = [...document.querySelectorAll('.pl-person .pl-choices button')].find(x => x.innerText.startsWith(t)); if (!box || !b) return null; const r = b.getBoundingClientRect(), o = box.getBoundingClientRect(); return { inside: r.top >= o.top - 1 && r.bottom <= o.bottom + 1, top: Math.round(r.top), bottom: Math.round(r.bottom), boxTop: Math.round(o.top), boxBottom: Math.round(o.bottom) }; }, t);
    out.combo = { confront: await inBox('Confront what they have been saying'), standup: await inBox('Stand up to') };
    out.shotCombo = await shot('dark-combo-card');
    if (out.combo.standup && !out.combo.standup.inside) {
      const o = out.combo.standup; const x = 195, y0 = o.boxBottom - 20, y1 = o.boxTop + 20;
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] });
      for (let k = 1; k <= 8; k++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 + (y1 - y0) * k / 8 }] }); await page.waitForTimeout(30); }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(600);
      out.combo.standupAfterSwipe = await inBox('Stand up to'); out.combo.confrontAfterSwipe = await inBox('Confront what they have been saying');
      out.shotComboSwiped = await shot('dark-combo-swiped');
    }
    const su2 = out.combo.standupAfterSwipe || out.combo.standup;
    out.steps.push({ step: 'with Confront on the same card, Stand up is on screen or one swipe of the list away', ok: !!(out.prepCombo && out.prepCombo.story && out.combo.confront && su2 && su2.inside) });
    out.cardFitsCombo = await fits(); out.cardFireCombo = await fireBtn();
    out.steps.push({ step: 'the card with both still fits one screen with Go to the fire on it', ok: out.cardFitsCombo.scrollH <= out.cardFitsCombo.innerH + 1 && !!out.cardFireCombo && out.cardFireCombo.bottom <= H });
  }
  if (out.combo && out.combo.standupAfterSwipe) await page.waitForTimeout(1500);
  const tapped = await tapText('.pl-person .pl-choices button', 'Stand up to');
  out.standupTap = tapped;
  await page.waitForTimeout(800);
  out.after1 = await G(b => { const g = globalThis.Scattering.Game; return { hold: !!g.state.village.dark.tribute[b], line: g.darkPersonLine(b), light: (g.state.village.dark.light || []).slice(-1)[0] }; }, out.prep1.b);
  out.shotAfter1 = await shot('dark-stoodup');
  out.steps.push({ step: 'Stand up tapped by touch: the hold ends and the line goes', ok: tapped === true && !out.after1.hold && out.after1.line === '' && out.after1.light && out.after1.light.kind === 'standup' });
  await clearSheets();
  // ---- scene 2: fewer mouths ----
  out.prep2 = await G(() => { const g = globalThis.Scattering.Game; const ps = (g.havenPeople() || []).map(p => p.vid); const v = g.state.village;
    v.dark.pendingMerit = null; v.dark.pendingMouths = { by: ps[2], mouth: ps[3], day: g.state.scholar.day, eats: 2200, brings: 300 }; g.dayPart = 2; return { by: ps[2], mouth: ps[3] }; });
  await G(() => globalThis.Scattering.ui.rerender()); await page.waitForTimeout(800);
  // leave the people sheet if it is still open
  for (let i = 0; i < 3; i++) { if (await tapText('.pl-person button, .pl-people button', 'Close') !== true) break; await page.waitForTimeout(400); }
  out.mouths = await toAsk(/A hungry Haven/);
  out.mouthsFits = await fits(); out.shotMouths = await shot('dark-mouths');
  const feed = (out.mouths && out.mouths.buttons || []).find(b => /Haven feeds everyone/.test(b.t));
  out.steps.push({ step: 'the mouths ask shows Haven feeds everyone with its cost, on screen', ok: !!feed && /kcal a day/.test(feed.t) && feed.y <= H && /Send .* away/.test(JSON.stringify(out.mouths.buttons)) });
  const tf = await tapText('.pl-ask button', 'Haven feeds everyone');
  out.after2 = await G(m => { const g = globalThis.Scattering.Game; return { fed: g.state.village.dark.mouthsFed, stays: g.state.village.roster.includes(m), pending: !!g.state.village.dark.pendingMouths }; }, out.prep2.mouth);
  out.steps.push({ step: 'Haven feeds everyone tapped: they stay, the choice is recorded', ok: tf === true && !!out.after2.fed && out.after2.stays && !out.after2.pending });
  // ---- scene 3: merit ----
  out.prep3 = await G(() => { const g = globalThis.Scattering.Game; const ps = (g.havenPeople() || []).map(p => p.vid); const v = g.state.village;
    v.taskLeads = v.taskLeads || {}; v.taskLeads.forage = ps[4]; v.dark.pendingMerit = { by: ps[5], holder: ps[4], task: 'forage', day: g.state.scholar.day }; return { by: ps[5], holder: ps[4] }; });
  await G(() => globalThis.Scattering.ui.rerender()); await page.waitForTimeout(800);
  out.merit = await toAsk(/A place on merit/);
  out.meritFits = await fits(); out.shotMerit = await shot('dark-merit');
  const give = (out.merit && out.merit.buttons || []).find(b => /^Let .* run it/.test(b.t));
  out.steps.push({ step: 'the merit ask shows both answers, on screen', ok: !!give && give.y <= H && /Keep it as it is/.test(JSON.stringify(out.merit.buttons)) });
  const tg = await tapText('.pl-ask button', 'run it');
  out.after3 = await G(() => { const g = globalThis.Scattering.Game; return { lead: g.state.village.taskLeads.forage, light: (g.state.village.dark.light || []).slice(-1)[0] }; });
  out.steps.push({ step: 'Let them run it tapped: the lead changes on merit', ok: tg === true && out.after3.lead === out.prep3.by && out.after3.light && out.after3.light.kind === 'merit' });
  out.fitsAll = [out.listFits, out.cardFits, out.mouthsFits, out.meritFits].map(f => f.scrollH <= f.innerH + 1);
  out.pageErrors = errors;
  // the bytes the page loaded, hashed, against the root on disk
  out.loaded = {};
  for (const f of ['src/js/darkPulls.js', 'src/js/havenLife.js', 'src/data/darkPulls.json', 'src/js/app.js', 'src/css/playloop.css', 'src/js/playloop-haven.js']) {
    const txt = await G(u => fetch(u, { cache: 'no-store' }).then(r => r.text()), f);
    const h = require('crypto').createHash('sha256').update(txt).digest('hex').slice(0, 16);
    const disk = require('crypto').createHash('sha256').update(fs.readFileSync(path.join(process.env.ROOT || process.cwd(), f), 'utf8')).digest('hex').slice(0, 16);
    out.loaded[f] = { sha256_16: h, matchesDisk: h === disk };
  }
  fs.writeFileSync(path.join(OUT, 'receipt-' + tag + '.json'), JSON.stringify(out, null, 1));
  console.log(tag, JSON.stringify(out.steps.map(s => (s.ok ? 'ok ' : 'FAIL ') + s.step)), 'fits', JSON.stringify(out.fitsAll), 'errors', errors.length);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
