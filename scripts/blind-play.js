#!/usr/bin/env node
// blind-play.js: a fresh player plays The Oversight from the screen alone
// (w11 2026-12-23). Steve asked about "our ability to simulate from human
// perspective to iteratively improve without so much human in the loop";
// the bots read game state, so they cannot say what is confusing, dull or
// unnoticed. This drives one persistent real browser at 390x844 with
// trusted touch, for a player who sees pixels only.
//
// OPERATOR (starts and stops a run; sees everything):
//   PLAYWRIGHT=<playwright package> CHROME=<chromium exe> \
//     node scripts/blind-play.js start <run> --seed N [--no-log] [--fixed] [--tile-day]
//   node scripts/blind-play.js stop <run>
// The run is a real new game from the title screen: no prepared state. The
// seed fixes the browser's Math.random, the start date within the year and
// the landing region (drawn like sim-harness's varied landing, applied
// through the game's own ?region= hook). The game clock is a paused fake
// clock that each command advances by the same amount, so the same commands
// give the same game; each press also restarts the page's random stream
// from (seed, press number), so stray draws between presses (animation
// callbacks on real time) cannot shift the game. --no-log runs the same session without reading the
// page at all (the neutral check's control).
// --tile-day (fun tools, 2027-01-01): the player starts on the tile board at
// dawn of day 1 instead of the title screen, so a study spends its commands
// on the tile day (docs/GAME-FORMAT.md). The scene is prepared and labelled
// in the operator log: a new run through genRoster/newGame/depart with the
// first person offered, saved, the page reloaded and the save Continued by
// a trusted touch, all before the clock is paused. Nothing else changes:
// the world keeps its creatures and the play-loop setting is left alone.
//
// PLAYER (pixels only; every line printed comes from a fixed list):
//   node scripts/blind-play.js look            -> a screenshot path
//   node scripts/blind-play.js tap X Y          (screen pixels of the shot)
//   node scripts/blind-play.js swipe X1 Y1 X2 Y2
//   node scripts/blind-play.js type "text"
//   node scripts/blind-play.js back
//   node scripts/blind-play.js note "text"
//   node scripts/blind-play.js answer N "text"  (the day's questions)
//   node scripts/blind-play.js status           -> running | ended
// The run name may be given after the verb; otherwise the last started run.
//
// Files: the player's screenshots go to $BLIND_PLAY_DIR/<run>/ (default
// <temp>/blind-play); the operator log, the browser profile and the
// daemon's port to $BLIND_PLAY_OPS/<run>/ (default <temp>/blind-ops).
// Keep the player away from the operator directory and this repository.
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const { spawn } = require('child_process');

const ROOT = path.join(__dirname, '..');
const os = require('os');
const PDIR = (process.env.BLIND_PLAY_DIR || path.join(os.tmpdir(), 'blind-play')).replace(/\\/g, '/');
const ODIR = (process.env.BLIND_PLAY_OPS || path.join(os.tmpdir(), 'blind-ops')).replace(/\\/g, '/');
const W = 390, H = 844;
const SETTLE_MS = 1500;      // fake game time each command advances
const PAINT_MS = 120;        // real time for the page to paint after it
const QUESTIONS = [
  'What is going on?',
  'What are you trying to do?',
  'What are you worried about?',
  'What was the last real choice you made, and why?',
  'Do you want to play another day (1-5), and why?',
];
// Every line the player can be shown. say() refuses anything else.
const SAY = {
  started: 'started',
  ok: 'ok',
  noted: 'noted',
  running: 'running',
  ended: 'ended',
  stopped: 'stopped',
  bad: 'That did not work. Check the command and try again.',
  down: 'The game is not running. Ask the person who started it.',
  over: 'The run has ended.',
  ask: 'Before you go on, answer these questions, one command each (answer N "your words"):',
};
const QLINE = /^[1-5]\. (What is going on\?|What are you trying to do\?|What are you worried about\?|What was the last real choice you made, and why\?|Do you want to play another day \(1-5\), and why\?)$/;
const PATHLINE = new RegExp('^' + PDIR.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '/[A-Za-z0-9_-]+/screen-\\d{5}\\.png$');
function playerLineOk(line) { return Object.values(SAY).includes(line) || QLINE.test(line) || PATHLINE.test(line); }

const argv = process.argv.slice(2);
const flagOf = (args, k) => { const i = args.indexOf('--' + k); if (i < 0) return null; const v = args[i + 1]; args.splice(i, v && !v.startsWith('--') ? 2 : 1); return v && !v.startsWith('--') ? v : true; };
// What the player is shown goes through out(); run() swaps it to capture.
let out = s => process.stdout.write(s);

