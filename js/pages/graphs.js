import { h, shuffle } from '../util.js';
import { GRAPHS, defaults } from '../graphs/index.js';
import { PREDICT, MOVES, DRAW } from '../graphs/drills.js';
import { plot } from '../graphs/core.js';

function explore(box, id = 'supplydemand') {
  const def = GRAPHS[id] ? GRAPHS[id] : GRAPHS.supplydemand;
  const key = GRAPHS[id] ? id : 'supplydemand';
  const values = defaults(key);
  const figure = h('div', { class: 'pair' }), notes = h('div'), outputs = {};
  const redraw = () => {
    const r = def.draw(values);
    figure.replaceChildren(...r.svgs);
    notes.replaceChildren(...r.notes.map(n => h('p', {}, n)));
  };
  const inputs = def.controls.map(c => {
    const input = c.options
      ? h('select', { onchange: e => { values[c.id] = e.target.value; redraw(); } }, c.options.map(([v, l]) => h('option', { value: v, selected: v === c.value }, l)))
      : h('input', { type: 'range', min: c.min, max: c.max, step: c.step, value: c.value, oninput: e => { values[c.id] = Number(e.target.value); redraw(); } });
    outputs[c.id] = input;
    return h('label', { class: 'field' }, c.label, input);
  });
  const presets = (def.presets || []).map(([label, fn]) => h('button', { type: 'button', class: 'btn', onclick: () => {
    for (const [k, v] of Object.entries(fn())) { values[k] = v; if (outputs[k]) outputs[k].value = v; }
    redraw();
  } }, label));
  box.replaceChildren(
    h('select', { 'aria-label': 'Graph', onchange: e => { location.hash = `#/graphs/explore/${e.target.value}`; } },
      Object.entries(GRAPHS).map(([g, d]) => h('option', { value: g, selected: g === key }, d.name))),
    h('div', { class: 'controls' }, inputs), presets.length ? h('div', { class: 'actions' }, presets) : '', figure, notes);
  redraw();
}

function predict(box) {
  const queue = shuffle(PREDICT);
  let i = 0, right = 0;
  const show = () => {
    const [model, event, curve, dir, why] = queue[i % queue.length];
    const names = model === 'sd' ? { d: 'Demand', s: 'Supply' } : { d: 'Aggregate demand', s: 'Aggregate supply' };
    const key = model === 'sd' ? 'supplydemand' : 'adas';
    const figure = h('div', { class: 'pair' }, GRAPHS[key].draw(defaults(key)).svgs);
    const out = h('div', { 'aria-live': 'polite' });
    let done = false;
    const answer = (c, d) => {
      if (done) return;
      done = true;
      const ok = c === curve && d === dir;
      if (ok) right++;
      const values = { ...defaults(key), d: curve === 'd' ? 2.5 * dir : 0, s: curve === 's' ? 2.5 * dir : 0 };
      const r = GRAPHS[key].draw(values);
      figure.replaceChildren(...r.svgs);
      out.replaceChildren(h('p', { class: 'verdict ' + (ok ? 'good' : 'bad') }, ok ? 'Correct' : `Not quite: ${names[curve].toLowerCase()} shifts ${dir > 0 ? 'right' : 'left'}.`),
        h('p', {}, why), ...r.notes.map(n => h('p', {}, n)),
        h('button', { type: 'button', class: 'btn primary', onclick: () => { i++; show(); } }, 'Next event'));
    };
    box.replaceChildren(
      h('p', { class: 'muted' }, `Event ${i + 1} · ${right} right so far`), h('p', { class: 'question' }, event),
      h('div', { class: 'actions' }, ['d', 's'].flatMap(c => [[-1, '← left'], [1, 'right →']].map(([d, label]) =>
        h('button', { type: 'button', class: 'btn', onclick: () => answer(c, d) }, `${names[c]} ${label}`)))),
      out, figure);
  };
  show();
}

