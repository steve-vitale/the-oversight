'use strict';
// N (w9 2026-12-25): a news card ("Smoke on the horizon") above an opened
// "More here" list left the list about two rows tall; the stay and forage
// rows past its edge were clipped by the list, and a touch at their centre
// landed on the blank pad (it read as a covered button). Opening the list now
// folds the card to its heading; the heading opens it again. On arrival the
// news is read whole once, without a tap, unless whole it runs the page over.
const { SCENES } = require('../screen-truth-check');
// Every visible button of the place: its box, the scroll box it sits in, and
// what a touch at its centre would land on.
const layout = (P) => P.page.evaluate(() => {
  const R = (e) => { const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) }; };
  const news = document.querySelector('.pl-news');
  const list = document.querySelector('.pl-place .pl-choices');
  const box = list ? R(list) : null;
  const btns = [...document.querySelectorAll('.pl-place button')].filter(b => b.getClientRects().length && !b.closest('.pl-sheet')).map(b => {
    const r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const hit = cy >= 0 && cy < innerHeight ? document.elementFromPoint(cx, cy) : null;
    const inList = !!list && list.contains(b);
    return { t: b.textContent.replace(/\s+/g, ' ').trim().slice(0, 40), fc: b.dataset.plFc || null, field: b.classList.contains('pl-field'), inList, ...R(b), hit: !!hit && (hit === b || b.contains(hit)), on: hit ? String(hit.className || hit.tagName) : null };
  });
  const np = news ? news.querySelector('p') : null;
  return {
    inner: innerHeight, page: document.documentElement.scrollHeight,
    news: news ? { ...R(news), text: news.textContent.replace(/\s+/g, ' ').trim(), folded: news.classList.contains('fold'), cut: !!np && np.scrollHeight > np.clientHeight + 1 } : null,
    list: box, scroll: list ? { top: list.scrollTop, h: list.scrollHeight, c: list.clientHeight } : null, btns,
    below: !!list && list.classList.contains('below') && /more below/.test(getComputedStyle(list, '::after').content),
  };
});
// A row is whole when its box lies inside the list's box and the page's.
const whole = (b, L) => !!b && b.top >= L.list.top - 1 && b.bottom <= L.list.bottom + 1 && b.bottom <= L.inner && b.hit;
// The stay and the first forage row: the place's first field row (its
// green), and the first row that forages.
const stay = (L) => L.btns.find(b => b.inList && /^work:/.test(b.fc || ''));
const forage = (L) => L.btns.find(b => b.inList && /^patch:/.test(b.fc || ''));
// Every button a person can see is either reached by a touch at its centre
// or cut by its own list's edge, never under something else.
const noneCovered = (L) => L.btns.filter(b => b.bottom > 0 && b.top < L.inner).every(b => b.hit || (b.inList && (b.bottom > L.list.bottom || b.top < L.list.top)));
// More of the list below its edge is said, by the list itself ("more
// below"): a row cut to a sliver there said nothing.
const cutShows = (L) => L.scroll.h <= L.scroll.c + 2 || L.below;

