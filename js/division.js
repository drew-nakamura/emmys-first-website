// Runs the four division pages. Everything comes from the files in data/.
import { h, loadJSON } from './site.js';
import { cards, classCard, divisions, professorCard, researchCard, schoolCard } from './cards.js';

const id = document.body.dataset.division;
const d = divisions.find((x) => x.id === id);
const [classes, professors, schools, research] = await Promise.all(
  ['classes', 'professors', 'field-schools', 'research'].map((f) => loadJSON(`data/${f}.json`)));
const mine = (list) => list.filter((i) => i.divisions.includes(id));
const section = (title, items, card, href, more) => items.length > 0 && h('section', {},
  h('h2', { class: 'group' }, title), cards(items, card), h('p', {}, h('a', { href }, more)));

document.querySelector('#view').append(
  h('div', { class: `place ${id}` }, h('img', { src: d.art, alt: '' }),
    h('div', { class: 'place-text' }, h('p', { class: 'kicker' }, d.place),
      h('h1', {}, d.title), h('p', { class: 'definition' }, d.definition))),
  h('div', { class: 'page' },
    h('section', {}, h('h2', { class: 'group' }, 'Questions it asks'),
      h('ul', { class: 'asks' }, d.questions.map((q) => h('li', {}, q)))),
    h('section', {}, h('h2', { class: 'group' }, 'Branches inside it'),
      h('dl', { class: 'branches' }, d.branches.map((b) => h('div', {}, h('dt', {}, b.name), h('dd', {}, b.about))))),
    section('Classes at UH Hilo', mine(classes).filter((c) => c.campus === 'UH Hilo'), classCard, 'classes.html', 'See classes at every UH campus'),
    section('Professors', mine(professors), professorCard, 'professors.html', 'See all professors'),
    section('Research', mine(research), researchCard, 'research.html', 'See all research'),
    section('Field schools', mine(schools), schoolCard, 'field-schools.html', 'See all field schools'),
    h('section', {}, h('h2', { class: 'group' }, 'The other fields'),
      h('div', { class: 'tags' }, divisions.filter((x) => x.id !== id).map((x) =>
        h('a', { class: `tag ${x.id}`, href: `${x.id}.html` }, x.name))))),
);
