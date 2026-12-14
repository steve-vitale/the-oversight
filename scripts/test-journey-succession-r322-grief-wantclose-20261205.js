// Proof: journey-succession r322 — no warm want-close while grief is live.
//
// r322 panel (fresh band 118301-118308, prereg Q2): the curious want's
// engaged closeLine — "Good talk. I feel like I know you a little better
// now." (convo-wants.js) — served in grief-live sittings minutes after
// mourning lines named the dead (pilot alone: 11 of 24 grief-live
// sittings; e.g. seed 118303 Priya d48, "Since Moshe died... I keep
// expecting to see Moshe at the fire" -> warm want-close). This is the
// r306 smiling-closer defect one beat earlier: r306 gated the mood
// goodbye, r308/r316 arbitrated the farewell stack, but the want-close
// itself never learned to read grief. Filed as r306 blank (2), where it
// was descriptive (16 grief-live servings); binding this run.
//
// Fix: gate the curious engaged closeLine on live grief (same read as
// r306 convoMoodGoodbye, extracted as Game.convoGriefLive in
// convo-mood.js: speaker npcMood grieving OR fresh person death <=3d,
// the mourning block's own fresh-corpse read) — quiet parting instead.
// Non-engaged resolutions and non-grief sittings unchanged.
//
// Cases (each in its own process; never two harnesses in one process):
//   grief-wantclose   grief live + fresh corpse + curious engaged:
//                     FIXED quiet parting, no warm line. UNFIXED warm (RED).
//   fresh-death-only  grief counter 0 but person death 2d ago + curious
//                     engaged: FIXED quiet. UNFIXED warm (RED).
//   no-grief-warm     no grief, no fresh death, curious engaged: warm
//                     line served on BOTH tips — unchanged.
//   grief-unresolved  grief live + curious unresolved: null close on
//                     both tips — only the engaged warmth is gated.
//   grief-endconvo    integration: grief live, curious engaged sitting
//                     ended via endConvo; transcript carries no warm
//                     want-close. UNFIXED warm in transcript (RED).
//
// Staging: startConvo across the roster until the engine itself selects
// the curious want (real selection, no fabricated def), then set the
// resolution the driver reaches by answering the question: engaged.
//
// Usage: node scripts/test-journey-succession-r322-grief-wantclose-20261205.js [case]
'use strict';
const { execFileSync } = require('child_process');
const CASE = process.argv[2] || 'all';
const CASES = ['grief-wantclose', 'fresh-death-only', 'no-grief-warm', 'grief-unresolved', 'grief-endconvo'];
const SEED = { 'grief-wantclose': 3221, 'fresh-death-only': 3222, 'no-grief-warm': 3223,
               'grief-unresolved': 3224, 'grief-endconvo': 3225 };
const WARM = 'Good talk. I feel like I know you a little better now.';

