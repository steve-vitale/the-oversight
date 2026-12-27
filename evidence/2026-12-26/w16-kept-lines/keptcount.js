'use strict';
// node keptcount.js <folder of harvest.js results>...: remembered lines that say nothing to come back to, counted by one fixed list.
const fs = require('fs');
const ANSWER = ["Fair enough", "I wish there was more to tell", "pretty much all of it, honestly", "That's the whole of it. Sorry", "That's everything I've got", "Thank you. I won't forget who fed me", "All right. Thank you for", "It's all right if you don't know", "Really. Even asking is more than the silence", "I wanted to ask rather than assume", "Okay. Thank you for telling me", "I'm carrying what I can carry. Sit a while", "Don't let this place change that", "You don't have to have an answer", "Okay. Yeah. I trust you", "Nothing pressing. That's rarer", "No need I can point at", "Appreciate you noticing", "Nothing I can name. Company's enough", "It helps, hearing that", "Nobody's asked me that in a while", "Thanks for saying that", "Thank you. I wanted to check", "I'm alright right now. Just good to talk"];
const TELLER = ["Their hands stop fidgeting", "The warmth you'd expect just isn't there", "You give them ", "The warmth pulls back a notch", "The moot is called. The fire", "Their whole posture softens", "You walk to the ", "You spend time tending them", "They shake their head."];
for (const dir of process.argv.slice(2)) {
  let looked = 0, kept = 0; const n = { answer: 0, teller: 0 }, by = {};
  for (const f of fs.readdirSync(dir)) if (/-7272\d\d\.json$/.test(f)) for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(dir + '/' + f, 'utf8')).S.kept || {})) {
    const [real, line] = JSON.parse(k); looked += v; if (!real) continue; kept += v;
    for (const [w, L] of [['teller', TELLER], ['answer', ANSWER]]) { const h = L.find(x => line.includes(x)); if (h) { n[w] += v; by[h] = (by[h] || 0) + v; break; } }
  }
  console.log(dir, JSON.stringify({ looked, kept, ...n }), JSON.stringify(Object.entries(by).sort((a, b) => b[1] - a[1])));
}
