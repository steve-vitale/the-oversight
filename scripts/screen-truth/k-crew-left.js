// Leaving the Finale's crew fight with the Break down (w14 2026-12-25): the way
// out says who is still to face and how hurt, whole, on the one screen, and so
// does the page after it. PREPARED: the march, its people, the dead Break and
// the hurt Spoiler; the buttons and the words are the game's own.
'use strict';
const { SCENES } = require('../screen-truth-check.js');
const setUp = (G) => {
  const s = G.state.scholar, h = G.gardenHome ? G.gardenHome() : { x: 4, y: 4 };
  const at = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, y]) => ({ x: h.x + x, y: h.y + y })).find(t => G.tileAt(t.x, t.y) && !G.isSafeTile(t.x, t.y));
  s.day = 80; s.health = 100; s.insideHaven = false; G.state.systemArrived = true; G.state.systemAnimationShown = true;
  G.pendingEncounter = null; G.state.strangerNear = null; G.tbfight = null; G.state.worldMonsters = [];
  G.map.px = at.x; G.map.py = at.y;
  const A = G.state.otherVillages.filter(o => o && o.id !== 'haven')[0];
  G.state.titans = { omens: { finale: { stage: 3, day: 78, warned: {} } }, slain: {}, campaigns: { finale: { started: true, crew: false, opening: false, startNeed: 12 } }, musters: { finale: { day: 79, outfitted: {}, haven: [], allies: Array.from({ length: 12 }, (_, i) => ({ villageId: A.id, vid: 'b' + i, name: 'Bo ' + i, hp: 80, provisioned: true, ate: true })) } } };
  G.spawnWorldMonster({ id: 'finale_crew' }, at.x, at.y, { titan: true });
  return at;
};
// The fight is on: the Break is down and the Spoiler badly hurt.
const inFight = (G) => {
  const foe = k => G.tbfight.fighters.find(m => (m.mdef || {}).id === k);
  Object.assign(foe('finale_crew'), { alive: false, hp: 0 }); foe('spoiler').hp = 100;
  for (const m of G.tbfight.fighters) m.telegraph = null;
};
const seen = (P, sel, re) => P.page.evaluate(([q, r]) => {
  const e = [...document.querySelectorAll(q)].filter(x => x.getClientRects().length).find(x => new RegExp(r).test(x.textContent));
  if (!e) return null;
  const b = e.getBoundingClientRect(), top = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
  return { id: e.dataset.plFc, text: e.textContent.replace(/\s+/g, ' ').trim(), whole: [e, ...e.children].every(x => x.scrollWidth <= x.clientWidth + 1 && x.scrollHeight <= x.clientHeight + 2), inView: b.top >= 0 && b.bottom <= innerHeight && (e === top || e.contains(top)), over: document.documentElement.scrollHeight - innerHeight };
}, [sel, re]);
SCENES['crew-left'] = async (P, ok) => {
  await P.prep(setUp); await P.sheets();
  // The row reads 'Strike first' or 'Fight' by whether it has seen you; this scene is about the way out.
  await P.tap('[data-pl-sd="strike"]'); await P.sheets();
  await P.page.waitForFunction(() => Scattering.Game.tbfight && Scattering.Game.tbIsPlayerTurn(), null, { timeout: 60000 });
  await P.prep(inFight); await P.page.waitForTimeout(1500); await P.sheets();
  const out = await seen(P, '[data-pl-fc^="escape:"]', '.');
  await P.shot('crew-left-1-way-out');
  ok('the way out says who is still to face and how hurt', !!out && /Still to face: .+ \(badly hurt\); /.test(out.text), out);
  ok('whole, in view, on one screen', !!out && out.whole && out.inView && out.over <= 1, out);
  await P.tap('[data-pl-fc^="escape:"]');
  await P.page.waitForFunction(() => !Scattering.Game.tbfight || Scattering.Game.tbfight.over, null, { timeout: 30000 }); await P.sheets();
  await P.page.waitForTimeout(1500);
  const text = await P.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  await P.shot('crew-left-2-after');
  ok('and so does the page after it', /Still to face: .+ \(badly hurt\); /.test(text), text.slice(0, 900));
  const place = await P.page.evaluate(() => { const G = Scattering.Game, w = G.worldMonsters().filter(m => m.id === 'finale_crew'); return { n: w.length, here: !!w[0] && w[0].tx === G.map.px && w[0].ty === G.map.py, name: G.monsterDisplayName('finale_crew') }; });
  ok('whoever is left holds the same place', place.n === 1 && place.name === 'the rest of the crew', place);
};