async function round(P, ok, tag, strict) {
  let L = await layout(P);
  ok(`${tag}: the news card is up on arrival`, !!L.news && /Smoke on the horizon/.test(L.news.text), L.news);
  if (!L.news) return;
  // Whole on arrival, or folded to its heading only because whole it would
  // run the page over (the crowded place, accepted 2026-12-26): opened by
  // one tap it says every word, and the page then has no room for it.
  if (strict) ok(`${tag}: it fits, so on arrival it reads whole without a tap`, !L.news.folded && !L.news.cut, L.news);
  else if (L.news.folded) {
    await P.tap('.pl-news');
    const O = await layout(P);
    ok(`${tag}: folded on arrival only for room: one tap opens every word, and whole it runs the page over`, !!O.news && !O.news.folded && O.news.text.length > L.news.text.length && (O.page > O.inner + 1 || O.news.cut), { arrive: L.news, opened: O.news, page: O.page, inner: O.inner });
    await P.tap('.pl-news');
    L = await layout(P);
    ok(`${tag}: a second tap folds it again`, !!L.news && L.news.folded, L.news);
  } else ok(`${tag}: on arrival the news reads whole without a tap`, !L.news.cut, L.news);
  ok(`${tag}: on arrival the place fits the phone screen`, L.page <= L.inner + 1, { page: L.page, inner: L.inner });
  ok(`${tag}: on arrival every visible button is reached by a touch at its centre`, L.btns.filter(b => b.bottom > 0 && b.top < L.inner).every(b => b.hit), L.btns);
  await P.shot(`n-news-fold-${tag}-arrive`);
  ok(`${tag}: More here is offered`, await P.has('button', 'More here'));
  await P.tap('button', 'More here');
  L = await layout(P);
  const head = L.news ? L.news.text : '';
  ok(`${tag}: opening the list folds the card to its heading`, !!L.news && L.news.folded && L.news.bottom - L.news.top <= 48, L.news);
  ok(`${tag}: the heading alone says what the news is (whose smoke, how many)`, /Smoke on the horizon/.test(head) && /\d+ people/.test(head), head);
  const s = stay(L), f = forage(L);
  ok(`${tag}: the stay is whole and reached by touch at its centre, no swipe`, L.scroll.top === 0 && whole(s, L), { s, list: L.list, scroll: L.scroll });
  ok(`${tag}: the first forage row is whole and reached by touch at its centre, no swipe`, L.scroll.top === 0 && whole(f, L), { f, list: L.list });
  ok(`${tag}: no visible button is covered; each is reached or cut by its own list's edge`, noneCovered(L), L.btns);
  ok(`${tag}: the list says there is more below its edge`, cutShows(L), { list: L.list, scroll: L.scroll, below: L.below, cut: L.btns.filter(b => b.inList && b.bottom > L.list.bottom + 1).map(b => [b.t, b.top]) });
  await P.shot(`n-news-fold-${tag}-more`);
  // The heading opens the news again, and folds it again.
  if (L.news && L.news.folded) {
    await P.tap('.pl-news');
    const O = await layout(P);
    ok(`${tag}: a tap on the heading opens the news again`, !!O.news && !O.news.folded && O.news.text.length > head.length, O.news);
    await P.tap('.pl-news');
    const F = await layout(P);
    ok(`${tag}: a second tap folds it`, !!F.news && F.news.folded, F.news);
  }
  await P.tap('button', 'Fewer');
}

