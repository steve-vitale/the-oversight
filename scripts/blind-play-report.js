#!/usr/bin/env node
// blind-play-report.js: one blind-play run's notes and answers set beside
// its operator log (w11 2026-12-23; scripts/blind-play.js). For the operator
// only. Writes <ops>/<run>/report.md and prints it.
//
//   node scripts/blind-play-report.js <run> [<run> ...]
//
// Sections: commands per game day; the player's five answers per day beside
// the state at that day's end, with candidate disagreements between what
// they believe and what is true (keyword heuristics, flagged for a person
// to read, never a verdict); dead taps (nothing pressable under the finger,
// a disabled control, or no change on screen); repeated taps; screens the
// player kept coming back to; real choices against chores per day; time to
// the first real choice; the day each worry first appears; when they would
// stop; what was on offer and never touched; notes word for word.
'use strict';
const fs = require('fs');
const path = require('path');
const ODIR = process.env.BLIND_PLAY_OPS || require('path').join(require('os').tmpdir(), 'blind-ops');

const WORRY = {
  food: /\b(food|hung|starv|eat|meal|pantry|kcal|calor)/i,
  water: /\b(water|thirst|drink|dehydrat)/i,
  health: /\b(hurt|injur|health|wound|bleed|sick|ill|die\b|dying|death)/i,
  monsters: /\b(monster|creature|beast|hum|predator|attack|fight|tiger|wolf|thing)/i,
  people: /\b(people|villager|others|group|camp|trust|someone|strangers?)/i,
  cold: /\b(cold|winter|freez|warm|fire|wood)/i,
  confusion: /\b(confus|unclear|don'?t know|no idea|not sure|lost|what does|which)/i,
  boredom: /\b(bor|tedious|repetit|same thing|grind|chore)/i,
};
const rating = t => { const m = /\b([1-5])\b/.exec(t || ''); return m ? +m[1] : null; };
const norm = s => String(s || '').replace(/\d+/g, '#').replace(/\s+/g, ' ').trim().slice(0, 40);
const label = c => c ? (c.text || Object.entries(c.data || {}).map(([k, v]) => k + '=' + v).join(' ') || c.tag) : null;

function report(run) {
  const f = path.join(ODIR, run, 'operator.jsonl');
  const L = fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l));
  const start = L.find(r => r.kind === 'start') || {};
  const t0 = Date.parse(start.t || L[0].t);
  const acts = L.filter(r => r.kind === 'action');
  const looks = L.filter(r => r.kind === 'look');
  const answers = L.filter(r => r.kind === 'answer');
  const notes = L.filter(r => r.kind === 'note');
  const snaps = L.filter(r => r.kind === 'snapshot');
  const out = [];
  const P = s => out.push(s);
  P(`# Blind play: ${run}`);
  P('');
  P(`Seed ${start.seed}, landing ${start.region || 'fixed'}, start ${new Date(start.clockBase || 0).toISOString().slice(0, 10)}; ${acts.length} actions, ${looks.length} looks, ${notes.length} notes, ${answers.length} answers; ${L.filter(r => r.kind === 'error').length} operator errors, ${L.filter(r => r.kind === 'pageerror').length} page errors; ended: ${L.some(r => r.kind === 'ended') ? 'yes' : 'no'}.`);

  // Each command's game day: the day the action ended on (setup = before day 1).
  // An action counts on the day it was pressed (the Sleep that ends a day is that day's).
  const dayOf = r => { const d = r.kind === 'action' && r.dayBefore !== undefined ? r.dayBefore : r.day; return d == null ? 'setup' : d; };
  const cmds = L.filter(r => ['action', 'look', 'note', 'answer'].includes(r.kind));
  let lastDay = 'setup';
  for (const r of cmds) { if (r.kind === 'action' || r.kind === 'look') lastDay = dayOf(r); r._day = r.kind === 'answer' ? (r.askedForDay != null ? r.askedForDay : lastDay) : lastDay; }
  const byDay = {};
  for (const r of cmds) (byDay[r._day] = byDay[r._day] || []).push(r);
  P(''); P('## Commands per game day'); P('');
  P('| day | commands | actions | looks | answers+notes | minutes |'); P('|---|---|---|---|---|---|');
  for (const [d, rs] of Object.entries(byDay)) {
    const mins = (Date.parse(rs[rs.length - 1].t) - Date.parse(rs[0].t)) / 60000;
    P(`| ${d} | ${rs.length} | ${rs.filter(r => r.kind === 'action').length} | ${rs.filter(r => r.kind === 'look').length} | ${rs.filter(r => r.kind === 'answer' || r.kind === 'note').length} | ${mins.toFixed(1)} |`);
  }

  // Taps: dead, choice, chore.
  const taps = acts.filter(r => r.verb === 'tap');
  for (const r of taps) {
    const c = r.hit && r.hit.control;
    r._class = !c ? 'dead: nothing pressable' : c.disabled ? 'dead: disabled' : r.changed === false ? 'dead: no change' : (r.hit.siblingsEnabled >= 2 ? 'choice' : 'chore');
  }
  P(''); P('## Real choices against chores (taps that changed the screen)'); P('');
  P('A choice is a press among two or more live options on the same card; a chore is a press on a lone control (Continue, Sleep, a sheet\'s close). Heuristic: read the screens for the borderline ones.'); P('');
  P('| day | choices | chores | dead |'); P('|---|---|---|---|');
  const tDays = [...new Set(taps.map(dayOf))];
  for (const d of tDays) { const ts = taps.filter(r => dayOf(r) === d); P(`| ${d} | ${ts.filter(r => r._class === 'choice').length} | ${ts.filter(r => r._class === 'chore').length} | ${ts.filter(r => r._class.startsWith('dead')).length} |`); }
  const first = taps.find(r => dayOf(r) !== 'setup' && r._class === 'choice');
  P(''); P(first ? `First real choice in the game: command ${first.n}, ${((Date.parse(first.t) - t0) / 60000).toFixed(1)} min after start, day ${dayOf(first)}: "${label(first.hit.control)}".` : 'No real choice in the game was recorded.');

  P(''); P('## Dead taps'); P('');
  const dead = taps.filter(r => r._class.startsWith('dead'));
  if (!dead.length) P('None.');
  for (const r of dead) P(`- day ${dayOf(r)}, #${r.n} at (${r.x}, ${r.y}): ${r._class}; under the finger: ${r.hit && r.hit.at ? `${r.hit.at.tag} "${(r.hit.at.text || '').slice(0, 60)}"` : 'nothing'}`);

  P(''); P('## Repeated taps (same control, nothing changed in between)'); P('');
  let reps = 0;
  for (let i = 1; i < taps.length; i++) {
    const a = taps[i - 1], b = taps[i];
    if (a.hit && b.hit && a.hit.control && b.hit.control && label(a.hit.control) === label(b.hit.control) && a.fpAfter === b.fpBefore && b.changed === false) { reps++; P(`- day ${dayOf(b)}, #${a.n} and #${b.n}: "${label(b.hit.control)}"`); }
  }
  if (!reps) P('None.');

  P(''); P('## Screens the player kept returning to (same screen 3+ times in a day)'); P('');
  let loops = 0;
  for (const d of Object.keys(byDay)) {
    const fps = {};
    for (const r of L.filter(x => (x.kind === 'action' || x.kind === 'look') && String(dayOf(x)) === String(d))) { const fp = r.fpAfter || r.fp; if (!fp) continue; (fps[fp] = fps[fp] || { n: 0, text: r.screenText || '' }).n++; }
    for (const [fp, v] of Object.entries(fps)) if (v.n >= 3) { loops++; P(`- day ${d}: ${v.n} times — "${v.text.slice(0, 120)}"`); }
  }
  if (!loops) P('None.');

  P(''); P('## The day\'s answers beside the state'); P('');
  const days = [...new Set(answers.map(a => a.askedForDay))];
  const worryFirst = {}, ratings = [];
  for (const d of days) {
    const as = answers.filter(a => a.askedForDay === d);
    const snap = d === 'end' ? (L.filter(r => r.kind === 'ended').pop() || {}).game : (snaps.find(s => s.prevDay === d) || {}).game;
    const st = (snap && snap.status) || {};
    P(`### Day ${d}`); P('');
    for (const a of as) P(`${a.q}. ${a.question}  \n> ${a.text.replace(/\n/g, ' ')}`);
    P('');
    if (snap) P(`State at the day's end: kcal ${snap.kcal}, health ${st.health}, water ${st.hydration}, pantry ${snap.pantryDays} days, ${snap.roster} people, ${snap.tile}${snap.inCombat ? ', in a fight' : ''}.`);
    const all = as.map(a => a.text).join(' '), worry = (as.find(a => a.q === 3) || {}).text || '';
    const flags = [];
    if (snap) {
      if (WORRY.food.test(worry) && (snap.pantryDays || 0) >= 5 && (snap.kcal || 0) >= 1500) flags.push('worries about food; the pantry holds 5+ days and the bearer is fed');
      if (!WORRY.food.test(all) && ((snap.kcal || 0) < 600 || (snap.pantryDays != null && snap.pantryDays < 1))) flags.push('the bearer or pantry is near empty; no answer mentions food');
      if (!WORRY.water.test(all) && st.hydration != null && st.hydration < 40) flags.push('water is low; no answer mentions it');
      if (!WORRY.health.test(all) && st.health != null && st.health < 50) flags.push('health is under half; no answer mentions it');
      const prev = snaps.filter(s => s.game && s.game.roster != null && (s.prevDay == null || s.prevDay < d)).pop();
      if (prev && snap.roster < prev.game.roster && !/\b(die|dead|died|lost|gone|left)\b/i.test(all)) flags.push(`people fell from ${prev.game.roster} to ${snap.roster}; no answer mentions it`);
    }
    P(flags.length ? 'Candidate disagreements: ' + flags.join('; ') + '.' : 'Candidate disagreements: none found by the keyword checks.');
    P('');
    for (const [k, re] of Object.entries(WORRY)) if (re.test(worry) && worryFirst[k] == null) worryFirst[k] = d;
    const r5 = rating((as.find(a => a.q === 5) || {}).text);
    ratings.push([d, r5]);
  }
  P('## Worries: the day each first appears (question 3)'); P('');
  P(Object.keys(worryFirst).length ? Object.entries(worryFirst).map(([k, d]) => `${k}: day ${d}`).join('; ') : 'None matched.');
  P(''); P('## Would they play another day (question 5)'); P('');
  P(ratings.map(([d, r]) => `day ${d}: ${r == null ? '?' : r}`).join('; ') || 'No answers.');
  const stop = ratings.find(([, r]) => r != null && r <= 2);
  P(stop ? `First day at 2 or less: ${stop[0]}.` : 'Never at 2 or less.');

  P(''); P('## On offer and never touched (in game days)'); P('');
  const offered = {}, touched = new Set(taps.filter(r => r.hit && r.hit.control).map(r => norm(label(r.hit.control))));
  for (const r of L.filter(x => (x.kind === 'look' || x.kind === 'action') && x.day != null)) for (const o of r.offers || []) { const k = norm(label(o)); if (k && !o.disabled) offered[k] = (offered[k] || 0) + 1; }
  const never = Object.entries(offered).filter(([k]) => !touched.has(k)).sort((a, b) => b[1] - a[1]);
  P(never.length ? never.slice(0, 60).map(([k, n]) => `- "${k}" (on ${n} screens)`).join('\n') : 'Everything offered was touched.');

  P(''); P('## Notes, word for word'); P('');
  P(notes.length ? notes.map(n => `- day ${n.day}: ${n.text}`).join('\n') : 'None.');
  const md = out.join('\n') + '\n';
  fs.writeFileSync(path.join(ODIR, run, 'report.md'), md);
  return md;
}

if (require.main === module) {
  const runs = process.argv.slice(2);
  if (!runs.length) { console.error('usage: node scripts/blind-play-report.js <run> [<run> ...]'); process.exit(2); }
  for (const r of runs) process.stdout.write(report(r) + '\n');
}
module.exports = { report };
