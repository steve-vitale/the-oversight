#!/usr/bin/env node
// PROOF TEST (journey-scale r313, 2026-12-05): the closer must fit the
// sitting — language and outcome.
//
// WILD (r313 panel 106451-106458, people check of 24 transcripts + 39
// raise talks): double goodbye 0/63 (r308 arbitration holds), but the
// one closer that remains is chosen blind:
//  - 5/5 nonverbal raise talks end in fluent quoted English
//    ("Right. Go on, then." / "Oh — okay. Later, then." /
//    "Sure. I'll be around.") from people who share no words with you
//    (Boris 106457 days 12-14, Chantal 106451). The NV endConvo wrapper
//    swaps only the RETURNED transcript copy's last entry; the engine
//    transcript (c.transcript — the dialogue record the player reads,
//    and what convoUI renders) keeps the English leftexit line.
//  - 6/13 accepted raise talks end on a deferral closer
//    ("Oh — okay. Later, then." / "...Think about it? I'll be around.")
//    spoken AFTER the player said yes and the proposal was carried
//    (Nathan 106453-8, Miguel 106457-4, James 106458-1). The 'left'
//    leftexit pool never asks how the sitting went.
//
// FIX: closer arbitration in base endConvo, beside r308's one-goodbye:
//  - wasNonverbal (captured before the thread reset) => the exit line
//    IS the gesture exit (nvEndLine) in the engine transcript itself;
//    English want-close / coherence beats are suppressed (the gesture
//    is the goodbye).
//  - a sitting whose transcript carries an accepted proposal
//    ("You carry the proposal to ...") draws its 'left' closer from an
//    acknowledgment pool, never the deferral pool.
//
// RED on old code: NV tail contains quoted-English leftexit; accepted
// tail contains a deferral closer.
// GREEN after: NV tail is gesture-only; accepted tail acknowledges;
// plain walked-away endings still get their leftexit line (control).
// Usage: node scripts/test-journey-scale-r313-closerarbitration-20261205.js
const { loadGame, setupGame } = require('./sim-harness');

let pass = 0, fail = 0;
function ok(name, cond, detail) {
  if (cond) { pass++; console.log(`  PASS ${name}`); }
  else { fail++; console.log(`  FAIL ${name}${detail ? ' — ' + detail : ''}`); }
}

const LEFTEXIT = ['"Oh — okay. Later, then."', '"Sure. I\'ll be around."', '"Right. Go on, then."'];
const DEFERRAL = ['"Oh — okay. Later, then."', '"...Think about it? I\'ll be around."'];
const GESTURES = ['They press their palms together', 'A final nod. They touch their chest',
  'They wave you off gently'];

async function main() {
  const { Game } = await loadGame({ seed: 106457, mode: 'mvc' });
  await setupGame(Game);

  const ids = Game.npcIds().filter(v => v !== Game.villagerId);
  const nvVid = ids.find(v => { try { return Game.commLevel(v).level === 'none'; } catch (e) { return false; } });
  const verbal = ids.filter(v => v !== nvVid &&
    (() => { try { return Game.commLevel(v).level !== 'none'; } catch (e) { return false; } })());
  console.log(`  nv=${nvVid ? Game.displayName(nvVid) : 'NONE'} verbal=${verbal.length}`);

  // T1: NV sitting walked away from — engine transcript tail must be a
  // gesture, never quoted English.
  if (nvVid) {
    Game.startConvo(nvVid);
    const c = Game.convoGet(nvVid);
    const before = (c.transcript || []).length;
    Game.endConvo(nvVid, 'left');
    const tail = (c.transcript || []).slice(before)
      .filter(e => e.who === 'them').map(e => String(e.text));
    console.log(`  T1 tail=${JSON.stringify(tail)}`);
    ok('T1 NV closer is a gesture in the engine transcript',
      tail.some(t => GESTURES.some(g => t.includes(g))), JSON.stringify(tail));
    ok('T1 NV closer has no fluent-English leftexit',
      !tail.some(t => LEFTEXIT.some(f => t.includes(f))), JSON.stringify(tail));
  } else {
    ok('T1 NV villager staged', false, 'no commLevel none villager on seed 106457');
  }

  // T2: accepted-proposal sitting walked away from — closer must
  // acknowledge, never defer.
  if (verbal.length >= 1) {
    // Six accepted sittings with the same villager: the leftexit pool
    // cycles per villager, so one draw could pass by luck — six cannot.
    const vid = verbal[0];
    let deferrals = 0, closers = 0;
    for (let i = 0; i < 6; i++) {
      Game.startConvo(vid);
      const c = Game.convoGet(vid);
      c.transcript.push({ who: 'them', text: '"Good. What I\'ve heard of them, I believe. Go and ask." You carry the proposal to Stonebridge.' });
      const before = c.transcript.length;
      Game.endConvo(vid, 'left');
      const tail = (c.transcript || []).slice(before)
        .filter(e => e.who === 'them').map(e => String(e.text));
      console.log(`  T2[${i}] tail=${JSON.stringify(tail)}`);
      if (tail.some(t => DEFERRAL.some(f => t.includes(f)))) deferrals++;
      if (tail.length >= 1) closers++;
    }
    ok('T2 accepted sitting gets no deferral closer (6 sittings)',
      deferrals === 0, `deferrals=${deferrals}/6`);
    ok('T2 accepted sitting still gets a closer',
      closers === 6, `closers=${closers}/6`);
  }

  // T3 control: plain verbal sitting, nothing accepted — the leftexit
  // pool still speaks (never silence by fiat).
  if (verbal.length >= 2) {
    const vid = verbal[1];
    Game.startConvo(vid);
    const c = Game.convoGet(vid);
    const before = (c.transcript || []).length;
    Game.endConvo(vid, 'left');
    const tail = (c.transcript || []).slice(before)
      .filter(e => e.who === 'them').map(e => String(e.text));
    console.log(`  T3 tail=${JSON.stringify(tail)}`);
    ok('T3 plain walked-away ending still closes with words',
      tail.length >= 1, JSON.stringify(tail));
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
