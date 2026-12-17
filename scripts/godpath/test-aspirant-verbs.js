// scripts/godpath/test-aspirant-verbs.js: godhood felt earlier (build engine
// phase 2).
//
// Ascension needs day 80+, four path abilities, the payoff and a deed, so a
// god verb arrived late and in a minority of runs, and class recognition (3
// path abilities) granted no verb. A recognised class now holds a reduced
// form of its path's god verb: once a day (the whole of the day's first
// fight, or one use of a day verb), at 1.5x the food; ascendedOnly verbs and
// the contest/army/dawn scales stay with the god; ascension lifts it all.
// Player and villagers through the same functions. Each claim has a control.
'use strict';
const K = require('./lib');
const T = K.reporter('aspirant-verbs');

(async () => {
  // Re-seeded 2026-12-16 (adults only: kin age gates re-roll roster generation): seed 7 no longer stages this test's people; the assertions are unchanged.
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 8) });
  const S = globalThis.Scattering, GP = S.Godpath, GH = S.Godhood;
  G.villageFoodTier = function () { return 'secure'; }; // villager casts are pantry-gated
  let s, v, p, m, f, npc;
  const quiet = (fn) => { const l = K.captureSays(G); try { return fn(); } finally { l.restore(); } };
  const BRAWLER = ['rage', 'cornered_rat', 'blood_frenzy'];
  function fresh(kit, o) {
    o = o || {};
    G.tbfight = null; G.over = false;
    K.newRun(G);
    G.state.systemArrived = true;
    s = G.state.scholar; v = G.state.village;
    npc = v.roster.find(id => id !== G.villagerId && G.npcAge(id) >= 18);
    K.openSlots(G, 6); s.abilities = []; s.kcal = 5000; s.health = 100;
    s.godhood = { recognized: {}, active: [] }; delete s.godpath;
    v.npcGodhood = {}; v.npcGodpath = {}; v.npcAbilities = v.npcAbilities || {}; v.npcAbilities[npc] = [];
    for (const id of kit || []) K.giveAbility(G, id, { force: true });
    if (o.npcKit) v.npcAbilities[npc] = o.npcKit.slice();
    quiet(() => { GP.recognizeClass('player'); if (o.npcKit) GP.recognizeClass(npc); });
  }
  function fight(o) {
    o = o || {};
    s.mx = 2; s.my = 4;
    G.ensureVillagerPositions();
    for (const k of Object.keys(v.positions)) v.positions[k] = { mx: 8, my: 8 };
    if (o.ally) { v.positions[npc] = { mx: 2, my: 5 }; v.roster = [G.villagerId, npc]; } else v.roster = v.roster.filter(id => id === G.villagerId || id === npc);
    if (!o.ally) v.positions[npc] = { mx: 8, my: 8 };
    G.tbfight = null;
    s.monster = { id: 'hushwolf', mx: 3, my: 4 };
    quiet(() => G.startCombat('hushwolf'));
    f = G.tbfight; p = G.tbFighter('p');
    m = f.fighters.find(x => x.kind === 'monster');
    m.mx = 3; m.my = 4; m.hp = m.maxHp = 5000;
    p.mx = 2; p.my = 4; p.acted = false;
    f.turnIdx = f.order.indexOf('p');
  }
  const bar = () => G.activatableAbilities().filter(a => a.abilityId === 'god');
  const pain = () => { s.fightDamageTaken = 40; };
  const endFight = () => { try { quiet(() => G.tbEnd('fled')); } catch (e) { G.tbfight = null; } G.tbfight = null; };

  // DESIGN CHANGE ON PURPOSE (Steve 2026-11-16: "the path unlocks a final,
  // partly game breaking ability as you ascend to godhood. Phoenix is one of
  // those abilities."): the aspirant tier is OFF by data (godpaths.json
  // rules.aspirant.enabled false) so the god verb arrives only with
  // ascension. The mechanism below is kept and tested with the lever on.
  T.section('off by default: the verb waits for ascension');
  const AR = G.data.godpaths.rules.aspirant;
  T.ok('rules.aspirant.enabled is false', AR && AR.enabled === false);
  fresh(BRAWLER);
  T.ok('a recognised brawler carries no verb while the lever is off', !!GP.godpathClass('player') && G.aspirantGod('player') === null && G.godVerbTier('player') == null);
  fight(); pain();
  T.ok('...nothing on the bar, nothing fires', !bar().length && quiet(() => G.useAbility('god', 'turn_the_pain', m.key)) === false);
  endFight();
  AR.enabled = true; // the lever on: the kept mechanism

  T.section('recognition carries the god it points at');
  fresh(BRAWLER);
  const rec = GP.godpathClass('player');
  T.ok('three brawler abilities: recognised, and the record names the One-Person Army', rec && rec.path === 'brawler' && rec.god === 'one_person_army', JSON.stringify(rec));
  T.ok('not ascended: holderGod is still null, the aspirant tier answers', G.holderGod('player') === null && G.aspirantGod('player') === 'one_person_army' && G.godVerbTier('player') === 'aspirant');

  T.section('player aspirant: the reduced verb in a real fight');
  fight(); pain();
  const entry = bar().find(a => a.actionId === 'turn_the_pain');
  T.ok('Turn the Pain is on the bar, marked aspirant, at 1.5x the food (225)', entry && /aspirant/.test(entry.name) && entry.cost.kcal === 225, JSON.stringify(entry && { n: entry.name, c: entry.cost }));
  const kc0 = s.kcal, hp0 = m.hp;
  const used = quiet(() => G.useAbility('god', 'turn_the_pain', m.key));
  T.ok('it fires through useAbility and gives the pain back', used === true && hp0 - m.hp >= 40, JSON.stringify({ used, dealt: hp0 - m.hp }));
  T.ok('...and the food paid is the aspirant price', kc0 - s.kcal >= 225 && kc0 - s.kcal < 300, kc0 - s.kcal);
  endFight();
  fight(); pain();
  T.ok('a second fight the same day: the verb has gone back to sleep', !bar().some(a => a.actionId === 'turn_the_pain') && quiet(() => G.useAbility('god', 'turn_the_pain', m.key)) === false);
  endFight();
  s.day += 1; fight(); pain();
  T.ok('next day: it wakes again', bar().some(a => a.actionId === 'turn_the_pain') && quiet(() => G.useAbility('god', 'turn_the_pain', m.key)) === true);
  endFight();

  T.section('controls');
  fresh(['rage', 'cornered_rat']);
  fight(); pain();
  T.ok('two path abilities: no class, no verb', G.aspirantGod('player') === null && !bar().length && quiet(() => G.useAbility('god', 'turn_the_pain', m.key)) === false);
  endFight();
  fresh(BRAWLER);
  s.abilities = s.abilities.filter(a => a.id !== 'blood_frenzy'); quiet(() => GP.recognizeClass('player'));
  fight(); pain();
  T.ok('a class that lapsed (an ability dropped) carries no verb', !bar().length);
  endFight();

  T.section('ascension lifts the limits');
  fresh(BRAWLER);
  quiet(() => GH.recognitionCeremony(G, 'one_person_army'));
  T.ok('ascended: the tier is god', G.holderGod('player') === 'one_person_army' && G.godVerbTier('player') === 'god');
  fight(); pain();
  const full = bar().find(a => a.actionId === 'turn_the_pain');
  T.ok('...the price is the god\'s own 150 and the name carries no aspirant mark', full && full.cost.kcal === 150 && !/aspirant/.test(full.name));
  quiet(() => G.useAbility('god', 'turn_the_pain', m.key)); endFight();
  fight(); pain();
  T.ok('...and a second fight the same day still has it', quiet(() => G.useAbility('god', 'turn_the_pain', m.key)) === true);
  endFight();

  T.section('day verbs and ascendedOnly');
  fresh(['green_thumb', 'rain_dancer', 'photosynthesis']);
  T.ok('forager aspirant: Feed the Multitude is offered out of a fight at 300', G.aspirantGod('player') === 'living_garden' && (bar().find(a => a.actionId === 'feed_multitude') || {}).cost.kcal === 300);
  const fed = quiet(() => G.useAbility('god', 'feed_multitude'));
  T.ok('...used once, it is gone for the day', fed === true && !bar().some(a => a.actionId === 'feed_multitude'), fed);
  fresh(['hoarder', 'squirrel_friend', 'taste_vision']);
  T.ok('miser aspirant: Name Your Price stays with the ascended Market God', G.aspirantGod('player') === 'market_god' && !bar().some(a => a.actionId === 'name_price') && quiet(() => G.useAbility('god', 'name_price')) === false);
  T.ok('contest scale stays with the ascended (no lean for an aspirant)', G.marketSponsorLeanFor(G.villagerId, { id: 'price' }) === 0);

  T.section('villager parity: the same function');
  fresh([], { npcKit: BRAWLER });
  T.ok('a villager with three brawler abilities is recognised and is an aspirant', G.aspirantGod(npc) === 'one_person_army' && G.holderGod(npc) === null);
  fight({ ally: true });
  const vf = f.fighters.find(x => x.kind === 'villager' && x.villagerId === npc);
  T.ok('fixture: they are in the fight beside a wolf', !!vf && Math.max(Math.abs(vf.mx - m.mx), Math.abs(vf.my - m.my)) <= 2);
  T.ok('in the day\'s first fight they fight as the aspirant god', G.fighterGod(vf) === 'one_person_army');
  vf.mx = 3; vf.my = 5; vf._taken = 60; vf.acted = false;
  const hung0 = G.npcNeeds(npc).hunger || 0, mh0 = m.hp;
  const cast = quiet(() => G.tbVillagerAbility(vf));
  const paid = (G.npcNeeds(npc).hunger || 0) - hung0;
  T.ok('their turn casts the verb and pays the aspirant price from their own belly (150 x 1.5 / 25 = 9)', cast === true && mh0 - m.hp >= 60 && paid === 9, JSON.stringify({ cast, dealt: mh0 - m.hp, paid }));
  endFight();
  fight({ ally: true });
  const vf2 = f.fighters.find(x => x.kind === 'villager' && x.villagerId === npc);
  T.ok('a second fight that day: they fight as themselves', G.fighterGod(vf2) === null);
  endFight();
  fresh([], { npcKit: ['rage', 'cornered_rat'] });
  T.ok('control: a villager with two path abilities carries no verb', G.aspirantGod(npc) === null);

  T.section('failing control: remove the hook');
  fresh(BRAWLER);
  const origClass = GP.godpathClass;
  GP.godpathClass = function () { return null; };
  let ctlBar, ctlUse;
  try { fight(); pain(); ctlBar = bar().length; ctlUse = quiet(() => G.useAbility('god', 'turn_the_pain', m.key)); endFight(); }
  finally { GP.godpathClass = origClass; }
  T.ok('control: with the class record hidden from godverbs, the recognised brawler gets no verb', ctlBar === 0 && ctlUse === false);

  T.section('the Table never reads it');
  const tableSrc = ['src/js/table.js'].concat(require('fs').readdirSync(K.ROOT + '/src/js').filter(n => /^table.*\.js$/.test(n) && n !== 'table.js').map(n => 'src/js/' + n)).map(K.readSrc).join('\n');
  T.ok('no table*.js file reads the aspirant tier', !/aspirant|godVerbTier/i.test(tableSrc));
  AR.enabled = false;

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
