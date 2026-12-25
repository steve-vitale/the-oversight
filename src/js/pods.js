// @ontology
// system: pods
// description: The stasis pods as a standing weight (KIN.md: "a weight, not a meter", Steve 2026-10-11). No devotion score — a HISTORY of pod-related choices across the run: what you did at each intrusion, what it cost, who saw it. Intrusions fire on a dawn roll from day 14 (~1/28 per dawn, at least 8 days apart), the type weighted by context (high viewership → camera, thin pantry → famine); each is a real choice with real costs both ways. The village's social memory of those choices IS the system — mourners have opinions, broken promises surface (Witness especially). The System monetizes guilt (the Jackpot sells devotion back as entertainment). At the table, history determines what is POSSIBLE: championed runs can demand the pods opened at a real cost; shrugged runs get the callous-oversight epilogue; jackpot losses are part of the story. Adults stay unknown, always.
// provides:
//   - podRemember(kind, detail) -> append a history event
//   - podHistory() -> the event list
//   - podIntrusionTick() -> dawn roll for intrusions
//   - podAnswer(choice) -> resolve a pending intrusion
//   - podCard(type) -> the intrusion as the play loop's card (a deferred beat: speak or stay quiet)
//   - podCardPending() -> the intrusion's card is open or queued (the 3-day lapse waits for it)
//   - podStake(answer) -> what an answer costs, for its button
//   - podJackpotCard() -> the wheel as the play loop's card (three spins, or walk away)
//   - podJackpotWalk() -> walk away from the wheel (history: jackpot-walked)
//   - podAsk(vid?) -> "ask the System about the pods" (fulfills the promise to vid if open, else the oldest; costs a favor owed)
//   - podAskReady() -> the classic button's rules: past day 7, the System here, no intrusion pending, a week since the last ask
//   - podPromiseOpen(vid) -> you told vid you would ask, and have not yet
//   - podChampioned() -> history reader: championed run
//   - podShrugged() -> history reader: shrugged run
//   - podJackpotLost() -> history reader: jackpot lost
//   - podJackpotWon() -> history reader: jackpot won
//   - podConscripted() -> history reader: conscripted (dark)
//   - podBrokenPromises() -> broken-promise events
//   - podKidsReturned() -> sleepers home flag (name kept: saves carry village.kidsReturned)
//   - podDemandAvailable() -> table demand possible (history, not meter)
//   - podDemandCost(choice) -> the table charges; pods open
//   - podTributeOffer() -> {take, label, sub} the food price before the press: what it takes, and what it leaves Haven (havenTakeWords); null on an empty shelf
//   - podOversightEpilogue() -> the sting for shrugged good endings
//   - podJackpotLossEpilogue() -> the carried loss
//   - podJackpotStage(via) -> stage the televised Jackpot
//   - podJackpotChoose() -> the approach choice
//   - podJackpotApproach(how) -> spin the wheel
//   - podJackpotOdds(how) -> {chance, reads}: each spin leans on what the run built (showmanship, codex breadth, System bond)
//   - podJackpotSpin(how) -> resolve win/loss
//   - podJackpotWin(how) -> pods open live
//   - podJackpotLoss(how) -> the quiet beat
//   - podConscriptOffer(pathId) -> dark offer (feared/relay)
//   - podConscriptAnswer(accept) -> horror or refusal
//   - podWitnessMaterial() -> broken-promise lines for the Witness defense
// consumes: say, sysSay, displayName, takenKinOf, villagersMourningTaken (lifeseed.js),
//   ledger(), tableState(), tableBranch() (table.js), pantry debit (game.js/village.pantryKcal), havenTakeWords (foodStore.js)
// Load AFTER table.js (reads tableState/branch), AFTER lifeseed.js, AFTER contests.js.

