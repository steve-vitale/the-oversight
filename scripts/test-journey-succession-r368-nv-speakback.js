// Proof: journey-succession r368 — NV speak_back English leak
// (r356 metric-review blank #1; Tomiris 231108 d44, comm=none:
// speak_back elder branch quoted "...What?" / "You meant." and the
// queued winddown served "Alright. Catch you later.").
// Canon (docs/CONVERSATIONS.md): "No shared language -> the
// conversation is nonverbal." speakBack built NPC reactions as
// quoted fluent English at every exposure band with no commLevel /
// interpreter / translator check, and convoMaybeWinddown queued the
// English winddown pool in a nonverbal sitting reached via verbal
// choices (speak_back/goon/silence).
// Fix: unmediated comm=none speakBack reactions render the
// correction in the NPC's tongue / gesture narration; NV winddown
// queues the gesture pool. Partial/full comm, interpreter-present,
// and translator-stage-2 sittings keep today's lines.
// Cases: nv-low, nv-mid, nv-level (no quoted English coaching;
// nv-low also winddown gesture), partial / translator2 /
// interpreter controls (quoted English coaching still served).
// Usage: node scripts/test-journey-succession-r368-nv-speakback.js [case]
'use strict';
const { execFileSync } = require('child_process');
const CASE = process.argv[2] || 'all';
const CASES = ['nv-low', 'nv-mid', 'nv-level', 'partial', 'translator2', 'interpreter'];
const SEED = { 'nv-low': 36801, 'nv-mid': 36802, 'nv-level': 36803, partial: 36804, translator2: 36805, interpreter: 36806 };
const EXP = { 'nv-low': 5, 'nv-mid': 15, 'nv-level': 30, partial: 5, translator2: 5, interpreter: 5 };
// Quoted-English coaching fragments from every speakBack branch.
const EN = ['"WAIT. Say that again!"', 'You SOUND like my grandmother',
  '"You said that BEAUTIFULLY.', '"Hm. Almost."', '"No, no — like this."',
  '"You meant."', '"...What?"', 'Say it like you mean it.', '"Good try! Again',
  'They teach you the right word', 'corrects the one word',
  'walk you through it, patient as sunrise', 'watching your mouth shape it',
  'they just wanted to watch you work for it', 'can’t leave it standing that wrong',
  "can't leave it standing that wrong"];
const NV_WINDDOWN = [
  'Their gestures slow — the conversation thinning like light at dusk.',
  'They glance toward their own thoughts; the exchange is winding down.',
  'A final shared look — you both feel the talk running its course.',
];

async function runCase(mode) {
  const { loadGame, setupGame } = require('./sim-harness.js');
  const { Game } = await loadGame({ seed: SEED[mode], mode: 'succession-r368-nv-speakback-proof', fullTelemetry: true });
  await setupGame(Game);
  const v = Game.state.village || {};
  const s = Game.state.scholar || {};
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  const results = [];
  const ok = (label, cond, detail) => results.push([label, !!cond, String(detail == null ? '' : detail)]);
  ok(mode + ': roster >= 2', roster.length >= 2, 'roster=' + roster.length);
  if (roster.length < 2) { console.log('FAIL roster too small'); process.exit(1); }
  const vid = roster[0];
  // Foreign speaker: native Italian, no English (test-speak-it-back staging).
  v.bgLangs = v.bgLangs || {};
  v.bgLangs[vid] = { native: 'italian', levels: { italian: 2 } };
  try { const p = Game.getPerson(vid); if (p) p.languages = { native: 'italian', levels: { italian: 2 } }; } catch (e) {}
  s.languages = { native: 'english', levels: { english: 2 } };
  if (mode === 'partial') s.languages.levels.italian = 1;
  s.langExposure = { italian: EXP[mode] };
  s.abilities = (s.abilities || []).filter(a => ((a && a.id) || a) !== 'translator');
  Game.state.systemArrived = true;
  if (mode === 'translator2') { s.abilities.push({ id: 'translator' }); s.integration = 70; }
  v.trust = v.trust || {};
  v.trust[vid] = 90;
  Game.state.scholar.day = 44;

  Game.startConvo(vid);
  const c = Game.convoGet(vid);
  const comm = Game.commLevel(vid);
  if (mode.startsWith('nv-')) ok(mode + ': comm=none premise', comm.level === 'none', JSON.stringify(comm));
  if (mode === 'partial') ok('partial: comm=partial premise', comm.level === 'partial', JSON.stringify(comm));
  if (mode === 'translator2') ok('translator2: stage 2 premise', Game.translatorStage() === 2, 'stage=' + Game.translatorStage());
  if (mode === 'interpreter') { c.interpreter = roster[1]; ok('interpreter: present premise', !!c.interpreter, String(c.interpreter)); }

  const r = Game.speakBack(vid);
  const line = String((r && r.line) || '');
  const enHits = EN.filter(f => line.includes(f));
  console.log(mode + ' line: ' + line);
  if (mode.startsWith('nv-')) {
    ok(mode + ': no quoted-English coaching in NV speakBack', enHits.length === 0, 'hits=' + JSON.stringify(enHits));
    ok(mode + ': correction still lands (non-empty line)', line.length > 20, 'len=' + line.length);
  } else {
    ok(mode + ': control keeps quoted-English coaching', enHits.length >= 1, 'hits=' + JSON.stringify(enHits));
  }

  if (mode === 'nv-low') {
    c.exchanges = c.budget || 3;
    c.pendingQ = null; c.heldAsk = false;
    c.winddownQueued = false; c.windingDown = false; c.heldBeats = [];
    Game.convoMaybeWinddown(vid);
    const beat = (c.heldBeats || [])[0];
    console.log('nv-low winddown beat: ' + (beat && beat.text));
    ok('nv-low: winddown beat queued', !!beat, JSON.stringify(c.heldBeats));
    ok('nv-low: winddown beat is gesture pool, not English',
      !!beat && NV_WINDDOWN.includes(beat.text), beat && beat.text);
  }

  let bad = 0;
  for (const [label, cond, detail] of results) {
    console.log((cond ? 'PASS ' : 'FAIL ') + label + (detail ? ' [' + detail + ']' : ''));
    if (!cond) bad++;
  }
  console.log(bad ? `CASE ${mode}: ${bad} FAIL` : `CASE ${mode}: ALL PASS`);
  process.exit(bad ? 1 : 0);
}

if (CASE === 'all') {
  let bad = 0;
  for (const c of CASES) {
    try {
      const out = execFileSync(process.execPath, [__filename, c], { encoding: 'utf8', timeout: 120000 });
      process.stdout.write(out);
    } catch (e) {
      bad++;
      process.stdout.write(String(e.stdout || ''));
      console.log('CASE ' + c + ': FAILED exit ' + e.status);
    }
  }
  console.log(bad ? `ALL: ${bad} case(s) FAIL` : 'ALL PASS');
  process.exit(bad ? 1 : 0);
} else {
  runCase(CASE).catch(e => { console.error('FATAL', e && e.stack || e); process.exit(1); });
}
