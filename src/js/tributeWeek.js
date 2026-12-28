// @ontology
// system: tributeWeek
// description: THE WEEK'S TRIBUTE, READ BY WHO THE MASTER IS (w8 2026-12-25,
//   the lead's approval of the famine-tribute proposal; GAP-PLAN "famine
//   tribute"). When Haven serves another fire (hierarchy.js link, Haven the
//   subordinate), the week's tribute is one card when it falls due: pay, pay
//   part, one other answer (send hands, or send someone to ask for time,
//   whichever fits this master and Haven), refuse. Each says what it costs in
//   Haven's nights (foodStore.js havenTakeWords, the evening header's own
//   nights) or in people. What the master will answer is not shown before
//   Haven asks. At the week's end the master's wagons come and see Haven's
//   shelves, and the master answers by who leads it (raidSources.js
//   villageLeaderTemper), what it holds against Haven (opinion, link trust)
//   and what it has (its own days of food, its famine). No roll anywhere.
//   Before this a Haven in famine was charged as a fat one, a 0.4 roll
//   decided whether the master said so and a 0.2 roll raised its demands.
// provides:
//   - tributeWeekCfg() -> Game.data.migration.tributeWeek
//   - masterRead(link) -> {ov, temper, bold, hard, mNights, mHungry, havenNights, havenHungry, standing}: what the master is and has, and what its wagons see of Haven (read only)
//   - tributeWeekDue() -> [link]: Haven-subordinate links whose week is due and unanswered (the card)
//   - tributeWeekCard(link) -> {eyebrow, text, choices:[{id, label, sub, ok, why}]}: at most four answers
//   - answerTributeWeek(linkId, how) -> {ok, how, ...}: pay | part | hands | time | refuse
//   - tributeWeekSettle(link, settledWeek, short): the master's answer at the week's end (hierarchy.js linkTick)
//   - tributeDemandWhy(link) -> 'tribute' | 'aid' | 'counsel' | null: why the master calls on the obligation this week, if it does
//   - tributeToMaster(link, kcal) -> kcal: food Haven sends or the master's wagons take lands in the master's own stores; its famine lifts at a night a head (the feeding rule)
//   - havenMasterLink() -> link | null: the fire Haven serves now (a hierarchy link, Haven the subordinate; not a covenant or a charter)
//   - secondMasterRead(secondId) -> {link, first, firstName, ...} | null: a second fire wants Haven while Haven serves the first (null when it serves none, or serves this one)
//   - secondMasterChoices(secondId, weekKcal, wordSent) -> [{id, label, sub, ok, why}]: refuse | change | word, each priced in Haven's nights of food
//   - changeMasters(secondId, weekKcal) -> {ok, reaction}: Haven bows to the second; the first answers by who it is and how strong (firstMasterReacts)
//   - firstMasterReacts(link) -> {kind: 'raid' | 'arrears' | 'letgo', took}: a master Haven leaves (no roll)
//   - sendWordToMaster(secondId) -> {ok, stands, why}: the first deals with the second if it would and could, by its own standing and strength
// rules:
//   - one_card_four_answers: the week is one card with at most four answers (pay, part, one other, refuse), each priced in Haven's nights or people
//   - the_answer_is_not_shown: the master's answer comes when its wagons come; the card shows only Haven's side
//   - who_goes_hungry_is_rationing: a master that takes from the shelves takes food; who goes without is Haven's ordinary rationing, no special hunger rule
//   - hands_are_people: hands sent are a real person away for real days (membership m.loaned, loanedReturnTick), who may refuse by temperament and trust in the master
//   - grain_back_is_rare_by_its_causes: a master sends grain to a hungry Haven only from its own pantry, by its own plenty, a kind leader and a long-kept bond
//   - no_roll: every answer here is the master's temperament, its stores, its regard for Haven and what it sees
//   - tribute_is_conserved: every kcal that leaves Haven as tribute (paid, taken, or a call answered) reaches the master's pantry; none vanishes, none appears
//   - one_master: Haven never pays two masters at once; a second's demand is answered refuse, change masters, or send word to the first (Steve's pick in the question UI, 2026-12-28)
// consumes:
//   - hierarchyState, _ovName, _otherVillage, _linkNote, _trustGain, _removePantryKcal, payTribute, primaryDemand, mshipState, _availableRepresentative, _repName, linkStanding (hierarchy.js, membership.js)
//   - villageLeaderTemper (raidSources.js), raidState, Game.data.migration.rivals (dominateBold, hungryDays, refuseIntent)
//   - pantryDaysEstimate, pantryNetBurn, havenTakeWords, havenDaysAfter, depositPantryPieces, bulkFoodKgPerKcal, npcTemper, displayName, say
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S || !S.Game) return;
  const Game = S.Game;
  const HOME = 'haven';
  const warn = (w, e) => console.warn('[tributeWeek] ' + w, e && e.message ? e.message : e);
  const BOLD = { bold: 0.85, hotheaded: 0.9, reckless: 0.9, steady: 0.5, cautious: 0.2, gentle: 0.25, anxious: 0.15, stoic: 0.5, curious: 0.6, warm: 0.3 };
  function num(x, d) { return typeof x === 'number' && isFinite(x) ? x : d; }
  function today(g) { return ((g.state && g.state.scholar) || {}).day || 0; }
  function fmt(n) { return Math.round(n || 0).toLocaleString('en-US'); }
  function rivalsCfg() { return (((Game.data && Game.data.migration) || {}).rivals) || {}; }
  function firstName(s) { return String(s || '').split(' ')[0]; }

  const methods = {
    tributeWeekCfg() { return (((this.data && this.data.migration) || {}).tributeWeek) || {}; },

    // What the master is and has, and what its wagons see of Haven.
    masterRead(link) {
      const C = this.tributeWeekCfg(), RC = rivalsCfg();
      const ov = this._otherVillage ? this._otherVillage(link.primary) : null;
      let temper = null;
      try { temper = ov && this.villageLeaderTemper ? this.villageLeaderTemper(ov) : null; } catch (e) { warn('leader', e); }
      const bold = temper && BOLD[temper] != null ? BOLD[temper] : 0.5;
      const pop = Math.max(1, (ov && ov.population) | 0);
      const mNights = ov ? Math.max(0, ov.pantryKcal || 0) / (pop * 2000) : 0;
      const mHungry = !!(ov && ov.famine) || mNights < num(RC.hungryDays, 0.5);
      const grudge = ((ov && ov.opinion) || 0) <= num(C.grudgeOpinion, -10) || (link.trust || 0) < num(C.grudgeTrust, 20);
      const hard = bold >= num(RC.dominateBold, 0.85) || grudge;
      let havenNights = 999;
      try { havenNights = this.pantryDaysEstimate(); } catch (e) { warn('haven nights', e); }
      const v = this.state.village || {};
      const havenHungry = !!v.famine || havenNights < num(C.hungryNights, 3);
      return { ov, temper, bold, hard, grudge, mNights, mHungry, havenNights, havenHungry };
    },

    // The weeks that are due and not yet answered: one card each.
    tributeWeekDue() {
      const out = [];
      try {
        const wk = this._week();
        for (const l of (this.hierarchyState ? this.hierarchyState() : [])) {
          if (!l || l.status !== 'active' || l.subordinate !== HOME || l.kind === 'covenant' || l.kind === 'trade') continue;
          if ((l.tributePaidWeek || -1) >= wk) continue;
          if (this._weekAnswer(l, wk)) continue;
          // A link formed this week owes nothing for it (linkTick's grace).
          if ((l.day || 0) > wk * 7) continue;
          if (!(l.tributeKcalPerWeek > 0)) continue;
          out.push(l);
        }
      } catch (e) { warn('due', e); }
      return out;
    },

    // Who could go, and which other answer fits this master and Haven: a
    // hard master is answered with hands; any other can be asked for time.
    _tributeOther(link, r) {
      const m = this.mshipState ? this.mshipState() : {};
      const day = today(this);
      if (m.loaned && day < (m.loaned.untilDay || 0)) return null;
      let rep = null;
      try { rep = this._availableRepresentative ? this._availableRepresentative() : null; } catch (e) { warn('rep', e); }
      if (!rep) return null;
      // A speaker Haven's neighbours already stand for can ask even a hard
      // master for time; otherwise a hard master is answered with hands.
      let standing = 0;
      try { standing = this.linkStanding ? this.linkStanding(rep.id) : 0; } catch (e) { warn('standing', e); }
      const C = this.tributeWeekCfg();
      return { kind: (!r.hard || standing >= num(C.timeStanding, 40)) ? 'time' : 'hands', vid: rep.id, standing };
    },

    // A person's name inside a sentence: a stranger's description ("A
    // person, maybe 30s") is lower case after the first word.
    _tributeWho(vid) {
      let who = 'Someone';
      try { who = this._repName ? this._repName({ id: vid }) : firstName(this.displayName(vid)); } catch (e) { warn('who', e); }
      return /^(A|An|The) /.test(who) ? who[0].toLowerCase() + who.slice(1) : who;
    },

    _tributeShelf() {
      const v = this.state.village || {};
      return Math.round((v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0));
    },

    _tributeWords(kcal, shelf) {
      let w = '';
      try { w = this.havenTakeWords ? this.havenTakeWords(kcal) : ''; } catch (e) { warn('words', e); }
      if (kcal >= shelf && w) w = w.split(';')[0] + '; this leaves the shelf empty.';
      return w;
    },

    tributeWeekCard(link) {
      const C = this.tributeWeekCfg();
      const nm = this._ovName(link.primary);
      const owed = Math.max(0, Math.round(link.tributeKcalPerWeek || 0));
      const paidSoFar = (link.tributeWeek === this._week()) ? (link.tributePaidKcal || 0) : 0;
      const due = Math.max(0, owed - paidSoFar);
      const shelf = this._tributeShelf();
      const r = this.masterRead(link);
      // The play loop's card shows three answers and the rest under "More
      // choices": pay, the other answer and pay nothing stay in sight; part
      // is fourth.
      const choices = [];
      const payK = Math.min(due, shelf);
      choices.push({ id: 'pay', label: payK < due ? `Pay all ${fmt(payK)} kcal on the shelf (they ask ${fmt(due)})` : `Pay ${fmt(due)} kcal`,
        sub: this._tributeWords(payK, shelf), ok: payK > 0, why: payK > 0 ? '' : 'The shelf is empty.' });
      const part = Math.min(shelf, Math.round(due * num(C.partShare, 0.5)));
      if (part > 0 && part < payK) choices.push({ id: 'part', label: `Pay part: ${fmt(part)} kcal`, sub: this._tributeWords(part, shelf), ok: true, why: '' });
      const o = this._tributeOther(link, r);
      if (o) {
        let who = this._tributeWho(o.vid);
        if (o.kind === 'hands') choices.push({ id: 'hands', label: `Send ${who} to work their fields`, sub: `${fmt(num(C.handsDays, 3))} days away: one pair of hands fewer at Haven.`, ok: true, why: '' });
        // ASKING FOR TIME, BY HAVEN'S CASE (w8 2026-12-25, the lead): a
        // hungry Haven (under hungryNights) sends word and nobody leaves; a
        // fed one has to argue its case, and its speaker walks there.
        else if (r.havenHungry) choices.push({ id: 'time', label: `Send word with ${who} to ask for time`, sub: `Nobody leaves Haven; it keeps its food while it asks.`, ok: true, why: '' });
        else choices.push({ id: 'time', label: `Send ${who} to ask for time`, sub: `${fmt(num(C.timeDays, 2))} days away; Haven keeps its food while they ask.`, ok: true, why: '' });
      }
      let keep = '';
      try { keep = r.havenNights === 999 ? "Haven's people bring in what it eats." : `Haven keeps its ${r.havenNights < 1 ? 'under a night' : r.havenNights === 1 ? '1 night' : r.havenNights + ' nights'} of food.`; } catch (e) { warn('keep', e); }
      choices.push({ id: 'refuse', label: 'Pay nothing this week', sub: keep, ok: true, why: '' });
      const pi = choices.findIndex(c => c.id === 'part');
      if (pi >= 0) choices.push(choices.splice(pi, 1)[0]);
      // WHAT'S OWED, BOTH WAYS (w8 2026-12-25, the lead): old debt stays
      // until paid, so the card says it in food: what Haven owes this master
      // from past weeks, and what any village under Haven owes Haven. A
      // payment covers the week first; past that it goes to the old debt,
      // and the card offers that as its own answer (under More choices).
      const debt = Math.max(0, Math.round(link.arrears || 0));
      let owes = '';
      if (debt > 0) {
        owes += ` Haven still owes ${nm} ${fmt(debt)} kcal from past weeks.`;
        const both = Math.min(shelf, due + debt);
        if (both > payK) choices.push({ id: 'paydebt', label: `Pay the week and the old debt: ${fmt(both)} kcal`,
          sub: this._tributeWords(both, shelf), ok: true, why: '' });
      }
      try {
        for (const o of (this.hierarchyState() || [])) {
          if (!o || o === link || o.status !== 'active' || o.primary !== HOME || !((o.arrears || 0) > 0)) continue;
          owes += ` ${this._ovName(o.subordinate)} owes Haven ${fmt(Math.round(o.arrears))} kcal.`;
        }
      } catch (e) { warn('owed', e); }
      return { eyebrow: 'Tribute due', text: `${nm}'s tribute is due this week: ${fmt(due)} kcal. Their wagons come at the week's end.${owes}`, choices };
    },

    answerTributeWeek(linkId, how) {
      const C = this.tributeWeekCfg();
      const l = (this.hierarchyState() || []).find(x => x && x.id === linkId);
      if (!l || l.status !== 'active' || l.subordinate !== HOME) return { ok: false, why: 'No such tribute.' };
      const wk = this._week(), day = today(this);
      if (this._weekAnswer(l, wk)) return { ok: false, why: 'Already answered this week.' };
      const nm = this._ovName(l.primary);
      const card = this.tributeWeekCard(l);
      const c = card.choices.find(x => x.id === how);
      if (!c || !c.ok) return { ok: false, why: (c && c.why) || 'Not offered.' };
      const ans = { week: wk, day, how };
      if (how === 'pay' || how === 'part' || how === 'paydebt') {
        const owed = Math.max(0, Math.round(l.tributeKcalPerWeek || 0));
        const paidSoFar = (l.tributeWeek === wk) ? (l.tributePaidKcal || 0) : 0;
        const due = Math.max(0, owed - paidSoFar);
        const want = how === 'pay' ? due : how === 'paydebt' ? due + Math.max(0, Math.round(l.arrears || 0)) : Math.round(due * num(C.partShare, 0.5));
        ans.kcal = this.payTribute(l.id, want) || 0;
        this._keepAnswer(l, ans);
        return { ok: true, how, kcal: ans.kcal };
      }
      if (how === 'hands' || how === 'time') {
        const r = this.masterRead(l);
        const o = this._tributeOther(l, r);
        if (!o || o.kind !== how) return { ok: false, why: 'Nobody can go.' };
        const who = this._tributeWho(o.vid), Who = who[0].toUpperCase() + who.slice(1);
        // Hands are a person: someone whose temper will not serve a master
        // Haven barely trusts says so, and stays (tributeWeek.balk).
        let t = 'steady';
        try { t = (this.npcTemper && this.npcTemper(o.vid)) || 'steady'; } catch (e) { warn('temper', e); }
        const bar = (C.balk || {})[t];
        if (how === 'hands' && typeof bar === 'number' && (l.trust || 0) < bar) {
          ans.went = false; ans.vid = o.vid; ans.balked = t;
          this._keepAnswer(l, ans);
          this.say(`${Who} will not go. "Work ${nm}'s fields for nothing? Not for them." Nobody goes this week.`);
          this._linkNote(l, 'tribute', `${who} would not go to work ${nm}'s fields (${t}).`);
          return { ok: true, how, went: false };
        }
        // A hungry Haven's word for time: nobody leaves (the lead, w8
        // 2026-12-25). Asking must never be worse than saying nothing,
        // which costs no person. The speaker's standing still counts.
        if (how === 'time' && r.havenHungry) {
          ans.went = true; ans.vid = o.vid; ans.word = true;
          try { ans.standing = this.linkStanding ? this.linkStanding(o.vid) : 0; } catch (e) { warn('standing', e); ans.standing = 0; }
          this._keepAnswer(l, ans);
          this.say(`${Who} sends word to ${nm} asking for time. Nobody leaves; Haven keeps its food while it asks.`);
          this._linkNote(l, 'tribute', `${who} sent word asking for time.`);
          return { ok: true, how, went: true, vid: o.vid, word: true };
        }
        const days = how === 'hands' ? num(C.handsDays, 3) : num(C.timeDays, 2);
        const m = this.mshipState();
        m.loaned = { vid: o.vid, untilDay: day + days, to: l.primary };
        ans.went = true; ans.vid = o.vid;
        try { ans.standing = this.linkStanding ? this.linkStanding(o.vid) : 0; } catch (e) { warn('standing', e); ans.standing = 0; }
        this._keepAnswer(l, ans);
        this.say(how === 'hands'
          ? `${Who} walks out to work ${nm}'s fields for ${days} days, in place of the week's food.`
          : `${Who} walks to ${nm}'s fire to ask for time. Haven keeps its food while they ask.`);
        this._linkNote(l, 'tribute', how === 'hands' ? `${who} sent to work their fields (${days} days).` : `${who} sent to ask for time.`);
        return { ok: true, how, went: true, vid: o.vid };
      }
      if (how === 'refuse') {
        ans.refused = true;
        this._keepAnswer(l, ans);
        this.say(`Haven sends nothing to ${nm} this week. Their wagons will come at the week's end.`);
        this._linkNote(l, 'tribute', 'Sent nothing this week.');
        return { ok: true, how };
      }
      return { ok: false, why: 'Unknown answer.' };
    },

    // The answer for a given week. Kept by week (w8 2026-12-25): the week's
    // end is settled on the first night of the next week, after the next
    // week's card may already be answered, so one field lost the answer
    // being settled.
    _weekAnswer(l, wk) {
      const byWeek = (l && l.weekAnswers) || {};
      if (byWeek[wk]) return byWeek[wk];
      return (l && l.weekAnswer && l.weekAnswer.week === wk) ? l.weekAnswer : null;
    },
    _keepAnswer(l, ans) {
      l.weekAnswer = ans;
      const byWeek = (l.weekAnswers = l.weekAnswers || {});
      byWeek[ans.week] = ans;
      for (const k of Object.keys(byWeek)) if (+k < ans.week - 4) delete byWeek[k];
    },

    // Haven's measured draw a night (the header's), for a floor of nights.
    // TRIBUTE REACHES THE MASTER (w8 2026-12-25, the lead): food paid or
    // taken as tribute goes into the master's own stores. It used to leave
    // Haven's shelf and arrive nowhere, so a starving master stayed starving
    // and came for every week (81202: 45,000 kcal taken, its pantry stuck at
    // 1,673). Its famine lifts by the rule feeding a band uses (raidSources
    // 'feed'): once it holds a night for each of its people.
    tributeToMaster(link, kcal) {
      kcal = Math.max(0, Math.round(kcal || 0));
      if (!link || !kcal) return 0;
      const ov = this._otherVillage ? this._otherVillage(link.primary) : null;
      if (!ov) return 0;
      ov.pantryKcal = Math.max(0, ov.pantryKcal || 0) + kcal;
      if (ov.famine && ov.pantryKcal >= (ov.population | 0) * 2000) ov.famine = false;
      return kcal;
    },

    // TWO MASTERS (Steve's pick in the question UI, 2026-12-28, of the
    // lead's proposal: "no paying both; refuse, change masters, or set the
    // first against the second"). Before this Haven could bow to two fires
    // and pay both (bearer-meal 64, seed 79856: 20,000 kcal of tribute in 7
    // days). A second fire may still demand Haven, by a counter-offer that
    // takes Haven (hierarchy.js) or a rival's envoy (rivals.js). Haven's
    // answers: refuse; change masters, after which the first answers by who
    // leads it and how strong it is, never a roll; or send word to the first
    // and let it deal with the second. The card says what each costs in
    // Haven's nights of food and who the first master is.
    havenMasterLink() {
      try {
        for (const l of (this.hierarchyState ? this.hierarchyState() : [])) {
          if (l && l.status === 'active' && l.subordinate === HOME && l.kind !== 'covenant' && l.kind !== 'trade') return l;
        }
      } catch (e) { warn('master link', e); }
      return null;
    },
    secondMasterRead(secondId) {
      const link = this.havenMasterLink();
      if (!link || !secondId || link.primary === secondId) return null;
      return { link, first: link.primary, firstName: this._ovName(link.primary), secondName: this._ovName(secondId), arrears: Math.max(0, Math.round(link.arrears || 0)), weekKcal: Math.max(0, Math.round(link.tributeKcalPerWeek || 0)) };
    },
    secondMasterChoices(secondId, weekKcal, wordSent) {
      const m = this.secondMasterRead(secondId);
      if (!m) return [];
      const shelf = this._tributeShelf();
      let week = '';
      try { week = `A week of ${m.secondName}: ${fmt(weekKcal)} kcal. ${this._tributeWords(weekKcal, shelf)}`; } catch (e) { warn('second week', e); }
      const owes = m.arrears > 0 ? ` Haven still owes ${m.firstName} ${fmt(m.arrears)} kcal.` : '';
      const out = [
        { id: 'refuse', label: `Refuse: Haven keeps to ${m.firstName}`, sub: `Costs Haven no food. ${m.secondName} will remember it.`, ok: true, why: '' },
        { id: 'change', label: `Change masters: bow to ${m.secondName}`, sub: `${week}${owes} ${m.firstName} answers by who they are.`.trim(), ok: true, why: '' },
        { id: 'word', label: `Send word to ${m.firstName}`, sub: `Costs Haven no food. ${m.firstName} decides whether to stand for Haven.`, ok: !wordSent, why: wordSent ? `${m.firstName} has already answered.` : '' },
      ];
      return out;
    },
    // What a master does when Haven leaves it, by who leads it and what it
    // has: a hard master (a bold leader, or a grudge against Haven) with more
    // people than Haven comes for it, on the warned raid ladder (raidSources:
    // its resolve set at raids.raidAt, so the rumour, the scouts and the raid
    // follow, never at once); otherwise one that is owed calls the debt in
    // (its wagons take what Haven owes from the shelf, keeping Haven
    // hardKeepNights of food; the rest stays owed on the broken link and
    // rides with any new one); otherwise it lets Haven go.
    firstMasterReacts(link) {
      const C = this.tributeWeekCfg();
      const r = this.masterRead(link);
      const nm = this._ovName(link.primary);
      const v = this.state.village || {};
      const strong = ((r.ov && r.ov.population) | 0) > ((v.roster || []).length | 0);
      if (r.hard && strong) {
        try {
          const RS = this.raidState ? this.raidState() : null;
          const R = (((this.data || {}).migration || {}).raids) || {};
          if (RS && r.ov) {
            const s = RS.villages[r.ov.id] = RS.villages[r.ov.id] || { intent: 0, stage: 0, stageDay: 0, lastRaid: -999 };
            s.intent = Math.max(num(s.intent, 0), num(R.raidAt, 1));
          }
        } catch (e) { warn('leave raid', e); }
        this.say(`${nm} will not let Haven go. Word comes back that ${r.temper ? 'their ' + r.temper + ' leader is' : 'they are'} calling their people together.`);
        return { kind: 'raid', took: 0 };
      }
      const owed = Math.max(0, Math.round(link.arrears || 0));
      if (owed > 0) {
        const keep = num(C.hardKeepNights, 2) * this._tributeDraw();
        const can = Math.max(0, this._tributeShelf() - keep);
        const took = Math.min(owed, can) > 0 ? (this._removePantryKcal(Math.min(owed, can)) || 0) : 0;
        this.tributeToMaster(link, took);
        link.arrears = owed - took;
        this.say(`${nm} calls in what Haven owes. Their wagons take ${fmt(took)} kcal off the shelf${link.arrears > 0 ? `, and ${fmt(link.arrears)} more stays owed` : ''}.`);
        return { kind: 'arrears', took };
      }
      this.say(`${nm} lets Haven go. They will think less of Haven for it.`);
      return { kind: 'letgo', took: 0 };
    },
    changeMasters(secondId, weekKcal) {
      const m = this.secondMasterRead(secondId);
      if (!m) return { ok: false, why: 'Haven serves no other master.' };
      this.say(`Haven leaves ${m.firstName} for ${m.secondName}.`);
      const reaction = this.firstMasterReacts(m.link);
      try { this.breakLink(m.link.id, 'changed'); } catch (e) { warn('change break', e); }
      let link = null;
      try { link = this._formLink(secondId, { asSubordinate: true, tributeKcalPerWeek: Math.max(1, Math.round(weekKcal || 0)) }, null); } catch (e) { warn('change form', e); }
      return { ok: !!link, reaction, link };
    },
    sendWordToMaster(secondId) {
      const m = this.secondMasterRead(secondId);
      if (!m) return { ok: false, why: 'Haven serves no other master.' };
      const r = this.masterRead(m.link);
      const two = this._otherVillage ? this._otherVillage(secondId) : null;
      const can = ((r.ov && r.ov.population) | 0) > ((two && two.population) | 0);
      let why = '';
      if (r.mHungry) why = 'their own people are hungry';
      else if (r.grudge) why = 'they think too little of Haven to stand for it';
      else if (!can) why = `they are fewer than ${m.secondName}`;
      if (!why) {
        this._trustGain(m.link, 2);
        this._linkNote(m.link, 'word', `Stood for Haven against ${m.secondName}.`);
        this.say(`${m.firstName} sends word to ${m.secondName}: Haven is theirs. ${m.secondName} lets it lie.`);
        return { ok: true, stands: true };
      }
      this.say(`${m.firstName} will not stand against ${m.secondName} for Haven: ${why}. The demand still stands.`);
      return { ok: true, stands: false, why };
    },

    _tributeDraw() {
      const v = this.state.village || {};
      let b = null;
      try { b = this.pantryNetBurn ? this.pantryNetBurn() : null; } catch (e) { warn('burn', e); }
      if (b == null) b = (((v.roster || []).length) || 12) * 2000;
      return Math.max(0, b);
    },

    // The master's answer when its wagons come at the week's end.
    tributeWeekSettle(link, settledWeek, short) {
      const C = this.tributeWeekCfg(), RC = rivalsCfg();
      const r = this.masterRead(link);
      const nm = this._ovName(link.primary);
      const ans = this._weekAnswer(link, settledWeek);
      const out = { short, took: 0, arrears: 0, deferred: false, served: false, grain: 0, trust: 0 };
      if (short > 0) {
        if (ans && ans.how === 'hands' && ans.went && !r.mHungry) {
          out.served = true;
          this._trustGain(link, 1);
          this._linkNote(link, 'tribute', `${nm} counted a person's days in their fields as the week.`);
          this.say(`${nm} counts the days Haven's hands worked their fields as the week's tribute.`);
        } else if (r.mHungry) {
          // A starving master needs the food, whatever its temper; it takes
          // by its own nights: at most what brings its stores to
          // starvingTakeNights a head, never more than the week owed
          // (w8 2026-12-25, the lead). The rest is written down as owed.
          const mPop = Math.max(1, (r.ov && r.ov.population) | 0);
          const need = Math.max(0, Math.round(num(C.starvingTakeNights, 3) * mPop * 2000 - Math.max(0, (r.ov && r.ov.pantryKcal) || 0)));
          const took = this._removePantryKcal(Math.min(short, need));
          this.tributeToMaster(link, took);
          out.took = took; out.arrears = short - took;
          link.arrears = (link.arrears || 0) + out.arrears;
          link.trust = Math.max(0, (link.trust || 0) - 6); out.trust = -6;
          if (ans && ans.refused) {
            try {
              const RS = this.raidState ? this.raidState() : null;
              if (RS && r.ov) {
                const s = RS.villages[r.ov.id] = RS.villages[r.ov.id] || { intent: 0, stage: 0, stageDay: 0, lastRaid: -999 };
                s.intent = +(num(s.intent, 0) + num(RC.refuseIntent, 0.3)).toFixed(4);
              }
            } catch (e) { warn('intent', e); }
          }
          this._linkNote(link, 'arrears', `${nm} is hungry too: took ${fmt(took)} of ${fmt(short)} kcal off the shelf. Arrears ${fmt(link.arrears)} kcal. (trust -6)`);
          this.say(`${nm}'s people are hungry too. Their wagons take ${fmt(took)} kcal off Haven's shelf${out.arrears > 0 ? `, and count ${fmt(out.arrears)} more owed` : ''}. (Trust -6.)`);
        } else if (r.hard && !(ans && ans.how === 'time' && ans.went && (ans.standing || 0) >= num(C.timeStanding, 40))) {
          // A hard master takes what Haven has beyond tonight and tomorrow
          // (hardKeepNights, w8 2026-12-25, the lead): it never takes the
          // food that keeps its own vassal alive, so one week's wagons
          // squeeze Haven but do not kill it. It used to leave a night or
          // none by its leader's temper. Who eats less is Haven's rationing.
          const nights = num(C.hardKeepNights, 2);
          const floorK = nights * this._tributeDraw();
          const room = Math.max(0, this._tributeShelf() - floorK);
          const took = this._removePantryKcal(Math.min(short, room));
          this.tributeToMaster(link, took);
          out.took = took; out.arrears = short - took;
          link.arrears = (link.arrears || 0) + out.arrears;
          link.trust = Math.max(0, (link.trust || 0) - 6); out.trust = -6;
          this._linkNote(link, 'arrears', `${nm}'s wagons took ${fmt(took)} kcal, leaving ${nights} night${nights === 1 ? '' : 's'} on the shelf. Arrears ${fmt(link.arrears)} kcal. (trust -6)`);
          this.say(took > 0
            ? `${nm}'s wagons come for the week and take ${fmt(took)} kcal off Haven's shelf${out.arrears > 0 ? `; the rest, ${fmt(out.arrears)} kcal, is written down as owed` : ''}. (Trust -6.)`
            : `${nm}'s wagons come for the week and find nothing they will take. ${fmt(out.arrears)} kcal is written down as owed. (Trust -6.)`);
        } else if (!ans && r.havenHungry) {
          // SILENCE FROM A HUNGRY HAVEN (w8 2026-12-25, the lead): nobody
          // answered the week, so Haven's people ask for time themselves, as
          // anyone would. It never beats answering: the debt grows as
          // unpaid, and the master hears a village whose leader said
          // nothing, a little worse than being asked by the bearer.
          const cost = Math.max(0, num(C.silenceTrust, 2));
          out.deferred = true; out.selfAsked = true; out.arrears = short;
          link.arrears = (link.arrears || 0) + short;
          link.trust = Math.max(0, (link.trust || 0) - cost); out.trust = -cost;
          this._linkNote(link, 'arrears', `Nobody answered ${nm}'s week; Haven's people asked for time themselves. ${fmt(short)} kcal owed. (trust -${cost})`);
          this.say(`Nobody at Haven answered ${nm}'s wagons. Its people asked for time themselves; ${nm} waits, and hears a village whose leader said nothing. ${fmt(short)} kcal is written down as owed. (Trust -${cost}.)`);
        } else if (r.havenHungry || (ans && ans.how === 'time' && ans.went)) {
          // A master that sees a hungry Haven, or was asked, waits.
          out.deferred = true; out.arrears = short;
          link.arrears = (link.arrears || 0) + short;
          this._linkNote(link, 'arrears', `${nm} saw the shelves and waits: ${fmt(short)} kcal owed, no trust lost.`);
          this.say(r.havenHungry
            ? `${nm}'s wagons see Haven's shelves and turn round. "Pay us when you can eat." ${fmt(short)} kcal is written down as owed.`
            : `${nm} hears Haven out and gives it time: ${fmt(short)} kcal is written down as owed.`);
        } else {
          out.arrears = short;
          link.arrears = (link.arrears || 0) + short;
          link.trust = Math.max(0, (link.trust || 0) - 6); out.trust = -6;
          this._linkNote(link, 'arrears', `Tribute short ${fmt(short)} kcal. Arrears ${fmt(link.arrears)} kcal. (trust -6)`);
          this.say(`⚠️ ${nm}'s wagons come for the week and go home short. Arrears: ${fmt(link.arrears)} kcal. (Trust -6.)`);
        }
      } else {
        this._trustGain(link, 1);
      }
      // Grain the other way: a hungry Haven, a fed master far richer than
      // it, a kind leader and a bond kept long. Out of the master's pantry.
      if (r.havenHungry && !r.mHungry && r.ov && r.bold <= num(C.giveBold, 0.3) && (link.trust || 0) >= num(C.giveTrust, 60) && r.mNights >= num(C.giveMasterNights, 20)) {
        const pop = Math.max(1, r.ov.population | 0);
        const spare = Math.max(0, (r.ov.pantryKcal || 0) - num(C.giveKeepNights, 10) * pop * 2000);
        const send = Math.round(Math.min(link.tributeKcalPerWeek || 0, spare));
        if (send > 0) {
          r.ov.pantryKcal = (r.ov.pantryKcal || 0) - send;
          try {
            const v = this.state.village || {}; v.pantry = v.pantry || [];
            this.depositPantryPieces(v, { name: 'Grain from ' + nm, kcalEach: send, units: 1, spoilDay: today(this) + 21, safe: true, kgPerKcal: this.bulkFoodKgPerKcal() }, 500);
            out.grain = send;
            this._linkNote(link, 'tribute', `${nm} sent ${fmt(send)} kcal of grain to a hungry Haven.`);
            this.say(`🌾 A wagon from ${nm} comes the other way: ${fmt(send)} kcal of their grain for Haven's hungry. "We eat; you eat."`);
          } catch (e) { warn('grain', e); r.ov.pantryKcal = (r.ov.pantryKcal || 0) + send; }
        }
      }
      link.lastSettle = Object.assign({ week: settledWeek }, out);
      return out;
    },

    // Why the master calls on the obligation this week, if it does: its own
    // food running low (more food), or, from a bond that leans on Haven,
    // every few weeks, hands from a hard leader or counsel from another.
    tributeDemandWhy(link) {
      const C = this.tributeWeekCfg();
      const r = this.masterRead(link);
      if (r.mNights < num(C.demandNights, 3)) return 'tribute';
      const wk = this._week();
      const since = link.lastDemandWeek == null ? Math.floor((link.day || 0) / 7) : link.lastDemandWeek;
      if ((link.trust || 0) >= num(C.leanTrust, 40) && wk - since >= num(C.leanWeeks, 4)) return r.hard ? 'aid' : 'counsel';
      return null;
    },
  };

  Object.assign(Game, methods);
})();
