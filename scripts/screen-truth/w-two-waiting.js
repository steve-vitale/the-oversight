'use strict';
// Two gifts reach their bottom before either choice is made. Both choices wait
// under You, the oldest first; answering one brings up the next, and a save
// and reload loses neither. (The second used to replace the first for good.)
const { SCENES } = require('../screen-truth-check');
SCENES['w-two-waiting'] = async (P, ok) => {
  // PREPARED: evenings of plenty at Haven, two gifts one meal from their bottom.
  await P.prep((G) => { const s = G.state.scholar; G.state.systemArrived = true;
    s.abilities = ['photosynthesis', 'war_cry'].map(id => ({ id, name: G.data.abilities.find(a => a.id === id).name, level: 2, xp: 0 }));
    s.kcal = 2000; return true; });
  const feed = async (id) => { // PREPARED: the evening's card, on its own; the meal is a real press
    await P.page.evaluate(() => { const G = Scattering.Game; G.state.village.fedDay = {}; G._real = [G.feedGate, G.pantryDraw]; G.feedGate = () => ({ ok: true, room: 1e6, from: 'pantry' }); G.pantryDraw = (v, kcal) => ({ taken: kcal }); return true; });
    await P.page.evaluate(() => { const F = Scattering.PlayloopFeed, box = document.createElement('div'); box.id = 'fa'; box.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#111;padding:8px'; document.body.append(box);
      const draw = () => { box.innerHTML = F.row() || F.card(); F.wire(box, fn => fn(), draw); }; draw(); });
    await P.tap('#fa [data-pl-feed="open"]'); await P.tap(`#fa [data-pl-feed="do"][data-id="${id}"]`);
    await P.page.evaluate(() => { document.getElementById('fa').remove(); const G = Scattering.Game; [G.feedGate, G.pantryDraw] = G._real; delete G._real; G.save(); });
  };
  const sheet = () => P.page.evaluate(() => { const e = document.querySelector('.sheet-evolve'); return e ? { text: e.innerText.replace(/\s+/g, ' '), wide: e.scrollWidth > e.clientWidth + 1 } : null; });
  const you = async () => { for (let i = 0; i < 10; i++) { if (await sheet()) return ''; await P.page.waitForTimeout(200); } await P.tap('[data-pl="menu"]');
    const row = await P.page.evaluate(() => (document.querySelector('[data-pl-menu="you"]') || {}).innerText || ''); await P.tap('[data-pl-menu="you"]'); await P.page.waitForTimeout(400); return row; };
  const notYet = async () => { await P.page.evaluate(() => { [...document.querySelectorAll('.sheet-evolve button')].find(x => /^Not yet$/.test(x.textContent.trim())).dataset.w6 = 'notyet'; }); await P.tap('[data-w6="notyet"]'); await P.page.waitForTimeout(400); };
  const choose = async () => { await P.tap('.sheet-evolve [data-sheetpick="0"]'); await P.page.waitForTimeout(500); };
  await feed('photosynthesis'); await feed('war_cry');
  await P.page.evaluate(() => Scattering.ui.rerender()); await you(); const first = await sheet(); await P.shot('w-two-waiting-first');
  ok('the oldest choice is the one that opens', !!first && /Evolve Photosynthesis/.test(first.text), first);
  ok('it says another waits behind it', !!first && /War Cry is waiting too/.test(first.text) && !first.wide, first);
  await P.page.evaluate(() => Scattering.Game.save()); await P.page.reload();
  await P.page.waitForFunction(() => document.body && /Continue/.test(document.body.innerText), null, { timeout: 120000 });
  await P.tap('*', 'Continue'); await P.page.waitForTimeout(800);
  await you(); const back = await sheet();
  ok('both are still there after a reload', !!back && /Evolve Photosynthesis/.test(back.text) && /War Cry is waiting too/.test(back.text), back);
  await choose(); await P.page.waitForTimeout(1200); ok('the next is not put under the same finger', !(await sheet()));
  await you(); const second = await sheet(); await P.shot('w-two-waiting-second');
  ok('one answered, the next comes up', !!second && /Evolve War Cry/.test(second.text) && !/waiting too/.test(second.text), second);
  await notYet(); await P.page.waitForTimeout(1500); ok('Not yet closes it and does not ask again', !(await sheet()));
  const row = await you(), still = await sheet();
  ok('it stays under You, where the first one was', /choose/.test(row) && !!still && /Evolve War Cry/.test(still.text), [row, still]);
  await choose(); await P.page.waitForTimeout(1500); ok('both answered, nothing waits', !(await sheet()));
  const kept = await P.page.evaluate(() => Scattering.Game.state.scholar.abilities.map(a => [a.evolvedFrom, !!a.evolution]));
  ok('and both gifts became what was chosen', kept.length === 2 && kept.every(k => k[0] && k[1]), kept);
};
