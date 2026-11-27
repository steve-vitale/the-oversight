async (page) => {
  const OUT = 'C:/Users/Steve/oversight/.claude/worktrees/agent-a590ac74d24b4cca9/evidence/2026-11-15/';
  const H = 844;
  const browser = page.context().browser();
  const ctx = await browser.newContext({ viewport: { width: 390, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  const trace = [];
  try {
    await p.addInitScript(() => { window.fieldTouches = []; document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') window.fieldTouches.push({ trusted: e.isTrusted, t: ((e.target.closest('button') || {}).textContent || '').trim().slice(0, 30) }); }, true); });
    await p.goto('http://127.0.0.1:8761/'); await p.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.characterGen && typeof Scattering.Game.trackData === "function" && typeof Scattering.Game.takeRosterSnapshot === "function" && document.readyState === "complete", null, { timeout: 15000 }); await p.waitForTimeout(500);
    const c = await ctx.newCDPSession(p);
    const tap = async (loc, label) => {
      const el = loc.first(); await el.waitFor({ state: 'visible', timeout: 4000 });
      const r = await el.boundingBox();
      if (!r || r.y < 0 || r.y + r.height > H || r.x < 0 || r.x + r.width > 390) throw Error('offscreen ' + label + ' ' + JSON.stringify(r));
      const hit = await el.evaluate(e => { const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return at === e || e.contains(at); });
      if (!hit) throw Error('covered ' + label);
      await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }] });
      await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(450);
      trace.push({ tap: label, box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] });
    };
    const btns = () => p.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent && b.getBoundingClientRect().height).map(b => b.textContent.trim().slice(0, 32)));
    const state = () => p.evaluate(() => { const G = Scattering.Game, s = G.state.scholar; return { bearer: G.villagerId, day: s.day, inside: !!s.insideHaven, kcal: Math.round(s.kcal), ticks: s.dayTicks, roster: G.state.officeRoster && { day: G.state.officeRoster.day, reason: G.state.officeRoster.reason, n: G.state.officeRoster.entries.length }, wake: G.state.wakeCard && { id: G.state.wakeCard.id, seen: G.state.wakeCard.seen }, scroll: [scrollX, scrollY] }; });
    // PREPARED SCENE (labelled): real newGame/depart/checkSystemArrival/chooseAbility;
    // villager kit grants + XP + one villager's health are fixture edits so the roster has content.
    const prep = await p.evaluate(() => {
      const G = Scattering.Game;
      G.genRoster('Columbus, Ohio'); G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id); G.depart();
      const s = G.state.scholar; const kc = G.liveKnackChoices(); if (kc.length) G.chooseKnack(kc[0].id);
      s.integration = Math.max(s.integration || 0, 20); // fixture: a second slot for the arrival gift
      s.day = 7; G.checkSystemArrival();
      if (s.abilityChoices && s.abilityChoices.length) G.chooseAbility(s.abilityChoices[0].id);
      const v = G.state.village, kits = G.trackData().kits; v.health = v.health || {};
      const ids = G.npcIds(), tracks = Object.keys(kits);
      ids.slice(0, 8).forEach((id, i) => { const k = kits[tracks[i % tracks.length]] || []; G.npcGrantAbility(id, k[i % k.length]); if (i % 2) G.npcGrantAbility(id, k[(i + 1) % k.length]); const x = G.npcXp(id); x[tracks[i % tracks.length]] = 20 + i * 6; });
      v.health[ids[2]] = 45; s.day = 12;
      G.state.systemAnimationShown = true; // the arrival cinematic is not this lane's flow
      G.exitBuilding(); G.save();
      return { arrivalSnapshot: G.state.officeRoster && G.state.officeRoster.day, inside: s.insideHaven };
    });
    trace.push({ prep, note: 'PREPARED: fresh run, knack pick + integration 20 (second slot), System arrival at day 7 inside hall (arrival snapshot), fixture kit grants/XP/health for 8 villagers after it, day set to 12, stepped outside, saved' });
    await p.reload(); await p.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.characterGen && typeof Scattering.Game.trackData === "function" && typeof Scattering.Game.takeRosterSnapshot === "function" && document.readyState === "complete", null, { timeout: 15000 }); await p.waitForTimeout(500);
    await tap(p.getByRole('button', { name: 'Continue' }), 'Continue');
    await p.waitForTimeout(1200);
    // The System's arrival cinematic is real UI: tap through each beat.
    for (let i = 0; i < 16; i++) {
      if (!(await p.locator('.system-arrival-overlay').count())) break;
      const beat = p.locator('.system-arrival-overlay button:visible').last();
      if (!(await beat.count())) { await p.waitForTimeout(900); continue; }
      await tap(beat, 'beat:' + (await beat.textContent()).trim().slice(0, 20));
      await p.waitForTimeout(500);
    }
    trace.push({ stage: 'field', state: await state(), buttons: await btns() });
    await p.screenshot({ path: OUT + 'roster-0-field-390x' + H + '.png' });
    // The spawn knack sheet (required choice) is answered by touch, first offer.
    const knack = await p.evaluate(() => { const ch = Scattering.Game.liveKnackChoices(); return ch && ch[0] && (Scattering.Game.knackDef(ch[0].id) || {}).name; });
    if (knack) { await tap(p.locator('button', { hasText: knack }), 'knack: ' + knack); await p.waitForTimeout(800); }
    trace.push({ stage: 'after knack', knack, chosen: await p.evaluate(() => ({ k: Scattering.Game.state.scholar.knackChosen, live: Scattering.Game.liveKnackChoices().length, ab: (Scattering.Game.state.scholar.abilities || []).map(a => a.id) })), buttons: await btns() });
    // The bearer stands at the hall door: the action row offers the real Go inside.
    await tap(p.locator('.phone-primary-actions button', { hasText: 'Go inside' }), 'Go inside');
    await p.waitForTimeout(800);
    const inState = await state();
    trace.push({ stage: 'inside', state: inState });
    await tap(p.locator('[data-field-panel="place"]'), 'Place');
    await tap(p.locator('[data-open-roster]:visible'), 'Villager roster');
    await p.waitForTimeout(400);
    const rosterView = await p.evaluate(() => { const c = document.querySelector('#inlineslot .roster-card'); const r = c && document.querySelector('#inlineslot').getBoundingClientRect(); return c && { asof: (c.querySelector('[data-roster-asof]') || {}).textContent, rows: c.querySelectorAll('.roster-row').length, slot: [r.x, r.y, r.width, r.height], first: (c.querySelector('.roster-row') || {}).innerText, minFont: Math.min(...[...c.querySelectorAll('p')].map(e => parseFloat(getComputedStyle(e).fontSize))), docScroll: [scrollX, scrollY, document.documentElement.scrollHeight] }; });
    trace.push({ stage: 'roster open', rosterView, state: await state() });
    await p.screenshot({ path: OUT + 'roster-1-open-390x' + H + '.png' });
    // trusted swipe inside the explicitly opened list
    const sy = Math.round(rosterView.slot[1] + rosterView.slot[3] * 0.85), dy = Math.round(rosterView.slot[3] * 0.6);
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: sy }] });
    for (let k = 1; k <= 8; k++) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 200, y: sy - Math.round(k * dy / 8) }] });
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(500);
    trace.push({ stage: 'roster swiped', slotScroll: await p.evaluate(() => [...document.querySelectorAll('#inlineslot, #inlineslot *')].filter(e => e.scrollTop > 0).map(e => (e.id || e.className) + ':' + e.scrollTop)), docScroll: await p.evaluate(() => [scrollX, scrollY]) });
    await p.screenshot({ path: OUT + 'roster-2-scrolled-390x' + H + '.png' });
    await tap(p.locator('#inlineslot [data-x]'), 'close roster');
    trace.push({ stage: 'roster closed', slotEmpty: await p.evaluate(() => !document.querySelector('#inlineslot .roster-card')), state: await state() });

    // SUCCESSION (PREPARED: the bearer's death is a direct playerDeath call;
    // who inherits is ledger.js's own choice). Save, reload, Continue by touch.
    const death = await p.evaluate(() => { const G = Scattering.Game, old = G.villagerId; G.playerDeath('a fall (prepared scene)'); return { old, heir: G.villagerId, over: G.over, card: !!G.state.wakeCard }; });
    trace.push({ stage: 'prepared death', death });
    await p.reload(); await p.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.characterGen && typeof Scattering.Game.trackData === "function" && typeof Scattering.Game.takeRosterSnapshot === "function" && document.readyState === "complete", null, { timeout: 15000 }); await p.waitForTimeout(500);
    await tap(p.getByRole('button', { name: 'Continue' }), 'Continue (heir)');
    await p.waitForTimeout(1500);
    const wakeView = await p.evaluate(() => { const c = document.querySelector('#inlineslot .wake-inline'); return c && { text: c.innerText, btns: [...c.querySelectorAll('button')].map(b => b.textContent.trim()) }; });
    trace.push({ stage: 'wake card', wakeView, state: await state() });
    await p.screenshot({ path: OUT + 'wake-1-card-390x' + H + '.png' });
    await tap(p.locator('[data-wake-ok]'), 'I am … now');
    trace.push({ stage: 'wake dismissed', state: await state(), saved: await p.evaluate(() => { const k = Object.keys(localStorage).find(k => k.startsWith('scattering-save-v1-')); const sv = JSON.parse(localStorage.getItem(k)); const st = sv.state || sv; return st.wakeCard && st.wakeCard.seen; }).catch(e => 'n/a ' + e.message) });
    await p.screenshot({ path: OUT + 'wake-2-after-390x' + H + '.png' });
    await p.reload(); await p.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.characterGen && typeof Scattering.Game.trackData === "function" && typeof Scattering.Game.takeRosterSnapshot === "function" && document.readyState === "complete", null, { timeout: 15000 }); await p.waitForTimeout(500);
    await tap(p.getByRole('button', { name: 'Continue' }), 'Continue (after dismiss)');
    await p.waitForTimeout(1200);
    trace.push({ stage: 'reloaded after dismiss', wakeShown: await p.evaluate(() => !!document.querySelector('#inlineslot .wake-inline')), state: await state() });
    return { trace, touches: await p.evaluate(() => window.fieldTouches) };
  } catch (e) {
    try { await p.screenshot({ path: OUT + 'roster-fail-390x' + H + '.png' }); } catch (e2) {}
    return { error: e.message, trace, buttons: await p.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent).map(b => b.textContent.trim().slice(0, 32))).catch(() => null) };
  } finally { await ctx.close(); }
}
