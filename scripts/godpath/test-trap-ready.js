// test-trap-ready: knowing how to make a trap is being ready to trap, and the
// refusal says what is missing in good grammar (blind study 1 item E,
// 2026-12-23). Before, the trap method asked for a skill called 'trapping'
// that nothing in the game teaches.
//
// Run: node scripts/godpath/test-trap-ready.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-trap-ready');

(async () => {
  const G = await K.load({ seed: 84101, narration: true });
  K.newRun(G);
  const s = G.state.scholar, book = G.state.codex.recipes;
  const traps = G.data.recipes.filter(r => r.catches && r.catches.length).map(r => r.id);
  const forget = () => { for (const id of traps) delete book[id]; s.inventory = []; s.tools = []; };
  T.ok('fixture: the game has trap recipes, and nothing teaches a "trapping" entry', traps.length >= 3 && !G.skillKnown('trapping'), traps.join(','));

  T.section('ready');
  forget();
  T.ok('control: no trap known, none in hand: not ready', G.encMethodToolReady('trap') === false);
  for (const id of traps) { forget(); book[id] = { level: 1 }; T.ok(`knowing ${id} makes you ready`, G.encMethodToolReady('trap') === true); }
  forget(); book[traps[0]] = { level: 0 };
  T.ok('one only heard of (level 0) does not', G.encMethodToolReady('trap') === false);
  forget(); s.inventory = [{ name: 'Box trap', units: 1 }];
  T.ok('a trap in hand still does', G.encMethodToolReady('trap') === true);

  const beast = id => G.data.animals.find(a => a.id === id);
  forget(); book.minnow_trap = { level: 1 };
  T.ok('a minnow trap says nothing about a raccoon, and is right for a crayfish', !G.encMethodToolReady('trap', beast('raccoon')) && G.encMethodToolReady('trap', beast('crayfish')));
  forget(); book.snare = { level: 1 };
  T.ok('a land trap you know does for a raccoon', G.encMethodToolReady('trap', beast('raccoon')));

  T.section('the refusal, through the real hunt');
  const hunt = (id) => {
    s.inventory = [{ itemId: 'crude_bow', name: 'Crude bow', units: 1 }, { itemId: 'arrow', name: 'Arrow', units: 5, material: 'arrow' }];
    s.equipped = { weapon: { itemId: 'crude_bow', name: 'Crude bow' } };
    const cfg = G.encPreyCfg(id);
    s.animal = { id, mx: (s.mx ?? 4) + 2, my: s.my ?? 4, aware: 0.1, stamina: cfg.stamina, pstate: 'graze', edgeTurns: 0, turns: 0 };
    G.log = [];
    const r = Math.random; Math.random = () => 0.99;
    try { G.huntAnimal(); } finally { Math.random = r; }
    return G.log.map(String).join('\n');
  };
  const trapOnly = G.data.animals.find(a => (a.method || []).join() === 'trap');
  const two = G.data.animals.find(a => (a.method || []).length === 2 && a.method.every(m => ['trap', 'line', 'snare'].includes(m)));
  T.ok('fixture: an animal only a trap takes, and one with two ways', !!trapOnly && !!two, [trapOnly && trapOnly.id, two && two.id]);
  forget();
  let said = hunt(trapOnly.id);
  T.ok('one way: it names it', /It wants a trap you know how to make\. Your crude bow/i.test(said), said.slice(0, 400));
  if (two) {
    said = hunt(two.id);
    T.ok('two ways: "a or b", never "no a"', /It wants [^.]+ or [^.]+\./.test(said) && !/\bno (a|the)\b/i.test(said), said.slice(0, 400));
  }
  book[traps[0]] = { level: 1 };
  said = hunt(trapOnly.id);
  T.ok('with a trap known the refusal is gone', !/right tool for this one/.test(said), said.slice(0, 300));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
