'use strict';
// A kill too heavy to carry (killCarry.js, 2026-12-25): one card at the body
// says what the pack takes, what stays and until when; one press takes it; the
// ask to tell Haven is one press and is remembered. All on the place's screen.
const { SCENES } = require('../screen-truth-check');
SCENES['w5-kill-card'] = async (P, ok) => {
  await P.tap('[data-pl="setout"]'); await P.sheets();
  await P.page.waitForSelector('.pl-place', { timeout: 10000 }).catch(() => {});
  // PREPARED: a square of open ground off Haven, a knife, ten
  // kilos of stone in the pack, and a moose just down.
  const st = await P.prep((G) => {
    const v = G.state.village, x = (v.px != null ? v.px : 4) + 1, y = v.py != null ? v.py : 4, s = G.state.scholar;
    const t = G.tileAt(x, y); t.revealed = true; if (t.type === 'creek') t.type = 'meadow'; t.needsBridge = false; delete t.blockFrom;
    G.map.px = x; G.map.py = y; G.pendingEncounter = null; s.animal = null; G.state.journey = null;
    s.inventory.push({ itemId: 'kitchen_knife', name: 'Kitchen knife', units: 1, kg: 0.3 });
    s.inventory.push({ material: 'stone', name: 'Stone', units: 10, kg: 1, spoilDay: 9999 });
    const an = (G.data.animals || []).find(a => a.id === 'moose');
    const r = G.landKill(G.foodCarcass(an, an.calories, s.day, 'hunted'), an);
    return { where: r.where, read: G.killRead() };
  });
  ok('the moose lies where it fell', st.where === 'ground', st);
  await P.page.waitForSelector('[data-pl-fc="kill:take"]', { timeout: 6000 }).catch(() => {});
  const rows = () => P.page.evaluate(() => [...document.querySelectorAll('[data-pl-fc^="kill:"]')].map(b => { const r = b.getBoundingClientRect(); const cut = [...b.querySelectorAll('span,small')].some(e => e.scrollWidth > e.clientWidth + 1); return { id: b.dataset.plFc, text: b.textContent, top: Math.round(r.top), bottom: Math.round(r.bottom), cut }; }));
  let r = await rows();
  const take = r.find(q => q.id === 'kill:take'), tell = r.find(q => q.id === 'kill:tell');
  ok('the card says what fits, what stays and until when', !!take && /\d kg/.test(take.text) && /\d+ kg stays, (good for|turns)/.test(take.text), r);
  ok('and what a short job costs: it smells of blood', !!take && /smells of blood/.test(take.text), take);
  ok('telling Haven is a choice at the kill', !!tell && /Someone may come for/.test(tell.text), tell);
  ok('both are on the screen without scrolling, and no word is cut', !!take && !!tell && take.top >= 0 && tell.bottom <= await P.page.evaluate(() => innerHeight) && !take.cut && !tell.cut, r);
  await P.shot('w5-kill-card-1');
  await P.tap('[data-pl-fc="kill:tell"]'); await P.page.waitForTimeout(300);
  r = await rows();
  ok('told: the row turns into the way back out of it', r.some(q => q.id === 'kill:quiet') && !r.some(q => q.id === 'kill:tell'), r);
  await P.tap('[data-pl-fc="kill:take"]'); await P.sheets(); await P.page.waitForTimeout(400);
  const after = await P.prep((G) => ({ kg: G.packWeight(), cap: G.packCapacity(), meat: G.state.scholar.inventory.filter(i => i.foodKind === 'meat').length, read: G.killRead() && { left: G.killRead().leftKg, tell: G.killRead().tell }, fight: !!(G.inCombat && G.inCombat()) }));
  ok('one press: the pack is as full as it goes, no fuller, and the rest lies there', after.meat > 0 && after.kg <= after.cap + 1e-6 && !!after.read && after.read.left > 5 && after.read.tell === true, after);
  await P.shot('w5-kill-card-2');
};
