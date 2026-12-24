'use strict';
// J and M5 (blind study 1): "Hold still" left the Creep's "quiet step" on
// screen; a vast shape under the water was drawn as a clownfish. The hold
// says its own line with how the animal took it; an unknown water animal
// is a shape under the surface, not its picture.
const { SCENES } = require('../screen-truth-check');
SCENES['j-hold-water'] = async (P, ok) => {
  await P.tap('[data-pl="setout"]'); await P.sheets();
  await P.page.waitForSelector('.pl-place', { timeout: 10000 }).catch(() => {});
  ok('out at a place', await P.has('.pl-place'));
  // PREPARED: bare ground, a deer three paces off that has not seen you.
  await P.prep((G) => {
    const t = G.playerTile(), d = G.genDetail(G.map.px, G.map.py), s = G.state.scholar;
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) d[y][x] = 'dirt';
    t.detailRegrow = {}; t.plantSpecies = {}; t.bushSpecies = {}; t.secrets = {};
    const id = (G.data.animals || []).find(a => /deer/.test(a.id) && !G.encWaterPrey(a.id)).id, cfg = G.encPreyCfg(id);
    s.mx = 4; s.my = 4; G.pendingEncounter = null;
    s.animal = { id, mx: 7, my: 4, aware: 0, hunger: 20, stamina: cfg.stamina, pstate: 'graze', edgeTurns: 0, wild: true, lastPX: 4, lastPY: 4, apprDist: 3 };
  });
  const line = () => P.page.evaluate(() => { const l = document.querySelector('[data-pl="line"]'); return l ? l.textContent.replace(/\s+/g, ' ').trim() : ''; });
  if (!(await P.has('[data-pl-fc="creep"]')) && await P.has('button', 'More here')) await P.tap('button', 'More here');
  ok('Creep closer is offered', await P.has('[data-pl-fc="creep"]'));
  await P.tap('[data-pl-fc="creep"]'); await P.sheets();
  const crept = await line();
  if (!(await P.has('[data-pl-fc="hold"]')) && await P.has('button', 'More here')) await P.tap('button', 'More here');
  ok('Hold still is offered', await P.has('[data-pl-fc="hold"]'));
  await P.tap('[data-pl-fc="hold"]'); await P.sheets();
  const held = await line();
  ok('Hold still says its own line, with how the animal took it', /You hold still\. It (has not seen you|settles|is watching you now|is still watching you|knows you are there|still knows you are there|runs|is still running|stops|is still spent|is gone|comes at you)/.test(held) && held !== crept, { crept, held });
  await P.shot('j-hold-line');
  // PREPARED: water beside you, and an animal of the water you do not know yet.
  const who = await P.prep((G) => {
    const d = G.genDetail(G.map.px, G.map.py), s = G.state.scholar;
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) d[y][x] = x >= 5 ? 'water' : 'dirt';
    const a = (G.data.animals || []).find(x => x.id === 'pirarucu') || (G.data.animals || []).find(x => G.encWaterPrey(x.id) && !G.encAnimalKnown(x.id));
    const cfg = G.encPreyCfg(a.id);
    s.mx = 4; s.my = 4;
    s.animal = { id: a.id, mx: 6, my: 4, aware: 0, hunger: 20, stamina: cfg.stamina, pstate: 'graze', edgeTurns: 0, wild: true, lastPX: 4, lastPY: 4, apprDist: 2 };
    return { id: a.id, emoji: a.emoji, known: G.encAnimalKnown(a.id) };
  });
  const art = await P.page.evaluate(() => {
    const sub = document.querySelector('.pl-art .pl-submerged');
    const txt = [...document.querySelectorAll('.pl-art text.pl-creature')].map(t => t.textContent);
    return { sub: !!sub, txt };
  });
  ok('an unknown water animal is a shape under the surface, not its picture', !who.known && art.sub && !art.txt.includes(who.emoji), { who, art });
  await P.shot('m5-submerged');
};
