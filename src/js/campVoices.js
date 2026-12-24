// @ontology
// system: camp-voices
// description: The first sight of another camp and the first sit at its fire, in words that fit what that camp is and how it is doing (blind study 1 item L, 2026-12-23: the first talk with every camp was one fixed paragraph). The two old lines are kept among the new ones.
// provides:
//   - campFirstSight(ov, facts) -> the line said when you first see a camp (game.js checkVillageProximity)
//   - campFirstSit(ov) -> the line said when you sit there as a stranger (betrayal.js villageTalk)
// rules:
//   - said_of_them: which lines fit is read from what the camp lives by (knowledgeProfile.focus), its stores per head, its hunger, its number, its quarrels and what it thinks of Haven; nothing is invented about it (code: stateLines)
//   - never_twice: a piece used in a run is not used again while a fitting one is left; the choice is the camp's own, no dice (code: pick)
// consumes:
//   - state.otherVillages[].knowledgeProfile, pantryKcal, population, famine, opinion, inner.tension; faces (villageAgency.js); state.campSaid
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S || !S.Game) return;
  const G = S.Game;

  const SIT = {
    fisher: [
      'They sit you downwind of the smoke racks at {v}. Someone mends a net the whole time you talk, and pulls each knot a little tighter when you ask where the water runs deep.',
      '{v} gives you an upturned boat to sit on and a cup of something that was fish yesterday. The talk stays on the weather. It is very good talk about the weather.',
      'Everyone at {v} has scales to the elbow. One of them guts while he listens, never looks down, and says the creek\'s been slow. The bucket behind him is full.',
      'At {v} they ask what you\'d bait a hook with before they ask your name. You must get it half right. Somebody makes room on the log.',
    ],
    forager: [
      '{v} has its pickings drying on every line, and a woman with bark under her nails turns the best of it face down as you sit.',
      'They hold a basket out to you at {v} and watch which leaf you reach for. Nobody says if it was the right one.',
      'At {v} you get half a log and a handful of something toasted. "Which way did you come in?" It isn\'t friendly. They want to know what you walked past, and whether you picked it.',
      'Someone at {v} is sorting leaves into three piles. You ask about the third pile. "That\'s the pile," she says.',
    ],
    farmer: [
      'The beds at {v} are staked with blue rope, and you are walked the long way round them. You sit by the tools. The hoes are within reach of everyone but you.',
      'A farmer at {v} crumbles dirt the whole time you talk, smells it, crumbles some more. "How\'s the ground, your way?" It\'s the only question you get twice.',
      'They were weeding at {v} when you came and they don\'t stop. You sit at the end of a row and talk to backs. It goes better than it sounds.',
      'At {v} there is a bench, and a rule about the bench: muddy side for company. They talk about slugs with real hatred.',
    ],
    scavenger: [
      'You sit on a car seat at {v}. Everything here used to be something else: the door\'s a fridge, the kettle\'s a hubcap. They look at your boots for longer than they look at you.',
      'Someone at {v} takes a radio apart while you talk and lays the screws out in rows. You move your knee, and everyone looks at the screws.',
      '{v} brings you tea in a measuring jug. They ask what\'s still standing where you come from. Casually. Twice.',
      'There\'s a wall of keys at {v}, hundreds, hung by kind. None of the locks came with them. "You\'d be surprised," says the one who hangs them.',
    ],
    any: [
      'You sit with {v}. Wary eyes, polite nods.',
      '{v} puts you where the firelight falls on you and not on them. Fair enough. You\'d do the same.',
      'At {v} they are polite all the way through, the way people are polite to weather.',
      'The talk at {v} stops when you sit, and starts again one person at a time, to see if anything happens.',
      'Someone at {v} counts the people behind you. There aren\'t any. They count again.',
      'They hand you a bowl at {v} and wait for you to drink first. You drink first. Shoulders come down about an inch.',
      'A pot lid falls at {v} and everyone is on their feet, you too. After that it\'s easier.',
    ],
  };
  const STATE = {
    hungry: [
      'The pot is on the fire and it is mostly water. Nobody mentions it. Everybody sees you see it.',
      'They\'ve cut new holes in their belts. One of them catches you counting.',
      'Nobody offers you food, and nobody says sorry for it, and that\'s how you know.',
    ],
    lean: [
      'They eat while you\'re there, small, and the lid goes back on quick.',
      'Somebody asks what a good axe would fetch, your way. Nobody looks at the axe.',
      'You are offered a bite of something, and the one who offers it watches it go.',
    ],
    full: [
      'There\'s a second pot nobody has opened. They are proud of it and trying not to be.',
      'The stores have a door, and the door has a chair against it, and the chair has someone in it.',
      'They have enough. You can tell by how much they talk about other things.',
    ],
    few: [
      'There are only {n} of them, and they sit so that it looks like more.',
      'With {n} people, everyone is on watch. Two of them ask you the same thing.',
    ],
    many: [
      'There are too many of them to learn in one sitting. They seem to find this comforting.',
      'At the back, two of them carry on an argument that was old before you came.',
    ],
    cold: [
      'Somebody here has heard of Haven, and not the good version. It\'s in how they pass you the cup.',
      '"Haven," one of them says, as if checking it for cracks.',
    ],
    warm: [
      'Somebody has heard a kind thing about Haven and says so, then looks round to see if that was allowed.',
      '"You\'re the ones with the," someone says, and is elbowed. It sounded like it was going to be good.',
    ],
    split: [
      'Half of them sit on one side of the fire and half on the other, and your log turns out to be in the middle.',
      'Two people answer every question. They never look at each other.',
    ],
    plain: [
      'They\'ll trade news — who\'s sick, who\'s feuding, what the sky did last week.',
      'They give you news you could have got from the sky, and take yours as carefully as change.',
      'You swap what the week did to each of you. It comes out about even.',
      'There\'s news: a roof went, a tooth went, somebody is not speaking to somebody.',
      'Mostly they ask how many you are. Mostly you say "enough."',
      'You hear about a storm you were also in. It was worse here, apparently.',
    ],
  };
  const SIT_END = [
    'Nobody\'s showing a stranger where the good patches are. Come back. Let them learn your face.',
    'Nobody says where the good ground is, and they notice you not asking. Come back. That\'s most of it.',
    'When you get up to go, someone says "Right, then." It isn\'t come back. It isn\'t don\'t.',
    'They\'d show you more if they knew you. They\'d know you if you came back.',
    'Nobody tells you a thing you could use. One of them walks you to the edge of camp, though, which they didn\'t have to.',
    'You leave with a few faces and no patches. The faces are a start.',
    '"Same again next week, if we\'re all still here," someone says, and a few of them laugh.',
    'The one who does the talking is {speaker}. Finding that out took the whole visit.',
  ];
  const SIGHT = {
    fisher: [
      'Smoke, low over the water, and racks with something silver on them.',
      'Nets hung out to dry between the trees, where you\'d have sworn there was nobody. Smoke behind them.',
      'You smell it first: fish, and wood smoke, and a lot of people in one place.',
    ],
    forager: [
      'A line of smoke where there shouldn\'t be one, and a path to it worn by soft shoes.',
      'Bundles of green hang from the branches, too neat for wind. Then smoke.',
      'Somebody has picked this side clean, stem by stem, and left the roots. Past it, smoke.',
    ],
    farmer: [
      'Straight lines. You had forgotten straight lines. Beds, and a scarecrow in somebody\'s good coat, and smoke behind it.',
      'Turned earth, and smoke standing up over it.',
      'A fence made of bed frames, and something green behind it in rows, and smoke.',
    ],
    scavenger: [
      'Something flashes twice: a wall of hubcaps, with smoke behind it.',
      'A stack of car doors, taller than it should be, and a thread of smoke out of the top.',
      'You hear hammering, metal on metal, and then it stops. Smoke, over there.',
    ],
    any: ['You see smoke on the horizon.', 'Smoke, and it\'s too steady to be an accident.', 'One thread of smoke, straight up. Then you see there are people under it.', 'A cough, a long way off, and not yours. Then the smoke.'],
  };
  const SIGHT_END = [
    'They\'ve been here the whole time.',
    'All this time, that close.',
    'You had been getting used to being the only ones.',
    'Nobody told them about you either, probably.',
    'Somebody else\'s fire, in the same dark, every night.',
    'You\'ve been walking like nobody was listening.',
    'You stand there longer than you meant to.',
  ];

  const hash = t => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  // The first list with a piece not yet used this run, starting where the
  // camp's own name falls; when every fitting piece is used, the longest unused.
  function pick(kind, ov, lists) {
    const said = G.state.campSaid || (G.state.campSaid = []);
    for (const l of lists) for (let i = 0; i < l.length; i++) {
      const t = l[(hash(ov.id + kind) + i) % l.length];
      if (!said.includes(t)) { said.push(t); return t; }
    }
    const t = [].concat(...lists).sort((a, b) => said.indexOf(a) - said.indexOf(b))[0];
    said.splice(said.indexOf(t), 1); said.push(t);
    return t;
  }
  const focusOf = ov => { const f = (ov.knowledgeProfile || {}).focus; return SIT[f] && f !== 'any' ? f : 'any'; };
  // What there is to notice, the most telling first.
  function stateLines(ov) {
    const n = Math.max(1, ov.population | 0), days = (ov.pantryKcal || 0) / (n * 2000), op = ov.opinion || 0, out = [];
    if (ov.famine || days <= 0) out.push(STATE.hungry);
    if (((ov.inner || {}).tension || 0) >= 50) out.push(STATE.split);
    if (op <= -10) out.push(STATE.cold);
    if (!ov.famine && days > 0 && days < 2) out.push(STATE.lean);
    if (op >= 10) out.push(STATE.warm);
    if (!ov.famine && days >= 10) out.push(STATE.full);
    if (n <= 5) out.push(STATE.few);
    if (n >= 16) out.push(STATE.many);
    out.push(STATE.plain);
    return out;
  }
  function fill(t, ov) {
    let speaker = 'someone who doesn\'t say';
    try { const f = ov.faces; if (f && f.speaker && f.speaker.name) speaker = 'called ' + f.speaker.name; } catch (e) { console.warn('[camp-voices] face', e); }
    return t.replace('{v}', ov.name).replace('{n}', ov.population | 0).replace('{speaker}', speaker);
  }

  Object.assign(G, {
    campFirstSit(ov) {
      const f = focusOf(ov);
      return [pick('sit', ov, f === 'any' ? [SIT.any] : [SIT[f], SIT.any]), pick('state', ov, stateLines(ov)), pick('end', ov, [SIT_END])].map(t => fill(t, ov)).join(' ');
    },
    campFirstSight(ov, facts) {
      const f = focusOf(ov);
      return `${pick('sight', ov, f === 'any' ? [SIGHT.any] : [SIGHT[f], SIGHT.any])} ${facts} ${pick('sightend', ov, [SIGHT_END])}`;
    },
  });
})();
