import { h } from './site.js';
import { store } from './store.js';

const view = document.querySelector('#view');
const go = (hash) => { location.hash = hash; };
const score = (quiz, answers) => quiz.questions.filter((q, i) => q.answer === answers[i]).length;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const back = () => h('p', {}, h('a', { href: '#' }, 'All quizzes'));

function listView(quizzes) {
  return [
    h('div', { class: 'title-row' }, h('h1', {}, 'Quizzes'),
      h('a', { class: 'button', href: '#new' }, 'Make a quiz')),
    h('ul', { class: 'quiz-list' }, h('li', {},
      h('div', {}, h('h2', {}, 'Which anthropology are you?'),
        h('p', { class: 'meta' }, 'New to anthropology? See which of the four divisions suits you, and which classes to try first.')),
      h('div', { class: 'actions' }, h('a', { class: 'button', href: 'fit.html' }, 'Take quiz')))),
    h('h2', { class: 'group' }, 'Test your knowledge'),
    !store.shared && h('p', { class: 'note' },
      'These quizzes and their scores are saved on this device only for now. Friends can take turns here, but can’t see them on their own phones yet.'),
    h('ul', { class: 'quiz-list' }, quizzes.map((q) => h('li', {},
      h('div', {}, h('h2', {}, q.title),
        h('p', { class: 'meta' }, `${plural(q.questions.length, 'question')}, made by ${q.author}`)),
      h('div', { class: 'actions' },
        h('a', { class: 'button', href: `#take/${q.id}` }, 'Take quiz'),
        h('a', { class: 'button quiet', href: `#results/${q.id}` }, 'Compare results'),
        q.mine && h('button', { class: 'button quiet', onclick: async () => {
          if (!confirm(`Delete “${q.title}” and its results? This can’t be undone.`)) return;
          await store.deleteQuiz(q.id);
          render();
        } }, 'Delete'))))),
  ];
}

function takeView(quiz) {
  const form = h('form', { onsubmit: async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    await store.saveResult({
      quizId: quiz.id,
      name: data.get('name').trim(),
      answers: quiz.questions.map((_, i) => Number(data.get(`q${i}`))),
    });
    go(`results/${quiz.id}/${encodeURIComponent(data.get('name').trim())}`);
  } },
    h('label', { class: 'field' }, 'Your first name or nickname',
      h('input', { name: 'name', required: true, maxlength: 24, pattern: '.*\\S.*', autocomplete: 'off' })),
    quiz.questions.map((q, i) => h('fieldset', {},
      h('legend', {}, `${i + 1}. ${q.question}`),
      q.options.map((o, n) => h('label', { class: 'option' },
        h('input', { type: 'radio', name: `q${i}`, value: n, required: true }), h('span', {}, o))))),
    h('button', { class: 'button' }, 'See my score'));
  return [back(), h('h1', {}, quiz.title), form];
}

async function resultsView(quiz, name) {
  const results = (await store.listResults(quiz.id))
    .sort((a, b) => score(quiz, b.answers) - score(quiz, a.answers));
  const mine = results.find((r) => r.name === name);
  const total = quiz.questions.length;
  return [
    back(),
    h('h1', {}, quiz.title),
    mine && h('p', { class: 'big-score' }, `${mine.name}, you got ${score(quiz, mine.answers)} out of ${total}`),
    results.length
      ? h('div', { class: 'table-wrap', tabindex: 0, role: 'region', 'aria-label': 'Everyone’s results' }, h('table', {},
        h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Question'),
          results.map((r) => h('th', { scope: 'col' }, r.name)))),
        h('tbody', {}, quiz.questions.map((q, i) => h('tr', {},
          h('th', { scope: 'row' }, q.question, h('span', { class: 'answer' }, `Answer: ${q.options[q.answer]}`)),
          results.map((r) => r.answers[i] === q.answer
            ? h('td', { class: 'right' }, 'Right')
            : h('td', { class: 'wrong' }, 'Said ', q.options[r.answers[i]]))))),
        h('tfoot', {}, h('tr', {}, h('th', { scope: 'row' }, 'Score'),
          results.map((r) => h('td', {}, `${score(quiz, r.answers)} / ${total}`))))))
      : h('p', {}, 'Nobody has taken this quiz yet. Be the first.'),
    h('p', {}, h('a', { class: 'button', href: `#take/${quiz.id}` }, results.length ? 'Next person’s turn' : 'Take quiz')),
  ];
}

