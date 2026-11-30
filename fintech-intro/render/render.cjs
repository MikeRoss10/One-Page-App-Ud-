// Usage: node render.js <variant A|B> <out.mp4> [dpr=2] [fps=30]   |   node render.js <variant> --stills t1,t2,...
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');

(async () => {
  const [variant = 'A', out = 'out.mp4', a3 = '2', a4 = '30'] = process.argv.slice(2);
  const stills = out === '--stills' ? a3.split(',').map(Number) : null;
  const dpr = stills ? 1 : +a3, fps = +a4, total = 27;
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: dpr });
  const url = 'file://' + path.join(__dirname, 'index.html') + `?v=${variant}&dpr=${dpr}`;
  await page.goto(url);
  await page.evaluate(() => window.ready);
  const canvas = await page.$('canvas');

  if (stills) {
    for (const t of stills) {
      await page.evaluate(t => window.render(t), t);
      await canvas.screenshot({ path: path.join(__dirname, `still_${variant}_${t}.jpg`), type: 'jpeg', quality: 80 });
    }
    await browser.close(); return;
  }

  const W = 1080 * dpr, H = 1920 * dpr;
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-s', `${W}x${H}`, out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const N = Math.round(total * fps);
  const t0 = Date.now();
  for (let i = 0; i < N; i++) {
    await page.evaluate(t => window.render(t), i / fps);
    const buf = await canvas.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 90 === 0) console.log(`${variant}: frame ${i}/${N}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
  console.log('done', out);
})();
