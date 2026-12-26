import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scoreTest, guessValue, confidenceStats } from '../js/scoring.js';
import { review, priority, intervalDays } from '../js/srs.js';
import { useBackend, load, update, exportData, importData, savePack, loadPack } from '../js/storage.js';
import { DAY } from '../js/util.js';

test('exam marking: wrong = -1/3, blank = 0', () => {
  const s = scoreTest([true, true, true, false, false, false, null]);
  assert.equal(s.points, 2);
  assert.equal(s.blank, 1);
  assert.equal(scoreTest([false, false]).mark, 0);
  assert.equal(scoreTest(Array(20).fill(true)).mark, 10);
});

test('guessing values', () => {
  assert.ok(Math.abs(guessValue(4)) < 1e-12);
  assert.ok(Math.abs(guessValue(3) - 0.111) < 0.001);
  assert.equal(confidenceStats([{ conf: 'guess', correct: true }, { conf: 'guess', correct: false }]).guess.accuracy, 0.5);
});

test('intervals are capped at 3 days before 8 January', () => {
  const dec = Date.parse('2026-12-27'), feb = Date.parse('2027-02-01');
  assert.equal(intervalDays(5, dec), 3);
  assert.equal(intervalDays(5, feb), 16);
  let card = {};
  for (let i = 0; i < 6; i++) card = review(card, true, 'sure', dec);
  assert.ok(card.due - dec <= 3 * DAY);
});

test('sure but wrong is reviewed first', () => {
  const now = Date.parse('2026-12-27');
  const sure = review({}, false, 'sure', now), unsure = review({}, false, 'unsure', now), fresh = undefined;
  assert.ok(priority(sure, now) < priority(unsure, now));
  assert.ok(priority(unsure, now) < priority(fresh, now));
});

test('progress export and import round-trips; bad files are rejected', () => {
  const m = new Map();
  useBackend({ getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) });
  update(s => { s.cards.a = review({}, true, 'sure'); });
  const file = exportData();
  m.clear();
  assert.equal(load().cards.a, undefined);
  importData(file);
  assert.equal(load().cards.a.right, 1);
  assert.throws(() => importData('{"x":1}'));
  assert.throws(() => savePack({ questions: [] }));
  assert.equal(savePack([{ id: 'p1', question: 'q', options: ['a', 'b'], correct: 1 }]), 1);
  assert.equal(loadPack().length, 1);
});

test('countdown counts calendar days', async () => {
  const { daysUntil, EXAM_2 } = await import('../js/util.js');
  assert.equal(daysUntil(EXAM_2, Date.parse('2026-12-26T13:00:00+01:00')), 13);
});
