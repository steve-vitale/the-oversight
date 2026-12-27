// scripts/godpath/test-ability-targeting.js: abilities are aimed (build
// engine phase 2, "targeted abilities").
//
// Every combat action declares a target type in abilities.json (self / foe /
// ally / tile / none). The bar reads it, Game.abilityTargetChoices lists the
// legal targets for the shared picker, and the action lands on the one that
// was chosen. With no target the old defaults stand (villager and bot
// callers). Each aimed action is proven on a fighter the default would NOT
// have picked, with the untargeted call as the control.
'use strict';
const K = require('./lib');
const T = K.reporter('ability-targeting');

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  let s, p, near, far, ally;
  const fixed = (x, fn) => { const r = Math.random; Math.random = () => x; try { return fn(); } finally { Math.random = r; } };
  // Two wolves: `near` beside the player (every default picks it), `far`
  // three tiles off. One villager ally on the field when asked.
  function fresh(abilities, o) {
    o = o || {};
    G.tbfight = null; G.over = false;
    K.newRun(G);
    s = G.state.scholar;
    K.openSlots(G, 6); s.abilities = []; s.kcal = 5000; s.health = 100;
    for (const id of abilities) K.giveAbility(G, id, { force: true, level: o.level || 1 });
    const v = G.state.village;
    const npc = v.roster.find(id => id !== G.villagerId && G.npcAge(id) >= 18);
    s.mx = 2; s.my = 4;
    G.ensureVillagerPositions();
    for (const k of Object.keys(v.positions)) v.positions[k] = { mx: 8, my: 8 };
    // A calm ally: a frightened villager now runs from an unknown beast in
    // round one (fight stance restored to master's fear rule), and this
    // test is about whom an action can aim at, not about courage.
    if (o.ally) { v.positions[npc] = { mx: 2, my: 5 }; v.roster = [G.villagerId, npc]; G.npcNeeds(npc).fear = 0; } else v.roster = [G.villagerId];
    s.monster = { id: 'hushwolf', mx: 6, my: 4 };
    G.startCombat('hushwolf');
    p = G.tbFighter('p');
    near = G.tbfight.fighters.find(f => f.kind === 'monster');
    near.mx = 3; near.my = 4; near.hp = near.maxHp = 5000;
    near.blind = 0; near.statuses = []; // Pocket Sand's passive opens a fight with grit already thrown
    p.mx = 2; p.my = 4; p.hp = p.maxHp = 100; p.acted = false;
    far = Object.assign({}, near, { key: 'm_9', mx: 5, my: 4, statuses: [], telegraph: null });
    G.tbfight.fighters.push(far); G.tbfight.order.push('m_9');
    ally = G.tbfight.fighters.find(f => f.kind === 'villager') || null;
    G.tbfight.turnIdx = G.tbfight.order.indexOf('p');
  }
  const acts = () => G.data.abilities.flatMap(ab => (ab.actions || []).map(a => ({ ab, a, key: ab.id + '.' + a.id })));
  const choices = (aid, act) => G.abilityTargetChoices(aid, act);
  const keys = (aid, act) => choices(aid, act).choices.map(c => c.key);

  T.section('data contract');
  const combat = acts().filter(x => x.a.context === 'combat');
  const TYPES = ['self', 'foe', 'ally', 'tile', 'none'];
  // Calm left the fight (w12 2026-12-27): it settles an animal on the hunt,
  // never a fighter, so it is an explore action with no target and the
  // combat list is 43, not 44. Asserted, not just dropped.
  const calm = acts().find(x => x.key === 'animal_ken.calm_beast');
  T.ok('Calm is not a combat action: explore, aimed at nothing on a fight board', !!calm && calm.a.context === 'explore' && calm.a.target === undefined && !combat.some(x => x.key === 'animal_ken.calm_beast'), JSON.stringify(calm && calm.a));
  T.ok('every combat action declares one of the five target types', combat.length >= 43 && combat.every(x => TYPES.includes(x.a.target)), combat.filter(x => !TYPES.includes(x.a.target)).map(x => x.key).join(','));
  T.ok('no action still carries the old "monster" vocabulary', acts().every(x => x.a.target !== 'monster'));
  const aimed = combat.filter(x => ['foe', 'ally', 'tile'].includes(x.a.target)).map(x => x.key);
  T.ok('the aimed set is the one this test proves (a new aimed action needs a proof here)', aimed.sort().join() === ['aegis_link.link', 'bird_strike.call', 'blink.blink', 'bribe.pay_off', 'cheese_wheel.hurl', 'come_get_some.goad', 'freeze_tag.tag', 'game_sense.read_stance', 'hogtie.bind', 'intimidating_presence.stare_down', 'mending_hands.mend', 'pack_hunt.sic', 'pocket_sand.throw_sand', 'raise_earth.raise', 'shoulder_check.shove', 'static_toss.toss', 'switcheroo.swap', 'turncoat.persuade'].sort().join(), aimed.join(','));

  T.section('the bar and the action list carry the type');
  fresh(['pocket_sand', 'rage', 'fear_aura', 'blink', 'mending_hands'], { ally: true });
  const list = G.activatableAbilities().filter(a => a.context === 'combat');
  const typeOf = id => (list.find(a => a.id === id) || {}).target;
  T.ok('activatableAbilities: foe / self / none / tile / ally from data', typeOf('pocket_sand.throw_sand') === 'foe' && typeOf('rage.unleash_rage') === 'self' && typeOf('fear_aura.loom') === 'none' && typeOf('blink.blink') === 'tile' && typeOf('mending_hands.mend') === 'ally', list.map(a => a.id + ':' + a.target).join(' '));
  const bar = G.combatBarAbilityActions();
  const barOf = k => bar.find(e => e.aid + '.' + e.act === k) || {};
  T.ok('combat bar: needsTarget for foe / tile / ally, not for self / none', barOf('pocket_sand.throw_sand').needsTarget === true && barOf('blink.blink').needsTarget === true && barOf('mending_hands.mend').needsTarget === true && barOf('rage.unleash_rage').needsTarget === false && barOf('fear_aura.loom').needsTarget === false);
  T.ok('self / none actions offer no choices', choices('rage', 'unleash_rage').choices.length === 0 && choices('fear_aura', 'loom').choices.length === 0);

  T.section('foe: the chosen monster, not the default');
  fresh(['pocket_sand']);
  T.ok('pocket sand offers both wolves', keys('pocket_sand', 'throw_sand').join() === near.key + ',m_9');
  G.useAbility('pocket_sand', 'throw_sand', 'm_9');
  T.ok('aimed: the far wolf is blinded, the near one is not', (far.blind || 0) > 0 && !(near.blind > 0), JSON.stringify({ far: far.blind, near: near.blind }));
  fresh(['pocket_sand']); G.useAbility('pocket_sand', 'throw_sand');
  T.ok('control (no target): the nearest wolf takes it, as before', (near.blind || 0) > 0 && !(far.blind > 0));

  fresh(['turncoat']);
  const third = Object.assign({}, near, { key: 'm_8', mx: 6, my: 4, statuses: [], telegraph: null });
  G.tbfight.fighters.push(third); G.tbfight.order.push('m_8');
  G.useAbility('turncoat', 'persuade', 'm_8');
  T.ok('turncoat aimed: the chosen wolf and its nearest neighbour turn on each other', third._turncoatTarget === 'm_9' && far._turncoatTarget === 'm_8' && !near._turncoatTarget, JSON.stringify([near._turncoatTarget, far._turncoatTarget, third._turncoatTarget]));
  fresh(['turncoat']); G.useAbility('turncoat', 'persuade');
  T.ok('control (no target): the first two, as before', near._turncoatTarget === 'm_9' && far._turncoatTarget === near.key);

  fresh(['raise_earth']); far.mx = 2; far.my = 7; // the far wolf stands to the south
  G.useAbility('raise_earth', 'raise', 'm_9');
  const wallS = Object.keys(G.tbfight.terraform || {});
  T.ok('raise earth aimed: the wall rises toward the chosen wolf (south)', wallS.length > 0 && wallS.every(k => k.split(',')[1] === '5'), wallS.join(' '));
  fresh(['raise_earth']); far.mx = 2; far.my = 7; near.mx = 4; // the nearest is two east; its tile toward us is open
  G.useAbility('raise_earth', 'raise');
  const wallE = Object.keys(G.tbfight.terraform || {});
  T.ok('control (no target): the wall rises toward the nearest (east)', wallE.length > 0 && wallE.every(k => k.split(',')[0] === '3'), wallE.join(' '));

  fresh(['bird_strike', 'pack_hunt', 'bribe', 'cheese_wheel']);
  G.useAbility('bird_strike', 'call', 'm_9');
  T.ok('bird strike lands on the chosen wolf', far._birdStrike > 0 && !near._birdStrike);
  p.acted = false; near.hp = 9000; const h0 = far.hp;
  G.useAbility('cheese_wheel', 'hurl', 'm_9');
  T.ok('cheese wheel hits the chosen wolf, not the loudest', far.hp < h0 && near.hp === 9000);
  p.acted = false; G.useAbility('bribe', 'pay_off', 'm_9');
  T.ok('bribe pays off the chosen wolf', (far.hesitate || 0) >= 2 && !(near.hesitate > 0));

  T.section('declared reach: offered, enforced, never charged');
  fresh(['static_toss', 'freeze_tag', 'switcheroo']); far.mx = 7; // five tiles away
  T.ok('static toss (3 tiles) offers only the wolf in reach', keys('static_toss', 'toss').join() === near.key);
  let kc = s.kcal, hp0 = far.hp;
  let r = G.useAbility('static_toss', 'toss', 'm_9');
  T.ok('an explicit target beyond the reach is refused: no damage, no kcal, no turn', r === false && far.hp === hp0 && s.kcal === kc && !p.acted && !s._staticTossed, JSON.stringify({ r, kcal: s.kcal - kc, acted: p.acted }));
  hp0 = near.hp; r = G.useAbility('static_toss', 'toss', near.key);
  T.ok('...and the wolf in reach takes it', r === true && near.hp < hp0);
  fresh(['freeze_tag']); near.mx = 3; near.my = 5; // diagonal neighbour
  T.ok('freeze tag: a diagonal neighbour is in touch range, the far wolf is not', keys('freeze_tag', 'tag').join() === near.key);
  G.useAbility('freeze_tag', 'tag');
  T.ok('...and the untargeted default agrees with the picker (diagonal counts)', (near._frozen || 0) > 0);
  fresh(['switcheroo'], { level: 1 }); far.mx = 6; // four tiles
  T.ok('switcheroo L1 reaches 3 tiles', keys('switcheroo', 'swap').join() === near.key);
  fresh(['switcheroo'], { level: 2 }); far.mx = 6;
  T.ok('switcheroo L2 reaches 4 (rangeUp)', keys('switcheroo', 'swap').join() === near.key + ',m_9');
  G.useAbility('switcheroo', 'swap', 'm_9');
  T.ok('...and swaps with the chosen wolf', p.mx === 6 && far.mx === 2);

  T.section('targetIf: the picker offers only what the engine would accept');
  fresh(['shoulder_check', 'hogtie', 'come_get_some']);
  T.ok('nothing controlled: shove / bind / goad offer nobody', !keys('shoulder_check', 'shove').length && !keys('hogtie', 'bind').length && !keys('come_get_some', 'goad').length);
  near.stunned = 1; far.blind = 2;
  T.ok('a stunned neighbour: shove and bind offer it', keys('shoulder_check', 'shove').join() === near.key && keys('hogtie', 'bind').join() === near.key);
  T.ok('a blinded wolf three tiles off: goad offers it, shove does not', keys('come_get_some', 'goad').join() === 'm_9');
  near.stunned = 0; near._bound = 2;
  T.ok('already bound: shove still offers it, bind does not', keys('shoulder_check', 'shove').join() === near.key && !keys('hogtie', 'bind').length);

  T.section('ally: whom to mend, whom to shield');
  fresh(['mending_hands', 'aegis_link'], { ally: true });
  T.ok('fixture: an ally stands beside the player', !!ally && Math.max(Math.abs(ally.mx - p.mx), Math.abs(ally.my - p.my)) <= 1);
  T.ok('nobody hurt: mend offers nobody', !keys('mending_hands', 'mend').length);
  p.hp = 40; s.health = 40; ally.hp = Math.floor(ally.maxHp * 0.3);
  T.ok('both hurt: mend offers you and the ally', keys('mending_hands', 'mend').join() === 'p,' + ally.key);
  const a0 = ally.hp; fixed(0.5, () => G.useAbility('mending_hands', 'mend', 'p'));
  T.ok('aimed at yourself: you heal even though the ally is worse off', p.hp > 40 && ally.hp === a0, JSON.stringify({ p: p.hp, ally: ally.hp }));
  fresh(['mending_hands'], { ally: true }); p.hp = 40; s.health = 40; ally.hp = Math.floor(ally.maxHp * 0.3);
  const a1 = ally.hp; fixed(0.5, () => G.useAbility('mending_hands', 'mend'));
  T.ok('control (no target): the default mends the worse-off ally', ally.hp > a1 && p.hp === 40);
  fresh(['aegis_link'], { ally: true });
  T.ok('aegis link offers the ally, never yourself', keys('aegis_link', 'link').join() === ally.key);
  G.useAbility('aegis_link', 'link', ally.key);
  T.ok('...and links to them', p._aegis && p._aegis.key === ally.key);

  T.section('tile: where to blink');
  fresh(['blink']);
  const tiles = keys('blink', 'blink');
  T.ok('blink offers open tiles within 3, never an occupied one or your own', tiles.length > 8 && !tiles.includes('2,4') && !tiles.includes('3,4') && !tiles.includes('5,4') && tiles.every(k => { const [x, y] = k.split(',').map(Number); return Math.max(Math.abs(x - 2), Math.abs(y - 4)) <= 3; }), tiles.length);
  G.useAbility('blink', 'blink', '4,6');
  T.ok('aimed: you land on the chosen tile', p.mx === 4 && p.my === 6);
  kc = s.kcal; r = G.useAbility('blink', 'blink', '8,8');
  T.ok('a tile beyond the range is refused and costs nothing', r === false && p.mx === 4 && p.my === 6 && s.kcal === kc);
  fresh(['blink']); G.useAbility('blink', 'blink');
  T.ok('control (no target): the old default still picks a tile for you', !(p.mx === 2 && p.my === 4));

  T.section('failing control: without the declared types nothing is aimed');
  fresh(['pocket_sand', 'static_toss']);
  const saved = [];
  for (const x of acts()) { if (x.a.target) { saved.push([x.a, x.a.target]); delete x.a.target; } }
  let ctlBar, ctlChoices, ctlReach;
  try {
    ctlBar = G.combatBarAbilityActions().some(e => e.needsTarget);
    ctlChoices = choices('pocket_sand', 'throw_sand').choices.length;
    far.mx = 7; const h = far.hp; G.useAbility('static_toss', 'toss', 'm_9'); ctlReach = far.hp < h;
  } finally { for (const [a, t] of saved) a.target = t; }
  T.ok('control: no type in data -> the bar asks for no target and offers no choices', ctlBar === false && ctlChoices === 0);
  T.ok('control: ...and the out-of-reach static toss goes through (the loophole this closes)', ctlReach === true);

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
