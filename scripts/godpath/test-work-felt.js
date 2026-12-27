#!/usr/bin/env node
// What work leaves in people is felt, not named (2026-12-24). Every kind of
// work, every step of it, for the bearer and for a villager: something is
// said, and it carries no track, level, count or XP. The choice the System
// holds out stays open. Also the hall's roster, a deed that helped another
// along, and the first gift. The sheet itself: screen-truth/w-work-felt.js.
// Usage: node scripts/godpath/test-work-felt.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('work-felt');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 9;
const NAMED = /\blevel|LEVEL|\bXP\b|\btrack\b|\btier\b|deepen|\b(Combat|Field|Social|Craft|Strange) ?\d|\bL\d|\d/;

(async () => {
  const G = await K.load({ seed });
  K.newRun(G); G.state.systemArrived = true;
  const s = G.state.scholar, v = G.state.village, D = G.data.tracks, steps = D.thresholds;
  // everything said, by whoever, and everything written down
  const hear = fn => {
    const h = K.captureSays(G), sys = G.sysSay, note = G.journalNote; const out = [];
    G.sysSay = t => { out.push(t); }; G.journalNote = (a, b, t) => { out.push(String(t)); };
    try { fn(); } finally { h.restore(); G.sysSay = sys; G.journalNote = note; }
    return h.concat(out);
  };
  const vid = v.roster.find(x => x !== G.villagerId), vname = G.displayName(vid);
  // gifts, people, and what a learned skill does (its numbers are its effect, not a level)
  const names = G.data.abilities.map(a => a.name).concat(vname, (G.data.knowledge || []).flatMap(k => Object.values(k.levels || {}))).sort((a, b) => b.length - a.length);
  const bare = l => names.reduce((t, n) => t.split(n).join(''), l);

  for (const who of ['bearer', 'villager']) {
    const bad = [], silent = [], shut = [], first = {};
    for (const track of D.tracks) steps.forEach((need, i) => {
      s.abilities = []; s.backgroundAbilities = []; s.abilityChoices = null; s.levelUpQueue = []; s.pendingEvolution = null;
      let said, open = true;
      if (who === 'bearer') {
        const t = G.playerTracks()[track]; t.xp = need - 1; t.level = i; t.skilled = i;
        said = hear(() => G.gainTrackXP('player', track, 1, 'test'));
        open = (s.abilityChoices || []).length === 3;
      } else {
        const x = G.npcXp(vid); x[track] = need - 1; x.granted[track] = i; x.skilled[track] = i; x.sheets = [];
        v.npcAbilities = {}; v.npcSkills = {};
        const know = G._knowsTooLittle, no = G.villagerRefusesSystem; G._knowsTooLittle = () => false; G.villagerRefusesSystem = () => ({ refuses: false });
        try { said = hear(() => G.gainTrackXP(vid, track, 1, 'test')); } finally { G._knowsTooLittle = know; G.villagerRefusesSystem = no; }
        open = (v.npcAbilities[vid] || []).length === 1;
      }
      if (!said.length) silent.push(track + i);
      if (!open) shut.push(track + i);
      for (const l of said) if (NAMED.test(bare(l))) bad.push(track + i + ': ' + l);
      (first[track] = first[track] || new Set()).add(said.map(bare).join(' '));
    });
    T.ok(who + ': every step of every kind of work is felt', !silent.length, silent.join());
    T.ok(who + ': no track, level or count', !bad.length, bad.slice(0, 3).join(' / '));
    T.ok(who + ': the choice still comes', !shut.length, shut.join());
    T.ok(who + ': more than one line for each kind', D.tracks.every(t => first[t].size >= 3), JSON.stringify(D.tracks.map(t => first[t].size)));
  }

  const F = D.felt;
  T.ok('every kind of work has its lines, and a heading for the choice', D.tracks.every(t => F.own[t].length >= 3 && F.seen[t].length >= 3 && F.seen[t].every(l => l.includes('{name}')) && F.asks[t]));
  T.ok('no written line names it', !JSON.stringify([F.asks, F.own, F.seen, F.taught]).replace(/"(combat|field|social|craft|strange)":/g, '').match(NAMED));

  G.npcXp(vid).sheets = [{ track: 'craft', level: 2 }];
  G.officeRoster = () => ({ available: true, stale: 0, snapshot: { day: 1 }, entries: [{ id: vid, name: 'A', health: 90, abilities: [], gear: [], skills: [], tracks: [{ track: 'craft', level: 3 }], sheets: 1 }] });
  T.ok('the hall roster lists nobody by level', !/level|track|Craft \d/i.test(G.officeRosterHTML().replace(/<[^>]*>/g, ' ')), G.officeRosterHTML().replace(/<[^>]*>/g, ' ').slice(0, 300));
  const sid = Object.keys(D.synergies).find(k => !k.startsWith('_'));
  s.abilityChoices = null; const syn = hear(() => G.creditSynergy('player', sid));
  T.ok('one piece of work helping another is felt', syn.length > 0 && !syn.some(l => NAMED.test(bare(l))), JSON.stringify(syn));
  const knack = K.readSrc('src/js/spawn-knack.js').match(/this\.say\(`💭 \$\{choice\.name\}[^`]*`/);
  T.ok('the first gift says it answers to being used, in plain words', !!knack && /when you use it/.test(knack[0]) && !/deepen|level|abilit/i.test(knack[0]), knack && knack[0]);

  T.ok('control: the old lines are caught', ['◈ LEVEL UP — CRAFT 3. "Pick one."', '🌲 Field 2: the work taught you it.', 'The System notes it: +2 craft XP.', 'Three offers at Craft 3.', 'It deepens with use.'].every(l => NAMED.test(l)));
  T.ok('control: an ordinary line is not', !NAMED.test('You eat, and the fire is warm.'));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
