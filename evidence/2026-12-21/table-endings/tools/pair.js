// node pair.js dir...  -> winners vs losers at the same landing (w5-r4 part 3)
const { rows: R0 } = (() => { const all = []; for (const d of process.argv.slice(2)) { process.argv[2] = d; delete require.cache[require.resolve('./sum.js')]; all.push(...require('./sum.js').rows); } return { rows: all }; })();
const pick = (r, d) => { // the sample nearest day d (or the sitting snapshot)
  if (r.sitSnap && (d == null || d === r.sit)) return r.sitSnap;
  const s = (r.samples || []).filter(x => d == null || x.day <= d); return s[s.length - 1] || r.endSnap; };
function prof(r, d) {
  const s = pick(r, d) || {}, f = s.facts || {}, sd = s.seatDetail || {};
  return { day: s.day, roster: s.roster, pantry: s.pantry, wave: f.wave, w4: sd.w4, w5: sd.w5, contests: sd.contestsN, crises: sd.crisesN, rank: sd.rank, stage: sd.stage, ladderPeak: (s.ladder || {}).peak, ladderPts: (s.ladder || {}).counted, capstone: !!(s.ladder || {}).capstone,
    vets: f.veterans, lateKills: f.lateKills, discovered: f.discovered, practice: f.practice, keepsake: f.keepsake, abilities: (s.abilities || []).length, cls: s.cls && (s.cls.id || s.cls.name || s.cls) || null, bearers: f.bearers, seat: s.seat,
    hungryShare: r.residentDays ? +(r.hungry / r.residentDays).toFixed(3) : null, lowPantry: r.lowPantryDays, maxRoster: r.maxRoster };
}
for (const pol of [...new Set(R0.map(r => r.policy))]) {
  const R = R0.filter(r => r.policy === pol);
  const won = R.filter(r => r.end.cat === 'table-won');
  console.log(`\n== ${pol}: ${won.length} wins of ${R.length} ==`);
  for (const w of won) {
    const same = R.filter(r => r !== w && r.region === w.region && r.season === w.season && r.end.cat !== 'table-won');
    console.log(`WIN ${w.seed} ${w.region}/${w.season} sit d${w.sit} ${w.seat} ${w.door} open ${w.open}: ${JSON.stringify(prof(w))}`);
    for (const l of same) console.log(`  vs ${l.seed} ${l.end.cat}${l.end.sub ? '(' + l.end.sub + ')' : ''} d${l.end.day}${l.sit != null ? ' sit d' + l.sit + ' ' + l.door + ' open ' + l.open : ''}: ${JSON.stringify(prof(l, l.sit != null ? l.sit : Math.min(w.sit, l.end.day)))}`);
  }
}
