'use strict';
// Sending someone home from their card (w12 2026-12-26). PREPARED: two
// residents follow you; one forages and has missed two dawns at Haven, the
// other's work is not missed. The row, its line, the touch and the refusal
// that follows are the game's own (party.js partyCostLine, sendHome,
// sendHomeRefusal; havenLife.js personActs).
const { SCENES } = require('../screen-truth-check');
SCENES['k-send-home'] = async (P, ok) => {
  const fits = () => P.page.evaluate(() => ({ page: document.documentElement.scrollHeight, inner: innerHeight, wide: document.documentElement.scrollWidth <= innerWidth }));
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 15000 }).catch(() => {});
  const two = await P.prep((G) => {
    const v = G.state.village, d = G.state.scholar.day;
    const at = v.roster.filter(id => id !== G.villagerId && !(v.away || {})[id] && G.getPerson(id) && !(G.getPerson(id) || {}).dead);
    const [a, b] = at;
    v.followers = [a, b]; v.party = (v.party || []).filter(x => x !== a && x !== b);
    v.lastWork = v.lastWork || {}; v.lastWork[a] = { kind: 'FORAGE', day: d - 3 };
    v.missedDawns = v.missedDawns || {}; v.missedDawns[a] = [d - 1, d]; delete v.missedDawns[b];
    v.sentHome = {};
    return [a, b].map(id => ({ id, name: String(G.displayName(id)) }));
  });
  const card = async (who) => {
    if (!(await P.has('[data-plh-person]'))) await P.tap((await P.has('[data-plh="list"]')) ? '[data-plh="list"]' : 'button', (await P.has('[data-plh="list"]')) ? '' : "Haven's people");
    await P.tap(`[data-plh-person="${who.id}"]`);
  };
  const row = () => P.page.evaluate(() => {
    const e = [...document.querySelectorAll('[data-plh-do="sendhome"]')].find(x => x.getClientRects().length);
    if (!e) return null;
    const b = e.getBoundingClientRect();
    return { text: e.innerText.replace(/\s+/g, ' '), whole: [e, ...e.querySelectorAll('*')].every(x => x.scrollWidth <= x.clientWidth + 1 && x.scrollHeight <= x.clientHeight + 2), tall: Math.round(b.height) };
  });
  await card(two[1]); await P.shot('sh-0-not-missed');
  ok('their work is not missed: no row on their card', !(await row()));
  await P.tap('[data-plh="list"]');
  await card(two[0]); await P.shot('sh-1-card');
  const r = await row(), f = await fits();
  ok('their work is missed: the row is on their card, with the line that says what goes undone', !!r && /Send them home to help/.test(r.text) && /forag/i.test(r.text), r);
  ok('the row is whole and big enough to touch', !!r && r.whole && r.tall >= 44, r);
  ok('the card fits the phone', f.page <= f.inner + 1 && f.wide, f);
  await P.tap('[data-plh-do="sendhome"]'); await P.page.waitForTimeout(500); await P.shot('sh-2-sent');
  const after = await P.prep((G, id) => ({ follows: (G.state.village.followers || []).includes(id), sent: (G.state.village.sentHome || {})[id] || null, refusal: G.sendHomeRefusal(id) }), two[0].id);
  ok('one touch sends them home, owing the two runs they missed', !after.follows && !!after.sent && after.sent.owed === 2, after);
  ok('asked along now, they say why not in their own words', /two more runs to make for the pantry/.test(String(after.refusal)), after);
  const f2 = await fits(); ok('after the touch the screen still fits the phone', f2.page <= f2.inner + 1 && f2.wide, f2);
};
