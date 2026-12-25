// @ontology
// system: stand-or-run
// description: Who will stand beside you and who will run, said where you choose who comes, for people you know or have seen in a fight (w15 2026-12-25).
// provides:
//   - standWord(vid) -> one line on whether they stand or run, or '' when nothing stands out or you do not know them
//   - standLean(vid) -> 'stands' | 'runs' | '' : what the fight itself will read for them (villager-agency.js fighterState)
//   - companyWords() -> [{vid, name, word}] for whoever travels with you now and has a word, those who run first
//   - noteWhoStood(fight) -> remembers, for each of yours beside you in it, whether they ran, went once hurt, or were there at the end
// rules:
//   - same_source: the words are read from the tag the fight uses, asked before any foe is known: a beast they have met before steadies somebody who is only afraid, and one at Haven's own gate frightens everybody (game.js villageEvent); this is for going out (code: standLean)
//   - known_or_seen: a temper is told only of somebody you know as well as an invitation asks; what you saw yourself is always told (code: standWord)
//   - seen_gives_way: when what they did last time is not what they are now, what they are now is said (code: standWord)
//   - no_number: a line, never a chance or a level (code: LINES)
// consumes:
//   - fighterState (villager-agency.js), partyTrustFloor (party.js), monsterNoun (game.js)
//   - state.village.trust, state.village.stoodWith
(function () {
  'use strict';
  const S = globalThis.Scattering, G = S && S.Game;
  if (!G) return;
  // Several ways to say each, so two people are not one label. Which one is
  // theirs goes by who they are, and stays theirs.
  const LINES = {
    stands: ['Does not back up from much.', 'Walks toward the noise.', 'Plants their feet and stays there.', 'Would sooner be hit than be late.', 'Steps in front without being asked.', 'Gets quiet, and gets closer.'],
    runs: ['Not one to stand in front of something with teeth.', 'Always knows where the way out is.', 'First to hear it, first to go.', 'Good company, until something growls.', 'Keeps one foot pointed at home.', 'Fine in the open, as long as there is a way back.'],
    shaken: ['Jumps at every branch lately.', 'Still looks over their shoulder.'],
    scarred: ['Has not been steady since they were hurt.', 'Still counts the marks from last time.'],
    ran: ['Ran when it was {foe}.', 'Was gone before you turned round, with {foe}.', 'Left you standing there with {foe}.'],
    hurt: ['Held against {foe} until they were bleeding, then went.', 'Went, with {foe}, but only once they were hurt.'],
    stood: ['Stood beside you against {foe}.', 'Was still there at the end, with {foe}.', 'Gave no ground to {foe}.'],
  };
  const JUMPY = ['cautious', 'withdrawn', 'guarded'];
  const say = (vid, kind, foe, not) => {
    let n = kind.length;
    for (const c of String(vid)) n = (n * 31 + c.charCodeAt(0)) % 9973;
    // Beside others, a line already said of one of them is not said again.
    const all = LINES[kind].map((_, i) => LINES[kind][(n + i) % LINES[kind].length].replace('{foe}', foe || ''));
    return all.find(l => !(not || []).includes(l)) || all[0];
  };
  const read = (vid) => { try { return G.fighterState(vid); } catch (e) { console.warn('[stand] state', e); return null; } };
  Object.assign(G, {
    standLean(vid) {
      const st = read(vid), tag = st && st.curve && st.curve.aiTag;
      return tag === 'brave' ? 'stands' : tag === 'cautious' ? 'runs' : '';
    },
    standWord(vid, not) {
      const v = this.state.village || {};
      if (!vid || vid === this.villagerId || !(v.roster || []).includes(vid)) return '';
      const lean = this.standLean(vid), saw = (v.stoodWith || {})[vid];
      if (saw && (!lean || lean === (saw.how === 'stood' ? 'stands' : 'runs'))) return say(vid, saw.how, this.standFoe(saw.foe), not);
      if (!lean) return '';
      if (!saw && ((v.trust || {})[vid] || 0) < this.partyTrustFloor()) return '';
      return say(vid, lean === 'runs' && !JUMPY.includes(this.npcTemper(vid)) ? (((this.agencyOf(vid).scars || {})[vid] || []).length ? 'scarred' : 'shaken') : lean, '', not);
    },
    companyWords() {
      const runs = x => (this.standLean(x.vid) === 'runs' ? 0 : 1);
      const said = [], word = vid => { const w = this.standWord(vid, said); if (w) said.push(w); return w; };
      return this.travelingWith().map(vid => ({ vid, name: this.displayName(vid).split(' ')[0], word: word(vid) }))
        .filter(x => x.word).sort((a, b) => runs(a) - runs(b));
    },
    // What it was, as you know it now: a name if it has one, never more.
    standFoe(foe) {
      if (foe === 'people') return 'the people who came for you';
      const n = this.monsterNoun(foe);
      return !n || n === 'something' ? 'whatever that was' : /^[A-Z]/.test(n) ? n : 'the ' + n;
    },
    noteWhoStood(f) {
      const v = this.state.village || {}, all = (f && f.fighters) || [];
      const m = all.find(x => x.kind === 'monster' && x.mdef), foe = m ? m.mdef.id : all.some(x => x.kind === 'hostile') ? 'people' : null;
      // You have to have been there to the end of it to know how they were.
      if (!foe || !all.some(x => x.kind === 'player' && !x.fled)) return;
      for (const x of all) {
        if (x.kind !== 'villager' || !(v.roster || []).includes(x.villagerId) || (!x.alive && !x.fled)) continue;
        // Somebody the fight never reached showed you nothing by still being there.
        if (!x.fled && !(x._dealt > 0) && !(x._taken > 0)) continue;
        const how = !x.fled ? 'stood' : (x._taken || 0) > 0 && (x.hp || 0) / Math.max(1, x.maxHp || 1) < 0.6 ? 'hurt' : 'ran';
        (v.stoodWith = v.stoodWith || {})[x.villagerId] = { how, foe, day: this.state.scholar.day };
      }
    },
  });
})();
