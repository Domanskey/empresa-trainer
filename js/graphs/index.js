import { plot, solve } from './core.js';
import { COST, shutdown, breakeven, firmSupply, state, marketPrice, demandQ, longRunFirms, monopoly, equilibrium, controlled } from './models.js';

const n2 = v => (Math.round(v * 100) / 100).toString();
const range = (id, label, min, max, step, value) => ({ id, label, min, max, step, value });

function supplyDemand(v) {
  const k = controlled(v.d, v.s, v.kind, v.level);
  const g = plot({ xmax: 12, ymax: 12, title: 'Supply and demand' });
  const D = q => k.a - q, S = q => k.c + q;
  const t = k.traded, pt = k.price;
  if (t > 0) {
    g.area([[0, pt], [0, k.a], [t, D(t)], [t, pt]], 'c1', 'CS');
    g.area([[0, Math.max(0, k.c)], [0, pt], [t, pt], [t, S(t)], ...(k.c < 0 ? [[-k.c, 0]] : [])], 'c2', 'PS');
  }
  if (v.d || v.s) {
    g.curve(q => 10 - q, { color: 'c1', dashed: true, width: 1.2 }).curve(q => 1 + q, { color: 'c2', dashed: true, width: 1.2 });
    const e0 = equilibrium();
    g.point(e0.q, e0.p, 'E₀', { color: 'muted', guides: false });
  }
  g.curve(D, { color: 'c1', label: 'D' }).curve(S, { color: 'c2', label: 'S' });
  if (k.binding) {
    g.curve(() => v.level, { color: 'c4', label: v.kind === 'floor' ? 'price floor' : 'price ceiling' });
    g.point(k.qd, v.level, 'Qd', { color: 'c1', xl: n2(k.qd) }).point(k.qs, v.level, 'Qs', { color: 'c2', xl: n2(k.qs) });
  } else g.point(k.q, k.p, 'E', { xl: 'Q*', yl: 'P*' });
  const notes = [`Equilibrium: P = ${n2(k.p)}, Q = ${n2(k.q)}.`];
  if (v.kind !== 'none') notes.push(k.binding
    ? `${v.kind === 'floor' ? 'Surplus (excess supply)' : 'Shortage (excess demand)'} = ${n2(Math.abs(k.qs - k.qd))}; only ${n2(t)} units are traded.`
    : `This ${v.kind} does not bind: it is on the harmless side of the equilibrium price.`);
  return { svgs: [g.svg], notes };
}

function product(v) {
  const tp = L => 6 * L * L - 0.5 * L ** 3, mp = L => 12 * L - 1.5 * L * L, ap = L => 6 * L - 0.5 * L * L;
  const a = plot({ xmax: 10, ymax: 150, xlabel: 'Workers', ylabel: 'TP', title: 'Total product' });
  a.curve(tp, { color: 'c1', label: 'TP', at: 9.5 }).point(8, tp(8), 'max. optimum', { dx: -50, dy: -9 }).point(v.L, tp(v.L), '', { color: 'c4' });
  const b = plot({ xmax: 10, ymax: 30, xlabel: 'Workers', ylabel: 'MP, AP', title: 'Marginal and average product' });
  b.curve(mp, { color: 'c2', label: 'MP', at: 4 }).curve(ap, { color: 'c3', label: 'AP', at: 9 })
    .point(6, ap(6), 'technical opt.', { xl: '6' }).point(4, mp(4), '', { guides: false, color: 'c2' }).point(8, 0, '', { color: 'c2' });
  return { svgs: [a.svg, b.svg], notes: [`With ${v.L} workers: TP = ${n2(tp(v.L))}, MP = ${n2(mp(v.L))}, AP = ${n2(ap(v.L))}.`,
    v.L < 4 ? 'MP is still rising.' : v.L <= 6 ? 'Diminishing returns have started, but AP still rises because MP > AP.' : v.L <= 8 ? 'MP < AP, so AP falls; TP still grows.' : 'MP is negative: total product falls.'] };
}