function opsDir(run) { return path.join(ODIR, run); }
function oplog(run, rec) {
  try { fs.mkdirSync(opsDir(run), { recursive: true }); fs.appendFileSync(path.join(opsDir(run), 'operator.jsonl'), JSON.stringify(Object.assign({ t: new Date().toISOString() }, rec)) + '\n'); }
  catch (e) { process.stderr.write('[blind-play] operator log: ' + e.message + '\n'); }
}
function say(lines) {
  for (const l of [].concat(lines)) {
    if (!playerLineOk(l)) { out(SAY.bad + '\n'); return; }
  }
  out([].concat(lines).join('\n') + '\n');
}

// ---------------------------------------------------------------- client
function currentRun() { try { return fs.readFileSync(path.join(ODIR, 'current'), 'utf8').trim(); } catch (e) { return null; } }
function request(run, body) {
  let d;
  try { d = JSON.parse(fs.readFileSync(path.join(opsDir(run), 'daemon.json'), 'utf8')); } catch (e) { return Promise.resolve({ down: true }); }
  return new Promise((resolve) => {
    const data = JSON.stringify(body);
    const req = http.request({ host: '127.0.0.1', port: d.port, method: 'POST', path: '/cmd', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } }, (res) => {
      let s = ''; res.on('data', c => { s += c; }); res.on('end', () => { try { resolve(JSON.parse(s)); } catch (e) { resolve({ lines: [SAY.bad], err: 'bad reply' }); } });
    });
    req.on('error', (e) => resolve({ down: true, err: e.message }));
    req.setTimeout(180000, () => { req.destroy(); resolve({ lines: [SAY.bad], err: 'timeout' }); });
    req.end(data);
  });
}

async function client(argv) {
  const verb = argv[0], flag = k => flagOf(argv, k);
  if (verb === 'start') {
    const run = argv[1];
    if (!run || !/^[A-Za-z0-9_-]+$/.test(run)) throw Error('usage: start <run> --seed N [--no-log] [--fixed] [--tile-day]');
    const seed = Number(flag('seed') || 1), noLog = !!flag('no-log'), fixed = !!flag('fixed'), tileDay = !!flag('tile-day');
    fs.mkdirSync(opsDir(run), { recursive: true }); fs.mkdirSync(path.join(PDIR, run), { recursive: true });
    fs.rmSync(path.join(opsDir(run), 'daemon.json'), { force: true });
    const logFd = fs.openSync(path.join(opsDir(run), "daemon.log"), "a");
    const child = spawn(process.execPath, [__filename, '__daemon', run, String(seed), noLog ? '1' : '0', fixed ? '1' : '0', tileDay ? '1' : '0'], { detached: true, stdio: ["ignore", logFd, logFd], env: process.env });
    child.unref();
    for (let i = 0; i < 720; i++) { // up to 6 minutes on a loaded machine
      await new Promise(r => setTimeout(r, 500));
      if (fs.existsSync(path.join(opsDir(run), 'daemon.json'))) break;
    }
    if (!fs.existsSync(path.join(opsDir(run), 'daemon.json'))) throw Error('daemon did not come up; see ' + path.join(opsDir(run), 'daemon.log'));
    fs.writeFileSync(path.join(ODIR, 'current'), run);
    out(SAY.started + '\n');
    process.stderr.write('[operator] ' + run + ' up; log ' + path.join(opsDir(run), 'operator.jsonl') + '\n');
    return;
  }
  const VERBS = ['look', 'tap', 'swipe', 'type', 'back', 'note', 'answer', 'status', 'stop'];
  if (!VERBS.includes(verb)) { say(SAY.bad); const r = currentRun(); if (r) oplog(r, { kind: 'error', err: 'unknown command', argv }); return; }
  // An explicit run name is the word after the verb when it names a run.
  let rest = argv.slice(1), run = null;
  if (rest.length && /^[A-Za-z0-9_-]+$/.test(rest[0]) && fs.existsSync(path.join(opsDir(rest[0]), 'daemon.json')) && !/^\d+$/.test(rest[0])) { run = rest[0]; rest = rest.slice(1); }
  run = run || currentRun();
  if (!run) { say(SAY.down); return; }
  const r = await request(run, { verb, args: rest });
  if (r.down) { say(SAY.down); oplog(run, { kind: 'error', err: 'daemon down ' + (r.err || ''), verb }); return; }
  if (r.err) oplog(run, { kind: 'error', err: r.err, verb, args: rest });
  if (verb === 'stop') { say([SAY.stopped]); return; }
  say(r.lines || [SAY.bad]);
}

