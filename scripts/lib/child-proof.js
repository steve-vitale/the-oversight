'use strict';

// A child proof must finish successfully and report its own nonempty result.
// Assertion totals change as coverage changes; they are not the contract.
module.exports = function childProof(result, name) {
  if (result.error || result.signal || result.status !== 0) return false;
  const lines = String(result.stdout || '').trim().split(/\r?\n/);
  const summary = lines[lines.length - 1] || '';
  const prefix = name + ': ';
  if (!summary.startsWith(prefix)) return false;
  const counts = /^(\d+) passed, (\d+) failed$/.exec(summary.slice(prefix.length));
  return !!counts && Number(counts[1]) > 0 && Number(counts[2]) === 0;
};
