async (page) => {
  const H = 844;
//PRELUDE
  const hv = () => p.evaluate(() => { const G = Scattering.Game, s = G.state.scholar, sb = G.stageBeatsState();
    return { day: s.day, ticks: s.dayTicks, kcal: Math.round(s.kcal), pantry: Math.round(G.pantryKcal()), inside: !!s.insideHaven, peak: G.ladderPeakStage(), winFloor: G.winDayFloorOk(),
      stages: Object.fromEntries(Object.entries(sb.stages).map(([k, v]) => [k, v.choice])), effects: sb.effects.map(e => e.kind + e.delta + '@' + e.until), headliners: G.stageHeadliners().map(h => h.name + ':' + h.daysLeft),
      roster: G.state.officeRoster && { day: G.state.officeRoster.day, n: G.state.officeRoster.entries.length }, bearer: G.villagerId, wake: G.state.wakeCard && { seen: G.state.wakeCard.seen }, scroll: [scrollX, scrollY] }; });
  const panelCheck = () => p.evaluate(() => ({ stageBlocks: [...document.querySelectorAll('p:has([data-stage-choice])')].map(e => e.innerText.slice(0, 400)), stageBtns: [...document.querySelectorAll('[data-stage-choice]')].map(b => ({ v: b.dataset.stageChoice, t: b.textContent, dis: b.disabled })),
    headliners: [...document.querySelectorAll('p')].filter(e => /Headliners:/.test(e.textContent)).map(e => e.innerText), cashout: document.querySelectorAll('[data-ladder-cashout]').length, ladder: [...document.querySelectorAll('p')].filter(e => /Standing ladder/.test(e.textContent)).map(e => e.innerText.slice(0, 200)) }));
  try {
    trace.push({ prep: await prepRun() });
    trace.push({ prep2: await p.evaluate(() => { const G = Scattering.Game, s = G.state.scholar;
      G.state._ladderPeakStage = 1; G.stageBeatsTick(); G.stageBeatsTick(); const fired = Object.keys(G.stageBeatsState().stages);
      G.state._ladderPeakStage = 2; G.save();
      return { fired, note: 'PREPARED: day-7 arrived run inside the hall; ladder peak fixture 1 then two stageBeatsTick() dawns (fires wake + ladderVillage beats); ladder peak fixture set to 2 so the cash-out gate is only the day-90 floor; saved' }; }) });
    await reloadContinue();
    trace.push({ s0: await hv() }); await frame('field'); await shot('hv-0-field');
    await tap(p.locator('[data-field-panel="place"]'), 'Place');
    trace.push({ panel0: await panelCheck() });
    // ROSTER (flow 5)
    const rosterBtn = p.locator('[data-open-roster]:visible');
    await reveal(rosterBtn, 'roster button'); await tap(rosterBtn, 'Villager roster'); await p.waitForTimeout(400);
    const rv = await p.evaluate(() => { const c = document.querySelector('#inlineslot .roster-card'); const sl = document.querySelector('#inlineslot').getBoundingClientRect(); return c && { asof: (c.querySelector('[data-roster-asof]') || {}).textContent, rows: c.querySelectorAll('.roster-row').length, slot: [sl.x, sl.y, sl.width, sl.height], minFont: Math.min(...[...c.querySelectorAll('p')].map(e => parseFloat(getComputedStyle(e).fontSize))), doc: [scrollX, scrollY, document.documentElement.scrollHeight, innerHeight] }; });
    trace.push({ rosterOpen: rv }); await frame('roster open'); await shot('hv-1-roster');
    const before = await hv();
    await swipe(200, Math.round(rv.slot[1] + rv.slot[3] * 0.85), Math.round(rv.slot[3] * 0.6));
    const after = await hv();
    trace.push({ rosterSwiped: { inner: await p.evaluate(() => [...document.querySelectorAll('#inlineslot, #inlineslot *')].filter(e => e.scrollTop > 0).map(e => (e.id || e.className) + ':' + e.scrollTop)), before, after } });
    await frame('roster scrolled'); await shot('hv-2-roster-scrolled');
    await tap(p.locator('#inlineslot [data-x]'), 'close roster');
    // STAGE CHOICES (flow 3)
    await openPlace();
    const kc = p.locator('[data-stage-choice="ladderVillage|downriver"]');
    await reveal(kc, 'downriver'); await frame('stage choices'); await shot('hv-3-stage');
    const b1 = await hv(); await tap(kc, 'Send it downriver (1,000 kcal)'); const a1 = await hv(); const f1 = await frame('after downriver');
    await shot('hv-4-after-downriver'); trace.push({ downriver: { b1, a1, msg: f1.msgText } });
    await openPlace(); trace.push({ panel1: await panelCheck() });
    const wf = p.locator('[data-stage-choice="wake|watchfire"]');
    await reveal(wf, 'watchfire'); const b2 = await hv(); await tap(wf, 'Light a watch-fire'); const a2 = await hv(); const f2 = await frame('after watchfire');
    trace.push({ watchfire: { b2, a2, msg: f2.msgText } });
    await openPlace(); trace.push({ panel2: await panelCheck() }); await shot('hv-5-after-both');
    // CASH-OUT (flow 6): prepared day 89 then 90
    for (const d of [89, 90]) {
      await p.evaluate(d => { const G = Scattering.Game; G.state.scholar.day = d; G.save(); }, d);
      await reloadContinue(); await tap(p.locator('[data-field-panel="place"]'), 'Place');
      const pc = await panelCheck(); trace.push({ cashout: d, panel: pc, s: await hv() });
      const lad = p.locator('p:has-text("Standing ladder")').first();
      if (await lad.count()) { await reveal(lad, 'ladder ' + d); await shot('hv-6-cashout-day' + d); }
    }
    // WAKE CARD (flow 5, succession): prepared death, reload, Continue
    const death = await p.evaluate(() => { const G = Scattering.Game, old = G.villagerId; G.playerDeath('a fall (prepared scene)'); return { old, heir: G.villagerId, over: G.over, card: !!G.state.wakeCard }; });
    trace.push({ death });
    await reloadContinue(); await p.waitForTimeout(800);
    const wakeView = await p.evaluate(() => { const c = document.querySelector('#inlineslot .wake-inline'); return c && { text: c.innerText.slice(0, 600), btns: [...c.querySelectorAll('button')].map(b => b.textContent.trim()) }; });
    trace.push({ wakeView, s: await hv() }); await frame('wake card'); await shot('hv-7-wake');
    trace.push({ wakeGate: await p.evaluate(() => { const G = Scattering.Game, s = G.state.scholar; return { pending: !!G.pendingWakeCard(), abilityChoicesPending: (s.abilityChoices || []).length, freeSlots: G.abilitySlots() - (s.abilities || []).length }; }) });
    let wake2 = wakeView;
    if (!wakeView) {
      // FALLBACK PATH: Place > Villager roster > "Who you are now"
      await tap(p.locator('[data-field-panel="place"]'), 'Place');
      const rb = p.locator('[data-open-roster]:visible'); await reveal(rb, 'roster button'); await tap(rb, 'Villager roster');
      const ow = p.locator('#inlineslot [data-open-wake]');
      trace.push({ openWakeBtn: await ow.count() });
      if (await ow.count()) { await reveal(ow, 'Who you are now'); await shot('hv-7b-roster-wake-btn'); await tap(ow, 'Who you are now'); wake2 = await p.evaluate(() => { const c = document.querySelector('#inlineslot .wake-inline'); return c && { text: c.innerText.slice(0, 600), btns: [...c.querySelectorAll('button')].map(b => b.textContent.trim()) }; }); trace.push({ wakeViaRoster: wake2 }); await frame('wake card via roster'); await shot('hv-7c-wake-via-roster'); }
    }
    if (wake2) { await tap(p.locator('[data-wake-ok]'), 'wake ok'); trace.push({ savedSeen: await p.evaluate(() => { const k = Object.keys(localStorage).find(k => k.startsWith('scattering-save-v1-')); try { const sv = JSON.parse(localStorage.getItem(k)); const st = sv.state || sv; return st.wakeCard && st.wakeCard.seen; } catch (e) { return 'unreadable: ' + e.message; } }) }); trace.push({ wakeDismissed: await hv() }); await frame('after wake'); await shot('hv-8-after-wake'); }
    trace.push({ touches: await p.evaluate(() => window.fieldTouches) });
    const result = { flow: 'haven: stage choices, roster, cash-out, wake card', H, trace, consoleErr: consoleErr.filter(x => !/sw\.js|404|ServiceWorker/.test(x)).slice(0, 20) };
    result.saved = await saveJson('flow3-haven-trace-' + H + '.json', result);
    return { saved: result.saved, errs: result.consoleErr, frames: trace.filter(t => t.frame).map(t => t.frame.label + ':' + t.frame.ok), out: trace.filter(t => t.prep2 || t.panel0 || t.rosterOpen || t.rosterSwiped || t.downriver || t.watchfire || t.panel2 || t.cashout || t.death || t.wakeView !== undefined || t.wakeDismissed || t.wakeGate || t.wakeViaRoster !== undefined || t.savedSeen !== undefined || t.openWakeBtn !== undefined).map(t => JSON.stringify(t).slice(0, 900)) };
  } catch (e) { try { await shot('hv-fail'); } catch (e2) {} await saveJson('flow3-haven-FAILED-' + H + '.json', { error: e.message, trace, consoleErr }); return { error: e.message, trace: trace.slice(-5).map(t => JSON.stringify(t).slice(0, 700)), btns: await visibleBtns().catch(() => null) }; }
  finally { await ctx.close(); }
}
