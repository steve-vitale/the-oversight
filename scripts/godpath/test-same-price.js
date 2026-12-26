#!/usr/bin/env node
// A gift costs whoever uses it the same food (2026-12-24, the lead; Steve:
// "when in doubt we treat them the same way", "they were always meant to be
// powered by food"). Seven gifts used to cost the bearer and never a villager.
// Proves:
//   - on the board, each of the seven takes the bearer's price from a
//     villager's belly, once, and one who cannot pay does not use it;
//   - in a fight away from the bearer, the gifts that were free are paid there;
//   - our decision for now, open with Steve: a villager's human skill is not
//     priced as a gift, so it takes no food and is not refused for hunger, on
//     the board or away, each of them;
//   - deep in one path, a villager's price is still what the bearer pays;
//   - Blood Frenzy's double blow burns the 50 its card says, from either, and
//     a body with nothing to burn strikes plain;
//   - Battlefield Grace does what its card says: the same ally healed three
//     times (twice at level 2) acts at once, healed by the bearer or by anyone.
// Usage: node scripts/godpath/test-same-price.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('same-price');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 9;

(async () => {
  const G = await K.load({ seed });
  const said = [], say = G.say; G.say = function (m) { said.push(String(m)); return say.apply(this, arguments); };
  let s, v, me, id, other;
  function fresh(mine, theirs) {
    G.over = false; G.won = false; G.tbfight = null; K.newRun(G);
    s = G.state.scholar; v = G.state.village; me = G.villagerId;
    [id, other] = v.roster.filter(x => x !== me && G.npcAge(x) >= 18).slice(0, 2);
    s.day = 85; s.health = 100; s.kcal = 2000; s.backgroundAbilities = []; s.equipped = {}; s.activeSynergies = []; s.godhood = { recognized: {}, active: [] };
    s.abilities = (mine || []).map(x => ({ id: x, name: x, level: 1, xp: 0 }));
    G.state.systemArrived = true;
    v.roster = [me, id, other]; v.party = [id, other]; v.followers = []; v.health = { [id]: 100, [other]: 100 }; v.npcGodhood = {}; v.npcSynergies = {}; v.npcGifts = {};
    v.npcAbilities = { [id]: (theirs || []).slice(), [other]: [] };
    // Each holds only what the check gives them. A skill already known from an old trade puts someone
    // further along that path, and each step along it makes every use on the path cost 15% more
    // (foodPower.js assemblyPriceMult, godpaths.json rules.assembly.kcalPerStep). That is the game's rule,
    // for both alike ("deep in one path", below), and not a fault to mend: on seeds 1 and 2 the bearer
    // came in a step or two ahead, and paid 92 to the villager's 80 for the same brace.
    G.state.codex.skills = {}; v.npcSkills = {};
    v.pantry = [{ name: 'Prepared stores', units: 200, kcalEach: 500, safe: true, spoilDay: 9999 }];
    for (const x of [id, other]) { G.npcNeeds(x).hunger = 20; const p = G.vpOf(x); p.items = []; p.equipped = {}; p.backgroundAbilities = []; }
    said.length = 0;
  }
  function board(beast) {
    // beside it from the start: a fight nobody is near can break off before anyone acts
    v.positions = { [id]: { mx: 5, my: 5 }, [other]: { mx: 5, my: 3 } };
    // Your party acts as the fight opens (one fight loop, 2026-12-24), and both of these would
    // run at the sight of it, or stare it down, which ends the fight. They hold their ground until it is set up.
    const C = globalThis.Scattering.combat, decide = C.villagerDecide, gifts = G.tbVillagerAbility; G.tbVillagerAbility = () => false; C.villagerDecide = () => ({ moves: [], action: { type: 'wait' } });
    let m; try { m = K.fight(G, beast || 'moderator', { party: true, px: 0, py: 0, mx: 6, my: 4 }); } finally { C.villagerDecide = decide; G.tbVillagerAbility = gifts; }
    m.hp = m.maxHp = 5000;
    const at = x => G.tbfight.fighters.find(f => f.villagerId === x), n = at(id), o = at(other), p = G.tbFighter('p');
    for (const x of [n, o, p]) { x.hp = x.maxHp = 100; x.fled = false; }
    // someone quick may already have had a turn
    for (const k of Object.keys(n)) if (/^_v[A-Z]/.test(k)) delete n[k];
    delete n._warCried; delete n._unbreakableBraced; G.npcNeeds(id).hunger = 20;
    n.mx = 5; n.my = 4; o.mx = 4; o.my = 4; p.mx = 4; p.my = 5;
    return { n, o, p, m };
  }
  const belly = x => G.npcNeeds(x).hunger;
  // What the bearer is charged for that action, through the bearer's own door.
  function bearerPays(gift, act) {
    fresh([gift]); const { m, p } = board(); m.mx = 5; m.my = 5; p.hp = 60; s.kcal = 2000; s.buildaround = {};
    if (gift === 'trade_of_blows') p._taken = 40;
    G.useAbility(gift, act, m.key);
    return Math.round(2000 - s.kcal);
  }

  // ---- the seven, on the board ----
  const SEVEN = { scream_cheese: 'scream', pocket_sand: 'throw_sand', fear_aura: 'loom', rage: 'unleash_rage', war_cry: 'bellow', trade_of_blows: 'open_trade', unbreakable: 'brace' };
  const useIt = (gift, n, m) => gift === 'unbreakable' ? (G.tbDamage(n.key, 20, 'a blow', m.key), n._unbreakableBraced === true) : G.tbVillagerAbility(n) === true;
  for (const [gift, act] of Object.entries(SEVEN)) {
    const kcal = G.abilityKcalCost(gift, act), bearer = bearerPays(gift, act);
    fresh([], [gift]); let { n, m } = board(); n.hp = 40;
    const did = useIt(gift, n, m), paid = belly(id) - 20;
    T.ok(`${gift}: a villager pays what the bearer pays`, did && kcal > 0 && bearer === kcal && paid === Math.round(kcal / 25), `did ${did} price ${kcal} bearer ${bearer} hunger +${paid}`);
    fresh([], [gift]); ({ n, m } = board()); n.hp = 40; G.npcNeeds(id).hunger = 79.5;
    T.ok(`${gift}: and without the food, does not`, !useIt(gift, n, m) && belly(id) === 79.5, String(belly(id)));
  }
  fresh([], ['unbreakable']); { const { n, m } = board(); n.hp = 40; G.tbDamage(n.key, 5, 'a blow', m.key); G.tbDamage(n.key, 5, 'a blow', m.key); T.ok('a brace is paid once', belly(id) === 20 + Math.round(G.abilityKcalCost('unbreakable', 'brace') / 25), String(belly(id))); }
  fresh([], ['trade_of_blows']); { const { n } = board(); n._vTradeOpened = true; n._taken = 60; T.ok('the debt settled is a use of its own', G.tbVillagerAbility(n) === true && belly(id) === 20 + Math.round(G.abilityKcalCost('trade_of_blows', 'settle_debt') / 25), String(belly(id))); }
  // ---- and what they learned as people ----
  const SKILLS = { tripwire: 'string', peacemaker: 'walk_in', ambush: 'set_ambush', haymaker: 'throw_haymaker', dead_aim: 'dead_aim_shot', patient_aim: 'take_aim', brawler_instinct: 'read_fight', intimidating_presence: 'stare_down' };
  for (const skill of Object.keys(SKILLS)) {
    const stage = (n, m) => { if (skill === 'dead_aim') m.hp = 100; if (skill === 'ambush' || skill === 'patient_aim') n.hp = 100; else n.hp = skill === 'peacemaker' ? 40 : 60; };
    const beast = skill === 'peacemaker' ? 'hushwolf' : null; // a machine cannot be talked down
    fresh([], [skill]); let { n, m } = board(beast); stage(n, m);
    const did = G.tbVillagerAbility(n) === true, paid = belly(id) - 20;
    T.ok(`${skill}: a villager's human skill is not priced as a gift`, did && G.isSkillLane(skill) && paid === 0 && G.burnOwed(id) === 0, `did ${did} hunger +${paid}`);
    fresh([], [skill]); ({ n, m } = board(beast)); stage(n, m); G.npcNeeds(id).hunger = 79.5;
    T.ok(`${skill}: and hunger does not refuse it`, G.tbVillagerAbility(n) === true && belly(id) === 79.5, String(belly(id)));
  }
  for (const h of [20, 79.5]) { fresh([], ['field_medicine']); const { n } = board(); n.hp = 40; G.npcNeeds(id).hunger = h; G.tbVillagerTurn(n); T.ok(`a wound bound mid-fight is their own hands (hunger ${h})`, n._fieldMedicated === true && belly(id) === h, String(belly(id))); }
  { const table = G.useKcalFor; G.useKcalFor = () => 40; fresh([], ['field_medicine']); const { n } = board(); n.hp = 40; G.npcNeeds(id).hunger = 79.5; G.tbVillagerTurn(n); G.useKcalFor = table; T.ok('(control) at a gift\'s price a hungry one bleeds', !n._fieldMedicated); }

  // ---- away from the bearer ----
  const real = G.feedUse;
  // some have their occasion only in a fresh body, a beast nearly down, or a meeting nobody saw coming
  const OCCASION = { haymaker: { hp: 100, beast: 45 }, dead_aim: { hp: 100, beast: 45 }, patient_aim: { hp: 100, beast: 160 }, ambush: { hp: 100, beast: 160, awareness: true } };
  const WITH = { shoulder_check: ['tripwire'] }; // it needs a beast already caught
  function away(gift, hunger, feed) {
    const o = OCCASION[gift] || { hp: 70, beast: 160 };
    let used = 0, fed = 0, kcal = 0, burnt = 0;
    for (let i = 0; i < 14; i++) {
      fresh([], [gift].concat(WITH[gift] || [])); v.party = []; v.health[id] = o.hp; G.npcNeeds(id).hunger = hunger; if (o.awareness && G.agencyOf(id)) G.agencyOf(id).wary = { [id]: 0 };
      G.feedUse = feed || function (w, a) { const h = belly(id), r = real.apply(this, arguments); if (r && a === gift) { fed++; kcal += belly(id) - h; } return r; };
      const burn = G.burnFood; G.burnFood = function (w, k) { if (w === id) burnt += k; return burn.apply(this, arguments); };
      const vae = G.villagerAbilityEffect; G.villagerAbilityEffect = function (w, a, d) { if (a === gift && d && d.field) used++; return vae.apply(this, arguments); };
      let q = 7 + i * 13; const rng = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; // the fight's own rolls, the same each time
      const beast = G.data.monsters.find(m => m.id === ['hushwolf', 'moderator', 'black_bear'][i % 3]) || G.data.monsters.find(m => m.id === 'hushwolf');
      try { G.fieldFight(id, beast, { hp: o.beast, maxHp: o.beast }, { rng, awareness: o.awareness }); }
      finally { G.villagerAbilityEffect = vae; G.feedUse = real; G.burnFood = burn; }
    }
    return { used, fed, kcal, burnt };
  }
  for (const gift of ['unbreakable', 'war_cry', 'trade_of_blows', 'scream_cheese']) {
    const a = away(gift, 20), h = away(gift, 79.5);
    T.ok(`${gift}: paid for in a fight nobody watched`, a.used > 0 && a.used === a.fed && a.kcal > 0, JSON.stringify(a));
    T.ok(`${gift}: and not used there on an empty belly`, h.used === 0, JSON.stringify(h));
  }

  const lanes = G.data.abilities.filter(a => a.lane === 'skill'); fresh([], []); G.npcNeeds(id).hunger = 99;
  T.ok('every human skill in the data is free of the gift\'s price for a villager, however hungry', lanes.length > 20 && lanes.every(a => [null].concat((a.actions || []).map(x => x.id)).every(x => G.useKcalFor(id, a.id, x) === 0 && G.canFeedUse(id, a.id, x))), lanes.length);
  T.ok('and every gift that is pressed still has one', G.data.abilities.filter(a => a.lane === 'magic' && (a.actions || []).length).every(a => G.useKcalFor(id, a.id, a.actions[0].id) > 0 && !G.canFeedUse(id, a.id, a.actions[0].id)));
  const table = G.useKcalFor;
  for (const skill of ['haymaker', 'ambush', 'dead_aim', 'patient_aim', 'peacemaker', 'intimidating_presence', 'brawler_instinct', 'field_medicine', 'shoulder_check', 'tripwire']) {
    const h = away(skill, 79.5);
    T.ok(`${skill}: away and hungry, still theirs to use, and free`, h.used > 0 && h.burnt === 0, JSON.stringify(h));
    G.useKcalFor = () => 40; const was = away(skill, 79.5); G.useKcalFor = table;
    T.ok(`${skill}: (control) at a gift's price they would have gone without`, was.used === 0, JSON.stringify(was));
  }

  // ---- deep in one path ----
  // A price stated on the card stays as stated; one the card leaves open rises with the path. The same for both.
  for (const [gift, act] of [['war_cry', 'bellow'], ['fear_aura', 'loom']]) {
    const c = G.data.abilities.find(a => a.id === gift), mates = G.data.abilities.filter(a => a.path === c.path && a.id !== gift).slice(0, 3).map(a => a.id);
    fresh([gift].concat(mates)); const { m } = board(); m.mx = 5; m.my = 5; s.kcal = 2000; G.useAbility(gift, act, m.key); const bearer = Math.round(2000 - s.kcal);
    fresh([], [gift].concat(mates)); const price = G.useKcalFor(id, gift, act);
    T.ok(`${gift}: deep in its path, a villager's price is still the bearer's`, mates.length === 3 && bearer > 0 && price === bearer, bearer + ' ' + price);
  }

  // ---- Blood Frenzy ----
  const card = G.data.abilities.find(a => a.id === 'blood_frenzy');
  T.ok('the price is the one on the card', card.description.includes(`costs ${card.useKcal} kcal`));
  const BA = globalThis.Scattering.buildarounds;
  function frenzy(who, poor) {
    if (who === 'p') fresh(['blood_frenzy']); else fresh([], ['blood_frenzy']);
    const { n, m } = board(), key = who === 'p' ? 'p' : n.key, out = []; out.price = G.abilityKcalCost('blood_frenzy', null, who === 'p' ? undefined : id); // more for someone deep in that path
    for (let i = 0; i < 4; i++) { if (i === 2 && poor) { s.kcal = 480; G.npcNeeds(id).hunger = 79.5; } const k = s.kcal, h = belly(id); const mult = BA.frenzyMult(G, key); G.trig('onHit', { actor: key, target: m, strike: true, amount: 1 }); out.push([mult, k - s.kcal, belly(id) - h]); }
    return out;
  }
  const fp = frenzy('p'), fv = frenzy('v');
  T.ok('the bearer\'s third blow is double and burns its price', fp.map(x => x[0]).join() === '1,1,2,1' && fp.price >= 50 && fp.map(x => x[1]).join() === `0,0,${fp.price},0`, JSON.stringify(fp));
  T.ok('a villager\'s too', fv.map(x => x[0]).join() === '1,1,2,1' && fv.map(x => x[2]).join() === `0,0,${Math.round(fv.price / 25)},0`, JSON.stringify(fv));
  T.ok('neither lands it with nothing to burn', frenzy('p', true).every(x => x[0] === 1 && x[1] === 0) && frenzy('v', true).every(x => x[0] === 1 && x[2] === 0));

  // ---- Battlefield Grace ----
  const turns = []; const vt = G.tbVillagerTurn; G.tbVillagerTurn = function (x) { turns.push(x.villagerId); x.acted = true; };
  const mend = (healer, t) => { t.hp = 10; const V = globalThis.Scattering.Godpath; if (healer.kind === 'player') { s.kcal = 3000; healer.acted = false; s._gpDay = {}; G.tbfight.turnIdx = G.tbfight.order.indexOf('p'); G.useAbility('mending_hands', 'mend', t.key); } else BA.onHeal(G, t.key, 12, 0, healer.key); return V; };
  fresh(['mending_hands', 'battlefield_grace']); { const { o, p } = board(); turns.length = 0; mend(p, o); mend(p, o); const two = turns.length; mend(p, o); T.ok('the bearer mends an ally three times and they act at once', two === 0 && turns.filter(x => x === other).length === 1, two + ' ' + turns.length); mend(p, o); T.ok('once', turns.length === 1, String(turns.length)); }
  fresh(['mending_hands', 'battlefield_grace']); { const { n, o } = board(); turns.length = 0; BA.onHeal(G, o.key, 5, 0); BA.onHeal(G, n.key, 5, 0); BA.onHeal(G, o.key, 5, 0); T.ok('the same ally, not three between them', turns.length === 0); }
  fresh(['battlefield_grace']); { board(); turns.length = 0; for (let i = 0; i < 4; i++) { G.tbFighter('p').hp = 10; G.addHealth(5); } T.ok('your own wounds are not an ally\'s', turns.length === 0 && !(G.tbfight.playerCommands || []).length); }
  fresh(['battlefield_grace']); s.abilities[0].level = 2; { const { o } = board(); turns.length = 0; BA.onHeal(G, o.key, 5, 0); BA.onHeal(G, o.key, 5, 0); T.ok('deepened, twice is enough', turns.length === 1); T.ok('with no courage yet', !(o.rallyBuff > 0)); }
  fresh(['battlefield_grace']); s.abilities[0].level = 3; { const { o } = board(); BA.onHeal(G, o.key, 5, 0); BA.onHeal(G, o.key, 5, 0); T.ok('and at its bottom, a round of courage', o.rallyBuff >= 1, String(o.rallyBuff)); }
  fresh([], ['battlefield_grace']); { const { n, o } = board(); turns.length = 0; for (let i = 0; i < 3; i++) BA.onHeal(G, o.key, 5, 0, n.key); T.ok('a villager\'s hands do it too', turns.join() === other, turns.join()); BA.onHeal(G, 'p', 5, 0, n.key); BA.onHeal(G, 'p', 5, 0, n.key); BA.onHeal(G, 'p', 5, 0, n.key); T.ok('and give the bearer the turn', (G.tbfight.playerCommands || []).length === 1); }
  fresh([], ['mending_hands', 'battlefield_grace']); { const { n, o } = board(); turns.length = 0; for (let i = 0; i < 6 && !turns.length; i++) { o.hp = 10; G.npcNeeds(id).hunger = 0; globalThis.Scattering.Godpath.villagerCast(G, n); } T.ok('through a villager\'s own mending', turns.join() === other, turns.join()); }
  fresh(); { const { o } = board(); turns.length = 0; for (let i = 0; i < 3; i++) BA.onHeal(G, o.key, 5, 0); T.ok('nobody without it does', turns.length === 0); }
  G.tbVillagerTurn = vt;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
