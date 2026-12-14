#!/usr/bin/env node
// PROOF TEST (journey-scale r317, 2026-12-05): a nonverbal villager's
// invite outcome must not speak fluent quoted English.
//
// WILD (r317 panel 106521-106528, people check): NV closers are fixed
// (5/5 gesture, r313 arbitration holds) and accepted raise talks no
// longer defer (0/7), but the nv:accept OUTCOME pool leaks: Farid
// (106524, Bengali, no shared words) — 'shows you where they go to
// think. "Don't tell the others. Everyone needs one place."'; Vasyl
// (106527, Ukrainian) — '"I buried this before the Scattering..."'.
// 2/4 NV accepts carried fluent quoted English; a third shape ("they
// talk the whole way", Sari 106528) narrates conversation that cannot
// happen. The outcome pools in betrayal.js (resolveInvite small/wild,
// inviteReward cache/bundle/item, acceptInvite sick veto, declineInvite)
// never ask whether the sitting is nonverbal.
//
// FIX: betrayal.js outcome lines branch on the live sitting's language
// (convoGet wasNonverbal/thread): NV sittings get gesture narration
// with the same rewards/trust; verbal sittings unchanged.
//
// RED on old code: quoted English in NV accept/decline lines.
// GREEN after: no quotes, no "talk the whole way" in NV lines; verbal
// decline still speaks its quoted line (control).
// Usage: node scripts/test-journey-scale-r317-nvinvite-20261205.js
const { loadGame, setupGame } = require('./sim-harness');

let pass = 0, fail = 0;
function ok(name, cond, detail) {
  if (cond) { pass++; console.log(`  PASS ${name}`); }
  else { fail++; console.log(`  FAIL ${name}${detail ? ' — ' + detail : ''}`); }
}

async function main() {
  const { Game } = await loadGame({ seed: 106457, mode: 'mvc' });
  await setupGame(Game);
  const ids = Game.npcIds().filter(v => v !== Game.villagerId);
  const nvVid = ids.find(v => { try { return Game.commLevel(v).level === 'none'; } catch (e) { return false; } });
  const verbal = ids.find(v => v !== nvVid &&
    (() => { try { return Game.commLevel(v).level !== 'none'; } catch (e) { return false; } })());
  console.log(`  nv=${nvVid ? Game.displayName(nvVid) : 'NONE'} verbal=${verbal ? Game.displayName(verbal) : 'NONE'}`);
  ok('NV villager staged', !!nvVid);
  if (!nvVid) { console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); }

  const plant = (vid) => {
    const hist = Game.inviteHistory(vid);
    hist.pending = { defId: 'look', day: Game.state.scholar.day };
  };

  // T2 (run first: 24 NV sittings teach language exposure and the
  // villager may stop being commLevel 'none'): NV declines — gesture, not a quoted rain check.
  const declineLines = [];
  for (let i = 0; i < 4; i++) {
    Game.startConvo(nvVid);
    plant(nvVid);
    const r = Game.convoTurn(nvVid, 'nv:decline');
    declineLines.push(String((r && r.line) || ''));
    try { Game.endConvo(nvVid, 'left'); } catch (e) {}
  }
  declineLines.forEach((l, i) => console.log(`  T2[${i}] ${l}`));
  ok('T2 NV decline lines carry no quoted English',
    declineLines.every(l => l && !l.includes('"')),
    JSON.stringify(declineLines));

  // T1: 24 NV accepts — no quoted English, no phantom conversation.
  const acceptLines = [];
  for (let i = 0; i < 24; i++) {
    Game.startConvo(nvVid);
    plant(nvVid);
    const r = Game.convoTurn(nvVid, 'nv:accept');
    acceptLines.push(String((r && r.line) || ''));
    try { Game.endConvo(nvVid, 'left'); } catch (e) {}
  }
  acceptLines.forEach((l, i) => console.log(`  T1[${i}] ${l}`));
  ok('T1 NV accept lines carry no quoted English (24 accepts)',
    acceptLines.every(l => l && !l.includes('"')),
    JSON.stringify(acceptLines.filter(l => l.includes('"'))));
  ok('T1 NV accept lines never narrate talking the whole way',
    acceptLines.every(l => !/talk the whole way/.test(l)));

  // T3 control: verbal decline still speaks.
  if (verbal) {
    Game.startConvo(verbal);
    plant(verbal);
    const line = Game.declineInvite(verbal);
    console.log(`  T3 verbal decline: ${line}`);
    ok('T3 verbal decline still quoted speech', String(line).includes('"'), String(line));
    try { Game.endConvo(verbal, 'left'); } catch (e) {}
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
