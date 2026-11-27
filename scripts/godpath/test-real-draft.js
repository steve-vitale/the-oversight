#!/usr/bin/env node
// scripts/godpath/test-real-draft.js — the real ability draft (Steve
// 2026-11-14: offers from the whole eligible pool with rarity weights and a
// bias toward what you already hold; limited rerolls and banishes paid in
// food). Through the full runtime (shared kit), with failing controls:
//   - draft off  -> every sheet falls back to the levelling track's window
//                   (the whole-pool assertions would fail);
//   - biases off -> a synergy/payoff/held-path partner weighs the same as a
//                   stranger (the bias assertions would fail).
'use strict';
const K = require('./lib');

(async () => {
  const T = K.reporter('real-draft');
  const Game = await K.load({ seed: 20261114 });
  K.newRun(Game);
  const s = Game.state.scholar, GP = globalThis.Scattering.Godpath;
  Game.state.systemArrived = true;
  const TD = Game.trackData();
  const O = Game.data.godpaths.rules.offers;
  const D = O.draft;
  const defOf = id => Game.data.abilities.find(a => a.id === id);
  const kitOf = {};
  for (const t of TD.tracks) for (const id of TD.kits[t]) kitOf[id] = t;
  const ids = sheet => sheet.map(d => d.id);
  const sheets = (who, fn) => {
    const out = [];
    for (const t of TD.tracks) for (let lvl = 1; lvl <= 8; lvl++) out.push({ track: t, level: lvl, ids: ids(fn ? fn(t, lvl) : Game.kitSheet([], who, t, lvl)) });
    return out;
  };
  const playerSheets = (opts) => sheets('player', (t, lvl) => Game.levelUpOffers(t, lvl, opts));

  T.section('data');
  const magic = Game.data.abilities.filter(a => a.lane === 'magic');
  T.ok('every magic ability carries a rarity (common / uncommon / rare)', magic.every(a => ['common', 'uncommon', 'rare'].includes(a.rarity)),
    magic.filter(a => !a.rarity).map(a => a.id).join(','));
  T.ok('the first entry of every kit is common, the last is rare', TD.tracks.every(t => defOf(TD.kits[t][0]).rarity === 'common' && defOf(TD.kits[t][TD.kits[t].length - 1]).rarity === 'rare'));
  T.ok('rarity never falls along a kit (derived from kit position)', TD.tracks.every(t => {
    const r = TD.kits[t].map(id => ['common', 'uncommon', 'rare'].indexOf(defOf(id).rarity));
    return r.every((x, i) => i === 0 || x >= r[i - 1]);
  }));
  T.ok('the draft, reroll and banish rules are data (godpaths.json rules.offers)', D && D.enabled === true && D.rarityWeights.common > D.rarityWeights.rare &&
    O.reroll.kcal > 0 && O.reroll.perRun > 0 && O.banish.kcal > 0 && O.banish.perRun > 0);

  T.section('the whole eligible pool');
  s.abilities = [];
  let all = playerSheets();
  const size = TD.offerSize || 3;
  T.ok('every sheet has ' + size + ' distinct offers', all.every(x => x.ids.length === size && new Set(x.ids).size === size));
  T.ok('every offer is magic (skills never take a slot)', all.every(x => x.ids.every(id => defOf(id).lane === 'magic')));
  const offTrack = all.reduce((n, x) => n + x.ids.filter(id => kitOf[id] !== x.track).length, 0);
  const onTrack = all.reduce((n, x) => n + x.ids.filter(id => kitOf[id] === x.track).length, 0);
  T.ok('sheets carry abilities from other tracks\' kits (' + offTrack + ' of ' + (offTrack + onTrack) + ')', offTrack > 0);
  T.ok('the levelling track still leads (own-track bias)', onTrack > (offTrack + onTrack) / TD.tracks.length, onTrack + ' on-track');
  const deep = all.reduce((n, x) => n + x.ids.filter(id => TD.kits[kitOf[id]].indexOf(id) >= 6).length, 0);
  T.ok('offers reach past the old 6-entry window (' + deep + ')', deep > 0);
  const seenAll = new Set([].concat.apply([], all.map(x => x.ids)));
  T.ok('40 sheets show more than 30 different abilities (' + seenAll.size + ')', seenAll.size > 30);

  T.section('deterministic, private stream');
  const realRandom = Math.random;
  let randomCalls = 0;
  Math.random = function () { randomCalls++; return realRandom.apply(this, arguments); };
  const again = playerSheets();
  Math.random = realRandom;
  T.ok('same holder / track / level -> same sheet', JSON.stringify(again) === JSON.stringify(all));
  T.ok('the draw never consumes Math.random', randomCalls === 0, randomCalls + ' calls');
  const r1 = playerSheets({ reroll: 1 });
  T.ok('a reroll count is its own stream', JSON.stringify(r1) !== JSON.stringify(all));
  T.ok('...and is itself repeatable', JSON.stringify(playerSheets({ reroll: 1 })) === JSON.stringify(r1));
  const seedWas = Game.state.worldSeed;
  Game.state.worldSeed = ((Game.state.worldSeed || (Game.map && Game.map.worldSeed) || 1) >>> 0) + 12345;
  T.ok('another world seed deals other sheets (two runs differ)', JSON.stringify(playerSheets()) !== JSON.stringify(all));
  Game.state.worldSeed = seedWas;

  T.section('rarity weights');
  const freq = { common: 0, uncommon: 0, rare: 0 }, cnt = { common: 0, uncommon: 0, rare: 0 };
  for (const a of magic) if (kitOf[a.id]) cnt[a.rarity]++;
  for (let r = 0; r < 12; r++) for (const x of playerSheets({ reroll: r })) for (const id of x.ids) freq[defOf(id).rarity]++;
  const per = k => freq[k] / cnt[k];
  T.ok('a common ability is offered more often than an uncommon one, an uncommon more than a rare',
    per('common') > per('uncommon') && per('uncommon') > per('rare'), JSON.stringify(freq));
  T.ok('rares do appear', freq.rare > 0);

  T.section('bias toward what you hold');
  const w = (id, track) => (Game.draftWeights('player', track || kitOf[id]).find(x => x.id === id) || {}).w;
  // a synergy whose legs are two magic abilities
  const syn = Game.data.synergies.find(x => (x.requires || []).length === 2 && x.requires.every(r => kitOf[r]) && defOf(x.requires[0]).path !== defOf(x.requires[1]).path);
  T.ok('fixture: a two-ability magic synergy exists', !!syn);
  if (syn) {
    const [a, b] = syn.requires;
    s.abilities = [];
    const alone = w(b);
    K.giveAbility(Game, a, { force: true });
    const paired = w(b);
    const expect = alone * D.synergyMult;
    T.ok(`holding ${a} raises ${b}'s weight by the synergy multiplier (${alone} -> ${paired})`, paired >= alone * D.synergyMult - 1e-9 && paired > alone, 'expected >= ' + expect);
    // FAILING CONTROL: the biases off -> the partner weighs like a stranger.
    const keep = Object.assign({}, D);
    Object.assign(D, { synergyMult: 1, synergyPartialMult: 1, payoffMult: 1, heldPathStep: 0 });
    const flat = w(b);
    Object.assign(D, keep);
    T.ok('control: with the bias numbers at 1 the same partner gains nothing', Math.abs(flat - alone) < 1e-9, flat + ' vs ' + alone);
  }
  // a path payoff and one of its enablers
  const gp = Game.data.godpaths.paths;
  const subJ = gp.brawler.subclasses.juggernaut;
  s.abilities = [];
  const payAlone = w(subJ.payoff);
  K.giveAbility(Game, subJ.enablers[0], { force: true });
  const payHeld = w(subJ.payoff);
  T.ok(`holding an enabler raises its payoff's weight (${subJ.payoff}: ${payAlone} -> ${payHeld})`, payHeld >= payAlone * D.payoffMult - 1e-9);
  // held path: a same-path stranger (no synergy, no payoff set) gains the path step
  s.abilities = [];
  const pathMates = magic.filter(a => a.path === 'explorer' && kitOf[a.id]);
  const base = pathMates.map(a => w(a.id));
  K.giveAbility(Game, pathMates[0].id, { force: true });
  const lifted = pathMates.slice(1).map(a => w(a.id));
  T.ok('one held explorer ability lifts every other explorer ability', lifted.every((x, i) => x > base[i + 1]));
  const stranger = magic.find(a => a.path !== 'explorer' && a.alsoPath !== 'explorer' && kitOf[a.id] && w(a.id) > 0);
  s.abilities = [];
  const sBefore = w(stranger.id);
  K.giveAbility(Game, pathMates[0].id, { force: true });
  const idx = GP.draftPool('player');
  T.ok('...and leaves an unrelated ability alone unless it shares a synergy or payoff', w(stranger.id) >= sBefore);
  T.ok('the pool never holds what you own', !idx.some(e => e.def.id === pathMates[0].id));

  T.section('on-path guarantee once a class is forming');
  s.abilities = []; s.godpath = null;
  K.giveAbility(Game, 'echo_location', { force: true });
  K.giveAbility(Game, 'dowsing', { force: true });
  const forming = playerSheets();
  T.ok('two explorer abilities (a forming class): every sheet has >= 1 explorer offer',
    forming.every(x => x.ids.some(id => defOf(id).path === 'explorer')), JSON.stringify(forming.find(x => !x.ids.some(id => defOf(id).path === 'explorer'))));
  T.ok('held abilities are never offered', forming.every(x => !x.ids.includes('echo_location') && !x.ids.includes('dowsing')));

  T.section('job lean kept');
  s.abilities = []; s.godpath = null;
  const jp = GP.holderJobPaths('player');
  const withJob = playerSheets().filter(x => x.ids.some(id => jp.includes(defOf(id).path))).length;
  O.jobLean = false; const keepJ = D.jobPathMult; D.jobPathMult = 1;
  const noJob = playerSheets().filter(x => x.ids.some(id => jp.includes(defOf(id).path))).length;
  O.jobLean = true; D.jobPathMult = keepJ;
  T.ok(`the bearer's job path (${jp.join('/') || 'none'}) shows on more sheets with jobLean on (${withJob} vs ${noJob} of 40)`, !jp.length || withJob > noJob);

  T.section('reroll: paid in food, limited');
  s.abilities = []; s.godpath = null; s.abilityChoices = null; s.levelUpQueue = []; delete s.draft;
  T.ok('an old save (no scholar.draft) reads as zeros', JSON.stringify(Game.draftState()) === JSON.stringify({ rerolls: 0, banishes: 0, banished: [] }));
  s.kcal = 2400;
  T.ok('no sheet open: reroll refuses and charges nothing', Game.rerollOffers() === false && s.kcal === 2400);
  Game.gainTrackXP('player', 'field', TD.thresholds[0], 'test');
  T.ok('a level-up sheet opened', Game.isLevelUpSheet() && s.abilityChoices.length === size);
  const first = s.abilityChoices.map(c => c.id);
  const st0 = Game.draftStatus();
  T.ok('status: reroll on offer at the data price', st0.reroll.ok && st0.reroll.kcal === O.reroll.kcal && st0.reroll.left === O.reroll.perRun);
  T.ok('rerollOffers() deals a new sheet', Game.rerollOffers() === true && Game.isLevelUpSheet());
  const second = s.abilityChoices.map(c => c.id);
  T.ok('...none of the cards just shown', second.length === size && second.every(id => !first.includes(id)), second.join(','));
  T.ok('...and the scholar paid in kcal', s.kcal === 2400 - O.reroll.kcal, String(s.kcal));
  T.ok('the next reroll costs more (kcalStep)', Game.draftStatus().reroll.kcal === O.reroll.kcal + O.reroll.kcalStep);
  T.ok('the reroll was counted and telemetered', (s.trackStats || {}).rerolled === 1 && s.draft.rerolls === 1);
  s.kcal = O.reroll.minKcalAfter + 10;
  const before = s.abilityChoices.map(c => c.id).join(',');
  T.ok('hungry: reroll refuses, charges nothing, the sheet stays', Game.rerollOffers() === false && s.kcal === O.reroll.minKcalAfter + 10 && s.abilityChoices.map(c => c.id).join(',') === before);
  s.kcal = 100000;
  let used = 1;
  while (Game.rerollOffers()) used++;
  T.ok('the run limit holds (' + used + ' of ' + O.reroll.perRun + ')', used === O.reroll.perRun && Game.draftStatus().reroll.left === 0);
  const kAfter = s.kcal;
  T.ok('past the limit: refused, free', Game.rerollOffers() === false && s.kcal === kAfter);

  T.section('banish: paid in food, gone for the run');
  s.kcal = 2400;
  const sheet = s.abilityChoices.map(c => c.id);
  const victim = sheet[0];
  T.ok('banishOffer(an id not on the sheet) refuses', Game.banishOffer('not_an_ability') === false && s.kcal === 2400);
  T.ok('banishOffer(id) succeeds', Game.banishOffer(victim) === true);
  const after = s.abilityChoices.map(c => c.id);
  T.ok('the card is gone and another is dealt in its place', !after.includes(victim) && after.length === size && new Set(after).size === size, after.join(','));
  T.ok('the other cards stay', sheet.slice(1).every(id => after.includes(id)));
  T.ok('the scholar paid in kcal', s.kcal === 2400 - O.banish.kcal);
  T.ok('the banished id is recorded', s.draft.banished.includes(victim) && s.draft.banishes === 1);
  // the save round trip: banished ids persist
  Game.state.scholar = JSON.parse(JSON.stringify(Game.state.scholar));
  const s2 = Game.state.scholar;
  T.ok('scholar.draft survives a save round trip', s2.draft.banished.includes(victim));
  Game.keepAbilities();
  let seen = 0;
  for (let r = 0; r < 12; r++) for (const x of playerSheets({ reroll: r })) if (x.ids.includes(victim)) seen++;
  T.ok('a banished ability is never offered again this run (480 sheets)', seen === 0, seen + ' sightings');
  T.ok('...nor through a gift sheet shaped by shapeOffers', !ids(Game.shapeOffers([defOf(victim), defOf(sheet[1])], [defOf(sheet[2])], 'player')).includes(victim));
  // control for the banish filter itself: forget the record and it returns
  const rec = s2.draft.banished.slice();
  s2.draft.banished = [];
  let back = 0;
  for (let r = 0; r < 12; r++) for (const x of playerSheets({ reroll: r })) if (x.ids.includes(victim)) back++;
  s2.draft.banished = rec;
  T.ok('control: without the record the same ability comes back (' + back + ' sightings)', back > 0);
  s2.kcal = 100000;
  Game.gainTrackXP('player', 'craft', TD.thresholds[0], 'test');
  let nb = 1;
  while (Game.isLevelUpSheet() && Game.banishOffer(Game.state.scholar.abilityChoices[0].id)) nb++;
  T.ok('the banish run limit holds (' + nb + ' of ' + O.banish.perRun + ')', nb === O.banish.perRun);

  T.section('villagers: the same generator, no reroll');
  const vid = (Game.state.village.roster || []).find(id => id !== Game.villagerId) || Object.keys(Game.state.village.npcXp || {})[0];
  T.ok('fixture: a villager', !!vid);
  if (vid) {
    const vs = [];
    for (const t of TD.tracks) for (let lvl = 1; lvl <= 8; lvl++) vs.push({ track: t, ids: Game.villagerLevelUpOffers(vid, t, lvl) });
    T.ok('a villager sheet is ' + size + ' magic ids', vs.every(x => x.ids.length === size && x.ids.every(id => defOf(id) && defOf(id).lane === 'magic')));
    T.ok('villager sheets draw from the whole pool too', vs.some(x => x.ids.some(id => kitOf[id] !== x.track)));
    T.ok('the player\'s banished list does not bind a villager', vs.some(x => x.ids.includes(victim)) || GP.draftPool(vid).some(e => e.def.id === victim));
    const direct = ids(Game.draftSheet(vid, 'field', 2));
    T.ok('villagerLevelUpOffers is the draft itself', JSON.stringify(Game.villagerLevelUpOffers(vid, 'field', 2)) === JSON.stringify(direct));
  }

  T.section('bots: spend food on a sheet that offers nothing');
  {
    const { chooseOffers } = require('../policies/capable');
    const sb = Game.state.scholar;
    const realScore = Game.buildScore;
    // a full build and a fresh sheet; the build brain's verdict is stubbed so
    // the case is exact: every offer scores `offer`, every held ability 10
    const setup = (kcal) => {
      sb.abilityChoices = null; sb.levelUpQueue = []; sb.godpath = null; sb.integration = 100;
      sb.draft = { rerolls: 0, banishes: 0, banished: [] };
      sb.abilities = [];
      for (const id of TD.kits.strange.slice(0, 6)) K.giveAbility(Game, id, { force: true });
      sb.tracks = null;
      sb.kcal = kcal;
      Game.gainTrackXP('player', 'social', TD.thresholds[0], 'test');
      return sb.abilityChoices.map(c => c.id);
    };
    const run = (offer, kcal) => {
      const before = setup(kcal);
      const heldIds = new Set(sb.abilities.map(e => e.id));
      Game.buildScore = (who, id) => (heldIds.has(id) ? 10 : offer);
      const ctx = { notes: [] };
      try { chooseOffers(Game, ctx); } finally { Game.buildScore = realScore; }
      return { before, ctx, rerolls: sb.draft.rerolls, banishes: sb.draft.banishes, kcal: sb.kcal, open: !!(sb.abilityChoices || []).length };
    };
    const fed = run(0, 3000);
    T.ok('capable: a dull sheet with food to spare is rerolled once', fed.rerolls === 1 && fed.ctx.capRerolls === 1, JSON.stringify(fed.ctx));
    T.ok('capable: ...then the worst card of the fresh dull sheet is banished once', fed.banishes === 1 && fed.ctx.capBanishes === 1);
    T.ok('capable: the food was paid (' + (3000 - fed.kcal) + ' kcal)', 3000 - fed.kcal === O.reroll.kcal + O.banish.kcal);
    T.ok('capable: the sheet is then answered (kept), never left open', !fed.open && fed.ctx.capLevelUpKept === 1);
    const hungry = run(0, 1250);
    T.ok('capable: hungry (reserve would be broken) -> no reroll, no banish, nothing paid', hungry.rerolls === 0 && hungry.banishes === 0 && hungry.kcal === 1250 && !hungry.open);
    // CONTROL: a sheet with a real upgrade is taken, not rerolled
    const good = run(20, 3000);
    T.ok('control: an offer that beats the weakest held ability is taken, no food spent', good.rerolls === 0 && good.banishes === 0 && good.kcal === 3000 && good.ctx.capLevelUpReplaced === 1, JSON.stringify(good.ctx));
    // competent: the full-slot replace prompt is answered (it used to stall)
    const comp = require('../policies/competent');
    T.ok('competent policy loads with the draft answer in it', typeof comp.competent === 'object' && /rerollOffers/.test(K.readSrc('scripts/policies/competent.js')));
    sb.abilityChoices = null; sb.levelUpQueue = [];
  }

  T.section('failing control: the draft switched off');
  Game.state.scholar.abilities = []; Game.state.scholar.godpath = null; Game.state.scholar.draft = { rerolls: 0, banishes: 0, banished: [] };
  D.enabled = false;
  const old = playerSheets();
  D.enabled = true;
  const oldOff = old.reduce((n, x) => n + x.ids.filter(id => kitOf[id] !== x.track).length, 0);
  const oldDeep = old.reduce((n, x) => n + x.ids.filter(id => TD.kits[kitOf[id]].indexOf(id) >= 6).length, 0);
  T.ok('control: without the draft every offer is from the levelling track\'s own kit', oldOff === 0, oldOff + ' off-track');
  T.ok('control: ...and from its first 6 entries (the old window)', oldDeep === 0, oldDeep + ' deep');
  T.ok('control: the two generators really differ', JSON.stringify(old) !== JSON.stringify(playerSheets()));

  T.done();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
