const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const BUDGET = {
  js: { raw: 350 * 1024, gzip: 110 * 1024 },
  css: { raw: 70 * 1024, gzip: 20 * 1024 },
};

function totals(ext) {
  const dir = path.join(process.cwd(), 'dist', 'assets');
  if (!fs.existsSync(dir)) throw new Error('dist/ não encontrado — rode npm run build antes');
  let raw = 0, gzip = 0;
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith(ext)) continue;
    const buf = fs.readFileSync(path.join(dir, f));
    raw += buf.length;
    gzip += zlib.gzipSync(buf, { level: 9 }).length;
  }
  return { raw, gzip };
}

let failed = false;
for (const [name, ext] of [['js', '.js'], ['css', '.css']]) {
  const t = totals(ext);
  const b = BUDGET[name];
  const ok = t.raw <= b.raw && t.gzip <= b.gzip;
  console.log(`${name}: ${(t.raw / 1024).toFixed(1)}kB raw / ${(t.gzip / 1024).toFixed(1)}kB gzip (limite ${b.raw / 1024}kB / ${b.gzip / 1024}kB) ${ok ? 'OK' : 'FAIL'}`);
  if (!ok) failed = true;
}
process.exit(failed ? 1 : 0);
