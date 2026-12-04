const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');
const { spawn } = require('child_process');
const path = require('path');

function fetchText(url) {
  return new Promise((resolve, reject) => {
    http.get(url, res => {
      let b = ''; res.on('data', d => b += d); res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: b }));
    }).on('error', reject);
  });
}

async function waitForServer(url, attempts = 30, delay = 100) {
  let lastErr;
  for (let i = 0; i < attempts; i++) {
    try { return await fetchText(url); } catch (e) { lastErr = e; await new Promise(r => setTimeout(r, delay)); }
  }
  throw lastErr;
}

test('server serves React app shell', async () => {
  const cwd = path.join(__dirname, '..', '..');
  const port = 3100 + Math.floor(Math.random() * 500);
  const p = spawn(process.execPath, ['scripts/server.cjs'], { cwd, env: { ...process.env, PORT: String(port), NO_OPEN: '1' }, stdio: 'ignore' });
  try {
    const html = await waitForServer(`http://localhost:${port}/`);
    assert.equal(html.status, 200);
    assert.ok(html.body.includes('id="root"'), 'missing root');
    const isDist = html.body.includes('/assets/');
    if (isDist) {
      const assetMatch = html.body.match(/\/assets\/[^"']+\.js/);
      assert.ok(assetMatch, 'missing dist js asset');
      const js = await fetchText(`http://localhost:${port}${assetMatch[0]}`);
      assert.equal(js.status, 200);
      assert.match(String(js.headers['content-type'] || ''), /javascript/i);
    } else {
      assert.ok(html.body.includes('/src/main.tsx'), 'missing react entry');
      const css = await fetchText(`http://localhost:${port}/src/styles/main.css`);
      assert.equal(css.status, 200);
      assert.match(String(css.headers['content-type'] || ''), /css/i);
    }
    const missing = await fetchText(`http://localhost:${port}/nope-file-404`);
    if (isDist) {
      assert.ok([200, 404].includes(missing.status));
      if (missing.status === 200) assert.ok(missing.body.includes('id="root"'));
    } else {
      assert.equal(missing.status, 404);
    }
  } finally {
    p.kill();
  }
});
