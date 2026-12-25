'use strict';
// R (w9 2026-12-24, from w8's 79906 and 79915: six bearers in a row walked
// back to the ground where the cat killed the last, and the phone said only
// "Risk high" there, the same as for a beast merely sighted). The dawn row
// and the place title now give the reason in a few words, as the one who
// heard it knows it, on one line.
const { SCENES } = require('../screen-truth-check');
const oneLine = (sel) => (P) => P.page.evaluate((s) => { const e = [...document.querySelectorAll(s)].find(x => x.getClientRects().length); if (!e) return null; const r = e.getBoundingClientRect(); return { text: e.textContent.replace(/\s+/g, ' ').trim(), sw: e.scrollWidth, cw: e.clientWidth, h: r.height, right: r.right, page: document.documentElement.scrollHeight, inner: innerHeight }; }, sel);
SCENES['r-risk-reason'] = async (P, ok) => {
  ok('first light is up', await P.has('[data-pl="setout"]'));
  const kind = (await P.has('[data-pl-kind="hunt"]')) ? 'hunt' : 'forage';
  await P.tap(`[data-pl-kind="${kind}"]`);
  ok('before anything is known, no reason line', !(await P.has('.pl-route .pl-why')));
  // PREPARED: the last bearer's body was brought home from the day's first
  // ground (the account recoverBearer leaves: who, bearer, cause), and a
  // villager told of something seen on the second.
  const at = await P.prep((G, k) => {
    const ks = G.journeyKinds().find(x => x.id === k); const A = ks.plans[0].target, B = ks.plans[1] && ks.plans[1].target;
    G.placeTell('body', 'corpse_truth', A.x, A.y, { who: 'Gina Adams', bearer: true, cause: 'the Jaguar' });
    const v = (G.state.village.roster || []).find(id => id !== G.villagerId);
    if (B) G.placeTell('met', 'hollow_shrike', B.x, B.y, { by: v });
    return { A, B, teller: v && G.placeLoreWho ? G.placeLoreWho(v) : null, mon: G.monsterDisplayName ? G.monsterDisplayName('hollow_shrike') : null };
  }, kind);
  const d1 = await oneLine('.pl-route .pl-why')(P);
  ok('the dawn row says what killed the last bearer there', !!d1 && /^Risk high · The Jaguar that killed Gina$/.test(d1.text), d1);
  ok('on one line, nothing cut, Set out still on screen', !!d1 && d1.sw <= d1.cw + 1 && d1.h <= 20 && d1.right <= 390 && d1.page <= d1.inner + 1, d1);
  await P.shot('r-risk-reason-dawn');
  if (at.B && await P.has('[data-pl="other"]')) {
    await P.tap('[data-pl="other"]');
    const d2 = await oneLine('.pl-route .pl-why')(P);
    ok('a beast only seen reads as seen, and by whom it was told', !!d2 && /^Risk some · /.test(d2.text) && / saw .* here$/.test(d2.text) && !/killed/.test(d2.text), { d2, at });
    ok('that line fits too', !!d2 && d2.sw <= d2.cw + 1 && d2.h <= 20, d2);
    await P.shot('r-risk-reason-seen');
  } else ok('scene: a second ground to compare', false, at);
  // Out for the day (forage: the ways read above stay as they are), and at
  // the first stop the place title says it there.
  if (await P.has('[data-pl-kind="forage"]')) await P.tap('[data-pl-kind="forage"]');
  await P.tap('[data-pl="setout"]'); await P.sheets();
  await P.page.waitForSelector('.pl-place', { timeout: 10000 }).catch(() => {});
  const where = await P.page.evaluate(() => [...document.querySelectorAll('.pl > *')].map(e => e.className).join(' | ') + ' :: ' + (document.querySelector('.pl') || document.body).textContent.replace(/\s+/g, ' ').slice(0, 300));
  if (!(await P.has('.pl-place'))) await P.shot('r-risk-reason-notplace');
  ok('out at a place', await P.has('.pl-place'), where);
  await P.prep((G) => { G.placeTell('body', 'corpse_here', G.map.px, G.map.py, { who: 'Ivy Moss', bearer: true, cause: 'the Amur Tiger' }); });
  const t1 = await oneLine('.pl-title .pl-why')(P);
  ok('the place title gives the reason, on one line', !!t1 && /^Risk high · The Amur Tiger that killed Ivy$/.test(t1.text) && t1.sw <= t1.cw + 1 && t1.h <= 20, t1);
  await P.shot('r-risk-reason-place');
};