function costCurves(g, labels = true) {
  g.curve(COST.mc, { from: 0.3, color: 'c2', label: labels && 'MC' }).curve(COST.atc, { from: 0.6, color: 'c1', label: labels && 'ATC' }).curve(COST.avc, { from: 0.1, color: 'c3', label: labels && 'AVC' });
}
function firmAt(p, title, notes) {
  const g = plot({ xmax: 10, ymax: 12, xlabel: 'q', title });
  const q = firmSupply(p);
  if (q) {
    const atc = COST.atc(q);
    g.area([[0, atc], [q, atc], [q, p], [0, p]], p >= atc ? 'c3' : 'c2', Math.abs(p - atc) > 0.4 ? (p > atc ? 'profit' : 'loss') : '');
    g.point(q, atc, '', { color: 'c1', guides: false });
  }
  costCurves(g);
  g.curve(() => p, { color: 'c4', label: 'P = MR', at: 2.4 });
  g.point(shutdown.q, shutdown.p, 'shutdown', { guides: false, color: 'c3', dy: 16 }).point(breakeven.q, breakeven.p, 'break-even', { guides: false, color: 'c1', dy: 16 });
  if (q) g.point(q, p, '', { xl: 'q*' });
  if (notes) notes.push(`At P = ${n2(p)} the firm ${state(p)}${q ? `, producing q = ${n2(q)} where P = MC; profit = ${n2((p - COST.atc(q)) * q)}` : ''}.`);
  return g;
}

function shutdownGraph(v) {
  const notes = [`Shutdown point (min AVC): P = ${n2(shutdown.p)}. Break-even (min ATC): P = ${n2(breakeven.p)}.`];
  return { svgs: [firmAt(v.price, 'Competitive firm', notes).svg], notes };
}

function longRun(v) {
  const p = marketPrice(v.n), Q = demandQ(p);
  const m = plot({ xmax: 70, ymax: 12, xlabel: 'Q', title: 'Market' });
  const supply = n => { const pts = []; for (let x = shutdown.p; x <= 12.01; x += 0.25) pts.push([n * firmSupply(x), x]); return pts; };
  m.curve(q => (78 - q) / 3, { color: 'c1', label: 'D', at: 46 }).line(supply(v.n), { color: 'c2' });
  m.text(supply(v.n).at(-1)[0], 11.2, 'S', 'middle').point(Q, p, 'E', { xl: 'Q', yl: 'P' });
  const notes = [];
  const f = firmAt(p, 'One firm', notes);
  notes.push(p > breakeven.p + 0.05 ? 'Profits attract new firms: supply shifts right and the price falls.' : p < breakeven.p - 0.05 ? 'Losses drive firms out: supply shifts left and the price rises.' : 'Long-run equilibrium: price = minimum ATC, zero economic profit, no entry or exit.');
  return { svgs: [f.svg, m.svg], notes };
}

function monopolyGraph(v) {
  const z = monopoly(16).zeroF;
  const F = v.case === 'profit' ? 8 : v.case === 'loss' ? 25 : z;
  const r = monopoly(F);
  const g = plot({ xmax: 10, ymax: 12, title: `Monopoly: ${v.case}` });
  if (v.case !== 'zero') g.area([[0, r.atc], [r.q, r.atc], [r.q, r.p], [0, r.p]], v.case === 'profit' ? 'c3' : 'c2', v.case);
  g.curve(q => 10 - q, { color: 'c1', label: 'D = AR', at: 9 }).curve(q => 10 - 2 * q, { to: 5, color: 'c4', label: 'MR', at: 4.4 })
    .curve(q => q, { color: 'c2', label: 'MC' }).curve(q => F / q + q / 2, { from: 0.4, color: 'c3', label: 'ATC', at: 9.5 });
  g.point(r.q, r.mc, 'MR=MC', { color: 'c2', xl: 'Qm', dy: 14 }).point(r.q, r.p, 'M', { yl: 'Pm' });
  if (v.case !== 'zero') g.point(r.q, r.atc, '', { yl: 'ATC' });
  return { svgs: [g.svg], notes: [`1) Find Q where MR = MC: ${n2(r.q)}. 2) Read the price on demand: ${n2(r.p)}. 3) Compare with ATC (${n2(r.atc)}).`,
    `Profit = (P − ATC) × Q = ${n2(r.profit)}.`] };
}

