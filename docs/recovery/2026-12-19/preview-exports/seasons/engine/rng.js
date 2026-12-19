/* Seasons engine: seeded randomness that lives inside the save.
 * Every random draw in the engine goes through these functions and advances
 * state.rng, so the same seed and the same decisions always give the same run,
 * and a save resumes exactly. Never call Math.random in engine code. */
(function (S) {
  'use strict';

  // mulberry32: small, fast, good enough for a game, and its whole state is one uint32.
  function next(st) {
    let t = (st.rng = (st.rng + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  // Seeds may be numbers or text (daily seeds are dates, shared seeds are codes).
  function seedFrom(x) {
    if (typeof x === 'number' && isFinite(x)) return x >>> 0;
    const str = String(x);
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }

  const rng = {
    seedFrom,
    next,
    // integer in [lo, hi]
    int(st, lo, hi) { return lo + Math.floor(next(st) * (hi - lo + 1)); },
    chance(st, p) { return next(st) < p; },
    pick(st, arr) { return arr.length ? arr[Math.floor(next(st) * arr.length)] : undefined; },
    // weighted pick: items [{w, ...}] or a weight function
    weighted(st, arr, wf) {
      const w = arr.map(x => Math.max(0, wf ? wf(x) : x.w));
      const tot = w.reduce((a, b) => a + b, 0);
      if (tot <= 0) return arr[0];
      let r = next(st) * tot;
      for (let i = 0; i < arr.length; i++) { r -= w[i]; if (r < 0) return arr[i]; }
      return arr[arr.length - 1];
    },
    // k distinct items, order random
    sample(st, arr, k) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next(st) * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
      return a.slice(0, Math.max(0, k));
    },
    range(st, pair) { return Array.isArray(pair) ? rng.int(st, pair[0], pair[1]) : pair; },
  };

  S.rng = rng;
})(typeof module !== 'undefined' ? (module.exports = globalThis.Seasons = globalThis.Seasons || {}) : (globalThis.Seasons = globalThis.Seasons || {}));
