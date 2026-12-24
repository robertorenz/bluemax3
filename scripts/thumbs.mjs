#!/usr/bin/env node
/**
 * Record the hangar menu's spinning pictures: public/thumbs/<style>/<id>.webp.
 *
 *   npm run thumbs              every aircraft
 *   npm run thumbs -- b2 b52    just these
 *
 * Run it after adding or changing an aircraft. It needs Chrome or Edge; set
 * CHROME to the browser's path if it is not found.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const only = process.argv.slice(2);
const browser = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].find((p) => p && existsSync(p));
if (!browser) {
  console.error('Chrome or Edge not found. Set CHROME to its path.');
  process.exit(1);
}

let finish;
const finished = new Promise((r) => { finish = r; });
let count = 0, bytes = 0;

const server = await createServer({
  root,
  logLevel: 'error',
  server: { port: 5290, host: '127.0.0.1', hmr: false },
  plugins: [{
    name: 'thumbs',
    configureServer(s) {
      s.middlewares.use((req, res, next) => {
        const hit = /^\/__(?:thumb\/([a-z]+)\/([a-z0-9]+)|done)$/.exec(req.url ?? '');
        if (!hit || req.method !== 'POST') return next();
        const parts = [];
        req.on('data', (d) => parts.push(d));
        req.on('end', () => {
          const body = Buffer.concat(parts);
          if (hit[1]) {
            const dir = join(root, 'public', 'thumbs', hit[1]);
            mkdirSync(dir, { recursive: true });
            writeFileSync(join(dir, `${hit[2]}.webp`), body);
            count++;
            bytes += body.length;
          } else finish(body.toString());
          res.end();
        });
      });
    },
  }],
});
await server.listen();

const profile = mkdtempSync(join(tmpdir(), 'bluemax-thumbs-'));
const url = `${server.resolvedUrls.local[0]}scripts/thumbs.html?only=${only.join(',')}`;
const child = spawn(browser, [
  '--headless=new', '--remote-debugging-port=0', '--no-first-run', '--enable-gpu', '--ignore-gpu-blocklist',
  `--user-data-dir=${profile}`, url,
], { stdio: 'ignore' });
const gone = new Promise((r) => { child.on('exit', r); });
const timer = setTimeout(() => finish('Timed out after 10 minutes.'), 600000);

const problem = await Promise.race([finished, gone.then(() => 'The browser closed early.')]);
clearTimeout(timer);
child.kill();
await gone;
await server.close();
try { rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch { /* the browser may still hold a file */ }
if (problem) console.error(problem);
console.log(`${count} pictures, ${(bytes / 1e6).toFixed(1)} MB`);
process.exit(problem || !count ? 1 : 0);