function cartel(v) {
  const Qm = 10 / 3, Pm = 10 - Qm;
  const m = plot({ xmax: 10, ymax: 12, xlabel: 'Q', title: 'Cartel: the whole market' });
  m.curve(q => 10 - q, { color: 'c1', label: 'D', at: 9 }).curve(q => 10 - 2 * q, { to: 5, color: 'c4', label: 'MR', at: 4.4 }).curve(q => q, { color: 'c2', label: 'ΣMC' })
    .point(Qm, Qm, '', { color: 'c2' }).point(Qm, Pm, 'cartel', { xl: 'Qc', yl: 'Pc' }).point(5, 5, 'competition', { color: 'muted', dy: 16 });
  const quota = Qm / 2, q = quota + v.extra;
  const mc = x => 2 * x, atc = x => 3 / x + x;
  const price = Pm - v.extra * 0.35;
  const f = plot({ xmax: 5, ymax: 12, xlabel: 'q', title: 'One member' });
  f.area([[0, atc(q)], [q, atc(q)], [q, price], [0, price]], 'c3', 'profit');
  f.curve(mc, { color: 'c2', label: 'MC' }).curve(atc, { from: 0.3, color: 'c1', label: 'ATC', at: 4.8 }).curve(() => price, { color: 'c4', label: 'price', at: 5 })
    .point(quota, price, '', { color: 'muted', xl: 'quota' }).point(q, price, v.extra > 0.05 ? 'cheating' : '', {});
  const profit = (price - atc(q)) * q, honest = (Pm - atc(quota)) * quota;
  return { svgs: [m.svg, f.svg], notes: [`Keeping the quota the member earns ${n2(honest)}. Producing ${n2(q)} it earns ${n2(profit)} — ${v.extra > 0.05 ? 'more, so each member is tempted to cheat' : 'try increasing its output'}.`,
    'If all cheat, supply grows, the price falls towards the competitive level and the cartel breaks down.'] };
}

function lrac(v) {
  const L = q => 3 + 0.16 * (q - 6) ** 2;
  const slope = q => 0.32 * (q - 6);
  const g = plot({ xmax: 12, ymax: 10, title: 'Long-run average cost', ylabel: 'Cost', xlabel: 'q' });
  for (const s of [2, 4, 6, 8, 10]) {
    const on = s === v.plant;
    g.curve(q => L(s) + slope(s) * (q - s) + 0.55 * (q - s) ** 2, { from: s - 2.6, to: s + 2.6, color: on ? 'c4' : 'c3', width: on ? 2.8 : 1, label: on && 'SRATC' });
  }
  g.curve(L, { color: 'c1', label: 'LRAC', at: 11.6 }).point(6, 3, 'minimum efficient scale', { dx: -70, dy: 18 }).point(v.plant, L(v.plant), '', { color: 'c4' });
  g.text(2.5, 1, 'economies of scale', 'middle').text(9.5, 1, 'diseconomies', 'middle');
  return { svgs: [g.svg], notes: [`Plant of size ${v.plant}: lowest long-run average cost there is ${n2(L(v.plant))}.`,
    v.plant < 6 ? 'Economies of scale: a bigger plant lowers unit cost.' : v.plant > 6 ? 'Diseconomies of scale: growing raises unit cost.' : 'The optimal plant size.'] };
}

