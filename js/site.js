// The site's name and its tabs. Change them here and every page follows.
export const SITE_NAME = 'Emmy’s Field Site';
export const TABS = [
  { id: 'home', label: 'Home', href: 'index.html' },
  { id: 'news', label: 'News', href: 'news.html' },
  { id: 'quizzes', label: 'Quizzes', href: 'quizzes.html' },
  { id: 'idea-1', label: 'Idea 1', href: 'idea-1.html' },
  { id: 'idea-2', label: 'Idea 2', href: 'idea-2.html' },
];

// Builds an element. Text is always inserted as plain text, never as HTML,
// so nothing a visitor types can run as code.
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === null || value === undefined || value === false) continue;
    if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else el.setAttribute(key, value === true ? '' : value);
  }
  el.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}

// "2026-12" -> "December 2026"; "2026-12-09T..." -> "December 9, 2026"
export function niceDate(value) {
  const [, y, m, d] = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(value) || [];
  if (!y) return '';
  const options = { year: 'numeric', month: 'long', timeZone: 'UTC' };
  if (d) options.day = 'numeric';
  return new Date(Date.UTC(+y, +m - 1, +(d || 1))).toLocaleDateString('en-US', options);
}

export async function loadJSON(path) {
  const res = await fetch(path, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
}

const current = document.body.dataset.tab;
document.querySelector('#top').append(
  h('a', { class: 'brand', href: 'index.html' }, SITE_NAME),
  h('nav', { 'aria-label': 'Main' }, TABS.map((t) =>
    h('a', { href: t.href, 'data-layer': t.id, 'aria-current': t.id === current ? 'page' : null }, t.label))),
);
