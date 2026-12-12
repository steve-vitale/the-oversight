#!/usr/bin/env node
// test-journey-crisis-r348-crisis-voice-20261211.js — PROOF (Lane B crisis r348).
// r339 measured CRISIS-VOICE 0 mentions / 29 defender+sheltered transcripts:
// people who bled at the door or sheltered through a raid opened
// conversations as if nothing happened. The 'defended'/'mustered' memories
// existed but only surfaced if the player picked the lately topic; raid
// witnesses who neither fought nor sheltered got no stamp at all.
// Fix: (1) havenGrowth stamps 'raid_heard' on villagers present at Haven
// (not away, alive, not the scholar) when a raid hits; (2) convoOpening
// reads the SPEAKER'S OWN crisis stamps (defended/mustered/raid_heard,
// <=4d, unvoiced) and opens with the crisis they lived — below talk
// request/table/seed/acute grief/acute need, above secret/want default.
// Once per episode per villager (crisisVoiced on the entry).
// GREEN = defender/sheltered/heard openers name the crisis with their own
// specifics; no-stamp control names none; stale stamp silent; second
// opening same episode silent; talk request wins and crisis not consumed;
// stamp helper skips away/dead/scholar.
// RED (pre-fix) = A/B/C/E/G fail (no crisis opener, no stamp helper).
'use strict';
const { loadGame, setupGame } = require('./sim-harness');
const VOICE_RE = /\b(raid|raids|raided|gorge|gorges|gorging|siege|besieged|crisis)\b/i;

async function main() {
  const { Game } = await loadGame({ seed: 14701, mode: 'crisis-voice-proof' });
  await setupGame(Game, 'Birmingham, Alabama');
  const sid = Game.villagerId;
  const v = Game.state.village;
  const roster = (v.roster || []).filter(id => id !== sid);
  const day = Game.state.scholar.day || 1;
  let fails = 0;
  const fail = (m) => { console.log('FAIL: ' + m); fails++; };
  const opener = (vid) => {
    const o = Game.convoOpening(vid, null);
    return o && o.line ? String(o.line) : '';
  };
  const stamp = (vid, t, note, daysAgo, extra) => {
    Game.remember(vid, t, note, extra || {});
    const mem = v.memory[vid];
    mem[mem.length - 1].day = day - daysAgo;
  };

  // (A) defender: fought at the door yesterday.
  const def = roster[0];
  stamp(def, 'defended', 'I put down a shaggy-furred beast at the treeline', 1, { sticky: true });
  const aLine = opener(def);
  console.log('(A) defender opener:', aLine);
  if (!VOICE_RE.test(aLine)) fail('defender opener does not name the crisis');
  if (!/shaggy-furred beast/.test(aLine)) fail('defender opener lacks their own fight specifics');

  // (E) once per episode: second opening does not re-serve the crisis.
  const eLine = opener(def);
  console.log('(E) defender second opener:', eLine);
  if (VOICE_RE.test(eLine)) fail('crisis re-served in the same episode');

  // (B) sheltered/mustered: behind the barred door two days ago.
  const mus = roster[1];
  stamp(mus, 'mustered', 'mustered inside — a scarred brute hunts the treeline', 2, { threat: 'a scarred brute' });
  const bLine = opener(mus);
  console.log('(B) mustered opener:', bLine);
  if (!VOICE_RE.test(bLine)) fail('mustered opener does not name the crisis');
  if (!/scarred brute|barred|inside/.test(bLine)) fail('mustered opener lacks shelter specifics');

  // (C) raid heard from inside Haven.
  const heard = roster[2];
  stamp(heard, 'raid_heard', 'heard the raid hit Haven — a lean hound, a scarred brute', 1, {});
  const cLine = opener(heard);
  console.log('(C) raid-heard opener:', cLine);
  if (!VOICE_RE.test(cLine)) fail('raid-heard opener does not name the crisis');

  // (D) control: no stamp, no crisis named (no fabrication).
  const ctl = roster[3];
  const dLine = opener(ctl);
  console.log('(D) no-stamp control opener:', dLine);
  if (VOICE_RE.test(dLine)) fail('control villager fabricated a crisis');

  // (F) stale stamp (10d) is old news, not an opener.
  const stale = roster[4];
  stamp(stale, 'defended', 'I put down a lean hound at the treeline', 10, { sticky: true });
  const fLine = opener(stale);
  console.log('(F) stale-stamp opener:', fLine);
  if (VOICE_RE.test(fLine)) fail('stale crisis stamp opened the conversation');

  // (G) talk request keeps priority; crisis not consumed, fires next.
  const req = roster[5];
  stamp(req, 'defended', 'I stood down a lean hound at the treeline — it ran', 1, { sticky: true });
  v.talkRequests = v.talkRequests || {};
  v.talkRequests[req] = { line: '"I need to talk about the water rota."', delivered: false };
  const g1 = opener(req);
  console.log('(G) request-first opener:', g1);
  if (!/water rota/.test(g1)) fail('talk request did not keep opening priority');
  const g2 = opener(req);
  console.log('(G) next opener:', g2);
  if (!VOICE_RE.test(g2)) fail('crisis opener was consumed by the request sitting');

  // (H) stamp helper: present-at-Haven only — away/dead/scholar skipped.
  if (typeof Game.stampRaidHeard !== 'function') {
    fail('stampRaidHeard helper missing');
  } else {
    const away = roster[6], home = roster[7];
    v.away = v.away || {}; v.away[away] = true;
    const before = (id) => ((v.memory || {})[id] || []).filter(m => m.t === 'raid_heard').length;
    const bAway = before(away), bHome = before(home), bSid = before(sid);
    Game.stampRaidHeard('a lean hound', 1);
    console.log('(H) raid_heard stamps away/home/scholar deltas:',
      before(away) - bAway, before(home) - bHome, before(sid) - bSid);
    if (before(away) !== bAway) fail('away villager stamped raid_heard (did not perceive it)');
    if (before(home) !== bHome + 1) fail('present villager not stamped raid_heard');
    if (before(sid) !== bSid) fail('scholar stamped raid_heard');
    const note = ((v.memory[home] || []).filter(m => m.t === 'raid_heard').pop() || {}).note || '';
    console.log('(H) stamp note:', note);
    if (!/lean hound/.test(note)) fail('stamp note lacks knowledge-gated raider name');
  }

  console.log(fails ? `RESULT: ${fails} FAILURE(S)` : 'RESULT: ALL PASS');
  process.exit(fails ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
