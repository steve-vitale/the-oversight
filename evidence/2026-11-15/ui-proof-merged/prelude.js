// Shared prelude (inserted at the top of each flow function).
// Trusted touch via CDP Input.dispatchTouchEvent with bounding-box + elementFromPoint hit test,
// same pattern as evidence/2026-10-18/phone-frame-replay-r1.js. No desktop clicks, no auto-scroll.
  const BASE = 'http://127.0.0.1:8765/';
  const OUT = 'C:/Users/Steve/oversight/evidence/2026-11-15/ui-proof-merged/';
  const browser = page.context().browser();
  const ctx = await browser.newContext({ viewport: { width: 390, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  const trace = [], consoleErr = [];
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') consoleErr.push(m.type() + ': ' + m.text().slice(0, 200)); });
  p.on('pageerror', e => consoleErr.push('pageerror: ' + e.message));
  await p.addInitScript(() => { window.fieldTouches = []; document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') window.fieldTouches.push({ trusted: e.isTrusted, t: ((e.target.closest('button,[data-x]') || {}).textContent || '').trim().slice(0, 30) }); }, true); });
  const isReady = () => p.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.characterGen && ['wayfarerHtml', 'liveKnackChoices', 'stageChoicesOpen', 'landmarkBadgeHTML', 'convoBuildChoices', 'officeRosterHTML'].every(k => typeof Scattering.Game[k] === 'function') && document.readyState === 'complete', null, { timeout: 15000 });
  // ready(): all merged modules loaded; one reload retry if the loopback server dropped a script (logged).
  const ready = async () => { try { await isReady(); } catch (e) { consoleErr.push('ready retry: ' + e.message.slice(0, 80)); await p.reload(); await isReady(); } await p.waitForTimeout(500); };
  await p.goto(BASE); await ready();
  const c = await ctx.newCDPSession(p);
  const tapAt = async (x, y) => { await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(450); };
  const tap = async (loc, label) => {
    const el = loc.first(); await el.waitFor({ state: 'visible', timeout: 4000 });
    const r = await el.boundingBox();
    if (!r || r.y < 0 || r.y + r.height > H || r.x < 0 || r.x + r.width > 390) throw Error('offscreen ' + label + ' ' + JSON.stringify(r));
    const hit = await el.evaluate(e => { const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return at === e || e.contains(at); });
    if (!hit) throw Error('covered ' + label);
    await tapAt(r.x + r.width / 2, r.y + r.height / 2);
    trace.push({ tap: label, box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] });
  };
  const swipe = async (x, y0, dy) => { await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] }); for (let k = 1; k <= 8; k++) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 - Math.round(k * dy / 8) }] }); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(500); };
  // frame(): one-viewport check. Page scroll must be 0 and core frame regions inside the viewport.
  const frame = async (label) => {
    const r = await p.evaluate(() => {
      const box = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { y: Math.round(r.y), bottom: Math.round(r.bottom), h: Math.round(r.height) }; };
      return { scroll: [scrollX, scrollY, document.documentElement.scrollHeight, innerHeight], rects: { board: box('.detail'), msg: box('.ord-narration'), controls: box('.ord-controls'), menu: box('.ord-lowermenu'), slot: box('#inlineslot') },
        msgText: (document.querySelector('.ord-narration') || {}).innerText, actions: [...document.querySelectorAll('.phone-primary-actions button')].map(b => b.textContent.trim().slice(0, 40)) };
    });
    r.label = label;
    r.ok = !r.scroll[0] && !r.scroll[1] && r.scroll[2] <= r.scroll[3] + 1 && ['msg', 'controls', 'menu'].every(k => !r.rects[k] || (r.rects[k].y >= 0 && r.rects[k].bottom <= H + 1));
    trace.push({ frame: r }); return r;
  };
  const shot = async (name) => { await p.screenshot({ path: OUT + name + '-390x' + H + '.png' }); trace.push({ shot: name }); };
  // Basic prepared run: real newGame/depart; knack + System arrival via engine (prep only, labelled).
  const prepRun = () => p.evaluate(() => {
    const G = Scattering.Game;
    G.genRoster('Columbus, Ohio'); G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id); G.depart();
    const s = G.state.scholar; const kc = G.liveKnackChoices(); if (kc.length) G.chooseKnack(kc[0].id);
    s.day = 7; G.checkSystemArrival();
    if (s.abilityChoices && s.abilityChoices.length) G.chooseAbility(s.abilityChoices[0].id);
    G.state.systemAnimationShown = true;
    return { inside: !!s.insideHaven, day: s.day, bearer: G.villagerId };
  });
  const reloadContinue = async () => { await p.reload(); await ready(); await tap(p.getByRole('button', { name: 'Continue' }), 'Continue'); await p.waitForTimeout(1200); };
  const visibleBtns = () => p.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent && b.getBoundingClientRect().height).map(b => b.textContent.trim().slice(0, 40)));
  // snap(): read-only state readout (no save, no actions).
  const snap = () => p.evaluate(() => { const G = Scattering.Game, s = G.state.scholar, v = G.state.village || {}, t = v.trust || {}, ids = Object.keys(t);
    const packKcal = (s.inventory || []).reduce((a, i) => a + ((i && i.kcalEach > 0 && i.units > 0) ? i.kcalEach * i.units : 0), 0);
    let room = null; try { room = G.growthStatus().room; } catch (e) {}
    return { day: s.day, ticks: s.dayTicks, kcal: Math.round(s.kcal), inside: !!s.insideHaven, pos: [G.map.px, G.map.py], pantry: Math.round(G.pantryKcalLive(v)), packFoodKcal: Math.round(packKcal),
      trustSum: ids.reduce((a, k) => a + t[k], 0), trustN: ids.length, roster: (v.roster || []).length, housing: G.mshipState().housing, room, arrivals: (G.mshipState().arrivals || []).map(a => a.name + ':' + a.via),
      wayfarers: ((G.state.wayfarers || {}).active || []).map(w => ({ id: w.id, arch: w.arch, who: w.people.map(x => x.name), choice: w.choice || null })),
      wood: ((s.inventory || []).find(i => i.itemId === 'wood') || {}).units || 0, scroll: [scrollX, scrollY] }; });
  // openPlace(): (re)open the Place tool by touch when it is closed.
  const openPlace = async () => { const open = await p.evaluate(() => [...document.querySelectorAll('.field-tool-body')].some(e => e.getClientRects().length && e.getBoundingClientRect().height > 0)); trace.push({ placeWasOpen: open }); if (!open) { await tap(p.locator('[data-field-panel="place"]'), 'Place'); } };
  // reveal(): bring a control inside the explicitly opened panel into view with a trusted swipe on that panel.
  const reveal = async (loc, label) => {
    for (let i = 0; i < 14; i++) {
      const el = loc.first(); if (!(await el.count())) throw Error('missing ' + label); if (!(await el.isVisible())) throw Error('hidden ' + label);
      const info = await el.evaluate((e, H) => { let s = e.parentElement; while (s && !(s.scrollHeight > s.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement;
        const r = e.getBoundingClientRect(), sr = s ? s.getBoundingClientRect() : { top: 0, bottom: H, left: 0, right: 390 };
        return { y: r.top, b: r.bottom, sy: Math.max(0, sr.top), sb: Math.min(H, sr.bottom), sx: Math.round((sr.left + sr.right) / 2), sc: s ? (s.id || s.className) : null }; }, H);
      if (info.y >= info.sy && info.b <= info.sb) { trace.push({ revealed: label, container: info.sc }); if (i > 0) await p.waitForTimeout(900); return; }
      const up = info.b > info.sb; const mid = Math.round((info.sy + info.sb) / 2);
      const d = up ? Math.min(140, info.b - info.sb + 24) : -Math.min(140, info.sy - info.y + 24);
      await swipe(info.sx, mid + (up ? 70 : -70), d); trace.push({ swipe: label, d, container: info.sc });
    }
    throw Error('could not reveal ' + label);
  };
  // saveJson(): write the trace to the evidence folder via a Playwright download (no fs in this sandbox).
  const saveJson = async (name, obj) => { try { const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 5000 }), p.evaluate(([n, txt]) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = n; document.body.appendChild(a); a.click(); a.remove(); }, [name, JSON.stringify(obj, null, 1)])]); await dl.saveAs(OUT + name); return true; } catch (e) { return 'saveJson failed: ' + e.message; } };
