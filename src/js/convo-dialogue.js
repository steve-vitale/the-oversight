// @ontology
// system: convo-dialogue
// description: Dialogue-driven conversation turn handling. Phase 1 (2026-10-08): the dead menu layers are gone — dialogueBeatKind/dialogueResponses and the convoChoices override were removed; the single menu builder is Game.buildMenu (conversation.js). This module now wraps Game.convoTurn with dlg: handlers. REBUILD (2026-10-11, Steve): the handlers speak through the want defs (engage/deflect/commit beats), pool every hardcoded line via convoPickCycle (the verbatim "Anyway." loop is dead), compose beats before emission via convoComposeDlg, advance the want arc directly (convoWantEngage), and emit ONLY through sayLine — the single emission choke point. New handlers: dlg:commit (formal commitment), dlg:heed (heeding a warning), dlg:stay (keeping company).
// provides:
//   - convoTurn(vid, choiceId) -> dlg: beat handlers (menu building delegated to Game.buildMenu)
//   - convoComposeDlg(vid, line, choiceId) -> beat composition at selection time
//   - convoMarkSubstantive(vid, choiceId) -> substance gate for early-return wrappers
// rules:
//   - beat_drives_menu: responses derive from the NPC's last utterance, not from state flags (code: buildMenu, Steve 2026-10-06; Phase 1 unified 2026-10-08)
//   - no_feature_cut: every existing conversation feature remains reachable — mapped, not removed (code: DIALOGUE_FEATURE_MAP, Steve 2026-10-06)
//   - subject_change_explicit: the topic grab-bag lives behind "talk about something else", never as the default (code: buildMenu, Steve 2026-10-06)
//   - thread_dry_collapse: "tell me more" is offered only while the thread has beats — once dry, the option disappears and the menu winds down instead of looping the admission line (code: buildMenu + dlg:more/dlg:react, 2026-10-06)
//   - substantive_light_set: bare acknowledgments (goon/leave/recap/dlg:react/dlg:more/agree/joke/silence/nv:nod/nv:smile/nv:pointself) never flip c.substantive — only real engagement earns endConvo's mood residue, talk-capped at 40 (code: convoTurn wrapper + convoMarkSubstantive, break-it 2026-10-09 r8)
//   - want_arc_in_handlers: every dlg: handler advances the want via convoWantEngage (engage/deflect/commit) and speaks the want def's beats — the want is the spine, not a post-turn afterthought (code: dlg:help/dlg:commit/dlg:heed/dlg:stay/dlg:cant/dlg:comfort, rebuild 2026-10-11)
//   - emission_choke_point: no dlg: handler pushes NPC transcript entries directly — all NPC lines pass through sayLine (no-repeat ledger, transcript; ONE TEXT STREAM 2026-10-11: no narration-feed echo) (code: every handler, rebuild 2026-10-11)
//   - soft_probe_mounts_evidence: "That doesn't add up" is a real verb, not flavor — it mounts 'prodded' evidence on the first open doubt and the NPC visibly rattles with repeated prods (code: dlg:doubt handler, Steve 2026-10-06)
// consumes:
//   - village.villagers
//   - state.convos
//   - convoGet(vid)
//   - buildMenu(vid) / convoChoices(vid) (conversation.js — the single menu pipeline)
//   - playerVoice()
// ============ DIALOGUE-DRIVEN CONVERSATION ============
// Steve 2026-10-06: "Conversations need to feel real. Every NPC beat generates
// its own response options — what would a person actually say back to THIS."
//
// The old system built a topic-selection menu from ~15 independent systems.
// The NPC said something, and your options weren't responses to it — they were
// a grab-bag. This module inverts it: the beat drives the menu.
//
// Every existing feature survives — mapped into the dialogue model, not cut.
// See DIALOGUE_FEATURE_MAP below for the complete inventory.