async function runCase(mode) {
  const { loadGame, setupGame } = require('./sim-harness.js');
  const { Game } = await loadGame({ seed: SEED[mode], mode: 'succession-r322-grief-wantclose-proof', fullTelemetry: true });
  await setupGame(Game);
  const v = Game.state.village || {};
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  v.trust = v.trust || {};
  for (const id of roster) v.trust[id] = 90;
  Game.state.scholar.day = 44;
  const results = [];
  function ok(label, cond, detail) { results.push([label, !!cond, String(detail == null ? '' : detail)]); }
  ok(mode + ': roster has >= 3 villagers', roster.length >= 3, 'roster=' + roster.length);
  if (roster.length < 3) { console.log('FAIL roster too small'); process.exit(1); }
  const deadVid = roster[roster.length - 1];

  function stageFreshCorpse(dayDied) {
    const rc = ((v.rosterChars || {})[deadVid]) || {};
    Game.state.corpses = [{ villagerId: deadVid, name: rc.name || 'Someone', kind: 'person', dayDied, witnesses: [] }];
  }
  // Real want selection: open sittings until the engine picks curious.
  function stageCurious(resolution) {
    for (const vid of roster) {
      if (vid === deadVid && Game.state.corpses && Game.state.corpses.length) continue;
      try { Game.startConvo(vid); } catch (e) { continue; }
      const c = Game.convoGet(vid);
      if (c && c.want && c.want.id === 'curious') {
        c.want.stage = 2;
        c.want.resolution = resolution;
        return vid;
      }
      try { Game.endConvo(vid, 'done'); } catch (e) {}
    }
    return null;
  }

  if (mode === 'grief-wantclose' || mode === 'fresh-death-only') {
    v.grief = mode === 'grief-wantclose' ? 1 : 0;
    stageFreshCorpse(42); // died 2d ago
    const speaker = stageCurious('engaged');
    ok(mode + ': curious want staged by engine selection', !!speaker, 'speaker=' + speaker);
    if (speaker) {
      if (mode === 'grief-wantclose') {
        ok(mode + ': speaker npcMood grieving', Game.npcMood(speaker) === 'grieving', Game.npcMood(speaker));
      }
      const line = Game.convoWantCloseLine(speaker);
      ok(mode + ': no warm want-close while grief live', !(line || '').includes(WARM), JSON.stringify(line));
      ok(mode + ': quiet parting served (non-null)', !!line, JSON.stringify(line));
    }
  } else if (mode === 'no-grief-warm') {
    v.grief = 0; Game.state.corpses = [];
    const speaker = stageCurious('engaged');
    ok(mode + ': curious want staged by engine selection', !!speaker, 'speaker=' + speaker);
    if (speaker) {
      const line = Game.convoWantCloseLine(speaker);
      ok(mode + ': warm want-close still served without grief', (line || '').includes(WARM), JSON.stringify(line));
    }
  } else if (mode === 'grief-unresolved') {
    v.grief = 1; stageFreshCorpse(42);
    const speaker = stageCurious('unresolved');
    ok(mode + ': curious want staged by engine selection', !!speaker, 'speaker=' + speaker);
    if (speaker) {
      const line = Game.convoWantCloseLine(speaker);
      ok(mode + ': unresolved close stays null under grief', line == null, JSON.stringify(line));
    }
  } else if (mode === 'grief-endconvo') {
    v.grief = 1; stageFreshCorpse(42);
    const speaker = stageCurious('engaged');
    ok(mode + ': curious want staged by engine selection', !!speaker, 'speaker=' + speaker);
    if (speaker) {
      const c = Game.convoGet(speaker);
      c.mood = 2; c.exchanges = 3; c.substantive = true;
      const res = Game.endConvo(speaker, 'done');
      const tr = (res && res.transcript) || (Game.convoGet(speaker) || {}).transcript || [];
      const texts = tr.map(e => String((e && e.text) || '')).join('\n');
      ok(mode + ': endConvo transcript has no warm want-close', !texts.includes(WARM),
         texts.split('\n').slice(-4).join(' | '));
    }
  }

  let fails = 0;
  for (const [label, pass, detail] of results) {
    console.log((pass ? 'PASS' : 'FAIL') + ' ' + label + (detail ? ' — ' + detail : ''));
    if (!pass) fails++;
  }
  console.log(mode.toUpperCase() + ' ' + (fails === 0 ? 'PASS' : 'FAIL') + ' (' + (results.length - fails) + '/' + results.length + ')');
  process.exit(fails === 0 ? 0 : 1);
}
if (CASE === 'all') {
  let fails = 0;
  for (const name of CASES) {
    try { execFileSync(process.execPath, [__filename, name], { stdio: 'inherit' }); }
    catch (e) { fails++; }
  }
  console.log('ALL ' + (fails === 0 ? 'PASS' : 'FAIL') + ' (' + (CASES.length - fails) + '/' + CASES.length + ' cases)');
  process.exit(fails === 0 ? 0 : 1);
} else {
  runCase(CASE).catch(e => { console.error(e && e.stack || e); process.exit(1); });
}
