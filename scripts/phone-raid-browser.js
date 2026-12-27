#!/usr/bin/env node
'use strict';
// A raid answered with a fight, on a phone, by trusted touch, from the card to
// the ending (raidFight.js). Prepared: the band is at the treeline.
//   node scripts/phone-raid-browser.js [--out dir] [--seed n] [--only scene] [--control-words] [--control-seen]
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const setUp = () => {
  const G = Scattering.Game, s = G.state.scholar, v = G.state.village, f1 = n => String(n).split(' ')[0];
  G.map.px = v.px ?? 4; G.map.py = v.py ?? 4; G.state.journey = null; s.animal = null; s.day = 20; s.knackChosen = true; s.kcal = 2200; s.health = 100; s.activeQuest = null;
  G.state.worldMonsters = []; v.away = {}; G.stockPantry(60000, 'scene');
  const ov = G.state.otherVillages[0]; if (!Array.isArray(ov.roster)) G.genVillageRoster(ov);
  const fc = G.ensureFaces(ov), up = ov.roster.filter(p => p.alive !== false && p.age >= 18), champ = up.find(p => f1(p.name) === f1(fc.champion.name)) || up[0];
  fc.champion.name = champ.name; champ.temperament = 'bold';
  const go = [champ].concat(up.filter(p => p !== champ).slice(0, 3));
  G.state.pendingRaidDefense = { villageId: ov.id, champion: champ.name, raiders: go.slice(1).map(p => f1(p.name)), party: go.map(p => ({ id: p.id, name: p.name, temperament: p.temperament })), demand: 5000, day: 20 };
};
const state = H => H.page.evaluate(() => { const G = Scattering.Game, f = G.tbfight; return { on: !!(f && !f.over), mine: !!(f && !f.over && G.tbIsPlayerTurn()), them: f ? f.fighters.filter(x => x.raider).length : 0, up: f ? f.fighters.filter(x => x.raider && x.alive && !x.fled && !x.knelt).length : 0, ours: f ? f.fighters.filter(x => x.kind === 'villager').length : 0, hp: Math.round(G.state.scholar.health) }; });
async function toTheCard(H) {
  await H.newRun(setUp);
  if (await H.has('[data-pl="stay"]')) { await H.tap('[data-pl="stay"]'); await H.sheets(); }
  await H.shot('card'); await H.fits('the card');
  await H.tap('[data-pl-line^="ask:raiddef"]'); await H.shot('asked');
  await H.tap('[data-plh-ask^="raiddef"][data-c="fight"]');
  await H.page.waitForTimeout(900);
  const s = await state(H);
  H.check('"Fight them" is a fight on the board', s.on && s.them === 4 && s.ours >= 2, s);
  await H.fits('the fight'); await H.shot('board');
}
// What a thumb would do next on the board: strike whoever is beside you, else step toward the nearest, else wait.
const next = H => H.page.evaluate(() => {
  const G = Scattering.Game, p = G.tbFighter('p'), D = m => Math.max(Math.abs(m.mx - p.mx), Math.abs(m.my - p.my));
  const foes = G.tbfight.fighters.filter(x => x.kind === 'hostile' && x.alive && !x.fled).sort((a, b) => D(a) - D(b)), t = foes[0];
  const cell = m => `[data-cx="${m.mx}"][data-cy="${m.my}"]`;
  if (t && !p.acted && D(t) <= 1) return { strike: cell(t), many: foes.filter(x => D(x) <= 1).length > 1 };
  if (t && p.moveLeft > 0 && D(t) > 1) { const q = Scattering.combat.stepToward(p.mx, p.my, t.mx, t.my, (x, y) => !G.tbCanOccupy(p, x, y), null, G.tbGridMax()); if (q) return { step: cell({ mx: q.x, my: q.y }) }; }
  return { wait: true };
});
const ended = async (H, turns) => {
  const s = await state(H), log = await H.page.evaluate(() => (Scattering.Game.log || Scattering.Game.state.log || []).map(x => String((x && x.text) || x)).filter(t => /drive them off|The line breaks/.test(t)).slice(-1)[0] || null);
  H.check('it was fought to an end and settled', !s.on && !!log, { turns, s, log });
  await H.shot('after'); await H.fits('after it');
  for (let i = 0; i < 4 && await H.has('[data-sheetbtn]'); i++) { await H.shot('sheet-' + i); await H.tap('[data-sheetbtn]'); }
  H.check('there is a screen to go on from', await H.page.evaluate(() => [...document.querySelectorAll('.pl button, .btn')].some(b => b.offsetParent)));
  await H.shot('home');
};
const SCENES = {
  async raid(H) {
    await toTheCard(H);
    let turns = 0, mid = false;
    for (; turns < 120; turns++) {
      const s = await state(H); if (!s.on) break;
      if (!s.mine) { await H.page.waitForTimeout(400); continue; }
      const n = await next(H);
      if (n.strike) { await H.tap('#c-strike'); if (n.many) await H.tap(n.strike); } else if (n.step) await H.tap(n.step); else await H.tap('#c-wait');
      if (turns >= 6 && !mid) { mid = true; await H.shot('mid'); await H.fits('in the middle of it'); }
    }
    await ended(H, turns);
  },
  // What anybody at Haven can see of the band before the answer is given (theirThings.js).
  async seen(H) {
    await H.newRun(setUp);
    if (process.argv.includes('--control-seen')) await H.page.evaluate(() => { Scattering.Game.raidArmsSeen = () => ''; });
    if (await H.has('[data-pl="stay"]')) { await H.tap('[data-pl="stay"]'); await H.sheets(); }
    await H.tap('[data-pl-line^="ask:raiddef"]');
    const r = await H.page.evaluate(() => {
      const G = Scattering.Game, pr = G.state.pendingRaidDefense, want = G.raidArmsSeen(G._otherVillage(pr.villageId), G._raidFoes(pr, G._otherVillage(pr.villageId)));
      const fight = document.querySelector('[data-plh-ask^="raiddef"][data-c="fight"]'), box = [...document.querySelectorAll('.pl *')].filter(e => e.getClientRects().length && /at the treeline/.test(e.textContent) && !e.querySelector('button')).pop();
      const b = box && box.getBoundingClientRect(), t = box ? box.textContent.replace(/\s+/g, ' ') : '';
      return { want, text: t, shown: !!want && t.includes(want), whole: !!b && b.top >= 0 && b.bottom <= innerHeight && box.scrollWidth <= box.clientWidth + 1 && box.scrollHeight <= box.clientHeight + 1, fight: !!fight && fight.getBoundingClientRect().bottom <= innerHeight };
    });
    H.check('how they are armed is said before you pay, hold or fight', r.shown, r);
    H.check('all of it can be read, with the choices on the same screen', r.whole && r.fight, r);
    await H.fits('the band looked at'); await H.shot('seen');
    await H.tap('[data-plh-ask^="raiddef"][data-c="fight"]'); await H.page.waitForTimeout(900);
    const h = await H.page.evaluate(() => { const G = Scattering.Game; return G.tbfight.fighters.filter(x => x.raider).map(x => ({ hand: (G.fighterInHand(x) || {}).id || null, blow: x.wbonus, is: ((G.fighterInHand(x) || {}).weapon || {}).bonus || 0, bow: /ranged/.test(((G.fighterInHand(x) || {}).weapon || {}).type) })); });
    H.check('and the hands drawn on the board are what they strike with', h.length === 4 && h.every(x => x.bow ? x.blow === 0 : x.blow === x.is), h);
    await H.shot('hands');
  },
  // What the band says as it fights, read off the screen (migration.json raids.lines).
  // The board shows one line at a time and what a blow did is always the later one, so the
  // blows are read under Messages.
  async words(H) {
    await toTheCard(H);
    if (process.argv.includes('--control-words')) await H.page.evaluate(() => { Scattering.Game.raiderLine = () => null; });
    const read = () => H.page.evaluate(() => {
      const G = Scattering.Game, L = G.data.migration.raids.lines, text = document.body.innerText.replace(/\s+/g, ' '), names = G.tbfight ? G.tbfight.fighters.filter(x => x.raider).map(x => x.name) : [], theirs = [];
      const tail = l => l.split(/\{[nt]\}/).map(x => x.trim()).sort((a, b) => b.length - a.length)[0];
      for (const k in L) for (const l of L[k]) if (text.includes(tail(l))) theirs.push(k + ': ' + tail(l));
      const other = ['eyes shut, screaming', 'lashes out, panicking', 'like a cornered animal', 'all elbows and terror', 'crying now, still swinging', "It's drowning", 'never done this before', 'screams while they swing', 'desperate to end it', 'hands are shaking so hard', 'Aiming would mean deciding', 'horrified at their own arm', "a door that's stuck", 'like stopping would be worse', 'scrabbling', 'between a sob and a snarl', "a way out that isn't through you", 'Looking for an exit', 'the dark behind you', "they don't want to close", "Hoping you'll run first", "it isn't you", "Please don't", "They're crying now", "I don't want to do this", 'sobbing, stumbling', 'Panic has them by the throat', 'done fighting. Done with all of it', 'crying and swinging', 'want to die out here', 'we ATE together', 'Whatever it is, we can', 'almost conversationally', 'You picked the wrong person', "Don't make me do this", 'Sorry sorry sorry'].filter(t => text.includes(t));
      return { theirs, other, slot: /\{[nt]\}|\byou's\b/.test(text), names };
    });
    const theirs = new Set(), other = new Set(); let slot = false, shot = false;
    for (let i = 0; i < 160; i++) {
      const s = await state(H); if (!s.on) break;
      const r = await read(); r.theirs.forEach(x => theirs.add(x)); r.other.forEach(x => other.add(x)); slot = slot || r.slot;
      if (!s.mine) { await H.page.waitForTimeout(120); continue; }
      if (!shot && r.theirs.length) { shot = true; await H.shot('board-line'); await H.fits('their words'); }
      if (i > 3 && shot) {
        await H.tap('[data-field-panel="messages"]'); await H.page.waitForTimeout(300);
        const m = await read(); m.theirs.forEach(x => theirs.add(x)); m.other.forEach(x => other.add(x)); slot = slot || m.slot;
        if (m.theirs.some(x => /^strike/.test(x))) {
          // Messages opens at its oldest line: down to theirs, as a thumb would, and it has to be there to read.
          const seen = await H.page.evaluate(() => {
            const tails = Scattering.Game.data.migration.raids.lines.strike.map(l => l.split(/\{[nt]\}/).map(x => x.trim()).sort((a, b) => b.length - a.length)[0]);
            const e = [...document.querySelectorAll('p')].filter(q => q.getClientRects().length && tails.some(t => q.textContent.replace(/\s+/g, ' ').includes(t))).pop();
            if (!e) return null; e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(), at = document.elementFromPoint((b.left + b.right) / 2, b.top + 8);
            return { text: e.textContent, inView: b.top >= 0 && b.bottom <= innerHeight && !!at && (at === e || e.contains(at)) };
          });
          H.check('a blow of theirs can be read under Messages', !!seen && seen.inView, seen);
          await H.shot('messages'); break;
        }
        await H.tap('[data-field-close]');
      }
      await H.tap('#c-wait');
    }
    H.check('people who came for the stores speak as such', [...theirs].some(x => /^strike/.test(x)), [...theirs]);
    H.check('and none of it is the neighbour who hates doing this', !other.size, [...other]);
    H.check('every name is filled in', !slot);
  },
  // Closed and opened again in the middle.
  async reload(H) {
    await toTheCard(H);
    const k = await H.page.evaluate(() => { const G = Scattering.Game; if (Scattering.state.save(G.state) !== true) throw Error('save refused'); return G.state.runKey; }), was = await state(H);
    await H.page.reload(); await H.page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
    await H.tap('button[data-load="' + k + '"]'); await H.page.waitForTimeout(1500); await H.sheets();
    const now = await state(H);
    H.check('the band is still there after Continue', now.on && now.them === was.them && now.ours === was.ours, { was, now });
    await H.shot('continued');
  },
};
(async () => {
  const run = await P.open({ out: arg('out', path.join(os.tmpdir(), 'phone-raid-browser')), seed: Number(arg('seed', '4242')) });
  for (const h of [736, 844]) for (const k of Object.keys(SCENES).filter(k => arg('only', k) === k)) await run.session(h, k, SCENES[k]);
  await run.close('phone-raid-browser');
})().catch(e => { console.error(e); process.exit(1); });
