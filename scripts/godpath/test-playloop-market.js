'use strict';
// NAME YOUR PRICE IN THE PLAY LOOP (ledger godhood, C13). The classic view
// opens a market card from the ability bar (app.js renderMarketInline): name
// an item or let the market choose a weapon, read the price without spending,
// confirm. The play loop's place row called activateAbility with no item, so
// a Market God holding the best weapon was refused ("Name a real item"), and
// one without it was handed the market's pick with no price shown. Now:
// - the place row opens the market screen (playloop-market.js) while the
//   market can be called, even when the default pick has nothing to bring;
// - the screen lists familiar items and the market's own pick; checking a
//   price spends nothing;
// - Confirm runs journeys placeSkillDo with the item, through
//   activateAbility('god.name_price', itemId), and charges exactly the quote;
// - terms that changed after the quote are shown again, never charged;
// - controls: the row without the item still refuses; a bearer who is not
//   the Market God gets no row.
const K = require('./lib'), T = K.reporter('playloop-market');
const fs = require('fs'), path = require('path'), vm = require('vm');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const s = G.state.scholar;
  const fresh = () => {
    s.health = 100; s.kcal = 9000; s.day = Math.max(s.day || 1, 2);
    s.equipped = { ranged: { itemId: 'searcaster' } }; s.inventory = [{ itemId: 'tin_cup', units: 1 }]; s.prepStash = [];
    s.godhood = { active: ['market_god'], recognized: { market_god: 2 }, marketDebt: 0 };
  };
  fresh();
  const row = () => G.placeSkillActions().find(a => a.id === 'god.name_price');
  const a = row();
  T.ok('setup: holding the best weapon, the market has no default pick but takes a named item', !!a && a.available === false && a.choice === true, a);
  let before = JSON.stringify(G.state);
  const r0 = G.placeSkillDo('god.name_price');
  T.ok('control: the row pressed without an item is refused, nothing spent', r0.ok === false && JSON.stringify(G.state) === before, r0);

  const el = () => ({ classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } }, style: {}, dataset: {}, appendChild() {}, querySelector: () => null, querySelectorAll: () => [], setAttribute() {}, addEventListener() {} });
  const had = [globalThis.document, globalThis.window, globalThis.localStorage];
  try {
    globalThis.document = { body: el(), head: el(), createElement: el, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {} };
    globalThis.window = globalThis.window || globalThis;
    globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
    const root = K.ROOT || path.resolve(__dirname, '..', '..');
    for (const f of ['playloop.js', 'playloop-market.js']) vm.runInThisContext(fs.readFileSync(path.join(root, 'src', 'js', f), 'utf8'), { filename: f });
    const PL = globalThis.Scattering.PlayLoop, MK = globalThis.Scattering.PlayLoopMarket;
    const h = G.gardenHome ? G.gardenHome() : { x: 4, y: 4 };
    const t = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, y]) => ({ x: h.x + x, y: h.y + y })).find(p => G.tileAt(p.x, p.y) && !G.isSafeTile(p.x, p.y));
    s.insideHaven = false; G.map.px = t.x; G.map.py = t.y; PL.ui.up = s.day;
    const draw = () => { const r = el(); r.innerHTML = ''; const m = PL.render(r, G.status()); return { m, html: r.innerHTML.replace(/&amp;/g, '&').replace(/&quot;/g, '"') }; };
    let d = draw();
    const btn = (/<button[^>]*data-pl-mk="open"[^>]*>/.exec(d.html) || [''])[0];
    T.ok('the place offers Name Your Price as a ready row that opens the market', d.m === 'place' && !!btn && !/disabled/.test(btn) && !/data-pl-sk="god\.name_price"/.test(d.html), btn || d.html.slice(0, 300));

    before = JSON.stringify(G.state);
    MK.open();
    d = draw();
    T.ok('opened, the market screen asks: the market\'s pick, familiar items, a name field, Back', /Name Your Price/.test(d.html) && /data-pl-mk="auto"/.test(d.html) && /data-pl-mk-item="[^"]*[Cc]up[^"]*"/.test(d.html) && /id="pl-mk-name"/.test(d.html) && /data-pl-mk="close"/.test(d.html), d.html.slice(0, 500));
    const qa = MK.quote(null);
    T.ok('the market\'s own pick says it has no better weapon to bring', qa.ok === false && /No better weapon/.test(MK.ui.result || ''), MK.ui.result);
    const q = MK.quote('Bark armor');
    d = draw();
    T.ok('checking a price shows the whole quote and spends nothing', q.ok && JSON.stringify(G.state) === before && new RegExp(`${q.totalKcal} kcal in all: ${q.barterKcal} barter and ${q.activationKcal} to call`).test(d.html) && /data-pl-mk="confirm"/.test(d.html), d.html.slice(0, 600));

    s.godhood.marketDebt = 1;
    const changed = MK.confirm();
    T.ok('terms that changed since the quote are shown again, never charged', changed.ok === false && /terms changed/.test(MK.ui.result) && !s.inventory.some(x => x.itemId === 'bark_armor') && MK.ui.quote && MK.ui.quote.totalKcal === q.totalKcal, MK.ui.result);
    const k0 = s.kcal, q2 = MK.ui.quote;
    const done = MK.confirm();
    T.ok('Confirm delivers the named item through the godverbs path and charges exactly the quote', done && done.ok && s.inventory.some(x => x.itemId === 'bark_armor') && k0 - s.kcal === q2.totalKcal && (s.godhood.capstoneUsed || {}).namePrice === true, { done, spent: k0 - s.kcal, q: q2.totalKcal });
    T.ok('the screen closes back to the place with what was delivered', !MK.takes() && /Delivered: Bark armor/i.test(MK.ui.result), MK.ui.result);
    PL.ui.more = true; // a waiting row is under More here
    d = draw();
    const btn2 = (/<button[^>]*data-pl-mk="open"[^>]*>[\s\S]*?<\/button>/.exec(d.html) || [''])[0];
    T.ok('today\'s wish spent, the row waits and says why', /disabled/.test(btn2) && /once a day/i.test(btn2), [btn2, JSON.stringify(row())]);

    fresh();
    s.godhood = { active: [], recognized: {} };
    d = draw();
    T.ok('control: no Market God, no market row', !/data-pl-mk="open"/.test(d.html) && !row(), (row() || {}).id);
  } catch (e) { T.ok('ran', false, e.stack); }
  finally { [globalThis.document, globalThis.window, globalThis.localStorage] = had; }
  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
