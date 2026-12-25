'use strict';
// Who will stand and who will run, said where you choose who comes
// (standOrRun.js, w15 2026-12-25). PREPARED: somebody you know well who runs;
// first they wait to walk out with you, then you talk to them at Haven.
const { SCENES } = require('../screen-truth-check.js');
const setUp = (G) => {
  const s = G.state.scholar, v = G.state.village;
  // The longest name here, for the tightest fit.
  const who = v.roster.filter(x => x !== G.villagerId).sort((a, b) => G.displayName(b).length - G.displayName(a).length)[0];
  G.state.systemArrived = true; G.state.systemAnimationShown = true; v.partyUnlocked = s.codexUnlocked = true; G.hasDiscovered = () => true;
  const real = G.npcTemper; G.npcTemper = function (id) { return id === who ? 'cautious' : real.apply(this, arguments); };
  for (const id of v.roster) if (id !== G.villagerId) v.trust[id] = 60;
  s.day = Math.max(5, s.day); G.dayPart = 0;
  const f = G.convoBuildFavor(who, { kind: 'forage_help', urgency: 2 });
  G.convoStoreFavor(f); G.convoFavorCommit(who, f); s.day += 1; G.dayPart = 0; G.invalidateDetail && G.invalidateDetail();
  return { who, name: G.displayName(who), word: G.standWord(who), waits: G.dawnMeetings().length };
};
const line = (P, sel, word) => P.page.evaluate(([q, w]) => {
  const el = [...document.querySelectorAll(q)].filter(e => e.getClientRects().length).find(e => e.textContent.includes(w));
  if (!el) return null;
  const r = el.getBoundingClientRect(), top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
  return { text: el.textContent.trim(), whole: el.scrollWidth <= el.clientWidth + 1 && r.top >= 0 && r.bottom <= innerHeight && el.contains(top), page: document.documentElement.scrollHeight <= innerHeight + 1, tall: document.documentElement.scrollHeight - innerHeight, by: (el.closest('button') || {}).textContent || '' };
}, [sel, word]);
SCENES['stand-or-run'] = async (P, ok) => {
  const w = await P.prep(setUp); await P.sheets();
  ok('somebody you know, who runs, is waiting to walk out with you', !!w.word && w.waits === 1, w);
  if (!(await P.has('.pl-who')) && await P.has('[data-pl-kind="forage"]')) { await P.tap('[data-pl-kind="forage"]'); await P.sheets(); }
  const out = await line(P, '.pl-who', w.word);
  await P.shot('stand-or-run-1-plan');
  ok('the plan says it before you set out, whole and on one screen', !!out && out.whole && out.page, out);
  // A hunt with a full party, every one of them with a word.
  const co = await P.prep((G, id) => {
    const v = G.state.village; v.favorLedger = {};
    const rest = v.roster.filter(x => x !== G.villagerId && x !== id).slice(0, G.partyCap() - 1), real = G.npcTemper;
    G.npcTemper = function (x) { return rest.includes(x) ? 'bold' : real.apply(this, arguments); };
    v.party = [id, ...rest]; return G.companyWords();
  }, w.who);
  await P.tap('[data-pl-kind="hunt"]'); await P.sheets();
  const hunt = []; for (const c of co) hunt.push(await line(P, '.pl-who', c.word));
  const foot = await P.page.evaluate(() => { const b = document.querySelector('[data-pl="stay"]').getBoundingClientRect(); return b.bottom <= innerHeight && b.top >= 0; });
  await P.shot('stand-or-run-3-hunt');
  ok('the hunt says it of everyone with you, one who runs first, all on one screen', co.length >= 3 && co[0].vid === w.who && hunt.every(h => h && h.whole && h.page) && foot, { co, hunt, foot });
  // The fullest card: a killer known on the way as well. Both are read whole,
  // nothing on the card lies over anything else, and the map can still be read.
  await P.prep((G) => { G._risk = G.placeRisk; G.placeRisk = function () { return Object.assign({}, G._risk.apply(this, arguments), { level: 'high', say: 'the Jaguar that killed Gina' }); }; });
  const full = await P.page.evaluate(() => {
    const seen = e => { const r = e.getBoundingClientRect(), top = document.elementFromPoint(r.x + 8, r.y + r.height / 2); return e.scrollWidth <= e.clientWidth + 1 && r.top >= 0 && r.bottom <= innerHeight && !!top && (e === top || e.contains(top)); };
    const all = q => [...document.querySelectorAll(q)].filter(e => e.getClientRects().length), dots = all('.pl-map-svg')[0].getBoundingClientRect();
    return { why: all('.pl-why').map(e => [e.textContent, seen(e)]), who: all('.pl-who').map(e => [e.textContent, seen(e)]), kinds: all('[data-pl-kind]').map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.height), seen(e)]; }), out: seen(all('[data-pl="setout"]')[0]), stay: seen(all('[data-pl="stay"]')[0]), map: [Math.round(dots.width), Math.round(dots.height)], over: document.documentElement.scrollHeight - innerHeight };
  });
  await P.shot('stand-or-run-4-full');
  ok('with a killer known on the way too, every line is whole, every button is there to press and it is one screen', full.why.length === 1 && full.why[0][1] && full.who.length === co.length && full.who.every(x => x[1]) && full.kinds.every(k => k[0] >= 44 && k[1]) && full.out && full.stay && full.over <= 1, full);
  console.log('   map ' + full.map.join('x') + ', over ' + full.over);
  await P.prep((G) => { G.placeRisk = G._risk; });
  await P.prep((G) => { G.state.village.party = []; });
  // The walk is off the table, or it is all they talk about.
  await P.prep((G) => { G.state.village.favorLedger = {}; });
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  if (!(await P.has('[data-plh-person]'))) { await P.tap('[data-pl-line="people"]'); await P.sheets(); }
  for (let i = 0; i < 6 && !(await P.has(`[data-plh-person="${w.who}"]`)); i++) { if (!(await P.has('[data-plh="page"]'))) break; await P.tap('[data-plh="page"]'); }
  await P.tap(`[data-plh-person="${w.who}"]`); await P.sheets();
  await P.tap('[data-plh-do="talk"]'); await P.sheets();
  const invite = '[data-plh-reply="invite_party"]';
  const bring = async (sel) => { for (let i = 0; i < 6 && !(await P.has(sel)); i++) { if (!(await P.has('[data-plh="reply-page"]'))) break; await P.tap('[data-plh="reply-page"]'); } };
  // They may have something of their own to say first: answer until it is done.
  for (let turn = 0; turn < 6; turn++) {
    const ids = await P.page.evaluate(id => Scattering.Game.havenTalkState(id).choices.map(c => c.id), w.who);
    if (ids.includes('invite_party')) break;
    const id = ids.find(x => x === 'deflect_q' || /subject|else/.test(x)) || ids.find(x => x !== 'leave');
    if (!id) break;
    await bring(`[data-plh-reply="${id}"]`); await P.tap(`[data-plh-reply="${id}"]`); await P.sheets();
  }
  await bring(invite);
  const ask = await line(P, invite + ' small', w.word);
  await P.shot('stand-or-run-2-ask');
  ok('and so does the reply that asks them along', !!ask && ask.whole && ask.page, ask || await P.page.evaluate(() => (document.querySelector('.pl-card') || document.body).innerText.slice(0, 900)));
  const others = await P.page.evaluate(() => [...document.querySelectorAll('[data-plh-reply]:not([data-plh-reply="invite_party"]) small')].length);
  ok('and no other reply', others === 0, others);
};
