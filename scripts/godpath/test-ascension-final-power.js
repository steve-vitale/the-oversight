'use strict';
// THE GOD PATH UNLOCKS THE FINAL POWER (Steve 2026-11-16: "It sounds like the
// god paths don't work right. The idea is that the path unlocks a final,
// partly game breaking ability as you ascend to godhood. Phoenix is one of
// those abilities."). Proven through the live runtime, player AND villager,
// on the Unkillable path (survivalist / undying):
// - phoenix_clause is god-final (abilities.json unlock.type 'ascension'): the
//   draft pool, the fixed-window sheet, the Static's pact gate and villager
//   grants never hand it out, at any wave. Failing control: the same card as
//   an ordinary system_offer IS drafted at wave 5.
// - a recognised class no longer carries the god verb before ascension (the
//   aspirant tier is off): a class-only death with the cheats spent sticks.
// - DESIGN CHANGE ON PURPOSE (Steve 2026-11-17: "It's based on the build
//   synergy, not any waves. Once they get enough built in the same path
//   with enough synergy they can ascend. All gods need to work this way."):
//   no wave/day floor and the deed no longer gates. Class + payoff + 4 path
//   abilities + 2 active path synergies (rules.capstone.synergiesNeeded)
//   ascend at WAVE 1, day 11, through the real wires
//   (checkPlayerGodhoodAscension / checkVillagerGodhoodAscension). Control:
//   the same build with one synergy waits, even at wave 5. Replaces the
//   wave-3-waits / wave-4-ascends assertions of 3cf986c5d.
// - the ceremony names the final power (gift beat), and Phoenix then fires
//   in play: the player rises from someone else's ash for 500 kcal; a
//   villager god's world death is held (hurtVillager) and someone burns.
// The deeds are still recorded (maybeCheatDeath / hurtVillager ->
// npcDeathRefusal record death_refused), but no longer gate. The wave is
// stubbed (a prepared scene).
// Never writes into the repo.
const K = require('./lib'), T = K.reporter('ascension-final-power');

