// Shows club events from data/club-events.json and hides each one after its day has passed.
// An event is { "date": "2027-02-10", "time": "5 PM", "title": "", "place": "", "about": "" }.
import { h, loadJSON, niceDate } from './site.js';

const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Pacific/Honolulu' });
const events = (await loadJSON('data/club-events.json'))
  .filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
document.querySelector('#no-events').hidden = events.length > 0;
document.querySelector('#events').append(...events.map((e) => h('li', { class: 'card' },
  h('p', { class: 'meta' }, [niceDate(e.date), e.time].filter(Boolean).join(', ')),
  h('h3', {}, e.title), e.about && h('p', {}, e.about), e.place && h('p', { class: 'when' }, e.place))));
