'use strict';
// BUILD-READ REPLIES IN THE PLAY LOOP'S TALK (ledger challenge, C2, lane long
// 2026-12-27). The play loop's talk at Haven (playloop-haven.js talkCard) is
// Game.havenTalkState / havenTalkReply (havenLife.js), the classic convoUI and
// convoTurn. The build replies of challengeOptions.js (convoBuildChoices,
// rules of kind 'convo') must be offered and taken there:
// - worn Truth Lenses: "Say that again." is offered once the talk turns to a
//   new subject, and taking it notes a doubt about the lie they told;
// - once a day with this person;
// - control: the same talk without the lenses offers no build reply.
const K = require('./lib'), T = K.reporter('playloop-build-replies');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village;
  s.insideHaven = true;
  const vid = (v.roster || []).find(id => id !== G.villagerId);
  v.trust[vid] = 10;
  G.vpOf(vid).lies = { occupation: { told: 'nurse', truth: 'chef', motive: 'shame', field: 'occupation' } };
  const built = () => G.havenTalkState(vid).choices.filter(c => /^build:/.test(c.id));
  // Talk at the fire, through the play loop's calls only, until the talk turns
  // to a new subject (the menu where build replies ride) or 6 turns pass.
  const talk = () => {
    if (G.havenTalkState(vid).active) G.havenTalkEnd(vid);
    const r = G.havenPersonDo(vid, 'talk');
    if (!r || !r.ok) return { ok: false, r };
    for (let i = 0; i < 6; i++) {
      const c = G.havenTalkState(vid).choices;
      if (c.some(x => /^ask:/.test(x.id))) return { ok: true, turns: i, ids: c.map(x => x.id) };
      const pick = c.find(x => /subject/.test(x.id)) || c.find(x => !/^(leave|silence)$/.test(x.id));
      if (!pick) break;
      G.havenTalkReply(vid, pick.id);
    }
    return { ok: true, ids: G.havenTalkState(vid).choices.map(x => x.id) };
  };

  // Control first: no lenses.
  const t0 = talk();
  T.ok('setup: the talk turns to a new subject through havenTalkReply', t0.ok && t0.ids.some(id => /^ask:/.test(id)), t0);
  T.ok('control: without the lenses, no build reply is offered', built().length === 0, t0.ids);

  // Lenses worn.
  s.equipped = Object.assign({}, s.equipped, { head: { itemId: 'truth_lenses' } });
  const t1 = talk();
  const b = built().find(c => c.id === 'build:convo_lenses');
  T.ok('lenses worn: "Say that again." is offered in the play loop\'s talk', !!b && !b.locked && /Say that again/.test(b.label), t1.ids);
  const d0 = ((G.state.codex || {}).doubts || []).filter(d => d.vid === vid && !d.resolved).length;
  const r = G.havenTalkReply(vid, 'build:convo_lenses');
  const d1 = ((G.state.codex || {}).doubts || []).filter(d => d.vid === vid && !d.resolved).length;
  const last = G.havenTalkState(vid).last.map(l => l.text).join(' / ');
  T.ok('taken: they say it again and you see the lie (a doubt is noted)', r.ok && d1 === d0 + 1 && /nurse/.test(last) && /lie/.test(last), { r, d0, d1, last });
  // The menu's label ends with what opens the reply; what you say is only the
  // words, as the original convoBuildTurn stripped "(needs ...)" from it.
  const you = G.havenTalkState(vid).last.filter(l => l.who === 'you').slice(-1)[0];
  T.ok('the menu said what opens it; what you said is only the words', /\(needs Truth Lenses\)$/.test(b.label) && !!you && you.text === '"Say that again." (through the lenses)', { label: b.label, you });
  const t2 = talk();
  T.ok('once a day with this person', !built().some(c => c.id === 'build:convo_lenses'), t2.ids);

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
