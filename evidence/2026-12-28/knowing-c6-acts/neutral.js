// Is the C6 voice work state-neutral? Same seed, same days, the playloop bot;
// arm "off" makes mustShowSaid a passthrough and the roads lines empty.
// Usage: node c6-neutral.js <root> <seed> <days> <on|off>
const path = require('path'), crypto = require('crypto');
const ROOT = process.argv[2];
const H = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const { playloop } = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js'));
(async () => {
  const seed = Number(process.argv[3]), days = Number(process.argv[4]), arm = process.argv[5];
  const { Game } = await H.quietLog(() => H.loadGame({ seed }));
  if (arm === 'off') {
    Game.mustShowSaid = function (why, run) { return run(); };
    Game.villagerRoadsTonight = () => [];
  }
  await H.quietLog(() => H.setupGame(Game, 'Columbus, Ohio'));
  await H.quietLog(() => H.runDays(Game, playloop, { days }));
  const st = JSON.parse(JSON.stringify(Game.state));
  delete st.telemetry;
  const v = st.village || {};
  const npc = JSON.stringify({ xp: v.npcXp, ab: v.npcAbilities, know: v.npcKnow, gp: v.npcGodpath, roster: v.roster });
  if (process.env.OUT) require('fs').writeFileSync(process.env.OUT, JSON.stringify(st));
  console.log(arm, 'day', st.scholar.day, 'state', crypto.createHash('sha1').update(JSON.stringify(st)).digest('hex').slice(0, 12), 'npc', crypto.createHash('sha1').update(npc).digest('hex').slice(0, 12));
})().catch(e => { console.error(e); process.exit(1); });
