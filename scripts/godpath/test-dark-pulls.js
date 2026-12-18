'use strict';
// THE DARK PULLS THROUGH PEOPLE (src/js/darkPulls.js, src/data/darkPulls.json;
// docs/PRESSURE-PROPOSAL.md part C, Steve approved 2026-12-18; his law: "very
// few things in this should be dice driven", "If you don't know, it doesn't
// show"). Proven through the live runtime, each claim beside a control that
// removes the cause and shows the outcome goes away:
//  1. the weighing draws no number, and moves with the person's causes:
//     temperament, own hunger, Haven's hunger, grudges, corruption and known
//     acts push; bonds, trust, a fed hall and watchers hold;
//  2. darkSeen comes only from what Haven could know, never the hidden truth;
//  3. loot from the dead: a pulled, unwatched resident takes the dead's kept
//     store before it reaches Haven, and Haven finds it missing; a bonded,
//     fed village leaves it to Haven; a waker sees it and the moot gets a
//     case; a bonded waker stands in the way; a death witness goes through
//     the pack;
//  4. tribute and labour by fear: a strong, pulled resident makes a weaker
//     one pay each dawn and the victim's kept share goes to them; the people
//     sheet says "Each day: ..." only once the lead knows; standing up ends it;
//  5. fewer mouths: in famine someone asks; "Haven feeds everyone" is a real
//     answer with its cost said; if the hunger holds they drive the person
//     out at night, unless someone up stands in the door; sending them away
//     costs the lead corruption and the friends' trust;
//  6. status: a better hand asks for a Haven lead on merit (the light road);
//     a refused one is pushed toward the dark, and the push takes the place.
const K = require('./lib'), T = K.reporter('dark-pulls');

