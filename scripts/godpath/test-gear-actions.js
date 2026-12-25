#!/usr/bin/env node
// scripts/godpath/test-gear-actions.js — gear grants actions, and
// conversations read the build (lane D, 2026-11-15).
//
// Steve: "Gear changing abilities should be one of our least frequent
// levers. Gear is more likely to grant another type of action in certain
// scenarios." / "control must change the board, not the numbers." / "If you
// don't know, it doesn't show."
//
// Proves, through the real runtime (shared kit, seeded):
//   A. audit: every tier-3+ item does something code reads (a stat field,
//      triggers, a challenge-options `item` rule, or a named code path);
//      failing control: strip one item's rule -> the audit names it
//   B. the `item` requirement: worn wearable ok; carried-unworn wearable is
//      known but locked "(... worn)"; a carried tool works from the pack;
//      gear you do not hold never shows
//   C. a crisis beat offers the gear answer and its consequence lands
//      (seed vault -> pantry); control without the vault -> absent
//   D. a contest phase offers the gear option first; contestChoose reveals it
//   E. trigger bus, holder parity: the war horn cures fear on the player AND
//      on a villager who carries it; ironfist wraps push (board, not numbers);
//      failing control: the same fight without the gear keeps the fear
//   F. conversations: lenses plant a doubt about a live lie; the seal makes
//      them confess; a caregiver mends a visible wound; locked replies cost
//      nothing; controls without the build show nothing
'use strict';
const K = require('./lib');
const T = K.reporter('gear-actions');

const FUNC = ['armor', 'damage', 'carryBonus', 'healAmount', 'damageAvoidChance', 'fuelBurnMult', 'memory', 'bondThresholds', 'weapon', 'triggers', 'units', 'fullBody'];
const CODE_PATHS = { gravity_well: 'tbPlayerGravityWell', genesis_seed: 'plantGenesis' };

function ruleItems(rules) {
  const out = new Set();
  const walk = q => {
    if (!q || typeof q !== 'object') return;
    if (Array.isArray(q)) return q.forEach(walk);
    for (const k of Object.keys(q)) {
      if (k === 'item') [].concat(typeof q.item === 'object' && !Array.isArray(q.item) ? q.item.id : q.item).forEach(i => out.add(i));
      else walk(q[k]);
    }
  };
  for (const r of rules) walk(r.req);
  return out;
}
function audit(items, rules, src) {
  const gated = ruleItems(rules);
  const dead = [];
  for (const it of items) {
    if ((it.tier || it.lootTier || 0) < 3) continue;
    if (FUNC.some(k => k in it)) continue;
    if (gated.has(it.id)) continue;
    if (CODE_PATHS[it.id] && src.indexOf(CODE_PATHS[it.id]) >= 0) continue;
    dead.push(it.id);
  }
  return dead;
}

function inst(Game, id) {
  const def = Game.data.items.find(i => i.id === id);
  return { itemId: id, id, name: def.name, units: 1 };
}
function strip(Game) {
  const s = Game.state.scholar;
  s.equipped = {};
  s.inventory = [];
  s.abilities = []; s.backgroundAbilities = [];
  Game.state.codex.skills = {};
  const tr = Game.playerTracks();
  for (const k of Object.keys(tr)) tr[k].xp = 0;
}
function wear(Game, slot, id) { Game.state.scholar.equipped[slot] = inst(Game, id); }
function carry(Game, id) { Game.state.scholar.inventory.push(inst(Game, id)); }

