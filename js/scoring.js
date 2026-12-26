// Test rules: 4 options, wrong = -1/3, blank = 0.
export function scoreTest(results) {
  let right = 0, wrong = 0, blank = 0;
  for (const r of results) {
    if (r === null || r === undefined) blank++;
    else if (r) right++;
    else wrong++;
  }
  const points = right - wrong / 3;
  const n = results.length;
  return { right, wrong, blank, points, mark: n ? Math.max(0, points) / n * 10 : 0 };
}

// Expected points of guessing among `remaining` options.
export const guessValue = remaining => 1 / remaining - (1 - 1 / remaining) / 3;

export function confidenceStats(log) {
  const out = {};
  for (const conf of ['sure', 'unsure', 'guess']) {
    const rows = log.filter(r => r.conf === conf);
    const right = rows.filter(r => r.correct).length;
    out[conf] = { n: rows.length, right, accuracy: rows.length ? right / rows.length : null };
  }
  return out;
}

// Mastery of a topic: share of its questions answered correctly last time, weighted by box.
export function mastery(questions, cards) {
  if (!questions.length) return 0;
  const sum = questions.reduce((a, q) => {
    const c = cards[q.id];
    if (!c || !c.lastCorrect) return a;
    return a + Math.min(1, 0.5 + c.box * 0.25);
  }, 0);
  return sum / questions.length;
}
