// node analyze.js <outdir>: per seed and root, the Producer fights, the deaths, raids, headliners.
const fs = require('fs'), path = require('path'), O = process.argv[2];
const rd = d => { try { return fs.readFileSync(path.join(O, d, 'trace.jsonl'), 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse); } catch (e) { return null; } };
const short = p => p ? `${p.name || p.id}${p.id === undefined ? '' : ''} hp${p.hp}${p.dead ? ' DEAD' : ''} a${p.armor} w${p.weapon} h${p.hunger == null ? '?' : Math.round(p.hunger)}${p.food ? ' f' + p.food : ''}${p.sick ? ' sick' : ''}` : '?';
for (const s of [27505, 27550, 27559, 27562]) for (const r of ['BASE', 'KNOWN']) {
  const ev = rd(r + '-' + s); console.log(`\n===== ${s} ${r} ${ev ? ev.length + ' events' : 'NO TRACE'}`); if (!ev) continue;
  let lastEx = {};
  for (const e of ev) {
    if (e.t === 'exped') { lastEx[e.vid] = e; continue; }
    if (e.t === 'w5fight') {
      const dead = e.after.filter(p => p.dead || p.hp <= 0);
      const ex = lastEx[e.vid];
      const sg = e.ex && e.ex.sign && e.ex.sign.length ? e.ex.sign.map(x => (x.known ? 'K:' : 'F:') + x.kind + '@d' + x.day).join(',') : 'none';
      console.log(`d${e.day} FIGHT ${e.mid} ${e.outcome} r${e.rounds} ${e.opts.expedition ? 'exped' : e.opts.raid ? 'raid' : e.opts.cornered ? 'cornered' : 'field'} lead=${short(e.before[0])} allies=[${e.before.slice(1).map(short).join('; ')}] joined=${e.allies.length}` +
        ` | target sign ${sg} oldAim ${ex ? JSON.stringify(ex.oldAim) : '-'} exStart d${ex ? ex.day : '-'}` + (dead.length ? ` | DIED ${dead.map(p => p.name).join(', ')}` : ''));
    }
    if (e.t === 'death' && e.vid) console.log(`d${e.day} death ${e.name || e.vid} cause=${e.cause}${e.isBearer ? ' BEARER' : ''}`);
    if (e.t === 'bearerDies') console.log(`d${e.day} BEARER DIES ${e.cause} ${short(e.who)}`);
    if (e.t === 'raid') console.log(`d${e.day} PRODUCER RAID den ${e.den.key} ${e.den.mid} w${e.den.w} @${e.den.x},${e.den.y} raiders ${e.raiders.map(x => x.id + 'w' + x.w).join(',')} since d${e.s.since}`);
    if (e.t === 'hl') console.log(`d${e.day} headliners ${e.h.map(h => h.mid + 'w' + h.w + ':' + h.status + (h.by ? ' by ' + h.by : '') + ' cast d' + h.spawnDay + ' dl d' + h.deadline).join(' | ')}`);
    if (e.t === 'end') console.log(`d${e.day} END over=${e.over} roster=${e.roster}`);
  }
}
