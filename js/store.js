// Where quizzes and results are kept.
//
// RIGHT NOW: only in this browser, on this device (localStorage), so friends on
// other devices can't see each other's quizzes or scores.
// LATER: replace the functions below with a shared database (see CLAUDE.md,
// "Sharing between friends"). They are async already, so quizzes.js can stay as is.
import { loadJSON } from './site.js';

const read = (key) => {
  try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; }
};
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const QUIZZES = 'fieldsite.quizzes';
const RESULTS = 'fieldsite.results';

export const store = {
  shared: false,

  async listQuizzes() {
    const starters = await loadJSON('data/quizzes.json');
    return [...read(QUIZZES).map((q) => ({ ...q, mine: true })), ...starters];
  },
  async addQuiz(quiz) {
    const saved = { ...quiz, id: crypto.randomUUID() };
    write(QUIZZES, [saved, ...read(QUIZZES)]);
    return saved;
  },
  async deleteQuiz(id) {
    write(QUIZZES, read(QUIZZES).filter((q) => q.id !== id));
    write(RESULTS, read(RESULTS).filter((r) => r.quizId !== id));
  },
  // A result is { quizId, name, answers: [chosen option number per question] }.
  async listResults(quizId) {
    return read(RESULTS).filter((r) => r.quizId === quizId);
  },
  // One result per person per quiz: taking it again replaces the old one.
  async saveResult(result) {
    const same = (r) => r.quizId === result.quizId && r.name.toLowerCase() === result.name.toLowerCase();
    write(RESULTS, [...read(RESULTS).filter((r) => !same(r)), result]);
  },
};
