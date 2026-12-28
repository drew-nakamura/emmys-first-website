// Makes one picture per look in .preview/vibes/.  Run:  node vibes/preview.cjs
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..');
const out = path.join(root, '.preview', 'vibes');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer((req, res) => fs.readFile(path.join(root, path.normalize(req.url)), (e, d) => {
  res.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(req.url)] || 'application/octet-stream' }); res.end(d);
}));
(async () => {
  fs.mkdirSync(out, { recursive: true });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  await Promise.all(['dig-site', ...fs.readdirSync(__dirname).filter((f) => f.endsWith('.css')).map((f) => f.slice(0, -4))].map(async (vibe) => {
    const shot = async (file, width, height) => {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
      await page.goto(base + file, { waitUntil: 'networkidle' });
      if (vibe !== 'dig-site') await page.addStyleTag({ url: `${base}vibes/${vibe}.css` });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForLoadState('networkidle');
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (wide > 0) console.log(`${vibe} ${file} at ${width}: scrolls sideways by ${wide}px`);
      const img = (await page.screenshot()).toString('base64');
      await page.close();
      return `<img src="data:image/png;base64,${img}" width="${width}" height="${height}">`;
    };
    const shots = [await shot('index.html', 1200, 1150), await shot('index.html', 390, 1150), await shot('linguistic.html', 390, 1150)];
    const page = await browser.newPage({ viewport: { width: 2100, height: 1230 } });
    await page.setContent(`<body style="margin:0;padding:40px;box-sizing:border-box;display:flex;gap:20px;background:#8a8f94">${shots.join('')}</body>`);
    await page.screenshot({ path: path.join(out, `${vibe}.png`) });
  }));
  await browser.close();
  server.close();
})();
