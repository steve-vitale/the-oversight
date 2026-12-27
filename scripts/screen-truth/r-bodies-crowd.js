'use strict';
// R (w9 2026-12-26): a dead resident, a new camp's smoke and a beast on one
// ground ran the place past one phone screen (r-bodies: 797/736, 954/844
// with the longest first sight). The beast, its moves and the way out stay
// on the screen; the news folds to its heading, one tap away, its words
// unread until opened, and opened there it scrolls inside itself.
const { SCENES } = require('../screen-truth-check');
const look = (P) => P.page.evaluate(() => {
  const R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom) }; };
  const hit = (e) => { if (!e) return false; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (y < 0 || y >= innerHeight) return false; const h = document.elementFromPoint(x, y); return !!h && (h === e || e.contains(h)); };
  const news = document.querySelector('.pl-place .pl-news'), np = news && news.querySelector('p');
  const rows = [...document.querySelectorAll('.pl-place .pl-choices > button')];
  const home = [...document.querySelectorAll('.pl-place button')].find(b => /Head home/.test(b.textContent));
  return {
    page: document.documentElement.scrollHeight, inner: innerHeight,
    threat: !!document.querySelector('.pl-threat'), dead: (document.querySelector('.pl-dead') || {}).textContent || null, deadCut: (e => !e || e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)(document.querySelector('.pl-dead')),
    news: news ? { ...R(news), folded: news.classList.contains('fold'), text: news.textContent.replace(/\s+/g, ' ').trim(), scrolls: !!np && np.scrollHeight > np.clientHeight + 1, says: !!np && np.classList.contains('below') && /more below/.test(getComputedStyle(np, '::after').content), hit: hit(news) } : null,
    lead: rows.slice(0, 2).map(b => ({ t: b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30), sd: b.hasAttribute('data-pl-sd') || /data-pl-fc="(?!patch|work|look)/.test(b.outerHTML), hit: hit(b) })),
    home: home ? { hit: hit(home) } : null,
  };
});
async function round(P, ok, tag) {
  const L = await look(P);
  ok(`${tag}: one phone screen`, L.page <= L.inner + 1, { page: L.page, inner: L.inner });
  ok(`${tag}: the beast is shown`, L.threat);
  ok(`${tag}: its moves lead and are reached by touch`, L.lead.length > 0 && L.lead[0].sd && L.lead.every(r => r.hit), L.lead);
  ok(`${tag}: the way home is reached by touch`, !!L.home && L.home.hit, L.home);
  ok(`${tag}: who lies here is said, whole`, !!L.dead && / lies here, /.test(L.dead) && !L.deadCut, L.dead);
  await P.shot(`r-bodies-crowd-${tag}`);
  // Read whole when it fits (n-news-fold); folded only when it does not.
  if (L.news && !L.news.folded) { ok(`${tag}: the news fits whole, so it is shown whole`, L.page <= L.inner + 1, L.news); return false; }
  ok(`${tag}: the news waits as its heading: whose smoke and how many`, !!L.news && L.news.folded && /Smoke on the horizon/.test(L.news.text) && /\d+ people/.test(L.news.text) && L.news.hit, L.news);
  await P.tap('.pl-news');
  const O = await look(P);
  ok(`${tag}: one tap opens the news whole`, !!O.news && !O.news.folded && /people, \d+ days? in\./.test(O.news.text), O.news);
  ok(`${tag}: opened, the place still keeps one phone screen (the news scrolls inside itself if it must)`, O.page <= O.inner + 1, { page: O.page, inner: O.inner, scrolls: O.news && O.news.scrolls });
  ok(`${tag}: if it scrolls inside itself, it says there is more below`, !!O.news && (!O.news.scrolls || O.news.says), O.news);
  ok(`${tag}: opened, the beast's moves and the way home are still reached`, O.lead.length > 0 && O.lead.every(r => r.hit) && !!O.home && O.home.hit, { lead: O.lead, home: O.home });
  await P.shot(`r-bodies-crowd-${tag}-open`);
  await P.tap('.pl-news');
  ok(`${tag}: a second tap folds it again`, !!(await look(P)).news.folded);
  return true;
}
SCENES['r-bodies-crowd'] = async (P, ok) => {
  if (await P.has('[data-pl-kind="forage"]')) await P.tap('[data-pl-kind="forage"]');
  // PREPARED: a resident died on the day's first ground, told of at the fire.
  await P.prep((G) => {
    const ks = G.journeyKinds().find(x => x.id === 'forage'); const A = ks.plans[0].path[0];
    const ids = (G.state.village.roster || []).filter(id => id !== G.villagerId);
    const c = G.registerDeath({ kind: 'villager', villagerId: ids[0], name: G.displayName(ids[0]), cause: 'a Black Bear', node: { x: A.x, y: A.y }, mx: 5, my: 4 });
    G.placeTell('body', c.id, A.x, A.y, { who: G.displayName(ids[0]), by: ids[1] });
  });
  for (let i = 0; i < 4 && !(await P.has('.pl-route .pl-why')) && await P.has('[data-pl="other"]'); i++) await P.tap('[data-pl="other"]');
  await P.tap('[data-pl="setout"]'); await P.sheets();
  await P.page.waitForSelector('.pl-place', { timeout: 10000 }).catch(() => {});
  if (await P.has('.pl-decision .pl-choice')) { for (let i = 0; i < 3 && await P.has('.pl-decision .pl-choice'); i++) { await P.tap('.pl-decision .pl-choice'); await P.sheets(); } }
  ok('out at the place with the body', await P.has('.pl-dead'));
  // PREPARED when the walk did not see one: the game's own first-sight line,
  // and a beast on the place, not yet aware of the bearer, when none came.
  const set = await P.prep((G) => {
    let news = 'seen on the way';
    if (!(G.log || []).some(x => / — \d+ people, \d+ days? in\./.test(G.playLine(x)))) { const v = (G.state.otherVillages || [])[0]; G.say(`You see smoke on the horizon. ${v.name} — ${v.population} people, ${v.day} day${v.day === 1 ? '' : 's'} in. Survivors, by the look of it. They've been here the whole time.`); news = 'prepared'; }
    const s = G.state.scholar; let beast = 'came';
    if (!(G.standoffRead && (G.standoffRead() || {}).shown)) {
      const k = G.data.monsters.find(m => m.id === 'speedbump_turtle');
      s.animal = null;
      G.state.worldMonsters = (G.state.worldMonsters || []).concat([{ id: k.id, tx: G.map.px, ty: G.map.py, wave: k.wave, mx: (s.mx ?? 4) <= 4 ? 8 : 0, my: 1, size: k.size, hp: k.hp[0], maxHp: k.hp[0], stance: 'territorial', warned: false, noticed: false, fearTurns: 0, veteran: false, variant: null, lostSight: 0 }]);
      G.syncMonsterAlias(); beast = 'prepared';
    }
    beast += G.standoffRead && (G.standoffRead() || {}).shown ? ', shown' : ', NOT shown';
    return { news, beast };
  });
  ok('the news and a beast share the ground', !!set && /, shown$/.test(set.beast), set);
  await round(P, ok, 'crowd');
  // PREPARED: the longest first sight the camp voices can say.
  await P.prep((G) => {
    const e = (G.log || []).find(x => / — \d+ people, \d+ days? in\./.test(G.playLine(x)));
    e.text = "Straight lines. You had forgotten straight lines. Beds, and a scarecrow in somebody's good coat, and smoke behind it. Stonebridge — 23 people, 117 days in. Farmers, by the look of it. They know 14 plants — 9 new to you. They look lean — hungry, even. Food would talk here. You had been getting used to being the only ones.";
  });
  ok('the longest news does not fit beside them, and waits folded', await round(P, ok, 'longest'));
  // PREPARED: the beast goes, and the news is a short one. The room is back,
  // so the news opens whole by itself.
  await P.prep((G) => {
    G.state.worldMonsters = (G.state.worldMonsters || []).filter(m => !(m.tx === G.map.px && m.ty === G.map.py));
    if (G.syncMonsterAlias) G.syncMonsterAlias();
    G.state.scholar.animal = null;
    const e = (G.log || []).find(x => / — \d+ people, \d+ days? in\./.test(G.playLine(x)));
    e.text = 'You see smoke on the horizon. Stonebridge — 23 people, 117 days in.';
  });
  const Q = await look(P);
  ok('room back: the news opens whole by itself, and the place fits', !Q.threat && !!Q.news && !Q.news.folded && /117 days in/.test(Q.news.text) && Q.page <= Q.inner + 1, { news: Q.news, page: Q.page, inner: Q.inner });
};
