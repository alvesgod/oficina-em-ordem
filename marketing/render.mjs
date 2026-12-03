// Uso: node render.mjs reels/arquivo.html segundos saida.mp4 [--preview t1,t2,...]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
const [, , page, secs, out, flag, list] = process.argv;
const FPS = 30, port = 8765;
const server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
tab.on('pageerror', e => console.error('page error:', e.message));
await tab.goto(`http://127.0.0.1:${port}/${page}`);
await tab.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
await tab.evaluate(() => document.fonts.ready);
try {
  if (flag === '--preview') {
    for (const t of list.split(',').map(Number)) { await tab.evaluate(t => window.renderFrame(t), t); await tab.screenshot({ path: `${out}-${t}.png` }); }
  } else {
    const dir = `/tmp/frames-${Date.now()}`; mkdirSync(dir);
    const total = Math.round(Number(secs) * FPS);
    for (let i = 0; i < total; i++) {
      await tab.evaluate(t => window.renderFrame(t), i / FPS);
      await tab.screenshot({ path: `${dir}/${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 });
    }
    await new Promise((res, rej) => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', `${dir}/%05d.jpg`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', out], { stdio: 'inherit' }).on('exit', c => c ? rej(new Error('ffmpeg ' + c)) : res()));
    rmSync(dir, { recursive: true });
  }
} finally { await browser.close(); server.kill(); }
