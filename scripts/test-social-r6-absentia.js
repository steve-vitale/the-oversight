// BREAK-IT social r6 (2026-10-09): ABSENTIA WEREGILD.
// An open player case + exile via a non-moot path: playerCaseTick fires the
// moot anyway, and a weregild sentence silently drained 3000 kcal from a pack
// walking the wilds — no line, no collector. Fix: weregild transfers only
// when the accused player is present (not exiled); NPC-accused path unchanged.
// Run: node scripts/test-social-r6-absentia.js (SEED=... optional)
const fs = require('fs'); const path = require('path');
const ROOT = path.join(__dirname, '..');
function mulberry32(seed){let s=seed>>>0;const f=function(){s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};f.reset=(ns)=>{s=ns>>>0;};return f;}
const SEED = parseInt(process.env.SEED||'20261009',10);
Math.random = mulberry32(SEED);
global.fetch = (f) => Promise.resolve({ json: () => Promise.resolve(JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'))) });
global.window = global;
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const SKIP = new Set(['src/js/app.js','src/js/sprites.js','src/js/tile-scenes.js','src/js/move-anim.js','src/js/drama.js']);
[...html.matchAll(/src\/js\/[^\/\"]+\.js|src\/js\/engine\/[^\/\"]+\.js/g)].map(m=>m[0]).filter(f=>!SKIP.has(f)).forEach(f=>eval(fs.readFileSync(path.join(ROOT,f),'utf8')));
delete global.window;
const Game = globalThis.Scattering.Game;
(async()=>{ await Game.init(); Game.debugScenario('day1');
  Game.say=()=>{}; Game.sysSay=()=>{};
  const S=Game.state, me=Game.villagerId;
  const acc=(S.village.roster||[]).filter(id=>id!==me)[0];
  // REAL FOOD (2775694953, the lead's decision 2026-12-27, not Steve's words;
  // docs/OPEN-QUESTIONS.md w16): the price comes out of the food in the pack,
  // never the belly. Until then this test read the belly: 9000 -> 6000.
  const food = () => ({ name: 'Dried greens', kcalEach: 100, units: 50, spoilDay: 99, foodKind: 'plant', foodState: 'preserved', safe: true, edible: true, kg: 0.03 });
  const pack = () => (S.scholar.inventory || []).reduce((n, i) => n + (i.edible !== false && !i.bonded ? (i.kcalEach || 0) * (i.units || 0) : 0), 0);
  // PRESENT-player weregild still works (sanity)
  const c1 = Game.openPlayerCase(acc, 'theft', [], false);
  S.scholar.kcal = 9000; S.scholar.inventory.push(food());
  const pack1 = pack();
  Game.resolveCase(c1.id, 'weregild');
  const paidPresent = pack1 - pack(), bellyPresent = S.scholar.kcal;
  // EXILED-player absentia weregild must not drain
  const c2 = Game.openPlayerCase(acc, 'theft', [], false);
  Game.exilePlayer('moot');
  S.scholar.kcal = 9000; S.scholar.inventory.push(food());
  const pack2 = pack();
  Game.resolveCase(c2.id, 'weregild');
  const paidExiled = pack2 - pack(), bellyExiled = S.scholar.kcal;
  console.log('present player paid from the pack:', paidPresent, '(expect 3000), belly', bellyPresent, '(expect 9000)');
  console.log('exiled player paid from the pack in absentia:', paidExiled, '(expect 0), belly', bellyExiled, '(expect 9000)');
  const pass = paidPresent === 3000 && bellyPresent === 9000 && paidExiled === 0 && bellyExiled === 9000;
  console.log(pass ? 'PASS absentia-weregild' : 'FAIL absentia-weregild');
  process.exit(pass ? 0 : 1);
})().catch(e=>{console.error('ERR',e);process.exit(1);});
