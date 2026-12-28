#!/usr/bin/env node
// test-titan-coalition-card.js: a titan fought with the coalition, in the
// play loop (ledger C13, titans). The ledger's last titans gap was "the
// titan fight itself, a coalition battle on the grid"; the alone case is
// test-titan-alone-card.js. Here the muster is met by real people of the
// region's villages (their rosters drawn by the engine's own generator,
// genVillageRoster, as the call does: titanAlliedFaces), which is prepared;
// every step after it is the play loop's: the place screen's Fight
// (standoffRead / standoffStrike), the fight on the card (fightInPlace), the
// mustered blades beside you (titans.js titanInjectAllies through the
// startCombat wrap), the card's 'with you' rows and the crew acts that need
// them (Rally, War cry), then the titan's fall resolved as slain.
// Also: a broken injection is reported, not swallowed (the wrap's catch was
// empty: the fight went on with nobody and nothing said why).
//
//   node scripts/test-titan-coalition-card.js
'use strict';
const K = require('./godpath/lib');

(async () => {
  const T = K.reporter('titan-coalition-card');
  const Game = await K.load({ seed: 35011 });
  const set = () => {
    K.newRun(Game);
    const s = Game.state.scholar;
    s.day = 60; Game.checkSystemArrival && Game.checkSystemArrival();
    let at = null;
    for (const [x, y] of [[4, 5], [5, 4], [3, 4], [4, 3], [5, 5], [3, 3]]) {
      if (!Game.tileAt(x, y) || (Game.isSafeTile && Game.isSafeTile(x, y))) continue;
      at = { x, y }; break;
    }
    Game.map.px = at.x; Game.map.py = at.y;
    Game.state.village.positions = {};
    for (const m of Game.worldMonsters().filter(q => q.tx === at.x && q.ty === at.y)) Game.removeWorldMonster(m);
    const ts = Game.state.titans = Game.state.titans || { omens: {}, musters: {}, slain: {}, cast: null };
    ts.musters = ts.musters || {}; ts.slain = ts.slain || {};
    Game.worldMonsters().push({ id: 'herald', tx: at.x, ty: at.y, wave: 4, mx: 2, my: 2, size: 3, hp: 700, maxHp: 700, stance: null, fearTurns: 0, veteran: false, variant: null, lostSight: 0, titan: true });
    Game.syncMonsterAlias && Game.syncMonsterAlias();
    s.mx = 0; s.my = 2;
    return ts;
  };
  const muster = (ts) => {
    const need = Game.titanNeed('herald');
    for (const v of Game.state.otherVillages || []) if (!(v.roster || []).length) Game.genVillageRoster(v);
    const allies = [];
    for (const v of Game.state.otherVillages || []) for (const r of v.roster || []) if (r && r.alive !== false && allies.length < need) allies.push({ villageId: v.id, vid: r.id, name: r.name, hp: 100, outfitted: [], gearValue: 0 });
    ts.musters.herald = { allies, haven: [], day: 60, outfitted: {} };
    return { need, allies };
  };

  // Not mustered, and the region could still send: no Fight (the gate).
  let ts = set();
  ts.musters.herald = null;
  T.ok('scene: the region could still send someone (not alone)', Game.titanAlone() === false);
  const r0 = Game.standoffRead();
  T.ok('unmustered, the place screen does not offer the Fight', r0 && r0.fight && r0.fight.ok === false, JSON.stringify(r0 && r0.fight));

  // The muster met.
  ts = set();
  const { need, allies } = muster(ts);
  T.ok('prepared: the muster met by real people of the region (' + allies.length + ' of ' + need + ')', allies.length >= need && need > 0);
  T.ok('the titan gate reads open with the coalition', Game.titanFightRefusal('herald') === null, JSON.stringify(Game.titanFightRefusal('herald')));
  const r1 = Game.standoffRead();
  T.ok('the place screen offers the Fight', r1 && r1.fight && r1.fight.ok === true, JSON.stringify(r1 && r1.fight));
  const cap = K.captureSays(Game);
  Game.standoffStrike();
  cap.restore();
  T.ok('pressed, the fight starts on the place screen\'s card', Game.inCombat() && !!Game.tbfight && Game.fightInPlace());
  const blades = Game.tbfight ? Game.tbfight.fighters.filter(x => x.kind === 'ally' && x.mustered) : [];
  T.ok('every mustered blade stands beside you', blades.length === allies.length, blades.length + ' of ' + allies.length);
  T.ok('the fight says who joins', (cap || []).some(t => /allies join you on the field/.test(String(t))), JSON.stringify(cap.slice(-6)));
  T.ok('nothing says nobody is coming', !(cap || []).some(t => /Nobody is coming/.test(String(t))));
  T.ok('they take turns (in the order)', blades.every(b => (Game.tbfight.order || []).indexOf(b.key) >= 0));
  const ti = Game.tbfight && Game.tbfight.fighters.find(x => x.kind === 'monster' && (x.mdef || {}).id === 'herald');
  const def = Game.data.monsters.find(d => d.id === 'herald');
  T.ok('the titan is the same titan', ti && ti.maxHp >= (Array.isArray(def.hp) ? def.hp[0] : (def.hp || 0)), JSON.stringify(ti && ti.maxHp));
  for (let g = 0; g < 60 && Game.tbfight && !Game.tbfight.over && !Game.tbIsPlayerTurn(); g++) Game.tbAdvance();
  const sc = Game.fightScene();
  T.ok('the card lists them with you', sc && sc.allies.filter(a => a.kind === 'ally').length === allies.length, JSON.stringify(sc && sc.allies.length));
  const v = Game.fightChoices();
  const ids = (v && v.choices || []).map(c => c.id);
  T.ok('the card is yours to play, with the crew acts (Rally, War cry)', v && v.mine && ids.includes('act:rally') && ids.includes('act:warcry'), JSON.stringify(ids));

  // The card's 'N with you', opened: the list names who came (the play
  // loop's own markup, scripts/lib/playloop-html.js with playloop-fight.js).
  const fs = require('fs'), path = require('path');
  const PH = require('./lib/playloop-html.js');
  PH.install(Game);
  if (!document.head) document.head = { appendChild() {} };
  if (!globalThis.Scattering.PlayLoopFight) (0, eval)(fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'playloop-fight.js'), 'utf8'));
  let card = PH.render(Game);
  T.ok('the card counts them: N with you', new RegExp('>' + allies.length + ' with you<').test(card), (card.match(/\d+ with you/) || [])[0]);
  card = PH.press(Game, '[data-pl-fcwho="1"]');
  const listed = PH.text((/data-pl="who"[\s\S]*?(?=<div class="pl-fc-row)/.exec(card) || [''])[0]);
  T.ok('opened, the list names every one who came', allies.every(a => listed.includes(a.name)), listed.slice(0, 300));
  const fallen = Game.tbfight.fighters.find(x => x.kind === 'ally');
  fallen.hp = 0; fallen.alive = false;
  card = PH.render(Game);
  const listed2 = PH.text((/data-pl="who"[\s\S]*?(?=<div class="pl-fc-row)/.exec(card) || [''])[0]);
  T.ok('one who falls stays listed, down', new RegExp(fallen.name + ' down').test(listed2), listed2.slice(0, 200));
  PH.press(Game, '[data-pl-fcwho="0"]');
  fallen.hp = 100; fallen.alive = true;
  delete globalThis.window; // the harness's synchronous combat (sim-harness rules): the markup kit stubbed it

  // Played to the titan's fall (its health brought low: the fall's
  // resolution is what is proved, not the fight's length).
  ti.hp = 5;
  for (let i = 0; i < 300 && Game.tbfight && !Game.tbfight.over; i++) {
    if (!Game.tbIsPlayerTurn()) { Game.tbAdvance(); continue; }
    const c = (Game.fightChoices().choices || []).map(x => x.id);
    Game.fightChoose(c.find(id => /^(hit|strike|atk|attack)/.test(id)) || c.find(id => /^move:close/.test(id)) || 'end:hold');
  }
  T.ok('the titan falls, and is slain on the record', !!(Game.state.titans.slain || {}).herald && !Game.inCombat(), JSON.stringify({ slain: Game.state.titans.slain, inCombat: Game.inCombat() }));

  // A broken injection is reported, not swallowed.
  ts = set();
  muster(ts);
  const warned = [], ow = console.warn;
  console.warn = (...a) => { warned.push(a.join(' ')); };
  const realPlace = Game.tbPlaceHumans;
  Game.tbPlaceHumans = function (fs) { if ((fs || []).some(f => f && f.mustered)) throw new Error('placement broke'); return realPlace.apply(this, arguments); };
  try { Game.standoffStrike(); } finally { Game.tbPlaceHumans = realPlace; console.warn = ow; }
  T.ok('a broken injection warns ([titans] allies), not silently fought alone', warned.some(t => /\[titans\] allies/.test(t) && /placement broke/.test(t)), JSON.stringify(warned.slice(0, 3)));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
