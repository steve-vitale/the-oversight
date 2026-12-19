/* Seasons engine core: the whole game is a sequence of decisions.
 *
 * state.decision is the one thing the player must answer now:
 *   { kind, ...context }   and   options(state) lists its legal answers.
 * act(state, optionId) validates the answer, applies it, and advances until the
 * next real decision. Anything with exactly one sensible answer is applied
 * automatically by the systems (and counted), so the player only ever sees choices.
 *
 * Systems register decision kinds:
 *   S.kinds[kind] = { options(state, d) -> [{id, label, ...}], apply(state, d, opt) }
 * apply() must either set a new state.decision or call S.core.advance(state).
 *
 * The state is plain JSON (saves are the state). No DOM here. */
(function (S) {
  'use strict';
  S.kinds = S.kinds || {};
  const VERSION = 1;

  function clone(x) { return JSON.parse(JSON.stringify(x)); }

  function say(st, text, tone) { st.feedSeq = (st.feedSeq || 0) + 1; st.feed.push({ n: st.feedSeq, day: st.day, text, tone: tone || 'plain' }); if (st.feed.length > 60) st.feed.splice(0, st.feed.length - 60); }
  function host(st, text) { st.host = text; say(st, text, 'host'); }

  function options(st) {
    const d = st.decision;
    if (!d) return [];
    const k = S.kinds[d.kind];
    if (!k) throw new Error('No decision kind registered: ' + d.kind);
    return k.options(st, d) || [];
  }

  // Apply one answer. Returns a NEW state (the input is never mutated), so the
  // caller can keep history, undo in tests, and compare states.
  function act(state, optionId) {
    const st = clone(state);
    const d = st.decision;
    if (!d) throw new Error('No decision pending');
    const opts = options(st);
    const opt = opts.find(o => o.id === optionId);
    if (!opt) throw new Error('Illegal answer "' + optionId + '" to ' + d.kind + '; legal: ' + opts.map(o => o.id).join(', '));
    if (opt.disabled) throw new Error('Answer "' + optionId + '" is unavailable: ' + opt.disabled);
    st.telemetry.taps++;
    if (opts.filter(o => !o.disabled).length < 2) st.telemetry.forced++;
    st.telemetry.byKind[d.kind] = (st.telemetry.byKind[d.kind] || 0) + 1;
    st.decision = null;
    S.kinds[d.kind].apply(st, d, opt);
    let guard = 0;
    while (!st.decision && !st.over) {
      if (++guard > 200) throw new Error('advance loop did not reach a decision (after ' + d.kind + ')');
      for (const h of S.hooks || []) { h(st); if (st.decision || st.over) break; }
      if (st.decision || st.over) break;
      S.core.advance(st);
    }
    return st;
  }

  // The flow: the systems own what happens next. advance() is called whenever
  // no decision is pending, and must make progress (set a decision, end the run,
  // or move the clock).
  function advance(st) {
    const step = S.flow && S.flow[st.phase];
    if (!step) throw new Error('No flow step for phase ' + st.phase);
    step(st);
  }

  function serialize(st) { return JSON.stringify({ v: VERSION, state: st }); }
  function deserialize(text) {
    const o = JSON.parse(text);
    if (!o || o.v !== VERSION || !o.state) throw new Error('Save is from another version (' + (o && o.v) + '); start a new Season.');
    return o.state;
  }

  S.core = { VERSION, clone, say, host, options, act, advance, serialize, deserialize };
})(typeof module !== 'undefined' ? (module.exports = globalThis.Seasons = globalThis.Seasons || {}) : (globalThis.Seasons = globalThis.Seasons || {}));
