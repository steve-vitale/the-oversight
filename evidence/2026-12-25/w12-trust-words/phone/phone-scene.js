#!/usr/bin/env node
// phone-scene.js: a phone screen, trusted touch, for w12's send-home and post
// changes. Usage: PLAYWRIGHT=<pkg> node phone-scene.js <root> <outDir> <scene> [WxH]
//   scene: sendhome | post
// Serves <root> from a disposable loopback server (no cache, no service
// worker), starts a new expedition through the real start screens by touch,
// then sets a labelled prepared scene and taps. Every step is kept in
// receipt-<scene>-<WxH>.json with its screenshot; a failed step is kept too.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), crypto = require('crypto');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const ROOT = path.resolve(process.argv[2]);
const OUT = path.resolve(process.argv[3]);
const SCENE = process.argv[4] || 'sendhome';
const [W, H] = String(process.argv[5] || '390x736').split('x').map(Number);
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const served = {};
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  const f = path.join(ROOT, u === '/' ? 'index.html' : u);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  const b = fs.readFileSync(f);
  if (/\/src\/js\/(party|havenLife|villager-objectives|conversation|playloop-haven)\.js$/.test(u)) served[u] = crypto.createHash('sha256').update(b).digest('hex').slice(0, 16);
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(b);
});
const steps = [];
let n = 0;
server.listen(0, '127.0.0.1', async () => {
  const PORT = server.address().port;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const tag = `${SCENE}-${W}x${H}`;
  const shot = async (name) => { const f = `${String(++n).padStart(2, '0')}-${name}-${tag}.png`; await page.screenshot({ path: path.join(OUT, f) }); return f; };
  const G = (fn, arg) => page.evaluate(fn, arg);
  const rerender = () => G(() => globalThis.Scattering.ui.rerender());
  const step = async (name, fn) => {
    try { const r = await fn(); steps.push(Object.assign({ step: name, ok: true }, r || {})); console.log('ok - ' + name); return true; }
    catch (e) { const f = await shot('FAIL-' + name.replace(/\W+/g, '-').slice(0, 40)); steps.push({ step: name, ok: false, error: e.message, shot: f }); console.log('FAIL - ' + name + ' :: ' + e.message); return false; }
  };
  async function touchTap(x, y) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await page.waitForTimeout(70);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(600);
  }
  async function swipe(x, y1, y2) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y1 }] });
    for (let k = 1; k <= 6; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y1 + (y2 - y1) * k / 6 }] });
    await page.waitForTimeout(300);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(600);
  }
  // A visible control by text, on screen; reached only by a swipe inside its own list.
  async function control(text, sel) {
    const loc = page.locator(sel || 'button', { hasText: text }).filter({ visible: true }).first();
    await loc.waitFor({ state: 'visible', timeout: 5000 });
    const frame = () => loc.evaluate(el => {
      let s = el.parentElement;
      while (s && s !== document.body) { const o = getComputedStyle(s).overflowY; if ((o === 'auto' || o === 'scroll') && s.scrollHeight > s.clientHeight + 2) break; s = s.parentElement; }
      if (!s || s === document.body) return null;
      const r = s.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, x: r.x + r.width / 2 };
    });
    for (let i = 0; i < 10; i++) {
      const box = await loc.boundingBox();
      const f = await frame();
      const top = Math.max(0, f ? f.top : 0), bottom = Math.min(H, f ? f.bottom : H);
      if (box && box.y >= top - 1 && box.y + box.height <= bottom + 1) { await page.waitForTimeout(250); return { loc, box: await loc.boundingBox() }; }
      if (!f) throw Error(`"${text}" is off the screen and in no scrolling list (y ${box && Math.round(box.y)})`);
      const down = box.y + box.height > bottom;
      const a = f.top + (f.bottom - f.top) * 0.75, b = f.top + (f.bottom - f.top) * 0.25;
      await swipe(f.x, down ? a : b, down ? b : a);
    }
    throw Error(`"${text}" never came onto the screen`);
  }
  async function tap(text, sel) {
    const { box } = await control(text, sel);
    // hit test: the control is what a finger at its centre touches
    const src = text instanceof RegExp ? text.source : null;
    const hit = await G(([x, y, t, re]) => { const e = document.elementFromPoint(x, y); const b = e && e.closest('button,[role="button"]'); return b ? (re ? new RegExp(re).test(b.innerText) : b.innerText.includes(t)) : false; }, [box.x + box.width / 2, box.y + Math.min(box.height / 2, 20), String(text), src]);
    if (!hit) throw Error(`"${text}" is covered at its centre`);
    await touchTap(box.x + box.width / 2, box.y + Math.min(box.height / 2, 20));
    await page.waitForTimeout(300);
    return box;
  }
  async function clearSheets() {
    for (let i = 0; i < 4; i++) {
      await page.waitForTimeout(400);
      const open = await G(() => { const r = document.getElementById('sheet-root'); return !!(r && r.offsetHeight > 50 && r.innerText.trim()); });
      if (!open) break;
      const b = page.locator('#sheet-root button, #sheet-root [role="button"]').filter({ visible: true }).first();
      const box = await b.boundingBox(); if (!box) break;
      await touchTap(box.x + box.width / 2, Math.min(box.y + box.height / 2, H - 4));
    }
  }
  const fits = () => G(() => ({ scrollH: document.documentElement.scrollHeight, innerH: window.innerHeight }));
  const screenText = () => G(() => document.body.innerText);

  await page.goto(`http://127.0.0.1:${PORT}/index.html`);
  await page.waitForSelector('#b-new', { timeout: 90000 });
  const started = await step('a new expedition through the start screens (touch)', async () => {
    await page.tap('#b-new'); await page.waitForTimeout(600);
    for (let i = 0; i < 14; i++) {
      if (await G(() => document.body.classList.contains('playloop'))) break;
      const picks = await page.$$('.itempick[aria-pressed="false"]');
      const go = await page.$('#b-go');
      if (picks.length && go && await go.isDisabled()) {
        for (let k = 0; k < 5; k++) { const c = page.locator('.itempick[aria-pressed="false"]').first(); await c.tap(); await page.waitForTimeout(200); if (!await page.$('#b-go') || !await page.locator('#b-go').isDisabled()) break; }
        continue;
      }
      await page.locator('button').filter({ visible: true }).first().tap(); await page.waitForTimeout(700);
    }
    if (!await G(() => document.body.classList.contains('playloop'))) throw Error('never reached the play loop');
    await page.waitForTimeout(1500); await clearSheets();
    return { shot: await shot('start') };
  });
  if (!started) return finish();

  if (SCENE === 'sendhome') {
    // PREPARED (labelled): the evening at Haven; the System has come and the
    // party is formal; two residents travel with you as party members, one
    // a forager (v.lastWork set as objDepart would), the pantry bare, every
    // open ask cleared. Then the unlock's enrolment is not replayed: the
    // follower line is shown by the game's own followerCheck (a prepared
    // follow mind of 1), the rest is tapped.
    const prep = await step('prepared: evening at Haven, the pantry bare, someone starts following', async () => {
      const r = await G(() => {
        const g = globalThis.Scattering.Game, v = g.state.village;
        if (g.state.journey) g.journeyEnd();
        g.dayPart = 2;
        for (const k of ['pendingBeg', 'pendingFold', 'pendingRaidDefense', 'pendingPetition', 'pendingAidOffer']) g.state[k] = null;
        g.map.px = v.px ?? 4; g.map.py = v.py ?? 4;
        const ids = (v.roster || []).filter(id => id !== g.villagerId && !(g.vpOf(id) || {}).dead);
        const [a, b] = ids;
        v.pantry = [];
        g.state.systemArrived = false;
        v.followers = []; v.party = [];
        v.trust = v.trust || {}; v.trust[a] = 70; v.trust[b] = 70;
        v.lastWork = { [a]: { kind: 'FORAGE', day: g.state.scholar.day } };
        v.followMind = { [a]: 1 };
        const g0 = g.npcGoal; g.npcGoal = id => id === a ? 'belong' : g0.call(g, id);
        g.followerCheck();
        g.npcGoal = g0;
        return { a, b, followers: v.followers.slice(), aName: g.displayName(a), ref: g.firstRef(a) };
      });
      await rerender(); await page.waitForTimeout(500);
      const txt = await screenText();
      const want = `While ${r.ref}${r.ref.indexOf(',') >= 0 ? ',' : ''} is with you, nobody goes foraging in their place.`;
      const shown = txt.includes(want);
      const logged = await G(w => (globalThis.Scattering.Game.state.log || []).some(l => String(l.text || l).includes(w)), want);
      if (!r.followers.includes(r.a)) throw Error('did not start following: ' + JSON.stringify(r));
      if (!shown && !logged) throw Error('the cost line is neither on screen nor in the log');
      globalThis.__ids = r;
      return Object.assign(r, { costLine: want, onScreen: shown, inLog: logged, shot: await shot('follows-cost'), fits: await fits() });
    });
    if (!prep) return finish();
    const ids = globalThis.__ids;
    await step("tap Haven's people, then the follower: their card offers Send them home to help", async () => {
      for (let i = 0; i < 6 && await page.locator('.pl-ask').count(); i++) await tap('Not now');
      await tap("Haven's people");
      const nm = await G(id => { const p = (globalThis.Scattering.Game.havenPeople() || []).find(x => x.vid === id); return p && p.name; }, ids.a);
      await tap(nm, `[data-plh-person="${ids.a}"]`);
      const c = await control('Send them home to help');
      const sub = await c.loc.innerText();
      if (!/pantry needs filling/i.test(sub)) throw Error('the row does not say what Haven needs: ' + sub);
      const hasDismiss = await page.locator('button', { hasText: 'Ask them to leave the party' }).count();
      if (hasDismiss) throw Error('a follower is offered leave the party');
      return { row: sub.replace(/\s+/g, ' '), shot: await shot('card-follower'), fits: await fits() };
    });
    await step('tap Send them home to help: they go, no trust lost, their words on screen', async () => {
      const t0 = await G(id => globalThis.Scattering.Game.state.village.trust[id], ids.a);
      await tap('Send them home to help');
      const st = await G(id => { const v = globalThis.Scattering.Game.state.village; return { followers: v.followers.slice(), sentHome: (v.sentHome || {})[id] || null, trust: v.trust[id] }; }, ids.a);
      if (st.followers.includes(ids.a)) throw Error('still following');
      if (!st.sentHome || st.sentHome.need !== 'food') throw Error('no need held: ' + JSON.stringify(st));
      if (st.trust !== t0) throw Error(`trust ${t0} -> ${st.trust}`);
      const txt = await screenText();
      return { state: st, wordsOnScreen: /home to help/.test(txt), shot: await shot('sent-home'), fits: await fits() };
    });
    await step('prepared: the System has come, the other is a party member; tap their card, Ask them to leave the party', async () => {
      await G(id => { const g = globalThis.Scattering.Game, v = g.state.village; g.state.systemArrived = true; v.partyUnlocked = true; v.partyMax = 3; v.party = [id]; }, ids.b);
      await rerender(); await page.waitForTimeout(400);
      // back to the list and onto them
      const back = await page.locator('button', { hasText: 'Everyone here' }).filter({ visible: true }).count();
      if (back) await tap('Everyone here');
      else { await tap("Haven's people"); }
      const nm = await G(id => { const p = (globalThis.Scattering.Game.havenPeople() || []).find(x => x.vid === id); return p && p.name; }, ids.b);
      await tap(nm, `[data-plh-person="${ids.b}"]`);
      await control('Send them home to help');
      await control('Ask them to leave the party');
      const f1 = await shot('card-member');
      await tap('Ask them to leave the party');
      const st = await G(id => { const v = globalThis.Scattering.Game.state.village; return { party: v.party.slice(), dismissals: (v.dismissals || []).slice(-1) }; }, ids.b);
      if (st.party.includes(ids.b)) throw Error('still in the party');
      return { state: st, shots: [f1, await shot('left-party')], fits: await fits() };
    });
  } else if (SCENE === 'trustread') {
    // TRUST IN WORDS (w12 2026-12-25): with Reading People (prepared,
    // labelled: the knowledge's modifier read as learned) a person's card
    // reads finer than the band, in words; no number anywhere on it.
    const prep = await step('prepared: evening at Haven, Reading People known', async () => {
      const r = await G(() => {
        const g = globalThis.Scattering.Game, v = g.state.village;
        if (g.state.journey) g.journeyEnd();
        g.dayPart = 2;
        for (const k of ['pendingBeg', 'pendingFold', 'pendingRaidDefense', 'pendingPetition', 'pendingAidOffer']) g.state[k] = null;
        g.map.px = v.px ?? 4; g.map.py = v.py ?? 4;
        const mt = g.modTarget; g.modTarget = function (t, d) { return t === 'social.trust_read' ? 1 : mt.call(this, t, d); };
        const a = (g.havenPeople() || [])[0].vid; v.trust[a] = 70;
        return { a, tone: g.trustTone(a) };
      });
      await rerender(); await page.waitForTimeout(500);
      globalThis.__ids = r;
      return r;
    });
    if (!prep) return finish();
    await step("Haven's people, the person: the header reads in words", async () => {
      for (let i = 0; i < 6 && await page.locator('.pl-ask').count(); i++) await tap('Not now');
      await tap("Haven's people");
      const ids = globalThis.__ids;
      const nm = await G(id => (globalThis.Scattering.Game.havenPeople() || []).find(x => x.vid === id).name, ids.a);
      await tap(nm, `[data-plh-person="${ids.a}"]`);
      const head = await G(() => { const e = document.querySelector('.pl-person .pl-eyebrow'); return e ? e.innerText : ''; });
      if (!/\((near|barely|firmly) [A-Z]/.test(head)) throw Error('no finer read in words: ' + head);
      if (/\d+\/100/.test(head)) throw Error('a number on the card: ' + head);
      return { head, shot: await shot('card'), fits: await fits() };
    });
  } else if (SCENE === 'carry') {
    // CARRY (w12 2026-12-25): what a press on one person's card said must
    // not appear on the next person's card after Everyone here. PREPARED
    // (labelled): evening at Haven, open asks cleared. The rest is touch.
    const prep = await step('prepared: evening at Haven, two residents here', async () => {
      const r = await G(() => {
        const g = globalThis.Scattering.Game, v = g.state.village;
        if (g.state.journey) g.journeyEnd();
        g.dayPart = 2;
        for (const k of ['pendingBeg', 'pendingFold', 'pendingRaidDefense', 'pendingPetition', 'pendingAidOffer']) g.state[k] = null;
        g.map.px = v.px ?? 4; g.map.py = v.py ?? 4;
        const here = (g.havenPeople() || []).map(p => p.vid);
        return { a: here[0], b: here[1] };
      });
      await rerender(); await page.waitForTimeout(500);
      globalThis.__ids = r;
      return Object.assign(r, { shot: await shot('prepared') });
    });
    if (!prep) return finish();
    const ids = globalThis.__ids;
    await step("A's card: Ask about..., a topic; their answer on A's card", async () => {
      for (let i = 0; i < 6 && await page.locator('.pl-ask').count(); i++) await tap('Not now');
      await tap("Haven's people");
      const nmA = await G(id => (globalThis.Scattering.Game.havenPeople() || []).find(x => x.vid === id).name, ids.a);
      await tap(nmA, `[data-plh-person="${ids.a}"]`);
      globalThis.__before = await G(() => { const e = document.querySelector('.pl-person .pl-body p'); return e ? e.innerText.trim() : ''; });
      await tap('Ask about');
      const opt = await G(() => { const b = [...document.querySelectorAll('[data-plh-do="askabout"][data-arg]')].filter(x => x.offsetParent)[0]; return b ? b.innerText.split('\n')[0].trim() : null; });
      if (!opt) throw Error('no topic offered');
      await tap(opt, '[data-plh-do="askabout"][data-arg]');
      const body = () => G(() => { const e = document.querySelector('.pl-person .pl-body p'); return e ? e.innerText.trim() : ''; });
      const res = await body();
      if (!res || res === globalThis.__before) throw Error("no answer shown on A's card: " + res);
      globalThis.__res = res;
      return { topic: opt, answer: res, shot: await shot('a-answer'), fits: await fits() };
    });
    await step("Everyone here, then B's card: A's answer is not on it", async () => {
      await tap('Everyone here');
      const f1 = await shot('list');
      const nmB = await G(id => (globalThis.Scattering.Game.havenPeople() || []).find(x => x.vid === id).name, ids.b);
      await tap(nmB, `[data-plh-person="${ids.b}"]`);
      const card = await G(() => { const e = document.querySelector('.pl-person .pl-body p'); return e ? e.innerText : ''; });
      if (!card) throw Error("B's card did not open");
      const f2 = await shot('b-card');
      const lead = globalThis.__res.slice(0, 40);
      if (card.includes(lead)) throw Error("B's card carries A's answer: " + lead);
      const rowA = await G(id => (globalThis.Scattering.Game.havenPeople() || []).find(x => x.vid === id).name, ids.a);
      return { answerLead: lead, bCard: card.replace(/\s+/g, ' ').slice(0, 300), shots: [f1, f2], fits: await fits() };
    });
  } else if (SCENE === 'post') {
    // PREPARED (labelled): midday at Haven; a nurse holds the medic duty,
    // nobody is sick or hurt, the pantry is emptied; their outdoor pick is
    // set ready (FORAGE, one node out) and the danger read pinned to 'go'
    // (objDanger) so the door is the post rule's alone. Then only taps: the
    // day passes by the player's own controls and the game's own villager
    // turn (npcNodeTravel -> objMaybeDepart) decides; the line is read on
    // the phone screen.
    if (process.env.POSTQUIET === '1') await G(() => { globalThis.__quiet = true; });
    if (process.env.UNTENDED === '1') await G(() => { globalThis.__untended = true; });
    const ok = await step('prepared: a medic at Haven, nobody needing them, the pantry bare' + (process.env.POSTQUIET === '1' ? '; everyone else held in talk' : ''), async () => {
      const r = await G(() => {
        const g = globalThis.Scattering.Game, v = g.state.village;
        if (g.state.journey) g.journeyEnd();
        const hx = v.px ?? 4, hy = v.py ?? 4;
        g.map.px = hx; g.map.py = hy;
        const id = (v.roster || []).filter(x => x !== g.villagerId && !(g.vpOf(x) || {}).dead)[0];
        g.getPerson(id).formerOccupation = 'nurse'; v.medicDuty = id;
        v.sick = {}; v.health = v.health || {}; for (const x of v.roster || []) if (x !== g.villagerId) v.health[x] = 100;
        v.pantry = [];
        v.nodePos = v.nodePos || {}; v.nodePos[id] = { nx: hx, ny: hy }; if (v.away) delete v.away[id];
        if (v.engaged) delete v.engaged[id];
        // UNTENDED variant: a selfish medic, and someone at Haven at 45 HP (under 70, above a selfish medic's reach of 40), held in talk so the medic decides first (else the medic patches them on their way out and they go too)
        if (globalThis.__untended) { const pp = g.getPerson(id); pp.personality = pp.personality || {}; pp.personality.sharing = 'selfish'; const hurt = (v.roster || []).filter(x => x !== g.villagerId && x !== id && !(g.vpOf(x) || {}).dead)[0]; v.health[hurt] = 45; v.nodePos[hurt] = { nx: hx, ny: hy }; if (v.away) delete v.away[hurt]; v.engaged = v.engaged || {}; v.engaged[hurt] = 99; globalThis.__hurt = hurt; }
        Object.assign(g.objOf(id), { kind: 'FORAGE', purpose: 'forage', state: 'ready', indoor: false, tx: hx, ty: Math.max(0, hy - 1), companion: null, targetVid: null, solo: true, tightened: false });
        g.objDanger = () => ({ verdict: 'go' });
        // QUIET variant (POSTQUIET=1): everyone else is held in conversation
        // (v.engaged) so only the medic decides this part.
        if (globalThis.__quiet) { v.engaged = v.engaged || {}; for (const x of v.roster || []) if (x !== id && x !== g.villagerId) v.engaged[x] = 99; }
        globalThis.__medic = id;
        return { id, ref: g.firstRef(id), holder: g.medicDutyHolder(), postRead: g.objPostRead(id) };
      });
      await rerender(); await page.waitForTimeout(500);
      return Object.assign(r, { shot: await shot('prepared') });
    });
    if (ok) await step('tap through the day at Haven until the medic decides; the line on the phone', async () => {
      const taps = [];
      const buttons = () => G(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent && b.getBoundingClientRect().bottom <= innerHeight && b.getBoundingClientRect().top >= 0).map(b => b.innerText.split('\n')[0].trim()).filter(Boolean));
      for (let i = 0; i < 8; i++) {
        const st = await G(() => { const g = globalThis.Scattering.Game, v = g.state.village, id = globalThis.__medic; return { away: !!(v.away || {})[id], left: v.postLeftDays || null, part: g.dayPart }; });
        const txt = await screenText();
        if (/leaves the sickroom for the day/.test(txt)) {
          const line = (txt.split('\n').find(l => /leaves the sickroom/.test(l)) || '').trim();
          return { taps, state: st, line, shot: await shot('post-line'), fits: await fits() };
        }
        if (st.away && process.env.UNTENDED === '1') {
          // the standing fact on the Haven's people line, then its sentence when the line is opened
          const lineTxt = await G(() => { const l = document.querySelector('[data-pl-line="people"]'); return l ? l.innerText.replace(/\s+/g, ' ') : ''; });
          if (!/nobody tending|untended/.test(lineTxt)) throw Error('the people line does not say it: ' + lineTxt + ' :: ' + JSON.stringify(await G(() => globalThis.Scattering.Game.havenUntended())));
          const f1 = await shot('untended-line');
          await tap("Haven's people", '[data-pl-line="people"]');
          const open = await screenText();
          if (!/lies hurt, and nobody at Haven is tending them/.test(open)) throw Error('the open line has no sentence');
          return { taps, state: st, lineTxt, shots: [f1, await shot('untended-open')], fits: await fits() };
        }
        if (st.away) {
          const more = (await buttons()).find(b => /\+\d+ more|more/i.test(b));
          if (more) { taps.push(more); await tap(more); continue; }
          const why = await G(() => { const g = globalThis.Scattering.Game; const L = g.log || []; const e = L.filter(x => /sickroom/.test(String((x && x.text) || x))).pop(); const nn = (g._feed || []).find(n => n.e === e); return { idxFromEnd: e ? L.length - L.lastIndexOf(e) : null, surface: e && e.surface, text: e && String(e.text || e).slice(0, 90), note: nn && { shown: nn.shown, listed: nn.listed, filtered: nn.filtered } }; });
          throw Error('the medic left but the line is not on screen: ' + JSON.stringify(why) + '; buttons: ' + JSON.stringify(await buttons()) + ' taps ' + JSON.stringify(taps));
        }
        const bs = await buttons();
        const pick = ['Rest', 'Wait', 'Stay and tend Haven', 'Around Haven'].find(t => bs.some(b => b.startsWith(t)));
        if (!pick) throw Error('no way to pass time; buttons: ' + JSON.stringify(bs));
        taps.push(pick);
        await shot('tap-' + pick.replace(/\W+/g, '-'));
        await tap(new RegExp('^' + pick));
      }
      throw Error('eight taps and no line; taps ' + JSON.stringify(taps));
    });
  }
  finish();

  async function finish() {
    const receipt = { scene: SCENE, viewport: `${W}x${H}`, root: ROOT, served, steps, pageErrors: errors };
    fs.writeFileSync(path.join(OUT, `receipt-${tag}.json`), JSON.stringify(receipt, null, 1));
    await browser.close(); server.close();
    process.exit(steps.every(s => s.ok) ? 0 : 1);
  }
});
