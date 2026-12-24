#!/usr/bin/env node
'use strict';
// Two kinds of fight from test-fight-loops-agree.js, so that a drift between
// the phone's fight loop and the sims' shows on every quick run. The full list
// runs them all.
process.argv.push('--scene', 'beast,betrayal');
require('./test-fight-loops-agree');
