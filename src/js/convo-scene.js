// @ontology
// system: convo-scene
// description: Dialogue rethink Phase 2 (Steve 2026-10-08) — the Scene pipeline. One scene state unifying want + mood + relationship + beat; one consequence resolver every choice flows through; the Ask/Answer Contract as a validate gate; memory-driven "what's alive" menu data.
// provides:
//   - getScene(vid)
//   - resolveConsequence(vid, spec)
//   - validateAskContract(vid)
//   - convoWhatsAlive(vid)
// rules:
//   - scene_unified: want + mood + bond + beat compose into one snapshot; handlers read the Scene for decisions, mutate convo state only (code: convo-scene.js, getScene; Steve 2026-10-08)
//   - one_resolver: every trust/mood/disposition/memory consequence in conversation flows through resolveConsequence — no inline t[vid]= writes in turn handlers (code: convo-scene.js, resolveConsequence; Steve 2026-10-08)
//   - words_cap: talk-originated trust gains cap at 40 ("words only go so far"); penalties land whole, never softened (code: convo-scene.js, resolveConsequence)
//   - mediated_halves: live-translate mediation halves positive rapport gains (code: convo-scene.js, resolveConsequence; kept from trustGain, Steve 2026-10-06)
//   - warmth_follows_trust: mood delta defaults to sign(trust delta) when not given — no separate data (code: convo-scene.js, resolveConsequence)
//   - contract_gate: every NPC question offers honest answer + boundary + silence; validateAskContract fails the build otherwise (code: convo-scene.js, validateAskContract; Steve 2026-10-08)
//   - whats_alive: the topic menu leads with open threads, fresh memories, want questions, world events — not the static pool (code: convo-scene.js, convoWhatsAlive; Steve 2026-10-08)
// consumes:
//   - convoGet(vid), convoVoiceTier(vid), relDays(vid), playerDisposition()
//   - convoMoodBand(vid), convoMoodShift(vid, d), convoMoodReceptivity(vid)
//   - dispositionCostMult(vid, temper), shiftDisposition(d), markEscalated(vid)
//   - mediatedBySystem(vid), remember(vid, type, note)
//   - village.trust, village.memory, convoSeeds
// ============ THE SCENE (dialog rethink Phase 2) ============
// One driver per conversation (Principle 1): the want, the mood, the
// relationship, and the beat compose into a single snapshot. buildMenu and
// the turn handlers read the Scene for decisions; the Scene never mutates.
// Consequences flow through resolveConsequence — one place, one set of
// rules, every choice legible in the fiction.