(function () {
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;
  const R = Math.random;

  function vPods() {
    try {
      const v = Game.state.village || (Game.state.village = {});
      const p = v.pods || (v.pods = {});
      // Defensive: other writers (jackpot staging, saves) may create the
      // object without the full shape. Never let history go missing.
      if (!Array.isArray(p.history)) p.history = [];
      if (typeof p.lastIntrusion !== 'number') p.lastIntrusion = 0;
      return p;
    } catch (e) { return { history: [], lastIntrusion: 0, pending: null, jackpot: null }; }
  }
  function day() { try { return (Game.state.scholar || {}).day || 0; } catch (e) { return 0; } }
  function first(id) { try { return (Game.displayName(id) || 'someone').split(' ')[0]; } catch (e) { return 'someone'; } }
  // The intrusion card's words: the classic tile buttons' answers ("speak",
  // "stay quiet") said as the intrusion asks them (podIntrude's own lines).
  const POD_CARD = {
    camera: { title: '📺 THE PODS, ON THE FEED', text: 'A pod fills the screen. The pods need an answer.', act: 'Speak for them', actSub: 'On camera.', quiet: 'Let the segment play', quietSub: '' },
    famine: { title: '🍲 THE PODS\' DRAW', text: 'Someone does the life-support math out loud at the fire.', act: 'Defend the pods', actSub: 'Real food, off the village\'s plate.', quiet: 'Let the question hang', quietSub: '' },
    dangle: { title: '📡 THE SYSTEM\'S BARGAIN', text: 'A favor for a peek at the pods. A peek for a promise.', act: 'Bargain', actSub: 'The System always collects.', quiet: 'No bargain', quietSub: '' },
  };

  // podRemember(kind, detail): the village remembers. Every pod choice goes
  // here — what you did, what it cost, who saw it. This is the system; there
  // is no score.
  function podRemember(kind, detail) {
    try {
      const p = vPods();
      p.history.push(Object.assign({ day: day(), kind }, detail || {}));
      if (p.history.length > 60) p.history = p.history.slice(-60);
    } catch (e) {}
  }

  function podHistory() {
    try { return (vPods().history || []).slice(); } catch (e) { return []; }
  }

  // Mourner opinion: villagers don't track a number — they have opinions.
  // Stored per-villager as a small tag the gossip/convo systems can read.
  function podOpinion(vid, delta, why) {
    try {
      const v = (Game.data.villagers || []).find(x => x.id === vid);
      if (!v) return;
      v.podFeeling = v.podFeeling || { score: 0, notes: [] };
      v.podFeeling.score += delta;
      if (why) { v.podFeeling.notes.push(why); if (v.podFeeling.notes.length > 4) v.podFeeling.notes.shift(); }
    } catch (e) {}
  }
  function mourners() {
    try { return (typeof Game.villagersMourningTaken === 'function') ? Game.villagersMourningTaken() : []; }
    catch (e) { return []; }
  }

  const methods = {
    podRemember,
    podHistory,

    // ============ THE ASK ============
    // podAsk(): "ask the System about the pods." Post-day-7, repeatable.
    // Costs: the System takes a cut — a favor owed. It always deflects, but
    // each asking is wearier than the last; it notices you won't drop it.
    // Fulfills the oldest open takenPromise.
    podAsk(prefer) {
      const d = day();
      try {
        const v = Game.state.village || {};
        const lastAsk = (v.pods && v.pods.lastAsk) || 0;
        if (d - lastAsk < 7) {
          Game.say('You ask. The System is still pretending it didn\'t hear the last one. Give it a week.');
          return null;
        }
      } catch (e) {}
      const asks = podHistory().filter(h => h.kind === 'asked').length;
      // The cost: the System keeps books you can't read.
      try { Game.state.systemFavorsOwed = (Game.state.systemFavorsOwed || 0) + 1; } catch (e) {}
      const deflects = [
        '"The PODS? Still napping! Still cozy! You ask like it\'s a problem! It\'s not a problem! It\'s a NAP!"',
        '"Again with the pods! They\'re FINE! The file says fine! ...Why do you keep asking? The audience is STARTING to notice you care. Care is CONTENT, little one."',
        '"...You know what? Fine. ONE pod. Look — see? Breathing. Cozy. Asleep. Happy? GOOD. Now stop asking, you\'re making the sponsors nervous."',
      ];
      Game.sysSay((deflects[Math.min(asks, deflects.length - 1)]));
      podRemember('asked', { cost: 'favor owed', note: 'asked the System about the pods' });
      // Fulfill the oldest open promise.
      try {
        const v = Game.state.village || {};
        const promises = v.takenPromises || {};
        const open = Object.keys(promises).filter(id => !podHistory().some(h => h.kind === 'promise-kept' && h.vid === id));
        if (open.length) {
          // Asked for someone (the play loop's person card): their promise first.
          const vid = prefer && open.indexOf(prefer) >= 0 ? prefer : open[0];
          podRemember('promise-kept', { vid, cost: 'favor owed', note: 'kept the promise to ' + first(vid) });
          podOpinion(vid, 8, 'kept their word about the pods');
          Game.say(`You tell ${first(vid)} what the System said — which is nothing, said loudly. ${first(vid)} nods slowly. "You asked. That's... that's the whole thing. You asked."`);
        }
      } catch (e) {}
      try { vPods().lastAsk = d; } catch (e) {}
      try { Game.save(); } catch (e) {}
      return true;
    },

    // podAskReady(): the classic own-tile button's rules (app.js): past day
    // 7, the System here, no intrusion waiting, a week since the last ask.
    podAskReady() {
      const d = day(), p = (Game.state.village || {}).pods;
      if (d <= 7 || !Game.state.systemArrived || (p && p.pending)) return false;
      return d - ((p && p.lastAsk) || 0) >= 7;
    },
    // podPromiseOpen(vid): you told them you would ask, and have not yet.
    podPromiseOpen(vid) {
      const promises = (Game.state.village || {}).takenPromises || {};
      return promises[vid] != null && !podHistory().some(h => h.kind === 'promise-kept' && h.vid === vid);
    },

    // ============ INTRUSIONS ============
    // podIntrusionTick(): called at dawn. The pods keep coming up — about
    // once a season, never twice in a week. Each intrusion sets a pending
    // choice; ignoring it for 3 days IS a choice (shrugged).
    podIntrusionTick() {
      try {
        const d = day();
        if (d < 14) return null;
        const p = vPods();
        if (p.pending) {
          // The moment passed. Silence was the answer. Not while its card is
          // open or waiting: the card is the moment (w11 2026-12-24).
          if (d - p.pending.day >= 3 && !(this.podCardPending && this.podCardPending())) {
            const t = p.pending.type;
            p.pending = null;
            podRemember('shrugged', { intrusion: t, note: 'let the moment pass unanswered' });
            for (const id of mourners()) podOpinion(id, -3, 'said nothing when it mattered');
            Game.say('The moment passed. Nobody mentions the pods today. A few people notice that nobody mentions them.');
          }
          return null;
        }
        if (d - (p.lastIntrusion || 0) < 8) return null;
        if (R() > 1 / 28) return null;
        // Pick by context.
        const pantry = (Game.state.village || {}).pantryKcal || 0;
        const types = [];
        types.push('dangle', 'dangle');
        try {
          const viewers = (typeof Game.havenViewership === 'function') ? Game.havenViewership() : 0;
          if (viewers >= 8) { types.push('camera', 'camera'); }
        } catch (e) { types.push('camera'); }
        if (pantry < 8000) { types.push('famine', 'famine'); }
        const t = types[Math.floor(R() * types.length)];
        this.podIntrude(t);
        return t;
      } catch (e) { return null; }
    },

    // podIntrude(type): stage the intrusion. Sets pending; the player
    // answers with podAnswer('act'|'shrug').
    podIntrude(type) {
      const p = vPods();
      p.lastIntrusion = day();
      p.pending = { type, day: day() };
      if (type === 'camera') {
        Game.say('📺 MID-SHOW — the feed cuts away from the game. A pod, huge on the screen. A face behind the glass, asleep: someone\'s sister, someone\'s brother. The System, syrup-sweet: "Look at them! NAPPING! The audience wants to know — what should WE do with them? ...Well? You\'re the Bearer. SAY something. The cameras are RIGHT here."');
        Game.say('(The pods need an answer. Speak for them — it will cost you — or let the segment play.)');
      } else if (type === 'famine') {
        Game.say('At the fire, someone does the math out loud — the pods\' life-support draw, against the pantry. "I\'m just saying. That power could be food." Nobody looks at the mourners. Everybody knows where the mourners are sitting.');
        Game.say('(Defend the pods — it will cost real food — or let the question hang.)');
      } else {
        Game.say('📡 The System, casual as a knife: "So. The pods. We could... discuss them. A favor for a peek? A peek for a promise? We LOVE a bargain. The audience LOVES a bargain. What\'s a little debt between friends?"');
        Game.say('(Bargain — owe the System a favor — or don\'t.)');
      }
      try { this.podCard(type); } catch (e) { console.warn('[pods] card', e && e.message); }
      try { Game.save(); } catch (e) {}
    },

    // podCard(type): the intrusion as the play loop's card (w11 2026-12-24;
    // lead: "It lapses 2-4 times a run and changes the ending without the
    // player ever having a say"). The classic own-tile buttons' two answers,
    // speak or stay quiet, with what each costs on the button. It opens
    // after the night, like every beat; podAnswer runs either way.
    podCard(type) {
      if (typeof Game.challengeBeat !== 'function') return null;
      const c = POD_CARD[type] || POD_CARD.dangle;
      return Game.challengeBeat({ kind: 'event', id: 'pods_intrusion', title: c.title, max: 0, text: c.text,
        choices: [{ label: c.act, sub: c.actSub, do: { pod: 'act' } }, { label: c.quiet, sub: c.quietSub, do: { pod: 'shrug' } }] }, { defer: true });
    },
    // podCardPending(): the intrusion's card is open or waiting its turn.
    podCardPending() {
      const st = Game.state || {};
      const ac = st.activeContest;
      if (ac && ac.kind === 'beat' && ac.beatId === 'pods_intrusion') return true;
      return (st.challengeQueue || []).some(q => q && q.id === 'pods_intrusion');
    },
    // podStake(answer): what the answer costs, for the button.
    podStake(answer) {
      const pend = vPods().pending;
      if (!pend) return '';
      if (answer !== 'act') return 'the mourners remember the silence';
      if (pend.type === 'famine') { let k = 0; try { k = Math.min(2000, Math.round(Game.pantryKcal ? Game.pantryKcal() : 0)); } catch (e) { console.warn('[pods] stake', e && e.message); } return 'up to ' + k.toLocaleString('en-US') + ' kcal from the pantry'; }
      return 'a favor owed to the System';
    },

    // podAnswer(choice): 'act' or 'shrug'. Both cost. That's the mechanic.
    podAnswer(choice) {
      const p = vPods();
      const pend = p.pending;
      if (!pend) { Game.say('There\'s nothing pending about the pods right now.'); return null; }
      p.pending = null;
      const t = pend.type;
      if (choice === 'act') {
        if (t === 'camera') {
          try { Game.state.systemFavorsOwed = (Game.state.systemFavorsOwed || 0) + 1; } catch (e) {}
          Game.sysSay('"OH! The Bearer SPEAKS! \'Those are PEOPLE, not content!\' — ooh, CLIP THAT. The audience is EATING it. (And we\'ll be collecting, little one. We always collect.)"');
          podRemember('acted', { intrusion: t, cost: 'favor owed', note: 'spoke for the pods on camera' });
          for (const id of mourners()) podOpinion(id, 5, 'spoke up on the broadcast');
        } else if (t === 'famine') {
          try {
            // Real items off the shelf (w11 2026-12-24): the old line wrote
            // v.pantryKcal, which the pantry recounts from its items, so the
            // "real calories" cost nothing.
            const v = Game.state.village || {};
            const want = Math.min(2000, Math.round(Game.pantryKcal ? Game.pantryKcal() : 0));
            const drawn = { taken: want > 0 && Game._removePantryKcal ? (Game._removePantryKcal(want) || 0) : 0 };
            const debit = Math.round(drawn.taken || 0);
            try { v.pantryKcal = Game.pantryKcal(); } catch (e2) { console.warn('[pods] pantry recount', e2 && e2.message); }
            podRemember('acted', { intrusion: t, cost: debit + ' kcal', note: 'fed the pods\' share from the pantry' });
          } catch (e) {}
          Game.say('You put pantry food toward the pods\' draw — real calories, off the village\'s plate. The math-keeper goes quiet. The mourners don\'t. One of them puts a hand on your shoulder and doesn\'t say anything, which says everything.');
          for (const id of mourners()) podOpinion(id, 6, 'fed the pods from a thin pantry');
        } else {
          try { Game.state.systemFavorsOwed = (Game.state.systemFavorsOwed || 0) + 1; } catch (e) {}
          Game.sysSay('"A BARGAIN! Sealed! ...The peek: they dream. Did you know? Little flickers behind the glass. Cute! The promise: you\'ll owe us. We\'ll decide what for. That\'s the fun part — for US."');
          podRemember('acted', { intrusion: t, cost: 'favor owed', note: 'bargained with the System over the pods' });
          // THE JACKPOT'S DOOR (2026-11-18): podJackpotStage was built with a
          // 'dangle' default and never called. The bargain is how the System
          // learns you'd pay for the pods, so it sells them back as a show.
          try { if (!(vPods().jackpot)) Game.podJackpotStage('dangle'); } catch (e) { console.warn('[pods] jackpot stage', e); }
        }
      } else {
        podRemember('shrugged', { intrusion: t, note: 'let it play / let it hang / didn\'t bargain' });
        for (const id of mourners()) podOpinion(id, -4, 'said nothing when it mattered');
        if (t === 'camera') Game.say('You let the segment play. The pod fills the screen, then doesn\'t. Somewhere, a mourner watches you not speak, and files it.');
        else if (t === 'famine') Game.say('You let the question hang. The math hangs over the fire like a knife nobody picks up. The mourners pick it up — with their eyes.');
        else Game.say('"No bargain." The System pouts for exactly one camera. "Fine! Keep your little mysteries! We\'ll be here. We\'re ALWAYS here."');
      }
      try { Game.save(); } catch (e) {}
      return true;
    },

    // ============ HISTORY READERS ============
    // No meters — these read the history qualitatively.
    podChampioned() {
      const h = podHistory();
      const acted = h.filter(e => e.kind === 'acted' || e.kind === 'promise-kept' || e.kind === 'asked').length;
      const kept = h.filter(e => e.kind === 'promise-kept').length;
      return acted >= 2 && kept >= 1;
    },
    podShrugged() {
      const h = podHistory();
      const intrusions = h.filter(e => e.kind === 'acted' || e.kind === 'shrugged').length;
      const acted = h.filter(e => e.kind === 'acted' || e.kind === 'promise-kept' || e.kind === 'asked').length;
      return intrusions >= 2 && acted === 0;
    },
    podJackpotLost() {
      return podHistory().some(e => e.kind === 'jackpot-lost');
    },
    podJackpotWon() {
      return podHistory().some(e => e.kind === 'jackpot-won');
    },
    podConscripted() {
      return podHistory().some(e => e.kind === 'conscript-accepted');
    },
    podBrokenPromises() {
      return podHistory().filter(e => e.kind === 'promise-broken');
    },
    podKidsReturned() {
      try { return !!(Game.state.village || {}).kidsReturned; } catch (e) { return false; }
    },
  };

  Object.assign(Game, methods);
})();

