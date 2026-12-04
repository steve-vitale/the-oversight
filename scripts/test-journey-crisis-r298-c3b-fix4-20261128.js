#!/usr/bin/env node
// test-journey-crisis-r298-c3b-fix4-20261128.js — PROOF
// (journey-crisis r298, C3b FIX 4 coverage for the r287 NO-GO).
//
// THE WILD FAILURE (r287 panel, seed 14600 d32/d33, Alba Lindqvist): a
// broken forage_help favor — "You said you'd help with the pantry run.
// ...It's handled now, not by you. Forget it." — and the conversation
// claimed it settled THREE ways in two sittings while the recap said
// the debt was still owed:
//   (a) dlg:cant served "No — that one's settled. I just like saying it
//       out loud." (d32) and "They file it away — settled, and counted."
//       (d33) — the deflectBeat's settled pool, fired because the need
//       was resolved without the player (convoFavorNeedLive false), so
//       the r240 guard's settled pool fired. Handled-without-you is not
//       settled-between-us.
//   (b) the silence-ending closer declared "Good — what's been
//       happening, settled." (d33) — the closed thread was `lately`,
//       label "what's been happening", so the r263/r278 favor gate
//       (which only runs when lc.tid === 'want') never saw the broken
//       favor the sitting was about.
//   (c) the recap reads the thread label, not the favor state — "Still
//       on that debt." happened to be right for a broken favor, but the
//       same line would serve after a real settlement.
//
// AFTER (the fix): (a) a broken favor NEVER serves the settled deflect
// pool — it falls through to the unpaid pool, which agrees with the
// recap. (b) the sitting-favor anchor applies whatever the closed
// thread's tid — when the sitting's want carries an unsettled favor, no
// "settled" closer is spoken in this sitting. (c) when the recap's last
// thread is the sitting's favor want, the line reads the favor state —
// settled favors recap as settled.
//
// FIXTURE: modeled on test-journey-crisis-r263-settled-closer-favor-
// 20261122.js + test-journey-crisis-r176-repay-deflect.js (same
// harness, same planters). A broken forage_help ledger favor with the
// need RESOLVED (pantry stuffed rich, so convoFavorNeedLive is false —
// the Alba shape: "handled now, not by you"). Parts A/B/C are the
// fail-before/pass-after cores. Exits nonzero on failure.
'use strict';
const { loadGame, setupGame } = require('./sim-harness');

let fails = 0;
function check(id, ok, detail) {
  console.log(`  [${ok ? 'OK' : 'FAIL'}] ${id}${detail ? ' — ' + detail : ''}`);
  if (!ok) fails++;
}

const BEAT = '"You said you\'d help with the pantry run. It\'s handled now, not by you. Forget it."';
const SETTLED_CLAIMS = /that one's settled|settled, and counted|It's done now|settled\. Feels better/;
const UNPAID_POOL = ['Debts unpaid just sit there', 'The debt stays on their face', 'unpaid, and counted'];

async function freshGame(seed) {
  const { Game } = await loadGame({ seed, mode: 'test-c3b-fix4-r298' });
  await setupGame(Game);
  const v = Game.state.village;
  const living = (v.roster || []).filter(id => String(id) !== String(Game.villagerId) && !((Game.getPerson(id) || {}).dead));
  return { Game, living };
}

function stageConvo(Game, living) {
  for (const id of living) {
    try {
      const r = Game.startConvo(id);
      const c = Game.convoGet(id);
      if (c && c.count != null) return { vid: id, open: r, c };
      try { Game.endConvo(id, 'done'); } catch (e) {}
    } catch (e) { /* try the next villager */ }
  }
  return null;
}

// Broken forage_help, need resolved without the player: stuff the pantry
// rich (pantryPer far above the forage_help gate) so convoFavorNeedLive
// is false — the Alba shape.
function plantBrokenPantryFavor(Game, vid) {
  const v = Game.state.village;
  v.favorLedger = v.favorLedger || {};
  v.pantry = v.pantry || [];
  v.pantry.push({ itemId: 'test-feast-stock', name: 'test feast stock', kcalEach: 100000, units: 1 });
  const f = { id: 'favor-' + vid + '-test', vid, kind: 'forage_help', state: 'broken', short: 'the pantry run' };
  v.favorLedger[vid] = f;
  return f;
}

