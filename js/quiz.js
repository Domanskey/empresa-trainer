// Runs a practice session over a list of multiple-choice questions.
import { h, shuffle } from './util.js';
import { load, update } from './storage.js';
import { review } from './srs.js';
import { scoreTest, guessValue, confidenceStats } from './scoring.js';

export const CONF = [['sure', 'Sure'], ['unsure', 'Unsure'], ['guess', 'Guess']];
const LETTERS = 'ABCDEF';

export function recordAnswer(q, correct, conf) {
  update(s => {
    s.cards[q.id] = review(s.cards[q.id], correct, conf);
    s.log.push({ id: q.id, topic: q.topic, correct, conf, t: Date.now() });
  });
}

export const badge = q => q.verified
  ? h('span', { class: 'badge ok', title: q.source || '' }, 'key checked')
  : h('span', { class: 'badge warn', title: q.source || '' }, 'unverified');

export function quizSession(root, questions, { title = 'Practice', onExit } = {}) {
  let i = 0;
  const results = [];
  let keys = () => {};
  const onKey = e => {
    if (!root.isConnected || !root.contains(box)) return document.removeEventListener('keydown', onKey);
    if (e.target.matches('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey) return;
    keys(e.key.toLowerCase(), e);
  };
  const box = h('div', { class: 'quiz' });
  root.replaceChildren(box);
  document.addEventListener('keydown', onKey);

  function show() {
    if (i >= questions.length) return summary();
    const q = questions[i];
    const order = shuffle(q.options.map((_, k) => k));
    let chosen = null, done = false, hints = 0, struck = null;

    const optionEls = order.map((orig, pos) => h('button', {
      class: 'option', type: 'button', 'data-orig': orig,
      onclick: () => pick(pos),
    }, h('span', { class: 'letter' }, LETTERS[pos]), h('span', {}, q.options[orig])));

    const confEls = CONF.map(([id, label]) => h('button', {
      type: 'button', class: 'btn', disabled: true, onclick: () => answer(id),
    }, label));

    const hintBox = h('div', { class: 'hints' });
    const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });

    function pick(pos) {
      if (done) return;
      chosen = order[pos];
      optionEls.forEach((el, k) => el.classList.toggle('selected', k === pos));
      confEls.forEach(b => { b.disabled = false; });
    }

    function hint() {
      if (done || hints >= 2) return;
      hints++;
      if (hints === 1) {
        hintBox.append(h('p', {}, 'Hint 1: ', q.hint || h('a', { href: `#/topic/${q.topic}` }, 'look at the theory card for this topic.')));
      } else {
        const wrong = shuffle(order.filter(k => k !== q.correct && k !== chosen))[0];
        struck = order.indexOf(wrong);
        optionEls[struck].classList.add('struck');
        hintBox.append(h('p', {}, `Hint 2: option ${LETTERS[struck]} is wrong. Guessing among the other three is now worth +${guessValue(3).toFixed(2)} points on average.`));
      }
    }

    function answer(conf) {
      if (done || chosen === null) return;
      done = true;
      const correct = chosen === q.correct;
      results.push(correct);
      recordAnswer(q, correct, conf);
      optionEls.forEach(el => {
        const orig = Number(el.dataset.orig);
        el.disabled = true;
        el.classList.toggle('correct', orig === q.correct);
        el.classList.toggle('incorrect', orig === chosen && !correct);
        if (q.why?.[orig]) el.append(h('span', { class: 'why' }, q.why[orig]));
      });
      actions.replaceChildren();
      const note = h('textarea', { rows: 2, placeholder: 'Your note (saved in the mistake notebook)' });
      note.value = load().cards[q.id]?.note || '';
      note.addEventListener('input', () => update(s => { s.cards[q.id].note = note.value; }));
      const st = confidenceStats(load().log).guess;
      feedback.append(...[
        h('p', { class: 'verdict ' + (correct ? 'good' : 'bad') }, correct ? 'Correct' : (conf === 'sure' ? 'Wrong — and you were sure. It will come back first.' : 'Wrong')),
        conf === 'guess' && st.n >= 5 ? h('p', { class: 'muted' }, `When you mark “guess” you are right ${Math.round(st.accuracy * 100)}% of the time (${st.n} guesses). Above 25% means guessing pays.`) : null,
        h('p', {}, h('a', { href: `#/topic/${q.topic}` }, 'Theory card →'), ' ', h('span', { class: 'muted small' }, q.source || '')),
        note,
        h('button', { type: 'button', class: 'btn primary', onclick: next }, i + 1 < questions.length ? 'Next question' : 'See result'),
      ].filter(Boolean));
    }

    const next = () => { i++; show(); window.scrollTo(0, 0); };
    const actions = h('div', { class: 'actions' },
      h('span', { class: 'muted' }, 'Answer with:'), confEls,
      h('button', { type: 'button', class: 'btn ghost', onclick: hint }, 'Hint'),
      h('button', { type: 'button', class: 'btn ghost', onclick: () => { results.push(null); next(); } }, 'Skip'),
    );

    keys = (k, e) => {
      const n = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k);
      if (!done && k.length === 1 && n >= 0 && n < order.length) pick(n);
      else if (!done && k === 's') answer('sure');
      else if (!done && k === 'u') answer('unsure');
      else if (!done && k === 'g') answer('guess');
      else if (done && k === 'enter') { e.preventDefault(); next(); }
    };

    box.replaceChildren(
      h('div', { class: 'quiz-head' }, h('span', {}, `${title} · ${i + 1}/${questions.length}`), badge(q)),
      h('progress', { max: questions.length, value: i }),
      h('p', { class: 'question' }, q.question),
      h('div', { class: 'options' }, optionEls),
      hintBox, actions, feedback,
    );
  }

  function summary() {
    keys = () => {};
    const s = scoreTest(results);
    box.replaceChildren(
      h('h2', {}, 'Session finished'),
      h('p', {}, `${s.right} right, ${s.wrong} wrong, ${s.blank} skipped. With exam marking: ${s.points.toFixed(2)} points = ${s.mark.toFixed(1)}/10.`),
      h('div', { class: 'actions' },
        h('button', { type: 'button', class: 'btn primary', onclick: () => onExit?.() }, 'New session'),
        h('a', { class: 'btn', href: '#/notebook' }, 'Mistake notebook'),
        h('a', { class: 'btn', href: '#/home' }, 'Home'),
      ),
    );
  }

  show();
}
