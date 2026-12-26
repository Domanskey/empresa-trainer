import { h } from '../util.js';
import { content } from '../data.js';
import { staticGraph, GRAPHS, defaults } from '../graphs/index.js';

export default async function cheatsheet(root) {
  const { topics } = await content();
  let part = '2';
  const body = h('div');
  const GALLERY = {
    2: [['product'], ['shutdown'], ['longrun'], ['monopoly'], ['monopoly', { case: 'loss' }], ['monopoly', { case: 'zero' }], ['cartel'], ['lrac'], ['adas', { d: 2.5 }], ['adas', { s: -2.5 }]],
    1: [['supplydemand'], ['supplydemand', { kind: 'floor', level: 7 }], ['supplydemand', { kind: 'ceiling', level: 4 }]],
  };
  function paint() {
    const show = part === 'all' ? [2, 1] : [Number(part)];
    body.replaceChildren(...show.flatMap(p => [
      h('h2', {}, p === 2 ? '2nd parcial' : '1st parcial'),
      ...topics.filter(t => t.parcial === p).map(t => h('section', { class: 'card' }, h('h3', {}, t.name),
        h('dl', {}, t.formulas.map(([a, b]) => [h('dt', {}, a), h('dd', {}, b)])))),
      h('h3', {}, 'Graphs'),
      h('div', { class: 'pair' }, GALLERY[p].flatMap(([id, v]) => GRAPHS[id].draw({ ...defaults(id), ...v }).svgs)),
    ]));
  }
  root.replaceChildren(h('h1', {}, 'Cheat sheet'),
    h('div', { class: 'actions' },
      h('select', { 'aria-label': 'Which part', onchange: e => { part = e.target.value; paint(); } }, h('option', { value: '2' }, '2nd parcial'), h('option', { value: '1' }, '1st parcial'), h('option', { value: 'all' }, 'Both')),
      h('button', { type: 'button', class: 'btn primary', onclick: () => window.print() }, 'Print')),
    body);
  paint();
}
