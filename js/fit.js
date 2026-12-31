// The "Which anthropology are you?" quiz, listed first on the Quizzes tab. Nothing anyone answers is saved or sent anywhere.
import { h, loadJSON } from './site.js';
import { cards, classCard, divisions } from './cards.js';

const view = document.querySelector('#view');
const [{ picks, statements }, classes] = await Promise.all([loadJSON('data/fit.json'), loadJSON('data/classes.json')]);
const LEVELS = [['Yes, that’s me', 2], ['Sort of', 1], ['Not really', 0]];

const choice = (name, value, text) => h('label', { class: 'option' },
  h('input', { type: 'radio', name, value, required: true }), h('span', {}, text));

function ask() {
  const form = h('form', { onsubmit: (e) => { e.preventDefault(); result(new FormData(form)); } },
    h('h2', { class: 'group' }, 'Which one would you pick?'),
    picks.map((p, i) => h('fieldset', {}, h('legend', {}, `${i + 1}. ${p.question}`),
      p.options.map((o) => choice(`p${i}`, o.division, o.text)))),
    h('h2', { class: 'group' }, 'Does this sound like you?'),
    statements.map((s, i) => h('fieldset', {}, h('legend', {}, `${picks.length + i + 1}. ${s}`),
      LEVELS.map(([text, points]) => choice(`s${i}`, points, text)))),
    h('button', { class: 'button' }, 'See my result'));
  view.replaceChildren(
    h('p', {}, h('a', { href: 'quizzes.html' }, 'All quizzes')),
    h('h1', {}, 'Which anthropology are you?'),
    h('p', { class: 'lead' }, 'New to anthropology? Answer these to see which division sounds most like you and which classes to try first. There are no wrong answers, and nothing you pick is saved.'),
    form);
  scrollTo(0, 0);
}

function result(data) {
  const points = statements.reduce((sum, _, i) => sum + Number(data.get(`s${i}`)), 0) / (statements.length * 2);
  const ranked = divisions.map((d) => ({ ...d, picks: picks.filter((_, i) => data.get(`p${i}`) === d.id).length }))
    .sort((a, b) => b.picks - a.picks);
  const top = ranked.filter((d) => d.picks === ranked[0].picks);
  const fit = points >= 0.7 ? 'Anthropology looks like a strong fit for you.'
    : points >= 0.4 ? 'Anthropology could be a good fit. One intro class is a great way to find out.'
      : 'Anthropology may not be your main thing, but one class could still surprise you.';
  const starters = classes.filter((c) => c.starter && c.campus === 'UH Hilo'
    && (c.divisions.includes('all') || c.divisions.some((x) => top.some((t) => t.id === x))));
  view.replaceChildren(
    h('p', {}, h('a', { href: 'quizzes.html' }, 'All quizzes')),
    h('p', { class: 'meta' }, 'Your result'),
    h('h1', { class: 'fit-result', tabindex: -1 }, top.length > 1 ? `${top.map((d) => d.name).join(' + ')}` : top[0].title),
    h('p', { class: 'lead' }, fit),
    h('p', { class: 'lead' }, top.length > 1 ? 'You’re split between more than one division, which is normal. Anthropologists often mix them.' : top[0].definition),
    h('h2', { class: 'group' }, 'How you picked'),
    h('ul', { class: 'bars' }, ranked.map((d) => h('li', {},
      h('a', { href: `${d.id}.html` }, d.name),
      h('span', { class: 'track' }, h('span', { class: `fill ${d.id}`, style: `width:${(d.picks / picks.length) * 100}%` })),
      h('span', {}, `${d.picks} of ${picks.length}`)))),
    h('h2', { class: 'group' }, 'UH Hilo classes to try first'),
    cards(starters, classCard),
    h('p', { class: 'meta' }, 'This quiz is just for fun and ideas. An anthropology advisor can help you plan for real.'),
    h('button', { class: 'button quiet', onclick: ask }, 'Take it again'));
  scrollTo(0, 0);
  view.querySelector('h1').focus();
}
ask();
