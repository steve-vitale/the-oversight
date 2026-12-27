#!/usr/bin/env node
'use strict';
// The full run's form of godpath/test-one-person-army-deed-attainment.js: 16
// starting seeds, a game load each. Quick runs the short form, 16 villages
// from two loads (w16 2026-12-27).
Object.assign(process.env, { SEEDS: '7,42,99,1234,555,777,2026,31337,1,2,3,4,5,6,8,9', VILLAGES: '1' });
require('./godpath/test-one-person-army-deed-attainment');
