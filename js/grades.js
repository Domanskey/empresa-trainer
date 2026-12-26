// Course marking: PA1 25, T1 15, PA2 25, T2 15, project 20. Pass: final >= 5,
// average of the two tests >= 4 and average of the two open parts >= 4. Resit: exam 80, project 20.
export const WEIGHT = { t1: 0.15, o1: 0.25, t2: 0.15, o2: 0.25, project: 0.2 };
export const LABELS = { t1: 'Test 1 (15%)', o1: 'Open part 1 (25%)', t2: 'Test 2 (15%)', o2: 'Open part 2 (25%)', project: 'Group project (20%)' };

const known = v => typeof v === 'number' && Number.isFinite(v);

export function evaluate(marks) {
  const final = Object.entries(WEIGHT).reduce((s, [k, w]) => s + w * marks[k], 0);
  const tests = (marks.t1 + marks.t2) / 2, opens = (marks.o1 + marks.o2) / 2;
  return { final, tests, opens, passes: final >= 5 - 1e-9 && tests >= 4 - 1e-9 && opens >= 4 - 1e-9 };
}

// Smallest equal mark x in every unknown part that passes all three rules.
export function needed(marks) {
  const missing = Object.keys(WEIGHT).filter(k => !known(marks[k]));
  const fill = x => Object.fromEntries(Object.keys(WEIGHT).map(k => [k, known(marks[k]) ? marks[k] : x]));
  if (!missing.length) return { missing, x: 0, possible: evaluate(marks).passes };
  if (!evaluate(fill(10)).passes) return { missing, x: null, possible: false };
  let lo = 0, hi = 10;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (evaluate(fill(mid)).passes) hi = mid; else lo = mid;
  }
  const x = Math.ceil(hi * 100 - 1e-6) / 100;
  // Each part's own floor if the others get x.
  const perPart = Object.fromEntries(missing.map(k => [k, x]));
  return { missing, x, perPart, possible: true };
}

export function resitNeeded(project) {
  const x = Math.max(0, (5 - 0.2 * project) / 0.8);
  return x > 10 ? null : Math.ceil(x * 100 - 1e-6) / 100;
}
