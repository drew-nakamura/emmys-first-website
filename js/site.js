// The site's name and its menu. Change them here and every page follows.
// An entry with `items` opens a small list; the others are plain links.
export const SITE_NAME = 'UH Hilo Anthropology Guide';
export const TABS = [
  { id: 'home', label: 'Home', href: 'index.html' },
  { label: 'About anthropology', items: [
    { id: 'biological', label: 'Biological', href: 'biological.html' },
    { id: 'linguistic', label: 'Linguistic', href: 'linguistic.html' },
    { id: 'cultural', label: 'Cultural', href: 'cultural.html' },
    { id: 'archaeology', label: 'Archaeology', href: 'archaeology.html' },
    { id: 'history', label: 'History of anthropology', href: 'history.html' },
  ] },
  { label: 'For students', items: [
    { id: 'classes', label: 'Classes', href: 'classes.html' },
    { id: 'professors', label: 'Professors', href: 'professors.html' },
    { id: 'field-schools', label: 'Field schools', href: 'field-schools.html' },
    { id: 'club', label: 'Club', href: 'club.html' },
  ] },
  { label: 'Research & news', items: [
    { id: 'research', label: 'Research', href: 'research.html' },
    { id: 'news', label: 'News', href: 'news.html' },
  ] },
  { id: 'quizzes', label: 'Quizzes', href: 'quizzes.html' },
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

const current = document.body.dataset.division || document.body.dataset.tab;
const main = document.querySelector('main');
main.id ||= 'main';
const link = (t) => h('a', { href: t.href, 'aria-current': t.id === current ? 'page' : null }, t.label);
const groups = [];
const closeGroups = (except) => groups.forEach((g) => { if (g !== except) g.firstChild.setAttribute('aria-expanded', 'false'); });
function group(t, n) {
  const here = t.items.some((i) => i.id === current);
  const button = h('button', { type: 'button', class: here ? 'here' : null, 'aria-expanded': 'false', 'aria-controls': `group${n}`,
    onclick: () => { closeGroups(box); button.setAttribute('aria-expanded', String(button.getAttribute('aria-expanded') !== 'true')); } }, t.label);
  const box = h('div', { class: 'nav-group' }, button,
    h('ul', { id: `group${n}` }, t.items.map((i) => h('li', {}, link(i)))));
  groups.push(box);
  return box;
}
const nav = h('nav', { id: 'nav', 'aria-label': 'Main' }, TABS.map((t, n) => (t.items ? group(t, n) : link(t))));
document.addEventListener('click', (e) => closeGroups(e.target.closest('.nav-group')));
document.addEventListener('focusin', (e) => closeGroups(e.target.closest('.nav-group')));
document.addEventListener('keydown', (e) => {
  const open = e.key === 'Escape' && nav.querySelector('[aria-expanded=true]');
  if (open) { closeGroups(); open.focus(); }
});
const menu = h('button', { type: 'button', class: 'menu-toggle', 'aria-expanded': 'false', 'aria-controls': 'nav',
  onclick: () => menu.setAttribute('aria-expanded', String(nav.classList.toggle('open'))) }, 'Menu ☰');
document.querySelector('#top').append(
  h('a', { class: 'skip', href: `#${main.id}`, onclick: (e) => { e.preventDefault(); main.tabIndex = -1; main.focus(); } }, 'Skip to the page'),
  h('div', { class: 'bar' },
    h('a', { class: 'brand', href: 'index.html' }, h('img', { src: 'art/icon.svg', alt: '' }),
      h('span', {}, 'UH Hilo Anthropology', h('small', {}, 'Student guide'))),
    menu, nav));
document.body.append(h('footer', { class: 'bedrock' },
  h('p', {}, h('strong', {}, SITE_NAME), 'Made by a UH Hilo student. Not an official University of Hawaiʻi website.'),
  h('a', { href: '#top', onclick: (e) => { e.preventDefault(); scrollTo(0, 0); } }, 'Back to the top ↑')));
