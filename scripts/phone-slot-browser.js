#!/usr/bin/env node
'use strict';
// The Timeslot's slot and the Influencer's followers on a phone, by trusted touch
// (sigW5.js tsLightSlot, sigW4.js spawnFan). Prepared: the beast is already met.
//   node scripts/phone-slot-browser.js [--out dir] [--seed n]
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const setUp = id => {
  const G = Scattering.Game, s = G.state.scholar, v = G.state.village;
  let at = null; G.map.tiles.forEach((r, y) => r.forEach((t, x) => { if (!at && !['haven', 'ruin'].includes(t.type) && Math.abs(x - 4) + Math.abs(y - 4) > 2) at = [x, y]; }));
  [G.map.px, G.map.py] = at; G.state.journey = null; s.animal = null; s.day = 60; s.knackChosen = true; s.kcal = 2200; s.health = 100; s.activeQuest = null; s.insideHaven = false; v.party = []; G.state.worldMonsters = [];
  G.state.systemArrived = true; G.state.villagerTricks = { [id]: true };
  for (const r of G.genDetail(...at)) r.fill('grass');
  G.startCombat(id);
  const f = G.tbfight, p = G.tbFighter('p'), m = f.fighters.find(q => q.kind === 'monster');
  f.fighters = f.fighters.filter(q => q === p || q === m); f.order = [p.key, m.key]; f.turnIdx = 0;
  G.tbStand(m, 2, 2); G.tbStand(p, 6, 6); m.telegraph = null; p.moveLeft = 3; p.acted = false;
  if (id === 'timeslot') Object.assign(m, { tsInit: true, tsIdx: 0, tsN: 2, tsHi: null, tsBump: false, tsBoring: 0 });
};
const state = H => H.page.evaluate(() => { const G = Scattering.Game, f = G.tbfight, p = f && G.tbFighter('p'), m = f && f.fighters.find(q => q.kind === 'monster' && !q.fanOf); return { on: !!(f && !f.over), mine: !!(f && !f.over && G.tbIsPlayerTurn()), at: p && [p.mx, p.my].join(), it: m && [m.mx, m.my].join(), venue: f && f.tsVenue, lit: f ? Object.keys(f.terraform || {}).filter(k => f.terraform[k] === 'slot') : [], fans: f ? f.fighters.filter(q => q.fanOf && q.alive && !q.fled).length : 0, seen: [...document.querySelectorAll('.cell.terr-slot')].filter(c => c.offsetParent).length, gone: !!(m && m.fled) }; });
const mine = async H => { for (let i = 0; i < 60; i++) { const s = await state(H); if (!s.on || s.mine) return s; await H.page.waitForTimeout(300); } return state(H); };
const hold = async H => { for (const q of ['#c-wait', '[data-pl-fc="end:hold"]', '[data-pl-fc="end:done"]']) if (await H.has(q)) { await H.tap(q); return mine(H); } throw Error('no way to hold still on screen'); };
const SCENES = {
  async slot(H) {
    await H.newRun(setUp, 'timeslot'); await mine(H); await H.shot('met'); await H.fits('the Timeslot');
    const a = await hold(H); await H.shot('lit'); await H.fits('the lit slot');
    // Away from Haven a fight has no squares on screen: the line says where you go.
    const line = await H.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
    H.check('a round ahead it says where you are going next', a.lit.length >= 3 && a.venue === 'green' && /NEXT: LIVE STUDIO, and it sets you down right under it/.test(line), a);
    await H.page.evaluate(() => localStorage.setItem('oversight.fightgrid', 'on')); await H.page.evaluate(() => Scattering.ui.rerender());
    const g = await state(H); await H.shot('lit-grid'); H.check('on the board view its squares are lit', g.seen === g.lit.length && g.seen >= 3, g);
    await H.page.evaluate(() => localStorage.removeItem('oversight.fightgrid')); await H.page.evaluate(() => Scattering.ui.rerender());
    const k = await H.page.evaluate(() => { const G = Scattering.Game; if (Scattering.state.save(G.state) !== true) throw Error('save refused'); return G.state.runKey; });
    await H.page.reload(); await H.page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
    await H.tap('button[data-load="' + k + '"]'); await H.page.waitForTimeout(1500); await H.sheets();
    const b = await state(H); H.check('it is still lit after Continue', b.on && b.lit.join() === a.lit.join() , { a, b });
    const c = await hold(H); await H.shot('moved'); await H.fits('in the slot');
    H.check('the page turns and you are standing in it', a.lit.includes(c.at) && c.venue === 'studio' && !c.seen, c);
  },
  async fans(H) {
    await H.newRun(setUp, 'influencer'); await mine(H); await H.shot('met');
    let s = null; for (let i = 0; i < 3; i++) s = await hold(H);
    H.check('its followers are on the board', s.fans === 2, s); await H.shot('two'); await H.fits('the followers');
  },
  async strike(H) {
    await H.newRun(setUp, 'strike'); await mine(H); await hold(H); await H.shot('demands'); await H.fits('the demands');
    const q = await H.page.evaluate(() => { const b = [...document.querySelectorAll('[data-sigw4^="tbStrike"], [data-pl-fc*="tbStrike"]')].filter(x => x.offsetParent); return b.map(x => x.textContent.trim()); });
    H.check('a way to stand still for it is offered', q.some(t => /Stand still/.test(t)), q);
    const at = (await state(H)).at; for (const sel of ['[data-sigw4="tbStrikeMeet"]', '[data-pl-fc="act:sig:tbStrikeMeet"]']) if (await H.has(sel)) { await H.tap(sel); break; }
    await mine(H); await H.shot('counting'); let s = null; for (let i = 0; i < 4; i++) { s = await state(H); if (!s.on) break; s = await hold(H); }
    H.check('three rounds kept, and it goes', !s.on, { at, s }); await H.shot('gone');
  },
};
(async () => {
  const run = await P.open({ out: arg('out', path.join(os.tmpdir(), 'phone-slot-browser')), seed: Number(arg('seed', '4242')) });
  for (const h of [736, 844]) for (const k of Object.keys(SCENES)) await run.session(h, k, SCENES[k]);
  await run.close('phone-slot-browser');
})().catch(e => { console.error(e); process.exit(1); });
