import { h } from '../util.js';
import { content } from '../data.js';

export default async function topic(root, [id]) {
  const { topics, all } = await content();
  const t = topics.find(x => x.id === id) || topics[0];
  const figure = h('div', { class: 'figure' });
  const example = t.example && h('section', { class: 'card' },
    h('h2', {}, 'Worked example'), h('p', {}, t.example.q),
    h('details', {}, h('summary', {}, 'Show the solution'), h('ol', {}, t.example.steps.map(s => h('li', {}, s)))));
  root.replaceChildren(
    h('h1', {}, t.name), h('p', { class: 'muted' }, t.es),
    h('div', { class: 'actions' },
      h('a', { class: 'btn primary', href: `#/drill/topic/${t.id}` }, `Practise ${all.filter(q => q.topic === t.id).length} questions`),
      (t.links || []).map(([label, href]) => h('a', { class: 'btn', href }, label))),
    h('section', { class: 'card' }, h('h2', {}, 'The idea'), t.idea.map(p => h('p', {}, p))),
    h('section', { class: 'card' }, h('h2', {}, 'Formulas and rules'),
      h('dl', {}, t.formulas.map(([a, b]) => [h('dt', {}, a), h('dd', {}, b)]))),
    figure,
    h('section', { class: 'card' }, h('h2', {}, 'Common mistakes'), h('ul', {}, t.mistakes.map(m => h('li', {}, m)))),
    example || null,
  );
  if (t.graph) {
    try {
      const { staticGraph } = await import('../graphs/index.js');
      const svg = staticGraph(t.graph);
      if (svg) figure.append(h('section', { class: 'card' }, h('h2', {}, 'The graph'), svg));
    } catch { /* graphs not available */ }
  }
}
