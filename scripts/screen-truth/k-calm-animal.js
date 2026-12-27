'use strict';
// Calm on the hunt, by the animal's state (w12 2026-12-27) [needs-eyes].
// PREPARED: the bearer holds Animal Ken, on open grass with a deer four
// paces off; first frightened (watching, not hungry), then starving. The
// row is the play loop's own (fieldChoices.js calmMove); the touch runs
// Calm (abilityActions.js animal_ken.calm_beast, encounters.js encCalm).
const { SCENES } = require('../screen-truth-check');
const put = (G, o) => {
  const s = G.state.scholar;
  if (!G._calmAt) {
    const h = G.gardenHome ? G.gardenHome() : { x: 4, y: 4 };
    G._calmAt = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, y]) => ({ x: h.x + x, y: h.y + y })).find(t => G.tileAt(t.x, t.y) && !G.isSafeTile(t.x, t.y));
    const at = G._calmAt, real = G.genDetail;
    G.genDetail = function (x, y) { return x === at.x && y === at.y ? Array.from({ length: 9 }, () => Array(9).fill('grass')) : real.apply(this, arguments); };
    s.insideHaven = false; G.pendingEncounter = null; G.state.worldMonsters = []; G.syncMonsterAlias(); G.map.px = at.x; G.map.py = at.y; s.mx = 4; s.my = 7;
    s.abilities = s.abilities || [];
    if (G.isSkillLane && G.isSkillLane('animal_ken')) { const sid = G.abilitySkillId('animal_ken'); G.state.codex.skills = G.state.codex.skills || {}; G.state.codex.skills[sid] = { level: 1, learnedDay: s.day || 0, via: 'scene' }; }
    else if (!s.abilities.some(a => a.id === 'animal_ken')) s.abilities.push({ id: 'animal_ken', name: 'Animal Ken', level: 1, xp: 0 });
    G.encIdentifyAnimal('white_tailed_deer');
  }
  s.animal = Object.assign({ id: 'white_tailed_deer', mx: 4, my: 3, stamina: 3, edgeTurns: 0, wild: true, lastPX: 4, lastPY: 7 }, o);
  return { has: (G.activatableAbilities() || []).some(x => x.id === 'animal_ken.calm_beast') };
};
SCENES['k-calm-animal'] = async (P, ok) => {
  const fits = () => P.page.evaluate(() => ({ page: document.documentElement.scrollHeight, inner: innerHeight, wide: document.documentElement.scrollWidth <= innerWidth }));
  // In view: inside the viewport and every scrolling panel around it.
  const row = () => P.page.evaluate(() => {
    const e = [...document.querySelectorAll('[data-pl-fc="calm"]')].find(x => x.getClientRects().length); if (!e) return null;
    const b = e.getBoundingClientRect(); let top = 0, bottom = innerHeight;
    for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { if (/(auto|scroll|hidden)/.test(getComputedStyle(a).overflowY)) { const r = a.getBoundingClientRect(); top = Math.max(top, r.top); bottom = Math.min(bottom, r.bottom); } }
    return { text: e.innerText.replace(/\s+/g, ' '), disabled: e.disabled, inView: b.top >= top - 1 && b.bottom <= bottom + 1, panel: [Math.round(top), Math.round(bottom)], tall: Math.round(b.height), whole: [e, ...e.querySelectorAll('*')].every(x => x.scrollWidth <= x.clientWidth + 1) };
  });
  // Read down to it with real touch swipes, as a player would.
  const reveal = async () => { for (let i = 0; i < 12; i++) { const l = await row(); if (!l || l.inView) return; const mid = (l.panel[0] + l.panel[1]) / 2, span = Math.max(40, (l.panel[1] - l.panel[0]) * 0.5); await P.swipe(195, mid + span / 2, 195, mid - span / 2); } };
  const p0 = await P.prep(put, { aware: 0.7, pstate: 'wary', hunger: 50 });
  ok('prepared: the bearer holds Calm, a deer watching four paces off', p0.has, p0);
  await P.page.waitForSelector('[data-pl-fc="calm"]', { timeout: 8000 }).catch(() => {});
  await P.shot('calm-0-frightened');
  const r0 = await row(), f0 = await fits();
  ok('the hunt card offers Calm with its read: frightened, it settles', !!r0 && !r0.disabled && /Calm it/.test(r0.text) && /frightened/.test(r0.text) && /settles/.test(r0.text), r0);
  ok('the row is whole, on screen and big enough to touch', !!r0 && r0.whole && r0.inView && r0.tall >= 44, r0);
  ok('the screen fits the phone', f0.page <= f0.inner + 1 && f0.wide, f0);
  await P.tap('[data-pl-fc="calm"]'); await P.page.waitForTimeout(400);
  await P.shot('calm-1-settled');
  const after = await P.prep((G) => { const a = G.state.scholar.animal; return a ? { pstate: a.pstate, aware: a.aware } : null; });
  const said = await P.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  ok('one touch: the deer settles where it is, no longer watching you', !!after && after.pstate === 'graze' && after.aware <= 0.1, after);
  ok('and the screen says so', /drops its head to feed/.test(said), said.slice(0, 300));
  await P.prep(put, { aware: 0.7, pstate: 'wary', hunger: 85 });
  await P.page.waitForTimeout(300);
  // A blocked row sorts after the ones you can press: under More here.
  const top = await row();
  ok('starving: Calm is not among the rows you can press', !top || top.disabled, top);
  if (!top) await P.tap('*', 'More here');
  await P.page.waitForTimeout(300);
  await reveal();
  await P.shot('calm-2-starving');
  const r2 = await row();
  ok('starving: the row is there, blocked, saying why, on screen', !!r2 && r2.disabled && /too hungry/.test(r2.text) && r2.inView, r2);
  const f2 = await fits(); ok('the screen still fits the phone', f2.page <= f2.inner + 1 && f2.wide, f2);
  // One Calm row on the hunt card (w12 2026-12-27): the hunt row, with its
  // reason. The ability row (data-pl-sk, journeys.js placeSkillActions) had
  // been a second copy, 'Calm' beside 'Calm it'. Every row on the card, the
  // ones under More here too, is counted.
  const calms = await P.page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getClientRects().length).map(b => ({ fc: b.dataset.plFc || null, sk: b.dataset.plSk || null, label: ((b.querySelector('span') || b).innerText || '').trim() })).filter(b => /^Calm\b/.test(b.label) || b.sk === 'animal_ken.calm_beast'));
  ok('one Calm row on the hunt card: the hunt row "Calm it", no ability row beside it', calms.length === 1 && calms[0].fc === 'calm' && calms[0].label === 'Calm it', calms);
};
