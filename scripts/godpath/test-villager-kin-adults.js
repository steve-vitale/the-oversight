'use strict';
// Adults only, the family (Steve: "There aren't supposed to be kids.";
// decided 2026-12-16: every relative is an adult). A character's relatives
// come from two places, and both must be grown:
//  1. genKinPerson: the named person behind a kin keepsake (its age shows in
//     the daughter's sketch);
//  2. the lifeseed people: the relatives a biography names, whose fates are
//     spoken in conversation and keepsake memories.
// Proved on real generated rosters across seeds and places, and on the
// age rule itself at its boundaries.
const K = require('./lib');
const T = K.reporter('Adults only: every relative is grown');

const PLACES = ['Columbus, Ohio', 'Portland, Maine', 'Tucson, Arizona'];
const MIN_PARENT = { daughter: 40, son: 40, grandchildren: 62, niece: 32, nephew: 32, 'younger sister': 20, 'younger brother': 20 };

(async () => {
  const G = await K.load({ seed: 11 });

  T.section('1. The age rule');
  for (const [rel, min] of Object.entries(MIN_PARENT)) {
    T.ok(`${rel}: impossible at ${min - 1}, possible at ${min}`, !G.kinAgeOk(rel, min - 1) && G.kinAgeOk(rel, min));
  }
  T.ok('siblings, parents, friends are possible at 19', ['sister', 'brother', 'older sister', 'mother', 'friend'].every(r => G.kinAgeOk(r, 19)));

  T.section('2. genKinPerson never makes a minor');
  const kins = ['daughter', 'grandchildren', 'spouse', 'mother', 'father', 'sister', 'brother', 'grandmother', 'grandfather', 'friend', 'neighbor'];
  let made = 0, minors = [];
  const saved = Math.random;
  try {
    for (const r of [0, 0.5, 0.999]) {
      Math.random = () => r;
      for (let age = 19; age <= 75; age++) for (const kin of kins) {
        const kp = G.genKinPerson({ name: 'Avery Tan', age, homeRegion: 'Columbus, Ohio' }, kin);
        if (!kp) continue;
        made++;
        if (!(kp.age >= 18)) minors.push(`${kin} of ${age}: ${kp.age}`);
        if ((kin === 'daughter' || kin === 'grandchildren') && age - kp.age < 22) minors.push(`${kin} of ${age} too close: ${kp.age}`);
      }
    }
  } finally { Math.random = saved; }
  T.ok('every relative made is 18 or older, and a parent is at least 22 years older', made > 300 && minors.length === 0, minors.slice(0, 5).join(' | ') + ` (${made} made)`);

  T.section('3. Real rosters: keepsake people and lifeseed people');
  let chars = 0, people = 0;
  const bad = [];
  for (const place of PLACES) {
    for (let round = 0; round < 6; round++) {
      G.genRoster(place);
      for (const ch of G.generatedRoster || []) {
        chars++;
        for (const p of ((ch.lifeseed || {}).people || [])) {
          people++;
          if (!G.kinAgeOk(p.relation, ch.age || 30)) bad.push(`${ch.name} (${ch.age}) has a ${p.relation}`);
        }
        const sk = (ch.itemPersonal || {}).daughters_drawing;
        if (sk) {
          const m = /, (\d+)\. /.exec(sk.flavor || '');
          if (m && +m[1] < 18) bad.push(`${ch.name}'s sketch: ${sk.flavor}`);
        }
        for (const id of [...(ch.items || []), ...(ch.stashed || [])]) {
          const def = (G.data.items || []).find(i => i.id === id);
          if (def && def.kin && def.kin !== 'none' && !G.kinAgeOk(def.kin, ch.age || 30)) bad.push(`${ch.name} (${ch.age}) holds ${id} (${def.kin})`);
        }
      }
    }
  }
  T.ok('rosters generated', chars >= 60 && people >= chars, `${chars} characters, ${people} relatives`);
  T.ok('no character has a relative too young to be grown', bad.length === 0, bad.slice(0, 5).join(' | '));

  T.section('4. The words');
  const item = (G.data.items || []).find(i => i.id === 'daughters_drawing');
  T.ok('the keepsake is a grown daughter\'s sketch', /Sketch/.test(item.name) && !/crayon|six/i.test(item.flavor + ' ' + item.memory) && /twenty-four/.test(item.memory));
  const fates = ((G.data.lifeseeds || {}).kin || []).flatMap(k => (k.fates || []).map(f => k.relation + ': ' + f));
  T.ok('no lifeseed fate gives a relative a child\'s age', !fates.some(f => /\b(age|is|was) (one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/i.test(f)), fates.filter(f => /\bsix\b/i.test(f)).join(' | '));

  // The son is grown (decided 2026-12-16: "rewrite the son fates as an
  // adult's"): his own life, no child's custody, toys or school, and his
  // Taking line says he is grown.
  const son = (((G.data.lifeseeds || {}).kin || []).find(k => k.relation === 'son') || {}).fates || [];
  T.ok('the son\'s fates are a grown man\'s', son.length === 4 && !son.some(f => /other parent|truck on the road|shoes by the door|school|toy|bedtime|homework/i.test(f)) && son.some(f => /taken/.test(f) && /grown man/.test(f)) && son.some(f => /drove|work boots|driving/.test(f)), son.join(' | '));

  // The daughter too (decided 2026-12-17: the same rewrite as the son's):
  // no custody reading, her own home, and her Taking line gives her age.
  const daughter = (((G.data.lifeseeds || {}).kin || []).find(k => k.relation === 'daughter') || {}).fates || [];
  T.ok('the daughter\'s fates are a grown woman\'s', daughter.length === 4 && !daughter.some(f => /other parent|custody|school|toy|bedtime|homework/i.test(f)) && daughter.some(f => /own place/.test(f)) && daughter.some(f => /twenty-six/.test(f)), daughter.join(' | '));

  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
