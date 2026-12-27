'use strict';
// The content gate runs to its verdict (ROADMAP known issue: it crashed with
// "spec.endsWith is not a function" on a shape nested in a shape, then on
// events.json's object top level). It may report schema drift; it must not
// crash before saying so. A nested shape is checked field by field.
const K = require('./lib'), T = K.reporter('validate-data runs');
const path = require('path');
const { spawnSync } = require('child_process');
const r = spawnSync(process.execPath, [path.join(K.ROOT, 'scripts/validate-data.js')], { encoding: 'utf8', timeout: 110000 });
const out = String(r.stdout || '') + String(r.stderr || '');
T.ok('the gate reaches its verdict (OK or a count of errors)', /CONTENT GATE: (OK|\d+ error\(s\))/.test(out), out.slice(0, 300));
T.ok('no crash on the way: no TypeError, no stack', !/TypeError|\n\s+at /.test(out), (out.match(/TypeError[^\n]*/) || [''])[0]);
// The nested-shape rule itself, on the gate's own checkType.
const src = K.readSrc('scripts/validate-data.js');
const m = src.match(/function checkType\(val, spec, where\) \{[\s\S]*?\r?\n\}\r?\n/);
const checkType = m ? new Function(m[0] + '; return checkType;')() : null;
T.ok('checkType is found in the gate', typeof checkType === 'function');
if (checkType) {
  const shape = { n: 'number', kind: ['a', 'b'] };
  T.ok('a nested shape passes when its fields do', checkType({ n: 2, kind: 'a' }, shape) === true);
  T.ok('a nested shape fails on a wrong type', checkType({ n: 'x' }, shape) === false);
  T.ok('a nested shape fails on a value outside its enum', checkType({ kind: 'c' }, shape) === false);
  T.ok('a nested shape fails when it is not an object', checkType(5, shape) === false);
}
T.done();
