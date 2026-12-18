#!/usr/bin/env node
// test-dawn-materialize-honesty.js — OVE-36 Candidate A
//
// Seeded conflict fixture (same as probe-dawn-pick-conflict-20261108):
// explorer + win-plan gear_hold. Proves live objective kind matches the dawn
// commitment after aimed override, narration fields read the commit chore,
// and a failing control (align stripped) restores materialize≠commit.
//
// 2026-11-14 (decision core): the scorer now picks among every candidate
// by utility, so the fixture no longer pins which candidate wins. It checks
// the invariant itself — whatever is committed is what the live objective
// does — over many picks, plus the gear_hold case with gear means removed.
//
// Usage: node scripts/test-dawn-materialize-honesty.js
// Exit 0 = pass, 1 = fail, 2 = setup skip. No repo writes.
'use strict';
const path = require('path');
const REPO = path.join(__dirname, '..');
const { loadGame, setupGame } = require(path.join(REPO, 'scripts', 'sim-harness'));

const SEED = 20261108;

function out(o) { console.log(JSON.stringify(o)); }
function fail(msg, extra) {
  out(Object.assign({ pass: false, fail: msg }, extra || {}));
  process.exit(1);
}

function livingIds(Game) {
  const me = Game.villagerId;
  const roster = (((Game.state || {}).village || {}).roster || []).filter(function (id) {
    return id && id !== me;
  });
  const outIds = [];
  for (let i = 0; i < roster.length; i++) {
    const id = roster[i];
    let dead = false;
    try {
      const p = Game.getPerson ? Game.getPerson(id) : (Game.vpOf ? Game.vpOf(id) : null);
      if (p && p.dead) dead = true;
    } catch (e) {}
    if (!dead) outIds.push(id);
  }
  return outIds;
}

function forceExplorer(Game, vid) {
  try {
    const a = Game.agencyState();
    a.profiles = a.profiles || {};
    a.profiles[vid] = 'explorer';
  } catch (e) {}
}

function forceWinPlanGear(Game, vid) {
  const v = Game.state.village;
  v.winPlan = v.winPlan || {};
  v.winPlan[vid] = {
    stage: 'gear',
    target: 'fixture_beast',
    node: { nx: (v.px ?? 4) + 2, ny: (v.py ?? 4) },
    party: null,
    sinceDay: ((Game.state.scholar || {}).day || 0),
  };
  try {
    const p = Game.getPerson ? Game.getPerson(vid) : null;
    if (p) {
      p.equipped = {};
      if (Array.isArray(p.items)) {
        const items = (Game.data && Game.data.items) || [];
        const defs = {};
        for (let j = 0; j < items.length; j++) if (items[j]) defs[items[j].id] = items[j];
        p.items = p.items.filter(function (it) {
          const iid = it && (it.itemId || it.id || it);
          const def = defs[iid];
          if (!def) return true;
          if (def.weapon) return false;
          if (def.armor) return false;
          return true;
        });
      }
    }
  } catch (e) {}
}

function prepConflict(Game) {
  const v = Game.state.village;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  Game.map.px = hx; Game.map.py = hy;
  try { Game.stockPantry(2500, 'probe'); } catch (e) {}
  v.water = v.water || {}; v.water.clean = 2000; v.water.dirty = 0;
  const ids = livingIds(Game);
  if (ids.length < 1) return null;
  const vid = ids[0];
  try {
    const n = Game.npcNeeds(vid);
    if (n) { n.hunger = 20; n.energy = 80; n.social = 40; n.fear = 10; }
  } catch (e) {}
  try { Game.npcSetNode(vid, hx, hy); } catch (e) {}
  try { Game.npcSetInside(vid, true); } catch (e) {}
  forceExplorer(Game, vid);
  forceWinPlanGear(Game, vid);
  return { v, hx, hy, vid };
}

