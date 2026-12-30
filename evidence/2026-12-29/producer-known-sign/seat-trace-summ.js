// node summ.js <file...>: seat history (when the short list changes), Producer fights, bearer deaths, raids, end.
const fs = require('fs');
for (const f of process.argv.slice(2)) {
  let ev; try { ev = fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse); } catch (e) { console.log(f, 'NO TRACE', e.message); continue; }
  const out = []; let last = '';
  for (const e of ev) {
    if (e.t === 'seat') { const k = e.seat + ' ' + e.short.join(','); if (k !== last) { out.push(`d${e.day} seat ${k} w=${e.w}`); last = k; } }
    else if (e.t === 'w5fight') out.push(`d${e.day} FIGHT ${e.mid} ${e.outcome} ${e.opts.expedition ? 'exped' : e.opts.raid ? 'raid' : 'field'}`);
    else if (e.t === 'bearerDies') out.push(`d${e.day} BEARER DIES ${e.cause}`);
    else if (e.t === 'raid') out.push(`d${e.day} PRODUCER RAID`);
    else if (e.t === 'end') out.push(`d${e.day} END ${JSON.stringify(e.runEnd)} roster=${e.roster}`);
  }
  console.log('== ' + f.replace(/.*\/(\w+-\d+)\/trace.jsonl/, '$1') + '\n' + out.join('\n'));
}
