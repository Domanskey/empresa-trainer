import { h } from '../util.js';
import { load, update } from '../storage.js';
import { isMistake, priority } from '../srs.js';
import { content } from '../data.js';
import { quizSession } from '../quiz.js';

export default async function notebook(root) {
  const { all, topics } = await content();
  const cards = load().cards;
  const list = all.filter(q => isMistake(cards[q.id])).sort((a, b) => priority(cards[a.id]) - priority(cards[b.id]));
  root.replaceChildren(...[
    h('h1', {}, 'Mistake notebook'),
    h('p', {}, list.length ? 'Filled automatically. “Sure but wrong” comes first. A question leaves after you get it right twice.' : 'Nothing here yet. Wrong answers will appear automatically.'),
    list.length ? h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn primary', onclick: () => quizSession(root, list.slice(0, 20), { title: 'My mistakes', onExit: () => notebook(root) }) }, `Practise ${Math.min(20, list.length)}`)) : null,
    ...list.map(q => {
      const c = cards[q.id];
      const note = h('textarea', { rows: 2, placeholder: 'Your note: why did you miss it?', 'aria-label': 'Your note' });
      note.value = c.note || '';
      note.addEventListener('input', () => update(s => { s.cards[q.id].note = note.value; }));
      return h('section', { class: 'card' },
        h('p', { class: 'muted small' }, `${topics.find(t => t.id === q.topic)?.name} · wrong ${c.wrong}× · right ${c.right}×`, !c.lastCorrect && c.conf === 'sure' ? ' · you were sure' : ''),
        h('p', { class: 'question' }, q.question),
        h('details', {}, h('summary', {}, 'Show the answer'), h('p', { class: 'good' }, q.options[q.correct]), q.why ? h('p', {}, q.why[q.correct]) : null),
        note);
    }),
  ].filter(Boolean));
}