function newView() {
  const questions = h('div', {});
  let made = 0;
  const addQuestion = () => {
    const id = made++;
    const box = h('fieldset', { class: 'maker' },
      h('legend', {}, 'Question'),
      h('label', { class: 'field' }, 'Ask something',
        h('input', { class: 'q-text', required: true, maxlength: 200 })),
      h('p', { class: 'hint' }, 'Fill in 2 to 4 answers and mark the right one.'),
      [0, 1, 2, 3].map((n) => h('div', { class: 'maker-option' },
        h('input', { type: 'radio', name: `right${id}`, value: n, checked: n === 0, 'aria-label': `Answer ${n + 1} is right` }),
        h('input', { class: 'o-text', maxlength: 120, required: n < 2, placeholder: `Answer ${n + 1}`, 'aria-label': `Answer ${n + 1}` }))),
      h('button', { type: 'button', class: 'button quiet', onclick: () => { if (questions.children.length > 1) box.remove(); } }, 'Remove question'));
    questions.append(box);
    return box;
  };
  addQuestion();
  const error = h('p', { class: 'error', role: 'alert' });
  const field = (label, name, max) => h('label', { class: 'field' }, label,
    h('input', { name, required: true, maxlength: max, pattern: '.*\\S.*', autocomplete: 'off' }));
  const form = h('form', { onsubmit: async (e) => {
    e.preventDefault();
    error.textContent = '';
    const parsed = [];
    for (const [i, box] of [...questions.children].entries()) {
      const texts = [...box.querySelectorAll('.o-text')].map((o) => o.value.trim());
      const right = Number(box.querySelector('input[type=radio]:checked').value);
      const question = box.querySelector('.q-text').value.trim();
      const options = texts.filter(Boolean);
      if (!question || options.length < 2 || !texts[right]) {
        error.textContent = `Question ${i + 1} needs a question, at least 2 answers, and the right answer marked on one you filled in.`;
        return;
      }
      parsed.push({ question, options, answer: texts.slice(0, right).filter(Boolean).length });
    }
    const data = new FormData(form);
    try {
      const quiz = await store.addQuiz({ title: data.get('title').trim(), author: data.get('author').trim(), questions: parsed });
      go(`take/${quiz.id}`);
    } catch {
      error.textContent = 'The quiz didn’t save. This browser may be blocking storage, which happens in private windows.';
    }
  } },
    field('Quiz title', 'title', 80), field('Your first name or nickname', 'author', 24), questions, error,
    h('div', { class: 'actions' },
      h('button', { type: 'button', class: 'button quiet', onclick: () => addQuestion().querySelector('.q-text').focus() }, 'Add another question'),
      h('button', { class: 'button' }, 'Post quiz')));
  return [back(), h('h1', {}, 'Make a quiz'), form];
}

async function render() {
  try {
    const [page, id, name] = location.hash.slice(1).split('/');
    const quizzes = await store.listQuizzes();
    const quiz = quizzes.find((q) => q.id === id);
    let content;
    if (page === 'new') content = newView();
    else if (page === 'take' && quiz) content = takeView(quiz);
    else if (page === 'results' && quiz) content = await resultsView(quiz, name && decodeURIComponent(name));
    else content = listView(quizzes);
    view.replaceChildren(...content.filter(Boolean));
    window.scrollTo(0, 0);
  } catch {
    view.replaceChildren(h('p', {}, 'The quizzes didn’t load. Check your connection and refresh the page.'));
  }
}
window.addEventListener('hashchange', render);
render();
