#!/usr/bin/env node
// PROOF TEST (journey-scale r300, 2026-12-04): a pending invite must not
// derail an acute-grief opening.
//
// WILD (r300 panel, seeds 106360 d120 Amina + 106361 d90 Tariq): the
// sitting opens on the grief thread — "We gave them a good burial.
// Doesn't feel like enough, does it?" — and the pending betrayal invite
// is spoken immediately as a second opener beat ("Come see what I
// found. You won't believe it."), so turn-0 choices are ONLY
// betrayal:accept/decline. The mourning is never answered; comfort is
// structurally impossible until the walk resolves. Two seeds, identical
// shape.
//
// ROOT CAUSE: startConvo's openerOwnsReply holds the invite beat
// (c.invitePending, queued for the continuer) when the opener asks a
// question or a want is surfacing — but the grief thread was never
// added, and the grief pool lines mostly don't parse as generic
// questions, so the invite speaks over the grief.
//
// FIX: opThread === 'grief' owns the reply, same as want/request. The
// invite is held, not lost: pendingInvite survives and the held beat
// surfaces after the grief exchange (existing continuer machinery).
//
// RED on old code: invite label in opening THEM lines, invitePending
// null, betrayal choices own turn 0. GREEN after: grief line alone at
// open, invite held, pending intact.
// Usage: node scripts/test-journey-scale-r300-griefinvite-20261204.js
const { loadGame, setupGame } = require('./sim-harness');

let pass = 0, fail = 0;
function ok(name, cond, detail) {
  if (cond) { pass++; console.log(`  PASS ${name}`); }
  else { fail++; console.log(`  FAIL ${name}${detail ? ' — ' + detail : ''}`); }
}

async function main() {
  const { Game } = await loadGame({ seed: 106360, mode: 'mvc' });
  await setupGame(Game);
  const vid = Game.npcIds().find(id => Game.vpOf(id) && Game.vpOf(id).id);
  console.log(`villager: ${Game.displayName(vid)} (${vid})`);

  // Stage the wild shape: acute grief + a pending 'show' invite.
  Game.state.village.grief = 3;
  const hist = Game.inviteHistory(vid);
  hist.pending = { defId: 'show', day: Game.state.scholar.day };
  const label = Game.inviteLabelFor(vid, hist.pending);
  ok('setup: invite label resolved', !!label, String(label));

  Game.startConvo(vid);
  const c = Game.convoGet(vid);
  const them = (c.transcript || []).filter(e => e.who === 'them').map(e => String(e.text));
  console.log('opening THEM lines:', JSON.stringify(them));
  console.log('thread:', c.thread, 'invitePending:', JSON.stringify(c.invitePending));
  const choices = (Game.convoChoices(vid) || []).map(x => String(x.id));
  console.log('turn0 choices:', JSON.stringify(choices));

  ok('T1 sitting opens on the grief thread', c.thread === 'grief', `thread=${c.thread}`);
  ok('T2 invite NOT spoken over the grief opening',
    !them.some(t => label && t.includes('Come see what I found')),
    `them=${JSON.stringify(them)}`);
  ok('T3 invite held for the continuer (not lost)',
    c.invitePending === label || (c.heldBeats || []).some(h => h && h.invitation),
    `invitePending=${JSON.stringify(c.invitePending)} heldBeats=${JSON.stringify((c.heldBeats || []).map(h => String(h.text).slice(0, 40)))}`);
  ok('T4 pending invite survives the opening',
    !!(Game.pendingInvite(vid) && Game.pendingInvite(vid).defId === 'show'));
  ok('T5 turn-0 choices are not betrayal-only',
    !(choices.includes('betrayal:accept') && choices.length <= 4 && !choices.some(id => /comfort|dlg:/.test(id))),
    `choices=${JSON.stringify(choices)}`);
  try { Game.endConvo(vid, 'left'); } catch (e) {}

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

main().catch(e => { console.error('FATAL', e); process.exit(1); });
