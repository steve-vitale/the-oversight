'use strict';
// A moot over someone who has left Haven for good (C29, Steve's pick in the
// question UI, 2026-12-28, of the lead's option: it can be held, honestly; the
// moot says they are gone, and its ending fits that). The talk is a real one
// at the evening fire. PREPARED: an open theft case whose accused has walked
// away for good (off the roster), the room's belief against them.
const { SCENES } = require('../screen-truth-check');
// Turn the talk to the choice by touch: answer what they asked, open more
// things to say or another subject, or page the replies. (w-moot-count's
// own walk stops on a talk that opens with a question on two pages.)
const trail = [];
const find = async (P, want) => {
  want = want || 'betrayal:moot:';
  for (let i = 0; i < 16; i++) {
    trail.push(await P.page.evaluate(() => [...document.querySelectorAll('[data-plh-reply], [data-plh]')].filter(b => b.getClientRects().length).map(b => b.getAttribute('data-plh-reply') || b.getAttribute('data-plh')).join(',')));
    if (await P.has(`[data-plh-reply^="${want}"]`)) return true;
    const id = await P.page.evaluate(() => { const bs = [...document.querySelectorAll('[data-plh-reply]')].filter(b => b.getClientRects().length).map(b => b.getAttribute('data-plh-reply')); return bs.find(x => /^ans:/.test(x)) || bs.find(x => x === 'menu:more') || bs.find(x => x === 'dlg:subject') || null; });
    if (id) { await P.tap(`[data-plh-reply="${id}"]`); await P.sheets(); continue; }
    if (await P.has('[data-plh="reply-page"]')) { await P.tap('[data-plh="reply-page"]'); continue; }
    // the person is still speaking: the replies come when they finish
    await P.page.waitForSelector('[data-plh-reply], [data-plh="reply-page"]', { timeout: 4000 }).catch(() => {});
  }
  return false;
};
const line = (P) => P.page.evaluate(() => { const b = document.querySelector('[data-plh-reply^="betrayal:moot:"]'), r = b.getBoundingClientRect(), n = b.querySelector('small'); return { label: b.textContent, note: n && n.textContent, fits: r.top >= 0 && r.bottom <= innerHeight && b.scrollWidth <= b.clientWidth + 1 }; });

SCENES['moot-gone'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  const st = await P.prep((G) => {
    const v = G.state.village, ids = v.roster.filter(i => i !== G.villagerId), hx = v.px ?? 4, hy = v.py ?? 4, day = G.state.scholar.day;
    G.state.challengeQueue = [];
    const belief = {}; for (const i of ids) belief[i] = -40;
    G.betrayalState().cases = [{ id: 'scene1', day, status: 'open', charge: 'theft', accuser: ids[1], target: ids[1], accused: [ids[0]], belief, evidence: [], inconsistencies: [], bribes: [], exposedBribes: [], foundBribes: [], playerRole: 'juror' }];
    for (const i of ids) { delete v.away[i]; G.npcSetNode(i, hx, hy); (v.health = v.health || {})[i] = 100; }
    const name = G.capFirst(G.disp(ids[0]));
    v.roster = v.roster.filter(i => i !== ids[0]);
    return { target: ids[1], name };
  });
  if (!(await P.has('[data-plh-person]'))) await P.tap('[data-pl-line="people"]');
  for (let i = 0; i < 6 && !(await P.has(`[data-plh-person="${st.target}"]`)) && await P.has('[data-plh="page"]'); i++) await P.tap('[data-plh="page"]');
  await P.tap(`[data-plh-person="${st.target}"]`); await P.sheets();
  await P.tap('[data-plh-do="talk"]'); await P.sheets();
  ok('the talk offers the moot', await find(P), trail);
  const l = await line(P);
  ok('the choice says the accused has left for good and is not counted', (l.note || '').startsWith(`${st.name} has left Haven for good: the fire can still try them, but they won't hear it and aren't counted.`), l);
  ok('the whole choice is on the screen', l.fits, l);
  await P.shot('moot-gone-choice');
  await P.tap('[data-plh-reply^="betrayal:moot:"]'); await P.sheets();
  const said = await P.page.evaluate(() => (Scattering.Game.log || []).map(x => String(x.text || x.t || x)).join('\n'));
  ok('called, the moot says it sits over an empty place', said.includes(`${st.name} is gone from Haven. The moot sits over an empty place at the fire.`), said.slice(-800));
  await P.shot('moot-gone-called');
  // Your vote, by touch, as the talk asks for it; then what was said.
  ok('the talk asks for your vote', await find(P, 'betrayal:vote_guilty:'), trail);
  await P.tap('[data-plh-reply^="betrayal:vote_guilty:"]'); await P.sheets();
  const res = await P.page.evaluate(() => Scattering.Game.getCase('scene1').resolution);
  // The moot's words are Haven's news, not the talk's: end the talk and read the evening's news, opened.
  await P.page.waitForSelector('[data-plh="talk-end"]', { timeout: 6000 }).catch(() => {});
  await P.tap('[data-plh="talk-end"]'); await P.sheets();
  const more = await P.page.evaluate(() => { const b = [...document.querySelectorAll('button, [data-pl]')].find(x => x.getClientRects().length && /^more/.test(x.textContent.trim())); if (b) b.setAttribute('data-mg', 'more'); return !!b; });
  if (more) { await P.tap('[data-mg="more"]'); await P.sheets(); }
  const screen = await P.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  await P.shot('moot-gone-ended');
  ok('the ending fits: on screen, already gone and not to come back in; nobody is told to take what they can carry', res === 'exile' && /already gone\. If they come back, they don't come in/.test(screen) && !/take what you can carry/i.test(screen), { res, screen: screen.slice(0, 1500) });
  ok('and your vote: they won\'t hear it', screen.includes(`${st.name} is gone, and won't hear it.`), screen.slice(0, 1500));
};
