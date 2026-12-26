import { h } from '../util.js';
import { load, update } from '../storage.js';
import { LABELS, needed, evaluate, resitNeeded } from '../grades.js';
import { parseNumber } from '../generators.js';

export default function grades(root) {
  const saved = load().grades;
  const out = h('div', { role: 'status' });
  const value = k => {
    const n = parseNumber(saved[k] ?? '');
    return Number.isFinite(n) && n >= 0 && n <= 10 ? n : undefined;
  };
  function paint() {
    const marks = Object.fromEntries(Object.keys(LABELS).map(k => [k, value(k)]));
    const r = needed(marks);
    const lines = [];
    if (!r.missing.length) {
      const e = evaluate(marks);
      lines.push(h('p', { class: 'verdict ' + (e.passes ? 'good' : 'bad') }, `Final ${e.final.toFixed(2)} — ${e.passes ? 'pass' : 'not passed'}`),
        h('p', {}, `Tests average ${e.tests.toFixed(2)} (min 4) · open parts average ${e.opens.toFixed(2)} (min 4).`));
    } else if (!r.possible) {
      lines.push(h('p', { class: 'verdict bad' }, 'With these marks the ordinary sitting cannot be passed, even with 10 in everything left. Go for the resit.'));
    } else {
      lines.push(h('p', { class: 'verdict good' }, r.x <= 0 ? 'You pass even with 0 in the remaining parts.' : `You need at least ${r.x.toFixed(2)} in each remaining part.`),
        h('ul', {}, r.missing.map(k => h('li', {}, `${LABELS[k]}: ${r.x.toFixed(2)}`))),
        h('p', { class: 'muted small' }, 'Checked against all three rules: final ≥ 5, tests average ≥ 4, open parts average ≥ 4. A higher mark in one part lowers what you need in another.'));
    }
    const project = marks.project ?? 7;
    const x = resitNeeded(project);
    lines.push(h('section', { class: 'card' }, h('h2', {}, 'Resit option (21 January)'),
      h('p', {}, x === null ? 'Not reachable with that project mark.' : `One exam on everything, counting 80%. With ${project} in the project${marks.project === undefined ? ' (assumed)' : ''} you need ${x.toFixed(2)} in the exam.`),
      h('p', { class: 'muted small' }, 'The course presentation states no minimum marks for the resit. The project cannot be retaken. Choosing to resit to improve replaces your mark, even if lower.')));
    out.replaceChildren(...lines);
  }
  root.replaceChildren(h('h1', {}, 'Grade calculator'), h('p', {}, 'Enter the marks you know, out of 10. Leave the rest empty.'),
    h('div', { class: 'controls' }, Object.entries(LABELS).map(([k, label]) => h('label', { class: 'field' }, label,
      h('input', { type: 'text', inputmode: 'decimal', value: saved[k] ?? '', oninput: e => { saved[k] = e.target.value; update(s => { s.grades = saved; }); paint(); } })))),
    out);
  paint();
}
