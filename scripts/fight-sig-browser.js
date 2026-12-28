#!/usr/bin/env node
// fight-sig-browser.js: a monster's own answers on the place screen's fight
// card, by trusted touch at 390x844 and 390x736 (ledger C11; Steve: "Fighting
// has been neutered and all character or fun has been lost in the fighting").
// PREPARED fights on the road, labelled in the trace:
//   editor: the Editor has cut your position to its cutting-room floor, a
//     walk of four or five squares off (more than one turn's steps). The card offers the way there; tapped, you stand beside it,
//     and Retrieve (shown away from the floor as "from beside the floor only")
//     takes it back.
//   influencer: before any follower has come, Out-entertain is refused (its
//     own line says why); when its followers arrive the answer is on the card
//     again, and tapped it steals them.
//   pack: hurt, with sutures and a surgeon's kit bonded to you: the card offers
//     the sutures (not the bonded kit) and, tapped, they heal you.
//   PLAYWRIGHT=<package> [CHROME=<exe>] node scripts/fight-sig-browser.js [--out <dir>]
'use strict';
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'fight-sig-browser')));

// Meet a monster on the road, with your turn whole.
function meet(id) {
  const G = Scattering.Game, s = G.state.scholar;
  s.day = 40; G.checkSystemArrival(); G.state.systemAnimationShown = true; s.knackChosen = true; s.knackChoices = null; s.abilityChoices = null; s.integration = 100;
  G.map.px = G.map.px > 4 ? 2 : 6; s.insideHaven = false; s.health = 90; s.kcal = 3000;
  G.state.worldMonsters = []; G.state.village.party = [];
  Scattering.Drama.shake = () => {};
  G.startCombat(id);
  const f = G.tbfight, me = G.tbFighter('p'), m = f.fighters.find(x => x.kind === 'monster');
  for (const x of f.fighters) if (x !== m && x !== me) x.alive = false;
  me.mx = 1; me.my = 4; m.mx = 6; m.my = 4;
  window.yours = () => { for (let i = setTimeout(() => 0, 0); i > 0; i--) clearTimeout(i); const me2 = G.tbFighter('p'); f.turnIdx = f.order.indexOf('p'); me2.acted = false; me2.moveLeft = 3; Scattering.ui.rerender(); window.scrollTo(0, 0); };
  window.yours();
  return !!document.querySelector('.pl-fc');
}

