'use strict';
// A person's card agrees with their own lines, and Continue keeps the
// pronouns the save has (lead's checks, 2026-12-24). A generated person's
// gender, pronoun and backstory are one reading: the backstory is filled
// from the same pronoun, and a seeded gender (background survivors) still
// outranks the name. Pronoun and gender are stored on the person at
// creation and nothing reads them from the name again, so a later change
// to the name lists cannot change a saved person's pronouns.
const K = require('./lib'), T = K.reporter('pronoun agreement');
(async () => {
  const memory = new Map(); // an in-memory localStorage, so Continue reads a real save
  globalThis.localStorage = { getItem: k => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, String(v)), removeItem: k => memory.delete(k), key: i => [...memory.keys()][i] ?? null, get length() { return memory.size; } };
  const G = await K.load({ seed: 3 });
  const cultures = G.data.nameCultures.cultures;
  const origins = ['Portland, Oregon', 'Lagos, Nigeria', 'Tokyo, Japan', 'Berlin, Germany', 'Hanoi, Vietnam', 'Lima, Peru', 'Mumbai, India', 'Cairo, Egypt', 'Seoul, South Korea', 'Manila, Philippines', 'Nairobi, Kenya', 'Bangkok, Thailand'];
  const disagree = [], theyOpen = [];
  let people = 0;
  const want = { m: 'he', f: 'she' };
  for (const o of origins) {
    G.genRoster(o);
    for (const c of G.generatedRoster) {
      people++;
      if ((want[c.gender] || 'they') !== c.pro) disagree.push(`${c.name} ${c.gender}/${c.pro}`);
      const open = String(c.backstory || '').split(/(?<=[.!?])\s+/).slice(0, 2).join(' ');
      if (c.pro === 'they' && /(^|[.!?] )(He|She|His|Her)\b/.test(open)) theyOpen.push(`${c.name}: ${open.slice(0, 80)}`);
    }
  }
  T.ok('every generated person\'s gender and pronoun agree (' + people + ' people)', people >= 60 && disagree.length === 0, disagree.slice(0, 5).join('; '));
  T.ok('a they-person\'s own backstory never opens with he or she', theyOpen.length === 0, theyOpen.slice(0, 3).join(' || '));
  // Continue keeps the pronouns the save has, whatever the lists say now.
  K.newRun(G);
  const chars = G.state.village.rosterChars;
  const before = JSON.stringify(Object.values(chars).map(c => [c.id, c.pro, c.gender]));
  G.save();
  const key = G.state.runKey;
  // Flip every list: a name that read she reads both, the rest read she.
  for (const c of Object.values(cultures)) { const was = c.fem || []; c.fem = c.first.filter(n => !was.includes(n)); c.uni = was; }
  G._cultureGenderIdx = null;
  const flipped = Object.values(chars).filter(c => G.guessNameGender(c.name.split(' ')[0], null) !== c.gender).length;
  T.ok('the flipped lists would read the cast differently', flipped > 0, String(flipped));
  T.ok('Continue loads the run', !!key && !!G.load(key), String(key));
  const after = JSON.stringify(Object.values(G.state.village.rosterChars).map(c => [c.id, c.pro, c.gender]));
  T.ok('Continue keeps every saved pronoun and gender', before === after);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
