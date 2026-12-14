/* Print one run as the player would read it: decisions, picks and the feed.
 * Usage: node scripts/seasons/trace.js [seed] [policy] [--brief] */
'use strict';
const kit = require('./kit');
const { makeBot, POLICIES } = require('./bots');
const S = kit.load();
const seed = process.argv[2] || 'bal0', policy = process.argv[3] || 'strong', brief = process.argv.includes('--brief');
const bot = makeBot(policy, POLICIES[policy], /^bal\d+$/.test(seed) ? +seed.slice(3) : seed);
let st = S.setup.newRun({ seed, mode: 'season' }, { runs: 5 });
let seen = 0;
const flush = () => { for (const f of st.feed) if (f.n > seen) { if (!brief) console.log('   ' + f.text); seen = f.n; } };
while (!st.over) {
  flush();
  const all = S.core.options(st), en = all.filter(o => !o.disabled);
  const id = bot(st, en, all);
  const o = en.find(x => x.id === id);
  const k = st.decision.kind;
  if (k === 'supper' || k === 'hunger' || !brief) console.log(`D${st.day} ${st.slot} [${k}] -> ${o.label}${o.detail ? ' | ' + o.detail : ''}  (hp ${st.you ? st.you.hp + "/" + S.build.hpMax(st) : "-"} fuel ${st.you ? st.you.fuel : "-"} stores ${st.stores} ppl ${S.world.living(st).length})`);
  st = S.core.act(st, id);
}
flush();
console.log('OVER', JSON.stringify(st.over));