(async () => {
  const G = await K.load({ seed: 20261218 });
  K.newRun(G);
  const v = G.state.village;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  for (const c of (G.data.background_survivors || [])) {
    if (v.roster.filter(id => id !== G.villagerId).length >= 8) break;
    if (v.roster.includes(c.id)) continue;
    v.roster.push(c.id);
    try { G.ensureRosterPerson(c.id, { id: c.id, name: c.name, formerOccupation: c.formerOccupation, charId: c.id }); } catch (e) { console.warn('hire', e && e.message); }
    try { G.npcSetNode(c.id, hx, hy); } catch (e) { console.warn('node', e && e.message); }
  }
  const people = v.roster.filter(id => id !== G.villagerId);
  T.ok('eight people at Haven', people.length >= 8, `${people.length}`);
  const said = [];
  const say0 = G.say;
  G.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  const rec = id => (G.data.villagers || []).find(x => x.id === id) || (G.data.background_survivors || []).find(x => x.id === id) || G.getPerson(id);
  const setTemper = (id, t) => {
    let r = (G.data.villagers || []).find(x => x.id === id);
    if (!r) { r = rec(id); if (r && !(G.data.villagers || []).includes(r)) G.data.villagers.push(r); }
    r.personality = Object.assign({}, r.personality || {}, { temperament: t });
  };
  const noDice = f => { const r = Math.random; let drew = 0; Math.random = () => { drew++; return r(); }; try { return [f(), drew]; } finally { Math.random = r; } };
  // A calm, fed, warm Haven to start from.
  const calm = () => {
    v.away = {}; v.assignments = {}; v.nightWatch = null; v.sick = {}; v.health = {}; v.dread = {}; v.corruption = {};
    v.bonds = {}; v.conflicts = []; v.groups = []; v.trust = {}; v.taskLeads = {}; v.ownStores = {}; v.ownRemainder = {};
    v.dark = null; v.hungryDays = 0; v.eatHistory = [6000, 6000, 6000];
    v.pantry = [{ name: 'Dried greens', kcalEach: 200, units: 400, spoilDay: 999, safe: true, edible: true, foodState: 'preserved' }];
    (G.betrayalState().cases || []).length = 0; G.betrayalState().grievances = [];
    for (const id of people) { setTemper(id, 'steady'); G.npcNeeds(id).hunger = 10; v.trust[id] = 50; v.health[id] = 100; }
    said.length = 0;
  };
  // Haven low (hunger level 1): about a day of food left, not the famine
  const low = () => { v.pantry = [{ name: 'Dried greens', kcalEach: 200, units: 80, spoilDay: 999, safe: true, edible: true, foodState: 'preserved' }]; v.hungryDays = 0; v.eatHistory = [16000, 16000, 16000]; };
  const famine = () => { v.pantry = []; v.hungryDays = 1; v.eatHistory = [16000, 16000, 16000]; };
  const store = (id, kcal) => { v.ownStores[id] = [{ name: 'Dried meat', kcalEach: 200, units: Math.round(kcal / 200), foodKind: 'meat', foodState: 'preserved', spoilDay: 999, safe: true, edible: true, keptBy: id }]; };
  const dawn = () => { G.darkSummary(); v.dark.tickDay = -1; G.state.scholar.day++; return G.darkTick(); };
  const pantryK = () => (v.pantry || []).reduce((t, i) => t + i.kcalEach * i.units, 0);
  const [a, b, c, d, e, f, g, h] = people;

  T.section('1. the weighing: causes, not a roll');
  calm();
  const [p0, drew] = noDice(() => G.darkPull(a, 'loot', b, {}));
  T.ok('a pull draws no random number', drew === 0, `${drew}`);
  setTemper(a, 'restless');
  const pT = G.darkPull(a, 'loot', b, {});
  T.ok('a restless temper pulls harder than a steady one', pT.dark > p0.dark, `${p0.dark} -> ${pT.dark}`);
  setTemper(a, 'gentle');
  T.ok('a gentle temper pulls against it', G.darkPull(a, 'loot', b, {}).dark < p0.dark);
  setTemper(a, 'steady');
  G.npcNeeds(a).hunger = 90;
  const pH = G.darkPull(a, 'loot', b, {});
  T.ok('their own hunger pulls', pH.dark > p0.dark && pH.why.some(x => x.k === 'hunger'));
  G.npcNeeds(a).hunger = 10;
  famine();
  const pF = G.darkPull(a, 'loot', b, {});
  T.ok('a starving Haven pulls hard, and the fed hall\'s hold is gone', pF.dark > p0.dark && pF.light < p0.light, `${pF.dark}/${pF.light} vs ${p0.dark}/${p0.light}`);
  calm();
  G.recordGrievance(a, b, 'test', 60);
  T.ok('a grudge against the one it would hurt pulls', G.darkPull(a, 'loot', b, {}).dark > p0.dark);
  calm();
  G.addNpcCorruption(a, 50, 'test');
  T.ok('corruption pulls', G.darkPull(a, 'loot', b, {}).dark > p0.dark);
  calm();
  G.bondAdd(a, b, 6, 't'); for (let i = 0; i < 12; i++) { v.bonds[G.bondKey(a, b)].v = 70; }
  T.ok('a bond to the one it would hurt holds them back', G.darkPull(a, 'loot', b, {}).light > p0.light);
  calm();
  T.ok('people who would see it hold them back', G.darkPull(a, 'loot', b, { watchers: [c, d] }).light > p0.light);
  G.addFear(a, b, 60);
  T.ok('fear of the one it would hurt holds them back', G.darkPull(a, 'loot', b, {}).light > p0.light && G.darkPull(a, 'loot', b, {}).why.some(x => x.k === 'afraid'));
  v.dread = {};
  v.trust[a] = 95;
  T.ok('trust in the lead holds them back', G.darkPull(a, 'loot', b, {}).light > p0.light);

  // kills and a dark kit: w10's villagerKills(vid) -> {people, darkKit}; without it, registerDeath's killerId
  calm();
  const k0 = G.darkKills(a);
  G.registerDeath({ kind: 'villager', villagerId: 'nobody_' + a, name: 'a stranger', cause: 'test', killerId: a, witnesses: [] });
  T.ok('without w10\'s hook a kill is counted from registerDeath\'s killerId', G.villagerKills || G.darkKills(a) === k0 + 1, `${k0} -> ${G.darkKills(a)}`);
  const vk0 = G.villagerKills;
  G.villagerKills = id => (id === a ? { people: 2, darkKit: true, harvested: 0, chosen: 2 } : { people: 0, darkKit: false });
  const pK = G.darkPull(a, 'loot', b, {});
  T.ok('w10\'s hook: kills and a dark kit are read from its {people, darkKit}', G.darkKills(a) === 2 && G.darkKit(a) === true && pK.why.some(x => x.k === 'blooded') && pK.why.some(x => x.k === 'kit'), JSON.stringify(pK.why));
  G.villagerKills = vk0; if (!vk0) delete G.villagerKills;

  T.section('2. darkSeen is only what Haven could know');
  calm();
  const seen0 = G.darkSeenN(a);
  G._darkLog(c, 'loot', d, null, false);
  T.ok('an act nobody knows of adds nothing to what they have seen', G.darkSeenN(a) === seen0);
  G.darkKnow({ kind: 'loot', vid: null, how: 'stores missing', by: [] });
  T.ok('stores found missing are known to everyone at Haven', G.darkSeenN(a) === seen0 + 1);
  G.darkKnow({ kind: 'loot', vid: c, how: 'seen', by: [a] });
  T.ok('an act they saw themselves counts twice for them', G.darkSeenN(a) === seen0 + 3 && G.darkSeenN(b) === seen0 + 2);
  T.ok('what they have seen pulls', G.darkPull(a, 'loot', b, {}).dark > p0.dark);

  T.section('3. loot from the dead');
  // the control first: a calm, fed, warm Haven; the store reaches Haven
  calm(); store(h, 4000);
  const before = pantryK();
  G.removeVillager(h, 'died');
  T.ok('control: in a fed, calm Haven the dead\'s kept store goes to Haven', pantryK() - before >= 3900 && !(v.dark.acts || []).length, `${pantryK() - before}`);
  // the ambushed are dead too: what they kept reaches Haven (it was lost)
  { v.roster.push(h); G.getPerson(h).dead = false; try { delete v.deathSeen[h]; } catch (e2) { /* fine */ } const r0 = (G.data.villagers || []).find(x => x.id === h) || (G.data.background_survivors || []).find(x => x.id === h); if (r0) r0.dead = false; }
  calm(); store(h, 4000);
  const beforeA = pantryK();
  G.removeVillager(h, 'ambushed');
  T.ok('an ambushed villager\'s kept store reaches Haven too', pantryK() - beforeA >= 3900, `${pantryK() - beforeA}`);
  // the pull: hungry, restless, corrupt, unwatched
  v.roster.push(h); G.getPerson(h).dead = false; try { delete v.deathSeen[h]; } catch (e2) { /* fine */ }
  const rd = (G.data.villagers || []).find(x => x.id === h) || (G.data.background_survivors || []).find(x => x.id === h); if (rd) rd.dead = false;
  calm(); store(h, 4000); famine();
  setTemper(a, 'restless'); G.npcNeeds(a).hunger = 90; G.addNpcCorruption(a, 60, 'test'); v.trust[a] = 5;
  for (const id of people) if (id !== a && id !== h) v.trust[id] = 60;
  const pantry1 = pantryK();
  const [, drewL] = noDice(() => G.removeVillager(h, 'starved'));
  const mine = G.ownStoreKcal(a);
  T.ok('a hungry, restless, corrupt resident takes the dead\'s store, no roll', mine >= 3900 && pantryK() === pantry1 && drewL === 0, `${mine} kept, pantry +${pantryK() - pantry1}, drew ${drewL}`);
  T.ok('Haven finds the store missing, and does not know who', said.some(s => /it was gone\. Nobody saw who/.test(s)) && v.dark.known.some(k => k.how === 'stores missing' && k.vid == null));
  T.ok('the act is logged with why', v.dark.acts.length === 1 && v.dark.acts[0].vid === a && v.dark.acts[0].why.includes('havenHunger'), JSON.stringify(v.dark.acts[0]));
  T.ok('corruption rises though nobody saw', G.corruptionOf(a) > 60);
  T.ok('nobody saw: no case', !(G.betrayalState().cases || []).some(cs => cs.darkKind));
  // witnessed: a patrol up in the night sees it; a healthy village tries it
  const revive = id => { if (!v.roster.includes(id)) v.roster.push(id); G.getPerson(id).dead = false; try { delete v.deathSeen[id]; } catch (e2) { /* fine */ } const r = (G.data.villagers || []).find(x => x.id === id) || (G.data.background_survivors || []).find(x => x.id === id); if (r) r.dead = false; };
  revive(h); calm(); store(h, 4000);
  setTemper(a, 'restless'); G.npcNeeds(a).hunger = 100; G.addNpcCorruption(a, 90, 'test'); v.trust[a] = 0;
  G.recordGrievance(a, h, 'test', 100);
  v.assignments[c] = { task: 'patrol' };
  const wk = G.nightWakers(a).map(x => x.id);
  G.removeVillager(h, 'died');
  const cs = (G.betrayalState().cases || []).find(x => x.darkKind === 'loot');
  T.ok('a waker on watch sees it: a case for the moot in a healthy village', wk.includes(c) && cs && cs.accused[0] === a && cs.charge === 'theft', JSON.stringify(cs && { acc: cs.accused, ch: cs.charge }));
  T.ok('the witness\'s trust in the doer drops, and the line names who saw', (G.bondGet(c, a) || {}).v < 0 && said.some(s => s.includes('saw') && s.includes('carry off')));
  // a bonded waker stands in the way
  revive(h); calm(); store(h, 4000);
  setTemper(a, 'restless'); G.npcNeeds(a).hunger = 100; G.addNpcCorruption(a, 90, 'test'); v.trust[a] = 0; G.recordGrievance(a, h, 'test', 100);
  v.assignments[c] = { task: 'patrol' }; setTemper(c, 'bold'); G.bondAdd(c, h, 6, 't'); v.bonds[G.bondKey(c, h)].v = 80;
  const p2 = pantryK();
  G.removeVillager(h, 'died');
  T.ok('light: a waker who loved the dead stands in the way, and the store reaches Haven', pantryK() - p2 >= 3900 && G.ownStoreKcal(a) === 0 && v.dark.light.some(l => l.kind === 'standup' && l.by === c));
  // the pack: a death witness goes through it
  revive(h); calm();
  setTemper(b, 'restless'); G.npcNeeds(b).hunger = 100; G.addNpcCorruption(b, 90, 'test'); v.trust[b] = 0; famine();
  const gearId = ((G.data.items || []).find(i => i.class !== 'sentimental' && i.id) || {}).id;
  G.getPerson(h).items = [gearId]; G.getPerson(b).items = [];
  const corpse = G.registerDeath({ kind: 'villager', villagerId: h, name: G.displayName(h), cause: 'test', killerId: null, witnesses: [b] });
  T.ok('a pulled witness at the death takes the gear they lack from the pack', corpse && corpse.npcLooted && corpse.npcLooted.by === b && G.getPerson(b).items.includes(gearId), JSON.stringify(corpse && corpse.npcLooted));
  said.length = 0;
  G.lootCorpse(corpse.id);
  T.ok('the lead finds the pack gone through, and Haven knows it', said.some(s => /already been through/.test(s)) && v.dark.known.some(k => k.how === 'pack'));

  T.section('4. tribute and labour by fear');
  revive(h); calm();
  G.recordGrievance(a, b, 'x', 1); // nothing
  // a strong bully, a weak victim with food put by
  setTemper(a, 'bold'); v.health[a] = 100; v.health[b] = 40; G.npcNeeds(a).hunger = 90; G.addNpcCorruption(a, 70, 'test'); v.trust[a] = 0;
  store(b, 4000); low();
  const strong = G.darkStrength(a) >= 1.25 * G.darkStrength(b);
  T.ok('Haven is low, not starving: nobody argues about mouths', G.havenHungerLevel() === 1, `${G.havenHungerLevel()}`);
  T.ok('the bully is the stronger body', strong, `${G.darkStrength(a)} vs ${G.darkStrength(b)}`);
  v.trust[b] = 0; // the victim tells nobody yet
  G.playerAtHaven = () => false;
  let began = 0;
  for (let i = 0; i < 8 && !began; i++) { const r = dawn(); began = r.tribute.began; low(); }
  const hold = v.dark.tribute[b];
  T.ok('the urge builds day by day and the first lean comes at the act line', !!hold && hold.by === a, JSON.stringify(v.dark.urge));
  const s0 = G.ownStoreKcal(a);
  dawn();
  T.ok('each dawn the fearful pays from their store', G.ownStoreKcal(a) > s0 && hold.paid > 0, `${s0} -> ${G.ownStoreKcal(a)}`);
  const keptBefore = G.ownStoreKcal(a);
  G.ownStoreAdd(b, 1000, null);
  T.ok('labour: what the fearful keeps of their work goes to the one they fear', G.ownStoreKcal(a) > keptBefore);
  T.ok('the people sheet says nothing while the lead does not know', G.darkPersonLine(b) === '' && !(G.havenPersonActs(b) || []).some(x => x.id === 'standup'));
  v.trust[b] = 60; v.dread[a][b] = 30;
  dawn();
  T.ok('a victim who trusts the lead and is not silenced tells them', /^Each day: pays /.test(G.darkPersonLine(b)) && /^Each day: takes food from /.test(G.darkPersonLine(a)), G.darkPersonLine(b));
  const row = (G.havenPeople() || []).find(r => r.vid === b);
  T.ok('the row\'s line on the people sheet is the known hold', row && /^Each day: pays /.test(row.line), row && row.line);
  const act = (G.havenPersonActs(b) || []).find(x => x.id === 'standup');
  T.ok('the card offers "Stand up to ..."', act && /^Stand up to /.test(act.label), act && act.label);
  const r = G.havenPersonDo(b, 'standup');
  T.ok('standing up ends the hold, and the bully holds it against the lead', r.ok && !v.dark.tribute[b] && G.grievanceBetween(a, G.villagerId) > 0);
  // control: a fed, warm Haven grows no tribute
  calm(); setTemper(a, 'bold'); v.health[b] = 40; store(b, 4000);
  for (let i = 0; i < 12; i++) { dawn(); }
  T.ok('control: in a fed, trusting Haven nobody leans', !Object.keys(v.dark.tribute).length, JSON.stringify(v.dark.urge));

  T.section('5. fewer mouths');
  calm(); famine();
  setTemper(a, 'restless'); G.npcNeeds(a).hunger = 100; v.trust[a] = 0; G.addNpcCorruption(a, 50, 'test');
  v.contribHist = {}; for (const id of people) v.contribHist[id] = [{ day: 1, actual: 2000, expected: 2000 }];
  v.contribHist[e] = [{ day: 1, actual: 100, expected: 2000 }];
  let asked = null;
  for (let i = 0; i < 6 && !asked; i++) { dawn(); famine(); asked = G.darkPendingMouths(); }
  T.ok('in famine someone names the one who eats most for what they bring', asked && asked.by === a && asked.mouth === e, JSON.stringify(asked));
  const ask = (G.havenAsks() || []).find(x => x.kind === 'mouths');
  const feed = ask && ask.choices.find(x => x.id === 'feed'), send = ask && ask.choices.find(x => x.id === 'send');
  T.ok('the evening asks, and "Haven feeds everyone" says its cost', feed && /Haven feeds everyone/.test(feed.label) && /kcal a day/.test(feed.sub) && send && /trust you less/.test(send.sub), JSON.stringify(ask && ask.choices));
  G.havenAnswer('mouths', 'feed');
  T.ok('feeding everyone is a real answer: they stay and eat', v.roster.includes(e) && v.dark.mouthsFed && v.dark.light.some(l => l.kind === 'fed'));
  const asks0 = v.dark.acts.filter(x => x.kind === 'mouths_ask').length;
  low(); dawn(); famine(); dawn();
  T.ok('a day of food between empty shelves is the same famine: the answer stands, no new ask', !!v.dark.mouthsFed && !G.darkPendingMouths() && v.dark.acts.filter(x => x.kind === 'mouths_ask').length === asks0);
  // the hunger holds; someone up who loves them stands in the door
  v.assignments[c] = { task: 'patrol' }; setTemper(c, 'bold'); G.bondAdd(c, e, 6, 't'); v.bonds[G.bondKey(c, e)].v = 80;
  for (let i = 0; i < 12 && v.roster.includes(e) && !v.dark.light.some(l => l.kind === 'standup' && l.victim === e); i++) { dawn(); famine(); }
  T.ok('light: a waker bonded to them stands in the door', v.roster.includes(e) && v.dark.light.some(l => l.kind === 'standup' && l.victim === e));
  // nobody up: they are driven out, and Haven only knows they are gone
  delete v.assignments[c]; setTemper(c, 'steady'); v.nightWatch = null;
  for (const id of people) if (id !== a) setTemper(id, 'steady');
  v.dark.mouthsFed = { day: G.state.scholar.day, by: a, mouth: e };
  for (let i = 0; i < 14 && v.roster.includes(e); i++) { dawn(); famine(); if (!v.dark.mouthsFed) v.dark.mouthsFed = { day: G.state.scholar.day, by: a, mouth: e }; }
  T.ok('the hunger held: they drive the person out in the night', !v.roster.includes(e) && v.dark.acts.some(x => x.kind === 'mouths' && x.target === e));
  T.ok('unseen: Haven knows only that they are gone', v.dark.known.some(k => k.kind === 'mouths' && k.how === 'gone' && k.vid == null) && said.some(s => /gone by morning\. Nobody saw/.test(s)));
  // sending away: the lead's price
  revive(e); calm(); famine();
  setTemper(a, 'restless'); G.npcNeeds(a).hunger = 100; v.trust[a] = 0; G.addNpcCorruption(a, 50, 'test');
  v.contribHist = {}; for (const id of people) v.contribHist[id] = [{ day: 1, actual: 2000, expected: 2000 }];
  v.contribHist[e] = [{ day: 1, actual: 100, expected: 2000 }];
  G.groups = null; v.groups = [{ members: [e, f] }];
  for (let i = 0; i < 6 && !G.darkPendingMouths(); i++) { dawn(); famine(); }
  const corr0 = G.corruptionOf(G.villagerId), tf0 = v.trust[f];
  G.havenAnswer('mouths', 'send');
  T.ok('sending them away: they go, the lead\'s corruption rises, their friend trusts the lead less', !v.roster.includes(e) && G.corruptionOf(G.villagerId) > corr0 && v.trust[f] < tf0, `${corr0}->${G.corruptionOf(G.villagerId)} ${tf0}->${v.trust[f]}`);
  // an ask that lapsed because the one named went out is not a new question
  revive(e); calm(); famine();
  setTemper(a, 'restless'); G.npcNeeds(a).hunger = 100; v.trust[a] = 0; G.addNpcCorruption(a, 50, 'test');
  v.contribHist = {}; for (const id of people) v.contribHist[id] = [{ day: 1, actual: 2000, expected: 2000 }];
  v.contribHist[e] = [{ day: 1, actual: 100, expected: 2000 }];
  for (let i = 0; i < 6 && !G.darkPendingMouths(); i++) { dawn(); famine(); }
  const lapse0 = v.dark.acts.filter(x => x.kind === 'mouths_ask').length;
  if (v.dark.pendingMouths) v.dark.pendingMouths.mouth = 'gone_on_the_road';
  G.darkPendingMouths();
  for (let i = 0; i < 4; i++) { dawn(); famine(); }
  T.ok('one famine asks once: a lapsed ask is not asked again', lapse0 >= 1 && v.dark.acts.filter(x => x.kind === 'mouths_ask').length === lapse0 && !G.darkPendingMouths(), `${lapse0} -> ${v.dark.acts.filter(x => x.kind === 'mouths_ask').length}`);
  // the one refused goes out on the road: they carry it with them, and it waits
  v.dark.mouthsFed = { day: G.state.scholar.day, by: a, mouth: e };
  v.away = v.away || {}; v.away[a] = { why: 'test' };
  dawn(); famine(); dawn(); famine();
  const carried = !!(v.dark.mouthsFed && v.dark.mouthsFed.by === a);
  delete v.away[a];
  T.ok('out on the road, the refused one carries the grudge home: the answer stands', carried && v.roster.includes(e));
  // control: a fed Haven never asks
  revive(e); calm();
  for (let i = 0; i < 10; i++) { dawn(); }
  T.ok('control: a fed Haven never asks who should go', !G.darkPendingMouths() && !v.dark.acts.length);

  T.section('6. status: a Haven lead');
  calm();
  const rg = rec(g); const rgoal = rg.goal; rg.goal = 'lead';
  v.taskLeads = { forage: d };
  const comp0 = G.villagerCompetence;
  G.villagerCompetence = function (id, task) { if (task === 'forage') return id === g ? 1.4 : id === d ? 1.0 : 1.0; return comp0.apply(this, arguments); };
  dawn();
  const merit = G.darkPendingMerit();
  T.ok('light: a better hand asks for the place on merit', merit && merit.by === g && merit.holder === d && merit.task === 'forage', JSON.stringify(merit));
  const mAsk = (G.havenAsks() || []).find(x => x.kind === 'merit');
  T.ok('the evening asks the lead', mAsk && mAsk.choices.some(x => x.id === 'give') && mAsk.choices.some(x => x.id === 'keep'));
  G.havenAnswer('merit', 'give');
  T.ok('given on merit: they run it, and it is logged as the light road', v.taskLeads.forage === g && v.dark.light.some(l => l.kind === 'merit'));
  // refused and hungry: the dark road
  calm(); v.taskLeads = { forage: d }; famine();
  setTemper(g, 'restless'); G.npcNeeds(g).hunger = 100; v.trust[g] = 0; G.addNpcCorruption(g, 60, 'test');
  G.recordGrievance(g, d, 'test', 80);
  let pushed = false;
  for (let i = 0; i < 12 && !pushed; i++) { dawn(); famine(); if (G.darkPendingMerit()) G.havenAnswer('merit', 'keep'); pushed = v.taskLeads.forage === g; }
  T.ok('dark: hungry, aggrieved and passed over, they push the holder out', pushed && v.dark.acts.some(x => x.kind === 'status' && x.vid === g));
  T.ok('the pushed holder holds it against them', G.grievanceBetween(d, g) > 0);
  G.villagerCompetence = comp0; rg.goal = rgoal;

  T.section('7. the summary goal F reads');
  const sm = G.darkSummary();
  T.ok('darkSummary names who went dark, the acts, the light road and why', Array.isArray(sm.pulledDark) && sm.pulledDark.includes(g) && sm.acts.status >= 1 && ['standup', 'merit', 'fed'].every(k => typeof sm.light[k] === 'number') && sm.byWhy.havenHunger > 0, JSON.stringify(sm));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
