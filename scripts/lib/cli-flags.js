'use strict';
// cli-flags.js (w9 2026-12-24): a long-running tool asked for --help, or
// given a flag it does not know, prints its usage and exits without running.
// `node scripts/mutation.js --help` read --help as nothing and started the
// whole mutant catalog (goals-eval.js had the same trap).
//   checkFlags(args, { values: ['--n', ...], switches: ['--strict', ...] }, usage)
//     -> null to go on, or the exit code to return (0 for --help, 2 for an
//        unknown flag or a value flag with no value).
function checkFlags(args, spec, usage) {
  const values = new Set(spec.values || []), switches = new Set(spec.switches || []);
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--help' || a === '-h') { process.stdout.write(usage.trim() + '\n'); return 0; }
    if (!/^-/.test(a)) continue;
    if (switches.has(a)) continue;
    if (values.has(a)) {
      const v = args[i + 1];
      if (v == null || /^--/.test(v)) { process.stderr.write(`${a} needs a value\n${usage.trim()}\n`); return 2; }
      i++;
      continue;
    }
    process.stderr.write(`unknown option ${a}\n${usage.trim()}\n`);
    return 2;
  }
  return null;
}
module.exports = { checkFlags };
