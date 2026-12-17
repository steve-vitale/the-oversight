// Browser proof for C6 (villagers' own roads at the evening and the fire).
// Run: NODE_PATH=<a node_modules with playwright> node evidence/2026-12-16/roads-phone/driver.cjs [stage]
// Chromium via Playwright, phone context (390x844 and 390x736, touch,
// mobile), service workers blocked, the disposable no-cache server in
// serve.cjs on a free loopback port (stopped at the end). Every press is a
// touch tap on the actual control. Screenshots and a trace JSON land beside
// this file.
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { start } = require('./serve.cjs');
const OUT = __dirname;
const log = [];
const note = (m) => { log.push(m); console.log(m); };

async function visibleButtons(p) {
  return p.$$eval('button, .itempick', bs => bs.filter(b => b.offsetParent && !b.disabled).map(b => ({ t: (b.innerText || '').trim().split(/\s+/).join(' ').slice(0, 60), id: b.id || '', pl: (b.dataset && (b.dataset.pl || b.dataset.plKind || '')) || '', cls: b.className || '' })));
}
async function tapText(p, re, what) {
  const els = await p.$$('button, .itempick');
  for (const el of els) {
    if (!(await el.isVisible())) continue;
    if (await el.isDisabled().catch(() => false)) continue;
    const t = (await el.innerText()).trim();
    if (re.test(t)) { await el.tap(); note(`tap ${what || re}: "${t.split(/\s+/).join(' ').slice(0, 50)}"`); await p.waitForTimeout(900); return true; }
  }
  return false;
}

async function opening(p) {
  await p.tap('#b-new'); note('tap New Expedition'); await p.waitForTimeout(1200);
  for (let i = 0; i < 30; i++) {
    if (await p.$('.pl')) { note('the play loop is up'); return true; }
    const picks = await p.$$('.itempick:not(.sel)');
    const go = await p.$('#b-go');
    if (go && picks.length && await go.isDisabled()) { await picks[0].tap(); await p.waitForTimeout(300); continue; }
    if (go && !(await go.isDisabled())) { await go.tap(); note('tap This is me. Begin.'); await p.waitForTimeout(1200); continue; }
    if (await p.$('#b-name-go')) { await p.tap('#b-name-go'); note('tap Begin (expedition named)'); await p.waitForTimeout(1500); continue; }
    if (await p.$('.origin-pick')) { await p.tap('.origin-pick'); note('tap the first home town'); await p.waitForTimeout(1200); continue; }
    if (await tapText(p, /^I am /, 'the first person')) continue;
    if (await tapText(p, /Choose your story|Continue|Begin|Wake|Go on|Next|Step|Enter|Open|Get up|Look/i, 'onward')) continue;
    const b = await visibleButtons(p);
    // One way on (a story beat's single button): take it.
    const only = b.filter(x => !/Codex|Records|About|Share|Settings/i.test(x.t));
    if (only.length === 1 && only[0].id) { await p.tap('#' + only[0].id); note(`tap the only way on: "${only[0].t}"`); await p.waitForTimeout(1200); continue; }
    if (only.length === 1) {
      const els = await p.$$('button');
      let tapped = false;
      for (const el of els) { if (await el.isVisible() && (await el.innerText()).trim().split(/\s+/).join(' ').slice(0, 60) === only[0].t) { await el.tap(); tapped = true; break; } }
      if (tapped) { note(`tap the only way on: "${only[0].t}"`); await p.waitForTimeout(1200); continue; }
    }
    note('stuck at: ' + JSON.stringify(b.slice(0, 8)));
    return false;
  }
  return !!(await p.$('.pl'));
}

async function shoot(p, name) {
  const f = path.join(OUT, name + '.png');
  await p.screenshot({ path: f });
  note('screenshot ' + name + '.png');
}

async function layout(p) {
  return p.evaluate(() => {
    const vh = window.innerHeight, docH = document.scrollingElement.scrollHeight;
    const box = (sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom) }; };
    return { vh, docH, roads: box('.pl-roads') || box('.pl-voice'), primary: box('.pl-primary'), title: box('.pl-title') };
  });
}

