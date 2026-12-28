import { h, loadJSON } from './site.js';
import { store } from './store.js';

// Draws the uneven top edge of each soil layer.
document.querySelectorAll('.layer').forEach((layer, n) => {
  const points = Array.from({ length: 25 }, (_, i) => {
    const x = i * 50;
    const y = 16 + 9 * Math.sin(i * 0.7 + n * 2.1) + 5 * Math.sin(i * 1.9 + n);
    return `${x},${y.toFixed(1)}`;
  });
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'edge');
  svg.setAttribute('viewBox', '0 0 1200 32');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', `M0,33 L${points.join(' L')} L1200,33 Z`);
  svg.append(path);
  layer.prepend(svg);
});

loadJSON('data/news.json').then(({ items }) => {
  if (items[0]) document.querySelector('#latest-news').textContent = `Latest: ${items[0].title}`;
}).catch(() => {});

store.listQuizzes().then((quizzes) => {
  document.querySelector('#quiz-count').textContent =
    quizzes.length === 1 ? '1 quiz ready to take' : `${quizzes.length} quizzes ready to take`;
}).catch(() => {});
