'use strict';
// The talk card's foot ("More replies (n/m)", "End it") clears the bottom
// bar (w10 2026-12-25: at 390x736 a long line and two-line replies put it
// half under "Set out again / Go to the fire"). PREPARED: a real talk opened
// by touch; then, labelled, the talk's state reads as a long line from them
// and five replies that wrap to two lines (as a staged link idea gives).
// The card pages fewer replies until its foot is clear, and "End it" is
// pressed by touch.
const { SCENES } = require('../screen-truth-check');
SCENES['t-talk-foot'] = async (P, ok) => {
  const ids = await P.prep(G => {
    const v = G.state.village;
    if (G.state.journey) G.journeyEnd();
    G.dayPart = 2;
    for (const k of ['pendingBeg', 'pendingFold', 'pendingRaidDefense', 'pendingPetition', 'pendingAidOffer']) G.state[k] = null;
    G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
    return { a: (G.havenPeople() || [])[0].vid };
  });
  await P.page.waitForTimeout(500);
  for (let i = 0; i < 6 && await P.has('.pl-ask'); i++) await P.tap('button', 'Not now');
  await P.tap('[data-pl-line="people"]');
  await P.tap(`[data-plh-person="${ids.a}"]`);
  await P.tap('[data-plh-do="talk"]');
  await P.prep((G, a) => {
    const real = G.havenTalkState.bind(G);
    const long = 'I keep thinking about the ridge folk. They have the water and we have the hands, and every winter we both go short because nobody will say it first. If you went to them, not as a beggar and not as a boss, just as somebody who keeps their word, I think they would listen. I would go with you. I would. And if they turned us away, at least we would know, and we could stop pretending the ridge is empty every time the barrels run low.';
    const choices = [
      { id: 'leave', label: '"I will think about it, and I will tell you before I go anywhere near the ridge."' },
      { id: 'leave', label: '"The ridge folk have never once kept a promise to us. Why now?"' },
      { id: 'leave', label: '"If we go, we go with food in our hands, not empty ones, and we go together."' },
      { id: 'leave', label: '(Leave it there for tonight)' },
      { id: 'leave', label: '(Say nothing)' },
    ];
    G.havenTalkState = vid => { const t = real(vid); return Object.assign({}, t, { active: true, said: [{ who: 'them', text: long }], last: [{ who: 'them', text: long }], choices }); };
    return true;
  }, ids.a);
  await P.page.waitForTimeout(600);
  const m = await P.page.evaluate(() => {
    const end = document.querySelector('[data-plh="talk-end"]'), bar = document.querySelector('.pf-foot, .pl-foot');
    if (!end || !bar) return { missing: true };
    const e = end.getBoundingClientRect(), b = bar.getBoundingClientRect();
    const at = document.elementFromPoint(e.x + e.width / 2, e.y + e.height / 2);
    return { endBottom: Math.round(e.bottom), barTop: Math.round(b.top), hit: !!at && (at === end || end.contains(at)), replies: document.querySelectorAll('[data-plh-reply]').length, more: (document.querySelector('[data-plh="reply-page"]') || {}).innerText || '' };
  });
  await P.shot('t-talk-foot');
  ok('"End it" sits above the bottom bar', !m.missing && m.endBottom <= m.barTop, m);
  ok('"End it" is what a touch on it reaches', !!m.hit, m);
  ok('every reply is still offered across the pages', /More replies \(1\/\d\)/.test(m.more) || m.replies === 5, m);
};
