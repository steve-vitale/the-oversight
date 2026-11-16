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
// - the endgame floor is the late war (rules.capstone.minWave 4) OR day 80
//   (minDay), so day 80 is no longer required: a complete build + real deed waits at wave 3 and ascends at wave 4
//   through the real wires (checkPlayerGodhoodAscension /
//   checkVillagerGodhoodAscension), on day 11.
// - the ceremony names the final power (gift beat), and Phoenix then fires
//   in play: the player rises from someone else's ash for 500 kcal; a
//   villager god's world death is held (hurtVillager) and someone burns.
// The deeds are real: maybeCheatDeath / hurtVillager -> npcDeathRefusal
// record death_refused. The wave is stubbed (a prepared scene).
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
  for (const id of ['back_from_the_brink', 'second_wind', 'molt', 'survivor']) K.giveAbility(G, id, { force: true });
  GP.recognizeClass('player');
  const cls = GP.godpathClass('player');
  T.ok('the System names the class Undying of the Unkillable', !!cls && cls.path === 'survivalist' && cls.subclass === 'undying', JSON.stringify(cls));
  T.ok('aspirant tier is off by data (rules.aspirant.enabled false)', rules.aspirant && rules.aspirant.enabled === false);
  T.ok('a recognised class carries no god verb before ascension', G.godVerbTier('player') == null && G.holderGod('player') == null);
  s.health = 0;
  T.ok('the deed is real: molt refuses a death (maybeCheatDeath)', G.maybeCheatDeath() === true && s.health > 0);
  T.ok('...and is written to the person\'s deed book', !!(((v.godpathDeeds || {})[G.villagerId] || {}).death_refused));
  // the class-only control: every cheat spent, Phoenix must NOT answer
  s.secondWindDay = s.day; s.secondWindUses = 1;
  s.health = 0;
  T.ok('CONTROL: class only, cheats spent: the death sticks (no aspirant Phoenix)', G.maybeCheatDeath() === false);
  s.health = 100;
  s.day = 11; // the deed asks for a later dawn
  wave = 3;
  const gh = GH.byId('unkillable');
  T.ok('the floor is data: the late war (minWave 4) or the long days (minDay 80)', gh.requires.minWave === 4 && gh.requires.minDay === 80);
  G.checkPlayerGodhoodAscension();
  const cl3 = GH.godhoodCloseness(s, gh, s.day);
  T.ok('CONTROL: complete build + deed at wave 3 waits (waveOk false)', G.holderGod('player') == null && cl3.waveOk === false && cl3.synergy === true && cl3.classOk && cl3.coreHit, JSON.stringify(cl3));
  wave = 4;
  says.length = 0;
  G.checkPlayerGodhoodAscension();
  T.ok('wave 4, day 11: the player ascends through the real wire', G.holderGod('player') === 'unkillable', JSON.stringify(s.godhood));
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

  T.section('villager: the same ascension, the same power');
  [vidA, vidB] = living().filter(id => G.npcAge(id) >= 18);
  const kit = ['back_from_the_brink', 'second_wind', 'molt', 'survivor'];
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
  G.checkVillagerGodhoodAscension(vidA);
  T.ok('CONTROL: wave 3, the villager waits', G.holderGod(vidA) == null);
  wave = 4;
  says.length = 0;
  G.checkVillagerGodhoodAscension(vidA);
  T.ok('wave 4: the villager ascends (checkVillagerGodhoodAscension)', G.holderGod(vidA) === 'unkillable');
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
  G.state.phoenixLink = null;
  G.say = _say; G.sysSay = _sys; G.unlockedWave = realWave;
  T.done();
})().catch(e => { console.error('HARNESS ERROR:', e); process.exit(2); });
