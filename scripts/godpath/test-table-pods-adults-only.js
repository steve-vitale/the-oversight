'use strict';
// Adults only (Steve 2026-11-20: "There aren't supposed to be kids.";
// OPEN-QUESTIONS Q33, 2026-12-16: the pod lore is rewritten to adults).
//
// Two proofs:
//  1. The pod lore as the game actually speaks it: every pod intrusion and
//     answer, the Jackpot, the conscript offer, the table's price, the
//     reunion, the Hosts' homecoming, the callous-oversight sting and the
//     System's arrival beats, run on the shared harness and read from what
//     Game.say / sysSay received. None may put a child in the world.
//  2. A scan of every player-facing string in src/js and src/data for the
//     child words. Each remaining hit is listed below with why it stays
//     (a memory of before the Scattering, a simile, a plant fact, an alien,
//     an internal id). A new hit fails until it is rewritten or argued for
//     here; a listed line that is gone fails too, so the list stays true.
const fs = require('fs'), path = require('path');
const K = require('./lib');
const T = K.reporter('Adults only: no children in the world');
const WORD = /\b(child|children|kid|kids|baby|babies|infant|infants|nursery|nurseries|toddler|toddlers)\b/i;
// In pod lore 'the little ones' meant the children; the System calling the
// adults it watches 'little ones' elsewhere (broadcast.js) is its condescension.
const POD_WORD = /\b(child|children|kid|kids|baby|babies|infant|infants|nursery|nurseries|toddler|toddlers|little ones)\b/i;

