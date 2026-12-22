#!/usr/bin/env node
// A character's own actions reach the play loop (C15; Steve 2026-12-15:
// "Did we trash our character diversity in the port over?"). The classic
// view's ability bar offered each person what only they can do out of a
// fight: a hunting guide reads sign and lines up a clean shot, a butcher
// dresses game, a nurse treats a wound. The play loop drew none of it
// (evidence/2026-12-15/diversity). Game.placeSkillActions now offers the
// same entries, Game.placeSkillDo uses one through the bar's own call.
// Proves on the real engine, actual offered cards (setupGame {occupation}):
// - parity: at every check of a 12-day play-loop run, the play loop offers
//   exactly the classic bar's explore/field/camp entries (and old hardcoded
//   ones with no context) that need no picked target; never a social one
//   (whoever bears: if the first person dies, the next is held to it too);
// - it is the person's own: a hunting guide is offered their trade's reads
//   (when there is something to read),
//   a nurse is not;
// - a press runs the bar's call (activateAbility) and the skill reaches play
//   (noteAbilityUse) for whoever pressed; an id not offered is refused
//   without running anything;
// - the play-loop bot presses the first bearer's own when the screen shows
//   a reason.
// Usage: node scripts/test-playloop-own-actions.js
'use strict';
const path = require('path');
const { spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..');

// Each seed is the first at or after the original fixture's (20, 7, 7)
// whose roster offers that job. Adults-only kin (d4c523731) re-rolled
// seeded rosters, so seed 20 no longer offers a hunting guide nor seed 7 a
// police officer; the claim and its checks are unchanged.
const GUIDE = { seed: 45, origin: 'Columbus, Ohio', occ: 'hunting_guide' };
const NURSE = { seed: 7, origin: 'Columbus, Ohio', occ: 'er_nurse' };
const OFFICER = { seed: 38, origin: 'Columbus, Ohio', occ: 'police_officer' }; // a mediator: a conversation's own action
const CONTEXTS = { explore: 1, field: 1, camp: 1 };

async function child(spec) {
  const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
  const { playloop, playloopSummary } = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js'));
  const { Game: G } = await loadGame({ seed: spec.seed });
  const sel = await quietLog(() => setupGame(G, spec.origin, undefined, { occupation: spec.occ }));
  const out = { status: sel && sel.status, start: [], seen: [], checks: 0, mismatches: [], social: 0, untargetedMissing: 0 };
  if (!sel || sel.status !== 'played') return out; // not an offered card: the status check fails, nothing runs
  const bearer = G.villagerId;
  const expect = () => (G.activatableAbilities() || []).filter(a => (a.context == null || CONTEXTS[a.context]) && (!a.target || a.target === 'none' || a.target === 'self')).map(a => a.id).sort();
  const check = () => {
    // Every living bearer is checked: when the first dies, whoever bears
    // next is held to the same parity (their bar, their offered actions).
    if (G.over || G.inCombat()) return;
    out.checks++;
    if (G.villagerId !== bearer) out.successorChecks = (out.successorChecks || 0) + 1;
    const got = G.placeSkillActions();
    const ids = got.map(a => a.id).sort();
    const want = expect();
    if (JSON.stringify(ids) !== JSON.stringify(want) && out.mismatches.length < 5) out.mismatches.push({ day: G.state.scholar.day, got: ids, want });
    for (const a of got) if (a.context === 'social') out.social++;
    for (const a of got) if (!out.seen.includes(a.id)) out.seen.push(a.id);
    const bar = G.activatableAbilities() || [];
    if (bar.some(a => a.context === 'social')) out.barSocial = (out.barSocial || 0) + 1;
    for (const a of got) { const b = bar.find(x => x.id === a.id); if (!b || !!b.available !== a.available) out.untargetedMissing++; }
  };
  out.start = G.placeSkillActions().map(a => a.id);
  // An animal here (a deer grazing two squares off, unread): there is
  // something to read, so the reads show (651bfe69a). Restored after.
  {
    const sc = G.state.scholar, an0 = sc.animal, cs0 = sc.cleanShotReady;
    let cfg = {}; try { cfg = G.encPreyCfg('white_tailed_deer') || {}; } catch (e) { console.warn('[own-actions] prey cfg', e); }
    sc.cleanShotReady = false;
    sc.animal = { id: 'white_tailed_deer', mx: (sc.mx || 4) + 2, my: sc.my || 4, aware: 0, hunger: 20, stamina: cfg.stamina, pstate: 'graze', edgeTurns: 0, wild: true };
    out.withAnimal = G.placeSkillActions().map(a => a.id);
    sc.animal = an0; sc.cleanShotReady = cs0;
  }
  // Refusal: an id that is not offered runs nothing.
  let activations = 0;
  const aa = G.activateAbility;
  G.activateAbility = function () { activations++; return aa.apply(this, arguments); };
  const refused = G.placeSkillDo('no_such.action');
  out.refusedNotOffered = !!(refused && refused.ok === false) && activations === 0;
  // Uses that reach play, by whoever pressed (the first bearer, or the one
  // bearing after them): the press counts and its use count the same person.
  let uses = 0;
  const nau = G.noteAbilityUse;
  G.noteAbilityUse = function (id) { if (G.hasAbility(id)) uses++; return nau.apply(this, arguments); };
  let doOk = 0, doCalls = 0, usesInDo = 0, actInDo = 0, bearerOk = 0;
  const psd = G.placeSkillDo;
  G.placeSkillDo = function () {
    const u0 = uses, a0 = activations, first = G.villagerId === bearer;
    const r = psd.apply(this, arguments);
    doCalls++; if (r && r.ok) { doOk++; if (first) bearerOk++; usesInDo += uses - u0; actInDo += activations - a0; }
    return r;
  };
  const pol = Object.assign({}, playloop, { daily(Gm, ctx) { check(); const r = playloop.daily(Gm, ctx); check(); return r; } });
  await quietLog(() => runDays(G, pol, { days: 12 }));
  const c = playloopSummary(playloop.lastCtx);
  Object.assign(out, { doCalls, doOk, bearerOk, usesInDo, actInDo, plSkill: c.plSkill || 0, bearerLived: G.villagerId === bearer });
  return out;
}

if (process.argv[2] === '--child') {
  child(JSON.parse(process.argv[3])).then(o => process.stdout.write('@@' + JSON.stringify(o) + '\n')).catch(e => { console.error(e && e.stack || e); process.exit(1); });
} else {
  let pass = 0, fail = 0;
  const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };
  const run = (spec) => {
    const r = spawnSync(process.execPath, [__filename, '--child', JSON.stringify(spec)], { encoding: 'utf8', env: process.env, maxBuffer: 1 << 26, timeout: 300000 });
    if (r.status !== 0) { console.log(r.stderr.slice(-2000)); return null; }
    if (/\[mutant\] INVALID/.test(r.stderr)) { console.log(r.stderr); process.exit(97); }
    process.stderr.write((r.stderr.match(/^\[mutant\].*$/gm) || []).join('\n') + '\n');
    const line = r.stdout.split('\n').find(l => l.startsWith('@@'));
    return line ? JSON.parse(line.slice(2)) : null;
  };
  const g = run(GUIDE), n = run(NURSE), o = run(OFFICER);
  ok('all three characters are actual offered cards', g && n && o && g.status === 'played' && n.status === 'played' && o.status === 'played', JSON.stringify({ g: g && g.status, n: n && n.status, o: o && o.status }));
  if (g && n && o) {
    ok('the play loop offers exactly the classic bar\'s place and camp actions, every check (hunting guide)', g.checks >= 10 && !g.mismatches.length, JSON.stringify({ checks: g.checks, successorChecks: g.successorChecks || 0, bearerLived: g.bearerLived, mismatches: g.mismatches }).slice(0, 800));
    ok('the same for the nurse', n.checks >= 10 && !n.mismatches.length, JSON.stringify(n.mismatches).slice(0, 800));
    ok('the same for the police officer', o.checks >= 10 && !o.mismatches.length, JSON.stringify(o.mismatches).slice(0, 800));
    ok('a mediator\'s conversation action is in their classic bar but never on a place', (o.barSocial || 0) > 0 && o.social === 0 && g.social === 0 && n.social === 0, JSON.stringify({ barSocial: o.barSocial, os: o.social, gs: g.social, ns: n.social }));
    ok('availability is the bar\'s own', g.untargetedMissing === 0 && n.untargetedMissing === 0 && o.untargetedMissing === 0, JSON.stringify({ g: g.untargetedMissing, n: n.untargetedMissing, o: o.untargetedMissing }));
    // Design change (651bfe69a, sense review 2026-12-17 #14, "If you don't
    // know, it doesn't show."): a read shows only when there is something
    // to read (an animal here, not read yet), so it is not on offer at the
    // start with nothing in sight. Was: both reads offered from the start.
    // The claim is unchanged: the guide is offered their trade's reads, a
    // nurse never is, now with an animal in sight.
    ok('a hunting guide is offered their trade\'s reads when there is something to read', g.withAnimal.includes('game_sense.read_sign') && g.withAnimal.includes('patient_aim.clean_shot'), g.withAnimal.join(', '));
    ok('a nurse is not', !n.withAnimal.includes('game_sense.read_sign') && !n.withAnimal.includes('patient_aim.clean_shot') && !n.seen.includes('game_sense.read_sign') && !n.seen.includes('patient_aim.clean_shot'), n.withAnimal.join(', '));
    ok('an id that is not offered is refused and runs nothing', g.refusedNotOffered && n.refusedNotOffered);
    ok('the bot presses the guide\'s own actions when the screen shows a reason', g.plSkill >= 3 && g.bearerOk >= 3, JSON.stringify({ plSkill: g.plSkill, bearerOk: g.bearerOk, doOk: g.doOk, doCalls: g.doCalls }));
    ok('each press runs the bar\'s call and the skill reaches play', g.actInDo === g.doOk && g.usesInDo >= g.doOk, JSON.stringify({ doOk: g.doOk, act: g.actInDo, uses: g.usesInDo }));
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
