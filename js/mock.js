// Pure parts of the mock exam: choosing questions and marking.
import { shuffle } from './util.js';
import { scoreTest } from './scoring.js';

export const TEST_MINUTES = 25;
export const OPEN_MINUTES = 90;
export const WEIGHTS = {
  2: { production: 5, competition: 7, sector: 3, macro: 5 },
  1: { company: 2, financing: 2, accounts: 2, ratios: 3, investment: 3, organisation: 2, market: 6 },
};
WEIGHTS.all = Object.fromEntries([1, 2].flatMap(p => Object.entries(WEIGHTS[p]).map(([t, n]) => [t, n / 2])));

export function sampleTest(pool, scope, rnd = Math.random, size = 20) {
  const chosen = [];
  for (const [topic, weight] of Object.entries(WEIGHTS[scope])) {
    chosen.push(...shuffle(pool.filter(q => q.topic === topic), rnd).slice(0, Math.floor(weight)));
  }
  const inScope = pool.filter(q => scope === 'all' || String(q.parcial) === scope);
  for (const q of shuffle(inScope, rnd)) {
    if (chosen.length >= size) break;
    if (!chosen.includes(q)) chosen.push(q);
  }
  return shuffle(chosen.slice(0, size), rnd);
}

export function sampleOpen(open, scope, rnd = Math.random) {
  const pick = list => shuffle(list, rnd)[0];
  const item = filter => ({ type: 'open', id: pick(open.filter(filter))?.id });
  const gen = ids => ({ type: 'gen', id: pick(ids), seed: 1 + Math.floor(rnd() * 1e9) });
  const second = [gen(['production', 'costs', 'profit', 'market']),
    item(o => o.parcial === 2 && !o.id.startsWith('news')), item(o => o.id.startsWith('news'))];
  const first = [gen(['ratios', 'accounts']), gen(['investment']), item(o => o.parcial === 1)];
  const list = scope === '2' ? second : scope === '1' ? first : [first[0], first[1], second[1], second[2]];
  return list.filter(p => p.id);
}

export function seeded(seed) {
  let s = seed % 2147483647 || 1;
  return () => (s = s * 48271 % 2147483647) / 2147483647;
}

export function markTest(questions, answers) {
  const results = questions.map(q => answers[q.id] === undefined ? null : answers[q.id] === q.correct);
  const byTopic = {};
  questions.forEach((q, i) => (byTopic[q.topic] ||= []).push(results[i]));
  return { ...scoreTest(results), results, byTopic: Object.fromEntries(Object.entries(byTopic).map(([t, r]) => [t, scoreTest(r)])) };
}

// Test is 15% and open part 25% of the course.
export const parcialMark = (test, open) => (15 * test + 25 * open) / 40;
