#!/usr/bin/env node
// test-landing-r301-winddown-favor-20261204.js — PROOF (journey-landing r301):
// A favor stated on the winddown turn is buried by the goodbye.
//
// WILD (r301 panel, seed 1435 day 10, Yeliz): ask_favor sitting, budget
// spent, goodbye queued and spurned once. The player finally presses
// [dlg:help] "What do you need?" — the favor surfaces ("The pantry's
// nearly bare. Forage with me tomorrow? I know the ridge above the
// creek.", want stage 0->2) — but the returned line is the unilateral
// winddown goodbye ("Alright. Catch you later.") and the menu narrows
// to [leave]/[joke]. Commit is never offered; resolution records
// 'stated'. The one functional favor orphan in the band (people check
// 1/25), and the band's only commit-offer residual (1/23).
//
// ROOT CAUSE: convoMaybeWinddown's spurn rule (queued goodbye + second
// non-continuer beat = goodbye lands unilaterally) replaces the whole
// turn result. When that turn is the one that states the favor, the
// goodbye chops the ask before the player can answer it. A queued
// question already gates the winddown (heldAsk: "a queued question
// gets asked before the goodbye"); a stated favor is the same shape —
// a question asked, awaiting its answer.
//
// FIX (conversation.js convoMaybeWinddown): while an ask_favor want is
// stated (stage >= 2) with a live favor, the unilateral goodbye does
// not fire and the spurn count resets — the goodbye stays queued, the
// player may still take it via the continuer or leave, but the engine
// does not chop the ask. Once the favor is answered (commit/cant) or
// settles, winddown enforcement resumes unchanged.
//
// FIXTURE: r297 staging (sick needs -> ask_favor selectable, opener
// with live favor attached), then the Yeliz state: budget spent,
// goodbye queued, spurns=1, press dlg:help. RED on old code: goodbye
// line returned, no commit choice, windingDown armed. GREEN: favor
// line returned, commit offered, goodbye still queued not fired.
// Guards: (B) no stated favor -> spurn rule still fires the goodbye;
// (C) after commit answers the favor, winddown enforcement resumes.
// Usage: node scripts/test-landing-r301-winddown-favor-20261204.js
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
  const { Game } = await loadGame({ seed, mode: 'test-winddown-favor-r301' });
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

// The Yeliz state: budget spent, goodbye queued, spurned once.
function armWinddown(Game, vid) {
  const c = Game.convoGet(vid);
  c.exchanges = Math.max(c.exchanges || 0, c.budget || 4);
  c.winddownQueued = true;
  c.winddownSpurns = 1;
  c.heldBeats = (c.heldBeats || []).filter(h => h && !h.winddown);
  c.heldBeats.push({ text: '"Alright. Catch you later."', winddown: true });
  return c;
}

(async () => {
  // --- Part A (core, fail-before/pass-after): dlg:help states the
  // favor on the spurn turn -> favor line + commit choice survive.
  {
    const { Game, living } = await freshGame(5014);
    plantSickNeeds(Game, living);
    const st = stageAskFavor(Game, living, new Set());
    check('A staged: ask_favor sitting, live favor', !!st, st ? 'vid=' + st.vid : 'none staged');
    if (st) {
      armWinddown(Game, st.vid);
      const r = Game.convoTurn(st.vid, 'dlg:help');
      const c = Game.convoGet(st.vid);
      const ids = ((r && r.choices) || []).map(x => String(x.id));
      console.log('  A line:', JSON.stringify((r && r.line) || ''));
      console.log('  A choices:', JSON.stringify(ids), 'stage:', c.want && c.want.stage, 'windingDown:', !!c.windingDown);
      check('A1 favor stated (stage >= 2)', (c.want.stage || 0) >= 2, 'stage=' + (c.want && c.want.stage));
      check('A2 returned line is NOT the goodbye', !/Catch you later/.test(String((r && r.line) || '')), 'line=' + JSON.stringify((r && r.line) || ''));
      check('A3 commit choice offered after the ask', ids.includes('dlg:commit'), 'choices=' + JSON.stringify(ids));
      check('A4 goodbye not fired (windingDown unarmed)', !c.windingDown, 'windingDown=' + !!c.windingDown);
      check('A5 goodbye still queued (not lost)', !!c.winddownQueued && (c.heldBeats || []).some(h => h && h.winddown),
        'queued=' + !!c.winddownQueued);
      Game.endConvo(st.vid, 'done');
    }
  }

  // --- Part B (guard): no stated favor -> spurn rule still fires.
  {
    const { Game, living } = await freshGame(5015);
    plantSickNeeds(Game, living);
    const st = stageAskFavor(Game, living, new Set());
    check('B staged: ask_favor sitting', !!st, st ? 'vid=' + st.vid : 'none staged');
    if (st) {
      const c = armWinddown(Game, st.vid);
      // Favor settled before the ask: nothing awaiting an answer.
      c.want.favor.state = 'moot';
      const wd = Game.convoMaybeWinddown(st.vid);
      check('B1 spurn goodbye still fires with no live ask', !!wd && !!Game.convoGet(st.vid).windingDown,
        'wd=' + !!wd + ' windingDown=' + !!Game.convoGet(st.vid).windingDown);
      Game.endConvo(st.vid, 'done');
    }
  }

  // --- Part C (guard): after the favor is answered, enforcement
  // resumes — the next spurn pair lands the goodbye.
  {
    const { Game, living } = await freshGame(5016);
    plantSickNeeds(Game, living);
    const st = stageAskFavor(Game, living, new Set());
    check('C staged: ask_favor sitting', !!st, st ? 'vid=' + st.vid : 'none staged');
    if (st) {
      armWinddown(Game, st.vid);
      Game.convoTurn(st.vid, 'dlg:help');
      const rc = Game.convoTurn(st.vid, 'dlg:commit');
      const c = Game.convoGet(st.vid);
      console.log('  C commit line:', JSON.stringify((rc && rc.line) || ''), 'resolution:', c.want && c.want.resolution);
      check('C1 commit answered (promised or stated)', ['promised', 'stated'].includes(c.want && c.want.resolution),
        'resolution=' + JSON.stringify(c.want && c.want.resolution));
      // More non-continuer beats: spurn rule must land the goodbye
      // or end the sitting — it must not be blocked forever.
      // r305: the answered favor gets one held beat (answer guard), so
      // enforcement may take one extra spurn pair to land.
      let wd = Game.convoMaybeWinddown(st.vid);
      if (!wd) wd = Game.convoMaybeWinddown(st.vid);
      if (!wd) wd = Game.convoMaybeWinddown(st.vid);
      if (!wd) wd = Game.convoMaybeWinddown(st.vid);
      const c2 = Game.convoGet(st.vid);
      check('C2 winddown enforcement resumes after answer', !!wd || !!(c2 && (c2.windingDown || !c2.active)),
        'wd=' + !!wd + ' windingDown=' + !!(c2 && c2.windingDown) + ' active=' + !!(c2 && c2.active));
      try { Game.endConvo(st.vid, 'done'); } catch (e) {}
    }
  }

  console.log(`\n${fails === 0 ? 'PASS' : 'FAIL'}: ${fails} failed`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error('TEST-ERROR', e && e.stack || e); process.exit(1); });
