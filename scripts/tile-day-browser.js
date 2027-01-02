#!/usr/bin/env node
// tile-day-browser.js: one day on the tile board (docs/GAME-FORMAT.md) at a
// phone, driven only by trusted CDP touch through the real game
// (scripts/lib/phone-touch.js serves the checkout on a loopback port and
// stops it at the end). The prepared scene is labelled in the trace: a new
// run through genRoster/newGame/depart, saved and Continued by touch. After
// that it only taps; the page is read (never written) to choose where to tap.
// Screenshots, log.json (state and the thumb row at every stage) and
// rects.json (the boxes of what each stage shows, for annotation) go to
// --out, never into the repo.
//   PLAYWRIGHT=<pkg> node scripts/tile-day-browser.js --out <dir> [--seed 4242] [--height 844] [--winter]
// --winter (early stakes, 2027-01-01): the prepared scene also moves the
// run's day to 8 days before the landing's first lean day and lets the
// dawn's own lean warning be said (villagePressure.js pressureDaily), so
// the stores line can show the winter the bearer now knows of.
'use strict';
const path = require('path'), fs = require('fs');
const P = require('./lib/phone-touch');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', path.join(require('os').tmpdir(), 'tile-day')));
const HEIGHT = Number(arg('height', '844'));
const log = [], taps = [], rects = {};
// What the screen shows: the thumb row, the home line, the card, the fire, the board.
const READ = () => {
  const G = Scattering.Game, s = G.state.scholar, q = (sel) => document.querySelector(sel);
  const box = (el) => { if (!el || !el.offsetParent) return null; const r = el.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; };
  return {
    t: s.dayTicks, part: G.dayPart, day: s.day, map: [G.map.px, G.map.py], me: [s.mx, s.my], inside: !!s.insideHaven,
    animal: s.animal && s.animal.id, hp: Math.round(s.health || 0), kcal: Math.round(s.kcal), hyd: Math.round(s.hydration), kg: Math.round(G.packWeight() * 10) / 10,
    td: Scattering.ui.tdState(), msg: (q('.ord-narration') || {}).innerText,
    row: [...document.querySelectorAll('.phone-primary-actions > *')].filter(b => b.offsetParent).map(b => (b.tagName === 'BUTTON' ? '' : '[text] ') + b.innerText.replace(/\s+/g, ' ').trim() + (b.disabled ? ' [disabled]' : '')),
    food: (q('.statc-food') || {}).innerText, paid: ((s.dayDrain || {}).kcal) || 0, paidHyd: ((s.dayDrain || {}).hyd) || 0,
    winter: (q('[data-winter]') || {}).innerText || null,
    home: (q('[data-home-line] .home-text') || {}).innerText, card: (q('.td-card') || {}).innerText, fire: (q('.td-fire') || {}).innerText, sheet: (q('.td-sheet') || {}).innerText,
    boxes: { winter: box(q('[data-winter]')), food: box(q('.statc-food')), board: box(q('.ord-gridwrap')), row: box(q('.phone-primary-actions')), home: box(q('[data-home-line]')), band: box(q('[data-worldinset]')), msg: box(q('.ord-narration')), card: box(q('.td-card')), fire: box(q('.td-fire')), sheet: box(q('.td-sheet')), world: box(q('.td-world')), target: box(q('.cell.td-target')), picked: box(q('.td-wt.td-picked')),
      btns: [...document.querySelectorAll('.phone-primary-actions > button, .td-btns > button')].filter(b => b.offsetParent).map(b => ({ text: b.innerText.replace(/\s+/g, ' ').trim(), box: box(b) })),
      fireBits: ['.td-fire-ring', '.td-fire-out', '.td-fire-haul', '.td-fire-ask'].map(s2 => box(q(s2))) },
    page: document.documentElement.scrollHeight,
    // The fire shows all of itself, down to what is asked (nothing cut off by its box).
    fireFits: (() => { const f = q('.td-fire'); if (!f || !f.offsetParent) return null; const fb = f.getBoundingClientRect(); return [...f.children].every(c => c.getBoundingClientRect().bottom <= fb.bottom + 0.5); })(),
    // What is cut off: the card's title, the thumb buttons' small lines.
    clipped: [...document.querySelectorAll('.td-head b, .phone-primary-actions > button small, .phone-primary-actions > button')].filter(e => e.offsetParent && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)).map(e => e.innerText.replace(/\s+/g, ' ').trim().slice(0, 60)),
    passedCell: !!q('.cell.td-passed .td-passed-tag'), passedTile: document.querySelectorAll('[data-wt-passed], .wi-cell.wi-passed').length,
    haulFirst: !!q('[data-haul-first]'), firstPackRow: (() => { const h = q('[data-haul-first]'); const n = h && h.nextElementSibling; return n ? n.innerText.replace(/\s+/g, ' ').slice(0, 60) : null; })(),
    out: [...document.querySelectorAll('[data-fire-out]')].map(e => e.innerText.replace(/\s+/g, ' ').trim()),
    fireBack: (q('[data-fire-back]') || {}).innerText || null, withYours: (q('[data-fire-with-yours]') || {}).innerText || null,
    // Creatures on the board drawn only by an emoji many phones lack (Unicode
    // 13 and later: the beaver's kin, bison, goose, elk and moose).
    noSprite: [...document.querySelectorAll('.ord-gridwrap [data-ent^="creature:"]')].filter(e => e.offsetParent && !e.querySelector('svg') && [...e.innerText].some(ch => { const c = ch.codePointAt(0); return c === 0x1F9A3 || c === 0x1F9A4 || (c >= 0x1F9AB && c <= 0x1F9AD) || c >= 0x1FA74; })).map(e => e.dataset.ent),
    // Where each thumb button sits (blind study 2027-01-02: each place holds one kind of thing).
    places: [...document.querySelectorAll('.phone-primary-actions:not(.td-cardrow):not(.reply-actions):not(.td-rowmode) > button')].filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(), w = b.parentElement.getBoundingClientRect(); return { col: Math.min(3, 1 + Math.floor(((r.left + r.width / 2) - w.left) / (w.width / 3))), kind: b.dataset.tdHome != null ? 'home' : b.dataset.tdOn != null ? 'on' : b.dataset.tdLead != null ? 'lead' : b.dataset.fieldPanel === 'actions' ? 'more' : b.dataset.tdSleep != null ? 'sleep' : b.dataset.tdSort != null ? 'sort' : 'other', text: b.innerText.replace(/\s+/g, ' ').trim().slice(0, 40) }; }),
    sortRows: [...document.querySelectorAll('.td-sort-row')].filter(e => e.offsetParent).map(e => ({ shown: [...e.children].filter(c => c.tagName === 'BUTTON' && c.offsetParent).map(c => c.innerText.trim()), more: !!e.querySelector('details.td-sort-more > summary') })),
  };
};
(async () => {
  const run = await P.open({ out: OUT, seed: Number(arg('seed', '4242')) });
  await run.session(HEIGHT, 'day', async H => {
    let n = 0, QUICK = false, PRE = '', cineScrolls = 0;
    // A pick the game puts in front of you (an ability the land left in you):
    // read it (shot) and take the first card, then go on with what was next.
    const picks = async () => {
      for (let i = 0; i < 4 && await H.has('[data-sheetpick="0"]'); i++) {
        const was = QUICK; QUICK = false; await stage('a-pick-offered'); QUICK = was;
        taps.push({ sel: '[data-sheetpick="0"]', why: 'the first card offered' }); await H.tap('[data-sheetpick="0"]'); await H.page.waitForTimeout(600);
        for (let j = 0; j < 3 && await H.has('[data-sheetpick="0"]') && await H.has('.lu-full'); j++) break;
        await H.sheets();
      }
    };
    const tap = async (sel, why) => { await picks(); taps.push({ sel, why }); await H.tap(sel); };
    const stage = async (what) => {
      const r = await H.page.evaluate(READ); n++;
      const label = PRE + String(n).padStart(2, '0') + '-' + what.replace(/\W+/g, '-');
      log.push(Object.assign({ stage: label, taps: taps.length }, r)); rects[label] = r.boxes;
      console.log(label, JSON.stringify({ t: r.t, part: r.part, map: r.map, row: r.row, td: r.td }));
      if (!QUICK) await H.shot(label);
      H.check(label + ': one phone screen, no page scroll', r.page <= HEIGHT + 1, r.page);
      if (r.noSprite.length) H.check(label + ': every creature on the board is drawn as a creature', false, r.noSprite);
      // EACH PLACE HOLDS ONE KIND (blind study 2027-01-02): the way home is
      // always at the left, More always at the right, and a walk out never
      // takes the left place where the way home was.
      const misplaced = r.places.filter(p => ((p.kind === 'home' || p.kind === 'on') && p.col !== 1) || (p.kind === 'more' && p.col !== 3) || (p.kind === 'lead' && p.col === 1));
      H.check(label + ': each thumb place holds its own kind (the way home left, More right, no walk out on the left)', !misplaced.length, r.places);
      return r;
    };
    // A cinematic (the System's arrival) is read and tapped through.
    async function cine() {
      for (let i = 0; i < 12 && await H.has('.system-arrival-overlay .arrival-next'); i++) {
        await H.page.waitForTimeout(2500);
        // The beat can be taller than the phone: the overlay scrolls, as a
        // player's swipe would (the one scroll outside the board; noted).
        const off = await H.page.evaluate(() => { const b = document.querySelector('.system-arrival-overlay .arrival-next'); const r = b.getBoundingClientRect(); if (r.bottom <= innerHeight) return false; b.scrollIntoView({ block: 'center' }); return true; });
        if (off) { cineScrolls++; await H.page.waitForTimeout(300); }
        taps.push({ sel: 'arrival-next', why: 'read on' + (off ? ' (scrolled to it)' : '') }); await H.tap('.system-arrival-overlay .arrival-next');
      }
      await H.sheets();
    }
    // A fight the day ran into: the fight's own first offered move, tapped
    // through to its end (the driver plays it plainly; it is not a tactic).
    async function fight(tag) {
      if (!(await H.page.evaluate(() => Scattering.Game.inCombat()))) return false;
      const was = QUICK; QUICK = false; await stage(tag + '-fight'); QUICK = was;
      for (let i = 0; i < 80 && await H.page.evaluate(() => Scattering.Game.inCombat()); i++) {
        const k = await H.page.evaluate(() => [...document.querySelectorAll('.phone-primary-actions > button')].findIndex(x => x.offsetParent && !x.disabled));
        if (k < 0) { await H.page.waitForTimeout(400); continue; }
        const sel = `:nth-match(.phone-primary-actions > button, ${k + 1})`;
        taps.push({ sel, why: 'fight: the first offered move' }); await H.tap(sel);
        await H.page.waitForTimeout(300); await H.sheets();
      }
      QUICK = false; await stage(tag + '-after-fight'); QUICK = was;
      return true;
    }
    async function settle(max) {
      let last = '';
      for (let i = 0; i < (max || 160); i++) {
        await H.page.waitForTimeout(250);
        const k = await H.page.evaluate(() => { const G = Scattering.Game, s = G.state.scholar, t = Scattering.ui.tdState(); return [G.map.px, G.map.py, s.mx, s.my, s.dayTicks, t.card, !!(t.far && !t.far.stopped)].join(','); });
        if (k === last && !/true$/.test(k)) return; last = k;
      }
    }
    // A sighting met on the way: read it, creep and strike when offered, else leave it.
    async function meet(tag, hunt) {
      if (!(await H.has('[data-td="leave"]'))) return false;
      const sg = await stage(tag + '-sighting');
      H.check(tag + ': the sighting card\'s title is whole', !sg.clipped.length, sg.clipped);
      if (hunt) {
        if (await H.has('[data-td-more]')) { await tap('[data-td-more]', 'all ways'); await stage(tag + '-all-ways-sheet'); await tap('[data-td-x]', 'close the sheet'); }
        for (let i = 0; i < 6 && await H.has('[data-td="bold"]'); i++) {
          const bold = await H.text('[data-td="bold"]');
          if (/^Strike/.test(bold || '')) { await tap('[data-td="bold"]', 'strike'); await settle(30); await stage(tag + '-strike'); continue; }
          if (await H.has('[data-td="quiet"]')) { await tap('[data-td="quiet"]', 'quietly'); await settle(30); await stage(tag + '-quietly'); continue; }
          break;
        }
      }
      if (await H.has('[data-td="leave"]')) { await tap('[data-td="leave"]', 'leave it'); await settle(); }
      return true;
    }
    async function walkOn(tag, hunt) {
      for (let i = 0; i < 6; i++) {
        if (await fight(tag + i)) continue;
        if (await meet(tag + i, hunt && i === 0)) continue;
        if (await H.has('[data-td-on]')) { await tap('[data-td-on]', 'walk on'); await settle(); continue; }
        break;
      }
    }
    // A known world tile d tiles off with a plan the engine will walk.
    const pickFar = (dmin, dmax, notHome) => H.page.evaluate(([a, b, nh]) => {
      const G = Scattering.Game, v = G.state.village || {}, hx = v.px ?? 4, hy = v.py ?? 4, out = [];
      for (const el of document.querySelectorAll('[data-wt]')) {
        const [x, y] = el.dataset.wt.split(',').map(Number), d = Math.abs(x - G.map.px) + Math.abs(y - G.map.py);
        if (d < a || d > b || (nh && x === hx && y === hy)) continue;
        const fp = G.farWalkPlan(x, y); if (fp.plan) out.push({ x, y, d, seen: !!G.mapSeen(x, y) });
      }
      out.sort((p, q) => (q.seen - p.seen) || (q.d - p.d));
      return out[0] || null;
    }, [dmin, dmax, !!notHome]);
    async function stay(tag) {
      if (!(await H.has('[data-td-stay]'))) return false;
      await tap('[data-td-stay]', 'stay and forage'); const hl = await stage(tag + '-how-long');
      H.check(tag + ': the stay picks\' small lines are not cut off', !hl.clipped.length, hl.clipped);
      const dk = await H.page.evaluate(() => { const dark = Scattering.Game.stayChoices().list.filter(c => c.homeDark).map(c => c.id); const btns = [...document.querySelectorAll('[data-td-stay-pick]')]; return { dark: btns.map(b => b.dataset.tdStayPick).filter(id => dark.includes(id)), warned: btns.filter(b => b.querySelector('[data-home-dark]')).map(b => b.dataset.tdStayPick) }; });
      H.check(tag + ': a stay that means walking home in the dark says so, and only that one', dk.dark.join() === dk.warned.join(), dk);
      const picks = await H.page.evaluate(() => [...document.querySelectorAll('[data-td-stay-pick]')].map(b => b.dataset.tdStayPick));
      const id = picks.find(p => /^work:1/.test(p)) || picks[0];
      if (!id) { await tap('[data-td-back]', 'back'); return false; }
      await tap(`[data-td-stay-pick="${id}"]`, 'stay ' + id); await settle(80); const st = await stage(tag + '-stayed');
      if (st.hp < hl.hp) {
        const tail = await H.page.evaluate(() => (Scattering.Game.log || []).slice(-12).map(e => typeof e === 'string' ? e : JSON.stringify(e).slice(0, 200)));
        H.check(tag + ': a stay that cost health says why, not only the numbers', /Health \d+ → \d+(?: — [^.]+)?\. (?!more ›)\S|Health \d+ → \d+ — [^.]+\./.test(st.msg || ''), { hp: [hl.hp, st.hp], msg: st.msg, log: tail });
      }
      return true;
    }
    const WINTER = process.argv.includes('--winter');
    const prep = await H.prepare('a new run through genRoster/newGame/depart (the play loop not chosen)' + (WINTER ? '; the day moved to 8 days before the next onset of a lean season and the dawn\'s lean warning said (pressureDaily)' : '') + ', saved, Continued by touch', (winter) => {
      localStorage.removeItem('oversight.playloop');
      const G = Scattering.Game; G.genRoster('Columbus, Ohio'); G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id); G.depart();
      const s = G.state.scholar, before = G.winterStores ? G.winterStores() : 'none';
      if (!winter) return { before };
      let L = null; for (let d = s.day + 9; d < s.day + 800 && L == null; d++) if (G.isLeanSeason(d) && !G.isLeanSeason(d - 1) && ![...Array(10).keys()].some(i => G.isLeanSeason(d - 2 - i))) L = d; // the next onset of a lean season, with the ten days before it not lean
      if (L == null) return { before, lean: null };
      s.day = L - 8; s.dayDrain = null;
      const unwarned = G.winterStores();
      const p = G.pressureDaily();
      return { before, lean: L, day: s.day, unwarned, warned: !!(p && p.leanWarned), after: G.winterStores() };
    }, WINTER);
    console.log('prepared', JSON.stringify(prep));
    H.check('a new run knows of no winter coming; only a season already here shows', prep.before == null || (prep.before.inDays === 0 && prep.before.why === 'here'), prep.before);
    const HERE = !!(prep.before && prep.before.why === 'here');
    if (WINTER) {
      H.check('winter scene: 8 days out, before the dawn says it, nothing is known', prep.lean != null && prep.unwarned == null, prep);
      H.check('winter scene: the dawn\'s lean warning is said, and now the bearer knows', prep.warned && prep.after && prep.after.inDays === 8, prep);
    }
    const k = await H.page.evaluate(() => { const G = Scattering.Game; if (Scattering.state.save(G.state) !== true) throw Error('save refused'); return G.state.runKey; });
    await H.page.reload();
    await H.page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
    await tap('button[data-load="' + k + '"]', 'Continue'); await H.page.waitForTimeout(1500); await H.sheets();
    taps.length = 0;
    // One day, dawn to the next dawn. D: the day's label prefix ('' for a
    // one-day run); quick: no screenshots (the days between the ones shown).
    async function playDay(D, quick) {
      QUICK = !!quick; PRE = D; n = 0;
      const dawn = await stage('dawn-at-haven');
      // WINTER ON THE STORES LINE (early stakes): shown when known, never before.
      if (process.argv.includes('--winter')) H.check('the stores line shows the winter the bearer knows of, against the nights put by', /^(Winter|The lean season) (in \d+ days?|is here): (\d+ of \d+|\d+) nights put by$/.test(dawn.winter || '') && !!dawn.boxes.winter, { winter: dawn.winter, home: dawn.home });
      else if ((!D || D === 'd1-') && !HERE) H.check('no winter known on the first days: the stores line says none', !dawn.winter, dawn.home);
      else if (!D || D === 'd1-') H.check('landed in the lean season: the stores line says it is here, against the nights put by', /is here: (\d+ of \d+|\d+) nights put by$/.test(dawn.winter || ''), dawn.home);
      H.check('dawn offers a named place in the thumb row', dawn.row.some(t => /: /.test(t) && !/Unknown ground/.test(t)), dawn.row);
      H.check('the home line says the reach as a player would: how far out and home by dark', /be home by dark|out and back|before dark|in reach by dark|by dark you can go/.test(dawn.home || '') && !/out and back: \d/.test(dawn.home || ''), dawn.home);
      H.check('never more than 3 thumb buttons', dawn.row.filter(t => !t.startsWith('[text]')).length <= 3, dawn.row);
      // The first pick is a place: the dawn lead.
      if (await H.has('[data-td-lead]')) { await tap('[data-td-lead]', 'the dawn lead: a named place'); await settle(); }
      await walkOn('a', true);
      let r = await stage('arrived');
      if (/you walk on|and walk on/.test(r.msg || '')) H.check('a creature the walk passed is on its square, not only in the line', r.passedCell, { msg: r.msg });
      // Stay and forage, from the thumb row.
      await meet('b', false);
      await stay('c');
      await meet('c2', false);
      // A far walk from a place in 2 taps: the band turns the board to the
      // world with a named place picked and its walk's price in the thumb row
      // (tap 1), and that walk goes (tap 2). Any other tile is one more tap.
      await picks(); // a System pick card is its own decision, not a walk tap
      const t0 = taps.length;
      await tap('[data-worldinset]', 'the world on the board, a place picked'); r = await stage('world-board');
      const route = await H.page.evaluate(() => { const p = document.querySelector('.td-wt.td-picked'); if (!p) return null; const [x, y] = p.dataset.wt.split(',').map(Number); const fp = Scattering.Game.farWalkPlan(x, y); return fp.plan ? fp.plan.path.map(q => { const el = document.querySelector(`[data-wt="${q.x},${q.y}"]`); return { x: q.x, y: q.y, fog: !!(el && el.classList.contains('wi-fog')), last: q === fp.plan.path[fp.plan.path.length - 1] }; }) : null; });
      if (route) H.check('the walk\'s route crosses no tile the board draws as fog (the last step may enter it)', route.filter(q => !q.last).every(q => !q.fog), route);
      let go = r.row.some(t => /^Walk \d+ tile/.test(t));
      if (!go) {
        const far = await pickFar(2, 4, true);
        if (far) { await tap(`[data-wt="${far.x},${far.y}"]`, 'pick a far tile'); r = await stage('far-tile-picked'); go = r.row.some(t => /^Walk \d+ tile/.test(t)); }
      }
      H.check('the world board shows the picked walk and its price in the thumb row', go, r.row);
      if (go) {
        const walkTaps = taps.slice(t0).filter(t => t.sel !== '[data-sheetpick="0"]');
        H.check('a far walk from a place is 2 taps: the band, then the walk', walkTaps.length === 1, taps.slice(t0));
        await tap('[data-td-go]', 'walk there'); await settle();
        await walkOn('d', false);
        const fa = await stage('far-arrived');
        H.check('after a far walk the line is in the tile day\'s words, not "Travel 1 tile"', !/^Travel \d/.test(fa.msg || ''), fa.msg);
        for (let i = 0; i < 3 && (await H.page.evaluate(() => Scattering.Game.dayPart)) < 2; i++) { await meet('e' + i, false); if (!(await stay('e' + i))) break; }
      }
      await meet('f', false);
      const bh = await stage('before-home');
      // THE BODY DRAINS ON THE TRIP (early stakes): by the time the day has
      // turned, the body has paid its share, and the food chip shows it.
      if (bh.part > dawn.part) H.check('out on the trip the body has paid the day\'s parts so far, and the food chip reads the drained belly', bh.paid > 0 && (bh.food || '').replace(/,/g, '').includes(bh.kcal + '/'), { part: [dawn.part, bh.part], paid: bh.paid, kcal: [dawn.kcal, bh.kcal], food: bh.food });
      let homeAt = null;
      if (await H.has('[data-td-home]')) { homeAt = await H.page.evaluate(() => { const r = document.querySelector('[data-td-home]').getBoundingClientRect(); return [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)]; }); await tap('[data-td-home]', 'head home'); await settle(); }
      await walkOn('g', false);
      for (let i = 0; i < 4 && !(await H.page.evaluate(() => Scattering.Game.state.scholar.insideHaven)); i++) {
        if (await H.has('[data-td-home]')) { await tap('[data-td-home]', 'head home'); await settle(); await walkOn('g' + i, false); } else break;
      }
      // THE THUMB LANDS AGAIN WHERE HEAD HOME WAS (blind study 2027-01-02:
      // p03, p08, p15 walked far out that way): home, the same place holds
      // Haven's own, never a walk out. Tapped once, by trusted touch; what it
      // opens is closed again.
      if (homeAt && await H.page.evaluate(() => Scattering.Game.state.scholar.insideHaven)) {
        const at0 = await H.page.evaluate(() => [Scattering.Game.map.px, Scattering.Game.map.py, Scattering.Game.state.scholar.dayTicks]);
        const before = await stage('home-where-head-home-was');
        taps.push({ at: homeAt, why: 'the thumb again where Head home was' });
        const hit = await H.tapAt(homeAt[0], homeAt[1]); await settle();
        const after = await stage('after-the-second-tap');
        const at1 = await H.page.evaluate(() => [Scattering.Game.map.px, Scattering.Game.map.py, Scattering.Game.state.scholar.dayTicks, Scattering.Game.state.scholar.insideHaven]);
        H.check('a second tap where Head home was does not walk you out of Haven', at1[0] === at0[0] && at1[1] === at0[1] && at1[3] === true && !/^(Forage|Hunt|Explore|Fish|Water|Trap|Walk)/.test(hit || ''), { hit, before: before.row, after: after.row, at0, at1 });
        if (await H.has('.sheet [data-sheetclose], [data-inv-close], .inv-close')) await tap('.sheet [data-sheetclose], [data-inv-close], .inv-close', 'close what it opened');
        else if (await H.has('.ord-narration [data-x]')) await tap('.ord-narration [data-x]', 'close what it opened');
        await H.page.waitForTimeout(400);
        if (before.td.fire && !(await H.page.evaluate(() => Scattering.ui.tdState().fire)) && await H.has('[data-open-haven]')) { await tap('[data-open-haven]', 'the house: the fire again'); await H.page.waitForTimeout(400); }
      }
      // Dusk comes through play: back out until it does, if it has not.
      for (let o = 0; o < 3 && (await H.page.evaluate(() => Scattering.Game.dayPart)) < 2; o++) {
        if (await H.has('[data-td-lead]')) { await tap('[data-td-lead]', 'out again'); await settle(); await walkOn('h' + o, false); }
        for (let i = 0; i < 2 && (await H.page.evaluate(() => Scattering.Game.dayPart)) < 2; i++) { await meet('i' + o + i, false); if (!(await stay('i' + o + i))) break; }
        await meet('j' + o, false);
        if (await H.has('[data-td-home]')) { await tap('[data-td-home]', 'head home'); await settle(); await walkOn('k' + o, false); }
      }
      r = await stage('homecoming');
      // The fire is the dusk scene (app.js tdHomecomingCheck: dusk or later); home at midday (hurt, day 10) is not a homecoming yet.
      if (r.part >= 2) H.check('the homecoming is a scene on the board, people at the fire', !!r.td.fire && !!r.boxes.fire, r.td);
      if (r.td.fire) H.check('the fire shows all of itself, down to what is asked', r.fireFits === true, r.fire);
      // TODAY'S HAUL (blind study 2027-01-02, p22): what came home today is at the fire, as the engine counted it at the door.
      if (r.td.fire) { const h = await H.page.evaluate(() => Scattering.Game.haulToday()); H.check('the fire\'s haul is what came home today (Game.haulToday), never "nothing" when something came', h.brought.length ? !/You brought nothing/.test(r.fire || '') && h.brought.slice(0, HEIGHT < 800 ? 3 : 4).every(x => (r.fire || '').includes(x.name)) : /You brought nothing/.test(r.fire || ''), { brought: h.brought.map(x => x.units + ' ' + x.name), fire: r.fire }); }
    if (r.td.fire && r.out.length) H.check('those out are said with when they told Haven they\'d be back, and it is never "late tonight"', !r.fireBack || !/late tonight/.test(r.fireBack), r.fireBack);
      {
        const told = await H.page.evaluate(() => Scattering.Game.fireScene().out.slice(0, 3).map(o => ({ known: !!(o.where || o.went || o.doing) })));
        H.check('who is out says where they went or what for; "past your map" only when nothing is known', r.out.every((t, i) => !/past your map/.test(t) || !(told[i] || {}).known), { out: r.out, told });
      }
      if (await H.has('[data-fire-person]')) {
        await tap('[data-fire-person]', 'talk with someone at the fire'); await stage('person-at-the-fire');
        if (await H.has('.ord-narration [data-x]')) {
          await tap('.ord-narration [data-x]', 'close their card'); const fa2 = await stage('the-fire-again');
          H.check('closing the person\'s card brings the fire back by itself', !!fa2.td.fire && !!fa2.boxes.fire, fa2.td);
        }
      }
      if (await H.has('[data-td-sort]')) {
        await tap('[data-td-sort]', 'sort the haul'); const so = await stage('sort-the-haul');
        H.check('Sort the haul opens the pack with the fire closed, not under it', !so.td.fire && !so.boxes.fire, so.td);
        const brought = await H.page.evaluate(() => Scattering.ui.tdState().brought);
        if (brought) H.check('the pack lists today\'s haul first', so.haulFirst && !!so.firstPackRow, { first: so.firstPackRow });
      if (so.sortRows.length) {
        H.check('each haul row is one quick choice: one button shown, the rest behind "more"', so.sortRows.every(x => x.shown.length === 1 && x.more), so.sortRows);
        // Sort by the defaults, one tap each (a donation asks once more).
        for (let i = 0; i < 3 && await H.has('.td-sort-row > button.td-sort-first'); i++) {
          const what = await H.text('.td-sort-row > button.td-sort-first');
          await tap('.td-sort-row > button.td-sort-first', 'the default: ' + what); await H.page.waitForTimeout(400);
          if (await H.has('[data-donation-confirm]')) { await tap('[data-donation-confirm]', 'give it'); await H.page.waitForTimeout(400); }
          if (i === 0) await stage('sorted-one');
        }
        if (await H.has('details.td-sort-more > summary')) { await tap('details.td-sort-more > summary', 'the other ways, in place'); await stage('sort-more-open'); }
      }
        if (await H.has('.sheet [data-sheetclose], [data-inv-close], .inv-close')) await tap('.sheet [data-sheetclose], [data-inv-close], .inv-close', 'close the pack');
        else await H.page.keyboard.press('Escape');
        await H.page.waitForTimeout(500);
      }
      if (await H.has('[data-td-sleep]')) { await tap('[data-td-sleep]', 'sleep till dawn'); await H.page.waitForTimeout(1500); await H.sheets(); await cine(); await settle(); }
      r = await stage('next-dawn');
      H.check('the next dawn gives a reason to go somewhere', r.row.some(t => /: /.test(t)), r.row);
      return r;
    }
    const DAYS = Number(arg('days', '1')), LATER = Number(arg('later', '0'));
    for (let d = 1; d <= DAYS; d++) {
      const before = await H.page.evaluate(() => Scattering.Game.state.scholar.day);
      const end = await playDay(DAYS > 1 ? 'd' + d + '-' : '', false);
      H.check(`day ${d} ended in the next day's dawn`, end.day === before + 1 && end.part === 0, { before, after: end.day, part: end.part });
    }
    if (LATER) {
      while ((await H.page.evaluate(() => Scattering.Game.state.scholar.day)) < LATER && !(await H.page.evaluate(() => !!Scattering.Game.state.gameOver))) {
        const d = await H.page.evaluate(() => Scattering.Game.state.scholar.day);
        await playDay('q' + d + '-', true);
      }
      await playDay('d' + LATER + '-', false);
    }
  });
  fs.writeFileSync(path.join(OUT, 'log.json'), JSON.stringify({ log, taps }, null, 1));
  fs.writeFileSync(path.join(OUT, 'rects.json'), JSON.stringify(rects, null, 1));
  await run.close('tile-day');
})();
