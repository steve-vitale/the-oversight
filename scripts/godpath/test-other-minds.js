'use strict';
// Other minds (src/js/minds.js): alien personas use the kit they carry and
// choose by who they are; foreign villages and contenders choose by scored,
// deterministic picks; a villager trades for gear at a trader's cart when
// the village can afford it (win-plan.js). Each with a failing control.
const K = require('./lib'), T = K.reporter('other-minds');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  const mk = (o) => Object.assign({ alive: true, fled: false, speed: 4, size: 1 }, o);
  const setFight = (fighters) => { G.tbfight = { id: 'test', fighters, order: [], turnIdx: 0, round: 2, over: false, terraform: {} }; return G.tbfight; };

  T.section('alien personas: twelve minds, the kit carried and used');
  const personas = G.apPersonas ? G.apPersonas() : [];
  const list = Array.isArray(personas) ? personas : Object.values(personas || {});
  T.ok('every persona has a mind record in the data', list.length === 12 && list.every(p => p && p.mind && p.mind.target), String(list.length));
  const alien = (pid, o) => mk(Object.assign({ key: 'ap_' + pid, kind: 'hostile', alienPid: pid, name: 'Stranger', hp: 100, maxHp: 100, mx: 4, my: 4, apTurns: 2, abilities: G.apAbilityKit(pid) }, o));
  const player = () => mk({ key: 'p', kind: 'player', name: 'you', hp: 80, maxHp: 80, mx: 8, my: 4 });
  const vill = (o) => mk(Object.assign({ key: 'v_a', kind: 'villager', villagerId: 'x_a', name: 'A', hp: 40, maxHp: 40, mx: 5, my: 4, ai: 'helpful' }, o));
  {
    const kess = alien('kess');
    setFight([kess, player(), vill()]);
    T.ok('Kess (the executioner) goes for the bearer past a nearer villager', (G.apChooseTarget(kess) || {}).key === 'p');
    G.apMindsOff = true;
    T.ok('control: minds off, no persona target (the nearest-enemy fallback)', G.apChooseTarget(kess) === null);
    G.apMindsOff = false;
  }
  {
    const sable = alien('countess_sable');
    const scared = vill({ key: 'v_b', villagerId: 'x_b', name: 'B', mx: 1, my: 1 });
    setFight([sable, player(), vill(), scared]);
    try { G.applyStatus(scared, 'fear', { chance: 1, turns: 3, silent: true }); } catch (e) { console.warn('fear', e); }
    T.ok('Sable (the dread collector) goes for the one already afraid', (G.apChooseTarget(sable) || {}).key === 'v_b', String((G.apChooseTarget(sable) || {}).key));
  }
  {
    // the twelve do not all choose the same way: bearer far, a wounded
    // villager near, a third fighter they have not yet struck
    const picks = {};
    for (const p of list) {
      if (!p.combat) continue;
      const m = alien(p.id, { _apStruck: { p: 1, v_a: 1 } });
      setFight([m, player(), vill({ hp: 10 }), vill({ key: 'v_c', villagerId: 'x_c', name: 'C', mx: 2, my: 6, hp: 40 })]);
      picks[p.id] = (G.apChooseTarget(m) || {}).key;
    }
    T.ok('the personas range: at least three different targets across the eleven fighters', new Set(Object.values(picks)).size >= 3, JSON.stringify(picks));
  }
  {
    const rax = alien('rax_dentist', { hp: 30, maxHp: 100, mx: 4, my: 4 });
    const t = vill({ mx: 5, my: 4 });
    setFight([rax, t]);
    const r = G.apKitTurn(rax, t);
    T.ok('a hurt persona carrying triage uses it (the kit is consumed, not flavor)', r.consumed && rax.hp > 30, JSON.stringify({ r, hp: rax.hp }));
    const rax2 = alien('rax_dentist', { hp: 30, maxHp: 100, abilities: ['soft_step'] });
    setFight([rax2, t]);
    T.ok('control: the same body without triage in its carried kit does not heal', G.apKitTurn(rax2, t).consumed === false && rax2.hp === 30);
    const sarge = alien('sarge');
    const down = vill({ hp: 5, mx: 5, my: 4 });
    setFight([sarge, down]);
    const sm = G.apStrikeMod(sarge, down, 12);
    T.ok('Sarge will not strike someone nearly down', sm.skip === true, JSON.stringify(sm));
    const vex = alien('vex_marlowe');
    setFight([vex, down]);
    T.ok('control: Vex has no such restraint', G.apStrikeMod(vex, down, 12).skip === false);
  }
  T.ok('tbAlienTurn reads the kit and the persona target', /apKitTurn\(m, t\)/.test(K.readSrc('src/js/encounters.js')) && /apChooseTarget\(m\)/.test(K.readSrc('src/js/encounters.js')));
  G.tbfight = null;

  T.section('foreign villages choose by who they are');
  {
    const bold = { id: 't_bold', name: 'Bold', opinion: -20, roster: [{ personality: { temperament: 'bold' } }, { personality: { temperament: 'hotheaded' } }], inner: { famineDays: 4 } };
    const kind = { id: 't_kind', name: 'Kind', opinion: -20, roster: [{ personality: { temperament: 'gentle' } }, { personality: { temperament: 'cautious' } }], inner: { famineDays: 4 } };
    const tally = (vv) => { const c = { beg: 0, raid: 0, endure: 0 }; for (let d = 0; d < 400; d++) { G.state.scholar.day = d; c[G.vaFamineChoice(vv, false)]++; } return c; };
    const tb = tally(bold), tk = tally(kind);
    T.ok('a bold, hot-headed village raids more of the time it acts than a gentle one', tb.raid / Math.max(1, tb.raid + tb.beg) > tk.raid / Math.max(1, tk.raid + tk.beg), JSON.stringify({ tb, tk }));
    const acts = (tb.raid + tb.beg) / 400;
    T.ok('the pace of acting stays near the old dice (8% unlinked, rising with hunger)', acts > 0.04 && acts < 0.25, String(acts));
    G.state.scholar.day = 10;
    T.ok('deterministic: the same village on the same day chooses the same', G.vaFamineChoice(bold, false) === G.vaFamineChoice(bold, false));
  }

  T.section('contenders press by who they are');
  {
    const ids = (v.roster || []).filter(id => id !== G.villagerId);
    const vid = ids[0];
    const p = G.getPerson(vid); p.personality = p.personality || {};
    const rate = (temper, trust) => { p.personality.temperament = temper; v.trust = v.trust || {}; v.trust[vid] = trust; let n = 0; for (let d = 0; d < 600; d++) { G.state.scholar.day = d; if (G.contenderPresses(vid, 40)) n++; } return n / 600; };
    const hot = rate('bold', 10), calm = rate('cautious', 90);
    T.ok('a bold contender who distrusts the bearer presses more often than a cautious, trusting one', hot > calm, JSON.stringify({ hot, calm }));
    T.ok('the mean pace stays near the old 10% (between the two)', hot > 0.08 && calm < 0.10, JSON.stringify({ hot, calm }));
  }

  T.section('trade for gear at a trader\'s cart');
  {
    const ids = (v.roster || []).filter(id => id !== G.villagerId && !(G.vpOf(id) || {}).dead);
    const vid = ids[0];
    const person = G.getPerson(vid);
    person.items = []; person.equipped = {}; person.stashed = [];
    G.npcSetNode(vid, hx, hy);
    const weapon = (G.data.items || []).find(i => i.weapon && i.class === 'tool') || (G.data.items || []).find(i => i.weapon);
    T.ok('fixture: a weapon item exists', !!weapon);
    const vis = { id: 'vis_test', name: 'the trader', entrepreneurial: true, credit: 0, wares: [{ kind: 'tool', itemId: weapon.id, name: weapon.name, price: 600, sold: false }] };
    v.visitors = [vis];
    v.pantry = [];
    G.stockPantry(200, 'test');
    T.ok('control: a village that cannot spare the food does not buy', G.winPlanTraderGear(vid) === null);
    G.stockPantry(100000, 'test');
    G.winPlanDisableTrade = true;
    T.ok('control: the trade seam off, no trade', G.winPlanTraderGear(vid) === null);
    G.winPlanDisableTrade = false;
    T.ok('the GEAR_UP means include the trader', (G.winPlanGearMeans(vid).how || []).indexOf('a trader at the gate') >= 0, JSON.stringify(G.winPlanGearMeans(vid)));
    const before = G.pantryKcal();
    const r = G.winPlanTradeForGear(vid);
    T.ok('the villager buys the weapon with pantry food', !!r && r.item === weapon.id && G.pantryKcal() < before && vis.wares[0].sold, JSON.stringify(r));
    T.ok('it is in their own hands', (person.items || []).some(i => i.itemId === weapon.id));
    T.ok('the cart does not sell it twice', G.winPlanTraderGear(vid) === null);
  }
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
