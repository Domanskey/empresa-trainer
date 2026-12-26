// Small SVG plotting helper. Coordinates are in data units.
const NS = 'http://www.w3.org/2000/svg';
export function el(tag, attrs = {}, ...kids) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  for (const kid of kids) node.append(kid);
  return node;
}

export function plot({ xmax = 10, ymax = 10, xlabel = 'Q', ylabel = 'P', title = '' } = {}) {
  const W = 360, H = 300, L = 34, R = 14, T = 30, B = 34;
  const X = x => L + x / xmax * (W - L - R);
  const Y = y => H - B - y / ymax * (H - T - B);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'graph', role: 'img', 'aria-label': title || `${ylabel} against ${xlabel}` });
  const clipId = 'c' + Math.random().toString(36).slice(2, 8);
  svg.append(el('clipPath', { id: clipId }, el('rect', { x: L, y: T, width: W - L - R, height: H - T - B })));
  const areas = el('g'), curves = el('g', { 'clip-path': `url(#${clipId})` }), marks = el('g');
  const axis = d => el('path', { d, style: 'stroke:var(--ink);stroke-width:1.5;fill:none' });
  const text = (x, y, s, anchor = 'start', style = '') => el('text', { x, y, 'text-anchor': anchor, style }, s);
  svg.append(areas, axis(`M${L} ${T - 6}V${H - B}H${W - R}`), curves, marks,
    text(4, T - 12, ylabel), text(W - R, H - 6, xlabel, 'end'));
  if (title) svg.append(text(W / 2, 14, title, 'middle', 'font-weight:700'));

  const api = {
    svg, X, Y, xmax, ymax,
    // fn(x) -> y over [from, to]
    curve(fn, { from = 0, to = xmax, color = 'c1', label, dashed, width = 2.5, at } = {}) {
      const pts = [];
      for (let i = 0; i <= 80; i++) {
        const x = from + (to - from) * i / 80, y = fn(x);
        if (Number.isFinite(y)) pts.push([x, Math.max(-ymax, Math.min(2 * ymax, y))]);
      }
      api.line(pts, { color, dashed, width });
      if (label) {
        const inside = pts.filter(([x, y]) => y >= 0 && y <= ymax * 0.96 && x <= xmax);
        const p = at !== undefined ? [at, fn(at)] : inside.at(-1);
        if (p) marks.append(text(Math.min(X(p[0]), W - 6), Math.max(T + 8, Y(p[1]) - 5), label, 'end', `fill:var(--${color});font-weight:700`));
      }
      return api;
    },
    line(pts, { color = 'c1', dashed, width = 2.5 } = {}) {
      if (pts.length > 1) curves.append(el('path', { d: 'M' + pts.map(([x, y]) => `${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('L'), style: `stroke:var(--${color});stroke-width:${width};fill:none${dashed ? ';stroke-dasharray:6 4' : ''}` }));
      return api;
    },
    area(pts, color = 'c1', label) {
      areas.append(el('polygon', { points: pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(' '), style: `fill:var(--${color});opacity:.22` }));
      if (label) {
        const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
        marks.append(text(X(cx), Y(cy) + 4, label, 'middle', 'font-size:12px'));
      }
      return api;
    },
    point(x, y, label, { color = 'ink', guides = true, xl, yl, dx = 7, dy = -7 } = {}) {
      if (guides) marks.append(el('path', { d: `M${L} ${Y(y)}H${X(x)}V${H - B}`, style: 'stroke:var(--muted);stroke-dasharray:3 3;fill:none' }));
      marks.append(el('circle', { cx: X(x), cy: Y(y), r: 4.5, style: `fill:var(--${color})` }));
      if (label) marks.append(text(X(x) + dx, Y(y) + dy, label, 'start', 'font-weight:700'));
      if (yl) marks.append(text(L - 3, Y(y) + 4, yl, 'end', 'font-size:12px'));
      if (xl) marks.append(text(X(x), H - B + 15, xl, 'middle', 'font-size:12px'));
      return api;
    },
    text(x, y, s, anchor) { marks.append(text(X(x), Y(y), s, anchor, 'font-size:12px')); return api; },
    // data coordinates of a pointer event
    locate(event) {
      const r = svg.getBoundingClientRect();
      const px = (event.clientX - r.left) / r.width * W, py = (event.clientY - r.top) / r.height * H;
      return [Math.max(0, Math.min(xmax, (px - L) / (W - L - R) * xmax)), Math.max(0, Math.min(ymax, (H - B - py) / (H - T - B) * ymax))];
    },
  };
  return api;
}

// Root of f on [a, b] by bisection; null when the sign does not change.
export function solve(f, a, b) {
  let fa = f(a);
  if (fa * f(b) > 0) return null;
  for (let i = 0; i < 60; i++) {
    const m = (a + b) / 2, fm = f(m);
    if (fa * fm <= 0) b = m; else { a = m; fa = fm; }
  }
  return (a + b) / 2;
}
