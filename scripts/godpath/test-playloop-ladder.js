'use strict';
// THE PLAY LOOP CLIMBS THE PRESENTATION LADDER (ledger C2, presentation;
// DECISIONS.md 2026-10-03, Steve: "Start simple, but it would be cool if as
// you progress, the game graphics and interface keep getting better and
// better."). The classic map's palette climbed from earthy to rich by
// Game.presentationStage() (tile-scenes.js); the play loop's painted land did
// not. It now does through presentation.js presentationTint:
// - at stage 0 the scene is byte for byte what it was (control: no tint);
// - at stage 4 the land is richer: more saturated, the same hue;
// - the sky, the fire and a creature are not repainted;
// - the stage is earned the ladder's way (Codex depth AND days), never days alone.
const K = require('./lib'), T = K.reporter('playloop-ladder');
const fs = require('fs'), path = require('path'), vm = require('vm');

const hsl = (hex) => {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return { h: 0, s: 0, l };
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) / 6 : mx === g ? ((b - r) / d + 2) / 6 : ((r - g) / d + 4) / 6;
  return { h, s, l };
};
const hills = (svg) => (svg.match(/<path d="M0 [^"]*" fill="(#[0-9A-Fa-f]{6})"/g) || []).map(x => x.slice(-8, -1));
const sat = (svg) => { const c = hills(svg).map(hsl); return c.reduce((t, x) => t + x.s, 0) / (c.length || 1); };

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 1228) });
  K.newRun(G);
  const s = G.state.scholar;
  const had = [globalThis.document, globalThis.window];
  try {
    globalThis.document = globalThis.document || {}; globalThis.window = globalThis.window || globalThis;
    vm.runInThisContext(fs.readFileSync(path.join(K.ROOT || path.resolve(__dirname, '..', '..'), 'src', 'js', 'playloop.js'), 'utf8'), { filename: 'playloop.js' });
    const PL = globalThis.Scattering.PlayLoop;
    const scene = (kind, part, opts) => PL.sceneSVG(kind, part, 4, 6, opts || {});
    const untinted = (fn) => { const t = G.presentationTint; G.presentationTint = undefined; try { return fn(); } finally { G.presentationTint = t; } };

    T.section('stage 0 is the scene as it was');
    G.debugPresentationStage = 0;
    for (const kind of ['meadow', 'grove', 'haven', 'ruin', 'wetland', 'arena']) {
      T.ok(`${kind}: stage 0 draws byte for byte the untinted scene`, scene(kind, 1) === untinted(() => scene(kind, 1)));
    }
    T.ok('presentationTint at stage 0 hands its paint back unchanged', G.presentationTint('<g fill="#7E8A52"/>') === '<g fill="#7E8A52"/>');

    T.section('stage 4 is richer, the same land');
    G.debugPresentationStage = 4;
    const flat = untinted(() => scene('meadow', 1)), rich = scene('meadow', 1);
    T.ok('control: without the tint stage 4 changes nothing', flat === untinted(() => scene('meadow', 1)) && sat(flat) > 0);
    T.ok('the land is more saturated at stage 4', sat(rich) > sat(flat) * 1.2, JSON.stringify({ flat: sat(flat), rich: sat(rich) }));
    const a = hills(flat).map(hsl), b = hills(rich).map(hsl);
    T.ok('each hill keeps its hue and its lightness', a.length === 3 && a.every((x, i) => Math.abs(x.h - b[i].h) < 0.02 && Math.abs(x.l - b[i].l) < 0.02), JSON.stringify({ a, b }));
    const grad = (svg) => (svg.match(/stop-color="#[0-9A-Fa-f]{6}"/g) || []).join();
    T.ok('the sky is not repainted', grad(flat) === grad(rich) && grad(rich).length > 0);
    const fire = scene('meadow', 3, { fire: 200 });
    T.ok('nor the fire', /fill="#FFC861"/.test(fire) && /fill="#F5A524" opacity="0.2"/.test(fire));
    G.debugPresentationStage = 2;
    const mid = scene('meadow', 1);
    T.ok('stage 2 lies between', sat(mid) > sat(flat) && sat(mid) < sat(rich), JSON.stringify({ flat: sat(flat), mid: sat(mid), rich: sat(rich) }));
    delete G.debugPresentationStage;

    T.section('the stage is earned, not timed');
    for (const k of Object.keys(G.state.codex || {})) if (G.state.codex[k] && typeof G.state.codex[k] === 'object') G.state.codex[k] = {};
    G.state.presentation = { maxStage: 0 };
    s.day = 200;
    const timed = scene('meadow', 1);
    T.ok('days alone leave the scene as it was', G.presentationStage() === 0 && timed === untinted(() => scene('meadow', 1)), G.presentationStage());
    const plants = G.data.plants.slice(0, 12).map(p => p.id);
    for (const id of plants) G.state.codex.plants[id] = { level: 4 };
    T.ok('setup: Codex depth and days earn stage 4', G.presentationStage() === 4, JSON.stringify(G.presentationInfo()));
    T.ok('an earned stage paints the land richer', sat(scene('meadow', 1)) > sat(timed) * 1.2);
    G.state.codex.plants = {};
    T.ok('and it is never taken back', G.presentationStage() === 4 && sat(scene('meadow', 1)) > sat(timed) * 1.2);
  } finally { if (had[0] === undefined) delete globalThis.document; else globalThis.document = had[0]; if (had[1] === undefined) delete globalThis.window; else globalThis.window = had[1]; }
  T.done();
})();
