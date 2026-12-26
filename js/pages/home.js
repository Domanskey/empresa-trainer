import { h, daysUntil, EXAM_2, EXAM_FINAL } from '../util.js';
import { load } from '../storage.js';
import { mastery, confidenceStats } from '../scoring.js';
import { priority, isMistake } from '../srs.js';
import { todaysPlan, SCHEDULE, localDay } from '../schedule.js';
import { content } from '../data.js';

const NAMES = { drill: 'Test drill', topic: 'Theory card', mock: 'Mock exam', notebook: 'Mistake notebook', cheatsheet: 'Cheat sheet', graphs: 'Graph trainer', data: 'Current data' };

export default async function home(root) {
  const { topics, all } = await content();
  const state = load();
  const second = daysUntil(EXAM_2) >= 0;
  const days = Math.max(0, daysUntil(second ? EXAM_2 : EXAM_FINAL));
  const plan = todaysPlan();
  const today = localDay();
  const due = all.filter(q => state.cards[q.id] && priority(state.cards[q.id]) <= 2).length;
  const mistakes = all.filter(q => isMistake(state.cards[q.id])).length;
  const last = state.log.at(-1);
  const lastTopic = topics.find(t => t.id === last?.topic);
  const guess = confidenceStats(state.log).guess;

  const row = t => {
    const qs = all.filter(q => q.topic === t.id);
    const m = mastery(qs, state.cards);
    return h('a', { class: 'mastery', href: `#/topic/${t.id}` },
      h('span', {}, t.name),
      h('progress', { max: 1, value: m, 'aria-label': `${t.name} mastery` }),
      h('span', { class: 'muted' }, Math.round(m * 100) + '%'));
  };

  root.replaceChildren(
    h('section', { class: 'hero' },
      h('div', { class: 'count' }, days),
      h('div', {}, h('strong', {}, second ? 'days to the 2nd parcial' : 'days to the final'),
        h('div', { class: 'muted' }, second ? '8 January 2027, evening' : '21 January 2027, morning'))),
    h('section', { class: 'card' },
      h('h2', {}, 'Today'),
      h('p', {}, plan.label),
      h('div', { class: 'actions' },
        plan.links.map((l, i) => h('a', { class: 'btn' + (i ? '' : ' primary'), href: l }, NAMES[l.split('/')[1]] || 'Open')),
        h('a', { class: 'btn', href: lastTopic ? `#/drill/topic/${lastTopic.id}` : '#/drill' }, lastTopic ? `Continue: ${lastTopic.name}` : 'Start practising')),
      h('p', { class: 'muted' }, `${due} questions due for review · ${mistakes} in the mistake notebook` +
        (guess.n >= 5 ? ` · your guesses are right ${Math.round(guess.accuracy * 100)}% of the time` : ''))),
    h('section', { class: 'card' }, h('h2', {}, '2nd parcial'), topics.filter(t => t.parcial === 2).map(row)),
    h('section', { class: 'card' }, h('h2', {}, '1st parcial (for 21 January)'), topics.filter(t => t.parcial === 1).map(row)),
    h('details', { class: 'card' }, h('summary', {}, 'Study schedule'),
      h('table', {}, SCHEDULE.map(([a, b, what]) => h('tr', { class: today >= a && today <= b ? 'now' : '' },
        h('td', {}, a.slice(5).split('-').reverse().join('/') + (b !== a ? '–' + b.slice(5).split('-').reverse().join('/') : '')), h('td', {}, what))))),
  );
}
