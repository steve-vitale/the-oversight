#!/usr/bin/env node
// Proof for scripts/analyze-landing-r375-roster.js (r375 Q6-roster).
// Broken controls: synthetic unexplained departure MUST flag;
// synthetic silent removal MUST flag; voiced removal must pass;
// death removal needs no departure line.
'use strict';
const { analyzeCensus } = require('./analyze-landing-r375-roster');

let pass = 0, fail = 0;
function check(label, cond) {
  if (cond) { pass++; console.log('PASS ' + label); }
  else { fail++; console.log('FAIL ' + label); }
}
function census(ra) { return { seed: 1, rosterAccounting: ra }; }
const base = {
  initialRoster: [{ id: 'a', name: 'Hazel' }, { id: 'b', name: 'Omar' }, { id: 'c', name: 'Yara' }],
  finalRoster: [{ id: 'c', name: 'Yara' }],
  removalLog: [],
  departureLines: [],
};

// 1. Broken control: both gone, no removal log -> unexplained 2.
let a = analyzeCensus(census(base));
check('unexplained departure flags (2)', a.unexplained.length === 2);

// 2. Broken control: logged exile, no naming line -> silent 1.
a = analyzeCensus(census({ ...base,
  finalRoster: [{ id: 'b', name: 'Omar' }, { id: 'c', name: 'Yara' }],
  removalLog: [{ day: 12, vid: 'a', name: 'Hazel', how: 'exiled', wasOnRoster: true, linesDuring: [] }],
}));
check('silent removal flags (1), unexplained 0', a.silent.length === 1 && a.unexplained.length === 0);

// 3. Voiced exile: naming departure line same day -> pass.
a = analyzeCensus(census({ ...base,
  finalRoster: [{ id: 'b', name: 'Omar' }, { id: 'c', name: 'Yara' }],
  removalLog: [{ day: 12, vid: 'a', name: 'Hazel', how: 'exiled', wasOnRoster: true, linesDuring: [] }],
  departureLines: [{ day: 12, line: 'Hazel is exiled. "Take what you can carry and go."' }],
}));
check('voiced removal passes', a.silent.length === 0 && a.unexplained.length === 0);

// 4. Naming line on the WRONG day does not voice it.
a = analyzeCensus(census({ ...base,
  finalRoster: [{ id: 'b', name: 'Omar' }, { id: 'c', name: 'Yara' }],
  removalLog: [{ day: 12, vid: 'a', name: 'Hazel', how: 'exiled', wasOnRoster: true, linesDuring: [] }],
  departureLines: [{ day: 11, line: 'Hazel is exiled.' }],
}));
check('wrong-day line still silent', a.silent.length === 1);

// 5. Line naming someone else does not voice it.
a = analyzeCensus(census({ ...base,
  finalRoster: [{ id: 'c', name: 'Yara' }],
  removalLog: [
    { day: 12, vid: 'a', name: 'Hazel', how: 'exiled', wasOnRoster: true, linesDuring: [] },
    { day: 12, vid: 'b', name: 'Omar', how: 'exiled', wasOnRoster: true, linesDuring: [] },
  ],
  departureLines: [{ day: 12, line: 'Omar is exiled.' }],
}));
check('other-name line voices only Omar', a.silent.length === 1 && a.silent[0].name === 'Hazel');

// 6. Death removal needs no departure line; arrivals counted.
a = analyzeCensus(census({ ...base,
  finalRoster: [{ id: 'c', name: 'Yara' }, { id: 'd', name: 'New' }],
  removalLog: [
    { day: 5, vid: 'a', name: 'Hazel', how: 'killed', wasOnRoster: true, linesDuring: [] },
    { day: 6, vid: 'b', name: 'Omar', how: 'ambushed', wasOnRoster: true, linesDuring: [] },
  ],
}));
check('deaths not silent, arrival counted', a.silent.length === 0 && a.arrivals.length === 1 && a.unexplained.length === 0);

// 7. Naming line during the removal call voices it.
a = analyzeCensus(census({ ...base,
  finalRoster: [{ id: 'b', name: 'Omar' }, { id: 'c', name: 'Yara' }],
  removalLog: [{ day: 9, vid: 'a', name: 'Hazel', how: 'fled', wasOnRoster: true,
    linesDuring: ['Hazel doesn\'t answer. They just... back away.'] }],
}));
check('linesDuring naming voices', a.silent.length === 0);

console.log(fail === 0 ? `PROOF PASS (${pass}/${pass})` : `PROOF FAIL (${fail} failed)`);
process.exit(fail === 0 ? 0 : 1);
