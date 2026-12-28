// field lane (C4): trouble that will not go around, by trusted CDP touch at
// 390x736 and 390x844. Two prepared scenes (labelled): (1) out at night,
// asleep in a pitched tent, something in the tent with you (pendingInTent):
// Face it bursts out through the flap and the fight starts at arm's length;
// (2) at Haven, an armed feast's smoke draws a scavenger (grantFeastBuff):
// the card offers Face it and Let the watch drive it off; driving it off ends
// it with no fight and the feast still in you.
// PLAYWRIGHT=<playwright package> [CHROME=<chromium>] node evidence/2026-12-28/field-trouble/touch-recipe.js [outDir]
'use strict';
const path = require('path'), os = require('os');
const P = require(path.join(__dirname, '..', '..', '..', 'scripts', 'lib', 'phone-touch.js'));
const OUT = process.argv[2] || path.join(os.tmpdir(), 'field-trouble-touch');

(async () => {
  const run = await P.open({ out: OUT, seed: 4242 });
  for (const h of [736, 844]) {
    await run.session(h, 'tent', async H => {
      const { page } = H;
      await H.newRun(() => {
        const G = Scattering.Game, v = G.state.village, s = G.state.scholar;
        const hx = v.px ?? 4, hy = v.py ?? 4; let best = null, bd = 1e9;
        for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[y].length; x++) {
          if (!G.isWildTile(x, y)) continue; const d = Math.abs(x - hx) + Math.abs(y - hy); if (d && d < bd) { bd = d; best = { x, y }; }
        }
        G.map.px = best.x; G.map.py = best.y; G.tileAt(best.x, best.y).revealed = true; s.animal = null; s.monster = null;
        s.mx = 4; s.my = 4;
        while ((G.dayPart || 0) < 3) G.endDayPart();
        G.state.worldMonsters = [];
      });
      // The intruder is set after Continue: pending encounters are not saved.
      await H.prepare('a thing in the tent with you (pendingEncounter, pendingInTent)', () => {
        const G = Scattering.Game; G.state.scholar.insideTent = true;
        G.pendingEncounter = true; G.pendingMonsterId = 'hushwolf'; G.pendingInTent = true;
      });
      await H.redraw();
      H.check('the trouble card says it is in the tent', /inside the tent/.test(await H.text('.pl-trouble') || ''), await H.text('.pl-trouble'));
      H.check('one choice: Face it, out through the flap', (await page.$$('[data-pl-trouble]')).length === 1 && /Out through the flap/.test(await H.text('[data-pl-trouble="face"]') || ''));
      await H.fits('the tent trouble card');
      await H.shot('tent-card');
      await H.tap('[data-pl-trouble="face"]');
      await page.waitForTimeout(800);
      const f = await page.evaluate(() => { const G = Scattering.Game, s = G.state.scholar, m = G.tbfight && G.tbfight.fighters.find(x => x.kind === 'monster'), p = G.tbFighter && G.tbFighter('p'); return { fight: !!(G.tbfight && !G.tbfight.over), inTent: !!s.insideTent, d: m && p ? Math.max(Math.abs(m.mx - p.mx), Math.abs(m.my - p.my)) : null }; });
      H.check('Face it: the fight at arm\'s length, out of the tent', f.fight && !f.inTent && f.d != null && f.d <= 1, f);
      await H.shot('tent-fight');
    });
    await run.session(h, 'feast', async H => {
      const { page } = H;
      await H.newRun();
      await H.prepare('an armed feast at Haven draws a scavenger (prog.feastSurge, grantFeastBuff)', () => {
        const G = Scattering.Game, s = G.state.scholar; s.prog = s.prog || {}; s.prog.feastSurge = 1.5; G.grantFeastBuff({ quality: 1 });
        return !!G.feastDrawPending();
      });
      await H.redraw();
      H.check('the trouble card says the feast drew it', /feast/.test(await H.text('.pl-trouble') || ''), await H.text('.pl-trouble'));
      H.check('Face it and Let the watch drive it off', await H.has('[data-pl-trouble="face"]') && await H.has('[data-pl-trouble="driveoff"]'));
      await H.fits('the feast trouble card');
      await H.shot('feast-card');
      await H.tap('[data-pl-trouble="driveoff"]');
      const r = await page.evaluate(() => { const G = Scattering.Game; return { fight: !!(G.tbfight && !G.tbfight.over), pending: !!G.pendingEncounter, feasted: G.feastedActive() }; });
      H.check('driven off: no fight, nothing pending, the feast still in you', !r.fight && !r.pending && r.feasted, r);
      H.check('the card is gone', !(await H.has('.pl-trouble')));
      await H.shot('feast-after');
    });
  }
  await run.close('field-trouble');
})();