(async () => {
  const stage = process.argv[2] || 'proof';
  const srv = await start(0);
  const port = srv.address().port;
  note(`server 127.0.0.1:${port} (disposable)`);
  const b = await chromium.launch();
  const result = { stage, port, steps: log, views: {} };
  try {
    for (const [w, h] of [[390, 844], [390, 736]]) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, serviceWorkers: 'block' });
      const p = await ctx.newPage();
      const errors = [];
      p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text().slice(0, 200)); });
      p.on('pageerror', e => errors.push('pageerror: ' + e.message.slice(0, 200)));
      note(`--- ${w}x${h}`);
      await p.goto(`http://127.0.0.1:${port}/`);
      await p.waitForTimeout(3000);
      const ok = await opening(p);
      if (!ok) { await shoot(p, `fail-opening-${w}x${h}`); throw Error('opening did not reach the play loop'); }
      await shoot(p, `00-dawn-${w}x${h}`);
      note('dawn buttons: ' + JSON.stringify((await visibleButtons(p)).map(x => x.t + (x.pl ? ' [' + x.pl + ']' : ''))));
      // PREPARED SCENE (labelled): yesterday's dawn record stands for every
      // villager (the endDay wrap writes it at each real dawn; this is day 1,
      // so none has happened yet), then the game's own calls give three
      // villagers a day's growth: a new power (npcGrantAbility), a track
      // level, a power used out in the world (their own record). Their
      // sharing temperaments are set so all three voices show.
      const prep = process.env.NOPREP ? { control: 'no news prepared' } : await p.evaluate(() => {
        const G = window.Scattering.Game, v = G.state.village;
        const ids = v.roster.filter(id => id !== G.villagerId && !(G.getPerson(id) || {}).dead).slice(0, 3);
        const tem = ['selfish', 'generous', 'pragmatic'];
        ids.forEach((id, i) => { const pp = G.getPerson(id); pp.personality = Object.assign({}, pp.personality, { sharing: tem[i] }); });
        v.roadSnap = { day: G.state.scholar.day || 1, people: G.villagerRoadSnapshot() };
        const card = (G.data.abilities || []).find(a => a.lane === 'magic' && a.path === 'hunter' && !(a.unlock && a.unlock.type === 'ascension'));
        G.npcGrantAbility(ids[0], card.id);
        const x = G.npcXp(ids[1]); x.granted.craft = (x.granted.craft || 0) + 1;
        G.tele('godpath_verb', { ability: 'leech', verb: 'leech_stance', who: ids[2] });
        return { ids, names: ids.map(id => G.displayName(id)), news: G.villagerRoadsTonight() };
      });
      note('prepared: ' + JSON.stringify(prep));
      // The day at Haven: the dawn's own choices (stay home if offered, else
      // go out and come back), until the evening screen is up.
      for (let i = 0; i < 12 && !(await p.$('.pl-evening')); i++) {
        // The System's offer sheet is over every screen until one is taken.
        const offer = (await p.$$('#sheet-root button')).find(Boolean);
        if (offer && await offer.isVisible()) { await offer.tap(); note('tap the first System offer'); await p.waitForTimeout(900); continue; }
        if (await tapText(p, /^Stay|Stay at Haven|Rest at Haven|A day at Haven/i, 'stay')) continue;
        if (await tapText(p, /Head home|Back to Haven|Home/i, 'home')) continue;
        if (await tapText(p, /^Tend|Haven/i, 'a day at Haven')) continue;
        if (await tapText(p, /Set out|Go on/i, 'out')) continue;
        note('no way to the evening: ' + JSON.stringify((await visibleButtons(p)).map(x => x.t)));
        break;
      }
      if (!(await p.$('.pl-evening'))) { await shoot(p, `fail-evening-${w}x${h}`); throw Error('never reached the evening'); }
      const eve = await layout(p);
      const voice = await p.$eval('.pl-voice', e => e.innerText).catch(() => null);
      note(`evening: voice=${JSON.stringify(voice)} layout=${JSON.stringify(eve)}`);
      await shoot(p, `01-evening-${w}x${h}`);
      // Go to the fire (the evening's primary button), by touch.
      const fire = await p.$('[data-pl="fire"]');
      if (!fire) throw Error('no Go to the fire');
      await fire.tap(); note('tap Go to the fire'); await p.waitForTimeout(1200);
      const night = await layout(p);
      const roads = await p.$eval('.pl-roads', e => e.innerText).catch(() => null);
      note(`fire: roads=${JSON.stringify(roads)} layout=${JSON.stringify(night)}`);
      await shoot(p, `02-fire-${w}x${h}`);
      // Sleep (the real button): the dawn runs through the time-settlement
      // chain and the endDay wrap records each road again, so yesterday's
      // growth is no longer news.
      const sleep = await p.$('[data-pl="sleep"]');
      let dawn = null;
      if (sleep) {
        await sleep.tap(); note('tap Sleep'); await p.waitForTimeout(2500);
        dawn = await p.evaluate(() => { const G = window.Scattering.Game, v = G.state.village; return { day: G.state.scholar.day, snapDay: v.roadSnap && v.roadSnap.day, news: G.villagerRoadsTonight().length }; });
        note('after Sleep: ' + JSON.stringify(dawn));
        await shoot(p, `03-next-dawn-${w}x${h}`);
      }
      result.views[`${w}x${h}`] = { prep, evening: { voice, layout: eve }, fire: { roads, layout: night }, dawn, errors };
      await ctx.close();
    }
  } catch (e) {
    note('FAILED: ' + e.message);
    result.failed = e.message;
  } finally {
    await b.close();
    srv.close();
    note('server stopped');
    fs.writeFileSync(path.join(OUT, `trace-${stage}.json`), JSON.stringify(result, null, 1));
  }
})();
