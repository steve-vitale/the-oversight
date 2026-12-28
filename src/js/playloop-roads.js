// @ontology
// system: playloop-roads
// description: Villagers' own roads, told in their own words at the evening
//   and the fire (ledger C6; Steve 2026-12-15: "Each villager needs to pursue
//   their own path to success and power. To varying degree of selfishness
//   depending on personality."). What changed in a villager's own growth since
//   the last dawn (a level, a new power, two powers grown into one, a calling
//   found, a god's ascension, a power used out in the world) is said by them,
//   felt and never named (Steve 2026-12-14: no tracks, numbers or path names),
//   in a voice their sharing temperament sets: the selfish keep it for
//   themselves, the generous give it to Haven. When their calling is the
//   bearer's own road they say so: as a rival or as company, by the same
//   temperament. The dawn snapshot rides the Game.endDay wrap chain; the
//   lines are pure reads.
// provides:
//   - villagerRoadSnapshot() -> {vid: {lv: {track: n}, ab: [ids], syn: [ids], cls: path|null, gods: [ids]}} (pure read)
//   - villagerRoadsTonight() -> [{vid, name, kind, weight, text}] today's news, most telling first (pure read)
//   - roadVoice(vid, kind, data) -> the villager's own words for one piece of news (pure read)
//   - endDay() (wrapped: state.village.roadSnap = {day, people} after the dawn)
//   - startExpedition / agencyTierCheck / villageAgencyDaily (wrapped: their lines are must-show, comms.js mustShowSaid; C6 acts reach the night)
//   - agencyLeadershipTick (wrapped: a contender's first press and their challenge are must-show; the repeats stay in the log)
//   - Scattering.PlayLoopRoads.nightSec(game, esc, n) / eveningLine(game, esc): the HTML playloop.js draws (the evening: their first sentence; the fire: all of it)
// rules:
//   - felt_not_named: no track, level, number, ability, synergy or path name in a line (Steve 2026-12-14)
//   - their_words: every line is the villager speaking, first person
//   - temperament_voice: sharing temperament (selfish/hoarder/stingy/grudging/secretive vs generous/open-handed/communal) decides whose the power is
//   - pure_reads: the lines never write state; only the endDay wrap does
// consumes:
//   - state.village.npcXp (tracks.js), npcAbilities, npcSynergies, npcGodpath (godpath.js), npcGodhood (game.js)
//   - state.telemetry godpath_verb {who} and villager_ability_effect {who} (godpath.js, game.js)
//   - state.telemetry villager_level_up {vid, refused: 'system'} (villager-build.js): turned the System down
//   - Game.mustShowSaid (comms.js)
//   - state.telemetry villager_seek_knowledge / villager_talk_teach {vid, teacher} (villager-build.js villagerSeekKnowledge, npcLearnFromTalk): a power learned today, from the bearer, another villager or the System
//   - Game.getPerson, displayName, abilityDef, villagerCalling (villager-build.js), godpathClass('player') (godpath.js)
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S || !S.Game) return;
  const Game = S.Game;
  const warn = (what, e) => { try { console.warn('[roads] ' + what, e && e.message ? e.message : e); } catch (e2) { /* console gone */ } };

  const SELFISH = ['selfish', 'hoarder', 'stingy', 'grudging', 'secretive'];
  const GENEROUS = ['generous', 'open-handed', 'communal'];
  // What a new power feels like, by the road it belongs to. Never its name.
  const FELT_POWER = {
    brawler: 'My hands hit harder than they did this morning. I felt it land.',
    shieldbearer: 'I stood in front of someone today and nothing got past me. Something in me set like stone.',
    caregiver: 'I put my hands on a hurt today and the hurt listened.',
    socialite: 'People turned when I spoke today. All of them, at once.',
    miser: 'I can feel what things are worth now, before anyone says a price.',
    forager: 'The green things talk to me now. Not in words. But they talk.',
    survivalist: 'My body wants less and gives more. I could go a long way on what I ate today.',
    hunter: 'The tracks are louder now. I could follow one with my eyes shut.',
    explorer: 'I knew what was over the next rise before I got there.',
    drifter: 'I was there and then I was not. Nobody saw me go.',
  };
  const FELT_TRACK = {
    field: 'Out there today it all came easier. My feet know the ground now.',
    craft: 'My hands did it right the first time today. They have learned something.',
    social: 'I said the right thing today, and I knew it was right as I said it.',
    combat: 'I was faster than it was today. I was not afraid until after.',
    strange: 'Something in the System looked at me today. It has not looked away.',
  };
  const FELT = {
    synergy: 'Two things I do came together today. They do not feel like two things any more.',
    cls: 'I know what I am for now. I think I have known a while.',
    god: 'Something answered me today. I am not only myself any more.',
    used: 'I used it out there today, and it answered me.',
    refused: 'The System held something out to me today. I closed my hand. I will do it the long way.',
  };
  const CODA = {
    selfish: ['It is mine. I earned it.', 'Nobody else gets a say in what I do with it.', 'I will be the one who decides who it is for.'],
    generous: ['Whatever it is, it is Haven\'s too.', 'If it keeps one of us alive, it was worth it.', 'It is not just for me. It never was.'],
    plain: ['We will see what it is worth.', 'It is a start.', 'I am not done yet.'],
  };
  const SAME_ROAD = {
    selfish: 'You and I are walking the same road. Only one of us gets to the end of it.',
    generous: 'We are walking the same road, you and I. Good. Nobody should walk it alone.',
    plain: 'Same road as you. Let us not trip over each other.',
  };
  // Learning a power from someone (villager-build.js villagerSeekKnowledge,
  // npcLearnFromTalk): whose it was, said in the learner's sharing voice.
  // From the bearer, it is the bearer's road crossing theirs.
  const SOUGHT = {
    player: {
      selfish: 'I watched how you do what you do. I have it too now, and I did not have to ask twice.',
      generous: 'You showed me how your way works. If I can do it too, Haven has two of us.',
      plain: 'I asked you about what you do. I think I see how it goes now.',
    },
    villager: {
      selfish: n => `I got ${n} to show me how they do it. Now it is mine as well.`,
      generous: n => `${n} showed me how they do it. We will both be better for it.`,
      plain: n => `${n} showed me something of theirs. I am still working it out.`,
    },
    system: {
      selfish: 'I listened to what the System says. Everyone hears it; I use it.',
      generous: 'The System said something today and I understood it. I will tell the others.',
      plain: 'Something the System said today made sense to me at last.',
    },
  };
  const WEIGHT = { god: 6, cls: 5, synergy: 4, soughtYou: 3.8, refused: 3.6, sought: 3.5, ability: 3, level: 2, used: 1 };

  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function temperOf(vid) {
    try {
      const p = Game.getPerson ? Game.getPerson(vid) : null;
      const sh = String(((p && p.personality) || {}).sharing || '').toLowerCase();
      return SELFISH.includes(sh) ? 'selfish' : GENEROUS.includes(sh) ? 'generous' : 'plain';
    } catch (e) { warn('temper', e); return 'plain'; }
  }
  function living(vid) {
    try {
      const p = Game.getPerson ? Game.getPerson(vid) : null;
      return !!(p && !p.dead && vid !== Game.villagerId);
    } catch (e) { warn('living', e); return false; }
  }

  const methods = {
    villagerRoadSnapshot() {
      const out = {};
      try {
        const v = (Game.state && Game.state.village) || {};
        for (const vid of v.roster || []) {
          if (!living(vid)) continue;
          const x = (v.npcXp || {})[vid] || {}, g = x.granted || {};
          const lv = {};
          for (const t of Object.keys(g)) { const n = g[t]; lv[t] = typeof n === 'number' ? n : Array.isArray(n) ? n.length : (n ? 1 : 0); }
          const ab = ((v.npcAbilities || {})[vid] || []).map(a => (a && a.id) || a).filter(Boolean);
          const syn = ((v.npcSynergies || {})[vid] || []).slice();
          const gp = (v.npcGodpath || {})[vid];
          const gods = ((((v.npcGodhood || {})[vid]) || {}).active || []).map(a => (a && a.id) || a).filter(Boolean);
          out[vid] = { lv, ab, syn, cls: (gp && gp.path) || null, gods };
        }
      } catch (e) { warn('snapshot', e); }
      return out;
    },

    roadVoice(vid, kind, data) {
      try {
        data = data || {};
        const day = ((Game.state || {}).scholar || {}).day || 0;
        const temper = temperOf(vid);
        let said = '';
        if (kind === 'ability') said = FELT_POWER[data.path] || 'Something new woke up in me today.';
        else if (kind === 'level') said = FELT_TRACK[data.track] || 'I got better at something today. I can feel it.';
        else if (kind === 'sought') {
          const T = data.teacher === 'player' ? SOUGHT.player : data.teacher === 'system' ? SOUGHT.system : SOUGHT.villager;
          said = typeof T[temper] === 'function' ? T[temper](data.teacherName || 'Someone') : T[temper];
        }
        else said = FELT[kind] || '';
        if (!said) return '';
        // A lesson already speaks in their sharing voice: no second coda.
        const coda = kind === 'sought' ? '' : CODA[temper][hash(vid + ':' + day + ':' + kind) % CODA[temper].length];
        let road = '';
        try {
          const mine = (Game.godpathClass && Game.godpathClass('player')) || null;
          const call = Game.villagerCalling ? Game.villagerCalling(vid) : null;
          if (mine && mine.path && call && call.path === mine.path && kind !== 'used') road = ' ' + SAME_ROAD[temper];
        } catch (e) { warn('same road', e); }
        return said + (coda ? ' ' + coda : '') + road;
      } catch (e) { warn('voice', e); return ''; }
    },

    villagerRoadsTonight() {
      const out = [];
      try {
        const v = (Game.state && Game.state.village) || {};
        const day = ((Game.state || {}).scholar || {}).day || 0;
        const snap = v.roadSnap && v.roadSnap.people ? v.roadSnap.people : null;
        const now = this.villagerRoadSnapshot();
        // A first name once you know it; until then the description the game
        // uses for a stranger ("A person, maybe 40s"), whole.
        const name = vid => {
          try { const n = String((Game.displayName ? Game.displayName(vid) : vid) || vid); return /^(A|An|The|Someone)\b/.test(n) ? n : n.split(' ')[0]; }
          catch (e) { warn('name', e); return String(vid); }
        };
        const used = {}, sought = {}, refused = {};
        for (const e of (Game.state.telemetry || [])) {
          if (!e || e.day !== day) continue;
          // A lesson today (villagerSeekKnowledge / npcLearnFromTalk): the
          // bearer's teaching first, it is the bearer's road crossing theirs.
          if ((e.type === 'villager_seek_knowledge' || e.type === 'villager_talk_teach') && e.vid && e.teacher) {
            if (!sought[e.vid] || e.teacher === 'player') sought[e.vid] = e.teacher;
            continue;
          }
          // Turned the System down (villagerResolveLevelUps: villagerRefusesSystem).
          if (e.type === 'villager_level_up' && e.refused === 'system' && e.vid) { refused[e.vid] = true; continue; }
          if (!e.who || (e.type !== 'godpath_verb' && e.type !== 'villager_ability_effect')) continue;
          used[e.who] = true;
        }
        for (const vid of Object.keys(now)) {
          const n = now[vid], b = snap ? snap[vid] : null;
          let best = null;
          const take = (kind, data, w) => { const wt = w || WEIGHT[kind]; if (!best || wt > best.weight) best = { kind, weight: wt, data }; };
          if (b) {
            if (n.gods.some(g => !b.gods.includes(g))) take('god');
            if (n.cls && n.cls !== b.cls) take('cls', { path: n.cls });
            if (n.syn.some(s => !b.syn.includes(s))) take('synergy');
            const newAb = n.ab.filter(a => !b.ab.includes(a));
            if (newAb.length) {
              const d = Game.abilityDef ? Game.abilityDef(newAb[newAb.length - 1]) : null;
              take('ability', { path: d && d.path });
            }
            for (const t of Object.keys(n.lv)) if ((n.lv[t] || 0) > ((b.lv || {})[t] || 0)) take('level', { track: t });
          }
          // The bearer's own teaching outranks a lesson between villagers: it is
          // the bearer's road crossing theirs.
          if (sought[vid]) take('sought', { teacher: sought[vid], teacherName: sought[vid] === 'player' || sought[vid] === 'system' ? '' : name(sought[vid]) }, sought[vid] === 'player' ? WEIGHT.soughtYou : WEIGHT.sought);
          if (refused[vid]) take('refused');
          if (used[vid]) take('used');
          if (!best) continue;
          const text = this.roadVoice(vid, best.kind, best.data);
          if (text) out.push({ vid, name: name(vid), kind: best.kind, weight: best.weight, text });
        }
        out.sort((a, c) => c.weight - a.weight || (a.vid < c.vid ? -1 : 1));
      } catch (e) { warn('tonight', e); }
      return out;
    },
  };
  Object.assign(Game, methods);

  // Acts of their own the classic log reported, said off-screen by the
  // engine (C6: claiming a role, going their own way, the wild changing
  // them; darkPulls.js flags its own acts the same way): every line
  // said inside them is flagged must-show (comms.js mustShowSaid), so the
  // play loop's night or first light offers it when no screen showed it.
  const MUST_SHOW = [
    ['startExpedition', 'going their own way'],       // villager-agency.js: "Going far this time. Don't wait up."
    ['agencyTierCheck', 'the wild changing them'],    // villager-agency.js: "came back different"
    ['villageAgencyDaily', 'the neighbours'],          // villageAgency.js: a neighbour's raid that took from the stores, a beggar who walked, a fire-fight resolved without you
  ];
  for (const [k, why] of MUST_SHOW) {
    const f = Game[k];
    if (typeof f !== 'function' || f._mustShow) continue;
    const w = function () { const self = this, args = arguments; return this.mustShowSaid ? this.mustShowSaid(why, () => f.apply(self, args)) : f.apply(this, args); };
    w._mustShow = true;
    Game[k] = w;
  }

  // A claim to lead (villager-agency.js agencyLeadershipTick): a contender
  // presses on the days minds.js contenderPresses lets them. The first day
  // people start to look to them and the day they challenge the bearer are
  // must-show; the days between say the same line again and stay in the log,
  // so they never crowd the night's few lines. The challenge itself waits at
  // the fire as a choice (havenLife.js).
  if (typeof Game.agencyLeadershipTick === 'function' && !Game.agencyLeadershipTick._mustShow) {
    const f = Game.agencyLeadershipTick;
    const w = function () {
      const v = (this.state && this.state.village) || {};
      const before = Object.assign({}, v.heat || {}), ch0 = v.challenge;
      const l0 = this.log || [], last = l0.length ? l0[l0.length - 1] : null;
      const r = f.apply(this, arguments);
      try {
        const ids = Object.keys(v.heat || {}).filter(id => !(before[id] > 0) && v.heat[id] > 0);
        if (v.challenge && v.challenge !== ch0) ids.push(v.challenge.cid);
        const names = ids.map(id => String(this.displayName ? this.displayName(id) : id)).filter(Boolean);
        const log = this.log || [];
        for (let i = log.length - 1; i >= 0 && log[i] !== last; i--) {
          const e = log[i];
          if (e && typeof e === 'object' && names.some(n => String(e.text || e).includes(n)) && !((e.missFloor | 0) >= 3)) { e.missFloor = 3; e.missWhy = 'a claim to lead'; }
        }
      } catch (e) { warn('claim to lead', e); }
      return r;
    };
    w._mustShow = true;
    Game.agencyLeadershipTick = w;
  }

  // The dawn snapshot: after the day turns, what each villager's road holds,
  // so tomorrow's evening and fire can say what that day added.
  if (Game.endDay && !Game._roadsEndDayWrapped) {
    const orig = Game.endDay;
    Game.endDay = function () {
      const r = orig.apply(this, arguments);
      try {
        const v = this.state && this.state.village;
        if (v) v.roadSnap = { day: ((this.state.scholar || {}).day) || 0, people: this.villagerRoadSnapshot() };
      } catch (e) { warn('endDay snapshot', e); }
      return r;
    };
    Game._roadsEndDayWrapped = true;
  }

  // What playloop.js draws: the fire's section and the evening's line.
  S.PlayLoopRoads = {
    nightSec(game, esc, n) {
      try {
        const news = (game.villagerRoadsTonight ? game.villagerRoadsTonight() : []).slice(0, Math.max(1, n || 1));
        if (!news.length) return '';
        return `<div class="pl-sec pl-roads"><div class="pl-eyebrow">Their own roads</div>${news.map(r => `<div class="pl-learn"><b>${esc(r.name)}</b><span>“${esc(r.text)}”</span></div>`).join('')}</div>`;
      } catch (e) { warn('nightSec', e); return ''; }
    },
    eveningLine(game, esc) {
      try {
        const r = (game.villagerRoadsTonight ? game.villagerRoadsTonight() : [])[0];
        // The evening has a line's room: their first sentence; the fire has the rest.
        const first = r ? String(r.text).split(/(?<=[.!?])\s/)[0] : '';
        return r ? `<p class="pl-line pl-voice">${esc(r.name)}: “${esc(first)}”</p>` : '';
      } catch (e) { warn('eveningLine', e); return ''; }
    },
  };
})();
