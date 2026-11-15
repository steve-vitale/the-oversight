async (page) => {
  const H = 844;
//PRELUDE
  try {
    await prepRun(); await p.evaluate(() => { const G = Scattering.Game; G.ensureLandmarks(); G.landmarkReveal(2, 'diag', null); G.save(); });
    await reloadContinue();
    await tap(p.locator('[data-field-panel="menu"]'), 'Menu');
    await tap(p.locator('[data-lm="map"]'), 'Map');
    const d1 = await p.evaluate(() => { const o = document.getElementById('mapoverlay'); const r = o && o.getBoundingClientRect(); const cps = [...document.querySelectorAll('#compass')]; return { overlay: !!o, cls: o && o.className, rect: r && [r.x, r.y, r.width, r.height], display: o && getComputedStyle(o).display, z: o && getComputedStyle(o).zIndex, parent: o && o.parentElement && (o.parentElement.id || o.parentElement.className), html: o && o.innerHTML.length, top: (() => { const e = document.elementFromPoint(195, 400); return e && (e.id || e.className); })(), compasses: cps.length, compassParent: cps[0] && cps[0].parentElement.className, badges: document.querySelectorAll('.lm-badge').length }; });
    return d1;
  } catch (e) { return { error: e.message, trace: trace.slice(-4) }; } finally { await ctx.close(); }
}
