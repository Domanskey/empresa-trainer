import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = n => JSON.parse(readFileSync(new URL(`../content/${n}.json`, import.meta.url)));
const questions = read('questions');
const topics = read('topics');

test('questions are well formed', () => {
  for (const q of questions) {
    assert.equal(q.options.length, 4, q.id);
    assert.equal(q.why.length, 4, q.id);
    assert.ok(q.correct >= 0 && q.correct < 4, q.id);
    assert.equal(new Set(q.options).size, 4, `${q.id} repeats an option`);
    assert.ok(q.why.every(w => w.length > 3), q.id);
    assert.equal(typeof q.verified, 'boolean', q.id);
    assert.ok(q.source, q.id);
    assert.ok(topics.some(t => t.id === q.topic && t.parcial === q.parcial), `${q.id}: bad topic ${q.topic}`);
  }
});

test('no duplicate questions', () => {
  const norm = q => q.question.toLowerCase().replace(/[^a-z0-9]/g, '');
  assert.equal(new Set(questions.map(norm)).size, questions.length);
  assert.equal(new Set(questions.map(q => q.id)).size, questions.length);
});

test('every topic has a theory card and practice questions', () => {
  for (const t of topics) {
    assert.ok(t.idea.length && t.formulas.length && t.mistakes.length && t.example.steps.length, t.id);
    assert.ok(questions.filter(q => q.topic === t.id).length >= 5, `${t.id} has too few questions`);
  }
});

test('open questions have model answers and scored checklists', () => {
  const open = read('open');
  assert.ok(open.length >= 10);
  for (const o of open) {
    assert.ok(o.context && o.parts.length && o.source && typeof o.verified === 'boolean', o.id);
    for (const p of o.parts) assert.ok(p.model.length && p.checklist.length && p.checklist.every(([t, n]) => t && n > 0), o.id);
  }
});