// [file, a snippet of the line, why it may stay]
const ALLOWED = [
  ['src/data/alienPlayers.json', "You're getting better, kid.", 'a form of address between adults'],
  ['src/data/alienPlayers.json', 'Sorry, kid. Old habits.', 'a form of address between adults'],
  ['src/data/alienPlayers.json', 'You did good, kid. Real good.', 'a form of address between adults'],
  ['src/data/alienPlayers.json', 'a rich child who bought the game', "an alien player's voice; the spoiled-child disposition is Steve's own (alienPlayers.js header, 2026-11-07)"],
  ['src/data/animals.json', "Hands like a toddler's.", 'a simile'],
  ['src/data/animals.json', "footprints like a child's hand", 'a simile'],
  ['src/data/books.json', "a kid's sketchbook", 'a found object from before the Scattering'],
  ['src/data/characterGen.json', "worked the children's wing", 'a backstory from before the Scattering'],
  ['src/data/characterGen.json', 'rich kids to listen', 'a backstory from before the Scattering'],
  ['src/data/characterGen.json', 'story hour for toddlers', 'a backstory from before the Scattering'],
  ['src/data/characterGen.json', "ran the children's floor", 'a backstory from before the Scattering'],
  ['src/data/characterGen.json', 'taught kids to eat cherry tomatoes', 'a backstory from before the Scattering'],
  ['src/data/characterGen.json', 'worked the nursery — grafting apple trees', 'a plant nursery'],
  ['src/data/characterGen.json', 'delivered babies in farmhouse kitchens', 'a backstory from before the Scattering', 2],
  ['src/data/characterGen.json', 'three generations of babies', 'a backstory from before the Scattering'],
  ['src/data/characterGen.json', 'all four hundred babies', 'a backstory from before the Scattering'],
  ['src/data/characterGen.json', 'specialized in kids who were terrified', 'a backstory from before the Scattering'],
  ['src/data/characterGen.json', 'to owners like children', 'a simile'],
  ['src/data/characterGen.json', 'kicked farm kids', 'a backstory from before the Scattering'],
  ['src/data/characterGen.json', 'placed foster kids', 'a backstory from before the Scattering'],
  ['src/data/characterGen.json', 'learned to mend nets as a kid', "the speaker's own childhood"],
  ['src/data/characterGen.json', 'learned knots as a kid', "the speaker's own childhood"],
  ['src/data/characterGen.json', 'after-school art to kids', 'a backstory from before the Scattering'],
  ['src/data/characterGen.json', 'taught piano to kids', 'a backstory from before the Scattering'],
  ['src/data/characterGen.json', "know every kid's name", 'a backstory from before the Scattering', 2],
  ['src/data/characterGen.json', 'neighborhood kids grew up', 'a backstory from before the Scattering'],
  ['src/data/characterGen.json', 'the kids who talk the least', 'a backstory from before the Scattering'],
  ['src/data/characterGen.json', 'afraid of the dark as a kid', "the speaker's own childhood"],
  ['src/data/climates.json', 'Same oaks I climbed as a kid', "the speaker's own childhood"],
  ['src/data/items.json', "The neighbor's kid with the missing tooth", 'a photograph from before the Scattering'],
  ['src/data/lifeseeds.json', 'the tree nursery', 'a plant nursery'],
  ['src/data/lifeseeds.json', 'drilled into {first} as a kid', "the villager's own childhood"],
  ['src/data/lifeseeds.json', 'and {town} as a kid', "the villager's own childhood"],
  ['src/data/migration.json', 'NO CHILDREN (Steve 2026-11-20', 'the adults-only rule itself'],
  ['src/data/plants.json', 'The mushroom every child draws', 'a plant fact'],
  ['src/data/plants.json', 'which is why children die of it', 'a toxicology fact'],
  ['src/data/plants.json', 'wide enough to hold a child', 'a measure'],
  ["src/data/plants.json", "The roça's easy child", 'a metaphor'],
  ['src/data/plants.json', "the children's harvest.", "a plant's folk name"],
  ['src/data/plants.json', 'children live on them in season', 'a plant fact from the world before'],
  ['src/data/plants.json', 'One to three seeds hospitalize; children die.', 'a toxicology fact'],
  ['src/data/plants.json', 'fewer kill a child', 'a toxicology fact'],
  ['src/data/plants.json', 'and never for children', 'a toxicology fact'],
  ['src/data/plants.json', 'children far fewer', 'a toxicology fact'],
  ['src/data/regions.json', "The children's harvest.", "a plant's folk name"],
  ['src/data/table-beats.json', "the way you'd show a child to bank a fire", 'a simile'],
  ['src/js/app.js', 'decisions.children.length', 'DOM code'],
  ['src/js/audio-registry.js', 'Baby raccoon chatter', 'an animal recording'],
  ['src/js/carexplore.js', 'A kid, bored, decades before the end.', 'a desk carved before the Scattering'],
  ['src/js/contests.js', 'Answer as the kid you were', "the player's own childhood"],
  ['src/js/contests.js', 'patiently, like to a child', 'a simile'],
  ['src/js/conversation.js', 'Tell me what you want, child.', 'an elder addressing an adult'],
  ['src/js/conversation.js', 'Tell me who you are, child.', 'an elder addressing an adult'],
  ['src/js/game.js', 'Kids, from before.', 'handprints from before the Scattering'],
  ['src/js/table-assimilated.js', "'nurseries' 'The wards.'", "an internal choice id (its label and lines are the wards); saves and tests key on it"],
];

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(js|json|html)$/.test(e.name)) out.push(p);
  }
  return out;
}
// The quoted text on a line (comments dropped): what a player can read.
function spoken(file, line) {
  let s = line;
  if (/\.js$/.test(file)) {
    if (/^\s*(\/\/|\*|\/\*)/.test(s)) return '';
    s = s.replace(/\s\/\/\s.*$/, '');
  }
  return (s.match(/'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`/g) || []).join(' ');
}

T.section('every player-facing string in src');
const hits = [];
for (const abs of walk(path.join(K.ROOT, 'src/js'), []).concat(walk(path.join(K.ROOT, 'src/data'), []), [path.join(K.ROOT, 'index.html')])) {
  const rel = path.relative(K.ROOT, abs).replace(/\\/g, '/');
  fs.readFileSync(abs, 'utf8').split(/\r?\n/).forEach((line, i) => {
    const said = spoken(rel, line);
    if (WORD.test(said)) hits.push({ rel, at: i + 1, said });
  });
}
const used = new Map();
const unlisted = hits.filter(h => {
  const a = ALLOWED.find(([f, snip]) => f === h.rel && h.said.includes(snip));
  if (a) { used.set(a, (used.get(a) || 0) + 1); return false; }
  return true;
});
T.ok('no line puts a child in the world (rewrite it, or list why it stays)', unlisted.length === 0,
  unlisted.slice(0, 8).map(h => `${h.rel}:${h.at} ${h.said.slice(0, 120)}`).join(' | '));
const stale = ALLOWED.filter(a => (used.get(a) || 0) !== (a[3] || 1));
T.ok('every listed exception is still there, once per listing', stale.length === 0, stale.map(a => a[0] + ': ' + a[1] + ' x' + (used.get(a) || 0)).join(' | '));

(async () => {
  const G = await K.load({ seed: 33016 });
  const heard = [];
  const keep = (fn) => function (m) { heard.push(String(m)); return fn ? fn.apply(this, arguments) : undefined; };
  G.say = keep(); G.sysSay = keep();
  const lines = (x) => { if (Array.isArray(x)) heard.push(...x.map(String)); else if (typeof x === 'string') heard.push(x); };
  const quiet = (label, fn) => { try { lines(fn()); } catch (e) { T.ok(label + ' runs', false, e.message); } };

  T.section('the pod lore, as the game says it');
  // The sting first, in its own run: a light good ending after the pods
  // came up twice and were shrugged off (the pods still shut).
  K.newRun(G);
  G.state.scholar.day = 30;
  for (const t of ['camera', 'famine']) { quiet('intrusion ' + t, () => G.podIntrude(t)); quiet('shrug ' + t, () => G.podAnswer('shrug')); }
  quiet('callous oversight', () => G.podOversightEpilogue({}));
  K.newRun(G);
  G.state.scholar.day = 30;
  for (const t of ['camera', 'famine', 'dangle']) {
    for (const how of ['act', 'shrug']) { quiet('intrusion ' + t, () => G.podIntrude(t)); quiet('answer ' + t + ' ' + how, () => G.podAnswer(how)); }
  }
  quiet('jackpot staged', () => G.podJackpotStage('show'));
  quiet('jackpot loss', () => G.podJackpotLoss('heart'));
  quiet('jackpot win', () => G.podJackpotWin('heart'));
  for (const p of ['feared', 'relay']) quiet('conscript offer ' + p, () => G.podConscriptOffer(p));
  quiet('conscript taken', () => G.podConscriptAnswer(true));
  quiet('conscript refused', () => G.podConscriptAnswer(false));
  for (const price of ['tribute', 'favor', 'leverage']) quiet('table price ' + price, () => G.podDemandCost(price));
  for (const path of ['beloved', 'witness']) quiet('reunion ' + path, () => G.kidsBackOutcome({ path }));
  for (const branch of ['light', 'dark']) quiet('the Hosts ' + branch, () => G.tableHostsLines('beloved', branch));
  quiet('the System arrives', () => (G.systemArrivalBeats() || []).flatMap(b => (b.lines || []).map(l => l.text)));
  if (process.env.DEBUG_ADULTS) console.log(heard.join('\n'));
  const podLines = heard.filter(l => /pod|sleeper|Taken|napping|NAPPING/i.test(l));
  T.ok('the pod lore was actually spoken (camera, reunion, Hosts, sting, arrival)',
    podLines.length >= 12 && heard.some(l => /PEOPLE, not content/.test(l)) && heard.some(l => /all the sleepers back/i.test(l)) &&
    heard.some(l => /sleepers from the pods/.test(l)) && heard.some(l => /Still asleep/.test(l)) && heard.some(l => /The sleepers! We should mention/.test(l)),
    podLines.length + ' pod lines');
  const childish = heard.filter(l => POD_WORD.test(l));
  T.ok('no pod line names a child, a kid or the little ones', childish.length === 0, childish.slice(0, 4).join(' | '));
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
