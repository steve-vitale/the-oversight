#!/usr/bin/env node
// test-journey-crisis-r375-resume-priority-20261218.js — PROOF (Lane B crisis r375).
// r365 successor blank, pilot-confirmed r375 (276101 d19/d33): a defender
// from last night's raid opens on a 5/14-day-old unfinished foraging
// thread; the raid is never mentioned. convoResumeOpener fires in
// startConvo ahead of convoOpening's crisis-voice block.
// GREEN = fresh (<=2d) unvoiced defended/mustered stamp suppresses
// resume threads older than the stamp (crisis opener then leads);
// controls: thread newer than stamp still resumes, no stamp resumes,
// voiced stamp resumes, aged stamp (>2d) resumes, talk request still
// gates resume. RED pre-fix = (A) resume fires over fresh stamp.
'use strict';
const { loadGame, setupGame } = require('./sim-harness');

async function main() {
  const { Game } = await loadGame({ seed: 276101, mode: 'crisis-r375-proof' });
  await setupGame(Game, 'Spokane, Washington');
  const sid = Game.villagerId;
  const v = Game.state.village;
  const roster = (v.roster || []).filter(id => id !== sid);
  let fails = 0;
  const fail = (m) => { console.log('FAIL: ' + m); fails++; };
  const vid = roster[0];

  const stage = ({ day, threadDay, stamps, talkRequest }) => {
    Game.state.scholar.day = day;
    v.trust = v.trust || {}; v.trust[vid] = 40;
    v.talkRequests = talkRequest ? { [vid]: { line: '"Can we talk? It matters."', delivered: false } } : {};
    v.convoSeeds = {};
    v.memory = v.memory || {}; v.memory[vid] = stamps || [];
    const L = Game.convoTopicLedger(vid);
    L.open = threadDay == null ? [] : [{ tid: 'want', label: 'that foraging help', day: threadDay, why: 'walked away mid-thread', snippet: 'Come forage with me tomorrow — two of us can fill packs.' }];
    const c = Game.convoGet(vid);
    c._resumedOnce = false; c.count = 5; c.said = {};
    if (typeof Game.convoRunLedgerClear === 'function') Game.convoRunLedgerClear();
  };
  const resumeFires = (opts, n) => {
    let fires = 0, sample = null;
    for (let i = 0; i < n; i++) {
      stage(opts);
      const rs = Game.convoResumeOpener(vid);
      if (rs) { fires++; if (!sample) sample = rs.line; }
    }
    return { fires, sample };
  };

  // (A) fresh unvoiced defended stamp (d32, sitting d33) vs 14d thread.
  const a = resumeFires({ day: 33, threadDay: 19, stamps: [{ t: 'defended', day: 32, note: 'I put down a beast at the treeline' }] }, 40);
  console.log('(A) stale thread vs fresh defended stamp, resume fires:', a.fires, '/40', JSON.stringify(a.sample));
  if (a.fires > 0) fail('stale resume displaced fresh defended stamp');

  // (A2) fresh unvoiced mustered stamp (d32) vs 5d thread.
  const a2 = resumeFires({ day: 33, threadDay: 28, stamps: [{ t: 'mustered', day: 32, threat: 'the beast' }] }, 40);
  console.log('(A2) stale thread vs fresh mustered stamp, resume fires:', a2.fires, '/40');
  if (a2.fires > 0) fail('stale resume displaced fresh mustered stamp');

  // (B) crisis opener then leads (observable line).
  stage({ day: 33, threadDay: 19, stamps: [{ t: 'defended', day: 32, note: 'I put down a beast at the treeline' }] });
  const b = Game.convoOpening(vid, null);
  console.log('(B) opener after suppression:', b && b.thread, JSON.stringify(b && b.line));
  if (!b || b.thread !== 'crisis' || !/raid/i.test(b.line)) fail('crisis opener does not lead');

  // (C) control: thread NEWER than stamp still resumes.
  const cRes = resumeFires({ day: 33, threadDay: 33, stamps: [{ t: 'defended', day: 32, note: 'x' }] }, 40);
  console.log('(C) newer thread vs fresh stamp, resume fires:', cRes.fires, '/40 (control >0)');
  if (cRes.fires === 0) fail('control broken: newer thread never resumes');

  // (D) control: no stamp — resume unchanged.
  const d = resumeFires({ day: 33, threadDay: 19, stamps: [] }, 40);
  console.log('(D) stale thread, no stamp, resume fires:', d.fires, '/40 (control >0)');
  if (d.fires === 0) fail('control broken: resume dead without stamp');

  // (E) control: voiced stamp — already told you, resume allowed.
  const e = resumeFires({ day: 33, threadDay: 19, stamps: [{ t: 'defended', day: 32, note: 'x', crisisVoiced: true }] }, 40);
  console.log('(E) stale thread, voiced stamp, resume fires:', e.fires, '/40 (control >0)');
  if (e.fires === 0) fail('control broken: voiced stamp still suppresses resume');

  // (F) control: aged stamp (>2d) — lately topic carries it, resume allowed.
  const f = resumeFires({ day: 33, threadDay: 19, stamps: [{ t: 'defended', day: 28, note: 'x' }] }, 40);
  console.log('(F) stale thread, aged stamp, resume fires:', f.fires, '/40 (control >0)');
  if (f.fires === 0) fail('control broken: aged stamp still suppresses resume');

  // (G) control: talk request still gates resume (priority untouched).
  const g = resumeFires({ day: 33, threadDay: 19, stamps: [], talkRequest: true }, 10);
  console.log('(G) talk request pending, resume fires:', g.fires, '/10 (control 0)');
  if (g.fires > 0) fail('talk request no longer gates resume');

  console.log(fails ? `RED: ${fails} failure(s)` : 'GREEN: all resume-priority checks pass');
  process.exit(fails ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(2); });
