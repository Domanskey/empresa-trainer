import { h, fmt } from '../util.js';
import { update, load } from '../storage.js';
import { GENERATORS, inputsOf, checkInput } from '../generators.js';

// Builds the inputs for one exercise. Returns the DOM nodes, the input elements and a grader.
export function renderSpec(spec, { values = {}, onInput } = {}) {
  const inputs = inputsOf(spec);
  const els = new Map();
  const control = (inp, label) => {
    const el = inp.choices
      ? h('select', { 'aria-label': label }, h('option', { value: '' }, 'choose…'), inp.choices.map(c => h('option', { value: c }, c)))
      : h('input', { type: 'text', autocomplete: 'off', 'aria-label': label });
    el.value = values[inp.id] ?? '';
    el.addEventListener('input', () => { values[inp.id] = el.value; onInput?.(); });
    els.set(inp, el);
    return el;
  };
  const tables = spec.tables.map(t => h('div', { class: 'table-wrap' }, h('table', {},
    t.caption ? h('caption', {}, t.caption) : null,
    h('tr', {}, t.head.map(c => h('th', {}, c))),
    t.rows.map(row => h('tr', {}, row.map((c, i) => c && typeof c === 'object'
      ? h('td', {}, control(c, `${t.head[i] || 'value'}, row ${row[0]}`))
      : h('td', { class: typeof c === 'number' ? 'num' : '' }, typeof c === 'number' ? fmt(c) : c)))))));
  const fields = h('div', { class: 'controls' }, spec.fields.map(f => h('label', { class: 'field' }, f.label, control(f, f.label))));
  function grade() {
    let right = 0, answered = 0;
    for (const inp of inputs) {
      const el = els.get(inp);
      el.classList.remove('right', 'wrong');
      if (el.value.trim() === '') continue;
      answered++;
      const ok = checkInput(inp, el.value);
      el.classList.add(ok ? 'right' : 'wrong');
      if (ok) right++;
    }
    return { right, answered, total: inputs.length };
  }
  return { nodes: [spec.prompt.map(p => h('p', {}, p)), tables, fields], grade };
}

export const solutionCard = spec => h('section', { class: 'card' }, h('h2', {}, 'Worked solution'), h('ol', {}, spec.solution.map(s => h('li', {}, s))));

export default function problem(root, [id]) {
  const g = GENERATORS[id];
  if (!g) return problemList(root);
  const run = () => {
    const spec = g.gen(Math.random);
    const view = renderSpec(spec);
    let hints = 0, counted = false;
    const status = h('p', { class: 'verdict', role: 'status' });
    const hintBox = h('div');
    const solution = h('div');

    const written = spec.written && h('section', { class: 'card' }, h('h2', {}, 'Your interpretation'),
      spec.written.map(w => h('div', {},
        h('label', { class: 'field' }, w.label, h('textarea', { rows: 3 })),
        h('details', {}, h('summary', {}, 'Compare with a model answer'), h('p', {}, w.model),
          h('p', { class: 'muted small' }, 'Tick for yourself: formula and result · meaning and optimum · company’s situation · sector comparison.')))));

    function check() {
      const { right, answered, total } = view.grade();
      status.textContent = `${right} of ${total} correct` + (answered < total ? ` (${total - answered} still empty)` : '');
      status.className = 'verdict ' + (right === total ? 'good' : 'bad');
      if (!counted && answered) {
        counted = true;
        update(s => {
          const p = s.problems[id] || { tries: 0, solved: 0 };
          p.tries++; if (right === total) p.solved++;
          s.problems[id] = p;
        });
      }
    }

    root.replaceChildren(...[
      h('h1', {}, g.name),
      view.nodes,
      h('div', { class: 'actions' },
        h('button', { type: 'button', class: 'btn primary', onclick: check }, 'Check'),
        h('button', { type: 'button', class: 'btn', onclick: () => { if (hints < spec.hints.length) hintBox.append(h('p', { class: 'note' }, spec.hints[hints++])); } }, 'Hint'),
        h('button', { type: 'button', class: 'btn', onclick: () => solution.replaceChildren(solutionCard(spec)) }, 'Show solution'),
        h('button', { type: 'button', class: 'btn ghost', onclick: run }, 'New numbers'),
        h('a', { class: 'btn ghost', href: '#/problems' }, 'All problems')),
      status, hintBox, solution, written,
    ].flat(Infinity).filter(Boolean));
  };
  run();
}

export function problemList(root) {
  const done = load().problems;
  const list = p => h('div', { class: 'grid' }, Object.entries(GENERATORS).filter(([, g]) => g.parcial === p).map(([id, g]) =>
    h('a', { class: 'card tap', href: `#/problem/${id}` }, h('strong', {}, g.name),
      h('span', { class: 'muted' }, done[id] ? `${done[id].solved} fully solved of ${done[id].tries} tried` : 'not tried yet'))));
  root.replaceChildren(h('h1', {}, 'Problem trainer'), h('p', {}, 'New numbers every time, each cell checked, full solution on demand.'),
    h('h2', {}, '2nd parcial'), list(2), h('h2', {}, '1st parcial'), list(1));
}
