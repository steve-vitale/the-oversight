// Proof: journey-succession r306 — no smiling closer while grief is live.
//
// r306 panel (fresh band 118101-118108, prereg Q2): warm mood-goodbye
// pool served in every driven sitting, including grief-live ones
// (d+3 after the bearer death, WIT sittings 0-1d after a witnessed
// death): "They're smiling as you go. \"Come back anytime.\"" /
// "\"This was good.\" They mean it." right after mourning lines naming
// the dead. Root cause: convoMoodGoodbye (convo-mood.js) reads only the
// conversation mood band — no grief check. The exit pool in endConvo
// already keys grieving/scared; the mood goodbye never learned to.
//
// Fix: gate the warm/plain mood-goodbye pools on live grief (speaker
// npcMood grieving / village grief > 0 / fresh person death <=3d, the
// mourning block's own fresh-corpse read) — quiet parting instead.
// Tense/cool partings already read quiet; unchanged.
//
// Cases (each in its own process; never two harnesses in one process):
//   grief-warm       grief live + fresh corpse + warm band: FIXED quiet
//                    parting, no smiling pool. UNFIXED smiling (RED).
//   fresh-death-only grief counter 0 but person death 2d ago + warm:
//                    FIXED quiet. UNFIXED smiling (RED).
//   grief-plain      grief live + friendly band: FIXED quiet, no plain
//                    pool ("See you around" etc). UNFIXED plain (RED).
//   no-grief-warm    no grief, no fresh death, warm: smiling pool
//                    served on BOTH tips — warm goodbye unchanged.
//   grief-cold       grief live + tense band: cold parting on both
//                    tips — already-quiet path unchanged.
//   grief-endconvo   integration: grief live, warm sitting ended via
//                    endConvo; transcript carries no smiling closer.
//
// Usage: node scripts/test-journey-succession-r306-grief-goodbye-20261204.js [case]
'use strict';
const { execFileSync } = require('child_process');
const CASE = process.argv[2] || 'all';
const CASES = ['grief-warm', 'fresh-death-only', 'grief-plain', 'no-grief-warm', 'grief-cold', 'grief-endconvo'];
const SEED = { 'grief-warm': 3061, 'fresh-death-only': 3062, 'grief-plain': 3063,
               'no-grief-warm': 3064, 'grief-cold': 3065, 'grief-endconvo': 3066 };
const SMILING = ['Come back anytime', 'This was good', 'smiling as you go'];
const PLAIN = ['"See you around."', '"Take care out there."', '"Same time tomorrow, maybe."'];
const hasAny = (s, pool) => pool.some(p => String(s || '').includes(p));

async function runCase(mode) {
  const { loadGame, setupGame } = require('./sim-harness.js');
  const { Game } = await loadGame({ seed: SEED[mode], mode: 'succession-r306-grief-goodbye-proof', fullTelemetry: true });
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
  const speaker = roster[0];
  const deadVid = roster[1];

  function stageFreshCorpse(dayDied) {
    const rc = ((v.rosterChars || {})[deadVid]) || {};
    Game.state.corpses = [{ villagerId: deadVid, name: rc.name || 'Someone', kind: 'person', dayDied, witnesses: [] }];
  }
  function goodbyeAt(mood) {
    Game.startConvo(speaker);
    const c = Game.convoGet(speaker);
    c.mood = mood;
    const lines = [];
    for (let i = 0; i < 4; i++) lines.push(Game.convoMoodGoodbye(speaker));
    return lines;
  }

  if (mode === 'grief-warm') {
    v.grief = 1; stageFreshCorpse(42);
    ok(mode + ': speaker npcMood grieving', Game.npcMood(speaker) === 'grieving', Game.npcMood(speaker));
    const lines = goodbyeAt(2);
    ok(mode + ': warm band held', Game.convoMoodBand(speaker) === 'warm', Game.convoMoodBand(speaker));
    ok(mode + ': no smiling closer in 4 draws', !lines.some(l => hasAny(l, SMILING)), JSON.stringify(lines));
    ok(mode + ': quiet parting served (non-null)', lines.every(l => !!l), JSON.stringify(lines));
  } else if (mode === 'fresh-death-only') {
    v.grief = 0; stageFreshCorpse(42); // died 2d ago, grief counter already spent
    const lines = goodbyeAt(2);
    ok(mode + ': no smiling closer in 4 draws', !lines.some(l => hasAny(l, SMILING)), JSON.stringify(lines));
    ok(mode + ': quiet parting served (non-null)', lines.every(l => !!l), JSON.stringify(lines));
  } else if (mode === 'grief-plain') {
    v.grief = 1; stageFreshCorpse(43);
    const lines = goodbyeAt(1); // friendly band -> plain pool unfixed
    ok(mode + ': friendly band held', Game.convoMoodBand(speaker) === 'friendly', Game.convoMoodBand(speaker));
    ok(mode + ': no plain-pool closer in 4 draws', !lines.some(l => hasAny(l, PLAIN)), JSON.stringify(lines));
    ok(mode + ': no smiling closer in 4 draws', !lines.some(l => hasAny(l, SMILING)), JSON.stringify(lines));
    ok(mode + ': quiet parting served (non-null)', lines.every(l => !!l), JSON.stringify(lines));
  } else if (mode === 'no-grief-warm') {
    v.grief = 0; Game.state.corpses = [];
    const lines = goodbyeAt(2);
    ok(mode + ': smiling warm pool still served', lines.some(l => hasAny(l, SMILING)), JSON.stringify(lines));
  } else if (mode === 'grief-cold') {
    v.grief = 1; stageFreshCorpse(42);
    const lines = goodbyeAt(-2);
    ok(mode + ': tense band held', Game.convoMoodBand(speaker) === 'tense', Game.convoMoodBand(speaker));
    ok(mode + ': cold parting unchanged, no smiling', lines.every(l => !!l) && !lines.some(l => hasAny(l, SMILING)), JSON.stringify(lines));
  } else if (mode === 'grief-endconvo') {
    v.grief = 1; stageFreshCorpse(42);
    Game.startConvo(speaker);
    const c = Game.convoGet(speaker);
    c.mood = 2; c.exchanges = 3; c.substantive = true;
    const res = Game.endConvo(speaker, 'done');
    const tr = (res && res.transcript) || (Game.convoGet(speaker) || {}).transcript || [];
    const texts = tr.map(e => String((e && e.text) || '')).join('\n');
    ok(mode + ': endConvo transcript has no smiling closer', !hasAny(texts, SMILING), texts.split('\n').slice(-4).join(' | '));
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
