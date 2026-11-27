async (page) => {
  const H = 844;
//PRELUDE
  try {
    for (let k = 0; k < 6; k++) { trace.push({ prep: await prepRun() }); const n = await p.evaluate(() => Scattering.Game.ensureLandmarks().length); trace.push({ landmarkCount: n }); if (n >= 2) break; }
    // STAGE A (prepared): bearer at Haven tile (4,4), stepped out of the hall; landmarks placed;
    // one heard of (landmarkReveal), one found (landmarkArrive on its coordinates without moving).
    const prep2 = await p.evaluate(() => { const G = Scattering.Game, s = G.state.scholar;
      const pois = G.ensureLandmarks().map(q => ({ id: q.id, kind: q.kind, x: q.x, y: q.y }));
      const target = pois.find(q => /wreck|cache|watchtower|spring/.test(q.kind)) || pois.find(q => q.kind !== 'lair');
      const rumor = pois.find(q => q.id !== target.id);
      const told = G.landmarkReveal(1, 'a passing trader', rumor.kind);
      G.landmarkArrive(target.x, target.y);
      try { G.exitBuilding(); } catch (e) {}
      s.day = 8; G.save();
      return { pois, target, rumor: rumor.id, told, at: [G.map.px, G.map.py], window00: G.mapWindow ? G.mapWindow()[0][0] : null,
        note: 'PREPARED stage A: day-7 arrived run at Haven (4,4), stepped out of the hall; landmarks placed; one heard of via landmarkReveal; one marked found via landmarkArrive(x,y) without moving; day 8; saved' }; });
    trace.push({ prep2 });
    await reloadContinue();
    const lm = () => p.evaluate(id => { const G = Scattering.Game, q = G.state.pois.find(q => q.id === id), s = G.state.scholar; return { done: q.done, ticks: s.dayTicks, kcal: Math.round(s.kcal), inv: (s.inventory || []).map(i => i.name + 'x' + (i.units || 1)), at: [G.map.px, G.map.py], scroll: [scrollX, scrollY] }; }, prep2.target.id);
    const openMap = async (tag) => {
      await tap(p.locator('[data-field-panel="menu"]'), 'Menu');
      await tap(p.locator('[data-lm="map"]'), 'Menu > Map ' + tag); await p.waitForTimeout(400);
      const ov = await p.evaluate(() => { const o = document.getElementById('mapoverlay'); return o && { cls: o.className, display: getComputedStyle(o).display }; });
      const badges = await p.evaluate(() => [...document.querySelectorAll('#mapoverlay .lm-badge')].map(b => { const t = b.closest('[data-x]'), r = b.getBoundingClientRect(); return { x: t && +t.dataset.x, y: t && +t.dataset.y, glyph: b.textContent, title: b.title, box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], fontPx: parseFloat(getComputedStyle(b).fontSize) }; }));
      trace.push({ map: tag, overlay: ov, badges, errsSoFar: consoleErr.filter(x => /pageerror/.test(x)) }); return ov && ov.display !== 'none';
    };
    trace.push({ s0: await lm() }); await frame('field at Haven'); await shot('lm-0-field');
    if (await openMap('at Haven')) {
      await frame('map overlay'); await shot('lm-1-map');
      for (const q of [prep2.pois.find(z => z.id === prep2.rumor), prep2.target]) {
        const t = p.locator(`#mapoverlay .minimap .tile[data-x="${q.x}"][data-y="${q.y}"]`);
        if (await t.count()) { await tap(t, 'map tile ' + q.kind); trace.push({ mapInfo: q.kind, text: await p.evaluate(() => (document.querySelector('#mapoverlay .map-info') || {}).innerText), engineCard: await p.evaluate(([x, y]) => Scattering.Game.landmarkCardText(x, y), [q.x, q.y]) }); await shot('lm-2-maptap-' + q.kind); }
      }
      const x = p.locator('#mapoverlay-x'); if (await x.count() && await x.isVisible()) await tap(x, 'close map');
    }
    { const cl = p.locator('[data-field-close]:visible'); if (await cl.count()) await tap(cl, 'close tool'); }
    // STAGE B (prepared): walk the bearer to the found landmark with the engine's travelTo, save, Continue.
    const prep3 = await p.evaluate(t => { const G = Scattering.Game; const path = []; let guard = 0, how = 'travelTo';
      while ((G.map.px !== t.x || G.map.py !== t.y) && guard++ < 10) { const nx = G.map.px + Math.sign(t.x - G.map.px), ny = G.map.py + Math.sign(t.y - G.map.py); const r = G.travelTo(nx, ny); path.push([nx, ny, G.map.px, G.map.py]);
        if (G.map.px !== nx || G.map.py !== ny) { how = 'direct (travel refused)'; G.map.px = t.x; G.map.py = t.y; G.reveal(t.x, t.y); G.markSeen(t.x, t.y, 'visited'); break; } }
      G.save(); const w = G.mapWindow ? G.mapWindow() : null; return { path, how, at: [G.map.px, G.map.py], windowCorner: w && w[0][0], tileAtCorner: w ? (G.tileAt(w[0][0].x, w[0][0].y) || null) && 'tile' : null, note: 'PREPARED stage B: bearer walked to the found landmark via travelTo steps; saved' }; }, prep2.target);
    trace.push({ prep3 });
    await reloadContinue(); trace.push({ s1: await lm() }); await frame('field at landmark'); await shot('lm-3-field-at-landmark');
    const opened = await openMap('away from Haven'); await shot('lm-3b-map-away'); trace.push({ mapAwayOpened: opened });
    if (opened) { const x = p.locator('#mapoverlay-x'); if (await x.count() && await x.isVisible()) await tap(x, 'close map'); }
    { const cl = p.locator('[data-field-close]:visible'); if (await cl.count()) await tap(cl, 'close tool'); }
    // SELF MENU: tap the bearer on the board
    const me = await p.evaluate(() => { const s = Scattering.Game.state.scholar; const sel = `.detail [data-cx="${s.mx}"][data-cy="${s.my}"]`; return { mx: s.mx, my: s.my, found: !!document.querySelector(sel), sel }; });
    trace.push({ me });
    await tap(p.locator(me.sel), 'self tile'); await p.waitForTimeout(400);
    const popup = await p.evaluate(() => ({ text: (document.querySelector('.ord-narration') || {}).innerText, btns: [...document.querySelectorAll('button')].filter(b => b.offsetParent && b.getBoundingClientRect().height).map(b => b.textContent.trim().slice(0, 60)) }));
    trace.push({ popup }); await frame('self menu'); await shot('lm-4-self');
    const act = p.locator('button:visible', { hasText: /Search|Clear the spring|Climb the tower|Share food with|Rouse/ });
    if (await act.count()) {
      const before = await lm(); const label = await act.first().textContent();
      await tap(act, 'landmark action: ' + label);
      const after = await lm(); const f = await frame('after landmark action'); await shot('lm-5-after');
      trace.push({ action: { label, before, after, msg: f.msgText } });
      await tap(p.locator(me.sel), 'self tile again'); trace.push({ popupAgain: await p.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent).map(b => b.textContent.trim().slice(0, 50)).filter(t => /Search|Clear|Climb/.test(t))) });
    } else trace.push({ action: 'NO LANDMARK ACTION BUTTON FOUND' });
    trace.push({ touches: await p.evaluate(() => window.fieldTouches) });
    const result = { flow: 'landmarks', H, trace, consoleErr: consoleErr.filter(x => !/sw\.js|404|ServiceWorker/.test(x)).slice(0, 20) };
    result.saved = await saveJson('flow2-landmarks-trace-' + H + '.json', result);
    return { saved: result.saved, errs: result.consoleErr, out: trace.filter(t => t.prep2 || t.prep3 || t.map || t.mapInfo || t.popup || t.action || t.popupAgain || t.mapAwayOpened != null).map(t => JSON.stringify(t).slice(0, 700)) };
  } catch (e) { try { await shot('lm-fail'); } catch (e2) {} await saveJson('flow2-landmarks-FAILED-' + H + '.json', { error: e.message, trace, consoleErr }); return { error: e.message, trace: trace.slice(-5).map(t => JSON.stringify(t).slice(0, 600)), btns: await visibleBtns().catch(() => null) }; }
  finally { await ctx.close(); }
}
