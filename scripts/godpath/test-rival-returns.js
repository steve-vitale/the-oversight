#!/usr/bin/env node
// A returning stranger (alienPlayers.js, 2026-12-23). w5's playloop runs
// had one stranger back 13 and 16 times, whole each time and unchanged.
// Proves on the real engine:
//   - a village that drives a stranger off is rid of them (apDeactivate),
//     and one it fails to drive off is still there;
//   - Calm is for animals: it neither offers nor works on a stranger, and a
//     fight that ends quietly is never written down as you running;
//   - a look (Stare Down) is answered by who they are and how hurt, never by
//     a coin, the same for you, a villager and a field fight; one it cannot
//     turn loses an action to it once, or turns to the one who gave it; and
//     what it would do shows in their bearing first;
//   - what the last time left on them stays: wounds that mend by the day, a
//     purse that runs down, lessons only from real fights; and it shows in
//     what they wear and say, never as a number.
// Usage: node scripts/godpath/test-rival-returns.js [seed]
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;

(async () => {
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  G.state.systemArrived = true;
  const s = G.state.scholar, v = G.state.village;
  const ap = G.apState();
  s.day = 60;

  // ---- the village drives one off ----
  const roster = (v.roster || []).filter(id => id !== G.villagerId);
  const victim = roster[0];
  const temper0 = G.npcTemper, needs0 = G.npcNeeds, ff0 = G.fieldFight, rnd0 = Math.random;
  const retaliate = async (outcome) => {
    G.apActive().countess_sable = { enteredDay: 58, lastActionDay: 60 };
    let fought = 0;
    G.npcTemper = () => 'bold'; G.npcNeeds = () => ({ fear: 0 });
    G.fieldFight = function () { fought++; return { outcome, mHpStart: 20, mHpLeft: outcome === 'vKill' ? 0 : 8 }; };
    Math.random = () => 0; // the brave step up: the outcome is what is under test
    try { await quietLog(() => G.apVillagerRetaliate('countess_sable', victim)); }
    finally { G.npcTemper = temper0; G.npcNeeds = needs0; G.fieldFight = ff0; Math.random = rnd0; }
    return { fought, here: !!G.apActive().countess_sable };
  };
  // The engine's own words for an ending: the village used to wait for
  // 'victory', which no fight ever returns.
  let real; await quietLog(() => { real = G.fieldFight(roster[1], { id: 'alien_x', name: 'x', hp: [1, 1], attack: { name: 'a', damage: [1, 1] }, speed: 1, wave: 2 }, { name: 'x' }, {}); });
  ok('a villager who fells them ends the fight vKill', real && real.outcome === 'vKill', real && real.outcome);
  for (const o of ['vKill', 'mFlee']) {
    const r = await retaliate(o);
    ok('felled or run off by the village (' + o + '), a stranger is gone from the map', r.fought === 1 && r.here === false, JSON.stringify(r));
  }
  const lost = await retaliate('vFlee');
  ok('control: one the village could not drive off is still about', lost.fought === 1 && lost.here === true, JSON.stringify(lost));
  delete G.apActive().countess_sable;

  // ---- Calm, and how an ending is written down ----
  const fight = (pid, over) => {
    G.tbfight = null; delete G.state.alienEncounter;
    s.health = 100;
    const m = Object.assign(G.apBuildFighter(pid, 5, 4), over || {});
    const p = { key: 'p', kind: 'player', name: 'You', hp: 100, maxHp: 100, alive: true, fled: false, acted: false, moveLeft: 3, mx: 4, my: 4 };
    G.tbfight = { id: 'rival', over: false, round: 1, fighters: [p, m], order: ['p', m.key], turnIdx: 0 };
    return m;
  };
  const said = [];
  const say0 = G.say; G.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  s.kcal = 5000; s.abilities = [{ id: 'animal_ken', level: 1 }, { id: 'intimidating_presence', level: 1 }];
  const calm = () => (G.activatableAbilities() || []).find(x => x.id === 'animal_ken.calm_beast') || {};
  await quietLog(() => fight('vex_marlowe'));
  ok('Calm is not offered against a stranger', !calm().available, JSON.stringify(calm()));
  Math.random = () => 0.1; let tried;
  await quietLog(() => { tried = G.activateAbility('animal_ken.calm_beast', 'ap_vex_marlowe'); });
  Math.random = rnd0;
  ok('and does not end the fight if pressed anyway', !!G.tbfight && !G.tbfight.over && !G.tbFighter('ap_vex_marlowe').fled, String(tried));
  G.tbfight = { over: false, round: 1, fighters: [G.tbfight.fighters[0], { key: 'h_x', kind: 'hostile', name: 'Someone', hp: 50, maxHp: 50, alive: true, fled: false, mx: 5, my: 4 }], order: ['p', 'h_x'], turnIdx: 0 };
  // Design change (w12 2026-12-27): Calm is for the animal in front of you on the
  // hunt and is not offered in any fight, beside a stranger or anyone else
  // (test-calm-animals.js holds its own controls). Was: still offered beside a
  // hostile who is not a stranger.
  ok('Calm is not offered beside someone who is not a stranger either: no fight has an animal to calm', !calm().available, JSON.stringify(calm()));
  const ends = {};
  for (const r of ['calmed', 'routed', 'fled']) {
    ap.met = {}; await quietLog(() => { fight('sarge'); G.tbEnd(r); });
    ends[r] = (ap.met.sarge || {}).lastOutcome;
  }
  ok('a fight that ended quietly is not one you ran from', ends.calmed === 'parted', JSON.stringify(ends));
  ok('one that drove them off is one you won', ends.routed === 'won', JSON.stringify(ends));
  ok('control: running is still running', ends.fled === 'fled', JSON.stringify(ends));

  // ---- a look ----
  let draws = 0;
  const count = (fn) => { draws = 0; Math.random = function () { draws++; return rnd0(); }; try { return fn(); } finally { Math.random = rnd0; } };
  const at = (pid, frac, menace) => { const m = G.apBuildFighter(pid, 5, 4); m.hp = Math.max(1, Math.round(m.maxHp * frac)); return G.apStareRead(pid, m, menace || 0).turns; };
  const table = count(() => ({
    richWhole: at('countess_sable', 1), richHurt: at('vex_marlowe', 0.3, 0.75), spoiled: at('bibi', 0.6),
    howl: at('howl', 0.4, 0.75), kess: at('kess', 0.3), quill: at('quill', 1),
    pipWhole: at('pip_quindle', 1, 0.75), pipHurt: at('pip_quindle', 0.5), pipScratched: at('pip_quindle', 0.75), pipScratchedByTheFrightening: at('pip_quindle', 0.75, 0.25),
    sarge: at('sarge', 0.5), sargeHurt: at('sarge', 0.4) }));
  ok('a rich hunter is not turned by a look, whole or hurt', !table.richWhole && !table.richHurt && !table.spoiled, JSON.stringify(table));
  ok('nor one past reading it, nor one with a sentence to carry out', !table.howl && !table.kess);
  ok('one who never fights head-on is', table.quill);
  ok('and anyone hurt who cannot buy another body', table.pipHurt && table.sargeHurt && !table.sarge && !table.pipScratched);
  ok('sooner for someone who frightens people, but never when whole', table.pipScratchedByTheFrightening && !table.pipWhole);
  ok('no dice', draws === 0, 'draws ' + draws);

  const stare = () => G.activateAbility('intimidating_presence.stare_down', G.tbfight.fighters[1].key);
  const after0 = G.tbAfterPlayerAction; // hold the world still while we look at the look itself
  G.tbAfterPlayerAction = () => {};
  let m;
  const reset = async (pid, over) => { ap.met = {}; await quietLog(() => { m = fight(pid, over); G.tbfight.order = ['p']; }); };
  const look = async () => { said.length = 0; let r; await quietLog(() => { r = stare(); }); if (G.tbfight) { const me = G.tbFighter('p'); if (me) me.acted = false; } return r; };
  const promise = () => (G.fightChoices().choices).find(c => /stare_down/.test(c.id));
  G.fightLine = G.fightLine || (() => true);
  await reset('countess_sable');
  const before = promise();
  ok('what they are like shows before you try it', before && /enjoying this/.test(before.promise), before && before.promise);
  await look();
  ok('a hunter whole stays, and loses the next move', !m.fled && m.hesitate === 1, JSON.stringify({ fled: m.fled, h: m.hesitate }));
  const x0 = m.mx, hp0 = G.tbFighter('p').hp;
  await quietLog(() => G.tbAlienTurn(m));
  ok('it is their whole turn', m.mx === x0 && G.tbFighter('p').hp === hp0 && !m.hesitate && said.some(t => /does not take their eyes off you/.test(t)), said.slice(-2).join(' | '));
  ok('it does not hold them twice, and is not offered twice', !promise() && !(await look()) && !m.hesitate);
  // Someone else is the one they are after.
  await reset('countess_sable');
  G.tbfight.fighters.push({ key: 'v_x', kind: 'villager', name: 'Moss', hp: 50, maxHp: 50, alive: true, fled: false, mx: 6, my: 4 });
  m._cbTarget = 'v_x';
  const choose0 = G.apChooseTarget; G.apChooseTarget = function () { return G.tbFighter('v_x'); };
  await look();
  ok('one after someone else turns to you', !m.fled && !m.hesitate && m._drawnBy === 'p');
  const moss0 = G.tbFighter('v_x').hp; Math.random = () => 0.5; m.apTurns = 0;
  await quietLog(() => G.tbAlienTurn(m)); Math.random = rnd0;
  ok('and it is you they strike', G.tbFighter('v_x').hp === moss0 && G.tbFighter('p').hp < 100, JSON.stringify({ moss: G.tbFighter('v_x').hp, you: G.tbFighter('p').hp }));
  await reset('countess_sable');
  G.tbfight.fighters.push({ key: 'v_x', kind: 'villager', name: 'Moss', hp: 50, maxHp: 50, alive: true, fled: false, mx: 6, my: 4 });
  Math.random = () => 0.5; await quietLog(() => G.tbAlienTurn(m)); Math.random = rnd0;
  ok('control: without the look it is Moss', G.tbFighter('v_x').hp < 50 && G.tbFighter('p').hp === 100);
  G.apChooseTarget = choose0;
  // Turned: gone, and it is not a beating.
  await reset('pip_quindle'); m.hp = Math.round(m.maxHp * 0.4);
  const p2 = promise();
  ok('one looking for a way out looks it', p2 && /looking for a way out/.test(p2.promise), p2 && p2.promise);
  await look();
  ok('and takes it', m.fled === true && (!G.tbfight || G.tbfight.over));
  G.tbAfterPlayerAction = after0;
  // A villager's look, in the same fight.
  const has0 = G.npcHasAbility; G.npcHasAbility = (id, a) => a === 'intimidating_presence';
  const vlook = async (pid, frac, hp) => {
    await reset(pid); m.hp = Math.round(m.maxHp * frac);
    const v = { key: 'v_x', kind: 'villager', villagerId: roster[1], name: 'Moss', hp: 50, maxHp: 50, alive: true, fled: false, mx: 6, my: 4 };
    G.tbfight.fighters.push(v); m._cbTarget = 'p'; m._stareHeld = true; G.tbFighter('p').hp = hp;
    Math.random = () => 0.1; // the old coin came up 'backs off' here
    let r; await quietLog(() => { r = G.tbVillagerAbilityCast(v); }); Math.random = rnd0;
    return { r, fled: m.fled, by: m._drawnBy };
  };
  const vh = await vlook('vex_marlowe', 1, 30), vp = await vlook('pip_quindle', 0.4, 100), vn = await vlook('vex_marlowe', 1, 100);
  ok('a villager\'s look draws the hunter off you when you are hurt, and turns the hurt one', !vn.r && vh.r && !vh.fled && vh.by === 'v_x' && vp.fled === true, JSON.stringify([vh, vp, vn]));
  G.npcHasAbility = has0;
  // A threat out loud: the old line was a quarter chance, whoever they were.
  G.tbAfterPlayerAction = () => {}; Math.random = () => 0.01;
  await reset('countess_sable'); await quietLog(() => G.tbPlayerTalk(m.key, 'intimidate')); const tv = m.fled;
  await reset('pip_quindle'); m.hp = Math.round(m.maxHp * 0.4); Math.random = () => 0.99; await quietLog(() => G.tbPlayerTalk(m.key, 'intimidate')); const tp = m.fled;
  Math.random = rnd0; G.tbAfterPlayerAction = after0;
  ok('a threat is answered as a look is', !tv && tp === true, JSON.stringify([tv, tp]));
  // A field fight reads them the same way.
  const ff = async (pid, hp) => { let r; await quietLog(() => { r = G.fieldFight(roster[1], { id: 'alien_' + pid, alienPid: pid, name: 'x', hp: [hp, hp], attack: { name: 'a', damage: [1, 1] }, speed: 1, wave: 2 }, { name: 'x' }, {}); }); return r; };
  const own0 = G.npcOwnedIds; G.npcOwnedIds = () => ['intimidating_presence'];
  const q = await ff('quill', 400), v1 = await ff('vex_marlowe', 400);
  G.npcOwnedIds = own0;
  ok('a villager alone turns the one who never fights head-on, and not the hunter', q.staredDown === true && !v1.staredDown && /miss their moment/.test((v1.log || []).join(' ')), JSON.stringify([q.outcome, v1.outcome]));

  // ---- what the last time left ----
  const sent = async (pid, over, how) => { // a whole fight's ending, through tbEnd
    await quietLog(() => { m = fight(pid); Object.assign(m, over); }); said.length = 0;
    await quietLog(() => G.tbEnd(how)); return ap.met[pid];
  };
  ap.met = {}; ap.known = {}; ap.lastHuntDay = {}; ap.active = {}; s.day = 60;
  let rec = await sent('pip_quindle', { hp: 20, fled: true, _wantsRetreat: true }, 'won');
  const top = G.apBodyMax('pip_quindle');
  ok('one who broke off hurt is written down as that', rec.ends.length === 1 && rec.ends[0].how === 'broke_off' && rec.hurt.missing > 0, JSON.stringify(rec));
  const next = () => { let f; f = G.apBuildFighter('pip_quindle', 5, 4); return f; };
  ok('and is still missing it if you meet them now', next().hp < top * 0.5 && next().maxHp === top, JSON.stringify([next().hp, top]));
  const out0 = G.apOutToday, track0 = G.apTracking, elig0 = G.apEncounterEligible;
  G.apOutToday = () => true; G.apTracking = () => true; G.apEncounterEligible = () => true;
  const about = pid => G.apStrangersHere().some(x => x.pid === pid);
  ap.lastHuntDay = {}; s.day = 66;
  const away = !about('pip_quindle') && about('sarge');
  s.day = 90; const back = about('pip_quindle');
  ok('they stay away until they have mended, and come back whole', away && back && next().hp === top, JSON.stringify([away, back, next().hp]));
  s.day = 60; ap.met = {}; ap.lastHuntDay = {};
  const fitAt = (pid, frac) => { ap.met[pid] = { encounters: 1, learned: 1 }; ap.met[pid].hurt = { missing: Math.round(G.apBodyMax(pid) * (1 - frac)), day: 60 }; return about(pid); };
  ok('the cruel do not wait to be whole, the raging hardly at all, and others do', fitAt('vex_marlowe', 0.7) && !fitAt('vex_marlowe', 0.55) && fitAt('howl', 0.5) && !fitAt('howl', 0.3) && !fitAt('sarge', 0.7), '');
  G.apOutToday = out0; G.apTracking = track0; G.apEncounterEligible = elig0;
  // The purse.
  ap.met = {};
  const bodies = [];
  for (let i = 0; i < 5; i++) { rec = await sent('vex_marlowe', { hp: 10 }, 'fled'); bodies.push(rec.body || 1); }
  ok('the rich leave a ruined body for a new one while the money lasts', bodies[0] === 2 && bodies[4] === bodies[3] && bodies[4] <= 4 && rec.hurt && rec.hurt.missing > 0, JSON.stringify([bodies, rec.purse]));
  ap.met = {}; rec = await sent('pip_quindle', { hp: 5, fled: true, _wantsRetreat: true }, 'won');
  ok('control: one with no money wears the same body, hurt', (rec.body || 1) === 1 && !!rec.hurt);
  ap.met = {}; ap.met.vex_marlowe = { encounters: 4, lastOutcome: 'fled' };
  ok('an old save: whole, with the full purse', G.apBuildFighter('vex_marlowe', 5, 4).hp === G.apBodyMax('vex_marlowe') && G.apPurse('vex_marlowe') === 3 && G.apProgressiveTech('vex_marlowe').some(t => /Mk/.test(t.name)));
  // A stare-off is not a beating.
  ap.met = {}; ap.known = { pip_quindle: 'x' };
  rec = await sent('pip_quindle', { hp: 40, fled: true, _end: 'stared' }, 'won');
  const quiet = !said.some(t => G.apPersona('pip_quindle').defeatLines.some(l => t.includes(l)));
  ok('sent off by a look, they were not beaten and learned nothing', quiet && rec.learned === 0 && rec.lastOutcome === 'stared', JSON.stringify([quiet, rec]));
  rec = await sent('pip_quindle', { hp: 20, fled: true, _wantsRetreat: true }, 'won');
  ok('control: beaten off, they say so and learn', said.some(t => G.apPersona('pip_quindle').defeatLines.some(l => t.includes(l))) && rec.learned === 1 && rec.lastOutcome === 'won');
  // What shows.
  const look1 = (pid, r, known) => { ap.met = {}; ap.known = known ? { [pid]: 'x' } : {}; ap.met[pid] = Object.assign({ encounters: 1, learned: 1 }, r); return G.apReturnLook(pid); };
  const shows = [look1('vex_marlowe', { body: 2 }), look1('vex_marlowe', { body: 2 }, true), look1('vex_marlowe', { hurt: { missing: 40, day: 60 } }), look1('vex_marlowe', { purse: 0 }), look1('vex_marlowe', {})];
  ok('a new face, a held arm, a mended coat: it shows, and names nothing', /know the face/.test(shows[0]) && /Another face/.test(shows[1]) && /one arm/.test(shows[2]) && /mended by hand/.test(shows[3]) && shows[4] === '' && !/vex|alien|\d/i.test(shows.join(' ')), JSON.stringify(shows));
  ap.met = { vex_marlowe: { encounters: 2, learned: 2, purse: 0 } }; ap.known = { vex_marlowe: 'x' }; said.length = 0;
  await quietLog(() => { G.apCombatIntro('vex_marlowe'); G.apCombatIntro('vex_marlowe'); });
  const spent = said.filter(t => t.includes(G.apPersona('vex_marlowe').spentLine)).length;
  ok('someone you know says the money has run out, once', spent === 1, String(spent));
  const noLine = G.apPersonas().filter(p => p.wealth !== 'broke' && !p.spentLine).map(p => p.id);
  ok('everyone who had money has a line for it', !noLine.length, noLine.join());
  // The village's fight counts too.
  ap.met = {}; await retaliate('mFlee'); const vr = ap.met.countess_sable || {};
  ok('a village that drives them off leaves its mark', vr.ends && vr.ends[0].how === 'driven_off' && (!!vr.hurt || vr.body === 2), JSON.stringify(vr));

  console.log(`\n${pass} passed, ${fail} failed (seed ${seed})`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
