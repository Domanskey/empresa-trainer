import { h, shuffle } from '../util.js';
import { load, update } from '../storage.js';
import { review } from '../srs.js';
import { content } from '../data.js';
import { GENERATORS } from '../generators.js';
import { sampleTest, sampleOpen, seeded, markTest, parcialMark, TEST_MINUTES, OPEN_MINUTES } from '../mock.js';
import { renderSpec, solutionCard } from './problem.js';
import { openItem, openScore } from './open.js';
import { badge } from '../quiz.js';

const SCOPES = { 2: '2nd parcial', 1: '1st parcial', all: 'Full course (21 January)' };
const save = m => update(s => { s.activeMock = m; });

function timer(endsAt, onEnd) {
  const out = h('span');
  const bar = h('div', { class: 'timer', role: 'timer' }, h('span', {}, 'Time left'), out);
  const tick = () => {
    if (bar.dataset.stopped) return;
    const left = Math.max(0, endsAt - Date.now());
    out.textContent = `${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')}`;
    if (!left) return onEnd();
    setTimeout(() => { if (bar.isConnected) tick(); }, 500);
  };
  tick();
  return bar;
}

export default async function mockPage(root) {
  const data = await content();
  const topicName = id => data.topics.find(t => t.id === id)?.name || id;
  const byId = new Map(data.all.map(q => [q.id, q]));
  const show = (...nodes) => { root.replaceChildren(...nodes.flat(Infinity).filter(Boolean)); window.scrollTo(0, 0); };
  const questionsOf = m => m.questions.map(id => byId.get(id)).filter(Boolean);

  function start() {
    const past = load().mocks;
    const scopes = Object.entries(SCOPES).filter(([k]) => k === 'all' ? data.questions.some(q => q.parcial === 1) : data.questions.some(q => String(q.parcial) === k));
    show(
      h('h1', {}, 'Mock exam'),
      h('p', {}, `Real format: 20 questions in ${TEST_MINUTES} minutes (wrong = −1/3), then the open part in ${OPEN_MINUTES} minutes. Draw graphs on paper.`),
      h('div', { class: 'grid' }, scopes.map(([scope, label]) => h('button', { type: 'button', class: 'card tap', onclick: () => begin(scope) },
        h('strong', {}, label), h('span', { class: 'muted' }, 'start the test now')))),
      past.length ? h('section', { class: 'card' }, h('h2', {}, 'Past mocks'), h('div', { class: 'table-wrap' }, h('table', {},
        h('tr', {}, ['Date', 'Exam', 'Test', 'Open', 'Mark'].map(x => h('th', {}, x))),
        past.slice().reverse().map(p => h('tr', {}, h('td', {}, new Date(p.date).toLocaleDateString('en-GB')), h('td', {}, SCOPES[p.scope]),
          h('td', {}, p.test.toFixed(1)), h('td', {}, p.open === null ? '–' : p.open.toFixed(1)), h('td', {}, p.open === null ? '–' : parcialMark(p.test, p.open).toFixed(1))))))) : null);
  }

  function begin(scope) {
    const m = { scope, date: Date.now(), phase: 'test', questions: sampleTest(data.all, scope).map(q => q.id), answers: {}, orders: {}, ends: Date.now() + TEST_MINUTES * 60000 };
    for (const id of m.questions) m.orders[id] = shuffle(byId.get(id).options.map((_, i) => i));
    save(m);
    test(m);
  }

  const abandon = () => h('button', { type: 'button', class: 'btn ghost', onclick: () => { if (confirm('Discard this mock exam?')) { save(null); start(); } } }, 'Discard mock');

  function test(m) {
    let submitted = false;
    const count = h('p', { class: 'muted' });
    const paintCount = () => { count.textContent = `${Object.keys(m.answers).length} of ${m.questions.length} answered`; };
    const submit = () => {
      if (submitted) return;
      submitted = true;
      const qs = questionsOf(m);
      const r = markTest(qs, m.answers);
      update(s => {
        qs.forEach((q, i) => {
          if (r.results[i] === null) return;
          s.cards[q.id] = review(s.cards[q.id], r.results[i], 'mock');
          s.log.push({ id: q.id, topic: q.topic, correct: r.results[i], conf: 'mock', t: Date.now() });
        });
        s.mocks.push({ date: m.date, scope: m.scope, test: r.mark, open: null });
      });
      m.phase = 'testDone';
      save(m);
      testResult(m);
    };
    const list = questionsOf(m).map((q, i) => {
      const buttons = m.orders[q.id].map((orig, pos) => h('button', { type: 'button', class: 'option' + (m.answers[q.id] === orig ? ' selected' : ''), 'aria-pressed': String(m.answers[q.id] === orig), onclick: () => {
        if (m.answers[q.id] === orig) delete m.answers[q.id]; else m.answers[q.id] = orig;
        buttons.forEach((b, k) => { const on = m.answers[q.id] === m.orders[q.id][k]; b.classList.toggle('selected', on); b.setAttribute('aria-pressed', String(on)); });
        save(m); paintCount();
      } }, h('span', { class: 'letter' }, 'ABCD'[pos]), h('span', {}, q.options[orig])));
      return h('section', { class: 'card' }, h('p', { class: 'question' }, `${i + 1}. ${q.question}`), h('div', { class: 'options' }, buttons));
    });
    paintCount();
    show(h('h1', {}, `Test — ${SCOPES[m.scope]}`), timer(m.ends, submit), h('p', {}, 'Tap an option again to leave the question blank.'), list, count,
      h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn primary', onclick: () => { if (confirm('Submit the test?')) submit(); } }, 'Submit test'), abandon()));
  }

  function testResult(m) {
    const qs = questionsOf(m);
    const r = markTest(qs, m.answers);
    show(
      h('h1', {}, `Test result: ${r.mark.toFixed(1)}/10`),
      h('p', {}, `${r.right} right, ${r.wrong} wrong, ${r.blank} blank = ${r.points.toFixed(2)} points out of ${qs.length}.`),
      h('div', { class: 'table-wrap' }, h('table', {}, h('tr', {}, ['Topic', 'Right', 'Wrong', 'Blank'].map(x => h('th', {}, x))),
        Object.entries(r.byTopic).map(([t, s]) => h('tr', {}, h('td', {}, topicName(t)), h('td', {}, s.right), h('td', {}, s.wrong), h('td', {}, s.blank))))),
      h('div', { class: 'actions' },
        h('button', { type: 'button', class: 'btn primary', onclick: () => { m.phase = 'open'; m.parts = sampleOpen(data.open, m.scope); m.values = {}; m.ends = Date.now() + OPEN_MINUTES * 60000; save(m); openPart(m); } }, 'Start the open part (90 min)'),
        h('button', { type: 'button', class: 'btn', onclick: () => { save(null); start(); } }, 'Finish without the open part')),
      h('h2', {}, 'Review'),
      qs.map((q, i) => h('details', { class: 'card', open: r.results[i] === false },
        h('summary', {}, `${i + 1}. ${r.results[i] === null ? 'blank' : r.results[i] ? 'right' : 'wrong'} — ${q.question}`),
        h('div', { class: 'options' }, m.orders[q.id].map((orig, pos) => h('div', { class: 'option' + (orig === q.correct ? ' correct' : orig === m.answers[q.id] ? ' incorrect' : '') },
          h('span', { class: 'letter' }, 'ABCD'[pos]), h('span', {}, q.options[orig]), q.why ? h('span', { class: 'why' }, q.why[orig]) : null))),
        h('p', {}, badge(q), ' ', h('a', { href: `#/topic/${q.topic}` }, 'Theory card →')))));
  }

  function partNodes(m, p, i, finished) {
    if (p.type === 'gen') {
      const spec = GENERATORS[p.id].gen(seeded(p.seed));
      const values = m.values[i] ||= {};
      const view = renderSpec(spec, { values, onInput: () => save(m) });
      const result = finished ? view.grade() : null;
      return {
        mark: result ? result.right / result.total * 10 : 0,
        node: h('section', {}, h('h2', {}, `Exercise ${i + 1}: ${GENERATORS[p.id].name}`), view.nodes,
          finished ? h('p', { class: 'verdict' }, `${result.right} of ${result.total} cells correct`) : null, finished ? solutionCard(spec) : null),
      };
    }
    const item = data.open.find(o => o.id === p.id);
    const saved = m.values[i] ||= { answers: {}, ticks: {} };
    return {
      mark: openScore(item, saved.ticks).mark,
      node: h('section', {}, h('h2', {}, `Exercise ${i + 1}: ${item.title}`),
        openItem(item, { exam: !finished, saved, persist: () => { save(m); refreshMark(m); } })),
    };
  }

  let markLine;
  function openMark(m) {
    return m.parts.reduce((sum, p, i) => {
      if (p.type === 'open') return sum + openScore(data.open.find(o => o.id === p.id), m.values[i]?.ticks).mark;
      return sum + (m.genMarks?.[i] || 0);
    }, 0) / m.parts.length;
  }
  function refreshMark(m) {
    if (m.phase !== 'openDone' || !markLine) return;
    const open = openMark(m), entry = load().mocks.find(x => x.date === m.date);
    update(s => { const e = s.mocks.find(x => x.date === m.date); if (e) e.open = open; });
    const t = entry?.test ?? 0;
    markLine.textContent = `Open part ${open.toFixed(1)}/10 · parcial mark (15% test, 25% open) ${parcialMark(t, open).toFixed(1)}/10`;
  }

  function openPart(m) {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      m.phase = 'openDone';
      m.genMarks = {};
      m.parts.forEach((p, i) => { if (p.type === 'gen') m.genMarks[i] = partNodes(m, p, i, true).mark; });
      save(m);
      openReview(m);
    };
    show(h('h1', {}, `Open part — ${SCOPES[m.scope]}`), timer(m.ends, finish), m.parts.map((p, i) => partNodes(m, p, i, false).node),
      h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn primary', onclick: () => { if (confirm('Hand in the open part?')) finish(); } }, 'Hand in'), abandon()));
  }

  function openReview(m) {
    markLine = h('p', { class: 'verdict', role: 'status' });
    show(h('h1', {}, 'Mark your open part'), h('p', {}, 'Numbers are checked for you. For written parts, reveal each model answer and tick what you had.'), markLine,
      m.parts.map((p, i) => partNodes(m, p, i, true).node),
      h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn primary', onclick: () => { save(null); start(); } }, 'Done')));
    refreshMark(m);
  }

  const active = load().activeMock;
  if (active?.phase === 'test' && questionsOf(active).length) test(active);
  else if (active?.phase === 'testDone') testResult(active);
  else if (active?.phase === 'open') openPart(active);
  else if (active?.phase === 'openDone') openReview(active);
  else start();
}
