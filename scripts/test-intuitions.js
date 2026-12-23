#!/usr/bin/env node
// Night intuitions (Steve 2026-12-14: "We shouldn't be telling people the
// exact path available. Make it more cryptic. Vary the lines and make it
// more cryptic. Feelings and intuition at key upgrade times.").
// Proves: no line names a track, path, class, god or number; a quiet day
// gives one quiet line; real changes give their own feelings (eve of a
// level-up, a level-up, a new ability, an emerging path lean, a new skill);
// the path lean uses that path's own imagery without naming it; lines are
// stable across rerenders and re-chosen when more happens; nights vary;
// the dawn snapshot is taken by the real endDay.
// Usage: node scripts/test-intuitions.js [seed]
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const { giveAbility, openSlots } = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game } = await loadGame({ seed });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  const D = Game.data.intuitions;
  ok('intuitions data and module are loaded', !!(D && D.pools) && typeof Game.nightIntuitions === 'function');

  // ---- cryptic: no names, no numbers ----
  const gp = Game.data.godpaths.paths, tr = Game.data.tracks;
  const banned = new Set();
  for (const k of Object.keys(tr.labels || {})) banned.add(String(tr.labels[k]).toLowerCase());
  for (const pid of Object.keys(gp)) {
    banned.add(pid.toLowerCase()); banned.add(String(gp[pid].name).toLowerCase());
    for (const s of Object.values(gp[pid].subclasses || {})) banned.add(String(s.name).toLowerCase());
    if (gp[pid].god && gp[pid].god.name) banned.add(String(gp[pid].god.name).toLowerCase().replace(/^the /, ''));
  }
  const all = [];
  const walk = (v) => { if (typeof v === 'string') all.push(v); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
  walk(D.pools);
  const leaks = all.filter(line => /\d/.test(line) || [...banned].some(b => new RegExp('\\b' + b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(line)));
  ok('no line names a track, path, class, god or number (' + all.length + ' lines)', leaks.length === 0, leaks.slice(0, 3).join(' / '));
  ok('every god path has its own lean imagery', Object.keys(gp).every(p => (D.pools.lean_new[p] || []).length >= 3));
  ok('every track has eve-of and after lines', Object.keys(tr.labels).every(t => (D.pools.track_near[t] || []).length >= 2 && (D.pools.track_up[t] || []).length >= 1));

  // ---- the real endDay takes the dawn snapshot ----
  const day0 = Game.state.scholar.day;
  await quietLog(() => Game.endDay());
  const day1 = Game.state.scholar.day;
  ok('endDay advanced the day', day1 === day0 + 1, day0 + '->' + day1);
  ok('the new day has its dawn snapshot', Game.state.dayStart && Game.state.dayStart.day === day1);

  // ---- a quiet day: one quiet line ----
  const quiet = Game.nightIntuitions();
  ok('a quiet day gives one quiet line', quiet.length === 1 && quiet[0].kind === 'quiet' && D.pools.quiet.includes(quiet[0].text), JSON.stringify(quiet));
  ok('the same night rerenders the same line', JSON.stringify(Game.nightIntuitions()) === JSON.stringify(quiet));

  // ---- the eve of a level-up ----
  const thr = Game.trackThresholds();
  const t = Game.playerTracks();
  const k = 'combat';
  const lv = Game.trackLevelFor(t[k].xp), next = thr[lv];
  t[k].xp = next - 1;
  let lines = Game.nightIntuitions();
  ok('combat near its next level is felt as combat anticipation', lines.some(l => l.kind === 'track_near' && D.pools.track_near.combat.includes(l.text)), JSON.stringify(lines));
  ok('more happening tonight chose again (no longer quiet)', !lines.some(l => l.kind === 'quiet'));
  ok('the quiet line was given back to the rotation', !Game.state.intuitionsSeen.includes(quiet[0].text) || Game.state.intuitionsSeen.filter(x => x === quiet[0].text).length === 0);

  // Control: the same xp with no gain today is not a key moment.
  Game.state.dayStart.tracks[k] = t[k].xp;
  ok('control: near a level with no work today stays quiet', !Game.intuitionSignals().some(s => s.kind === 'track_near'));

  // ---- a level crossed today ----
  Game.state.dayStart.tracks[k] = next - 1;
  t[k].xp = next + 1;
  const sig = Game.intuitionSignals();
  ok('crossing a threshold today is a level-up feeling, not an eve', sig.some(s => s.kind === 'track_up' && s.key === k) && !sig.some(s => s.kind === 'track_near' && s.key === k));

  // ---- a new magic ability that starts a path lean ----
  openSlots(Game, 6);
  const abilities = Game.data.abilities;
  const onPath = abilities.filter(a => a.lane === 'magic' && a.path === 'hunter' && !a.alsoPath).slice(0, 2);
  ok('found two hunter-path magic abilities to grant', onPath.length === 2);
  onPath.forEach(a => giveAbility(Game, a.id, { force: true }));
  const lean = Game.godpathLean('player');
  const sig2 = Game.intuitionSignals();
  ok('a new ability is felt', sig2.some(s => s.kind === 'ability'));
  ok('the god is never felt before the class has formed', lean && lean.formed || !sig2.some(s => s.kind === 'god_close'));
  if (lean && !lean.formed) {
    ok('the emerging lean is felt through its own imagery', sig2.some(s => s.kind === 'lean_new' && s.key === lean.path));
    lines = Game.nightIntuitions();
    const leanLine = lines.find(l => l.kind === 'lean_new');
    ok('the lean line comes from that path\'s pool', !!leanLine && D.pools.lean_new[lean.path].includes(leanLine.text), JSON.stringify(lines));
  } else ok('two on-path abilities read as an emerging lean', false, JSON.stringify(lean));
  ok('at most ' + D.max + ' lines a night', Game.nightIntuitions().length <= D.max);

  // ---- a human skill learned ----
  Game.state.codex.skills = Game.state.codex.skills || {};
  Game.state.codex.skills.test_skill_intuition = { level: 1, learnedDay: day1 };
  ok('a skill learned today is felt', Game.intuitionSignals().some(s => s.kind === 'skill'));
  delete Game.state.codex.skills.test_skill_intuition;

  // ---- variety across quiet nights ----
  const texts = [];
  // STALE FIXTURE (agent/w10-triage 2026-12-23): with nobody sent to work,
  // Haven's 47k-kcal starting pantry is eaten by night 3 (work food: the day's
  // food is what people bring in), and three empty nights scatter the village
  // (game over on night 5). Game-over nights return the cached lines, so a
  // line "repeated", and the mantle check had no living game to pass. The
  // bearer and the shared stores are kept fed, so the nights are quiet
  // nights, as the check means.
  const feed = () => {
    const sc = Game.state.scholar; sc.kcal = Math.max(sc.kcal || 0, 2000); sc.hydration = 100; if ((sc.health || 0) < 100) sc.health = 100;
    const v = Game.state.village; if (v && Game.pantryKcal() < 30000) (v.pantry = v.pantry || []).push({ name: 'Dried beans', kcalEach: 500, units: 60, spoilDay: 9999, safe: true, foodKind: 'plant', foodState: 'preserved', kg: 0.5 });
  };
  for (let i = 0; i < 5; i++) {
    feed();
    await quietLog(() => Game.endDay());
    texts.push(Game.nightIntuitions().map(l => l.text).join(' / '));
  }
  ok('five quiet nights in a row never repeat a line', new Set(texts).size === texts.length, texts.join(' | '));

  // ---- a new bearer is measured from when they stepped up ----
  {
    Game.nightIntuitions();
    const lin0 = Game.lineage().length;
    await quietLog(() => Game.playerDeath('a test'));
    if (Game.lineage().length > lin0 && !Game.over) {
      const now = Game.intuitionSnapshot();
      ok('a mantle pass retakes the dawn snapshot for the successor', JSON.stringify(Game.state.dayStart.tracks) === JSON.stringify(now.tracks) && JSON.stringify(Game.state.dayStart.abilities) === JSON.stringify(now.abilities));
      ok('a mantle pass clears the dead bearer\'s night lines', Game.state.nightLines == null);
    } else ok('death passed the mantle (needs a successor)', false);
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
