// The dark pulls' cards on a phone (trusted touch). node dark-phone.js PORT OUT WxH
// Prepared scenes (labelled, state set through the page's own Game):
// (1) a hold Haven knows of: the people sheet's rows say "Each day: ..."; the payer's card offers
//     "Stand up to ..."; tapped, the hold ends and the line goes;
// (2) fewer mouths in a famine: the evening ask, "Haven feeds everyone" with its cost; tapped;
// (3) a merit claim on a Haven lead: the evening ask; "Let ... run it" tapped, the lead changes.
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const SCENE = process.env.SCENE || 'M'; const PORT = +process.argv[2], OUT = path.resolve(process.argv[3]); const [W, H] = process.argv[4].split('x').map(Number);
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
  // ---------------- measurements ----------------
  const page1 = () => G(() => { const d = document.documentElement; const card = document.querySelector('.pl-evening .pl-card, .pl-card');
    const fire = [...document.querySelectorAll('button')].find(x => /Go to the fire/.test(x.innerText));
    const list = document.querySelector('.pl-card .pl-choices');
    const rows = [...document.querySelectorAll('.pl-card .pl-choices button')].map(b => { const r = b.getBoundingClientRect(); const L = list.getBoundingClientRect(); return { t: b.innerText.split('\n')[0], top: Math.round(r.top), bottom: Math.round(r.bottom), inList: r.top >= L.top - 1 && r.bottom <= L.bottom + 1 }; });
    return { scrollH: d.scrollHeight, innerH: window.innerHeight, fire: fire ? Math.round(fire.getBoundingClientRect().bottom) : null, rows, listScroll: list ? list.scrollHeight > list.clientHeight + 1 : null }; });
  const rr = () => G(() => globalThis.Scattering.ui.rerender());
  if (SCENE === 'M') {
  if (process.env.LONG) await G(() => { globalThis.__LONG = true; });
  // ---- scene M: the mustered evening (prepared: a wave-4 two tiles out, the trick known, neighbours at the door) ----
  out.prepM = await G(() => { const g = globalThis.Scattering.Game; if (g.state.journey) g.journeyEnd(); g.dayPart = 2; g.state.relief = null;
    const v = g.state.village; const hx = v.px ?? 4, hy = v.py ?? 4; const w4 = (g.data.monsters || []).find(m => (m.wave || 1) === 4);
    if (globalThis.__LONG) { const mk = g.musterKnown; g.musterKnown = function () { const k = mk.apply(this, arguments); if (k) { k.feel = 'it feels like death, and the air goes thin and sour when it turns'; k.noun = 'the church where the hymns are static, choir and all'; } return k; }; }
    g.state.monsterCounters = g.state.monsterCounters || {}; g.state.monsterCounters[w4.id] = true;
    g.state.worldMonsters = []; g.spawnWorldMonster(w4, hx + 1, hy, {}); g.shelterMusterCheck(); g.state.aidCrisis = { name: "x", helpAtDoor: [{ id: "n1" }, { id: "n2" }] };
    return { mustered: !!v.shelterMustered, known: g.musterKnown(), asks: (g.havenAsks() || []).map(a => a.kind) }; }).catch(e => ({ err: String(e) }));
  await rr(); await page.waitForTimeout(800);
  for (let i = 0; i < 10; i++) { const a = await askCard(); if (!a || /Mustered/.test(a.eyebrow || '')) break; if (await tapText('.pl-ask button', 'Not now') !== true) break; }
  out.M = await page1(); out.M.card = await askCard(); out.shotM = await shot('fit-muster' + (process.env.LONG ? '-long' : ''));
  const okRow = (r, H) => r && r.inList && r.bottom <= H;
  out.steps.push({ step: 'the mustered evening fits one screen with Go to the fire on it', ok: out.M.scrollH <= out.M.innerH + 1 && out.M.fire != null && out.M.fire <= H });
  out.steps.push({ step: 'its first two choices are whole on screen', ok: okRow(out.M.rows[0], H) && okRow(out.M.rows[1], H) });
  // a press by trusted touch: Stand down (the row is reached, not hunted)
  if (!process.env.LONG) {
    const sd = out.M.rows.find(r => /^Stand down/.test(r.t));
    if (sd && !sd.inList) { const L = out.M.rows[0]; await G(() => { const l = document.querySelector('.pl-card .pl-choices'); l.scrollTop = l.scrollHeight; }); }
    const t = await tapText('.pl-ask button', 'Stand down');
    await page.waitForTimeout(800);
    out.M.after = await G(() => ({ mustered: !!globalThis.Scattering.Game.state.village.shelterMustered }));
    out.steps.push({ step: 'Stand down tapped by touch: the muster is released', ok: t === true && !out.M.after.mustered });
  }
  }
  if (SCENE === 'P') {
  // ---- scene P: a person card (prepared: a hold Haven knows of, and a story about the lead the payer carries) ----
  out.prepP = await G(() => { const g = globalThis.Scattering.Game; if (g.state.journey) g.journeyEnd(); g.dayPart = 2; g.state.relief = null;
    const ps = (g.havenPeople() || []).map(p => p.vid); const [a, b] = ps; g.darkSummary(); const v = g.state.village;
    v.dark.tribute = {}; v.dark.tribute[b] = { by: a, since: g.state.scholar.day, paid: 400, days: 1, known: [g.villagerId] }; g.addFear(b, a, 40);
    v.gossip = v.gossip || []; v.gossip.push({ id: 'fit1', pk: { [b]: 1 }, heard: [b], dims: { who: g.villagerId, kind: -5 }, distortion: 2, day: g.state.scholar.day });
    return { a, b, acts: (g.havenPersonActs(b) || []).map(x => x.id + (x.ok === false ? '(x)' : '')), story: !!(g.confrontStory && g.confrontStory(b)) }; });
  await rr(); await page.waitForTimeout(800);
  for (let i = 0; i < 10; i++) { const a = await askCard(); if (!a) break; if (await tapText('.pl-ask button', 'Not now') !== true) break; }
  await tapText('button', "Haven's people"); await page.waitForTimeout(800);
  const tb = await G(v => { const b = document.querySelector(`[data-plh-person="${v}"]`); if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + Math.min(r.height / 2, 20) }; }, out.prepP.b);
  if (tb) await touchTap(tb.x, tb.y);
  await page.waitForTimeout(800);
  out.P = await page1(); out.shotP = await shot('fit-person');
  const okR = r => r && r.inList && r.bottom <= H;
  out.steps.push({ step: 'the person card fits one screen with Go to the fire on it', ok: out.P.scrollH <= out.P.innerH + 1 && out.P.fire != null && out.P.fire <= H });
  const su = out.P.rows.find(r => /^Stand up to/.test(r.t)), cf = out.P.rows.find(r => /^Confront/.test(r.t));
  out.steps.push({ step: 'Stand up to ... and Confront are both whole on screen, no hunting', ok: okR(su) && okR(cf) });
  const t = await tapText('.pl-person .pl-choices button', 'Stand up to');
  await page.waitForTimeout(800);
  out.P.after = await G(b => { const g = globalThis.Scattering.Game; return { hold: !!g.state.village.dark.tribute[b] }; }, out.prepP.b);
  out.steps.push({ step: 'Stand up tapped by touch: the hold ends', ok: t === true && !out.P.after.hold });
  }
  out.pageErrors = errors;
  fs.writeFileSync(path.join(OUT, 'receipt-' + SCENE + '-' + tag + '.json'), JSON.stringify(out, null, 1));
  const R = out[SCENE]; console.log(SCENE, tag, out.steps.map(x => (x.ok ? 'ok' : 'FAIL') ).join(','), JSON.stringify({ sh: R.scrollH, fire: R.fire, rows: R.rows.map(x => x.t.slice(0, 22) + ':' + x.top + '-' + x.bottom + (x.inList ? '' : '!')) }));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
