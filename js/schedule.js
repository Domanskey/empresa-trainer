export const SCHEDULE = [
  ['2026-12-27', '2026-12-28', 'Diagnostic test, production and costs', ['#/drill', '#/drill/topic/production']],
  ['2026-12-29', '2026-12-30', 'Perfect competition', ['#/topic/competition', '#/drill/topic/competition']],
  ['2026-12-31', '2027-01-01', 'Monopoly, other market structures, Porter', ['#/drill/topic/competition', '#/drill/topic/sector']],
  ['2027-01-02', '2027-01-03', 'Macro: indicators, AD–AS, policies, news drill', ['#/topic/macro', '#/drill/topic/macro']],
  ['2027-01-04', '2027-01-04', 'Mock exam 1 (timed, open part on paper)', ['#/mock']],
  ['2027-01-05', '2027-01-05', 'Weak topics and mistake notebook', ['#/notebook']],
  ['2027-01-06', '2027-01-06', 'Mock exam 2', ['#/mock']],
  ['2027-01-07', '2027-01-07', 'Cheat sheet, graphs from memory, current data, sleep', ['#/cheatsheet', '#/graphs', '#/data']],
];

export const localDay = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function todaysPlan(day = localDay()) {
  if (day < SCHEDULE[0][0]) return { label: 'Get started: take a diagnostic mix', links: ['#/drill'] };
  const row = SCHEDULE.find(([a, b]) => day >= a && day <= b);
  if (row) return { label: row[2], links: row[3] };
  if (day === '2027-01-08') return { label: 'Exam day: cheat sheet and current data', links: ['#/cheatsheet', '#/data'] };
  return { label: 'Full course: 1st and 2nd parcial for 21 January', links: ['#/drill', '#/mock'] };
}
