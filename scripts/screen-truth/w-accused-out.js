'use strict';
// You, named in a case while you were out (w16 2026-12-26): nothing on the phone
// says it out there. Home, somebody says it; told and out when it was called, you
// hear how it went, or are stopped at the gate. Out and home by touch.
const { SCENES } = require('../screen-truth-check');
const seen = (P, re) => P.page.evaluate((src) => {
  const rx = new RegExp(src), e = [...document.querySelectorAll('body *')].filter(x => rx.test(x.textContent) && x.getClientRects().length).pop();
  if (!e) return null;
  const r = e.getBoundingClientRect();
  return { text: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 400), fits: r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth && e.scrollWidth <= e.clientWidth + 1 };
}, re.source);
const out = async (P, ok) => {
  await P.tap('[data-pl="setout"]'); await P.sheets();
  await P.page.waitForSelector('.pl-place', { timeout: 10000 }).catch(() => {});
  ok('out at a place', await P.has('.pl-place') && !(await P.prep(G => G.mootAttends(G.villagerId))));
};
const home = async (P, ok) => {
  for (let i = 0; i < 6 && !(await P.prep(G => G.mootAttends(G.villagerId))); i++) {
    await P.page.waitForSelector('[data-pl="home"], [data-pl-sd="home"]', { timeout: 6000 }).catch(() => {});
    const sel = (await P.has('[data-pl="home"]')) ? '[data-pl="home"]' : (await P.has('[data-pl-sd="home"]')) ? '[data-pl-sd="home"]' : null;
    if (!sel) break;
    await P.tap(sel); await P.sheets(); await P.page.waitForTimeout(400);
  }
  ok('home again', await P.prep(G => G.mootAttends(G.villagerId)));
};
// PREPARED: the accusation itself, made the way the game makes it, while you are out.
const accuse = P => P.prep((G) => { const ids = G.state.village.roster.filter(i => i !== G.villagerId), v = G.state.village; for (const i of ids) { delete v.away[i]; G.npcSetNode(i, v.px ?? 4, v.py ?? 4); } const c = G.openPlayerCase(ids[0], 'theft', [], false); return { known: c.knownToPlayer, id: c.id }; });
SCENES['accused-while-out'] = async (P, ok) => {
  await out(P, ok);
  const c = await accuse(P);
  ok('out there, nothing on the phone says you stand accused', !c.known && !(await seen(P, /stood up|it was you they named|pointing/)));
  await home(P, ok);
  const l = await seen(P, /it was you (they|I) named/);
  ok('home, somebody says it, with when, and that they won\'t wait', !!l && /The moot (is in \d+ days?|could be called any night now)\. If you're out when it's called, they'll sit without you\./.test(l.text), l);
  ok('all of it on the screen', !!l && l.fits, l);
  await P.shot('accused-while-out');
};
const judged = (exile) => async (P, ok) => {
  const c = await accuse(P);
  ok('at Haven, you hear them stand up', c.known);
  await out(P, ok);
  // PREPARED: what the room believes, and that the day the moot was due has come.
  const r = await P.prep((G, a) => { const c = G.getCase(a.id), k = G.considerPlayerAccusation; for (const i of Object.keys(c.belief)) c.belief[i] = a.exile ? -100 : 100; c.day = G.state.scholar.day - 5; if (a.exile) G.betrayalState().trauma = [{ day: G.state.scholar.day, kind: 'killed' }]; G.considerPlayerAccusation = () => {}; try { G.playerCaseTick(); } finally { G.considerPlayerAccusation = k; } return { how: c.resolution, exiled: !!G.state.scholar.exiled }; }, { id: c.id, exile });
  ok('Haven has tried you without you, and nothing out there says so', r.how === (exile ? 'exile' : 'acquitted') && !r.exiled && !(await seen(P, /sat without you|Guilty|Not guilty|Exiled/)), r);
  await home(P, ok);
  const l = await seen(P, exile ? /standing at the gate/ : /finds you and tells you/);
  ok(exile ? 'home, you are stopped at the gate, and told the count' : 'home, somebody tells you how it went', !!l && /The moot sat without you\. \d+ for guilty, \d+ against\./.test(l.text) && (exile ? /You don't come back in\. You have what you carry\. Be off Haven's ground by dawn/ : /It went not guilty\./).test(l.text), l);
  ok('all of it on the screen', !!l && l.fits, l);
  if (exile) ok('and you are sent away', await P.prep(G => !!G.state.scholar.exiled));
  await P.shot(exile ? 'accused-gate' : 'accused-told-after');
};
SCENES['accused-judged-out'] = judged(false);
SCENES['accused-gate'] = judged(true);
