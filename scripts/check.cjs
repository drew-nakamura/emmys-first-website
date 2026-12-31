// Opens every tab at phone and computer size, tries the quiz maker, and saves
// pictures to .preview/. Run before publishing:  node scripts/check.cjs
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..');
const out = path.join(root, '.preview');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const file = path.join(root, path.normalize(decodeURIComponent(req.url.split('?')[0])));
  fs.readFile(file, (err, data) => {
    res.writeHead(err ? 404 : 200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
});

(async () => {
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  const problems = [];
  const pages = fs.readdirSync(root).filter((f) => f.endsWith('.html'));
  await Promise.all([['phone', 390, 844], ['computer', 1280, 800]].map(async ([size, width, height]) => {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.on('pageerror', (e) => problems.push(`${size} ${page.url()}: ${e.message}`));
    page.on('response', (r) => { if (r.status() >= 400) problems.push(`${size}: missing ${r.url()}`); });
    const snap = async (name) => {
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (wide > 0) problems.push(`${size} ${name}: page scrolls sideways by ${wide}px`);
      await page.screenshot({ path: path.join(out, `${name}-${size}.png`), fullPage: true });
    };
    for (const f of pages) {
      await page.goto(base + f, { waitUntil: 'networkidle' });
      await snap(f.replace('.html', ''));
    }
    if (pages.includes('fit.html')) {
      try {
        await page.goto(`${base}fit.html`);
        for (const radio of await page.locator('input[value=linguistic], input[value="2"]').all()) await radio.check();
        await page.click('text=See my result');
        const top = await page.locator('.fit-result').innerText();
        if (top !== 'Linguistic anthropology') problems.push(`${size}: wrong fit result: ${top}`);
        await snap('fit-result');
      } catch (e) { problems.push(`${size} fit quiz: ${e.message}`); }
    }
    if (pages.includes('quizzes.html')) {
      try {
        await page.goto(`${base}quizzes.html#new`);
        await page.fill('[name=title]', 'Test quiz');
        await page.fill('[name=author]', 'Tester');
        await page.fill('.q-text', 'Pick B');
        await page.locator('.o-text').nth(0).fill('A');
        await page.locator('.o-text').nth(1).fill('<b>B</b>');
        await page.locator('.maker-option input[type=radio]').nth(1).check();
        await snap('quiz-maker');
        await page.click('text=Post quiz');
        for (const [name, pick] of [['Ana', 1], ['Ben', 0]]) {
          await page.fill('[name=name]', name);
          await page.locator('.option input').nth(pick).check();
          await page.click('text=See my score');
          await page.waitForSelector('.big-score');
          if (name === 'Ana') await page.click('text=Next person');
        }
        const scores = await page.locator('tfoot').innerText();
        if (!/1 \/ 1[\s\S]*0 \/ 1/.test(scores)) problems.push(`${size}: wrong quiz scores: ${scores}`);
        await snap('quiz-results');
      } catch (e) { problems.push(`${size} quiz test: ${e.message}`); }
    }
    await context.close();
  }));
  await browser.close();
  server.close();
  console.log(problems.length ? `PROBLEMS\n${[...new Set(problems)].join('\n')}` : 'All good. Pictures are in .preview/');
  process.exitCode = problems.length ? 1 : 0;
})();
