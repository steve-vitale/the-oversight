async (page) => {
  const H = 844;
//PRELUDE
  try {
        trace.push({ prep: await prepRun() });
    trace.push({ prep2: await p.evaluate(() => { const G = Scattering.Game, s = G.state.scholar;
      const a = G.spawnWayfarer('hungry_stranger', { quiet: true }), b = G.spawnWayfarer('refugee_pair', { quiet: true });
      s.inventory.push({ itemId: 'wood', id: 'wood', material: 'wood', name: 'Wood log', units: 10, kcalEach: 0, kg: 2.0, unit: 'log' });
      G.save(); return { a: a && a.id, b: b && b.id, note: 'PREPARED: day-7 arrived run, inside hall; spawned hungry_stranger + refugee_pair (quiet) as the scene; 10 wood logs added to pack for the Build shelter control' }; }) });
    await reloadContinue();
    const s0 = await snap(); trace.push({ s0 }); await frame('field'); await shot('wf-0-field');
    await tap(p.locator('[data-field-panel="place"]'), 'Place');
    const card = p.locator('p:has([data-wayfarer])');
    trace.push({ wfCards: await card.allInnerTexts() });
    const pairIn = p.locator('[data-wfc="takein"]').last();
    await reveal(pairIn, 'pair take-in'); await frame('Haven panel with wayfarers'); await shot('wf-1-panel');
    // 1. refused take-in (no roof)
    const before1 = await snap();
    await tap(pairIn, 'Take them both in (refused?)');
    const after1 = await snap(); const f1 = await frame('after refused take-in'); await shot('wf-2-refused');
    trace.push({ refused: { before1, after1, msg: f1.msgText } });
    // 2. share a meal with the stranger
    await openPlace(); const meal = p.locator('[data-wfc="meal"]').first();
    await reveal(meal, 'meal'); const before2 = await snap();
    trace.push({ mealLabel: await meal.textContent() });
    await tap(meal, 'Share a meal');
    const after2 = await snap(); const f2 = await frame('after meal'); await shot('wf-3-meal');
    trace.push({ meal: { before2, after2, msg: f2.msgText, panelCards: await p.locator('p:has-text("🚶")').allInnerTexts().catch(() => null) } });
    // 3. build shelter (real control), then take the pair in
    await openPlace(); const shelter = p.locator('[data-mship-build]');
    if (await shelter.count()) { await reveal(shelter, 'shelter'); await tap(shelter, 'Build shelter'); trace.push({ afterShelter: await snap(), msg: (await frame('after shelter')).msgText }); }
    await openPlace(); const pairIn2 = p.locator('[data-wfc="takein"]').last();
    if (await pairIn2.count()) {
      await reveal(pairIn2, 'pair take-in 2'); trace.push({ takeinLabel: await pairIn2.textContent() });
      const before3 = await snap(); await tap(pairIn2, 'Take them both in'); const after3 = await snap(); const f3 = await frame('after take-in');
      await shot('wf-4-takein'); trace.push({ takein: { before3, after3, msg: f3.msgText } });
    }
    trace.push({ touches: await p.evaluate(() => window.fieldTouches) });
    const result = { flow: 'wayfarers', H, trace, consoleErr: consoleErr.filter(x => !/sw\.js|404|ServiceWorker/.test(x)).slice(0, 20) };
    result.saved = await saveJson('flow1-wayfarers-trace-' + H + '.json', result);
    return { saved: result.saved, errs: result.consoleErr, summary: trace.filter(t => t.refused || t.meal || t.takein || t.afterShelter).map(t => JSON.stringify(t).slice(0, 400)) };
  } catch (e) { try { await shot('wf-fail'); } catch (e2) {} await saveJson('flow1-wayfarers-FAILED-' + H + '.json', { error: e.message, trace }); return { error: e.message, trace: trace.slice(-6), btns: await visibleBtns().catch(() => null), consoleErr }; }
  finally { await ctx.close(); }
}