SCENES['n-news-fold'] = async (P, ok) => {
  await P.tap('[data-pl="setout"]'); await P.sheets();
  await P.page.waitForSelector('.pl-place', { timeout: 10000 }).catch(() => {});
  ok('out at a place', await P.has('.pl-place'));
  // A camp first seen on the way out is not in every world's first walk:
  // PREPARED when it is not, the line the game says (game.js
  // checkVillageProximity), about this world's nearest camp.
  const sight = await P.prep((G) => {
    if ((G.log || []).some(x => / — \d+ people, \d+ days? in\./.test(G.playLine(x)))) return 'seen on the way';
    const v = (G.state.otherVillages || [])[0];
    if (!v) return null;
    G.say(`You see smoke on the horizon. ${v.name} — ${v.population} people, ${v.day} day${v.day === 1 ? '' : 's'} in. Survivors, by the look of it. They've been here the whole time.`);
    return 'prepared';
  });
  ok('a camp is first seen here', !!sight, sight);
  // PREPARED: quiet ground. A beast that came with the walk would crowd the
  // place, and a crowded place folds the news for room (r-bodies-crowd);
  // this scene is the news alone, and then with a squirrel (below).
  await P.prep((G) => {
    G.state.worldMonsters = (G.state.worldMonsters || []).filter(m => !(m.tx === G.map.px && m.ty === G.map.py));
    if (G.syncMonsterAlias) G.syncMonsterAlias();
    G.state.scholar.animal = null; G.state.strangerNear = null; G.pendingEncounter = null;
  });
  await round(P, ok, 'smoke');
  // PREPARED: a first sight of middle length (the longest one's first six
  // sentences). On the pinned dice it fits whole at 736 and 844 only because
  // the arriving scene gives up height; it must read whole, untapped.
  const mid = await P.prep((G) => {
    const e = (G.log || []).find(x => / — \d+ people, \d+ days? in\./.test(G.playLine(x)));
    if (!e) return null;
    const vs = Object.values(G.state.villages || {}).concat(G.state.otherVillages || []).filter(v => v && v.name);
    const name = vs.map(v => v.name).sort((a, b) => b.length - a.length)[0] || 'Somebody Else';
    const text = "Straight lines. You had forgotten straight lines. Beds, and a scarecrow in somebody's good coat, and smoke behind it. "
      + `${name} — 23 people, 117 days in. Farmers, by the look of it. They know 14 plants — 9 new to you.`;
    for (const k of ['text', 'msg', 'message']) if (typeof e[k] === 'string') e[k] = text;
    return G.playLine(e);
  });
  ok('the middle first sight is prepared', !!mid && /9 new to you\.$/.test(mid), mid);
  await round(P, ok, 'middle', true);
  // PREPARED: the longest first sight the camp voices can say, about the
  // longest-named camp of this world: the longest opening, every fact
  // (plants known, new ones, lean) and the longest closing.
  const long = await P.prep((G) => {
    const e = (G.log || []).find(x => / — \d+ people, \d+ days? in\./.test(G.playLine(x)));
    if (!e) return null;
    const vs = Object.values(G.state.villages || {}).concat(G.state.otherVillages || []).filter(v => v && v.name);
    const name = vs.map(v => v.name).sort((a, b) => b.length - a.length)[0] || 'Somebody Else';
    const text = "Straight lines. You had forgotten straight lines. Beds, and a scarecrow in somebody's good coat, and smoke behind it. "
      + `${name} — 23 people, 117 days in. Farmers, by the look of it. They know 14 plants — 9 new to you. They look lean — hungry, even. Food would talk here. `
      + 'You had been getting used to being the only ones.';
    for (const k of ['text', 'msg', 'message']) if (typeof e[k] === 'string') e[k] = text;
    return G.playLine(e);
  });
  ok('the longest first sight is prepared', !!long && /117 days in/.test(long), long);
  await round(P, ok, 'longest');
  // PREPARED: a squirrel on the place, unaware, seven paces off (as one
  // was in a pilot run): its moves lead the list, and the stay and the
  // first patch must still be whole once the list is opened.
  const beast = await P.prep((G) => {
    const s = G.state.scholar, cfg = G.encPreyCfg('gray_squirrel');
    if (!cfg) return null;
    s.animal = { id: 'gray_squirrel', mx: (s.mx ?? 4) <= 4 ? 8 : 0, my: 1, aware: 0, hunger: 20, stamina: cfg.stamina, pstate: 'graze', edgeTurns: 0, wild: true, lastPX: s.mx, lastPY: s.my, apprDist: 7 };
    return s.animal.id;
  });
  ok('a squirrel is prepared on the place', beast === 'gray_squirrel', beast);
  const lead = await P.page.evaluate(() => [...document.querySelectorAll('.pl-place button')].slice(0, 6).map(b => b.outerHTML.slice(0, 90)));
  ok('its moves lead the list', /data-pl-sd|data-pl-fc="(?!patch|work|look)/.test(lead.find(h => /pl-choice/.test(h)) || ''), lead);
  await round(P, ok, 'beast');
  await P.prep((G) => { G.state.scholar.animal = null; });
  // The game's largest text setting, with the longest card.
  await P.prep((G) => { G.setLargeText(true); });
  await round(P, ok, 'large');
  await P.prep((G) => { G.setLargeText(false); });
};