function adas(v) {
  const e = equilibrium(v.d, v.s);
  const g = plot({ xmax: 12, ymax: 12, xlabel: 'Real GDP (Y)', ylabel: 'Price level', title: 'AD–AS' });
  const e0 = equilibrium();
  if (v.d || v.s) {
    g.curve(q => 10 - q, { color: 'c1', dashed: true, width: 1.2 }).curve(q => 1 + q, { color: 'c2', dashed: true, width: 1.2 });
    g.point(e0.q, e0.p, 'E₀', { color: 'muted' });
  }
  g.curve(q => e.a - q, { color: 'c1', label: 'AD' }).curve(q => e.c + q, { color: 'c2', label: 'AS' }).point(e.q, e.p, 'E', { xl: 'Y', yl: 'P' });
  const dir = (a, b) => a > b + 1e-9 ? 'rises' : a < b - 1e-9 ? 'falls' : 'is unchanged';
  return { svgs: [g.svg], notes: [`Price level ${dir(e.p, e0.p)}, output ${dir(e.q, e0.q)}${e.q < e0.q ? ' (unemployment tends to rise)' : e.q > e0.q ? ' (unemployment tends to fall)' : ''}.`] };
}

export const GRAPHS = {
  supplydemand: { name: 'Supply, demand, surplus, floors and ceilings', draw: supplyDemand, controls: [
    range('d', 'Shift demand', -4, 4, 0.5, 0), range('s', 'Shift supply', -4, 4, 0.5, 0),
    { id: 'kind', label: 'Price control', options: [['none', 'none'], ['floor', 'price floor (minimum)'], ['ceiling', 'price ceiling (maximum)']], value: 'none' },
    range('level', 'Control level', 1, 10, 0.5, 7)] },
  product: { name: 'Total, marginal and average product', draw: product, controls: [range('L', 'Workers', 1, 9, 1, 4)] },
  shutdown: { name: 'MC, AVC, ATC: shutdown and break-even', draw: shutdownGraph, controls: [range('price', 'Market price', 1.5, 10, 0.05, 7)] },
  longrun: { name: 'Long-run adjustment: firm and market', draw: longRun, controls: [range('n', 'Number of firms in the market', 6, 16, 0.1, 8)],
    presets: [['Jump to the long run', () => ({ n: Math.round(longRunFirms * 10) / 10 })]] },
  monopoly: { name: 'Monopoly: profit, loss, zero', draw: monopolyGraph, controls: [{ id: 'case', label: 'Situation', options: [['profit', 'profit'], ['loss', 'loss'], ['zero', 'zero']], value: 'profit' }] },
  cartel: { name: 'Cartel', draw: cartel, controls: [range('extra', 'Member’s output above its quota', 0, 1.5, 0.1, 0)] },
  lrac: { name: 'Long-run average cost', draw: lrac, controls: [range('plant', 'Plant size', 2, 10, 2, 4)] },
  adas: { name: 'AD–AS: policies and shocks', draw: adas, controls: [range('d', 'Shift AD', -4, 4, 0.5, 0), range('s', 'Shift AS', -4, 4, 0.5, 0)],
    presets: [['Expansionary fiscal', () => ({ d: 2, s: 0 })], ['Restrictive fiscal', () => ({ d: -2, s: 0 })], ['Expansionary monetary', () => ({ d: 2.5, s: 0 })],
      ['Restrictive monetary', () => ({ d: -2.5, s: 0 })], ['Oil price shock', () => ({ d: 0, s: -2.5 })], ['Better technology', () => ({ d: 0, s: 2.5 })]] },
};

export const defaults = id => Object.fromEntries(GRAPHS[id].controls.map(c => [c.id, c.value]));

export function staticGraph(id) {
  if (!GRAPHS[id]) return null;
  const wrap = document.createElement('div');
  wrap.className = 'pair';
  wrap.append(...GRAPHS[id].draw(defaults(id)).svgs);
  return wrap;
}
