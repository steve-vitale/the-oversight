#!/usr/bin/env node
// PROOF TEST (journey-scale r304, 2026-12-04): a confession opener must
// own the reply — staged invite/link beats hold for the continuer.
//
// WILD (r304 panel): Aki (106374 d12 raise talk) opens "Can I tell you
// something? I don't actually know how to swim and I'm terrified someone
// will find out." — then the pending link raise speaks as second opener
// and turn-0 choices are link-only; the secret is never answered. Scott
// (106377 d90): "At night I cry quietly so no one hears" instantly
// followed by "Come see what I found", turn-0 choices invite-only.
// People check: orphaned second beats in 8/13 raise talks band-wide.
//
// ROOT CAUSE: startConvo's openerOwnsReply holds staged invite/bond/link
// beats when the opener asks a question, a want surfaces, or (r300) the
// opener is grief — but the secret thread was never added, so staged
// beats speak over the confession and their exclusive menu strips the
// secret:promise/comfort answers (conversation.js secret branch).
//
// FIX: opThread === 'secret' owns the reply, same as grief. Staged beats
// are held, not lost: pending invite/link survive and surface after the
// confession exchange (existing continuer machinery).
//
// RED on old code: link/invite spoken at open, secret choices absent.
// GREEN after: confession alone at open, beats held, secret choices own
// turn 0, pendings intact.
// Usage: node scripts/test-journey-scale-r304-secretowns-20261204.js
const { loadGame, setupGame } = require('./sim-harness');

let pass = 0, fail = 0;
function ok(name, cond, detail) {
  if (cond) { pass++; console.log(`  PASS ${name}`); }
  else { fail++; console.log(`  FAIL ${name}${detail ? ' — ' + detail : ''}`); }
}

async function main() {
  const { Game } = await loadGame({ seed: 106374, mode: 'mvc' });
  await setupGame(Game);
  const day = (Game.state.scholar || {}).day || 1;
  const LINK_LINE = '"I\'ve heard good things about Emberhold. We should link with them — we\'d be stronger together."';

  // Stage the wild shape on every speaking villager: high trust + a
  // secret to confide + a pending link raise (no talk request, the Aki
  // shape) + a pending invite (the Scott shape). Open sittings until
  // one lands on the secret thread.
  let found = null;
  for (const vid of Game.npcIds()) {
    const vp = Game.vpOf(vid);
    if (!vp || !vp.id) continue;
    const villager = (Game.data.villagers || []).find(x => x.id === vid);
    if (!villager) continue;
    villager.prototype = villager.prototype || {};
    villager.prototype.secret = "I don't actually know how to swim and I'm terrified someone will find out.";
    Game.state.village.trust = Game.state.village.trust || {};
    Game.state.village.trust[vid] = 90;
    const v = Game.state.village;
    v.linkRaises = v.linkRaises || {};
    v.linkRaises[vid] = { vid, villageId: 'village_0', day, kind: 'link', line: LINK_LINE };
    const hist = Game.inviteHistory(vid);
    hist.pending = { defId: 'show', day };
    try { Game.startConvo(vid); } catch (e) { continue; }
    const c = Game.convoGet(vid);
    if (c && c.thread === 'secret') { found = { vid, c }; break; }
    try { Game.endConvo(vid, 'left'); } catch (e) {}
  }
  ok('setup: a sitting opens on the secret thread', !!found);
  if (!found) { console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); }
  const { vid, c } = found;
  const them = (c.transcript || []).filter(e => e.who === 'them').map(e => String(e.text));
  const choices = (Game.convoChoices(vid) || []).map(x => String(x.id));
  console.log(`villager: ${Game.displayName(vid)} (${vid})`);
  console.log('opening THEM lines:', JSON.stringify(them));
  console.log('turn0 choices:', JSON.stringify(choices));
  console.log('invitePending:', JSON.stringify(c.invitePending), 'linkPending:', JSON.stringify(c.linkPending));

  ok('T1 confession spoken at open', them.some(t => t.includes('how to swim')),
    `them=${JSON.stringify(them)}`);
  ok('T2 link raise NOT spoken over the confession',
    !them.some(t => t.includes('Emberhold')), `them=${JSON.stringify(them)}`);
  ok('T3 invite NOT spoken over the confession',
    !them.some(t => t.includes('Come see what I found')), `them=${JSON.stringify(them)}`);
  ok('T4 secret answers own turn 0',
    choices.includes('secret:promise') && choices.includes('secret:comfort'),
    `choices=${JSON.stringify(choices)}`);
  ok('T5 staged beats held, not lost',
    !!(c.linkPending || c.invitePending || (c.heldBeats || []).length),
    `linkPending=${JSON.stringify(c.linkPending)} invitePending=${JSON.stringify(c.invitePending)}`);
  ok('T6 pending link raise survives the opening', !!Game.pendingLinkRaise(vid));
  ok('T7 pending invite survives the opening',
    !!(Game.pendingInvite(vid) && Game.pendingInvite(vid).defId === 'show'));
  try { Game.endConvo(vid, 'left'); } catch (e) {}

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

main().catch(e => { console.error('FATAL', e); process.exit(1); });
