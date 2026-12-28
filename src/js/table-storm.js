// @ontology
// system: table-storm
// description: The Storm path — the chaos road's door (Steve 2026-11-19: "Chaos must actually be a viable strategy- how does it get you to the table?"). The table has to decide what to do with a fire that burned its neighbours down. Three beats: the footage of fire, the delegates close ranks, the branch twist. Meters in tension: awe (the table's fascination, the bar the door closes on) vs alarm (the table closing ranks against Haven; alarm 5 fails the door, like the Feared curdle). Earned by chaos deeds on the record (roads.js roadsState().chaosLog: plunders, sown feuds, broken polities, baited titans), never by godhood. Light = the wildfire that clears ground; dark = the storm that wants more. [needs-eyes: the lead's reading of the chaos road at the Table]
// provides: (registers via tableRegisterPath; no new Game methods)
// consumes: tableState(), tableRunBeat(), tableFinals(), tableFail(), say; havenRoads(), roadsState(), state.chaosRealm (roads.js, guarded: absent reads as no chaos)
// Load AFTER table.js.
(function () {
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;

  function meterLine(T) {
    return Game.tableMetersWords(T, [['awe', 'awe'], ['alarm', 'alarm']]);
  }
  // chaosRead: the chaos road's record, read defensively. A missing roads
  // module reads as no chaos at all: the door fails closed.
  function chaosRead(G) {
    const out = { log: [], deeds: 0, victims: 0, feuds: 0, plunders: 0, baits: 0, polities: 0, realm: false, score: 0 };
    try {
      const rs = (typeof G.roadsState === 'function') ? (G.roadsState() || {}) : {};
      out.log = Array.isArray(rs.chaosLog) ? rs.chaosLog : [];
      out.deeds = out.log.length;
      const seen = {};
      for (const e of out.log) {
        if (!e) continue;
        if (e.target != null) seen[e.target] = 1;
        if (e.kind === 'feud') out.feuds++;
        else if (e.kind === 'plunder') out.plunders++;
        else if (e.kind === 'bait') out.baits++;
        else if (e.kind === 'polity') out.polities++;
      }
      out.victims = Object.keys(seen).length;
      out.polities = Math.max(out.polities, (rs.brokenPolities | 0));
    } catch (e) { console.warn('[table-storm] roadsState', e && e.message); }
    try { out.realm = !!(G.state && G.state.chaosRealm); } catch (e) { console.warn('[table-storm] chaosRealm', e && e.message); }
    try {
      const r = (typeof G.havenRoads === 'function') ? (G.havenRoads() || {}) : {};
      out.score = Number(r.chaos) || 0;
    } catch (e) { console.warn('[table-storm] havenRoads', e && e.message); }
    return out;
  }
  // Who came in out of the smoke: captives and people who left a burning
  // neighbour for Haven (membership.js homeOf records where each came from).
  function refugees(G) {
    try {
      const v = G.state.village || {};
      const live = new Set(v.roster || []);
      return Object.keys(v.homeOf || {}).filter(id => live.has(id)).length;
    } catch (e) { console.warn('[table-storm] refugees', e && e.message); return 0; }
  }
  // alarmCheck: the table closing ranks is ABSOLUTE, like the Feared curdle.
  // Every move that frightens the delegates risks it at alarm 5. Firebreak
  // (light) halves alarm gains, the same way Oathbound halves horror.
  function alarmCheck(extra) {
    return function (T) {
      const e = (typeof extra === 'function') ? extra.call(this, T) : extra;
      const m = T.meters || {};
      let gain = ((e && e.alarm) | 0);
      const mult = (T.abilMods && T.abilMods.alarmMult) || 1;
      if (gain > 0) gain = Math.max(0, Math.floor(gain * mult));
      if (((m.alarm | 0) + gain) >= 5) {
        return Object.assign({}, e, { fail: 'the delegates closed ranks — every fire at the table agreed, at last, on one thing: you' });
      }
      return e;
    };
  }

  const DEF = {
    id: 'storm',
    name: 'the Storm',
    minSeat: 'lesser',
    showGenre: 'the disaster special',
    showLive: 'the disaster special: WHO LIT THE REGION',
    openLine: 'The ring of light has a map of your region on it, and half the map is smoke. "There it is," the System says, delighted, to nobody in particular. "The fire that burned its neighbours down." The table has to decide what to do with you.',
    prereq(seat) {
      if (!seat || seat.seat === 'none') return { earned: false, strength: 0, why: 'No seat at the table.' };
      const c = chaosRead(this);
      if (c.deeds < 3) return { earned: false, strength: 0, why: `The table has seen bigger fires (your deeds of chaos on the record: ${this.tableNearWords(c.deeds, 3)}).` };
      const strength = Math.min(100, 20 + c.deeds * 4 + c.victims * 5 + c.polities * 10 + (c.realm ? 15 : 0) + Math.min(10, Math.round(c.score / 10)));
      return { earned: true, strength, why: `Deeds of chaos against ${c.victims === 1 ? 'a single fire' : 'fire after fire'}${c.polities ? `, ${c.polities > 1 ? 'realms' : 'a realm'} broken` : ''}. The region is smoke, and the table watched it burn.` };
    },
    abilities: {
      shared: [
        { id: 'eye-of-storm', name: 'Eye of the Storm', desc: 'Everything around you is moving. You are not. You start with a little awe.', grant: { awe: 1 } },
        { id: 'smoke-reader', name: 'Smoke Reader', desc: 'You know which delegates hate each other. You made a living of it.' },
      ],
      light: [
        { id: 'firebreak', name: 'Firebreak', desc: 'You burned what was rotten and stopped. The table\'s alarm grows half as fast.', grant: { abilMods: { alarmMult: 0.5 } } },
        { id: 'new-growth', name: 'New Growth', desc: 'Something grew where you burned. (Offered in the final beat.)' },
      ],
      dark: [
        { id: 'wildfire', name: 'Wildfire', desc: 'Every fire you lit is in the room with you. Awe grows, and so does alarm.', grant: { awe: 2, alarm: 1 } },
        { id: 'kindling', name: 'Kindling', desc: 'The table is made of wood too. (Offered in the final beat.)' },
      ],
    },
    beats: [
      {
        say: function () {
          const c = chaosRead(Game);
          return [`BEAT ONE — THE FOOTAGE OF FIRE. The table plays your region back to you: ${c.plunders ? (c.plunders === 1 ? 'a raid that took and left' : 'raid after raid that took and left') : 'no raids'}, ${c.feuds ? (c.feuds === 1 ? 'a feud you started between other people' : 'feud after feud you started between other people') : 'no feuds'}${c.polities ? `, a realm coming apart in the middle of a sentence` : ''}${c.baits ? `, a titan walking into someone else's fields because you led it there` : ''}. "Explain yourself," a delegate says. The System shushes it. It wants to hear this too.`];
        },
        meterLine,
        choices: function () {
          const fled = refugees(Game);
          return [
            { id: 'own', label: 'Own it. Every fire.', effects: alarmCheck({ awe: 2, alarm: 1 }), say: ['"I lit them." No excuse, no reason given. The table has never heard a contestant say that. It is very quiet, and very interested.'] },
            { id: 'show', label: 'Blame the show. The System wanted drama.', effects: alarmCheck({ awe: 1, alarm: -1 }), say: ['"You built a game that pays for fires. I played it." The System laughs too loud. The delegates look at the System, and for one beat, not at you.'] },
            {
              id: 'ashes', label: `Show what grew in the ashes.${fled ? ` (${fled === 1 ? 'someone' : 'people'} came to Haven)` : ''}`,
              effects: alarmCheck({ awe: fled >= 3 ? 2 : 1, alarm: -2 }),
              say: [fled
                ? `You show them the faces: ${fled === 1 ? 'someone' : 'people'} who came out of the smoke and found a fire that was still burning, on purpose, for them. The table didn't know chaos had a door in it.`
                : 'You show them the ashes and what is growing there. It is mostly weeds. The table looks anyway; weeds are a start.'],
            },
          ];
        },
      },
      {
        say: ['BEAT TWO — THE DELEGATES CLOSE RANKS. The other fires at the table have started talking to each other, which they never do. They are talking about Haven. A coalition is forming in real time, on camera, against you. "Well," the System says. "Do something."'],
        meterLine,
        choices: function () {
          const c = chaosRead(Game);
          return [
            { id: 'sow', label: 'Sow the feud at the table itself.', effects: alarmCheck({ awe: c.feuds >= 2 ? 4 : 3, alarm: 2 }), say: [c.feuds >= 2 ? 'You have done this before, twice, to people who loved each other more. Three words to one delegate, one look to another. The coalition is arguing about seating within a minute.' : 'You lean over and tell one delegate what another said about it. It is true. That is the trick. The coalition stops being one.'] },
            { id: 'aim', label: 'Offer to be the storm they aim.', effects: alarmCheck({ awe: 2, alarm: -1 }), say: ['"You all have enemies. I have a habit." Silence. Then, one by one, the delegates start doing arithmetic about whom they would point you at.'] },
            { id: 'unite', label: 'Let them unite against you. Show them they can\'t.', effects: alarmCheck({ awe: 2, alarm: 2 }), say: ['You let the coalition finish forming. Then you name, one by one, which of them you could break and how. You never raise your voice. The coalition is still a coalition. It is just much quieter.'] },
          ];
        },
      },
      {
        say: function (T) {
          if ((T.branch || 'light') === 'light') return ['THE CLEARING — the table has decided you are a wildfire, and wildfires have a use. "Things grow after," the System says, like it read it somewhere. "Show us what grows."'];
          return ['THE APPETITE — the table has decided you are a storm, and storms want more. "One more," the System whispers, thrilled. "Burn one more thing, here, live. The ratings are a cliff and we are going over it together."'];
        },
        meterLine,
        choices: function (T) {
          if ((T.branch || 'light') === 'light') return [
            { id: 'clear', label: 'Hand the burned ground back to the people who lived on it.', effects: alarmCheck({ awe: 2, alarm: -1 }), say: ['You give the map back: these fields, to those fires, rebuilt their own way. The table did not know you could stop. That is the frightening part, and the beautiful one.'] },
            { id: 'growth', label: 'New Growth: plant Haven\'s seed in the ash.', effects: alarmCheck({ awe: 3, alarm: 1 }), say: ['You put a bag of Haven\'s seed on the table, open. The delegates stare at it. A fire that keeps seed in its pocket for afterwards.'] },
          ];
          return [
            { id: 'kindling', label: 'Kindling: burn the table\'s own seating chart.', effects: alarmCheck({ awe: 3, alarm: 2 }), say: ['You read the seating chart out loud: who sits by whom, and why, and what that costs each of them. Three delegates move their chairs. The order of the table is smoke now too.'] },
            { id: 'promise', label: 'Promise them more. Somewhere else.', effects: alarmCheck({ awe: 2, alarm: 1 }), say: ['"Not here. Not you." You smile at the whole table, one delegate at a time. Every one of them hears "not yet."'] },
          ];
        },
      },
    ],
    failure: {
      beat: 'The ring dims. The fires at the table agreed on something, finally, and it was you. A storm that unites its enemies has done their organising for them.',
      offerLine: 'The table does not punish failure with death. It punishes it with smaller doors.',
    },
    finals: {
      light: [
        { id: 'clearing', label: 'Leave the ground cleared.', outcome: ['Humanity leaves the table as the wildfire that knew when to stop. The region rebuilds on the ash: new fires, new names, no old realm left to tell them how. The galaxy files you under natural disasters, the useful kind, and sends a polite letter every hundred years to ask if you are still out.'] },
        { id: 'sentinel', label: 'Stay the storm on the horizon.', outcome: ['You go home and stay visible: a fire on the ridge that every realm can see. Nobody builds an empire within sight of it. The galaxy learns the region is ungovernable by anyone but itself, and humanity, oddly, is left alone to eat.'] },
      ],
      dark: [
        { id: 'appetite', label: 'Leave hungry.', outcome: ['Humanity leaves the table still burning. The delegates watch it go and start, quietly, to arm. The galaxy has a new weather report, and every station carries it: where Haven was seen last, and which way the wind blows.'] },
        { id: 'crown', label: 'Crown yourself in the smoke.', outcome: ['You crown yourself in a region of embers, ruler of nothing standing. It is enough. Nothing organises against you because nothing organises at all. The table signs your terms with hands that shake, and never seats you again.'] },
      ],
    },
  };

  Game.tableRegisterPath(DEF);
})();
