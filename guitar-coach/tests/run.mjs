// Runs one of the test pages (audio.html, sync.html, smoke.html) in headless Chrome and waits until the page says DONE.
// Used for tests that need real time (OfflineAudioContext renders on its own thread, so a fixed virtual-time budget is not enough).
//   node --experimental-websocket tests/run.mjs http://127.0.0.1:8932/tests/audio.html [timeout seconds] [chrome path]
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const url = process.argv[2], timeout = (+process.argv[3] || 90) * 1000;
const chrome = process.argv[4] || process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if (!url) { console.error('usage: node --experimental-websocket tests/run.mjs URL [seconds] [chrome]'); process.exit(2); }
const dir = mkdtempSync(join(tmpdir(), 'gc-test-'));
const p = spawn(chrome, ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-first-run', '--window-size=1300,1000', '--remote-debugging-port=0', `--user-data-dir=${dir}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const kill = () => { try { p.kill('SIGKILL'); } catch (e) { /* gone */ } };
process.on('exit', kill);
const wsUrl = await new Promise((res, rej) => {
  let buf = '';
  p.stderr.on('data', (d) => { buf += d; const m = buf.match(/ws:\/\/[^\s]+/); if (m) res(m[0]); });
  setTimeout(() => rej(new Error('Chrome did not start')), 20000);
});
const ws = new WebSocket(wsUrl);
await new Promise((r) => { ws.onopen = r; });
let id = 0; const waiting = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); } };
const send = (method, params = {}, sessionId) => new Promise((r) => { const i = ++id; waiting.set(i, r); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
const { result: { targetId } } = await send('Target.createTarget', { url });
const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
const t0 = Date.now(); let text = '';
while (Date.now() - t0 < timeout) {
  await new Promise((r) => setTimeout(r, 500));
  const r = await send('Runtime.evaluate', { expression: "(document.getElementById('out')||{}).textContent||''", returnByValue: true }, sessionId);
  text = (r.result && r.result.result && r.result.result.value) || '';
  if (text.includes('DONE')) break;
}
console.log(text.replace(/\nDONE$/, ''));
const bad = !text.includes('DONE') || /^FAIL/m.test(text);
if (!text.includes('DONE')) console.log('TIMEOUT: the page did not finish');
kill();
process.exit(bad ? 1 : 0);
