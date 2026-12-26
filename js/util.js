export const DAY = 86400000;
export const EXAM_2 = '2027-01-08T17:00:00+01:00';
export const EXAM_FINAL = '2027-01-21T09:00:00+01:00';

export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid === false || kid == null) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

export function shuffle(arr, rnd = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const fmt = (n, d = 2) => Number.isFinite(n)
  ? n.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: 0 })
  : '–';

export const pct = (n, d = 1) => fmt(n * 100, d) + '%';

// Calendar days, not 24-hour blocks: on 26 December the 8 January exam is 13 days away.
export const daysUntil = (iso, now = Date.now()) => {
  const midnight = t => new Date(t).setHours(0, 0, 0, 0);
  return Math.round((midnight(iso) - midnight(now)) / DAY);
};
