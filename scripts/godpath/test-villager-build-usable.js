'use strict';
// "They want good gear and builds" (Steve): a villager's build brain asks
// "can I use it?" — an ability no villager engine ever presses or reads is
// worth less to them, and a build-around payoff that only fires in the
// scholar's hands no longer pulls a villager's build. The same brain scores
// the scholar unchanged. Also here: the starving gate, the same KIND of
// gate for both (their own body), not a village-pantry ban on villagers only.
const K = require('./lib'), T = K.reporter('villager-build-usable');
const fs = require('fs'), path = require('path');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village;
  const vid = (v.roster || []).find(id => id !== G.villagerId && !(G.vpOf(id) || {}).dead);
  T.ok('fixture: a living villager', !!vid);
  if (!vid) return T.done();
  const abil = (G.data.abilities || []).filter(a => a && a.id && (a.lane || 'magic') !== 'skill');
  const use = id => G.villagerAbilityUsable(id);

  T.section('the wired list keeps up with the source');
  // Every ability id a villager code path names must be marked usable.
  const dir = path.join(K.ROOT || path.resolve(__dirname, '..', '..'), 'src', 'js');
  const named = new Set();
  for (const f of fs.readdirSync(dir).filter(n => /\.js$/.test(n))) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const m of src.matchAll(/npcHasAbility\([^,()]+,\s*'([a-z_]+)'\)/g)) named.add(m[1]);
    if (f === 'godpath.js') {
      for (const m of src.matchAll(/const (?:FIELD_IDS|FIELD_KIT) = \[([^\]]*)\]/g)) for (const q of m[1].matchAll(/'([a-z_]+)'/g)) named.add(q[1]);
      for (const m of src.matchAll(/\bhas\('([a-z_]+)'\)/g)) named.add(m[1]);
    }
    // a payoff asked of whoever holds it, and the fight away from Haven
    for (const m of src.matchAll(/\bhas\(game, L, '([a-z_]+)'\)|\bvHasAb\('([a-z_]+)'\)/g)) named.add(m[1] || m[2]);
  }
  const known = new Set(abil.map(a => a.id));
  const behind = Array.from(named).filter(id => known.has(id) && use(id) !== 'cast');
  T.ok('fixture: the source names a good many villager-pressed abilities', named.size >= 40, String(named.size));
  T.ok('every ability a villager code path names is marked castable by villagers', behind.length === 0, 'behind: ' + behind.join(' '));
  const census = { cast: 0, passive: 0, none: 0 };
  for (const a of abil) census[use(a.id) || 'none']++;
  T.ok('the census has all three kinds (some magic is the scholar\'s alone)', census.cast >= 30 && census.none >= 10, JSON.stringify(census));

  T.section('a gift that does nothing for them says so, and eats nothing');
  const empty = id => G.villagerGiftEmpty(id);
  const muddled = abil.filter(a => !!use(a.id) === empty(a.id)).map(a => a.id);
  T.ok('every magic gift is either used by villagers or listed as empty in their hands, never both or neither', muddled.length === 0, muddled.join(' '));
  T.ok('no villager code path names a gift listed as empty', Array.from(named).filter(empty).length === 0, Array.from(named).filter(empty).join(' '));
  // the eight that worked and were marked as doing nothing
  for (const id of ['beast_calm', 'bird_whisperer', 'third_eye', 'echo_location', 'survivor', 'blood_frenzy', 'feast_engine', 'battlefield_grace']) T.ok(`${id} is marked as something they use`, !!use(id) && !empty(id));
  // a number a villager's own work reads must be in the list the mark is made from
  const deeper = (id, target, base) => { v.npcAbilities = v.npcAbilities || {}; const keep = v.npcAbilities[vid]; v.npcAbilities[vid] = [id]; try { return G.magicTarget(vid, target, base); } finally { v.npcAbilities[vid] = keep; } };
  T.ok('fixture: the numbers behind three of them do move for a villager', deeper('survivor', 'health.max_add', 0) > 0 && deeper('third_eye', 'monster.detect_chance', 0) > 0 && deeper('beast_calm', 'animal.notice_mult', 1) < 1);
  {
    const keep = (v.npcAbilities || {})[vid], price = ids => { (v.npcAbilities = v.npcAbilities || {})[vid] = ids; return G.magicPrice(vid); };
    const daily = id => (((abil.find(a => a.id === id) || {}).metabolic || {}).daily) || 0;
    const paidEmpty = abil.filter(a => empty(a.id) && daily(a.id) > 0).map(a => a.id);
    T.ok('fixture: many of the empty ones do have a price on the card', paidEmpty.length >= 10, String(paidEmpty.length));
    T.ok('not one of them is charged to a villager', paidEmpty.every(id => price([id]) === 0), paidEmpty.filter(id => price([id]) !== 0).join(' '));
    T.ok('control: a gift that works is charged in full', price(['chitin_skin']) === daily('chitin_skin') && daily('chitin_skin') > 0);
    T.ok('...and beside an empty one, only the one that works', price(['chitin_skin', 'harvest_table']) === daily('chitin_skin'));
    // the meal itself: what they must eat
    const need = ids => { v.npcAbilities[vid] = ids; return G.magicBody(vid, 2000); };
    T.ok('the day\'s meal is no bigger for it', need(['harvest_table']) === need([]) && need(['chitin_skin']) > need([]));
    // and nothing in them lies still for want of food, for there was nothing to feed
    v.npcAbilities[vid] = ['harvest_table']; v.npcRest = {};
    T.ok('on a hungry day no empty gift is said to lie still', G.settleGifts(vid, 0, 2000) === false && !G.magicResting(vid));
    v.npcAbilities[vid] = ['chitin_skin', 'harvest_table'];
    T.ok('control: one that works does', G.settleGifts(vid, 0, 2000) === true);
    v.npcRest = {}; if (keep) v.npcAbilities[vid] = keep; else delete v.npcAbilities[vid];
    // choosing it: no price is weighed that they will not pay
    const was = G.villagerGiftEmpty, sc = () => G.buildScore(vid, 'harvest_table', { know: 3, noTarget: true }), now = sc();
    G.villagerGiftEmpty = () => false; const priced = sc(); G.villagerGiftEmpty = was;
    T.ok('nor does its price put them off choosing it', now > priced, JSON.stringify({ now, priced }));
    // the bearer's own hands: nothing changes
    const s = G.state.scholar, mine = s.abilities; s.abilities = [{ id: 'harvest_table', level: 1, xp: 0 }];
    T.ok('the bearer still pays for theirs, which works', G.magicPrice('player') >= daily('harvest_table'), String(G.magicPrice('player')));
    s.abilities = mine;
  }

  T.section('an ability they cannot use is worth less to them');
  const usable = abil.find(a => use(a.id) === 'cast');
  // A piece of the class they are already growing into is never demoted
  // (buildScore classLeg), so the fixture is one off their calling. It moved
  // on 2026-12-23, when villagers began to use green_thumb and its kind.
  const calling = (G.villagerCalling(vid) || {}).path || null;
  const unusable = abil.find(a => use(a.id) === null && a.path !== calling);
  T.ok('fixture: one of each', !!usable && !!unusable, JSON.stringify({ usable: usable && usable.id, unusable: unusable && unusable.id }));
  const opts = { know: 3, noTarget: true };
  const sOn = G.buildScore(vid, unusable.id, opts);
  const sOff = G.buildScore(vid, unusable.id, Object.assign({ ignoreUsable: true }, opts));
  T.ok('scored for a villager, the unusable ability is demoted', sOn > 0 && sOn < sOff, JSON.stringify({ sOn, sOff }));
  T.ok('...never to zero (it can still name a class or complete a synergy)', sOn >= sOff * 0.5);
  const uOn = G.buildScore(vid, usable.id, opts), uOff = G.buildScore(vid, usable.id, Object.assign({ ignoreUsable: true }, opts));
  // a usable ability only changes if a held build-around partner is itself unusable
  T.ok('a usable ability is never scored higher for being usable (the term only demotes)', uOn <= uOff, JSON.stringify({ uOn, uOff }));
  T.ok('the scholar\'s score ignores the term entirely', G.buildScore('player', unusable.id, opts) === G.buildScore('player', unusable.id, Object.assign({ ignoreUsable: true }, opts)));
  // failing control
  G.buildDisableUsable = true;
  T.ok('control: with the seam off the villager scores it as before', G.buildScore(vid, unusable.id, opts) === sOff);
  G.buildDisableUsable = false;

  T.section('a player-only payoff no longer pulls a villager\'s build');
  // Two build-around abilities on one path, the held one unusable by villagers.
  const ba = abil.filter(a => a.unlock && a.unlock.buildaround && (a.path || a.alsoPath));
  let pair = null;
  for (const x of ba) { if (use(x.id) !== null) continue; const y = ba.find(o => o.id !== x.id && [o.path, o.alsoPath].filter(Boolean).some(p => [x.path, x.alsoPath].indexOf(p) !== -1)); if (y) { pair = [x, y]; break; } }
  if (!pair) T.todo('no build-around pair with a villager-unusable leg in the data: path term not exercised');
  else {
    v.npcAbilities = v.npcAbilities || {};
    const keep = (v.npcAbilities[vid] || []).slice();
    v.npcAbilities[vid] = [pair[0].id];
    try {
      const withTerm = G.buildScore(vid, pair[1].id, opts);
      const without = G.buildScore(vid, pair[1].id, Object.assign({ ignoreUsable: true }, opts));
      T.ok('holding a payoff they cannot use adds no build-around pull toward its partner', withTerm < without, JSON.stringify({ pair: pair.map(p => p.id), withTerm, without }));
    } finally { v.npcAbilities[vid] = keep; }
  }

  T.section('the starving gate: their own body, the same kind of gate as the scholar\'s');
  const n = G.npcNeeds(vid);
  n.hunger = 10;
  T.ok('a fed villager may cast', G.villagerBodyCanCast(vid) === true);
  n.hunger = 95;
  T.ok('a villager whose own body is starving may not', G.villagerBodyCanCast(vid) === false);
  n.hunger = 10;
  // a starving VILLAGE does not ban a fed villager (the old death spiral)
  const fp = K.readSrc('src/js/foodPower.js'), gp = K.readSrc('src/js/godpath.js');
  T.ok('the grid cast wrapper gates on the body, and no longer returns false on the starving tier alone', /if \(!this\.villagerBodyCanCast\(v && v\.villagerId\)\) return false;/.test(fp) && !/if \(tier === 'starving'\) return false/.test(fp));
  T.ok('the subclass verb cast gates on the same body check', /game\.villagerBodyCanCast && !game\.villagerBodyCanCast\(vid\)/.test(gp));
  T.ok('a starving village still conserves: casts only when outmatched', /tier === 'tight' \|\| tier === 'starving'/.test(fp));
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