(async () => {
  const G = await K.load({ seed: 20261116 });
  const S = globalThis.Scattering, GP = S.Godpath, GH = S.Godhood;
  K.newRun(G);
  G.state.systemArrived = true;
  const s = G.state.scholar, v = G.state.village;
  G.villageFoodTier = function () { return 'secure'; };
  const realWave = G.unlockedWave;
  let wave = 5;
  G.unlockedWave = function () { return wave; };
  const says = [];
  const _say = G.say, _sys = G.sysSay;
  G.say = function (m) { says.push(String(m)); };
  G.sysSay = function (m) { says.push(String(m)); };
  const living = () => (v.roster || []).filter(id => id !== G.villagerId && !((G.vpOf(id) || {}).dead));
  const D = G.data.godpaths, rules = D.rules || {};
  const def = G.data.abilities.find(a => a.id === 'phoenix_clause');
  let [vidA, vidB] = living().filter(id => G.npcAge(id) >= 18);
  T.ok('two adult villagers to test with', !!(vidA && vidB));

  T.section('god-final abilities are never offered ordinarily');
  T.ok('phoenix_clause is god-final data (unlock.type ascension, god unkillable)',
    def.unlock.type === 'ascension' && def.unlock.god === 'unkillable');
  const finals = G.data.abilities.filter(a => a.unlock && a.unlock.type === 'ascension');
  const gods = new Set(Object.values(D.paths).map(p => p.god && p.god.id));
  T.ok('every god-final ability names a real god', finals.length > 0 && finals.every(a => gods.has(a.unlock.god)), finals.map(a => a.id).join(','));
  T.ok('not offerable even at wave 5 (abilityUnlockReady)', G.abilityUnlockReady(def) === false);
  const poolIds = who => GP.draftPool(who).map(x => x.def.id);
  T.ok('the player\'s draft pool skips it at wave 5', !poolIds('player').includes('phoenix_clause'));
  T.ok('a villager\'s draft pool skips it at wave 5', !poolIds(vidA).includes('phoenix_clause'));
  const winSheet = GP.kitSheet([def, G.data.abilities.find(a => a.id === 'rage')], vidA, 'combat', 1);
  T.ok('the fixed-window sheet skips it too', !(winSheet || []).some(x => (x.id || x) === 'phoenix_clause'));
  T.ok('a villager is never granted it as a card', G.npcGrantAbility(vidB, 'phoenix_clause') === false && !G.npcHasAbility(vidB, 'phoenix_clause'));
  const minWaveDef = Object.assign({}, def, { unlock: { type: 'system_offer', minWave: 5 } });
  wave = 4;
  T.ok('the minWave mechanism still gates an ordinary card (wave 4: no)', G.abilityUnlockReady(minWaveDef) === false);
  wave = 5;
  T.ok('...and opens it at wave 5', G.abilityUnlockReady(minWaveDef) === true);
  const realUnlock = def.unlock;
  def.unlock = { type: 'system_offer', minWave: 5 };
  T.ok('FAILING CONTROL: the same card as a system_offer IS drafted at wave 5', poolIds('player').includes('phoenix_clause'));
  def.unlock = realUnlock;

  T.section('player: a real ascension on the Unkillable path');
  K.openSlots(G, 6); s.abilities = []; s.kcal = 3000; s.health = 100; s.day = 10;
  s.godhood = { recognized: {}, active: [] }; delete s.godpath;
  for (const id of ['back_from_the_brink', 'second_wind', 'molt', 'survivor', 'rage']) K.giveAbility(G, id, { force: true });
  // a synergy counts once discovered in use (unlockSynergy, the 3rd combined use) and held
  const synDef = id => G.data.synergies.find(x => x.id === id);
  s.synergies = [];
  G.unlockSynergy(synDef('undying_fury'));
  GP.recognizeClass('player');
  const cls = GP.godpathClass('player');
  T.ok('the System names the class Undying of the Unkillable', !!cls && cls.path === 'survivalist' && cls.subclass === 'undying', JSON.stringify(cls));
  T.ok('aspirant tier is off by data (rules.aspirant.enabled false)', rules.aspirant && rules.aspirant.enabled === false);
  T.ok('a recognised class carries no god verb before ascension', G.godVerbTier('player') == null && G.holderGod('player') == null);
  T.ok('CONTROL: before ascension Phoenix is not held for synergies', G.synergyLegLevel('phoenix_clause') === 0);
  s.health = 0;
  T.ok('the deed is real: molt refuses a death (maybeCheatDeath)', G.maybeCheatDeath() === true && s.health > 0);
  T.ok('...and is written to the person\'s deed book', !!(((v.godpathDeeds || {})[G.villagerId] || {}).death_refused));
  // the class-only control: every cheat spent, Phoenix must NOT answer
  s.secondWindDay = s.day; s.secondWindUses = 1;
  s.health = 0;
  T.ok('CONTROL: class only, cheats spent: the death sticks (no aspirant Phoenix)', G.maybeCheatDeath() === false);
  s.health = 100;
  s.day = 11;
  wave = 5;
  const gh = GH.byId('unkillable');
  T.ok('the gate is the build, by data: no wave or day floor, deeds off, 2 synergies',
    !gh.requires.minWave && !gh.requires.minDay && gh.requires.deedGates === false && gh.requires.synergiesNeeded === 2, JSON.stringify({ w: gh.requires.minWave, d: gh.requires.minDay, g: gh.requires.deedGates, n: gh.requires.synergiesNeeded }));
  G.checkPlayerGodhoodAscension();
  const cl1 = GH.godhoodCloseness(s, gh, s.day);
  T.ok('CONTROL: class + payoff + kit + ONE path synergy waits, even at wave 5 with the deed done',
    G.holderGod('player') == null && cl1.synCount === 1 && cl1.synergy === false && cl1.classOk && cl1.coreHit && cl1.kit >= 4, JSON.stringify(cl1));
  K.giveAbility(G, 'chitin_skin', { force: true });
  G.recomputeActiveSynergies();
  T.ok('CONTROL: holding the legs of a second synergy is not enough until it is discovered', (s.activeSynergies || []).length === 1 && G.holderGod('player') == null);
  G.unlockSynergy(synDef('perfect_chrysalis'));
  wave = 1;
  says.length = 0;
  G.checkPlayerGodhoodAscension();
  const cl2 = GH.godhoodCloseness(s, gh, s.day);
  T.ok('a second path synergy (Perfect Chrysalis): ascends at wave 1, day 11, through the real wire', G.holderGod('player') === 'unkillable' && cl2.synCount >= 2, JSON.stringify(s.godhood) + ' ' + (s.activeSynergies || []).join(','));
  T.ok('the ceremony names the final power (gift beat: PHOENIX)', says.some(l => /unseals the last door: PHOENIX/.test(l)), says.find(l => /last door/.test(l)));
  T.ok('the power arrives as the verb, not a card', !G.hasAbility('phoenix_clause'));
  // Phoenix in play: cheats spent again, the god rises from another's ash
  s.secondWindDay = s.day; s.secondWindUses = 1;
  s.moltWeek = Math.floor(s.day / 7); s.moltUses = 1;
  G.tbfight = null; G.state.phoenixLink = null;
  s.kcal = 3000; s.health = 0;
  const live0 = G.phoenixLivingVillagers().length;
  const rose = G.maybeCheatDeath();
  T.ok('PHOENIX FIRES: the Unkillable rises (cheats spent, no clause held)', rose === true && s.health >= 1, `rose ${rose} hp ${s.health}`);
  T.ok('...someone burned for it', G.phoenixLivingVillagers().length === live0 - 1);
  T.ok('...and the fire took 500 kcal', s.kcal === 2500, String(s.kcal));
  G.state.phoenixLink = null;
  s.health = 100;

  T.section('Refuses Death: Phoenix (held from ascension) + Second Wind');
  // Steve 2026-11-17: Phoenix is the final ability you get at ascension, so
  // the synergy that names it counts for the Unkillable.
  T.ok('the god holds Phoenix for synergies (synergyLegLevel)', G.synergyLegLevel('phoenix_clause') === 1);
  T.ok('...but not as the old card: hasAbility stays false (no free extra death cheat)', !G.hasAbility('phoenix_clause'));
  for (let d = 0; d < 5 && !(s.synergies || []).includes('refuses_death'); d++) {
    s.day = 40 + d; if (v) v.day = s.day;
    G.noteAbilityUse('phoenix_clause'); G.noteAbilityUse('second_wind');
  }
  T.ok('rising, then refusing death the same day, discovers Refuses Death', (s.synergies || []).includes('refuses_death'), JSON.stringify(s.synergyAttempts || {}));
  G.recomputeActiveSynergies();
  T.ok('...and it is active while the god holds Phoenix and Second Wind', (s.activeSynergies || []).includes('refuses_death'));

  T.section('villager: the same ascension, the same power');
  [vidA, vidB] = living().filter(id => G.npcAge(id) >= 18);
  const kit = ['back_from_the_brink', 'second_wind', 'molt', 'survivor', 'rage'];
  v.npcAbilities = v.npcAbilities || {}; v.npcGodhood = {}; v.npcGodpath = v.npcGodpath || {};
  s.day = 17; // a new week: fresh molt for the villagers
  wave = 3;
  for (const vid of [vidA, vidB]) {
    v.npcAbilities[vid] = kit.slice();
    (v.health || (v.health = {}))[vid] = 100;
    G.npcNeeds(vid).hunger = 10;
    GP.recognizeClass(vid);
  }
  const vcls = GP.godpathClass(vidA);
  T.ok('the villager is named Undying too (same function)', !!vcls && vcls.subclass === 'undying');
  G.hurtVillager(vidA, 999, 'monster');
  T.ok('the villager deed is real: a world death refused (hurtVillager -> npcDeathRefusal)', !!(((v.godpathDeeds || {})[vidA] || {}).death_refused) && !(G.vpOf(vidA) || {}).dead);
  s.day = 18;
  wave = 5;
  (v.npcSynergies || (v.npcSynergies = {}))[vidA] = ['undying_fury'];
  G.checkVillagerGodhoodAscension(vidA);
  T.ok('CONTROL: one discovered path synergy, the villager waits (even at wave 5)', G.holderGod(vidA) == null);
  wave = 1;
  v.npcAbilities[vidA].push('chitin_skin');
  v.npcSynergies[vidA].push('perfect_chrysalis');
  says.length = 0;
  G.checkVillagerGodhoodAscension(vidA);
  T.ok('a second discovered path synergy: the villager ascends at wave 1 (checkVillagerGodhoodAscension)', G.holderGod(vidA) === 'unkillable');
  T.ok('their ceremony names the power and who holds it', says.some(l => /unseals the last door: PHOENIX\. .+ holds it now/.test(l)), says.find(l => /last door/.test(l)));
  // the class-only villager control, same deaths, no ascension
  if (!(G.vpOf(vidB) || {}).dead) {
    for (let i = 0; i < 3 && !(G.vpOf(vidB) || {}).dead; i++) { G.npcNeeds(vidB).hunger = 10; G.hurtVillager(vidB, 999, 'monster'); }
    T.ok('CONTROL: the class-only villager, cheats spent, dies (no aspirant Phoenix)', !!(G.vpOf(vidB) || {}).dead && G.holderGod(vidB) == null);
  } else T.ok('CONTROL: the class-only villager is still alive to test', false, 'burned earlier');

  // spend the villager cheats: second wind today, molt this week
  G.hurtVillager(vidA, 999, 'monster');
  T.ok('(second wind takes the next death)', !(G.vpOf(vidA) || {}).dead);
  G.npcNeeds(vidA).hunger = 10;
  const lv = G.phoenixLivingVillagers().length;
  G.hurtVillager(vidA, 999, 'monster');
  T.ok('PHOENIX FIRES for the villager god: the death is held', !(G.vpOf(vidA) || {}).dead && (v.health[vidA] || 0) >= 1, `dead ${(G.vpOf(vidA) || {}).dead} hp ${v.health[vidA]}`);
  const link = G.state.phoenixLink;
  T.ok('...and the fire takes someone else (a burn, or the played link when it picks you)', G.phoenixLivingVillagers().length === lv - 1 || !!(link && link.bearer === vidA), JSON.stringify(link));
  T.ok('...paid from their belly', G.npcNeeds(vidA).hunger > 10);
  // the villager god finds Refuses Death the villager way: both legs held 12 days
  if (!(G.vpOf(vidA) || {}).dead) {
    v.npcSynergies[vidA] = (v.npcSynergies[vidA] || []).filter(x => x !== 'refuses_death');
    v.npcSynergyDays = v.npcSynergyDays || {}; (v.npcSynergyDays[vidA] || (v.npcSynergyDays[vidA] = {})).refuses_death = 0;
    for (let i = 0; i < 12; i++) G.npcSynergyTick(v);
    T.ok('the villager god holds Phoenix too: Refuses Death found after 12 days', (v.npcSynergies[vidA] || []).includes('refuses_death'));
    const nonGod = living().find(id => id !== vidA && G.holderGod(id) == null);
    if (nonGod) {
      v.npcAbilities[nonGod] = ['second_wind', 'survivor'];
      for (let i = 0; i < 12; i++) G.npcSynergyTick(v);
      T.ok('CONTROL: a villager who never ascended cannot find it', !((v.npcSynergies || {})[nonGod] || []).includes('refuses_death'));
    }
  } else T.ok('the villager god is alive to test Refuses Death', false);
  G.state.phoenixLink = null;
  G.say = _say; G.sysSay = _sys; G.unlockedWave = realWave;
  T.done();
})().catch(e => { console.error('HARNESS ERROR:', e); process.exit(2); });