(function () {
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game || !Game.podRemember) return;
  const R = Math.random;
  function day() { try { return (Game.state.scholar || {}).day || 0; } catch (e) { return 0; } }
  function first(id) { try { return (Game.displayName(id) || 'someone').split(' ')[0]; } catch (e) { return 'someone'; } }
  // The Table's food price for opening the pods: 12,000 kcal, or what the
  // shelf holds if less (the 2026-10-11 pods build's number).
  const POD_TRIBUTE = 12000;

  const extra = {
    // ============ THE JACKPOT ============
    // The System sells your devotion back to you as entertainment: the pods
    // as the televised grand prize. Winnable (15%) but usually lost — and
    // the loss is devastating precisely because the show moves on.
    podJackpotStage(via) {
      try {
        const p = (Game.state.village || {}).pods || {};
        if (p.jackpot) return null; // once per run
        (Game.state.village.pods = Game.state.village.pods || {}).jackpot = { day: day(), via: via || 'dangle' };
      } catch (e) {}
      Game.podRemember('jackpot-staged', { note: 'the System made the pods the grand prize' });
      Game.say('📺📺📺 THE SYSTEM, ALL CAPS ENERGY: "TONIGHT! ONE NIGHT ONLY! THE JACKPOT — spin the wheel, win the PODS! That\'s right! Somebody\'s napping loved ones, LIVE, as a PRIZE! The audience has been BEGGING! (We taught them to beg. We\'re very good teachers.)"');
      // The play loop's card (w11 2026-12-24); the classic board keeps its tap.
      let carded = null;
      try { carded = Game.podJackpotCard ? Game.podJackpotCard() : null; } catch (e) { console.warn('[pods] jackpot card', e && e.message); }
      if (!carded) Game.say('🎡 To step up to the wheel, tap yourself on the board.');
      Game.say('The wheel is enormous. Behind it, on the big screen: rows of pods, humming. The galaxy leans in.');
      return true;
    },
    // The Jackpot plays on the chance template: three beats, then the spin.
    // 15% win. The choices flavor the theater; the wheel decides.
    // podJackpotOdds(how): THE SPIN READS THE RUN (2026-11-19; Steve:
    // "contests are to be played, not as RNG"; the lead's reading of "Yes
    // continue with all" on whether the build should move the wheel:
    // [needs-eyes]). Each approach leans on one thing the run built:
    // conviction on showmanship (playing to the cameras), finesse on what
    // the village knows (codex breadth), ritual on the System bond (0-5).
    // The base stays 15%; the lean adds up to 25 points.
    podJackpotOdds(how) {
      let lean = 0, reads = '';
      try {
        if (how === 'finesse') { lean = Math.min(0.25, ((Game.codexBreadth ? Game.codexBreadth() : 0) | 0) * 0.01); reads = 'what the village knows'; }
        else if (how === 'ritual') { lean = Math.min(0.25, ((Game.sysBond ? Game.sysBond() : 0) | 0) * 0.05); reads = 'the System bond'; }
        else { lean = Math.min(0.25, (((Game.ledger ? Game.ledger() : {}).showmanship) | 0) * 0.01); reads = 'showmanship'; }
      } catch (e) { console.warn('[pods] jackpot odds', e && e.message); }
      const base = 0.15 + lean;
      return { chance: (typeof Game.luckChance === 'function') ? Game.luckChance(base) : base, reads: reads };
    },
    podJackpotSpin(how) {
      const winRoll = R();
      const won = winRoll < this.podJackpotOdds(how).chance;
      if (won) return this.podJackpotWin(how);
      return this.podJackpotLoss(how);
    },
    podJackpotWin(how) {
      Game.podRemember('jackpot-won', { note: 'won the pods on live television (' + (how || 'spin') + ')' });
      const lines = [];
      lines.push('The wheel slows. The pointer wobbles. Stops.');
      lines.push('Silence — one full second of dead air, the most expensive second in galactic television — then the arena DETONATES.');
      lines.push('📡 "WINNER! WINNER! THE PODS ARE OPEN! Somebody get cameras on the SLEEPERS!"');
      // The reunion reuses the real casting — mourners first, no phantoms.
      if (typeof Game.kidsBackOutcome === 'function') {
        try {
          const T = (typeof Game.tableState === 'function') ? Game.tableState() : { path: 'beloved' };
          const out = Game.kidsBackOutcome(T) || [];
          (Array.isArray(out) ? out : [out]).forEach(l => Game.say(l));
        } catch (e) {}
      }
      try { Game.state.village.kidsReturned = true; } catch (e) {}
      return lines;
    },
    podJackpotLoss(how) {
      Game.podRemember('jackpot-lost', { note: 'spun for the pods on live television and lost (' + (how || 'spin') + ')' });
      const lines = [];
      lines.push('The wheel slows. The pointer wobbles between fates. You can see where it wants to land. You can\'t do anything about it.');
      lines.push('It stops. Not on the pods.');
      lines.push('📡 "...OOH. So close! SO close! The audience FELT that! ...Anyway! Coming up after the break —"');
      lines.push('The pods stay shut. The big screen cuts away. The show moves on, because the show always moves on.');
      lines.push('Somewhere below the lights, in rows of humming glass, the sleepers keep napping. They don\'t know they were almost a prize. That\'s the worst part. Or the kindest. Nobody can tell anymore.');
      lines.forEach(l => Game.say(l));
      try {
        for (const id of ((typeof Game.villagersMourningTaken === 'function') ? Game.villagersMourningTaken() : [])) {
          try {
            const v = (Game.data.villagers || []).find(x => x.id === id);
            if (v) { v.podFeeling = v.podFeeling || { score: 0, notes: [] }; v.podFeeling.score -= 2; v.podFeeling.notes.push('watched the wheel miss'); }
          } catch (e) {}
        }
      } catch (e) {}
      return lines;
    },

    // ============ THE TABLE: DEMAND AT A REAL COST ============
    // podDemandAvailable(): history determines what is POSSIBLE. A run of
    // championing can demand the pods opened — but the table always charges.
    podDemandAvailable() {
      try {
        const T = (typeof Game.tableState === 'function') ? Game.tableState() : {};
        if ((T.branch || 'light') !== 'light') return false;
        if (Game.podKidsReturned()) return false;
        if (Game.podConscripted()) return false;
        return Game.podChampioned();
      } catch (e) { return false; }
    },
    // podTributeOffer(): the food price on its button, before the press
    // (lead 2026-12-24): what it takes, and what it leaves Haven in the
    // evening header's own nights (foodStore.js havenTakeWords, game.js
    // pantryNightsFor). An empty shelf has nothing to pay with: no offer.
    podTributeOffer() {
      let shelf = 0;
      try { shelf = Math.round(Game.pantryKcal ? Game.pantryKcal() : 0); } catch (e) { console.warn('[pods] tribute shelf', e && e.message); }
      const take = Math.min(POD_TRIBUTE, shelf);
      if (take < 1) return null;
      let leaves = '';
      try { leaves = Game.havenTakeWords ? Game.havenTakeWords(take) : ''; } catch (e) { console.warn('[pods] tribute words', e && e.message); }
      // Taking all of it: the shelf is empty after, whatever a night is.
      if (take >= shelf && leaves) leaves = leaves.split(';')[0] + '; this leaves the shelf empty.';
      const label = take < POD_TRIBUTE
        ? `Pay in food: all ${take.toLocaleString('en-US')} kcal on Haven's shelf. The price is ${POD_TRIBUTE.toLocaleString('en-US')}.`
        : `Pay in food: ${POD_TRIBUTE.toLocaleString('en-US')} kcal off Haven's shelf.`;
      return { take, label, sub: leaves };
    },
    // podDemandCost(choice): the table charges. 'tribute' (food), 'favor'
    // (owe the System), 'standing' (path strength). Player's choice — but
    // there is no free version.
    podDemandCost(choice) {
      const lines = [];
      if (choice === 'tribute') {
        try {
          // Real items off the shelf (w11 2026-12-24): the old line wrote
          // v.pantryKcal, which the pantry recounts from its items, so the
          // tribute cost nothing. The price stays 12,000 kcal, or what the
          // shelf holds if less (the 2026-10-11 pods build's number).
          const v = Game.state.village || {};
          const want = Math.min(POD_TRIBUTE, Math.round(Game.pantryKcal ? Game.pantryKcal() : 0));
          const taken = want > 0 && Game._removePantryKcal ? (Game._removePantryKcal(want) || 0) : 0;
          const debit = Math.round(taken);
          try { v.pantryKcal = Game.pantryKcal(); } catch (e2) { console.warn('[pods] pantry recount', e2 && e2.message); }
          lines.push(`The table names its price: ${debit.toLocaleString()} kcal, off the village's plate, into the galactic stores. You pay it. The village will eat thin this season — and everyone at the fire knows exactly what the thinness bought.`);
        } catch (e) {}
      } else if (choice === 'favor') {
        try { Game.state.systemFavorsOwed = (Game.state.systemFavorsOwed || 0) + 2; } catch (e) {}
        lines.push('The table names its price: two favors, owed to the System, terms unspecified. The System beams. "We\'ll think of something WONDERFUL. You\'ll hate it. That\'s the deal!" You sign anyway. Some prices you pay gladly.');
      } else {
        try {
          const T = (typeof Game.tableState === 'function') ? Game.tableState() : {};
          T.pathStrength = Math.max(0, (T.pathStrength | 0) - 1);
        } catch (e) {}
        lines.push('The table names its price: leverage. Your bargaining strength at this table, spent — openly, where everyone sees — on the sleepers instead of terms. The judges note it. The village will get a worse deal on everything else. Nobody at the fire would have it any other way.');
      }
      Game.podRemember('demanded', { cost: choice, note: 'demanded the pods opened at the table, paid ' + choice });
      if (typeof Game.kidsBackOutcome === 'function') {
        try {
          const T = (typeof Game.tableState === 'function') ? Game.tableState() : {};
          const out = Game.kidsBackOutcome(T) || [];
          (Array.isArray(out) ? out : [out]).forEach(l => lines.push(l));
        } catch (e) {}
      }
      try { Game.state.village.kidsReturned = true; } catch (e) {}
      return lines;
    },

    // ============ CALLOUS OVERSIGHT ============
    // Reach a good ending having shrugged at every intrusion, and the
    // epilogue paints it. This must sting. The title's new meaning, aloud.
    // opts.deferred (journey-endgame r11 2026-10-14): the win-day floor
    // deferred this finale — the challenge resolved but the table has not
    // signed yet. The epilogue must not claim a win that hasn't been
    // granted; it frames the ending as written, not yet won.
    podOversightEpilogue(opts) {
      let h = [];
      try {
        const T = (typeof Game.tableState === 'function') ? Game.tableState() : {};
        if ((T.branch || 'light') !== 'light') return false;
        if (Game.podKidsReturned()) return false;
        if (Game.podConscripted()) return false;
        h = Game.podHistory();
        const intrusions = h.filter(e => ['acted', 'shrugged'].indexOf(e.kind) >= 0).length;
        const asked = h.some(e => e.kind === 'asked' || e.kind === 'promise-kept');
        // The sting needs the weight: intrusions came and went unanswered.
        if (intrusions < 1 && !h.some(e => e.kind === 'promise')) return false;
        if (asked && !Game.podShrugged()) return false;
      } catch (e) { return false; }
      const deferred = !!(opts && opts.deferred);
      const lines = [
        '◈ THE OVERSIGHT —',
      ];
      if (deferred) {
        lines.push('Not won yet — the table only waits on time. But the ending is already written: the village endures, the table will sign, and the applause will be real, and you will have earned it.');
      } else {
        lines.push('You won. Say it plainly: you won. The village endures. The table signed. The galaxy applauds, and the applause is real, and you earned it.');
      }
      lines.push(
        'And somewhere out there — past the cameras, past the light — in rows of humming glass, the sleepers are still napping.',
      );
      // The accusation is specific: built from what actually happened.
      const did = (k) => h.some(e => e.kind === k);
      const sawIntr = (t) => h.some(e => (e.kind === 'acted' || e.kind === 'shrugged') && e.intrusion === t);
      if (h.some(e => e.kind === 'promise')) lines.push('The mourners asked you, and you changed the subject.');
      if (sawIntr('camera')) lines.push('The System put a pod on the screen, and you let the segment play.');
      if (sawIntr('famine')) lines.push('Someone did the math at the fire, and you let the question hang.');
      if (h.some(e => e.kind === 'jackpot-staged')) lines.push('The wheel spun, and you watched it miss, and you went home.');
      if (!did('promise') && !sawIntr('camera') && !sawIntr('famine')) lines.push('You never asked. Not once.');
      lines.push(
        'They are still there. Still asleep. Still waiting for someone to decide they matter more than the moment.',
        'That is what the word means. Not the watching — anyone can watch. The oversight is the looking away. The most terrible thing the System ever did, it did by accident, because it was bored. You did it on purpose, because you were busy.',
        'The village will tell your story for years. It will be a good story. Listen for the part they don\'t tell.',
      );
      lines.forEach(l => Game.say(l));
      try { Game.recordMoment('The oversight: a good ending, and the pods still shut.'); } catch (e) {}
      return true;
    },
    // A run that gambled on the Jackpot and lost carries that loss.
    podJackpotLossEpilogue() {
      if (!Game.podJackpotLost() || Game.podKidsReturned()) return false;
      Game.say('◈ THE SPIN — Once, on live television, you spun the wheel for them. The whole galaxy watched. The pointer stopped one tooth short. You think about that tooth sometimes — more than you admit. The pods are still shut. You know exactly how close "almost" is. It is exactly this far.');
      return true;
    },

    // ============ DARK CONSCRIPT ============
    // Feared-dark (domination) and Relay-dark (the instrument): the System
    // offers the pods as a resource. Plays as HORROR — never clever.
    podConscriptOffer(pathId) {
      Game.podRemember('conscript-offered', { path: pathId, note: 'the System offered the pods as conscripts' });
      if (pathId === 'feared') {
        Game.say('📡 The System leans in, intimate as a blade: "An army, little terror. Think about it. Rows of soldiers nobody had to recruit. Loyal — the first face they\'d see is the one who woke them. No fear like a fear you WAKE UP inside. ...We\'re just saying. It\'s on the table. So to speak."');
      } else {
        Game.say('📡 The System, soft: "Nodes. Little warm nodes, wired sweet into the machine. They wouldn\'t even mind — sleepers adapt SO fast. You\'d feel them, you know. All of them. Humming. ...Don\'t look at us like that. You were already thinking it."');
      }
      Game.say('(Take them — an army, or instruments — or refuse. The mourners will know. Everyone will know.)');
      return true;
    },
    podConscriptAnswer(accept) {
      if (accept) {
        Game.podRemember('conscript-accepted', { note: 'took the pods as conscripts' });
        try { if (typeof Game.ledgerAdd === 'function') Game.ledgerAdd('dark', 'conscripted the stasis pods'); } catch (e) {}
        const cast = (typeof Game.castTakingMourners === 'function') ? Game.castTakingMourners(2) : [];
        Game.say('You say yes. The word is small. The pods open — not like morning. Like a barracks.');
        Game.say('The sleepers sit up, blinking, and the first thing they see is uniforms. Someone is already measuring them for boots.');
        for (const m of cast) {
          const nm = first(m.id);
          Game.say(`${nm} makes a sound that isn't a word. ${nm}'s ${m.kin.relation || 'kin'} is in that row. ${nm} watched you sign. ${nm} will remember the exact shape of your hand when you did it.`);
          try {
            const v = (Game.data.villagers || []).find(x => x.id === m.id);
            if (v) { v.podFeeling = v.podFeeling || { score: 0, notes: [] }; v.podFeeling.score -= 20; v.podFeeling.notes.push('watched the conscription'); }
          } catch (e) {}
        }
        Game.say('The village doesn\'t cheer. The village has never been this quiet. Somewhere, someone starts packing — not for a journey. Just... away.');
        Game.say('The System is delighted. That\'s the worst part. It\'s delighted, and it doesn\'t understand why nobody else is.');
        try { Game.recordMoment('The pods were opened as conscripts. The village went quiet.'); } catch (e) {}
      } else {
        Game.podRemember('conscript-refused', { note: 'refused the pods as conscripts' });
        Game.say('You say no. The System tilts its head — genuinely puzzled. "But... the EFFICIENCY. Huh. Well. Your loss. Our... also loss, honestly, we\'d already named the battalion."');
        Game.say('The mourners exhale. Nobody knew they were holding their breath. Now everybody knows.');
      }
      try { Game.save(); } catch (e) {}
      return true;
    },

    // ============ WITNESS MATERIAL ============
    // Broken promises surface where it hurts most.
    podWitnessMaterial() {
      const broken = Game.podBrokenPromises();
      if (!broken.length) return [];
      return broken.map(b => {
        const nm = first(b.vid);
        return `The defense calls ${nm}. "${nm}, did the Bearer promise you something? About the pods?" A pause. "${nm} nods. "They said they'd ask. They never did." The courtroom is very quiet. Promises are evidence too.`;
      });
    },
  };

  Object.assign(Game, extra);
})();

