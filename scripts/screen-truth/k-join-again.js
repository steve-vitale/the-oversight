'use strict';
// Asking again after a no (the lead 2026-12-25, an agent decision): a person
// turned away asks again only when something in their own life changed, and
// the card says what, in their words. Real: the refusal and the second ask go
// through refuseApplication and considerApplications on the live game.
// PREPARED (labelled): one neighbour adult set on Haven asks and is turned
// away; then their village's stores run out; the daily ask runs once.
const { SCENES } = require('../screen-truth-check');
SCENES['k-join-again'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  ok('the evening at Haven is up', await P.has('.pl-evening'));
  const st = await P.prep((G) => {
    const S = G.state, m = G.mshipState();
    m.applications.length = 0;
    const ovs = (S.otherVillages || []).filter(o => o && !o.extinct);
    for (const o of ovs) if (!Array.isArray(o.roster) && G.genVillageRoster) G.genVillageRoster(o);
    const ov = ovs.find(o => (o.roster || []).some(p => p && p.alive !== false && (p.age | 0) >= 18));
    G.migrantDrawn = () => [{ id: ov.id, name: ov.name, weight: 1 }];
    ov.famine = false; ov.pantryKcal = (ov.population | 0) * 9000; ov.disarray = null; ov.crisis = null;
    for (const p of ov.roster) if (p) p.leaveResolve = 0;
    const a = ov.roster.find(p => p && p.alive !== false && (p.age | 0) >= 18);
    a.partner = null; a.leaveResolve = 1000;
    G.considerApplications();
    const first = m.applications.find(x => x.faceId === a.id);
    if (first) G.refuseApplication(first.id);
    a.leaveResolve = 1000; G.considerApplications();
    const heldNext = !m.applications.some(x => x.faceId === a.id);
    ov.famine = true; ov.pantryKcal = 0;
    a.leaveResolve = 1000; G.considerApplications();
    const again = m.applications.find(x => x.faceId === a.id);
    G.havenAsks = ((orig) => () => (orig.call(G) || []).filter(q => q.kind === 'app'))(G.havenAsks);
    return { first: !!first, heldNext, id: again && again.id, since: again && again.since, reason: again && again.reason, home: ov.name };
  });
  ok('prepared: they asked, were turned away, and did not ask again on nothing new', st.first && st.heldNext, st);
  ok('their home\'s stores ran out: they ask again', !!st.id, st);
  const sel = '[data-pl-line="ask:app:' + st.id + '"]', card = '[data-ask="app:' + st.id + '"]';
  await P.page.waitForSelector(sel, { timeout: 6000 }).catch(() => {});
  if (await P.has(sel)) await P.tap(sel);
  await P.page.waitForSelector(card, { timeout: 6000 }).catch(() => {});
  const c = await P.page.evaluate((card) => {
    const e = document.querySelector(card); if (!e) return null;
    const r = e.getBoundingClientRect();
    const bs = [...e.querySelectorAll('button')].filter(b => b.getClientRects().length && !b.disabled);
    return { text: e.textContent, top: r.top, bottom: r.bottom, vh: innerHeight, buttons: bs.map(b => b.textContent.trim()), inView: bs.map(b => { const q = b.getBoundingClientRect(); return q.top >= 0 && q.bottom <= innerHeight; }) };
  }, card);
  ok('the second ask is on the evening card', !!c, st);
  const t = (c && c.text) || '';
  ok('the card says what changed since they last asked, in their words', new RegExp('Since I last asked: The stores at ' + st.home + ' are gone\\.').test(t), t);
  ok('Accept and Turn away are both there, on screen', !!c && c.buttons.includes('Accept') && c.buttons.includes('Turn away') && c.inView.every(Boolean), c && { buttons: c.buttons, inView: c.inView });
  ok('the card fits the screen without scrolling', !!c && c.top >= 0 && c.bottom <= c.vh, c && { top: c.top, bottom: c.bottom, vh: c.vh });
  await P.shot('k-join-again');
};
