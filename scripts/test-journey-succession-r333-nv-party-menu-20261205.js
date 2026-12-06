// Proof: journey-succession r333 — no English party menu in a
// no-shared-language sitting.
//
// r333 panel (fresh band 118501-118508): Q2's filed blank (NV English
// mood-goodbye, r306 blank 3) did NOT reproduce — 0 of 8 NV sittings
// served a quoted-English closer; the r308/r313 endConvo arbitration
// (gesture exit + one-goodbye) closed it. But the people check found
// the same leak one menu over: Diana (118505, Twi-only, comm=none)
// was offered [party_role] "Let's talk roles." in two NV sittings
// (d+7, d+14) and the beat served fluent English — "Roles. Not ranks
// — promises.", the five-role list, "Scout is yours now." — to someone
// the transcript itself says shares no words with you.
// partyConvoChoices (party-formal.js) appends naming/role items to
// every in-party sitting and never asks whether the sitting is
// nonverbal; every other verbal topic is gated out of NV sittings.
//
// Fix: partyConvoChoices returns early in a nonverbal sitting with no
// interpreter (c.wasNonverbal || c.thread === 'nonverbal', the same
// read endConvo/betrayal use); the convoTurn wrapper likewise refuses
// party ids in such a sitting with the gesture fallback, so a stale
// menu cannot serve the English beat either. Interpreter present =
// words are possible, menu offered as before. Verbal sittings
// unchanged.
//
// Cases (each in its own process; never two harnesses in one process):
//   nv-no-party-menu    NV party member: no party_* choice offered.
//                       UNFIXED party_role offered (RED).
//   nv-turn-guard       NV sitting, party_role turn forced: no English
//                       role line, no pending role menu.
//                       UNFIXED English beat (RED).
//   full-party-menu     full-language party member: party_role offered
//                       on both tips — unchanged.
//   interpreter-menu    NV party member with interpreter set:
//                       party_role offered on both tips — unchanged.
//
// Staging: seed 3332 roster carries a comm=none villager (amina_diallo)
// and full-language villagers by engine generation; party unlock flags
// + membership + party name staged as the panel state had them
// (party unlocked, Diana in party, party named). Trust 90, day 44,
// matching the panel sittings.
//
// Usage: node scripts/test-journey-succession-r333-nv-party-menu-20261205.js [case]
'use strict';
const { execFileSync } = require('child_process');
const CASE = process.argv[2] || 'all';
const CASES = ['nv-no-party-menu', 'nv-turn-guard', 'full-party-menu', 'interpreter-menu'];

async function runCase(mode) {
  const { loadGame, setupGame } = require('./sim-harness.js');
  const { Game } = await loadGame({ seed: 3332, mode: 'succession-r333-nv-party-menu-proof', fullTelemetry: true });
  await setupGame(Game);
  const v = Game.state.village || {};
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  v.trust = v.trust || {};
  for (const id of roster) v.trust[id] = 90;
  Game.state.scholar.day = 44;
  const results = [];
  function ok(label, cond, detail) { results.push([label, !!cond, String(detail == null ? '' : detail)]); }

  const nvVid = roster.find(id => Game.commLevel(id).level === 'none');
  const fullVid = roster.find(id => Game.commLevel(id).level === 'full');
  ok(mode + ': roster has NV + full villagers', !!nvVid && !!fullVid, 'nv=' + nvVid + ' full=' + fullVid);
  if (!nvVid || !fullVid) { console.log('FAIL staging'); process.exit(1); }

  function stageParty(vid) {
    v.partyUnlocked = true;
    Game.state.systemArrived = true;
    Game.state.scholar.codexUnlocked = true;
    v.party = [vid];
    v.partyName = 'The Test Party';
    v.partyRoles = v.partyRoles || {};
  }
  function openSitting(vid) {
    stageParty(vid);
    try { Game.startConvo(vid); } catch (e) { return null; }
    const c = Game.convoGet(vid);
    return (c && c.active) ? c : null;
  }
  const partyIds = (choices) => (choices || []).map(ch => ch.id).filter(id => /^party_/.test(id));
  // Drive like the panel driver (first non-leave pick) for up to 8 turns,
  // collecting every party id ever offered — the opening reactive-question
  // menu carries no party item even for verbal sittings.
  function driveCollectPartyIds(vid) {
    const seen = new Set();
    for (let t = 0; t < 8; t++) {
      const ch = Game.convoChoices(vid) || [];
      for (const id of partyIds(ch)) seen.add(id);
      const pick = ch.find(x => !/^(leave|silence|party_)/.test(x.id));
      if (!pick) break;
      try { Game.convoTurn(vid, pick.id); } catch (e) { break; }
      const c = Game.convoGet(vid);
      if (!c || !c.active) break;
    }
    return [...seen];
  }

  if (mode === 'nv-no-party-menu') {
    const c = openSitting(nvVid);
    ok(mode + ': NV sitting opened', !!c, 'thread=' + (c && c.thread));
    if (c) {
      ok(mode + ': sitting is nonverbal', !!(c.wasNonverbal || c.thread === 'nonverbal'),
         'wasNonverbal=' + c.wasNonverbal + ' thread=' + c.thread);
      const ids = driveCollectPartyIds(nvVid);
      ok(mode + ': no party menu in NV sitting', ids.length === 0, 'partyIds=' + ids.join(','));
    }
  } else if (mode === 'nv-turn-guard') {
    const c = openSitting(nvVid);
    ok(mode + ': NV sitting opened', !!c, 'thread=' + (c && c.thread));
    if (c) {
      const res = Game.convoTurn(nvVid, 'party_role');
      const line = (res && res.line) || '';
      ok(mode + ': no English role beat in NV sitting', !/Roles\. Not ranks/.test(line), JSON.stringify(line.slice(0, 120)));
      ok(mode + ': no pending role menu planted', !c.pendingPartyRole, 'pendingPartyRole=' + c.pendingPartyRole);
    }
  } else if (mode === 'full-party-menu') {
    const c = openSitting(fullVid);
    ok(mode + ': full sitting opened', !!c, 'thread=' + (c && c.thread));
    if (c) {
      const ids = driveCollectPartyIds(fullVid);
      ok(mode + ': party_role offered to full-language member', ids.includes('party_role'), 'partyIds=' + ids.join(','));
    }
  } else if (mode === 'interpreter-menu') {
    const c = openSitting(nvVid);
    ok(mode + ': NV sitting opened', !!c, 'thread=' + (c && c.thread));
    if (c) {
      c.interpreter = fullVid;
      const ids = partyIds(Game.convoChoices(nvVid));
      ok(mode + ': party_role offered with interpreter', ids.includes('party_role'), 'partyIds=' + ids.join(','));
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
