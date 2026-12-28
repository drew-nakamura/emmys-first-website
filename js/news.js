import { h, loadJSON, niceDate } from './site.js';

const list = document.querySelector('#news-list');
const status = document.querySelector('#news-status');
const search = document.querySelector('#news-search');
let items = [];

function show() {
  const words = search.value.toLowerCase().trim();
  const found = items.filter((i) => `${i.title} ${i.summary} ${i.source}`.toLowerCase().includes(words));
  list.replaceChildren(...found.map((i) => h('li', { class: 'story' },
    h('p', { class: 'meta' }, `${niceDate(i.date)}, ${i.source}`),
    h('h2', {}, h('a', { href: i.link, target: '_blank', rel: 'noopener' }, i.title)),
    h('p', {}, i.summary))));
  status.textContent = found.length ? '' : `No stories match “${search.value}”. Try a shorter word.`;
}

try {
  ({ items } = await loadJSON('data/news.json'));
  search.addEventListener('input', show);
  show();
} catch {
  status.textContent = 'The news didn’t load. Check your connection and refresh the page.';
}
