// @ontology
// system: haven-life
// description: Haven's social life as the play loop's evening decisions (ledger C12, Steve 2026-12-15: "So many social mechanics."; and C13, the Table seat and titans' musters). The classic screens reach these through "Everyone at Haven" (the beats row, the Haven panel, the person card, the chat box, the feast sheet, the grave markers). This layer gathers the same decisions, with the classic's own authored words, as data the play loop draws one at a time and the play-loop bot answers: what Haven is waiting on you for (asks), the people at Haven and what you can do with each (people), and what you can call the whole fire to (gatherings). Every choice runs the game's own function, the one the classic button runs. Nothing here decides an outcome.
// provides:
//   - havenAsks() -> [{id, kind, eyebrow, text, choices:[{id, label, sub, ok, why}]}] every decision Haven is waiting on: the long way home (a changed reunion, a village on the road), beats (fold-in, a beg, raiders, a contested fire, petitioners, a crisis, the muster, lingerers, aid quests, relief, aid offered or begged, the System's favor, the season's put-by), a rival's tribute (rivals.js), applications, who came up the road (wayfarers.js: wayfarerChoices, answered by wayfarerChoose) and a visitor (betrayal.js: welcome, invite to stay, turn away, a trader's cart and sale, a scammer faced), the realm's links (demands, calls, crises, renegotiations, the first accord, a counter-offer, a war party), the national court and the Broken Crown, the relay (who holds it, a System scene on the wires), stage choices, a leadership challenge, fewer mouths in a famine and a merit claim on a place (darkPulls.js), a justice confrontation
//   - havenAnswer(askId, choiceId) -> {ok, why}: runs the classic answer for that choice
//   - havenUntended() -> [{vid, name, why: 'sick'|'hurt'}]: while the player is at Haven, who lies sick or hurt (under 70) there with nobody at Haven to tend them (nobody at Haven tends: campHealerId); a standing fact, not a line in the log
//   - havenPeople() -> [{vid, name, line, acts}] Haven's people here tonight and what you can do with each (a hold Haven knows of is the line: darkPersonLine)
//   - havenPersonActs(vid) -> [{id, label, sub, ok, why, opts?, behind?}] (behind: opened from another act's choice {opens}, not drawn on the card) the person card's verbs (talk, with no shared words reading them, a gesture or a drawing in the dirt, send home to help and leave the party for someone with you, give food, ask for help, ask about, comfort, stand up to whoever holds them in fear, amends, mediate, support, rally, confront, their request, a use-name, ask the System about the pods for someone you told you would)
//   - havenPersonDo(vid, actId, arg) -> {ok, why, naming?}: runs the verb (startConvo, nonverbalRead, nonverbalGesture, nonverbalDraw, sendHome, dismissFromParty, giveFood, assignTask, askAbout, comfort, makeAmends, mediateConflict, askSupport, rallyVillage, confrontGossip, completeVillageQuest, bestowUseName, podAsk)
//   - havenFeastCard() -> {ok, why, cost, have, come:[name], stay:[{name, why}], ticks, endsDay, timeText}: the feast before the press, by hostFeast's own reckoning (blind study 1, D3)
//   - havenGatherings() -> [{id, group, label, sub, ok, why}] the whole fire: a feast, the graves, a shelter, bigger bins (fire); the realm's links (tribute, grain, the old debt, the aid debt, asking for aid, renegotiate, bid, break away, the league granary); the neighbours (propose a link, a covenant, a trade league, an understanding, muster a war party, sow a feud, feed a famine); the standing ladder (the feast bundle's buy-out, a capstone deed); the relay (the holder's log, a confrontation, the bearer's own verbs and abilities); the Table (its seat, standing once the Table is set, and backing someone for it); a located titan (the war council, Haven's commitment, arming the allies, the chaos road)
//   - havenShelterRow() -> {id, label, sub, ok, why}|null the shelter row: only while someone needs a bed (sleeping rough, walking here, asking to join, or every bed taken), naming them and the 10 wood, refused with the woodpile it has
//   - havenGatherDo(id, arg) -> {ok, why}
//   - havenFireLines(opts) -> {villages:[{id, name, words, want, top, rank, quiet, say, asks, gathers, news, court}], asks, haven:{stores, fire, table, titan, show, relay}, news} the evening fire's lines: every ask, every row of the fire and every news line placed on exactly one village's line or on Haven's (pure read; w10 2026-12-23)
//   - tellApart(ids, first) -> {id: name}: names for people shown together, as the people list tells them apart
//   - havenTalk(vid) -> {ok}: opens the conversation (startConvo)
//   - havenTalkState(vid) -> {active, name, line, last, choices} (convoUI)
//   - havenTalkReply(vid, choiceId) -> {ok, ended} (convoTurn)
//   - havenTalkEnd(vid) -> {ok, ended} (endConvo)
//   - havenLifeLog() -> state.havenLifeLog {asks, answers, acts, talks, replies, gathers} counts by id for sims and tests
// rules:
//   - real_engine: every choice calls the same Game function with the same arguments as the classic button (code: ASKS[].answer, havenPersonDo, havenGatherDo)
//   - authored_words: the text of each ask is the classic beat's own sentence (app.js beatsRowHTML, the Haven panel), its emoji dropped (code: ASKS[].text)
//   - one_at_a_time: asks come in the classic row's order; the play loop shows the first (code: havenAsks)
//   - adults_only: naming is a use-name for a living adult resident, through useNameAvailable and bestowUseName; there are no newborns (code: havenPersonActs 'usename')
//   - distinct_names: two residents never show the same name; a shared use-name or first name shows the true first name or the look beside it (code: distinctNames)
//   - doesnt_show: people show as Haven knows them (displayName), trust as the game's own bands (trustTone), never numbers (code: havenPeople)
//   - table_never_gates_on_godhood: the seat is offered exactly when tablePreview says it is ready; nothing here reads godhood (code: havenGatherings table)
//   - early_call_row: the exam calendar's early call (Steve 2026-12-18) is a standing row ('wave:call') shown only while waveEarlyCallOffer says it is open; choosing it runs callNextWaveEarly (code: havenGatherings, havenGatherDo 'wave')
//   - standing_not_asked: the Table's seat and a located titan's verbs are standing rows at the fire, never an evening ask (Steve 2026-12-17: "It will get annoying if we ask them about the table every morning after it's available. Make it an option in haven once unlocked."); the classic keeps them in the Haven panel and the camp bar the same way (code: havenGatherings table, titan)
//   - one_line_per_village: on the evening fire a village's asks, its rows and the news that names it are on that village's line; a row for two villages (setting one against another) is on both; nothing is dropped (code: havenFireLines)
//   - ask_now_is_state: on "Ask for help" the task a person already does each day (a standing ask) is shown as "Doing it each day", a state and not a press; pressing it through the engine runs nothing and reports {ok:true, now:true} (w13 r4, the busy-work audit; Steve 2026-12-18: "Make sure there's no busy work.") (code: havenPersonActs ask, havenPersonDo; playloop-haven.js personCard sub)
// consumes:
//   - state.pendingFold/pendingBeg/pendingRaidDefense/pendingSuccession/pendingPetition/pendingAidQuest/activeAidQuest/relief/pendingAidOffer/pendingAidBeg/pendingSystemFavor/pendingCounter/pendingRaid/pendingAccord/pendingGlobal, village.shelterMustered, village.challenge
//   - answerFoldOffer, answerBeg, answerRaidDefense, answerSuccession, petitionInterview, conductPetitionMoot, answerPetition, aidCrisis, aidCryAbilities, callForHelp, shelterStandDown, shelterMuster, shelterThreatNearHaven, musterKnown, musterSortieParty, shelterSortie, shelterCallHelp, lingeringRaiders, answerLingerer, answerAidQuest, handInAidQuest, abandonAidQuest, answerRelief, reliefHuntPlan, aidRunnerPreview, monsterNoun, answerAidOffer, answerAidBeg, answerSystemFavor, mshipState, judgeApplication, acceptApplication, refuseApplication, villageLinks, answerDemand, answerDefenseCall, answerTradeCall, answerCovenantCrisis, answerRenegotiation, answerAccord, answerCounter, answerRaid, answerGlobalChoice, stageChoicesOpen, answerStageChoice, challengeSiteOptions, yieldChallenge, standGround, justicePendingConfront, justiceRespond, justiceRestitutionOwed, tablePreview, tableOfferSeatTaker, tableFacilitate, tableState, villagerAscensionScore, titanSelfActions, titanSelfDo, storageBuildOffer, startStorageBuild, waveEarlyCallOffer, callNextWaveEarly
//   - startConvo, convoUI, convoTurn, endConvo, inParty, sendHomeNeed, sendHome, dismissFromParty, giveFoodOptions, giveFood, delegateTasks, assignmentFor, assignTask, askAbout, comfortOptions, comfort, canMakeAmends, makeAmends, mediateConflict, askSupport, rallyVillage, confrontGossip, villageQuestStatus, completeVillageQuest, useNameAvailable, bestowUseName, podAskReady, podPromiseOpen, podAsk (pods.js), npcMood, npcNeeds, trustTone, personActivityLine
//   - darkPendingMouths, darkAnswerMouths, darkPendingMerit, darkAnswerMerit, darkPersonLine, darkPersonKnown, darkStandUp
//   - putByAskDue, answerPutBy (foodStore.js: the season's put-by)
//   - wayfarerState, wayfarerChoices, wayfarerChoose, _wfTell (wayfarers.js); visitorInteract, tradeSpirit, visitorWares, goodsTradePrice, visitorBuyWare, traderSellStock, traderSell (betrayal.js: the classic Haven panel's visitor rows)
//   - memorialRoll (fallen-memorial.js), hostFeast, graves, payGraveRespects, examineGrave, bodiesHere, bodyDo, buildShelter, payTribute, tendLink
//   - callInArrears, forgiveArrears, repayAidDebt, kingdomEndingEligible, aidRequestable, requestAid, renegotiateLink, bidForPrimacy, breakLink, leaguePool, drawLeaguePool, villageLinks, knowsVillage, proposeLink, proposeCovenant, proposeTrade, raidVillage, proposeAlliance, isAllied, feudPairs, foreignPolities, linkWith, sowFeud, aidVillage
//   - villageLadder, feastBundleBuyOut, ladderCapstones, ladderCapstoneReady, ladderCapstoneDelivered, ladderDeliverCapstone, answerNationalChoice, _leaguePoolRate, nomadDrive.pendingChoice/changedTap/pendingVillageEncounter/villageTap
//   - switchboard, switchboardCandidates, appointSwitchboard, claimRelay, switchboardLog, confrontSwitchboard, relayProbe, relayReroute, relayDeepen, relayCommune, pendingRelayScene, relaySceneById, relayAnswer, relayHas, relayLeanLabel, relayTranslate, relaySanctuary, relayAdvocate, relayRewrite, relaySkim, relaySight, relayCarry
(function () {
  const S = globalThis.Scattering || {};
  const Game = S.Game;
  if (!Game) return;

  const num = n => Math.round(n || 0).toLocaleString('en-US');
  const day = () => ((Game.state && Game.state.scholar) || {}).day || 1;
  const strip = s => String(s == null ? '' : s).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  // how long they'll wait at the fire, by the rule that closes the card (villageAgency.js fireWaitSays)
  const waits = (G, openDay, who) => { try { const s = G.fireWaitSays ? G.fireWaitSays(openDay, who) : ''; return s ? ' ' + s : ''; } catch (e) { console.warn('[havenLife] wait words', e && e.message); return ''; } };
  // silence is an answer (hierarchy.js silenceWaitOut): the wait counts from the evening it was first heard
  const heardWaits = (G, card, who) => { if (!card || !card.waitsForAnswer) return ''; return waits(G, card.heard == null ? null : card.heard, who); };
  const vname = (G, id) => { try { const v = G._otherVillage ? G._otherVillage(id) : null; return (v && v.name) || 'their fire'; } catch (e) { return 'their fire'; } };
  // Trust changes said in words, never numbers (hierarchy.js trustShiftWords).
  const tw = (G, n) => { try { if (typeof G.trustShiftWords === 'function') return G.trustShiftWords(n); } catch (e) { console.warn('[havenLife] trust words', e && e.message); } return n > 0 ? 'trust grows' : 'trust falls'; };
  const cap = t => String(t).charAt(0).toUpperCase() + String(t).slice(1);
  const ch = (id, label, sub, ok, why) => ({ id, label, sub: sub || '', ok: ok !== false, why: why || '' });
  // A challenge beat's build-gated answers (app.js challengeBeatBtns).
  function buildChoices(G, kind) {
    try {
      return (G.challengeSiteOptions ? G.challengeSiteOptions(kind) : []).slice(0, 2)
        .map(o => ch('build.' + o.gated, o.label, o.sub || '', !o.locked, o.locked ? (o.sub || 'Not yet') : ''));
    } catch (e) { console.warn('[havenLife] build choices', e && e.message); return []; }
  }

  // ---- what Haven is waiting on you for, in the classic row's order ----
  const ASKS = [
    // THE LONG WAY HOME (nomad-drive.js): a changed reunion's choice, and a
    // foreign village on the road (the classic row's nch / nve beats).
    { kind: 'kin', when: G => { try { const pc = G.nomadDrive && G.nomadDrive.pendingChoice ? G.nomadDrive.pendingChoice() : null; return pc && pc.choices && pc.choices.length ? pc : null; } catch (e) { return null; } },
      ask: (G, pc) => ({ eyebrow: 'On the road', text: `${String(pc.kinName || 'your kin').split(' ')[0]} — the choice sits open.`, choices: pc.choices.map(c => ch(c.id, strip(c.label))) }),
      answer: (G, pc, c) => G.nomadDrive.changedTap(c) },
    { kind: 'roadvillage', when: G => { try { const pv = G.nomadDrive && G.nomadDrive.pendingVillageEncounter ? G.nomadDrive.pendingVillageEncounter() : null; return pv && pv.actions && pv.actions.length ? pv : null; } catch (e) { return null; } },
      ask: (G, pv) => {
        const labels = { trade: 'Trade 1k kcal', join: 'Rest 3 days', fight: 'Fight', leave: 'Walk away' };
        return { eyebrow: 'On the road', text: `${pv.villageName} — ${pv.moodLabel}.`, choices: pv.actions.map(a => ch(a, labels[a] || a)) };
      },
      answer: (G, pv, c) => G.nomadDrive.villageTap(c) },
    { kind: 'fold', when: G => G.state.pendingFold,
      ask: (G, p) => ({ eyebrow: 'An offer', text: `${p.speaker || 'A speaker'} of ${p.villageName || 'a neighbour'} offers to take Haven in.`,
        choices: [ch('join', 'Join them'), ch('hold', 'Hold on here')] }),
      answer: (G, p, c) => G.answerFoldOffer(c) },
    { kind: 'beg', when: G => G.state.pendingBeg,
      ask: (G, p) => ({ eyebrow: 'At the gate', text: `${p.speaker || 'A speaker'} of ${vname(G, p.villageId)} begs food (~${num(p.amount || 1500)} kcal).${waits(G, p.day)}`,
        choices: [ch('give', 'Give it'), ch('refuse', 'Refuse')].concat(buildChoices(G, 'beg')) }),
      answer: (G, p, c) => G.answerBeg(c) },
    // A RAID BUILDING (raidSources.js): a source past its scouts stage, with
    // the ways to check it. "If you don't know, it doesn't show": only what
    // Haven has heard and seen.
    { kind: 'threat', many: G => { try { return G.raidWarnings ? G.raidWarnings() : []; } catch (e) { return []; } },
      key: w => w.key,
      ask: (G, w) => ({ eyebrow: 'Coming for Haven', text: w.text,
        choices: w.choices.map(c => ch(c.id, c.label, '', c.ok, c.why)) }),
      answer: (G, w, c) => G.raidCheck(w.key, c) },
    // A RIVAL'S TRIBUTE (rivals.js): a neighbour the System ranks above
    // Haven, led toward domination, wants its share. Refusing feeds their
    // resolve to raid (the warned raid ladder), never a raid at once.
    { kind: 'tribute', many: G => { try { return G.rivalDemands ? G.rivalDemands() : []; } catch (e) { return []; } },
      key: q => q.villageId,
      ask: (G, q) => {
        let have = 0;
        try { have = G.pantryKcalLive ? G.pantryKcalLive() : 0; } catch (e) { console.warn('[havenLife] tribute stores', e && e.message); }
        const can = have >= q.kcal;
        // A second master (tributeWeek.js): who Haven serves, and the three answers.
        const m2 = G.secondMasterRead ? G.secondMasterRead(q.villageId) : null;
        if (m2) return { eyebrow: 'A rival\'s envoy', text: `${q.name} ranks above Haven now and wants ~${num(q.kcal)} kcal a week. Haven already serves ${m2.firstName}: it cannot pay both.`, master: m2.first,
          choices: G.secondMasterChoices(q.villageId, q.kcal, q.wordSent).map(c => ch(c.id, c.label, c.sub, c.ok, c.why)) };
        return { eyebrow: 'A rival\'s envoy', text: `${q.name} ranks above Haven now and wants ~${num(q.kcal)} kcal a week.`,
          choices: [ch('pay', 'Pay it', '', can, can ? '' : `Haven holds ~${num(have)} kcal`), ch('refuse', 'Send them home', 'They will remember it')] };
      },
      answer: (G, q, c) => G.answerRivalDemand(q.villageId, c) },
    { kind: 'raiddef', when: G => G.state.pendingRaidDefense,
      ask: (G, p) => ({ eyebrow: 'At the treeline', text: `${p.champion || 'Raiders'} at the treeline — ~${num(p.demand || 2000)} kcal or blood.${G.raidSeen ? G.raidSeen(p) : ''}`,
        choices: [ch('give', 'Pay'), ch('hold', 'Hold the line'), ch('fight', 'Fight them', G.raidOnBoard && G.raidOnBoard() ? `You go out with whoever is free. ${1 + (p.raiders || []).length} of them came.` : 'You are not there. Whoever is home goes out.')].concat(buildChoices(G, 'raid')) }),
      answer: (G, p, c) => G.answerRaidDefense(c) },
    { kind: 'succ', when: G => { const p = G.state.pendingSuccession; return p && p.claimants && p.claimants.length >= 2 ? p : null; },
      ask: (G, p) => {
        const a = p.claimants[0].name || 'One', b = p.claimants[1].name || 'Another';
        // Who each claimant is, as their people say it (raidSources.js:
        // whoever wins leads their choices toward Haven).
        const ta = p.claimants[0].temperament ? ' (' + p.claimants[0].temperament + ')' : '', tb = p.claimants[1].temperament ? ' (' + p.claimants[1].temperament + ')' : '';
        return { eyebrow: 'A contested fire', text: `${vname(G, p.villageId)}'s fire is contested: ${a} vs ${b}.`,
          choices: [ch('backA', 'Back ' + a + ta), ch('backB', 'Back ' + b + tb), ch('extort', 'Extort both'), ch('stayOut', 'Stay out')].concat(buildChoices(G, 'succession')) };
      },
      answer: (G, p, c) => G.answerSuccession(c) },
    { kind: 'pet', when: G => G.state.pendingPetition,
      ask: (G, p) => {
        const names = (p.petitioners || []).map(x => x.name).join(', ');
        const asked = p.interviews || [], maxQ = p.maxInterviews || 3;
        const qs = [['why', 'Why did you leave?'], ['bring', 'What do you bring?'], ['cause', 'What happened there?'], ['origin', 'Where exactly?']];
        const choices = [];
        if (p.awaitingPlayerVote) {
          choices.push(ch('vote:accept', 'Vote: take them in'), ch('vote:reject', 'Vote: turn away'));
          for (const b of buildChoices(G, 'petition')) choices.push(Object.assign({}, b, { id: 'vote:' + b.id }));
        } else if (!p.vote) {
          if (asked.length < maxQ) for (const q of qs) if (asked.indexOf(q[0]) < 0) choices.push(ch('q:' + q[0], q[1]));
          choices.push(ch('moot', 'Call a moot'), ch('vote:reject', 'Turn them away at the fire'));
        }
        // What taking them in means for the stores (villageAgency.js
        // petitionFoodWords, the join card's count). Advice only.
        let food = '';
        try { food = G.petitionFoodWords ? ' ' + G.petitionFoodWords(p).text : ''; } catch (e) { console.warn('[havenLife] petition food', e && e.message); }
        return { eyebrow: 'Petitioners at your fire', text: `${names}${p.cause ? ` (${p.cause})` : ''}.${food}${asked.length >= maxQ && !p.awaitingPlayerVote ? ' The room grows restless — no more questions.' : ''}${p.awaitingPlayerVote && p.waitsAtFire ? waits(G, p.mootDay) : ''}`, choices };
      },
      answer: (G, p, c) => {
        const [a, b] = String(c).split(':');
        if (a === 'q') return G.petitionInterview(p.id, b);
        if (a === 'moot') return G.conductPetitionMoot(p.id);
        if (a === 'vote') return G.answerPetition(p.id, String(c).slice(5));
      } },
    // ANSWERED ASKS GO AWAY: a call made today (runner, smoke, relay, cry)
    // already took effect (comms.js crisis.calls); the card comes back on a
    // later day if the teeth are still at the door. A call that did nothing
    // (the relay gated, no link) leaves the ask up.
    { kind: 'aid', when: G => {
        const c = G.aidCrisis ? G.aidCrisis() : null;
        if (!c) return null;
        const today = day();
        return (c.calls || []).some(x => x && x.day === today) ? null : c;
      },
      ask: (G, p) => {
        // The runner's risk is said (review 2026-12-17: the card hid it; 19
        // runner deaths in one census). The road is real (comms.js
        // aidRunnerRoad): when it must pass the thing at the door, the card
        // says so; what the village has not seen stays unsaid.
        let rp = null;
        try { rp = G.aidRunnerPreview ? G.aidRunnerPreview() : null; } catch (e) { console.warn('[havenLife] runner road', e && e.message); }
        let noun = 'it';
        try { if (rp && rp.road.met) noun = (G.monsterNoun ? G.monsterNoun(rp.road.met.mdef.id) : null) || rp.road.met.mdef.name || noun; } catch (e) { console.warn('[havenLife] runner noun', e && e.message); }
        const runner = !rp ? ch('runner', 'Send a runner', '', false, 'No neighbour linked to run to')
          : rp.road.met && rp.road.known ? ch('runner', `Send a runner (past ${noun})`, `${rp.road.parts} part${rp.road.parts === 1 ? '' : 's'} each way to ${rp.name}; the road can kill them`)
          : ch('runner', 'Send a runner (slow, dangerous)', `${rp.road.parts} part${rp.road.parts === 1 ? '' : 's'} each way to ${rp.name}`);
        const choices = [runner, ch('signal', 'Light the signal fire'), ch('system', 'System relay')];
        try { const abs = G.aidCryAbilities ? (G.aidCryAbilities() || []) : []; if (abs.length) choices.push(ch('cry:' + (abs[0].id || abs[0]), `Ability cry (${abs[0].name || abs[0].id || abs[0]})`)); } catch (e) { console.warn('[havenLife] cry', e && e.message); }
        return { eyebrow: 'At the door', text: `${p.name || 'A crisis'} at the door — call for help:`, choices };
      },
      answer: (G, p, c) => { const [a, b] = String(c).split(':'); return a === 'cry' ? G.callForHelp('cry', { abilityId: b }) : G.callForHelp(a); } },
    { kind: 'shelter', when: G => {
        const v = G.state.village || {};
        if (v.shelterMustered) return { mustered: v.shelterMustered };
        let thr = null;
        try { thr = G.shelterThreatNearHaven ? G.shelterThreatNearHaven() : null; } catch (e) { thr = null; }
        // Stood down today: that was the answer; the re-muster card waits
        // for a later day (shelter.js shelterStandDown stamps the day).
        if (v.shelterStoodDay === day()) return null;
        return thr && thr.monster && thr.monster.shelterStoodDown ? { stoodDown: thr } : null;
      },
      ask: (G, p) => {
        if (p.mustered) {
          const n = G.shelteredVillagers ? G.shelteredVillagers().length : 0;
          // WHAT THE VILLAGE KNOWS (coordinator 2026-12-17): the noun, the
          // body's feeling, the trick once found, and who has come to help.
          // Real answers beside waiting. Kept to three lines and one line a
          // choice, so the card fits one phone screen (390x736).
          let k = null;
          try { k = G.musterKnown ? G.musterKnown() : null; } catch (e) { console.warn('[havenLife] muster known', e && e.message); }
          const noun = (k && k.noun) || p.mustered.threat || 'something';
          const bits = [];
          if (k && k.feel) bits.push(k.feel);
          bits.push(k && k.trick ? `what works on it: ${String(k.trick).replace(/\.$/, '')}` : 'nobody knows what works on it');
          if (k && k.help) bits.push(`${k.help === 1 ? 'a party' : k.help + ' parties'} of neighbours at the door`);
          let party = [];
          try { party = G.musterSortieParty ? G.musterSortieParty() : []; } catch (e) { console.warn('[havenLife] sortie party', e && e.message); }
          let links = [];
          try { links = G.villageLinks ? (G.villageLinks('haven') || []) : []; } catch (e) { console.warn('[havenLife] links', e && e.message); }
          const called = !!(k && k.called);
          const wentToday = (G.state.village || {}).musterSortieDay === ((G.state.scholar || {}).day || 0);
          const choices = [
            ch('sortie', wentToday ? 'Sortie (went out today)' : party.length >= 2 ? `Send a sortie (${party.length} go, rations each)` : 'Sortie (not two fit hands)', '', party.length >= 2 && !wentToday, ''),
            ch('help', called ? 'Ask for help (a call is out)' : links.length ? 'Ask a neighbour for help' : 'Ask for help (no neighbour linked)', '', !!links.length && !called, ''),
            ch('standdown', 'Stand down (release everyone)'),
          ];
          let yardOpen = true;
          try { yardOpen = G.musterYardOpen ? G.musterYardOpen() : true; } catch (e) { console.warn('[havenLife] yard', e && e.message); }
          return { eyebrow: 'Mustered', text: `${String(noun).charAt(0).toUpperCase() + String(noun).slice(1)} hunts the treeline: ${bits.join('; ')}. ${n} inside${yardOpen ? '' : '; it is at the fence, only the hall works'}.`, choices };
        }
        let noun = p.stoodDown.name || 'something';
        try { noun = (G.monsterNoun ? G.monsterNoun(p.stoodDown.monster.id) : noun) || noun; } catch (e) { console.warn('[havenLife] noun', e && e.message); }
        return { eyebrow: 'Stood down', text: `${noun} hunts the treeline and the village is out in it — your call.`, choices: [ch('muster', 'Muster everyone inside')] };
      },
      answer: (G, p, c) => (c === 'standdown' ? G.shelterStandDown() : c === 'sortie' ? G.shelterSortie() : c === 'help' ? G.shelterCallHelp() : G.shelterMuster()) },
    { kind: 'lingerer', when: G => {
        const ling = (G.lingeringRaiders ? G.lingeringRaiders() : []).filter(Boolean);
        return ling.length && (G.state.lingererBeatDay || 0) !== day() ? ling : null;
      },
      ask: (G, ling) => {
        const names = ling.map(m => { try { return G.monsterNoun ? G.monsterNoun(m.id) : 'something'; } catch (e) { return 'something'; } });
        return { eyebrow: 'The treeline', text: `${[...new Set(names)].join(', ')} hold${ling.length === 1 ? 's' : ''} the treeline — gorging nightly.`,
          choices: [ch('endure', 'Endure it')].concat(ling.map((m, i) => ch('sortie:' + (m.lingerKey || ''), `Send a sortie — ${names[i]} first`))) };
      },
      answer: (G, p, c) => { const [a, b] = String(c).split(':'); return G.answerLingerer(a, b || undefined); } },
    { kind: 'aqoffer', when: G => G.state.pendingAidQuest,
      ask: (G, p) => ({ eyebrow: 'The System offers aid', text: `${p.title} — ${p.needText}.`, choices: [ch('accept', 'Take the quest'), ch('refuse', 'Refuse')] }),
      answer: (G, p, c) => G.answerAidQuest(c) },
    { kind: 'aqactive', when: G => { const a = G.state.activeAidQuest; return a && a.kind === 'fetch' ? a : null; },
      ask: (G, p) => ({ eyebrow: 'Aid quest', text: `${p.title} — ${p.needText} (${Math.max(0, (p.deadlineDay || 1) - day())}d left).`, choices: [ch('handin', 'Hand over ' + p.needText), ch('abandon', 'Abandon')] }),
      answer: (G, p, c) => (c === 'handin' ? G.handInAidQuest() : G.abandonAidQuest()) },
    // Put food by (pressure D, 2026-12-18): the bearer reads the land's turn
    // at dawn; Haven puts food by for a season still ahead only once told
    // (foodStore.js havenKnowsLean).
    // BURIAL (burial.js, w9 2026-12-26): someone means to go and bury their
    // dead where they lie. Not a request: they go unless they choose to wait.
    { kind: 'bury', when: G => (G.burialAsk ? G.burialAsk() : null),
      ask: (G, b) => ({ eyebrow: 'Their dead', text: b.text,
        choices: [ch('with', 'Go with them', 'At first light, to where they lie'), ch('wait', 'Ask them to wait', 'They may go anyway'), ch('say', 'Say nothing', 'They go at first light')] }),
      answer: (G, b, c) => G.burialAnswer(c) },
    { kind: 'putby', when: G => (G.putByAskDue ? G.putByAskDue() : null),
      ask: (G, p) => ({ eyebrow: 'The season turns', text: `The land turns lean in ${p.inDays === 1 ? 'a day' : p.inDays + ' days'}, and little is put by. Haven's people do not know it is coming.`,
        choices: [ch('putby', 'Put food by', 'Cooks dry food; fewer hands to wood, water, stone'), ch('later', 'Hands to other work', 'Nothing put by before the lean weeks')] }),
      answer: (G, p, c) => G.answerPutBy(c) },
    { kind: 'relief', when: G => G.state.relief,
      ask: (G, p) => {
        const used = p.used || {}, choices = [];
        // The tents are the tender's work (safetynets.js triageTender): the
        // row names who runs them; with nobody who can tend, it is closed.
        if (!used.triage) {
          let td = null;
          try { td = G.triageTender ? G.triageTender() : null; } catch (e) { console.warn('[havenLife] tender', e && e.message); }
          const ok = !!(td && td.ok);
          choices.push(ch('triage', 'Triage tents (800 kcal)', ok ? `${td.name} tends; the sick mend ${Math.round(2 * td.k) === 1 ? 'a day' : Math.round(2 * td.k) + ' days'} sooner` : '', ok, ok ? '' : ((td && td.why) || 'No one to tend')));
        }
        if (!used.rations) choices.push(ch('rations', 'Rationing vote', 'Half rations, 3 days: hungry, mood strained'));
        // The hunt is the hunt duty (safetynets.js reliefHuntPlan): the best
        // hunters are asked onto it and may refuse; nothing is made at the
        // press. The rally the speech offers is here too (answerRelief 'rally').
        if (!used.hunt) {
          let hp = null;
          try { hp = G.reliefHuntPlan ? G.reliefHuntPlan() : null; } catch (e) { console.warn('[havenLife] hunt plan', e && e.message); }
          const ok = !!(hp && hp.ok);
          choices.push(ch('hunt', ok ? `Send the hunters (${hp.hunters.length})` : 'Send the hunters', ok ? 'Onto the hunt duty; real game, real risk' : '', ok, ok ? '' : ((hp && hp.why) || 'No one to send')));
        }
        if (!used.rally) choices.push(ch('rally', 'Rally: a second shift', 'Food duties worked twice, 3 days; all run ragged'));
        choices.push(ch('dismiss', 'Endure it plain'));
        const kindName = { sickness: 'the fever', raid: 'the raid\'s aftermath', storm: 'the storm\'s aftermath', hunger: 'the empty bins' }[p.kind] || 'the crisis';
        return { eyebrow: 'Relief', text: `${p.speaker || 'Someone'} proposes relief for ${kindName}:`, choices };
      },
      answer: (G, p, c) => G.answerRelief(c) },
    { kind: 'aidoffer', when: G => G.state.pendingAidOffer,
      ask: (G, p) => ({ eyebrow: 'An offer', text: `${p.face || 'Someone'} of ${vname(G, p.villageId)} offers ${p.kind} (~${num(p.amount)} kcal, no tribute).${waits(G, p.offerDay)}`, choices: [ch('accept', 'Accept'), ch('refuse', 'Refuse (pride)')] }),
      answer: (G, p, c) => G.answerAidOffer(c) },
    { kind: 'aidbeg', when: G => G.state.pendingAidBeg,
      ask: (G, p) => ({ eyebrow: 'At the gate', text: `${p.face || 'Someone'} of ${vname(G, p.villageId)} begs food (~${num(p.amount)} kcal).${waits(G, p.begDay)}`, choices: [ch('give', 'Give it'), ch('refuse', 'Refuse')] }),
      answer: (G, p, c) => G.answerAidBeg(c) },
    { kind: 'favor', when: G => G.state.pendingSystemFavor,
      ask: (G, p) => ({ eyebrow: 'The System collects its favor', text: `${num(p.demandKcal || 1500)} kcal of tribute.${heardWaits(G, p, 'It')}`, choices: [ch('pay', 'Pay it'), ch('refuse', 'Refuse')] }),
      answer: (G, p, c) => G.answerSystemFavor(c === 'pay' ? 'pay' : 'refuse') },
    { kind: 'app', many: G => { try { return ((G.mshipState ? G.mshipState() : {}).applications || []); } catch (e) { return []; } },
      key: a => a.id,
      ask: (G, a) => {
        let why = '', fed = null;
        try { const j = G.judgeApplication(a); why = (j.reasons || []).join(' '); fed = j.fed == null ? null : !!j.fed; } catch (e) { console.warn('[havenLife] judge', e && e.message); }
        // fed: whether Haven can carry them (membership.js foodSupports), the
        // card's answer field, which a bot reads instead of the words.
        const o = { eyebrow: 'Asking to join', text: `${a.name}${a.fromVillageName ? ' of ' + a.fromVillageName : ''} — ${a.formerOccupation || 'drifter'} · "${a.reason}"${why ? ' ' + why : ''}`,
          choices: [ch('accept', 'Accept'), ch('refuse', 'Turn away')], fed };
        // how long the letter waits (membership.js lettersWaitOut), from the
        // evening it was first read at Haven
        o.text += waits(G, a.heard == null ? null : a.heard, 'They');
        return o;
      },
      answer: (G, a, c) => (c === 'accept' ? G.acceptApplication(a.id) : G.refuseApplication(a.id)) },
    // WHO CAME UP THE ROAD (world lane, goal C7): the classic Haven panel's
    // wayfarer rows (wayfarers.js wayfarerHtml): who they are, the tell a
    // lie-reader sees, and wayfarerChoices' own buttons, costs and refusals
    // printed on them; each runs wayfarerChoose. Unanswered they move on.
    { kind: 'wayfarer', many: G => { try { return ((G.wayfarerState ? G.wayfarerState() : {}).active || []).filter(w => !w.choice); } catch (e) { console.warn('[havenLife] wayfarers', e && e.message); return []; } },
      key: w => w.id,
      ask: (G, w) => {
        const who = (w.people || []).map(p => `${p.name} (${p.occ})`).join(' and ');
        let tell = '';
        try { tell = G._wfTell ? G._wfTell(w) : ''; } catch (e) { console.warn('[havenLife] wayfarer tell', e && e.message); }
        return { eyebrow: cap(w.label || 'someone on the road'), text: `${who}.${tell ? ' ' + tell : ''}`, tell: !!tell,
          choices: (G.wayfarerChoices(w.id) || []).map(c => ch(c.id, c.label, '', c.ok !== false, c.why)) };
      },
      answer: (G, w, c) => G.wayfarerChoose(w.id, c) },
    // A VISITOR AT HAVEN (betrayal.js visitorHtml, the classic Haven panel):
    // welcome, invite to stay, turn away; a trader's cart to buy from and his
    // open appraisal to sell into, a scammer faced. Each runs visitorInteract,
    // visitorBuyWare or traderSell, as the classic buttons do.
    { kind: 'visitor', many: G => { try { return ((G.state.village || {}).visitors || []).slice(); } catch (e) { console.warn('[havenLife] visitors', e && e.message); return []; } },
      key: v => v.id,
      ask: (G, vis) => {
        const d = day(), trader = G.tradeSpirit && G.tradeSpirit(vis) > 0;
        const leaving = vis.leavesDay != null && vis.leavesDay <= d ? ' Leaving tonight.' : '';
        const tab = (vis.credit || 0) > 0 ? ` Your tab: ${num(vis.credit)} kcal.` : '';
        let text = `${cap(vis.name || 'someone')} (${vis.type}).${leaving}`;
        const cs = [];
        if (trader && vis.pendingConfront) {
          cs.push(ch('confront', '"You scammed me."'), ch('letslide', 'Let it slide'));
        } else if (trader && vis.trading) {
          text += ` The cart is open. Finished food only: the perishable stuff goes first, preserved counts extra.${tab}`;
          (G.visitorWares(vis) || []).forEach((w, i) => { if (!w.sold) cs.push(ch('ware:' + i, `${strip(w.name)}, ${num(G.goodsTradePrice(w.price, vis))} kcal${w.kg ? ` · ${w.kg} kg` : ''}`, strip(w.blurb))); });
          cs.push(ch('shelve', 'Step back'));
        } else if (trader && vis.selling) {
          text += ` Selling: they appraise everything in the open. Your tab: ${num(vis.credit || 0)} kcal.`;
          for (const e of (G.traderSellStock(vis) || [])) {
            const per = (e.ap && e.ap.pricePerUnit) || 0;
            cs.push(ch('stack:' + e.idx, `${strip(e.it.name)} ×${e.it.units}${per > 0 ? `, ${num(per)} kcal each` : ''}`, strip(e.ap && e.ap.line), per > 0, per > 0 ? '' : `No sale. ${strip(e.ap && e.ap.line)}`.trim()));
          }
          cs.push(ch('shelve', 'Done selling'));
        } else if (trader) {
          cs.push(ch('trade', 'Look at the cart', 'Buy food they carry'), ch('sell', 'Sell to them', 'They appraise your pack'));
        }
        if (!(trader && (vis.pendingConfront || vis.trading || vis.selling))) {
          cs.push(ch('welcome', 'Welcome them', 'About 500 kcal from the stores'));
          if (!trader && (vis.type === 'fleeing' || vis.type === 'curious')) cs.push(ch('invite', 'Invite them to stay'));
          cs.push(ch('away', 'Turn them away'));
        }
        return { eyebrow: 'A visitor', text, choices: cs };
      },
      answer: (G, vis, c) => {
        const [how, arg] = String(c).split(':');
        if (how === 'ware') return G.visitorBuyWare(vis.id, +arg);
        if (how === 'stack') return G.traderSell(vis.id, +arg);
        return G.visitorInteract(vis.id, how);
      } },
    // The realm's links: what each link is waiting on (the Haven panel's link rows).
    { kind: 'link', many: G => {
        const out = [];
        let links = [];
        try { links = G.villageLinks ? G.villageLinks('haven') : []; } catch (e) { console.warn('[havenLife] links', e && e.message); links = []; }
        for (const l of links) {
          const other = l.subordinate === 'haven' ? l.primary : (l.subordinate || (G._linkOther ? G._linkOther(l, 'haven') : null));
          const nm = G._ovName ? G._ovName(other) : 'them';
          if (l.pendingDemand) out.push({ l, nm, what: 'demand' });
          if (l.pendingDefense) out.push({ l, nm, what: 'defense' });
          if (l.pendingTradeCall) out.push({ l, nm, what: 'tradecall' });
          if (l.pendingCovenantCrisis) out.push({ l, nm, what: 'crisis' });
          if (l.pendingRenegotiation) out.push({ l, nm, what: 'reneg' });
          if (G.state.pendingAccord && G.state.pendingAccord.linkId === l.id) out.push({ l, nm, what: 'accord' });
        }
        return out;
      },
      key: x => x.l.id + ':' + x.what,
      ask: (G, x) => {
        const { l, nm } = x;
        if (x.what === 'demand') return { eyebrow: 'A demand', text: strip(l.pendingDemand.detail) + heardWaits(G, l.pendingDemand), choices: [ch('yes', 'Honor it'), ch('no', 'Refuse')] };
        if (x.what === 'defense') return { eyebrow: 'The covenant calls', text: `${nm}'s treeline is burning — they call the covenant.${heardWaits(G, l.pendingDefense)}`, choices: [ch('send', 'Send villagers (3 days)'), ch('refuse', `Refuse aloud (${tw(G, -10)})`)] };
        if (x.what === 'tradecall') return { eyebrow: 'A call for help', text: `${nm} asks for help — hands, not tariff.${heardWaits(G, l.pendingTradeCall)}`, choices: [ch('send', 'Send help (priced favor)'), ch('refuse', `Refuse aloud (${tw(G, -4)})`)] };
        if (x.what === 'crisis') return { eyebrow: 'A challenge', text: `${nm} challenges the ${l.kind === 'covenant' ? 'covenant' : 'charter'} — concede, hold, or release.${heardWaits(G, l.pendingCovenantCrisis)}${l.pendingCovenantCrisis && l.pendingCovenantCrisis.waitsForAnswer ? ' Say nothing and it stands as holding firm.' : ''}`, choices: [ch('concede', 'Concede (better terms)'), ch('hold', 'Hold the line'), ch('release', 'Release with honor')] };
        if (x.what === 'reneg') return { eyebrow: 'A new speaker', text: `${nm}'s new speaker wants to talk before the tribute changes — grief delays the verdict.`, choices: [ch('gift', 'Send grain (1,500 kcal)'), ch('visit', 'Send a speaker (2 days)'), ch('wait', 'Let the silence answer')] };
        let rep = null, rnm = 'our speaker';
        try { rep = G.representative(); rnm = rep ? String(G.displayName(rep.id)).split(' ')[0] : rnm; } catch (e) { console.warn('[havenLife] rep', e && e.message); }
        const isSelf = !!(rep && G.villagerId && rep.id === G.villagerId);
        return { eyebrow: 'First accord', text: `${nm} watches what Haven does first.`, choices: [ch('gift', 'Send a gift (2,000 kcal)'), ch('visit', isSelf ? 'Go yourself' : 'Send ' + rnm + ' (3 days)'), ch('cold', 'Send nothing')] };
      },
      answer: (G, x, c) => {
        const id = x.l.id;
        if (x.what === 'demand') return G.answerDemand(id, c === 'yes');
        if (x.what === 'defense') return G.answerDefenseCall(id, c);
        if (x.what === 'tradecall') return G.answerTradeCall(id, c);
        if (x.what === 'crisis') return G.answerCovenantCrisis(id, c);
        if (x.what === 'reneg') return G.answerRenegotiation(id, c);
        return G.answerAccord(c);
      } },
    // THE WEEK'S TRIBUTE (tributeWeek.js): one card when Haven's week to a
    // master falls due; at most four answers, each priced in Haven's nights
    // or people. The master's answer comes with its wagons at the week's end.
    { kind: 'tributeweek', many: G => { try { return G.tributeWeekDue ? G.tributeWeekDue() : []; } catch (e) { console.warn('[havenLife] tribute week', e && e.message); return []; } },
      key: l => l.id,
      ask: (G, l) => G.tributeWeekCard(l),
      answer: (G, l, c) => G.answerTributeWeek(l.id, c) },
    { kind: 'counter', when: G => G.state.pendingCounter,
      ask: (G, p) => {
        const pv = (G.state.otherVillages || []).find(x => x.id === p.targetId);
        // A bow's terms say what a week of them leaves Haven, in the
        // header's nights (foodStore.js havenTakeWords).
        let cost = '';
        try { if (p.asSubordinate && p.tributeKcalPerWeek > 0 && G.havenTakeWords) cost = ` A week of it: ${num(p.tributeKcalPerWeek)} kcal. ${G.havenTakeWords(p.tributeKcalPerWeek)}`; } catch (e) { console.warn('[havenLife] counter cost', e && e.message); }
        // A second master (tributeWeek.js): who Haven serves, and the three answers.
        const m2 = (!p.kind && p.asSubordinate && G.secondMasterRead) ? G.secondMasterRead(p.targetId) : null;
        if (m2) return { eyebrow: 'A counter-offer', text: `${(pv && pv.name) || 'them'} counters: ${p.terms}${heardWaits(G, p)} Haven already serves ${m2.firstName}: it cannot pay both.`, master: m2.first,
          choices: G.secondMasterChoices(p.targetId, p.tributeKcalPerWeek, p.wordSent).map(c => ch(c.id, c.label, c.sub, c.ok, c.why)) };
        return { eyebrow: 'A counter-offer', text: `${(pv && pv.name) || 'them'} counters: ${p.terms}${heardWaits(G, p)}${cost}`, choices: [ch('accept', 'Accept their terms'), ch('sweeten', 'Sweeten it (1,500 kcal)'), ch('walk', 'Walk away')] };
      },
      answer: (G, p, c) => G.answerCounter(c) },
    { kind: 'warparty', when: G => G.state.pendingRaid,
      ask: (G, p) => {
        const pv = (G.state.otherVillages || []).find(x => x.id === p.target);
        const n = (p.fighters || []).length;
        return { eyebrow: 'War party', text: `War party mustered against ${(pv && pv.name) || 'them'}: ${n} fighter${n === 1 ? '' : 's'}, three days gone, blood on the ${(G.tableKnown && G.tableKnown()) ? 'table' : 'line'}.`,
          choices: [ch('strike', 'STRIKE — take them by force'), ch('plunder', 'Plunder and leave'), ch('terms', 'Offer terms — yield or bleed'), ch('withdraw', 'Withdraw the party')] };
      },
      answer: (G, p, c) => G.answerRaid(c) },
    { kind: 'watchers', when: G => G.state.pendingGlobal,
      ask: () => ({ eyebrow: 'The Watchers', text: 'The world feed wants Haven.', choices: [ch('champion', 'Send the champion (7 days)'), ch('feast', 'Feast the cameras (5,000 kcal)'), ch('decline', 'Decline on camera')] }),
      answer: (G, p, c) => G.answerGlobalChoice(c) },
    // THE NATIONAL COURT (app.js nationalCourtCardHtml): each shape's own
    // priced answers, plus REFUSE; the Broken Crown for the chaos road.
    { kind: 'national', when: G => G.state.pendingNational,
      ask: (G, pn) => {
        const shape = pn.shape || (pn.led ? 'lead' : 'belong');
        const names = (pn.villages || []).filter(v => v !== 'haven').map(v => { try { return G._ovName(v); } catch (e) { return v; } }).join(', ') || 'the speakers';
        const refuse = ch('refuse', 'Refuse the scale (permanent)');
        if (shape === 'chaos') return { eyebrow: 'The Broken Crown', text: 'Nobody rules this region while Haven is in it. Claim it and Haven is national for as long as the region stays broken.', choices: [ch('claim', 'Claim the crown'), ch('walk', 'Let it lie (2 weeks)')] };
        if (shape === 'lead') return { eyebrow: 'The First Court', text: 'The subordinate speakers ride in — Haven sets the terms of its realm.', choices: [ch('feast', 'Feast the realm (5,000 kcal)'), ch('host', 'Host the court (7 days)'), ch('cold', 'Cold ink (tribute +10%)'), refuse] };
        if (shape === 'conquest') return { eyebrow: 'The Iron Court', text: `${names} kneel because they lost — Haven sets terms for the taken.`, choices: [ch('yoke', `Hold the yoke (tribute +10%, ${tw(G, -12)})`), ch('mercy', `Show mercy (tribute 4,000 kcal/wk, ${tw(G, 8)})`), ch('release', 'Release them (realm dissolves, no national)'), refuse] };
        if (shape === 'belong') { let pnm = 'them'; try { pnm = G._ovName(pn.primary); } catch (e) { console.warn('[havenLife] court', e && e.message); } return { eyebrow: 'The Binding', text: `${pnm}'s court summons Haven's oath.`, choices: [ch('swear', 'Swear the oath (3,000 kcal)'), ch('serve', 'Serve at their court (7 days)'), ch('walk', 'Walk away (breaks the link, refuses the scale for good)'), ch('refuse', 'Refuse the scale (permanent, link stays)')] }; }
        if (shape === 'covenant') { let rate = 2000; try { rate = G._leaguePoolRate(); } catch (e) { console.warn('[havenLife] pool rate', e && e.message); } return { eyebrow: 'The Founding Council', text: `${names} sit as equals — no throne, no kneeling.`, choices: [ch('pact', `Swear the war-pact (mutual defense, ${tw(G, 8)})`), ch('pool', `Found the shared pool (every fire pours ${num(rate)} kcal now + weekly, ${tw(G, 6)})`), ch('walk', 'Walk for now (this offer waits 14 days)'), refuse] }; }
        if (shape === 'trade') return { eyebrow: 'The Charter', text: `${names} wait for Haven's seal — pooled routes, no mutual defense.`, choices: [ch('sign', `Sign (1,000 kcal/wk tariff per route, ${tw(G, 6)})`), ch('bargain', `Bargain for 1,500 (${tw(G, -5)} either way)`), ch('walk', 'Walk for now (this offer waits 14 days)'), refuse] };
        return { eyebrow: 'The court', text: 'The summons does not parse, and the System hates a malformed ceremony.', choices: [refuse] };
      },
      answer: (G, pn, c) => G.answerNationalChoice(c) },
    // THE RELAY (switchboard.js, relay.js): name Haven's voice, or take it;
    // a System scene on the wires waits on its answer.
    { kind: 'relay', when: G => (G.state.pendingSwitchboard ? { appoint: true } : null),
      ask: (G) => {
        let cands = [];
        try { cands = G.switchboardCandidates ? (G.switchboardCandidates() || []) : []; } catch (e) { console.warn('[havenLife] relay cands', e && e.message); }
        return { eyebrow: 'The relay needs hands', text: 'Name Haven\'s voice — every message in and out passes through them.',
          choices: cands.slice(0, 4).map(c => ch('appoint:' + c.id, c.name || c.id, [c.cost, c.risk].filter(Boolean).join(' — '))).concat([ch('claim', 'Claim it yourself', 'Haven loses your hands, and the wires erode you while you hold them')]) };
      },
      answer: (G, x, c) => (c === 'claim' ? G.claimRelay() : G.appointSwitchboard(String(c).slice(7))) },
    { kind: 'relayscene', when: G => { try { const p = G.pendingRelayScene ? G.pendingRelayScene() : null; const sc = (p && p.resolved) || ((p && G.relaySceneById) ? G.relaySceneById(p.scene) : null); return sc && sc.choices && sc.choices.length ? sc : null; } catch (e) { return null; } },
      ask: (G, sc) => ({ eyebrow: 'The wires', text: strip((Array.isArray(sc.sys) ? sc.sys.join(' ') : '') || 'The System waits on your answer.'), choices: sc.choices.map(c => ch(c.id, strip(c.label))) }),
      answer: (G, sc, c) => G.relayAnswer(c) },
    { kind: 'stage', many: G => { try { return G.stageChoicesOpen ? G.stageChoicesOpen() : []; } catch (e) { return []; } },
      key: c => c.stage,
      ask: (G, c) => ({ eyebrow: c.title, text: c.prompt, choices: (c.options || []).map(o => ch(o.id, o.label, o.desc || '', !!o.ok, o.ok ? '' : (o.why || 'not now'))) }),
      answer: (G, c, o) => G.answerStageChoice(c.stage, o) },
    // A villager confronting you about who leads (the person card's challenge).
    { kind: 'challenge', when: G => { const c = (G.state.village || {}).challenge; return c && c.cid ? c : null; },
      ask: (G, c) => {
        let task = c.task || 'work';
        try { task = ((G.delegateTasks()[c.task] || {}).name) || task; } catch (e) { console.warn('[havenLife] task', e && e.message); }
        const who = G.displayName(c.cid);
        return { eyebrow: `${who} is challenging your lead`, text: `"Let ME run the ${task}. People listen to me. You know they do."`, choices: [ch('yield', `Let them lead ${task}`), ch('stand', 'Hold your ground')] };
      },
      answer: (G, c, o) => (o === 'yield' ? G.yieldChallenge(c.cid) : G.standGround(c.cid)) },
    // FEWER MOUTHS (darkPulls.js): in famine someone argues the one who
    // eats most for what they bring should go. Feeding everyone is a real
    // answer, and its cost is said.
    { kind: 'mouths', when: G => (G.darkPendingMouths ? G.darkPendingMouths() : null),
      ask: (G, p) => {
        const nm = id => (G.firstRef ? G.firstRef(id) : G.displayName(id));
        const cap = t => String(t).charAt(0).toUpperCase() + String(t).slice(1);
        const brings = p.brings == null ? '' : p.brings > 0 ? ` and bring in about ${num(p.brings)}` : ' and bring in nothing';
        return { eyebrow: 'A hungry Haven', text: `${cap(nm(p.by))} says Haven can't carry ${nm(p.mouth)} through this: "They eat about ${num(p.eats)} kcal a day${brings}."`,
          choices: [ch('feed', 'Haven feeds everyone', `About ${num(p.eats)} kcal a day from the stores, and a grudge against you`),
            ch('send', 'Send them away', 'Into the hunger. You carry it, and their friends trust you less')] };
      },
      answer: (G, p, c) => G.darkAnswerMouths(c) },
    // MERIT FOR A PLACE (darkPulls.js): a better hand asks to run the work.
    { kind: 'merit', when: G => (G.darkPendingMerit ? G.darkPendingMerit() : null),
      ask: (G, p) => {
        let task = p.task;
        try { task = (((G.delegateTasks()[p.task] || {}).name) || task).toLowerCase(); } catch (e) { console.warn('[havenLife] merit task', e && e.message); }
        const nm = id => (G.firstRef ? G.firstRef(id) : G.displayName(id));
        const cap = t => String(t).charAt(0).toUpperCase() + String(t).slice(1);
        return { eyebrow: `A place on merit: the ${task}`, text: `${cap(nm(p.by))} asks to run it. "I'm better at it than ${nm(p.holder)}. Ask anyone who's worked beside us."`,
          choices: [ch('give', 'Let them run it', 'The one running it now goes back to the crews'), ch('keep', 'Keep it as it is', 'They were passed over')] };
      },
      answer: (G, p, c) => G.darkAnswerMerit(c) },
    // Village justice: someone confronts you about what you've done.
    { kind: 'justice', when: G => {
        try { for (const vid of residents(G)) if (G.justicePendingConfront && G.justicePendingConfront(vid)) return { vid }; } catch (e) { console.warn('[havenLife] justice', e && e.message); }
        return null;
      },
      ask: (G, p) => {
        const owed = G.justiceRestitutionOwed ? G.justiceRestitutionOwed() : 0;
        const choices = [ch('pay', `Pay restitution (~${owed > 1000 ? Math.round(owed / 1000) + 'k' : owed} kcal food)`), ch('refuse', 'Refuse')];
        try { for (const o of (G.challengeSiteOptions ? G.challengeSiteOptions('justice') : []).slice(0, 1)) choices.push(ch('build.' + o.gated, o.label, o.sub || '', !o.locked, o.locked ? (o.sub || 'Not yet') : '')); } catch (e) { console.warn('[havenLife] justice build', e && e.message); }
        return { eyebrow: 'Village justice', text: `${G.displayName(p.vid)} confronts you about what you've done. Answer it: pay restitution, or refuse and face the vote.`, choices };
      },
      answer: (G, p, c) => G.justiceRespond(c) },
    // The Table's seat and a located titan's verbs are standing rows at the
    // fire (havenGatherings), never an evening ask: asked every evening once
    // available, they came to about 15 asks a run (review 2026-12-17).
  ];

  function residents(G) {
    const v = G.state.village || {};
    const away = v.away || {};
    return (v.roster || []).filter(id => id !== G.villagerId && !away[id] && !(G.deadMarked && G.deadMarked(id)) && !((G.getPerson && G.getPerson(id)) || {}).dead);
  }

  // TWO PEOPLE, ONE NAME (w10 2026-12-23: day 88 listed two Wrens, two
  // Sparrows and two Ridges, each a different person): a use-name the
  // player gave twice, or two who share a first name, are told apart on
  // screen. A use-name shows the true first name beside it once Haven knows
  // it; otherwise the look Haven sees (personVisibleTrait, unique in the
  // village). Never a raw id.
  function distinctNames(G, rows) {
    const count = n => rows.filter(r => r.name === n).length;
    const dup = rows.filter(r => count(r.name) > 1);
    for (const r of dup) {
      let p = null;
      try { p = G.getPerson ? G.getPerson(r.vid) : null; } catch (e) { console.warn('[havenLife] person', e && e.message); }
      const trueFirst = p && p.calledName && p.name ? String(p.name).split(' ')[0] : '';
      let known = false;
      try { known = !!(G.state.systemArrived || (G.nameKnown && G.nameKnown(r.vid))); } catch (e) { console.warn('[havenLife] name known', e && e.message); }
      if (trueFirst && known && trueFirst !== r.name) r.base = r.name + ' (' + trueFirst + ')';
      else {
        let look = '';
        try { look = G.personVisibleTrait ? G.personVisibleTrait(r.vid) : ''; } catch (e) { console.warn('[havenLife] look', e && e.message); }
        r.base = look ? r.name + ', ' + look : r.name;
      }
    }
    for (const r of dup) r.name = r.base;
    // Still the same (two who share a true name too): the look settles it.
    for (const r of rows.filter(x => x.base && count(x.name) > 1)) {
      let look = '';
      try { look = G.personVisibleTrait ? G.personVisibleTrait(r.vid) : ''; } catch (e) { console.warn('[havenLife] look', e && e.message); }
      if (look && r.name.indexOf(look) < 0) r.name = r.name + ', ' + look;
    }
    for (const r of rows) delete r.base;
    return rows;
  }

  const methods = {
    havenLifeLog() {
      const st = this.state;
      st.havenLifeLog = st.havenLifeLog || { asks: {}, answers: {}, acts: {}, talks: 0, replies: 0, gathers: {} };
      return st.havenLifeLog;
    },
    havenAsks() {
      const out = [];
      for (const A of ASKS) {
        try {
          const items = A.many ? (A.many(this) || []) : [A.when(this)].filter(Boolean);
          for (const it of items) {
            const a = A.ask(this, it);
            if (!a || !a.choices || !a.choices.length) continue;
            const id = A.kind + (A.many ? ':' + A.key(it) : '');
            out.push(Object.assign({ id, kind: A.kind, eyebrow: a.eyebrow, text: a.text, choices: a.choices, later: !!a.later }, a.fed != null ? { fed: a.fed } : {}, a.tell ? { tell: true } : {}));
          }
        } catch (e) { console.warn('[havenLife] ask ' + A.kind, e && e.message); }
      }
      return out;
    },
    havenAnswer(askId, choiceId) {
      const kind = String(askId).split(':')[0];
      const A = ASKS.find(x => x.kind === kind);
      if (!A) return { ok: false, why: 'unknown' };
      let it = null;
      if (A.many) it = (A.many(this) || []).find(x => kind + ':' + A.key(x) === askId);
      else it = A.when(this);
      if (!it) return { ok: false, why: 'gone' };
      const a = A.ask(this, it);
      const c = (a.choices || []).find(x => x.id === choiceId);
      if (!c) return { ok: false, why: 'no such choice' };
      if (!c.ok) { if (c.why) this.say(c.why); return { ok: false, why: c.why }; }
      const L = this.havenLifeLog();
      L.answers[kind + ':' + String(choiceId).split(':')[0]] = (L.answers[kind + ':' + String(choiceId).split(':')[0]] || 0) + 1;
      const r = A.answer(this, it, choiceId);
      return { ok: !(r && r.ok === false), why: r && r.why, result: r };
    },

    // ---- the people at Haven ----
    // tellApart: {id: name} for people shown together, the way the people list
    // does it. Only those who share a name get anything beside it. first: a
    // row's short form, one word each, before any two are told apart.
    tellApart(ids, first) {
      const rows = ids.map(vid => { const n = String(this.displayName(vid)); return { vid, name: first ? n.split(' ')[0] : n }; });
      const by = {};
      for (const r of distinctNames(this, rows)) by[r.vid] = r.name;
      return by;
    },
    // THE UNTENDED (w12 2026-12-25, coordinator after the busy-day trace):
    // a medic who goes out can leave someone hurt, and on a bare-pantry day
    // that line scrolls past with everyone else's. Someone lying sick or hurt
    // with nobody at Haven to tend them is a standing fact, so the Haven
    // screen shows it for as long as it is true. Known only by being there:
    // empty unless the player is at Haven.
    havenUntended() {
      const v = this.state.village || {};
      try { if (!this.scholarAtHaven || !this.scholarAtHaven()) return []; } catch (e) { console.warn('[havenLife] untended at', e && e.message); return []; }
      // Whoever tends at Haven, as the heal check and the rounds read it
      // (campHealerId): the medic on duty, the player with the skill, anyone
      // trained, or hands that close wounds. Not the duty holder alone, so
      // "nobody tending" is never said while someone else is.
      let tender = null;
      try { tender = this.campHealerId ? this.campHealerId('haven') : (this.medicDutyHolder ? this.medicDutyHolder() : null); } catch (e) { console.warn('[havenLife] untended medic', e && e.message); }
      if (tender) return [];
      let here = [];
      try { here = this.campPeopleIds ? (this.campPeopleIds('haven') || []) : []; } catch (e) { console.warn('[havenLife] untended here', e && e.message); }
      const out = [];
      for (const id of here) {
        if (id === this.villagerId) continue;
        const sick = !!(v.sick || {})[id];
        const hp = (v.health || {})[id];
        if (!sick && !(typeof hp === 'number' && hp < 70)) continue;
        let name = '';
        try { name = this.firstRef ? this.firstRef(id) : this.displayName(id); } catch (e) { console.warn('[havenLife] untended name', e && e.message); }
        out.push({ vid: id, name, why: sick ? 'sick' : 'hurt' });
      }
      return out;
    },
    havenPeople() {
      const out = [];
      for (const vid of residents(this)) {
        let line = '';
        try { line = this.personActivityLine ? this.personActivityLine(vid) : ''; } catch (e) { console.warn('[havenLife] activity', e && e.message); }
        let tone = '';
        try { tone = this.trustTone ? this.trustTone(vid) : ''; } catch (e) { console.warn('[havenLife] tone', e && e.message); }
        // A hold Haven knows of (darkPulls.js) is the row's line: "Each day: ...".
        try { const dl = this.darkPersonLine ? this.darkPersonLine(vid) : ''; if (dl) line = dl; } catch (e) { console.warn('[havenLife] dark line', e && e.message); }
        out.push({ vid, name: this.displayName(vid), line: strip(line), tone: strip(tone), acts: this.havenPersonActs(vid) });
      }
      return distinctNames(this, out);
    },
    havenPersonActs(vid) {
      const G = this, out = [];
      const free = !((G.state.village || {}).challenge || {}).cid;
      let comm = { level: 'full' };
      try { comm = G.commLevel ? (G.commLevel(vid) || comm) : comm; } catch (e) { console.warn('[havenLife] comm', e && e.message); }
      try {
        const st = G.villageQuestStatus ? G.villageQuestStatus(vid) : null;
        if (st) out.push({ id: 'errand', label: st.kind === 'visit' ? 'Tell them what you saw' : 'Help with their request', sub: strip(st.label || st.why || ''), ok: !!st.ready, why: st.ready ? '' : strip(st.why || '') });
      } catch (e) { console.warn('[havenLife] request', e && e.message); }
      let convo = { active: false, transcript: [] };
      try { convo = G.convoUI ? G.convoUI(vid) : convo; } catch (e) { console.warn('[havenLife] convo', e && e.message); }
      // ASKED IS SHOWN (2026-12-28, the national-drop diagnostic): someone
      // who has something to say to you (a talk request not yet heard: a
      // link idea, a bond, a warning) says so on their card, not only on the
      // field's Talk badge. A link idea keeps two days; unseen, it died
      // unheard (62 of 75 raises in a 4-seed trace).
      let wants = false;
      try { const tq = (((G.state.village || {}).talkRequests) || {})[vid]; wants = !!(tq && !tq.delivered); } catch (e) { console.warn('[havenLife] talk request', e && e.message); }
      out.push({ id: 'talk', label: convo.active ? 'Go on talking' : (convo.transcript && convo.transcript.length ? 'Talk again' : 'Talk'), sub: convo.active ? '' : (wants ? 'They want a word with you · 10 kcal' : '10 kcal'), ok: true });
      // WITH YOU (party.js sendHome, dismissFromParty; agent decision
      // 2026-12-25/26): someone following you or in your party can be sent
      // home to help, with no trust lost, only when their work really goes
      // undone (party.js partyWorkUndone); the sub is that plain line. A
      // party member can also be asked to leave.
      try {
        const pv = G.state.village || {};
        const member = !!(G.inParty && G.inParty(vid));
        const follower = (pv.followers || []).includes(vid);
        if (member || follower) {
          const line = G.partyCostLine ? G.partyCostLine(vid) : null;
          if (line) out.push({ id: 'sendhome', label: 'Send them home to help', sub: line, ok: true });
          if (member) out.push({ id: 'dismiss', label: 'Ask them to leave the party', sub: 'They may take it badly', ok: true });
        }
      } catch (e) { console.warn('[havenLife] with you', e && e.message); }
      try {
        const opts = G.giveFoodOptions ? G.giveFoodOptions() : [];
        out.push({ id: 'give', label: 'Give food', sub: opts.length ? '' : 'You have no food to give', ok: opts.length > 0, why: opts.length ? '' : 'You have no food to give.', opts: opts.map(o => ({ id: o.id, label: strip(o.label), sub: strip(o.desc) })) });
      } catch (e) { console.warn('[havenLife] give', e && e.message); }
      // GIVE ARMOR (game.js giftArmor): a piece in your pack that you are not
      // wearing, for them to keep. No row when there is nothing to give.
      try {
        const D = G.data.items || [], inv = (G.state.scholar || {}).inventory || [];
        const at = !G.havenStoresAccess || G.havenStoresAccess() !== 'none';
        const opts = !at ? [] : inv.map((it, i) => ({ it, i, d: D.find(d => d.id === (it && (it.itemId || it.id))) }))
          .filter(x => x.d && x.d.armor && !x.it.bonded && !(G.isKeepsake && G.isKeepsake(x.it)))
          .map(x => ({ id: x.i, label: strip(x.it.name || x.d.name), sub: !G.giftArmorWorn || G.giftArmorWorn(x.d.id, vid) ? 'Theirs to keep' : 'Theirs to keep. They wear better already.' }));
        if (opts.length) out.push({ id: 'giftarmor', label: 'Give armor', sub: '', ok: true, opts });
      } catch (e) { console.warn('[havenLife] armor', e && e.message); }
      try {
        const tasks = G.delegateTasks ? G.delegateTasks() : {};
        const phr = { forage: 'Could you go forage?', hunt: 'Could you hunt for us?', wood: 'Could you gather wood?', water: 'Could you fetch water?', scout: 'Could you scout around?', patrol: 'Could you patrol for threats?', rest: 'You should rest.' };
        const trust = ((G.state.village || {}).trust || {})[vid] || 10;
        // A standing ask (game.js assignTask) is named on the row: what they
        // do each day until you change it ("You should rest." ends it).
        const standing = ((G.state.village || {}).assignments || {})[vid];
        const keeps = (G.state.village || {}).gardenKeeper === vid;
        // Under a muster with the monster in the yard's reach a yard ask is
        // held (havenWork.js havenYardHeld): the row and the choice say why.
        const hold = tid => { try { return G.havenYardHold ? G.havenYardHold(vid, tid) : null; } catch (e) { console.warn('[havenLife] yard hold', e && e.message); return null; } };
        let holdNow = null;
        try { holdNow = standing && G.havenYardHold ? G.havenYardHold(vid, standing.task) : null; } catch (e) { console.warn('[havenLife] yard hold', e && e.message); }
        // One line at 390px: the short form; the reason is on the choice.
        const now = standing && tasks[standing.task] ? 'Each day: ' + tasks[standing.task].name.toLowerCase() + (holdNow ? ' (' + holdNow.short + ')' : '') : keeps ? 'Keeps the garden' : '';
        // What the work is likely to bring is said before you ask (w5
        // 2026-12-24, foodStore.js askFoodRead), beside a day of their own.
        const own = G.ownDayRead ? G.ownDayRead(vid) : null;
        const note = own ? (own.kcal < 50 ? `Left to themselves, ${own.from === 'theirs' ? 'they bring' : 'people here bring'} home next to nothing.` : `Left to themselves, ${own.from === 'theirs' ? 'they bring' : 'people here bring'} home about ${G.foodAbout(own.kcal)} kcal a day, counting days they bring nothing.`) : '';
        // A hunt that can hurt them says so here, before you ask (the lead 2026-12-25).
        const brings = tid => { const r = G.askFoodRead ? G.askFoodRead(vid, tid) : null, risk = tid === 'hunt' && G.huntRiskRead ? G.huntRiskRead(vid) : null; return [r && r.words, risk && risk.words].filter(Boolean).join('. '); };
        out.push({ id: 'ask', label: 'Ask for help', sub: trust < 20 ? '"I don\'t take orders from strangers."' : now, ok: trust >= 20, why: trust < 20 ? '"I don\'t take orders from strangers." (They do not trust you enough yet.)' : '', note,
          // THE TASK THEY ALREADY DO (w13 r4, lead 2026-12-18 after the
          // busy-work audit: 35% of forage asks re-asked a standing task and
          // changed nothing): its choice is the honest state, "Doing it each
          // day", not a press (now: true; playloop-haven.js draws it as text).
          // Any other yard ask a muster holds is blocked with its reason (w11 r7).
          opts: Object.entries(tasks).map(([tid, t]) => {
            if (standing && standing.task === tid && tid !== 'rest') return { id: tid, label: `"${phr[tid] || t.name}"`, sub: ['Doing it each day', brings(tid)].filter(Boolean).join('. '), ok: false, now: true, why: '' };
            const h = hold(tid);
            return { id: tid, label: `"${phr[tid] || t.name}"`, ok: !(h && h.block), why: h && h.block ? h.why : '', sub: h && !h.block ? h.why : (() => { try { const c = G.villagerCompetence(vid, tid); return tid === 'rest' ? '' : [c >= 1.3 ? 'A natural' : c <= 0.8 ? 'Not their strength' : '', brings(tid)].filter(Boolean).join('. '); } catch (e) { return ''; } })() };
          }) });
      } catch (e) { console.warn('[havenLife] ask', e && e.message); }
      // NO SHARED WORDS (game.js nonverbalRead/Gesture/Draw; the classic
      // person card's Read them, Gesture and Draw): with someone you share no
      // tongue with, your hands, your eyes and the dirt are how you talk.
      // One row, its choices behind it, a gesture or a drawing one step
      // further as on the classic card (one phone screen). behind: drawn
      // only from the row that opens it.
      if (comm.level === 'none') {
        out.push({ id: 'nowords', label: 'Without words', sub: 'You share no words. Each try 10 kcal', ok: true,
          opts: [{ id: 'read', label: 'Read them', sub: 'Their face, their hands' }, { id: 'gesture', label: 'Gesture', sub: 'Hands, not words', opens: 'gesture' }, { id: 'draw', label: 'Draw in the dirt', sub: 'Slower, and it stays', opens: 'draw' }] });
        out.push({ id: 'gesture', label: 'Gesture', sub: 'Hands, not words. 10 kcal', ok: true, behind: true, opts: [['friendly', 'Wave hello'], ['food', 'Mime eating'], ['follow', 'Beckon: follow me'], ['danger', 'Warn: danger'], ['count', 'Hold up fingers']].map(([id, label]) => ({ id, label })) });
        out.push({ id: 'draw', label: 'Draw in the dirt', sub: 'Slower, and it stays. 10 kcal', ok: true, behind: true, opts: [['food', 'Food'], ['water', 'Water'], ['danger', 'Danger'], ['shelter', 'Shelter']].map(([id, label]) => ({ id, label })) });
      }
      if (comm.level !== 'none' && free) {
        const topics = [['goal', '"What do you want?"'], ['gossip', '"Heard anything?"'], ['village', '"How\'s everyone?"'], ['ground', '"Where is the good ground?"']];
        try { if (G.monsterTellActive && G.monsterTellActive()) topics.push(['tellbeast', '"You saw something out there..."']); } catch (e) { console.warn('[havenLife] tell', e && e.message); }
        try { if (G.counterTeachable && G.counterTeachable()) topics.push(['beasttricks', '"Any tricks for the beasts?"']); } catch (e) { console.warn('[havenLife] tricks', e && e.message); }
        out.push({ id: 'askabout', label: 'Ask about…', sub: 'What they want, what they have heard, the ground', ok: true, opts: topics.map(([id, label]) => ({ id, label })) });
      }
      // ASK ABOUT THE PODS (pods.js podAsk, the classic own-tile button and
      // its rules): on the card of someone you told you would ask (convo
      // seek_taken), the only way you know whose people sleep in the pods.
      try {
        const told = ((G.state.village || {}).takenPromises || {})[vid] != null;
        if (told && G.podAskReady && G.podAskReady()) {
          const open = G.podPromiseOpen && G.podPromiseOpen(vid);
          out.push({ id: 'podask', label: 'Ask the System about the pods', sub: (open ? 'You said you would ask. ' : 'For them again. ') + 'The System will want a favor.', ok: true });
        }
      } catch (e) { console.warn('[havenLife] pods ask', e && e.message); }
      // NAMING RITE (naming-rite.js): a use-name for an adult who trusts you.
      try { if (G.useNameAvailable && G.useNameAvailable(vid)) out.push({ id: 'usename', label: 'Can I call you something?', sub: 'A name from you; their true name stays theirs', ok: true }); } catch (e) { console.warn('[havenLife] usename', e && e.message); }
      try {
        const mood = G.npcMood ? G.npcMood(vid) : null;
        if ((mood === 'scared' || mood === 'grieving') && free) {
          const opts = G.comfortOptions ? G.comfortOptions(vid) : [];
          out.push({ id: 'comfort', label: 'Comfort', sub: mood === 'grieving' ? 'They are grieving' : 'They are scared', ok: true, opts: opts.map(o => ({ id: o.id, label: strip(o.label), sub: strip(o.desc) })) });
        }
      } catch (e) { console.warn('[havenLife] comfort', e && e.message); }
      // STAND UP TO THEM (darkPulls.js): a hold you know of can be broken.
      try { const dk = G.darkPersonKnown ? G.darkPersonKnown(vid) : {}; if (free && dk.payer) out.push({ id: 'standup', label: `Stand up to ${G.firstRef ? G.firstRef(dk.payer) : G.displayName(dk.payer)}`, sub: (t => t.charAt(0).toUpperCase() + t.slice(1))(`${G.firstRef ? G.firstRef(vid) : G.displayName(vid)} stops paying; they will hold it against you`), ok: true }); } catch (e) { console.warn('[havenLife] standup', e && e.message); }
      try { if (free && G.canMakeAmends && G.canMakeAmends(vid) && ((G.state.village.amendsDay || {})[vid] !== day())) out.push({ id: 'amends', label: 'Make amends', sub: 'Own what you did', ok: true }); } catch (e) { console.warn('[havenLife] amends', e && e.message); }
      try { if (free && (G.state.village.conflicts || []).find(x => !x.resolved && x.known && (x.a === vid || x.b === vid))) out.push({ id: 'mediate', label: 'Mediate', sub: 'Their quarrel', ok: true }); } catch (e) { console.warn('[havenLife] mediate', e && e.message); }
      // DIPLOMATIC INCIDENT (villager-learning.js takeSides): say who is right.
      try {
        const q = free && G.quarrelSides ? G.quarrelSides(vid) : null;
        if (q) {
          const nm = id => G.firstRef ? G.firstRef(id) : G.displayName(id);
          out.push({ id: 'sides', label: 'Say who is right', sub: 'It ends their quarrel today', ok: true, opts: [[q.them, q.other], [q.other, q.them]].map(([w, l]) => ({ id: w, label: `Side with ${nm(w)}`, sub: `${nm(l)} will hold it against you, and so will whoever they tell` })) });
        }
      } catch (e) { console.warn('[havenLife] sides', e && e.message); }
      try {
        const v = G.state.village, heat = Object.keys(v.heat || {}).filter(id => (v.heat[id] || 0) > 0);
        if (free && (v.challenge || heat.length)) out.push({ id: 'support', label: 'Ask for support', sub: 'Stand with you', ok: true }, { id: 'rally', label: 'Rally the village', sub: 'Address everyone', ok: true });
      } catch (e) { console.warn('[havenLife] support', e && e.message); }
      // CONFRONT (game.js confrontStory/confrontRead, w13 r4): only a story
      // about you that you know they carry, once per story; the sub reads
      // the causes of how it would go, never the verdict.
      try {
        const st = free && G.confrontStory ? G.confrontStory(vid) : null;
        if (st) out.push({ id: 'confront', label: 'Confront what they have been saying', sub: G.confrontRead(vid, st).words, ok: true });
      } catch (e) { console.warn('[havenLife] confront', e && e.message); }
      // What is happening with this person now comes first: standing up to the
      // one they fear, then the story they carry about you (w12 2026-12-21: at
      // 390x736 both sat below the card's fold, under Talk, Give food and Ask
      // about). The rest keep their order. The ask about the pods, ready
      // once a week, comes next: a promise unkept for 21 days breaks aloud (game.js dawn).
      const NOW = ['standup', 'confront', 'podask'];
      const rank = a => (NOW.indexOf(a.id) >= 0 ? NOW.indexOf(a.id) : NOW.length);
      return out.map((a, i) => ({ a, i })).sort((x, y) => rank(x.a) - rank(y.a) || x.i - y.i).map(x => x.a);
    },
    havenPersonDo(vid, actId, arg) {
      const G = this, L = this.havenLifeLog();
      const act = this.havenPersonActs(vid).find(a => a.id === actId);
      if (!act) return { ok: false, why: 'not now' };
      if (act.ok === false) { if (act.why) this.say(act.why); return { ok: false, why: act.why }; }
      // The task they already do is a state, not a press: nothing runs.
      const now = act.opts && arg != null ? act.opts.find(o => String(o.id) === String(arg) && o.now) : null;
      // ok: they are doing it (what assignTask's standing return says), and no time passes.
      if (now) return { ok: true, now: true, arg, why: now.sub };
      // A choice the card shows blocked (a held yard ask) is refused with its reason.
      const opt = act.opts && arg != null ? act.opts.find(o => String(o.id) === String(arg)) : null;
      if (opt && opt.ok === false) { if (opt.why) this.say(opt.why); return { ok: false, why: opt.why }; }
      L.acts[actId] = (L.acts[actId] || 0) + 1;
      if (actId === 'talk') return this.havenTalk(vid);
      if (actId === 'errand') { const st = G.villageQuestStatus(vid); const r = G.completeVillageQuest(vid, st && st.quest || G.state.scholar.activeQuest); return { ok: !!(r && r.ok), result: r }; }
      if (actId === 'give') return { ok: !!G.giveFood(vid, arg), arg };
      if (actId === 'giftarmor') return { ok: arg != null && !!G.giftArmor(+arg, vid), arg };
      // assignTask answers {ok:false, refused} when the person says no: not ok.
      if (actId === 'ask') { const r = G.assignTask(vid, arg, { via: 'in-person' }); return { ok: !!(r && r.ok), arg, result: r }; }
      if (actId === 'askabout') { const r = G.askAbout(vid, arg); return { ok: !!r, result: r, naming: r && r.naming }; }
      if (actId === 'usename') {
        if (arg == null) { const r = G.askAbout(vid, 'usename'); return { ok: !!r, naming: r && r.useNaming, asked: true }; }
        const r = G.bestowUseName(vid, arg);
        return { ok: !!(r && r.ok), result: r };
      }
      if (actId === 'nowords') { if (arg !== 'read') return { ok: false, why: 'not now' }; const r = G.nonverbalRead(vid); return { ok: !!r, arg, result: r }; }
      if (actId === 'gesture') { if (arg == null) return { ok: false, why: 'which gesture' }; const r = G.nonverbalGesture(vid, arg); return { ok: !!r, arg, result: r }; }
      if (actId === 'draw') { if (arg == null) return { ok: false, why: 'what to draw' }; const r = G.nonverbalDraw(vid, arg); return { ok: !!r, arg, result: r }; }
      if (actId === 'comfort') return { ok: !!G.comfort(vid, arg), arg };
      if (actId === 'amends') return { ok: !!G.makeAmends(vid) };
      if (actId === 'standup') return { ok: !!G.darkStandUp(vid, G.villagerId) };
      if (actId === 'mediate') return { ok: !!G.mediateConflict(vid) };
      if (actId === 'sides') return { ok: arg != null && !!G.takeSides(arg), arg };
      if (actId === 'support') return { ok: !!G.askSupport(vid) };
      if (actId === 'rally') return { ok: !!G.rallyVillage() };
      if (actId === 'confront') return { ok: !!G.confrontGossip(vid) };
      if (actId === 'podask') return { ok: !!G.podAsk(vid) };
      if (actId === 'sendhome') { const r = G.sendHome(vid); return { ok: !!(r && r.ok), result: r }; }
      if (actId === 'dismiss') { const r = G.dismissFromParty(vid); return { ok: !!(r && r.ok), result: r }; }
      return { ok: false };
    },

    // ---- the conversation ----
    havenTalk(vid) {
      const L = this.havenLifeLog();
      let c = null;
      try { c = this.convoUI(vid); } catch (e) { c = null; }
      if (c && c.active) return { ok: true, resumed: true };
      const st = this.startConvo(vid);
      if (st && st.refused) return { ok: false, why: 'refused' };
      L.talks++;
      return { ok: !!(this.convoUI(vid) || {}).active };
    },
    havenTalkState(vid) {
      const c = this.convoUI(vid);
      // aside: how they look as they say it (conversation.js convoPastNote)
      const ts = (c.transcript || []).filter(t => t && t.text).map(t => t.aside || t.shown ? { who: t.who, text: (t.aside ? t.aside + ' ' : '') + (t.shown || t.text) } : t);
      return { active: !!c.active, name: this.displayName(vid), line: c.line || null, last: ts.slice(-3).map(t => ({ who: t.who, text: strip(t.text) })), said: ts.map(t => ({ who: t.who, text: strip(t.text) })), choices: this.havenTalkChoices(vid, c) };
    },
    // The replies, then what you could do to them that only you can (the
    // classic ability bar's social entries, abilityActions.js
    // socialAbilityChoices; lane fights hook), before leaving or silence.
    havenTalkChoices(vid, c) {
      const own = (c.choices || []).map(x => ({ id: x.id, label: strip(x.label || x.text || x.id), sub: x.sub || (x.id === 'invite_party' && this.standWord ? this.standWord(vid) : '') }));
      let abil = [];
      try { abil = this.socialAbilityChoices ? this.socialAbilityChoices(vid).filter(a => a.ok).map(a => ({ id: a.id, label: a.label, sub: a.sub })) : []; } catch (e) { console.warn('[havenLife] social abilities', e); }
      const at = own.findIndex(x => x.id === 'leave' || x.id === 'silence');
      return at < 0 ? own.concat(abil) : own.slice(0, at).concat(abil, own.slice(at));
    },
    havenTalkReply(vid, choiceId) {
      const L = this.havenLifeLog();
      if (choiceId === 'leave') return this.havenTalkEnd(vid);
      L.replies++;
      if (/^ability:/.test(String(choiceId))) {
        // What it did is said in the talk, where you are looking (the classic
        // bar's line went to the log beside the conversation).
        const n0 = (this.log || []).length;
        const r = this.socialAbilityDo(vid, choiceId);
        const said = (this.log || []).slice(n0).map(e => strip(String((e && e.text) || e || ''))).filter(Boolean).join(' ');
        if (said && this.convoGet) { const c = this.convoGet(vid); if (c && c.active) c.transcript.push({ who: 'narr', text: said }); }
        return { ok: !!(r && r.ok), ended: !(this.convoUI(vid) || {}).active, why: r && r.why };
      }
      const st = this.convoTurn(vid, choiceId);
      return { ok: !!st, ended: !st || !!st.ended };
    },
    havenTalkEnd(vid) {
      try { this.endConvo(vid, 'left'); } catch (e) { console.warn('[havenLife] end', e && e.message); }
      return { ok: true, ended: true };
    },

    // ---- the whole fire ----
    // The shelter row: null while there are beds to spare and nobody waits
    // on one. Otherwise who needs the roof (sleeping rough, walking here,
    // asking to join, or the next to come), what it takes (10 wood, from the
    // woodpile first, then the pack: membership.js buildShelter) and, short
    // of the wood, why not. The sub keeps "used/cap housed" first.
    havenShelterRow() {
      const G = this, v = G.state.village || {};
      const gs = G.growthStatus ? G.growthStatus() : null;
      if (!gs) return null;
      const m = G.mshipState ? G.mshipState() : {};
      const walking = (m.arrivals || []).filter(a => a && a.status === 'accepted');
      const asking = m.applications || [];
      const over = gs.used - gs.housing;
      const free = gs.housing - gs.used - walking.length;
      let who = '';
      const name = a => a.name || 'someone';
      const more = (list, verb) => `${name(list[0])}${list.length > 1 ? ` and ${list.length - 1} more` : ''} ${verb}`;
      if (over > 0) who = `${over} sleep${over === 1 ? 's' : ''} rough; it frays trust`;
      else if (walking.length && free < 0) who = `${more(walking, walking.length > 1 ? 'are walking here' : 'is walking here')}, no bed for them`;
      else if (asking.length && free < asking.length) who = `${more(asking, asking.length > 1 ? 'ask to join' : 'asks to join')}, ${free > 0 ? `room for ${free}` : 'no bed for them'}`;
      else if (free <= 0) who = 'every bed taken; the next to join sleeps rough';
      else return null;
      let pack = 0;
      try { for (const it of (G.state.scholar.inventory || [])) if (it.itemId === 'wood' || it.id === 'wood') { pack = it.units || 0; break; } } catch (e) { console.warn('[havenLife] shelter wood', e && e.message); }
      let home = false;
      try { home = G.playerAtHaven ? !!G.playerAtHaven() : false; } catch (e) { console.warn('[havenLife] shelter home', e && e.message); }
      const pile = home ? Math.max(0, v.wood || 0) : 0, ok = pile + pack >= 10;
      const sub = `${gs.used}/${gs.housing} housed · ${who}`;
      return { id: 'shelter', label: 'Raise a shelter: beds for 2, 10 wood', sub, ok,
        // refused, the row still says who needs the bed (the card shows why, not sub)
        why: ok ? '' : `${sub}; the woodpile has ${pile}${pack ? `, your pack ${pack},` : ''} of the 10 wood` };
    },
    havenGatherings() {
      // late: rows that wait at the bottom of the fire's list (a body's
      // Butcher, never beside its Bury).
      const G = this, out = [], late = [];
      // WATER (favor-water.js, blind study 1): what you carry can go into the
      // cistern; when it runs short, someone can be asked to fetch it.
      try {
        // CREEK WATER ONLY (w8 2026-12-24, the lead's call): no clean water and
        // creek water in the cistern. The bearer may drink it or bottle it as
        // residents drink it, by choosing, said plainly (game.js cisternOffer). First in the stores:
        // while Haven has no clean water, this is the water choice.
        const c = G.cisternOffer ? G.cisternOffer() : null;
        if (c && c.open) {
          if (c.thirsty) out.push({ id: 'creekdrink', group: 'stores', label: 'Drink unboiled creek water', sub: `From the cistern: ${c.why}. It can make you sick.`, ok: c.canDrink, risky: true, why: c.canDrink ? '' : 'Nothing to drink' });
          out.push({ id: 'creekfill', group: 'stores', label: 'Fill a bottle with it, unboiled', sub: 'A fire can boil it later; drunk as it is, it can make you sick.', ok: c.canFill, risky: true, why: c.canFill ? '' : 'Your pack is full: water is heavy' });
        }
        const w = G.waterToPour ? G.waterToPour() : null;
        if (w && w.bottles.length) out.push({ id: 'pour', group: 'stores', label: `Pour your water into the cistern (${num(w.clean + w.dirty)}L)`, sub: w.dirty ? (w.clean ? `${num(w.dirty)}L of it needs boiling` : 'It needs boiling') : 'Clean', ok: true });
        const a = G.waterAsk ? G.waterAsk() : null;
        if (a) out.push(a.vid ? { id: 'fetchwater', group: 'stores', label: `Ask ${a.name} to fetch water`, sub: 'Each day, until you say otherwise', ok: true }
          : { id: 'fetchwater', group: 'stores', label: 'Ask someone to fetch water', sub: a.why, ok: false, why: a.why });
      } catch (e) { console.warn('[havenLife] water', e && e.message); }
      // THE TABLE SEAT (Steve 2026-10-14): an option at Haven once the table
      // is set, priced live until you sit (the Haven panel's seat row).
      try {
        const tp = G.tablePreview ? G.tablePreview() : null;
        if (tp) {
          // One line on a phone: the seat and how many doors stand open (the
          // sitting names them).
          const nd = tp.doors.length;
          let sub = `A ${tp.seat} seat today; ${nd ? nd + (nd === 1 ? ' door' : ' doors') + ' open' : 'no door open yet'}`;
          if (tp.overtime) sub += `; overtime ×${tp.overtime}, standing −${tp.standingCost}`;
          if (tp.key) sub += '; the key is yours';
          // THE NETWORK's march, where the seat is (app.js otLine, network-campaign.js networkStatus).
          try { const ns = this.networkStatus ? this.networkStatus() : null; if (ns) sub += '. ' + strip(ns).replace(/^\S*\s*THE NETWORK — /, 'The Network: ').replace(/^\u{1F4E1}\s*/u, ''); } catch (e) { console.warn('[havenLife] network status', e && e.message); }
          // THE SEAT READ (2026-12-26): what sitting today and waiting would do, in words (table.js tableSeatRead).
          if (tp.read) sub += '. ' + tp.read;
          out.push({ id: 'table:seat', group: 'table', label: 'Take your seat at the Table', sub, ok: !!tp.ready, why: tp.why || '' });
        }
      } catch (e) { console.warn('[havenLife] table', e && e.message); }
      // THE EARLY CALL (exam calendar, Steve 2026-12-18): once Haven has
      // mastered its top wave, the next one can be called early, for
      // bigger prizes and the audience (waveLedger.js waveEarlyCallOffer /
      // callNextWaveEarly). A standing row like the seat: shown only while
      // the call is open, never asked.
      try {
        const o = G.waveEarlyCallOffer ? G.waveEarlyCallOffer() : null;
        if (o && o.ok) {
          const ord = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'][o.next] || ('wave ' + o.next);
          // Both sides before the one press (w13's busy-work audit): the
          // price from the wave's real roster, then the prize.
          const pr = o.price || { kinds: 0, known: [] };
          const who = pr.known.length ? ` (${pr.known.slice(0, 2).join(', ')}${pr.known.length > 2 ? '…' : ''})` : '';
          const price = pr.kinds ? `${pr.kinds} new kind${pr.kinds === 1 ? '' : 's'}${who} ${pr.kinds === 1 ? 'hunts' : 'hunt'} from tonight` : 'the next act airs tonight';
          out.push({ id: 'wave:call', group: 'wave', label: `Call the ${ord} draft early`, sub: `Price: ${price}, ${o.inDays} days early (due day ${o.dueDay}). Prize: its headliner ×2, the audience`, ok: true });
        }
      } catch (e) { console.warn('[havenLife] early call', e && e.message); }
      // TITANS: the war council, Haven's commitment, arming the allies, the
      // chaos road (titans.js titanSelfActions; the classic camp bar's verbs).
      try {
        for (const a of (G.titanSelfActions ? G.titanSelfActions() : [])) out.push({ id: a.id, group: 'titan', label: strip(a.label).replace(/^[^A-Za-z0-9"]+/, ''), sub: strip(a.hint || ''), ok: true });
      } catch (e) { console.warn('[havenLife] titan', e && e.message); }
      // The row opens the feast card (havenFeastCard: who comes, the cost,
      // the time), never the feast itself (blind study 1, D3).
      try {
        const fc = G.havenFeastCard();
        out.push({ id: 'feast', label: fc.cost ? `Host a feast (${num(fc.cost)} kcal)` : 'Host a feast', sub: fc.endsDay ? 'Everyone at Haven; it ends the day' : `Everyone at Haven, ${fc.timeWord}`, ok: true, opens: true });
      } catch (e) { console.warn('[havenLife] feast', e && e.message); }
      // The dead at the fire, not yet buried (w9 2026-12-24): a bearer the
      // village brought home lies by the dug grave, "the filling of it is
      // yours" (recoverBearer). The body's own rows (journeys bodiesHere),
      // each run by bodyDo; Search opens the pack sheet on the body.
      try {
        for (const b of (G.bodiesHere ? G.bodiesHere() : [])) {
          const nm = b.who ? String(b.who).split(' ')[0] : '';
          for (const r of b.rows) (r.dark ? late : out).push({ id: `body:${b.id}:${r.verb}`, label: r.verb === 'look' ? `Look at ${nm || 'the body'}` : r.verb === 'words' ? `Say a few words for ${nm || 'them'}` : r.verb === 'bury' ? (b.ash ? `Bury ${nm ? nm + "'s" : 'the'} ashes` : `Bury ${nm || 'them'}`) : r.label, sub: r.sub, ok: r.ok !== false, why: r.why || '', opens: r.verb === 'search', dark: !!r.dark });
        }
      } catch (e) { console.warn('[havenLife] bodies', e && e.message); }
      try {
        for (const g of (G.graves ? G.graves() : [])) {
          if (!g.respectsPaid) out.push({ id: 'respects:' + g.id, label: `Say a few words for ${g.name || 'the dead'}`, sub: 'At the marker by the fire', ok: true });
        }
        if ((G.graves ? G.graves() : []).length) out.push({ id: 'markers', label: 'Look at the grave markers', sub: 'Who lies by the fire', ok: true });
      } catch (e) { console.warn('[havenLife] graves', e && e.message); }
      // THE FALLEN (fallen-memorial.js memorialRoll; the classic codex's roll):
      // who the village remembers, named as they were known. Shown only once
      // someone has fallen; opening it is reading, it runs nothing.
      try { const n = G.memorialRoll ? G.memorialRoll().length : 0; if (n) out.push({ id: 'fallen', label: 'The fallen', sub: n === 1 ? 'One name the village remembers' : `${n} names the village remembers`, ok: true }); } catch (e) { console.warn('[havenLife] fallen', e && e.message); }
      // A SHELTER WHEN THE ROOF IS A QUESTION (w13 2026-12-18; audit item 7:
      // the row stood every evening with one answer, and failed silently
      // without the wood). It shows when a person needs the bed: someone
      // sleeping rough, someone walking here or asking to join with no bed
      // for them, or every bed taken. It names them, and says the wood it
      // takes (havenShelterRow).
      try { const row = G.havenShelterRow ? G.havenShelterRow() : null; if (row) out.push(row); } catch (e) { console.warn('[havenLife] shelter', e && e.message); }
      // BIGGER BINS (foodStore.js storageBuildOffer, 2026-12-17): Haven's
      // people build the storage, at the cost of their hands' time.
      try {
        const so = G.storageBuildOffer ? G.storageBuildOffer() : null;
        if (so) {
          const pk = G.pantryKcal ? G.pantryKcal() : 0;
          const b = so.building;
          const sub = b ? `Being built: ${b.done}/${b.need} parts of work done`
            : so.ok ? `Pantry ${num(pk)} / ${num(so.capNow)} kcal · ${so.parts} parts of work` : '';
          out.push({ id: 'storage', label: so.ok ? `Build bigger bins (to ${num(so.capAfter)} kcal)` : 'Build bigger bins', sub, ok: !!so.ok, why: so.ok ? '' : b ? sub : (so.why || '') });
        }
      } catch (e) { console.warn('[havenLife] storage', e && e.message); }
      try {
        const links = G.villageLinks ? G.villageLinks('haven') : [];
        const wk = Math.floor(day() / 7);
        for (const l of links) {
          const sub = l.subordinate === 'haven';
          const other = sub ? l.primary : (l.subordinate || (G._linkOther ? G._linkOther(l, 'haven') : null));
          const nm = G._ovName ? G._ovName(other) : 'them';
          // The week's tribute is a card now (tributeWeek.js, havenAsks
          // 'tributeweek'): one decision when it falls due, priced in nights.
          // The row stays only for a week already answered short and still
          // open (Haven may top it up), never as a second way to answer.
          if (sub && !(l.tributePaidWeek >= wk) && l.weekAnswer && l.weekAnswer.week === wk && (l.weekAnswer.how === 'part')) out.push({ id: 'tribute:' + l.id, label: `Pay the rest to ${nm}`, sub: `${num(Math.max(0, (l.tributeKcalPerWeek || 0) - (l.tributeWeek === wk ? (l.tributePaidKcal || 0) : 0)))} kcal. ${(G.havenTakeWords ? G.havenTakeWords(Math.max(0, (l.tributeKcalPerWeek || 0) - (l.tributeWeek === wk ? (l.tributePaidKcal || 0) : 0))) : '')}`, ok: true });
          if (!sub) {
            const tended = l.tendedWeek >= wk;
            out.push({ id: 'grain:' + l.id, label: `Send grain to ${nm} (1,500 kcal)`, sub: tended ? 'Sent this week' : 'Their trust', ok: !tended, why: tended ? 'Already sent this week.' : '' });
          }
        }
      } catch (e) { console.warn('[havenLife] links', e && e.message); }
      // THE LINKS' STANDING VERBS (the Haven panel's link rows): the old
      // debt, the aid debt, asking for aid, and a subordinate's way out.
      try {
        const links = G.villageLinks ? G.villageLinks('haven') : [];
        for (const l of links) {
          const sub = l.subordinate === 'haven';
          const other = sub ? l.primary : (l.subordinate || (G._linkOther ? G._linkOther(l, 'haven') : null));
          const nm = G._ovName ? G._ovName(other) : 'them';
          if (!sub && (l.arrears || 0) > 0) {
            out.push({ id: 'arrears:' + l.id, group: 'links', label: `Call in ${nm}'s old debt (${num(l.arrears)} kcal)`, sub: l.arrearsCalled ? 'Called in: their wagons carry what they can after each week\'s tribute' : '', ok: !l.arrearsCalled, why: l.arrearsCalled ? 'Already called in.' : '' });
            out.push({ id: 'forgive:' + l.id, group: 'links', label: `Forgive ${nm}'s old debt`, sub: `${cap(tw(G, 6))}, the food forgone`, ok: true });
          }
          if ((l.aidDebtKcal || 0) > 0) out.push({ id: 'repay:' + l.id, group: 'links', label: `Repay aid debt to ${nm} (${num(l.aidDebtKcal)} kcal)`, sub: 'Their foragers left their fields', ok: true });
          try {
            const rq = G.aidRequestable && G.aidRequestable(l.id);
            for (const k of ((rq && rq.kinds) || [])) out.push({ id: 'aidreq:' + l.id + ':' + k, group: 'links', label: `Ask ${nm} for aid: ${k === 'food' ? 'food' : k === 'medicine' ? 'medicine' : 'hands'}`, sub: 'One ask per village per week', ok: true });
          } catch (e) { console.warn('[havenLife] aid request', e && e.message); }
          // THE VALUED SUBORDINATE (hierarchy.js kingdomEndingEligible), as
          // the classic link row says it once earned: the primary can't
          // afford to lose Haven.
          let valued = '';
          if (sub) { try { const ke = G.kingdomEndingEligible && G.kingdomEndingEligible(); if (ke && ke.eligible && ke.linkId === l.id) valued = `${nm} can't afford to lose Haven: the valued subordinate.`; } catch (e) { console.warn('[havenLife] valued subordinate', e && e.message); } }
          if (sub) out.push({ id: 'renegotiate:' + l.id, group: 'links', label: `Renegotiate with ${nm}`, sub: valued, ok: true },
            { id: 'bid:' + l.id, group: 'links', label: `Bid for primacy over ${nm}`, sub: '', ok: true },
            { id: 'breakaway:' + l.id, group: 'links', label: `Break away from ${nm}`, sub: 'A gambit', ok: true });
        }
        const sch = G.state.scholar || {};
        const canPledge = !(sch.exiled || sch.joinedVillage);
        const cov = G._peerLinks ? G._peerLinks('covenant') : [];
        if (cov.length && canPledge) {
          const pool = G.leaguePool ? G.leaguePool() : 0;
          out.push({ id: 'pool:2000', group: 'links', label: 'Draw 2,000 from the league granary (famine relief)', sub: `${num(pool)} kcal under no one's roof`, ok: true },
            { id: 'pool:' + Math.floor(pool), group: 'links', label: 'Draw the league granary dry', sub: `${num(pool)} kcal`, ok: pool > 0 });
        }
        // PROPOSE: the villages you have heard of and are not linked with.
        if (G.proposeLink) {
          // Linked is linkWith, the test every proposal here refuses on
          // (overlord, underling, covenant and trade alike): a village
          // already bound to Haven is offered none of them.
          const linked = id => { try { return !!(G.linkWith && G.linkWith(id)); } catch (e) { console.warn('[havenLife] linkWith', e && e.message); return false; } };
          const knows = v => !G.knowsVillage || G.knowsVillage(v);
          for (const v of (G.state.otherVillages || []).filter(x => x.id !== 'haven' && !linked(x.id) && knows(x))) {
            const op = v.opinion || 0;
            const opTxt = op >= 20 ? 'They think well of us' : op <= -20 ? 'They think poorly of us' : '';
            const nm = v.name || v.id;
            // ONE MASTER (tributeWeek.js): while Haven serves another fire, the bow shows shut, saying whom.
            let m2 = null;
            try { m2 = G.secondMasterRead ? G.secondMasterRead(v.id) : null; } catch (e) { console.warn('[havenLife] second master', e && e.message); }
            out.push({ id: 'bow:' + v.id, group: 'neighbours', label: `Bow to ${nm} (4k kcal/wk)`, sub: opTxt, ok: !m2, why: m2 ? `Haven already serves ${m2.firstName}: it cannot serve two masters.` : '' },
              { id: 'askbow:' + v.id, group: 'neighbours', label: `Ask ${nm} to bow`, sub: opTxt, ok: true });
            if (canPledge) out.push({ id: 'covenant:' + v.id, group: 'neighbours', label: `Covenant with ${nm} (league of equals)`, sub: '', ok: true },
              { id: 'trade:' + v.id, group: 'neighbours', label: `Trade league with ${nm}`, sub: '', ok: true },
              { id: 'muster:' + v.id, group: 'neighbours', label: `Muster a war party against ${nm}`, sub: 'Three days gone, blood on the ' + ((G.tableKnown && G.tableKnown()) ? 'table' : 'line'), ok: true });
            // The understanding reads allianceBlock, the rule proposeAlliance
            // refuses on: held already, no row; short of regard or the
            // feast, the row shows shut with the refusal's own words.
            let blk = null;
            try { blk = G.allianceBlock ? G.allianceBlock(v.id) : null; } catch (e) { console.warn('[havenLife] allianceBlock', e && e.message); }
            if (blk ? blk.gate !== 'allied' : !(G.isAllied && G.isAllied('haven', v.id))) out.push({ id: 'understanding:' + v.id, group: 'neighbours', label: `An understanding with ${nm}`, sub: 'A feast, 1,500 kcal. No one bows, and no tribute.', ok: blk ? blk.ok : true, why: blk && !blk.ok ? blk.why : '' });
          }
          // SOW A FEUD (roads.js): two neighbours against each other.
          if (G.feudPairs && canPledge) {
            const pol = id => { const fps = G.foreignPolities ? G.foreignPolities() : []; const p = fps.find(f => f.primary === id || (f.subs || []).indexOf(id) >= 0); return p ? p.primary : null; };
            const nmOf = id => { const v = (G.state.otherVillages || []).find(x => x.id === id); return (v && v.name) || id; };
            G.feudPairs().filter(([a, b]) => !(G.linkWith && (G.linkWith(a) || G.linkWith(b))))
              .map(([a, b]) => ({ a, b, realm: pol(a) && pol(a) === pol(b) }))
              .sort((x, y) => (y.realm ? 1 : 0) - (x.realm ? 1 : 0)).slice(0, 3)
              .forEach(pr => out.push({ id: 'feud:' + pr.a + '|' + pr.b, group: 'neighbours', label: `Set ${nmOf(pr.a)} against ${nmOf(pr.b)}${pr.realm ? ' (one realm)' : ''}`, sub: '1,500 kcal of gifts and lies', ok: true }));
          }
          // STARVING NEIGHBOURS: Haven's food for their regard.
          for (const v of (G.state.otherVillages || []).filter(x => x && !x.extinct && x.famine && knows(x))) out.push({ id: 'famine:' + v.id, group: 'neighbours', label: `Send ${v.name || v.id} 2,000 kcal`, sub: 'They are in famine', ok: true });
        }
      } catch (e) { console.warn('[havenLife] neighbours', e && e.message); }
      // THE STANDING LADDER: the feast bundle's buy-out and the capstone deeds.
      try {
        const L = G.villageLadder ? G.villageLadder() : null;
        const bundleStages = (L && L.detail && L.detail.bundleStages) || [];
        if (L && G.feastBundleBuyOut && bundleStages.indexOf(L.stage | 0) < 0) out.push({ id: 'buyout', group: 'standing', label: 'Buy out the feast bundle (8,000 kcal)', sub: 'No feast held, no guests needed', ok: true });
        if (G.ladderCapstoneReady && G.ladderCapstoneDelivered && !G.ladderCapstoneDelivered()) {
          for (const c of ((G.ladderCapstones ? G.ladderCapstones() : []) || [])) {
            let r = null;
            try { r = G.ladderCapstoneReady(c.id); } catch (e) { r = null; }
            if (r && r.ready) out.push({ id: 'capstone:' + c.id, group: 'standing', label: 'Deliver: ' + (c.label || c.id), sub: c.payment || '', ok: true });
          }
        }
      } catch (e) { console.warn('[havenLife] ladder', e && e.message); }
      // THE RELAY: the holder's log, a confrontation; the bearer's own verbs.
      try {
        const sw = G.switchboard ? G.switchboard() : null;
        if (sw && sw.holderId) {
          let hn = sw.holderId;
          try { hn = String(G.displayName(sw.holderId)).split(' ')[0]; } catch (e) { console.warn('[havenLife] relay name', e && e.message); }
          out.push({ id: 'relay:log', group: 'relay', label: 'Read the relay log', sub: `${hn} holds it: ${G.switchboardLogWords(sw)}`, ok: true });
          if (!sw.bearerHeld) out.push({ id: 'relay:confront', group: 'relay', label: `Confront ${hn}`, sub: 'About what the wires carried', ok: true });
          else {
            let lean = '';
            try { lean = G.relayLeanLabel ? 'Leaning: ' + G.relayLeanLabel() : ''; } catch (e) { console.warn('[havenLife] lean', e && e.message); }
            out.push({ id: 'relay:probe', group: 'relay', label: 'Probe the wires', sub: lean, ok: true },
              { id: 'relay:reroute:honest', group: 'relay', label: 'Reroute: honest', sub: '', ok: true },
              { id: 'relay:reroute:efficient', group: 'relay', label: 'Reroute: efficient', sub: '', ok: true },
              { id: 'relay:deepen', group: 'relay', label: 'Deepen', sub: '', ok: true },
              { id: 'relay:commune', group: 'relay', label: 'Commune', sub: 'The System turns its attention on you', ok: true });
            const has = id => !!(G.relayHas && G.relayHas(id));
            if (has('translate')) { const taught = (((G.state.scholar || {}).relay || {}).translated) || []; for (const c of ['grief', 'food', 'joy']) if (taught.indexOf(c) < 0) out.push({ id: 'relay:use:translate:' + c, group: 'relay', label: 'Translate: ' + c, sub: '', ok: true }); }
            if (has('sanctuary')) out.push({ id: 'relay:use:sanctuary', group: 'relay', label: 'Sanctuary', sub: '', ok: true });
            if (has('advocate')) { const ids = residents(G).slice(0, 3), nm = G.tellApart(ids, true); for (const id of ids) out.push({ id: 'relay:use:advocate:' + id, group: 'relay', label: 'Advocate: ' + nm[id], sub: '', ok: true }); }
            if (has('relay-sight')) out.push({ id: 'relay:use:relay-sight', group: 'relay', label: 'Relay-sight', sub: '', ok: true });
            if (has('faithful-carry')) out.push({ id: 'relay:use:faithful-carry', group: 'relay', label: 'Faithful Carry', sub: '', ok: true });
            if (has('rewrite')) out.push({ id: 'relay:use:rewrite', group: 'relay', label: 'Rewrite', sub: 'Dark: erodes grounding', ok: true });
            if (has('skim')) out.push({ id: 'relay:use:skim', group: 'relay', label: 'Skim', sub: 'Dark: erodes grounding', ok: true });
          }
        }
      } catch (e) { console.warn('[havenLife] relay', e && e.message); }
      // BACK SOMEONE (docs/TABLE.md facilitation): the villagers with the strongest claim.
      try {
        if (G.tablePreview && G.tablePreview() && G.tableFacilitate) {
          const cands = residents(G).map(id => ({ id, sc: G.villagerAscensionScore ? G.villagerAscensionScore(id) : { score: 0 } }))
            .sort((a, b) => (b.sc.score || 0) - (a.sc.score || 0)).slice(0, 3);
          const nm = G.tellApart(cands.map(c => c.id));
          // What the classic Back block said beside each (table.js
          // villagerAscensionScore notes: bold, trusted, holds the relay;
          // never the score) and that a shield already given is given
          // (tableState().facilitated, the classic "(shielded)").
          // Only what sets one apart is said (a reason all three share
          // tells you nothing), and nothing counted ("3 System abilities").
          const fac = ((G.tableState && G.tableState()) || {}).facilitated || {};
          const words = c => (c.sc.notes || []).filter(n => !/\d/.test(n));
          const shared = words(cands[0] || { sc: {} }).filter(n => cands.every(c => words(c).includes(n)));
          for (const c of cands) {
            const why = words(c).filter(n => cands.length < 2 || !shared.includes(n)).slice(0, 2).join(', ');
            const shielded = ((fac[c.id] || {}).acts || []).indexOf('shield') >= 0;
            out.push({ id: 'back:teach:' + c.id, group: 'table', label: `Back ${nm[c.id]} for the Table: teach`, sub: why ? `${why.charAt(0).toUpperCase() + why.slice(1)}. The god needs someone to build the door` : 'The god needs someone to build the door', ok: true },
              shielded ? { id: 'back:shield:' + c.id, group: 'table', label: `${nm[c.id]} is shielded`, sub: "Haven's fights spend others first", ok: false, why: "Haven's fights spend others first" }
                : { id: 'back:shield:' + c.id, group: 'table', label: `Back ${nm[c.id]} for the Table: shield`, sub: '', ok: true });
          }
        }
      } catch (e) { console.warn('[havenLife] back', e && e.message); }
      return out.concat(late);
    },
    // ---- the evening fire: one line per village (w10 2026-12-23) ----
    // Where every ask and every row of the fire lives on the evening's
    // lines: a village's own asks, its links' and its neighbourly rows and
    // the news that names it go on that village's line; the rest is
    // Haven's (stores, the fire, the Table, the titan, the show, the relay,
    // and the asks at Haven's own door). Nothing is dropped: an ask or a row
    // that names a village nobody listed opens a line for that village.
    // Pure read; opts {asks, gathers, news:[text]} lets the screen pass what
    // it already read.
    havenFireLines(opts) {
      const G = this, o = opts || {};
      const warn = (w, e) => console.warn('[havenLife] fire ' + w, e && e.message);
      let asks = o.asks, gathers = o.gathers;
      try { if (!asks) asks = G.havenAsks(); } catch (e) { warn('asks', e); asks = []; }
      try { if (!gathers) gathers = G.havenGatherings(); } catch (e) { warn('gatherings', e); gathers = []; }
      const d = day(), wk = Math.floor(d / 7);
      let links = [];
      try { links = (G.villageLinks ? G.villageLinks('haven') : []) || []; } catch (e) { warn('links', e); }
      const otherOf = l => (l.subordinate === 'haven' ? l.primary : (l.subordinate || (G._linkOther ? G._linkOther(l, 'haven') : null)));
      const linkById = {};
      for (const l of links) linkById[l.id] = l;
      const ovs = (G.state.otherVillages || []).filter(v => v && v.id !== 'haven');
      const knows = v => { try { return !G.knowsVillage || !!G.knowsVillage(v); } catch (e) { warn('knows', e); return false; } };
      const lines = {}, order = [];
      const lineFor = id => {
        if (id == null) return null;
        if (lines[id]) return lines[id];
        const v = ovs.find(x => x.id === id);
        if (!v) return null;
        lines[id] = { id, name: v.name || String(id), visited: !!v.generated, famine: !!v.famine, gathers: [], asks: [], news: [], say: [], want: [] };
        order.push(id);
        return lines[id];
      };
      for (const v of ovs) if (!v.extinct && knows(v)) lineFor(v.id);
      const LINK_KEYED = ['tribute', 'grain', 'arrears', 'forgive', 'repay', 'aidreq', 'renegotiate', 'bid', 'breakaway'];
      const VILLAGE_KEYED = ['bow', 'askbow', 'covenant', 'trade', 'muster', 'understanding', 'famine'];
      const HOME = { pour: 'stores', fetchwater: 'stores', creekdrink: 'stores', creekfill: 'stores', pool: 'stores', feast: 'stores', storage: 'stores', buyout: 'stores', respects: 'fire', markers: 'fire', shelter: 'fire', capstone: 'fire', table: 'table', back: 'table', wave: 'show', relay: 'relay' };
      const haven = { stores: [], fire: [], table: [], titan: [], show: [], relay: [] };
      for (const g of gathers || []) {
        const [k, a] = String(g.id).split(':');
        let vs = [];
        if (LINK_KEYED.indexOf(k) >= 0 && linkById[a]) vs = [otherOf(linkById[a])];
        else if (VILLAGE_KEYED.indexOf(k) >= 0) vs = [a];
        else if (k === 'feud') vs = String(a).split('|');
        const ls = vs.map(lineFor).filter(Boolean);
        if (ls.length) { for (const l of ls) l.gathers.push(g); continue; }
        const home = (g.group === 'titan' || /^titan/.test(k)) ? 'titan' : (HOME[k] || (g.group === 'table' ? 'table' : g.group === 'wave' ? 'show' : g.group === 'relay' ? 'relay' : g.group === 'links' ? 'stores' : 'fire'));
        haven[home].push(g);
      }
      // An ask belongs to the village it is about: a rival's envoy, a
      // link's demand or call, a counter-offer, a war party, raiders from a
      // neighbour. The rest come to Haven's own door.
      const askVillage = a => {
        const parts = String(a.id).split(':');
        try {
          if (a.kind === 'tribute') return parts[1];
          if (a.kind === 'link') { const l = linkById[parts[1]]; return l ? otherOf(l) : null; }
          if (a.kind === 'threat' && parts[1] === 'v') return parts[2];
          if (a.kind === 'counter') return (G.state.pendingCounter || {}).targetId || null;
          if (a.kind === 'warparty') return (G.state.pendingRaid || {}).target || null;
        } catch (e) { warn('ask village', e); }
        return null;
      };
      const havenAsks = [];
      for (const a of asks || []) { const l = lineFor(askVillage(a)); if (l) l.asks.push(a); else havenAsks.push(a); }
      // News that names a village is that village's line (the first name it says).
      const names = order.map(id => ({ id, re: new RegExp('\\b' + String(lines[id].name).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b') }));
      const havenNews = [];
      for (const t of o.news || []) {
        let best = null, at = Infinity;
        for (const n of names) { const m = n.re.exec(String(t)); if (m && m.index < at) { at = m.index; best = n.id; } }
        if (best) lines[best].news.push(String(t)); else havenNews.push(String(t));
      }
      // How each village stands, in words, and what it wants tonight.
      let allies = [];
      try { allies = ((G.mshipState ? G.mshipState() : null) || {}).allies || []; } catch (e) { warn('allies', e); }
      const courts = ((G.state.rivals || {}).courts) || {};
      const wait = ((((G.data || {}).migration || {}).rivals) || {}).answerDays || 3;
      const tword = t => (G.trustWord ? G.trustWord(t) : (t >= 70 ? 'firm' : t >= 50 ? 'steady' : t >= 30 ? 'cooling' : 'fraying'));
      const out = [];
      for (const id of order) {
        const l = lines[id], v = ovs.find(x => x.id === id);
        const link = links.find(x => x.status === 'active' && otherOf(x) === id) || null;
        let s;
        if (link) s = link.kind === 'covenant' ? 'In league' : link.kind === 'trade' ? 'Charter' : link.subordinate === 'haven' ? 'Haven bows to them' : 'Bows to Haven';
        else s = (v.opinion || 0) >= 20 ? 'Think well of Haven' : (v.opinion || 0) <= -20 ? 'Think poorly of Haven' : 'No ties';
        const ally = allies.indexOf(id) >= 0;
        if (ally) s = 'Ally · ' + s.charAt(0).toLowerCase() + s.slice(1);
        if (link) s += ', ' + tword(link.trust);
        if (!v.generated) s += ', never visited';
        l.words = s;
        l.allied = ally;
        const c = courts[id];
        if (c) {
          const left = Math.max(0, wait - (d - (c.day || d)));
          const by = (ovs.find(x => x.id === c.by) || {}).name || 'A rival';
          l.court = { by, left };
          l.want.push({ text: 'Courted', hot: true, rank: 100 });
          l.say.push({ text: `${by} is courting them. They say Haven has done little for them lately. Gifts, aid or trade could keep them; they decide in ${left} ${left === 1 ? 'day' : 'days'}.`, hot: true });
        }
        for (const a of l.asks) l.want.push({ text: a.eyebrow, hot: a.kind === 'threat' || a.kind === 'warparty', rank: 90 });
        if (v.famine) { l.want.push({ text: 'Starving', hot: true, rank: 70 }); l.say.push({ text: 'They are in famine.' }); }
        if (link && link.subordinate === 'haven' && !(link.tributePaidWeek >= wk)) {
          l.want.push({ text: 'Tribute due', rank: 60 });
          l.say.push({ text: `Haven's tribute to them is due this week (${num(link.tributeKcalPerWeek || 0)} kcal).` });
        }
        if (link && link.subordinate !== 'haven' && !(link.tendedWeek >= wk) && (+link.trust || 0) < 30) {
          l.want.push({ text: 'Wants grain', rank: 50 });
          l.say.push({ text: 'Their trust in Haven is fraying and no grain went to them this week.' });
        }
        if (link && (link.arrears || 0) > 0) l.say.push({ text: `They owe Haven ${num(link.arrears)} kcal from old tribute.` });
        if (link && (link.aidDebtKcal || 0) > 0) l.say.push({ text: `Haven owes them ${num(link.aidDebtKcal)} kcal of aid.` });
        if (l.news.length) l.want.push({ text: 'News', rank: 20 });
        if (!link && !ally) l.say.push({ text: v.generated ? 'You have sat at their fire.' : 'You know them by word only.' });
        l.want.sort((a, b) => b.rank - a.rank);
        l.top = l.want[0] || null;
        l.rank = l.top ? l.top.rank : 0;
        l.quiet = !l.want.length;
        out.push(l);
      }
      out.sort((a, b) => b.rank - a.rank);
      return { villages: out, asks: havenAsks, haven, news: havenNews };
    },
    // havenFeastCard(): the feast before it is hosted, by hostFeast's own
    // reckoning (game.js feastInvite): who comes, who stays away and why,
    // the cost against the pantry, and the time it takes (endsDay when it
    // runs past the daylight, the way p3 lost an afternoon to one tap).
    havenFeastCard() {
      const G = this;
      const inv = G.feastInvite({ guests: residents(G) });
      const plan = inv.plan || {};
      const nm = vid => (inv.statusOf && inv.statusOf[vid] && inv.statusOf[vid].name) || G.displayName(vid);
      const T = G.TIME || { TICKS_PER_PART: 128 };
      const ticks = inv.ticks || G.FEAST_TICKS || 48;
      const s = G.state.scholar || {};
      const endsDay = (G.dayPart || 0) >= 2 || Math.floor(((s.dayTicks || 0) + ticks) / T.TICKS_PER_PART) >= 2;
      return {
        ok: !!inv.ok, why: inv.why || '', cost: inv.cost || 0, have: plan.have || 0,
        come: (inv.showed || []).map(nm), stay: (inv.skipped || []).map(x => ({ name: x.name || nm(x.vid), why: x.why })),
        ticks, endsDay, timeWord: G.timeWords ? G.timeWords(ticks) : 'a couple of hours', timeText: endsDay ? 'It ends the day.' : `It takes ${G.timeWords ? G.timeWords(ticks) : 'a couple of hours'}.`,
      };
    },
    havenGatherDo(id, arg) {
      const G = this, L = this.havenLifeLog();
      const g = this.havenGatherings().find(x => x.id === id);
      if (!g) return { ok: false, why: 'not now' };
      if (g.ok === false) { if (g.why) this.say(g.why); return { ok: false, why: g.why }; }
      const k = String(id).split(':')[0];
      L.gathers[k] = (L.gathers[k] || 0) + 1;
      const [, a, b] = String(id).split(':');
      if (k === 'feast') {
        const guests = arg || residents(G);
        let r = null;
        try { r = G.hostFeast({ guests }); } catch (e) { r = { ok: false, why: 'The fire wouldn\'t light.' }; }
        if (r && !r.ok && r.why) G.say(r.why);
        return { ok: !!(r && r.ok), result: r };
      }
      if (k === 'pour') return { ok: G.pourWater().ok };
      if (k === 'fetchwater') return { ok: G.askForWater().ok };
      if (k === 'creekdrink') { const r = G.drinkCisternCreek(); return { ok: !!r, result: r }; }
      if (k === 'creekfill') { const n0 = (G.state.scholar.water || []).length; G.fillWater({ unboiled: true }); return { ok: (G.state.scholar.water || []).length > n0 }; }
      if (k === 'body') { const r = G.bodyDo(a, b, arg); return { ok: !!(r && r.ok), why: r && r.why, ui: r && r.ui, result: r }; }
      if (k === 'respects') return { ok: !!G.payGraveRespects(a) };
      if (k === 'fallen') return { ok: true, open: 'fallen' };
      if (k === 'markers') { for (const gr of G.graves()) G.examineGrave(gr.id); return { ok: true }; }
      if (k === 'shelter') { const r = G.buildShelter(); return { ok: !(r && r.ok === false), result: r }; }
      if (k === 'storage') { const r = G.startStorageBuild(); return { ok: !!(r && r.ok), result: r }; }
      if (k === 'tribute') {
        // The rest of a week answered with part (the row exists only then).
        const l = (G.hierarchyState ? G.hierarchyState() : []).find(x => x && x.id === a);
        const wk = G._week ? G._week() : 0;
        const rest = l ? Math.max(0, (l.tributeKcalPerWeek || 0) - (l.tributeWeek === wk ? (l.tributePaidKcal || 0) : 0)) : null;
        return { ok: !!G.payTribute(a, rest) };
      }
      if (k === 'grain') return { ok: !!G.tendLink(a) };
      if (k === 'back') { const r = G.tableFacilitate(a, b); return { ok: !(r && r.ok === false), result: r }; }
      if (k === 'table') { const r = G.tableOfferSeatTaker ? G.tableOfferSeatTaker() : G.tableTakeSeat(); if (r && !r.ok && r.msg) G.say(r.msg); return { ok: !(r && r.ok === false), result: r }; }
      if (k === 'titan') { const r = G.titanSelfDo(id); return { ok: !(r && r.ok === false), result: r }; }
      if (k === 'wave') { const r = G.callNextWaveEarly(); if (r && !r.ok && r.why) G.say(r.why); return { ok: !!(r && r.ok), result: r }; }
      const said = r => ({ ok: !(r == null || r === false || (r && r.ok === false)), result: r });
      if (k === 'arrears') return said(G.callInArrears(a));
      if (k === 'forgive') return said(G.forgiveArrears(a));
      if (k === 'repay') return said(G.repayAidDebt(a));
      if (k === 'aidreq') return said(G.requestAid(a, b));
      if (k === 'renegotiate') return said(G.renegotiateLink(a));
      if (k === 'bid') return said(G.bidForPrimacy(a));
      if (k === 'breakaway') return said(G.breakLink(a, 'gambit'));
      if (k === 'pool') return said(G.drawLeaguePool(parseInt(a, 10) || 0));
      if (k === 'bow') return said(G.proposeLink(a, { asSubordinate: true, tributeKcalPerWeek: 4000 }));
      if (k === 'askbow') return said(G.proposeLink(a, { asSubordinate: false, tributeKcalPerWeek: 4000 }));
      if (k === 'covenant') return said(G.proposeCovenant(a));
      if (k === 'trade') return said(G.proposeTrade(a));
      if (k === 'muster') return said(G.raidVillage(a));
      if (k === 'understanding') return said(G.proposeAlliance(a));
      if (k === 'feud') { const [x, y] = String(a).split('|'); return said(G.sowFeud(x, y)); }
      if (k === 'famine') return said(G.aidVillage(a, 2000));
      if (k === 'buyout') { const r = G.feastBundleBuyOut(); if (r && !r.ok && r.why) G.say(r.why); return said(r); }
      if (k === 'capstone') {
        const r = G.ladderDeliverCapstone(a);
        if (r && !r.ok) G.say({ 'delivered': (G.tableKnown && G.tableKnown()) ? 'A capstone is already delivered — the seat is open.' : 'A capstone is already delivered.', 'veterans-short': 'Two living wave-4 veterans must stand for the tribute.', 'no-sealed-charter': 'No sealed trade charter stands yet.', 'scale-short': 'The charter needs a national-scale polity behind it.', 'no-bundle-feast': 'No feast bundle stands yet.', 'stage-short': 'The village must hold National Standing first.', 'tribute-failed': 'The tribute did not take — the veterans still stand. Try again when two stand ready.' }[r.reason] || 'That deed is not ready yet.');
        return said(r);
      }
      if (k === 'relay') {
        const parts = String(id).split(':');
        const v = parts[1];
        if (v === 'log') return said(G.switchboardLog());
        if (v === 'confront') return said(G.confrontSwitchboard());
        if (v === 'probe') return said(G.relayProbe());
        if (v === 'reroute') return said(G.relayReroute(parts[2]));
        if (v === 'deepen') return said(G.relayDeepen());
        if (v === 'commune') return said(G.relayCommune());
        if (v === 'use') {
          const fn = { 'translate': 'relayTranslate', 'sanctuary': 'relaySanctuary', 'advocate': 'relayAdvocate', 'rewrite': 'relayRewrite', 'skim': 'relaySkim', 'relay-sight': 'relaySight', 'faithful-carry': 'relayCarry' }[parts[2]];
          if (fn && typeof G[fn] === 'function') return said(G[fn](parts[3]));
        }
      }
      return { ok: false };
    },
  };
  Object.assign(Game, methods);
})();
