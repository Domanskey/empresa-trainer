// Pure calculations shared by the generators and their tests.
const sum = a => a.reduce((x, y) => x + y, 0);
export const lastIndexOfExtreme = (values, better) => values.reduce((best, v, i) =>
  v === null ? best : best < 0 || better(v, values[best]) || Math.abs(v - values[best]) < 1e-9 ? i : best, -1);

// q[i] = total product with i workers.
export function productionTable(q) {
  const mp = q.map((v, i) => i ? v - q[i - 1] : null);
  const ap = q.map((v, i) => i ? v / i : null);
  const technical = lastIndexOfExtreme(ap, (a, b) => a > b + 1e-9);
  const maximum = lastIndexOfExtreme(q, (a, b) => a > b + 1e-9);
  return { mp, ap, technical, maximum };
}

// q and vc are parallel arrays starting at q = 0.
export function costTable(q, vc, fc) {
  const per = (v, i) => q[i] ? v / q[i] : null;
  const tc = vc.map(v => v + fc);
  return {
    tc,
    afc: q.map((_, i) => per(fc, i)),
    avc: vc.map(per),
    atc: tc.map(per),
    mc: vc.map((v, i) => i ? (v - vc[i - 1]) / (q[i] - q[i - 1]) : null),
  };
}

// Discrete profit maximisation: largest q whose marginal cost does not exceed the price.
export function profitMax(q, vc, fc, price) {
  const t = costTable(q, vc, fc);
  const profit = i => price * q[i] - t.tc[i];
  const shut = lastIndexOfExtreme(t.avc, (a, b) => a < b - 1e-9);
  const even = lastIndexOfExtreme(t.atc, (a, b) => a < b - 1e-9);
  let best = lastIndexOfExtreme(q.map((_, i) => profit(i)), (a, b) => a > b + 1e-9);
  const closes = price < t.avc[shut];
  if (closes) best = 0;
  return { ...t, best, profit: profit(best), closes, shutdown: { q: q[shut], price: t.avc[shut] }, breakeven: { q: q[even], price: t.atc[even] } };
}

export function ratios(b) {
  const nca = b.fixedAssets + b.intangibles;
  const ca = b.inventory + b.receivables + b.cash;
  const assets = nca + ca;
  const cl = b.payables + b.shortDebt;
  const ncl = b.longDebt;
  const liabilities = cl + ncl;
  const equity = assets - liabilities;
  const ebit = b.sales - b.materials - b.opex - (b.depreciation || 0);
  const pretax = ebit - b.interest;
  const tax = pretax * b.taxRate;
  const net = pretax - tax;
  return {
    nca, ca, assets, cl, ncl, liabilities, equity, ebit, pretax, tax, net,
    reserves: equity - b.capital - net,
    current: ca / cl,
    acid: b.cash / cl,
    debt: liabilities / assets,
    quality: cl / liabilities,
    rotation: b.sales / b.inventory,
    materialsShare: b.materials / b.sales,
    roi: ebit / assets,
    roiEbitda: (ebit + (b.depreciation || 0)) / assets,
    roe: net / equity,
  };
}

export const npv = (rate, flows) => sum(flows.map((f, t) => f / (1 + rate) ** t));

export function irr(flows) {
  let lo = -0.99, hi = 10;
  if (npv(lo, flows) * npv(hi, flows) > 0) return NaN;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (npv(lo, flows) * npv(mid, flows) <= 0) hi = mid; else lo = mid;
  }
  return (lo + hi) / 2;
}

export function payback(flows) {
  let left = -flows[0];
  for (let t = 1; t < flows.length; t++) {
    if (flows[t] >= left) return t - 1 + left / flows[t];
    left -= flows[t];
  }
  return null;
}

// Straight-line depreciation to a book residual value; sale price enters the last year once,
// and only the capital gain or loss changes the tax base.
export function investment({ outlay, life, residual, salePrice, taxRate, rate, units, price, varCost, fixedCost }) {
  const depreciation = (outlay - residual) / life;
  const gain = salePrice - residual;
  const rows = units.map((u, i) => {
    const income = u * price[i];
    const payments = u * varCost + fixedCost;
    const before = income - payments;
    const last = i === life - 1;
    const base = before - depreciation + (last ? gain : 0);
    const tax = base * taxRate;
    const net = before - tax + (last ? salePrice : 0);
    return { income, payments, before, depreciation, gain: last ? gain : 0, base, tax, net };
  });
  const flows = [-outlay, ...rows.map(r => r.net)];
  return { depreciation, gain, rows, flows, npv: npv(rate, flows), irr: irr(flows), payback: payback(flows) };
}

export const elasticity = (p0, q0, p1, q1) => ((q1 - q0) / q0) / ((p1 - p0) / p0);
export const gdp = (quantities, prices) => sum(quantities.map((q, i) => q * prices[i]));
export const growth = (from, to) => (to - from) / from;
