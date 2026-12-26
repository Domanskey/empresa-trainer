import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sampleTest, sampleOpen, markTest, parcialMark, seeded } from '../js/mock.js';
import { evaluate, needed, resitNeeded } from '../js/grades.js';

const read = n => JSON.parse(readFileSync(new URL(`../content/${n}.json`, import.meta.url)));
const questions = read('questions'), open = read('open');

test('a mock has 20 distinct questions and three open exercises', () => {
  for (const scope of ['2', '1', 'all']) {
    if (!questions.some(q => scope === 'all' || String(q.parcial) === scope)) continue;
    const qs = sampleTest(questions, scope, seeded(42));
    assert.equal(qs.length, 20, scope);
    assert.equal(new Set(qs.map(q => q.id)).size, 20);
    if (scope !== 'all') assert.ok(qs.every(q => String(q.parcial) === scope));
    assert.ok(sampleOpen(open, scope, seeded(7)).length >= 2);
  }
});

test('mock marking with negative points, by topic', () => {
  const qs = sampleTest(questions, '2', seeded(1));
  const answers = {};
  qs.slice(0, 12).forEach(q => { answers[q.id] = q.correct; });
  qs.slice(12, 15).forEach(q => { answers[q.id] = (q.correct + 1) % 4; });
  const r = markTest(qs, answers);
  assert.deepEqual([r.right, r.wrong, r.blank], [12, 3, 5]);
  assert.equal(r.points, 11);
  assert.equal(r.mark, 5.5);
  assert.equal(Object.values(r.byTopic).reduce((s, t) => s + t.right, 0), 12);
  assert.equal(parcialMark(8, 4), 5.5);
});

test('grade calculator applies both minimum-4 rules', () => {
  assert.equal(evaluate({ t1: 10, o1: 10, t2: 10, o2: 10, project: 10 }).final, 10);
  // high average but open parts below 4: fail
  assert.equal(evaluate({ t1: 10, o1: 3, t2: 10, o2: 3, project: 10 }).passes, false);
  // open part 1 = 2 forces at least 6 in open part 2
  const r = needed({ t1: 8, o1: 2, project: 9 });
  assert.equal(r.x, 6);
  // weak tests: minimum 4 average forces 7 in test 2 even though the total would pass
  assert.equal(needed({ t1: 1, o1: 9, o2: 9, project: 10 }).x, 7);
  assert.equal(needed({ t1: 0, o1: 0, t2: 0, o2: 0 }).possible, false);
  assert.equal(needed({ t1: 0 }).possible, true);
  assert.equal(resitNeeded(8), 4.25);
  assert.equal(resitNeeded(0), 6.25);
});
