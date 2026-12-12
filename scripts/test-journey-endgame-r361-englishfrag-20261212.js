// test-journey-endgame-r361-englishfrag-20261212.js — proof for the
// r361 people-check defect: fewWords is "the handful of English
// fragments a zero-English speaker might know" and the narration
// calls the picked fragment "the one English they know" — but the
// french pool held "Non, non." and the portuguese pool "Não, não.",
// native words mislabelled as English (Joel, seed 240101 day-90 NV
// sitting). Every fewWords entry must be an English fragment.
const fs = require('fs');
const path = require('path');
const data = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'foreignSpeech.json'), 'utf8'));
// Native-language negations/greetings that must never pose as English.
const NATIVE = /\b(non|não|nao|oui|sim|merci|obrigado|gracias|danke|ciao|hola|bonjour|olá|ola)\b/i;
let pass = 0, fail = 0;
for (const [lang, def] of Object.entries(data)) {
  if (!def || !Array.isArray(def.fewWords)) continue;
  for (const frag of def.fewWords) {
    if (NATIVE.test(frag)) { console.log(`FAIL ${lang}: fewWords "${frag}" is not English`); fail++; }
    else pass++;
  }
  if (!def.fewWords.length) { console.log(`FAIL ${lang}: fewWords empty`); fail++; }
}
console.log(`englishfrag proof: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
