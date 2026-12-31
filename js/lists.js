// Runs the Classes, Professors, Field schools and Research pages.
import { loadJSON } from './site.js';
import { classCard, filtered, professorCard, researchCard, schoolCard } from './cards.js';

const target = document.querySelector('#list');
const page = document.body.dataset.tab;
if (page === 'classes') {
  filtered(target, await loadJSON('data/classes.json'), classCard, [
    { name: 'At UH Hilo', keep: (c) => c.campus === 'UH Hilo' },
    { name: 'At other UH campuses', keep: (c) => c.campus !== 'UH Hilo' },
  ]);
} else if (page === 'professors') {
  filtered(target, await loadJSON('data/professors.json'), professorCard, [
    { name: 'Teaching now', keep: (p) => p.current },
    { name: 'Retired and affiliate', keep: (p) => !p.current },
  ]);
} else if (page === 'field-schools') {
  filtered(target, await loadJSON('data/field-schools.json'), schoolCard, [
    { name: 'In Hawaiʻi', keep: (s) => s.hawaii },
    { name: 'Around the world', keep: (s) => !s.hawaii },
  ]);
} else {
  filtered(target, await loadJSON('data/research.json'), researchCard, [
    { name: 'Happening now', keep: (r) => r.now },
    { name: 'Finished research', keep: (r) => !r.now },
  ]);
}
