'use strict';
// A villager's link idea, answered three ways on the phone (w10 2026-12-25,
// the lead's order). Real: the evening at Haven, the people line, a person,
// Talk, all by touch. PREPARED (labelled): one known village is made to think
// well of Haven, the pantry holds a feast, and the villager's link idea is
// staged and said into the open talk (the same line linkRaiseLine writes).
// Then the talk card must show the three answers with what each closes and
// costs, readable on one screen, and pressing "Meet them as equals" by touch
// must seal an understanding and take the feast from the pantry.
const { SCENES } = require('../screen-truth-check');

SCENES['link-two-ways'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  ok('the evening at Haven is up', await P.has('.pl-evening'));
  if (!(await P.has('[data-plh-person]'))) { await P.tap('[data-pl-line="people"]'); await P.sheets(); }
  // The longest name among those who speak the player's language fully (the
  // lead: all three answers must fit at 736 with the longest names).
  const vid = await P.page.evaluate(() => { const G = Scattering.Game; const els = [...document.querySelectorAll('[data-plh-person]')].filter(e => e.getClientRects().length && (G.commLevel(e.dataset.plhPerson) || {}).level === 'full'); els.sort((a, b) => String(G.displayName(b.dataset.plhPerson)).length - String(G.displayName(a.dataset.plhPerson)).length); return els[0] ? els[0].dataset.plhPerson : null; });
  ok('a person to talk with', !!vid, vid);
  await P.tap(`[data-plh-person="${vid}"]`); await P.sheets();
  await P.tap('[data-plh-do="talk"]'); await P.sheets();
  ok('the talk is open', await P.has('.pl-talk'));
  // PREPARED: a known village that thinks well of Haven, a feast in the pantry,
  // and the villager's link idea said into this talk.
  const prep = await P.prep((G, vid) => {
    const S = G.state;
    const ov = (S.otherVillages || []).find(o => o && !o.extinct && o.id !== 'haven');
    ov.generated = true; ov.opinion = 60;
    // The longest village name the game can give (every region's names).
    const names = [];
    const walk = o => { if (!o) return; if (Array.isArray(o)) o.forEach(walk); else if (typeof o === 'object') { for (const k of Object.keys(o)) { if (/villageNames|names$/i.test(k) && Array.isArray(o[k])) o[k].forEach(n => typeof n === 'string' && names.push(n)); else walk(o[k]); } } };
    try { walk(G.data && G.data.regions); } catch (e) {}
    (S.otherVillages || []).forEach(o => o && o.name && names.push(o.name));
    ov.name = names.sort((a, b) => b.length - a.length)[0] || ov.name;
    G.mshipState().allies = [];
    S.village.pantry = [{ name: 'Foraged food', kcalEach: 4000, units: 1 }];
    S.village.linkRaises = S.village.linkRaises || {};
    S.village.linkRaises[vid] = { villageId: ov.id, day: S.scholar.day };
    const c = G.convoGet(vid); c.linkRaiseSpoken = true;
    G.sayLine(vid, G.linkRaiseLine(vid));
    return { ov: ov.id, name: ov.name, ways: G.linkRaiseWays(vid), kcal: G.pantryKcal() };
  }, vid);
  ok('prepared: both ways are open', prep.ways.bind && prep.ways.equals, prep);
  const card = await P.page.evaluate(() => { const c = document.querySelector('.pl-talk'); const b = c ? c.getBoundingClientRect() : null; return { text: c ? c.innerText : '', bottom: b ? b.bottom : 0, replies: [...document.querySelectorAll('[data-plh-reply]')].filter(e => e.getClientRects().length).map(e => { const r = e.getBoundingClientRect(); return { id: e.dataset.plhReply, text: e.innerText, top: r.top, bottom: r.bottom }; }) }; });
  ok('the villager says they would bow, and that bound there is no understanding as equals', /They'd bow to Haven, and once they're bound to us there's no understanding with them as equals\./.test(card.text), card.text);
  ok('the villager says equals is open, with a feast', /Or we meet them as equals, with a feast\./.test(card.text), card.text);
  const ids = card.replies.map(r => r.id);
  ok('three answers on the first page: bind, equals, not now', ['link:accept', 'link:equals', 'link:decline'].every(x => ids.includes(x)), ids);
  const bind = card.replies.find(r => r.id === 'link:accept') || {}, eq = card.replies.find(r => r.id === 'link:equals') || {};
  ok('bind reads: they bow and pay tribute, never equals after', /Bind them to Haven/.test(bind.text) && /pay Haven tribute/.test(bind.text) && /Never equals after/.test(bind.text), bind.text);
  ok('equals reads: a feast, 1,500 kcal, no one bows, and no tribute', /Meet them as equals/.test(eq.text) && /1,500 kcal/.test(eq.text) && /No one bows/.test(eq.text) && /no tribute/.test(eq.text), eq.text);
  const no = card.replies.find(r => r.id === 'link:decline') || {};
  ok('not now reads: they can still be won over and met as equals later', /Not them\. Not now\./.test(no.text) && /We can still win them over and meet as equals later\./.test(no.text), no.text);
  ok('every answer is on the screen without scrolling', card.replies.every(r => r.top >= 0 && r.bottom <= P.page.viewportSize().height), card.replies);
  const foot = await P.page.evaluate(() => { const e = [...document.querySelectorAll('[data-plh="talk-end"]')].find(x => x.getClientRects().length); if (!e) return null; const b = e.getBoundingClientRect(); const at = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return { bottom: b.bottom, hit: !!at && (at === e || e.contains(at)) }; });
  ok('"End it" is on the screen and a touch there reaches it', !!foot && foot.hit && foot.bottom <= P.page.viewportSize().height, foot);
  ok('the longest names are in play', prep.name && prep.name.length >= 8, prep.name);
  await P.shot('link-two-ways-card');
  await P.tap('[data-plh-reply="link:equals"]'); await P.sheets();
  const after = await P.page.evaluate((ov) => { const G = Scattering.Game; return { allied: G.isAllied('haven', ov), linked: !!G.linkWith(ov), kcal: G.pantryKcal(), pending: !!G.pendingLinkRaise && !!Object.keys((G.state.village.linkRaises || {})).length, text: (document.querySelector('.pl-card') || {}).innerText || '' }; }, prep.ov);
  ok('pressed by touch: an understanding holds, and no link', after.allied && !after.linked, after);
  ok('the feast left the pantry (1,500 kcal)', Math.round(prep.kcal - after.kcal) === 1500, { before: prep.kcal, after: after.kcal });
  ok('the villager answers in their own words', /Equals, then/.test(after.text), after.text);
  await P.shot('link-two-ways-after');
};
