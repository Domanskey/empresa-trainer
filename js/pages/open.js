import { h } from '../util.js';
import { content } from '../data.js';
import { load, update } from '../storage.js';
import { GRAPHS, defaults } from '../graphs/index.js';

export function openScore(item, ticks = {}) {
  let got = 0, total = 0;
  item.parts.forEach((p, i) => p.checklist.forEach(([, pts], j) => {
    total += pts;
    if (ticks[`${i}.${j}`]) got += pts;
  }));
  return { got, total, mark: total ? got / total * 10 : 0 };
}

// exam: answers only, no model. saved/persist let the mock exam keep its own copy.
export function openItem(item, { exam = false, saved = load().open[item.id] || { answers: {}, ticks: {} }, persist } = {}) {
  const scoreLine = h('p', { class: 'verdict', role: 'status' });
  const paint = () => {
    const s = openScore(item, saved.ticks);
    scoreLine.textContent = `Score: ${s.got} / ${s.total} points = ${s.mark.toFixed(1)}/10`;
  };
  const store = () => persist ? persist(saved) : update(s => { s.open[item.id] = { ...saved, mark: openScore(item, saved.ticks).mark }; });

  const parts = item.parts.map((p, i) => {
    const area = h('textarea', { rows: 6, 'aria-label': `Your answer to part ${i + 1}`, placeholder: 'Write your answer here (draw graphs on paper)' });
    area.value = saved.answers[i] || '';
    area.addEventListener('input', () => { saved.answers[i] = area.value; store(); });
    const figure = p.graph && GRAPHS[p.graph]
      ? h('div', { class: 'pair' }, GRAPHS[p.graph].draw({ ...defaults(p.graph), ...p.values }).svgs) : '';
    return h('section', { class: 'card' },
      h('h2', {}, `${i + 1}. ${p.q}`), area,
      exam ? '' : h('details', {}, h('summary', {}, 'Reveal model answer and checklist'),
        p.model.map(m => h('p', {}, m)), figure,
        h('h3', {}, 'Tick what your answer has'),
        p.checklist.map(([text, pts], j) => {
          const box = h('input', { type: 'checkbox', checked: !!saved.ticks[`${i}.${j}`], onchange: e => { saved.ticks[`${i}.${j}`] = e.target.checked; store(); paint(); } });
          return h('label', { class: 'check' }, box, h('span', {}, `${text} (${pts})`));
        })));
  });
  paint();
  return h('div', {}, h('p', {}, item.context), parts, exam ? '' : scoreLine, h('p', { class: 'muted small' }, item.source));
}

export default async function open(root, [id]) {
  const { open: items, pack } = await content();
  const item = items.find(x => x.id === id);
  if (item) {
    root.replaceChildren(h('h1', {}, item.title), h('span', { class: 'badge warn' }, 'unverified'), openItem(item),
      h('a', { class: 'btn', href: '#/open' }, 'All open questions'));
    return;
  }
  const done = load().open;
  const list = (filter) => h('div', { class: 'grid' }, items.filter(filter).map(x => h('a', { class: 'card tap', href: `#/open/${x.id}` },
    h('strong', {}, x.title), h('span', { class: 'muted' }, done[x.id]?.mark !== undefined ? `last score ${done[x.id].mark.toFixed(1)}/10` : 'not tried'))));
  root.replaceChildren(h('h1', {}, 'Open questions'),
    h('p', {}, 'Write your answer, reveal the model, tick the marking checklist.'),
    h('section', { class: 'card' }, h('h3', {}, 'How answers are marked'),
      h('p', {}, 'Ratios: formula and result · what it measures and its optimum · the company’s situation · sector comparison.'),
      h('p', {}, 'Graphs: label both axes · mark every equilibrium · shade areas · explain cause → shift → new price and quantity.')),
    h('h2', {}, '2nd parcial'), list(x => x.parcial === 2 && !x.id.startsWith('news')),
    h('h2', {}, 'News drill'), list(x => x.id.startsWith('news')),
    h('h2', {}, '1st parcial'), list(x => x.parcial === 1),
    pack.some(q => q.original) ? '' : h('p', { class: 'muted' }, 'Original past multiple-choice questions can be added under Data → Import question pack.'));
}
