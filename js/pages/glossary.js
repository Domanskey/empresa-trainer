import { h, shuffle } from '../util.js';
import { load, update } from '../storage.js';
import { review, priority } from '../srs.js';
import { content } from '../data.js';

export default async function glossary(root) {
  const { glossary: terms } = await content();
  const view = h('div');
  function list() {
    const rows = h('tbody');
    const paint = q => rows.replaceChildren(...terms.filter(t => (t[0] + ' ' + t[1]).toLowerCase().includes(q.toLowerCase()))
      .map(([en, es, def]) => h('tr', {}, h('td', {}, h('strong', {}, en), h('div', { class: 'muted small' }, def)), h('td', { lang: 'es' }, es))));
    view.replaceChildren(h('input', { type: 'text', placeholder: 'Search English or Spanish', 'aria-label': 'Search', oninput: e => paint(e.target.value) }),
      h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'English'), h('th', {}, 'Español'))), rows)));
    paint('');
  }
  function cards(reverse) {
    const saved = load().cards;
    const queue = shuffle(terms).sort((a, b) => priority(saved['g:' + a[0]]) - priority(saved['g:' + b[0]])).slice(0, 20);
    let i = 0;
    const next = () => {
      if (i >= queue.length) return view.replaceChildren(h('p', {}, 'Round finished.'), h('button', { type: 'button', class: 'btn primary', onclick: () => cards(reverse) }, 'Another round'));
      const [en, es, def] = queue[i];
      let flipped = false;
      const grade = ok => { update(s => { s.cards['g:' + en] = review(s.cards['g:' + en], ok, 'sure'); }); i++; next(); };
      const buttons = h('div', { class: 'actions' });
      const card = h('button', { type: 'button', class: 'card flash', lang: reverse ? 'en' : 'es', onclick: () => {
        if (flipped) return;
        flipped = true;
        card.replaceChildren(h('div', {}, h('strong', {}, reverse ? es : en), h('p', { class: 'muted' }, def)));
        buttons.replaceChildren(h('button', { type: 'button', class: 'btn primary', onclick: () => grade(true) }, 'I knew it'), h('button', { type: 'button', class: 'btn', onclick: () => grade(false) }, 'I did not'));
      } }, reverse ? en : es);
      view.replaceChildren(h('p', { class: 'muted' }, `${i + 1} / ${queue.length} · tap the card to turn it`), card, buttons);
    };
    next();
  }
  root.replaceChildren(h('h1', {}, 'Glossary'),
    h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn', onclick: list }, 'List'),
      h('button', { type: 'button', class: 'btn', onclick: () => cards(false) }, 'Flashcards ES → EN'),
      h('button', { type: 'button', class: 'btn', onclick: () => cards(true) }, 'Flashcards EN → ES')),
    view);
  list();
}