// What live objective a commitment must materialize as (the honesty map).
// 2026-11-14: the dawn is one utility scorer with a weighted top-3 pick, so
// the fixture no longer forces ONE override; every pick — whichever candidate
// wins — must act out its own commitment. This map is the invariant.
function expectedKind(commit) {
  if (!commit) return null;
  const t = commit.assignTask || commit.dutyTask || null;
  if (commit.winPlanAction === 'gear_hold' || commit.winPlanAction === 'veteran_guard' ||
      commit.winPlanAction === 'party_wait' || commit.winPlanAction === 'gear_up') return 'HAVEN_CHORE';
  if (commit.kind === 'EXPEDITION') return 'EXPEDITION';
  if (commit.vbrainSrc === 'garden_keeper') return 'HAVEN_CHORE';
  if (commit.kind === 'DUTY' || commit.kind === 'ASSIGN') {
    if (t === 'forage' || t === 'wood' || t === 'stone' || t === 'deadfall' || t === 'fish') return 'FORAGE';
    if (t === 'water') return 'WATER';
    if (t === 'hunt') return 'HUNT';
    if (t === 'scout' || t === 'patrol') return 'EXPLORE';
    return 'HAVEN_CHORE';
  }
  if (commit.kind === 'PROPOSE_BOND') return commit.bondAct === 'propose' ? 'VISIT' : 'HAVEN_CHORE';
  if (commit.kind === 'RAISE_LINK') return 'HAVEN_CHORE';
  return commit.kind;
}

function livePick(Game, vid, hx, hy) {
  Game.vbrainDisableExtras = false;
  const o = Game.objOf(vid);
  o.kind = 'idle'; o.state = 'idle'; o.indoor = false; o.goal = null; o.goalLine = null;
  o.chore = null; o.purpose = null;
  try {
    const br = Game.state.village.vbrain;
    if (br && br.commit) delete br.commit[vid];
  } catch (e) {}
  Game.objPick(vid, hx, hy);
  const log = Game.vbrainLastLog(vid);
  const commit = Game.vbrainCommit(vid);
  return {
    materialize: o.kind,
    purpose: o.purpose,
    indoor: !!o.indoor,
    chore: o.chore || null,
    commitKind: commit ? commit.kind : null,
    expected: expectedKind(commit),
    winPlanAction: commit ? commit.winPlanAction : null,
    override: log ? (log.override || null) : null,
    corePick: log ? (log.corePick || null) : null,
    logPick: log ? log.pick : null,
  };
}