(async () => {
  const run = await P.open({ out: OUT, seed: 4242 });
  // A choice on the card, opening More for it if it is not up front.
  const row = (id) => `[data-pl-fc="${id}"]`;
  // A row further down the opened list is brought up by a finger's swipe.
  async function tapChoice(H, id) {
    if (!(await H.has(row(id))) && await H.has('[data-pl-fcmore]')) await H.tap('[data-pl-fcmore]');
    const cdp = await H.page.context().newCDPSession(H.page);
    for (let i = 0; i < 6; i++) {
      const r = await H.page.locator(row(id)).first().boundingBox({ timeout: 8000 });
      const lb = await H.page.locator('.pl-fc-list').first().boundingBox().catch(() => null);
      if (!r || !lb || (r.y >= lb.y && r.y + r.height <= lb.y + lb.height)) break;
      const x = lb.x + lb.width / 2, y0 = lb.y + lb.height - 30, y1 = lb.y + 30;
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] });
      for (let k = 1; k <= 6; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 + (y1 - y0) * k / 6 }] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await H.page.waitForTimeout(400);
    }
    await H.tap(row(id));
  }
  const offered = (H, id) => H.page.evaluate(i => (Scattering.Game.fightChoices().choices || []).find(c => c.id === i) || null, id);
  for (const h of [844, 736]) {
    await run.session(h, 'editor', async H => {
      await H.newRun();
      H.check('the Editor is met on the place screen', await H.prepare('the Editor met on the road', meet, 'editor'));
      await H.page.waitForTimeout(3500); // its first-sight flash passes
      await H.prepare('it has cut your position to its floor, a walk of four or five off', () => {
        const G = Scattering.Game, f = G.tbfight, me = G.tbFighter('p'), gm = G.tbGridMax();
        // Where you stood when it cut: a square a walk of four or five off.
        let fl = null;
        for (let y = 0; y <= gm && !fl; y++) for (let x = 0; x <= gm && !fl; x++) {
          const way = G.findPath(me.mx, me.my, x, y);
          if (way && way.length >= 4 && way.length <= 5 && way.every(([a, b]) => G.tbTerrainCost(a, b) === 1) && !G.tbBlocked(x, y)) fl = { x, y };
        }
        f.edFloor = fl; f.edFloorItems = [{ kind: 'position', x: fl.x, y: fl.y }];
        window.__fl = fl;
        window.yours();
        return fl;
      });
      const fl = await H.page.evaluate(() => window.__fl);
      const away = await offered(H, 'act:sig:tbEdRetrieve');
      H.check('away from the floor, Retrieve is shown, saying it is done from beside the floor, and cannot be pressed', away && away.ok === false && /beside the cutting-room floor/.test(away.promise), away);
      const go = await offered(H, 'move:floor');
      H.check('the card offers the way to the cutting-room floor', !!go, go);
      await H.shot('floor-offered');
      // The way may take more than one turn's steps: each turn the card says
      // how near it gets, and a new turn of yours is given between (prepared).
      let at = null;
      for (let t = 0; t < 4; t++) {
        const way = await offered(H, 'move:floor');
        H.check(`turn ${t + 1}: the card offers the way to the floor`, !!way, await H.page.evaluate(() => { const G = Scattering.Game, me = G.tbFighter('p'); return { at: [me.mx, me.my], left: me.moveLeft, moves: G.fightChoices().choices.filter(c => c.group === 'move').map(c => c.id + '>' + c.dest) }; }));
        if (!way) break;
        await tapChoice(H, 'move:floor');
        at = await H.page.evaluate(() => { const me = Scattering.Game.tbFighter('p'); return { x: me.mx, y: me.my }; });
        if (Math.max(Math.abs(at.x - fl.x), Math.abs(at.y - fl.y)) <= 1) break;
        await H.prepare('your next turn (the Editor holds still)', () => window.yours());
      }
      H.check('walked by its row, you stand beside the floor', Math.max(Math.abs(at.x - fl.x), Math.abs(at.y - fl.y)) <= 1, { at, fl });
      await H.redraw();
      await H.fits('the card beside the floor');
      await tapChoice(H, 'act:sig:tbEdRetrieve');
      const left = await H.page.evaluate(() => (Scattering.Game.tbfight.edFloorItems || []).length);
      H.check('Retrieve takes back what it cut: the floor is empty', left === 0, left);
      await H.shot('retrieved');
    });
    await run.session(h, 'influencer', async H => {
      await H.newRun();
      H.check('the Influencer is met on the place screen', await H.prepare('the Influencer met on the road, no follower yet', meet, 'influencer'));
      await H.page.waitForTimeout(3500); // its first-sight flash passes
      await tapChoice(H, 'act:sig:tbInflOutentertain');
      const line = await H.text('.pl-fc');
      H.check('with no follower to steal, its own line says why', /No followers to steal/.test(line || ''), (line || '').slice(0, 200));
      H.check('refused, it is off the card while nothing has changed', !(await offered(H, 'act:sig:tbInflOutentertain')));
      await H.prepare('its followers arrive (its own turn hook, run four times)', () => {
        const G = Scattering.Game, f = G.tbfight, m = f.fighters.find(x => x.kind === 'monster' && x.mdef && x.mdef.id === 'influencer');
        for (let i = 0; i < 4; i++) globalThis.MonsterBehaviorHooks.sigInfluencer(G, m);
        window.yours();
        return f.fighters.filter(x => x.mdef && x.mdef.id === 'fan_creature' && x.alive).length;
      });
      const fans0 = await H.page.evaluate(() => Scattering.Game.tbfight.fighters.filter(x => x.mdef && x.mdef.id === 'fan_creature' && x.alive && !x.fled).length);
      H.check('its followers are on the board', fans0 > 0, fans0);
      H.check('with followers come, Out-entertain is on the card again', !!(await offered(H, 'act:sig:tbInflOutentertain')));
      await H.shot('answer-back');
      await tapChoice(H, 'act:sig:tbInflOutentertain');
      const fans1 = await H.page.evaluate(() => Scattering.Game.tbfight.fighters.filter(x => x.mdef && x.mdef.id === 'fan_creature' && x.alive && !x.fled).length);
      H.check('tapped, it steals followers', fans1 < fans0, { before: fans0, after: fans1 });
      await H.shot('stolen');
    });
    await run.session(h, 'pack', async H => {
      await H.newRun();
      H.check('a fight is met on the place screen', await H.prepare('the Gallowdeer met on the road', meet, 'gallowdeer'));
      await H.prepare('hurt, with sutures and a bonded surgeon\'s kit in the pack', () => {
        const G = Scattering.Game, s = G.state.scholar, me = G.tbFighter('p');
        const d = G.data.items.find(x => x.id === 'field_sutures'), k = G.data.items.find(x => x.id === 'surgeons_kit');
        s.inventory.push({ itemId: d.id, name: d.name, units: 2, kg: 0.2 }, { itemId: k.id, name: k.name, units: 1, kg: 1, bonded: true });
        me.hp = Math.round(me.maxHp * 0.4); s.health = me.hp;
        window.yours();
      });
      await H.page.waitForTimeout(3500); // its first-sight flash passes
      const ids = await H.page.evaluate(() => Scattering.Game.fightChoices().choices.filter(c => /^act:use:/.test(c.id)).map(c => c.id));
      H.check('the sutures are on the card, the bonded kit is not', ids.some(i => /field_sutures$/.test(i)) && !ids.some(i => /surgeons_kit$/.test(i)), ids);
      const id = ids.find(i => /field_sutures$/.test(i));
      const hp0 = await H.page.evaluate(() => Scattering.Game.tbFighter('p').hp);
      await tapChoice(H, id);
      await H.shot('used');
      const after = await H.page.evaluate(() => { const G = Scattering.Game, it = G.state.scholar.inventory.find(x => x.itemId === 'field_sutures'); return { hp: (G.tbFighter('p') || {}).hp, left: it ? it.units : 0 }; });
      H.check('tapped, the sutures are used and heal you', after.left === 1 && after.hp > hp0, { hp0, after });
    });
  }
  await run.close('fight-sig-browser');
})().catch(e => { console.error(e); process.exit(1); });
