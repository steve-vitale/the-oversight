// Browser proof for the field choices (hunt, forage, fish) in the play
// loop's place scene, at a phone viewport, through the real controls.
//
//   NODE_PATH=<dir with playwright> node evidence/2026-12-16/field-depth/browser-proof.js <outDir> [height] [seed]
//
// Serves this worktree from a disposable loopback server on a free port,
// starts a fresh game through the real onboarding taps (Math.random seeded
// in the page so the run can be repeated; timers still make runs differ),
// picks a character whose background carries a fishing line when one is
// offered, sets out on a Hunt, and at each place on the route taps the
// field choices: the hunt by its rows (strike when offered, else creep, else
// hold), then the first forage patch, then a cast. Every press is a touch
// tap on the rendered button. Before/after state is read from the page
// (read-only: fieldRead/fieldChoices and the scholar), and a screenshot is
// taken before and after each kind. Writes trace.json and PNGs to outDir.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const pw = require('playwright');
const ROOT = path.resolve(__dirname, '../../..');
const OUT = path.resolve(process.argv[2] || '.');
const H = +(process.argv[3] || 844);
const SEED = +(process.argv[4] || 3);
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };

function serve() {
  return new Promise(res => {
    const srv = http.createServer((q, r) => {
      let p = decodeURIComponent(q.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(ROOT, p);
      if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
      fs.readFile(f, (e, b) => {
        if (e) { r.writeHead(404); return r.end('nf'); }
        r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        r.end(b);
      });
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}

(async () => {
  const srv = await serve();
  const port = srv.address().port;
  const trace = { viewport: [390, H], seed: SEED, port, steps: [], console: [] };
  const b = await pw.chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  await ctx.addInitScript(`(function(){var a=${SEED};Math.random=function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};})();`);
  const pg = await ctx.newPage();
  pg.on('pageerror', e => trace.console.push('pageerror ' + e.message));
  pg.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/AudioContext|Service Worker|Offline worker/.test(m.text())) trace.console.push(m.type() + ' ' + m.text().slice(0, 300)); });
  const wait = ms => pg.waitForTimeout(ms);
  const tapText = async (re, root) => {
    const el = pg.locator(root || 'button:visible, .pl-choice:visible').filter({ hasText: re }).first();
    await el.tap({ timeout: 6000 });
    await wait(900);
  };
  // A field row: tapped where it is drawn; when the screen keeps it in
  // "More here", that list is opened first (the player's own way to it).
  const tapField = async label => {
    const re = new RegExp('^' + label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const vis = await pg.locator('.pl-field:visible').filter({ hasText: re }).count();
    if (!vis) { await tapText(/More here/); trace.steps.push({ opened: 'More here', for: label }); }
    await tapText(re, '.pl-field:visible');
  };
  const shot = async name => { await pg.screenshot({ path: path.join(OUT, name) }); trace.steps.push({ shot: name }); };
  const read = () => pg.evaluate(() => {
    const G = Scattering.Game, s = G.state.scholar, r = G.fieldRead ? G.fieldRead() : null;
    return {
      place: G.journeyPlaceName ? G.journeyPlaceName() : null, tile: G.playerTile().type, at: [s.mx, s.my], ticks: s.dayTicks, kcal: Math.round(s.kcal), hp: s.health,
      animal: r && r.animal ? { name: r.animal.name, mood: r.animal.mood, dist: r.animal.dist } : null, wind: r ? r.wind : null,
      choices: (G.fieldChoices ? G.fieldChoices() : []).map(c => ({ id: c.id, label: c.label, promise: c.promise })),
      inv: s.inventory.length, pack: s.inventory.slice(-6).map(i => i.name + (i.lump ? ' (lump)' : '')),
      shown: [...document.querySelectorAll('.pl-field')].filter(e => e.offsetParent).map(e => e.textContent.trim().replace(/\s+/g, ' ')),
      log: (G.log || []).slice(-2).map(l => String(l.text || l).slice(0, 160)),
    };
  });

  try {
  await pg.goto(`http://127.0.0.1:${port}/index.html`);
  await wait(2500);
  // Onboarding, by touch.
  await tapText(/New Expedition/); await tapText(/Choose your story/); await tapText(/rural Vermont/);
  await wait(800);
  const pick = await pg.evaluate(() => {
    const bs = [...document.querySelectorAll('button')].filter(b => b.offsetParent && /^I am/.test(b.textContent.trim()));
    const i = bs.findIndex(b => /trail crew|fish/i.test((b.closest('.card') || b).textContent));
    return i < 0 ? 0 : i;
  });
  await pg.locator('button:visible').filter({ hasText: /^I am/ }).nth(pick).tap(); await wait(1200);
  // Five things grabbed: a fishing line and a weapon first when offered.
  const picks = await pg.evaluate(() => {
    const cards = [...document.querySelectorAll('.itempick')].map((e, i) => ({ i, t: e.textContent }));
    const rank = c => /fishing line|hooks/i.test(c.t) ? 0 : /\b(bow|spear|knife|hatchet|sling|axe)\b/i.test(c.t) ? 1 : 2;
    return cards.sort((a, b) => rank(a) - rank(b) || a.i - b.i).slice(0, 5).map(c => c.i).sort((a, b) => a - b);
  });
  trace.steps.push({ grabbed: picks });
  for (const n of picks) { await pg.locator('.itempick').nth(n).tap(); await wait(300); }
  await tapText(/This is me/); await wait(1200);
  await tapText(/Begin/); await wait(2000);
  await tapText(/Open your eyes/); await wait(2000);
  await tapText(/Join the others/); await wait(2500);
  try { await tapText(/days ago|this week/); await wait(1200); } catch (e) { trace.steps.push({ note: "no gift sheet this run" }); }
  // PREPARED (PREP_LINE=1, labelled in the trace): a fishing line put in
  // the pack by script when the onboarding offered none (a trail crew or
  // fishing background is the natural way to carry one). The cast itself is
  // still pressed on its own row.
  if (process.env.PREP_LINE) {
    const had = await pg.evaluate(() => {
      const G = Scattering.Game, s = G.state.scholar;
      if (G.hasItem('fishing_line')) return true;
      s.inventory.push({ itemId: 'fishing_line', name: 'Fishing line', units: 1, kg: 0.1, kcalEach: 0, spoilDay: 9999 });
      return false;
    });
    trace.prepared = had ? 'none: the bearer already carried a line' : 'a fishing line was put in the pack by script (PREP_LINE)';
  }
  // Dawn: a Hunt.
  await tapText(/Hunt\s*What runs/);
  // With a line in the pack, take the way that passes water (by "Another
  // way", the screen's own control), so the same day can hold a cast.
  const wet = await pg.evaluate(() => {
    const G = Scattering.Game;
    if (!G.hasItem('fishing_line')) return -1;
    const k = G.journeyKinds().find(j => j.id === 'hunt');
    const isWet = p => (p.path || []).concat([p.target]).some(c => { const t = G.tileAt(c.x, c.y); return t && /^(creek|pond|wetland|lake|river)$/.test(t.type); });
    return k ? k.plans.findIndex(isWet) : -1;
  });
  trace.steps.push({ line: wet >= -0, wetRoute: wet });
  for (let i = 0; i < wet; i++) await tapText(/Another way/);
  await tapText(/Set out/); await wait(2500);
  trace.steps.push({ arrive: await read() });
  const did = { hunt: false, forage: false, fish: false };
  for (let leg = 0; leg < 3; leg++) {
    let st = await read();
    // Hunt: by the rows the scene offers.
    if (st.animal) {
      await shot(`hunt-${leg}-before.png`);
      for (let i = 0; i < 12; i++) {
        st = await read();
        if (!st.animal) break;
        const hunt = st.choices.filter(c => /^(strike|creep|hold|chase|walk)$/.test(c.id));
        const stuck = trace.steps.length && trace.steps[trace.steps.length - 1].after && st.animal && trace.steps[trace.steps.length - 1].before.animal && st.animal.dist >= trace.steps[trace.steps.length - 1].before.animal.dist;
        const want = hunt.find(c => c.id === 'strike') || (stuck && hunt.find(c => c.id === 'walk')) || hunt.find(c => c.id === 'creep') || hunt.find(c => c.id === 'chase') || hunt.find(c => c.id === 'hold') || hunt.find(c => c.id === 'walk');
        if (!want) break;
        try { await tapField(want.label); }
        catch (e) { trace.steps.push({ hunt: 'tap failed', want, err: e.message.split('\n')[0] }); break; }
        await wait(900);
        const after = await read();
        trace.steps.push({ hunt: want.label, promise: want.promise, before: { animal: st.animal, at: st.at, kcal: st.kcal }, after: { animal: after.animal, at: after.at, kcal: after.kcal, pack: after.pack, log: after.log } });
        did.hunt = true;
        if (want.id === 'strike') { await shot(`hunt-${leg}-strike.png`); if (!after.animal) break; }
      }
      await shot(`hunt-${leg}-after.png`);
    }
    st = await read();
    // Forage: the first patch.
    const patch = st.choices.find(c => /^patch:/.test(c.id));
    if (patch && !did.forage) {
      await shot(`forage-${leg}-before.png`);
      const inv0 = st.inv;
      await tapField(patch.label); await wait(1500);
      const after = await read();
      trace.steps.push({ forage: patch.label, promise: patch.promise, got: after.pack.slice(-(after.inv - inv0 || 1)), ticks: after.ticks - st.ticks });
      await shot(`forage-${leg}-after.png`);
      did.forage = true;
    }
    st = await read();
    const cast = st.choices.find(c => /^cast:/.test(c.id));
    if (cast && !did.fish) {
      await shot(`fish-${leg}-before.png`);
      await tapField(cast.label); await wait(1500);
      const after = await read();
      trace.steps.push({ fish: cast.label, promise: cast.promise, kcalPaid: st.kcal - after.kcal, ticks: after.ticks - st.ticks, pack: after.pack, log: after.log });
      await shot(`fish-${leg}-after.png`);
      did.fish = true;
    }
    if (did.hunt && did.forage && did.fish) break;
    // On along the route (the play loop's own control).
    try { await tapText(/^(Go on|On to|Onward|Continue to|Head on)/); await wait(2500); }
    catch (e) { trace.steps.push({ route: 'no onward control', buttons: await pg.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent).map(b => b.textContent.trim().slice(0, 40))) }); break; }
    trace.steps.push({ arrive: await read() });
  }
  trace.did = did;
  } catch (e) {
    // A failed pilot is kept: its trace, the buttons on screen and a shot.
    trace.failed = e.message.split('\n')[0];
    trace.buttons = await pg.evaluate(() => [...document.querySelectorAll('button,.pl-choice')].filter(b => b.offsetParent).map(b => b.textContent.trim().replace(/\s+/g, ' ').slice(0, 60))).catch(() => null);
    await pg.screenshot({ path: path.join(OUT, 'failed.png') }).catch(() => {});
  }
  fs.writeFileSync(path.join(OUT, 'trace.json'), JSON.stringify(trace, null, 1));
  console.log(JSON.stringify({ did: trace.did, failed: trace.failed, console: trace.console.length }));
  await b.close();
  srv.close();
})().catch(e => { console.error(e); process.exit(1); });
