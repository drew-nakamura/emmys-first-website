// Collects new stories from the feeds in data/news-sources.json into data/news.json.
// Runs on GitHub every day (.github/workflows/publish.yml). A feed that fails is
// skipped, so a broken news source can never take the website down.
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const KEEP = 60;
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', mdash: '—', ndash: '–', hellip: '…' };
const decode = (s) => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (all, e) => {
  if (e[0] !== '#') return ENTITIES[e] ?? all;
  const code = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : Number(e.slice(1));
  return code <= 0x10ffff ? String.fromCodePoint(code) : all;
});
const clean = (s) => decode(decode(s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')).replace(/<[^>]*>/g, ' '))
  .replace(/\s+/g, ' ').trim();

export function parseFeed(xml, source) {
  return [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/g)].flatMap(([, body]) => {
    const get = (tag) => clean(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`).exec(body)?.[1] ?? '');
    const date = new Date(get('pubDate') || get('dc:date'));
    const title = get('title');
    const link = get('link');
    if (!title || !/^https?:\/\//.test(link) || Number.isNaN(+date)) return [];
    const text = get('description');
    const summary = text.length > 260 ? `${text.slice(0, 260).replace(/\s+\S*$/, '')}…` : text;
    return [{ title, link, date: date.toISOString(), source, summary }];
  });
}

export function merge(...lists) {
  const seen = new Set();
  return lists.flat()
    .filter((i) => !seen.has(i.link) && seen.add(i.link))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, KEEP);
}

async function get(url) {
  const res = await fetch(url, { headers: { 'user-agent': 'rss-reader' }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const saved = JSON.parse(await readFile('data/news.json', 'utf8')).items;
  const sources = JSON.parse(await readFile('data/news-sources.json', 'utf8'));
  // Stories already on the live site, so older ones stay after they leave the feeds.
  let live = [];
  if (process.env.LIVE_SITE) {
    try { live = (await (await get(new URL('data/news.json', process.env.LIVE_SITE))).json()).items; }
    catch (e) { console.log(`Live site: ${e.message}`); }
  }
  const fresh = [];
  for (const { name, url } of sources) {
    try {
      const items = parseFeed(await (await get(url)).text(), name);
      console.log(`${url}: ${items.length} stories`);
      if (!items.length) console.log(`::warning::No stories found in ${url}`);
      fresh.push(...items);
    } catch (e) { console.log(`::warning::${url} failed: ${e.message}`); }
  }
  await writeFile('data/news.json', `${JSON.stringify({ items: merge(fresh, saved, live) }, null, 2)}\n`);
}
