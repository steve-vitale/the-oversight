// --require: defines globalThis.__lg writing JSON lines to $SCALE_LOG (diagnostic only).
const fs = require('fs');
globalThis.__lg = (o) => { try { fs.appendFileSync(process.env.SCALE_LOG, JSON.stringify(o) + '\n'); } catch (e) { console.warn('[lg]', e.message); } };