(async () => {
  const { Game } = await loadGame({ seed: SEED, mode: 'herald', fullTelemetry: false });
  await setupGame(Game);

  if (typeof Game.vbrainScorePick !== 'function' || typeof Game.vbrainAlignObjective !== 'function' ||
      !Game.vbrainOwnsDawn || !Game.vbrainOwnsDawn()) {
    out({ skip: 'villager-brain align API missing' });
    process.exit(2);
  }

  // LEAN WINTER (2026-12-17, design change on purpose): temperate winters
  // are now lean (villagePressure.js isLeanSeason), and a lean winter turns
  // Haven to food work, so the gear hold rarely wins a winter dawn. This
  // fixture proves the brain acts out its commitment, not the season: it
  // runs outside a lean season.
  Game.isLeanSeason = () => false;
  // WORK FOOD (2026-12-17, design change on purpose): a Haven short of food
  // turns its people to food work (villager-objectives.js work_food_labour),
  // so at setup (about two days of food for twelve) every dawn is a food
  // trip. This fixture proves the brain acts out its commitment, not the
  // pantry: the stores are stocked so Haven is not short.
  try { Game.stockPantry(400000, 'fixture stores'); } catch (e) { fail('fixture: could not stock the pantry', { err: String(e && e.message || e) }); }
  if (Game.havenFoodNeed && Game.havenFoodNeed() > 0) fail('fixture: Haven still short of food', { need: Game.havenFoodNeed() });
  const prep = prepConflict(Game);
  if (!prep) { out({ skip: 'no living villagers' }); process.exit(2); }
  const { hx, hy, vid } = prep;
  // No means to gear up with (bare woodpile, empty stash, empty armory): the
  // gear-stage plan-holder's candidate is the gear_hold, not GEAR_UP.
  try {
    Game.state.village.wood = 0;
    const p = Game.getPerson(vid); if (p) p.stashed = [];
    const st = Game.stashState ? Game.stashState() : null; if (st) st.weapons = [];
  } catch (e) { fail('fixture: could not strip gear means', { err: String(e && e.message || e) }); }

  // --- Honest path: on EVERY pick the live objective acts out the commitment ---
  const PICKS = 60;
  const seen = {};
  let aimed = 0, honest = null;
  const day0 = (Game.state.scholar || {}).day || 0;
  for (let i = 0; i < PICKS; i++) {
    Game.state.scholar.day = day0 + i;
    forceWinPlanGear(Game, vid);
    const r = livePick(Game, vid, hx, hy);
    if (!r.commitKind) fail('pick left no commitment', { i, r });
    if (r.expected !== r.materialize) fail('materialize≠commit', { i, r });
    if (r.override) aimed++;
    seen[r.logPick + (r.winPlanAction ? ':' + r.winPlanAction : '')] = (seen[r.logPick + (r.winPlanAction ? ':' + r.winPlanAction : '')] || 0) + 1;
    if (r.winPlanAction === 'gear_hold') honest = r; // loop ends holding the last gear_hold commit below
  }
  if (!aimed) fail('fixture never fired an aimed (non-objective-kind) pick', { seen });
  if (!honest) fail('gear-stage plan-holder with no means never chose the gear hold in ' + PICKS + ' picks', { seen });
  // Re-pick until the live commit is the gear hold again (the control below
  // reads the commit), bounded.
  let guard = 0;
  let cur = null;
  do {
    Game.state.scholar.day = day0 + PICKS + guard;
    forceWinPlanGear(Game, vid);
    cur = livePick(Game, vid, hx, hy);
    guard++;
  } while (cur.winPlanAction !== 'gear_hold' && guard < 80);
  if (cur.winPlanAction !== 'gear_hold') fail('could not land a gear_hold commit for the control', { seen, guard });
  honest = cur;
  if (honest.commitKind !== 'HAVEN_CHORE' || honest.materialize !== 'HAVEN_CHORE') {
    fail('expected gear_hold → HAVEN_CHORE commit and objective', { honest });
  }
  if (!honest.indoor || honest.purpose !== 'chore') {
    fail('narration fields must read commit chore hold', { honest });
  }
  if (honest.chore !== 'repair') {
    fail('gear_hold commit chore should be repair', { honest });
  }
  if (!honest.corePick) fail('corePick missing from log', { honest });

  // Agency still honors the commit hold.
  const depart = Game.vbrainExecuteDepart(vid, hx, hy, false);
  if (depart !== 'hold') fail('gear_hold commit should hold at agency', { depart, honest });

  // --- Failing control: strip align on a synthetic core VISIT stub ---
  // Commit/log from the honest pick still carry win_plan:gear_hold. Without
  // align, a core-lottery VISIT objective stays VISIT (the pre-OVE-36 seam).
  // With align restored, the same stub rewrites to the commit chore.
  if (!honest.corePick || honest.corePick === honest.commitKind) {
    // Fixture historically materializes VISIT under gear_hold; if a future
    // seed lands core===commit, the control stub still proves the hook.
  }
  const realAlign = Game.vbrainAlignObjective.bind(Game);
  Game.vbrainAlignObjective = function (id, o) { return o; };
  let controlMismatch = false;
  try {
    const bare = { kind: 'VISIT', purpose: 'visit', indoor: true, state: 'indoor', partsLeft: 2, chore: null };
    Game.vbrainAlignObjective(vid, bare, hx, hy);
    if (bare.kind === 'VISIT' && Game.vbrainCommit(vid) && Game.vbrainCommit(vid).kind === 'HAVEN_CHORE') {
      controlMismatch = true;
    } else {
      fail('control (align stripped) must leave VISIT ≠ HAVEN_CHORE commit', {
        bareKind: bare.kind,
        commit: Game.vbrainCommit(vid),
      });
    }
  } finally {
    Game.vbrainAlignObjective = realAlign;
  }
  const restoredStub = { kind: 'VISIT', purpose: 'visit', indoor: true, state: 'indoor', partsLeft: 2, chore: null };
  Game.vbrainAlignObjective(vid, restoredStub, hx, hy);
  if (restoredStub.kind !== 'HAVEN_CHORE' || restoredStub.purpose !== 'chore' || restoredStub.chore !== 'repair') {
    fail('align must rewrite VISIT stub to gear_hold chore', { restoredStub });
  }

  out({
    pass: true,
    seed: SEED,
    materializeNeqCommit: 0,
    honest: {
      materialize: honest.materialize,
      commit: honest.commitKind,
      override: honest.override,
      corePick: honest.corePick,
      purpose: honest.purpose,
      chore: honest.chore,
      indoor: honest.indoor,
    },
    controlMismatch: controlMismatch,
    depart: depart,
  });
})().catch(function (e) {
  console.error(e);
  process.exit(1);
});
