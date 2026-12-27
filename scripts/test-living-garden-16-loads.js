#!/usr/bin/env node
'use strict';
// The full run's form of godpath/test-living-garden-deed-attainment.js: 16
// starting seeds, a game load each, and all four roster sizes. Quick runs the
// short form, 8 villages from two loads (w16 2026-12-24, 2026-12-27).
Object.assign(process.env, { SEEDS: '7,42,99,1234,555,777,2026,31337,1,2,3,4,5,6,8,9', VILLAGES: '1', ROSTERS: '2,4,8,9' });
require('./godpath/test-living-garden-deed-attainment');
