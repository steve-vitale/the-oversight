// maybe-gz.js — read a retained evidence file that may have been gzipped
// in place (same name + .gz, e.g. the live merge's raw sim output,
// f1871449bf / 63d2385897). Plain file first, then <name>.gz; a missing
// file throws as fs.readFileSync would (never a silent empty read).
'use strict';
const fs = require('fs');
const zlib = require('zlib');

function readText(p) {
  if (fs.existsSync(p)) return fs.readFileSync(p, 'utf8');
  if (fs.existsSync(p + '.gz')) return zlib.gunzipSync(fs.readFileSync(p + '.gz')).toString('utf8');
  return fs.readFileSync(p, 'utf8'); // throws ENOENT naming the plain path
}
// A file is there when its plain name or its .gz is.
function exists(p) { return fs.existsSync(p) || fs.existsSync(p + '.gz'); }
function readJson(p) { return JSON.parse(readText(p)); }
// The plain name of a file in dir ending with suffix (or suffix + '.gz').
function findPlain(dir, suffix) {
  const f = fs.readdirSync(dir).find(x => x.endsWith(suffix) || x.endsWith(suffix + '.gz'));
  return f ? require('path').join(dir, f.replace(/\.gz$/, '')) : null;
}
module.exports = { readText, readJson, findPlain, exists };
