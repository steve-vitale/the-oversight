'use strict';
// Growth is felt, not named: the sheet a kind of work brings says what the work
// left in you, names the three offers, and carries no level or track. Two gifts
// held, so the letting-go sheet is read as well.
const { SCENES } = require('../screen-truth-check');
SCENES['w-work-felt'] = async (P, ok) => {
  // PREPARED: the System has come, every slot is full, one step short on field work.
  await P.prep((G) => { G.state.systemArrived = true; const s = G.state.scholar, t = G.playerTracks().field;
    s.abilities = G.data.abilities.filter(a => !G.isSkillLane(a.id) && a.id !== 'fusion_reactor').slice(0, G.abilitySlots()).map(a => ({ id: a.id, name: a.name, level: 2, xp: 0 }));
    s.abilityChoices = null; t.xp = G.data.tracks.thresholds[1] - 1; t.level = 1; t.skilled = 2; G.gainTrackXP('player', 'field', 1, 'scene'); });
  const read = () => P.page.evaluate(() => { const vis = e => e && e.getClientRects().length > 0;
    const w = document.querySelector('.lu-wrap'), sheet = w && (w.closest('.sheet') || w.closest('[class*="sheet"]') || w.parentElement);
    const over = [...document.querySelectorAll('[class*="dfx"]')].map(e => e.textContent).join(' ');
    return { text: vis(sheet) ? sheet.innerText.replace(/\s+/g, ' ') : '', cards: [...document.querySelectorAll('.lu-card .lu-name')].filter(vis).map(e => e.textContent), over }; });
  const named = t => /\blevel|\bL\d\b|\bXP\b|\btrack\b|\bField \d/i.test(t);
  await P.page.waitForTimeout(400);
  const a = await read(); await P.shot('w-work-felt');
  ok('the choice is open, with three named offers', a.cards.length === 3, a);
  ok('it says what the land left in you', /What the land left in you/.test(a.text), a.text.slice(0, 300));
  const head = a.text.split(a.cards[0])[0];
  ok('no level or track on it, nor on the flourish', !!head && !named(head) && !named(a.over), head + ' | ' + a.over);
  ok('control: the old heading is caught', named('Field 2 — Level up'));
  await P.page.evaluate(() => document.querySelector('.lu-card').click());
  await P.page.waitForTimeout(300);
  const b = await P.page.evaluate(() => { const h = [...document.querySelectorAll('*')].filter(e => !e.children.length && /^Make room for/.test(e.textContent.trim()) && e.getClientRects().length).pop(); let n = h; while (n && !/Keep what I have/.test(n.textContent)) n = n.parentElement; return n ? n.innerText.replace(/\s+/g, ' ') : ''; });
  await P.shot('w-work-felt-swap');
  ok('letting one go: the gifts by name, no level', /Which ability do you let go/.test(b) && !named(b), b.slice(0, 400));
};
