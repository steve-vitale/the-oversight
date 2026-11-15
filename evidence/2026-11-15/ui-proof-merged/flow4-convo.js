async (page) => {
  const H = 844;
//PRELUDE
  const cs = () => p.evaluate(() => { const G = Scattering.Game, s = G.state.scholar, v = G.state.village;
    const eq = Object.entries(s.equipped || {}).filter(([k, it]) => it && typeof it === 'object').map(([k, it]) => k + ':' + (it.itemId || it.id));
    return { kcal: Math.round(s.kcal), ticks: s.dayTicks, health: Object.assign({}, v.health), trust: Object.assign({}, v.trust), equipped: eq, apronInPack: (s.inventory || []).some(i => (i.itemId || i.id) === 'menders_apron'), convoBuild: JSON.parse(JSON.stringify(v.convoBuild || {})), scroll: [scrollX, scrollY] }; });
  const diff = (a, b) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (a[k] !== b[k]) o[k] = [a[k], b[k]]; return o; };
  const replies = () => p.evaluate(() => [...document.querySelectorAll('.phone-primary-actions [data-cid], .ord-narration [data-cid]')].map(b => ({ cid: b.dataset.cid, t: b.textContent.trim(), dis: b.disabled })));
  // findReply: page through the real reply pager (browsing does not change the conversation) until cid is on screen.
  const findReply = async (cid) => { let n = 8; try { const lbl = await p.locator('[data-reply-page]').first().textContent({ timeout: 500 }); n = Number((lbl.match(/\/(\d+)/) || [])[1] || 1); } catch (e) { n = 1; } for (let i = 0; i < n; i++) { const r = await replies(); trace.push({ page: i, replies: r }); if (r.some(x => x.cid === cid)) return true; const pg = p.locator('[data-reply-page]'); if (!(await pg.count())) return false; await tap(pg, 'More choices'); } return false; };
  // convoState: read-only — who we are talking to, the thread, and what the engine would offer as build replies.
  const convoState = () => p.evaluate(() => { const G = Scattering.Game, conv = (G.state.village.conv || {}); const vid = Object.keys(conv).find(k => conv[k] && conv[k].active); if (!vid) return null; const c = conv[vid];
    let build = null; try { build = G.convoBuildChoices(vid).map(b => b.id + (b.locked ? ' (locked)' : '') + ': ' + b.label); } catch (e) { build = 'err ' + e.message; }
    return { vid, name: G.displayName ? G.displayName(vid) : vid, thread: c.thread, pendingQ: c.pendingQ && (c.pendingQ.id || true), health: (G.state.village.health || {})[vid], build }; });
  // findBuild: answer through the real conversation (no Leave) until the build reply is on screen.
  // Priority: the reply itself > "Can I ask you something else?" > change the subject > first ordinary answer.
  const findBuild = async () => {
    for (let step = 0; step < 8; step++) {
      for (let n = 0; n < 6 && await p.locator('#dlg-next').count(); n++) await tap(p.locator('#dlg-next'), 'next beat');
      const st = await convoState(); trace.push({ step, convo: st });
      if (!st) return false;
      if (await findReply('build:convo_mend')) return 'step ' + step;
      const all = []; let n = 1; try { const lbl = await p.locator('[data-reply-page]').first().textContent({ timeout: 500 }); n = Number((lbl.match(/\/(\d+)/) || [])[1] || 1); } catch (e) { n = 1; }
      for (let i = 0; i < n; i++) { all.push(...(await replies())); const pg = p.locator('[data-reply-page]'); if (n > 1 && await pg.count()) await tap(pg, 'More choices (survey)'); }
      const pick = ['dlg:subject', 'deflect_q'].find(id => all.some(x => x.cid === id)) || (all.find(x => x.cid !== 'leave' && !/leave|never mind|go\b/i.test(x.t) && !x.dis) || {}).cid;
      if (!pick) return false;
      if (!(await findReply(pick))) return false;
      await tap(p.locator(`[data-cid="${pick}"]`), 'reply ' + pick); await p.waitForTimeout(700);
    }
    return false;
  };
  const startTalk = async (tag) => {
    await tap(p.locator('.phone-primary-actions button', { hasText: /^Talk/ }), 'Talk ' + tag);
    if (await p.locator('.phone-primary-actions [data-tidx="0"]').count()) await tap(p.locator('.phone-primary-actions [data-tidx="0"]'), 'target 0');
    await frame('person card ' + tag); await shot('cv-' + tag + '-a-card');
    await tap(p.locator('.phone-primary-actions [data-act="talk"]'), 'talk ' + tag); await p.waitForTimeout(800);
    for (let n = 0; n < 10 && await p.locator('#dlg-next').count(); n++) await tap(p.locator('#dlg-next'), 'next beat');
    trace.push({ convoWith: await p.evaluate(() => { const G = Scattering.Game; const c = G.state.village.convo || G.state.convo || null; return c && (c.vid || c.with || null); }) });
  };
  try {
    trace.push({ prep: await prepRun() });
    trace.push({ prep2: await p.evaluate(() => { const G = Scattering.Game, s = G.state.scholar, v = G.state.village; v.health = v.health || {};
      for (const id of v.roster || []) if (id !== G.villagerId) v.health[id] = 50;
      const e = G.marketDeliveryEntry('menders_apron'); delete e.marketBought; s.inventory.push(e);
      const sk = ((G.state.codex || {}).skills) || {}; const medIds = (G.data.knowledge || []).filter(k => k.domain === 'medical').map(k => k.id); const removed = medIds.filter(id => sk[id]).map(id => id + ':' + (sk[id].level || 0)); for (const id of medIds) delete sk[id]; const med = removed;
      G.save(); return { apron: e.name, removedMedicalSkills: med, abilities: (s.abilities || []).map(a => a.id || a), note: 'PREPARED: day-7 arrived run inside the hall; every villager except the bearer set to health 50 (wounded); a Mender\'s Apron put in the pack UNWORN; saved' }; }) });
    await reloadContinue(); await frame('field'); await shot('cv-0-field');
    // 1. locked reply while the apron is carried unworn
    const s0 = await cs();
    await startTalk('locked');
    const found = await findBuild();
    await frame('locked reply visible'); await shot('cv-1-locked-reply');
    const lockedLabel = found ? await p.locator('[data-cid="build:convo_mend"]').first().textContent() : null;
    trace.push({ lockedFound: found, lockedLabel });
    if (found) {
      const b = await cs(); await tap(p.locator('[data-cid="build:convo_mend"]'), 'locked mend reply'); await p.waitForTimeout(700); const a = await cs(); const f = await frame('after locked tap'); await shot('cv-2-locked-tapped');
      trace.push({ lockedTap: { health: diff(b.health, a.health), trust: diff(b.trust, a.trust), kcal: [b.kcal, a.kcal], msg: f.msgText, convoBuild: a.convoBuild } });
    }
    // leave the conversation by its own reply
    for (let n = 0; n < 6 && await p.locator('#dlg-next').count(); n++) await tap(p.locator('#dlg-next'), 'next beat');
    if (await findReply('leave')) await tap(p.locator('[data-cid="leave"]'), 'Leave'); await p.waitForTimeout(800);
    for (let n = 0; n < 6 && await p.locator('#dlg-next').count(); n++) await tap(p.locator('#dlg-next'), 'next beat');
    await frame('after leave'); trace.push({ afterLeave: await visibleBtns() });
    // 2. wear the apron from the Pack
    await tap(p.locator('[data-field-panel="pack"], [data-lm="pack"]').first(), 'Pack'); await p.waitForTimeout(400);
    const wear = p.locator('p:has-text("Mender") [data-equip-a]');
    trace.push({ wearBtn: await wear.count() }); await shot('cv-3-pack');
    await reveal(wear, 'Wear apron'); await tap(wear, 'Wear Mender\'s Apron'); await p.waitForTimeout(400);
    const sw = await cs(); trace.push({ afterWear: { equipped: sw.equipped, apronInPack: sw.apronInPack, msg: (await frame('after wear')).msgText } }); await shot('cv-4-worn');
    { const cl = p.locator('[data-field-close]:visible, #inlineslot [data-x]:visible').first(); if (await cl.count()) await tap(cl, 'close pack'); }
    // 3. talk again: the mend reply is open
    await startTalk('open');
    const found2 = await findBuild();
    await frame('open reply visible'); await shot('cv-5-open-reply');
    const openLabel = found2 ? await p.locator('[data-cid="build:convo_mend"]').first().textContent() : null;
    trace.push({ openFound: found2, openLabel });
    if (found2) {
      const b = await cs(); await tap(p.locator('[data-cid="build:convo_mend"]'), 'mend reply'); await p.waitForTimeout(900); const a = await cs(); const f = await frame('after mend'); await shot('cv-6-mended');
      trace.push({ mend: { health: diff(b.health, a.health), trust: diff(b.trust, a.trust), kcal: [b.kcal, a.kcal], ticks: [b.ticks, a.ticks], msg: f.msgText, convoBuild: a.convoBuild } });
    }
    trace.push({ touches: await p.evaluate(() => window.fieldTouches) });
    const result = { flow: 'conversation build replies', H, trace, consoleErr: consoleErr.filter(x => !/sw\.js|404|ServiceWorker/.test(x)).slice(0, 20) };
    result.saved = await saveJson('flow4-convo-trace-' + H + '.json', result);
    return { saved: result.saved, errs: result.consoleErr, frames: trace.filter(t => t.frame).map(t => t.frame.label + ':' + t.frame.ok), out: trace.filter(t => t.prep2 || t.lockedFound !== undefined || t.lockedTap || t.afterWear || t.openFound !== undefined || t.mend || t.wearBtn !== undefined || t.convoWith !== undefined).map(t => JSON.stringify(t).slice(0, 700)) };
  } catch (e) { try { await shot('cv-fail'); } catch (e2) {} await saveJson('flow4-convo-FAILED-' + H + '.json', { error: e.message, trace, consoleErr }); return { error: e.message, trace: trace.slice(-6).map(t => JSON.stringify(t).slice(0, 700)), btns: await visibleBtns().catch(() => null) }; }
  finally { await ctx.close(); }
}