// ---------------------------------------------------------------- daemon
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
function serveGame() {
  const srv = http.createServer((req, res) => {
    let u = decodeURIComponent(req.url.split('?')[0]);
    if (u === '/') u = '/index.html';
    const f = path.join(ROOT, u);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(fs.readFileSync(f));
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// The same landing draw as sim-harness.js (varied): its own stream.
function landingDraw(seed) {
  let lh = Math.imul((seed ^ 0x51ed) >>> 0, 2654435761) >>> 0;
  lh = (lh ^ (lh >>> 16)) >>> 0;
  const r = mulberry32(lh); r();
  return { clockBase: 1760400000000 + Math.floor(r() * 365) * 86400000, regionDraw: r() };
}

// What the page offers and where a tap lands: read only (never in --no-log).
const PROBE = `(() => {
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(e).visibility !== 'hidden'; };
  const ACT = 'button,a[href],input,select,textarea,summary,label,[role=button],[data-pl],[data-pl-act],[onclick],[tabindex]';
  const desc = e => { if (!e) return null; const d = {}; for (const k of Object.keys(e.dataset || {})) d[k] = String(e.dataset[k]).slice(0, 60); return { tag: e.tagName.toLowerCase(), cls: String(e.className || '').slice(0, 80), data: d, text: (e.innerText || e.value || e.getAttribute('aria-label') || '').trim().replace(/\\s+/g, ' ').slice(0, 90), disabled: !!e.disabled }; };
  const offers = [...document.querySelectorAll(ACT)].filter(vis).map(desc);
  return { text: (document.body.innerText || '').replace(/\\s+/g, ' ').trim(), offers };
})()`;
const HIT = `((x, y) => {
  const e = document.elementFromPoint(x, y);
  const ACT = 'button,a[href],input,select,textarea,summary,label,[role=button],[data-pl],[data-pl-act],[onclick],[tabindex]';
  const a = e && e.closest(ACT);
  const desc = n => { if (!n) return null; const d = {}; for (const k of Object.keys(n.dataset || {})) d[k] = String(n.dataset[k]).slice(0, 60); return { tag: n.tagName.toLowerCase(), cls: String(n.className || '').slice(0, 80), data: d, text: (n.innerText || n.value || '').trim().replace(/\\s+/g, ' ').slice(0, 90), disabled: !!n.disabled }; };
  const choices = a ? (a.closest('.pl-choices,.pl-card,.inlinecard,.card') || document.body).querySelectorAll('button:not([disabled]),[data-pl-act]').length : 0;
  return { at: desc(e), control: desc(a), siblingsEnabled: choices };
})`;
const GAME = `(() => {
  const G = globalThis.Scattering && Scattering.Game; if (!G || !G.state || !G.state.scholar) return { inGame: false };
  const s = G.state.scholar; let st = null; try { st = G.status(); } catch (e) { st = { err: String(e && e.message) }; }
  const v = G.state.village || {};
  return { inGame: true, day: s.day || 0, part: G.dayPart || 0, over: !!G.over, runEnd: G.state.runEnd || null, kcal: Math.round(s.kcal || 0), hp: s.hp, hunger: s.hunger, region: G.state.regionId || (G.activeRegion && G.activeRegion() && G.activeRegion().id) || null,
    px: G.map && G.map.px, py: G.map && G.map.py, tile: (() => { try { return G.playerTile().type; } catch (e) { return null; } })(), insideHaven: !!s.insideHaven, inCombat: !!(G.inCombat && G.inCombat()),
    roster: (v.roster || []).length, pantryDays: st && st.pantryDays, td: (() => { try { return Scattering.ui && Scattering.ui.tdState ? Scattering.ui.tdState() : null; } catch (e) { return { err: String(e && e.message) }; } })(), hyd: Math.round(s.hydration || 0), dayTicks: s.dayTicks, journey: s.journey ? { kind: s.journey.kind, leg: s.journey.leg } : null, status: st };
})()`;

async function daemon(run, seed, noLog, fixed, tileDay) {
  const pw = require(process.env.PLAYWRIGHT || 'playwright');
  const OD = opsDir(run), PD = path.join(PDIR, run);
  fs.mkdirSync(OD, { recursive: true }); fs.mkdirSync(PD, { recursive: true });
  const log = rec => { if (!noLog) oplog(run, rec); };
  const srv = await serveGame();
  const base = 'http://127.0.0.1:' + srv.address().port;
  const land = landingDraw(seed);
  const ctx = await pw.chromium.launchPersistentContext(path.join(OD, 'profile'), Object.assign({
    headless: true, viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block',
  }, process.env.CHROME ? { executablePath: process.env.CHROME } : {}));
  await ctx.clock.install({ time: land.clockBase });
  await ctx.addInitScript((sd) => {
    let a = sd >>> 0;
    Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    Object.defineProperty(window, '__blindReseed', { value: (x) => { a = x >>> 0; }, enumerable: false });
  }, seed);
  const page = ctx.pages()[0] || await ctx.newPage();
  ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(300000); // a loaded machine is slow, not wrong
  const errors = [];
  page.on('pageerror', e => { errors.push(String(e && e.message || e)); log({ kind: 'pageerror', err: String(e && e.message || e) }); });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  // The landing region: the seed draws from the game's own playable list,
  // then the page reloads with the game's ?region= hook (a fresh page: the
  // first load only listed the regions).
  await page.goto(base + '/', { timeout: 300000 });
  await page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters, null, { timeout: 120000 });
  let region = null;
  if (!fixed) {
    const pool = await page.evaluate(() => (Scattering.Game.playableRegions ? Scattering.Game.playableRegions() : []).filter(r => (r.landingVariants || []).length).map(r => r.id));
    region = pool.length ? pool[Math.floor(land.regionDraw * pool.length)] : null;
    await page.goto(base + '/' + (region ? '?region=' + region : ''), { timeout: 300000 });
    await page.waitForFunction(() => globalThis.Scattering && Scattering.Game && Scattering.Game.data && Scattering.Game.data.monsters, null, { timeout: 120000 });
  }
  let prepared = null;
  if (tileDay) {
    // The prepared tile-day scene (see the header): seeded, saved, Continued by touch.
    await page.evaluate((x) => window.__blindReseed(x), seed);
    const key = await page.evaluate(() => {
      const G = Scattering.Game;
      G.genRoster('Columbus, Ohio'); G.newGame('Columbus, Ohio', null, G.generatedRoster[0].id); G.depart();
      if (Scattering.state.save(G.state) !== true) throw Error('save refused');
      return G.state.runKey;
    });
    await page.reload({ timeout: 300000 });
    await page.waitForFunction((k) => document.querySelector('button[data-load="' + k + '"]'), key, { timeout: 120000 });
    const r = await page.evaluate((k) => { const b = document.querySelector('button[data-load="' + k + '"]').getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; }, key);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [r] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForFunction(() => { const G = Scattering.Game; return G && G.state && G.state.scholar && !document.querySelector('button[data-load]'); }, null, { timeout: 120000 });
    await page.waitForTimeout(1500);
    prepared = 'tile day: new run through genRoster/newGame/depart with the first person offered, saved, reloaded and Continued by touch (runKey ' + key + ')';
  }
  // Pause the game clock at a fixed moment (not "now": load time varies),
  // so every run of the same seed sees the same clock.
  await ctx.clock.pauseAt(land.clockBase + 180000);
  // Loading draws a varying number of random numbers (timers that fire
  // while the page loads in real time): restart the seeded stream once the
  // title screen stands, so the first press meets the same stream every time.
  await ctx.clock.runFor(2000);
  await page.evaluate((x) => window.__blindReseed(x), seed);
  const st = { run, seed, noLog, region, clockBase: land.clockBase, n: 0, shots: 0, day: null, pending: [], answers: {}, ended: false, endAsked: false, lastFp: null };
  oplog(run, { kind: 'start', seed, noLog, region, clockBase: land.clockBase, startMs: land.clockBase, viewport: [W, H], root: ROOT, prepared });

  const settle = async () => { await ctx.clock.runFor(SETTLE_MS); await page.waitForTimeout(PAINT_MS); };
  const fingerprint = (text) => crypto.createHash('sha1').update(text || '').digest('hex').slice(0, 12);
  const readGame = async () => { try { return await page.evaluate(GAME); } catch (e) { log({ kind: 'error', err: 'game read ' + e.message }); return { inGame: false }; } };
  const readScreen = async () => { try { return await page.evaluate(PROBE); } catch (e) { log({ kind: 'error', err: 'probe ' + e.message }); return { text: '', offers: [] }; } };
  // After every action: the day, the end, the offers (logged), and the questions.
  const after = async (rec) => {
    if (noLog) return;
    const g = await readGame(), sc = await readScreen();
    rec.fpAfter = fingerprint(sc.text); rec.changed = rec.fpBefore ? rec.fpAfter !== rec.fpBefore : null;
    rec.day = g.inGame ? g.day : null; rec.part = g.inGame ? g.part : null; rec.inCombat = g.inCombat || false;
    rec.offers = sc.offers; rec.screenText = sc.text.slice(0, 2000);
    log(rec);
    if (g.inGame && st.day != null && g.day > st.day) {
      log({ kind: 'snapshot', day: g.day, prevDay: st.day, game: g });
      st.pending = QUESTIONS.map((q, i) => i + 1); st.askDay = st.day;
    }
    if (g.inGame && st.day == null) log({ kind: 'snapshot', day: g.day, first: true, game: g });
    if (g.inGame) st.day = g.day;
    if (g.inGame && (g.over || g.runEnd) && !st.ended) { st.ended = true; log({ kind: 'ended', game: g }); if (!st.endAsked) { st.pending = QUESTIONS.map((q, i) => i + 1); st.askDay = 'end'; st.endAsked = true; } }
  };
  const asking = () => [SAY.ask].concat(st.pending.map(i => i + '. ' + QUESTIONS[i - 1]));
  // an action that ended the day asks at once
  const done = () => ({ lines: st.pending.length ? [SAY.ok].concat(asking()) : [SAY.ok] });
  const before = async (verb, extra) => {
    if (noLog) return { verb };
    const sc = await readScreen(), g = await readGame();
    return Object.assign({ kind: 'action', verb, n: ++st.n, fpBefore: fingerprint(sc.text), dayBefore: g.inGame ? g.day : null, partBefore: g.inGame ? g.part : null }, extra || {});
  };
  // Each press starts the page's random stream from (seed, press number):
  // stray draws between presses (handlers on real-time animation events)
  // cannot shift what the next press meets. Same presses, same game.
  const reseed = async () => { st.acts = (st.acts || 0) + 1; const x = (Math.imul(seed ^ 0x9e3779b9, 2654435761) + Math.imul(st.acts, 0x85ebca6b)) >>> 0; await page.evaluate((v) => window.__blindReseed(v), x); };
  const touch = async (pts) => {
    await reseed();
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pts[0]] });
    for (let k = 1; k < pts.length; k++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [pts[k]] }); await page.waitForTimeout(16); }
    // A swipe rests on its last point before lifting: no fling, so the page
    // moves by exactly the finger's travel (a fling's coast depends on real
    // timing and would make the same swipe land differently).
    if (pts.length > 1) { const z = pts[pts.length - 1]; for (let k = 0; k < 8; k++) { await page.waitForTimeout(25); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [z] }); } }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  const num = (v, lo, hi) => { const n = Number(v); if (!Number.isFinite(n) || n < lo || n > hi) throw Error('bad number ' + v); return n; };

  async function handle(verb, args) {
    if (verb === 'stop') {
      oplog(run, { kind: 'stop', errors: errors.length });
      setTimeout(async () => { try { await ctx.close(); } catch (e) { process.stderr.write('close ' + e.message + '\n'); } srv.close(); api.close(); fs.rmSync(path.join(OD, 'daemon.json'), { force: true }); process.exit(0); }, 100);
      return { lines: [SAY.stopped] };
    }
    // Operator only (the client never forwards it): the saved games, for the
    // neutral check.
    if (verb === '__saves') return { saves: await page.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^(oversight|scattering)/.test(k)) o[k] = localStorage.getItem(k); } return o; }) };
    if (verb === 'status') { if (!noLog) { const g = await readGame(); if (g.inGame && (g.over || g.runEnd)) st.ended = true; } return { lines: [st.ended ? SAY.ended : SAY.running] }; }
    if (verb === 'note') {
      const text = args.join(' ').trim(); if (!text) throw Error('empty note');
      if (!noLog) { const g = await readGame(); log({ kind: 'note', n: ++st.n, text, day: g.day, part: g.part }); }
      return { lines: [SAY.noted] };
    }
    if (verb === 'answer') {
      const i = num(args[0], 1, 5), text = args.slice(1).join(' ').trim(); if (!text) throw Error('empty answer');
      if (!noLog) log({ kind: 'answer', n: ++st.n, q: i, question: QUESTIONS[i - 1], text, askedForDay: st.askDay == null ? st.day : st.askDay, day: st.day, unprompted: !st.pending.includes(i) });
      st.pending = st.pending.filter(x => x !== i);
      return { lines: st.pending.length ? asking() : [SAY.noted] };
    }
    if (st.pending.length) { log({ kind: 'blocked', verb, pending: st.pending.slice() }); return { lines: asking() }; }
    if (verb === 'look') {
      const f = path.join(PD, 'screen-' + String(++st.shots).padStart(5, '0') + '.png');
      await page.screenshot({ path: f, scale: 'css', animations: 'disabled' });
      if (!noLog) { const sc = await readScreen(), g = await readGame(); log({ kind: 'look', n: ++st.n, shot: f, fp: fingerprint(sc.text), day: g.day, part: g.part, offers: sc.offers, screenText: sc.text.slice(0, 2000) }); }
      return { lines: [f.replace(/\\/g, '/')] };
    }
    if (st.ended && !noLog) return { lines: [SAY.over] };
    if (verb === 'tap') {
      const x = num(args[0], 0, W - 1), y = num(args[1], 0, H - 1);
      const rec = await before('tap', { x, y });
      if (!noLog) { try { rec.hit = await page.evaluate(`(${HIT})(${x}, ${y})`); } catch (e) { rec.hit = null; log({ kind: 'error', err: 'hit ' + e.message }); } }
      await touch([{ x, y }]);
      await settle(); await after(rec);
      return done();
    }
    if (verb === 'swipe') {
      const [x1, y1, x2, y2] = [num(args[0], 0, W - 1), num(args[1], 0, H - 1), num(args[2], 0, W - 1), num(args[3], 0, H - 1)];
      const rec = await before('swipe', { x1, y1, x2, y2 });
      const pts = []; for (let k = 0; k <= 12; k++) pts.push({ x: x1 + (x2 - x1) * k / 12, y: y1 + (y2 - y1) * k / 12 });
      await touch(pts); await page.waitForTimeout(300); await settle(); await after(rec);
      return done();
    }
    if (verb === 'type') {
      const text = args.join(' '); if (!text) throw Error('empty text');
      const rec = await before('type', { text });
      await reseed(); await cdp.send('Input.insertText', { text }); await settle(); await after(rec);
      return done();
    }
    if (verb === 'back') {
      // The phone's back button: an Escape key press to the page (a browser
      // history step would leave the game).
      const rec = await before('back');
      await reseed(); await page.keyboard.press('Escape'); await settle(); await after(rec);
      return done();
    }
    throw Error('unknown verb ' + verb);
  }
  let chain = Promise.resolve();
  const api = http.createServer((req, res) => {
    let s = ''; req.on('data', c => { s += c; });
    req.on('end', () => {
      chain = chain.then(async () => {
        let out;
        try { const b = JSON.parse(s); out = await handle(b.verb, b.args || []); }
        catch (e) { out = { lines: [SAY.bad], err: e.message }; oplog(run, { kind: 'error', err: e.message, body: s.slice(0, 300) }); }
        res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(out));
      });
    });
  });
  await new Promise(r => api.listen(0, '127.0.0.1', r));
  await settle();
  fs.writeFileSync(path.join(OD, 'daemon.json'), JSON.stringify({ port: api.address().port, pid: process.pid, game: base }));
}

if (require.main !== module) { /* required for its constants */ }
else if (argv[0] === '__daemon') {
  daemon(argv[1], Number(argv[2]), argv[3] === '1', argv[4] === '1', argv[5] === '1').catch(e => { process.stderr.write('[blind-play daemon] ' + (e && e.stack || e) + '\n'); process.exit(1); });
} else {
  // A player's command shows nothing but its fixed line: errors go to the
  // operator log (and to stderr only for the operator's own start/stop).
  client(argv).catch(e => { const r = currentRun(); if (r) oplog(r, { kind: 'error', err: String(e && e.stack || e) }); if (argv[0] === 'start' || argv[0] === 'stop') process.stderr.write('[operator] ' + e.message + '\n'); say(SAY.bad); });
}
// run(args): one command as the player would type it; returns exactly what
// they would be shown (for the leak and neutral checks).
async function run(args) {
  let shown = '';
  const was = out; out = s => { shown += s; };
  try { await client(args.slice()); } catch (e) { const r = currentRun(); if (r) oplog(r, { kind: 'error', err: e.message }); say(SAY.bad); }
  finally { out = was; }
  return shown;
}
module.exports = { QUESTIONS, SAY, playerLineOk, landingDraw, request, run, PDIR, ODIR };
