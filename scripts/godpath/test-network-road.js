#!/usr/bin/env node
// The road to THE NETWORK (ledger C13, w14 2026-12-23): a player can find out
// what brings the last boss out, a march can rest its wounded between two
// fights, and the heart, one step from Haven, is fought in the place screen
// with its countdown on the card. Each claim has the case where it must fail.
'use strict';
const K = require('./lib.js');
(async () => {
  const G = await K.load({ seed: 7, narration: true });
  const { ok: _ok, done } = K.reporter('network-road');
  const ok = (c, l, x) => _ok(l, !!c, x);
  const hear = (fn) => { const o = G.sysSay, out = []; G.sysSay = function (t) { out.push(String(t)); return o.apply(this, arguments); }; try { fn(); } finally { G.sysSay = o; } return out.join('\n'); };
  const start = () => { K.newRun(G); G.state.systemArrived = true; G.state.scholar.day = 100; G.state.worldMonsters = [];
    G.state.titans = { omens: {}, musters: {}, slain: {}, cast: { herald: 'herald', apocalypse: 'finale' }, campaigns: {} }; return G.progState(); };

  // --- the road is said, and only what is known is named
  let pg = start(); const st = () => G.state.titans;
  ok(G.networkKeyLine() === null, 'control: before a climax falls or the Table waits, nothing is said of it');
  st().slain.herald = true; st().omens.finale = { stage: 0, day: 90, warned: {} };
  let line = G.networkKeyLine() || '';
  ok(/THREE climaxes/.test(line) && /HERALD/i.test(line), 'after the first falls: three climaxes, and which one is down', line);
  ok(!/FINALE|NIELSEN/i.test(line), 'a climax nobody has named yet is not named', line);
  st().omens.finale.stage = 1;
  ok(/FINALE still stands/i.test(G.networkKeyLine()), 'one that has been named is');
  let said = hear(() => G.titanVictory ? G.titanVictory('nielsen', G.titanDef('nielsen')) : G._titanTest.titanVictory('nielsen', G.titanDef('nielsen')));
  ok(/THREE climaxes/.test(said) && /OURSELVES/.test(said), 'the System says it when a climax falls', said.slice(0, 160));
  pg = start(); pg.tableAnnounced = true; pg.overtimeStarted = true; pg.overtime = 0; pg.overtimeDays = 200; pg.overtimeRoster = [];
  const act = G.overtimeActive; G.overtimeActive = () => true;
  try { said = hear(() => G.overtimeTick()); } finally { G.overtimeActive = act; }
  ok(/THREE climaxes/.test(said) && /none has aired yet/.test(said), 'and when Overtime climbs, with none aired', said.slice(-260));
  pg = start(); pg.overtimeStarted = true; pg.overtime = 1; st().slain = { herald: true, nielsen: true, finale: true };
  ok(/All three/.test(G.networkKeyLine()) && !G.networkKeyReady(), 'with all three down early, it says to keep the Table waiting', G.networkKeyLine());
  pg.overtime = 3; ok(G.networkKeyReady(), 'at the tier the gate is open');
  G.networkSummon(); ok(G.networkKeyLine() === null, 'control: once it is here, the road is not told again');

  // --- a fed night in camp mends an ally; a hungry one does not
  const camp = (kcal, rest) => { start(); const C = G.data.titans._camp, was = C.restHp; if (rest != null) C.restHp = rest;
    st().musters.herald = { allies: [{ villageId: 'x', vid: 'x1', name: 'Ada', hp: 40, packKcal: kcal, campReady: true }, { villageId: 'x', vid: 'x2', name: 'Ben', hp: 99, packKcal: kcal }], haven: [], day: 100, outfitted: {}, campDays: 40 };
    const f = C.forageKcal; C.forageKcal = kcal ? f : 0;
    try { G._titanTest.titanMusterUpkeep(101); } finally { C.restHp = was; C.forageKcal = f; }
    return (st().musters.herald.allies || []).map(a => a.hp); };
  let hp = camp(6000);
  ok(hp[0] === 43 && hp[1] === 100, 'fed, a wounded ally mends three and never past whole: ' + hp.join(', '));
  hp = camp(6000, 0); ok(hp[0] === 40, 'control: without it the wound is for life: ' + hp[0]);
  hp = camp(0); ok(hp[0] == null || hp[0] < 40, 'control: a hungry night mends nobody: ' + hp.join(', '));

  // --- the heart stands one step from Haven and is fought in the place screen
  start(); G.networkSummon(); const c = G.networkCampaign(); const t = c.tiles.heart, v = G.state.village;
  ok(Math.abs(t.x - (v.px == null ? 4 : v.px)) + Math.abs(t.y - (v.py == null ? 4 : v.py)) === 1, 'the heart\'s place is next to Haven', JSON.stringify(t));
  c.idx = 8; c.started = true; c.cleared = G.networkNodes().slice(0, 8).map(n => n.id);
  G.worldMonsters().filter(w => w.networkNode && w.networkNode !== 'heart').forEach(w => G.removeWorldMonster(w));
  st().musters.the_network = { allies: Array.from({ length: 12 }, (_, i) => ({ villageId: 'x' + i, vid: 'b' + i, name: 'Blade ' + i, hp: 100, wbonus: 3, varmor: 5 })), haven: [], day: 100, outfitted: {} };
  G.map.px = t.x; G.map.py = t.y; G.state.scholar.mx = 1; G.state.scholar.my = 4;
  G.startCombat('network_heart');
  ok(G.tbfight && G.playerAtHaven(), 'the fight opens there, "at Haven" by the old reading');
  ok(G.fightInPlace() === true, 'and it is drawn in the place screen');
  const h = G.tbfight.fighters.find(x => (x.mdef || {}).id === 'network_heart');
  ok(!(G.fightScene().signs || []).some(x => /TITLE CARD/.test(x)), 'control: no countdown, no sign');
  h.fiDeclared = true; h.fiCountdown = 2;
  ok((G.fightScene().signs || []).some(x => /TITLE CARD: falls in 2 rounds/.test(x)), 'the countdown is on the card', JSON.stringify(G.fightScene().signs));
  ok((G.fightChoices().choices || []).some(x => /Feed/.test(x.label)), 'with the feeding beside it');
  {
    const row = G.tbFiFeedItem(), feed = () => (G.fightChoices().choices || []).find(x => /Feed it: /.test(x.label)) || {};
    ok(row && feed().label.includes(row.name) && /gone for good|Costs 1 of your/.test(feed().promise), 'the feeding names what it takes and what that costs', JSON.stringify(feed()));
    const inv = G.state.scholar.inventory, f0 = inv[0]; inv.unshift({ itemId: 'arrow', name: 'Arrow', units: 9 });
    ok(/Feed it: Arrow/.test(feed().label) && /1 of your 9/.test(feed().promise), 'control: another thing on top of the pack, another name and price', JSON.stringify(feed()));
    inv.shift(); ok(inv[0] === f0, 'and nothing was taken by looking');
    // more than one thing to give: the player says which. A trifle is chewed and
    // the count starts again; what is yours ends it.
    const s = G.state.scholar, me = G.villagerId, item = () => (G.fightChoices().choices || []).find(x => x.id === 'act:sig:tbFiSacrifice:item') || {};
    const pack = s.inventory, eq0 = s.equipped, k0 = s.kcal;
    const set = (eq) => { s.kcal = 2000; s.equipped = eq || {}; s.inventory = [{ itemId: 'arrow', name: 'Arrow', units: 9 }, { itemId: 'locket', name: 'A locket', units: 1, sentimental: true, owner: me }, { itemId: 'cup', name: 'Their cup', units: 1, sentimental: true, owner: 'somebody_else' }, { itemId: 'husk', name: 'Husk', units: 0 }]; };
    const reset = (n, enc) => { h.fiCountdown = n || 1; h.fiDeclared = true; h.fiEncore = !!enc; h.fiSaw = null; const p = G.tbFighter('p'); p.acted = false; G.tbfight.over = false; G.tbfight._fcRefused = {}; };
    const names = () => s.inventory.map(i => i.name + i.units).join();
    const opts = () => item().options || [], pick = re => opts().find(x => re.test(x.label)) || {}, give = re => G.fightChoose(pick(re).id || 'none');
    const end = G.tbAfterPlayerAction; G.tbAfterPlayerAction = () => {};
    try {
      set(); reset(2); const says = re => pick(re).promise || '', SAT = /would be satisfied/, CHEW = /chew on this a while/;
      ok(opts().length === 5 && /1 of your 9/.test(says(/Arrow/)) && /Gone for good/.test(says(/locket/)) && /250 kcal/.test(says(/^A memory/)) && /1,000 kcal, half/.test(says(/Every good meal/)), 'each thing is named with its cost, the memories beside them, a spent one not', JSON.stringify(opts()));
      ok(SAT.test(says(/A locket/)) && SAT.test(says(/Every good meal/)) && CHEW.test(says(/Arrow/)) && CHEW.test(says(/Their cup/)) && CHEW.test(says(/^A memory/)), 'and what it would do is said before the press: your keepsake ends it, an arrow, a stranger\'s keepsake and one memory do not');
      ok(names() === 'Arrow9,A locket1,Their cup1,Husk0' && h.fiCountdown === 2 && !G.tbFighter('p').acted, 'and looking costs neither a thing nor the turn');
      reset(1); let r = give(/Arrow/); ok(r.ok && names() === 'Arrow8,A locket1,Their cup1,Husk0' && h.fiCountdown === 3, 'a trifle: one arrow goes, and the count starts again', h.fiCountdown);
      set(); reset(1); r = give(/A locket/); ok(r.ok && names() === 'Arrow9,Their cup1,Husk0' && h.fiCountdown === null, 'what is yours: the locket goes, and it is satisfied');
      set(); reset(1); r = give(/^A memory/); ok(r.ok && s.kcal === 1750 && h.fiCountdown === 3, 'one memory is a trifle');
      set(); reset(1); r = give(/Every good meal/); ok(r.ok && s.kcal === 1000 && h.fiCountdown === null, 'half your food is not');
      set(); s.kcal = 900; reset(1); ok(!pick(/Every good meal/).id && !!pick(/^A memory/).id, 'and with little left in you, half of it is no great gift: not offered');
      set({ torso: { itemId: 'worldroot_plate', name: 'Worldroot Plate' }, melee: { itemId: 'stone_knife', name: 'Stone knife' } }); reset(1); h.fiSaw = ['worldroot_plate'];
      ok(SAT.test(says(/Worldroot/)) && CHEW.test(says(/Stone knife/)), 'what you wore when the card rose ends it; a knife drawn since to be fed does not', JSON.stringify(opts()));
      r = give(/Worldroot/); ok(r.ok && !s.equipped.torso && h.fiCountdown === null, 'and it is gone from your back');
      set(); reset(1, true); ok(!pick(/memory|good meal/).id && !!pick(/Arrow/).id, 'the encore takes things only, neither memory');
      r = give(/Arrow/); ok(r.ok && h.fiCountdown === 3, 'and there too a trifle only puts it off');
      reset(1, true); r = give(/A locket/); ok(r.ok && h.fiCountdown === null, 'and what is yours ends it');
      set(); reset(1); r = G.fightChoose('act:sig:tbFiSacrifice:item'); ok(r.ok && names() === 'Arrow8,A locket1,Their cup1,Husk0' && h.fiCountdown === 3, 'control: nothing chosen (a bot, an old caller) feeds the first in the pack', names());
      set(); reset(2); r = G.fightChoose('act:sig:tbFiSacrifice:item:A sword'); ok(!r.ok && names() === 'Arrow9,A locket1,Their cup1,Husk0' && h.fiCountdown === 2, 'a thing you do not have cannot be fed', JSON.stringify(r));
      set(); reset(2); s.inventory.splice(1); ok(!item().options && /Feed it: Arrow/.test(item().label) && CHEW.test(item().promise), 'only one thing to give: the one named button, and what it would do', JSON.stringify(item()));
    } finally { G.tbAfterPlayerAction = end; s.inventory = pack; s.equipped = eq0; s.kcal = k0; reset(2); }
    const own = (t, f) => G.fightLine(t, f), foes = [{ name: 'The Heart of the Network' }];
    ok(!own('\u{1F4FA} SYSTEM: "The village meal is LIVE!"', foes) && !own('\u{1F4FA} SYSTEM: "The Heart of the Network\'s turn"', foes) && !own('\u{1F4D6} The entry for Someone is finished. No more pages.', foes), 'talk that is not the fight\'s stays off its screen');
    ok(own('\u{1F4FA} SYSTEM: "COMBAT! THE HEART OF THE NETWORK!"', foes) && own('The Heart of the Network hits you for 9.', foes) && own('\u270D NOTE APPLIED: "THE HERO IS TIRED"', foes), 'control: a blow, a note and the System naming the foe are read');
  }
  const sigs = G.fightChoices().choices.filter(x => /^act:sig:/.test(x.id));
  ok(sigs.length > 2 && /Feed/.test(sigs[0].label), 'and leading the other answers, so it is up front and not behind More', JSON.stringify(sigs.map(x => x.label)));
  h.fiCountdown = 1; ok((G.fightScene().signs || []).some(x => /falls next round/.test(x)), 'and its last round is said');
  G.tbfight = null; start(); G.map.px = t.x; G.map.py = t.y;
  G.spawnWorldMonster('bulldozer', t.x, t.y); G.startCombat('bulldozer');
  // Design change on purpose (C11 2026-12-27): Haven's fights are on the
  // place screen too once raids passed parity (was: a common beast beside
  // Haven stayed on the grid).
  ok(G.tbfight && G.fightInPlace() === true, 'a common beast beside Haven is on the place screen too');
  done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
