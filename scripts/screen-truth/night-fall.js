'use strict';
// The bearer dies in the night (w5, 2026-12-24): the morning was the plain plan
// as somebody else, and nothing said who died. Now first light shows who fell,
// of what, and who carries on, alone until Carry on; it survives a reload and
// is not said again under "Gone from Haven". Real Sleep each time.
const { SCENES } = require('../screen-truth-check');

async function toNight(P) {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  await P.tap('[data-pl="fire"]'); await P.sheets();
}
const read = (P) => P.page.evaluate(() => {
  const c = document.querySelector('.pl-fallen');
  const carry = document.querySelector('[data-pl="fallen"]');
  const b = carry && carry.getBoundingClientRect();
  return { card: c ? c.textContent.replace(/\s+/g, ' ').trim() : '', h2: c && c.querySelector('h2') ? c.querySelector('h2').textContent : '',
    carryOn: !!b && b.bottom <= innerHeight && b.top >= 0, page: document.documentElement.scrollHeight, inner: innerHeight,
    plan: !!document.querySelector('[data-pl="setout"]'), body: document.body.innerText };
});
async function fallAndCheck(P, ok, tag, kill) {
  await toNight(P);
  ok(tag + ': the night is up', await P.has('[data-pl="sleep"]'));
  const before = await P.prep((G, k) => {
    const s = G.state.scholar, old = String(G.displayName(G.villagerId)), n = G.lineage().length;
    if (k === 'starve') { s.kcal = 0; s.health = 1; s.hydration = Math.max(s.hydration || 0, 80); }
    // An old spentWord from some earlier day must never reach the card.
    G.spentWord = 'STALE: The day on the patches was never finished.';
    if (k !== 'starve') { const pre = G.progDaily; G.progDaily = function () { this.state.scholar.health = 0; G.progDaily = pre; return pre.apply(this, arguments); }; }
    return { old, oldFirst: old.split(' ')[0], n };
  }, kill);
  await P.tap('[data-pl="sleep"]');
  await P.page.waitForTimeout(7000); // the drama card fades
  await P.sheets();
  const after = await P.prep((G) => { const lin = G.lineage(); const w = lin[lin.length - 1] || {}; return { n: lin.length, cause: w.cause, name: w.name, now: String(G.displayName(G.villagerId)), over: !!G.over }; });
  ok(tag + ': the bearer died in the night and someone carries on', after.n === before.n + 1 && !after.over, { before, after });
  const a = await read(P);
  ok(tag + ': first light shows who fell, by name', a.h2 === after.name + ' is dead', a.h2);
  ok(tag + ': it says of what', a.card.indexOf(after.name + ' died') >= 0, a.card.slice(0, 300));
  ok(tag + ': it says who carries on', a.card.indexOf(after.now.split(' ')[0]) >= 0, { now: after.now, card: a.card.slice(0, 400) });
  ok(tag + ': an old unfinished line from another day is not on it', a.card.indexOf('STALE') < 0, a.card.slice(0, 400));
  ok(tag + ': alone, with Carry on on the screen and no plan under it', a.carryOn && !a.plan && a.page <= a.inner + 1, { carry: a.carryOn, plan: a.plan, page: a.page, inner: a.inner });
  return { before, after, a };
}

SCENES['night-fall-starve'] = async (P, ok) => {
  const r = await fallAndCheck(P, ok, 'starved', 'starve');
  await P.shot('night-fall-starve');
  // A save and a reload before Carry on: the card is still there.
  await P.page.evaluate(() => Scattering.Game.save());
  await P.page.reload();
  await P.page.waitForFunction(() => document.body && /Continue/.test(document.body.innerText), null, { timeout: 120000 });
  await P.tap('*', 'Continue');
  await P.sheets();
  const re = await read(P);
  ok('starved: after a reload the card is still first', re.h2 === r.after.name + ' is dead' && re.carryOn, re.h2);
  await P.tap('[data-pl="fallen"]'); await P.sheets();
  const plan = await read(P);
  ok('starved: Carry on gives the morning plan', plan.plan && !plan.card, plan.card.slice(0, 120));
  const strip = await P.page.evaluate(() => [...document.querySelectorAll('.pl-dawn .pl-cast-strip, .pl-dawn .pl-cast-lines, .pl-gone')].map(e => e.textContent).join(' | '));
  ok('starved: the death is not said again on the morning', strip.indexOf(String(r.after.name).split(' ')[0]) < 0, strip.slice(0, 300));
  await P.shot('night-fall-starve-after');
  // Once: a second reload does not bring the card back.
  await P.page.evaluate(() => Scattering.Game.save());
  await P.page.reload();
  await P.page.waitForFunction(() => document.body && /Continue/.test(document.body.innerText), null, { timeout: 120000 });
  await P.tap('*', 'Continue'); await P.sheets();
  ok('starved: once carried on, it does not come back', !(await read(P)).card);
};

SCENES['night-fall-hook'] = async (P, ok) => {
  await fallAndCheck(P, ok, 'killed at the night hook', 'hook');
  await P.shot('night-fall-hook');
  await P.tap('[data-pl="fallen"]'); await P.sheets();
  ok('killed at the night hook: Carry on gives the morning plan', (await read(P)).plan);
  ok('killed at the night hook: Carry on clears the old unfinished line', await P.prep((G) => G.spentWord == null));
};

SCENES['night-fall-control'] = async (P, ok) => {
  await toNight(P);
  const n = await P.prep((G) => G.lineage().length);
  await P.tap('[data-pl="sleep"]'); await P.page.waitForTimeout(1500); await P.sheets();
  const a = await read(P);
  const n2 = await P.prep((G) => G.lineage().length);
  ok('control: a night with no death leaves no card and goes to the plan', n2 === n && !a.card && a.plan, { n, n2, card: a.card.slice(0, 80) });
};

// The last bearer: nobody to carry on, so the run ends; the end screen says who and of what.
SCENES['night-fall-last'] = async (P, ok) => {
  await toNight(P);
  const old = await P.prep((G) => {
    const s = G.state.scholar, v = G.state.village;
    for (const id of (v.roster || []).filter(x => x !== G.villagerId)) { try { G.removeVillager(id, 'scattered'); } catch (e) { console.warn(e); } }
    G.departuresTake(s.day, 'night');
    s.kcal = 0; s.health = 1; s.hydration = Math.max(s.hydration || 0, 80);
    return { roster: (v.roster || []).length };
  });
  await P.tap('[data-pl="sleep"]'); await P.page.waitForTimeout(7000); await P.sheets();
  const end = await P.page.evaluate(() => ({ over: !!Scattering.Game.over, body: document.body.innerText.replace(/\s+/g, ' ').slice(0, 900) }));
  ok('last bearer: the run ends', end.over, { old, body: end.body.slice(0, 200) });
  ok('last bearer: the end screen says how they died', /hunger|starv/i.test(end.body), end.body);
  const lin = await P.page.evaluate(() => Scattering.Game.lineage().map(e => ({ cause: e.cause || null, outcome: e.outcome || null })));
  ok('last bearer: one death is one lineage entry, with its cause', lin.length === 1 && /starv/i.test(lin[0].cause || ''), lin);
  ok('last bearer: the end screen counts one bearer', /Bearers: 1\b/.test(end.body), end.body);
  await P.shot('night-fall-last');
};
