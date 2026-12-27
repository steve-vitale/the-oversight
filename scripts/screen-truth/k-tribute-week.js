'use strict';
// The week's tribute is one card (w8 2026-12-25; tributeWeek.js): pay, one
// other answer, pay nothing and part, each priced in
// Haven's nights or people before the press; the master's answer is not on
// it. PREPARED: Haven bowed to Eichenau, a steady-led fire, with 16,000 kcal
// on the shelf at 8,000 a night, its first accord already answered. Then real taps: the evening, the tribute's line, Send
// word to ask for time (under 3 nights, so nobody leaves Haven; w8 2026-12-25). Then the last evening of the week, Go to the fire and Sleep:
// the wagons come, and the morning says what the master answered.
const { SCENES } = require('../screen-truth-check');
// k-tribute-crowded (the lead's ask, 2026-12-25): the same week, but the
// last night's stores are spoiled, so several residents sicken in the same
// night the wagons come: the famine this card is for. The master's answer
// must still be offered at first light, and the sickness is one line.
// covered(): the lines of the morning that a banner with words stands over
// (the contest banner stood over "Said overnight" at 390x844; w8
// 2026-12-26, the lead). An effect without words (a flash) does not count.
const covered = (P) => P.page.evaluate(() => {
  const fx = [...document.querySelectorAll('.drama-overlay > *, .drama-screen > *')]
    .filter(e => /[A-Za-z]{2}/.test(e.textContent || '') && getComputedStyle(e).display !== 'none')
    .map(e => ({ r: e.getBoundingClientRect(), t: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 40) })).filter(o => o.r.width > 40 && o.r.height > 40);
  const txt = [...document.querySelectorAll('.pl-cast-line, .pl-text, .pl-line, .pl-choice, .pl-eyebrow, .pl-title')]
    .filter(e => /\S/.test(e.textContent || '')).map(e => ({ r: e.getBoundingClientRect(), t: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 50) }))
    .filter(o => o.r.width > 0 && o.r.height > 0 && o.r.bottom > 0 && o.r.top < innerHeight);
  const hits = [];
  for (const f of fx) for (const o of txt) if (f.r.left < o.r.right && f.r.right > o.r.left && f.r.top < o.r.bottom && f.r.bottom > o.r.top) hits.push(f.t + ' over: ' + o.t);
  return hits;
});
const run = async (P, ok, crowded) => {
  const tag = crowded ? 'k-tribute-crowded' : 'k-tribute-week';
  const st = await P.prep((G) => {
    const s = G.state.scholar, v = G.state.village;
    s.day = 14;
    const ov = { id: 'vm', name: 'Eichenau', population: 10, day: 1, pantryKcal: 60000, opinion: 10, generated: true, roster: [] };
    G.state.otherVillages = (G.state.otherVillages || []).filter(o => o.id !== 'vm').concat([ov]);
    const m = G.mshipState(); m.loaned = null;
    const l = G._formLink('vm', { asSubordinate: true, tributeKcalPerWeek: 5000 }, null);
    G.ensureFaces(ov).leaderTemper = 'steady';
    l.trust = 45;
    G.state.pendingAccord = null; // the first accord was answered a week ago
    m.lastLinkWeek = 3; // and the week before this one is already settled
    s.day = 21;
    v.pantry = []; G.stockPantry(16000, 'scene stores', { pieceKcal: 500 });
    v.burnHistory = [8000];
    return { id: l.id, card: G.tributeWeekCard(l), asks: G.havenAsks().map(a => a.id) };
  });
  ok('prepared: the week is due and the card is first', st.asks[0] === 'tributeweek:' + st.id, st.asks);
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  // The evening fire lists what Haven is waiting on as lines; the tribute's
  // line opens its card with every answer and Not now.
  await P.tap(`[data-pl-line="ask:tributeweek:${st.id}"]`); await P.sheets();
  const sel = `[data-ask="tributeweek:${st.id}"]`;
  const card = await P.page.evaluate((sel) => {
    const c = document.querySelector(sel); if (!c) return null;
    const r = c.getBoundingClientRect();
    return { text: c.textContent.replace(/\s+/g, ' ').trim(), btns: [...c.querySelectorAll('[data-plh-ask]')].map(b => ({ c: b.dataset.c, text: b.textContent.replace(/\s+/g, ' ').trim(), bottom: b.getBoundingClientRect().bottom })), bottom: r.bottom, inner: innerHeight };
  }, sel);
  ok('the evening shows the tribute card', !!card, card);
  ok('it says what is due and when the wagons come', !!card && /Eichenau's tribute is due this week: 5,000 kcal\. Their wagons come at the week's end\./.test(card.text), card && card.text);
  ok('four answers: pay, ask for time, pay nothing, part', !!card && card.btns.map(b => b.c).join(',') === 'pay,time,refuse,part', card && card.btns);
  ok('pay says what it leaves, in the header\'s nights', !!card && /Haven has food for 2 nights/.test((card.btns.find(b => b.c === 'pay') || {}).text || ''), card && card.btns);
  ok('ask for time says word goes, nobody leaves and Haven keeps its food', !!card && /Send word with .* to ask for time/.test((card.btns.find(b => b.c === 'time') || {}).text || '') && /Nobody leaves Haven; it keeps its food while it asks/.test((card.btns.find(b => b.c === 'time') || {}).text || ''), card && card.btns);
  ok('pay nothing says what Haven keeps', !!card && /Haven keeps its 2 nights of food/.test((card.btns.find(b => b.c === 'refuse') || {}).text || ''), card && card.btns);
  ok('part says what it leaves', !!card && /Pay part: 2,500 kcal/.test((card.btns.find(b => b.c === 'part') || {}).text || '') && /Haven has food for 2 nights/.test((card.btns.find(b => b.c === 'part') || {}).text || ''), card && card.btns);
  ok('nothing on the card says how the master will answer', !!card && !/steady|turn round|waits|written down/i.test(card.text), card && card.text);
  ok('the answers are on screen without scrolling', !!card && card.btns.every(b => b.bottom <= card.inner), card);
  await P.shot(tag + '-card');
  await P.tap(`[data-plh-ask="tributeweek:${st.id}"][data-c="time"]`); await P.sheets();
  const after = await P.prep((G) => { const m = G.mshipState(); const l = G.hierarchyState().find(x => x.primary === 'vm' && x.status === 'active'); return { loaned: m.loaned, ans: l && l.weekAnswer, asks: G.havenAsks().map(a => a.id) }; });
  ok('touched, word goes to Eichenau and nobody leaves', !after.loaned && after.ans && after.ans.how === 'time' && after.ans.word === true, after);
  ok('and the card is gone for the week', !after.asks.includes('tributeweek:' + st.id), after.asks);
  const said1 = await P.page.evaluate(() => document.body.innerText);
  ok('the screen says word went and nobody left', /sends word to Eichenau asking for time/.test(said1) && /Nobody leaves/.test(said1), said1.slice(0, 400));
  await P.shot(tag + '-sent');
  // The week's end by touch. The weekly tick runs on the first night of the
  // next week (hierarchy.js linkTick settles the week that ended). PREPARED:
  // day 28 (nobody was away); then Stay, Go to the fire and Sleep. The
  // wagons come. The week's stores are laid in fresh again (a week-old
  // scene stock spoils, and five sick residents would rightly outrank the
  // master's answer at first light).
  // CROWDED: the stores on the shelf are a week old and spoiled (meat), so
  // the night's meals sicken several people at once.
  await P.prep((G, crowded) => { G.state.scholar.day = 28; const m = G.mshipState(); m.loaned = null; const v = G.state.village; v.pantry = []; G.stockPantry(16000, 'scene stores', { pieceKcal: 500 }); }, crowded);
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  await P.tap('[data-pl="fire"]'); await P.sheets();
  ok('the night is up', await P.has('[data-pl="sleep"]'));
  // CROWDED, PREPARED for the night's meals: when the meals begin, the
  // shelf holds only week-old spoiled stores (meat) and what each keeper
  // kept for themself is gone, so the meals sicken several people at once.
  // Laid in as the meals begin (a one-shot wrap of villageEats), because
  // stores laid in at dawn or at the fire were eaten round: a hunt or a
  // trip brought fresh meat home that night in one run in four. The night
  // is drawn from a fixed seed, so who fasts is the same every run.
  if (crowded) await P.prep((G) => { const e0 = G.villageEats; G.villageEats = function () { G.villageEats = e0; const v = G.state.village; v.pantry = []; v.ownStores = {}; G.stockPantry(16000, 'old stores', { pieceKcal: 500, foodKind: 'meat' }); for (const p of v.pantry) p.spoilDay = 20; v.sick = {}; let x = 81; Math.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; return e0.apply(this, arguments); }; });
  await P.tap('[data-pl="sleep"]'); await P.sheets();
  const cov1 = await covered(P);
  ok('first light: no banner stands over the morning\'s words', cov1.length === 0, cov1);
  const end = await P.prep((G) => { const l = G.hierarchyState().find(x => x.primary === 'vm'); return { day: G.state.scholar.day, settle: l.lastSettle, trust: l.trust, log: (G.log || []).slice(-200).map(e => String(e && e.text || e)).filter(t => /Eichenau/.test(t)), miss: (G._miss || []).filter(x => /Eichenau/.test(x.text)).map(x => ({ t: x.text.slice(0, 60), seen: x.seen, listed: x.listed, dropped: x.dropped, day: x.day, w: G.missWeight(x.text) })) }; });
  ok('slept, the week ends and the master answers: time given, owed, no trust lost', end.day === 29 && end.settle && end.settle.week === 3 && end.settle.deferred && end.settle.arrears === 5000 && end.trust === 45, end);
  const fit = await P.page.evaluate(() => ({ page: document.documentElement.scrollHeight, inner: innerHeight }));
  ok('the morning fits one screen', fit.page <= fit.inner + 1, fit);
  // The night's news is the morning's strip; tapped, its list opens (a list
  // opened on purpose may scroll).
  if (await P.has('[data-pl="dawn-cast"]')) { await P.tap('[data-pl="dawn-cast"]'); await P.sheets(); }
  const cov2 = await covered(P);
  ok('the night\'s list open: no banner stands over its lines', cov2.length === 0, cov2);
  const said2 = await P.page.evaluate(() => document.body.innerText);
  const at = said2.indexOf('Eichenau');
  if (crowded) {
    const spoiled = await P.page.evaluate(() => [...document.querySelectorAll('.pl-cast-line')].map(e => e.textContent).filter(t => /spoiled stores/.test(t)));
    const why = (spoiled.length === 1 && /of them ate/.test(spoiled[0])) ? null : await P.prep((G) => ({ sick: Object.keys((G.state.village || {}).sick || {}).length, log: (G.log || []).slice(-300).map(e => String(e && e.text || e)).filter(t => /spoiled|Nothing fresh|pot|catch|brings? in/i.test(t)).slice(-12).map(t => t.slice(0, 90)), pantry: ((G.state.village || {}).pantry || []).map(p => (p.name || p.plantId) + ':' + (p.units || 1) + (G.isSpoiled && G.isSpoiled(p) ? ':spoiled' : '')).slice(0, 12), roster: ((G.state.village || {}).roster || []).length, away: Object.keys((G.state.village || {}).away || {}).length, ate: (G.state.village || {}).lastMeals || null, rhythm: ((G.state.village || {}).roster || []).map(id => G.mealRhythm ? G.mealRhythm(id) : null), pot: ((G.state.village || {}).roster || []).map(id => { try { return G.sharesThePot(G.getPerson(id), ((G.state.village || {}).trust || {})[id]); } catch (e) { return 'e'; } }) }));
    if (why) console.log('[k-tribute-crowded why] ' + JSON.stringify(why));
    ok('the night was crowded: the spoiled stores sickened several, told as one line', spoiled.length === 1 && /of them ate from the spoiled stores: .+ and /.test(spoiled[0]), { spoiled, why });
  }
  ok('the morning\'s list says what Eichenau answered', /Eichenau hears Haven out and gives it time|Eichenau's wagons see Haven's shelves and turn round/.test(said2), at >= 0 ? said2.slice(Math.max(0, at - 100), at + 200) : said2.slice(0, 300));
  await P.page.evaluate(() => { const e = [...document.querySelectorAll('.pl-cast-line')].find(p => /Eichenau/.test(p.textContent)); if (e) e.scrollIntoView({ block: 'center' }); });
  const cov3 = await covered(P);
  ok('the master\'s answer in view: no banner stands over the lines', cov3.length === 0, cov3);
  // The banner was not lost: it docked where nothing was to read and stood there (lastAnnounce.stood: up 1.5 s), or it still waits for such a place.
  // SETTLE (w8 2026-12-27, the flake chased): a banner pushed off by a
  // screen change docks again 700 ms later, so this read can fall on one a
  // few frames old: up, not yet stood, not waiting. Wait while a banner is
  // up and has not stood (at most 3.5 s), then read.
  await P.page.evaluate(async () => {
    const D = globalThis.Scattering.Drama;
    const up = () => [...document.querySelectorAll('.drama-overlay > *')].some(e => /CONTEST INCOMING/.test(e.textContent));
    for (let i = 0; i < 35 && up() && !(D.lastAnnounce && D.lastAnnounce.stood); i++) await new Promise(r => setTimeout(r, 100));
  });
  const ann = await P.page.evaluate(() => { const D = globalThis.Scattering && globalThis.Scattering.Drama; return D ? { waits: D._announceWait ? D._announceWait.name : null, last: D.lastAnnounce || null, misplaced: D.announceMisplaced || 0 } : null; });
  ok('the contest banner never came up over words', !!ann && ann.misplaced === 0, ann);
  // Nothing outlives the banner (the lead, 2026-12-26): with no banner on
  // screen, no guard (observer, frame loop, scroll listener) is running, and
  // the half-second wait poll ends at announceWaitMs. PREPARED: a probe
  // announcement with the wait cut to 1.5 s and no clear place anywhere
  // (announcePlace stubbed to null), so it must wait; after 4 s the poll
  // has given up and nothing of it is left.
  const gone = await P.page.evaluate(async () => {
    const D = globalThis.Scattering.Drama, keep = D.announceWaitMs;
    const banner = () => [...document.querySelectorAll('.drama-overlay > *')].some(e => /CONTEST INCOMING/.test(e.textContent));
    for (let i = 0; i < 40 && banner(); i++) await new Promise(r => setTimeout(r, 100));
    // a guard's frame loop ends on the frame after its banner goes: let it (at most 1 s)
    for (let i = 0; i < 20 && !banner() && (D._announceGuards || 0) > 0; i++) await new Promise(r => setTimeout(r, 50));
    const before = { banner: banner(), guards: D._announceGuards || 0 };
    const place = D.announcePlace;
    D.announceWaitMs = 1500; D.announcePlace = () => null; D.contestAnnounce('Probe', 0);
    const during = { banner: banner(), waits: !!D._announceWait, guards: D._announceGuards || 0 };
    await new Promise(r => setTimeout(r, 4000));
    const after = { banner: banner(), waits: !!D._announceWait, guards: D._announceGuards || 0 };
    D.announceWaitMs = keep; D.announcePlace = place;
    return { before, during, after };
  });
  ok('no banner up, no observer or frame loop left running', !gone.before.banner && gone.before.guards === 0, gone);
  ok('a probe with no clear place waits, then after 4 s its poll has given up: no poll, no observer, no frame loop', !gone.during.banner && gone.during.waits && !gone.after.banner && !gone.after.waits && gone.after.guards === 0, gone);
  ok('the contest banner stood over no words long enough to read, or still waits for a place', !!ann && (ann.waits === 'Sweet Tooth' || (ann.last && ann.last.name === 'Sweet Tooth' && ann.last.stood === true)), ann);
  await P.shot(tag + '-answered');
};
SCENES['k-tribute-week'] = (P, ok) => run(P, ok, false);
SCENES['k-tribute-crowded'] = (P, ok) => run(P, ok, true);
