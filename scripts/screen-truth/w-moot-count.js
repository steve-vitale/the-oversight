'use strict';
// Calling a moot is a decision with a cost, so the choice says first how many
// are here now, how many said they would be back by dark, which accused is out, and how
// many it takes to bind anyone (w16, the lead's call, 2026-12-24). The talk is a real one at the evening fire.
const { SCENES } = require('../screen-truth-check');
// Turn the talk to the choice: more replies on the card, more things to say,
// another subject, or an answer to what they asked first. False when this person has no page with it.
const find = async (P) => {
  for (let i = 0; i < 14; i++) {
    if (await P.has('[data-plh-reply^="betrayal:moot:"]')) return true;
    const page = await P.page.evaluate(() => { const b = document.querySelector('[data-plh="reply-page"]'); const m = b && /\((\d+)\/(\d+)\)/.exec(b.textContent); return m && +m[1] < +m[2]; });
    if (page) { await P.tap('[data-plh="reply-page"]'); continue; }
    const id = await P.page.evaluate(() => { const c = Scattering.Game.havenPeople().map(p => Scattering.Game.havenTalkState(p.vid)).find(t => t.active); const x = c && (c.choices.find(y => y.id === 'menu:more') || c.choices.find(y => y.id === 'dlg:subject') || c.choices.find(y => /^ans:/.test(y.id))); return x && x.id; });
    if (!id) return false;
    for (let k = 0; k < 6 && !(await P.has(`[data-plh-reply="${id}"]`)); k++) await P.tap('[data-plh="reply-page"]');
    await P.tap(`[data-plh-reply="${id}"]`); await P.sheets();
  }
  return false;
};
const line = (P) => P.page.evaluate(() => { const b = document.querySelector('[data-plh-reply^="betrayal:moot:"]'), r = b.getBoundingClientRect(), n = b.querySelector('small'); return { label: b.textContent, note: n && n.textContent, fits: r.top >= 0 && r.bottom <= innerHeight && b.scrollWidth <= b.clientWidth + 1 }; });

const scene = (few) => async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  ok('the evening at Haven is up', await P.has('.pl-evening'));
  // PREPARED: an open theft case between two of Haven's people and, for the
  // second scene, the accused and all but two of the others out on trips. The
  // accused and two more said at the door they would be back late tonight.
  const target = await P.prep((G, few) => {
    const v = G.state.village, ids = v.roster.filter(i => i !== G.villagerId), hx = v.px ?? 4, hy = v.py ?? 4, day = G.state.scholar.day;
    G.state.challengeQueue = [];
    G.betrayalState().cases = [{ id: 'scene1', day, status: 'open', charge: 'theft', accuser: ids[1], target: ids[1], accused: [ids[0]], belief: {}, evidence: [], inconsistencies: [], bribes: [], exposedBribes: [], foundBribes: [], playerRole: 'juror' }];
    for (const i of ids) { delete v.away[i]; G.npcSetNode(i, hx, hy); (v.health = v.health || {})[i] = 100; }
    if (few) for (const i of ids.slice(3)) { v.away[i] = { nx: hx + 1, ny: hy, purpose: 'forage', sinceDay: day, sincePart: 1, duration: 9 }; G.npcSetNode(i, hx + 1, hy); }
    if (few) for (const i of [ids[0], ...ids.slice(3, 5)]) { v.away[i] = v.away[i] || { nx: hx + 1, ny: hy, purpose: 'forage', sinceDay: day, sincePart: 1, duration: 9 }; G.npcSetNode(i, hx + 1, hy); v.away[i].saidBack = day * 4 + 3; }
    return ids[1];
  }, few);
  // the one it was done to: the theft is on their mind
  if (!(await P.has('[data-plh-person]'))) await P.tap('[data-pl-line="people"]');
  for (let i = 0; i < 6 && !(await P.has(`[data-plh-person="${target}"]`)) && await P.has('[data-plh="page"]'); i++) await P.tap('[data-plh="page"]');
  await P.tap(`[data-plh-person="${target}"]`); await P.sheets();
  await P.tap('[data-plh-do="talk"]'); await P.sheets();
  const there = await find(P);
  ok('the talk offers the moot', there);
  const l = await line(P), m = /^(\d+) of (\d+) are here now, you included\.(.*?) It takes (\d+) to bind anyone\.( With fewer it settles nothing, and comes up again in a few days\.)? The moot takes (.*), and whoever sits gives up that work\.$/.exec(l.note || '');
  ok(few ? 'it says how many are here, who said they would be back, and how many it takes' : 'it says how many are here and how many it takes, and nobody is due', m && (few ? /^ Two more are due back late tonight\. (.+) is out, due back late tonight\. You haven't seen anyone tell them\. Until somebody has, the moot waits\. If they know, they're judged without being there\. They still count, which makes (\d+)\.$/.test(m[3]) && +/makes (\d+)/.exec(m[3])[1] === +m[1] + 1 : m[3] === '') && (+m[1] < +m[4]) === few, l);
  ok('it says what the moot costs, and who the theft was from', m && m[6] === 'a couple of hours' && !!m[5] === few && /^Call a moot over the theft from /.test(l.label), l);
  ok('the whole choice is on the screen', l.fits, l);
  await P.shot(few ? 'moot-too-few' : 'moot-enough');
  const read = () => P.page.evaluate(() => ({ screen: document.body.innerText, trial: !!Scattering.Game.getCase('scene1').trial, ticks: Scattering.Game.state.scholar.dayTicks, day: Scattering.Game.state.scholar.day }));
  if (few) {
    // nobody has told the one who is out: it waits, and the one you say it to says so
    const was = await read(); await P.tap('[data-plh-reply^="betrayal:moot:"]'); await P.sheets(); const now = await read();
    ok('they have not been told: nobody sits on it, the talk says why, and no time goes', !now.trial && now.day === was.day && now.ticks === was.ticks && /hasn't been told\. Nobody's going to sit on someone who doesn't know they're named\./.test(now.screen.replace(/\s+/g, ' ')), now);
    await P.shot('moot-untold');
    // PREPARED: they had heard, out of your sight, before they left
    await P.prep((G) => { const c = G.getCase('scene1'); c.told = { [c.accused[0]]: { at: 0, by: c.target, seen: false, stays: true } }; });
    ok('the talk still offers it', await find(P));
  }
  await P.tap('[data-plh-reply^="betrayal:moot:"]'); await P.sheets();
  const q = await P.page.evaluate(() => { const G = Scattering.Game, c = G.getCase('scene1'); return c.trial && G.mootQuorum(c); });
  ok('pressed, it is called, and that many are counted', !!q && !!m && q.here === +m[1] && q.present === +m[1] + (few ? 1 : 0) && q.living === +m[2] && q.quorum === !few, { q, note: l.note });
  const roll = await P.page.evaluate(() => (Scattering.Game.log || []).map(x => String(x.text || x.t || x)).filter(t => /At the fire: /.test(t)).pop());
  ok(few ? 'the count says who was there, that the accused was judged without being there, and who was missing' : 'the count says who was there', !!roll && /^.*At the fire: you/.test(roll) && /Missing: /.test(roll) === few && /judged without being there, and still counted/.test(roll) === few, roll);
  await P.shot(few ? 'moot-too-few-called' : 'moot-enough-called');
};
SCENES['moot-enough'] = scene(false);
SCENES['moot-too-few'] = scene(true);
