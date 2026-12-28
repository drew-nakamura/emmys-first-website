import { h, loadJSON } from './site.js';
import { tag } from './cards.js';

document.querySelector('#timeline').append(...(await loadJSON('data/history.json')).map((e) =>
  h('li', {}, h('p', { class: 'year' }, e.year),
    h('div', {}, h('h2', {}, e.title), h('p', {}, e.about), h('div', { class: 'tags' }, e.divisions.map(tag))))));
