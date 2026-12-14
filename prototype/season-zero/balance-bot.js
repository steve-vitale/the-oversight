// Headless balance bot for the Season Zero prototype.
// Usage: node prototype/season-zero/balance-bot.js <runs> [smart|dumb]
// Plays whole runs through the page's own click handler; writes nothing.
const fs = require('fs'), path = require('path');
const dir = __dirname;
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const js = html.split('<script>')[1].split('</script>')[0];
const dataJs = fs.readFileSync(path.join(dir, 'data.js'), 'utf8');
const RUNS = +process.argv[2] || 50, STYLE = process.argv[3] || 'smart';
let listener = null; const el = () => ({innerHTML:'', classList:{add(){},remove(){},toggle(){}}, offsetWidth:0, dataset:{}});
const els = {};
global.window = {}; global.localStorage = {getItem:()=>null, setItem(){}};
global.document = {querySelector:s => els[s] || (els[s] = el()), querySelectorAll:() => [], addEventListener:(t, f) => { listener = f; }};
eval(dataJs); eval(js);
const T = window.SZ_TEST;
let CLICKS = 0, FIGHTCLICKS = 0, DEC = 0;
const click = ds => { CLICKS++; if (ds.act || ds.ab) FIGHTCLICKS++; if (ds.card || ds.pick != null || ds.opt != null || ds.eat || ds.sponsor || ds.stat) DEC++; return listener0(ds); };
const listener0 = ds => listener({target:{closest:() => ({dataset:ds})}});
const results = [];
for (let r = 0; r < RUNS; r++) {
  click({new:'1'}); document.querySelector('#view').innerHTML = ''; // title renders picks
  // force title render to populate picks
  click({tab:'run'});
  click({start:String(r % 3)});
  let guard = 0;
  while (guard++ < 4000) {
    const S = T.state(); if (!S || S.over) break;
    const P = S.pending[0];
    if (S.fight) {
      const F = S.fight, I = F.intent, need = I && I.dmg ? I.dmg[1] : 0;
      if (S.ascended && !F.asc && (F.boss || F.hp > 40)) { click({act:'god'}); continue; }
      const abil = S.abilities.map(h => T.ABIL[h.id]).filter(a => S.fuel >= (T.SLOT[a.slot] || T.SLOT.wildcard).cost);
      const heal = abil.find(a => a.slot === 'sustain'), nuke = abil.find(a => a.slot === 'nuke' || a.slot === 'wildcard'), stun = abil.find(a => a.slot === 'control'), slip = abil.find(a => a.slot === 'mobility');
      if (STYLE === 'dumb') { click({act:'strike'}); continue; }
      if (!F.boss && S.hp < 18 && S.hp <= need) { click({act:'flee'}); continue; }
      if (S.hp < 30 && heal) { click({ab:heal.id}); continue; }
      if (I.type === 'big') { if (stun && S.fuel >= 2) { click({ab:stun.id}); continue; } if (slip) { click({ab:slip.id}); continue; } click({act: need >= S.hp * 0.35 ? (T.knows(F.mon) ? 'dodge' : 'guard') : 'strike'}); continue; }
      if (nuke && (F.boss || S.fuel > 2)) { click({ab:nuke.id}); continue; }
      click({act:'strike'}); continue;
    }
    if (P) {
      if (P.kind === 'draft') { if (!P.opts) { /* render builds opts */ click({tab:'run'}); } const o = (P.opts || []).findIndex(x => x.type === 'new' && S.abilities.length < 6); click(o >= 0 ? {pick:String(o)} : (P.opts||[]).some(x=>x.type==='up') ? {pick:String(P.opts.findIndex(x=>x.type==='up'))} : {skip:'1'}); continue; }
      if (P.kind === 'levelup') { click({stat: S.stats.end < S.stats.str ? 'end' : 'str'}); continue; }
      if (P.kind === 'class') { click({tab:'run'}); click({ok:'1'}); continue; }
      if (P.kind === 'ascend') { click({asc:'1'}); continue; }
      if (P.kind === 'sponsor') { click({sponsor:'0'}); continue; }
      if (P.kind === 'box') { click({box: S.stores < 8 ? 'meals' : 'draft'}); continue; }
      if (P.kind === 'night') { const need = T.alive().length + 1; const spare = S.stores - need - 4; P.extra = Math.max(0, Math.min(spare, T.fuelMax() - S.fuel)); click({eat:'1'}); continue; }
      if (P.kind === 'choice') { const i = P.opts.findIndex(o => o.ok !== false); click({opt:String(Math.max(0, i))}); continue; }
    }
    // board: pick a card
    const cards = S.cards; let best = 0, bs = -1e9;
    const need = T.alive().length + 1;
    cards.forEach((c, i) => { let sc = c.xp; if (c.food) sc += (c.food[0] + c.food[1]) * (S.stores < need * 2 ? 3 : 1); if (c.kind === 'hunt') sc += S.stores < need * 2 ? 14 : 4; if (c.mon) sc -= c.mon.wave * (S.hp < 40 ? 12 : 3); if (c.kind === 'rest') sc = S.hp < T.hpMax() * 0.45 ? 99 : -5; if (c.kind === 'stranger') sc += S.stores > 6 ? 10 : 0; sc += Math.random() * 3; if (sc > bs) { bs = sc; best = i; } });
    click({card:String(best)});
  }
  const S = T.state();
  results.push({won: S.over && S.over.kind === 'won', seat: S.over && S.over.seat, day: S.day, lvl: S.lvl, alive: T.alive().length, dead: S.deaths.length, asc: !!S.ascended, cls: S.cls && S.cls.name, bodies: S.bodies.length, kills:S.kills, why: S.over ? S.over.text.slice(0, 60) : 'STUCK ' + (S.pending[0] && S.pending[0].kind) + ' fight=' + !!S.fight});
}
const n = results.length, c = f => results.filter(f).length;
const seats = {}; results.forEach(x => { const k = x.won ? x.seat : 'LOST'; seats[k] = (seats[k] || 0) + 1; });
console.log("taps/run", Math.round(CLICKS/n), "fight taps/run", Math.round(FIGHTCLICKS/n), "choice taps/run", Math.round(DEC/n));
console.log(STYLE, "runs", n, 'won', c(x => x.won), 'seats', JSON.stringify(seats));
console.log('ascended', c(x => x.asc), 'classed', c(x => x.cls), 'avg level', (results.reduce((s, x) => s + x.lvl, 0) / n).toFixed(1), 'avg alive', (results.reduce((s, x) => s + x.alive, 0) / n).toFixed(1), 'avg dead', (results.reduce((s, x) => s + x.dead, 0) / n).toFixed(1), 'avg bodies', (results.reduce((s, x) => s + x.bodies, 0) / n).toFixed(2));
const losses = results.filter(x => !x.won); const ld = {}; losses.forEach(x => { const k = 'd' + x.day; ld[k] = (ld[k] || 0) + 1; }); console.log('loss days', JSON.stringify(ld));
losses.slice(0, 5).forEach(x => console.log('  ', x.why));
