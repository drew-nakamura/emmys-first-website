// The building blocks shared by the division, Classes, Professors, Field schools and Research pages.
import { h, loadJSON } from './site.js';

export const divisions = await loadJSON('data/divisions.json');
const nameOf = (id) => divisions.find((d) => d.id === id)?.name ?? 'All four fields';

export const tag = (id) => (id === 'all'
  ? h('span', { class: 'tag all' }, 'All four fields')
  : h('a', { class: `tag ${id}`, href: `${id}.html` }, nameOf(id)));

const out = (href, ...text) => h('a', { href, target: '_blank', rel: 'noopener' }, ...text);

export const classCard = (c) => h('li', { class: 'card' },
  h('p', { class: 'meta' }, `${c.code}, ${c.campus}`),
  h('h3', {}, c.title),
  h('p', {}, c.about),
  h('div', { class: 'tags' }, c.divisions.map(tag)));

export const schoolCard = (s) => h('li', { class: 'card' },
  h('p', { class: 'meta' }, s.place),
  h('h3', {}, out(s.link, s.name)),
  h('p', {}, s.about),
  h('p', { class: 'when' }, s.when),
  h('div', { class: 'tags' }, s.divisions.map(tag)));

export const researchCard = (r) => h('li', { class: 'card' },
  h('p', { class: 'meta' }, `${r.when}${r.hilo ? ', UH Hilo' : ''}`),
  h('h3', {}, out(r.link, r.title)),
  h('p', {}, r.about),
  h('div', { class: 'tags' }, r.divisions.map(tag)));

export const professorCard = (p) => h('li', { class: 'card' },
  h('p', { class: 'meta' }, p.title),
  h('h3', {}, out(p.link, p.name)),
  h('p', {}, p.about),
  p.teaches && h('p', {}, h('strong', {}, 'Teaches: '), p.teaches),
  h('div', { class: 'tags' }, p.divisions.map(tag)));

export const cards = (items, card) => h('ul', { class: 'cards' }, items.map(card));

// A list with one button per division. `groups` splits it under headings.
export function filtered(target, items, card, groups = [{ keep: () => true }]) {
  const list = h('div', { 'aria-live': 'polite' });
  const buttons = [{ id: '', name: 'Show all' }, ...divisions].map((d) =>
    h('button', { type: 'button', class: `filter ${d.id}`, onclick: () => show(d.id) }, d.name));
  function show(id) {
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String((divisions[i - 1]?.id ?? '') === id)));
    const found = items.filter((i) => !id || i.divisions.includes(id) || i.divisions.includes('all'));
    list.replaceChildren(...groups.flatMap((g) => {
      const mine = found.filter(g.keep);
      return mine.length ? [g.name && h('h2', { class: 'group' }, g.name), cards(mine, card)] : [];
    }).filter(Boolean));
  }
  target.append(h('div', { class: 'filters', role: 'group', 'aria-label': 'Choose a field' }, buttons), list);
  show('');
}
