import { h, shuffle } from '../util.js';
import { load } from '../storage.js';
import { priority, isMistake } from '../srs.js';
import { quizSession } from '../quiz.js';
import { content } from '../data.js';

// Most urgent first; random inside the same priority.
export function pickQuestions(pool, cards, n, now = Date.now()) {
  return shuffle(pool)
    .map(q => [priority(cards[q.id], now), q])
    .sort((a, b) => a[0] - b[0])
    .slice(0, n)
    .map(x => x[1]);
}

export default async function drill(root, [mode, arg]) {
  const { topics, all } = await content();
  const state = load();
  const back = () => { location.hash === '#/drill' ? drill(root, []) : (location.hash = '#/drill'); };
  const start = (pool, title, n = 15) => quizSession(root, shuffle(pickQuestions(pool, state.cards, n)), { title, onExit: back });
  const mistakes = all.filter(q => isMistake(state.cards[q.id]));

  if (mode === 'topic') {
    const t = topics.find(x => x.id === arg);
    if (t) return start(all.filter(q => q.topic === arg), t.name);
  }
  if (mode === 'mistakes' && mistakes.length) return start(mistakes, 'My mistakes');

  let parcial = '2', source = 'all';
  const n = h('select', { 'aria-label': 'Number of questions' }, [10, 15, 20, 40].map(v => h('option', { value: v, selected: v === 15 }, v + ' questions')));
  const sel = h('select', { 'aria-label': 'Which part', onchange: e => { parcial = e.target.value; list(); } },
    h('option', { value: '2' }, '2nd parcial'), h('option', { value: '1' }, '1st parcial'), h('option', { value: 'all' }, 'Whole course'));
  const hasPack = all.some(q => q.original);
  const src = h('select', { 'aria-label': 'Source', onchange: e => { source = e.target.value; list(); } },
    h('option', { value: 'all' }, 'All questions'), h('option', { value: 'original' }, 'Imported past papers only'), h('option', { value: 'new' }, 'Site questions only'));
  const holder = h('div');

  function pool() {
    return all.filter(q => (parcial === 'all' || String(q.parcial) === parcial)
      && (source === 'all' || (source === 'original') === !!q.original));
  }
  function list() {
    const p = pool();
    const due = p.filter(q => priority(state.cards[q.id]) <= 2).length;
    holder.replaceChildren(
      h('div', { class: 'actions' },
        h('button', { class: 'btn primary', type: 'button', disabled: !p.length, onclick: () => start(p, 'Random mix', Number(n.value)) }, `Random mix (${p.length})`),
        h('button', { class: 'btn', type: 'button', disabled: !mistakes.length, onclick: () => start(mistakes, 'My mistakes', Number(n.value)) }, `My mistakes (${mistakes.length})`),
      ),
      h('p', { class: 'muted' }, `${due} due for review. Questions you got wrong while sure come first.`),
      h('div', { class: 'grid' }, topics.filter(t => parcial === 'all' || String(t.parcial) === parcial).map(t => {
        const qs = p.filter(q => q.topic === t.id);
        return h('button', { class: 'card tap', type: 'button', disabled: !qs.length, onclick: () => start(qs, t.name, Number(n.value)) },
          h('strong', {}, t.name), h('span', { class: 'muted' }, `${qs.length} questions`));
      })),
    );
  }
  list();
  root.replaceChildren(
    h('h1', {}, 'Test drill'),
    h('p', {}, 'Exam rules: 4 options, one correct, wrong = −1/3, blank = 0. A blind guess is worth 0 on average; after ruling out one option it is worth +0.11.'),
    h('div', { class: 'actions' }, sel, n, hasPack ? src : null),
    holder,
  );
}
