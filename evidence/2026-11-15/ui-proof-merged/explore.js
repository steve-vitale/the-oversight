async (page) => {
  const H = 844;
//PRELUDE
  try {
    trace.push({ prep: await prepRun() });
    await p.evaluate(() => Scattering.Game.save());
    await reloadContinue();
    trace.push({ btns: await visibleBtns() });
    await frame('after continue'); await shot('explore-0');
    return { trace, consoleErr: consoleErr.slice(0, 20) };
  } catch (e) { try { await shot('explore-fail'); } catch (e2) {} return { error: e.message, trace, btns: await visibleBtns().catch(() => null), consoleErr }; }
  finally { await ctx.close(); }
}
