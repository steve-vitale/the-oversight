// @ontology
// system: table-talk
// description: People in the world wonder early who would speak for them (blind study 1, 2026-12-23: none of four players could say how you win, or had noticed the Table in the game). Somebody asks at the fire who would be sent if everyone were asked to sit down; somebody half hears a question about us under the jingle; a neighbour keeps a chair. Later, a run that stands a little short of a seat hears what is missing as people would say it, about the world. Nobody says "table" before it can be offered.
// provides:
//   - tableTalkTonight() -> {id, vid, text} | null: at the day's end, the one thing somebody says for the coming dawn (kept with nightNote)
//   - tableTalkBoast(ov) -> '' | the neighbour's boast, once a run (betrayal.js villageTalk)
//   - tableTalkMissing() -> [topic] what the seat still wants, as topics people could speak of; [] when it is far off, taken or already earned
// rules:
//   - could_know: people wonder and guess; nobody knows of anything being arranged (code: BEATS, BOAST)
//   - no_spoilers: Steve 2026-10-14 (commit 410818dcd1), "Not just greyed out before 90, nonexistent. Don't spoil the game for them." No line here says "table" or implies a known place or event; no number, no list (code: BEATS, BOAST, GAPS)
//   - gaps_are_about_the_world: from day 35, with three things or fewer missing, one topic at a time, nine days apart; a topic comes round again only after the others (code: tableTalkMissing, tableTalkTonight)
//   - where_if_known: only for a kind Haven has not yet stood in front of (deedState().wavesFaced), the speaker says where one is: somebody at Haven who fought one there and remembers it, or ground Haven knows a resident of that kind keeps (heldKnown). A kind already faced is never pointed at, since meeting it again counts for nothing (code: metOne)
//   - one_voice: somebody at Haven that evening who you can hear, someone whose name you know when there is one; no dice, the day and their id choose (code: voice)
// consumes:
//   - tableSeat (table.js), lesserWaveGaps (table.js), progState, deedState (progression.js), heldMapMarks and heldKnown (heldPlaces.js), village.monsterSightings (villager-objectives.js), nightNote (nightWord.js), callName (favor-water.js), nameKnown, npcTemper, npcNode, endDay (wrapped), state.tableTalk, state.systemArrived
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S || !S.Game) return;
  const G = S.Game;
  const day = () => ((G.state && G.state.scholar) || {}).day || 0;
  const mem = () => G.state.tableTalk || (G.state.tableTalk = { said: {}, gapDay: 0 });
  const arrived = () => !!G.state.systemArrived;

  const BEATS = [
    { id: 'who', when: () => day() >= 2 && !arrived(), by: {
      bold: '"Somebody did this," {n} says over the fire. "So somebody can be sat down with. I\'d want to be the one sitting."',
      warm: '"If they ever ask us to sit down and talk it over," {n} says, "all of us, people, who would we send?" Nobody has an answer.',
      cautious: '"They\'ll want someone to speak for us one day," {n} says. "I keep thinking it\'ll be whoever happens to be standing there."',
      other: '{n} sets out one more cup than there are people. "In case we\'re asked to send somebody." Send them where? "Wherever you\'d go to ask for it all back."',
    } },
    { id: 'heard', when: () => arrived() && day() >= 8, by: {
      other: '{n} was up in the night and heard it under the jingle, very small, not selling anything: "...and who speaks for them?" Did you hear it too? You didn\'t.',
    } },
    { id: 'enough', when: () => arrived() && day() >= 14 && !!mem().said.heard, by: {
      other: '{n} counts it off on both hands: what Haven stood up to, who it fed, who still speaks to it. "If somebody had to stand up and say what we are," {n} says, "would that be enough?"',
    } },
  ];
  const BOAST = {
    fisher: 'They\'ve built a chair, a good one, and nobody sits in it. "That\'s for when somebody comes to ask who we are," someone tells you. Who\'s coming? A shrug. The chair has been oiled.',
    forager: '"When they want to hear from people," one of them says, "it\'ll be one of ours." There is a chair put by for it. "We\'ve been here longest." You\'ve all been here the same number of days.',
    farmer: '"They\'ll only listen to someone who can feed the rest," a farmer tells you. "So that\'ll be us." Who will? A look upward, and back to the dirt.',
    scavenger: 'Somebody has painted a number on a chair. "Ours. You get one if you\'ve done enough that they can\'t not ask you." It is a very ordinary chair.',
  };
  // The lesser seat's bars (table.js tableSeat), as somebody would notice them.
  const GAPS = {
    // The first kinds still walk (old waves never leave the wild), only fewer
    // among the new; the line says so, and that having met them matters if
    // anyone ever asks what Haven is (w10 2026-12-26: the old line said they
    // were gone, and pointed at kinds already met).
    early: { short: d => G.lesserWaveGaps(d).early && ((d.w1 | 0) < 4 || (d.w2 | 0) < 4), text: '"The first ones are still out there," {n} says, "the ones from when we got here, thinner on the ground now. Some of them we only ever heard. If anyone ever asks what Haven has stood in front of, I want to say all of them."', waves: d => [(d.w1 | 0) < 4 ? 1 : 0, (d.w2 | 0) < 4 ? 2 : 0] },
    late: { short: d => (G.lesserWaveGaps(d).early && (d.w3 | 0) < 3) || (d.w4 | 0) < 2 || (d.w5 | 0) < 1, text: '"There are things out there by now," {n} says, "that we\'ve only got other people\'s word for."', waves: d => [(G.lesserWaveGaps(d).early && (d.w3 | 0) < 3) ? 3 : 0, (d.w4 | 0) < 2 ? 4 : 0, (d.w5 | 0) < 1 ? 5 : 0] },
    contests: { short: d => (d.contestsN | 0) < 3, text: '"They\'ve not had us up in front of everybody much," {n} says. "I sleep in my shoes."' },
    crises: { short: d => (d.crisesN | 0) < 2, text: '"It\'s been a lucky sort of run," {n} says, and touches wood. "One more real scare and I\'d know what we are."' },
    name: { short: d => !/^(regional|national|global)$/.test(d.rank || ''), text: '"Past the ridge nobody could tell you where Haven is," {n} says. "I don\'t know if that\'s safe or just quiet."' },
    stranger: { short: d => (d.stage | 0) < 2, text: '"It still talks to you like you landed yesterday," {n} says, meaning the sky.' },
    keepsake: { short: d => !d.foodDeeds, text: '"You\'ve never told anyone here what the things you carried in are for," {n} says. "Everyone\'s got one. Nobody says."' },
    standing: { short: d => (d.ladderPeakStage | 0) < 1, text: '"We get by," {n} says. "Getting by isn\'t the same as standing for something."' },
  };

  // Where one of the missing kinds is, if Haven knows: a kind of these waves
  // nobody here has stood in front of yet (a kind already faced counts for
  // nothing again), that somebody at Haven fought and remembers (their own
  // memory: state.village.monsterSightings), or that keeps to ground Haven
  // knows of (heldKnown: seen, scouted or told). '' when nobody really knows.
  function metOne(waves) {
    const v = G.state.village || {}, home = G.favorHomePoint && G.favorHomePoint(), store = v.monsterSightings || {};
    if (!home) return '';
    let faced = {};
    try { faced = (G.deedState && G.deedState().wavesFaced) || {}; } catch (e) { console.warn('[table-talk] faced', e); }
    const missing = mid => { if (!mid || faced[mid]) return false; const def = (G.data.monsters || []).find(x => x.id === mid); return !!def && waves.includes(def.wave || 1); };
    let best = null;
    for (const vid of (v.roster || [])) {
      const p = G.getPerson && G.getPerson(vid);
      if (!p || p.dead) continue;
      for (const m of (store[vid] || [])) {
        if (missing(m.mid) && (!best || m.day > best.day)) best = { vid, day: m.day, dx: m.tx - home.x, dy: m.ty - home.y };
      }
    }
    if (!best) {
      try {
        for (const mk of (G.heldMapMarks ? G.heldMapMarks() : [])) {
          if (mk.state !== 'held') continue;
          const k = G.heldKnown(mk.x, mk.y);
          if (k && missing(k.mid) && (!best || (k.day || 0) > best.day)) best = { vid: null, day: k.day || 0, dx: mk.x - home.x, dy: mk.y - home.y };
        }
      } catch (e) { console.warn('[table-talk] held', e); }
    }
    if (!best || (!best.dx && !best.dy)) return '';
    const ax = Math.abs(best.dx), ay = Math.abs(best.dy);
    const way = (ay * 2 >= ax ? (best.dy < 0 ? 'north' : 'south') : '') + (ax * 2 >= ay ? (best.dx < 0 ? 'west' : 'east') : '');
    if (!best.vid) return ` One of them keeps to its own ground out to the ${way}. Nobody here has stood in front of it yet.`;
    return ` ${say(best.vid, '{n}')} fought one, out to the ${way}. It may be there yet.`;
  }
  function voice() {
    const v = G.state.village || {}, hx = v.px ?? 4, hy = v.py ?? 4;
    const here = (v.roster || []).filter(id => {
      if (id === G.villagerId) return false;
      try { const p = G.getPerson && G.getPerson(id), n = G.npcNode && G.npcNode(id); return p && !p.dead && n && n.nx === hx && n.ny === hy; }
      catch (e) { console.warn('[table-talk] voice', e); return false; }
    }).sort();
    const named = here.filter(id => G.nameKnown && G.nameKnown(id)), from = named.length ? named : here;
    return from.length ? from[(day() * 7) % from.length] : null;
  }
  function say(vid, t) {
    let n = 'Someone';
    try { n = G.callName(vid) || n; } catch (e) { console.warn('[table-talk] name', e); }
    const s = t.replace(/\{n\}/g, n);
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  Object.assign(G, {
    tableTalkMissing() {
      try {
        if (!arrived() || this.over || day() < 35 || this.progState().tableDone) return [];
        const r = this.tableSeat();
        if (!r || r.seat !== 'none') return [];
        const out = Object.keys(GAPS).filter(k => GAPS[k].short(r.detail || {}));
        return out.length <= 3 ? out : [];
      } catch (e) { console.warn('[table-talk] missing', e); return []; }
    },
    tableTalkTonight() {
      if (!this.state || this.over || !this.nightNote) return null;
      const m = mem(), d = day(), beat = BEATS.find(b => !m.said[b.id] && b.when());
      const vid = voice();
      if (!vid) return null;
      let id = '', text = '';
      if (beat) {
        let t = ''; try { t = this.npcTemper ? this.npcTemper(vid) : ''; } catch (e) { console.warn('[table-talk] temper', e); }
        id = beat.id; text = say(vid, beat.by[t] || beat.by.other);
      } else {
        if (m.gapDay && d - m.gapDay < 9) return null;
        const k = this.tableTalkMissing().sort((a, b) => (m.said['gap:' + a] || 0) - (m.said['gap:' + b] || 0))[0];
        if (!k) return null;
        id = 'gap:' + k; m.gapDay = d; text = say(vid, GAPS[k].text);
        if (GAPS[k].waves) text += metOne(GAPS[k].waves(this.tableSeat().detail || {}).filter(Boolean));
      }
      m.said[id] = d;
      this.nightNote('talk', text);
      return { id, vid, text };
    },
    tableTalkBoast(ov) {
      const m = mem();
      if (!arrived() || m.said.boast || !ov) return '';
      m.said.boast = day();
      return BOAST[(ov.knowledgeProfile || {}).focus] || BOAST.scavenger;
    },
  });

  // The day's end, before the day turns: the line is for the coming dawn.
  const _end = G.endDay;
  if (typeof _end === 'function') G.endDay = function () {
    try { this.tableTalkTonight(); } catch (e) { console.warn('[table-talk] tonight', e); }
    return _end.apply(this, arguments);
  };
})();