(function () {
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;

  const methods = {
    // getScene: the unified scene snapshot. Computed fresh per call —
    // never stored, never mutated. Decision reads go here; mutations stay
    // on the convo object (c.*) or flow through resolveConsequence.
    getScene(vid) {
      const c = (typeof this.convoGet === 'function') ? this.convoGet(vid) : null;
      const v = this.state.village || {};
      const trust = (v.trust || {})[vid] === undefined ? 10 : (v.trust || {})[vid];
      const want = (c && c.want) ? {
        id: c.want.id || null,
        stage: c.want.stage || 0,
        resolution: c.want.resolution || null,
        fromSeed: !!c.want.fromSeed,
      } : null;
      const mood = (c && typeof c.mood === 'number') ? c.mood : 0;
      let moodBand = 'neutral';
      try { moodBand = this.convoMoodBand ? this.convoMoodBand(vid) : 'neutral'; } catch (e) {}
      let tier = 'new';
      try { tier = this.convoVoiceTier ? this.convoVoiceTier(vid) : 'new'; } catch (e) {}
      let relDays = 0;
      try { relDays = this.relDays ? this.relDays(vid) : 0; } catch (e) {}
      let receptivity = 0;
      try { receptivity = this.convoMoodReceptivity ? this.convoMoodReceptivity(vid) : 0; } catch (e) {}
      const mem = ((v.memory || {})[vid]) || [];
      let disposition = 0;
      try { disposition = this.playerDisposition ? this.playerDisposition() : 0; } catch (e) {}
      return {
        vid,
        active: !!(c && c.active),
        want,                       // {id, stage, resolution, fromSeed} | null
        mood,                       // -3..3
        moodBand,                   // warm|friendly|neutral|cool|tense
        bond: {
          trust,                    // 0..100
          tier,                     // new|warm|close
          relDays,                  // relationship age, days
          receptivity,              // -3..3 lived-memory guard/grace
          memoryCount: mem.length,
        },
        beat: {                     // what was just said / what's hanging
          thread: (c && c.thread) || null,
          topic: (c && c.topic) || null,
          pendingQ: !!(c && c.pendingQ),
          reactiveQ: !!(c && c.reactiveQ),
          genericQ: !!(c && c.genericQ),
          heldBeats: (c && c.heldBeats ? c.heldBeats.length : 0),
          choosingSubject: !!(c && c.choosingSubject),
          questionHangs: !!(c && (c.pendingQ || c.reactiveQ || c.genericQ)),
        },
        disposition,                // -3 cruel .. +3 kind
        escalated: !!(c && c.escalated),
      };
    },

    // resolveConsequence: THE single place conversation consequences attach.
    // spec: {
    //   trust: number (delta; + gains, - costs),
    //   mood: number|undefined (delta; undefined → sign(trust) if trust else 0),
    //   disposition: number|undefined (±0.5 moral trajectory),
    //   temper: 'kind'|'neutral'|'cruel'|'honest-hard' (cost mult + escalation),
    //   memory: { type, note }|undefined,
    //   talk: true|false (default true → gains cap at 40; false = real act),
    //   escalate: bool (markEscalated),
    //   name: string (fiction-naming key, for tests + legibility audit),
    // }
    // Returns { trust, mood, disposition, memory } — the APPLIED deltas.
    // Numbers never leak to the fiction; the caller names what moved.
    resolveConsequence(vid, spec) {
      spec = spec || {};
      const scene = this.getScene(vid);
      const applied = { trust: 0, mood: 0, disposition: 0, memory: null, name: spec.name || null };
      try {
        const temper = spec.temper || 'neutral';
        // Out-of-character costs more (Principle 4, Phase 1): negative
        // deltas double on mismatched picks. Becoming someone new isn't free.
        const mult = (typeof this.dispositionCostMult === 'function')
          ? this.dispositionCostMult(vid, temper) : 1;
        let tdelta = spec.trust || 0;
        let mdelta = spec.mood;
        // Warmth follows trust (existing rule): no separate data needed.
        if (mdelta === undefined) mdelta = tdelta !== 0 ? Math.sign(tdelta) : 0;
        if (tdelta < 0) tdelta *= mult;
        if (mdelta < 0) mdelta *= mult;
        // TRUST
        if (tdelta !== 0) {
          const t = this.state.village.trust || (this.state.village.trust = {});
          const cur = (t[vid] === undefined ? 10 : t[vid]);
          let gain = tdelta;
          if (gain > 0) {
            // Live-translate mediation halves rapport gains (kept from
            // trustGain, Steve 2026-10-06): the System gives you the words
            // without the work — the relationship starves.
            try {
              if (this.mediatedBySystem && this.mediatedBySystem(vid)) gain = Math.ceil(gain / 2);
            } catch (e) {}
            // PROGRESSIVE TRUST (break-it 2026-10-08): higher trust is harder
            // to earn — applies here too, before the talk cap.
            try {
              if (typeof this.trustGainProgressive === 'function') gain = this.trustGainProgressive(vid, gain);
            } catch (e) {}
            // WORDS ONLY GO SO FAR: talk caps at 40. Beyond that, do
            // something real. Real acts pass talk:false.
            if (spec.talk !== false) {
              gain = cur >= 40 ? 0 : Math.min(gain, 40 - cur);
            }
          }
          // Penalties are never softened: embarrassment and consequences
          // land whole (kept from trustGain).
          const nv = Math.max(0, Math.min(100, cur + gain));
          t[vid] = nv;
          applied.trust = nv - cur;
        }
        // MOOD via convoMoodShift — keeps guard/grace + band beats.
        if (mdelta !== 0 && typeof this.convoMoodShift === 'function') {
          const before = scene.mood;
          this.convoMoodShift(vid, mdelta);
          const c = this.convoGet(vid);
          const after = (c && typeof c.mood === 'number') ? c.mood : before;
          applied.mood = after - before;
        }
        // DISPOSITION: kind/cruel choices reshape the palette.
        if (spec.disposition && typeof this.shiftDisposition === 'function') {
          const before = this.playerDisposition();
          this.shiftDisposition(spec.disposition);
          applied.disposition = this.playerDisposition() - before;
        }
        // MEMORY: every write needs a later read site (Telltale-theater rule).
        if (spec.memory && spec.memory.type && typeof this.remember === 'function') {
          this.remember(vid, spec.memory.type, spec.memory.note || '');
          applied.memory = spec.memory.type;
        }
        // ESCALATION: the player chose a hard move — room-fit suppression
        // lifts for the rest of this conversation (escalation, not ambush).
        if (spec.escalate && typeof this.markEscalated === 'function') this.markEscalated(vid);
      } catch (e) {}
      return applied;
    },

    // validateAskContract: the Ask/Answer Contract as a gate (Principle 2).
    // Every NPC question must offer: honest answers + "I'd rather not say"
    // + "...". Returns { ok, failures[] }. A missing honest option is a
    // test failure, not a design discussion (Steve 2026-10-08).
    // Behavioral: it builds the actual menus and checks what the player sees.
    validateAskContract(vid) {
      const failures = [];
      const c = (typeof this.convoGet === 'function') ? this.convoGet(vid) : null;
      if (!c) return { ok: false, failures: ['no convo'] };
      // Save + restore convo question state — validation never mutates.
      const save = { pendingQ: c.pendingQ, reactiveQ: c.reactiveQ, genericQ: c.genericQ, thread: c.thread, heldBeats: c.heldBeats };
      const wasActive = c.active;
      c.active = true;
      try {
        const hasHonest = (menu, answers) => menu.some(ch => {
          if (!ch || !ch.id) return false;
          if (/honest_pass/.test(ch.id)) return true;
          // Data-authored honest boundary (honest_opt_out flag).
          const aid = ch.id.split(':').pop();
          return !!(answers || []).some(a => a.id === aid && a.honest_opt_out);
        });
        const hasSilence = (menu) => menu.some(ch => ch && ch.id &&
          (ch.id === 'silence' || ch.id === 'nv:listen'));
        const hasRealAnswer = (menu, prefix) => menu.some(ch => ch && ch.id &&
          ch.id.indexOf(prefix) === 0 && ch.id.indexOf('honest_pass') === -1 &&
          ch.id !== 'deflect_q');
        // 1. BESPOKE questions (pendingQ): data gate + menu gate.
        const cg = (this.data.characterGen || {}).convo || {};
        for (const q of (cg.questions || [])) {
          const ans = q.answers || [];
          if (ans.length < 2) failures.push(q.id + ': fewer than 2 answers');
          for (const a of ans) {
            if (!a.label || !String(a.label).trim()) failures.push(q.id + ':' + (a.id || '?') + ': empty label');
          }
          c.pendingQ = { id: q.id, answers: ans };
          c.reactiveQ = null; c.genericQ = null; c.thread = null; c.heldBeats = [];
          const menu = this.buildMenu(vid);
          if (!hasRealAnswer(menu, 'ans:')) failures.push(q.id + ': no real answer offered');
          if (!hasHonest(menu, ans)) failures.push(q.id + ': missing honest opt-out');
          if (!hasSilence(menu)) failures.push(q.id + ': missing silence');
          // honest-hard answers, where they exist, must be offered.
          for (const a of ans) {
            if ((a.temper === 'honest-hard') && !menu.some(ch => ch && ch.id === 'ans:' + q.id + ':' + a.id)) {
              failures.push(q.id + ': honest-hard answer not offered');
            }
          }
        }
        // 2. REACTIVE questions: every reactive def gets the contract too.
        const rdefs = this.REACTIVE_DEFS || {};
        for (const rid of Object.keys(rdefs)) {
          const rd = rdefs[rid];
          const rans = rd.answers || [];
          if (rans.length < 2) failures.push('react:' + rid + ': fewer than 2 answers');
          c.pendingQ = null;
          c.reactiveQ = { id: rid };
          c.genericQ = null; c.thread = null; c.heldBeats = [];
          const menu = this.buildMenu(vid);
          if (!hasRealAnswer(menu, 'react:')) failures.push('react:' + rid + ': no real answer offered');
          if (!hasHonest(menu)) failures.push('react:' + rid + ': missing honest opt-out');
          if (!hasSilence(menu)) failures.push('react:' + rid + ': missing silence');
        }
        // 3. GENERIC questions: every generic kind gets the contract.
        for (const kind of ['yn', 'howru', 'greet', 'open']) {
          c.pendingQ = null; c.reactiveQ = null;
          c.genericQ = { kind };
          c.thread = null; c.heldBeats = [];
          const menu = this.buildMenu(vid);
          if (!hasRealAnswer(menu, 'gq:')) failures.push('gq:' + kind + ': no real answer offered');
          if (!hasHonest(menu)) failures.push('gq:' + kind + ': missing honest opt-out');
          if (!hasSilence(menu)) failures.push('gq:' + kind + ': missing silence');
        }
      } finally {
        c.pendingQ = save.pendingQ; c.reactiveQ = save.reactiveQ;
        c.genericQ = save.genericQ; c.thread = save.thread;
        c.heldBeats = save.heldBeats; c.active = wasActive;
      }
      return { ok: failures.length === 0, failures };
    },

    // convoMemoryAbout: human label for a memory type — the ledger is
    // continuity, not a database dump. Shared by convoWhatsAlive (menu) and
    // the alive:memory turn handler so the label and the line agree.
    convoMemoryAbout(memType) {
      const MEM_LABELS = {
        deflected: 'what I asked before',
        gift: 'what you brought me',
        private_gift: 'what you gave me quietly',
        promise_kept: 'what you promised — and did',
        promise_broken: 'what you promised',
        comforted: 'when you sat with me',
        shared_fear: 'what you admitted',
        you_threatened: 'what you said to me',
        confronted: 'what you accused me of',
        shared_goal: 'what we talked about wanting',
        // MEM-WIRE (2026-10-13): confronted_theft finally gets its read site.
        // theftConfrontation writes it (game.js); nothing ever read it — a
        // warning nobody could cite. Now the confronter can name it.
        confronted_theft: 'when I called you out at the fire',
        // BREAK-IT (social r10 2026-10-10): askSupport/yieldChallenge/standGround
        // wrote 'ally'/'betrayed_ally'/'stood_together' memories with no read
        // site — Telltale-theater rule: every write needs a later read.
        ally: 'who stood with you',
        betrayed_ally: 'the alliance you broke',
        stood_together: 'when you held the line together',
        // TRUST r6 (moot afterlife): petition-moot voter memories. Read by
        // convoWhatsAlive (fresh-memories path) — the day after the moot,
        // "About the moot over the petitioners..." is a live topic.
        petition_moot: 'the moot over the petitioners',
        // MEMDEPTH (2026-10-13): previously write-only types get their read
        // sites. The label is the menu item; the response line lives in
        // conversation.js MEM_RESP. Telltale-theater: every write earns a read.
        wrongly_accused: 'what you accused me of, wrongly',
        confession: 'the truth I told you',
        hostile: 'when I turned on you',
        exposed_cannibal: 'what I did to the dead',
        offered_meat: 'the meat I offered you',
        shared_secret: 'what you saw and kept',
        saw_weakness: 'when I saw you break',
        warned: 'the warning you gave me',
        feast: 'the feast',
        moot_vote: 'how you voted at the moot',
        heckled: 'the heckling, on camera',
        appeal: 'your appeal',
        deal_refused: 'the deal you walked away from',
        grudging_respect: 'when you stopped challenging',
        blame: 'what my cooking did',
        moot_case_held: 'the case you brought',
        moot_weak_case: 'the case the fire wouldn\'t hold',
        moot_split_fire: 'the moot that split the fire',
        duel_terms: 'the duel',
        duel_fought: 'the duel',
        lost_duel: 'the duel',
      };
      return MEM_LABELS[memType] || null;
    },

    // convoRecallYouSaid: read the you_said ledger — what the player told
    // this NPC before. Returns the note (e.g. "q_trust=a_yes") or null.
    // This is the read site for the you_said writes (Telltale-theater rule).
    convoRecallYouSaid(vid, qid) {
      try {
        const mem = (((this.state.village || {}).memory || {})[vid]) || [];
        for (let i = mem.length - 1; i >= 0; i--) {
          const m = mem[i];
          if (m && m.t === 'you_said' && String(m.note || '').indexOf(qid + '=') === 0) {
            return String(m.note).slice(qid.length + 1);
          }
        }
      } catch (e) {}
      return null;
    },

    // convoWhatsAlive: memory-driven "what can we talk about" (Principle 8).
    // The topic menu inverts — instead of "pick a subject," the game surfaces
    // what's ALIVE: open threads, fresh memories, want-driven questions, and
    // world events. Returns menu-ready items, most alive first.
    convoWhatsAlive(vid) {
      const scene = this.getScene(vid);
      const items = [];
      const day = (this.state.scholar || {}).day || 0;
      try {
        // 1. WORLD EVENTS: the lately system — live events cut the queue.
        // (journey crisis r21 2026-10-17): this block was #4 (last); the
        // menu pipeline takes only the first 3 alive items, so any villager
        // with 3+ threads/memories/want ahead of the event never got the
        // on-ramp — the event that "cuts the queue" was dead last in it
        // (r20's Declan/Deiker asymmetry: same 'mourning' event, one convo
        // offered the choice, the other didn't). Events genuinely lead now.
        if (typeof this.t2LatelyEvent === 'function') {
          const ev = this.t2LatelyEvent(vid);
          if (ev && ev.kind) {
            const EV_LABELS = {
              naming: '"Have you heard about the naming debate?"',
              mourning: '"How are you holding up? About... them."',
              threat: '"Something\'s wrong out there. Have you felt it?"',
              betrayal: '"We need to talk. About what happened."',
              tension: '"It\'s tense around the fire lately."',
              hunger: '"People are going hungry. What do we do?"',
              changed: '"You\'ve been different lately. Do you want to talk about it?"',
              table: '"The table. We need to talk about the table."',
              // WEIRDNESS (journey crisis r16 2026-10-15): the changed are a
              // world event — an explicit choice, since alien quirks have no
              // want-system backstop carrying them.
              weirdness: '"People are changing. Have you noticed?"',
              // MUSTER (journey crisis r20 2026-10-17): the 'muster' lately
              // kind needs its on-ramp — without an EV_LABELS entry the
              // choice is never offered and the kind is conversationally
              // unreachable (the r18 'care' gap, same class).
              muster: '"About the muster — everyone inside, the door barred. How are you holding up?"',
              // CARE (journey crisis r18/r19 2026-10-16): completing the
              // on-ramp the care fix intended — the 'care' lately kind had
              // no EV_LABELS entry, so tending the sick was still unaskable
              // in live convos. Same one-line pattern.
              care: '"Who\'s been sitting with the sick? How are they doing?"',
              // ON-RAMP COMPLETION (journey crisis r20 2026-10-17): the
              // lately kinds below all have dialogue handlers
              // (t2gen_lately cases) but no EV_LABELS entry — they win the
              // priority chain, block lower kinds (including muster/threat),
              // and offer NO choice. Unlabeled kinds are unfireable beats.
              defense: '"The defense — how did it go out there?"',
              outbreak: '"The sickness going around — how bad is it?"',
              show: '"The show — did you see it?"',
              realm: '"The realm beyond — what\'s happening out there?"',
              gratitude: '"Someone helped you. Tell me about it."',
              cheer: '"You seem in good spirits. What\'s the occasion?"',
            };
            if (EV_LABELS[ev.kind]) {
              items.push({ kind: 'event', eventKind: ev.kind, id: 'alive:event:' + ev.kind, label: EV_LABELS[ev.kind], temper: 'neutral' });
            }
          }
        }
        // 2. OPEN THREADS: unfinished business, resumable. Not the current
        // thread — that's already the menu (thread coherence).
        const open = (typeof this.convoOpenThreads === 'function') ? this.convoOpenThreads(vid) : [];
        for (const o of open) {
          if (!o || !o.tid || o.tid === scene.beat.thread) continue;
          // LEDGER GATE (convo rebuild 2026-10-11, Steve: fix structurally):
          // an option may only reference a ledger entry that actually exists.
          // taughtref threads require a real teaching event — no entry, no
          // option. This is the structural kill for the phantom
          // "that lesson they offered (last time)".
          if (typeof this.convoThreadBacked === 'function' && !this.convoThreadBacked(vid, o.tid)) continue;
          // MENU LABEL (journey-landing r129, 2026-11-13): the ledger label
          // 'themselves' (personal thread) breaks this frame — "We never
          // finished — themselves." (seed 1142 d6, Dmitri). The resume
          // spoken line and the closing frames already route through
          // convoThreadAbout, which renders it 'your story'; the menu
          // used the raw ledger label. Same function here, so the menu,
          // the resume line, and the close all agree.
          // WANT-LABEL FRESHNESS (journey-crisis r228, C3c): a `want`
          // thread's stored label names the favor it was planted under,
          // which can change before the menu offers it — route through
          // convoOpenThreadLabel so the menu, the resume line, and the
          // close all re-derive the current favor together.
          const label = (typeof this.convoOpenThreadLabel === 'function')
            ? this.convoOpenThreadLabel(vid, o)
            : (typeof this.convoThreadAbout === 'function')
              ? this.convoThreadAbout(vid, o.tid, o.label || o.tid)
              : (o.label || o.tid);
          const ago = Math.max(0, day - (o.day || day));
          // Honest timeline: "N days back" for stale threads, no leaked
          // internal "(last time)" note for recent ones.
          // INHERITED THREAD (journey-succession 2026-10-11): name whose
          // thread it was — the menu must not offer the new Bearer someone
          // else's unfinished business as their own.
          const predL = (typeof this.inheritedName === 'function') ? this.inheritedName(o) : null;
          const label2 = predL ? (ago > 1 ? `"${predL}'s unfinished — ${label}, ${ago} days back."` : `"${predL}'s unfinished — ${label}."`)
            : (ago > 1 ? `"We never finished — ${label}, ${ago} days back."` : `"We never finished — ${label}."`);
          items.push({
            kind: 'thread', tid: o.tid,
            id: 'alive:thread:' + o.tid,
            label: label2,
            temper: 'neutral',
          });
          if (items.length >= 2) break;
        }
        // 3. FRESH MEMORIES: things that happened between you, worth naming.
        // Only memory types with a human label — the ledger is continuity,
        // not a database dump.
        const mem = (((this.state.village || {}).memory || {})[vid]) || [];
        const seen = {};
        for (let i = mem.length - 1; i >= 0 && items.length < 4; i--) {
          const m = mem[i];
          const about = m && this.convoMemoryAbout(m.t);
          if (!about || seen[m.t]) continue;
          if (day - (m.day || 0) > 7) continue; // stale grief isn't alive
          seen[m.t] = true;
          items.push({
            kind: 'memory', memType: m.t,
            id: 'alive:memory:' + m.t,
            label: `"About ${about}..."`,
            temper: 'neutral',
          });
        }
        // 4. WANT-DRIVEN QUESTIONS: the want surfaces as a question, not a
        // menu item — "Questions come from character" (Principle 9).
        // PRINCIPLE 12 OVERRIDE (convo rebuild 2026-10-11, Steve): the old
        // rule barred tier-'new' strangers from deep wants. Strangers ask
        // real questions too — no gate here.
        if (scene.want && (scene.want.stage || 0) < 2 && !scene.beat.questionHangs) {
          const WANT_Q = {
            ask_favor: '"Is there something you need? Really."',
            share_news: '"What\'s the word? What should I know?"',
            comfort: '"You seem off. Want to talk about it?"',
            curious: '"What do you want to know? Ask me anything."',
            repay: '"I owe you. Let me make it right — what do you need?"',
            just_company: '"Want some company? No agenda."',
            // WANT-AFTER-SECRET (journey-deepening r124 2026-11-09): these
            // four wants had no menu question, so they could never surface
            // as a menu item — only by owning the opening. A secret sitting
            // with a seek_taken or pocketed want could never offer it at
            // all (panel: 2 of 6 secret wants were seek_taken / pocketed).
            seek_taken: '"About your taken kin — what do you need?"',
            seek_comfort: '"You look like you need someone. I\'m here."',
            pocketed: '"That thing you set aside — want to pick it back up?"',
            warn_you: '"You look like you\'ve got something to warn me about."',
          };
          const wq = WANT_Q[scene.want.id];
          if (wq) {
            items.push({ kind: 'want', wantId: scene.want.id, id: 'alive:want:' + scene.want.id, label: wq, temper: 'kind' });
          }
        }
      } catch (e) {}
      return items;
    },
  };

  Object.assign(Game, methods);
})();