function moves(box) {
  const queue = shuffle(MOVES);
  let i = 0, right = 0;
  const show = () => {
    const [event, correct, why] = queue[i % queue.length];
    const out = h('div', { 'aria-live': 'polite' });
    let done = false;
    const buttons = ['Movement along demand', 'Demand shifts', 'Movement along supply', 'Supply shifts'].map(a =>
      h('button', { type: 'button', class: 'btn', onclick: () => {
        if (done) return;
        done = true;
        if (a === correct) right++;
        out.replaceChildren(h('p', { class: 'verdict ' + (a === correct ? 'good' : 'bad') }, a === correct ? 'Correct' : `No: ${correct.toLowerCase()}.`), h('p', {}, why),
          h('button', { type: 'button', class: 'btn primary', onclick: () => { i++; show(); } }, 'Next'));
      } }, a));
    box.replaceChildren(h('p', { class: 'muted' }, `Case ${i + 1} · ${right} right so far`), h('p', { class: 'question' }, event), h('div', { class: 'actions' }, buttons), out);
  };
  show();
}

function draw(box, id = DRAW[0].id) {
  const task = DRAW.find(t => t.id === id) || DRAW[0];
  let tool = 0, shapes = task.tools.map(() => []), compare = false;
  const figure = h('div'), checklist = h('div');
  const toolButtons = task.tools.map(([name, type], k) => h('button', { type: 'button', class: 'btn', onclick: () => { tool = k; paint(); } }, `${name}${type === 'line' ? ' (2 taps)' : type === 'path' ? ' (several taps)' : ''}`));
  function paint() {
    const g = plot({ xmax: task.xmax, ymax: task.ymax, xlabel: task.xl, ylabel: task.yl, title: 'Your graph' });
    task.tools.forEach(([name, type, color], k) => {
      const pts = shapes[k];
      if (type === 'point') pts.forEach(p => g.point(p[0], p[1], name, { color }));
      else {
        const sorted = type === 'path' ? [...pts].sort((a, b) => a[0] - b[0]) : pts;
        g.line(sorted, { color });
        pts.forEach(p => g.point(p[0], p[1], '', { color, guides: false }));
        if (pts.length) g.text(pts.at(-1)[0], pts.at(-1)[1] + task.ymax * 0.03, name, 'middle');
      }
    });
    if (compare) task.model(g);
    g.svg.addEventListener('click', e => {
      const p = g.locate(e), type = task.tools[tool][1];
      if (type === 'point') shapes[tool] = [p];
      else if (type === 'line') shapes[tool] = shapes[tool].length >= 2 ? [p] : [...shapes[tool], p];
      else shapes[tool].push(p);
      paint();
    });
    figure.replaceChildren(g.svg);
    toolButtons.forEach((b, k) => b.classList.toggle('on', k === tool));
    checklist.replaceChildren(compare ? h('section', { class: 'card' }, h('h2', {}, 'Compare (model is dashed)'),
      task.checklist.map(c => h('label', { class: 'check' }, h('input', { type: 'checkbox' }), c))) : '');
  }
  box.replaceChildren(
    h('select', { 'aria-label': 'Drawing task', onchange: e => { location.hash = `#/graphs/draw/${e.target.value}`; } }, DRAW.map(t => h('option', { value: t.id, selected: t.id === task.id }, t.name))),
    h('p', {}, task.task), h('p', { class: 'muted' }, 'Pick what you are drawing, then tap on the graph.'),
    h('div', { class: 'actions' }, toolButtons),
    figure,
    h('div', { class: 'actions' },
      h('button', { type: 'button', class: 'btn primary', onclick: () => { compare = true; paint(); } }, 'Compare with model'),
      h('button', { type: 'button', class: 'btn', onclick: () => { shapes[tool] = []; paint(); } }, 'Undo this item'),
      h('button', { type: 'button', class: 'btn ghost', onclick: () => { shapes = task.tools.map(() => []); compare = false; paint(); } }, 'Clear')),
    checklist);
  paint();
}

const MODES = { explore: ['Explore', explore], predict: ['Predict', predict], draw: ['Draw', draw], moves: ['Move or shift?', moves] };

export default function graphs(root, [mode = 'explore', arg]) {
  const current = MODES[mode] ? mode : 'explore';
  const box = h('div');
  root.replaceChildren(h('h1', {}, 'Graph trainer'),
    h('div', { class: 'actions' }, Object.entries(MODES).map(([id, [label]]) => h('a', { class: 'btn' + (id === current ? ' on' : ''), href: `#/graphs/${id}` }, label))),
    box);
  MODES[current][1](box, arg);
}