// Plant a closed thread under `tid`/`label` with a real beat, so
// convoCloseLine has a lastClosed to judge.
function plantClosedThread(Game, vid, c, tid, label) {
  Game.convoThreadOpen(vid, tid, label, 'the sitting circled back to it', BEAT);
  Game.convoNoteTopic(vid, tid, label);
  c.threadLog = c.threadLog || [];
  c.threadLog.push({ thread: tid, snippet: BEAT });
}

// Start a convo with a villager who surfaces the repay want for the
// planted broken favor (the favor must exist BEFORE startConvo — the
// want is selected at open). Tries each living villager in turn.
function stageRepay(Game, living, favorState) {
  for (const id of living) {
    const favor = plantBrokenPantryFavor(Game, id);
    if (favorState === 'fulfilled') favor.state = 'fulfilled';
    try {
      const r = Game.startConvo(id);
      const c = Game.convoGet(id);
      if (c && c.count != null && c.want && c.want.id === 'repay' &&
          c.want.favor && c.want.favor.kind === 'forage_help') {
        return { vid: id, c, favor: c.want.favor };
      }
      try { Game.endConvo(id, 'done'); } catch (e) {}
    } catch (e) { /* try the next villager */ }
  }
  return null;
}

(async () => {
  // --- Part A (fix a): broken favor + need resolved -> dlg:cant serves
  // the UNPAID pool, never a "settled" claim. Full path (convoTurn).
  {
    const { Game, living } = await freshGame(6201);
    check('A setup: living villagers exist', living.length > 0, 'living=' + living.length);
    const st = stageRepay(Game, living, 'broken');
    check('A staged: a repay conversation started', !!st, st ? 'vid=' + st.vid : 'none staged');
    if (st) {
      const favor = st.favor;
      check('A staged: the pantry need is NOT live (handled without the player)',
        Game.convoFavorNeedLive(favor) === false, 'live=' + Game.convoFavorNeedLive(favor));
      check('A staged: the surfaced favor is the planted one (engine flipped broken->acknowledged at the opener)',
        Game.convoGetFavor(st.vid) === favor && favor.state === 'acknowledged', 'state=' + (Game.convoGetFavor(st.vid) || {}).state);
      const choices = Game.convoChoices(st.vid) || [];
      check('A staged: dlg:cant is offered', choices.some(x => x.id === 'dlg:cant'), 'choices=' + choices.map(x => x.id).join(','));
      const res = Game.convoTurn(st.vid, 'dlg:cant');
      const line = (res && res.line) || null;
      check('A1 broken favor + need resolved: dlg:cant claims nothing settled',
        !!line && !SETTLED_CLAIMS.test(line), 'line=' + JSON.stringify(line));
      check('A2 broken favor + need resolved: dlg:cant serves the unpaid pool',
        !!line && UNPAID_POOL.some(p => line.includes(p)), 'line=' + JSON.stringify(line));
      Game.endConvo(st.vid, 'done');
    }
  }

  // --- Part A2 (fix a, control): the SAME shape with the favor fulfilled
  // -> the settled pool still serves (the fix only excludes broken).
  {
    const { Game, living } = await freshGame(6202);
    const st = stageRepay(Game, living, 'fulfilled');
    check('A2 staged: a repay conversation started', !!st, st ? 'vid=' + st.vid : 'none staged');
    if (st) {
      const w = Game.convoGet(st.vid).want;
      check('A2 staged: the sitting want is the repay of that favor',
        w && w.id === 'repay', 'want=' + JSON.stringify(w && w.id));
      // Direct def call (the r176 case-2 pattern): the want may not
      // re-select for a fulfilled favor mid-sitting; the def is the unit.
      const line = w.def.deflectBeat.call(Game, st.vid);
      check('A2 fulfilled favor: dlg:cant still serves the settled pool',
        !!line && SETTLED_CLAIMS.test(line), 'line=' + JSON.stringify(line));
      Game.endConvo(st.vid, 'done');
    }
  }

  // --- Part B (fix b): the d33 shape — favor-carrying repay sitting,
  // closed thread `lately` ("what's been happening"), broken favor ->
  // the closer must be WITHHELD.
  {
    const { Game, living } = await freshGame(6203);
    const st = stageConvo(Game, living);
    check('B staged: a conversation started', !!st, st ? 'vid=' + st.vid : 'none staged');
    if (st) {
      const favor = plantBrokenPantryFavor(Game, st.vid);
      st.c.want = { id: 'repay', favor }; // the sitting IS the favor's repay
      plantClosedThread(Game, st.vid, st.c, 'lately', "what's been happening");
      const line = Game.convoCloseLine(st.vid);
      check('B1 broken favor + repay sitting + lately thread: no "settled" closer is served', line === null, 'line=' + JSON.stringify(line));
      Game.endConvo(st.vid, 'done');
    }
  }

  // --- Part B2 (fix b, control): the SAME shape with the favor fulfilled
  // -> the closer fires, naming what's been happening.
  {
    const { Game, living } = await freshGame(6204);
    const st = stageConvo(Game, living);
    check('B2 staged: a conversation started', !!st, st ? 'vid=' + st.vid : 'none staged');
    if (st) {
      const favor = plantBrokenPantryFavor(Game, st.vid);
      favor.state = 'fulfilled';
      st.c.want = { id: 'repay', favor };
      plantClosedThread(Game, st.vid, st.c, 'lately', "what's been happening");
      const line = Game.convoCloseLine(st.vid);
      check('B2 fulfilled favor: the settled closer fires for the lately thread',
        typeof line === 'string' && /what's been happening, settled/.test(line), 'line=' + JSON.stringify(line));
      Game.endConvo(st.vid, 'done');
    }
  }

  // --- Part B3 (r201 anchor guard): a favorless sitting (a visit, no
  // favor) while the ledger holds a broken pantry favor, thread `lately`
  // -> the visit thread still settles; the pending favor blocks nothing.
  {
    const { Game, living } = await freshGame(6205);
    const st = stageConvo(Game, living);
    check('B3 staged: a conversation started', !!st, st ? 'vid=' + st.vid : 'none staged');
    if (st) {
      plantBrokenPantryFavor(Game, st.vid);
      st.c.want = { id: 'just_company' }; // favorless want
      plantClosedThread(Game, st.vid, st.c, 'lately', "what's been happening");
      const line = Game.convoCloseLine(st.vid);
      check('B3 unrelated want thread settles despite the pending broken favor',
        typeof line === 'string' && /what's been happening, settled/.test(line), 'line=' + JSON.stringify(line));
      Game.endConvo(st.vid, 'done');
    }
  }

  // --- Part C (fix c): the recap reads the favor state. Last thread
  // 'want', two beats (so the "Still on" form serves), repay sitting.
  {
    const { Game, living } = await freshGame(6206);
    const st = stageConvo(Game, living);
    check('C staged: a conversation started', !!st, st ? 'vid=' + st.vid : 'none staged');
    if (st) {
      const favor = plantBrokenPantryFavor(Game, st.vid);
      st.c.want = { id: 'repay', favor };
      st.c.threadLog = [
        { thread: 'want', snippet: BEAT },
        { thread: 'want', snippet: BEAT },
      ];
      const line = Game.convoRecapLine(st.vid);
      check('C1 broken favor: the recap says still on that debt',
        typeof line === 'string' && /Still on that debt/.test(line), 'line=' + JSON.stringify(line));
      Game.endConvo(st.vid, 'done');
    }
  }

  // --- Part C2 (fix c, control): the SAME shape with the favor fulfilled
  // -> the recap says settled, never "still on that debt".
  {
    const { Game, living } = await freshGame(6207);
    const st = stageConvo(Game, living);
    check('C2 staged: a conversation started', !!st, st ? 'vid=' + st.vid : 'none staged');
    if (st) {
      const favor = plantBrokenPantryFavor(Game, st.vid);
      favor.state = 'fulfilled';
      st.c.want = { id: 'repay', favor };
      st.c.threadLog = [
        { thread: 'want', snippet: BEAT },
        { thread: 'want', snippet: BEAT },
      ];
      const line = Game.convoRecapLine(st.vid);
      check('C2 fulfilled favor: the recap says settled, not still-owed',
        typeof line === 'string' && /settled now/.test(line) && !/Still on that debt/.test(line), 'line=' + JSON.stringify(line));
      Game.endConvo(st.vid, 'done');
    }
  }

  console.log(`\n${fails === 0 ? 'PASS' : 'FAIL'}: ${fails} failed`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error('TEST-ERROR', e && e.stack || e); process.exit(1); });
