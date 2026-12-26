import { h } from '../util.js';
import { content } from '../data.js';

export default async function data(root) {
  const { current } = await content();
  const day = d => d.split('-').reverse().join('/');
  root.replaceChildren(h('h1', {}, 'Current data'),
    h('p', {}, 'Past tests ask for the latest figures.'),
    h('p', { class: 'note' }, `Check every figure again on ${day(current.reverify)}: newer releases may be out before the exam.`),
    ...current.items.map(i => h('section', { class: 'card' },
      h('h2', {}, i.name), h('p', { class: 'count' }, i.value.split(' ')[0]), h('p', {}, `${i.value} · ${i.period}`),
      h('p', { class: 'small' }, h('a', { href: i.source, target: '_blank', rel: 'noopener' }, 'Source'), ` · checked ${day(i.checked)}`),
      i.note ? h('p', { class: 'muted small' }, i.note) : '')));
}