(function () {
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game || !Game.podRemember) return;

  Object.assign(Game, {
    // podJackpotChoose(): the approach. Theater matters — the wheel decides,
    // but the galaxy remembers how you played it.
    podJackpotChoose() {
      try {
        const p = (Game.state.village || {}).pods || {};
        if (!p.jackpot || p.jackpot.resolved) return null;
        // 2026-11-18: the approach is a held choice the screen offers as
        // three buttons (conviction, finesse, ritual); before, this line
        // asked the question and no button could answer it.
        p.jackpot.choosing = true;
      } catch (e) { return null; }
      Game.say('The wheel towers. The pods hum on the big screen. The audience is standing — the whole arena, on its feet, for strangers they\'ve never met.');
      Game.say('(How do you play it?)');
      // In the live game this surfaces as the tile action re-render; the
      // spin itself resolves through podJackpotApproach(how).
      return true;
    },
    podJackpotApproach(how) {
      try {
        const pods = (Game.state.village || {}).pods || {};
        if (!pods.jackpot || pods.jackpot.resolved) { Game.say('The wheel is dark. The moment passed.'); return null; }
        pods.jackpot.resolved = true;
        pods.jackpot.how = how;
      } catch (e) {}
      const flavors = {
        conviction: 'You spin like you mean it — like the wheel owes you. It doesn\'t. But the mourners see you try, and that\'s not nothing.',
        finesse: 'You touch the wheel gently, like it\'s a sleeping thing. The crowd leans in. Slow is excruciating, and the cameras love it.',
        ritual: 'You close your eyes first. Not prayer — something older. The arena goes quiet with you. Then you spin.',
      };
      Game.say(flavors[how] || flavors.conviction);
      return Game.podJackpotSpin(how);
    },
    // podJackpotCard(): the wheel as the play loop's card (w11 2026-12-24).
    // The classic tile's three spins, each naming what it leans on and how
    // the odds look (podJackpotOdds), and a way to walk away from the wheel.
    podJackpotCard() {
      const p = (Game.state.village || {}).pods || {};
      if (!p.jackpot || p.jackpot.resolved || typeof Game.challengeBeat !== 'function') return null;
      const odds = (how) => { try { const o = Game.podJackpotOdds(how); return o.reads + ': ' + (o.chance >= 0.3 ? 'good' : o.chance >= 0.22 ? 'fair' : 'long') + ' odds'; } catch (e) { console.warn('[pods] jackpot odds', e && e.message); return ''; } };
      return Game.challengeBeat({ kind: 'event', id: 'pods_jackpot', title: '🎡 THE JACKPOT', max: 0,
        text: 'The wheel towers. The pods hum on the big screen. How do you play it?',
        choices: [
          { label: 'Spin with conviction', sub: odds('conviction'), do: { jackpot: 'conviction' } },
          { label: 'Spin with finesse', sub: odds('finesse'), do: { jackpot: 'finesse' } },
          { label: 'Close your eyes, then spin', sub: odds('ritual'), do: { jackpot: 'ritual' } },
          { label: 'Walk away from the wheel', sub: 'The show goes on without you.', do: { jackpot: 'walk' } },
        ] }, { defer: true });
    },
    // podJackpotWalk(): turn the wheel down (w11's choice, 2026-12-24
    // [needs-eyes]: the lead made declining a real choice on the trial's
    // card). The jackpot closes; the history keeps it.
    podJackpotWalk() {
      const pods = (Game.state.village || {}).pods || {};
      if (!pods.jackpot || pods.jackpot.resolved) return null;
      pods.jackpot.resolved = true; pods.jackpot.how = 'walked';
      Game.podRemember('jackpot-walked', { note: 'walked away from the wheel' });
      Game.say('You step back from the wheel. The lights stay on it a beat too long, waiting. 📡 "...Wow. OK! Coming up after the break —" The pods hum on, unwon and unlost.');
      return true;
    },
  });
})();
