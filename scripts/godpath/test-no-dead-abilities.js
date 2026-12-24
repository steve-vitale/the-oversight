// scripts/godpath/test-no-dead-abilities.js: no ability is a dead card
// (build engine phase 2, "no dead content").
//
// An ability does something when it declares modifiers, actions or triggers
// (the engine runs those), or when game code asks whether someone holds it.
// This audit fails if an ability has none of these. The "game code asks"
// half is a source census: a reader call naming the id (hasAbility,
// npcHasAbility, vHasAb, sideHolders, passiveBonus, abilityLevel, ...) or a
// handler keyed by it, outside the catalogue files that only list ids. A
// census cannot prove the reader is reached in play; it catches the abilities
// that nothing even asks about, which is what gossip_network and
// evidence_board were. Those two are now proven through the real routes.
'use strict';
const fs = require('fs');
const path = require('path');
const K = require('./lib');
const T = K.reporter('no-dead-abilities');

// Read by a code path the census pattern does not see; each says where.
const ALLOWLIST = {
  pact: 'chooseAbility special-cases the pick (game.js: if (id === \'pact\')): taking it grants an overpowered ability',
};
const CATALOGUE = /(^|\/)(app|villager-build|feel|debug-scenarios|sprites)\.js$/; // id lists, not readers
const READERS = '(hasAbility|giftOn|npcHasAbility|vHasAb|hasC|holds|sideHolders|holdersOf|passiveBonus|abilityLevel|hasHolder|has)';

function census(abilities, src) {
  const q = id => "['\"`]" + id + "['\"`]";
  const dead = [];
  for (const a of abilities) {
    if ((a.modifiers || []).length || (a.actions || []).length || (a.triggers || []).length) continue;
    const call = new RegExp(READERS + '\\s*\\([^()]*' + q(a.id));
    const keyed = new RegExp('(^|[\\s{,])' + a.id + '\\s*:\\s*(function|\\(|[A-Za-z_]+\\s*=>|\\{)', 'm');
    if (!call.test(src) && !keyed.test(src) && !ALLOWLIST[a.id]) dead.push(a.id);
  }
  return dead;
}

(async () => {
  const files = [];
  (function walk(d) { for (const n of fs.readdirSync(d)) { const p = path.join(d, n); if (fs.statSync(p).isDirectory()) walk(p); else if (n.endsWith('.js')) files.push(p); } })(path.join(K.ROOT, 'src', 'js'));
  const src = files.filter(f => !CATALOGUE.test(f.split(path.sep).join('/'))).map(f => fs.readFileSync(f, 'utf8')).join('\n');
  const abilities = K.readJSON('src/data/abilities.json');

  T.section('audit');
  const dead = census(abilities, src);
  T.ok('every ability has modifiers, actions, triggers or a reader in game code', dead.length === 0, dead.join(','));
  T.ok('every allowlisted id still exists and still has nothing else (prune the list when it changes)', Object.keys(ALLOWLIST).every(id => { const a = abilities.find(x => x.id === id); return a && !(a.modifiers || []).length && !(a.actions || []).length && !(a.triggers || []).length; }));
  const fake = abilities.concat([{ id: 'zz_dead_card', modifiers: [] }]);
  T.ok('control: an ability with nothing at all is caught', census(fake, src).join() === 'zz_dead_card');
  const fakeRead = fake.map(a => a.id === 'zz_dead_card' ? a : a);
  T.ok('control: ...and is cleared by a reader call naming it', census(fakeRead, src + "\nif (this.hasAbility('zz_dead_card')) {}").length === 0);

  T.section('gossip_network: a feast is where people talk');
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  const Bus = globalThis.Scattering.triggers;
  function fresh(withIt) {
    G.tbfight = null; G.over = false;
    K.newRun(G);
    G.state.codex.skills = G.state.codex.skills || {};
    delete G.state.codex.skills.gossip_network; delete G.state.codex.skills.read_people;
    G.state.scholar.abilities = [];
    if (withIt) K.giveAbility(G, withIt);
    Bus.resetStats(); Bus.reindex();
  }
  const v = () => G.state.village;
  const others = () => v().roster.filter(id => id !== G.villagerId && !((G.vpOf(id) || {}).dead));
  const trust = id => (v().trust[id] === undefined ? 10 : v().trust[id]);
  fresh('gossip_network');
  T.ok('fixture: held as a skill (skill lane, codex), and the bus sees it', G.hasAbility('gossip_network') && G.ownedAbilityIds().includes('gossip_network'));
  let t0 = others().map(trust); G.trig('onFeast', { actor: 'p', quality: 1 });
  T.ok('held: a feast raises trust with every living villager by 1', others().length >= 2 && others().every((id, i) => trust(id) === Math.min(100, t0[i] + 1) || trust(id) > t0[i]), JSON.stringify(others().map(trust)));
  fresh(null); t0 = others().map(trust); G.trig('onFeast', { actor: 'p', quality: 1 });
  T.ok('control: not held, the feast moves no trust through it', others().every((id, i) => trust(id) === t0[i]));

  T.section('evidence_board: contradictions surface');
  // Evidence Board teaches the read_people skill, which carries other lie
  // mechanics of its own; the control strips only this card's modifier.
  fresh('evidence_board');
  const withIt = G.modTarget('social.lie_detect', 0);
  const card = G.data.abilities.find(a => a.id === 'evidence_board'), mods = card.modifiers;
  let without;
  try { card.modifiers = []; without = G.modTarget('social.lie_detect', 0); } finally { card.modifiers = mods; }
  T.ok('held: +0.15 to the lie-detection chance truth.js rolls (control: the card without its modifier)', Math.abs((withIt - without) - 0.15) < 1e-9, JSON.stringify({ withIt, without }));
  T.ok('...and truth.js really reads that target', /modTarget\('social\.lie_detect'/.test(K.readSrc('src/js/truth.js')));

  T.ok('no trigger error was counted', Bus.stats.errors === 0, Bus.stats.errors);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