(async () => {
  const Game = await K.load({ seed: 20261115 });
  K.newRun(Game);
  const rules = Game.challengeData().rules;
  // K.fight empties the roster for solo fights; every section starts from it.
  const ROSTER = (Game.state.village.roster || []).slice();
  const VID = ROSTER.find(id => id !== Game.villagerId);
  const restore = () => { Game.state.village.roster = ROSTER.slice(); };

  T.section('A. audit: no tier-3+ item is prose only');
  const src = K.readSrc('src/js/game.js');
  const dead = audit(Game.data.items, rules, src);
  T.ok('every tier-3+ item has a live effect', dead.length === 0, dead.join(','));
  const ctrl = audit(Game.data.items, rules.filter(r => r.id !== 'gear_schism_bell'), src);
  T.ok('control: dropping the bell rule names the bell as dead', ctrl.length === 1 && ctrl[0] === 'sanctuary_bell', ctrl.join(','));
  const withTrig = Game.data.items.filter(i => Array.isArray(i.triggers)).map(i => i.id);
  T.ok('eight pieces act in fights through the trigger bus', withTrig.length >= 8, withTrig.join(','));
  const lies = ['party size', 'Cheat death', 'Never lost', '+50% negotiation', 'No one can lie', 'no violence within'];
  T.ok('none of the old false claims survive in baseEffect', !Game.data.items.some(i => lies.some(l => String(i.baseEffect || '').indexOf(l) >= 0)));

  T.section('B. the item requirement');
  strip(Game);
  let m = Game.challengeMeets({ item: 'truth_lenses' }, {});
  T.ok('not held: unknown, not ok', !m.ok && !m.known);
  carry(Game, 'truth_lenses');
  m = Game.challengeMeets({ item: 'truth_lenses' }, {});
  T.ok('carried but not worn: known, locked, says worn', !m.ok && m.known && /worn/.test(m.label), m.label);
  strip(Game); wear(Game, 'head', 'truth_lenses');
  m = Game.challengeMeets({ item: 'truth_lenses' }, {});
  T.ok('worn: ok', m.ok && m.label === 'needs Truth Lenses', m.label);
  strip(Game); carry(Game, 'seed_vault');
  m = Game.challengeMeets({ item: 'seed_vault' }, {});
  T.ok('a plain tool works from the pack', m.ok, m.label);

  T.section('C. crisis: the seed vault feeds the hunger winter');
  const beatOpts = () => {
    Game.state.activeContest = null; Game.state.challengeQueue = [];
    const def = Game.challengeData().crises['hunger-winter'];
    Game.challengeBeat({ kind: 'crisis', id: 'hunger-winter', title: def.title, text: def.text, choices: def.choices });
    return Game.state.activeContest ? Game.state.activeContest.phases[0].choices : [];
  };
  strip(Game);
  T.ok('control: no vault, no seed answer', !beatOpts().some(c => c.gated === 'gear_winter_seeds'));
  carry(Game, 'seed_vault');
  const ch = beatOpts();
  const idx = ch.findIndex(c => c.gated === 'gear_winter_seeds');
  T.ok('vault carried: "Open the seed stores (needs Seed Vault)" offered', idx > 0 && /needs Seed Vault/.test(ch[idx].label), ch.map(c => c.label).join(' | '));
  const pantry0 = Game.pantryTotal ? Game.pantryTotal() : null;
  const r = Game.challengeBeatChoose(idx);
  const pantry1 = Game.pantryTotal ? Game.pantryTotal() : null;
  T.ok('taken: the pantry gains the seed stock', r && r.gated === 'gear_winter_seeds' && (pantry0 == null || pantry1 > pantry0), pantry0 + ' -> ' + pantry1);

  T.section('D. contest: the lenses in a lying contest');
  strip(Game); wear(Game, 'head', 'truth_lenses');
  const opts = Game.challengeOptions({ kind: 'contest', id: 'lies', cat: 'moot', phase: 1 }).options;
  T.ok('lies phase 1 offers the lenses option first', opts.length && opts[0].gated === 'gear_lies_lenses' && !opts[0].locked, opts.map(o => o.gated).join(','));
  strip(Game);
  T.ok('control: no lenses, no lenses option', !Game.challengeOptions({ kind: 'contest', id: 'lies', cat: 'moot', phase: 1 }).options.some(o => o.gated === 'gear_lies_lenses'));

  T.section('E. trigger bus: the war horn and the wraps, player and villager');
  const fearAfter = (gear, onVillager) => {
    strip(Game); restore();
    const vid = VID;
    const vp = vid && Game.vpOf(vid);
    if (onVillager && vp) { vp.items = (vp.items || []).filter(x => (x.itemId || x.id || x) !== 'war_horn'); if (gear) vp.items.push('war_horn'); }
    else if (gear) carry(Game, 'war_horn');
    if (onVillager) for (const id of ROSTER) Game.state.village.positions[id] = { mx: 2, my: 4 };
    K.fight(Game, 'hushwolf', { party: !!onVillager });
    let tgt = Game.tbFighter('p');
    if (onVillager) tgt = Game.tbfight.fighters.find(f => f.kind === 'villager' && f.villagerId === vid);
    if (!tgt) return null;
    Game.applyStatus(tgt, 'fear', { source: 'test', turns: 3 });
    const had = Game.hasStatus(tgt, 'fear');
    try { Game.tbEnd('fled'); } catch (e) { Game.tbfight = null; }
    if (onVillager && vp) vp.items = (vp.items || []).filter(x => (x.itemId || x.id || x) !== 'war_horn');
    restore();
    return had;
  };
  T.ok('control: fear sticks without the horn', fearAfter(false, false) === true);
  T.ok('horn carried: fear on the player is shaken off', fearAfter(true, false) === false);
  const vControl = fearAfter(false, true), vHorn = fearAfter(true, true);
  T.ok('villager parity: a villager carrying the horn sheds fear (control keeps it)', vControl === true && vHorn === false, 'control=' + vControl + ' horn=' + vHorn);
  // Failing control on the hook itself: strip the horn's declared triggers
  // and the carried horn does nothing (the effect is the data, read by the
  // gear source; nothing in this test fakes it).
  const horn = Game.data.items.find(i => i.id === 'war_horn'), hornTrig = horn.triggers;
  delete horn.triggers;
  T.ok('hook control: horn triggers removed -> fear sticks even with the horn', fearAfter(true, false) === true);
  horn.triggers = hornTrig;
  T.ok('horn triggers restored -> fear shed again', fearAfter(true, false) === false);
  const pushDist = (gear) => {
    strip(Game);
    if (gear) wear(Game, 'hands', 'ironfist_wraps');
    const mf = K.fight(Game, 'hushwolf', { px: 2, py: 4, mx: 3, my: 4, hp: 500 });
    const before = mf.mx;
    Game.trig('onHit', { actor: 'p', target: mf, amount: 3, strike: true });
    const moved = mf.mx - before;
    try { Game.tbEnd('fled'); } catch (e) { Game.tbfight = null; }
    restore();
    return moved;
  };
  T.ok('control: a landed strike moves nothing without the wraps', pushDist(false) === 0);
  T.ok('ironfist wraps: a landed strike shoves the target a tile', pushDist(true) === 1);

  T.section('F. conversations read the build');
  restore();
  const vid = VID;
  const vp = Game.vpOf(vid);
  const talk = () => { if (Game.convoGet(vid).active) Game.endConvo && Game.endConvo(vid); Game.startConvo(vid); };
  const buildIds = () => Game.convoBuildChoices(vid).map(c => c.id);
  Game.state.village.trust[vid] = 10;
  vp.lies = { occupation: { told: 'nurse', truth: 'chef', motive: 'shame', field: 'occupation' } };
  strip(Game);
  Game.state.village.convoBuild = {};
  talk();
  const usable = () => Game.convoBuildChoices(vid).filter(c => !c.locked).map(c => c.id);
  T.ok('control: no build, no usable build replies', usable().length === 0, usable().join(','));
  T.ok('control: no build, no locked clutter either (only carried gear shows locked)', Game.convoBuildChoices(vid).length === 0, buildIds().join(','));
  wear(Game, 'head', 'truth_lenses');
  talk();
  T.ok('lenses worn: "Say that again." offered', buildIds().includes('build:convo_lenses'), buildIds().join(','));
  const doubts0 = (Game.state.codex.doubts || []).filter(d => d.vid === vid && !d.resolved).length;
  const t1 = Game.convoTurn(vid, 'build:convo_lenses');
  const doubts1 = (Game.state.codex.doubts || []).filter(d => d.vid === vid && !d.resolved).length;
  T.ok('lenses: a doubt about the live lie is noted', doubts1 === doubts0 + 1, doubts0 + ' -> ' + doubts1);
  T.ok('lenses: once a day with this person', !buildIds().includes('build:convo_lenses'));
  strip(Game); wear(Game, 'acc1', 'confessional_seal');
  talk();
  T.ok('seal worn: "Swear it on the seal." offered', buildIds().includes('build:convo_seal'), buildIds().join(','));
  Game.convoTurn(vid, 'build:convo_seal');
  T.ok('seal: the lie is confessed', vp.lies.occupation.confessed === true);
  talk();
  T.ok('seal: once per person, ever', !buildIds().includes('build:convo_seal'));
  // Locked: carried, unworn lenses show the need and cost nothing.
  strip(Game); carry(Game, 'truth_lenses');
  Game.state.village.convoBuild = {};
  talk();
  const locked = Game.convoBuildChoices(vid).find(c => c.id === 'build:convo_lenses');
  T.ok('carried lenses: the reply shows, locked, naming "worn"', locked && locked.locked && /worn/.test(locked.label), locked && locked.label);
  const dBefore = (Game.state.codex.doubts || []).length, kBefore = Game.state.scholar.kcal;
  Game.convoTurn(vid, 'build:convo_lenses');
  T.ok('locked reply: refused, nothing spent, no doubt', (Game.state.codex.doubts || []).length === dBefore && Game.state.scholar.kcal === kBefore);
  // Mend: a visible wound and a caregiver's hands.
  strip(Game);
  const cg = (Game.data.abilities || []).find(a => a.path === 'caregiver' && a.lane === 'magic');
  K.giveAbility(Game, cg.id, { force: true });
  Game.state.village.health = Game.state.village.health || {};
  Game.state.village.health[vid] = 100;
  talk();
  T.ok('caregiver, unhurt villager: no mend reply (situational)', !buildIds().includes('build:convo_mend'));
  Game.state.village.health[vid] = 40;
  talk();
  T.ok('caregiver, wounded villager: mend offered', buildIds().includes('build:convo_mend'), buildIds().join(','));
  Game.convoTurn(vid, 'build:convo_mend');
  T.ok('mend: their health +15', Game.state.village.health[vid] === 55, String(Game.state.village.health[vid]));

  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
