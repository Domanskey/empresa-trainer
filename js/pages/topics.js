import { h } from '../util.js';
import { content } from '../data.js';

export default async function topics(root) {
  const { topics, all } = await content();
  const list = p => h('div', { class: 'grid' }, topics.filter(t => t.parcial === p).map(t =>
    h('a', { class: 'card tap', href: `#/topic/${t.id}` }, h('strong', {}, t.name),
      h('span', { class: 'muted' }, `${t.es} · ${all.filter(q => q.topic === t.id).length} questions`))));
  root.replaceChildren(h('h1', {}, 'Topics'), h('h2', {}, '2nd parcial'), list(2), h('h2', {}, '1st parcial'), list(1));
}
