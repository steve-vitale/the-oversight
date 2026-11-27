async (page) => {
  const H = 844;
//PRELUDE
  const out = [];
  try {
    for (const day of [12, 90]) {
      await prepRun();
      const d = await p.evaluate(day => { const G = Scattering.Game; G.state.scholar.day = day; G.save(); const old = G.villagerId; G.playerDeath('a fall (prepared scene)'); return { old, heir: G.villagerId, card: G.state.wakeCard && { id: G.state.wakeCard.id, seen: G.state.wakeCard.seen } }; }, day);
      await reloadContinue(); await p.waitForTimeout(800);
      const r = await p.evaluate(() => { const G = Scattering.Game; return { pending: !!G.pendingWakeCard(), card: G.state.wakeCard && { id: G.state.wakeCard.id, seen: G.state.wakeCard.seen }, vid: G.villagerId, abilityChoices: G.state.scholar.abilityChoices || null, over: G.over, wakeDom: !!document.querySelector('.wake-inline'), slot: (document.getElementById('inlineslot') || {}).innerText && document.getElementById('inlineslot').innerText.slice(0, 200), msg: (document.querySelector('.ord-narration') || {}).innerText.slice(0, 200) }; });
      await shot('diag-wake-day' + day);
      out.push({ day, d, r });
    }
    return out;
  } catch (e) { return { error: e.message, out }; } finally { await ctx.close(); }
}
