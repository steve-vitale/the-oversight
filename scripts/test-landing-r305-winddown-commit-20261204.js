#!/usr/bin/env node
// test-landing-r305-winddown-commit-20261204.js — PROOF (journey-landing r305):
// A favor COMMIT answer is buried by the winddown goodbye.
//
// WILD (r305 panel, seed 1449 day 6, Necati): ask_favor sitting, budget
// spent, goodbye queued. Favor stated turn 12 ("About the pantry run —
// still need hands. Are you in?"), commit offered. Player presses
// [dlg:commit] "I'll come back to help." Necati is away from Haven, so
// the commit answer is the away refusal with its remedy ("Wait — I'm
// away from Haven... find me when I'm back") — but the returned/spoken
// line is the unilateral winddown goodbye ("Anyway — I should get
// going."), menu [leave]/[joke], resolution 'stated'. The refusal and
// its remedy appear only in TRANSCRIPT-DIFF: the player committed and
// never heard why no promise was made.
//
// ROOT CAUSE: same spurn rule as r301 (queued goodbye + second
// non-continuer beat replaces the whole turn result), one turn later.
// The r301 stated-favor guard holds the goodbye while the favor awaits
// its answer (!resolution) — but the commit handler resolves the want
// ('stated' on away refusal, 'promised' on success) BEFORE the
// winddown tail runs, so the guard no longer applies on the very turn
// that answers. The ask survives; its answer is chopped.
//
// FIX (conversation.js convoMaybeWinddown): an answered ask_favor
// (resolution stated/promised, live favor) gets one held beat — the
// unilateral goodbye does not fire on the answer turn (spurns reset,
// goodbye stays queued). A per-want marker makes it once-only: the
// next spurn pair lands the goodbye, enforcement resumes unchanged.
//
// FIXTURE: r301 staging (sick needs -> ask_favor, live favor), favor
// stated via dlg:help, THEN arm winddown (queued, spurns=1) and press
// dlg:commit — the Necati state. RED on old code: goodbye line
// returned, windingDown armed, commit answer buried. GREEN: commit
// answer line returned, windingDown unarmed, goodbye still queued.
// Guards: (B) settled favor, no answer -> goodbye still fires;
// (C) after the held answer beat, enforcement resumes (marker once).
// Usage: node scripts/test-landing-r305-winddown-commit-20261204.js
'use strict';
const { loadGame, setupGame } = require('./sim-harness');

let fails = 0;
function check(id, ok, detail) {
  console.log(`  [${ok ? 'OK' : 'FAIL'}] ${id}${detail ? ' — ' + detail : ''}`);
  if (!ok) fails++;
}

function plantSickNeeds(Game, living) {
  const v = Game.state.village;
  v.sick = v.sick || {};
  v.trust = v.trust || {};
  for (const id of living) {
    v.sick[id] = { daysLeft: 3, severity: 2, name: 'wound fever' };
    v.trust[id] = 30;
  }
}

async function freshGame(seed) {
  const { Game } = await loadGame({ seed, mode: 'test-winddown-commit-r305' });
  await setupGame(Game);
  const v = Game.state.village;
  const living = (v.roster || []).filter(id => String(id) !== String(Game.villagerId) && !((Game.getPerson(id) || {}).dead));
  return { Game, living };
}

function stageAskFavor(Game, living, used) {
  const v = Game.state.village;
  for (const id of living) {
    if (used.has(String(id))) continue;
    const sel = Game.convoSelectWant(id);
    if (!sel || sel.id !== 'ask_favor') continue;
    if (v.convoSeeds) delete v.convoSeeds[id];
    const r = Game.startConvo(id);
    const c = Game.convoGet(id);
    if (c && !c._resumedOnce && c.want && c.want.id === 'ask_favor' && (c.want.stage || 0) >= 1 && c.want.favor) {
      used.add(String(id));
      return { vid: id, favor: c.want.favor, open: r };
    }
    Game.endConvo(id, 'done');
  }
  return null;
}

