#!/usr/bin/env node
// PROOF TEST (journey-endgame r369 adoption, 2026-12-18): a table
// opener must own the reply — staged invite/bond/link beats hold for
// the continuer, same as grief (r300) and secret (r304).
//
// WILD (r369 band, seed 266102 d90): Onni opens "The light's gone.
// The sky's just sky again. Tell me it meant something." — then the
// pending trap-line invite speaks as second opener and turn-0 choices
// are betrayal:accept/decline/leave/silence only. The table question
// is never answerable (r361: orphaned 3/3 sittings; r369: 1/1
// table-thread sittings).
//
// ROOT CAUSE: startConvo's openerOwnsReply holds staged beats for
// question/want/grief/secret openers, but not thread 'table' — and
// the resolved-pool imperative ("Tell me it meant something") does
// not parse as a generic question, so nothing owns the reply.
//
// FIX: opThread === 'table' owns the reply. Staged beats held, not
// lost (existing continuer machinery surfaces them after).
// Usage: node scripts/test-journey-endgame-r369-tableowns-20261218.js
const { loadGame, setupGame } = require('./sim-harness');

let pass = 0, fail = 0;
function ok(name, cond, detail) {
  if (cond) { pass++; console.log(`  PASS ${name}`); }
  else { fail++; console.log(`  FAIL ${name}${detail ? ' — ' + detail : ''}`); }
}

async function main() {
  const { Game } = await loadGame({ seed: 266102, mode: 'mvc' });
  await setupGame(Game);
  const day = (Game.state.scholar || {}).day || 1;
  const pg = Game.progState();
  const T = Game.tableState();
  pg.tableSittingId = 1; pg.tableWaiting = false; pg.tableDone = true;
  T.phase = 'done'; T.winDeferred = false;

  let found = null;
  for (const vid of Game.npcIds()) {
    const vp = Game.vpOf(vid);
    if (!vp || !vp.id) continue;
    const hist = Game.inviteHistory(vid);
    hist.pending = { defId: 'traps', day };
    try { Game.startConvo(vid); } catch (e) { continue; }
    const c = Game.convoGet(vid);
    // Seek the imperative resolved line specifically: the question
    // line ("Did it work?") already parses as genericQ and holds
    // staged beats; "Tell me it meant something" does not.
    const them0 = (c && c.transcript || []).filter(e => e.who === 'them').map(e => String(e.text));
    if (c && c.thread === 'table' && them0.some(x => x.includes('Tell me it meant something'))) { found = { vid, c }; break; }
    try { Game.endConvo(vid, 'left'); } catch (e) {}
  }
  ok('setup: a sitting opens on the imperative table line', !!found);
  if (!found) { console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); }
  const { vid, c } = found;
  const them = (c.transcript || []).filter(e => e.who === 'them').map(e => String(e.text));
  const choices = (Game.convoChoices(vid) || []).map(x => String(x.id));
  console.log(`villager: ${Game.displayName(vid)} (${vid})`);
  console.log('opening THEM lines:', JSON.stringify(them));
  console.log('turn0 choices:', JSON.stringify(choices));
  console.log('invitePending:', JSON.stringify(c.invitePending), 'heldBeats:', JSON.stringify(c.heldBeats));

  ok('T1 table remark spoken at open',
    them.some(t => t.includes("light's gone") || t.includes('walked out of the light')),
    `them=${JSON.stringify(them)}`);
  ok('T2 invite NOT spoken over the table remark',
    !them.some(t => t.includes('trap line')), `them=${JSON.stringify(them)}`);
  ok('T3 turn 0 is not betrayal-only',
    !choices.includes('betrayal:accept') && choices.length > 2,
    `choices=${JSON.stringify(choices)}`);
  ok('T4 staged invite held, not lost',
    !!c.invitePending || (c.heldBeats || []).some(b => String(b && b.text || b).includes('trap line')),
    `invitePending=${JSON.stringify(c.invitePending)} heldBeats=${JSON.stringify(c.heldBeats)}`);
  ok('T5 pending invite survives the opening',
    !!(Game.pendingInvite(vid) && Game.pendingInvite(vid).defId === 'traps'));
  try { Game.endConvo(vid, 'left'); } catch (e) {}

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

main().catch(e => { console.error('FATAL', e); process.exit(1); });