(function () {
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;

  // ============ FEATURE INVENTORY (Steve 2026-10-06) ============
  // Every one of these must remain reachable. Mapped, not removed.
  const DIALOGUE_FEATURE_MAP = {
    // INFORMATION
    gossip: 'share beat → "tell me more" / "who else knows?" / ask via subject menu',
    news: 'share beat → engage responses',
    rumors: 'share beat (I heard...) → "tell me more" / "is that true?"',
    rumor_spread: 'subject menu → spread_rumor (two-step: target, type)',
    teaching: 'share beat (lesson) → "show me" / "I see" / "explain that part"',
    learning: 'ask via subject menu → they teach',
    // RELATIONSHIPS
    trust: 'built into responses — engage builds, deflect costs',
    comfort: 'feel beat → "are you alright?" / "that sounds hard"',
    companionship: 'want:just_company → "I\'m here" / stay a while',
    personal: 'subject menu → ask:personal (their own words)',
    // TRANSACTIONS
    trade: 'offer beat → "deal" / "show me" / "not now"',
    hawking: 'offer beat (hawker) → same',
    favors: 'want:ask_favor → "how can I help?" / "I can\'t right now"',
    promises: 'want beat deep → "I promise" / "I\'ll try" / "I can\'t"',
    // PARTY
    invite: 'positive beat + trust → "want to come with us?" (contextual)',
    // CONFLICT
    confrontation: 'doubts → "I need to ask you something" (contextual)',
    lies: 'their story → "that doesn\'t add up" (soft probe: rattles them, mounts evidence that makes the hard confrontation more likely to crack them)',
    observation: 'contextual — "I\'ve been watching you" (2nd convo+ or doubts)',
    // PERSONAL (via subject menu — explicitly changing the subject)
    past: 'subject menu → ask:past',
    goals: 'subject menu → ask:goal',
    village: 'subject menu → ask:village',
    plans: 'subject menu → ask:plans',
    theorize: 'subject menu → theorize (or contextual on mystery beats)',
    // WANTS (drive the beats themselves)
    want_share_news: 'NPC shares → share beat responses',
    want_ask_favor: 'NPC asks → want beat responses',
    want_seek_comfort: 'NPC vulnerable → feel beat responses',
    want_warn_you: 'NPC warns → share beat ("tell me more" / "are you sure?")',
    want_curious: 'NPC asks about you → question beat (answer it)',
    want_just_company: 'NPC hangs out → small beat ("this is nice" / stay)',
    // SYSTEM
    secrets: 'high trust → share beat (secret) with weight',
    grief: 'grief beat → feel responses',
    cheer: 'cheer beat → share responses',
    reactive_q: 'question beat → answers first (unchanged machinery)',
    nonverbal: 'gesture responses (unchanged)',
    language: 'speak_back contextual (unchanged)',
    leave: 'always available — "I should go."',
  };

  // NOTE (dialog rethink Phase 1, Steve 2026-10-08): beat classification
  // and response generation now live in exactly one place —
  // Game.beatMenuResponses in convo-beats.js, called by Game.buildMenu
  // in conversation.js. The dead dialogueBeatKind/dialogueResponses
  // that lived here (overridden by load order) were deleted.

  // ============ DIALOGUE TURN HANDLERS ============
  // These process the dialogue responses. They hook into existing systems —
  // we're changing what's OFFERED, not how it's processed.

  // SUBSTANCE — the light set, hoisted so every wrapper can share it.
  // Bare acknowledgments never mark a conversation substantive; everything
  // else does. (r2 2026-10-09: 'agree'/'joke'/'silence'/nv gesture acks were
  // missing from the first version and farmed the residue.)
  function convoIsLightChoice(choiceId) {
    return choiceId === 'goon' || choiceId === 'leave' || choiceId === 'recap' ||
      choiceId === 'dlg:react' || choiceId === 'dlg:more' ||
      choiceId === 'dlg:favor_requirements' || choiceId === 'dlg:favor_cancel' ||
      choiceId === 'agree' || choiceId === 'joke' || choiceId === 'silence' ||
      choiceId === 'nv:nod' || choiceId === 'nv:smile' || choiceId === 'nv:pointself';
  }

  function comfortThread(c) {
    return c?.want?.id === 'seek_comfort' && (!c.thread || c.thread === 'want' || c.thread === 'small');
  }

  // convoMarkSubstantive: the choke point's other half (socialite break-it
  // r8 2026-10-09). The :94 wrapper below only sees choice ids that reach
  // it — four outer wrappers intercept non-light ids with early returns
  // (convo-beats dlg:subject, party-formal party picks, truth confront:,
  // betrayal betrayal:) and never delegated, so real engagement (a subject
  // change, a confrontation, naming the party) silently failed the
  // substantive gate. Any wrapper that short-circuits a turn must call this.
  Game.convoMarkSubstantive = function (vid, choiceId) {
    try {
      const c = this.convoGet(vid);
      if (c && c.active && typeof choiceId === 'string' && !convoIsLightChoice(choiceId)) {
        c.substantive = true;
      }
    } catch (e) {}
  };

  // convoComposeDlg: beat composition for the dlg: handlers. The beat
  // acknowledges what the player just said BEFORE emission — the
  // transcript holds the composed line and the no-repeat ledger sees the
  // final string. (convo rebuild 2026-10-11: composition moved to
  // beat-selection time, in every path, not just the base turn.)
  Game.convoComposeDlg = function (vid, line, choiceId) {
    try {
      if (line && typeof this.convoComposeBeat === 'function' && typeof this.convoPlayerSaid === 'function') {
        const composed = this.convoComposeBeat(vid, line, this.convoPlayerSaid(vid, choiceId));
        if (composed) return composed;
      }
    } catch (e) {}
    return line;
  };

  const origTurn = Game.convoTurn;
  Game.convoTurn = function (vid, choiceId) {
    const c = this.convoGet(vid);

    // SUBSTANCE (socialite break-it 2026-10-08): endConvo's mood residue
    // must only linger on a REAL conversation — agree-spam ("yeah",
    // "tell me more", continuer taps) must not smuggle trust past the 40
    // talk cap. This wrapper is the choke point: every choice id that
    // reaches it is checked (dlg: handled below, the rest delegated).
    // Anything but the light acknowledgments marks the conversation
    // substantive. Wrappers that intercept EARLY (never delegating here)
    // call convoMarkSubstantive instead — see above.
    if (c && c.active && typeof choiceId === 'string' && !convoIsLightChoice(choiceId)) {
      c.substantive = true;
    }

    // Dialogue responses — handle here, then delegate.
    // UNSPOOKEN BEATS (socialite 2026-10-10): every dlg: branch below
    // early-returns without reaching the base turn handler — run the shared
    // choke point first, or queued beats (ask, winddown) never die on
    // dialogue choices and a stuck heldAsk defeats the winddown gate.
    try { if (typeof this.convoDropUnspoken === 'function') this.convoDropUnspoken(vid, choiceId); } catch (e) {}
    if (choiceId && choiceId.indexOf('dlg:') === 0) {
      const dlg = choiceId.slice(4);

      if (dlg === 'favor_action' || dlg === 'favor_requirements' || dlg === 'favor_cancel') {
        const favor = c.want?.favor || this.convoGetFavor(vid);
        const status = this.convoFavorAction(vid, favor);
        c.transcript.push({ who: 'you', text: c.offeredReplies?.[choiceId] || 'Check the request' });
        let result = dlg === 'favor_action' ? this.convoPerformFavor(vid, favor) : { ok: false, line: status.reason };
        // R287 BEARER-END REQUIREMENTS (journey-deepening r287 2026-11-27):
        // the requirements line is computed WITHOUT the ending flag, so for
        // a bearer-ended run it says "That outing belonged to the previous
        // bearer. It is not your promise." in the same menu where
        // dlg:favor_cancel is offered to end exactly that outing (seed
        // 109603: Salih d80 asked why, got "not your promise", left, and
        // the run stranded 44 dawns). When the ending branch is ready AND
        // the favor is bearer-ended urgent (the r286 gate, mirrored
        // exactly), answer with the ending's reason instead — the ending
        // IS available, via the cancel. The urgency check keeps healthy
        // runs untouched: a healthy run at Haven with no haul yet also
        // has its ending ready, but its "nothing to bring home yet" line
        // stays. Display-only: convoFavorAction itself stays non-ending
        // (its ready=true would offer dlg:favor_action, whose performer
        // runs without the ending flag and would fail).
        if (dlg === 'favor_requirements' && favor && !status.ready) {
          try {
            const urgent = typeof this.convoFavorEndUrgent === 'function' && this.convoFavorEndUrgent(vid);
            let endStatus = null;
            if (urgent && favor.kind === 'forage_help' && favor.forageRun && !favor.forageRun.returned && typeof this.forageFavorAction === 'function') endStatus = this.forageFavorAction(vid, favor, true);
            else if (urgent && favor.kind === 'water_haul' && favor.waterRun && !favor.waterRun.returned && typeof this.waterFavorAction === 'function') endStatus = this.waterFavorAction(vid, favor, true);
            if (endStatus && endStatus.ready) result = { ok: false, line: endStatus.reason };
          } catch (e) { console.warn('favor_requirements bearer-end read failed', e && e.message); }
        }
        const promise = this.state.village.promises?.[vid];
        if (dlg === 'favor_cancel' && favor?.kind === 'water_haul' && favor.waterRun && !favor.waterRun.returned) {
          result = this.performWaterFavor(vid, favor, true);
        } else if (dlg === 'favor_cancel' && favor?.kind === 'forage_help' && favor.forageRun && !favor.forageRun.returned) {
          result = this.performForageFavor(vid, favor, true);
        } else if (dlg === 'favor_cancel' && favor?.kind === 'stay_close' && this.performCompanyFavor && !status.unsupported) {
          result = this.performCompanyFavor(vid, favor, true);
        } else if (dlg === 'favor_cancel' && status.unsupported && promise?.favorId === favor?.id && !promise.kept) {
          promise.kept = 'unavailable';
          this.journalFavorPromise?.(vid, promise);
          favor.state = 'moot';
          if (c.want) { c.want.stage = 3; c.want.resolution = 'moot'; }
          result = { ok: false, line: 'The unavailable job is closed. No completion reward or broken-promise penalty was applied.' };
        }
        let line = result.line;
        // FAVOUR-BLOCK ROTATION (journey-deepening r130): the block reason
        // is rendered by convoFavorAction's stateless hash pick — but THIS
        // is a live sitting, where the convo ledger IS available, so the
        // spoken line rotates through the same pool via convoPickCycle:
        // four consecutive displays are four distinct wordings, and the
        // fifth re-serves the first (which is what lets the r21 reframe
        // below fire on the repeat ask instead of the second). The action
        // function stays read-only (journal path, menuKey); only the
        // spoken line rotates. reasonKey is a stable string, so the menu
        // cache key does not churn. Blocked lines only — a successful
        // favour_action performance is untouched.
        if (!result.ok && status.reasonKey === 'favorblock') line = this.convoFavorBlockLineCycle(vid);
        else if (!result.ok && status.reasonKey === 'favorpartner') line = this.convoFavorPartnerBlockLineCycle(vid);
        // Requirements are interface information, never fabricated NPC speech
        // (and therefore never spoken by the voice package).
        // FAVOR-REQUIREMENTS REPEAT (journey-establishment r21 2026-10-20):
        // asking "why can't I do this now?" back-to-back re-served the
        // verbatim requirements line (Angelo seed 61 / Ruth seed 82 / Erin
        // seed 103 — the position-blocked line x6-7, transcript-verified).
        // The recap handler already solved this class (convoRecapLine's
        // count-aware reframe); same treatment here, keyed on the block
        // reason (r314; raw line when no reasonKey) so a state change
        // (they move next to you -> ready) naturally re-arms. Deterministic
        // rotation (not convoPickCycle):
        // interface info wants predictability, not flavor variety. Blocked
        // lines only — a successful favor_action performance is untouched.
        if (!result.ok && line) {
          c._favorReqSaid = c._favorReqSaid || {};
          const rawReq = String(line);
          if (c._favorReqSaid[rawReq]) {
            // PER-REASON REFRAME COUNT (journey-social r314 2026-12-05,
            // replacing r297's per-raw-line count): the rung counts
            // repeats of THIS REQUIREMENT in this sitting. r297 keyed
            // on the raw line so a second line could not inherit the
            // first's rung and say "I've told you three times now"
            // about something heard once (r283: a forage press
            // inheriting the requirements count, n3=2) — but the
            // Haven-door block rotates 4 variant phrasings per pool
            // (favorblock / favorpartner), so the raw-line key
            // fragmented the rung across wordings: "As I said —" x4
            // (once per variant), never past "Like I said" in a
            // sitting (r297 corpus: 9 dilution sittings; it also
            // broke the r195 proof, RED unnoticed). The reasonKey is
            // the requirement's identity: variants of one pool climb
            // ONE ladder, while lines with no reasonKey (food, wound
            // care, a forage-press result) keep the raw-line key, so
            // a different requirement still starts at rung 1.
            // _favorReqSaid stays per raw line — the 4 variants still
            // serve raw first (r130 variety) and persists across
            // sittings (they told you before).
            const reframeKey = status.reasonKey || rawReq;
            c._favorReqReframesByKey = c._favorReqReframesByKey || {};
            const reframesN = (c._favorReqReframesByKey[reframeKey] = (c._favorReqReframesByKey[reframeKey] || 0) + 1);
            // FAVOR-REQUIREMENTS SPEND-OUT (journey-social r35 2026-10-20):
            // the r21 reframe pool has no cap — past the escalation the NPC
            // parrots "I've told you three times now — ..." verbatim
            // (transcript-caught: s3204 d49 Misky t4-t8, d132 Farid — the r31
            // recap failure mode: the reframe became the repeat). Same
            // per-sitting discipline as the recap/dlg:help spend-outs: once
            // the escalation is itself re-served, the choice leaves the menu
            // for this sitting. Keyed on the BLOCK REASON (r195 — was the
            // raw line): the r130 cycle rotates the raw line every ask
            // (four door-block variants), so the raw-line key reset the
            // counter every press and the spend-out could never fire for
            // cycling pools (r189 wild case: 7 asks, the escalation 4×).
            // reasonKey is stable per pool ('favorblock' /
            // 'favorpartner'); blocks without one (food, wound care —
            // stable single lines) fall back to the raw line, preserving
            // the r35/r180 behavior exactly. A state change (new block
            // reason, new raw line) still re-arms honestly.
            // r180: the spend-out fired one press late — the press that
            // re-served the escalation still voiced the byte-identical
            // "three times" line (Devon 43601 d40/d45: presses 5-6
            // identical). Same shape as the recap spend-out: a real person
            // stops answering, they don't find a fourth synonym — the
            // re-serve press voices the honest exit instead of the repeat.
            let favorReqSpentOut = false;
            if (reframesN > 3) {
              const escKey = status.reasonKey || rawReq;
              // M12-CAP (journey-succession r262 2026-11-21): once the
              // circles exit has fired for this block reason in this
              // sitting, the escalator stays capped there. The old code
              // reset _favorReqEscalations to 0 after the spend-out, so
              // the next repeat re-served "I've told you three times
              // now" and the cycle repeated as long as the player kept
              // pressing (r260 Ines d27: three-times 3x in one sitting;
              // the count is a lie the second time). The spend only
              // drops dlg:favor_requirements from the menu — the outing
              // action re-enters this path — so the cap has to live in
              // the escalator itself, not the menu. A new block reason
              // still re-arms honestly (fresh escKey); a fresh sitting
              // resets the latch with the convo object.
              c._favorReqCirclesServed = c._favorReqCirclesServed || {};
              if (c._favorReqCirclesServed[escKey]) {
                try { this.convoSpendChoice(vid, 'dlg:favor_requirements'); } catch (e) {}
                line = `We're going in circles — ${rawReq} Ask me something else if you want.`;
                favorReqSpentOut = true;
              } else {
                if (c._favorReqLastEscKey === escKey) c._favorReqEscalations = (c._favorReqEscalations || 0) + 1;
                else { c._favorReqLastEscKey = escKey; c._favorReqEscalations = 1; }
                if (c._favorReqEscalations >= 2) {
                  try { this.convoSpendChoice(vid, 'dlg:favor_requirements'); } catch (e) {}
                  c._favorReqEscalations = 0;
                  c._favorReqCirclesServed[escKey] = true;
                  line = `We're going in circles — ${rawReq} Ask me something else if you want.`;
                  favorReqSpentOut = true;
                }
              }
            }
            if (!favorReqSpentOut) {
              const reframes = [
                `As I said — ${rawReq}`,
                `Like I said — ${rawReq}`,
                `Still the same thing — ${rawReq}`,
              ];
              line = reframesN <= 3
                ? reframes[(reframesN - 1) % reframes.length]
                : `I've told you three times now — ${rawReq}`;
            }
          }
          c._favorReqSaid[rawReq] = true;
        }
        // NO-BEAT (journey-succession r209): a blocked favor line is
        // interface information (requirements / door directions — "Your
        // partner is inside the Haven hall..."), never NPC speech about
        // the thread. Successful performances keep the current behavior
        // (they are thread content); only the blocked line opts out of
        // becoming the thread's last beat / resume memory.
        this.sayLine(vid, line, { diegeticAct: true, noBeat: !result.ok, aside: true });
        if (result.ok && !result.incomplete && c.want) { c.want.stage = 3; c.want.resolution = result.promiseMissed ? 'broken' : 'fulfilled'; }
        if (result.ok && result.close) c.windingDown = true;
        c.replyMenu = null;
        this.save();
        return { line, choices: this.convoChoices(vid), ended: !!this.over, transcript: c.transcript.slice() };
      }

      if (dlg === 'forage_talk') {
        // Trail talk during a joint outing: a spoken exchange, not a
        // promise-keeper and not a conversation-ender. The talk itself is
        // the content — the menu rebuilds so the outing actions stay open.
        const favor = c.want?.favor || this.convoGetFavor(vid);
        c.transcript.push({ who: 'you', text: c.offeredReplies?.[choiceId] || 'Talk on the trail for a while' });
        const result = this.performForageTalk ? this.performForageTalk(vid, favor) : { ok: false, line: 'You are not out together right now.' };
        this.sayLine(vid, result.line, { diegeticAct: true });
        c.replyMenu = null;
        this.save();
        return { line: result.line, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
      }

      if (dlg === 'subject') {
        // Explicit subject change — open the topic menu.
        c.choosingSubject = true;
        c.transcript.push({ who: 'you', text: '"Can I ask you something else?"' });
        // sayLine is the single emission choke point: it pushes the
        // transcript entry, feeds, and records the beat. No manual pushes.
        const line = this.convoPickCycle(vid, 'dlg:subject:ack', [
          '"Sure — what\'s on your mind?"',
          '"Yeah? What\'s up?"',
          '"Of course. Ask."',
        ]) || '"Sure — what\'s on your mind?"';
        this.sayLine(vid, line, { tag: 'prompt', aside: true });
        return { line, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
      }

      if (dlg === 'more') {
        // "Tell me more" — continue the thread.
        c.transcript.push({ who: 'you', text: '"Tell me more."' });
        // POST-SECRET FOLLOW-UP (journey-deepening r122 2026-11-09): a
        // confidence answered this sitting gets one return before the
        // thread goes generic — the villager comes back to what they
        // confided instead of drying out on the next "tell me more"
        // (panel: 2/2 secret sittings went dry after the answer).
        if (c.secretFollowup) {
          const fl = c.secretFollowup; c.secretFollowup = null;
          // PRE-CHECK (journey-succession r169): sayLine EMITS the dry
          // line into the transcript when it blocks — a fall-through
          // AFTER the call leaves the dry line visible ahead of the
          // closer ("...lost my train of thought." then "That's the
          // whole of it." — caught on the 34015 re-run). Never hand a
          // blocked line to sayLine: convoWouldBlock is the pure
          // predicate (r19 opener pattern). A blocked follow-up falls
          // through to the normal thread/dry path, honestly.
          // FELL-BACK HONESTY (r169): sayLine returns the dry line
          // TRUTHY on a run-ledger block, so a bare truthy check
          // mistakes the dry line for the follow-up spoken (the r166
          // lesson, same shape as the beat path below). Only a
          // non-fell-back emission counts as the follow-up delivered.
          const flBlocked = (typeof this.convoWouldBlock === 'function') ? this.convoWouldBlock(vid, fl) : false;
          if (!flBlocked && this.sayLine(vid, fl) && !c._sayFellBack) {
            c.threadDryFor = null; // the sitting is alive — clear any stale dry marker
            try { this.resolveConsequence(vid, { trust: 1, temper: 'neutral', name: 'dlg:more' }); } catch (e) {}
            return { line: fl, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
          }
          // Ledger-blocked (same line spoken in an earlier sitting):
          // fall through to the normal thread/dry path, honestly.
        }
        const beat = this.convoThreadBeat(vid);
        if (beat) {
          const composed = this.convoComposeDlg(vid, beat, choiceId);
          // BLOCKED-REPEAT (journey sociallife 2026-10-11): sayLine is the
          // no-repeat choke point — when it returns null the beat was
          // already spoken. The old code returned the composed line anyway,
          // so the player SAW the repeat the ledger had blocked (mourning
          // thread: "My part? I remember them." x3, ledger clean). Treat a
          // blocked beat as dry: honest admission, menu retires "tell me
          // more".
          // FELL-BACK HONESTY (journey-succession r169): sayLine returns
          // the dry line TRUTHY on a run-ledger block, so the bare `if
          // (said)` above ALSO fired on a blocked beat — the handler
          // returned the unspoken composed line while the transcript held
          // the dry line (r169 seed 34015 d55 Ernst: "Tell me about
          // them." → "...Sorry, lost my train of thought." for the
          // Najla-pods beat another villager had said). Only a
          // non-fell-back emission counts as the beat delivered; a
          // blocked beat falls through to the closer pool below.
          // PRE-CHECK (r169): the fall-through alone is not enough —
          // sayLine EMITS the dry line before the handler can fall
          // through, so the transcript held the dry line AHEAD of the
          // closer (34015 re-run). Never hand a blocked beat to sayLine:
          // convoWouldBlock is the pure predicate (r19 opener pattern).
          const beatBlocked = (typeof this.convoWouldBlock === 'function') ? this.convoWouldBlock(vid, composed) : false;
          const out = !!(c.thread === 'want' && c.want && c.want.newsExhausted); // "that's everything I've got"
          const said = !beatBlocked ? this.sayLine(vid, composed, { aside: out }) : null;
          if (said && !c._sayFellBack) {
            c.threadDryFor = null; // thread is alive — clear any stale dry marker
            // Beat composition: the beat acknowledges what was just said.
            // THREAD-COHERENT ENGAGEMENT (gap-closure 2026-10-17): engaging
            // with the thread engages the want behind it — but only when the
            // thread IS the want's. A goal-thread "tell me more" must not
            // engage a live want that never surfaced (seek_taken went
            // ledger-mute behind blocked openers, then resolved 'engaged'
            // on 8 turns of legacy-goal content it never touched).
            if (!c.thread || c.thread === 'want' || c.thread === 'small') this.convoWantEngage(vid, 'engage');
            // Trust: engaging builds it. SCENE (Phase 2): through the resolver.
            try { this.resolveConsequence(vid, { trust: 1, temper: 'neutral', name: 'dlg:more' }); } catch (e) {}
            return { line: composed, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
          }
        }
        // Thread's dry — honest admission, once. Mark the thread dry so the
        // menu stops offering "tell me more" and winds down instead.
        c.threadDryFor = c.thread;
        const line = this.convoPickCycle(vid, 'dlg:more:dry', [
          '"That\'s... pretty much all of it, honestly."',
          '"I wish there was more to tell. That\'s it."',
          '"That\'s the whole of it. Sorry."',
        ]) || '"That\'s... pretty much all of it, honestly."';
        // WIND-DOWN GRAMMAR (journey-succession r169): this closer is
        // conversation grammar, not content — the same class as the r17
        // structural beats (resume openers, recap lines). The Javier
        // case (r165 seed 34003 d71) dried here: all 3 closers had been
        // spoken across sittings, the reset freed one, but it sat in the
        // run ledger, so sayLine dry-replaced it with "...Sorry, lost my
        // train of thought." — a villager who finished does not forget.
        // Structural skips the run-ledger block; the pool still cycles
        // per villager (pickCycle keep=2) and the line still lands in
        // the per-villager ledgers.
        this.sayLine(vid, line, { tag: 'endtopic', structural: true, aside: true });
        return { line, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
      }

      if (dlg === 'react') {
        // Generic acknowledgment — small trust, thread continues loosely.
        const reacts = ['"Huh."', '"I see."', '"Yeah."'];
        const youSaid = reacts[Math.floor(Math.random() * reacts.length)];
        c.transcript.push({ who: 'you', text: youSaid });
        // SCENE (Phase 2): through the resolver.
        try { this.resolveConsequence(vid, { trust: 0.5, temper: 'neutral', name: 'dlg:react' }); } catch (e) {}
        // They continue or wind down naturally. On a dry thread, don't fish
        // for beats — go straight to the wind-down.
        const dry = c.thread && c.threadDryFor && c.thread === c.threadDryFor;
        // WIND-DOWN (dialogue rethink, Steve 2026-10-07; farm fix 2026-10-08):
        // every react that lands on no beat is a dead "Anyway." — count it
        // whether or not the thread was formally marked dry. A thread that
        // merely ran out of beats (never dried via dlg:more) used to offer
        // react forever, each tap printing +0.5 trust: an infinite trust
        // farm on a dead button. After two dead reacts in a row the menu
        // stops offering it (convo-beats.js reads c.reactDryCount); a landed
        // beat resets the count (see convoThreadBeat).
        // DRY-COUNT WASHOUT (journey-deepening r269 2026-11-22): convoThreadBeat
        // resets reactDryCount to 0 as soon as it FINDS a beat — before this
        // handler checks whether the ledger BLOCKS that beat (DRY3). A
        // found-but-blocked beat therefore washed the dead streak to 0 and
        // the filler below re-raised it to 1, so the count could never reach
        // 2 while blockable beats kept being found: react stayed offered
        // forever and the 4-line dead-react pool cycled verbatim on the 5th
        // press (Henry, seed 105123 day 60, r269 panel — the r246 exhaustion
        // gate never fired). The just_company engageBeat is a CONSTANT line,
        // so after it is spoken once every react press finds it, blocks it,
        // and washes the count. Snapshot the count; a blocked beat restores
        // it so the streak counts CONSECUTIVE dead reacts. A landed beat
        // keeps the reset (it returns above).
        const dryCountBefore = c.reactDryCount || 0;
        const beat = (!dry && Math.random() < 0.6) ? this.convoThreadBeat(vid) : null;
        if (beat) {
          const composed = this.convoComposeDlg(vid, beat, choiceId);
          // BLOCKED-REPEAT (journey sociallife 2026-10-11): sayLine is the
          // no-repeat choke point — a null return means the beat was already
          // spoken. Don't show the player a repeat the ledger blocked; fall
          // through to the dead-react wind-down like a dry thread.
          // DRY3 (journey-social r235 2026-11-17): the thread-beat pools
          // are shared across villagers, so a beat another villager spoke
          // recently is RUN-blocked — and sayLine returns the dry line
          // truthy on a run-block, so the `if (said)` test below reported
          // the beat as spoken while the transcript held the dry line
          // (r234: 1 serving, greeting reply). Pre-check the composed
          // line — what the ledger holds — and fall to the wind-down when
          // blocked, like a dry thread. A within-sitting repeat takes the
          // same honest path (the thread is dry for this sitting).
          let said = null;
          try {
            const blocked = typeof this.convoWouldBlock === 'function' && this.convoWouldBlock(vid, composed);
            if (!blocked) said = this.sayLine(vid, composed);
          } catch (e) { said = null; }
          if (said) {
            c.threadDryFor = null;
            return { line: composed, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
          }
          // Blocked beat (DRY3): the finder-side reset in convoThreadBeat
          // must not wash the dead streak — restore the pre-attempt count
          // so the increment below counts this press as consecutive-dead.
          c.reactDryCount = dryCountBefore;
        }
        c.reactDryCount = (c.reactDryCount || 0) + 1;
        // REBUILD 2026-10-11: the hardcoded "Anyway." looped VERBATIM —
        // the exact filler Steve called out. Pooled, cycled, never repeated.
        const line = this.convoPickCycle(vid, 'dlg:react:dead', [
          '"Anyway." A small smile.',
          '"So." They look at the fire for a moment.',
          '"Well." A breath. "That\'s where things stand."',
          'They nod slowly, not quite done, not quite continuing.',
        ]) || '"Anyway." A small smile.';
        // DEAD-REACT FILLER IS GRAMMAR (dryfall-gap 2026-10-27, B7
        // layer 2): a 4-line pooled filler for a dry thread, not content
        // — exempt from the run ledger like the mood-silence and exit
        // beats, or a second villager's dead thread stalls instead of
        // shrugging. The per-villager cycle still spaces repeats.
        this.sayLine(vid, line, { structural: true, aside: true });
        return { line, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
      }

      if (dlg === 'comfort' || dlg === 'empathize') {
        // Emotional engagement — real trust, mood shift.
        const completing = dlg === 'empathize' && comfortThread(c) && c.want.stage === 2;
        const youSaid = completing ? '"I\'m here."' : dlg === 'comfort' ? '"Are you okay?"' : '"That sounds really hard."';
        c.transcript.push({ who: 'you', text: youSaid });
        // SCENE (Phase 2): through the resolver.
        try { this.resolveConsequence(vid, { trust: 2, mood: 1, temper: 'kind', name: 'dlg:' + dlg }); } catch (e) {}
        // They open up a little more, or accept the comfort.
        // COMFORT POOLS (journey scale r4 2026-10-14): was 3 lines — two
        // villagers back-to-back recited the identical comfort sequence
        // verbatim (r3: Ruby d85 ≡ Wolfgang d105; r4: Kai d105 too). Seven
        // variants now, in the gritty-warm villager voice — no filler, no
        // fabricated shared history. The originals stay first (tone kept).
        // ALL-BLOCKED (journey-succession r166): engageBeat returns null
        // when the favor's why + all need phrasings are ledger-blocked —
        // fall back to the comfort pool so the turn still speaks instead
        // of voicing a null beat into silence.
        let eb = (completing && typeof c.want.def?.engageBeat === 'function')
          ? c.want.def.engageBeat.call(this, vid) : null;
        // DRY-OTHER (journey-succession r356): a ledger-blocked
        // engageBeat would dry at emission; the comfort pool is the
        // honest alternate (same class as the r166 ALL-BLOCKED note).
        if (eb && typeof this.convoWouldBlock === 'function' && this.convoWouldBlock(vid, eb)) eb = null;
        const raw = eb || this.convoPickCycle(vid, 'dlg:comfort:lines', [
          '"Thanks. ...Thanks for saying that."',
          '"I — yeah. It helps, hearing that."',
          '"You\'re kind. Don\'t let this place change that."',
          '"Most days I don\'t think about it. Today I am. Appreciate you noticing."',
          'A long exhale. "I\'ll get there. Just needed a minute where I didn\'t have to be fine."',
          '"Heh. Nobody\'s asked me that in a while. ...I\'m alright. Getting there."',
          'They shake their head, then nod — both true at once. "Talk to me a bit. That helps more than anything."',
        ]) || '"Thanks. ...Thanks for saying that."';
        const line = this.voiceLine ? this.voiceLine(vid, raw) : raw;
        // DRY-OTHER (journey-succession r356): convoPickCycle now
        // skips ledger-blocked pool lines; a still-blocked line
        // means the whole comfort pool is in the run ledger. The
        // comfort response is a pooled stock beat — emit it as
        // structural grammar (per-villager cycle spaces repeats)
        // rather than drying to train-of-thought at the exact
        // moment the player comforted them (r349 Emma/Tariq).
        this.sayLine(vid, line, { tag: 'comfort', aside: true, structural: !!(line && typeof this.convoWouldBlock === 'function' && this.convoWouldBlock(vid, line)) });
        // GRIEF WINDDOWN (journey-landing r42 2026-10-23): the grief thread
        // is a two-beat exchange (opener + comfort) with no follow-up
        // machinery. Its only winddown was the dlg:more -> dry-admission
        // fizzle, which funneled to the subject menu where
        // alive:event:mourning lives (the r8 proof-test path). The r42 menu
        // gate removed the fizzle offer but left the thread looping on the
        // comfort pool, stranding the structured mourning beat behind a
        // non-obvious manual subject change. Resolve honestly instead: the
        // comforted grief moment is complete, so the next menu IS the
        // subject menu — with the mourning beat front and center. No fizzle,
        // no loop, same destination the old funnel reached.
        if (c.thread === 'grief') { try { c.choosingSubject = true; } catch (e) {} }
        // Comforting them engages their want (seek_comfort -> comforted) —
        // but only when the comfort is FOR the want: the want's own thread,
        // or a comfort-kind want. Comforting a goal-thread NPC must not
        // engage an unrelated live want (same false-engagement class as
        // dlg:more — gap-closure 2026-10-17).
        { const cw = (c.want && c.want.id) || null;
          if (!c.thread || c.thread === 'want' || c.thread === 'small' || cw === 'seek_comfort') this.convoWantEngage(vid, completing ? 'commit' : 'engage'); }
        return { line, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
      }

      if (dlg === 'askwhy') {
        // "What happened?" — they tell the story.
        c.transcript.push({ who: 'you', text: '"What happened?"' });
        const beat = this.convoThreadBeat(vid);
        const raw = beat || this.convoPickCycle(vid, 'dlg:askwhy:dry', [
          '"Long story. ...Maybe another time."',
          '"Someday I\'ll tell it right. Not tonight."',
        ]) || '"Long story. ...Maybe another time."';
        const composed = this.convoComposeDlg(vid, raw, choiceId);
        this.sayLine(vid, composed, { aside: !beat });
        // SCENE (Phase 2): through the resolver.
        try { this.resolveConsequence(vid, { trust: 1, temper: 'kind', name: 'dlg:askwhy' }); } catch (e) {}
        // THREAD-COHERENT ENGAGEMENT (gap-closure 2026-10-17): "what
        // happened?" continues the thread's story — it engages the live want
        // only when the thread IS the want's (same guard as dlg:more).
        if (!c.thread || c.thread === 'want' || c.thread === 'small') this.convoWantEngage(vid, 'engage');
        return { line: composed, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
      }

      if (dlg === 'help') {
        // "How can I help?" — engage with their want (Steve 2026-10-06).
        // REBUILD 2026-10-11: the NPC states the favor from the WANT DEF —
        // the def owns the concrete ask (never "Here's the thing —" loops).
        c.transcript.push({ who: 'you', text: '"How can I help?"' });
        const settledFavor = c.want?.id === 'ask_favor' &&
          (c.want.favor || this.convoGetFavor(vid));
        // DEFERRED-ASK GUARD (journey-establishment r231): the settled
        // answer is honest only when the settled favor IS the thing being
        // asked about. When the want never got its favor (the opener was
        // pre-empted, stage 0) and a LIVE need exists, the player is
        // asking about the live need, not the dead favor — answering
        // "it's handled" buries the live ask (panel: 10 of 13 residual
        // favorless sits pressed dlg:help into this branch, every one
        // carrying a settled ledger favor while the want had none). Fall
        // through to engageBeat, whose deferred branch states the ask.
        // The guard needs the live-need read (the need can die between
        // menu and press); without one, the settled answer still fires.
        let deferredLiveNeed = null;
        try { deferredLiveNeed = (typeof this.convoFindFavorNeed === 'function') ? this.convoFindFavorNeed(vid) : null; } catch (e) { deferredLiveNeed = null; }
        const deferredAsk = c.want?.id === 'ask_favor' && !(c.want && c.want.favor) &&
          ((c.want && c.want.stage) || 0) < 1 && !!deferredLiveNeed;
        if (!deferredAsk && settledFavor && ['moot','fulfilled','thanked','broken','acknowledged','declined'].includes(settledFavor.state)) {
          // NAME THE SETTLED FAVOR (journey-scale r247): the bare "It's
          // already handled" never says WHAT was handled. Wild evidence —
          // seed 103891 day 120, Karlygash: the favor was planted d114,
          // the opener signaled an edge ("something curdled"), the player
          // pressed dlg:help and learned nothing — the favor died
          // off-screen and the answer named no part of it. Every favor
          // carries a short, and the codebase speaks it in every
          // follow-up ("About {short} — ...", "Never mind {short} — ...");
          // this branch was the one place that didn't. Name it; fall back
          // to the bare line only when there is no speakable short (a
          // bare kind id must never be spoken — the r16 stale-opener
          // rule: name the ask, never the id).
          const sh = (settledFavor.short && / /.test(settledFavor.short)) ? settledFavor.short : null;
          const line = sh
            ? `"It's already handled — ${sh}. Thank you for asking."`
            : '"It\'s already handled. Thank you for asking."';
          this.sayLine(vid, line, { structural: true, aside: true });
          // HELP SPEND-OUT (journey-social r35 2026-10-20): a settled favor's
          // help topic is exhausted after one honest answer — the menu kept
          // re-offering "How can I help?" every turn and the NPC parroted
          // the dead reply verbatim x5+ (transcript-caught: s3204 d39 Leo,
          // s3205 d54 Elena, s3206 d45 Nino, s3207 d53 Hannah — the r31
          // recap class). Same per-sitting discipline as the recap spend-out:
          // the choice leaves the menu for this sitting (c.spent resets per
          // sitting, so a new conversation re-arms it honestly).
          try { this.convoSpendChoice(vid, 'dlg:help'); } catch (e) {}
          return { line, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
        }
        // SCENE (Phase 2): through the resolver.
        try { this.resolveConsequence(vid, { trust: 2, temper: 'kind', name: 'dlg:help' }); } catch (e) {}
        // HONEST REPEAT (dialog-ui-fix 2026-10-11, defect 6): if the want is
        // already engaged, the favor is STATED -- re-stating it would hit
        // sayLine's no-repeat ledger and produce NO NPC reply (options
        // refresh, silence). Say so honestly instead of re-emitting.
        if (c.want && (c.want.stage || 0) >= 2) {
          const restated = this.convoPickCycle(vid, 'dlg:help:restated', [
            '"Like I said -- I could really use the help."',
            '"I already told you -- just say the word."',
            '"Still the same thing I asked. It hasn\'t changed."',
          ]) || '"Like I said -- I could use the help."';
          const composedR = this.convoComposeDlg(vid, restated, choiceId);
          this.sayLine(vid, composedR, { aside: true });
          return { line: composedR, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
        }
        let favorLine = null;
        try {
          const w = c.want;
          if (w && w.def && typeof w.def.engageBeat === 'function') {
            // The def speaks: the concrete favor (ask_favor), the real news
            // (share_news), the deepened feeling (seek_comfort).
            favorLine = w.def.engageBeat.call(this, vid);
          }
        } catch (e) { favorLine = null; }
        // NO HOLLOW FALLBACK (dialog-ui-fix 2026-10-11, defect 6): the old
        // "I'll let you know what I need" promised a favor that never came.
        // Without a want def, the honest answer is that nothing is needed.
        // NOWANT POOL (journey-succession r356): was 2 lines — both
        // ledgered by other villagers inside the 48-entry window
        // repeatedly (r349 5 hits, r356 4/5), drying the answer to
        // "How can I help?" Five lines + convoPickCycle ledger-skip
        // + structural-when-wholly-blocked below.
        let nothing = !favorLine;
        if (!favorLine) favorLine = this.convoPickCycle(vid, 'dlg:help:nowant', [
          '"Honestly? I\'m alright right now. Just good to talk."',
          '"Nothing I can name. Company\'s enough."',
          '"No need I can point at. Ask me tomorrow, maybe."',
          '"I\'m carrying what I can carry. Sit a while, if you like."',
          '"Nothing pressing. That\'s rarer than it sounds."',
        ]) || '"Honestly? I\'m alright right now."';
        // F4c GUARD (journey-succession r224): the want's line may already
        // have been spoken recently (run ledger) — e.g. the seek_taken
        // repeat-ack line quoted in this sitting's resume opener. Speaking
        // it again goes dry ("...Sorry, lost my train of thought."). Fall
        // to the nowant pool instead — the same graceful line the no-want
        // path already uses. WouldBlock mirrors sayLine's block decision
        // exactly for these non-exempt lines.
        let composed = this.convoComposeDlg(vid, favorLine, choiceId);
        if (composed && typeof this.convoWouldBlock === 'function' && this.convoWouldBlock(vid, composed)) {
          const fallback = this.convoPickCycle(vid, 'dlg:help:nowant', [
            '"Honestly? I\'m alright right now. Just good to talk."',
            '"Nothing I can name. Company\'s enough."',
            '"No need I can point at. Ask me tomorrow, maybe."',
            '"I\'m carrying what I can carry. Sit a while, if you like."',
            '"Nothing pressing. That\'s rarer than it sounds."',
          ]) || '"Honestly? I\'m alright right now."';
          composed = this.convoComposeDlg(vid, fallback, choiceId); nothing = true;
        }
        // DRY-OTHER (journey-succession r356): if the composed line
        // is still ledger-blocked here, the whole nowant pool is in
        // the run ledger (convoPickCycle already skipped what it
        // could). Emit the pooled stock answer as structural
        // grammar instead of the dry line; a favor line reaching
        // here blocked means the F4c fallback also blocked, same
        // honest stock answer. Per-villager cycle spaces repeats.
        const said = this.sayLine(vid, composed, { tag: (c.want && c.want.id === 'ask_favor') ? 'favor' : undefined, aside: nothing, structural: !!(composed && typeof this.convoWouldBlock === 'function' && this.convoWouldBlock(vid, composed)) });
        // BLOCKED REPEAT (dialog-ui-fix 2026-10-11, defect 6; cycling
        // journey-social 2026-10-12): if sayLine's ledger blocked the line,
        // do NOT return it as if spoken -- that desyncs the UI into "options
        // refreshed, no reply." Name it honestly. The self-repeat deflections
        // cycle per-conversation (never the old verbatim x3 parrot), and the
        // SAME line goes in as the fallback so re-fired cycles can't desync
        // the claimed line from the transcript.
        if (!said) {
          const dup = this.convoSelfRepeatLine(vid) || '"I just said — did you miss it?"';
          const spoken = this.sayLine(vid, dup, { fallback: dup, aside: true }) || dup;
          this.convoWantEngage(vid, 'engage');
          return { line: spoken, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
        }
        // NOTE (socialite r11 2026-10-10): this does NOT set c.offeredHelp.
        // That's the FORMAL vow's flag (offer_help -> promiseHelp, tracked,
        // can rot). A casual "how can I help" must not lock the formal
        // promise out of the menu — asking, then committing (dlg:commit), is
        // the honest escalation.
        this.convoWantEngage(vid, 'engage');
        return { line: composed, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
      }

      if (dlg === 'commit') {
        const favor = c.want?.favor;
        // RESIDUAL-COMMIT RESOLUTION (journey-deepening r88 2026-11-03):
        // the r87 away fix resolved BLOCKED commits as 'stated', but these
        // two early returns still spoke their reason and returned WITHOUT
        // resolving the want -- a raw re-press re-heard the reason verbatim
        // forever, the same loop shape. Two parts, both required:
        // (1) a live want resolves as 'stated' on the refused turn, exactly
        // as the blocked-commit path does (the favor itself stays open and
        // can be asked again later); (2) the early returns apply ONLY
        // while the want is still live -- otherwise a resolved want
        // re-pressed raw would hit the gate again and re-hear the reason
        // instead of the decided-want line below. Menu-visible behavior
        // is unchanged: the menu already hides dlg:commit when either
        // gate fails, so menu-faithful players never reach these branches.
        // (journey-succession r218 F3 2026-11-16: both early returns speak
        // a REFUSAL reason — a gate verdict, not NPC speech — so they pass
        // noBeat, the r209 F2 rule: the line is still spoken, ledgered and
        // voiced, it just never becomes thread content that a resume
        // opener could quote as the favor's memory.)
        const wantLiveEarly = !!(c.want && (c.want.stage || 0) < 3);
        if (wantLiveEarly && favor?.kind === 'stay_close' && this.companyFavorCommitGate) {
          const gate=this.companyFavorCommitGate(vid,favor);
          if(!gate.ok){this.sayLine(vid,gate.reason,{diegeticAct:true,noBeat:true});this.convoWantEngage(vid,'stated');return{line:gate.reason,choices:this.convoChoices(vid),ended:false,transcript:c.transcript.slice()};}
        }
        if (wantLiveEarly && favor && this.convoFavorAction(vid, favor).unsupported) {
          const line = this.convoFavorAction(vid, favor).reason;
          this.sayLine(vid, line, { diegeticAct: true, noBeat: true });
          this.convoWantEngage(vid, 'stated');
          return { line, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
        }
        // "I'll do it." — the formal commitment. REBUILD 2026-10-11: new
        // handler. The want def speaks the commit beat; the state moves to
        // resolved with the def's resolution (promised/heeded/repaid).
        // (journey establishment 2026-10-11: the handler was stage-blind —
        // re-picking "Count me in." after the promise re-fired the
        // thank-you beat and re-granted trust, a trust farm. A decided
        // want hears the repeat honestly, once.)
        // FAVOR COMMIT (convo favor system 2026-10-11): for a favor want,
        // "I'll do it" creates a TRACKED OBLIGATION (deadline, journal,
        // fulfillment checks) — not just a line. If the player already
        // carries an open commitment, the commit is honestly refused: no
        // stacking, no phantom 'promised'.
        c.transcript.push({ who: 'you', text: '"I\'ll do it."' });
        const w = c.want;
        const wantLive = !!(w && w.def && (w.stage || 0) < 3);
        if (!wantLive) {
          const line = '"I know — you already said. I\'m counting on it."';
          this.sayLine(vid, line, { aside: true });
          return { line, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
        }
        let beat = null;
        let committed = true;
        try {
          if (w && w.id === 'ask_favor' && w.favor) {
            const fc = this.convoFavorCommit(vid, w.favor);
            if (fc && fc.ok) {
              // OUTBREAK VOICES (crisis leg 2026-10-12): the thank-you beat
              // routes through the def's commitBeat — favor defs may carry a
              // commitLines pool (per-speaker cycling, run-ledger aware), so
              // the second villager's "I'll do it" doesn't dry-line.
              beat = (w.def && typeof w.def.commitBeat === 'function')
                ? w.def.commitBeat.call(this, vid)
                : w.favor.commitLine;
            } else {
              // A failed commit explains itself when it can (R72: the away
              // guard returns its own line; the stay_close gate already
              // returned one and it was swallowed here). Otherwise the
              // open-commitment reading: heard, not promised.
              const openTask = ((this.state.village.promises || {})[vid] || {}).favorTask;
              beat = (fc && fc.line) ? fc.line
                : openTask
                ? `"Wait — you already gave me your word on ${openTask}. Keep that first."`
                : '"Wait — you already gave your word somewhere. Keep that first."';
              // FAVOUR-AWAY ROTATION (journey-deepening r130): same
              // display-site rotation as the block lines — the refused
              // commit is spoken inside a live sitting, so the away line
              // rotates through its pool via convoPickCycle instead of
              // the hash pick. The want resolves as 'stated' below, so
              // this fires at most once per want per sitting; the spread
              // shows across sittings and villagers.
              if (fc && fc.reasonKey === 'favoraway') beat = this.convoFavorAwayLineCycle(vid);
              committed = false;
            }
          } else if (w && w.def && typeof w.def.commitBeat === 'function') {
            beat = w.def.commitBeat.call(this, vid);
          }
        } catch (e) { beat = null; }
        if (!beat) beat = '"Thank you. Seriously — thank you."';
        // COMMIT-REWARD TIMING (journey-deepening r87 2026-11-02): the
        // +3 trust / +1 mood fired BEFORE the commit outcome was known,
        // so every REFUSED commit (away guard, open commitment) farmed
        // trust — 8 refused commits in the r87 transcript. The reward
        // fires only on a real commitment, below.
        if (committed) {
          try { this.resolveConsequence(vid, { trust: 3, mood: 1, temper: 'kind', name: 'dlg:commit' }); } catch (e) {}
        }
        // The obligation was just created: its confirmation must be spoken,
        // even when another villager recently used the same thank-you.
        // (journey-succession r218 F3 2026-11-16: a REFUSED commit's beat
        // is a refusal reason, not NPC speech — it passes noBeat so it
        // never becomes thread content a resume opener could quote as the
        // favor's memory. A real commitment's thank-you beat keeps the
        // current behavior: noBeat is false, the beat still notes.)
        this.sayLine(vid, beat, { diegeticAct: true, noBeat: !committed, aside: true });
        // 'commit' ONLY when a real commitment was made. A blocked favor
        // commit is heard ('stated' via defaultResolution), never 'promised'
        // — 'engaged'/'promised' without an obligation would be the
        // false-engagement lie. BLOCKED-COMMIT RESOLUTION (r87): the old
        // 'engage' transition left the want at stage 2, so dlg:commit
        // stayed offered and the refusal re-fired verbatim forever (8x in
        // the r87 transcript). A blocked commit resolves the want as
        // 'stated': heard and deferred ("find me when I'm back"), not
        // promised — the favor itself stays open and can be asked again
        // when they return.
        this.convoWantEngage(vid, committed ? 'commit' : 'stated');
        return { line: beat, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
      }

      if (dlg === 'renounce') {
        // "I can't do it. I'm sorry." — backing out of an OPEN favor
        // obligation. It breaks NOW, with the cost, honestly — not a silent
        // rot. (convo favor system 2026-10-11)
        c.transcript.push({ who: 'you', text: '"I can\'t do it. I\'m sorry."' });
        let renounced = false;
        try { renounced = this.convoFavorRenounce(vid); } catch (e) {}
        const line = renounced
          ? '"...I see. Well — thanks for telling me straight, at least."'
          : '"It\'s alright. Forget I mentioned it."';
        this.sayLine(vid, line, { aside: true });
        try { this.resolveConsequence(vid, { mood: -1, temper: 'neutral', name: 'dlg:renounce' }); } catch (e) {}
        // The obligation broke: the want resolves as declined/deflected.
        this.convoWantEngage(vid, 'deflect');
        return { line, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
      }

      if (dlg === 'heed') {
        // "I'll be careful." — heeding a warning. REBUILD 2026-10-11: new
        // handler. Engagement, not deflection — they wanted you warned.
        c.transcript.push({ who: 'you', text: '"I\'ll be careful."' });
        try { this.resolveConsequence(vid, { trust: 1, mood: 1, temper: 'kind', name: 'dlg:heed' }); } catch (e) {}
        const heeds = (c._heedCount = (c._heedCount || 0) + 1);
        let line;
        if (heeds >= 4) {
          // DEEPENING ARC (journey landing r140): heeding on loop used to
          // cycle the same 3 lines, then go silent once the no-repeat
          // ledger blocked all three — the want stalling at stage 2, the
          // player saying "I'll be careful" 6+ times and hearing back 3
          // (Nino, seed 1175 d12, r140 BEFORE pilot). Now the fourth heed
          // deepens — the fear gets said out loud — and the want resolves
          // as 'heeded' instead of looping. Same shape as the dlg:stay
          // deepen.
          // HEED-DEEPEN PRE-CHECK (journey-social r297, Arm C): the
          // r283 generic-branch fix never reached this branch —
          // convoPickCycle never asks convoWouldBlock, and sayLine
          // dry-replaces RUN-blocked lines even when a fallback is
          // supplied (the fallback only covers same-sitting
          // self-repeats). Same treatment as the generic branch: serve
          // the first unblocked deepen line; if all are blocked, fall
          // back to a fresh warning variant; last resort pool[0].
          const deepenPool = [
            '"I mean it. I\'ve watched people walk out sure and not walk back. Don\'t be the next one I have to stop waiting for."',
            '"...I keep seeing it. Whatever it was, out past the treeline. I don\'t want to be the one telling the fire you didn\'t come back."',
            '"You hear me, right? Not the words — the part underneath. I\'m scared, and I\'m asking you not to make me watch it happen."',
            '"Last night I laid awake listening. Every sound was you not coming back. Please. Just — come back."',
            '"I\'m not trying to fence you in. I\'m trying to still have you here tomorrow. That\'s the whole of it."',
          ];
          line = null;
          for (let di = 0; di < deepenPool.length; di++) {
            let cand = null;
            try { cand = this.convoPickCycle(vid, 'dlg:heed:deepen', deepenPool); } catch (e) { cand = null; }
            if (!cand) break;
            try { if (typeof this.convoWouldBlock === 'function' && this.convoWouldBlock(vid, cand)) continue; } catch (e) {}
            line = cand;
            break;
          }
          if (!line) {
            try { if (typeof this.convoWantWarning === 'function') line = this.convoWantWarning(vid); } catch (e) { line = null; }
          }
          if (!line) line = deepenPool[0];
          this.sayLine(vid, line, { tag: 'warning', fallback: () => this.convoSelfRepeatLine(vid) });
          // warn_you resolves as 'heeded' — the want's own closeLine
          // ("Good. Just — be careful. I mean it.") carries the goodbye.
          this.convoWantEngage(vid, 'commit');
        } else {
          // WARN-HEED (journey landing r150): the first heed of a warn_you
          // sitting used to answer with a content-free generic line
          // ("Good. I mean it — watch yourself out there.") while the
          // warning itself lived only behind dlg:details — which the menu
          // drops at stage>=2. A player who promises to be careful was
          // never told WHAT to be careful about, and could never ask after
          // (r150 panel: 4/4 warn_you sittings, 0 dangers named). The NPC
          // now states the warning on the first heed, once per sitting
          // (the details path marks it delivered too, so a details-first
          // sitting does not double-deliver). Falls back to the generic
          // pool when every warning variant is blocked.
          let warned = null;
          try {
            if (c.want && c.want.id === 'warn_you' && !c._warnDelivered && typeof this.convoWantWarning === 'function') warned = this.convoWantWarning(vid);
          } catch (e) { warned = null; }
          if (warned) {
            line = warned;
          } else {
            // HEED-GENERIC POOL (journey-social-life r283, Arm B): the
            // 3-line pool dried in the wild (r277 panel, seed 45846: the
            // picked line was run-ledger-blocked and sayLine dry-replaced
            // it with "...Sorry, lost my train of thought."). Six lines
            // now, originals first; each candidate is pre-checked with
            // convoWouldBlock and the first unblocked one speaks (r19
            // opener / r193 closer pattern — the rotation still walks
            // via convoPickCycle, so variety across sittings is kept).
            // If ALL generic lines are blocked, fall back to
            // convoWantWarning — a fresh warning variant,
            // rotation-guarded, never the just-delivered line since the
            // cursor advanced past it — instead of the dry line. Last
            // resort is pool[0], which sayLine dries honestly only when
            // every variant in both pools is blocked at once.
            const heedPool = [
              '"Good. I mean it — watch yourself out there."',
              '"Promise me that. Please."',
              '"Thank you. I needed to hear you say it."',
              '"Good. That\'s all I wanted — someone out there who comes back."',
              '"Alright. I\'ll stop hovering. Just — come back, yes?"',
              '"Good. The fire\'s warmer with you beside it, that\'s all."',
            ];
            line = null;
            for (let hi = 0; hi < heedPool.length; hi++) {
              let cand = null;
              try { cand = this.convoPickCycle(vid, 'dlg:heed:lines', heedPool); } catch (e) { cand = null; }
              if (!cand) break;
              try { if (typeof this.convoWouldBlock === 'function' && this.convoWouldBlock(vid, cand)) continue; } catch (e) {}
              line = cand;
              break;
            }
            if (!line) {
              try { if (typeof this.convoWantWarning === 'function') line = this.convoWantWarning(vid); } catch (e) { line = null; }
            }
            if (!line) line = heedPool[0];
          }
          const said = this.sayLine(vid, line, { tag: 'warning', fallback: () => this.convoSelfRepeatLine(vid) });
          if (warned && said) c._warnDelivered = true;
          this.convoWantEngage(vid, 'engage');
        }
        return { line, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
      }

      if (dlg === 'stay') {
        // "I'll stay a while." — company kept. REBUILD 2026-10-11: new
        // handler for the just_company want's honest engagement.
        // DEEPENING ARC (journey deepening 2026-10-11): staying on loop used
        // to cycle the same 3 lines verbatim forever, the want stalling at
        // stage 2 with the grief never named. Now the fourth stay deepens —
        // the weight gets said out loud — and the want resolves as
        // 'comforted' instead of looping. No filler loop, no stall.
        c.transcript.push({ who: 'you', text: '"I\'ll stay a while."' });
        try { this.resolveConsequence(vid, { trust: 1, mood: 1, temper: 'kind', name: 'dlg:stay' }); } catch (e) {}
        const stays = (c._stayCount = (c._stayCount || 0) + 1);
        // COMFORT POOLS (journey scale r4 2026-10-14): deepen was 2
        // lines (identical grief scripts), generic was 3 (Ruby d85 /
        // Wolfgang d105 / Kai d105 recited the identical sequence).
        // Five deepen + seven generic variants now, originals first.
        const stayDeepenPool = [
          '"...I keep thinking about them. About — everyone. Sorry. It just comes out, sitting here."',
          '"You know what\'s worst? The quiet parts. When the fire\'s the only one talking."',
          '"I keep count of who\'s at the fire. I don\'t mean to — I just notice the gaps."',
          '"Some nights I\'m fine. Tonight I\'m not. That\'s the whole story."',
          '"Don\'t tell the others —" a glance sideways. "I don\'t know if I\'m doing any of this right."',
        ];
        const stayGenericPool = [
          '"Nice. Sit. The fire\'s warm."',
          '"Good. Company\'s company."',
          'They shift over, making room. "Stay as long as you like."',
          'They lean back on their hands. "Wind\'s up tonight. Good night to not be walking."',
          'They pat the ground beside them. "Here. It\'s dry."',
          '"Careful — that log\'s hotter than it looks." They shift it with a boot, making space.',
          '"Mm." They don\'t look up from the fire, but they nod you down. "Sit."',
        ];
        // STAY-DRY PRE-CHECK (journey-social r314 Arm B): both stay
        // branches picked via convoPickCycle with no convoWouldBlock
        // pre-check and no sayLine fallback — a stay line another
        // villager said recently is run-ledger-blocked and sayLine
        // dry-replaced it ("...Sorry, lost my train of thought."
        // answering "I'll stay a while.", Rosa 45879 r314 pilot; the
        // suspect r297's metric review named). Mirror heed (r283
        // generic / r297 deepen): serve the first unblocked candidate;
        // if the whole pool is blocked, fall back to the other stay
        // pool (company lines either way); last resort pool[0] with
        // the self-repeat fallback.
        const pickStay = (key, pool, fbKey, fbPool) => {
          for (const [k, pl] of [[key, pool], [fbKey, fbPool]]) {
            for (let i = 0; i < pl.length; i++) {
              let cand = null;
              try { cand = this.convoPickCycle(vid, k, pl); } catch (e) { cand = null; }
              if (!cand) break;
              try { if (typeof this.convoWouldBlock === 'function' && this.convoWouldBlock(vid, cand)) continue; } catch (e) {}
              return cand;
            }
          }
          // Both pools run-blocked: the self-repeat deflection pool is
          // never ledgered, so it cannot dry — serve it directly
          // (sayLine's fallback only covers same-sitting repeats;
          // run-blocks dry-replace despite a fallback, r297).
          try { return this.convoSelfRepeatLine(vid) || pool[0]; } catch (e) { return pool[0]; }
        };
        let line;
        if (stays >= 4) {
          line = pickStay('dlg:stay:deepen', stayDeepenPool, 'dlg:stay:lines', stayGenericPool);
          this.sayLine(vid, line, { tag: 'comfort', aside: true, fallback: () => this.convoSelfRepeatLine(vid) });
          // seek_comfort resolves as 'comforted' — the want's own closeLine
          // ("Thanks for... you know. Just listening.") carries the goodbye.
          this.convoWantEngage(vid, 'commit');
        } else {
          line = pickStay('dlg:stay:lines', stayGenericPool, 'dlg:stay:deepen', stayDeepenPool);
          this.sayLine(vid, line, { tag: 'small', aside: true, fallback: () => this.convoSelfRepeatLine(vid) });
          this.convoWantEngage(vid, 'engage');
        }
        return { line, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
      }

      if (dlg === 'details') {
        // "Tell me more about it" — want details.
        c.transcript.push({ who: 'you', text: '"Tell me more about it."' });
        const beat = this.convoThreadBeat(vid);
        let raw = beat;
        if (!raw) {
          try {
            const w = c.want;
            // FAVOR (convo favor system 2026-10-11): the ask was already
            // stated in the opener. "Tell me more" gets the WHY and stakes
            // — new content from the instance, never the ask re-emitted.
            // (The old unconditional engageBeat call was the 7x verbatim
            // repeat vector: pool cycling + ignored no-repeat signal.)
            if (w && w.id === 'ask_favor' && w.favor && (w.stage || 0) >= 2) {
              // WHY BLOCKED (journey-succession r146): the kind's whyLine
              // was recently spoken (same kind, another villager) — the
              // run ledger would dry-replace it with "...Sorry, lost my
              // train of thought." Name the need fresh instead; the want
              // stays live. Only when that too is blocked does the dry
              // pool below answer (raw null -> pool).
              const wl = w.favor.whyLine;
              if (wl && typeof this.convoWouldBlock === 'function' && this.convoWouldBlock(vid, wl)) {
                // BOTH-BLOCKED (journey-succession r151): same shape as
                // the engageBeat source guard — the need-line itself can
                // be run-ledger-blocked, so try all three fresh phrasings
                // in order. Only when every one is blocked does the dry
                // pool below answer (raw null -> pool).
                raw = null;
                if (typeof this.convoFavorNeedLine === 'function') {
                  for (let vi = 0; vi < 3 && !raw; vi++) {
                    const need = this.convoFavorNeedLine(vid, w.favor, true, vi);
                    if (need && !this.convoWouldBlock(vid, need)) raw = need;
                  }
                }
              } else {
                raw = wl;
              }
            } else if (w && w.def && typeof w.def.engageBeat === 'function') {
              raw = w.def.engageBeat.call(this, vid);
            }
          } catch (e) { raw = null; }
        }
        raw = raw || this.convoPickCycle(vid, 'dlg:details:dry', [
          '"It\'s... complicated. But thank you for asking."',
          '"I don\'t have the words for all of it. But thank you for asking."',
        ]) || '"It\'s... complicated. But thank you for asking."';
        const composed = this.convoComposeDlg(vid, raw, choiceId);
        // DRY3 (journey-social r235 2026-11-17): the composed line is what
        // the run ledger holds (convoComposeDlg returns the beat unchanged
        // for dlg: choices — convoPlayerSaid reports the choiceId, so no
        // ack is prepended — and sayLine's ledger key is the whole line
        // under 260 chars). A run-blocked composed line dry-replaces in
        // sayLine, and sayLine returns the dry line truthy, so the `!said`
        // check below never fires. The r146/r151 guards check the BARE
        // whyLine/need-lines and cannot see this collision: the wild dry
        // is the dry-pool line itself (raw null → pool variant already
        // spoken by another villager). Check the run ledger on the
        // COMPOSED line; on a run-block, serve the details dry-pool
        // deflection ledger-exempt (generic grammar, DRY2 stonewall
        // precedent) with the same tail. A within-sitting self-block
        // still flows to sayLine → null → the self-repeat path below
        // (r16: that accusation is only true for within-sitting repeats)
        // — hence the run-block-only predicate, never convoWouldBlock.
        if (typeof this.convoWouldRunBlock === 'function' && this.convoWouldRunBlock(vid, composed)) {
          const fb = this.convoPickCycle(vid, 'dlg:details:dry', [
            '"It\'s... complicated. But thank you for asking."',
            '"I don\'t have the words for all of it. But thank you for asking."',
          ]) || '"It\'s... complicated. But thank you for asking."';
          this.sayLine(vid, fb, { structural: true, aside: true });
          try { this.resolveConsequence(vid, { trust: 1, temper: 'kind', name: 'dlg:details' }); } catch (e) {}
          if (c.want?.id === 'ask_favor') c.want.favorExplained = true;
          this.convoWantEngage(vid, 'engage');
          return { line: fb, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
        }
        const said = this.sayLine(vid, composed);
        // HONEST REPEAT: respect sayLine's no-repeat signal. The old code
        // displayed the blocked line anyway — the transcript showed a repeat
        // the ledger had refused.
        if (!said) {
          // SELF-REPEAT CYCLE (journey-social 2026-10-12 r6): the old
          // hardcoded line parroted verbatim here — this was the fourth
          // call site the r5 fix missed. Same cycling pool as everywhere else.
          const dup = this.convoSelfRepeatLine(vid);
          this.sayLine(vid, dup, { aside: true });
          return { line: dup, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
        }
        // WARN-HEED (journey landing r150): the warning was delivered
        // through details — mark it so a later first heed does not repeat
        // a second warning variant. Set only on an actually-spoken line.
        if (c.want && c.want.id === 'warn_you') c._warnDelivered = true;
        // SCENE (Phase 2): through the resolver.
        try { this.resolveConsequence(vid, { trust: 1, temper: 'kind', name: 'dlg:details' }); } catch (e) {}
        if (c.want?.id === 'ask_favor') c.want.favorExplained = true;
        this.convoWantEngage(vid, 'engage');
        return { line: composed, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
      }

      if (dlg === 'cant') {
        // Refusing a favor (dialog rethink Phase 1, Steve 2026-10-08):
        // kind in the moment, but it COOLS the mood and WRITES a
        // 'deflected' memory — they remember you turned them down
        // (HURT_KINDS:'deflected' in convo-mood.js). Honest, and honest
        // things leave marks.
        // (journey establishment 2026-10-11: the handler was stage-blind.
        // After a promise, a later "I can't" (can't talk right now) fired
        // the favor-refusal guilt trip AND wrote a false 'deflected'
        // memory — the NPC mourned a refusal that never happened while the
        // resolution stayed 'promised'. A decided want is not refused by
        // small talk; only a LIVE want's deflectBeat speaks here.)
        // (journey establishment 2026-11-16 r225: STAGE-0 IS NOT LIVE.
        // A want that never surfaced (stage 0 — its opener never ran
        // because a resume/recall/case thread pre-empted the opening)
        // cannot be refused — the player never heard the ask. The old
        // `< 3` test treated an unvoiced want as live, so "I can't right
        // now" (said to the resumed thread) wrote a false 'deflected'
        // memory, spoke the fresh want's deflectBeat, and closed it at
        // stage 3 'deflected'. Panel r225: 19/19 favorless sits are this
        // shape; 3 of the 4 stage-3 closes came through this handler.
        // Only a surfaced, undecided want (stage 1-2) is live here — the
        // same live definition convoWantMenu uses (it returns [] at
        // stage 0, except the r230 ask_favor surfacing offer — dlg:help
        // only, which engages rather than decides). The unvoiced want
        // stays stage 0; the need persists for a proper ask next sitting.)
        c.transcript.push({ who: 'you', text: '"I can\'t right now."' });
        const w = c.want;
        const wantLive = !!(w && w.def && (w.stage || 0) >= 1 && (w.stage || 0) < 3);
        // SCENE (Phase 2): through the resolver — cools mood AND writes
        // the 'deflected' memory (HURT_KINDS slot, wired Phase 1).
        try {
          this.resolveConsequence(vid, Object.assign(
            { trust: wantLive ? -1 : 0, mood: wantLive ? -1 : 0, temper: 'neutral', name: 'dlg:cant' },
            wantLive ? { memory: { type: 'deflected', note: 'you turned down their ask' } } : {}
          ));
        } catch (e) {}
        // REBUILD 2026-10-11: the deflection speaks the WANT DEF's
        // deflectBeat (their actual reaction), and advances the want arc —
        // deflected, not evaporated. The ending will name it.
        let raw = null;
        try {
          if (wantLive && typeof w.def.deflectBeat === 'function') raw = w.def.deflectBeat.call(this, vid);
        } catch (e) { raw = null; }
        const line = raw || this.convoPickCycle(vid, 'dlg:cant:lines', [
          '"Oh. ...No, I get it. Thanks for being straight with me."',
          '"No — it\'s fine. I shouldn\'t have asked."',
        ]) || '"Oh. ...No, I get it. Thanks for being straight with me."';
        this.sayLine(vid, line, { structural: wantLive, aside: true });
        // (r225: the arc advances only for a LIVE want — a stage-0 want
        // the player never heard is not refused by this pick; it stays
        // stage 0 and the need persists for a proper ask next sitting.
        // The generic line above still speaks as an acknowledgment of
        // the refusal of the resumed thread.)
        if (wantLive) this.convoWantEngage(vid, 'deflect');
        return { line, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
      }

      if (dlg === 'doubt') {
        // "That doesn't add up" — a SOFT PROBE, distinct from the hard
        // confrontation (the confront: choice, added by truth.js).
        // DETECTIVE (Steve 2026-10-06): this used to be a dead verb — a
        // flavor line with no mechanics sitting next to the real
        // confrontation, so players could pick it and never find the verb
        // that actually works. Now it's real: the probe rattles them and
        // mounts 'prodded' evidence on the first open doubt, which raises
        // the odds that a later hard confrontation cracks them (truth.js).
        // Distinct verb, real effect, honest fiction.
        c.transcript.push({ who: 'you', text: '"That doesn\'t quite add up."' });
        // SCENE (Phase 2): through the resolver.
        try { this.resolveConsequence(vid, { mood: -1, temper: 'honest-hard', name: 'dlg:doubt' }); } catch (e) {}
        let prods = 0;
        try {
          const doubts = (typeof this.getDoubts === 'function' && this.getDoubts(vid)) || [];
          const d = doubts[0];
          if (d) {
            d.evidence = d.evidence || [];
            const dayN = (this.state.scholar || {}).day || 0;
            d.evidence.push('prodded (day ' + dayN + ') — got careful');
            prods = d.evidence.filter(e => String(e).indexOf('prodded') === 0).length;
          }
        } catch (e) {}
        // The fiction tracks the pressure: repeated prods visibly rattle them.
        // LEDGER-AWARE PROBE LINES (journey-crisis r192): each prod branch
        // used to be ONE fixed line — a run-ledger block dry-replaced the
        // probe with "...Sorry, lost my train of thought." (pilot seed
        // 14432 d26, June Cohen) even though the probe's consequences had
        // already fired. Same class as warn-details (r186), confront
        // (r187), deflect_q (r192 F1) and refusal (r192 F2). Ordered pools,
        // original first, first variant convoWouldBlock would NOT refuse;
        // null when every variant is blocked, so the handler falls to the
        // honest stonewall fallback below. No RNG on any path — ordered
        // picks and pure-read checks only.
        const probePools = {
          1: [
            '"...What\'s that supposed to mean?" Their voice goes careful.',
            '"What?" They go still. "Say that again — slower."',
            '"Hm?" Their brow furrows. "What are you saying, exactly?"',
          ],
          2: [
            '"What are you getting at?" A glance away, then back. They\'re choosing their words now.',
            '"Getting at what?" A pause. "You\'re going to have to spell it out."',
            '"What do you want me to say?" They weigh each word. "I\'m being straight with you."',
          ],
          3: [
            'They\'re rattled — hands busy, eyes everywhere but on you. "I\'ve told you what I\'ve told you."',
            'Their hands won\'t keep still. "I\'ve said what I\'ve said. That\'s all there is."',
            '"I\'ve told you everything I\'m going to tell you." They won\'t meet your eyes. "Leave it there."',
          ],
        };
        const probePool = probePools[prods <= 1 ? 1 : prods === 2 ? 2 : 3];
        let line = null;
        let stonewall = false;
        for (const cand of probePool) {
          try { if (!this.convoWouldBlock(vid, cand)) { line = cand; break; } } catch (e) { line = cand; break; }
        }
        if (!line) {
          line = 'They shake their head — not no, not yes. Done talking about it.';
          stonewall = true;
        }
        // FALLBACK (journey-social 2026-10-11): the no-repeat ledger blocks
        // the only branch line once it's been said (per-conversation or
        // run-wide) — without a fallback the probe lands in total silence
        // while its trust/mood/evidence consequences still fire. Stonewalling
        // is honest; silence is a dead verb.
        // DRY2 (journey-social r234): the stonewall itself was ledgered when
        // served as the PRIMARY line (sayLine ledgers every unblocked line),
        // so a later sitting found all branch variants blocked AND the
        // stonewall run-blocked — and sayLine's run-block branch serves the
        // dry line, ignoring opts.fallback (45706 Raj d31/d32: the probe
        // dried twice). A generic fallback served as a primary must be
        // ledger-exempt — sayLine's own comment says fallbacks are
        // "deliberately EXEMPT from the ledgers (generic by design)". Only
        // the stonewall emission is structural; pool variants keep ledgering,
        // so the no-repeat guard still governs real probe lines. A stonewall
        // repeated under hammering in one sitting is a person digging in,
        // not a parrot bug; the sitting still ends on its energy budget.
        const said = this.sayLine(vid, line, {
          fallback: 'They shake their head — not no, not yes. Done talking about it.',
          structural: stonewall,
        });
        return { line: said || line, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
      }

      if (dlg === 'theorize') {
        // "What do you think it means?" — route to theorize.
        c.transcript.push({ who: 'you', text: '"What do you think it means?"' });
        // Delegate to the existing theorize handler, about what they just said.
        c.meansAbout = this.convoMysteryOf(this.beatOf(vid).line);
        return origTurn.call(this, vid, 'theorize');
      }

      if (dlg === 'invite') {
        // "Want to come with us?" — route to party invite.
        c.transcript.push({ who: 'you', text: '"Want to come with us?"' });
        // INVITE-ASK (journey-succession r112): the choice is already
        // spoken above — flag it so the handler does not speak over it
        // with its own "Want to come with me?" (the panel's us-then-me
        // double line: two consecutive YOU lines contradicting each
        // other). The flag is read-and-cleared by the handler.
        c._inviteSpoken = true;
        return origTurn.call(this, vid, 'invite_party');
      }
    }

    // Not a dialogue choice — delegate to the original handler.
    return origTurn.call(this, vid, choiceId);
  };

  // NOTE (dialog rethink Phase 1, Steve 2026-10-08): the menu-dispatch
  // override that lived here is deleted. Game.buildMenu in conversation.js
  // is now the single menu builder; it calls Game.beatMenuResponses
  // (convo-beats.js) for the beat matrix. This file keeps the dlg: turn
  // handlers only.

  // Expose the feature map for tests and documentation.
  Game.DIALOGUE_FEATURE_MAP = DIALOGUE_FEATURE_MAP;

  // WANT POST-TURN (dialogue rethink, Steve 2026-10-07): the dlg: branch of
  // the convoTurn wrapper above returns early, which bypassed convo-wants'
  // turn wrapper entirely — wants never surfaced, beats never composed, and
  // the want arc never advanced on the live dialogue path. Run the shared
  // post-turn for dlg: choices here. Non-dlg: choices are covered by the
  // wants wrapper inside; this only fires for 'dlg:' ids, so it never
  // double-processes. convo-beats.js wraps outside this and only intercepts
  // 'dlg:subject', which skips this hook once — acceptable.
  const _dlgTurnInner = Game.convoTurn;
  Game.convoTurn = function (vid, choiceId) {
    let r = _dlgTurnInner.call(this, vid, choiceId);
    if (r && !r.ended && typeof choiceId === 'string' && choiceId.indexOf('dlg:') === 0) {
      if (typeof this.convoWantPostTurn === 'function') {
        try { r = this.convoWantPostTurn(vid, choiceId, r) || r; } catch (e) {}
      }
      // WINDDOWN (socialite 2026-10-11): the dlg: handlers return early and
      // never reach the base turn's budget enforcement — the energy budget
      // didn't apply to the rebuild's primary verbs (measured: 60 exchanges
      // on budget 3, conversation never winding down; one 10-kcal conversation
      // farmed the full 40 words-trust allowance on "tell me more" spam).
      // Run the shared check here; rebuild the menu only if a goodbye newly
      // queued, so the continuer surfaces on this turn's choices.
      try {
        if (typeof this.convoMaybeWinddown === 'function') {
          const c0 = this.convoGet(vid);
          const wasQueued = !!(c0 && c0.winddownQueued);
          const wd = this.convoMaybeWinddown(vid);
          if (wd) return wd;
          const c1 = this.convoGet(vid);
          if (c1 && c1.winddownQueued && !wasQueued) r.choices = this.convoChoices(vid);
        }
      } catch (e) {}
    }
    return r;
  };
  // EXCHANGE COUNTING (socialite r10 2026-10-10): the dlg: handlers above
  // return early without reaching the base turn handler, so c.exchanges
  // never counted dialogue turns — a 6-turn "tell me more" conversation
  // read as exchanges=0 (zero stipend, residue unreachable, and the
  // promise-keep gate had nothing to stand on). A spoken turn that gets an
  // answer IS an exchange. Count them here, once, for every dlg: choice
  // that the inner wrapper handled itself. theorize/invite delegate to the
  // base handler, which counts its own — exclude them to avoid double
  // counting. (agree/joke/silence are not dlg: choices; the base counts
  // those already.)
  const _dlgTurnCounted = Game.convoTurn;
  Game.convoTurn = function (vid, choiceId) {
    const current = this.convoGet(vid);
    // Retired buttons can still arrive from a stale view. Reject them before
    // speech, consequences, substantive credit, post-turn work or exchanges.
    if (comfortThread(current) && ['dlg:comfort', 'dlg:empathize', 'dlg:stay'].includes(choiceId) &&
        ((current.want.stage || 0) >= 3 || (choiceId === 'dlg:comfort' && (current.want.stage || 0) >= 2))) {
      return { line: null, choices: current.active ? this.convoChoices(vid) : [],
        ended: !current.active, ignored: true, transcript: current.transcript.slice() };
    }
    const r = _dlgTurnCounted.call(this, vid, choiceId);
    try {
      if (r && !r.ended && typeof choiceId === 'string' && choiceId.indexOf('dlg:') === 0) {
        const dlg = choiceId.slice(4);
        if (dlg !== 'theorize' && dlg !== 'invite') {
          const c = this.convoGet(vid);
          if (c && c.active) c.exchanges = (c.exchanges || 0) + 1;
        }
      }
    } catch (e) {}
    return r;
  };
})();