// The Necati state: favor already stated, budget spent, goodbye
// queued, spurned once — the commit press is the second spurn.
function armWinddown(Game, vid) {
  const c = Game.convoGet(vid);
  c.exchanges = Math.max(c.exchanges || 0, c.budget || 4);
  c.winddownQueued = true;
  c.winddownSpurns = 1;
  c.heldBeats = (c.heldBeats || []).filter(h => h && !h.winddown);
  c.heldBeats.push({ text: '"Anyway — I should get going."', winddown: true });
  return c;
}

(async () => {
  // --- Part A (core, fail-before/pass-after): commit answer survives.
  {
    const { Game, living } = await freshGame(5017);
    plantSickNeeds(Game, living);
    const st = stageAskFavor(Game, living, new Set());
    check('A staged: ask_favor sitting, live favor', !!st, st ? 'vid=' + st.vid : 'none staged');
    if (st) {
      Game.convoTurn(st.vid, 'dlg:help'); // favor stated, stage >= 2
      const c0 = Game.convoGet(st.vid);
      check('A0 favor stated before commit', (c0.want.stage || 0) >= 2 && !c0.want.resolution,
        'stage=' + (c0.want && c0.want.stage) + ' resolution=' + JSON.stringify(c0.want && c0.want.resolution));
      armWinddown(Game, st.vid);
      const r = Game.convoTurn(st.vid, 'dlg:commit');
      const c = Game.convoGet(st.vid);
      console.log('  A line:', JSON.stringify((r && r.line) || ''), 'resolution:', c.want && c.want.resolution);
      check('A1 commit answered (promised or stated)', ['promised', 'stated'].includes(c.want && c.want.resolution),
        'resolution=' + JSON.stringify(c.want && c.want.resolution));
      check('A2 returned line is the commit answer, NOT the goodbye',
        !/I should get going/.test(String((r && r.line) || '')) && String((r && r.line) || '').length > 0,
        'line=' + JSON.stringify((r && r.line) || ''));
      check('A3 goodbye not fired (windingDown unarmed)', !c.windingDown, 'windingDown=' + !!c.windingDown);
      check('A4 goodbye still queued (not lost)', !!c.winddownQueued && (c.heldBeats || []).some(h => h && h.winddown),
        'queued=' + !!c.winddownQueued);
      // Part C in same sitting: enforcement resumes after held beat.
      let wd = Game.convoMaybeWinddown(st.vid);
      if (!wd) wd = Game.convoMaybeWinddown(st.vid);
      if (!wd) wd = Game.convoMaybeWinddown(st.vid);
      const c2 = Game.convoGet(st.vid);
      check('C1 winddown enforcement resumes after answer beat (once-only hold)',
        !!wd || !!(c2 && (c2.windingDown || !c2.active)),
        'wd=' + !!wd + ' windingDown=' + !!(c2 && c2.windingDown) + ' active=' + !!(c2 && c2.active));
      try { Game.endConvo(st.vid, 'done'); } catch (e) {}
    }
  }

  // --- Part B (guard): settled favor, no answer -> goodbye fires.
  {
    const { Game, living } = await freshGame(5018);
    plantSickNeeds(Game, living);
    const st = stageAskFavor(Game, living, new Set());
    check('B staged: ask_favor sitting', !!st, st ? 'vid=' + st.vid : 'none staged');
    if (st) {
      const c = armWinddown(Game, st.vid);
      c.want.favor.state = 'moot';
      const wd = Game.convoMaybeWinddown(st.vid);
      check('B1 spurn goodbye still fires with no live ask/answer', !!wd && !!Game.convoGet(st.vid).windingDown,
        'wd=' + !!wd + ' windingDown=' + !!Game.convoGet(st.vid).windingDown);
      Game.endConvo(st.vid, 'done');
    }
  }

  console.log(`\n${fails === 0 ? 'PASS' : 'FAIL'}: ${fails} failed`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error('TEST-ERROR', e && e.stack || e); process.exit(1); });
